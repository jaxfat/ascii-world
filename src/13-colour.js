// ================= colour =================
const q5=(r,g,b)=>((clamp(r,0,255)*31/255+.5|0)<<10)|((clamp(g,0,255)*31/255+.5|0)<<5)|(clamp(b,0,255)*31/255+.5|0);
const kr=k=>(k>>10&31)*8.226,kg=k=>(k>>5&31)*8.226,kb=k=>(k&31)*8.226;
const FGS=new Array(32768);let BGS=new Array(32768);
const fgs=k=>FGS[k]||(FGS[k]=`rgb(${kr(k)|0},${kg(k)|0},${kb(k)|0})`);
const TINTF=[0,.24,.6],PAPER=[236,228,208];
function bgs(k){
  let s=BGS[k];if(s)return s;
  const t=TINTF[SET.tint];let r=kr(k),g=kg(k),b=kb(k);
  if(SET.look===3){const w=t*.5;r=lerp(PAPER[0],Math.min(255,r*1.7),w);g=lerp(PAPER[1],Math.min(255,g*1.7),w);b=lerp(PAPER[2],Math.min(255,b*1.7),w)}
  else{r*=t;g*=t;b*=t}
  return BGS[k]=`rgb(${r|0},${g|0},${b|0})`;
}
const GAM=new Float32Array(512);for(let i=0;i<512;i++)GAM[i]=255*Math.pow(i/255,.78);
const gm=v=>GAM[v<0?0:v>511?511:v|0];
function fin(r,g,b){
  switch(SET.look){
    case 1:{const l=.3*r+.59*g+.11*b;r=(l+(r-l)*1.5-128)*1.12+136;g=(l+(g-l)*1.5-128)*1.12+136;b=(l+(b-l)*1.5-128)*1.12+136;break}
    case 2:{const l=(.3*r+.59*g+.11*b)*1.2;r=l*.3;g=l;b=l*.45;break}
    case 3:{r*=.5;g*=.5;b*=.56;return q5(r,g,b)}
  }
  return q5(gm(r),gm(g),gm(b));
}
const hue=(h,l=.62)=>{h=((h%1)+1)%1;const f=n=>{const k=(n+h*12)%12;return l-.9*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1))};return [f(0)*255,f(8)*255,f(4)*255]};

const RAMP=[" .-~~=~"," .:;+*%"," .,;\"vW"," .;%&@@"," .:=+#%"," .:+*#@"," .:*o%@"," .,-~=~",
  " .:-=+#"," .,-:=+"," .:;=+#"," .-=+#%",
  " .,:;+*"," .,ooO@"," .-~=*%"," .,;\"%&"," .:=#%@"].map(s=>[...s].map(c=>c.charCodeAt(0)));
const WG=[..." .-~-~~="].map(c=>c.charCodeAt(0));
// "Words" look: everything is spelled out by what it is
const TWORD=['WATER','SAND','GRASS','FOREST','ROCK','SNOW','FLOWERS','DUNES','TOWER','ROAD','PLAZA','LAUNCHPAD','CRYSTAL','FUNGUS','RAINBOW','MOSS','BASALT'];
const TWU=TWORD.map(w=>[...w].map(c=>c.charCodeAt(0))),TWL=TWORD.map(w=>[...w.toLowerCase()].map(c=>c.charCodeAt(0)));
const wordAt=(m,c,r,bright)=>{const a=bright?TWU[m]:TWL[m];return a[(c+r*3)%a.length]};
const WORDS=['PINE','OAK','CACTUS','BOULDER','RUNESTONE','SHARD','BIRD','SHADE','LIGHT','SPARK','CAR','FLYINGCAR','PLANE','SAUCER',
  'ROCKET','PORTAL','LAMP','DOOR','SPIRE','PERSON','SIGN','CRYSTAL','MUSHROOM','CAVE','LIGHT','PLAYER','NAME','PALM','SIGNAL'];

function env(t){
  if(S.layer)return envInner();
  const E=envSurf(t);
  // the psychedelic lands: the sky pulses through colours the deeper you go into them
  const w=S.exw;
  if(w>.01){
    const T=performance.now(),p=.5+.5*Math.sin(T*.0011),q1=hue(T*.00004,.42),q2=hue(T*.00004+.3,.6);
    E.top=mix3(E.top,[q1[0]*.8,q1[1]*.6,q1[2]],w*(.45+.3*p));E.hor=mix3(E.hor,q2,w*(.35+.25*p));E.psy=w;
  }
  return E;
}
// inside the hollow earth: a small sun wanders low around the rim, and it is always day
function envInner(){
  const T=performance.now(),an=T*.00002,p=.5+.5*Math.sin(T*.0007);
  const sx=Math.cos(an),sy=Math.sin(an),sz=.26;const l=Math.hypot(sx,sy,sz);
  return{sx:sx/l,sy:sy/l,sz:sz/l,day:1,dusk:.3,top:mix3([70,24,80],[110,40,90],p),hor:mix3([236,140,86],[255,170,110],p),
    sun:[1.2,.84,.6],amb:.4,ac:[1.05,.92,1.05],lx:sx/l,ly:sy/l,lz:sz/l,lk:1,inner:true,psy:.25};
}
function envSurf(t){
  const th=(t-.25)*Math.PI*2;
  let sx=-Math.cos(th),sy=.35,sz=Math.sin(th);const l=Math.hypot(sx,sy,sz);sx/=l;sy/=l;sz/=l;
  const day=clamp((sz+.12)/.4,0,1),dusk=Math.max(0,1-Math.abs(sz)/.3)*(sz>-.2?1:0);
  let top=mix3([3,6,20],[46,112,214],day);
  let hor=mix3([20,26,56],[170,206,240],day);hor=mix3(hor,[250,132,70],dusk*.8);
  let sun=mix3([.28,.34,.6],[1.05,1,.92],day);sun=mix3(sun,[1.1,.62,.32],dusk*.65);
  const amb=lerp(.14,.42,day),ac=[lerp(.6,1,day),lerp(.7,1,day),lerp(1.3,1.08,day)];
  const up=sz>0;let lx=up?sx:-sx,ly=up?sy:-sy,lz=Math.abs(sz)+.04;const ll=Math.hypot(lx,ly,lz);
  if(WET>0){const g=lerp(26,132,day);top=mix3(top,[g*.8,g*.86,g*.95],WET*.8);hor=mix3(hor,[g,g*1.04,g*1.08],WET*.75);sun=sun.map(v=>v*(1-WET*.72))}
  if(FLASH>0){top=mix3(top,[210,214,255],FLASH);hor=mix3(hor,[230,232,255],FLASH)}
  return{sx,sy,sz,day,dusk,top,hor,sun,amb,ac,lx:lx/ll,ly:ly/ll,lz:lz/ll,lk:up?1:.5};
}

