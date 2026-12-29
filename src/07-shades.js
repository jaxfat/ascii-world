// ================= night creatures ("shades") =================
const MOBS=[];let nextSpawn=0,mobK=0;
const isNight=E=>E.sz<-.04;
function safeAt(x,y,r=15){for(let i=0;i<SITES.length;i++)if(GEMS[i].got&&!SITES[i].L&&Math.hypot(wd(SITES[i].x-x),wd(SITES[i].y-y))<r)return SITES[i];return null}
function updateMobs(dt,now,E){
  const night=SET.mobs&&isNight(E);
  if(night!==S.wasNight){
    if(night){msg('Night falls over Jacksonville. Shades hunt outside the city lights. Click or X fires your staff.',4500);nextSpawn=now+5000}
    else if(!S.layer){S.hearts=S.maxH;msg('Dawn. The shades fade away.',3500)}
    S.wasNight=night;
  }
  if(night&&S.fly&&!S.ride){S.fly=false;S.vz=0;msg('The night air is too heavy to fly. A flying car can.',2500)}
  const deep=clamp(-E.sz/.45,0,1),want=night?2+Math.round(deep*5):0;
  if(MOBS.filter(m=>!m.dying).length<want&&now>nextSpawn){
    for(let tries=0;tries<12;tries++){
      const an=Math.random()*Math.PI*2,r=95+Math.random()*60,x=(S.px+Math.cos(an)*r+N)%N,y=(S.py+Math.sin(an)*r+N)%N;
      if(matAt(x,y)===WATER||safeAt(x,y,22)||inCity(x,y,8))continue;
      MOBS.push({t:SHADE,x,y,z:ground(x,y),vz:0,h:5,k:mobK++,fade:0,dying:false,hp:2,hurt:0,stun:0});break;
    }
    nextSpawn=now+3500;
  }
  if(!night)for(const m of MOBS)m.dying=true;
  const circ=safeAt(S.px,S.py),hide=circ||S.inside||S.ride;
  if(night&&circ&&!S.safe)msg('Safe inside the stone circle.',2000);
  S.safe=!!circ;
  const inB=(x,y)=>M[((y|0)&MASK)*Q+((x|0)&MASK)]===BLDG;
  for(let i=MOBS.length-1;i>=0;i--){
    const m=MOBS[i];
    if(m.dying){m.fade-=dt*.7;if(m.fade<=0)MOBS.splice(i,1);continue}
    m.fade=Math.min(1,m.fade+dt*.6);
    const dx=wd(S.px-m.x),dy=wd(S.py-m.y),d=Math.hypot(dx,dy)||1;
    let ux=dx/d,uy=dy/d;
    const wv=Math.sin(now*.0013+m.k*2.1)*.45;const px=-uy*wv,py=ux*wv;ux+=px;uy+=py;
    const ul=Math.hypot(ux,uy)||1;ux/=ul;uy/=ul;
    let sp=(17+deep*7)*(matAt(m.x,m.y)===WATER?.4:1);
    if(hide&&d<40)sp*=.3;
    if(m.stun>now)sp=0;
    let nx=m.x+ux*sp*dt,ny=m.y+uy*sp*dt;
    const sf=safeAt(nx,ny,16);
    if(sf){const ax=wd(nx-sf.x),ay=wd(ny-sf.y),al=Math.hypot(ax,ay)||1;nx=sf.x+ax/al*16;ny=sf.y+ay/al*16}
    if(inB(nx,ny)){if(!inB(nx,m.y))ny=m.y;else if(!inB(m.x,ny))nx=m.x;else{nx=m.x;ny=m.y}}
    m.x=(nx+N)%N;m.y=(ny+N)%N;
    const gz=Math.max(ground(m.x,m.y),WL-1.5);
    m.vz-=60*dt;m.z+=m.vz*dt;
    if(m.z<=gz){m.z=gz;m.vz=0;if(d<16&&!hide&&Math.random()<dt*2)m.vz=20}
    if(d<3.4&&Math.abs((S.pz-FOOT)-m.z)<6&&now>S.invuln&&m.fade>.6&&!hide)hit(m,now);
  }
}
function hit(m,now){
  S.hearts--;S.invuln=now+2200;S.flash=now;
  const dx=wd(S.px-m.x),dy=wd(S.py-m.y),d=Math.hypot(dx,dy)||1;
  S.px=(S.px+dx/d*9+N)%N;S.py=(S.py+dy/d*9+N)%N;S.vz=14;
  if(S.hearts>0){msg(`Caught! ${S.hearts} ${S.hearts>1?'hearts':'heart'} left. Run!`,2500);return}
  let home=null,hd=1e9;
  SITES.forEach((s,i)=>{if(!GEMS[i].got||s.L)return;const q=Math.hypot(wd(s.x-S.px),wd(s.y-S.py));if(q<hd){hd=q;home=s}});
  if(home){S.px=(home.x+4)%N;S.py=home.y}else{S.px=S.sx;S.py=S.sy}
  streamTiles(300);
  S.hearts=S.maxH;S.vz=0;S.pz=Math.max(ground(S.px,S.py),WL)+FOOT;camZ=S.pz;S.invuln=now+3000;
  for(const q of MOBS)q.dying=true;nextSpawn=now+6000;
  msg(home?'The shades took you. You wake in a stone circle.':'The shades took you. You wake where you started.',4500);
}

