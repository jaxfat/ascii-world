// ================= residents: sixteen people with names, routines, moods, friends and something to do with you =================
// Who they are lives in shared/cast.json, where they go in shared/places.json. Here they walk, react and talk.
const RES=CAST.map((c,n)=>({t:PED,res:true,id:c.id,def:c,name:c.name,k:n*7+3,c:c.look.shirt,pn:c.look.pants,sk:c.look.skin,h:c.look.h,hat:c.look.hat,hatc:c.look.hatc,prop:c.look.prop,skirt:c.look.skirt,
  sp:3,x:CX,y:CY-3000,z:CITYZ,lx:0,ly:0,mood:c.mood,place:null,doing:'',path:[],over:0,act:'',actEnd:0,say:null,follow:false,offer:false,mv:0,hx:1,hy:0,sx:0,sy:0,st:0,free:0,wt:0,on:false}));
const resident=id=>RES.find(r=>r.id===id);
const spot=(r,place)=>{const P=PLACES[place],n=r.k;for(let i=0;i<9;i++){const a=hash(n,i*3+1)*6.283,d=1+hash(n,i*3+2)*P.area,x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;if(place!=='bridge'&&(r.dv<180?clear2(x,y):riverD(x,y)>1.8))return [x,y]}return [P.x,P.y+(n%9)-4]};
function speak(r,text,ms){r.say={text,end:performance.now()+(ms||Math.min(9000,2200+text.length*55))}}
// ---- finding the way: over pavements and crossings from corner to corner, and across the bridges ----
const BWALK=[{a:[0,-1,2],b:[0,3,1],p:[[56.6,9,1],[56.6,183,1]]},{a:[-4,-1,2],b:[-4,4,1],p:[[-199.4,9,1],[-199.4,247,1]]}];
const XST=[[[-1,0,1],[0,-1,3]],[[1,0,0],[0,-1,2]],[[1,0,3],[0,1,1]],[[-1,0,2],[0,1,0]]],nk=(x,y,q)=>((x+64)*128+(y+64))*4+q;
function nearCorner(x,y){let b=null,bd=1e9;const X=Math.floor(x/GP),Y=Math.floor(y/GP);for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++){if(!dryB(X+i,Y+j))continue;for(let q=0;q<4;q++){const c=corner(X+i,Y+j,q),d=Math.hypot(c[0]-x,c[1]-y);if(d<bd){bd=d;b=[X+i,Y+j,q]}}}return b}
function route(x0,y0,onB,x1,y1,toB){
  if(!onB&&!toB&&Math.hypot(x1-x0,y1-y0)<26)return [[x1,y1,0]];
  const pre=[],post=[[x1,y1,toB?1:0]];let a,b;
  if(onB){const n=y0<96;pre.push(BWALK[0].p[n?0:1]);a=n?BWALK[0].a:BWALK[0].b}else a=nearCorner(x0,y0);
  if(toB){const n=(a?corner(...a)[1]:y0)<96;post.unshift(BWALK[0].p[n?0:1]);b=n?BWALK[0].a:BWALK[0].b}else b=nearCorner(x1,y1);
  if(!a||!b)return [[x1,y1,0]];
  const from=new Map([[nk(...a),null]]),qu=[a],goal=nk(...b);
  for(let h=0;h<qu.length&&h<5000;h++){const c=qu[h],ck=nk(...c);if(ck===goal)break;const nb=[[c[0],c[1],(c[2]+1)&3],[c[0],c[1],(c[2]+3)&3]];
    for(const o of XST[c[2]])if(dryB(c[0]+o[0],c[1]+o[1]))nb.push([c[0]+o[0],c[1]+o[1],o[2]]);
    for(const w of BWALK){if(nk(...w.a)===ck)nb.push([...w.b,w.p]);if(nk(...w.b)===ck)nb.push([...w.a,[...w.p].reverse()])}
    for(const n of nb){const k=nk(n[0],n[1],n[2]);if(from.has(k)||Math.abs(n[0])>9||Math.abs(n[1])>9)continue;from.set(k,{c,via:n[3]});qu.push([n[0],n[1],n[2]])}}
  if(!from.has(goal))return [[x1,y1,toB?1:0]];
  const mid=[];let c=b;while(c){mid.unshift([...corner(c[0],c[1],c[2]),0]);const f=from.get(nk(...c));if(!f)break;if(f.via)mid.unshift(...f.via);c=f.c}
  return [...pre,...mid,...post];
}
function sendTo(r,place,until){const s=spot(r,place);r.path=route(r.lx,r.ly,r.onB,s[0],s[1],place==='bridge');r.place=place;r.over=until||0;r.follow=false;r.doing='on the way to '+PLACES[place].name}
function meetUp(a,b,now){a.path=route(a.lx,a.ly,a.onB,b.lx+1.8,b.ly+.6,b.onB);a.over=now+90000;a.doing='going to see '+b.name;a.meet=b;b.wait=now+60000}
const slotOf=r=>{const h=S.t*24,d=r.def.day;let s=d[d.length-1];for(const x of d)if(h>=x[0])s=x;return s};
// ---- manners: step around each other, around you, and around trees and lamps ----
function stepAside(r,ox,oy,R,dt){
  let dx=r.lx-ox,dy=r.ly-oy,d=Math.hypot(dx,dy);if(d>=R)return;if(d<.01){dx=.01;dy=0;d=.01}
  let nx=dx/d,ny=dy/d;if(r.mv&&nx*r.hx+ny*r.hy<-.2){nx-=r.hy*.9;ny+=r.hx*.9;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l}   // walking straight at it: pass on the right
  const q=Math.min(R-d,6*dt),x=r.lx+nx*q,y=r.ly+ny*q;if(clear2(x,y)){r.lx=x;r.ly=y}
}
function manners(dt,vx,vy,now){
  const me=S.playing&&!S.fly&&!S.ride&&!S.inside&&!S.aboard;
  for(const r of RES){
    if(r.dv>150||r===S.talk||r.free>now)continue;
    if(!r.mv||Math.hypot(r.lx-r.sx,r.ly-r.sy)>1.5){r.sx=r.lx;r.sy=r.ly;r.st=now}else if(now-r.st>1800){r.free=now+2500;r.st=now;continue}   // boxed in: squeeze past
    if(me&&!r.follow&&Math.abs(r.z-(S.pz-FOOT))<3)stepAside(r,vx,vy,1.3,dt);
    for(const o of RES)if(o!==r&&o.dv<=150&&o.onB===r.onB&&(r.mv||!o.mv))stepAside(r,o.lx,o.ly,1.25,dt);   // whoever is moving gives way
    if(r.onB)continue;const gx=Math.round(r.lx/GP),gy=Math.round(r.ly/GP);
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)for(const o of furniture(gx+i,gy+j))if(o.t!==CAR)stepAside(r,wd(o.x-CX),wd(o.y-CY),o.t===LAMP||o.t===SIGNAL?.75:.95,dt);
  }
}
function residentsStep(dt,now,E){
  if(S.layer)return;const vx=wd(S.px-CX),vy=wd(S.py-CY),talk=S.talk;
  manners(dt,vx,vy,now);
  for(const r of RES){
    const s=slotOf(r);
    if(!r.on){r.on=true;const p=spot(r,s[1]);r.lx=p[0];r.ly=p[1];r.place=s[1];r.doing=s[2];r.onB=s[1]==='bridge';r.slot=s}
    if(r.slot!==s&&now>r.over&&!r.follow&&r!==talk){r.slot=s;sendTo(r,s[1],0);r.doing=s[2]}
    else if(r.over&&now>r.over&&!r.follow&&r!==talk){r.over=0;r.meet=null;sendTo(r,s[1],0);r.doing=s[2]}
    const dv=Math.hypot(r.lx-vx,r.ly-vy),hx=r.lx,hy=r.ly;r.dv=dv;r.mv=0;
    if(r.act&&now>r.actEnd)r.act='';
    if(r.follow&&r!==talk){   // walking with you, over bridges too; catches up if you drive or fly off
      if(S.playing&&!S.inside){if(dv>70&&!S.fly&&!S.ride){r.lx=vx-Math.cos(S.a)*6;r.ly=vy-Math.sin(S.a)*6}
        if(dv>4.5){const q=Math.min(dv,(dv>16?22:9)*dt);r.lx+=(vx-r.lx)/dv*q;r.ly+=(vy-r.ly)/dv*q;r.mv=1}r.onB=deckNow()>-1e8;r.doing='walking with you'}}
    else if(r.path.length&&r!==talk&&!(r.wait>now)){
      let step=(dv>200?46:5.2)*dt;
      while(step>0&&r.path.length){const p=r.path[0],dx=p[0]-r.lx,dy=p[1]-r.ly,d=Math.hypot(dx,dy),near=!r.onB&&dv<150&&d<1.4;if(p[2]||r.path.length===1)r.onB=!!p[2];if(d<=step||near){if(!near||p[2]){r.lx=p[0];r.ly=p[1]}step-=d;r.path.shift();if(r.path.length)r.onB=!!(p[2]&&r.path[0][2])||!!r.path[0][2]&&!!p[2]}else{r.lx+=dx/d*step;r.ly+=dy/d*step;step=0}}
      r.mv=1;
      if(!r.path.length){if(r.meet){const m=r.meet;r.meet=null;r.over=now+30000;chatPair(r,m,now)}else{r.doing=r.over?'visiting '+PLACES[r.place].name:s[2];r.onB=r.place==='bridge'}}
    }else if(r!==talk&&/running|walking|patrol|stretch/.test(r.doing)&&r.place!=='bridge'){   // people on the move keep moving about their patch
      if(!r.wp||now>r.wt){const P=PLACES[r.place],a=Math.random()*6.283,d=Math.random()*(P.area+2);r.wp=[P.x+Math.cos(a)*d,P.y+Math.sin(a)*d];if(riverD(...r.wp)<2)r.wp=[r.lx,r.ly];r.wt=now+2600+Math.random()*3000}
      const dx=r.wp[0]-r.lx,dy=r.wp[1]-r.ly,d=Math.hypot(dx,dy);if(d>.4){const q=Math.min(d,(/running/.test(r.doing)?7:2.4)*dt);r.lx+=dx/d*q;r.ly+=dy/d*q;r.mv=1}
    }
    if(r.mv){const l=Math.hypot(r.lx-hx,r.ly-hy);if(l>1e-6){r.hx=(r.lx-hx)/l;r.hy=(r.ly-hy)/l}}
    r.sp=r.mv?(/running/.test(r.doing)||r.path.length?4.6:3):3;r.umb=WET>.3&&r.hat!=='hard'&&r.id!=='wanda';
    r.x=(CX+r.lx+N)%N;r.y=(CY+r.ly+N)%N;const dk=r.onB?deckAt(r.x,r.y):-1e9;r.z=dk>-1e8?dk:CITYZ;
    // small reactions: a wave as you walk up, a dance when there is music, a look at the fireworks
    if(!r.act&&dv<13&&S.playing&&!r.greet){r.greet=now;r.act='wave';r.actEnd=now+1800;if(!r.say&&Math.random()<.75)speak(r,pick(MEM.npc[r.id]?.n?r.def.lines.again:r.def.lines.hi))}
    if(dv>45&&r.greet&&now-r.greet>25000)r.greet=0;
    if(!r.act&&!r.mv&&W.crowd&&W.crowd.mood==='dance'&&W.crowd.place===r.place){r.act='dance';r.actEnd=now+3000}
  }
}
const pick=a=>a[(Math.random()*a.length)|0];
// two residents talk to each other where you can overhear it
const SMALL=[["Quiet today.","Don't say that. You'll wake it up."],["You eat yet?","Does coffee count?"],["Nice light on the river.","Always is, about now."],["You hear that?","I hear everything. It's a gift."],["Same time tomorrow?","If the sky holds."]];
function chatPair(a,b,now){
  const ev=W.log.length&&Date.now()-W.log[W.log.length-1].t<240000?W.log[W.log.length-1].text:null;let l1,l2;
  if(ev&&Math.random()<.6){l1=`Did you see? ${ev[0].toUpperCase()+ev.slice(1)}.`;l2=pick(["I saw it. Still thinking about it.","Only in Duval.","Saw it? I nearly dropped my lunch.","And on a weekday."])}
  else if(b.def.about[a.id]&&Math.random()<.7){l1=pick(a.def.lines.idle);l2=pick(["Hah. You never change.","You say that every single day.","I was just telling somebody about you."])}
  else [l1,l2]=pick(SMALL);
  speak(a,l1);a.act='laugh';a.actEnd=now+2500;setTimeout(()=>{speak(b,l2);b.act='wave';b.actEnd=performance.now()+1500},2300);
}
// ---- the built-in director: keeps the city lively when no model is running it ----
let dirNext=9000;
function director(now,E){
  if(now<dirNext||S.layer)return;dirNext=now+(BRAIN.on&&BRAIN.via!=='kifer'?26000:15000)+Math.random()*14000;
  const near=RES.filter(r=>r.dv<75&&r!==S.talk&&!(r.say&&r.say.end>now));
  const pairs=[];for(const a of near)for(const b of near)if(a!==b&&Math.hypot(a.lx-b.lx,a.ly-b.ly)<11)pairs.push([a,b]);
  if(pairs.length&&Math.random()<.6){chatPair(...pick(pairs),now);return}
  if(near.length&&Math.random()<.7){const r=pick(near),L=r.def.lines;speak(r,pick(WET>.4&&Math.random()<.5?L.rain:E.day<.3&&Math.random()<.5?L.night:L.idle));return}
  if(BRAIN.on&&BRAIN.via!=='kifer')return;
  const q=Math.random(),h=S.t*24;
  if(q<.16){const a=pick(RES);const f=Object.keys(a.def.about);doAct({do:'meet',npc:a.id,with:pick(f)})}
  else if(q<.28&&(h>19||h<4))doAct({do:'fireworks',count:5});
  else if(q<.36&&h>6&&h<20)doAct({do:'dolphins',count:4});
  else if(q<.44){const j=resident('juno');if(!j.path.length&&j.place!=='bridge'){doAct({do:'crowd',place:j.place,mood:'dance',minutes:1.5});doAct({do:'headline',text:`Busker Juno draws a crowd at ${PLACES[j.place].name}`})}}
  else if(q<.5&&(h>16&&h<19))doAct({do:'traffic',mode:'rush',minutes:2});
  else if(q<.55)doAct({do:'sign',text:pick(['DUUUVAL','GO JAX','HELLO','RIVER CITY','LOUDER'])});
}
// ---- what they carry, as small solid models ----
function prop3(o,x,y,T){
  const z=o.z,p=o.prop,nt=G3.nt>.35;
  if(p==='rod'){if(o.mv)return;const r=Math.sin(T*.002+o.k)*.4,sd=o.ly>96?-1:1;line3(x+.4,y,z+1.5,x+1,y+sd*4,z+4.2+r*.2,[150,110,70],.09);line3(x+1,y+sd*4,z+4.2+r*.2,x+1.2+r,y+sd*7.5,z-4.5,[200,206,214],.03);box3(x-1.2,y+.4,z,z+.8,.4,.4,0,()=>ink(35,90,140,170))}
  else if(p==='guitar'){box3(x-.05,y,z+1.2,z+1.68,.3,.13,.5,()=>ink(35,196,120,56));line3(x+.3,y+.15,z+1.5,x+1.25,y+.6,z+2.05,[110,70,40],.1);if(!o.mv)box3(x+1.6,y-1,z,z+.3,.9,.4,.3,()=>ink(61,60,40,50))}
  else if(p==='scope'){if(o.mv)return;for(const a of [0,2.1,4.2])line3(x+1.6,y,z+1.6,x+1.6+Math.cos(a)*.7,y+Math.sin(a)*.7,z,[90,92,100],.08);line3(x+1,y,z+1.4,x+2.7,y-.3,z+2.6,[226,228,234],.34)}
  else if(p==='brush'){const q=hue((T*.0002)%1,.62);line3(x+.45,y,z+1.2,x+.9,y,z+2.2,[190,150,100],.08);glowDot(x+.9,y,z+2.3,q,.3)}
  else if(p==='book')box3(x+.35,y,z+1.5,z+1.95,.1,.3,.4,(f,s,t)=>f<2?ink(61,240,236,220):ink(35,150,40,60));
  else if(p==='pad')box3(x+.38,y,z+1.4,z+1.85,.06,.24,.3,()=>o.id==='vega'?ink(35,120,230,255,nt?0:1):ink(61,230,220,180));
  else if(p==='dog'){   // Biscuit
    const t=T*.001,bx=x+1.9+Math.sin(t*.9)*.5,by=y+1+Math.cos(t*.7)*.5,a=Math.sin(t*.6)*.8,hop=o.act==='wagging'?Math.abs(Math.sin(T*.012))*.4:o.mv?Math.abs(Math.sin(T*.01))*.12:0,c=Math.cos(a),s=Math.sin(a),B=[214,160,96],z0=z+hop;
    box3(bx,by,z0+.45,z0+.95,.62,.24,a,()=>ink(35,...B));box3(bx+c*.72,by+s*.72,z0+.8,z0+1.28,.27,.2,a,(f,u,v)=>f===0&&v>.5&&(u<.3||u>.7)?ink(111,30,24,20):ink(35,...B));box3(bx+c*1.02,by+s*1.02,z0+.82,z0+1,.12,.1,a,()=>ink(64,40,30,28));
    for(const [u,w] of [[.45,.16],[.45,-.16],[-.45,.16],[-.45,-.16]])line3(bx+c*u-s*w,by+s*u+c*w,z0+.5,bx+c*u-s*w,by+s*u+c*w,z,[180,130,74],.13);
    const w=Math.sin(T*(o.act==='wagging'?.04:.016))*.5;line3(bx-c*.6,by-s*.6,z0+.85,bx-c*1-s*w,by-s*1+c*w,z0+1.35,B,.12);line3(x+.35,y,z+1.2,bx+c*.55,by+s*.55,z0+.95,[200,50,60],.04)}
  if(o.id==='boom'&&!o.mv)for(let i=0;i<3;i++)line3(x+2+i*.8,y+.4,z,x+2.1+i*.8,y+.3,z+1.3,[[210,60,50],[240,200,60],[70,120,220]][i],.34);
}
