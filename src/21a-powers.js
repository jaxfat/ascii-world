// ================= world powers: the one door through which any brain changes the world =================
// doAct() runs a cleaned action from shared/actions.json. The built-in director, a resident's special activity and a
// language model all use it, so anything one of them can do, the others can too. Timed changes undo themselves.
const NPC_IDS=CAST.map(c=>c.id),PLACE_IDS=Object.keys(PLACES);
const W={wx:null,fog:0,fogA:0,fogEnd:0,tr:'normal',trEnd:0,lm:'normal',lmEnd:0,sign:'DUUUVAL',sauc:null,saucEnd:0,rk:30,timeTo:null,timeHold:0,crowd:null,news:null,q:[],log:[],scare:null};
const LT={on:true,col:null,rb:false};   // the city's lights, read by the renderer
const LCOL={teal:[0,230,215],gold:[255,196,60],pink:[255,90,180],red:[255,60,50],blue:[70,130,255],green:[70,255,120],white:[255,255,245]};
const CARCAP={calm:70,normal:170,rush:230,stopped:170},CARSPD={calm:.8,normal:1,rush:1.12,stopped:0};
const remember=t=>{W.log.push({t:Date.now(),text:t});if(W.log.length>12)W.log.shift()};
function doAct(raw,who='director'){
  const a=cleanAction(raw,ACTIONS,NPC_IDS,PLACE_IDS,who);if(!a)return false;
  const now=performance.now(),end=now+(a.minutes||0)*60000,P=a.place&&PLACES[a.place],r=a.npc&&resident(a.npc);
  switch(a.do){
    case 'weather':W.wx=a.kind==='auto'?null:{kind:a.kind,end};if(a.kind!=='auto')remember(a.kind==='clear'?'the sky cleared':a.kind==='rain'?'it started to rain':'a storm rolled in');break;
    case 'fog':W.fog=a.amount;W.fogEnd=end;if(a.amount>.2)remember('fog rolled in off the river');break;
    case 'time':W.timeTo=a.hour/24%1;W.timeHold=performance.now()+240000;if(who==='player')S.ownTime=true;break;
    case 'fireworks':for(let i=0;i<a.count;i++)W.q.push({at:now+i*750+Math.random()*400,k:'fw',x:P.x+(Math.random()-.5)*50,y:P.y+(Math.random()-.5)*30});remember('there were fireworks over '+P.name);break;
    case 'meteors':for(let i=0;i<a.count;i++)W.q.push({at:now+i*420+Math.random()*900,k:'met'});remember('shooting stars crossed the sky');break;
    case 'dolphins':for(let i=0;i<a.count;i++)W.q.push({at:now+i*600+Math.random()*700,k:'dol'});remember('dolphins came up the river');break;
    case 'traffic':W.tr=a.mode;W.trEnd=end;if(a.mode!=='normal')remember({calm:'the roads went quiet',rush:'the traffic turned terrible',stopped:'every car in the city stopped'}[a.mode]);break;
    case 'lights':W.lm=a.mode;W.lmEnd=end;LT.on=a.mode!=='blackout';LT.rb=a.mode==='rainbow';LT.col=LCOL[a.mode]||null;if(a.mode!=='normal')remember(a.mode==='blackout'?'the lights went out all over town':'the whole skyline turned '+a.mode);break;
    case 'crowd':startCrowd(a.place,a.mood,end);remember('a crowd gathered at '+P.name);break;
    case 'sign':W.sign=a.text;remember('the stadium board said '+a.text);break;
    case 'saucers':W.sauc=a.on;W.saucEnd=end;if(a.on)remember('saucers were seen over downtown');break;
    case 'rocket':W.rk=((64.9-now/1000)%95+95)%95;remember('a rocket went up from Cecil Spaceport');break;
    case 'music':tune(a.mood);break;
    case 'headline':W.news={text:a.text,end:now+11000};break;
    case 'say':speak(r,a.text);break;
    case 'go':sendTo(r,a.place,end);break;
    case 'meet':if(a.npc===a.with)return false;meetUp(r,resident(a.with),now);break;
    case 'gesture':r.act=a.act;r.actEnd=now+5000;break;
    case 'mood':r.mood=a.mood;break;
    case 'follow':r.follow=a.on;if(!a.on)r.over=0;break;
    case 'offer':r.offer=true;break;
    default:return playerAct(a,now);
  }
  return true;
}
// several actions in order, with room between spoken lines so they can be read
function runActs(list,who){let d=0;for(const a of (Array.isArray(list)?list:[]).slice(0,10)){setTimeout(()=>doAct(a,who),d);d+=a&&a.do==='say'?2600:350}}
function burst(x,y,z,q){if(FX.length>620)return;for(let j=0;j<64;j++){const a=Math.random()*6.283,b=Math.acos(2*Math.random()-1),sp=17+Math.random()*8;FX.push({t:SPARK,x:CX+x,y:CY+y,z,vx:Math.cos(a)*Math.sin(b)*sp,vy:Math.sin(a)*Math.sin(b)*sp,vz:Math.cos(b)*sp,g:6,h:2,life:1.5+Math.random(),col:q,k:j,far:true})}}
function powersStep(dt,now,E){
  if(W.wx&&now>W.wx.end)W.wx=null;
  if(now>W.fogEnd)W.fog=0;W.fogA+=(W.fog-W.fogA)*Math.min(1,dt*.5);
  if(W.tr!=='normal'&&now>W.trEnd)W.tr='normal';
  if(W.lm!=='normal'&&now>W.lmEnd){W.lm='normal';LT.on=true;LT.rb=false;LT.col=null}
  if(W.sauc!==null&&now>W.saucEnd)W.sauc=null;
  if(W.news&&now>W.news.end)W.news=null;
  if(W.crowd&&now>W.crowd.end)endCrowd();
  if(W.timeTo!==null&&!SET.real){const d=((W.timeTo-S.t)%1+1)%1;if(d<.004||d>.996)W.timeTo=null;else S.t=(S.t+Math.min(d,Math.max(.012,d*.9)*dt))%1}
  for(let i=W.q.length-1;i>=0;i--){const q=W.q[i];if(q.at>now)continue;W.q.splice(i,1);if(S.layer)continue;
    if(q.k==='fw')burst(q.x,q.y,CITYZ+62+Math.random()*46,hue(Math.random(),.62));
    else if(q.k==='met'&&E.day<.5){const a=S.a+(Math.random()-.5)*1.5,d=170+Math.random()*130,z=camZ+95+Math.random()*90,s=Math.random()<.5?1:-1;
      for(let j=0;j<9;j++)FX.push({t:SPARK,x:S.px+Math.cos(a)*d+Math.sin(a)*s*j*2.4,y:S.py+Math.sin(a)*d-Math.cos(a)*s*j*2.4,z:z+j*1.1,vx:-Math.sin(a)*s*95,vy:Math.cos(a)*s*95,vz:-42,g:0,h:2.4-j*.2,life:.9+Math.random()*.1,col:[255,250-j*8,225-j*14],k:j,far:true})}
    else if(q.k==='dol'){const c=Math.hypot(wd(S.px-CX),wd(S.py-CY))<400?wd(S.px-CX):0,r=riverAt(Rm+c+60+(Math.random()-.5)*150,(Math.random()-.5)*64);
      for(let j=0;j<4;j++)FX.push({t:SPARK,x:CX+r[0]+j*1.1,y:CY+r[1],z:WL-.6-j*.5,vx:6,vy:0,vz:8.5,g:14,h:1.5,life:1.3,col:[150,166,184],k:j,far:true})}}
}
// ---- crowds: some of the people on the streets gather, react, and drift off again ----
// ---- one clock for everyone: with other players online, the hour comes from the real time, so all see the same day ----
// It moves there gently: forwards at speed, or waiting if you are only a little ahead. Alone, or after you set the time yourself, it is your own.
const sharedTime=()=>((Date.now()+NET.skew)/1000*.0024)%1;   // .0024 a second is the default day speed
function shareClock(dt,now){
  if(NET.n<2||SET.real||S.ownTime||W.timeTo!==null||now<W.timeHold||Math.abs(+spd.value-.12)>1e-6)return;
  const d=((sharedTime()-S.t)%1+1)%1;if(d>.85)S.t=(S.t-Math.min(1-d,.0022*dt)+1)%1;else S.t=(S.t+Math.min(d,.02*dt))%1;
}
const clear2=(x,y)=>riverD(x,y)>1.8&&matC(x,y)!==BLDG&&matC(x,y)!==WATER;
function startCrowd(place,mood,end){
  endCrowd();const P=PLACES[place],far=Math.hypot(wd(S.px-CX)-P.x,wd(S.py-CY)-P.y)>110;W.crowd={place,mood,end};
  for(let n=60;n<128;n++){const p=PEDS[n];let gx=P.x,gy=P.y,ok=false;
    for(let k=0;k<12&&!ok;k++){const an=Math.random()*6.283,r=3+Math.random()*(P.area+7);gx=P.x+Math.cos(an)*r;gy=P.y+Math.sin(an)*r;ok=riverD(gx,gy)>1.8&&(far||clear2(gx,gy))}
    if(!ok)continue;p.goal={x:gx,y:gy,mood};let sx=gx,sy=gy;
    if(!far)for(let k=0;k<14;k++){const an=Math.random()*6.283,r=26+Math.random()*22,x=gx+Math.cos(an)*r,y=gy+Math.sin(an)*r;let c=true;for(let q=0;q<=1&&c;q+=.12)c=clear2(gx+(x-gx)*q,gy+(y-gy)*q);if(c){sx=x;sy=y;break}}
    p.lx=sx;p.ly=sy;p.on=true}
}
function endCrowd(){W.crowd=null;for(const p of PEDS)if(p.goal){p.goal=null;p.act='';p.bx=Math.floor(p.lx/GP);p.by=Math.floor(p.ly/GP);if(!dryB(p.bx,p.by)){p.on=false;p.x=CX;p.y=CY-3000}else p.q=0}}
// ---- a small synthesiser for the busker. Nothing sounds until you have clicked or pressed a key, and only when asked ----
let AC2=null;
const TUNES={happy:[2.4,[0,4,7,12,7,4,5,9,12,9,7,4,2,5,7,0]],slow:[1.3,[0,7,3,10,7,3,5,8,12,7,3,0]],spooky:[1.7,[0,1,6,1,0,-1,5,6,11,6,1,0]],funk:[3.4,[0,0,10,0,3,5,0,7,0,0,10,12,10,7,5,3]]};
function tune(mood){
  if(!SET.sound)return;try{AC2=AC2||new (window.AudioContext||window.webkitAudioContext)();if(AC2.state==='suspended')AC2.resume()}catch(e){return}
  const [bps,ns]=TUNES[mood]||TUNES.happy,t0=AC2.currentTime+.05;
  for(let rep=0;rep<2;rep++)ns.forEach((n,i)=>{const t=t0+(i+rep*ns.length)/bps,o=AC2.createOscillator(),g=AC2.createGain();o.type='triangle';o.frequency.value=196*Math.pow(2,n/12);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.11,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+1.5/bps);o.connect(g).connect(AC2.destination);o.start(t);o.stop(t+1.6/bps)});
}
