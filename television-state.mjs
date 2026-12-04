export const LETTER='hey guys,\n这里是 HAQ 的工作室。\n欢迎随意参观，慢慢看看。\n电脑里有我的个人介绍，\n书架和画框里有我的作品与 Demo。\n走近它们，点击或按 E 就能查看。\n很高兴在这里遇见你。\n— HAQ';
const characters=Array.from(LETTER),times=[];let duration=0;
for(const character of characters){duration+=character==='\n'?220:/[。！？]/.test(character)?300:/[，,]/.test(character)?170:48;times.push(duration)}
export function initialTV(){return {phase:'static',armed:true,opened:false,startedAt:0}}
export function letterAt(state,now,reduced=false){if(!['writing','read'].includes(state.phase))return '';if(state.phase==='read'||reduced)return LETTER;let count=0;while(count<times.length&&times[count]<=now-state.startedAt)count++;return characters.slice(0,count).join('')}
export function transitionTV(state,event,now=0){
 if(event==='near'&&state.armed&&['static','ready'].includes(state.phase))return {...state,phase:'invite',armed:false};
 if(event==='interact'&&!['invite','writing'].includes(state.phase))return {...state,phase:'invite',armed:false};
 if(event==='far')return {...state,armed:true,phase:state.phase==='invite'?(state.opened?'read':'ready'):state.phase};
 if(event==='decline'&&state.phase==='invite')return {...state,phase:state.opened?'read':'ready',armed:false};
 if(event==='accept'&&state.phase==='invite')return {...state,phase:'writing',opened:true,startedAt:now};
 if(event==='finish'&&state.phase==='writing')return {...state,phase:'read'};
 if(event==='tick'&&state.phase==='writing'&&now-state.startedAt>=duration)return {...state,phase:'read'};
 return state;
}
