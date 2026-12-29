// ================= Jacksonville: street furniture, traffic, transit, boats, aircraft, portals =================
const cpos=(a,b)=>[(CX+a+N)%N,(CY+b+N)%N];
BLD.forEach((B,n)=>{B.dx=B.cx;B.dy=(B.cy+B.ds*(B.hh+.6)+N)%N;SP.push({t:DOOR,x:B.dx,y:B.dy,z:CITYZ,h:4,k:n})});
[...BLD].sort((p,q)=>q.bh-p.bh).slice(0,5).forEach((B,n)=>SP.push({t:SPIRE,x:B.cx,y:B.cy,z:B.bh-1,h:n?9:16,k:n,far:true}));
// the names on the towers, on the sides that face the river and the streets
for(const B of BLD)if(B.lm.sg)for(const sd of [1,-1])SP.push({t:SIGN,x:B.cx,y:(B.cy+sd*(B.lm.low?B.hh:B.lm.d+.4)+N)%N,z:CITYZ+B.lm.H*(B.lm.low?.7:B.lm.sh==='boa'?.77:.9),h:2.2,k:B.k,far:true,face:sd,col:B.lm.cr,art:[pad([' '+B.lm.sg+' '])]});

const PNAME={[DUNE]:'the Desert',[SNOW]:'the Mountains',[ROCK]:'the Mountains',[GRASS]:'the Meadows',[SAND]:'the Beach',[FLOWER]:'the Flower Fields',
  [CRYST]:'the Crystal Forest',[FUNG]:'the Fungus Fields',[PRISM]:'the Rainbow Desert'};
const PORTALS=[];
{
  const [x0,y0]=cpos(CITY.portal[0],CITY.portal[1]);PORTALS.push({x:x0,y:y0,name:'Jacksonville'});
  [[CRYST],[DUNE],[FUNG],[SNOW,ROCK],[PRISM],[GRASS],[SAND,FLOWER]].forEach((ms,n)=>{
    const s=findSpot(30000,0,(m,h,x,y)=>ms.includes(m)&&!inCity(x,y,60)&&!PORTALS.some(p=>dist2(p,x,y)<700)&&!SITES.some(q=>dist2(q,x,y)<25)&&!CAVES.some(c=>dist2(c,x,y)<25),
      ms[0]===SNOW?.45:.22,k=>[rnd(k,1501+n*3),rnd(k,1502+n*3)]);
    if(s)PORTALS.push({x:s.x,y:s.y,name:PNAME[s.m]});
  });
  PORTALS.forEach((p,n)=>{p.z=zAt(p.x,p.y,0)-.2;SP.push({t:PORTAL,x:p.x,y:p.y,z:p.z,h:7,k:n,far:true})});
}
// the fixed objects of each layer, and the trees, crystals and mushrooms each tile grows
const SPL=[SP.filter(o=>!o.L),SP.filter(o=>o.L===1)];
tileSprites=(tx,ty,L)=>{
  const out=[],key=((ty*TW+tx)*2+L)*977+13;
  for(let k=0;k<150;k++){
    const u=hash(k,key)*TS,v=hash(k,key+1)*TS,j=((v|0)+GM)*GS+((u|0)+GM),m=sM[j],h=sH[j],mo=sMO[j],r=hash(k,key+2);
    let t=-1;const x=tx*TS+u,y=ty*TS+v,ic=!L&&inCity(x,y,2);
    if(ic){if(m!==GRASS)continue;   // in the city, live oaks and sabal palms grow on lawns and in parks
      const sx=wd(x-CX)-384,sy=wd(y-CY)+256;if((Math.abs(sx)<62&&Math.abs(sy)<54)||(sx>-128&&sx<-64&&sy>0&&sy<64))continue;
      if(r<.2)t=OAK;else if(r<.34)t=PALM}
    else if(!L){
      if(m===GRASS&&h>HMAX*.33&&mo>.42&&r<.5)t=PINE;
      else if(m===FOREST&&r<.05)t=PINE;
      else if((m===GRASS||m===FLOWER)&&h<HMAX*.4&&mo>.4&&r<.3)t=OAK;
      else if(m===DUNE&&r<.22)t=CACT;
      else if((m===ROCK||m===GRASS||m===SAND||m===DUNE)&&r<.025)t=BOULD;
      else if(m===CRYST&&r<.3)t=CRYSTAL;
      else if(m===FUNG&&r<.3)t=MUSH;
      else if(m===PRISM&&r<.03)t=CRYSTAL;
    }else{
      if(m===FUNG&&r<.35)t=MUSH;else if(m===CRYST&&r<.3)t=CRYSTAL;else if(m===MOSS&&r<.07)t=MUSH;else if((m===BASALT||m===MOSS)&&r<.04)t=BOULD;
    }
    if(t<0)continue;
    if(SITES.some(s=>s.L===L&&dist2(s,x,y)<13)||CAVES.some(c=>dist2(c,x,y)<9)||(!L&&PORTALS.some(p=>dist2(p,x,y)<6)))continue;
    const hs=hash(k,key+3),big=L?1.7:1;
    out.push({t,x,y,z:sR[j]-.3,h:t===PALM?9+hs*5:t===OAK&&ic?8+hs*4:t===CRYSTAL?(5+hs*9)*big:t===MUSH?(4+hs*5)*big*(L&&m===FUNG?1.4:1):[9+hs*6,6.5+hs*4,4+hs*2.5,1.6+hs*1.6][t],k:(k*7+key)&1023});
  }
  return out;
};

