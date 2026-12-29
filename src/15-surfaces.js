Object.assign(FONT5,{B:'##.#.###.#.###.',F:'####..##.#..#..',G:'.###..#.##.#.##',H:'#.##.#####.##.#',M:'#.########.##.#',N:'##.#.##.##.##.#',Q:'.#.#.##.##.#.##',Z:'###..#.#.#..###','&':'.#.#.#.#.#.#.##'});
function setG3(T,E,ca,sa,fr,hz,tanH,fogK){Object.assign(G3,{ca,sa,fr,hz,tn:tanH,kx:cols/(2*tanH),cx:S.px,cy:S.py,cz:camZ,hor:E.hor,fk:fogK,amb:E.amb+(1-E.day)*.2,sun:E.sun,AC:mix3(E.ac,[1,.95,.88],(1-E.day)*.8),Lx:E.lx,Ly:E.ly,Lz:E.lz,lk:E.lk,nt:1-E.day,T,chase:!!(S.ride&&S.chase&&!S.top)});
  // tower lettering: real raised letters when there is room for them, plain text from far off
  for(const o of SP){if(o.t!==SIGN)continue;const x=wd(o.x-G3.cx),y=wd(o.y-G3.cy),d=x*ca+y*sa,str=o.art[0][0].trim(),B=BLD[o.k],w=Math.min(B.lm.w*1.8,str.length*3.4),pc=w*G3.kx/Math.max(1,d)/(str.length*4);o.big=false;
    if(d<4||d>VIEW||pc<.95||(-y)*o.face<0)continue;o.big=true;const h=w/(str.length*4)*7,c=o.col||[255,240,220],nt=G3.nt>.35,k=nt?1:.9,sd=o.face;
    quad(x-sd*w/2,y+sd*.5,o.z-h/2-G3.cz,sd*w,0,0,0,0,h,(s,t)=>letter(str,s,(t-.12)/.76)?ink(35,c[0]*k,c[1]*k,c[2]*k,0):false,.5)}
}
// ---- the street surface, worked out at the exact point each ray lands: lane lines, crossings, kerbs, paving, pools of lamplight ----
let _r0=0,_r1=0,_r2=0,_rl=0;
const rgb=(r,g,b)=>{_r0=r;_r1=g;_r2=b};
function roadAt(x,y,m,z){
  const dx=x-CX,dy=y-CY,kx=Math.round(dx/GP),ky=Math.round(dy/GP),fx=dx-kx*GP,fy=dy-ky*GP,ax=Math.abs(fx),ay=Math.abs(fy),V=ax<10,H=ay<10;
  _rl=.3;if(!V&&!H)return 0;
  const vert=V&&(!H||ax<ay),a=vert?ax:ay,o=vert?ay:ax;
  _rl=.2+1.0/(1+((o-32)*(o-32)+(a-6)*(a-6))/70)+.75/(1+(ax*ax+ay*ay)/170);
  if(z>150)return 0;
  const j=.93+hash(Math.floor(x*1.7),Math.floor(y*1.7))*.14;
  if(m===PLAZA){if(a>10)return 0;
    if(a<7.45&&o>7.4){rgb(186,184,176);return 61}
    const e=o%3;if(z<70&&(e<.14||Math.abs(a-8.7)<.09)){rgb(112,110,104);return e<.14?124:45}rgb(152*j,149*j,141*j);return 1}
  if(V&&H&&ax<10&&ay<10){rgb(56*j,58*j,64*j);return 1}
  if(o>10.6&&o<14.2){if(((a/1.75+.25)%1)<.52){rgb(226,226,220);return 61}rgb(54*j,56*j,62*j);return 1}   // zebra crossing
  if(o>15.1&&o<15.8&&(vert?fx*fy>0:fx*fy<0)&&a<3.9){rgb(226,226,220);return 61}                          // stop line
  if(o>16){
    if(a<.42&&a>.12){rgb(232,190,56);return 61}                                                             // double yellow
    if(Math.abs(a-3.9)<.12){rgb(196,196,190);return 45}
    if(a>3.9&&((o-15.3)%8.3)<.2&&o<49){rgb(196,196,190);return 124}                                         // parking bays
  }
  if(z<40&&hash(Math.floor(dx/9),Math.floor(dy/9))<.05){const u=((dx%9)+9)%9-4.5,v=((dy%9)+9)%9-4.5;if(u*u+v*v<.6){rgb(84,82,80);return 111}}
  const p=vnoise(x*.12,y*.12,4096)>.62?.86:1;rgb(57*j*p,59*j*p,65*j*p);return 1;
}
// ---- living things drawn as shapes rather than stamps, so they gain detail with the finer settings ----
const UMB=[[210,60,60],[60,110,200],[240,200,60],[60,160,120],[150,90,190]],HAIR=[[50,34,26],[30,26,28],[120,84,50],[160,150,146],[150,70,40]];
const LEAF=[37,38,64,42,35,111];
function organic(o,sc,base,hr,depth,ux,T,E,f){
  const H=o.h,uy=hr/H,i0=((o.y|0)&MASK)*Q+((o.x|0)&MASK),sh=SET.shadows?.3+.7*SH[i0]/255:1,am=E.amb*1.15+(isCityM(M[i0])?(1-E.day)*.26:0),d=sh*(.35+.65*E.lz)*E.lk,A=isCityM(M[i0])?mix3(E.ac,[1,.95,.88],(1-E.day)*.8):E.ac,su=E.sun,hor=E.hor;
  const C=(r,g,b,k)=>fin(lerp(r*k*(am*A[0]+d*su[0]),hor[0],f),lerp(g*k*(am*A[1]+d*su[1]),hor[1],f),lerp(b*k*(am*A[2]+d*su[2]),hor[2],f));
  const wd2=o.t===PED?1.5:o.t===PALM?H*.42:o.t===OAK?H*.66:H*.3,c0=Math.max(0,Math.floor(sc-wd2*ux)),c1=Math.min(cols-1,Math.ceil(sc+wd2*ux)),r0=Math.max(0,Math.floor(base-hr*(o.t===PED?(o.umb?1.5:/^(wave|cheer|dance|panic|point)$/.test(o.act||'')?1.2:1.06):1))),r1=Math.min(rows-1,Math.floor(base));
  const sw=Math.sin(T*.0011+o.k)*.02*H,ph=T*.0075*(o.sp||2)*.7+o.k,walk=o.mv?Math.sin(ph):0;
  let aL=.16+walk*.5,aR=.16-walk*.5,bob=0,lean=0;const act=o.act;
  if(o.t===PED){const q=T*.009+o.k;
    if(act==='wave')aR=2.5+Math.sin(T*.014)*.4;else if(act==='dance'){aL=1.7+Math.sin(q)*1.1;aR=1.7-Math.sin(q)*1.1;bob=Math.abs(Math.sin(q))*.16;lean=Math.sin(q)*.07}
    else if(act==='cheer'||act==='panic'){aL=2.7+Math.sin(q*2)*.2;aR=2.7-Math.sin(q*2)*.2;bob=act==='cheer'?Math.abs(Math.sin(q*1.2))*.3:0}else if(act==='point')aR=1.75;else if(act==='think')aR=2.35;
    else if(act==='laugh'){lean=Math.sin(T*.02)*.03;aL=.7;aR=.7}else if(act==='bow')lean=.22;else if(act==='strum'){aL=1.1;aR=.75+Math.sin(T*.02)*.25;bob=Math.abs(Math.sin(T*.006))*.05}
    else if(o.prop==='guitar')aL=1.05;else if(o.prop==='rod'||o.prop==='book'||o.prop==='pad')aR=.8;if(o.umb&&aL<1.2)aL=.75}
  for(let r=r0;r<=r1;r++){const y=(base-r)/uy;
    for(let c=c0;c<=c1;c++){
      const oo=r*cols+c;if(ZB[oo]<=depth)continue;const x=(c+.5-sc)/ux;let ch=0,k=0;
      if(o.t===PED){
        // a person: head, hair or hat, torso, two arms that can act things out, legs in step, and an umbrella when it rains
        const v=(y-bob)/H,u=x/H-lean*(y/H),au=Math.abs(u);
        if(o.umb&&v>1.1){const q=(u*u)/.13+(v-1.1)*(v-1.1)/.052;if(q<1){ch=q>.8?61:35;k=C(...UMB[o.k%5],au*4%.4<.05?.7:1.05)}}
        else if(o.umb&&v>.72&&Math.abs(u-.02)<.02){ch=124;k=C(120,120,126,1)}
        if(!ch&&v>.84){const hv=v-.93,in_=u*u+hv*hv<.0052,hc=o.hatc;
          if(hc&&(o.hat==='sun'||o.hat==='cap'||o.hat==='flat'||o.hat==='hard'||o.hat==='foil')&&v>.955){
            if(o.hat==='foil'?au<(1.06-v)*.75:o.hat==='sun'?(v<.985?au<.15:au<.075&&v<1.03):(v<.972?au<.075||(u>0&&u<.12):au<.072&&v<(o.hat==='hard'?1.03:1.015))){ch=o.hat==='foil'?47:35;k=C(...hc,v<.972?.8:1.05)}}
          else if(hc&&(o.hat==='beanie'&&v>.95||o.hat==='band'&&v>.945&&v<.965)&&u*u+hv*hv<.0066){ch=35;k=C(...hc,1)}
          if(!ch&&in_){const hr2=v>.955||(au>.05&&v>.9);ch=hr2?35:v<.935&&v>.92&&Math.abs(au-.026)<.012?39:v<.9&&v>.888&&au<.024?45:64;k=hr2?C(...HAIR[o.k%5],1):ch===64?C(...o.sk,1.1):C(60,36,30,1)}}
        if(!ch&&v>.44&&v<1.24)for(let s=-1;s<=1;s+=2){   // arms: a line from the shoulder at an angle, 0 hanging, pi straight up
          const an=s<0?aL:aR,hx=s*Math.sin(an),hy=-Math.cos(an),du=u-s*.115,dv=v-.79,q=du*hx+dv*hy;if(q>-.01&&q<.31&&Math.abs(du*hy-dv*hx)<.03){ch=q>.26?111:an>.8?(s*hy>0?47:92):u>0?92:47;k=q>.26?C(...o.sk,1.05):C(o.c[0],o.c[1],o.c[2],.86);break}}
        if(!ch&&v<=.86&&v>.45){if(au<.105-(v>.8?.03:0)){ch=v>.45&&v<.48?61:35;k=v<.48?C(60,50,40,1):C(o.c[0],o.c[1],o.c[2],u>0?.92:1.04)}}
        else if(!ch&&o.skirt&&v>.2&&v<=.45){if(au<.1+(.45-v)*.28){ch=35;k=C(o.pn[0],o.pn[1],o.pn[2],1.1)}}
        if(!ch&&v<=.45&&v>=0){const q=(.45-v)*.34*walk;if(Math.abs(u-.045-q)<.042||Math.abs(u+.045+q)<.042){ch=v<.045?61:124;k=v<.045?C(40,40,44,1):o.skirt?C(...o.sk,1):C(...o.pn,1)}}
      }else if(o.t===PALM){
        const top=H*.76,cx=Math.sin(y/H*2.4+o.k)*H*.03,px=x-cx-sw*(y/H);
        if(y<top){if(Math.abs(px)<H*.024+(y<H*.06?H*.012:0)){ch=((y*2.6)|0)&1?61:124;k=C(136,112,82,px>0?.8:1.05)}}
        const R=H*.4,qx=x-Math.sin(top/H*2.4+o.k)*H*.03-sw,qy=y-top-H*.04;
        if(!ch||y>top-.3)if(qx*qx+qy*qy<R*R*1.5){
          if(qx*qx+qy*qy<R*R*.016){ch=35;k=C(74,120,50,.9)}
          else for(let q=0;q<11;q++){const an=q/10*Math.PI*1.16-.25+hash(o.k,q)*.2,cs=Math.cos(an),sn=Math.sin(an);if(Math.abs(cs)<.12){if(Math.abs(qx)<R*.05&&qy>0&&qy<R*.3){ch=124;k=C(104,170,70,1);break}continue}
            const s=qx/(cs*R);if(s<=0||s>1)continue;const e=qy-(s*sn*R*.8-s*s*R*.55);if(Math.abs(e)<R*(.075+.07*s*(1-s))){ch=e<0?(cs>0?47:92):42;k=C(84,158,62,.7+.45*sn+(e>0?.2:0));break}}}
      }else if(o.t===OAK){
        const cy=H*.64,ex=x/(H*.58),ey=(y-cy)/(H*.36),n=hash(Math.floor(x*30/H)+o.k,Math.floor(y*34/H)),n2=hash(Math.floor(x*4.4)+o.k*3,Math.floor(y*4.8)),q=ex*ex+ey*ey+n*.34;
        if(q<1){const lt=.62+.42*ey+.24*n2-.12*ex;ch=LEAF[(n2*6)|0];k=C(62,122,46,lt)}
        else if(ey<-.1&&ey>-1.25&&Math.abs(ex)<.86&&hash(Math.floor(x*2.2)+o.k,5)<.3&&ey>-.55-hash(Math.floor(x*2.2)+o.k,6)*.6){ch=58;k=C(150,160,140,.8)}   // Spanish moss
        else if(y<cy){const t=H*.042*(1+Math.pow(1-y/cy,3)*1.3),b=(y>cy*.45)?(y-cy*.45)*.62:0;if(Math.abs(x)<t||(b&&Math.abs(Math.abs(x)-b)<t*.6)){ch=b?(x>0?47:92):124;k=C(104,82,62,x>0?.8:1)}}
      }else{
        const v=y/H,t=(v*5.2)%1,w=H*.25*(1-v)*(1.18-.42*t)+.12;if(v>.12&&Math.abs(x)<w){const n=hash(Math.floor(x*4)+o.k,Math.floor(y*3));ch=n<.3?94:n<.7?35:37;k=C(44,108,58,.62+.5*n-(x>0?.12:0)-(t<.2?.2:0))}else if(v<=.12&&Math.abs(x)<H*.022){ch=124;k=C(110,78,50,1)}
      }
      if(ch){CH[oo]=ch;CK[oo]=k;CKB[oo]=k;ZB[oo]=depth;MC[oo]=255}
    }}
}
// ---- weather: Florida showers that build, pour and pass, with lightning in the heaviest rain ----
let WET=0,FLASH=0,nextBolt=0;   // W.wx, set by an action, overrides the natural cycle
function stepWeather(now,dt){
  const q=(now/1000%260)/260,w=W.wx&&SET.wx===0?(W.wx.kind==='clear'?0:1):SET.wx===1?0:SET.wx===2?1:clamp(Math.sin((q-.45)*Math.PI/.3),0,1)*(q>.45&&q<.75?1:0);
  WET+=(w-WET)*Math.min(1,dt*.5);if(WET<.004)WET=0;FLASH=Math.max(0,FLASH-dt*4.5);
  if(WET>.8&&now>nextBolt&&!matchMedia('(prefers-reduced-motion: reduce)').matches){if(nextBolt)FLASH=.5;nextBolt=now+(W.wx&&W.wx.kind==='storm'?2600:9000)+Math.random()*(W.wx&&W.wx.kind==='storm'?5000:14000)}
}
function weather(T,E,hz){
  if(S.cut&&T-S.cut<320){   // changing cameras: a burst of static
    const p=1-(T-S.cut)/320;for(let r=0;r<rows;r++){const b=hash(r>>2,T/40|0);for(let c=0;c<cols;c++)if(hash(c*7+r,T*.05|0)<p*(.35+b*.7)){const o=r*cols+c,v=60+hash(c,r+(T|0))*150;CH[o]=".:%#=+"[(v/36|0)%6].charCodeAt(0);CK[o]=q5(v*.6,v,v*.8);CKB[o]=q5(v*.2,v*.34,v*.28)}}
  }
  if(WET<.05||S.layer||S.inside||S.top)return;
  const n=(cols*rows*.018*WET)|0,tk=T*.001,A=lerp(90,190,E.day),len=Math.max(1,Math.round(rows/34));
  for(let i=0;i<n;i++){const h1=hash(i,71),h2=hash(i,72),sp=1.5+h2*.9,q=(h1*7+tk*sp)%1,c0=((hash(i,Math.floor(h1*7+tk*sp))*1.1-.05)*cols-q*rows*.12)|0,r0=(q*rows*1.1)|0,dz=4+h2*40;
    for(let k=0;k<len;k++){const c=c0,r=r0-k;if(c<0||c>=cols||r<0||r>=rows)continue;const o=r*cols+c;if(ZB[o]<dz)continue;CH[o]=124;const K=CK[o];CK[o]=q5(lerp(kr(K),A,.55),lerp(kg(K),A*1.04,.55),lerp(kb(K),A*1.12,.55))}}
}
