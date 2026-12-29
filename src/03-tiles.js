// ---- colour of one cell ----
const FL=[[240,60,96],[255,210,50],[170,100,240],[250,250,250],[255,130,40]];
const LAKE=[null,[150,70,240],[120,255,70],[255,70,190]];   // strange lakes in the crystal, fungus and rainbow lands
function colorCell(x,y,m,h,mo,ty,b,xs,L,i,cc=-1){
  let j=.9+hash(x*3+1,y*5+2)*.2,c,gl=0;
  if(cc>=0){c=[cc>>16&255,cc>>8&255,cc&255];j=m===BLDG?.94+hash(x,y)*.12:1;m=-1}   // the city worked this cell's colour out already
  switch(m){
    case -1:break;
    case WATER:
      if(L){c=mix3([90,250,210],[20,70,150],Math.sqrt(clamp((WL-h)/14,0,1)));gl=120;j=1}
      else if(xs>.35){c=mix3(LAKE[ty],[20,10,40],Math.sqrt(clamp((WL-h)/18,0,1))*.6);gl=ty===3?171:170;j=1}
      else{c=mix3([60,210,200],[10,44,112],Math.sqrt(clamp((WL-h)/14,0,1)));j=1}
      break;
    case SAND:c=L?[226,206,150]:[238,216,160];break;
    case GRASS:c=mix3([182,190,72],[50,156,62],clamp((mo-.34)*2.6,0,1));break;
    case FLOWER:c=FL[(hash(x+5,y+9)*FL.length)|0];j=1;break;
    case FOREST:c=mix3([20,84,40],[58,134,56],hash(x>>1,y>>1));break;
    case DUNE:c=mix3([242,192,108],[196,134,70],.5+.5*Math.sin(x*.32+y*.13+mo*18));break;
    case ROCK:c=mix3([160,136,112],[94,88,92],.5+.5*Math.sin(h*1.2+x*.012));if(mo<.38)c=mix3(c,[180,106,72],.45);break;
    case BLDG:c=bInfo(b).wall;j=.94+hash(x,y)*.12;break;
    case ROAD:c=[58,60,68];break;
    case PLAZA:c=((x+y)&1)?[166,162,152]:[148,144,136];j=1;break;
    case PAD:{const r=Math.hypot(wd(x-PADX),wd(y-PADY));c=r>2.6&&r<3.8?((((x+y)>>1)&1)?[232,192,40]:[34,34,36]):[112,114,120];j=1;break}
    case CRYST:c=mix3([150,232,255],[196,150,255],hash(x>>1,y>>1));if(hash(x,y+3)<.06){c=[235,250,255];gl=150}break;
    case FUNG:c=mix3([74,30,96],[40,18,62],hash(x>>1,y>>1));if(hash(x,y+5)<.09){c=hue(hash(x>>2,y>>2),.6);gl=230;j=1}break;
    case PRISM:c=hue(((x*.011+y*.007+h*.03)%1+1)%1,.6);j=1;break;
    case MOSS:c=mix3([40,150,120],[96,206,110],mo);if(hash(x,y+7)<.025){c=[120,255,230];gl=200}break;
    case BASALT:c=mix3([84,70,86],[52,46,60],hash(x>>1,y>>1));if(hash(x,y+9)<.02){c=[255,120,40];gl=210}break;
    default:c=[244,248,255];j=1;
  }
  COL[i*3]=clamp(c[0]*j,0,255);COL[i*3+1]=clamp(c[1]*j,0,255);COL[i*3+2]=clamp(c[2]*j,0,255);GLW[i]=gl;
}
// ---- tiles: generate one 64 x 64 tile (plus a margin for slopes and shading) into the window ----
const GM=5,GS=TS+2*GM,GG=GS*GS;
const sR=new Float32Array(GG),sH=new Float32Array(GG),sMO=new Float32Array(GG),sM=new Uint8Array(GG),sX=new Uint8Array(GG),sT=new Uint8Array(GG),sB=new Uint32Array(GG),sC=new Int32Array(GG);
const tA=new Float32Array(GG),tB=new Float32Array(GG);
const TKEY=new Int32Array(TQ*TQ).fill(-1),TSP=new Array(TQ*TQ).fill(null).map(()=>[]);
const tkey=(tx,ty)=>S.layer*TW*TW+ty*TW+tx;
let tileSprites=null;    // set once the sprite types exist
function genTile(tx,ty){
  const L=S.layer,x0=tx*TS-GM,y0=ty*TS-GM;
  for(let v=0;v<GS;v++)for(let u=0;u<GS;u++){
    cellInfo((x0+u+N)%N,(y0+v+N)%N,L);const j=v*GS+u;
    sR[j]=_R;sM[j]=_M;sH[j]=_H;sMO[j]=_MO;sX[j]=_X*255;sT[j]=_T;sB[j]=_B;sC[j]=_C;
  }
  // ambient occlusion: how far a cell sits below its blurred neighbourhood
  for(let v=0;v<GS;v++)for(let u=4;u<GS-4;u++){let s=0;for(let k=-4;k<=4;k++)s+=sR[v*GS+u+k];tA[v*GS+u]=s/9}
  for(let v=4;v<GS-4;v++)for(let u=4;u<GS-4;u++){let s=0;for(let k=-4;k<=4;k++)s+=tA[(v+k)*GS+u];tB[v*GS+u]=s/9}
  for(let v=GM;v<GM+TS;v++)for(let u=GM;u<GM+TS;u++){
    const j=v*GS+u,x=(x0+u+N)%N,y=(y0+v+N)%N,i=(y&MASK)*Q+(x&MASK);
    let nx=sR[j-1]-sR[j+1],ny=sR[j-GS]-sR[j+GS],nz=2.2;const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;
    let m=sM[j];
    if((m===GRASS||m===DUNE||m===FLOWER||m===SAND||m===MOSS)&&nz<.7&&sC[j]<0)m=L?BASALT:ROCK;
    if(m===SNOW&&nz<.55)m=ROCK;
    NX[i]=nx;NY[i]=ny;NZ[i]=nz;M[i]=m;R[i]=sR[j];BID[i]=sB[j];SH[i]=255;EXW[i]=sX[j];
    AO[i]=clamp(1-(tB[j]-sR[j])*.08,isCityM(m)?.62:.38,1.12);
    DSH[i]=m===WATER?Math.min(30,(WL-sH[j])*5)|0:0;      // shallow water near the shore is where the surf breaks
    colorCell(x,y,m,sH[j],sMO[j],sT[j],sB[j],sX[j],L,i,sM[j]===m?sC[j]:-1);
  }
  const slot=(tx&(TQ-1))+((ty&(TQ-1))*TQ);
  TSP[slot]=tileSprites?tileSprites(tx,ty,L):[];TKEY[slot]=tkey(tx,ty);
}
// nearest tiles first; keep the 15 x 15 tiles around you loaded (at least 448 cells in every direction)
const TORD=[];for(let dy=-7;dy<=7;dy++)for(let dx=-7;dx<=7;dx++)TORD.push([dx,dy]);TORD.sort((a,b)=>Math.hypot(a[0],a[1])-Math.hypot(b[0],b[1]));
function streamTiles(ms){
  const t0=performance.now(),ptx=Math.floor(S.px/TS),pty=Math.floor(S.py/TS);let n=0;
  for(const [dx,dy] of TORD){
    const tx=((ptx+dx)%TW+TW)%TW,ty=((pty+dy)%TW+TW)%TW,slot=(tx&(TQ-1))+((ty&(TQ-1))*TQ);
    if(TKEY[slot]===tkey(tx,ty))continue;
    genTile(tx,ty);n++;
    if(performance.now()-t0>ms)break;
  }
  return n;
}
const ground=(x,y)=>{
  const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi;
  const i0=(yi&MASK)*Q+(xi&MASK);if(isCityM(M[i0])||M[i0]===WATER)return R[i0];   // city: crisp walls, flat streets
  const i1=(yi&MASK)*Q+((xi+1)&MASK),i2=((yi+1)&MASK)*Q+(xi&MASK),i3=((yi+1)&MASK)*Q+((xi+1)&MASK);if(isCityM(M[i1])||isCityM(M[i2])||isCityM(M[i3]))return R[i0];   // lawns stop at the walls
  const g=(a,b)=>R[(b&MASK)*Q+(a&MASK)];
  return (g(xi,yi)*(1-fx)+g(xi+1,yi)*fx)*(1-fy)+(g(xi,yi+1)*(1-fx)+g(xi+1,yi+1)*fx)*fy;
};
const matAt=(x,y)=>M[((y|0)&MASK)*Q+((x|0)&MASK)];