// ---- the street network: crossings every 64 cells, joined by streets and bridges ----
const DIRS=[[1,0],[0,1],[-1,0],[0,-1]],EDG=new Map();
function edgeOK(kx,ky,d){
  const [ux,uy]=DIRS[d];
  if(ux?!streetH(ky,ux>0?kx:kx-1):!streetV(kx,uy>0?ky:ky-1))return false;
  for(let s=0;s<=64;s+=8){const x=kx*GP+ux*s,y=ky*GP+uy*s;if(riverD(x,y)<17||Math.hypot(x,y)>690||Math.hypot(x+608,y+224)<54)return false}
  return true;
}
function edges(kx,ky){   // the ways out of a crossing
  const k=kx*4096+ky;let e=EDG.get(k);if(e)return e;e=[];
  for(let d=0;d<4;d++)if(edgeOK(kx,ky,d))e.push({x:kx*GP,y:ky*GP,ux:DIRS[d][0],uy:DIRS[d][1],L:GP,kx:kx+DIRS[d][0],ky:ky+DIRS[d][1],d,b:null,id:k*8+d});
  BRG.forEach((b,i)=>{
    if(b.a[0]===kx&&b.a[1]===ky)e.push({x:b.x,y:b.y,ux:b.ux,uy:b.uy,L:b.L,kx:b.b[0],ky:b.b[1],d:4,b,id:-(i*2+1)});
    if(b.b[0]===kx&&b.b[1]===ky)e.push({x:b.x+b.ux*b.L,y:b.y+b.uy*b.L,ux:-b.ux,uy:-b.uy,L:b.L,kx:b.a[0],ky:b.a[1],d:4,b,id:-(i*2+2)});
  });
  EDG.set(k,e);return e;
}
// traffic signals: 0 green, 1 amber, 2 red, for traffic heading along (ux,uy)
function signal(kx,ky,ux,T){
  if(edges(kx,ky).length<3)return 0;
  const p=(T/1000+hash(kx+50,ky+50)*24)%24,ew=Math.abs(ux)>.7;
  return ew?(p>=12&&p<21?0:p>=21&&p<23?1:2):(p<9?0:p<11?1:2);
}
const LANE=2,STOP=17.5,JN=11;
const VPAL=[[214,40,44],[236,236,240],[44,46,54],[150,156,164],[40,104,206],[196,200,206],[60,120,90],[236,150,40],[120,30,44],[224,214,190]];
// models: length, width, body height, roof height, cabin from/to as fractions of the length
const CARS={sedan:[7,3,1.45,2.25,.24,.74],suv:[7.2,3.2,1.75,2.85,.06,.7],pickup:[8,3.2,1.75,2.75,.38,.72],taxi:[7,3,1.45,2.25,.24,.74],police:[7.2,3.1,1.5,2.35,.24,.74],
  van:[8,3.3,1.7,3.5,.02,.84],truck:[12,3.6,1.6,4.8,0,.76],bus:[17,3.8,1.4,4.6,0,1],fly:[7,3,1.3,2.1,.3,.76]};
const pickKind=h=>h<.36?'sedan':h<.62?'suv':h<.76?'pickup':h<.83?'taxi':h<.87?'police':h<.92?'van':h<.96?'truck':'bus';
const VEH=[];
const car=(n,fly)=>{const kd=fly?'fly':pickKind(hash(n,803)),c=kd==='taxi'?[246,200,40]:kd==='police'?[236,238,244]:kd==='bus'?[236,240,244]:kd==='truck'?[232,232,228]:VPAL[(hash(n,808)*VPAL.length)|0];
  return {t:fly?FCAR:CAR,x:0,y:0,z:CITYZ,h:CARS[kd][3],k:n,kd,c,fly:!!fly,parked:false,a:0,v:0,vmax:(kd==='bus'||kd==='truck'?10:13)+hash(n,806)*6,e:null,s:0,len:CARS[kd][0],brake:0}};
