// ================= brains: who is thinking for the city =================
// built-in  - always there: reflex() and director(), no model needed
// local     - the page is served by brain/server.mjs on this computer: plain requests to /brain/*
// relay     - the public site, when the owner's brain is connected to the Cloudflare relay: messages over the game's WebSocket
// kifer   - on kifer.ai: the site's own agent answers for residents and grants wishes (21e-kifer.js)
// A model only ever returns words and actions. Both are cleaned here again before use. Protocol: docs/PROTOCOL.md
const BRAIN={on:false,via:'',model:'',wait:new Map(),n:0,next:0,busy:false,
  ctx(r,text){const m=memOf(r);return {npc:r.id,text,name:MEM.me,met:m.n,notes:m.notes.slice(-3),mood:r.mood,doing:cleanText(r.doing,60),place:r.place,hist:HIST.slice(-5,-1).map(h=>({who:h.who==='Visitor'?'Visitor':'You',text:h.text.slice(0,140)})),obs:observe(true)}},
  async talk(r,text){
    const c=this.ctx(r,text);
    if(this.via==='kifer')return kiferTalk(r,c);
    if(this.via==='local'){const q=await fetch('/brain/talk',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(c),signal:AbortSignal.timeout(45000)});return q.ok?q.json():null}
    if(!NET.room||!NET.room.raw)return null;const id=++this.n;
    return new Promise(ok=>{this.wait.set(id,ok);setTimeout(()=>{if(this.wait.delete(id))ok(null)},45000);if(!NET.room.raw({t:'say',q:id,c})){this.wait.delete(id);ok(null)}});
  },
  status(on,model,via){const was=this.on;this.on=!!on;this.model=cleanText(model,40);this.via=on?via:'';if(this.on&&!was){this.next=performance.now()+4000;if(S.playing)msg('The residents are now thinking with a model.',3000)}if(S.talk)mindLabel()},
  msg(d){   // from the relay. A page served by the brain itself already has it, so the relay's copy is ignored there
    if(this.via==='local')return;
    if(d.t==='brain'){if(this.via!=='kifer')this.status(d.on===true,d.model,'relay')}
    else if(d.t==='act')runActs(d.acts,'director');
    else if(d.t==='rep'){const f=this.wait.get(d.q);if(f){this.wait.delete(d.q);f({text:typeof d.text==='string'?d.text:'',acts:d.acts,note:typeof d.note==='string'?d.note:''})}}
  },
};
// what a brain may know: ids and numbers only, nothing a player typed
function observe(short){
  const h=Math.round(S.t*240)/10,o={hour:h,wet:Math.round(WET*10)/10,at:nearPlace(),near:RES.filter(r=>r.dv<40).map(r=>r.id).slice(0,6),traffic:W.tr,lights:W.lm};
  if(!short){o.online=NET.n;o.res=RES.map(r=>[r.id,r.place,r.mood,r.path.length?1:0]);}return o;
}
function nearPlace(){if(!S.playing||S.layer)return '';const x=wd(S.px-CX),y=wd(S.py-CY);let b='',bd=90;for(const p of PLACE_IDS){const d=Math.hypot(PLACES[p].x-x,PLACES[p].y-y);if(d<bd){bd=d;b=p}}return b}
async function brainStep(now){
  kiferStep(now);if(!BRAIN.on||BRAIN.via==='kifer'||now<BRAIN.next||document.hidden)return;BRAIN.next=now+30000;
  if(BRAIN.via==='relay'){NET.room&&NET.room.raw&&NET.room.raw({t:'obs',o:observe()});return}
  if(BRAIN.busy)return;BRAIN.busy=true;
  try{const q=await fetch('/brain/director',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(observe()),signal:AbortSignal.timeout(90000)});if(q.ok){const d=await q.json();runActs(d.acts,'director')}else if(q.status===503)BRAIN.status(false)}
  catch(e){}finally{BRAIN.busy=false}
}
async function brainStart(){
  if(!/^(localhost|127\.0\.0\.1)$/.test(location.hostname))return;   // only the brain server's own page looks for it
  const look2=async()=>{try{const q=await fetch('/brain/health',{signal:AbortSignal.timeout(4000)});if(q.ok){const d=await q.json();BRAIN.status(d.ok===true,d.model,'local')}}catch(e){BRAIN.status(false)}};
  await look2();setInterval(look2,20000);
}
function mindStep(dt,now,E){powersStep(dt,now,E);residentsStep(dt,now,E);talkStep(now);director(now,E);brainStep(now)}
