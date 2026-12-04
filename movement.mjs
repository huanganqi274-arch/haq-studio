// Ground-plane bounds include a 0.24m player clearance. Substeps prevent tunneling.
const furniture=[
 [-5.25,-3.48,-.6,2.75], // sofa
 [-3.35,-1.85,.35,2.55], // coffee table
 [-1.38,1.98,-4.22,-3.06], // desk
 [-.18,.78,-3.02,-1.84], // chair
 [-2.84,-1.46,-4.1,-3.35], // bookcase
 [3.22,5.87,-.65,1.55], // TV console
 [-4.03,-3.27,-2.14,-1.38], // parrot perch
 [1.55,2.3,-4.14,-3.4], // plant by desk
 [4.95,5.65,1.4,2.1], // plant by TV
 [-5.5,-4.85,-3.1,-2.4], // window plant
 [1.8,5.35,-4.35,-3.8] // gallery console
];
function blocked(x,z){const r=.24;if(x< -5.65||x>5.65||z< -4.1||z>4.96)return true;return furniture.some(([l,rgt,b,t])=>x>l-r&&x<rgt+r&&z>b-r&&z<t+r)}
export function movePlayer(player,right,forward,yaw,dt){
 const len=Math.hypot(right,forward);if(!len||!Number.isFinite(dt)||dt<=0)return {...player};
 const amount=2.15*Math.min(dt,10)/Math.max(1,len),dx=(Math.cos(yaw)*right+Math.sin(yaw)*forward)*amount,dz=(-Math.sin(yaw)*right+Math.cos(yaw)*forward)*amount;
 const count=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.08);let {x,z}=player;
 for(let i=0;i<count;i++){if(!blocked(x+dx/count,z))x+=dx/count;if(!blocked(x,z+dz/count))z+=dz/count}
 return {...player,x,z};
}
