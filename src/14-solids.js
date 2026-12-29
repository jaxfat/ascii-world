// ================= solid models: cars, buses, trains, boats and bridges, drawn as real 3D into the character grid =================
// Every face is a parallelogram O + s*U + t*V. For each character the view ray is solved for (s,t), so faces keep
// true perspective and a small shader can paint windows, wheels, lights and lettering onto them.
const G3={ca:1,sa:0,fr:1,kx:1,hz:0,cx:0,cy:0,cz:0,hor:null,fk:1,amb:1,sun:null,AC:null,Lx:0,Ly:0,Lz:1,lk:1,nt:0,T:0,rn:0};
let QC=35,QR=0,QG=0,QB=0,QL=1;   // what a face shader returns: glyph, colour, and how much of the light falls on it (0 = glows)
function quad(ox,oy,oz,ux,uy,uz,vx,vy,vz,sh,br,mode){
  // world offsets from the viewer into view space: w depth, x right, y up
  const {ca,sa}=G3,Ow=ox*ca+oy*sa,Ox=-ox*sa+oy*ca,Oy=oz,Uw=ux*ca+uy*sa,Ux=-ux*sa+uy*ca,Uy=uz,Vw=vx*ca+vy*sa,Vx=-vx*sa+vy*ca,Vy=vz;
  const kx=G3.kx,fr=G3.fr,hz=G3.hz,hc=cols/2;
  let c0=1e9,c1=-1e9,r0=1e9,r1=-1e9,any=0;
  for(let k=0;k<4;k++){const a=k&1,b=k>>1,w=Ow+a*Uw+b*Vw,x=Ox+a*Ux+b*Vx,y=Oy+a*Uy+b*Vy;
    if(w<.35){any|=1;const q=Math.max(.35,w);c0=Math.min(c0,x<0?-1:hc+x/q*kx);c1=Math.max(c1,x>0?cols:hc+x/q*kx);r0=Math.min(r0,y>0?-1:hz-y/q*fr);r1=Math.max(r1,y<0?rows:hz-y/q*fr);continue}
    any|=2;const c=hc+x/w*kx,r=hz-y/w*fr;if(c<c0)c0=c;if(c>c1)c1=c;if(r<r0)r0=r;if(r>r1)r1=r}
  if(!(any&2))return;
  c0=Math.max(0,Math.floor(c0-.5));c1=Math.min(cols-1,Math.ceil(c1));r0=Math.max(0,Math.floor(r0-.5));r1=Math.min(rows-1,Math.ceil(r1));if(c0>c1||r0>r1)return;
  // normal and the two edge planes
  const nw=Ux*Vy-Uy*Vx,nx=Uy*Vw-Uw*Vy,ny=Uw*Vx-Ux*Vw,det=Ow*nw+Ox*nx+Oy*ny;
  const aw=Vx*Oy-Vy*Ox,ax=Vy*Ow-Vw*Oy,ay=Vw*Ox-Vx*Ow,bw=Ox*Uy-Oy*Ux,bx=Oy*Uw-Ow*Uy,by=Ow*Ux-Ox*Uw;
  const A=G3.AC,su=G3.sun,am=G3.amb,lr=am*A[0]*1.15+br*su[0],lg=am*A[1]*1.15+br*su[1],lb=am*A[2]*1.15+br*su[2],H=G3.hor;
  for(let r=r0;r<=r1;r++){
    const Y=(hz-(r+.5))/fr,dn0=nw+Y*ny,da0=aw+Y*ay,db0=bw+Y*by;
    for(let c=c0;c<=c1;c++){
      const X=(c+.5-hc)/kx,dn=dn0+X*nx;if(dn>-1e-9&&dn<1e-9)continue;
      const w=det/dn;if(w<.35)continue;const s=(da0+X*ax)/dn;if(s<0||s>1)continue;const t=(db0+X*bx)/dn;if(t<0||t>1)continue;
      const o=r*cols+c;
      if(mode){   // a wash of light or shade on whatever is already there (headlights on the road, a car's shadow)
        if(ZB[o]>w+1.6+w*.02||ZB[o]<w-1.6-w*.02||MC[o]===255)continue;QL=0;if(!sh(s,t,c,r))continue;const k=CK[o],b=CKB[o];
        if(mode===1){CK[o]=q5(kr(k)+QR,kg(k)+QG,kb(k)+QB);CKB[o]=q5(kr(b)+QR,kg(b)+QG,kb(b)+QB)}else{CK[o]=q5(kr(k)*QR,kg(k)*QR,kb(k)*QR);CKB[o]=q5(kr(b)*QR,kg(b)*QR,kb(b)*QR)}
        continue}
      if(ZB[o]<=w)continue;
      QL=1;if(!sh(s,t,c,r))continue;
      const f=Math.min(1,Math.pow(w/VIEW,1.3)*1.1*G3.fk)*(QL?1:.35);
      const R1=QR*(QL?lr*QL+1-QL:1),g1=QG*(QL?lg*QL+1-QL:1),b1=QB*(QL?lb*QL+1-QL:1),k=fin(R1+(H[0]-R1)*f,g1+(H[1]-g1)*f,b1+(H[2]-b1)*f);
      CH[o]=QC;CK[o]=k;CKB[o]=k;ZB[o]=w;MC[o]=255;
    }
  }
}
const lit3=(nx,ny,nz)=>Math.max(0,nx*G3.Lx+ny*G3.Ly+nz*G3.Lz)*G3.lk;
// a box standing on z0 (world), centred on (x,y) relative to the viewer, turned to heading a: hl along, hw across.
// faces: 0 front, 1 back, 2 right, 3 left, 4 top, 5 underside. s runs back to front on the sides, left to right on the ends
function box3(x,y,z0,z1,hl,hw,a,sh){
  const c=Math.cos(a),s=Math.sin(a),fx=c*hl,fy=s*hl,rx=-s*hw,ry=c*hw,z=z0-G3.cz,h=z1-z0,al=-(x*c+y*s),ac=-(-x*s+y*c);   // viewer in the box's own axes
  const F=n=>(p,q,cc,rr)=>sh(n,p,q,cc,rr);
  if(al>hl)quad(x+fx-rx,y+fy-ry,z,2*rx,2*ry,0,0,0,h,F(0),lit3(c,s,0));
  if(al<-hl)quad(x-fx-rx,y-fy-ry,z,2*rx,2*ry,0,0,0,h,F(1),lit3(-c,-s,0));
  if(ac>hw)quad(x-fx+rx,y-fy+ry,z,2*fx,2*fy,0,0,0,h,F(2),lit3(-s,c,0));
  if(ac<-hw)quad(x-fx-rx,y-fy-ry,z,2*fx,2*fy,0,0,0,h,F(3),lit3(s,-c,0));
  if(G3.cz>z1)quad(x-fx-rx,y-fy-ry,z+h,2*fx,2*fy,0,2*rx,2*ry,0,F(4),lit3(0,0,1));
  if(G3.cz<z0)quad(x-fx-rx,y-fy-ry,z,2*fx,2*fy,0,2*rx,2*ry,0,F(5),.05);
}
const ink=(ch,r,g,b,l=1)=>{QC=ch;QR=r;QG=g;QB=b;QL=l;return true};
// a line in space, th cells thick, whose glyphs follow its slope
function line3(x0,y0,z0,x1,y1,z1,col,th,glow){
  const {ca,sa,kx,fr,hz}=G3;let w0=x0*ca+y0*sa,a0=-x0*sa+y0*ca,h0=z0-G3.cz,w1=x1*ca+y1*sa,a1=-x1*sa+y1*ca,h1=z1-G3.cz;
  if(w0<.5&&w1<.5)return;if(w0<.5){const k=(.5-w0)/(w1-w0);w0=.5;a0+=(a1-a0)*k;h0+=(h1-h0)*k}else if(w1<.5){const k=(.5-w1)/(w0-w1);w1=.5;a1+=(a0-a1)*k;h1+=(h0-h1)*k}
  const c0=cols/2+a0/w0*kx,r0=hz-h0/w0*fr,c1=cols/2+a1/w1*kx,r1=hz-h1/w1*fr;
  if((c0<0&&c1<0)||(c0>cols&&c1>cols)||(r0<0&&r1<0)||(r0>rows&&r1>rows))return;
  const dc=c1-c0,dr=r1-r0,n=Math.min(1600,Math.ceil(Math.max(Math.abs(dc),Math.abs(dr))))||1,sl=Math.abs(dr)*(chh/cw)/(Math.abs(dc)+.001),code=sl<.35?(glow?61:45):sl>2.6?124:(dc*dr>0?92:47);
  const l=.55*lit3(-sa,ca,.4)+.35,A=G3.AC,su=G3.sun,am=G3.amb,R0=glow?col[0]:col[0]*(am*A[0]+l*su[0]),g0=glow?col[1]:col[1]*(am*A[1]+l*su[1]),b0=glow?col[2]:col[2]*(am*A[2]+l*su[2]),H=G3.hor;
  const vert=Math.abs(dr)>Math.abs(dc);
  for(let i=0;i<=n;i++){
    const t=i/n,iw=1/w0+(1/w1-1/w0)*t,w=1/iw,c=c0+dc*t,r=r0+dr*t,tk=Math.max(1,Math.round(th*(vert?kx:fr)*iw));
    const f=Math.min(1,Math.pow(w/VIEW,1.3)*1.1*G3.fk)*(glow?.35:1),k=fin(R0+(H[0]-R0)*f,g0+(H[1]-g0)*f,b0+(H[2]-b0)*f);
    for(let j=0;j<tk;j++){const cc=Math.floor(vert?c+j-(tk-1)/2:c),rr=Math.floor(vert?r:r+j-(tk-1)/2);if(cc<0||cc>=cols||rr<0||rr>=rows)continue;const o=rr*cols+cc;if(ZB[o]<=w)continue;
      CH[o]=tk>2?35:code;CK[o]=k;CKB[o]=k;ZB[o]=w;MC[o]=255}
  }
}
const glowDot=(x,y,z,col,sz)=>line3(x,y,z-sz/2,x,y,z+sz/2,col,sz,1);
const FONT5={J:'..#..##.##.#',A:'.#.#.#####.##.#',X:'#.##.#.#.#.##.#',D:'##.#.##.##.###.',U:'#.##.##.##.####',V:'#.##.##.##.#.#.',L:'#..#..#..#..###',T:'###.#..#..#..#.',I:'###.#..#..#.###',P:'##.#.###.#..#..',O:'.#.#.##.##.#.#.',C:'.###..#..#...##',E:'####..##.#..###',S:'.###...#...###.',K:'#.##.###.#.##.#',Y:'#.##.#.#..#..#.',W:'#.##.#######.##',R:'##.#.###.#.##.#',' ':'...............'};
FONT5.J='..#..#..##.#.#.';
// is point (u 0..1, v 0..1 upward) inside the lettering of str?
function letter(str,u,v){const n=str.length*4-1,c=Math.floor(u*n),r=4-Math.floor(v*5);if(c<0||c>=n||r<0||r>4||(c&3)===3)return false;const g=FONT5[str[c>>2]];return !!g&&g[r*3+(c&3)]==='#'}

