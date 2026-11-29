export const points = [
 {id:'A',name:'North collection point',zone:'North',x:27,y:24,accessible:true,status:'open',capacity:4},
 {id:'B',name:'Central collection point',zone:'Central',x:53,y:52,accessible:true,status:'open',capacity:6},
 {id:'C',name:'East collection point',zone:'East',x:80,y:37,accessible:false,status:'maintenance',capacity:3},
 {id:'D',name:'South collection point',zone:'South',x:37,y:79,accessible:false,status:'open',capacity:4}
];
export const slots=['08:00','09:00','10:00','11:00','14:00','15:00'];
export function fresh(){return {version:1,bookings:[],reports:[],overrides:{}};}
export function pointState(state,id){const p=points.find(p=>p.id===id);if(!p)throw Error('Unknown collection point');return {...p,...state.overrides[id]};}
export function remaining(state,id,slot){return pointState(state,id).capacity-state.bookings.filter(b=>b.point===id&&b.slot===slot&&b.status==='reserved').length;}
export function reserve(state,{point,slot,code,assisted=false,help=false},id){
 const p=pointState(state,point);code=String(code||'').trim().toUpperCase();
 if(!/^[A-Z0-9-]{3,16}$/.test(code))throw Error('Use a household code of 3–16 letters, numbers or hyphens.');
 if(p.status!=='open')throw Error('This point is unavailable. Choose another collection point.');
 if(!slots.includes(slot))throw Error('Choose a collection time.');
 if(state.bookings.some(b=>b.code===code&&b.status==='reserved'))throw Error('This household already has a reservation. Cancel it before booking again.');
 if(remaining(state,point,slot)<=0)throw Error('This slot is full. Choose another time or point.');
 return {...state,bookings:[...state.bookings,{id,point,slot,code,assisted,help,status:'reserved'}]};
}
export function cancel(state,id){return {...state,bookings:state.bookings.map(b=>b.id===id?{...b,status:'cancelled'}:b)};}
export function report(state,{point,type},id){pointState(state,point);if(!['No water','Broken facility','Long queue','Access barrier'].includes(type))throw Error('Choose a report category.');return {...state,reports:[...state.reports,{id,point,type,status:'new'}]};}
export function reviewHelp(state,id){return {...state,bookings:state.bookings.map(b=>b.id===id&&b.help&&b.status==='reserved'?{...b,helpStatus:'reviewed'}:b)};}
export const reportStages={new:'Awaiting review',reviewed:'Reviewed',parts:'Waiting for parts',working:'Work underway',resolved:'Work completed'};
export const reportTransitions={new:['reviewed'],reviewed:['parts','working','resolved'],parts:['working','reviewed'],working:['parts','resolved'],resolved:['reviewed']};
export function advanceReport(state,id,next,at=new Date().toISOString()){
 const current=state.reports.find(r=>r.id===id);if(!current)throw Error('Report not found.');
 if(!reportTransitions[current.status]?.includes(next))throw Error('Choose an available next step for this report.');
 if(!Number.isFinite(Date.parse(at)))throw Error('Invalid update time.');
 return {...state,reports:state.reports.map(r=>r.id===id?{...r,status:next,updatedAt:at,history:[...(r.history||[]),{from:r.status,to:next,at}]}:r)};
}