const NCAR=230;   // how many are out at once depends on W.tr, see CARCAP
for(let n=0;n<NCAR;n++)VEH.push(car(n,0));
for(let n=0;n<12;n++)VEH.push(Object.assign(car(n+300,1),{rad:90+hash(n,815)*330,w:hash(n,816)*6.283,alt:CITYZ+70+hash(n,817)*150,dir:hash(n,804)<.5?-1:1,sp:18+hash(n,805)*14}));
{for(let j=0;j<6;j++){const v=car(400+j,j<4);v.parked=true;[v.x,v.y]=cpos(96+j*5.6,174);v.a=-Math.PI/2;VEH.push(v)}}   // the sky port on the Southbank
// put a car on a random street between r0 and r1 cells from the viewer
function seedCar(v,r0,r1){
  const cx=wd(S.px-CX),cy=wd(S.py-CY);
  for(let q=0;q<40;q++){
    const an=Math.random()*6.283,r=r0+Math.random()*(r1-r0),es=edges(Math.round((cx+Math.cos(an)*r)/GP),Math.round((cy+Math.sin(an)*r)/GP));
    if(!es.length)continue;const e=es[(Math.random()*es.length)|0],s=JN+Math.random()*(e.L-2*JN);
    const d=Math.hypot(e.x+e.ux*s-cx,e.y+e.uy*s-cy);if(d<r0||d>r1)continue;
    const l=LQ.get(e.id);if(l&&l.some(o=>Math.abs(o.s-s)<14))continue;
    v.e=e;v.s=s;v.j=null;v.n=null;v.v=v.vmax*.7;if(l)l.push(v);else LQ.set(e.id,[v]);place(v);return true}
  v.e=null;v.x=CX;v.y=CY-3000;return false;
}
function place(v){
  const e=v.e;let x,y,a,z=CITYZ;
  if(v.j){const j=v.j,t=v.s/j.L,q=1-t;x=q*q*j.x0+2*q*t*j.x1+t*t*j.x2;y=q*q*j.y0+2*q*t*j.y1+t*t*j.y2;
    a=Math.atan2(q*(j.y1-j.y0)+t*(j.y2-j.y1),q*(j.x1-j.x0)+t*(j.x2-j.x1))}
  else{x=e.x+e.ux*v.s-e.uy*LANE;y=e.y+e.uy*v.s+e.ux*LANE;a=Math.atan2(e.uy,e.ux);if(e.b)z=deckZ(e.b,v.s)}
  v.x=(CX+x+N)%N;v.y=(CY+y+N)%N;v.a=a;v.z=z;
}
const LQ=new Map();   // cars on each stretch of street
function chooseNext(v){
  const e=v.e,es=edges(e.kx,e.ky).filter(o=>o.ux*e.ux+o.uy*e.uy>-.75);
  if(!es.length)return edges(e.kx,e.ky)[0]||null;
  const st=es.find(o=>o.ux*e.ux+o.uy*e.uy>.9);if(st&&Math.random()<.55)return st;return es[(Math.random()*es.length)|0];
}
function moveCar(v,dt,T){
  const e=v.e;if(!e)return;
  let want=v.vmax*CARSPD[W.tr];
  if(v.j){
    want=Math.min(want,v.j.turn?7.5:13);v.v+=clamp(want-v.v,-14*dt,6*dt);v.s+=v.v*dt;
    if(v.s>=v.j.L){v.s=JN+(v.s-v.j.L);v.e=v.j.n;v.j=null;v.n=null}
    place(v);return;
  }
  // keep behind the car ahead
  const l=LQ.get(e.id);if(l)for(const o of l)if(o!==v&&!o.j&&o.s>v.s){const gap=o.s-v.s-(o.len+v.len)/2-2;if(gap<18)want=Math.min(want,Math.max(0,o.v*.6+gap*.9-1))}
  // stop for a red light, or when the street beyond the crossing is full
  const ds=e.L-STOP-v.len*.5-v.s+2;
  if(!v.n&&v.s>e.L-46)v.n=chooseNext(v);
  if(ds>-2&&ds<26){const sg=signal(e.kx,e.ky,e.ux,T);let hold=sg===2||(sg===1&&ds>6);
    if(!hold&&ds<8&&v.n){const nl=LQ.get(v.n.id);if(nl)for(const o of nl)if(!o.j&&o.s<JN+(o.len+v.len)/2+3&&o.v<3){hold=true;break}}
    if(hold)want=Math.min(want,Math.max(0,ds*1.1-.4))}
  // and for people in the road
  if(S.playing&&!S.inside&&!S.fly){const px=wd(S.px-v.x),py=wd(S.py-v.y),f=px*e.ux+py*e.uy,sd=Math.abs(-px*e.uy+py*e.ux);if(f>0&&f<13&&sd<2.6&&Math.abs(S.pz-v.z)<6)want=0}
  v.brake=want<v.v-1.5||v.v<.6?1:0;
  v.v=Math.max(0,v.v+clamp(want-v.v,-22*dt,6*dt));v.s+=v.v*dt;
  if(v.s>=e.L-JN){
    const n=v.n||chooseNext(v);if(!n){v.s=e.L-JN;v.v=0;return}
    const x0=e.x+e.ux*(e.L-JN)-e.uy*LANE,y0=e.y+e.uy*(e.L-JN)+e.ux*LANE,x2=n.x+n.ux*JN-n.uy*LANE,y2=n.y+n.uy*JN+n.ux*LANE;
    const dt2=n.ux*e.ux+n.uy*e.uy,k=dt2>.9?Math.hypot(x2-x0,y2-y0)/2:(x2-x0)*e.ux+(y2-y0)*e.uy;
    v.j={n,x0,y0,x1:x0+e.ux*k,y1:y0+e.uy*k,x2,y2,turn:dt2<.9,L:Math.hypot(x2-x0,y2-y0)*(dt2<.9?1.12:1)+.01};v.s=0;
  }
  place(v);
}
// ---- people: along the pavements and over the crossings, and strolling on the riverwalks ----
const SKIN=[[240,200,166],[206,156,116],[150,104,72],[104,70,48],[226,180,140]],PEDS=[];
for(let n=0;n<230;n++)PEDS.push({t:PED,x:0,y:0,z:CITYZ,h:2.5+hash(n,1101)*.35,k:n,c:VPAL[(hash(n,1107)*VPAL.length)|0],pn:[[40,50,90],[50,50,56],[120,100,80],[90,40,50]][(hash(n,1108)*4)|0],sk:SKIN[(hash(n,1109)*5)|0],
  sp:(n%5===4?5.5:1.7)+hash(n,1105)*1.3,walk:n<46,on:false,bx:0,by:0,q:0,tx:0,ty:0,s:0,off:0});
