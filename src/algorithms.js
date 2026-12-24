export const ALGORITHMS = ['First Fit','Next Fit','Best Fit','Worst Fit'];

// Doubly linked list of contiguous memory areas. Offsets are always derived from
// the partition chain, and every mutating operation restores reciprocal links.
export class MemoryManager {
  constructor(total = 1024, algorithm = 'First Fit', blocks = null, nextFitPointer = 0) {
    this.total = total; this.algorithm = algorithm; this.head = null; this.nextFitPointer = nextFitPointer;
    const seed = blocks || [{offset:0,size:total,allocated:false,pid:null}];
    seed.forEach(b => this.append({...b})); this.assertValid();
  }
  append(b) { const n={...b,prev:null,next:null}; if(!this.head){this.head=n;return n;} let t=this.head; while(t.next)t=t.next; t.next=n;n.prev=t;return n; }
  blocks(){const a=[];for(let n=this.head;n;n=n.next)a.push({offset:n.offset,size:n.size,allocated:n.allocated,pid:n.pid??null});return a;}
  assertValid(){let off=0,prev=null;for(let n=this.head;n;n=n.next){if(n.prev!==prev||n.offset!==off||n.size<=0)throw Error('Memory partition/link invariant failed');off+=n.size;prev=n;}if(off!==this.total)throw Error(`Memory partitions total ${off}, expected ${this.total}`);}
  memChk(size){return [...function* (h){for(let n=h;n;n=n.next)yield n;}(this.head)].some(b=>!b.allocated&&b.size>=size);}
  find(size){const free=this.blocksNodes().filter(b=>!b.allocated&&b.size>=size);if(!free.length)return null;
    if(this.algorithm==='Best Fit')return free.reduce((a,b)=>a.size<=b.size?a:b);
    if(this.algorithm==='Worst Fit')return free.reduce((a,b)=>a.size>=b.size?a:b);
    if(this.algorithm==='Next Fit'){const ordered=[...free.filter(b=>b.offset>=this.nextFitPointer),...free.filter(b=>b.offset<this.nextFitPointer)];return ordered[0]||null;}
    return free[0];
  }
  blocksNodes(){const a=[];for(let n=this.head;n;n=n.next)a.push(n);return a;}
  memAlloc(size,pid){if(!Number.isFinite(size)||size<=0)throw Error('Memory request must be greater than zero.');const b=this.find(size);if(!b)return {ok:false,reason:this.freeMemory()>=size?'External fragmentation: no contiguous block is large enough.':'Insufficient free memory.'};
    const start=b.offset;if(b.size===size){b.allocated=true;b.pid=pid;}else{const rest={offset:b.offset+size,size:b.size-size,allocated:false,pid:null,next:b.next,prev:b};if(b.next)b.next.prev=rest;b.next=rest;b.size=size;b.allocated=true;b.pid=pid;}
    if(this.algorithm==='Next Fit')this.nextFitPointer=(start+size)%this.total;this.assertValid();return {ok:true,offset:start,size};
  }
  memFree(pid){let count=0;for(let b=this.head;b;b=b.next)if(b.allocated&&String(b.pid)===String(pid)){b.allocated=false;b.pid=null;count++;}if(count)this.memMerge();return count;}
  memMerge(){for(let b=this.head;b&&b.next;){if(!b.allocated&&!b.next.allocated){b.size+=b.next.size;b.next=b.next.next;if(b.next)b.next.prev=b;}else b=b.next;}this.assertValid();}
  freeMemory(){return this.blocks().filter(b=>!b.allocated).reduce((s,b)=>s+b.size,0);}
  metrics(){const bs=this.blocks(),used=bs.filter(b=>b.allocated).reduce((s,b)=>s+b.size,0),free=bs.filter(b=>!b.allocated),largest=free.reduce((m,b)=>Math.max(m,b.size),0);return {total:this.total,used,free:this.total-used,utilization:this.total?used/this.total*100:0,freeBlocks:free.length,allocatedBlocks:bs.length-free.length,externalFragmentation:this.freeMemory()?((this.freeMemory()-largest)/this.freeMemory()*100):0,largestFree:largest};}
  snapshot(){return {total:this.total,algorithm:this.algorithm,nextFitPointer:this.nextFitPointer,blocks:this.blocks()};}
  static restore(s){return new MemoryManager(s.total,s.algorithm,s.blocks,s.nextFitPointer);}
}

export function expectedState(){const m=new MemoryManager(1024,'Next Fit');for(const [pid,size] of [['P0',192],['P1',32],['P2',416],['P3',32],['P4',160],['P5',128]]){const result=m.memAlloc(size,pid);if(!result.ok)throw Error(`Reference workload allocation failed for ${pid}`);}for(const pid of ['P0','P2','P4'])m.memFree(pid);return m;}
export function validateOffsets(){const expected={'First Fit':[0,224,480],'Next Fit':[0,224,480],'Best Fit':[672,224,480],'Worst Fit':[224,332,0]}, req=[108,256,80];return Object.entries(expected).map(([algorithm,offsets])=>{const m=expectedState();m.algorithm=algorithm;const actual=req.map((n,i)=>m.memAlloc(n,`T${i}`).offset??null);return {algorithm,expected:offsets,actual,pass:actual.every((x,i)=>x===offsets[i])};});}
