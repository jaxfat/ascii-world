// ================= input =================
const keys={};
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||(S.talk&&e.target.tagName==='BUTTON'&&/Enter|Space/.test(e.code)))return;
  keys[e.code]=1;
  if(/^Digit[1-5]$/.test(e.code)){setDetail(DET[+e.code[5]]);return}
  if(e.code==='KeyL'&&!e.repeat){S.live?endLive():startLive(true);return}
  if(S.live&&$('start').hidden){if(e.code==='KeyN'||e.code==='ArrowRight'){nextCam(1);return}if(e.code==='KeyB'||e.code==='ArrowLeft'){nextCam(-1);return}if(e.code==='KeyP'){S.live.hold=!S.live.hold;return}if(e.code==='KeyH'){S.live.bare=!S.live.bare;return}}
  if(e.code==='KeyE'&&!e.repeat&&talkKey()){e.preventDefault();keys.KeyE=0;return}
  if(e.code==='KeyO'&&!e.repeat&&S.playing){toggleWho();return}
  if(S.aboard&&/^Key[FG]$/.test(e.code))return;
  if(e.code==='KeyT'&&S.ride){S.chase=!S.chase;return}
  if((e.code==='KeyK'||e.code==='KeyT')&&!e.repeat&&S.playing&&KIFER.link()){e.preventDefault();openWish();return}
  if(e.code==='KeyF'&&S.playing&&!S.ride&&!S.inside){S.fly=!S.fly;S.vz=0;msg(S.fly?'Flying':'Walking',1200)}
  if(e.code==='KeyG'&&!e.repeat)toggleRide();
  if(e.code==='KeyM'&&S.playing)S.map=!S.map;
  if(e.code==='KeyV'&&S.playing)toggleView();
  if(e.code==='KeyX'&&S.playing)fire(performance.now());
  if(e.code==='Enter'&&!S.playing)startPlay();
  if(/^(Key[WASDQE]|Arrow|Space)/.test(e.code)){e.preventDefault();if(!S.playing&&!S.live&&$('start').hidden)startPlay()}
});
addEventListener('keyup',e=>{keys[e.code]=0});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
let drag=null;
cv.addEventListener('pointerdown',e=>{
  if(S.playing&&e.button===0&&document.pointerLockElement===cv)fire(performance.now());
  if(S.playing&&e.pointerType==='mouse'&&document.pointerLockElement!==cv){try{const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(_){}}
  drag={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove',e=>{
  if(document.pointerLockElement===cv||!drag)return;
  S.a+=(e.clientX-drag.x)*.005;S.pitch=clamp(S.pitch+(e.clientY-drag.y)*.06*(12/SET.fs),-rows*.7,rows*.7);drag={x:e.clientX,y:e.clientY};
  if(S.live)S.live.look=performance.now();
});
function toggleView(){S.top=!S.top;msg(S.top?'Top-down view. WASD moves on the map, scroll to zoom, V for 3D.':'3D view.',2600)}
cv.addEventListener('wheel',e=>{if(!S.top||S.inside)return;e.preventDefault();S.zoom=clamp(S.zoom*(e.deltaY>0?1.15:1/1.15),.35,4)},{passive:false});
cv.addEventListener('pointerup',()=>drag=null);cv.addEventListener('pointercancel',()=>drag=null);
document.addEventListener('mousemove',e=>{if(document.pointerLockElement!==cv)return;S.a+=e.movementX*.0022;S.pitch=clamp(S.pitch-e.movementY*.06*(12/SET.fs),-rows*.7,rows*.7)});
document.querySelectorAll('[data-k]').forEach(b=>{
  const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=1;if(!S.playing)startPlay()});
  for(const ev of['pointerup','pointerleave','pointercancel'])b.addEventListener(ev,()=>keys[k]=0);
});
document.querySelectorAll('[data-act]').forEach(b=>b.addEventListener('click',()=>{
  const act=b.dataset.act;
  if(act==='live'){S.live&&$('start').hidden?endLive():startLive(true);return}
  if(!S.playing)startPlay();
  if(act==='wish')openWish();
  else if(act==='fire')fire(performance.now());
  else if(act==='ride')toggleRide();
  else if(act==='view')toggleView();
  else if(act==='fly'){if(!S.ride&&!S.inside){S.fly=!S.fly;S.vz=0;msg(S.fly?'Flying':'Walking',1200)}}else S.map=!S.map;
}));
function startPlay(){
  $('start').hidden=true;$('cambar').hidden=true;document.body.classList.add('playing');S.playing=true;S.live=null;S.fly=false;S.inside=null;S.ride=null;S.top=false;S.pitch=0;S.aboard=null;
  // start on the Southbank Riverwalk beside the Main Street Bridge, looking across the river at the skyline
  const b=S.back;S.back=null;
  if(b){S.px=b.px;S.py=b.py;S.a=b.a;S.fly=b.fly;S.pitch=b.pitch;S.layer=0}else{S.px=CX+24;S.py=CY+163;S.a=-Math.PI/2-.12;S.pitch=rows*.1}
  streamTiles(300);
  S.pz=b?b.pz:Math.max(ground(S.px,S.py),WL)+FOOT;camZ=S.pz;if(!b){S.sx=S.px;S.sy=S.py;S.hearts=S.maxH}
  reseed();if(!b)msg(matchMedia('(pointer:coarse)').matches?'Welcome to Jacksonville. Walk up and talk!':'Welcome to Jacksonville. Press E to talk to anyone, O to see who is about, G to drive, L for the live view.',6000);
}
// ================= live view: cameras around the city that switch by themselves =================
const cam=(n,ty,o)=>Object.assign({n,ty,x:0,y:0,z:5,a:0,p:0,pan:.25,dur:14000},o),HP=Math.PI/2;
const CAMS=[
  cam('SKYLINE','HIGH VIEW',{x:-150,y:286,z:92,a:-1.12,p:.03,pan:.2,dur:16000}),
  cam('SOUTHBANK RIVERWALK','RIVER CAM',{x:16,y:165,z:7,a:-HP-.1,p:.26,pan:.32}),
  cam('BAY STREET','STREET CAM',{x:-116,y:-55,z:7,a:-.02,p:.08,pan:.16}),
  cam('TRAFFIC UNIT','CHASE CAM',{fol:'car',dur:18000}),
  cam('ACOSTA BRIDGE','BRIDGE CAM',{x:-96,y:182,z:12,a:-2.35,p:.02,pan:.3}),
  cam('DOWNTOWN','HIGH VIEW',{x:-250,y:120,z:112,a:-.72,p:-.16,pan:.25}),
  cam('SKYWAY','ON BOARD',{fol:'sky',dur:20000}),
  cam('MAIN STREET BRIDGE','BRIDGE CAM',{x:104,y:160,z:9,a:-2.15,p:.08,pan:.2}),
  cam('LAURA STREET','STREET CAM',{x:9.4,y:12,z:6,a:-HP-.1,p:.14,pan:.16}),
  cam('NEWS HELICOPTER','SKY CAM',{fol:'heli',dur:20000}),
  cam('FRIENDSHIP FOUNTAIN','PARK CAM',{x:6,y:250,z:7,a:-.98,p:.04,pan:.25}),
  cam('RIVER TAXI','ON BOARD',{fol:'boat',dur:18000}),
  cam('FLORIDA THEATRE','STREET CAM',{x:140,y:-139,z:5,a:.95,p:.1,pan:.24}),
  cam('STADIUM','HIGH VIEW',{x:292,y:-168,z:74,a:-.76,p:-.2,pan:.22}),
  cam('JAMES WELDON JOHNSON PARK','PARK CAM',{x:-9,y:-262,z:6,a:-2.25,p:.1,pan:.25}),
  cam('SPRINGFIELD','STREET CAM',{x:22,y:-630,z:7,a:-.42,p:0,pan:.2}),
  cam('DAMES POINT','RIVER CAM',{x:478,y:-470,z:16,a:1.02,p:.06,pan:.25}),
  cam('RIVERPLACE','HIGH VIEW',{x:330,y:310,z:96,a:-2.45,p:-.13,pan:.25}),
];
function startLive(fromUser){
  document.body.classList.remove('playing');
  if(S.inside||S.layer){if(fromUser)msg('The live view needs you outside, on the surface.',2500);return}
  if(S.talk)closeTalk(true);S.aboard=null;S.race=null;
  if(S.playing){S.back={px:S.px,py:S.py,pz:S.pz,a:S.a,fly:S.fly&&!S.ride,pitch:S.pitch};if(S.ride)toggleRide();S.playing=false}
  if(document.pointerLockElement)document.exitPointerLock();
  if(fromUser){$('start').hidden=true;$('cambar').hidden=false}
  S.live=S.live||{i:0,t0:0,hold:false,look:0};S.top=false;S.map=false;msgs.length=0;goCam(S.live.i);
}
function endLive(){S.live=null;startPlay()}
function nextCam(d){goCam((S.live.i+d+CAMS.length)%CAMS.length)}
function goCam(i){
  const L=S.live,C=CAMS[i];L.i=i;L.t0=performance.now();L.a0=null;S.cut=L.t0;L.v=null;L.n=(L.n||0)+1;
  if(C.fol==='car'){const c=VEH.filter(v=>v.e&&!v.fly&&!v.parked&&v.kd!=='bus'&&Math.hypot(wd(v.x-CX),wd(v.y-CY-40))<330);L.v=c[(Math.random()*c.length)|0]||null;if(!L.v){nextCam(1);return}}
  liveStep(L.t0,0,true);streamTiles(220);if(!C.fol||C.fol==='heli')reseed();
}
function liveStep(now,dt,snap){
  const L=S.live,C=CAMS[L.i],t=(now-L.t0)/1000,free=now-L.look<6000;let x,y,z,a,p=C.p;
  if(C.fol==='car'){const v=L.v;if(!v||!v.e){if(!snap)nextCam(1);return}L.h=snap||L.h===undefined?v.a:L.h+wrapA(v.a-L.h)*Math.min(1,dt*2.4);a=L.h;x=wd(v.x-CX)-Math.cos(a)*17;y=wd(v.y-CY)-Math.sin(a)*17;z=v.z+7.2;p=-.1}
  else if(C.fol==='sky'){const q=TRAINS[L.n%3],A=skyAt(q.s+q.dir*9);L.h=snap||L.h===undefined?A[2]+(q.dir<0?Math.PI:0):L.h+wrapA(A[2]+(q.dir<0?Math.PI:0)-L.h)*Math.min(1,dt*1.8);x=A[0];y=A[1];z=A[3]+3;a=L.h+Math.sin(t*.35)*.35;p=.03}
  else if(C.fol==='heli'){x=wd(HELI.x-CX)*1.08;y=wd(HELI.y-CY)*1.08;z=HELI.z+3;a=Math.atan2(-60-y,10-x);p=-.3}
  else if(C.fol==='boat'){const b=BOATS[L.n%3];x=wd(b.x-CX)-Math.cos(b.a)*13;y=wd(b.y-CY)-Math.sin(b.a)*13;z=WL+7;a=b.a+Math.sin(t*.25)*.7;p=.08}
  else{x=C.x;y=C.y;z=CITYZ+C.z;a=C.a+Math.sin(t*.32-.9)*C.pan}
  S.px=(CX+x+N)%N;S.py=(CY+y+N)%N;S.pz=camZ=z;if(!free){S.a=snap?a:S.a+wrapA(a-S.a)*Math.min(1,dt*6);S.pitch=snap?p*rows:S.pitch+(p*rows-S.pitch)*Math.min(1,dt*4)}
  if(!snap&&!L.hold&&now-L.t0>C.dur)nextCam(1);
}
$('play').addEventListener('click',startPlay);
$('watch').addEventListener('click',()=>startLive(true));
$('camnext').addEventListener('click',()=>S.live&&nextCam(1));$('camprev').addEventListener('click',()=>S.live&&nextCam(-1));
$('camhold').addEventListener('click',()=>{if(S.live){S.live.hold=!S.live.hold;$('camhold').textContent=S.live.hold?'Resume':'Hold'}});
$('camplay').addEventListener('click',()=>{const L=S.live;if(!L)return;S.back=null;const h=!CAMS[L.i].fol&&CAMS[L.i].z<20;const p={px:S.px,py:S.py,a:S.a,pitch:0,fly:!h&&!isNight(env(S.t)),pz:h?Math.max(ground(S.px,S.py),WL)+FOOT:S.pz};S.back=p;startPlay()});
function setDetail(fs){SET.fs=fs;res.value=String(fs);const k=S.pitch/Math.max(1,rows);resize();S.pitch=k*rows;const i=DET.indexOf(fs);msg(i>0?`Ultra fine X${i}: ${cols} x ${rows} = ${(cols*rows).toLocaleString('en-US')} characters`:`${cols} x ${rows} characters`,2200)}

