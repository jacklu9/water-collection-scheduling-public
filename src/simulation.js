// Finite-horizon discrete-event queue. Times are minutes, not field measurements.
export function random(seed){let s=seed>>>0;return()=>{s=(1664525*s+1013904223)>>>0;return(s+.5)/4294967296;};}
export function run({households=120,servers=2,service=4,window=240,adherence=.8,seed=42,strategy='walkin'}={}){
 if(!Number.isInteger(households)||households<1||households>10000||!Number.isInteger(servers)||servers<1||servers>50||!(service>0)||!(window>0)||adherence<0||adherence>1)throw Error('Invalid simulation parameters');
 const rng=random(seed), events=[];
 for(let i=0;i<households;i++){const u=rng(), follows=rng()<adherence, jitter=(rng()-.5)*10, duration=service*(.75+.5*rng());
 // Shared sampled arrivals/durations across policies. Unscheduled demand peaks early.
 const walk=window*u*u;const planned=(i+.5)*window/households;
 events.push({id:i,arrival:Math.max(0,strategy==='scheduled'&&follows?planned+jitter:walk),duration});}
 events.sort((a,b)=>a.arrival-b.arrival||a.id-b.id);const free=Array(servers).fill(0), waits=[], trace=[];
 for(const e of events){let k=free.indexOf(Math.min(...free)),start=Math.max(e.arrival,free[k]);free[k]=start+e.duration;waits.push(start-e.arrival);trace.push({...e,start,end:free[k]});}
 const sorted=[...waits].sort((a,b)=>a-b),timeline=[];for(let t=0;t<=Math.max(window,...free);t+=10)timeline.push({time:t,queue:trace.filter(e=>e.arrival<=t&&e.start>t).length});
 return {mean:waits.reduce((a,b)=>a+b,0)/households,p95:sorted[Math.ceil(.95*households)-1],finish:Math.max(...free),overtime:Math.max(0,Math.max(...free)-window),within30:waits.filter(w=>w<=30).length/households,timeline,trace};
}
export function compare(params){return {walkin:run({...params,strategy:'walkin'}),scheduled:run({...params,strategy:'scheduled'})};}