// cloud texture (128x128, tiles over the world at 4 units per texel)
const CT=new Float32Array(128*128);
(()=>{let a=1e9,b=-1e9;for(let y=0;y<128;y++)for(let x=0;x<128;x++){const v=fbm(x/32,y/32,4,5,31);CT[y*128+x]=v;if(v<a)a=v;if(v>b)b=v}for(let i=0;i<CT.length;i++)CT[i]=(CT[i]-a)/(b-a)})();
const cloudAt=(u,v)=>{const xi=Math.floor(u),yi=Math.floor(v),fx=u-xi,fy=v-yi,g=(a,b)=>CT[(b&127)*128+(a&127)];
  return (g(xi,yi)*(1-fx)+g(xi+1,yi)*fx)*(1-fy)+(g(xi,yi+1)*(1-fx)+g(xi+1,yi+1)*fx)*fy};

// shadows: march from each cell toward the light, a few rows per frame
let shRow=0;
function updShadow(Lx,Ly,Lz,rowsPer){
  const hl=Math.hypot(Lx,Ly)||1e-3,dx=Lx/hl,dy=Ly/hl,te=Lz/hl;
  for(let k=0;k<rowsPer;k++){
    const y=shRow;shRow=(shRow+1)&MASK;
    for(let x=0;x<Q;x++){
      const i=y*Q+x,h0=R[i];let lit=255,t=1.2;
      while(t<110){
        if(R[(((y+dy*t)|0)&MASK)*Q+(((x+dx*t)|0)&MASK)]>h0+t*te+.4){lit=0;break}
        t=t*1.1+.6;
      }
      SH[i]=lit;
    }
  }
}

