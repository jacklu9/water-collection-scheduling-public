import {random} from './simulation.js';
const defaults={households:120,servers:2,service:4,window:240,adherence:.8,seed:42,initialStock:1200,tankCapacity:2400,refillAt:120,refillLiters:1200,outageAt:90,repairMinutes:45,accessShare:.25};
export function resilience(input={},policy='walkin'){
 const p={...defaults,...input};
 if(!['walkin','scheduled','supported'].includes(policy))throw Error('Unknown policy');
 for(const k of Object.keys(defaults))if(!Number.isFinite(p[k]))throw Error('All parameters must be finite');
 if(!Number.isInteger(p.households)||p.households<0||p.households>2000||!Number.isInteger(p.servers)||p.servers<1||p.servers>20||p.service<=0||p.window<=0||p.initialStock<0||p.tankCapacity<p.initialStock||p.refillLiters<0||p.refillAt<0||p.outageAt<0||p.repairMinutes<0||p.adherence<0||p.adherence>1||p.accessShare<0||p.accessShare>1)throw Error('Invalid resilience parameters');
 const rng=random(p.seed),jobs=[];
 for(let id=0;id<p.households;id++){
  const u=rng(), follows=rng()<p.adherence,jitter=(rng()-.5)*10,duration=p.service*(.75+.5*rng()),barrier=rng()<p.accessShare;
  const arrival=Math.max(0,policy!=='walkin'&&follows?(id+.5)*p.window/Math.max(1,p.households)+jitter:p.window*u*u)+(barrier?10:0);
  jobs.push({id,arrival,duration:duration*(barrier?1.25:1),barrier,liters:20});
 }
 // Supported arm changes logistics only: earlier refill and shorter repair; no extra water/taps.
 const repair=policy==='supported'?p.repairMinutes/2:p.repairMinutes;
 const refillTime=policy==='supported'?p.refillAt*.75:p.refillAt;
 const endOutage=p.outageAt+repair;
 const events=jobs.filter(j=>j.arrival<=p.window).map(j=>({t:j.arrival,type:'arrival',job:j}));
 events.push({t:refillTime,type:'refill'},{t:p.outageAt,type:'boundary'},{t:endOutage,type:'boundary'},{t:p.window,type:'close'});
 let stock=p.initialStock,acceptedRefill=0,spilled=0,consumed=0,busy=0,t=0,area=0,stockBlocked=0,lastQueue=0,lastStockBlocked=false;const queue=[],served=[],timeline=[];
 while(events.length){events.sort((a,b)=>a.t-b.t);const next=events[0].t;if(next>p.window)break;
  area+=(next-t)*lastQueue;stockBlocked+=(next-t)*(lastStockBlocked?1:0);t=next;
  const batch=[];while(events.length&&events[0].t===t)batch.push(events.shift());
  for(const e of batch){if(e.type==='arrival')queue.push(e.job);if(e.type==='finish'){busy--;served.push(e.job);}if(e.type==='refill'){const add=Math.min(p.refillLiters,p.tankCapacity-stock);stock+=add;acceptedRefill+=add;spilled+=p.refillLiters-add;}}
  queue.sort((a,b)=>a.arrival-b.arrival||a.id-b.id);
  while(queue.length&&busy<p.servers&&t<p.window){const j=queue[0];
   if(stock<j.liters||t+j.duration>p.window||(repair>0&&t<endOutage&&t+j.duration>p.outageAt))break;
   queue.shift();stock-=j.liters;consumed+=j.liters;busy++;j.start=t;j.end=t+j.duration;events.push({t:j.end,type:'finish',job:j});
  }
  lastQueue=queue.length;lastStockBlocked=queue.length>0&&stock<queue[0].liters;
  timeline.push({time:t,queue:queue.length,stock});
 }
 const waits=served.map(j=>j.start-j.arrival).sort((a,b)=>a-b),mean=waits.length?waits.reduce((a,b)=>a+b,0)/waits.length:null;
 const group=barrier=>{const all=jobs.filter(j=>j.barrier===barrier),done=served.filter(j=>j.barrier===barrier);return {demand:all.length,completed:done.length,completionRate:all.length?done.length/all.length:null,meanWait:done.length?done.reduce((s,j)=>s+j.start-j.arrival,0)/done.length:null};};
 return {policy,demand:jobs.length,completed:served.length,unserved:jobs.length-served.length,notArrived:jobs.filter(j=>j.arrival>p.window).length,waitingAtClose:queue.length,mean,p95:waits.length?waits[Math.ceil(.95*waits.length)-1]:null,waterDistributed:consumed,remainingStock:stock,acceptedRefill,spilled,meanQueue:area/p.window,peakQueue:Math.max(0,...timeline.map(x=>x.queue)),stockBlockedMinutes:stockBlocked,utilization:served.reduce((s,j)=>s+j.duration,0)/(p.servers*p.window),groups:{barrier:group(true),other:group(false)},timeline,served};
}
export function resilienceComparison(params={}){return Object.fromEntries(['walkin','scheduled','supported'].map(k=>[k,resilience(params,k)]));}
export function replicate(params={},n=30){if(!Number.isInteger(n)||n<2||n>100)throw Error('Use 2–100 independent replications');const values=[];for(let i=0;i<n;i++){const r=resilienceComparison({...params,seed:(params.seed??42)+i*7919});values.push(r.supported.completed-r.scheduled.completed);}const mean=values.reduce((a,b)=>a+b,0)/n,sd=Math.sqrt(values.reduce((s,x)=>s+(x-mean)**2,0)/(n-1));return {n,mean,standardError:sd/Math.sqrt(n),values};}