const corner=(bx,by,q)=>[bx*GP+(q===0||q===3?8.6:GP-8.6),by*GP+(q<2?8.6:GP-8.6)];   // corners of a block's pavement, clockwise
const dryB=(bx,by)=>{for(let q=0;q<4;q++){const [x,y]=corner(bx,by,q);if(riverD(x,y)<10||Math.hypot(x,y)>680||Math.hypot(x+608,y+224)<60)return false}return !stadium(bx,by)};
function seedPed(p,r0,r1){
  if(p.goal){p.lx=p.goal.x;p.ly=p.goal.y;p.on=true;return}
  const cx=wd(S.px-CX),cy=wd(S.py-CY);p.on=false;
  for(let q=0;q<24;q++){
    const an=Math.random()*6.283,r=r0+Math.random()*(r1-r0),x=cx+Math.cos(an)*r,y=cy+Math.sin(an)*r;
    if(p.walk){p.s=RVS[3]+30+Math.random()*(RVS[7]-RVS[3]-60);p.side=Math.random()<.5?-1:1;p.off=2.5+Math.random()*4;p.dir=Math.random()<.5?-1:1;walkPed(p,0);if(Math.hypot(p.lx-cx,p.ly-cy)<r1){p.on=true;return}continue}
    const bx=Math.floor(x/GP),by=Math.floor(y/GP);if(!dryB(bx,by))continue;
    p.bx=bx;p.by=by;p.q=(Math.random()*4)|0;const a=corner(bx,by,p.q);p.q=(p.q+1)&3;const b=corner(bx,by,p.q),t=Math.random();
    p.lx=a[0]+(b[0]-a[0])*t;p.ly=a[1]+(b[1]-a[1])*t;p.o=(Math.random()-.5)*1.8;p.on=true;p.rev=Math.random()<.5;return}
  p.x=CX;p.y=CY-3000;
}
function walkPed(p,dt){
  p.s+=p.dir*p.sp*dt;if(p.s<RVS[3]+20||p.s>RVS[7]-20)p.dir=p.s<RVS[3]+20?1:-1;
  const r=riverAt(p.s,0),q=riverAt(p.s,p.side*(r[3]+p.off));p.lx=q[0];p.ly=q[1];
  const d=riverD(p.lx,p.ly);if(d<1.6||d>8){const g=(p.off-d)*.9,q2=riverAt(p.s,p.side*(r[3]+p.off+g));p.lx=q2[0];p.ly=q2[1]}
  p.x=(CX+p.lx+N)%N;p.y=(CY+p.ly+N)%N;p.z=CITYZ;p.mv=1;
}
function movePed(p,dt,T){
  if(!p.on)return;
  // reactions: umbrellas up in the rain, running from staff fire, waving now and then, joining a crowd
  p.umb=WET>.25&&p.k%5<3;if(p.act&&T>(p.actEnd||0))p.act='';
  const fr=W.scare&&T<W.scare.end&&Math.hypot(wd(p.x-W.scare.x),wd(p.y-W.scare.y))<36;if(fr){p.act='panic';p.actEnd=T+700;dt*=3.4}
  else if(!p.act&&S.playing&&p.k%4===0&&T>(p.wv||0)&&Math.hypot(wd(p.x-S.px),wd(p.y-S.py))<9){p.act='wave';p.actEnd=T+1500;p.wv=T+30000}
  if(p.goal){const dx=p.goal.x-p.lx,dy=p.goal.y-p.ly,d=Math.hypot(dx,dy);if(d>.5){const q=Math.min(d,4.6*dt);p.lx+=dx/d*q;p.ly+=dy/d*q;p.mv=1}else{p.mv=0;if(!p.act){p.act=p.goal.mood==='dance'?'dance':p.goal.mood==='cheer'&&(p.k+(T/900|0))%3===0?'cheer':'';p.actEnd=T+2500}}p.x=(CX+p.lx+N)%N;p.y=(CY+p.ly+N)%N;p.z=CITYZ;return}
  if(p.walk){walkPed(p,dt);return}
  const c=corner(p.bx,p.by,p.q),dx=c[0]-p.lx,dy=c[1]-p.ly,d=Math.hypot(dx,dy);p.mv=1;
  if(d<.8){   // at a corner: carry on round the block, or cross when the traffic there is stopped
    if(p.wait&&T<p.wait){p.mv=0;return}
    if(Math.random()<.45){
      const o=[[[-1,0,1],[0,-1,3]],[[1,0,0],[0,-1,2]],[[1,0,3],[0,1,1]],[[-1,0,2],[0,1,0]]][p.q][(Math.random()*2)|0];
      if(dryB(p.bx+o[0],p.by+o[1])){
        const kx=p.bx+(p.q===1||p.q===2?1:0),ky=p.by+(p.q>1?1:0);
        if(signal(kx,ky,o[0]?0:1,T)!==2&&edges(kx,ky).length>2){p.wait=T+700;p.mv=0;return}
        p.bx+=o[0];p.by+=o[1];p.q=o[2];p.wait=0;return}
    }
    p.q=(p.q+(p.rev?3:1))&3;p.wait=0;return;
  }
  const st=Math.min(d,p.sp*dt);p.lx+=dx/d*st;p.ly+=dy/d*st;
  p.x=(CX+p.lx-dy/d*p.o*.5+N)%N;p.y=(CY+p.ly+dx/d*p.o*.5+N)%N;p.z=CITYZ;
}
// ---- the Skyway monorail: down Hogan, along the river, over the Acosta to the Southbank and back ----
const SKYT=[[-55,-440],[-55,-10.5],[-203,-10.5],[-203,266.5],[110,266.5]],SKS=[0];
for(let i=1;i<SKYT.length;i++)SKS.push(SKS[i-1]+Math.hypot(SKYT[i][0]-SKYT[i-1][0],SKYT[i][1]-SKYT[i-1][1]));
const SKL=SKS[SKS.length-1],SKST=[[14,'Rosa Parks'],[150,'James Weldon Johnson Park'],[372,'Central'],[SKS[3]+72,'San Marco'],[SKL-8,'Riverplace']];
function skyAt(s){let i=0;while(i<SKYT.length-2&&SKS[i+1]<s)i++;const L=SKS[i+1]-SKS[i],k=clamp((s-SKS[i])/L,0,1),A=SKYT[i],B=SKYT[i+1];
  const x=A[0]+(B[0]-A[0])*k,y=A[1]+(B[1]-A[1])*k;return [x,y,Math.atan2(B[1]-A[1],B[0]-A[0]),Math.max(CITYZ+8,i===2?deckZ(BRG[1],clamp(y,0,256))+1.4:0)]}
