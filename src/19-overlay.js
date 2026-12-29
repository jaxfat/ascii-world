// ================= where you are, the live overlay and the chase camera =================
const deckNow=()=>{const d=deckAt(S.px,S.py);return d>-1e8&&S.pz-FOOT>d-2.6?d:-1e9};
function whereAmI(){
  const dx=wd(S.px-CX),dy=wd(S.py-CY);if(Math.hypot(dx,dy)>CR-60)return '';
  if(deckAt(S.px,S.py)>-1e8&&S.pz>_bg.H*.15+CITYZ+1)return _bg.n.toUpperCase();
  const D=district(dx,dy).toUpperCase();if(riverD(dx,dy)<9)return D==='ST. JOHNS RIVER'?D:'RIVERWALK - '+D;
  const kx=Math.round(dx/GP),ky=Math.round(dy/GP);return `${hName(ky)} & ${vName(kx,dy)}`.toUpperCase()+' - '+D;
}
const JTF=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'numeric',second:'numeric',hour12:false});
function jaxTime(){const o={};for(const p of JTF.formatToParts(new Date()))o[p.type]=+p.value;return {h:o.hour%24,m:o.minute,s:o.second}}
const MCW=42,MCH=17;let CMP=null;   // a small plan of the city: river, blocks and bridges
function cityMap(){if(CMP)return CMP;CMP=[];for(let r=0;r<MCH;r++)for(let c=0;c<MCW;c++){const x=-560+(c+.5)*28,y=-460+(r+.5)*54;let g=riverD(x,y)<0?'~':Math.hypot(x,y+100)<270?'#':'.';for(const b of BRG)for(let s=0;s<b.L;s+=14)if(Math.abs(b.x+b.ux*s-x)<14&&Math.abs(b.y+b.uy*s-y)<27&&g==='~')g='=';CMP.push(g)}return CMP}
function liveHud(put,cols,rows,T,inkd){
  const L=S.live,C=CAMS[L.i],G=inkd?'#1a5a3a':'#7dffb0',D=inkd?'#4a4636':'#7fb39a',W='#ff5a5a';if($('start').hidden===false||L.bare)return;
  const j=jaxTime(),p2=n=>String(n).padStart(2,'0'),blink=(T/600|0)&1;
  let nv=0,np=0;for(const v of VEH)if(Math.hypot(wd(v.x-S.px),wd(v.y-S.py))<300&&!v.parked)nv++;for(const v of PEDS)if(v.on&&Math.hypot(wd(v.x-S.px),wd(v.y-S.py))<240)np++;
  put(1,1,` ${blink?'*':' '} LIVE `,W);put(1,10,` FEED ${p2(L.i+1)}/${CAMS.length}  ${C.ty} ${L.hold?' HOLD ':''}`,G);
  put(2,1,` ${C.n} `,inkd?'#1b1a17':'#eafff4');const w=whereAmI();if(w)put(3,1,` ${w} `,D);
  put(4,1,` JACKSONVILLE, FL  ${(j.h%12)||12}:${p2(j.m)}:${p2(j.s)} ${j.h<12?'AM':'PM'} ET `,D);
  put(5,1,` ${WET>.3?'RAIN':S.t>.25&&S.t<.75?'CLEAR SKY':'CLEAR NIGHT'}   VEHICLES ${nv}   PEOPLE ${np} `,D);
  if(cols>96&&rows>34){const M0=cityMap(),mr=rows-MCH-2,mc=1;put(mr-1,mc,' CITY MAP '.padEnd(MCW+2),D);
    for(let r=0;r<MCH;r++){put(mr+r,mc,' '.repeat(MCW+2));for(const [g,cl] of [['.',inkd?'#8a8470':'#2f5a4a'],['#',inkd?'#4a4636':'#8fb0a4'],['~',inkd?'#2a5a9a':'#4aa8ff'],['=','#ffd36b']])put(mr+r,mc+1,M0.slice(r*MCW,r*MCW+MCW).map(q=>q===g?g:' ').join(''),cl,'rgba(0,0,0,0)')}
    const c=Math.floor((wd(S.px-CX)+560)/28),r=Math.floor((wd(S.py-CY)+460)/54);if(c>=0&&c<MCW&&r>=0&&r<MCH)put(mr+r,mc+1+c,['>','v','<','^'][((Math.round(wrapA(S.a)/HP)%4)+4)%4],'#fff',blink?'#c4142a':'#5a1018')}
  if(cols>150)put(rows-1,cols-64,' N next   P hold   1-5 detail   H hide overlay   L back to game ',D);
}
// in a car the camera hangs back behind it, pulled in when a wall or the ground is in the way
function withChase(f){
  const v=S.ride;if(!v||!S.chase||S.top||S.inside){f();return}
  const px=S.px,py=S.py,cz=camZ,ca=Math.cos(S.a),sa=Math.sin(S.a);let d=0;const up=v.fly?3.6:3.1;
  while(d<13){const x=px-ca*(d+.6),y=py-sa*(d+.6),i=((y|0)&MASK)*Q+((x|0)&MASK);if(M[i]===BLDG&&R[i]>cz+up*.6)break;d+=.6}
  S.px=(px-ca*d+N)%N;S.py=(py-sa*d+N)%N;camZ=Math.max(cz+up*Math.min(1,d/8),ground(S.px,S.py)+1.4);const pt=S.pitch;S.pitch-=rows*.07;
  try{f()}finally{S.px=px;S.py=py;camZ=cz;S.pitch=pt}
}