// ---- one vehicle ----
function car3(v,x,y,dist){
  const K=CARS[v.kd]||CARS.sedan,[L,W,bh,rh,cf,ct]=K,hl=L/2,hw=W/2,a=v.a,C=v.c,z=v.z,nt=G3.nt>.35,T=G3.T,big=v.kd==='bus'||v.kd==='truck'||v.kd==='van',on=!v.st&&!(v.parked&&!v.drv);
  const cs=Math.cos(a),sn=Math.sin(a),det=dist<150,WR=.42,wa=.19,wb=.8;
  if(det&&!v.fly&&dist<90)quad(x-cs*hl*1.08+sn*hw*1.12,y-sn*hl*1.08-cs*hw*1.12,z+.05-G3.cz,cs*L*1.08,sn*L*1.08,0,-sn*W*1.12,cs*W*1.12,0,()=>{QR=.42;return true},0,2);
  if(on&&nt&&!v.fly&&dist<130)quad(x+cs*hl-sn*-4.5,y+sn*hl+cs*-4.5,z+.06-G3.cz,cs*17,sn*17,0,-sn*9,cs*9,0,(s,t)=>{const e=Math.abs(t-.5)*2,q=(1-s)*Math.max(0,1-e*(1.35-s*.6));QR=120*q;QG=112*q;QB=84*q;return q>.04},0,1);
  const z0=z+(v.fly?.35:.28),zb=z+bh;
  // the body, down to the wheels
  box3(x,y,z+(v.fly?.3:.02),zb,hl,hw,a,(f,s,t)=>{
    const h=t*(zb-z);
    if(f===4)return v.kd==='pickup'&&s<cf-.02?(s<.03||Math.abs(t-.5)>.44?ink(61,C[0]*.8,C[1]*.8,C[2]*.8):ink(46,40,40,44)):ink(Math.abs(t-.5)<.02?45:35,C[0]*1.08,C[1]*1.08,C[2]*1.08);
    if(f===5)return v.fly?ink(42,90,220,255,0):false;
    if(f>1){
      if(!v.fly){
        for(const wx of [wa,wb]){const du=(s-wx)*L,dv=h-WR,q=du*du+dv*dv;if(q<WR*WR*1.35)return q<.055?ink(111,190,192,200):q<.1?ink(48,90,92,98):ink(64,26,26,30);if(q<WR*WR*1.9&&h>.3)return ink(46,14,14,16)}
        if(h<.28)return false}
      if(s>.965&&h>.7&&h<1.15)return ink(42,255,nt&&on?240:200,nt&&on?200:120,on&&nt?0:1);
      if(s<.03&&h>.7&&h<1.15)return ink(35,255,40,30,on&&(nt||v.brake)?0:1);
      if(v.kd==='police')return h>.6&&h<1.05?(s>.36&&s<.68&&letter('JAX',(s-.36)/.32*(f===2?1:-1)+(f===2?0:1),(h-.6)/.45)?ink(35,250,250,255):ink(61,30,44,96)):ink(35,C[0],C[1],C[2]);
      if(v.kd==='bus')return h>.75?ink(61,0,120,140):ink(35,236,240,244);
      if(det&&!big&&dist<45&&(Math.abs(s-ct+.02)<.006||Math.abs(s-(cf+ct)/2)<.006))return ink(124,C[0]*.45,C[1]*.45,C[2]*.45);
      if(dist<30&&h>1&&h<1.12&&(Math.abs(s-(cf+ct)/2-.05)<.025))return ink(45,220,220,226);
      if(h>bh-.14)return ink(45,C[0]*1.15,C[1]*1.15,C[2]*1.15);
      return ink(h<.42?61:35,C[0]*(h<.42?.5:.94),C[1]*(h<.42?.5:.94),C[2]*(h<.42?.5:.94))}
    if(h<.28)return !v.fly&&(t>.02&&(s<.16||s>.84))?ink(64,24,24,28):false;
    if(f===0){
      if(h>.62&&h<1.16&&(s<.2||s>.8))return ink(on&&nt?64:79,255,248,on?220:200,on?0:.8);
      if(h>.5&&h<1.0&&s>.26&&s<.74)return ink(61,60,62,68);
      if(h<.5)return ink(61,C[0]*.4,C[1]*.4,C[2]*.4);return ink(35,C[0],C[1],C[2])}
    if(h>.66&&h<1.15&&(s<.2||s>.8)){const b=v.brake&&on;return ink(b?64:35,b?255:nt&&on?210:150,b?56:22,b?40:20,(b||nt)&&on?0:.7)}
    if(h>.5&&h<.8&&s>.4&&s<.6)return ink(61,240,236,220);
    return ink(h<.5?61:35,C[0]*(h<.5?.4:.9),C[1]*(h<.5?.4:.9),C[2]*(h<.5?.4:.9))});
  // the cabin: slanted glass front and back on cars, upright on vans, trucks and buses
  const zr=z+rh,lx=(cf-.5)*L,rx2=(ct-.5)*L,cw2=hw*.9,cl=(rx2-lx)/2,mx=(lx+rx2)/2,gl=nt?[40,54,76]:[96,140,170];
  if(big){
    box3(x+cs*mx,y+sn*mx,zb,zr,cl,hw*.99,a,(f,s,t)=>{
      if(f===4)return ink(v.kd==='bus'&&((s*9|0)&1)?61:35,226,228,230);if(f===5)return false;
      if(v.kd==='bus'){
        if(t>.16&&t<.76&&(f>1?(s*8%1)>.1:Math.abs(s-.5)<.44))return ink(nt?35:58,nt?255:90,nt?222:140,nt?150:170,nt?0:1);
        if(t>.8&&t<.97&&f===0&&s>.2&&s<.8)return ink(35,255,170,40,0);
        return t<.16?ink(61,0,120,140):f>1&&t>.8&&s>.35&&s<.65&&letter('JTA',f===2?(s-.35)/.3:1-(s-.35)/.3,(t-.8)/.17)?ink(35,0,100,130):ink(35,238,242,246)}
      if(v.kd==='van')return (f===0||(f>1&&s>.72))&&t>.3&&t<.86?ink(58,gl[0],gl[1],gl[2]):ink(f===1&&Math.abs(s-.5)<.02?124:35,C[0]*.98,C[1]*.98,C[2]*.98);
      return f>1&&t>.35&&t<.75&&s>.12&&s<.88?(letter('JAXPORT',f===2?(s-.12)/.76:1-(s-.12)/.76,(t-.35)/.4)?ink(35,30,80,150):ink(35,240,240,236)):ink(f===1&&Math.abs(s-.5)<.02?124:61,226,226,222)});
    if(v.kd==='truck'){const ox=L*.38;box3(x+cs*ox,y+sn*ox,zb,z+3.4,L*.115,hw*.94,a,(f,s,t)=>f===4?ink(35,C[0]*.8,60,60):t>.3&&t<.85&&(f===0?Math.abs(s-.5)<.42:f>1&&s>.3)?ink(58,gl[0],gl[1],gl[2]):ink(35,196,52,46))}
  }else{
    const sl=v.kd==='pickup'?.55:.95,sb=v.kd==='suv'||v.kd==='pickup'?.22:.85,h=zr-zb,zz=zb-G3.cz,al=-(x*cs+y*sn),ac=-(-x*sn+y*cs),P=(u,w)=>[x+cs*u-sn*w,y+sn*u+cs*w];
    const glass=(s,t)=>s<.06||s>.94||t>.93?ink(35,C[0]*.9,C[1]*.9,C[2]*.9):ink(t>.55?47:58,gl[0]*(1+t*.5),gl[1]*(1+t*.5),gl[2]*(1+t*.5));
    let p=P(rx2,-cw2),q=P(rx2-sl,-cw2);quad(p[0],p[1],zz,-sn*2*cw2,cs*2*cw2,0,q[0]-p[0],q[1]-p[1],h,glass,lit3(cs*.7,sn*.7,.7));
    p=P(lx,-cw2);q=P(lx+sb,-cw2);quad(p[0],p[1],zz,-sn*2*cw2,cs*2*cw2,0,q[0]-p[0],q[1]-p[1],h,glass,lit3(-cs*.7,-sn*.7,.7));
    const wl=rx2-lx,side=(s,t)=>{const u=s*wl;if(u<sb*t||u>wl-sl*t)return false;const e=Math.min(u-sb*t,wl-sl*t-u);
      if(t>.88||t<.06||e<.2||Math.abs(u-wl*.52)<.1)return ink(35,C[0]*.9,C[1]*.9,C[2]*.9);
      if(on&&dist<40&&s>.55&&s<.72&&t<.6)return ink(t>.32?79:35,t>.32?190:70,t>.32?150:70,t>.32?120:90);
      return ink(t>.55?47:58,gl[0]*(1+t*.4),gl[1]*(1+t*.4),gl[2]*(1+t*.4))};
    if(ac>cw2){p=P(lx,cw2);quad(p[0],p[1],zz,cs*wl,sn*wl,0,0,0,h,side,lit3(-sn,cs,0))}
    if(ac<-cw2){p=P(lx,-cw2);quad(p[0],p[1],zz,cs*wl,sn*wl,0,0,0,h,side,lit3(sn,-cs,0))}
    if(G3.cz>zr){p=P(lx+sb,-cw2);quad(p[0],p[1],zr-G3.cz,cs*(wl-sl-sb),sn*(wl-sl-sb),0,-sn*2*cw2,cs*2*cw2,0,()=>ink(35,C[0]*1.1,C[1]*1.1,C[2]*1.1),lit3(0,0,1))}
    if(v.kd==='taxi'){box3(x+cs*mx,y+sn*mx,zr,zr+.5,.35,.8,a,()=>ink(35,255,250,210,nt?0:1))}
    if(v.kd==='police'){const fl=(T/160|0)&1,act=v.k%3===0;box3(x+cs*mx-sn*-.6,y+sn*mx+cs*-.6,zr,zr+.35,.3,.55,a,()=>ink(35,act&&fl?255:120,20,30,act&&fl?0:1));box3(x+cs*mx-sn*.6,y+sn*mx+cs*.6,zr,zr+.35,.3,.55,a,()=>ink(35,30,60,act&&!fl?255:130,act&&!fl?0:1))}
  }
}
// ---- everything solid in view, after the ground and sky are drawn ----
const rel=(x,y)=>[wd(CX+x-G3.cx),wd(CY+y-G3.cy)];
function vis(x,y,r,far){const d=x*G3.ca+y*G3.sa;if(d<-r||d>far)return false;return Math.abs(-x*G3.sa+y*G3.ca)<Math.max(0,d)*G3.tn+r*1.6+2}
function solids(list){
  const T=G3.T,nt=G3.nt>.35;
  for(const b of BRG)bridge3(b,T,nt);
  // the Skyway's beam, columns and stations
  for(let s=0;s<SKL;s+=16){const A=skyAt(s),B=skyAt(Math.min(SKL,s+16)),[x,y]=rel((A[0]+B[0])/2,(A[1]+B[1])/2);if(!vis(x,y,12,340))continue;
    const L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<2)continue;const an=Math.atan2(B[1]-A[1],B[0]-A[0]),p=rel(A[0],A[1]),q=rel(B[0],B[1]);
    beam(p,A[3],q,B[3],an,.75,1.1,[196,194,186]);
    if((s/16)&1){const d=Math.hypot(x,y);if(d<300&&matC(A[0],A[1])!==WATER&&A[3]<CITYZ+9)box3(p[0],p[1],CITYZ,A[3]-1,.55,.55,an,(f,u,t)=>ink(124,176,174,166))}}
  for(const st of SKST){const A=skyAt(st[0]),[x,y]=rel(A[0],A[1]);if(!vis(x,y,14,300))continue;const ox=-Math.sin(A[2])*3,oy=Math.cos(A[2])*3;
    box3(x+ox,y+oy,A[3]-1,A[3]+.1,9,2,A[2],(f)=>ink(f===4?46:61,190,188,180));
    box3(x+ox*.2,y+oy*.2,A[3]+4.6,A[3]+5.1,9.5,4.4,A[2],(f)=>f===5?ink(45,nt?255:120,nt?236:130,nt?190:140,nt?0:1):ink(61,0,130,150));
    for(const u of [-8,0,8])line3(x+ox*1.6+Math.cos(A[2])*u,y+oy*1.6+Math.sin(A[2])*u,A[3],x+ox*1.6+Math.cos(A[2])*u,y+oy*1.6+Math.sin(A[2])*u,A[3]+4.6,[200,200,204],.25)}
  for(const t of TRAINS)for(const k of [-4.6,4.6]){const A=skyAt(clamp(t.s+k,0,SKL)),[x,y]=rel(A[0],A[1]);if(!vis(x,y,8,380))continue;const z=A[3]+.15,fw=(k>0)===(t.dir>0);
    box3(x,y,z,z+3.6,4.4,1.5,A[2],(f,s,q)=>{if(f===4)return ink(61,226,230,234);if(f===5)return ink(61,60,60,66);
      if(f<2)return fw&&(f===0)===(t.dir>0)&&q>.12&&q<.26&&(s<.25||s>.75)?ink(64,255,250,220,0):q>.4&&q<.85&&Math.abs(s-.5)<.4?ink(58,60,96,120):ink(35,0,140,160);
      if(q>.42&&q<.8&&(s*5%1)>.12)return ink(nt?35:58,nt?255:96,nt?226:140,nt?160:170,nt?0:1);return q<.3?ink(61,0,140,160):ink(35,236,240,242)})}
  for(const b of BOATS)boat3(b,T,nt);if(S.aboard&&S.aboard.k==='ferry')boat3(FERRY,T,nt);
  // the news helicopter (unless you are aboard it)
  if(!(S.live&&CAMS[S.live.i].fol==='heli')){const x=wd(HELI.x-G3.cx),y=wd(HELI.y-G3.cy);if(vis(x,y,6,430)){box3(x,y,HELI.z,HELI.z+2.4,3,1.3,HELI.a,(f,s,t)=>t>.4&&(f===0||(f>1&&s>.55))?ink(58,110,160,190):ink(35,210,40,50));
    const c=Math.cos(HELI.a),s=Math.sin(HELI.a),r=T*.03;line3(x-c*3,y-s*3,HELI.z+1.6,x-c*8,y-s*8,HELI.z+2,[200,50,56],.5);for(const q of [0,Math.PI/2])line3(x-Math.cos(r+q)*6,y-Math.sin(r+q)*6,HELI.z+3,x+Math.cos(r+q)*6,y+Math.sin(r+q)*6,HELI.z+3,[150,152,160],.15);
    if((T/500|0)&1)glowDot(x,y,HELI.z-.3,[255,60,50],.7);if(nt)glowDot(x+c*3,y+s*3,HELI.z+.2,[255,250,220],.8)}}
  // the JAX sign on Riverfront Plaza, and the stadium's light towers and board
  {const [x,y]=rel(8,20);if(vis(x,y,10,300))for(let i=0;i<3;i++)for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(FONT5['JAX'[i]][r*3+c]==='#')box3(x+(i*4+c-5)*1.15,y,CITYZ+(4-r)*1.15,CITYZ+(5-r)*1.15,.57,.6,0,()=>nt?ink(35,...hue(i*.12+.48+T*.00003,.62),0):ink(35,[0,240,255][i],[130,120,196][i],[150,40,60][i]))}
  {const [x,y]=rel(384,-256);if(vis(x,y,70,440)){for(const [sx,sy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const px=x+sx*46,py=y+sy*42;line3(px,py,CITYZ+30,px,py,CITYZ+66,[190,192,198],.8);box3(px,py,CITYZ+63,CITYZ+69,.8,5,Math.atan2(sy,sx),(f)=>nt?ink(64,255,252,236,0):ink(58,226,228,232))}
      for(const e of [-1,1])box3(x+e*52,y,CITYZ+30,CITYZ+46,1,24,0,(f,s,t)=>f>1?ink(61,60,64,70):letter(W.sign,f===(0)?s:1-s,(t-.2)/.6)?ink(35,255,206,90,0):ink(46,0,70,80,0))}}
  // cars, signals and lamps
  for(const o of list){
    const x=wd(o.x-G3.cx),y=wd(o.y-G3.cy);if(S.live&&(o.t===LAMP||o.t===SIGNAL)&&x*x+y*y<150)continue;const far=o.t===CAR||o.t===FCAR?(o.st?200:380):o.t===SIGNAL?150:190;if(!vis(x,y,8,far))continue;const d=Math.hypot(x,y);
    if(o.t===CAR||o.t===FCAR){
      if(o===S.ride&&!G3.chase)continue;
      const px=G3.kx*3/Math.max(1,d);
      if(px<2.2&&d>60){const f=(o.t===FCAR||nt)&&!o.st,to=Math.cos(o.a||0)*-x+Math.sin(o.a||0)*-y>0;glowDot(x,y,o.z+1.2,f?(to?[255,244,206]:[255,60,44]):o.c.map(q=>q*(G3.amb+.5*G3.lk)),1.6);continue}
      if(!o.kd){o.kd=o.t===FCAR?'fly':'sedan';o.fly=o.t===FCAR}
      car3(o,x,y,d)}
    else if(o.t===LAMP){const h=o.z+o.h,ux=o.ux||0,uy=o.uy||0;line3(x,y,o.z,x,y,h,[96,104,112],.22);line3(x,y,h,x+ux*2.6,y+uy*2.6,h+.4,[96,104,112],.18);
      if(nt&&LT.on)glowDot(x+ux*2.6,y+uy*2.6,h+.1,[255,226,150],.7);else line3(x+ux*2,y+uy*2,h+.3,x+ux*3,y+uy*3,h+.3,[200,204,210],.3)}
    else if(o.t===PED){if(o.prop&&d<95)prop3(o,x,y,T)}
    else if(o.t===SIGNAL){
      const e=signal(o.kx,o.ky,o.ux,T),h=o.z+7.4;   // a mast arm out over the lane, lights facing the oncoming cars
      line3(x,y,o.z,x,y,h+.4,[70,74,80],.3);const tx=x+o.uy*6.2,ty=y-o.ux*6.2;line3(x,y,h,tx,ty,h,[70,74,80],.22);
      box3(tx,ty,h-2.2,h+.2,.35,.5,Math.atan2(-o.uy,-o.ux),(f,s,t)=>{if(f!==0)return ink(35,36,38,42);const q=t>.67?2:t>.34?1:0;if(e===q)return ink(64,q===0?60:255,q===0?255:q===1?190:50,q===0?120:40,0);return ink(111,q===0?20:70,q===0?60:q===1?56:18,18)})}
  }
}
const matC=(x,y)=>{const i=(((CY+y+N)|0)&MASK)*Q+(((CX+x+N)|0)&MASK);return M[i]};
function beam(p,za,q,zb,an,hw,th,col){   // a girder from p to q, given heights at each end
  const dx=q[0]-p[0],dy=q[1]-p[1],nx=-Math.sin(an)*hw,ny=Math.cos(an)*hw,z=za-G3.cz,dz=zb-za,sd=nx*-p[0]+ny*-p[1];
  if(sd>hw*hw)quad(p[0]+nx,p[1]+ny,z-th,dx,dy,dz,0,0,th,()=>ink(61,...col),lit3(nx/hw,ny/hw,0));
  if(sd<-hw*hw)quad(p[0]-nx,p[1]-ny,z-th,dx,dy,dz,0,0,th,()=>ink(61,...col),lit3(-nx/hw,-ny/hw,0));
  quad(p[0]-nx,p[1]-ny,z,dx,dy,dz,2*nx,2*ny,0,()=>ink(35,...col),lit3(0,0,1));
  quad(p[0]-nx,p[1]-ny,z-th,dx,dy,dz,2*nx,2*ny,0,()=>ink(45,col[0]*.6,col[1]*.6,col[2]*.6),.05);
}
function bridge3(b,T,nt){
  const mx=b.x+b.ux*b.L/2,my=b.y+b.uy*b.L/2,[X,Y]=rel(mx,my);if(!vis(X,Y,b.L*.6,460+b.L/2))return;
  const at=(s,o)=>rel(b.x+b.ux*s-b.uy*o,b.y+b.uy*s+b.ux*o),n=Math.round((b.L-18)/8),sg=(b.L-18)/n,w=b.w,C=b.c,GL=b.glow;
  for(let i=0;i<n;i++){
    const s0=9+i*sg,s1=s0+sg,z0=deckZ(b,s0),z1=deckZ(b,s1),p=at(s0,-w),q=at(s1,-w),r=at(s0,w),r2=at(s1,w);if(!vis((p[0]+r2[0])/2,(p[1]+r2[1])/2,14,450))continue;
    const dx=q[0]-p[0],dy=q[1]-p[1],zc=z0-G3.cz,dz=z1-z0,vx=r[0]-p[0],vy=r[1]-p[1];
    if(G3.cz>Math.min(z0,z1)-1)quad(p[0],p[1],zc,dx,dy,dz,vx,vy,0,(s,t)=>{const o=(t-.5)*2*w,u=s0+s*sg,a=Math.abs(o);
      if(a>w-.35)return ink(61,C[0],C[1],C[2]);if(a>w-2.4)return ink(58,150,148,142);if(a<.22)return ink(61,230,190,60);if(a>w-2.8&&a<w-2.5)return ink(45,220,220,214);if(Math.abs(a-3.9)<.13&&(u%6)<3)return ink(45,214,214,208);
      return ink(((u|0)+(o|0))&1?46:58,62,64,70)},lit3(0,0,1));
    const th=b.ty==='girder'?3.4:2;
    // edge girders, with a parapet, and accent lights along them after dark
    for(const e of [[p,-1],[r,1]]){const [k,sd]=e,nx=-b.uy*sd,ny=b.ux*sd;
      quad(k[0],k[1],zc-th,dx,dy,dz,0,0,th+1.1,(s,t)=>{const v=t*(th+1.1);if(v>th)return (s*8%1)<.25||v>th+.85?ink(v>th+.85?61:124,C[0],C[1],C[2]):false;
        if(GL&&nt&&v>th*.2)return ink(61,GL[0]*(.5+.5*t),GL[1]*(.5+.5*t),GL[2]*(.5+.5*t),0);return ink(v>th-.4?61:35,C[0]*.86,C[1]*.86,C[2]*.86)},lit3(nx,ny,0)+.05)}
    if(G3.cz<Math.max(z0,z1))quad(p[0],p[1],zc-th,dx,dy,dz,vx,vy,0,()=>ink(45,C[0]*.45,C[1]*.45,C[2]*.45),.06);
    // piers
    if(i%3===1&&!(b.ty==='lift'&&i>n*.33&&i<n*.67)){const m=at(s0,0),wz=riverD(b.x+b.ux*s0,b.y+b.uy*s0)<0?WL-1:CITYZ;if(z0-th-wz>2)box3(m[0],m[1],wz,z0-th,1.1,w*.62,b.an,(f,s,t)=>f<2&&s>.24&&s<.76&&t<.78?false:ink(35,186,184,176))}
    if(i%4===2&&nt)for(const o of [-w+.6,w-.6]){const m=at(s0,o);line3(m[0],m[1],z0,m[0],m[1],z0+6,[110,114,120],.2);glowDot(m[0],m[1],z0+6,[255,232,170],.7)}
  }
  const tr=(s0,z0,s1,z1,o,th,col,gl)=>{const p=at(s0,o),q=at(s1,o);line3(p[0],p[1],z0,q[0],q[1],z1,col,th,gl)};
  const col=nt?[C[0]*.75+30,C[1]*.75+30,C[2]*.75+30]:C;
  if(b.ty==='lift'){   // the blue bridge: two lift towers and through-trusses between and beside them
    const ta=b.L*.375,tb=b.L*.625,H=deckZ(b,b.L/2)+34;
    for(const o of [-w,w]){
      for(const s of [ta,tb]){for(const e of [-2.4,2.4])tr(s+e,WL,s+e,H,o,.9,col,nt);for(let z=CITYZ+10;z<H-6;z+=7){tr(s-2.4,z,s+2.4,z+7,o,.35,col,nt);tr(s+2.4,z,s-2.4,z+7,o,.35,col,nt)}}
      for(const [a,c,h] of [[ta+3,tb-3,9],[ta-44,ta-3,8],[tb+3,tb+44,8]]){const m=6;for(let i=0;i<m;i++){const u0=a+(c-a)*i/m,u1=a+(c-a)*(i+1)/m,h0=h*(a===ta+3?1:Math.min(1,.35+.65*(a<ta?i/m*1.6:(m-i)/m*1.6))),h1=h*(a===ta+3?1:Math.min(1,.35+.65*(a<ta?(i+1)/m*1.6:(m-i-1)/m*1.6))),z0=deckZ(b,u0),z1=deckZ(b,u1);
        tr(u0,z0+h0,u1,z1+h1,o,.7,col,nt);tr(u0,z0,u0,z0+h0,o,.4,col,nt);i&1?tr(u0,z0+h0,u1,z1,o,.4,col,nt):tr(u0,z0,u1,z1+h1,o,.4,col,nt)}}
    }
    for(const s of [ta,tb])for(const z of [H,H-5,deckZ(b,s)+12]){const p=at(s,-w),q=at(s,w);line3(p[0],p[1],z,q[0],q[1],z,col,.9,nt)}
    for(const s of [ta,tb]){const p=at(s,0);if((T/700|0)&1)glowDot(p[0],p[1],H+1.4,[255,50,40],.9)}
  }else if(b.ty==='cant'){   // the green and the red bridges: cantilever trusses that peak over the main piers
    const a=b.L*.14,c=b.L*.86,m=24,pf=k=>{const q=Math.min(Math.abs(k-.27),Math.abs(k-.73));return 5+23*Math.pow(Math.max(0,1-q/.27),1.5)+(k>.27&&k<.73?4:0)};
    for(const o of [-w,w])for(let i=0;i<m;i++){const k0=i/m,k1=(i+1)/m,u0=a+(c-a)*k0,u1=a+(c-a)*k1,z0=deckZ(b,u0),z1=deckZ(b,u1),h0=pf(k0),h1=pf(k1);
      tr(u0,z0+h0,u1,z1+h1,o,.8,col,nt);tr(u0,z0,u0,z0+h0,o,.45,col,nt);i&1?tr(u0,z0+h0,u1,z1,o,.4,col,nt):tr(u0,z0,u1,z1+h1,o,.4,col,nt)}
    for(let i=1;i<m;i+=2){const u=a+(c-a)*i/m,z=deckZ(b,u)+pf(i/m);if(pf(i/m)<8)continue;const p=at(u,-w),q=at(u,w);line3(p[0],p[1],z,q[0],q[1],z,col,.5,nt)}
    for(const k of [.27,.73]){const p=at(a+(c-a)*k,0);if((T/800|0)&1)glowDot(p[0],p[1],deckZ(b,a+(c-a)*k)+pf(k)+1.5,[255,50,40],.9)}
  }else if(b.ty==='cable'){  // cable-stayed: two pairs of slim towers and fans of parallel stays
    for(const k of [.3,.7]){const s=b.L*k,z=deckZ(b,s),H=z+58;
      for(const o of [-w,w]){const p=at(s,o);line3(p[0],p[1],WL,p[0],p[1],H,col,1.6,nt);for(let i=1;i<=9;i++)for(const e of [-1,1]){const u=s+e*i*b.L*.021*1;if(u<9||u>b.L-9)continue;tr(s,z+6+i*5.6,u,deckZ(b,u),o,.12,nt?[150,190,255]:[220,214,190],nt)}}
      const p=at(s,-w),q=at(s,w);line3(p[0],p[1],z-3,q[0],q[1],z-3,col,1.2,nt);if((T/900|0)&1){const m=at(s,w);glowDot(m[0],m[1],H+1,[255,50,40],1)}}
  }
}
function boat3(b,T,nt){
  const x=wd(b.x-G3.cx),y=wd(b.y-G3.cy);if(!vis(x,y,40,430))return;const a=b.a,c=Math.cos(a),s=Math.sin(a),z=b.z,d=Math.hypot(x,y);
  const hull=(L,W,h,col,st)=>{box3(x,y,z,z+h,L/2,W/2,a,(f,u,t)=>f===4?ink(61,196,170,130):f===5?false:t<.25?ink(61,st[0],st[1],st[2]):ink(35,col[0],col[1],col[2]));
    // the bow, brought to a point, and a wake of foam
    const bx=x+c*L/2,by=y+s*L/2;for(const e of [-1,1])quad(bx-s*e*W/2,by+c*e*W/2,z-G3.cz,c*W*.7+s*e*W/2,s*W*.7-c*e*W/2,0,0,0,h,(u,t)=>ink(t<.25?61:35,...(t<.25?st:col)),lit3(c*.5-s*e*.8,s*.5+c*e*.8,0));
    quad(bx-s*-W/2,by+c*-W/2,z+h-G3.cz,-s*W,c*W,0,c*W*.7,s*W*.7,0,(u,t)=>Math.abs(u-.5)*2<1-t?ink(61,196,170,130):false,lit3(0,0,1));
    if(b.kd!=='ship'||d<300)quad(x-c*L/2+s*W,y-s*L/2-c*W,WL+.05-G3.cz,-c*L*1.4,-s*L*1.4,0,-s*2*W,c*2*W,0,(u,t)=>{const e=Math.abs(t-.5)*2;return e<.25+u*.75&&e>u*.8-.1&&hash((u*40|0)+(T/90|0),t*30|0)>.35+u*.4?ink(u<.4?126:46,226,238,244):false},.6)};
  if(b.kd==='taxi'){hull(11,4.6,1.5,[250,206,40],[200,50,40]);box3(x,y,z+3.7,z+4.1,4.6,2,a,()=>ink(61,206,46,40));for(const u of [-4,0,4])for(const e of [-1.8,1.8])line3(x+c*u-s*e,y+s*u+c*e,z+1.5,x+c*u-s*e,y+s*u+c*e,z+3.8,[240,240,236],.2);
    if(nt)line3(x-c*4.4,y-s*4.4,z+3.5,x+c*4.4,y+s*4.4,z+3.5,[255,230,160],.3,1)}
  else if(b.kd==='sail'){hull(8,2.6,1.1,[240,240,240],[40,70,130]);line3(x+c*.6,y+s*.6,z+1,x+c*.6,y+s*.6,z+13,[210,206,196],.25);
    quad(x-c*3.4,y-s*3.4,z+2-G3.cz,c*3.9,s*3.9,0,0,0,10.6,(u,t)=>t<u?ink(35,250,248,240):false,.75);quad(x+c*.7,y+s*.7,z+2-G3.cz,c*3.2,s*3.2,0,0,0,9,(u,t)=>t<1-u?ink(35,236,236,240):false,.7);if(nt)glowDot(x,y,z+13.2,[255,250,220],.6)}
  else if(b.kd==='motor'){hull(6.4,2.4,1.1,[[238,240,244],[190,40,50],[30,90,150]][b.k%3],[60,60,70]);box3(x-c*.4,y-s*.4,z+1.1,z+2,1,.9,a,(f,u,t)=>ink(t>.3?58:35,120,160,180));if(nt){glowDot(x+c*3.4,y+s*3.4,z+1.3,[90,255,120],.4);glowDot(x-c*3,y-s*3,z+1.6,[255,250,220],.5)}}
  else if(b.kd==='tug'){hull(15,6,2.6,[40,46,56],[150,40,36]);box3(x+c*2,y+s*2,z+2.6,z+7,2.6,2,a,(f,u,t)=>t>.55&&t<.85&&f<4?ink(nt?35:58,nt?255:90,nt?220:130,nt?150:160,nt?0:1):ink(35,236,226,206));box3(x-c*2,y-s*2,z+2.6,z+8.4,.8,.8,a,()=>ink(35,206,60,40))}
  else{hull(86,13,7,[36,64,104],[150,44,38]);const CC=[[196,60,48],[50,110,170],[222,140,50],[70,140,90],[200,200,196],[150,60,110]];
    box3(x+c*7,y+s*7,z+7,z+20,32,6,a,(f,u,t)=>{const i=f>1&&f<4?(u*11|0):0,j=t*5|0,q=f===4?(u*11|0)*3+(t*4|0):i*5+j+(f*7),C=CC[(hash(q,b.k+3)*6)|0],e=f>1?(u*11%1):(u*4%1);if(f===4&&hash(q,8)<.2)return false;return ink(e<.06||(f<4&&(t*5%1)<.12)?124:(u*88|0)&1?124:35,C[0],C[1],C[2])});
    box3(x-c*34,y-s*34,z+7,z+27,4,5.6,a,(f,u,t)=>(t*6%1)>.4&&(t*6%1)<.8&&f<4?ink(nt?35:58,nt?255:80,nt?226:120,nt?160:150,nt?0:1):ink(35,240,240,236));box3(x-c*39,y-s*39,z+7,z+30,1.6,1.6,a,(f,u,t)=>t>.6&&t<.85?ink(61,220,180,60):ink(35,40,70,120))}
}
