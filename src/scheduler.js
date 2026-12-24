import {MemoryManager} from './algorithms.js';

export const SAMPLE_RAW = `0, 0, 1, 1, 192, 0, 0, 0, 0\n0, 1, 3, 32, 0, 0, 0, 0, 0\n0, 1, 1, 416, 0, 0, 0, 0, 0\n0, 1, 3, 32, 0, 0, 0, 0, 0\n0, 1, 1, 160, 0, 0, 0, 0, 0\n0, 1, 3, 128, 0, 0, 0, 0, 0\n7, 1, 2, 108, 0, 0, 0, 0, 0\n7, 1, 2, 256, 0, 0, 0, 0, 0\n7, 1, 2, 80, 0, 0, 0, 0, 0`;

export function initialProcesses(){return [
  {pid:'P1',arrival:0,memory:96,burst:4,priority:0},{pid:'P2',arrival:1,memory:160,burst:3,priority:1},
  {pid:'P3',arrival:2,memory:128,burst:5,priority:1},{pid:'P4',arrival:3,memory:64,burst:2,priority:2}
].map(p=>({...p,remaining:p.burst,status:'Input',allocated:false,everRun:false,level:0}));}

export function createState({total=1024,algorithm='First Fit',quantum=1,processes=initialProcesses()}={}){
 const ps=processes.map(p=>({...p,remaining:p.remaining??p.burst,status:p.status??'Input',allocated:false,everRun:false,level:0}));
 return {total,algorithm,quantum,time:0,processes:ps,input:ps.map(p=>p.pid),pending:[],queues:[[],[],[]],running:null,events:[{time:0,text:'Dispatcher initialized. Input processes await arrival.'}],memory:new MemoryManager(total,algorithm).snapshot(),paused:true,finished:false};
}

// One dispatcher tick. Ordering: dispatch arrivals, retry memory waiters,
// select/resume highest priority job, execute one quantum slice, then dispatch
// any process that arrived exactly at the new timer value on the next tick.
export function stepSimulation(state){
 const s=structuredClone(state), mm=MemoryManager.restore(s.memory), log=(text)=>s.events.unshift({time:s.time,text});
 const byId=id=>s.processes.find(p=>p.pid===id);
 // Bring all jobs whose arrival time has been reached into the memory queue.
 for(const id of [...s.input]){const p=byId(id);if(p.arrival<=s.time){s.input=s.input.filter(x=>x!==id);p.status='Pending memory';s.pending.push(id);log(`${p.pid} arrived and entered the user job queue.`);}}
 // Retry pending requests in FIFO order; an unallocatable large job does not
 // block later smaller jobs (preserving all processes while allowing progress).
 for(const id of [...s.pending]){const p=byId(id), result=mm.memAlloc(p.memory,p.pid);if(result.ok){s.pending=s.pending.filter(x=>x!==id);p.allocated=true;p.offset=result.offset;p.status='Ready';p.level=0;s.queues[0].push(id);log(`${p.pid} allocated ${p.memory} MB at ${result.offset} MB; entered feedback queue 1.`);}}
 // If a runnable process is already selected, continue it. Otherwise pick top queue.
 if(!s.running){for(let i=0;i<s.queues.length;i++)if(s.queues[i].length){const id=s.queues[i].shift(),p=byId(id);s.running=id;p.status='Running';if(p.everRun)log(`SIGCONT: ${p.pid} resumed in feedback queue ${i+1}.`);break;}}
 if(s.running){const p=byId(s.running);p.remaining-=s.quantum;p.everRun=true;log(`CPU ran ${p.pid} for ${s.quantum}s (${Math.max(0,p.remaining)}s remaining).`);s.time+=s.quantum;
   if(p.remaining<=0){log(`SIGINT: ${p.pid} terminated; ${mm.memFree(p.pid)} memory block(s) released and adjacent free blocks merged.`);p.status='Finished';p.allocated=false;s.running=null;}
   else { // Round-robin feedback: rotate one level down at each quantum boundary.
     s.queues[Math.min(p.level+1,s.queues.length-1)].push(p.pid);p.level=Math.min(p.level+1,s.queues.length-1);p.status=`Ready · Q${p.level+1}`;s.running=null;log(`SIGTSTP: ${p.pid} preempted and demoted to feedback queue ${p.level+1}.`);
   }
 } else s.time+=s.quantum;
 s.memory=mm.snapshot();s.finished=s.processes.every(p=>p.status==='Finished');if(s.finished)log('All processes finished; all queues are empty.');
 return s;
}
