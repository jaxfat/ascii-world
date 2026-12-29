// ================= online: everyone who has this page open plays in the same world =================
// The world is generated from the same formulas on every screen, so only players travel over the wire:
// each page puts its own position, layer, vehicle, colour and last staff shot in its room presence
// (about 10 times a second) and draws everyone else's. Nothing is stored; with no room it is single player.
const NET={room:null,user:null,peers:new Map(),names:{},n:1,col:[255,211,107],css:'',sent:0,shot:null,t0:Date.now(),on:false,skew:0};
const num=(v,a,b,d=0)=>Number.isFinite(v)?clamp(v,a,b):d;
function cssRGB(css){   // a CSS colour from the platform as [r,g,b]
  try{const c=document.createElement('canvas').getContext('2d');c.fillStyle='#000';c.fillStyle=css;const h=c.fillStyle;
    if(h[0]==='#'&&h.length===7)return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))}catch(e){}
  return null;
}
// Outside Claude (on kifer.ai, or as a plain file) the same calls go through a small relay on Cloudflare:
// a WebSocket that passes each player's presence to everyone else in the world.
const RELAY='wss://ascii-world.kifer-ai.workers.dev/ws';
function relayRoom(url){
  let ws=null,me='me',mine={},retry=1000;const fns=[],peers=new Map();
  const mk=(id,p)=>({peer:String(id).slice(0,40),by:null,isMe:false,sameTab:false,kind:'viewer',guest:false,presence:(p&&typeof p==='object'&&!Array.isArray(p))?p:{}});
  const snap=()=>[{peer:me,by:null,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:mine},...peers.values()];
  const fire=(joined,left)=>{const ps=snap();for(const f of fns)f({peers:ps,joined,left,updated:[]})};
  const send=()=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify({t:'p',p:mine}))};
  function open(){
    try{ws=new WebSocket(url)}catch(e){return}
    ws.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch(x){return}if(!d||typeof d!=='object')return;
      if(d.t==='hi'){me=String(d.me);if(Number.isFinite(d.now))NET.skew=d.now-Date.now();peers.clear();const j=[];for(const q of Array.isArray(d.peers)?d.peers:[]){const p=mk(q.id,q.p);peers.set(p.peer,p);j.push(p)}retry=1000;fire(j,[]);send()}
      else if(d.t==='p'){const isNew=!peers.has(String(d.id));const p=mk(d.id,d.p);peers.set(p.peer,p);fire(isNew?[p]:[],[])}
      else if(d.t==='brain'||d.t==='act'||d.t==='rep')BRAIN.msg(d);
      else if(d.t==='bye'){const p=peers.get(String(d.id));if(p){peers.delete(p.peer);fire([],[p])}}};
    ws.onclose=()=>{const l=[...peers.values()];peers.clear();if(l.length)fire([],l);if(BRAIN.via==='relay')BRAIN.status(false);setTimeout(open,retry);retry=Math.min(30000,retry*2)};
  }
  open();
  return {raw(o){const s=JSON.stringify(o);if(!ws||ws.readyState!==1||s.length>1800)return false;ws.send(s);return true},
    presence(patch){for(const k in patch){if(patch[k]===null)delete mine[k];else mine[k]=patch[k]}send();return Promise.resolve()},
    onPeers(f){fns.push(f);setTimeout(()=>f({peers:snap(),joined:[],left:[],updated:[]}),0);return()=>{}}};
}
async function netStart(){
  if(!window.claude||typeof window.claude.use!=='function'){   // not inside Claude: play online through the relay
    if(typeof WebSocket==='undefined')return;
    NET.col=hue(Math.random(),.62).map(v=>v|0);
    NET.room=relayRoom(RELAY);
    NET.room.onPeers(ch=>{
      for(const p of ch.left){NET.peers.delete(p.peer);if(S.playing)msg('A player left the world.',2500)}
      for(const p of ch.peers)if(!p.sameTab)netPeer(p);
      NET.n=ch.peers.length||1;
      for(const p of ch.joined)if(NET.on&&S.playing)msg('A player joined the world.',2500);
      NET.on=true;
    });
    return;
  }
  let room=null;
  try{room=await window.claude.use('room')}catch(e){}
  if(!room)return;
  NET.room=room;
  try{NET.user=await window.claude.use('user')}catch(e){}
  if(NET.user){
    try{const me=await NET.user.me();if(me&&me.color){const c=cssRGB(me.color);if(c){NET.col=c;NET.css=me.color}}}catch(e){}
    try{const id=await NET.user.id();if(id)room.presence({id}).catch(()=>{})}catch(e){}
  }
  if(NET.css)room.presence({who:{c:NET.css,t:NET.t0}}).catch(()=>{});
  room.onPeers(ch=>{
    for(const p of ch.left){NET.peers.delete(p.peer);if(p.kind==='viewer'&&!p.isMe&&S.playing)msg('A player left the world.',2500)}
    for(const p of ch.peers)if(!p.sameTab&&p.kind==='viewer')netPeer(p);
    NET.n=ch.peers.filter(p=>p.kind==='viewer').length||1;
    for(const p of ch.joined)if(!p.sameTab&&p.kind==='viewer'&&!p.isMe&&NET.on&&S.playing)msg('A player joined the world.',2500);
    NET.on=true;
  },()=>{NET.room=null;NET.peers.clear();NET.n=1});
}
// one other player, from their presence (untrusted: every number is checked and clamped)
function netPeer(p){
  const q=p.presence||{},P=Array.isArray(q.p)?q.p:null;
  let o=NET.peers.get(p.peer);
  if(!P){if(o)o.ok=false;return}
  const x=num(P[0],0,N),y=num(P[1],0,N),z=num(P[2],-50,500),a=num(P[3],-7,7);
  if(!o){o={t:PLAYER,x,y,z,h:2.9,k:(hash(p.peer.length,p.peer.charCodeAt(0)||0)*997)|0,far:true,c:[230,230,230],
    tag:{t:TAG,x,y,z,h:1.2,k:0,far:true,art:null,c:[230,230,230]},peer:p.peer,by:p.by,name:'',shotT:0};NET.peers.set(p.peer,o)}
  o.ok=true;o.tx=x;o.ty=y;o.tz=z;o.a=a;o.layer=q.l===1?1:0;o.inside=!!q.in;o.ride=q.r===1||q.r===2?q.r:0;o.gems=num(q.g,0,12);
  if(Array.isArray(q.c)&&q.c.length===3){o.c=q.c.map(v=>num(v,40,255,200));o.tag.c=o.c}
  if(p.by==null&&typeof q.id==='string')o.by=q.id.slice(0,64);
  // a staff shot: draw the bolt flying (it lands on their screen, not ours)
  if(Array.isArray(q.s)&&q.s.length===7&&q.s[0]!==o.shotT&&o.layer===S.layer){
    const s=q.s.map(v=>num(v,-1e7,1e7));o.shotT=q.s[0];
    for(let j=0;j<6;j++)FX.push({t:SPARK,x:((s[1]+s[4]*j*.02)%N+N)%N,y:((s[2]+s[5]*j*.02)%N+N)%N,z:s[3]+s[6]*j*.02,vx:s[4],vy:s[5],vz:s[6],g:0,h:1.2,life:.9,col:o.c,k:j});
  }
  netName(o);
}
async function netName(o){
  if(o.name||!o.by||!NET.user||o.asked)return;o.asked=true;
  let nm='';
  try{const ps=await NET.user.profiles([o.by]);nm=(ps&&ps[o.by]&&ps[o.by].name)||''}catch(e){}
  setTag(o,nm||'Someone');
}
function setTag(o,nm){o.name=String(nm).replace(/[^\x20-\x7e]/g,'').slice(0,18)||'Someone';o.tag.art=[pad([' '+o.name+' '])]}
// every frame: glide everyone toward where they last said they were, and tell the room where we are
function netStep(dt,now){
  const k=Math.min(1,dt*9);
  for(const o of NET.peers.values()){
    if(!o.ok)continue;
    if(!o.tag.art)setTag(o,NET.user?'Someone':'Player '+o.peer.slice(-4).toUpperCase());
    o.x=((o.x+wd(o.tx-o.x)*k)%N+N)%N;o.y=((o.y+wd(o.ty-o.y)*k)%N+N)%N;
    const foot=o.ride===1?CARH:o.ride===2?3.5:FOOT;o.z+=((o.tz-foot)-o.z)*k;
    o.t=o.ride===1?CAR:o.ride===2?FCAR:PLAYER;o.h=2.9;o.kd=o.ride===2?'fly':'sedan';o.fly=o.ride===2;o.v=9;
    o.tag.x=o.x;o.tag.y=o.y;o.tag.z=o.z+o.h+.5;
  }
  if(!NET.room||now-NET.sent<100)return;
  NET.sent=now;
  const r1=v=>Math.round(v*10)/10;
  const pr=S.playing?{p:[r1(S.px),r1(S.py),r1(S.pz),Math.round(S.a*100)/100],l:S.layer,in:S.inside?1:0,r:S.ride?(S.ride.fly?2:1):0,
    c:NET.col,g:GEMS.filter(g=>g.got).length,s:NET.shot}:{p:null};
  NET.room.presence(pr).catch(()=>{});
}
function netShot(x,y,z,vx,vy,vz){const r=v=>Math.round(v*10)/10;NET.shot=[Date.now()%1e7,r(x),r(y),r(z),r(vx),r(vy),r(vz)]}

