import * as THREE from './vendor/three.module.js';

// The supplied reference depicts rounded ceramic budgie figurines, not feathered birds.
export async function createBudgies(perch){
 const birds=[];
 const profile=[new THREE.Vector2(0,0),new THREE.Vector2(.15,.012),new THREE.Vector2(.215,.045),new THREE.Vector2(.254,.12),new THREE.Vector2(.263,.23),new THREE.Vector2(.246,.35),new THREE.Vector2(.213,.46),new THREE.Vector2(.181,.55),new THREE.Vector2(.142,.625),new THREE.Vector2(.086,.667),new THREE.Vector2(0,.685)];
 const curve=new THREE.SplineCurve(profile),points=curve.getPoints(64);
 const bodyGeometry=new THREE.LatheGeometry(points,80);bodyGeometry.scale(1,1,.88);
 const eyeMaterial=new THREE.MeshPhysicalMaterial({color:'#101719',roughness:.12,clearcoat:1,clearcoatRoughness:.06});
 function oval(parent,x,y,z,rx,ry,rz,material){const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,28,20),material);mesh.position.set(x,y,z);mesh.scale.set(rx,ry,rz);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
 function radiusAt(y){let nearest=points[0];for(const p of points)if(Math.abs(p.y-y)<Math.abs(nearest.y-y))nearest=p;return nearest.x}
 function front(x,y){return Math.sqrt(Math.max(.001,radiusAt(y)**2-x*x))*.88}
 function ceramicMap(blue){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=768;const ctx=canvas.getContext('2d');
  const gradient=ctx.createLinearGradient(0,0,0,768);
  if(blue){gradient.addColorStop(0,'#eff1e9');gradient.addColorStop(.23,'#f2f2e9');gradient.addColorStop(.48,'#aed3d8');gradient.addColorStop(1,'#89bfc6')}
  else {gradient.addColorStop(0,'#f9e000');gradient.addColorStop(.5,'#f1d400');gradient.addColorStop(1,'#e5c000')}
  ctx.fillStyle=gradient;ctx.fillRect(0,0,768,768);let seed=blue?831:312;const random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646};
  for(let i=0;i<13000;i++){ctx.fillStyle=i%3?'rgba(255,255,228,.10)':'rgba(109,86,37,.18)';const r=.4+random()*.8;ctx.beginPath();ctx.arc(random()*768,random()*768,r,0,Math.PI*2);ctx.fill()}
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
 }
 const bumpCanvas=document.createElement('canvas');bumpCanvas.width=bumpCanvas.height=256;const bumpContext=bumpCanvas.getContext('2d'),noise=bumpContext.createImageData(256,256);let n=57;for(let i=0;i<noise.data.length;i+=4){n=n*16807%2147483647;const v=110+n%35;noise.data[i]=noise.data[i+1]=noise.data[i+2]=v;noise.data[i+3]=255}bumpContext.putImageData(noise,0,0);const bump=new THREE.CanvasTexture(bumpCanvas);
 for(let index=0;index<2;index++){
  const blue=index===1,root=new THREE.Group();root.position.set(blue?.31:-.31,1.28,0);root.rotation.y=blue?-.07:.07;perch.add(root);
  const material=new THREE.MeshPhysicalMaterial({map:ceramicMap(blue),bumpMap:bump,bumpScale:.0022,roughness:.34,metalness:0,clearcoat:.24,clearcoatRoughness:.28,envMapIntensity:.7});
  const body=new THREE.Mesh(bodyGeometry,material);body.castShadow=true;body.receiveShadow=true;root.add(body);
  const colour=blue?'#bed8da':'#f1d200',wingMaterial=new THREE.MeshPhysicalMaterial({color:colour,roughness:.33,clearcoat:.28});
  const eyes=[];
  for(const side of [-1,1]){
   const x=side*.105,y=.535,z=front(x,y);
   const eye=oval(root,x,y,z+.007,.014,.018,.008,eyeMaterial);eye.rotation.y=side*.3;eyes.push(eye);
   const cheekX=side*.143,cheekY=.455;
   const cheekMat=new THREE.MeshStandardMaterial({color:blue?'#b2b2d3':'#fff4be',roughness:.48});
   const cheek=oval(root,cheekX,cheekY,front(cheekX,cheekY)+.003,.029,.013,.0035,cheekMat);cheek.rotation.y=side*.5;cheek.rotation.z=side*-.25;
   if(blue)for(let j=0;j<3;j++){const sx=side*(.08+j*.027),sy=.405+j*.007;oval(root,sx,sy,front(sx,sy)+.002,.0065,.0075,.002,new THREE.MeshStandardMaterial({color:'#8d999b',roughness:.6}))}
  }
  const cereMat=new THREE.MeshPhysicalMaterial({color:blue?'#c7d9d7':'#edb1b3',roughness:.36,clearcoat:.2});
  const cereZ=front(0,.495)+.014;
  oval(root,-.018,.495,cereZ,.025,.019,.014,cereMat);oval(root,.018,.495,cereZ,.025,.019,.014,cereMat);
  for(const side of [-1,1])oval(root,side*.018,.499,cereZ+.013,.005,.0037,.002,new THREE.MeshStandardMaterial({color:blue?'#93aaa7':'#bc7f88',roughness:.8}));
  const beakShape=new THREE.Shape();beakShape.moveTo(-.028,.024);beakShape.quadraticCurveTo(0,.038,.028,.024);beakShape.quadraticCurveTo(.028,-.004,.007,-.036);beakShape.quadraticCurveTo(0,-.047,-.007,-.036);beakShape.quadraticCurveTo(-.028,-.004,-.028,.024);
  const beak=new THREE.Mesh(new THREE.ExtrudeGeometry(beakShape,{depth:.012,steps:1,bevelEnabled:true,bevelSegments:5,bevelSize:.004,bevelThickness:.006,curveSegments:16}),new THREE.MeshPhysicalMaterial({color:blue?'#edca4c':'#e8a816',roughness:.32,clearcoat:.2}));beak.position.set(0,.446,front(0,.446)+.006);beak.castShadow=true;root.add(beak);
  const tail=oval(root,0,-.033,-.165,.034,.14,.016,wingMaterial);tail.rotation.x=-.35;
  birds.push({root,body,eyes,baseYaw:root.rotation.y,index});
 }
 return {update(seconds,dt,reduced){for(const {root,body,eyes,baseYaw,index}of birds){const phase=seconds+index*2.3;root.rotation.y=baseYaw+(reduced?0:Math.sin(phase*.45)*.035);body.scale.y=reduced?1:1+Math.sin(phase*1.8)*.0015;const blink=phase%5.2;const close=!reduced&&blink<.2?Math.sin(blink/.2*Math.PI):0;for(const eye of eyes)eye.scale.y=.018*(1-close*.9)}}};
}
