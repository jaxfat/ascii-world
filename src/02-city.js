// ---- Jacksonville v8: a compressed downtown Jacksonville, Florida, at the centre of the world ----
// The St. Johns River bends through the middle. North of it the downtown core on its real street grid, south of it
// the Southbank; LaVilla and Brooklyn to the west, Springfield north, San Marco south, the stadium by the river's
// eastern bend. Towers stand on their real corners with heights in proportion. Local axes: +x east, +y south.
const CX=N/2,CY=N/2,CR=800,CITYZ=WL+5,GP=64,HS=1.2;
const BLD=[],BLDX=new Map(),CITY={portal:[-20,171],port:[92,167,128,181]};
const PADX=CX-608,PADY=CY-224;
let CITYON=false;
const cityR=(x,y)=>Math.hypot(wd(x-CX),wd(y-CY));
const inCity=(x,y,m=0)=>cityR(x,y)<CR+m;
const pk=(r,g,b)=>((clamp(r,0,255)|0)<<16)|((clamp(g,0,255)|0)<<8)|(clamp(b,0,255)|0);
// the river: centre line and half width
const RV=[[-1150,1300,12],[-760,900,80],[-520,480,88],[-330,230,76],[-170,125,68],[60,90,62],[300,92,66],[440,50,78],[528,-110,84],[552,-320,68],[600,-560,80],[680,-900,60],[760,-1250,8]];
const RVS=[0];for(let i=1;i<RV.length;i++)RVS.push(RVS[i-1]+Math.hypot(RV[i][0]-RV[i-1][0],RV[i][1]-RV[i-1][1]));
function riverD(x,y){   // distance to the bank: negative on the water
  let best=1e9;
  for(let i=0;i<RV.length-1;i++){
    const A=RV[i],B=RV[i+1],vx=B[0]-A[0],vy=B[1]-A[1],k=clamp(((x-A[0])*vx+(y-A[1])*vy)/(vx*vx+vy*vy),0,1);
    const d=Math.hypot(x-A[0]-vx*k,y-A[1]-vy*k)-(A[2]+(B[2]-A[2])*k);if(d<best)best=d;
  }
  return best;
}
function riverAt(s,off){  // a point s along the river, off to its right
  let i=0;while(i<RV.length-2&&RVS[i+1]<s)i++;
  const A=RV[i],B=RV[i+1],L=RVS[i+1]-RVS[i],k=clamp((s-RVS[i])/L,0,1),ux=(B[0]-A[0])/L,uy=(B[1]-A[1])/L;
  return [A[0]+(B[0]-A[0])*k-uy*off,A[1]+(B[1]-A[1])*k+ux*off,Math.atan2(uy,ux),A[2]+(B[2]-A[2])*k];
}
// ---- streets: a grid of 64-cell blocks. Roadway 14 wide (two lanes and kerb parking), pavements 3 ----
const VN={'-11':'Myrtle Ave','-10':'Johnson St','-9':'Lee St','-8':'Davis St','-7':'Madison St','-6':'Jefferson St','-5':'Broad St','-4':'Clay St','-3':'Pearl St','-2':'Julia St','-1':'Hogan St',0:'Laura St',1:'Main St',2:'Ocean St',3:'Newnan St',4:'Market St',5:'Liberty St',6:'Washington St',7:'Catherine St',8:'Palmetto St',9:'Georgia St',10:'University Blvd'};
const VS={'-3':'Palm Ave','-2':'Nira St','-1':'Childrens Way',0:'San Marco Blvd',1:'Main St',2:'Flagler Ave',3:'Hendricks Ave',4:'Kings Ave',5:'Montana Ave',6:'Vine St'};
const HN={'-13':'3rd St','-12':'2nd St','-11':'1st St','-10':'State St','-9':'Union St','-8':'Beaver St','-7':'Ashley St','-6':'Church St','-5':'Duval St','-4':'Monroe St','-3':'Adams St','-2':'Forsyth St','-1':'Bay St',0:'Independent Dr',1:'Water St',2:'Forest St',3:'Riverplace Blvd',4:'Prudential Dr',5:'Louisa St',6:'Cedar St',7:'Atlantic Blvd',8:'Naldo Ave',9:'River Oaks Rd',10:'Landon Ave'};
const vName=(k,y)=>(y>150&&k>-6?VS[k]:VN[k])||(k<0?'Riverside Ave':'Arlington Rd'),hName=k=>HN[k]||(k<0?`${-k-10}th St`:'Park St');
const stadium=(bu,bv)=>(bu===5||bu===6)&&(bv===-5||bv===-4);
const streetV=(k,bv)=>!(k===6&&(bv===-5||bv===-4)),streetH=(k,bu)=>!(k===-4&&(bu===5||bu===6));
function district(dx,dy){
  if(riverD(dx,dy)<0)return 'St. Johns River';
  if(dx>590)return 'Arlington';
  if(dx>250&&dy<-60&&dy>-380)return 'Sports District';
  if(dy<-450)return 'Springfield';
  if(dx<-330&&dy>140)return 'Riverside';if(dx<-330&&dy>-20)return 'Brooklyn';if(dx<-330)return 'LaVilla';
  if(dy<30)return dx>190?'Cathedral District':'Downtown Northbank';
  return dy<330?'Southbank':dx>330?'St. Nicholas':'San Marco';
}
// ---- bridges: decks drawn in 3D and walkable; each joins two crossings of the grid ----
const BRG=[
  {n:'Main Street Bridge',a:[1,0],b:[1,3],w:9,H:11,ramp:62,ty:'lift',c:[64,128,226]},
  {n:'Acosta Bridge',a:[-3,0],b:[-3,4],w:9,H:19,ramp:95,ty:'girder',c:[196,196,204],glow:[150,80,255]},
  {n:'Fuller Warren Bridge',a:[-9,4],b:[-5,7],w:9,H:19,ramp:110,ty:'girder',c:[206,204,196],glow:[90,190,255]},
  {n:'Hart Bridge',a:[6,-1],b:[6,3],w:8,H:25,ramp:100,ty:'cant',c:[66,170,104]},
  {n:'Mathews Bridge',a:[6,-2],b:[10,-2],w:8,H:26,ramp:96,ty:'cant',c:[176,62,58]},
  {n:'Dames Point Bridge',a:[7,-5],b:[10,-5],w:8,H:28,ramp:84,ty:'cable',c:[226,214,176]},
];
for(const b of BRG){b.x=b.a[0]*GP;b.y=b.a[1]*GP;const dx=(b.b[0]-b.a[0])*GP,dy=(b.b[1]-b.a[1])*GP;b.L=Math.hypot(dx,dy);b.ux=dx/b.L;b.uy=dy/b.L;b.an=Math.atan2(dy,dx)}
const deckZ=(b,s)=>CITYZ+b.H*sm(clamp((Math.min(s,b.L-s)-9)/b.ramp,0,1));
let _bg=null,_bs=0;
function deckAt(x,y){    // height of the bridge deck over world point (x,y), or -1e9
  const dx=wd(x-CX),dy=wd(y-CY);_bg=null;if(Math.abs(dx)>720||Math.abs(dy)>520)return -1e9;
  for(const b of BRG){const px=dx-b.x,py=dy-b.y,s=px*b.ux+py*b.uy;if(s<9||s>b.L-9)continue;
    if(Math.abs(-px*b.uy+py*b.ux)<b.w+.3){_bg=b;_bs=s;return deckZ(b,s)}}
  return -1e9;
}
// ---- buildings ----
// id: kind in the low 3 bits (0 landmark, 1 office, 2 brick, 3 shop, 4 house, 5 garage, 6 warehouse), a hash above
const cid=(z,a,b,c)=>(Math.floor(hash(a*92821+c*7+z*31,b*68917+c*13)*0xFFFFFF)+1)*8+z;
// facade styles: 0 curtain glass, 1 vertical ribs, 2 ribbon windows, 3 punched windows, 4 balconies, 5 open garage, 6 brick, 7 columns, 8 siding, 9 metal
const LM=[
  {n:'Bank of America Tower',b:[-1,-2],h:188,w:17,d:17,sh:'boa',st:3,wall:[196,170,150],gl:[70,110,150],bay:3.2,fh:5.2,cr:[90,150,255],sg:'BANK OF AMERICA'},
  {n:'1 Independent Square',b:[0,-1],h:163,w:12,d:16,sh:'flare',st:1,wall:[222,214,198],gl:[40,56,76],bay:2.4,fh:5.2,cr:[255,120,50],sg:'WELLS FARGO',hh:22},
  {n:'EverBank Center',b:[-3,-1],h:133,w:18,d:18,sh:'ever',st:2,wall:[186,142,120],gl:[60,80,104],bay:4,fh:5,cr:[90,220,160],sg:'EVERBANK'},
  {n:'VyStar Tower',b:[0,-2],h:109,w:15,d:15,sh:'step',st:0,wall:[150,170,186],gl:[60,130,170],bay:3,fh:5.2,cr:[80,170,255],sg:'VYSTAR'},
  {n:'One Enterprise Center',b:[-2,-1],h:91,w:15,d:13,sh:'notch',st:0,wall:[116,130,150],gl:[50,92,140],bay:3,fh:5},
  {n:'200 West Forsyth',b:[-2,-3],h:85,w:14,d:15,sh:'box',st:1,wall:[206,196,176],gl:[52,60,72],bay:2.8,fh:5},
  {n:'U.S. Courthouse',b:[-2,-5],h:85,w:15,d:16,sh:'step',st:3,wall:[216,186,160],gl:[70,96,120],bay:3.4,fh:5.6},
  {n:'JEA Tower',b:[-1,-7],h:82,w:17,d:9,sh:'box',st:2,wall:[204,206,204],gl:[60,96,120],bay:3,fh:4.8,sg:'JEA'},
  {n:'233 West Duval',b:[-2,-6],h:79,w:14,d:12,sh:'step',st:3,wall:[190,180,164],gl:[60,72,90],bay:3,fh:4.8},
  {n:'Barnett Bank Building',b:[-1,-3],h:68,w:9,d:10,x:44,y:20,sh:'box',st:6,wall:[176,120,92],gl:[56,66,84],bay:2.8,fh:4.4},
  {n:'Laura Street Trio',b:[-1,-3],h:46,w:9,d:7,x:44,y:44,sh:'box',st:3,wall:[222,206,176],gl:[60,66,78],bay:2.8,fh:4.4,nodoor:1},
  {n:'11 East Forsyth',b:[0,-3],h:67,w:9,d:12,x:20,y:42,sh:'box',st:6,wall:[196,150,120],gl:[56,66,84],bay:2.8,fh:4.6},
  {n:'City Hall',b:[-1,-6],h:20,w:20,d:17,sh:'jamesb',st:3,wall:[238,232,216],gl:[70,96,110],bay:4.2,fh:5.4},
  {n:'Main Library',b:[0,-5],h:24,w:19,d:19,sh:'jamesb',st:7,wall:[214,206,190],gl:[70,130,150],bay:5,fh:10},
  {n:'Duval County Courthouse',b:[-5,-4],h:38,w:21,d:18,sh:'court',st:7,wall:[232,224,204],gl:[60,84,104],bay:4.4,fh:9},
  {n:'JEA Headquarters',b:[-4,-4],h:36,w:18,d:13,sh:'box',st:0,wall:[120,140,150],gl:[70,150,180],bay:3.6,fh:5},
  {n:'Omni Hotel',b:[-4,-1],h:55,w:17,d:13,sh:'notch',st:3,wall:[196,154,130],gl:[60,80,100],bay:3,fh:4.2},
  {n:'Center for the Performing Arts',b:[-5,-1],h:25,w:20,d:17,sh:'arts',st:7,wall:[226,220,206],gl:[80,140,160],bay:6,fh:14},
  {n:'CSX Building',b:[-6,-1],h:77,w:18,d:9,sh:'box',st:1,wall:[196,200,204],gl:[44,64,92],bay:2.6,fh:5,cr:[90,120,255],sg:'CSX'},
  {n:'Prime Osborn Convention Center',b:[-8,-2],h:23,w:21,d:18,sh:'vault',st:7,wall:[222,212,190],gl:[60,80,90],bay:5,fh:15},
  {n:'Hyatt Regency',b:[2,-1],h:66,w:20,d:8,sh:'box',st:3,wall:[226,202,170],gl:[80,120,150],bay:2.8,fh:4.2,sg:'HYATT'},
  {n:'Florida Theatre',b:[2,-2],h:27,w:14,d:16,sh:'box',st:6,wall:[196,150,110],gl:[60,60,70],bay:4.6,fh:6,sg:'FLORIDA THEATRE',low:1,cr:[255,90,60]},
  {n:'Basilica of the Immaculate Conception',b:[1,-5],h:50,w:8,d:18,sh:'church',st:3,wall:[216,210,196],gl:[90,70,150],bay:4,fh:12},
  {n:'Berkman Plaza',b:[5,-1],h:79,w:12,d:10,sh:'box',st:4,wall:[232,214,190],gl:[80,120,140],bay:3.4,fh:4},
  {n:'Riverplace Tower',b:[1,3],h:132,w:14,d:14,sh:'cross',st:3,wall:[232,230,222],gl:[50,64,82],bay:3,fh:5.4,cr:[255,255,235],sg:'RIVERPLACE'},
  {n:'San Marco Place',b:[2,3],h:75,w:14,d:9,sh:'box',st:4,wall:[230,206,176],gl:[80,120,140],bay:3.4,fh:4},
  {n:'The Peninsula',b:[3,3],h:133,w:18,d:11,sh:'pen',st:4,wall:[238,232,218],gl:[80,130,160],bay:3.6,fh:4.4,cr:[120,220,255]},
  {n:'The Strand',b:[4,3],h:97,w:17,d:9,sh:'pen',st:4,wall:[214,226,228],gl:[70,130,160],bay:3.4,fh:4.2},
  {n:'Museum of Science & History',b:[-1,3],h:15,w:18,d:15,sh:'arts',st:3,wall:[206,130,86],gl:[70,110,130],bay:5,fh:7,sg:'MOSH',low:1},
  {n:'Eight Forty One',b:[-1,4],h:94,w:19,d:8,sh:'step',st:3,wall:[222,212,188],gl:[60,80,96],bay:3,fh:5},
  {n:'Two Prudential Plaza',b:[0,4],h:93,w:15,d:14,sh:'notch',st:2,wall:[176,184,190],gl:[56,96,130],bay:3.4,fh:5},
  {n:'Baptist Medical Pavilion',b:[-3,5],h:73,w:17,d:11,sh:'box',st:2,wall:[232,228,216],gl:[70,120,150],bay:3.2,fh:4.6,sg:'BAPTIST'},
  {n:'Wolfson Tower',b:[-2,5],h:52,w:13,d:14,sh:'notch',st:0,wall:[180,196,206],gl:[70,150,190],bay:3.2,fh:4.6},
  {n:'FIS World Headquarters',b:[-7,0],h:65,w:16,d:14,sh:'notch',st:0,wall:[170,180,186],gl:[60,140,170],bay:3.4,fh:5.4,cr:[120,230,120],sg:'FIS'},
  {n:'Florida Blue Building',b:[-8,2],h:88,w:12,d:17,sh:'box',st:1,wall:[214,212,206],gl:[40,90,150],bay:2.8,fh:4.8,cr:[60,140,255],sg:'FLORIDA BLUE'},
];
const LMB=new Map();   // landmarks by block
LM.forEach((l,i)=>{l.id=cid(0,i+1,i*3+2,5);l.cx=l.b[0]*GP+(l.x||32);l.cy=l.b[1]*GP+(l.y||32);l.H=l.h*HS;const k=l.b[0]+','+l.b[1];if(!LMB.has(k))LMB.set(k,[]);LMB.get(k).push(l)});
// height of a landmark at (px,py) from its centre; 0 is open plaza
function lmH(l,px,py){
  const a=Math.abs(px),b=Math.abs(py),w=l.w,d=l.d,H=l.H,m=Math.max(a/w,b/d);
  switch(l.sh){
    case 'boa':{   // chamfered shaft, a stepped, pointed crown and a podium
      const q=Math.max(a,b,(a+b)*.62);if(q>17)return a<21&&b<21?14:0;
      return q>14?H*.8:q>11?H*.86:q>8?H*.91:q>5?H*.95:q>2.5?H*.98:H}
    case 'flare':{ // the shaft sweeps outward at its foot
      const o=Math.max(a-w,b-d);if(o<0)return H-(m>.86?4:0);if(o>6)return 0;const t=1-o/6;return 7+58*t*t*t}
    case 'ever':{const c=(a>14?1:0)+(b>14?1:0);if(m>1||c===2||(a>11&&b>16)||(a>16&&b>11))return 0;return a<8&&b<8?H:a<13&&b<13?H*.96:c?H*.86:H*.92}
    case 'step':return m>1?(a<w+4&&b<d+4?11:0):m>.86?H*.78:m>.62?H*.92:H;
    case 'notch':return m>1||(a>w*.76&&b>d*.76)?0:m>.8?H*.93:H;
    case 'cross':return m>1||(a>11&&b>11)?(a<20&&b<20&&m>1?9:0):m<.45?H:H*.965;
    case 'pen':{const dd=d*(1-.35*(a/w)*(a/w));if(a<w&&b<dd)return H*(1-.12*(a/w)*(a/w));return a<w+3&&b<d+6?15:0}
    case 'jamesb':return m>1?0:a<6&&b<6?H+7-Math.max(a,b)*.8:H+(m>.93?1:0);
    case 'court':if(m>1)return 0;return a*a+b*b<60?H+15-Math.hypot(a,b)*1.2:b>d-3&&py>0&&a<14?H*.84:H*.92;
    case 'arts':return m>1?0:a<9&&b<9?H:H*(.62+.2*Math.cos(px*.16));
    case 'vault':return m>1?0:b>d-4&&py>0?H*.7:H*(.7+.3*Math.sqrt(Math.max(0,1-Math.pow(((px+60)%14)/7-1,2))));
    case 'church':{const tx=a-6,ty=py-15;if(Math.abs(tx)<2.6&&Math.abs(ty)<2.6)return H*(tx*tx+ty*ty<1.5?1:.76);return a<w&&b<d?13+9*(1-a/w):0}
    default:return m>1?0:m<.4?H+3:H;
  }
}
let _cm=0,_cr=0,_cb=0,_CC=-1;
const CONC=(x,y,k=1)=>{const j=(.92+hash(x,y)*.12)*k;return pk(152*j,149*j,141*j)};
const GREEN=(x,y,d=1)=>{const j=.82+hash(x,y+3)*.34;return pk(74*j*d,142*j*d,60*j*d)};
const ASPH=(x,y)=>{const j=.92+hash(x,y)*.16;return pk(58*j,60*j,66*j)};
const put=(id,h,g,c)=>{_cm=BLDG;_cb=id;_cr=g+h;_CC=c},plz=(x,y)=>{_cm=PLAZA;_CC=CONC(x,y)},grs=(x,y,d)=>{_cm=GRASS;_CC=GREEN(x,y,d)};
const ROOF=(s,x,y)=>{const v=hash(s,9),j=.93+hash(x,y)*.14,b=v<.4?[150,148,142]:v<.75?[112,112,116]:[186,182,172];return pk(b[0]*j,b[1]*j,b[2]*j)};
// what stands on one cell of the city, and its colour. Water is handled before this is called
function cityCell(x,y,dx,dy,rd,g){
  _cb=0;_CC=-1;_cr=g;_cm=PLAZA;
  // the riverwalks along both downtown banks: planks, then a paved edge
  if(rd<9){
    if(dx>-430&&dx<370){if(rd<2.4){_CC=CONC(x>>2,y>>2,1.12);return}const j=.85+hash(x>>1,y)*.25;_CC=rd<7?pk(158*j,122*j,86*j):CONC(x,y,.95);return}
    grs(x,y);return}
  const pr=Math.hypot(dx+608,dy+224);
  if(pr<46){if(pr<9){_cm=PAD;return}if(pr>40&&pr<43)_CC=pk(230,196,60);else _CC=CONC(x,y,.86);return}   // Cecil Spaceport
  if(dx>=CITY.port[0]&&dx<CITY.port[2]&&dy>=CITY.port[1]&&dy<CITY.port[3]){_CC=Math.abs(dy-174)<.6?pk(230,200,60):((x+y)&1)?pk(120,124,134):pk(104,108,118);return}
  const bu=Math.floor(dx/GP),bv=Math.floor(dy/GP),lx=dx-bu*GP,ly=dy-bv*GP;
  const kx=Math.round(dx/GP),ky=Math.round(dy/GP),fx=Math.abs(dx-kx*GP),fy=Math.abs(dy-ky*GP);
  const onV=fx<10&&streetV(kx,bv),onH=fy<10&&streetH(ky,bu);
  if(onV||onH){
    if((onV&&fx<7)||(onH&&fy<7)){_cm=ROAD;_CC=ASPH(x,y)}else _CC=CONC(x,y);
    return}
  if(stadium(bu,bv)){sports(x,y,dx-384,dy+256,g);return}
  // Riverfront Plaza: lawns and paths where the Landing used to be
  if(bv===0&&dy<60&&dx>-192&&dx<192){((lx+ly)%16<3)?plz(x,y):grs(x,y);return}
  const ls=LMB.get(bu+','+bv);
  if(ls){
    for(const l of ls){const h=lmH(l,dx-l.cx+.5,dy-l.cy+.5);if(h>0){put(l.id,h,g,ROOF(l.id>>>3,x,y));return}}
    const e=Math.min(lx-10,54-lx,ly-10,54-ly);if(e>1.5&&e<4.5&&hash((lx/9)|0,(ly/9)|0)<.6)grs(x,y);else{_cm=PLAZA;_CC=((lx/3|0)+(ly/3|0))&1?CONC(x,y,1.05):CONC(x,y,.93)}
    return}
  const px=lx-32,py=ly-32,pd=Math.hypot(px,py);
  if(bu===-1&&bv===-5){   // James Weldon Johnson Park
    if(pd<5){_cm=WATER;_cr=g-.5;_CC=pk(70,170,210);return}
    if(pd<8||Math.abs(px)<1.6||Math.abs(py)<1.6||Math.abs(Math.abs(px)-Math.abs(py))<1.6)plz(x,y);else grs(x,y);return}
  if(bu===0&&bv===3){     // Friendship Fountain
    if(pd<15){_cm=WATER;_cr=g-.5;_CC=pk(60,170,215);return}
    if(pd<19){_CC=pd<16.2?pk(226,222,210):CONC(x,y,1.08);return}
    (Math.abs(px)<2||Math.abs(py)<2)?plz(x,y):grs(x,y);return}
  if(bu===4&&bv===-5){arena(x,y,px,py,pd,g);return}
  if(bu===4&&bv===-4){ballpark(x,y,px+18,py-18,g);return}
  // blocks the river cuts through stay green
  const bk=bu*512+bv;let bd=BKD.get(bk);if(bd===undefined)BKD.set(bk,bd=riverD(bu*GP+32,bv*GP+32));
  if(bd<32){(rd<12||(lx+ly*2)%40<3)?plz(x,y):grs(x,y);return}
  block(x,y,dx,dy,bu,bv,lx-10,ly-10,g);
}
const BKD=new Map();
const TEAL=[0,112,124],GOLD=[206,164,70];
const ST_ID=cid(0,901,17,3),AR_ID=cid(0,902,19,3),BB_ID=cid(0,903,23,3);
function sports(x,y,px,py,g){   // the football stadium by the river: field, two tiers of teal and gold seats, outer wall
  const q=Math.hypot(px/58,py/48);
  if(Math.abs(px)<27&&Math.abs(py)<13.5){_cm=GRASS;const yd=Math.abs(px)<22&&Math.abs(px%4.4)<.7;
    _CC=Math.abs(px)>22?pk(...TEAL):yd||Math.abs(py)>12.6?pk(236,240,236):((px+80)/4.4|0)&1?pk(58,140,62):pk(72,160,74);return}
  if(q<.56){_cm=GRASS;_CC=GREEN(x,y,.8);return}
  if(q<1){const t=(q-.56)/.44,h=t<.45?2+t*28:t<.52?15:16+(t-.52)*62,ai=Math.floor(Math.atan2(py,px)*9);
    const c=t>.45&&t<.52?[60,60,66]:hash(ai,t<.5?1:2)<.24?GOLD:hash(x,y)<.16?[230,230,226]:TEAL;const j=.8+hash(x,y)*.4;
    put(ST_ID,q>.97?47:h,g,pk(c[0]*j+16,c[1]*j+16,c[2]*j+16));return}
  _cm=PLAZA;_CC=((px+200)%9<.8&&Math.abs(py)>50)?pk(210,210,206):ASPH(x,y);
}
function arena(x,y,px,py,pd,g){if(pd<21){put(AR_ID,18+7*Math.sqrt(1-pd*pd/450),g,pk(206,210,214));return}plz(x,y)}
function ballpark(x,y,px,py,g){  // home plate toward the south-west corner
  const r=Math.hypot(px,py),in_=px>-1&&py<1;
  if(in_&&r<33){const dirt=r<13&&!(px>2.5&&py<-2.5&&px<9.5&&py>-9.5);if(r>30.5){put(BB_ID,3,g,pk(30,80,60));return}_cm=GRASS;_CC=dirt?pk(176,120,78):((r/3|0)&1)?pk(62,146,64):pk(78,164,76);return}
  if(!in_&&r<13){put(BB_ID,3+r*1.0,g,hash(x,y)<.2?pk(226,226,220):pk(40,70,120));return}
  plz(x,y);
}
// everything that is not a landmark. (a,b) runs 0..44 across the block inside its pavements
function block(x,y,dx,dy,bu,bv,a,b,g){
  const s=Math.floor(hash(bu*31+7,bv*57+3)*1e6),h1=hash(s,1),h2=hash(s,2);
  const north=dy<0&&dy>-450&&dx>-330&&dx<330,south=dy>180&&dy<330&&dx>-210&&dx<400;
  const k=Math.hypot(dx,dy+130);
  if(north||south){
    if(h1<.13){   // a surface car park
      if(a<2||b<2||a>42||b>42){grs(x,y);return}
      _cm=PLAZA;const row=(b-2)%13;_CC=row<8&&(a%4)<.9?pk(206,206,200):ASPH(x,y);return}
    if(h1<.22){   // a parking garage
      if(a<4||b<5||a>40||b>39){plz(x,y);return}
      put(cid(5,bu+99,bv+99,1),16+Math.floor(h2*4)*4.2+(Math.min(a-4,40-a,b-5,39-b)<1?1.2:0),g,pk(150,150,146));return}
    if(h1<.27){(Math.abs(a-22)<1.5||Math.abs(b-22)<1.5)?plz(x,y):grs(x,y);return}
    // two to four separate buildings with alleys between them, taller toward Laura and Bay
    const nx=h2<.4?1:2,ny=hash(s,3)<.35?1:2,Lx=44/nx,Ly=44/ny,i=Math.min(nx-1,a/Lx|0),j=Math.min(ny-1,b/Ly|0),u=a-i*Lx,v=b-j*Ly;
    const t=s+i*7+j*13,gx=nx===1?6:3,gy=ny===1?7:3,e=Math.min(u-gx,Lx-gx-u,v-gy,Ly-gy-v),hh=hash(t,4);
    if(hash(t,8)<.1){e>0?grs(x,y):plz(x,y);return}
    if(e<0){plz(x,y);return}
    const near=clamp(1-k/330,0,1),tall=(south?.55:near)*(.4+.9*hh),z=hash(t,5)<.45?2:1;
    const top=9+tall*(z===2?34:62)+(e>4&&hash(t,6)<.35?7:0);
    put(cid(z,bu+500+i,bv+500+j,3+i*2+j),top+(e<.9?.9:0)+(e>3&&e<5.5&&hash(t+(a>>2),b>>2)<.12?2.2:0),g,ROOF(t,x,y));return;
  }
  const res=dy<-450||dy>330||(dx<-330&&dy>140)||dx>590;
  if(res){   // houses in gardens, three to a side, with porches, drives and pitched roofs
    if(h1<.05){(Math.abs(a-b)<1.6||Math.abs(a+b-44)<1.6)?plz(x,y):grs(x,y);return}
    const i=Math.min(2,a/14.7|0),j=b<22?0:1,u=a-i*14.7,v=j?44-b:b,t=s+i*5+j*3;
    if(u>11.6&&u<13.8&&v<15){_cm=PLAZA;_CC=CONC(x,y,.95);return}
    const cx=u-6,cy=v-12,hw=4.4+hash(t,3)*.8,hd=5+hash(t,4)*1.2;
    if(Math.abs(cx)<.8&&v<6.6){_cm=PLAZA;_CC=CONC(x,y);return}
    if(Math.abs(cx)>hw||Math.abs(cy)>hd){grs(x,y);return}
    const two=hash(t,6)<.4?4:0,q=hash(t,7)<.5?Math.abs(cx)/hw:Math.abs(cy)/hd,rc=[[150,84,64],[92,92,100],[120,100,84],[70,90,84]][hash(t,9)*4|0],w=.86+hash(x,y)*.2;
    put(cid(4,bu*3+900+i,bv*3+900+j,7),(cy<-hd+1.6?3.4:4.2+two+2.8*(1-q)),g,pk(rc[0]*w,rc[1]*w,rc[2]*w));return;
  }
  // low-rise edges: shops, warehouses and yards
  if(h1<.2){grs(x,y);return}
  if(b<10&&h1<.75){_cm=PLAZA;_CC=b>2&&(a%4)<.9&&b<8?pk(206,206,200):ASPH(x,y);return}
  const n=h1<.55?2:1,W=44/n,i=Math.min(n-1,a/W|0),u=a-i*W,e=Math.min(u-3,W-3-u,b-12,41-b);
  if(e<0){plz(x,y);return}
  const wh=dx>330||hash(s,5)<.4,t=s+i*9;
  put(cid(wh?6:3,bu+700+i,bv+700,2),(wh?10+hash(t,2)*6:6+hash(t,2)*7)+(e<.9?.8:0),g,ROOF(t,x,y));
}
// a building's look, worked out from its id the first time it is drawn
const BIC=new Map();
const WALLS={1:[[176,176,170],[150,160,170],[204,190,166],[126,140,156],[190,160,140],[214,210,198]],2:[[156,88,70],[176,114,84],[130,78,66],[196,160,124],[166,100,90]],
  3:[[214,196,164],[190,206,200],[226,214,190],[196,130,96],[160,176,190]],4:[[232,224,206],[190,212,222],[232,206,160],[196,216,186],[226,190,176],[212,212,208]],5:[[176,174,168]],6:[[150,160,166],[176,160,140],[126,146,160]]};
