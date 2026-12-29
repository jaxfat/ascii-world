// ================= loop =================
let last=performance.now(),fpsAcc=0,fpsN=0,fpsT=0;
function step(now){
  if(away){last=now;requestAnimationFrame(step);return}
  const dt=Math.min(.05,(now-last)/1000);last=now;
  const k=keys,run=k.ShiftLeft||k.ShiftRight;
  if(S.playing){
    const fwd=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),str=(k.KeyD?1:0)-(k.KeyA?1:0),turn=(k.ArrowRight?1:0)-(k.ArrowLeft?1:0);
    const topV=S.top&&!S.inside;
    if(!topV)S.a+=turn*dt*1.9;
    const ca=Math.cos(S.a),sa=Math.sin(S.a);let mx=ca*fwd-sa*str,my=sa*fwd+ca*str;let ml=Math.hypot(mx,my);
    // top-down: keys move north/south/east/west on the map and you face where you walk
    if(topV){mx=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0);my=(k.KeyS||k.ArrowDown?1:0)-(k.KeyW||k.ArrowUp?1:0);ml=Math.hypot(mx,my);if(ml)S.a=Math.atan2(my,mx)}
    if(ml>0){mx/=ml;my/=ml}
    if(S.aboard)stepAboard(now);
    else if(S.inside)stepInside(dt,mx,my,run,now);
    else{
    const rv=S.ride,swim=!S.fly&&!rv&&matAt(S.px,S.py)===WATER&&deckNow()<-1e8;
    let sp=rv?(rv.fly?(run?170:80):(run?62:34)):S.fly?(run?150:60):(run?(S.upg>=3?50:38):15);if(swim)sp*=.55;
    S.spd=ml>0?sp:0;
    // towers are solid: slide along walls instead of popping onto the roof
    const blk=(x,y)=>{const i=((y|0)&MASK)*Q+((x|0)&MASK);if(rv&&!rv.fly&&M[i]===WATER&&!(deckAt(x,y)>-1e8&&deckAt(x,y)<S.pz+1))return true;return M[i]===BLDG&&R[i]>S.pz-(S.fly?1.2:1.6)};
    const nx=S.px+mx*sp*dt,ny=S.py+my*sp*dt,qx=mx*1.1,qy=my*1.1;
    if(!blk(nx+qx,ny+qy)){S.px=nx;S.py=ny}else if(!blk(nx+qx,S.py)){S.px=nx}else if(!blk(S.px,ny+qy)){S.py=ny}
    S.px=(S.px%N+N)%N;S.py=(S.py%N+N)%N;
    const gz=Math.max(ground(S.px,S.py),WL,deckNow()),floor=gz+(swim?1:rv&&!rv.fly?CARH:FOOT);
    if(S.fly){const up=(k.Space||k.KeyQ?1:0)-(k.KeyE||k.KeyC?1:0);S.pz=Math.max(floor,Math.min(HMAX+280,S.pz+up*sp*.8*dt))}
    else{
      S.vz-=60*dt;S.pz+=S.vz*dt;
      if(S.pz<=floor){S.pz=floor;S.vz=0;onGround=true}else onGround=S.pz-floor<.3;
      if(k.Space&&onGround&&!swim&&!rv){S.vz=24;onGround=false}
    }
    camZ+=(S.pz-camZ)*Math.min(1,dt*16);
    // doors and portals
    if(!S.fly&&!rv&&!S.layer)for(const B of BLD)if(Math.hypot(wd(B.dx-S.px),wd(B.dy-S.py))<2.2){enterBuilding(B);break}
    if(!S.inside&&!S.layer&&now>S.pcd)for(let n=0;n<PORTALS.length;n++){const p=PORTALS[n];
      if(Math.hypot(wd(p.x-S.px),wd(p.y-S.py))<3.2&&Math.abs(S.pz-FOOT-p.z)<6){usePortal(n,now);break}}
    // cave mouths lead down into the hollow earth; shafts of daylight lead back up
    if(!S.inside&&!rv&&now>S.pcd)for(const c of CAVES){
      if(Math.hypot(wd(c.x-S.px),wd(c.y-S.py))<3.4&&Math.abs(S.pz-FOOT-(S.layer?c.iz:c.z))<8){goLayer(S.layer?0:1,c,now);break}}
    }
    // collect shards
    if(!S.inside)for(const g of GEMS){
      if(g.got||g.L!==S.layer)continue;
      if(Math.hypot(wd(g.x-S.px),wd(g.y-S.py))<5.5&&Math.abs(S.pz-g.z)<12){
        g.got=true;const n=GEMS.filter(q=>q.got).length;
        if(n===GEMS.length){S.won=true;msg('All 12 shards found. The stone circles are awake.',9000)}
        else msg(`Shard found  ${n}/${GEMS.length}`,2500);
      }
    }
    updateMobs(dt,now,env(S.t));
    updateBolts(dt,now);
    S.charge=Math.min(maxCharge(),S.charge+dt*.8);
  }else{for(const m of MOBS)m.dying=true;BOLTS.length=0}
  if(!S.playing)for(let i=MOBS.length-1;i>=0;i--)if((MOBS[i].fade-=dt)<=0)MOBS.splice(i,1);
  if(S.live)liveStep(now,dt);
  if(S.ride){const v=S.ride;v.x=S.px;v.y=S.py;v.a=S.a;v.z=S.pz-(v.fly?2.4:CARH);v.v=S.spd;v.brake=S.spd?0:1}
  const Ts=now/1000;
  for(const o of SP){
    if(o.t===BIRD){const f=o.f,an=Ts*f.w+o.j*.09;o.x=(f.cx+Math.cos(an)*f.r+(o.j%3-1)*3+N)%N;o.y=(f.cy+Math.sin(an)*f.r+((o.j/3)|0)*3+N)%N;o.z=f.z+Math.sin(Ts*1.3+o.j)*2}
    else if(o.t===GEM)o.z=o.z0+Math.sin(Ts*2+o.k)*.6;
  }
  if(SET.real){const j=jaxTime();S.t=((j.h+j.m/60+j.s/3600)/24)%1}else S.t=(S.t+dt*(+spd.value)*.02)%1;
  shareClock(dt,now);
  stepWeather(now,dt);
  if(document.activeElement!==tod)tod.value=S.t;
  // load the tiles coming into view, nearest first
  streamTiles(S.playing?7:10);
  // how deep into the strange lands you are (it drives the pulsing sky), and their names as you cross into them
  const ci=((S.py|0)&MASK)*Q+((S.px|0)&MASK),ew=S.layer?0:EXW[ci]/255;
  S.exw+=(ew-S.exw)*Math.min(1,dt*.7);
  if(S.playing&&!S.inside){
    const rm=M[ci],rn=S.layer?(rm===FUNG?'the Fungus Jungle':rm===CRYST?'the Crystal Fields':rm===WATER?'the Lumen Sea':rm===BASALT?'the Basalt Mesas':null)
      :(ew>.6?(rm===CRYST?'the Crystal Forest':rm===FUNG?'the Fungus Fields':rm===PRISM?'the Rainbow Desert':rm===WATER?'a strange lake':null):null);
    if(rn&&rn!==S.region&&now>(S.rgT||0)){S.region=rn;S.rgT=now+9000;msg(`You enter ${rn}.`,3000)}
    if(!rn&&ew<.2&&!S.layer)S.region=null;
  }
  const E=env(S.t);
  updateCity(now,dt,E);
  mindStep(dt,now,E);
  netStep(dt,now);
  if(SET.shadows)updShadow(E.lx,E.ly,E.lz,20);
  withChase(()=>render(now,E));
  fpsAcc+=dt;fpsN++;
  if(now-fpsT>500){fpsEl.textContent=`${fpsAcc?Math.round(fpsN/fpsAcc):'--'} fps · ${cols}×${rows} chars`;fpsT=now;fpsAcc=0;fpsN=0}
  requestAnimationFrame(step);
}

function start(d){
  if(d&&d.S){Object.assign(S,d.S);Object.assign(SET,d.SET||{});(d.got||[]).forEach((v,i)=>{if(GEMS[i])GEMS[i].got=!!v})}
  if(S.playing)$('start').hidden=true;
  // build the world around you: the nearest tiles now, the rest stream in over the next frames
  streamTiles(350);
  syncUI();tod.value=S.t;camZ=S.pz;
  if(!S.playing)startLive(false);
  resize();addEventListener('resize',resize);
  // warm the shadow map so the first frames are shaded
  const E=env(S.t);updShadow(E.lx,E.ly,E.lz,Q);
  kiferStart();brainStart();
  netStart();   // join everyone else who has this page open, if the page can
  requestAnimationFrame(t=>{last=t;step(t)});
}
window.claude?.hot?.snapshot?.(()=>({S:{...S,live:null,back:null,talk:null,way:null,race:null,aboard:null,ride:null,fly:S.ride?false:S.fly},SET:{...SET},got:GEMS.map(g=>g.got)}));
const go=d=>document.fonts.load(FONT(12)).catch(()=>{}).then(()=>start(d));
window.claude?.hot?.ready?window.claude.hot.ready(go):go(window.claude?.hot?.data??{});
