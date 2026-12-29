const $=i=>document.getElementById(i);
// ================= noise =================
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296};
const sm=t=>t*t*(3-2*t);
function vnoise(x,y,p){
  const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;
  const x0=((xi%p)+p)%p,y0=((yi%p)+p)%p,x1=(x0+1)%p,y1=(y0+1)%p;
  const u=sm(xf),v=sm(yf);
  const a=hash(x0,y0),b=hash(x1,y0),c=hash(x0,y1),d=hash(x1,y1);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
function fbm(x,y,p,oct,seed=0){
  let s=0,amp=.5,tot=0;
  for(let i=0;i<oct;i++){s+=amp*vnoise(x+seed*17.3,y+seed*9.1,p);tot+=amp;x*=2;y*=2;p*=2;amp*=.5}
  return s/tot;
}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];

