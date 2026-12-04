import * as THREE from './vendor/three.module.js';
export async function createMaterials(renderer){
 const loader=new THREE.TextureLoader();
 const texture=async(name,colour=false)=>{const t=await loader.loadAsync(`./assets/${name}`);if(colour)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t};
 const [floorMap,floorNormal,floorRough,fabricSource,fabricNormal,fabricRough]=await Promise.all([texture('WoodFloor051_1K-JPG_Color.jpg',true),texture('WoodFloor051_1K-JPG_NormalGL.jpg'),texture('WoodFloor051_1K-JPG_Roughness.jpg'),texture('Fabric037_1K-JPG_Color.jpg',true),texture('Fabric037_1K-JPG_NormalGL.jpg'),texture('Fabric037_1K-JPG_Roughness.jpg')]);
 const textileCanvas=document.createElement('canvas');textileCanvas.width=textileCanvas.height=1024;const textileContext=textileCanvas.getContext('2d');textileContext.drawImage(fabricSource.image,0,0,1024,1024);const textilePixels=textileContext.getImageData(0,0,1024,1024);for(let i=0;i<textilePixels.data.length;i+=4){const l=.2126*textilePixels.data[i]+.7152*textilePixels.data[i+1]+.0722*textilePixels.data[i+2];const v=Math.max(0,Math.min(255,210+(l-60)*1.25));textilePixels.data[i]=textilePixels.data[i+1]=textilePixels.data[i+2]=v}textileContext.putImageData(textilePixels,0,0);const fabricMap=new THREE.CanvasTexture(textileCanvas);fabricMap.colorSpace=THREE.SRGBColorSpace;fabricMap.wrapS=fabricMap.wrapT=THREE.RepeatWrapping;fabricMap.anisotropy=8;
 for(const t of [floorMap,floorNormal,floorRough])t.repeat.set(4,3.3);
 for(const t of [fabricMap,fabricNormal,fabricRough])t.repeat.set(3,3);
 const cv=document.createElement('canvas');cv.width=cv.height=512;const ctx=cv.getContext('2d');ctx.fillStyle='#c3a47e';ctx.fillRect(0,0,512,512);let seed=93;const rand=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646};for(let i=0;i<1800;i++){const x=rand()*512;ctx.strokeStyle=i%3?'rgba(78,48,24,.08)':'rgba(245,227,188,.17)';ctx.lineWidth=.4+rand();ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+rand()*15-7,160,x+rand()*18-9,350,x+rand()*10-5,512);ctx.stroke()}const timber=new THREE.CanvasTexture(cv);timber.colorSpace=THREE.SRGBColorSpace;timber.wrapS=timber.wrapT=THREE.RepeatWrapping;timber.anisotropy=8;
 const noise=document.createElement('canvas');noise.width=noise.height=256;const nc=noise.getContext('2d'),data=nc.createImageData(256,256);for(let i=0;i<data.data.length;i+=4){const v=110+rand()*36;data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=255}nc.putImageData(data,0,0);const plaster=new THREE.CanvasTexture(noise);plaster.wrapS=plaster.wrapT=THREE.RepeatWrapping;plaster.repeat.set(10,10);
 const wood=new Set(['#9c7950','#c09b6e','#aa8b61','#c4ab85','#ba9b71','#c2a680','#d8c7a3','#7f694b','#d1bc96','#dac9a9','#b9a27d','#ad8f63','#8f7651','#b19b71']);
 const cloth=new Set(['#284d65','#29485d','#30536b','#365e77','#31566d','#a9b7a5','#b1b39d','#b8bba7']);
 const metal=new Set(['#646955','#5f665f','#686e65','#5a6258','#5e6257','#414b40']);const cache=new Map();
 function mat(colour){if(cache.has(colour))return cache.get(colour);let m;
  if(wood.has(colour))m=new THREE.MeshStandardMaterial({color:new THREE.Color(colour).lerp(new THREE.Color('#ffffff'),.22),map:timber,roughness:.46,bumpMap:timber,bumpScale:.002});
  else if(cloth.has(colour))m=new THREE.MeshStandardMaterial({color:colour,map:fabricMap,normalMap:fabricNormal,normalScale:new THREE.Vector2(.35,.35),roughnessMap:fabricRough,roughness:.95});
  else if(metal.has(colour))m=new THREE.MeshStandardMaterial({color:colour,metalness:.62,roughness:.3});
  else if(['#e2dfcb','#f2efdf','#e9e5db','#f4f0e7'].includes(colour))m=new THREE.MeshStandardMaterial({color:colour,bumpMap:plaster,bumpScale:.008,roughness:.93});
  else m=new THREE.MeshStandardMaterial({color:colour,roughness:.73});
  cache.set(colour,m);return m;
 }
 const floor=new THREE.MeshStandardMaterial({map:floorMap,normalMap:floorNormal,normalScale:new THREE.Vector2(.38,.38),roughnessMap:floorRough,roughness:.78});
 const rug=new THREE.MeshStandardMaterial({color:'#d7cfb9',map:fabricMap,normalMap:fabricNormal,normalScale:new THREE.Vector2(.6,.6),roughness:1});
 return {mat,floor,rug};
}
