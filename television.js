import * as THREE from './vendor/three.module.js';
import {initialTV,transitionTV,letterAt,LETTER} from './television-state.mjs';

export function createTelevision({onInvite=()=>{},onRead=()=>{},onLeave=()=>{}}={}){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=576;
 const ctx=canvas.getContext('2d'),texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const noise=document.createElement('canvas');noise.width=256;noise.height=144;const nc=noise.getContext('2d'),pixels=nc.createImageData(256,144);
 const actions=document.querySelector('#tv-actions'),accessible=document.querySelector('#tv-letter-accessible'),muteButton=document.querySelector('#tv-sound');
 let state=initialTV(),clock=0,lastNoise=-Infinity,lastText=null,lastPhase=null,uiOpen=false,muted=false,audio=null,noiseGain=null,lastGain=-1,currentDistance=8;
 function dispatch(event){const previous=state;state=transitionTV(state,event,clock);if(state.phase==='invite'&&previous.phase!=='invite'){uiOpen=true;onInvite()}if(state.phase!==previous.phase||event==='accept'){lastText=null;syncActions()}}
 function action(label,fn,primary=false){const b=document.createElement('button');b.className=primary?'primary':'text-button';b.textContent=label;b.onclick=fn;return b}
 function leave(){if(state.phase==='invite')dispatch('decline');uiOpen=false;syncActions();onLeave()}
 function accept(){dispatch('accept');accessible.textContent=LETTER;onRead()}
 function syncActions(){
  actions.replaceChildren();actions.hidden=!uiOpen;document.body.classList.toggle('tv-interacting',uiOpen);
  if(!uiOpen)return;
  if(state.phase==='invite')actions.append(action('看信 →',accept,true),action('稍后再看',leave));
  else if(state.phase==='writing')actions.append(action('显示全文',()=>dispatch('finish'),true),action('继续参观',leave));
  else if(state.phase==='read')actions.append(action('再写一次',()=>{dispatch('interact');accept()},true),action('继续参观',leave));
 }
 function noiseFrame(reduced){
  for(let i=0;i<pixels.data.length;i+=4){const value=40+Math.random()*130;pixels.data[i]=value*.94;pixels.data[i+1]=value;pixels.data[i+2]=value*.97;pixels.data[i+3]=255}nc.putImageData(pixels,0,0);
  ctx.imageSmoothingEnabled=false;ctx.drawImage(noise,0,0,1024,576);ctx.imageSmoothingEnabled=true;
  ctx.fillStyle='rgba(12,20,18,.3)';for(let y=0;y<576;y+=5)ctx.fillRect(0,y,1024,1);
  const bar=reduced?180:(clock*.04)%680-70;ctx.fillStyle='rgba(215,230,220,.12)';ctx.fillRect(0,bar,1024,45);
  ctx.fillStyle='rgba(8,18,13,.68)';ctx.fillRect(318,246,388,82);ctx.fillStyle='#d1e0d1';ctx.textAlign='center';ctx.font='30px sans-serif';ctx.fillText('信号异常  ·  NO SIGNAL',512,296);ctx.textAlign='left';
 }
 function paper(){ctx.fillStyle='#f1ecdf';ctx.fillRect(0,0,1024,576);ctx.fillStyle='rgba(75,65,42,.045)';for(let i=0;i<1400;i++)ctx.fillRect((i*173)%1024,(i*337)%576,1,1);ctx.strokeStyle='#d6d0bd';ctx.lineWidth=1;ctx.strokeRect(25,25,974,526);ctx.fillStyle='#747d68';ctx.font='22px sans-serif';ctx.fillText('HAQ · 一封留给你的信',68,64)}
 function invite(){
  paper();ctx.strokeStyle='#76866d';ctx.lineWidth=3;ctx.strokeRect(452,112,120,80);ctx.beginPath();ctx.moveTo(452,112);ctx.lineTo(512,157);ctx.lineTo(572,112);ctx.stroke();ctx.fillStyle='#354736';ctx.textAlign='center';ctx.font='46px "Kaiti SC","KaiTi",serif';ctx.fillText('有一封来自 HAQ 的信。',512,270);ctx.font='32px sans-serif';ctx.fillStyle='#78816d';ctx.fillText('要打开看看吗？',512,325);
  ctx.fillStyle='#425d4a';ctx.fillRect(303,392,220,66);ctx.font='30px sans-serif';ctx.fillStyle='#f9f5e9';ctx.fillText('看信 →',413,436);ctx.fillStyle='#68745f';ctx.fillText('稍后再看',666,436);ctx.textAlign='left';
 }
 function ready(){paper();ctx.fillStyle='#41533e';ctx.font='48px "Kaiti SC","KaiTi",serif';ctx.fillText('给路过这里的你。',90,244);ctx.fillStyle='#7a826f';ctx.font='30px sans-serif';ctx.fillText('信会留在这里，准备好时再打开。',90,318)}
 function letter(text,writing,reduced){
  paper();ctx.fillStyle='#354335';let x=70,y=130;let row=0;const right=954;
  for(const character of Array.from(text)){
   ctx.font=row===0?'52px Georgia,serif':'40px "Kaiti SC","STKaiti","KaiTi",serif';
   if(character==='\n'){x=70;y+=55;row++;continue}
   const width=ctx.measureText(character).width;if(x+width>right){x=70;y+=55;row++}
   ctx.fillText(character,x,y);x+=width;
  }
  // A small ink nib follows the last character. It disappears when the letter is complete.
  if(writing&&!reduced&&Math.floor(clock/450)%2===0){ctx.fillStyle='#63745b';ctx.beginPath();ctx.moveTo(x+9,y-14);ctx.lineTo(x+15,y-29);ctx.lineTo(x+18,y-12);ctx.closePath();ctx.fill()}
 }
 function paint(reduced){const text=letterAt(state,clock,reduced);const changed=state.phase!==lastPhase||text!==lastText;
  if(state.phase==='static'){if(clock-lastNoise<(reduced?Infinity:110)&&lastPhase==='static')return;noiseFrame(reduced);lastNoise=clock}
  else if(changed||state.phase==='writing'){if(state.phase==='invite')invite();else if(state.phase==='ready')ready();else letter(text,state.phase==='writing',reduced)}else return;
  lastPhase=state.phase;lastText=text;texture.needsUpdate=true;
 }
 async function unlockAudio(){
  try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   if(!audio){audio=new Audio();const buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.45;const source=audio.createBufferSource();source.buffer=buffer;source.loop=true;const filter=audio.createBiquadFilter();filter.type='bandpass';filter.frequency.value=1900;filter.Q.value=.65;noiseGain=audio.createGain();noiseGain.gain.value=0;source.connect(filter).connect(noiseGain).connect(audio.destination);source.start()}
   if(audio.state==='suspended'&&!muted)await audio.resume();
  }catch{/* Browsers may suppress audio; the visual experience remains usable. */}
 }
 addEventListener('pointerdown',unlockAudio,{capture:true});addEventListener('keydown',unlockAudio,{capture:true});
 function updateGain(){if(!noiseGain||audio.state!=='running')return;const gain=!muted&&!document.hidden&&state.phase==='static'?Math.max(0,1-currentDistance/8)*.032:0;if(Math.abs(gain-lastGain)>.0005){noiseGain.gain.setTargetAtTime(gain,audio.currentTime,.07);lastGain=gain}}
 muteButton.onclick=()=>{muted=!muted;muteButton.setAttribute('aria-pressed',String(muted));muteButton.setAttribute('aria-label',muted?'打开电视杂音':'关闭电视杂音');updateGain()};
 document.addEventListener('visibilitychange',updateGain);addEventListener('pagehide',()=>{if(noiseGain)noiseGain.gain.value=0});
 paint(false);
 return {
  texture,
  get phase(){return state.phase},get reading(){return uiOpen&&['writing','read'].includes(state.phase)},get showingActions(){return uiOpen},
  update(dt,{distance,inView,canInvite,reduced}){clock+=dt*1000;currentDistance=distance;if(distance>3.6){if(state.phase==='invite'){uiOpen=false;onLeave()}dispatch('far');if(uiOpen&&distance>4){uiOpen=false;syncActions();onLeave()}}else if(distance<2.8&&inView&&canInvite)dispatch('near');
   if(reduced&&state.phase==='writing')dispatch('finish');dispatch('tick');paint(reduced);updateGain();
  },
  interact(uv){
   if(state.phase==='invite'){if(uv){const x=uv.x*1024,y=(1-uv.y)*576;if(y>=375&&x>550){leave();return}if(y<350){uiOpen=true;syncActions();return}}accept()}
   else if(state.phase==='writing'){dispatch('finish');uiOpen=true;syncActions()}
   else if(state.phase==='read'){uiOpen=true;syncActions();onRead()}
   else dispatch('interact');
  },
  escape:leave,
 };
}
