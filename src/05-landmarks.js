// ================= landmarks of the big world: caves, shard circles, portals =================
const dist2=(a,x,y)=>Math.hypot(wd(a.x-x),wd(a.y-y));
const slopeAt=(x,y,L)=>{const a=zAt(x+2,y,L),c=zAt(x-2,y,L),b=zAt(x,y+2,L),d=zAt(x,y-2,L);return Math.hypot(a-c,b-d)/4};
// try places from place(k) until one passes ok(material,height,x,y) and is flat enough
function findSpot(tries,L,ok,maxSlope,place){
  for(let k=0;k<tries;k++){
    const [x,y]=place(k),X=((x|0)%N+N)%N,Y=((y|0)%N+N)%N;cellInfo(X,Y,L);const m=_M;
    if(!ok(m,_H,X,Y)||slopeAt(X,Y,L)>maxSlope)continue;
    return {x:X+.5,y:Y+.5,m};
  }
  return null;
}
const rnd=(k,s)=>hash(k,s)*N;
const around=(c,k,s,r0,r1)=>{const an=hash(k,s)*6.283,r=r0+hash(k,s+1)*(r1-r0);return [c.x+Math.cos(an)*r,c.y+Math.sin(an)*r]};
const CTR={x:CX,y:CY},EXO=m=>m===CRYST||m===FUNG||m===PRISM;
// eight cave mouths lead down into the hollow earth; the first is a short walk from Metropolis
for(let n=0;n<8;n++){
  const s=findSpot(6000,0,(m,h,x,y)=>(m===GRASS||m===ROCK||m===DUNE||m===FOREST||m===FLOWER||EXO(m))&&h>WL+5&&!inCity(x,y,30)&&!CAVES.some(c=>dist2(c,x,y)<500),
    .45,k=>n?[rnd(k,1201+n*3),rnd(k,1202+n*3)]:around(CTR,k,1290,CR+50,CR+170));
  if(s)CAVES.push(s);
}
// twelve shards: nine on the surface (three of them near the city), three in the hollow earth
const SITES=[];
const siteOK=L=>(m,h,x,y)=>(L?(m===MOSS||m===CRYST||m===FUNG):(m===GRASS||m===DUNE||m===FLOWER||EXO(m)))&&h>WL+4&&h<HMAX*.55&&(L||!inCity(x,y,40))&&
  !SITES.some(s=>s.L===L&&dist2(s,x,y)<(L?250:SITES.length<3?150:480))&&!CAVES.some(c=>dist2(c,x,y)<40);
for(let n=0;n<9;n++){const s=findSpot(6000,0,siteOK(0),.2,k=>n<3?around(CTR,k,1300+n*7,CR+60,CR+420):[rnd(k,1310+n*5),rnd(k,1311+n*5)]);if(s){s.L=0;SITES.push(s)}}
for(let n=0;n<3;n++){const c=CAVES[n%CAVES.length];const s=findSpot(6000,1,siteOK(1),.2,k=>around(c,k,1400+n*7,80,350));if(s){s.L=1;SITES.push(s)}}
let SP=[];
const GEMS=[];
SITES.forEach((s,n)=>{
  for(let j=0;j<7;j++){const an=j/7*Math.PI*2+n,x=s.x+Math.cos(an)*9,y=s.y+Math.sin(an)*9;SP.push({t:STONE,x,y,z:zAt(x,y,s.L)-.5,h:6+hash(n,j)*3,k:j,L:s.L})}
  const g={t:GEM,x:s.x,y:s.y,z0:zAt(s.x,s.y,s.L)+3,z:0,h:2.6,k:n,got:false,L:s.L};SP.push(g);GEMS.push(g);
});
CAVES.forEach((c,n)=>{
  c.z=zAt(c.x,c.y,0);SP.push({t:CAVE,x:c.x,y:c.y,z:c.z-.3,h:12,k:n,far:true});
  c.iz=zAt(c.x,c.y,1);SP.push({t:SHAFT,x:c.x,y:c.y,z:c.iz-.2,h:34,k:n,far:true,L:1});
});
const FLOCKS=[0,1,2,3,4,5,6,7].map(n=>{const [cx,cy]=n<3?around(CTR,n,1600,80,500):[hash(n,301)*N,hash(n,302)*N];
  return {cx,cy,r:40+hash(n,303)*60,w:(.05+hash(n,304)*.05)*(n&1?1:-1),z:HMAX*.75+hash(n,305)*25}});
FLOCKS.forEach(f=>{for(let j=0;j<7;j++)SP.push({t:BIRD,f,j,x:0,y:0,z:f.z,h:2.4,k:j})});

