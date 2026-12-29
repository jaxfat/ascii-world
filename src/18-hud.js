// ================= HUD (drawn on the character grid) =================
function hud(T){
  const {cw,chh,cols,rows,ox,oy}=HG,ctx=hctx;
  const ink=SET.look===3,HB=ink?'rgba(236,228,208,.94)':'rgba(3,5,12,.8)',HF=ink?'#1b1a17':'#e9edff',ACC=ink?'#a0186a':'#5ae6ff';
  const put=(r,c,str,fg=HF,bg=HB)=>{if(r<0||r>=rows)return;ctx.fillStyle=bg;ctx.fillRect(ox+c*cw,oy+r*chh,str.length*cw+.6,chh+.6);ctx.fillStyle=fg;ctx.fillText(str,ox+c*cw,oy+r*chh)};
  const now=performance.now();
  if(S.playing){
    // compass
    const W=Math.max(21,Math.min(61,cols-30))|1,half=W>>1,c0=(cols>>1)-half;
    const s=Array(W).fill('-');
    for(let k=0;k<12;k++){const rel=wrapA(k*Math.PI/6-S.a);if(Math.abs(rel)<Math.PI/2)s[Math.round(rel/(Math.PI/2)*half)+half]='|'}
    for(const [l,an] of [['E',0],['S',Math.PI/2],['W',Math.PI],['N',-Math.PI/2]]){const rel=wrapA(an-S.a);if(Math.abs(rel)<Math.PI/2)s[Math.round(rel/(Math.PI/2)*half)+half]=l}
    put(0,c0-1,' '+s.join('')+' ');
    put(0,c0+half,s[half]===' '?' ':s[half],ACC);
    let best=null,bd=1e9;
    const mk=Array(W).fill(' ');
    for(const g of GEMS){if(g.got||g.L!==S.layer)continue;const dx=wd(g.x-S.px),dy=wd(g.y-S.py),d=Math.hypot(dx,dy);const rel=wrapA(Math.atan2(dy,dx)-S.a);
      if(d<bd){bd=d;best=rel}
      if(Math.abs(rel)<Math.PI/2)mk[Math.round(rel/(Math.PI/2)*half)+half]='*'}
    if(best!==null){
      if(Math.abs(best)<Math.PI/2)mk[Math.round(best/(Math.PI/2)*half)+half]='v';else if(best<0)mk[0]='<';else mk[W-1]='>';
      put(1,c0-1,' '+mk.join('')+' ',ink?'#7a1050':'#ff7fbf');
      put(0,c0+W+1,` ${Math.round(bd)}m `,ACC);
    }
    if(S.way){const rel=wrapA(Math.atan2(wd(S.way.y-S.py),wd(S.way.x-S.px))-S.a),c=Math.abs(rel)<Math.PI/2?Math.round(rel/(Math.PI/2)*half)+half:rel<0?0:W-1;put(1,c0+c,'+',ink?'#1a5a3a':'#7dffb0');put(1,c0+W+1,` ${S.way.name} ${Math.round(Math.hypot(wd(S.way.x-S.px),wd(S.way.y-S.py)))}m `,ink?'#1a5a3a':'#7dffb0')}
    for(const q of MOBS){if(q.dying)continue;const dx=wd(q.x-S.px),dy=wd(q.y-S.py);if(Math.hypot(dx,dy)>140)continue;const rel=wrapA(Math.atan2(dy,dx)-S.a);
      if(Math.abs(rel)<Math.PI/2)put(1,c0+Math.round(rel/(Math.PI/2)*half)+half,'!',ink?'#b0102a':'#ff3b3b')}
    if(!S.layer&&!S.inside){const wh=whereAmI();if(wh)put(2,Math.max(0,(cols-wh.length-2)>>1),' '+wh+' ',ink?'#1a5a3a':'#7dffb0')}
    const got=GEMS.filter(g=>g.got).length;
    let hx=1;const seg=(str,fg=HF,bg=HB)=>{put(rows-2,hx,str,fg,bg);hx+=str.length+1};
    seg(` SHARDS ${String(got).padStart(2,'0')}/${GEMS.length} `,ACC);
    seg(S.inside?' INDOORS ':S.ride?(S.ride.fly?' FLYING CAR ':' CAR '):S.fly?' FLY ':' WALK ');
    // hearts, clock, danger
    const blink=(T/220|0)&1,inv=now<S.invuln;
    seg(' '+Array.from({length:S.maxH},(_,i)=>i<S.hearts?'<3':'..').join(' ')+' ',inv&&blink?HF:(ink?'#b0102a':'#ff4d5e'));
    if(S.matter||S.upg)seg(` MATTER ${S.matter} `,ink?'#5a1a8a':'#cf8cff');
    const E=env(S.t),night=isNight(E),rate=+spd.value*.02,t=S.t;
    let next=night?(t<.5?.2433-t:1.2433-t):.7567-t;if(next<0)next+=1;
    const secs=rate>0?next/rate:Infinity;
    seg((night?' NIGHT ':' DAY ')+(isFinite(secs)?`${secs/60|0}:${String(secs%60|0).padStart(2,'0')}`:'--:--')+' ',night?(ink?'#3b2a7a':'#b9a4ff'):(ink?'#7a5a00':'#ffd36b'));
    let near=1e9;for(const q of MOBS)if(!q.dying)near=Math.min(near,Math.hypot(wd(q.x-S.px),wd(q.y-S.py)));
    if(S.safe&&night)seg(' SAFE IN CIRCLE ',ACC);
    else if(near<45&&!S.inside&&!S.ride){if(blink)put(rows-2,hx,' !! SHADES NEAR ','#fff',ink?'#b0102a':'#c4142a');hx+=17}
    if(S.layer)seg(' HOLLOW EARTH ',ink?'#7a2a5a':'#ff9a6a');
    if(BRAIN.on)seg(` MIND ${BRAIN.model.slice(0,18)||'ON'} `,ink?'#5a1a8a':'#cf8cff');
    if(S.race)seg(` RACE ${Math.max(0,(now-S.race.t0)/1000).toFixed(1)}s `,'#fff',ink?'#b0102a':'#c4142a');
    if(NET.room)seg(` ONLINE ${NET.n} `,ink?'#1a5a3a':'#7dffb0');
    if(S.inside){const I=S.inside;seg(` ${BLD[I.b].name.toUpperCase()} - ${I.fl?'SKY DECK':'LOBBY'} `,ACC)}
    else if(S.ride){
      seg(` ${Math.round(S.spd*1.6)} km/h  ALT ${Math.max(0,Math.round(S.pz-FOOT-Math.max(ground(S.px,S.py),WL)))} m `,ACC);
      const WH=[" .-===-. ","/   |   \\","|---o---|","\\       /"," '-...-' "],sc=Math.round(cols*.62);
      ctx.fillStyle=ink?'#3a3a40':'#9aa0b4';if(!S.top&&!S.chase)WH.forEach((l,i)=>ctx.fillText(l,ox+sc*cw,oy+(rows-WH.length+i+1)*chh));
    }
    // prompts
    if(!S.inside){let pr='';
      if(S.ride)pr=now<S.tcd+4000?' G: get out ':'';
      else if(!S.layer){for(const v of VEH)if(Math.hypot(wd(v.x-S.px),wd(v.y-S.py),v.z-(S.pz-FOOT))<8){pr=` G: get in the ${v.fly?'flying car':'car'} `;break}
        if(!pr&&!S.fly)for(const B of BLD)if(Math.hypot(wd(B.dx-S.px),wd(B.dy-S.py))<9){pr=` Walk through the door to enter ${B.name} `;break}}
      if(pr)put(rows-4,(cols-pr.length)>>1,pr,ACC)}
    else{const pr=' G: leave the building ';put(rows-4,(cols-pr.length)>>1,pr,ACC)}
    // light staff, crosshair and charge
    if(!S.inside&&!S.ride){
      const rec=now-S.recoil<120?1:0,hot=now-S.recoil<220,ready=S.charge>=1;
      const ST=[" \\ | / ","  .*.  "," -(@)- ","  '|'  ","   |   ","   |   ","   |   "];
      const sc=Math.round(cols*.66),sr=rows-ST.length+rec;
      const head=hot?'#fff6c0':ready?(ink?'#a06a00':'#ffd36b'):(ink?'#8a8070':'#6a6048'),shaft=ink?'#5a3a1a':'#9a6a3a';
      if(!S.top){
        for(let i=0;i<ST.length;i++){if(i===0&&!hot)continue;ctx.fillStyle=i<3?head:shaft;ctx.fillText(ST[i],ox+sc*cw,oy+(sr+i)*chh)}
        ctx.fillStyle=ready?HF:'#777';ctx.fillText('+',ox+(cols>>1)*cw,oy+Math.round(rows*.5)*chh);
      }
      const mxC=maxCharge(),c=Math.floor(S.charge);
      seg(` STAFF ${'*'.repeat(c)}${'.'.repeat(Math.max(0,mxC-c))} `,ink?'#a06a00':'#ffd36b');
    }
    if(S.map){
      const mc=cols-MW-2,mr=rows-MH-3;
      const L=S.layer,MP=mapFor(L),mx=x=>ox+(mc+((x/MSX)|0))*cw,my=y=>oy+(mr+((y/MSY)|0))*chh;
      put(mr-1,mc-1,(L?' MAP OF THE HOLLOW EARTH':' MAP OF THE WORLD').padEnd(MW+2));
      ctx.fillStyle=HB;ctx.fillRect(ox+(mc-1)*cw,oy+mr*chh,(MW+2)*cw,MH*chh+.6);
      for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){ctx.fillStyle=MP.C[y*MW+x];ctx.fillText(MP.G[y*MW+x],ox+(mc+x)*cw,oy+(mr+y)*chh)}
      if(!L){ctx.fillStyle='#ffffff';ctx.fillText('#',mx(CX),my(CY))}
      for(const c of CAVES){ctx.fillStyle=L?'#fff0a0':'#ff7a4a';ctx.fillText(L?'|':'n',mx(c.x),my(c.y))}
      for(const g of GEMS){if(g.L!==L)continue;ctx.fillStyle=g.got?'#777':'#ff5fa2';ctx.fillText(g.got?'o':'*',mx(g.x),my(g.y))}
      if(!L)for(const p of PORTALS){ctx.fillStyle='#c77dff';ctx.fillText('O',mx(p.x),my(p.y))}
      for(const q of MOBS){if(q.dying)continue;ctx.fillStyle='#ff3b3b';ctx.fillText('!',mx(q.x),my(q.y))}
      for(const o of NET.peers.values()){if(!o.ok||o.layer!==L)continue;ctx.fillStyle=`rgb(${o.c.join(',')})`;ctx.fillText('@',mx(o.x),my(o.y))}
      const d=['>','v','<','^'][((Math.round(wrapA(S.a)/(Math.PI/2))%4)+4)%4];
      if((T/250|0)&1){ctx.fillStyle='#fff';ctx.fillText(d,mx(S.px),my(S.py))}
    }
  }
  if(W.news){const nw=` DUVAL DAILY: ${W.news.text} `.slice(0,cols-2);put(S.live?rows-6:4,Math.max(0,(cols-nw.length)>>1),nw,'#05070f',ink?'#d8c890':'#ffd36b')}
  drawSpeech(now);
  if(S.live)liveHud(put,cols,rows,T,ink);
  const m=msgs[0];
  if(now-S.flash<400){ctx.fillStyle=`rgba(220,20,30,${.35*(1-(now-S.flash)/400)})`;ctx.fillRect(0,0,innerWidth,innerHeight)}
  if(now-S.pflash<600){ctx.fillStyle=`rgba(190,90,255,${.55*(1-(now-S.pflash)/600)})`;ctx.fillRect(0,0,innerWidth,innerHeight)}
  if(m&&now<m.until){const w=Math.max(12,cols-4),ls=[''];for(const x of m.t.split(' ')){const i=ls.length-1;if(ls[i]&&ls[i].length+x.length+1>w)ls.push(x);else ls[i]+=(ls[i]?' ':'')+x}ls.forEach((l,i)=>put(Math.floor(rows*.2)+i,Math.max(0,(cols-l.length-2)>>1),` ${l} `,ACC))}
}

