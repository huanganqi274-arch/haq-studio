import * as THREE from './vendor/three.module.js';
import {movePlayer} from './movement.mjs';
import {createBudgies} from './budgies.js';
import {createTelevision} from './television.js';
import {createMaterials} from './materials.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {EffectComposer} from './vendor/EffectComposer.js';
import {RenderPass} from './vendor/RenderPass.js';
import {SSAOPass} from './vendor/SSAOPass.js';
import {OutputPass} from './vendor/OutputPass.js';
export async function createRoom(container,onSelect,isPaused=()=>false,onTVInvite=()=>{}){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#dcd9cb');
 const camera=new THREE.PerspectiveCamera(49,innerWidth/innerHeight,.1,80);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;container.appendChild(renderer.domElement);
 const palette={wall:'#e9e5db',trim:'#f4f0e7',wood:'#9c7950',lightwood:'#c09b6e',blue:'#284d65',dark:'#34423a',sage:'#7d9168',cream:'#e6debd'};
 const surfaces=await createMaterials(renderer);const mat=surfaces.mat;
 const pmrem=new THREE.PMREMGenerator(renderer),environment=new RoomEnvironment();scene.environment=pmrem.fromScene(environment,.04).texture;scene.environmentIntensity=.38;environment.dispose();pmrem.dispose();
 const geometries=new Map(),clothColours=new Set(['#284d65','#29485d','#30536b','#365e77','#31566d','#a9b7a5','#b1b39d','#b8bba7']);
 function box(w,h,d,c,x,y,z,p=scene){const small=Math.min(w,h,d),radius=clothColours.has(c)?Math.min(small*.36,.10):Math.min(small*.15,.018);const rounded=small>.035&&w<8&&h<4;const key=[w,h,d,rounded?radius:0].join(',');if(!geometries.has(key))geometries.set(key,rounded?new RoundedBoxGeometry(w,h,d,3,radius):new THREE.BoxGeometry(w,h,d));const o=new THREE.Mesh(geometries.get(key),mat(c));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}

 function sphere(rx,ry,rz,c,x,y,z,p=scene){const o=new THREE.Mesh(new THREE.SphereGeometry(1,32,24),mat(c));o.scale.set(rx,ry,rz);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
 function cyl(rt,rb,h,c,x,y,z,p=scene){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,24),mat(c));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
 function rod(a,b,r,c,p=scene){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b);const o=cyl(r,r,av.distanceTo(bv),c,0,0,0,p);o.position.copy(av.clone().add(bv).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),bv.sub(av).normalize());return o}
 function texture(draw,w=512,h=512){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t}
 let seed=42;function random(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
 const floor=box(12,.18,10,palette.wood,0,-.1,.5);floor.material=surfaces.floor;

 box(12,5,.18,palette.wall,0,2.5,-4.5);box(.16,5,9.6,palette.wall,-6,2.5,.2);box(.16,5,9.6,palette.wall,6,2.5,.2);
 box(12,.15,.1,palette.trim,0,.08,-4.36);box(.12,.15,9.6,palette.trim,-5.88,.08,.2);box(.12,.15,9.6,palette.trim,5.88,.08,.2);
 box(12,.14,.15,palette.trim,0,4.9,-4.34);
 // Complete the enclosure now that visitors can turn around inside it.
 const ceiling=box(12,.12,10,palette.trim,0,5.04,.4);ceiling.castShadow=false;
 box(12,5,.16,palette.wall,0,2.5,5.3);box(12,.15,.12,palette.trim,0,.08,5.18);
 box(1.65,2.9,.10,'#b7a285',.3,1.45,5.16);box(1.42,2.68,.04,'#d2bfa1',.3,1.44,5.08);
 sphere(.045,.045,.04,'#6c7059',.83,1.28,5.03);
 for(const x of [-.6,1.2])box(.10,3.02,.15,palette.trim,x,1.51,5.02);
 box(1.9,.10,.15,palette.trim,.3,3.02,5.02);

 // A sea-view window in the back wall. All textures are drawn locally.
 const sea=await new THREE.TextureLoader().loadAsync('./assets/ocean-window.jpg');sea.colorSpace=THREE.SRGBColorSpace;sea.anisotropy=8;

 const view=box(2.8,2.95,.03,'#fff',-4.12,2.68,-4.365);view.material=new THREE.MeshBasicMaterial({map:sea});
 for(const x of [-5.57,-4.6,-3.65,-2.66])box(.07,3.08,.12,palette.trim,x,2.67,-4.28);
 for(const y of [1.14,4.2])box(3.02,.09,.17,palette.trim,-4.12,y,-4.25);
 box(3.3,.13,.43,palette.trim,-4.12,1.1,-4.12);
 const curtainMaterial=mat('#b8bba7').clone();curtainMaterial.color.set('#eeebe1');curtainMaterial.side=THREE.DoubleSide;
 for(const x of [-5.61,-2.67]){const geometry=new THREE.PlaneGeometry(.47,3.36,24,32),positions=geometry.attributes.position;for(let i=0;i<positions.count;i++)positions.setZ(i,Math.sin(positions.getX(i)*Math.PI*17)*.048);geometry.computeVertexNormals();const curtain=new THREE.Mesh(geometry,curtainMaterial);curtain.position.set(x,2.64,-4.03);curtain.castShadow=true;curtain.receiveShadow=true;scene.add(curtain)}

 rod([-5.96,4.38,-4.05],[-2.33,4.38,-4.05],.035,'#7b735e');
 // Sunlight patches and woven rug.
 const patchMat=new THREE.MeshBasicMaterial({color:'#f8ebbb',transparent:true,opacity:.19,depthWrite:false});for(let i=0;i<3;i++){const p=new THREE.Mesh(new THREE.PlaneGeometry(.83,3.25),patchMat);p.rotation.x=-Math.PI/2;p.rotation.z=-.32;p.position.set(-3.9+i*1.08,.005,-1.75);scene.add(p)}
 box(6.4,.035,4.2,'#d8d2b8',-.1,.015,.82);box(6.05,.012,3.86,'#ebe5cf',-.1,.04,.82).material=surfaces.rug;
 for(let x=-3.16;x<3;x+=.09){box(.018,.014,.12,'#dfd6bb',x,.052,-1.28);box(.018,.014,.12,'#dfd6bb',x,.052,2.93)}
 // The blue sofa along the left side, upholstered with separate cushions.
 const sofa=new THREE.Group();scene.add(sofa);sofa.position.set(-4.38,0,1.08);sofa.rotation.y=Math.PI/2;
 box(2.9,.45,1.05,palette.blue,0,.42,0,sofa);box(3.05,1.03,.26,'#29485d',0,.91,-.49,sofa);
 for(const x of [-1.42,1.42])box(.24,.8,1.35,'#30536b',x,.72,.03,sofa);
 for(const x of [-.92,0,.92]){box(.86,.18,.88,'#365e77',x,.72,.08,sofa);const cushion=box(.85,.65,.15,'#31566d',x,1.1,-.30,sofa);cushion.rotation.x=-.14}
 for(const x of [-1.18,1.18])for(const z of [-.37,.43])cyl(.045,.035,.22,'#594b39',x,.14,z,sofa);
 const pillow=box(.57,.49,.19,'#a9b7a5',-.85,1,.02,sofa);pillow.rotation.z=.18;pillow.rotation.x=-.25;
 const stitchMaterial=new THREE.MeshStandardMaterial({color:'#537387',roughness:1});
 for(const x of [-.92,0,.92]){const points=[[-.37,-.32],[.37,-.32],[.40,-.29],[.40,.36],[.37,.39],[-.37,.39],[-.40,.36],[-.40,-.29],[-.37,-.32]].map(([dx,dz])=>new THREE.Vector3(x+dx,.795,.08+dz));const seam=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,true),48,.003,5,true),stitchMaterial);sofa.add(seam)}
 // Coffee table, open book, ceramic mug.
 box(1.5,.11,2.2,'#d8c7a3',-2.6,.69,1.45);for(const x of [-3.2,-2])for(const z of [.58,2.3])box(.09,.61,.09,palette.wood,x,.31,z);
 box(.56,.055,.7,'#627b76',-2.68,.78,1.37);box(.52,.015,.66,'#eae4cf',-2.68,.81,1.37);cyl(.12,.10,.16,'#f0e7cb',-2.35,.84,.91);cyl(.095,.095,.005,'#604c35',-2.35,.925,.91);
 const mugHandle=new THREE.Mesh(new THREE.TorusGeometry(.066,.017,12,32),new THREE.MeshPhysicalMaterial({color:'#e9e2cf',roughness:.28,clearcoat:.4}));mugHandle.position.set(-2.21,.85,.91);mugHandle.castShadow=true;scene.add(mugHandle);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.108,.010,8,48),mugHandle.material);rim.rotation.x=Math.PI/2;rim.position.set(-2.35,.926,.91);scene.add(rim);
 // Bookcase, a substantial wooden object rather than a flat icon.
 const books=new THREE.Group();scene.add(books);books.position.set(-2.15,0,-3.73);
 for(const x of [-.59,.59])box(.10,2.9,.58,'#aa8b61',x,1.5,0,books);
 box(1.25,2.86,.06,'#c4ab85',0,1.5,-.27,books);
 for(const y of [.12,.78,1.44,2.1,2.98])box(1.35,.085,.68,'#ba9b71',0,y,0,books);
 const bookColors=['#6a8078','#e3d9bc','#9a6a51','#454f44','#b6b9a0','#b99f65','#748e8d'];
 for(let row=0;row<4;row++){let x=-.50;for(let i=0;i<(row===3?4:7);i++){const h=.33+random()*.18,w=.09+random()*.04;const b=box(w,h,.36,bookColors[(i+row*2)%7],x+w/2,.17+row*.66+h/2,.045,books);if(i===6)b.rotation.z=-.15;box(w*.65,.012,.005,'#d2c5a0',x+w/2,.25+row*.66,.228,books);x+=w+.024}}
 cyl(.15,.11,.28,'#c3b994',.32,2.27,.07,books);sphere(.16,.17,.16,'#aebf8b',.32,2.51,.07,books);
 // Desk and monitor.
 box(3.35,.13,1.12,'#c2a680',.3,1.15,-3.63);box(.74,1.08,1.01,'#e2dcc8',-1, .55,-3.63);
 for(const y of [.31,.59,.87]){box(.69,.025,.025,'#aaa18a',-1,y,-3.108);box(.19,.027,.03,'#72765f',-1,y+.09,-3.08)}
 for(const z of [-4.02,-3.26])box(.07,1.09,.07,'#646955',1.72,.55,z);
 const monitor=new THREE.Group();monitor.position.set(.30,1.25,-3.87);scene.add(monitor);
 box(.68,.035,.39,'#5f665f',0,0,.12,monitor);box(.08,.35,.08,'#686e65',0,.17,.02,monitor);box(1.54,.95,.085,'#343d38',0,.70,0,monitor);
 const screenTex=texture((ctx,w,h)=>{ctx.fillStyle='#d8dfcb';ctx.fillRect(0,0,w,h);ctx.fillStyle='#bbc9b4';ctx.beginPath();ctx.arc(w*.8,h*.2,w*.4,0,7);ctx.fill();ctx.fillStyle='#405c49';ctx.font='500 28px sans-serif';ctx.fillText('Hello, visitor.',w*.09,h*.36);ctx.font='18px sans-serif';ctx.fillText('Welcome to my little studio.',w*.09,h*.50);ctx.fillStyle='#617d62';ctx.fillRect(w*.09,h*.67,w*.28,35);ctx.fillStyle='#f2f1df';ctx.font='15px sans-serif';ctx.fillText('ABOUT ME  →',w*.115,h*.715)},768,480);
 const display=box(1.42,.83,.008,'#fff',0,.70,.047,monitor);display.material=new THREE.MeshBasicMaterial({map:screenTex});
 box(.85,.027,.30,'#d7d8c9',.25,1.24,-3.25);for(let row=0;row<4;row++)for(let col=0;col<12;col++)box(.046,.01,.039,'#adb4a5',-.12+col*.063,1.259,-3.35+row*.062);sphere(.07,.025,.10,'#d3d7c7',.9,1.25,-3.24);
 // Desk lamp.
 cyl(.16,.16,.035,'#5e6755',1.3,1.24,-3.87);rod([1.3,1.26,-3.87],[1.3,1.80,-3.87],.025,'#586452');rod([1.3,1.8,-3.87],[1.04,2.01,-3.87],.025,'#586452');const shade=cyl(.07,.18,.22,'#7b8870',1.04,1.95,-3.87);shade.rotation.z=-.3;
 // Task chair.
 cyl(.05,.05,.52,'#5e6257',.3,.38,-2.57);for(let i=0;i<5;i++){const a=i*Math.PI*.4;rod([.3,.16,-2.57],[.3+Math.cos(a)*.4,.11,-2.57+Math.sin(a)*.4],.026,'#5a6258');sphere(.055,.055,.055,'#464b40',.3+Math.cos(a)*.4,.07,-2.57+Math.sin(a)*.4)}box(.8,.16,.72,'#b1b39d',.3,.73,-2.57);box(.77,.72,.13,'#b8bba7',.3,1.15,-2.23);
 // Pin board above desk.
 box(2.37,1.05,.08,'#797a65',.25,3.18,-4.33);box(2.28,.97,.04,'#dedbc8',.25,3.18,-4.27);
 for(let i=0;i<4;i++){const note=box(.38,.42,.01,['#e8d8aa','#bac7b0','#d4c1a8','#eee8d5'][i],-.6+i*.52,3.18+(i%2)*.08,-4.24);note.rotation.z=(i-2)*.06;for(let j=0;j<3;j++)box(.22,.009,.012,'#9caa91',-.6+i*.52,3.25-j*.09,-4.22)}
 // Gallery wall with individually drawn prints.
 function artwork(x,y,w,h,kind){box(w+.14,h+.14,.08,'#7f694b',x,y,-4.31);box(w+.06,h+.06,.09,'#f2ebd9',x,y,-4.26);const t=texture((ctx,W,H)=>{ctx.fillStyle=['#e4d6b8','#b5c2ae','#dddcc5'][kind%3];ctx.fillRect(0,0,W,H);if(kind%3===0){ctx.fillStyle='#b6b792';ctx.beginPath();ctx.arc(W*.66,H*.33,W*.19,0,7);ctx.fill();ctx.fillStyle='#5e7a68';ctx.beginPath();ctx.moveTo(0,H);ctx.quadraticCurveTo(W*.35,H*.25,W*.6,H*.7);ctx.lineTo(W,H*.5);ctx.lineTo(W,H);ctx.fill()}else if(kind%3===1){ctx.fillStyle='#365e68';ctx.fillRect(W*.2,H*.15,W*.6,H*.7);ctx.fillStyle='#acc4b6';ctx.beginPath();ctx.arc(W*.5,H*.45,W*.22,0,7);ctx.fill();ctx.fillStyle='#e5ddbd';ctx.font=`${W*.06}px sans-serif`;ctx.fillText('MAKE SOMETHING.',W*.17,H*.92)}else{ctx.strokeStyle='#657c5d';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(W*.5,H*.85);ctx.lineTo(W*.5,H*.2);ctx.stroke();for(let i=0;i<6;i++){ctx.fillStyle=i%2?'#6f8663':'#899875';ctx.beginPath();ctx.ellipse(W*.5+(i%2?1:-1)*W*.1,H*.24+i*H*.09,W*.14,H*.05,i%2?-.5:.5,0,7);ctx.fill()}}});const o=box(w,h,.012,'#fff',x,y,-4.20);o.material=new THREE.MeshBasicMaterial({map:t});return o}
 artwork(2.3,3.13,.97,1.17,0);artwork(3.62,3.30,1.32,.82,1);artwork(4.8,3.11,.67,1.2,2);artwork(2.47,1.96,1.25,.73,1);artwork(3.92,2.1,1.24,.82,0);
 box(3.48,.10,.32,palette.wood,3.55,1.38,-4.10);for(const x of [2.3,4.8])box(.07,1.3,.07,'#77765f',x,.69,-4.1);for(let i=0;i<7;i++)box(.11,.35+random()*.12,.22,bookColors[i],2.4+i*.14,1.62,-4.10);
 // Right side console and large screen, slightly angled into the room.
 const tv=new THREE.Group();tv.position.set(4.58,0,.42);tv.rotation.y=-.56;scene.add(tv);box(2.43,.13,.69,'#d1bc96',0,.28,0,tv);box(2.43,.10,.69,'#dac9a9',0,.65,0,tv);for(const x of [-1.09,1.09])box(.08,.56,.62,'#b9a27d',x,.34,0,tv);
 const television=createTelevision({onInvite:onTVInvite,onRead:focusTelevision,onLeave:()=>{readingFov=null}});
 box(2.2,1.27,.10,'#323c34',0,1.61,-.03,tv);const tvScreen=box(2.08,1.15,.01,'#fff',0,1.61,.025,tv);tvScreen.material=new THREE.MeshBasicMaterial({map:television.texture,toneMapped:false});tvScreen.userData.key='tv';for(const x of [-.7,.7])rod([x,1,.01],[x,.72,.16],.025,'#414b40',tv);

 // Curved leaves with a pointed silhouette and fine veins.
 const leafGeometry=new THREE.PlaneGeometry(1,1,8,18),leafPosition=leafGeometry.attributes.position;
 for(let i=0;i<leafPosition.count;i++){const t=leafPosition.getY(i)+.5,u=leafPosition.getX(i)*2;leafPosition.setXYZ(i,u*.15*Math.sin(Math.PI*t)**.7,(t-.5)*.60,.045*Math.sin(Math.PI*t)+.018*u*u)}leafGeometry.computeVertexNormals();
 const leafTexture=texture((ctx,w,h)=>{ctx.fillStyle='#6f8b4a';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#aec07b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(w/2,0);ctx.lineTo(w/2,h);ctx.stroke();ctx.lineWidth=1;for(let i=0;i<12;i++){const y=i*h/12;ctx.beginPath();ctx.moveTo(w/2,y);ctx.quadraticCurveTo(w*.25,y-h*.02,0,y-h*.12);ctx.moveTo(w/2,y);ctx.quadraticCurveTo(w*.75,y-h*.02,w,y-h*.12);ctx.stroke()}},256,512);
 const leafMaterial=new THREE.MeshStandardMaterial({map:leafTexture,color:'#9daf82',side:THREE.DoubleSide,roughness:.53});
 function plant(x,z,size=1){const p=new THREE.Group();scene.add(p);p.position.set(x,0,z);p.scale.setScalar(size);cyl(.26,.19,.47,'#d3c4a4',0,.235,0,p);cyl(.23,.23,.01,'#665d42',0,.478,0,p);for(let i=0;i<10;i++){const a=i*2.4,r=.2+random()*.22,h=.72+random()*.8;rod([0,.44,0],[Math.cos(a)*r,h,Math.sin(a)*r],.009,'#6c7950',p);const leaf=new THREE.Mesh(leafGeometry,leafMaterial);leaf.position.set(Math.cos(a)*r,h,Math.sin(a)*r);leaf.rotation.set(.2,a,Math.sin(a)*.65);leaf.castShadow=true;leaf.receiveShadow=true;p.add(leaf)}}

 plant(1.92,-3.78,1.15);plant(5.30,1.75,.85);plant(-5.17,-2.75,.8);
 // Two rounded ceramic budgie figurines matching the supplied reference.
 const perch=new THREE.Group();scene.add(perch);perch.position.set(-3.65,0,-1.76);
 cyl(.35,.38,.06,'#b19b71',0,.06,0,perch);rod([0,.08,0],[0,1.29,0],.035,'#8f7651',perch);box(1.35,.06,.52,'#ad8f63',0,1.25,0,perch);
 const budgies=await createBudgies(perch);

 // A subtle paper calendar and wall clock.
 cyl(.17,.17,.035,'#e9e4d0',0,0,0);const clock=new THREE.Mesh(new THREE.CircleGeometry(.24,40),mat('#eeead7'));clock.position.set(1.73,3.7,-4.23);scene.add(clock);rod([1.73,3.7,-4.19],[1.73,3.84,-4.19],.009,'#7f866e');rod([1.73,3.7,-4.18],[1.86,3.66,-4.18],.009,'#7f866e');
 const ambient=new THREE.HemisphereLight('#f1f5f7','#9f8d74',.85);scene.add(ambient);const sun=new THREE.DirectionalLight('#fff1dc',3.3);sun.position.set(-4,8,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-9;sun.shadow.camera.right=9;sun.shadow.camera.top=9;sun.shadow.camera.bottom=-9;sun.shadow.normalBias=.018;sun.shadow.bias=-.00015;sun.shadow.radius=3;scene.add(sun);const fill=new THREE.DirectionalLight('#d7e6ef',.45);fill.position.set(5,4,7);scene.add(fill);
 const contactTexture=texture((ctx,w,h)=>{const gradient=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gradient.addColorStop(0,'rgba(30,25,18,.55)');gradient.addColorStop(.45,'rgba(30,25,18,.20)');gradient.addColorStop(1,'rgba(30,25,18,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h)},128,128);
 for(const [x,z,rx,rz]of [[-4.38,1.08,1,1.8],[-2.6,1.45,.9,1.3],[.3,-2.57,.7,.7],[-2.15,-3.73,.85,.6],[4.58,.42,1.5,.9],[1.92,-3.78,.45,.45],[5.30,1.75,.45,.45],[-5.17,-2.75,.45,.45],[-3.65,-1.76,.48,.48]]){const shadow=new THREE.Mesh(new THREE.PlaneGeometry(rx*2,rz*2),new THREE.MeshBasicMaterial({map:contactTexture,transparent:true,depthWrite:false,opacity:.55}));shadow.rotation.x=-Math.PI/2;shadow.position.set(x,x>-3.3&&x<3.1&&z>-1.3&&z<2.9?.063:.002,z);scene.add(shadow)}
 const targets={computer:new THREE.Vector3(.3,2.3,-3.65),books:new THREE.Vector3(-2.15,2.8,-3.38),art:new THREE.Vector3(3.65,3.35,-4.05),birds:new THREE.Vector3(-3.65,2.1,-1.76)};
 targets.tv=tvScreen.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,.76,0));
 const bounds={computer:{size:[1.65,1.2,.4],center:[.3,1.95,-3.8]},books:{size:[1.45,3.1,.8],center:[-2.15,1.55,-3.7]},art:{size:[3.55,2.3,.3],center:[3.5,2.9,-4.2]},birds:{size:[1.3,1.1,.5],center:[-3.65,1.7,-1.76]}};
 const selectables=[];for(const [key,b]of Object.entries(bounds)){const target=new THREE.Mesh(new THREE.BoxGeometry(...b.size),new THREE.MeshBasicMaterial({visible:false}));target.position.set(...b.center);target.userData.key=key;scene.add(target);selectables.push(target)}
 selectables.push(tvScreen);
 const composer=new EffectComposer(renderer);composer.setPixelRatio(renderer.getPixelRatio());composer.renderTarget1.samples=4;composer.renderTarget2.samples=4;composer.addPass(new RenderPass(scene,camera));
 const occlusion=new SSAOPass(scene,camera,container.clientWidth,container.clientHeight,16);occlusion.kernelRadius=.18;occlusion.minDistance=.00003;occlusion.maxDistance=.003;composer.addPass(occlusion);composer.addPass(new OutputPass());
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
 let player={x:.3,z:4.1},yaw=0,pitch=-.01,down=null,dragging=false,lastFrame=0,visible=true,aimed=null,stick={x:0,z:0},readingFov=null;
 const keys=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)'),interact=document.querySelector('#interact');
 const names={computer:'查看个人信息',books:'打开作品集',art:'体验作品 Demo',birds:'和小室友打招呼',tv:'查看电视来信'};
 function updateCamera(){camera.fov=readingFov??(innerWidth<700?78:72);camera.position.set(player.x,1.78,player.z);camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);camera.updateProjectionMatrix()}
 function resize(){document.querySelector('.drag-hint').textContent=innerWidth<800?'摇杆移动 · 拖动转头 · 点击互动':'WASD 移动 · 拖动转头 · E 互动';camera.aspect=container.clientWidth/container.clientHeight;renderer.setSize(container.clientWidth,container.clientHeight);composer.setSize(container.clientWidth,container.clientHeight);occlusion.enabled=innerWidth>=700;occlusion.setSize(Math.round(container.clientWidth*.7),Math.round(container.clientHeight*.7));updateCamera()}resize();addEventListener('resize',resize);
 function pickHit(x=0,y=0){pointer.set(x,y);ray.setFromCamera(pointer,camera);return ray.intersectObjects(selectables).find(hit=>hit.distance<3.5)||null}
 function pick(x=0,y=0){return pickHit(x,y)?.object.userData.key||null}
 function activate(hit){if(hit?.object.userData.key==='tv')television.interact(hit.uv);else if(hit)onSelect(hit.object.userData.key)}
 function focusTelevision(){
  const center=tvScreen.getWorldPosition(new THREE.Vector3()),dx=center.x-player.x,dz=center.z-player.z,distance=Math.hypot(dx,dz);
  yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(center.y-1.78,distance);
  readingFov=Math.max(52,Math.min(110,2*Math.atan(2.3/(2*Math.max(distance,1)*camera.aspect*.85))*180/Math.PI));
  keys.clear();resetStick();updateCamera();
 }

 const canvas=renderer.domElement;
 canvas.addEventListener('pointerdown',e=>{if(isPaused())return;down={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};dragging=false;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!down||down.id!==e.pointerId||isPaused())return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.abs(dx)+Math.abs(dy)>6)dragging=true;if(dragging){yaw=down.yaw-dx*.0035;pitch=THREE.MathUtils.clamp(down.pitch-dy*.003,-1.18,1.18);updateCamera()}});
 canvas.addEventListener('pointerup',e=>{if(down?.id===e.pointerId&&!dragging&&!isPaused()){const r=canvas.getBoundingClientRect();const hit=pickHit((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);activate(hit)}down=null});canvas.addEventListener('pointercancel',()=>{down=null});canvas.style.touchAction='none';
 const movementCodes=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
 addEventListener('keydown',e=>{if(isPaused()||e.target.closest('input,textarea,select,dialog'))return;if(e.code==='Escape'&&television.showingActions){e.preventDefault();television.escape()}if(movementCodes.includes(e.code)){readingFov=null;e.preventDefault();keys.add(e.code)}if(e.code==='KeyE'&&!e.repeat&&aimed){e.preventDefault();if(aimed==='tv')television.interact();else onSelect(aimed)}});
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();stick={x:0,z:0};down=null;resetStick()});
 interact.addEventListener('click',()=>{if(aimed&&!isPaused()){if(aimed==='tv')television.interact();else onSelect(aimed)}});
 const joystick=document.querySelector('#joystick'),knob=document.querySelector('#joystick-knob');let stickId=null;
 function resetStick(){stickId=null;stick={x:0,z:0};knob.style.transform='translate(0,0)'}
 function moveStick(e){if(stickId!==e.pointerId)return;const r=joystick.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)/34,dz=(e.clientY-r.top-r.height/2)/34,len=Math.max(1,Math.hypot(dx,dz));stick={x:dx/len,z:dz/len};knob.style.transform=`translate(${stick.x*27}px,${stick.z*27}px)`}
 joystick.addEventListener('pointerdown',e=>{if(isPaused())return;stickId=e.pointerId;joystick.setPointerCapture(e.pointerId);moveStick(e)});joystick.addEventListener('pointermove',moveStick);joystick.addEventListener('pointerup',resetStick);joystick.addEventListener('pointercancel',resetStick);
 // Buttons make movement accessible without requiring a drag gesture.
 document.querySelectorAll('[data-move]').forEach(b=>{b.addEventListener('click',()=>{if(isPaused())return;const [x,z]=b.dataset.move.split(',').map(Number);readingFov=null;player=movePlayer(player,x,z,yaw,.2);updateCamera()})});
 const projected=new THREE.Vector3();function frame(t){requestAnimationFrame(frame);if(!visible)return;const dt=Math.min((t-lastFrame)/1000,.05);if(t-lastFrame<24)return;lastFrame=t;
 if(isPaused()){keys.clear();resetStick()}else{const right=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))+stick.x,forward=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))+stick.z;player=movePlayer(player,right,forward,yaw,dt);updateCamera()}
 budgies.update(t/1000,dt,reduced.matches);
 const tvCenter=tvScreen.getWorldPosition(new THREE.Vector3()),tvProjection=tvCenter.clone().project(camera),offset=camera.position.clone().sub(tvCenter),frontNormal=new THREE.Vector3(0,0,1).applyQuaternion(tv.getWorldQuaternion(new THREE.Quaternion()));
 const screenInView=tvProjection.z>0&&tvProjection.z<1&&Math.abs(tvProjection.x)<.95&&Math.abs(tvProjection.y)<.9&&offset.dot(frontNormal)>0;
 television.update(dt,{distance:Math.hypot(player.x-tvCenter.x,player.z-tvCenter.z),inView:screenInView,canInvite:!isPaused(),reduced:reduced.matches});
 document.querySelector('#tv-tag').textContent=television.phase==='static'?'电视 · 信号异常':'电视 · 一封来信';

 aimed=isPaused()?null:pick();interact.hidden=!aimed;interact.textContent=aimed?`E · ${names[aimed]}`:'';document.querySelector('#crosshair').classList.toggle('can-interact',Boolean(aimed));
 composer.render(dt);for(const [key,pos]of Object.entries(targets)){projected.copy(pos).project(camera);const el=document.querySelector(`[data-object="${key}"]`),distance=camera.position.distanceTo(pos);const inView=projected.z>0&&projected.z<1&&Math.abs(projected.x)<.9&&Math.abs(projected.y)<.8&&distance<4.5;el.hidden=!inView;el.style.left=`${(projected.x*.5+.5)*container.clientWidth}px`;el.style.top=`${(-projected.y*.5+.5)*container.clientHeight}px`}}
 document.addEventListener('visibilitychange',()=>{visible=!document.hidden;keys.clear();resetStick()});requestAnimationFrame(frame);

 return {television,reset(){television.escape();readingFov=null;player={x:.3,z:4.1};yaw=0;pitch=-.01;keys.clear();resetStick();updateCamera()},night(n){sun.color.set(n?'#ffc185':'#fff1dc');sun.intensity=n?1.5:3.3;ambient.intensity=n?.5:.85;fill.intensity=n?.2:.45;scene.background.set(n?'#817d70':'#dcd9cb');renderer.toneMappingExposure=n?.95:1.05}};
}
