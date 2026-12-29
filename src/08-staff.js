// ================= light staff =================
const BOLTS=[];let lastShot=0;
const maxCharge=()=>4+Math.floor(GEMS.filter(g=>g.got).length/3)+(S.upg>=1?1:0);
function fire(now){
  if(!S.playing||S.inside||S.ride||now-lastShot<220)return;
  if(S.charge<1){if(now-lastShot>700)msg('The staff is recharging...',900);lastShot=now;return}
  S.charge--;lastShot=now;S.recoil=now;W.scare={x:S.px,y:S.py,end:now+3200};
  const tanH=Math.tan(1.15/2),fr=(cols*cw/2)/tanH/chh,horizon=rows*.42+S.pitch,V=110;
  const ca=Math.cos(S.a),sa=Math.sin(S.a),z0=camZ-1.2;
  let vx=ca*V,vy=sa*V,vz=S.top?0:(horizon-rows*.5)/fr*V;
  // gentle aim assist toward a shade near the crosshair
  const seek=S.upg>=4;let tgt=null,td=seek?230:150;
  for(const m of MOBS){if(m.dying)continue;const dx=wd(m.x-S.px),dy=wd(m.y-S.py),d=Math.hypot(dx,dy);
    if(d<td&&Math.abs(wrapA(Math.atan2(dy,dx)-S.a))<(seek?.5:.2)){td=d;tgt=m}}
  if(tgt){const dx=wd(tgt.x-S.px),dy=wd(tgt.y-S.py),d=Math.hypot(dx,dy)||1;vx=dx/d*V;vy=dy/d*V;vz=(tgt.z+2.5-z0)/d*V}
  BOLTS.push({t:BOLT,x:(S.px+ca*2+N)%N,y:(S.py+sa*2+N)%N,z:z0,vx,vy,vz,h:1.4,life:1.6,k:0});
  netShot((S.px+ca*2+N)%N,(S.py+sa*2+N)%N,z0,vx,vy,vz);   // other players see the bolt fly
}
function burst(x,y,z,n){
  for(let i=0;i<n;i++)BOLTS.push({t:SPARK,x,y,z,vx:Math.random()*24-12,vy:Math.random()*24-12,vz:Math.random()*16,h:1,life:.35+Math.random()*.4,k:i});
}
function zap(m,b,now){
  m.hp--;m.hurt=now+180;m.stun=now+700;
  const l=Math.hypot(b.vx,b.vy)||1;m.x=(m.x+b.vx/l*5+N)%N;m.y=(m.y+b.vy/l*5+N)%N;
  if(m.hp<=0){
    m.dying=true;burst(m.x,m.y,m.z+2.5,14);S.kills=(S.kills||0)+1;msg(`Shade banished  (${S.kills})  - collect its matter`,1600);
    // the shade breaks into glyphs of matter that drift to you
    for(let j=0;j<4;j++)FX.push({t:SPARK,x:m.x,y:m.y,z:m.z+2.5,vx:Math.random()*20-10,vy:Math.random()*20-10,vz:6+Math.random()*8,g:14,h:1.3,life:6,col:[205,120,255],k:j,home:true});
  }
}
function updateBolts(dt,now){
  for(let i=BOLTS.length-1;i>=0;i--){
    const b=BOLTS[i];b.life-=dt;
    if(b.t===SPARK){b.x=(b.x+b.vx*dt+N)%N;b.y=(b.y+b.vy*dt+N)%N;b.vz-=30*dt;b.z+=b.vz*dt;if(b.life<=0)BOLTS.splice(i,1);continue}
    let dead=b.life<=0;
    if(S.upg>=4){   // seeker prism: bolts curve toward the nearest shade
      let tg=null,bd=60;for(const m of MOBS){if(m.dying)continue;const d=Math.hypot(wd(m.x-b.x),wd(m.y-b.y));if(d<bd){bd=d;tg=m}}
      if(tg){const sp=Math.hypot(b.vx,b.vy,b.vz),dx=wd(tg.x-b.x),dy=wd(tg.y-b.y),dz=tg.z+2.5-b.z,dl=Math.hypot(dx,dy,dz)||1,t=Math.min(1,dt*5);
        b.vx=lerp(b.vx,dx/dl*sp,t);b.vy=lerp(b.vy,dy/dl*sp,t);b.vz=lerp(b.vz,dz/dl*sp,t)}
    }
    for(let k=0;k<3&&!dead;k++){
      b.x=(b.x+b.vx*dt/3+N)%N;b.y=(b.y+b.vy*dt/3+N)%N;b.z+=b.vz*dt/3;
      if(b.z<ground(b.x,b.y)){dead=true;break}
      for(const m of MOBS){if(m.dying)continue;if(Math.hypot(wd(m.x-b.x),wd(m.y-b.y))<3&&Math.abs(b.z-(m.z+2.5))<4){zap(m,b,now);dead=true;break}}
    }
    if(dead){BOLTS.splice(i,1);burst(b.x,b.y,b.z,6)}
  }
}

// ================= matter and the matter printer =================
let matterMsg=0;
function gainMatter(){S.matter++;const now=performance.now();if(now>matterMsg){matterMsg=now+1500;msg(`Matter ${S.matter}. Spend it at a matter printer in any tower lobby.`,1800)}}
const UPG=[
  {n:'Focus lens',c:5,d:'your staff holds one more charge'},
  {n:'Shell heart',c:8,d:'a fourth heart'},
  {n:'Spring boots',c:8,d:'you run 25% faster'},
  {n:'Seeker prism',c:12,d:'bolts curve toward shades'},
  {n:'Second shell',c:16,d:'a fifth heart'}];
function printUpgrade(now){
  S.tcd=now+1800;const u=UPG[S.upg];
  if(!u){msg('Matter printer: nothing left to print. You are fully upgraded.',3000);return}
  if(S.matter<u.c){msg(`Matter printer: ${u.n} (${u.d}) needs ${u.c} matter. You have ${S.matter}. Banish shades for more.`,4500);return}
  S.matter-=u.c;S.upg++;
  if(u.n.includes('heart')||u.n.includes('shell')){S.maxH++;S.hearts=S.maxH}
  const nx=UPG[S.upg];msg(`Printed: ${u.n}, ${u.d}.`+(nx?` Next: ${nx.n} for ${nx.c} matter.`:''),4500);
}