const TRAINS=[0,1,2].map(n=>({s:60+n*SKL/3.2,dir:n&1?-1:1,v:0,hold:0,last:-1}));
// ---- boats on the St. Johns ----
const BOATS=[];
const boat=(kd,s,off,dir,sp,s0,s1)=>BOATS.push({kd,s,off,dir,sp,s0,s1,x:0,y:0,a:0,k:BOATS.length});
const Rm=RVS[4];
for(let n=0;n<3;n++)boat('taxi',Rm+60+n*180,(n-1)*22,n&1?-1:1,9,RVS[3],RVS[7]);
for(let n=0;n<5;n++)boat('sail',Rm-240+n*170,-34+n*16,n&1?-1:1,3.4,RVS[2]+60,RVS[7]);
for(let n=0;n<8;n++)boat('motor',Rm-280+n*130,(hash(n,41)-.5)*74,n&1?1:-1,11+hash(n,42)*9,RVS[2],RVS[9]);
boat('tug',RVS[7]+40,-20,1,6,RVS[5],RVS[9]);boat('ship',RVS[8]+60,8,1,4.5,RVS[7]+40,RVS[10]);
function moveBoat(b,dt,Ts){
  b.s+=b.dir*b.sp*dt;if(b.s>b.s1)b.dir=-1;else if(b.s<b.s0)b.dir=1;b.d2=(b.d2===undefined?b.dir:b.d2+(b.dir-b.d2)*Math.min(1,dt*.6));
  const r=riverAt(b.s,b.off*(1+.12*Math.sin(Ts*.07+b.k))*b.d2);b.x=(CX+r[0]+N)%N;b.y=(CY+r[1]+N)%N;
  let a=r[2]+(1-b.d2)*Math.PI/2;b.a+=wrapA(a-b.a)*Math.min(1,dt*1.5);b.z=WL+.12*Math.sin(Ts*1.3+b.k*2);
}
// ---- what lines each crossing and the street east and south of it: lamps, signals, trees and parked cars ----
const FURN=new Map();
function furniture(kx,ky){
  const k=kx*4096+ky;let o=FURN.get(k);if(o)return o;o=[];
  const es=edges(kx,ky),X=kx*GP,Y=ky*GP,add=(t,x,y,h,q)=>{if(riverD(x,y)>3)o.push(Object.assign({t,x:(CX+x+N)%N,y:(CY+y+N)%N,z:CITYZ,h,k:(kx*37+ky*91+o.length*7)&1023},q))};
  if(es.length>2)for(const e of es)if(e.d<4||e.b)add(SIGNAL,X+e.ux*13+e.uy*8.2,Y+e.uy*13-e.ux*8.2,8,{kx,ky,ux:-e.ux,uy:-e.uy});
  for(const e of es){if(e.d>1)continue;const core=Math.hypot(X,Y+130)<360||(Y>150&&Y<330&&Math.abs(X)<360);
    for(const sd of [-1,1])for(let j=0;j<3;j++){
      const s=16+j*16,x=X+e.ux*s-e.uy*sd*8.5,y=Y+e.uy*s+e.ux*sd*8.5,h=hash(kx*13+j+e.d*5,ky*17+sd);
      if(j===1)add(LAMP,x,y,8.5,{ux:e.uy*sd,uy:-e.ux*sd});
      else if(h<.62)add(core||h<.2?PALM:OAK,x,y,core?9+h*5:8+h*4,{});
    }
    if(core)for(const sd of [-1,1])for(let j=0;j<4;j++){const s=19.5+j*8.3,h=hash(kx*131+j*7+e.d,ky*177+sd*3);if(h>.52)continue;
      const kd=h<.2?'sedan':h<.36?'suv':h<.46?'pickup':'van';add(CAR,X+e.ux*s-e.uy*sd*5.35,Y+e.uy*s+e.ux*sd*5.35,CARS[kd][3],{kd,st:1,c:VPAL[(h*997|0)%VPAL.length],a:Math.atan2(e.uy*sd,e.ux*sd),len:7,v:0,brake:0})}
  }
  if(FURN.size>900)FURN.clear();FURN.set(k,o);return o;
}
// sprites near you: the layer's fixed objects plus whatever grows on the loaded tiles within reach
function nearSprites(){
  const L=S.layer,out=SPL[L].slice(),ptx=Math.floor(S.px/TS),pty=Math.floor(S.py/TS);
  for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++){
    const tx=((ptx+dx)%TW+TW)%TW,ty=((pty+dy)%TW+TW)%TW,s=(tx&(TQ-1))+((ty&(TQ-1))*TQ);
    if(TKEY[s]===tkey(tx,ty))for(const o of TSP[s])out.push(o);
  }
  if(!L){
    const cx=wd(S.px-CX),cy=wd(S.py-CY);
    if(Math.hypot(cx,cy)<CR+200){const gx=Math.round(cx/GP),gy=Math.round(cy/GP);for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)for(const o of furniture(gx+i,gy+j))out.push(o)}
    for(const v of VEH)out.push(v);for(const v of AIR)out.push(v);for(const v of PEDS)if(v.on)out.push(v);for(const r of RES)if(r.on)out.push(r);
  }
  // other players online, in this layer and out in the open (not inside a tower)
  if(!S.inside)for(const o of NET.peers.values())if(o.ok&&o.layer===L&&!o.inside){out.push(o);if(o.tag.art)out.push(o.tag)}
  return out;
}