// lab controls
const look=$('look'),tint=$('tint'),res=$('res'),sh=$('shadows'),ed=$('edges'),ob=$('objects'),mb=$('mobs'),wds=$('words'),tod=$('tod'),spd=$('spd'),fpsEl=$('fps'),wx=$('wx'),rt=$('rt'),snd=$('snd');
function syncUI(){look.value=SET.look;tint.value=SET.tint;res.value=SET.fs;sh.checked=SET.shadows;ed.checked=SET.edges;ob.checked=SET.objects;mb.checked=SET.mobs;wds.checked=SET.words;wx.value=SET.wx;rt.checked=SET.real;snd.checked=SET.sound}
wds.addEventListener('change',()=>{SET.words=wds.checked});
look.addEventListener('change',()=>{SET.look=+look.value;BGS=new Array(32768)});
tint.addEventListener('change',()=>{SET.tint=+tint.value;BGS=new Array(32768)});
res.addEventListener('change',()=>setDetail(+res.value));
wx.addEventListener('change',()=>{SET.wx=+wx.value});rt.addEventListener('change',()=>{SET.real=rt.checked});snd.addEventListener('change',()=>{SET.sound=snd.checked});
sh.addEventListener('change',()=>{SET.shadows=sh.checked});
ed.addEventListener('change',()=>{SET.edges=ed.checked});
ob.addEventListener('change',()=>{SET.objects=ob.checked});
mb.addEventListener('change',()=>{SET.mobs=mb.checked;if(!SET.mobs)for(const m of MOBS)m.dying=true});
tod.addEventListener('input',()=>{S.t=+tod.value;S.ownTime=true});