function bInfo(id){
  let o=BIC.get(id);if(o)return o;
  const z=id&7,s=id>>>3,L=BLDX.get(id),W=WALLS[z]||WALLS[1];
  if(L&&L.lm){const l=L.lm;o={k:s&0xffff,zone:0,wall:l.wall,gl:l.gl,st:l.st,bay:l.bay,fh:l.fh,cr:l.cr||null,ct:CITYZ+l.H*.74,lp:l.st===4?.62:.52,hue:hash(s,7),name:l.n}}
  else if(id===ST_ID||id===AR_ID||id===BB_ID)o={k:7,zone:0,wall:id===ST_ID?[196,196,190]:[214,214,208],gl:[40,96,110],st:id===ST_ID?7:0,bay:4,fh:id===ST_ID?11:6,cr:id===BB_ID?null:[0,190,200],lp:.4,hue:.5,name:id===ST_ID?'EverBank Stadium':id===AR_ID?'VyStar Veterans Memorial Arena':'VyStar Ballpark'};
  else{const h=hash(s,6);o={k:s&0xffff,zone:z,wall:W[(hash(s,5)*W.length)|0],gl:h<.5?[56,88,118]:[60,110,130],st:z===1?[0,1,2,3,3,2][h*6|0]:z===2?6:z===3?3:z===4?8:z===5?5:9,
    bay:z===4?2.6:2.6+hash(s,8)*1.4,fh:z===4?4.2:z===5?4.2:4.4+hash(s,11)*.8,cr:null,lp:z===4?.6:z===1?.55:.66,hue:hash(s,7),name:['','OFFICE','BRICK','SHOP','HOUSE','GARAGE','WAREHOUSE'][z]||'BUILDING'}}
  if(BIC.size>30000)BIC.clear();BIC.set(id,o);return o;
}
// every landmark tower can be entered from the street
function buildCity(){
  for(const l of LM){
    const pod={boa:21,step:l.d+4,cross:20,pen:l.d+6}[l.sh]||l.hh||l.d;
    const B={k:BLD.length,id:l.id,lm:l,cx:CX+l.cx,cy:CY+l.cy,hw:l.w,hh:pod,bh:CITYZ+l.H,col:l.wall,name:l.n,ds:l.b[1]>=3||l.b[1]===0?-1:1};
    BLDX.set(B.id,B);if(!l.nodoor)BLD.push(B);
  }
  CITYON=true;
}
let CAVES=[];
let _H,_MO,_M,_R,_B,_X,_T,_C=-1;
// everything about one world cell, before slopes, colours and lighting
function cellInfo(x,y,L){
  rawCell(x,y,L);const C=CAL[L];
  let h=Math.pow(clamp((_h-C.hmn)/(C.hmx-C.hmn),0,1),1.35)*HMAX;const mo=clamp((_mo-C.mmn)/(C.mmx-C.mmn),0,1);
  let m,r,b=0,xs=0,cc=-1,ty=_rt<C.rq1?1:_rt<C.rq2?2:3;
  if(!L){
    xs=clamp((_ex-C.ext)/.03,0,1);
    let can=0;
    if(h<WL)m=WATER;else if(h<WL+2.2)m=SAND;
    else if(h<HMAX*.6){
      if(xs>.5)m=ty===1?CRYST:ty===2?FUNG:PRISM;
      else{
        if(h>WL+3&&h<HMAX*.56&&mo>.55){const cn=fbm(x/16,y/16,320,3,21);if(cn>.46)can=Math.min(6,(cn-.46)*45)*clamp((mo-.55)*12,0,1)}
        m=can>.5?FOREST:mo<.34?DUNE:(mo>.42&&mo<.6&&hash(x,y+77)<.08)?FLOWER:GRASS;
      }
    }else if(h<HMAX*.8)m=ROCK;else m=SNOW;
    r=Math.max(WL,h+(m===FOREST?can:0));
    if(CITYON){
      const dx=wd(x-CX),dy=wd(y-CY),cr=Math.hypot(dx,dy);
      if(cr<1700){
        const rd=riverD(dx,dy);
        if(cr<CR){
          // the city sits on level ground, easing back into the land over its last 110 cells
          xs=0;const t=sm(clamp((cr-(CR-110))/110,0,1)),g=lerp(CITYZ,Math.max(h,WL-1),t);
          if(t>.55){h=g;r=Math.max(WL,h);m=h<WL?WATER:h<WL+2.2?SAND:(m===WATER||m===SAND||m>=CRYST)?GRASS:m}
          else if(rd>=0){cityCell(x,y,dx,dy,rd,g);h=g;m=_cm;r=m===BLDG||m===WATER?_cr:g;b=_cb;cc=_CC;if(m===WATER)h=WL-8}
        }
        // the St. Johns River runs on through the countryside, inside gentle banks
        if(rd<0){m=WATER;h=WL-Math.min(9,2-rd*.6);r=WL;b=0;cc=-1;xs=0}
        else if(cr>=CR-60&&rd<60&&m!==BLDG){const k=sm(clamp(rd/60,0,1));h=lerp(WL+1.5,Math.max(h,WL+1.5),k);r=Math.max(WL,lerp(WL+1.5,r,k));if(m===WATER||m===FOREST)m=rd<5?SAND:GRASS}
      }
    }
  }else{
    // the hollow earth: terraced mesas, fungus jungles, crystal fields and a glowing inner sea
    h=lerp(h,Math.round(h/6)*6,.55);
    for(const c of CAVES){const d=Math.hypot(wd(x-c.x),wd(y-c.y));if(d<26)h=lerp(Math.max(h,WL+5),h,sm(clamp((d-14)/12,0,1)))}
    if(h<WL)m=WATER;else if(h<WL+1.6)m=SAND;else if(h>HMAX*.62)m=BASALT;
    else m=mo>.58?FUNG:mo<.36?CRYST:MOSS;
    r=Math.max(WL,h);
  }
  _H=h;_MO=mo;_M=m;_R=r;_B=b;_X=xs;_T=ty;_C=cc;
}
const zAt=(x,y,L)=>{cellInfo(((x|0)%N+N)%N,((y|0)%N+N)%N,L);return _R};
buildCity();