const AIR=[],FX=[];
for(let n=0;n<3;n++)AIR.push({t:PLANE,x0:hash(n,901)*N,y0:hash(n,902)*N,ang:hash(n,903)*6.28,sp:38+n*6,x:0,y:0,z:CITYZ+330+n*22,h:5,k:n,far:true});
AIR.push({t:PLANE,jet:1,x0:CX-500,y0:CY+300,ang:-.5,sp:70,x:0,y:0,z:CITYZ+250,h:5,k:9,far:true});
for(let n=0;n<2;n++)AIR.push({t:SHIP,ship:n,x:0,y:0,z:0,h:9,k:n,far:true});
const HELI={x:0,y:0,z:0,a:0};
const ROCK0={t:ROCKET,x:PADX,y:PADY,z:CITYZ,h:16,k:0,far:true,cd:0,lift:false};AIR.push(ROCK0);
let seedN=0;
function reseed(){LQ.clear();for(const v of VEH)if(!v.fly&&!v.parked&&v!==S.ride){if(v.k<CARCAP[W.tr])seedCar(v,0,340);else{v.e=null;v.j=null;v.x=CX;v.y=CY-3000}}for(const p of PEDS)seedPed(p,0,190)}
const FW=[];let fwNext=0;
function updateCity(now,dt,E){
  const Ts=now/1000,cx=wd(S.px-CX),cy=wd(S.py-CY),inC=!S.layer&&Math.hypot(cx,cy)<CR+300;
  for(const v of VEH)if(v.fly&&!v.parked&&v!==S.ride){v.w+=v.dir*v.sp/v.rad*dt;v.x=(CX+Math.cos(v.w)*v.rad+N)%N;v.y=(CY-20+Math.sin(v.w)*v.rad+N)%N;v.z=v.alt+Math.sin(Ts*1.7+v.k)*.6;v.a=v.w+v.dir*Math.PI/2}
  if(inC){
    if(!seedN){seedN=1;reseed()}
    LQ.clear();for(const v of VEH)if(v.e&&!v.parked&&v!==S.ride&&!v.j){const l=LQ.get(v.e.id);if(l)l.push(v);else LQ.set(v.e.id,[v])}
    for(const v of VEH){if(v.fly||v.parked||v===S.ride)continue;if(v.k>=CARCAP[W.tr]){if(v.e&&(Math.hypot(wd(v.x-S.px),wd(v.y-S.py))>90||S.cut&&now-S.cut<400)){v.e=null;v.j=null;v.x=CX;v.y=CY-3000}if(!v.e)continue}moveCar(v,dt,now);
      if(!v.e||Math.hypot(wd(v.x-S.px),wd(v.y-S.py))>390)if(Math.random()<dt*6)seedCar(v,230,370)}
    for(const p of PEDS){movePed(p,dt,now);if((!p.on||Math.hypot(wd(p.x-S.px),wd(p.y-S.py))>240&&!p.goal)&&Math.random()<dt*4)seedPed(p,90,220)}
    for(const t of TRAINS){
      if(now<t.hold){t.v=0;continue}
      let lim=17;for(let i=0;i<SKST.length;i++){const d=(SKST[i][0]-t.s)*t.dir;if(i!==t.last&&d>-1&&d<26){lim=Math.min(lim,Math.max(1.2,d*.9));if(d<.6){t.hold=now+5000;t.last=i}}}
      for(const o of TRAINS)if(o!==t){const d=(o.s-t.s)*t.dir;if(d>0&&d<24&&o.dir===t.dir)lim=0}
      t.v+=clamp(lim-t.v,-16*dt,5*dt);t.s+=t.dir*t.v*dt;if(t.s>SKL-8){t.s=SKL-8;t.dir=-1;t.last=-1}if(t.s<10){t.s=10;t.dir=1;t.last=-1}
    }
    for(const b of BOATS)if(!b.fix)moveBoat(b,dt,Ts);
    const ha=Ts*.07;HELI.x=(CX+Math.cos(ha)*230+N)%N;HELI.y=(CY-20+Math.sin(ha)*190+N)%N;HELI.z=CITYZ+118+Math.sin(Ts*.3)*8;HELI.a=ha+Math.PI/2;
    // Friendship Fountain: rings of jets, lit in colour after dark
    const fd=Math.hypot(cx-32,cy-224);
    if(fd<300&&FX.length<560)for(let j=0,n=Math.min(4,dt*(fd<140?110:50)+Math.random());j<n;j++){const c=Math.random()<.35,an=Math.random()*6.283,r=c?1.5:10,vz=c?26:15,q=E.day<.45?hue((Ts*.05+an*.16)%1,.7):[220,238,250];
      FX.push({t:SPARK,wt:1,x:CX+32+Math.cos(an)*r,y:CY+224+Math.sin(an)*r,z:CITYZ,vx:-Math.cos(an)*(c?1:4)+Math.random()-.5,vy:-Math.sin(an)*(c?1:4)+Math.random()-.5,vz:vz*(.85+Math.random()*.2),g:22,h:.8,life:c?2.3:1.35,col:q,k:j})}
    // fireworks over the river after dark
    if(E.day<.3&&now>fwNext){fwNext=now+(Math.random()<.7?1200:16000);const q=hue(Math.random(),.62),x=CX-60+Math.random()*90,y=CY+95+Math.random()*20,z=CITYZ+70+Math.random()*50;
      if(FX.length<450)for(let j=0;j<64;j++){const a=Math.random()*6.283,b=Math.acos(2*Math.random()-1),sp=17+Math.random()*7;FX.push({t:SPARK,wt:1,fw:1,x,y,z,vx:Math.cos(a)*Math.sin(b)*sp,vy:Math.sin(a)*Math.sin(b)*sp,vz:Math.cos(b)*sp,g:6,h:2,life:1.5+Math.random(),col:q,k:j,far:true})}}
    // dolphins break the surface now and then
    if(Math.random()<dt*.35){const r=riverAt(Rm-120+Math.random()*420,(Math.random()-.5)*70);for(let j=0;j<4;j++)FX.push({t:SPARK,dol:1,x:CX+r[0]+j*1.1,y:CY+r[1],z:WL-.6-j*.5,vx:6,vy:0,vz:7.5,g:14,h:1.4,life:1.15,col:[150,166,184],k:j,far:true})}
  }
  for(const p of AIR){
    if(p.t===PLANE){if(p.jet){const q=(Ts*p.sp)%1500;p.x=(p.x0+Math.cos(p.ang)*q+N)%N;p.y=(p.y0+Math.sin(p.ang)*q+N)%N}else{p.x=(((p.x0+Math.cos(p.ang)*p.sp*Ts)%N)+N)%N;p.y=(((p.y0+Math.sin(p.ang)*p.sp*Ts)%N)+N)%N}}
    else if(p.t===SHIP){
      const n=p.ship;p.x=(CX+Math.cos(Ts*.03+n*3)*(260+n*190)+N)%N;p.y=(CY+Math.sin(Ts*.022+n*2)*(260+n*190)+N)%N;p.z=(W.sauc===null?E.day<.3:W.sauc)?CITYZ+(n?270:330)+Math.sin(Ts*.8+n)*2:-500;   // saucers only show themselves at night
    }
  }
  // the rocket at Cecil Spaceport: rolls out, counts down, launches, repeats
  const R0=ROCK0,tt=(Ts+W.rk)%95,dist=Math.hypot(wd(PADX-S.px),wd(PADY-S.py)),tell=S.playing&&!S.inside&&!S.layer&&dist<220;
  if(tt<75){
    R0.z=CITYZ;R0.lift=false;if(tt<65)R0.cd=0;
    if(tt>65&&tell){const n=Math.ceil(75-tt);if(n!==R0.cd){R0.cd=n;msg(`Cecil Spaceport: launch in ${n}`,950)}}
    if(tt>72&&dist<500&&Math.random()<dt*30)FX.push({t:SPARK,x:PADX+(Math.random()-.5)*3,y:PADY+(Math.random()-.5)*3,z:CITYZ,vx:(Math.random()-.5)*6,vy:(Math.random()-.5)*6,vz:Math.random()*3,g:0,h:3,life:1.2,col:[200,200,205],k:0});
  }else{
    const ft=tt-75;if(!R0.lift){R0.lift=true;if(tell)msg('Liftoff!',2200)}
    R0.z=CITYZ+1.6*Math.pow(ft,2.2);
    if(dist<700)for(let j=0;j<3;j++)FX.push({t:SPARK,x:R0.x+(Math.random()-.5)*1.5,y:R0.y+(Math.random()-.5)*1.5,z:R0.z-.3,vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,vz:-18-Math.random()*14,g:0,h:1.6,life:.35+Math.random()*.3,col:[255,170,60],k:j});
    if(ft<6&&dist<500)for(let j=0;j<2;j++)FX.push({t:SPARK,x:PADX+(Math.random()-.5)*3,y:PADY+(Math.random()-.5)*3,z:CITYZ,vx:(Math.random()-.5)*24,vy:(Math.random()-.5)*24,vz:Math.random()*3,g:0,h:3,life:1.5+Math.random(),col:[180,180,186],k:j});
  }
  // portal sparkles
  // embers rise from every cave mouth, so you can find them from afar
  if(!S.layer)for(const c of CAVES)if(Math.random()<dt*9&&Math.hypot(wd(c.x-S.px),wd(c.y-S.py))<300)
    FX.push({t:SPARK,x:c.x+(Math.random()-.5)*3,y:c.y+(Math.random()-.5)*3,z:c.z+2,vx:(Math.random()-.5)*2,vy:(Math.random()-.5)*2,vz:5+Math.random()*4,g:0,h:1,life:3.5,col:[255,110+Math.random()*80,40],k:0});
  PORTALS.forEach((p,n)=>{if(Math.random()<dt*5&&Math.hypot(wd(p.x-S.px),wd(p.y-S.py))<160)
    FX.push({t:SPARK,x:p.x+(Math.random()-.5)*4,y:p.y+(Math.random()-.5)*4,z:p.z+Math.random()*6,vx:0,vy:0,vz:2,g:0,h:1,life:1,col:hue((Ts*.1+n*.2)%1),k:0})});
  for(let i=FX.length-1;i>=0;i--){const p=FX[i];p.life-=dt;if(p.life<=0){if(p.home)gainMatter();FX.splice(i,1);continue}
    if(p.home&&p.life<5.3){
      const dx=wd(S.px-p.x),dy=wd(S.py-p.y),dz=S.pz-2-p.z,d=Math.hypot(dx,dy,dz)||1;
      if(d<2.5){gainMatter();FX.splice(i,1);continue}
      const a=90*dt/d;p.vx=p.vx*(1-2.5*dt)+dx*a;p.vy=p.vy*(1-2.5*dt)+dy*a;p.vz=p.vz*(1-2.5*dt)+dz*a;p.g=0;
    }
    p.x=(p.x+p.vx*dt+N)%N;p.y=(p.y+p.vy*dt+N)%N;p.vz-=p.g*dt;p.z+=p.vz*dt}
  if(FX.length>900)FX.splice(0,FX.length-900);
}

