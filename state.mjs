export function transition(state,event){
 if(event==='computer')return {...state,pending:'about',panel:null};
 if(event==='books'||event==='art')return {...state,pending:'projects',panel:null};
 if(event==='confirm'&&state.pending)return {...state,panel:state.pending,pending:null};
 if(event==='cancel')return {...state,pending:null};
 if(event==='close')return {...state,pending:null,panel:null};
 return state;
}
