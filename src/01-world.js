// ================= world =================
// v5: the world is 5120 x 5120 cells, 100 times the area of v4. It is far too big to hold at once, so it is
// generated on demand, 64 x 64 tiles at a time, into a 1024 x 1024 window that travels with you:
// a ring buffer where world cell (x,y) lives at (x&1023, y&1023). Every cell is a pure function of (x,y,layer).
// Layer 0 is the surface; layer 1 is the hollow earth inside it.
const N=5120,Q=1024,MASK=Q-1,NN=Q*Q,HMAX=80,TS=64,TW=N/TS,TQ=Q/TS,VIEW=440;
const wd=d=>((d%N)+N*1.5)%N-N/2;              // wrapped delta
const wrapA=a=>((a%(Math.PI*2))+Math.PI*3)%(Math.PI*2)-Math.PI;
const R=new Float32Array(NN),M=new Uint8Array(NN),COL=new Uint8Array(NN*3);
const NX=new Float32Array(NN),NY=new Float32Array(NN),NZ=new Float32Array(NN).fill(1);
const AO=new Float32Array(NN).fill(1),SH=new Uint8Array(NN).fill(255),BID=new Uint32Array(NN);
const DSH=new Uint8Array(NN).fill(255),GLW=new Uint8Array(NN),EXW=new Uint8Array(NN);
const WATER=0,SAND=1,GRASS=2,FOREST=3,ROCK=4,SNOW=5,FLOWER=6,DUNE=7,BLDG=8,ROAD=9,PLAZA=10,PAD=11,
  CRYST=12,FUNG=13,PRISM=14,MOSS=15,BASALT=16;
const isCityM=m=>m>=BLDG&&m<=PAD;
const WL=HMAX*.17;
let _h,_mo,_ex,_rt;
// raw noise for one cell; every period divides the world size, so the world wraps seamlessly
function rawCell(x,y,L){
  const fx=x/128,fy=y/128;
  if(!L){
    const n=fbm(fx,fy,40,7,1),r=1-Math.abs(2*fbm(fx*2,fy*2,80,6,7)-1),m=clamp((n-.45)/.25,0,1);
    _h=n*.8+r*r*.55*m+(fbm(x/640,y/640,8,4,41)-.5)*.55;     // + continents and oceans
    _mo=fbm(fx*1.5,fy*1.5,60,5,11);
    _ex=fbm(x/320,y/320,16,4,61);_rt=fbm(x/1024,y/1024,5,3,71);
  }else{
    const n=fbm(fx,fy,40,6,101),r=1-Math.abs(2*fbm(fx*1.5,fy*1.5,60,5,107)-1);
    _h=n*.85+r*r*.45*clamp((n-.4)/.3,0,1);
    _mo=fbm(fx*1.3,fy*1.3,52,5,111);_ex=0;_rt=fbm(x/512,y/512,10,3,113);
  }
}
// calibration: sample each layer once so heights, moisture and region types spread over their full range
const CAL=[0,1].map(L=>{
  const hs=[],ms=[],es=[],rs=[];
  for(let j=0;j<6400;j++){const x=(j%80)*64+((hash(j,5)*64)|0),y=((j/80)|0)*64+((hash(j,6)*64)|0);rawCell(x,y,L);hs.push(_h);ms.push(_mo);es.push(_ex);rs.push(_rt)}
  const q=(a,p)=>{const s=Float64Array.from(a).sort();return s[clamp((p*s.length)|0,0,s.length-1)]};
  const C={hmn:q(hs,.002),hmx:q(hs,.998),mmn:q(ms,.002),mmx:q(ms,.998),rq1:q(rs,.36),rq2:q(rs,.68)};
  // exotic regions cover about a fifth of the dry land
  const land=es.filter((e,j)=>Math.pow(clamp((hs[j]-C.hmn)/(C.hmx-C.hmn),0,1),1.35)*HMAX>WL+2.2);
  C.ext=q(land.length?land:es,.79);
  return C;
});
