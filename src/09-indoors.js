// ================= indoors: lobbies and sky decks (raycast) =================
// '.' floor  '#' wall  '=' window  'E' exit door  'L' elevator  'H' recharge terminal  'P' pillar
const IMAPS=[
  ["=====#=EE=#=====",
   "=..............=",
   "=..P........P..=",
   "=..............=",
   "=..............=",
   "=..P........P..=",
   "=..............=",
   "#H............M#",
   "######LLLL######"],
  ["================",
   "=..............=",
   "=..............=",
   "=..............=",
   "=.....#LL#.....=",
   "=.....####.....=",
   "=.....#HM#.....=",
   "=..............=",
   "=..............=",
   "=..............=",
   "=..............=",
   "=..............=",
   "=..............=",
   "================"]];
function enterBuilding(B){
  S.inside={b:B.k,fl:0,x:8,y:1.6};S.a=Math.PI/2;S.pitch=0;S.fly=false;S.vz=0;
  msg(`${B.name} lobby. The elevator at the back goes up to the Sky Deck. G (or the glass doors behind you) takes you out.`,5500);
}
function exitBuilding(){
  const B=BLD[S.inside.b];S.inside=null;S.px=B.dx;S.py=(B.dy+B.ds*2.6+N)%N;S.a=B.ds*Math.PI/2;S.pitch=0;
  S.pz=CITYZ+FOOT;camZ=S.pz;S.vz=0;msg(`Back on the street outside ${B.name}.`,2000);
}
function touchTile(t,now){
  const I=S.inside;if(now<S.tcd)return;
  if(t==='E')exitBuilding();
  else if(t==='L'){I.fl^=1;S.tcd=now+900;S.a=-Math.PI/2;S.pitch=0;
    if(I.fl){I.x=8;I.y=2.6;msg(`Sky Deck, ${Math.round(BLD[I.b].bh-CITYZ)} m up. Walk to the windows.`,3500)}
    else{I.x=8;I.y=6.6;msg('Lobby.',1500)}}
  else if(t==='H'){S.tcd=now+2000;S.hearts=S.maxH;S.charge=maxCharge();msg('Terminal: hearts and staff fully restored.',2500)}
  else if(t==='M')printUpgrade(now);
}
function stepInside(dt,mx,my,run,now){
  const I=S.inside,MAP=IMAPS[I.fl],IH=MAP.length,IW=MAP[0].length;
  const tile=(x,y)=>(x<0||y<0||x>=IW||y>=IH)?'#':MAP[y|0][x|0];
  const sp=run?6.5:3.6,nx=I.x+mx*sp*dt,ny=I.y+my*sp*dt,r=.3;
  if(mx){const t=tile(nx+Math.sign(mx)*r,I.y);if(t==='.')I.x=nx;else touchTile(t,now)}
  if(!S.inside)return;
  if(my){const t=tile(I.x,ny+Math.sign(my)*r);if(t==='.')I.y=ny;else touchTile(t,now)}
  if(!S.inside)return;
  const M2=IMAPS[I.fl],B=BLD[I.b];
  S.px=(B.cx+(I.x/M2[0].length-.5)*2*B.hw+N)%N;S.py=(B.cy+(I.y/M2.length-.5)*2*B.hh+N)%N;
  S.pz=I.fl?B.bh-1.5:CITYZ+1.6;camZ=S.pz;S.spd=0;
}
function renderInterior(T,E){
  const I=S.inside,MAP=IMAPS[I.fl],IH=MAP.length,IW=MAP[0].length;
  const fov=1.15,tanH=Math.tan(fov/2),fr=(cols*cw/2)/tanH/chh,horizon=rows*.42+S.pitch;
  const EYE=1.05,CEIL=2.5,ca=Math.cos(S.a),sa=Math.sin(S.a),RW=" .:-=+*#%@";
  const tile=(x,y)=>(x<0||y<0||x>=IW||y>=IH)?'#':MAP[y][x];
  const set=(o,code,r,g,b)=>{const k=fin(r,g,b);CH[o]=code;CK[o]=k;CKB[o]=k;MC[o]=255};
  for(let c=0;c<cols;c++){
    const cam=((c+.5)/cols*2-1)*tanH,rdx=ca-sa*cam,rdy=sa+ca*cam;
    let mx=Math.floor(I.x),my=Math.floor(I.y),side=0,t='#';
    const ddx=Math.abs(1/rdx),ddy=Math.abs(1/rdy),stx=rdx<0?-1:1,sty=rdy<0?-1:1;
    let sdx=(rdx<0?I.x-mx:mx+1-I.x)*ddx,sdy=(rdy<0?I.y-my:my+1-I.y)*ddy;
    for(let s=0;s<64;s++){if(sdx<sdy){sdx+=ddx;mx+=stx;side=0}else{sdy+=ddy;my+=sty;side=1}t=tile(mx,my);if(t!=='.')break}
    const dist=Math.max(.05,side===0?sdx-ddx:sdy-ddy);
    let u=side===0?I.y+dist*rdy:I.x+dist*rdx;u-=Math.floor(u);
    const top=horizon-(CEIL-EYE)*fr/dist,bot=horizon+EYE*fr/dist,sh=Math.min(1.15,(side?.84:1.05)/(1+dist*.05));
    for(let r=0;r<rows;r++){
      const o=r*cols+c,rc=r+.5;
      if(rc<top){
        const dd=(CEIL-EYE)*fr/(horizon-rc),fx=I.x+rdx*dd,fy=I.y+rdy*dd,l=1/(1+dd*.1);
        if(((fx%3)+3)%3<.7&&((fy%3)+3)%3<.7)set(o,61,255,248,226);else set(o,45,96*l,98*l,112*l);
      }else if(rc>=bot){
        const dd=EYE*fr/(rc-horizon),fx=I.x+rdx*dd,fy=I.y+rdy*dd,l=1.15/(1+dd*.06),ck=(Math.floor(fx)+Math.floor(fy))&1;
        if(I.fl)set(o,ck?58:59,(ck?78:64)*l,(ck?88:72)*l,(ck?124:104)*l);else set(o,ck?46:44,(ck?206:150)*l,(ck?200:142)*l,(ck?190:132)*l);
      }else{
        const v=(EYE-(rc-horizon)*dist/fr)/CEIL;
        if(t==='='){
          if(u<.06||u>.94||Math.abs(u-.5)<.03||v<.06||v>.95)set(o,v<.06||v>.95?61:124,74*sh,78*sh,90*sh);
          // glass: leave the real city behind it showing
        }else if(t==='E'){
          if(u<.1||u>.9||v>=.92)set(o,124,190*sh,150*sh,100*sh);
          else if(v>.8)set(o,61,70,255,120);   // green exit-sign band above the glass doors
        }else if(t==='L'){
          if(Math.abs(u-.5)<.04)set(o,124,120*sh,126*sh,140*sh);
          else if(v>.86&&Math.abs(u-.5)<.14)set(o,94,255,190,60);
          else{const s2=sh*(.75+.5*Math.abs(u-.5));set(o,v<.06?95:58,176*s2,184*s2,198*s2)}
        }else if(t==='H'&&u>.2&&u<.8&&v>.35&&v<.75){
          if(Math.abs(u-.5)<.07||Math.abs(v-.55)<.05)set(o,43,90,255,140);else set(o,58,20,96,52);
        }else if(t==='M'&&u>.15&&u<.85&&v>.25&&v<.85){
          // matter printer: a window of shifting glyphs
          const q=hue((T*.0003+u*.4+v*.3)%1,.6);
          if(u<.2||u>.8||v<.3||v>.8)set(o,35,150,90,200);else set(o,"%#@&*+=$".charCodeAt((hash(c,r+(T/90|0))*8)|0),q[0],q[1],q[2]);
        }else{
          const P=t==='P',b=P?[236,230,218]:[198,192,180];
          const code=(u<.04||u>.96)?124:v<.05?95:(!P&&v>.7&&v<.74)?45:P?35:((Math.floor(u*4)+Math.floor(v*6))&1?37:35);
          set(o,code,b[0]*sh,b[1]*sh,b[2]*sh);
        }
      }
    }
  }
}
function usePortal(n,now){
  const d=PORTALS[(n+1)%PORTALS.length];
  S.px=(d.x+Math.cos(S.a)*6+N)%N;S.py=(d.y+Math.sin(S.a)*6+N)%N;
  streamTiles(300);   // the far end of the portal is usually outside the loaded window: build it now
  S.pz=Math.max(ground(S.px,S.py),WL)+(S.ride&&!S.ride.fly?CARH:FOOT);camZ=S.pz;S.vz=0;S.pcd=now+2500;S.pflash=now;
  for(const m of MOBS)m.dying=true;
  for(let j=0;j<30;j++)FX.push({t:SPARK,x:d.x,y:d.y,z:d.z+3,vx:(Math.random()-.5)*20,vy:(Math.random()-.5)*20,vz:Math.random()*10,g:10,h:1,life:1,col:hue(Math.random()),k:j});
  msg(`Portal  ->  ${d.name}`,2500);
}
// down a cave into the hollow earth, or up a shaft of light back to the surface
function goLayer(L,c,now){
  S.layer=L;S.fly=false;S.vz=0;S.top=false;S.region=null;S.exw=0;
  TKEY.fill(-1);R.fill(-60);M.fill(BASALT);COL.fill(0);GLW.fill(0);EXW.fill(0);
  const an=S.a;S.px=(c.x+Math.cos(an)*7+N)%N;S.py=(c.y+Math.sin(an)*7+N)%N;
  streamTiles(450);
  const E=env(S.t);updShadow(E.lx,E.ly,E.lz,Q);
  S.pz=Math.max(ground(S.px,S.py),WL)+FOOT;camZ=S.pz;S.pcd=now+2500;S.pflash=now;
  for(const m of MOBS)m.dying=true;BOLTS.length=0;
  msg(L?'You climb down into the hollow earth. A small sun burns inside the world.':'You climb back up into the open air.',4500);
}
function toggleRide(){
  if(!S.playing)return;
  if(S.inside){exitBuilding();return}   // G inside a tower takes you straight back out to the street
  if(S.layer)return;
  if(S.ride){
    const v=S.ride;S.ride=null;v.parked=true;v.drv=false;v.v=0;v.brake=0;v.x=S.px;v.y=S.py;
    v.z=v.fly?Math.max(ground(S.px,S.py),S.pz-3.5):S.pz-CARH;
    S.px=(S.px-Math.sin(S.a)*3+N)%N;S.py=(S.py+Math.cos(S.a)*3+N)%N;S.fly=false;S.vz=0;msg('You step out.',1500);return;
  }
  let best=null,bd=8;
  for(const v of VEH){const d=Math.hypot(wd(v.x-S.px),wd(v.y-S.py),v.z-(S.pz-FOOT));if(d<bd){bd=d;best=v}}
  if(!best){msg('No vehicle in reach. Parked cars wait at the sky port on the Southbank, east of the Main Street Bridge.',3000);return}
  S.ride=best;best.parked=true;best.drv=true;best.e=null;best.j=null;if(best.a!==undefined&&!best.fly)S.a=best.a;S.fly=best.fly;S.vz=0;S.tcd=performance.now();
  msg(best.fly?'Flying car! Space/Q climb, E/C descend, Shift boost, T changes the view, G to get out.':'Car! Shift to speed up, T changes the view, G to get out.',3500);
}

