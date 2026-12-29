// ================= talking: the conversation panel, what residents remember, and the thing each one does with you =================
// Memory stays in this browser. Everything typed or spoken is set as text, never as markup.
let MEM={me:'',npc:{},best:{}};
try{const m=JSON.parse(localStorage.getItem('asciiworld.mem.v1')||'null');if(m&&typeof m==='object')MEM={me:cleanText(m.me,18),npc:m.npc&&typeof m.npc==='object'?m.npc:{},best:m.best&&typeof m.best==='object'?m.best:{}}}catch(e){}
const saveMem=()=>{try{localStorage.setItem('asciiworld.mem.v1',JSON.stringify(MEM))}catch(e){}};
const memOf=r=>{const m=MEM.npc[r.id];return m&&Array.isArray(m.notes)?m:(MEM.npc[r.id]={n:0,last:0,notes:[]})};
const note=(r,t)=>{const m=memOf(r);t=cleanText(t,90);if(!m.notes.includes(t))m.notes.push(t);if(m.notes.length>8)m.notes.shift();saveMem()};
const ago=t=>{const m=(Date.now()-t)/60000;return m<3?'a moment ago':m<90?`${Math.round(m)} minutes ago`:m<2000?`${Math.round(m/60)} hours ago`:`${Math.round(m/1440)} days ago`};
const nearRes=()=>{let b=null,bd=8.5;if(!S.playing||S.inside||S.layer||S.ride||S.aboard)return null;for(const r of RES)if(r.dv<bd&&Math.abs(r.z-(S.pz-FOOT))<5){bd=r.dv;b=r}return b};
function line(who,text,cls){const p=document.createElement('p');p.className=cls||'';const b=document.createElement('b');b.textContent=who+' ';p.append(b,document.createTextNode(text));const l=$('chatlog');l.append(p);while(l.childElementCount>40)l.firstChild.remove();l.scrollTop=l.scrollHeight;return p}
let HIST=[];
function openTalk(r){
  if(S.talk)closeTalk();S.talk=r;HIST=[];r.greet=performance.now();if(document.pointerLockElement)document.exitPointerLock();for(const k in keys)keys[k]=0;
  const m=memOf(r),first=!m.n,gap=m.last?ago(m.last):'';m.n++;m.last=Date.now();saveMem();
  $('chatlog').replaceChildren();$('chatname').textContent=r.name;$('chatrole').textContent=r.def.role;$('chat').hidden=false;mindLabel();
  let hi=pick(first?r.def.lines.hi:r.def.lines.again);
  if(!first&&m.notes.length&&Math.random()<.55)hi+=` Last time, ${gap}, ${m.notes[m.notes.length-1]}.`;
  if(MEM.me&&Math.random()<.5)hi=`${MEM.me}! `+hi;
  sayBack(r,hi);choices(r);if(matchMedia('(pointer:fine)').matches)$('chattext').focus({preventScroll:true});
}
function closeTalk(quiet){const r=S.talk;if(!r)return;S.talk=null;$('chat').hidden=true;GAME.pull=null;if(!quiet)speak(r,pick(r.def.lines.bye));$('chattext').blur()}
const mindLabel=()=>{$('chatmind').textContent=BRAIN.via==='kifer'?`${BRAIN.model} is thinking for them. What you type goes to kifer.ai's AI, like the AGENT page.`:BRAIN.on?`Thinking with ${BRAIN.model||'a local model'}. What you type is sent to the person running it.`:'Built-in personality. What you type stays in this browser.'};
function sayBack(r,text){speak(r,text);line(r.name,text);HIST.push({who:r.name,text});if(HIST.length>8)HIST.shift()}
function buttons(list){const c=$('chatchoices');c.replaceChildren();for(const [t,f,main] of list){const b=document.createElement('button');b.type='button';b.textContent=t;if(main)b.className='main';b.addEventListener('click',f);c.append(b)}}
function choices(r){
  const f=pick(Object.keys(r.def.about)),F=resident(f);
  buttons([[r.def.deal.label,()=>DEALS[r.def.deal.id](r),true],['Any news?',()=>ask(r,'Any news?')],[`What about ${F.name}?`,()=>ask(r,`What do you think of ${F.name}?`)],['Got a tip?',()=>ask(r,'Got any advice for me?')],
    [r.follow?'Stop following':'Walk with me',()=>{r.follow=!r.follow;if(!r.follow)r.over=1;else note(r,'we went for a walk');sayBack(r,r.follow?pick(['Sure. Lead on.','A walk? Go on, then.','Right behind you.']):pick(['Right. I should get back.','Good walk, that.']));choices(r)}],['Bye',()=>closeTalk()]]);
}
async function ask(r,text){
  text=cleanText(text,240);if(!text||S.talk!==r)return;line(MEM.me||'You',text,'me');HIST.push({who:'Visitor',text});
  const nm=text.match(/\b(?:my name is|i am called|call me)\s+([A-Za-z][A-Za-z'-]{1,16})/i);if(nm){MEM.me=nm[1];saveMem()}
  let ans=null;
  if(BRAIN.on){const w=line(r.name,'...','wait');r.act='think';r.actEnd=performance.now()+20000;try{ans=await BRAIN.talk(r,text)}catch(e){}w.remove();r.act='';if(S.talk!==r)return}
  if(ans&&ans.text){sayBack(r,cleanText(ans.text,400));runActs(ans.acts,'visitor');if(ans.note)note(r,ans.note)}
  else sayBack(r,reflex(r,text));
}
// ---- the built-in personality: enough to be good company with no model at all ----
function reflex(r,text){
  const q=text.toLowerCase(),D=r.def,L=D.lines,E=env(S.t),has=re=>re.test(q);
  const F=RES.find(o=>o!==r&&new RegExp('\\b'+(o.id==='boom'?'(pete|boom)':o.id==='abby'?'abernathy':o.name.split(' ').pop().toLowerCase())+'\\b').test(q));
  if(F)return D.about[F.id]||`${F.name}? ${F.def.role[0].toUpperCase()+F.def.role.slice(1)}. ${F.path.length?'Out and about somewhere.':`Last I saw, over at ${PLACES[F.place].name}, ${F.doing}.`}`;
  const P=PLACE_IDS.find(p=>q.includes(PLACES[p].name.toLowerCase().replace(/^the /,''))||q.includes(p));
  if(P&&has(/where|how|way|find|get to|direct/)){const p=PLACES[P];S.way={x:CX+p.x,y:CY+p.y,name:p.name};return `${p.name[0].toUpperCase()+p.name.slice(1)}? ${bearing(p.x-r.lx,p.y-r.ly)} of here. I've marked it on your compass.`}
  if(has(/shard|crystal|treasure/))return shardHint(r);
  if(has(/\b(name|who are you)\b/)&&!has(/my name/))return `${r.name}. ${D.role[0].toUpperCase()+D.role.slice(1)}.`;
  if(has(/my name|call me/))return MEM.me?`${MEM.me}. I'll remember that.`:'Good to know you.';
  if(has(/news|happen|going on|new\?/)){const g=W.log.filter(e=>Date.now()-e.t<900000);return g.length?`Well, ${g[g.length-1].text}, ${ago(g[g.length-1].t)}. ${pick(["You didn't hear it from me.","Whole town's talking.","Make of that what you will."])}`:pick(["Slow news day. I'm "+r.doing+", that's the headline.","Nothing yet. Stick around."])}
  if(has(/advice|tip|help|secret|know about/))return pick(L.tip);
  if(has(/weather|rain|storm|sun/))return WET>.3?pick(L.rain):`${E.day>.5?'Clear enough':'Clear night'}, for now. ${pick(L.idle)}`;
  if(has(/night|dark|shade/))return pick(L.night);
  if(has(/how are|feel|doing|your day/))return `${{cheerful:'Can\'t complain.',calm:'Steady.',excited:'Never better!',grumpy:'Don\'t ask.',worried:'Bit on edge.',sad:'Been better.',curious:'Full of questions.',proud:'Rather good, in fact.'}[r.mood]} I'm ${r.doing}. ${pick(L.idle)}`;
  if(has(/follow|come with|walk with/)){r.follow=true;choices(r);return 'All right. Lead the way.'}
  if(has(/stay|stop following|wait here/)){r.follow=false;r.over=1;choices(r);return 'I\'ll stay put.'}
  if(has(/thank|thanks/))return pick(['Any time.','Don\'t mention it.','That\'s what I\'m here for.']);
  if(has(/joke|funny/))return pick(['A drawbridge walks into a bar. Takes it a while to come down.','I\'d tell you one about the river, but it runs the wrong way.','Why did the pelican get thrown out of the restaurant? Enormous bill.']);
  if(has(/\b(hi|hey|hello|yo|morning|evening)\b/))return pick(L.hi);if(has(/\b(bye|later|goodbye)\b/)){setTimeout(()=>closeTalk(true),1500);return pick(L.bye)}
  if(has(new RegExp(D.deal.id))||has(/can (i|you|we)|let'?s|do something|play/))return `${pick(L.idle)} ${D.deal.label}? Say the word.`;
  return pick([...L.idle,...L.tip]);
}
const COMP=['east','south-east','south','south-west','west','north-west','north','north-east'],bearing=(dx,dy)=>{const d=Math.hypot(dx,dy);return `${Math.round(d/10)*10||10} metres ${COMP[((Math.round(Math.atan2(dy,dx)/(Math.PI/4))%8)+8)%8]}`};
function shardHint(){let b=null,bd=1e9;for(const g of GEMS){if(g.got||g.L)continue;const d=Math.hypot(wd(g.x-S.px),wd(g.y-S.py));if(d<bd){bd=d;b=g}}
  if(!b)return GEMS.some(g=>!g.got)?'None left up here. The rest are under your feet. Find a cave.':'You have them all. Every one. I am genuinely moved.';
  S.way={x:b.x,y:b.y,name:'shard'};return `The nearest shard is ${bearing(wd(b.x-S.px),wd(b.y-S.py))} of here. I've marked it on your compass.`}
// ---- sixteen different things to do ----
const GAME={pull:null};
function hop(dx,dy,a,fly){S.cut=performance.now();S.px=(CX+dx+N)%N;S.py=(CY+dy+N)%N;if(a!==undefined)S.a=a;S.fly=false;S.vz=0;streamTiles(300);S.pz=Math.max(ground(S.px,S.py),WL)+FOOT;camZ=S.pz;reseed();for(const r of RES)if(r.follow){r.lx=dx+3;r.ly=dy+2}}
const dusk=(h=20.7)=>{if(env(S.t).day>.25)doAct({do:'time',hour:h})};
const DEALS={
  fish(r){const t=2200+Math.random()*4200,id=GAME.pull={};sayBack(r,'Line\'s in. Wait for the tug. Then pull. Not before.');buttons([['Pull!',()=>{if(GAME.pull!==id)return;GAME.pull=null;sayBack(r,'Too soon. You\'d frighten a rock.');choices(r)},true]]);
    setTimeout(()=>{if(GAME.pull!==id||S.talk!==r)return;id.hot=performance.now();r.act='cheer';r.actEnd=performance.now()+1500;speak(r,'NOW! PULL!');line(r.name,'NOW! PULL!');
      buttons([['PULL!',()=>{if(GAME.pull!==id)return;GAME.pull=null;const ms=performance.now()-id.hot,w=Math.round((3+Math.random()*9+Math.max(0,900-ms)/60)*10)/10,k=pick(['redfish','flounder','sheepshead','black drum','mullet']),b=w>(+MEM.best.fish||0);if(b){MEM.best.fish=w;saveMem()}S.matter+=Math.round(w);note(r,`you landed a ${w} pound ${k}`);sayBack(r,`${w} pound ${k}. ${b?'That\'s your best yet.':`Your best's still ${MEM.best.fish}.`} I\'ll be telling people it was twice that.`);choices(r)},true]]);
      setTimeout(()=>{if(GAME.pull===id){GAME.pull=null;if(S.talk===r){sayBack(r,'Gone. That was the big one. It\'s always the big one.');choices(r)}}},1500)},t)},
  ferry(r){note(r,'we crossed the river');closeTalk(true);const n=wd(S.py-CY)<96;S.aboard={k:'ferry',t0:performance.now(),n,r,dest:n?[14,162,-1.5]:[30,22,1.4]};speak(r,'All aboard! Hold on to your hat!');msg('River taxi. Look around as you cross. Space to hop off early.',4200)},
  song(r){buttons([['Something happy','happy'],['Slow one','slow'],['Spooky','spooky'],['Funk','funk']].map(([t,m])=>[t,()=>{sayBack(r,pick(['One, two, a one two three.','This one\'s for you.','Oh, I like you.']));note(r,`you asked for a ${m} song`);doAct({do:'music',mood:m});r.act='strum';r.actEnd=performance.now()+13000;if(!r.path.length&&PLACES[r.place]&&!r.onB)doAct({do:'crowd',place:r.place,mood:m==='slow'?'watch':'dance',minutes:1});choices(r)}]))},
  weather(r){buttons([['Clear skies',{do:'weather',kind:'clear',minutes:6}],['Rain',{do:'weather',kind:'rain',minutes:5}],['A proper storm',{do:'weather',kind:'storm',minutes:4}],['Fog',{do:'fog',amount:.8,minutes:4}]].map(([t,a])=>[t,()=>{doAct(a);r.act='point';r.actEnd=performance.now()+3000;note(r,`you ordered ${t.toLowerCase()}`);sayBack(r,pick(['And we\'re live. Watch the sky.','I\'m not saying I control it. I\'m just never wrong.','Bringing that in from the west now.']));choices(r)}]))},
  stars(r){dusk(21.5);doAct({do:'weather',kind:'clear',minutes:5});setTimeout(()=>doAct({do:'meteors',count:24}),4500);note(r,'we watched the shooting stars');sayBack(r,'Come, stand here. Let the sky get dark. Now look up. There, and there!');S.pitch=rows*.3;choices(r)},
  race(r){const o=['plaza','fountain','museum','cityhall','southwalk','park','hyatt'].map(p=>[p,Math.hypot(PLACES[p].x-r.lx,PLACES[p].y-r.ly)]).filter(q=>q[1]>90).sort((a,b)=>a[1]-b[1]);const p=(o[(Math.random()*Math.min(3,o.length))|0]||['plaza'])[0],P=PLACES[p];closeTalk(true);
    sendTo(r,p,performance.now()+180000);r.doing='racing you';S.race={p,r,x:CX+P.x,y:CY+P.y,t0:performance.now()+3000};S.way={x:S.race.x,y:S.race.y,name:P.name};speak(r,`First to ${P.name}! Three! Two! One!`);msg(`Race to ${P.name}! Follow the + on your compass. Hold Shift to run.`,5000)},
  paint(r){buttons(['pink','teal','gold','rainbow','blackout'].map(m=>[m==='blackout'?'Lights out':m[0].toUpperCase()+m.slice(1),()=>{dusk();doAct({do:'lights',mode:m,minutes:4});note(r,m==='blackout'?'you turned the city off':`you painted the skyline ${m}`);sayBack(r,m==='blackout'?'You turned it OFF? Bold. I respect it.':pick(['YES. Look at it!','Oh, that\'s going in the portfolio.','The mayor will be furious. Beautiful.']));choices(r)}]))},
  traffic(r){buttons([['Rush hour','rush'],['Quiet roads','calm'],['Stop everything','stopped'],['Back to normal','normal']].map(([t,m])=>[t,()=>{doAct({do:'traffic',mode:m,minutes:3});r.act='point';r.actEnd=performance.now()+3500;note(r,`you called for ${t.toLowerCase()}`);sayBack(r,{rush:'Against my better judgement.',calm:'Lovely. You can hear the signals change.',stopped:'All units, hold. Goodness. The power.',normal:'Resuming service.'}[m]);choices(r)}]))},
  fireworks(r){dusk();note(r,'you lit the fuse');sayBack(r,'FUSE IS LIT! WALK, DON\'T RUN! ACTUALLY, RUN!');r.act='cheer';r.actEnd=performance.now()+9000;setTimeout(()=>doAct({do:'fireworks',count:11,place:'plaza'}),3800);setTimeout(()=>doAct({do:'crowd',place:r.onB?'plaza':r.place,mood:'cheer',minutes:1}),1500);choices(r)},
  dolphins(r){note(r,'the dolphins came when you called');sayBack(r,'Low whistle. Two short, one long. Now watch the middle of the river.');doAct({do:'dolphins',count:11});r.act='point';r.actEnd=performance.now()+7000;choices(r)},
  skyway(r){note(r,'you rode the Skyway');closeTalk(true);const t=TRAINS[0];t.s=SKST[2][0];t.dir=1;t.last=2;t.hold=performance.now()+2600;t.v=0;S.a=0;S.aboard={k:'sky',t0:performance.now(),t,r,dest:null};speak(r,'Mmm. Doors closing. Enjoy the river.');msg('The Skyway. Look around as you ride. Space to step off at any time.',4200)},
  shard(r){note(r,'I pointed you at a shard');sayBack(r,shardHint());choices(r)},
  dog(r){r.act='wagging';r.actEnd=performance.now()+6000;S.hearts=S.maxH;note(r,'you petted Biscuit');sayBack(r,pick(['Oh, he loves that. Behind the ears. That\'s it.','Look at that tail. You\'ve made a friend for life.'])+' '+(S.way?'':'He\'s pulling. He smells something. ')+shardHint());choices(r)},
  taxi(r){buttons(['fountain','plaza','theatre','stadium','park','sanmarco'].map(p=>[PLACES[p].name.replace(/^the /,'').replace(/^./,c=>c.toUpperCase()),()=>{note(r,`I drove you to ${PLACES[p].name}`);const P=PLACES[p];closeTalk(true);hop(P.x,P.y);msg(`${PLACES[p].name.replace(/^./,c=>c.toUpperCase())}. "And that, boss, is a shortcut."`,3500)}]))},
  rocket(r){sayBack(r,'We are go for launch. Ten seconds, on my mark. Want to see it up close?');note(r,'you gave the go for launch');buttons([['Take me to the pad',()=>{closeTalk(true);hop(-560,-224,Math.PI);S.pitch=rows*.12;doAct({do:'rocket'})},true],['Launch, I\'ll watch from here',()=>{doAct({do:'rocket'});S.way={x:PADX,y:PADY,name:'launch pad'};sayBack(r,'Mark. Face west. It\'s on your compass.');choices(r)}]])},
  saucers(r){dusk(22);doAct({do:'saucers',on:true,minutes:4});setTimeout(()=>doAct({do:'lights',mode:'green',minutes:.4}),4000);note(r,'we signalled them, and they answered');r.act='point';r.actEnd=performance.now()+8000;sayBack(r,'Three long, one short. Now wait. Above the tall towers. They\'re coming. I\'m not crying.');choices(r)},
};
// riding along: the river taxi and the Skyway carry you, and you can look about
const FERRY={kd:'taxi',fix:1,x:CX+10,y:CY+40,a:0,z:WL,k:99};
function stepAboard(now){
  const A=S.aboard,t=(now-A.t0)/1000;let done=keys.Space&&t>1.2;
  if(A.k==='ferry'){const u=clamp((t-1)/17,0,1),q=sm(u),y0=A.n?38:150,y1=A.n?150:38,x=22-Math.sin(u*Math.PI)*46,y=y0+(y1-y0)*q;FERRY.a=Math.atan2((y1-y0)*.9,-Math.cos(u*Math.PI)*46);FERRY.x=CX+x;FERRY.y=CY+y;FERRY.z=WL+.1*Math.sin(now*.002);S.px=CX+x-Math.cos(FERRY.a)*2.5;S.py=CY+y-Math.sin(FERRY.a)*2.5;S.pz=WL+1.6+FOOT;if(u>=1)done=true;A.r.lx=x+2;A.r.ly=y;A.r.z=WL+1.4;A.r.over=now+20000}
  else{const p=skyAt(clamp(A.t.s+4.6*A.t.dir,0,SKL));S.px=(CX+p[0]+N)%N;S.py=(CY+p[1]+N)%N;S.pz=p[3]+3.1;if(t>62||A.t.s>SKST[4][0]-10)done=true}
  camZ=S.pz;S.spd=0;
  if(done){keys.Space=0;S.aboard=null;if(A.dest){hop(A.dest[0],A.dest[1],A.dest[2]);A.r.lx=A.dest[0]+4;A.r.ly=A.dest[1]+1;A.r.onB=false}else{const x=wd(S.px-CX),y=wd(S.py-CY);hop(riverD(x,y)<4?-170:x+3,riverD(x,y)<4?262:y+3)}}
}
function raceStep(now){const R=S.race;if(!R)return;const d=Math.hypot(wd(R.x-S.px),wd(R.y-S.py)),t=(now-R.t0)/1000;
  if(!R.lost&&!R.r.path.length&&t>2){R.lost=true;speak(R.r,'HA! Beat you! Finish strong!')}
  if(d<9){const s=Math.round(t*10)/10,b=!MEM.best.race||s<MEM.best.race;if(b){MEM.best.race=s;saveMem()}S.race=null;S.way=null;note(R.r,R.lost?'I beat you in a race':'you beat me fair and square');msg(R.lost?`Second place, ${s} seconds. Coach Ray is unbearable about it.`:`You win! ${s} seconds.${b?' A new best.':''}`,5000);if(!R.lost){speak(R.r,'WHAT A FINISH! That\'s my champion!');S.matter+=20}}
  else if(t>170){S.race=null;S.way=null}}
// speech over people's heads, and names when you are close
function drawSpeech(now){
  if(S.top||S.inside||S.layer||!(G3.kx>1))return;const c=hctx,fs=HG.fs,lh=Math.round(fs*1.25),ink2=SET.look===3;
  const list=[...RES,...PEDS.filter(p=>p.say&&p.on)].map(r=>({r,x:wd(r.x-G3.cx),y:wd(r.y-G3.cy)})).map(o=>({...o,w:o.x*G3.ca+o.y*G3.sa,s:-o.x*G3.sa+o.y*G3.ca})).filter(o=>o.w>1.2&&o.w<62).sort((a,b)=>b.w-a.w);
  c.textBaseline='top';
  for(const {r,w,s} of list){
    const say=r.say&&r.say.end>now?r.say.text:'';if(r.say&&!say)r.say=null;if(!say&&(w>26||!r.res))continue;
    const cc=cols/2+s/w*G3.kx,top=G3.hz-(r.z+r.h*(r.umb?1.45:1.1)-G3.cz)/w*G3.fr,mid=G3.hz-(r.z+r.h*.6-G3.cz)/w*G3.fr;if(cc<-10||cc>cols+10)continue;
    const mi=(clamp(mid|0,0,rows-1))*cols+clamp(cc|0,0,cols-1);if(ZB[mi]<w-2.5)continue;   // someone or something is in the way
    const X=ox+cc*cw;let Y=oy+top*chh-4;const L=[];
    if(say){let l='';for(const q of say.split(' ')){if((l+' '+q).trim().length>30){L.push(l.trim());l=q}else l+=' '+q}L.push(l.trim())}
    const head=r.res?r.name:'';if(head){c.font=FONT(fs-1);const wd2=c.measureText(head).width;Y-=lh;c.fillStyle=ink2?'rgba(236,228,208,.9)':'rgba(3,5,12,.72)';c.fillRect(X-wd2/2-4,Y,wd2+8,lh);c.fillStyle=ink2?'#1a5a3a':'#7dffb0';c.fillText(head,X-wd2/2,Y+2)}
    if(L.length){c.font=FONT(fs);const wm=Math.max(...L.map(q=>c.measureText(q).width)),hh=L.length*lh+8;Y=Math.max(4,Y-hh-4);const x0=clamp(X-wm/2-8,4,innerWidth-wm-20);c.fillStyle=ink2?'rgba(27,26,23,.94)':'rgba(238,242,255,.95)';c.fillRect(x0,Y,wm+16,hh);c.fillStyle=ink2?'#f4ecd8':'#05070f';L.forEach((q,i)=>c.fillText(q,x0+8,Y+5+i*lh))}
  }
  c.font=FONT(HG.fs);
}
// people without names answer too, briefly
const BARKS=['Evening.','Hey there.','Nice staff.','Duuuval!','Hot one today.','You lost? Me too.','Mind the pelicans.','Going to the game?','Love this river.','Is that a real light staff?'];
function talkKey(){const r=nearRes();if(r){S.talk===r?closeTalk():openTalk(r);return true}
  if(!S.playing||S.inside||S.layer||S.ride||S.fly)return false;let b=null,bd=6;for(const p of PEDS)if(p.on){const d=Math.hypot(wd(p.x-S.px),wd(p.y-S.py));if(d<bd){bd=d;b=p}}
  if(b){speak(b,WET>.4?pick(['No umbrella? Brave.','It\'ll pass in ten minutes.']):pick(BARKS));b.act='wave';b.actEnd=performance.now()+1600;return true}return false}
function toggleWho(){const w=$('who');if(!w.hidden){w.hidden=true;return}if(document.pointerLockElement)document.exitPointerLock();const l=$('wholist');l.replaceChildren();
  for(const r of [...RES].sort((a,b)=>a.dv-b.dv)){const b=document.createElement('button');b.type='button';const n=document.createElement('b'),s=document.createElement('span');n.textContent=r.name;s.textContent=`${r.def.role}. ${r.path.length?'Walking':PLACES[r.place]?PLACES[r.place].name:''}, ${Math.round(r.dv)} m`;b.append(n,s);b.addEventListener('click',()=>{S.way={r,name:r.name};w.hidden=true;msg(`${r.name} is marked with a + on your compass.`,2600)});l.append(b)}w.hidden=false}
let nearT=null;
function talkStep(now){
  const r=S.talk;if(r&&(!S.playing||S.inside||S.ride||S.layer||r.dv>20))closeTalk();
  const q=S.talk?null:nearRes();if(q!==nearT){nearT=q;const b=$('talkbtn');b.hidden=!q;if(q)b.textContent=`Talk to ${q.name} (E)`}
  if(S.way&&S.way.r){S.way.x=S.way.r.x;S.way.y=S.way.r.y}
  if(S.way&&!S.race&&Math.hypot(wd(S.way.x-S.px),wd(S.way.y-S.py))<(S.way.r?7:9))S.way=null;
  raceStep(now);
}
$('chatform').addEventListener('submit',e=>{e.preventDefault();const t=$('chattext'),v=t.value;t.value='';if(S.talk)ask(S.talk,v)});
$('chatx').addEventListener('click',()=>closeTalk());$('talkbtn').addEventListener('click',()=>{const r=nearRes();if(r)openTalk(r)});
$('whox').addEventListener('click',()=>{$('who').hidden=true});
addEventListener('keydown',e=>{if(e.code==='Escape'){if(S.talk)closeTalk();$('who').hidden=true}});
