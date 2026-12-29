// ================= render =================
function render(T,E){
  const LOOK=SET.look,fov=1.15,tanH=Math.tan(fov/2),fr=(cols*cw/2)/tanH/chh,horizon=rows*.42+S.pitch;
  const ca=Math.cos(S.a),sa=Math.sin(S.a);
  ybuf.fill(rows);ZB.fill(1e9);MC.fill(254);ED.fill(0);RF.fill(0);
  const maxD=VIEW,Lx=E.lx,Ly=E.ly,Lz=E.lz,lk=E.lk,amb=E.amb,AC=E.ac,sun=E.sun,hor=E.hor,refl=E.top;
  const tw=T*.0015,wu=T*.00035,wv=T*.00012,cover=.52-WET*.34,fogK=(LOOK===1?.85:1)*(S.layer||cityR(S.px,S.py)>CR+300?1:.62+WET*.5)*(1+W.fogA*3.4),shOn=SET.shadows;
  const sdir=Math.atan2(Ly,Lx),nightK=1-E.day,INB=S.inside?BLD[S.inside.b].id:0;
  for(let c=0;c<cols;c++){const y=S.a+(c/cols-.5)*fov;spc[c]=Math.max(0,1-Math.abs(wrapA(y-sdir))*1.6)}
  if(S.top&&!S.inside)renderTop(T,E);else{
  // ---- terrain ----
  let z=.6,dz=.2,dzp=.2;const eyeH=Math.max(1.6,camZ-Math.max(WL,ground(S.px,S.py))),zNear=eyeH*fr/Math.max(4,rows-horizon)*.85,qf=SET.fs<6?.8:1,inCityV=!S.layer&&Math.hypot(wd(S.px-CX),wd(S.py-CY))<CR+460;
  while(z<maxD){
    const lxp=S.px+z*(ca+sa*tanH),lyp=S.py+z*(sa-ca*tanH);
    const ddx=(-2*z*sa*tanH)/cols,ddy=(2*z*ca*tanH)/cols;
    const inv=fr/z,f=Math.min(1,Math.pow(z/maxD,1.3)*1.1*fogK),near=z<80;
    let x=lxp+ddx*.5,y=lyp+ddy*.5;
    for(let c=0;c<cols;c++,x+=ddx,y+=ddy){
      const yb=ybuf[c];if(yb<=0)continue;
      const ix=Math.floor(x)&MASK,iy=Math.floor(y)&MASK,i=iy*Q+ix;
      let m=M[i],h=near?ground(x,y):R[i];
      if(INB&&BID[i]===INB){m=PLAZA;h=CITYZ}
      let top=((camZ-h)*inv+horizon)|0;
      if(top>=yb)continue;if(top<0)top=0;
      const cv0=CT[(((iy>>2)+(wv|0))&127)*128+(((ix>>2)+(wu|0))&127)];
      const cs=1-.6*clamp((cv0-cover)/(1-cover)*2,0,1);
      let br=COL[i*3],bgc=COL[i*3+1],bbc=COL[i*3+2];const gl=GLW[i];
      if(m===PRISM||gl===171){   // the rainbow desert and its lakes cycle through every colour
        const q=hue((Math.floor(x)*.011+Math.floor(y)*.007+R[i]*.03-T*.00009),.6);br=q[0];bgc=q[1];bbc=q[2];
      }
      let r,g,b,code,foam=0,wb=-1;
      if(m===WATER){
        const w=Math.sin(ix*.7+tw*3+Math.sin(iy*.5+tw))*.5+.5;
        const d=(.3+.5*Lz)*lk*cs*(shOn?.4+.6*SH[i]/255:1),l=amb+d;
        const sp=spc[c]*w*w*(E.day*.8+.2)*cs*(1-f);
        r=lerp(br*l,refl[0],.28)+sp*sun[0]*230;g=lerp(bgc*l,refl[1],.28)+sp*sun[1]*230;b=lerp(bbc*l,refl[2],.28)+sp*sun[2]*230;
        const lum=l*.7+w*.25;
        code=sp>.5?42:WG[Math.min(WG.length-1,1+((w*.75+lum*.25)*(WG.length-1))|0)];
        // surf: crests roll in toward the beach and break into foam at the shore
        const ds=DSH[i];
        if(ds<16){
          const wv=Math.sin(ds*.5+T*.0024+hash(ix>>3,iy>>3)*2.4);
          if(wv>.8){foam=(wv-.8)*5*(1-ds/16)*(1-f*.8);code=ds<4?61:126}
          if(ds<=1){const sw=.45+.25*Math.sin(T*.0024+ix*.3);if(sw>foam){foam=sw*(1-f);code=foam>.6?61:46}}
          if(foam>0){const fw=Math.min(1,foam*1.1),fl=amb+.6*lk;r=lerp(r,236*fl,fw);g=lerp(g,244*fl,fw);b=lerp(b,250*fl,fw)}
        }
      }else{
        const d=Math.max(0,NX[i]*Lx+NY[i]*Ly+NZ[i]*Lz)*lk*cs*(shOn?.28+.72*SH[i]/255:1),a=amb*AO[i];
        let sl=m>=ROAD&&m<=PAD?nightK*.3:0,rc=0;   // street lights warm the city floor at night
        if(inCityV&&z<190&&(m===ROAD||m===PLAZA)){rc=roadAt(x,y,m,z);if(rc){br=_r0;bgc=_r1;bbc=_r2}sl=nightK*_rl*(LT.on?1:.12)}
        r=br*(a*AC[0]+d*sun[0]+sl*1.15);g=bgc*(a*AC[1]+d*sun[1]+sl*.95);b=bbc*(a*AC[2]+d*sun[2]+sl*.65);
        const rp=RAMP[m],lum=(a+d+sl)*(1-f*.4);
        code=rp[Math.max(1,Math.min(rp.length-1,(lum*(rp.length-1)+.5)|0))];
        if(rc>1)code=rc;
        if(WET>.15&&m>=ROAD&&m<=PAD){const wk=WET*.4;r=lerp(r*.8,refl[0],wk);g=lerp(g*.8,refl[1],wk);b=lerp(b*.8,refl[2],wk);if(hash(ix*3+(T/90|0),iy*7)>.985)code=111}
        if((m===ROCK||m===SNOW||m===BASALT)&&z<140){const sn=-NX[i]*sa+NY[i]*ca;if(sn>.62)code=92;else if(sn<-.62)code=47}
        if(m===CRYST&&z<160&&hash(ix*7+iy,(T/220|0)+ix)>.982){code=42;r=g=b=255}   // crystal glints
        if(SET.words)wb=lum>.55?1:0;
      }
      if(gl){   // things that glow on their own: fungus caps, crystal seams, strange lakes; brightest at night
        const p=gl/255*(.55+.45*Math.sin(T*.003+ix*.13+iy*.11))*(.3+.7*Math.max(nightK,E.inner?.55:0))*1.5;
        r=Math.max(r,br*p);g=Math.max(g,bgc*p);b=Math.max(b,bbc*p);
        if(m!==WATER&&p>.6&&z<200)code=m===FUNG?111:m===BASALT?42:43;
      }
      if(SET.words&&m===WATER&&!foam&&code!==42)wb=E.day>.5?1:0;
      const key=fin(lerp(r,hor[0],f),lerp(g,hor[1],f),lerp(b,hor[2],f));
      if(m===BLDG){
        // Facades. The ray is walked back to the exact point where it meets the wall, which gives the face it hit, the light on
        // that face and a position along it, so floors and window bays are laid out in true perspective.
        const id=BID[i],B=bInfo(id),rx=(x-S.px)/z,ry0=(y-S.py)/z,cell=t=>(Math.floor(S.py+ry0*t)&MASK)*Q+(Math.floor(S.px+rx*t)&MASK);
        let lo=Math.max(.05,z-dzp),hi=z,li=cell(lo),hiC=i,roof=BID[li]===id&&R[li]>=h-1.7;
        if(!roof){for(let q=0;q<6;q++){const md=(lo+hi)/2,j=cell(md);if(M[j]===BLDG&&BID[j]===id&&R[j]>=h-1.7){hi=md;hiC=j}else{lo=md;li=j}}}
        const zh=hi;h=R[hiC];top=((camZ-h)*fr/zh+horizon)|0;if(top>=yb)continue;if(top<0)top=0;
        if(roof){const cd=RAMP[BLDG][1+Math.min(4,((r+g+b)/170)|0)];for(let ry=top;ry<yb;ry++){const o=ry*cols+c;CH[o]=cd;CK[o]=key;CKB[o]=key;ZB[o]=z;MC[o]=m}ybuf[c]=top;continue}
        const ex=S.px+rx*zh,ey=S.py+ry0*zh,xf=Math.floor(S.px+rx*lo)!==Math.floor(ex),nx=xf?-Math.sign(rx):0,ny=xf?0:-Math.sign(ry0);
        const u=xf?ey:ex,nd=Math.max(0,nx*Lx+ny*Ly),shd=shOn?.25+.75*SH[li]/255:1,D=nd*lk*cs*shd,a2=amb*.86+nightK*.13,sky=Math.max(0,Lz)*.12*lk;
        const dk=1+E.day*.22,wm=nightK*.7,lr=dk*a2*lerp(AC[0],1,wm)+(D+sky)*sun[0]+nightK*.03,lg=a2*lerp(AC[1],.95,wm)+(D+sky)*sun[1]+nightK*.02,lb=a2*lerp(AC[2],.94,wm)+(D+sky)*sun[2];
        const f2=Math.min(1,Math.pow(zh/maxD,1.3)*1.1*fogK),K=(p,q,s)=>fin(lerp(p*lr,hor[0],f2),lerp(q*lg,hor[1],f2),lerp(s*lb,hor[2],f2)),EM=(p,q,s)=>fin(lerp(p,hor[0],f2*.5),lerp(q,hor[1],f2*.5),lerp(s,hor[2],f2*.5));
        const W=B.wall,GG=B.gl,nt=nightK>.35&&LT.on,st=B.st,Z=B.zone,ppx=cols/(2*tanH)/zh,ppy=fr/zh;
        const bay=B.bay*Math.max(1,Math.ceil(1.9/(B.bay*ppx))),FH=B.fh*Math.max(1,Math.ceil(1.9/(B.fh*ppy))),bu=Math.floor(u/bay),fu=u/bay-bu,fc=xf?1:0;
        const kW=K(W[0],W[1],W[2]),kS=K(W[0]*.7,W[1]*.7,W[2]*.7),kH=K(W[0]*1.18,W[1]*1.18,W[2]*1.18),kD=nt?K(GG[0]*.7+14,GG[1]*.7+16,GG[2]*.7+26):0;
        const gA=nt?kD:fin(lerp(GG[0]*lr*.62+refl[0]*.2,hor[0],f2),lerp(GG[1]*lg*.62+refl[1]*.2,hor[1],f2),lerp(GG[2]*lb*.62+refl[2]*.2,hor[2],f2)),gB=nt?kD:fin(lerp(GG[0]*lr*.7+hor[0]*.3,hor[0],f2),lerp(GG[1]*lg*.7+hor[1]*.3,hor[1],f2),lerp(GG[2]*lb*.7+hor[2]*.3,hor[2],f2));
        const cr=B.cr&&(LT.rb?hue((u*.01+T*.0001)%1,.6):LT.col||B.cr),kN=cr?EM(cr[0]*(.75+.25*Math.sin(T*.0012+u*.1)),cr[1]*(.75+.25*Math.sin(T*.0012+u*.1)),cr[2]):0,shop=Z<4&&st!==5&&id!==ST_ID&&id!==AR_ID&&id!==BB_ID,sg=Math.floor(u/9.3),sh0=hash(B.k+sg*7,fc+3),sq=shop?hue(sh0,.6):null;
        const rail=ppy>1.2,zf=zh/fr;
        for(let ry=top;ry<yb;ry++){
          const o=ry*cols+c,hw=camZ-(ry+.5-horizon)*zf,rl=hw-CITYZ;let cd=35,kk=kW;
          if(cr&&nt&&hw>h-5.5&&h>(B.ct||CITYZ+22)){cd=hw>h-1.2?35:43;kk=kN}
          else if(hw>h-.55){cd=61;kk=kH}
          else if(shop&&rl<5.4){   // street level: glass shopfronts, doors, awnings and lit signs
            const s9=u/9.3-sg;
            if(rl>4.2){if(sh0<.55){cd=nt?35:61;kk=nt?EM(sq[0],sq[1],sq[2]):K(sq[0]*.9,sq[1]*.9,sq[2]*.9)}else{cd=61;kk=kS}}
            else if(s9<.07||s9>.95){cd=124;kk=kW}else if(rl<.5){cd=61;kk=kS}
            else if(Math.abs(s9-.5)<.1&&rl<3.4){cd=Math.abs(s9-.5)>.085?124:58;kk=nt?EM(255,214,140):K(70,90,100)}
            else{cd=nt?((u*2+rl)|0)%3?58:35:47;kk=nt?(hash(B.k,sg+fc*50)<.82?EM(250,206,128):kD):gB}
          }else{
            const fz=rl/FH,fl=Math.floor(fz),ff=fz-fl;let win=false;
            switch(st){
              case 0:if(ff<.2){cd=45;kk=kS}else if(fu<.1){cd=124;kk=kW}else win=true;break;
              case 1:if(fu<.36){cd=124;kk=kW}else if(ff<.22){cd=45;kk=kS}else win=true;break;
              case 2:if(ff<.42){cd=61;kk=ff<.08?kS:kW}else if(fu<.07){cd=124;kk=kS}else win=true;break;
              case 3:if(fu>.22&&fu<.8&&ff>.24&&ff<.82)win=true;else{cd=ff<.1?95:fu<.1?124:58;kk=ff<.1?kS:kW}break;
              case 4:if(ff<.12){cd=61;kk=kH}else if(ff<.36&&rail){cd=fu*6%1<.4?124:58;kk=kW}else if(fu<.1){cd=124;kk=kW}else win=true;break;
              case 5:if(ff<.4){cd=61;kk=kW}else if(fu<.09){cd=124;kk=kS}else{cd=nt?((bu+fl)%3?46:39):46;kk=nt?((bu+fl)%3?kD:EM(220,220,190)):K(46,46,50)}break;
              case 6:if(fu>.28&&fu<.74&&ff>.26&&ff<.8)win=true;else{cd=(ff*FH*2.4|0)&1?61:45;kk=ff>.8&&ff<.88&&fu>.2&&fu<.8?kH:kW}break;
              case 7:if(fu<.36){cd=124;kk=kH}else if(rl>h-CITYZ-3){cd=61;kk=kW}else win=true;break;
              case 8:if(fu>.3&&fu<.72&&ff>.32&&ff<.72&&bu%2)win=true;else{cd=45;kk=(ff*FH*1.6%1)<.3?kS:kW}break;
              default:cd=fu<.2?124:58;kk=fu<.2?kS:kW}
            if(win){
              const q=hash(B.k*97+fl,bu*13+fc*977),on=nt&&hash(B.k*31+fl*7+bu,(T*.00002+q*9)|0)>B.lp+nightK*.05;
              if(on){cd=q<.3?64:35;const lc=LT.rb?hue((q+rl*.004+T*.00006)%1,.62):LT.col;kk=lc?EM(lc[0]*(.7+q*.3),lc[1]*(.7+q*.3),lc[2]*(.7+q*.3)):q<.12?EM(150,205,255):q<.8?EM(255,204,118):EM(255,232,186)}
              else{cd=nt?46:q<.12?47:58;kk=q>.82&&!nt?gB:gA}}
          }
          if(SET.words&&cd!==61&&cd!==124){const nm=B.name.toUpperCase().replace(/[^A-Z]/g,'')||'TOWER';const chr=nm[(c+ry*3)%nm.length];cd=(cd===35||!nt?chr:chr.toLowerCase()).charCodeAt(0)}
          CH[o]=cd;CK[o]=kk;CKB[o]=kk;ZB[o]=zh;MC[o]=m;
        }
        ybuf[c]=top;continue;
      }
      const rf=m===WATER&&foam<.2?1:0;
      for(let ry=top;ry<yb;ry++){const o=ry*cols+c;CH[o]=wb<0?code:wordAt(m,c,ry,wb);CK[o]=key;CKB[o]=key;ZB[o]=z;MC[o]=m;RF[o]=rf}
      ybuf[c]=top;
    }
    dz=(.2+z*.011)*qf;if(z>zNear&&z<60)dz=Math.min(dz,Math.max(.07,.9*z*z/(eyeH*fr)));z+=dz;dzp=dz;
  }
  // ---- sky ----
  const sunYaw=Math.atan2(E.sy,E.sx),sunP=Math.asin(E.sz),moonYaw=sunYaw+Math.PI,moonP=-sunP;
  const lit=mix3([235,238,248],[sun[0]*255,sun[1]*255,sun[2]*255],.4),cl0=mix3(lit,[34,40,64],1-Math.max(E.day,.1));
  for(let c=0;c<cols;c++){
    const yaw=S.a+(c/cols-.5)*fov,cy=Math.cos(yaw),sy=Math.sin(yaw);
    for(let r=0,yb=ybuf[c];r<yb;r++){
      const o=r*cols+c,p=Math.atan((horizon-r)/fr),tt=clamp(p/.9,0,1);
      let col=mix3(hor,E.top,Math.pow(tt,.6));
      const skyK=fin(col[0],col[1],col[2]);
      let code=tt<.05?61:tt<.18?45:tt<.42?58:46;
      col=mix3(col,[col[0]*.7,col[1]*.7,col[2]*.75],.25);
      if(E.inner){
        // hollow earth: the far side of the world arches overhead, hazy with distance
        if(p>.03){
          const k=Math.min(30,1/Math.tan(p))*14,d=cloudAt(S.px/14+cy*k+40,S.py/14+sy*k+90),fz=Math.min(1,(p-.03)*5);
          const land=d>.5,lc=land?mix3([70,150,90],[150,70,170],clamp((d-.5)*3.5,0,1)):[40,140,150];
          col=mix3(col,lc,.5*fz);code=land?(d>.68?37:d>.58?59:44):(hash(c,r+(T/400|0))>.9?126:45);
        }
      }else if(E.day<.9&&p>0){
        const sxk=Math.floor(yaw*260)&4095,syk=Math.floor(p*240),hs=hash(sxk,syk+999);
        if(hs>.985){code=hs>.997?43:hash(sxk,syk)>.5?42:46;const v=255*(1-E.day)*(.6+.4*Math.sin(T*.003+hs*50));col=mix3(col,[v,v,v*1.05],.9)}
      }
      if(E.psy&&p>.04&&p<.95){
        // auroras: ribbons of colour that ripple across the sky over the strange lands
        const bnd=Math.sin(yaw*2.2+p*7+T*.0007+Math.sin(yaw*4.1-T*.0005)*1.4);
        if(bnd>.5){const a=Math.min(.95,(bnd-.5)*2*E.psy*(1.4-E.day*.5)*1.6),q=hue(yaw*.16+p*.6+T*.00007,.6);col=mix3(col,q,a);if(a>.25)code=a>.55?126:58}
      }
      const sk=E.inner?1+.18*Math.sin(T*.0021):1,ds=Math.hypot(wrapA(yaw-sunYaw)*Math.cos(p),p-sunP)/sk;
      if(ds<.22&&E.sz>-.15){
        if(ds<.055){code=64;col=E.inner?[255,236,190]:[255,250,215]}
        else if(ds<.09){code=79;col=E.inner?[255,170,90]:[255,228,150]}
        else{const g=1-(ds-.09)/.13;if(hash(c,r)<g*.8){code=ds<.14?42:46;col=mix3(col,[255,210,120],g*.8)}}
      }
      if(E.inner){CH[o]=code;CK[o]=fin(col[0],col[1],col[2]);CKB[o]=skyK;continue}
      const dm=Math.hypot(wrapA(yaw-moonYaw)*Math.cos(p),p-moonP);
      if(dm<.045&&moonP>-.05){code=dm<.03?64:40;col=[225,230,245]}
      if(p>.015){
        const k=Math.min(40,1/Math.tan(p))*30;
        let d=(cloudAt(S.px/4+cy*k+wu,S.py/4+sy*k+wv)-cover)/(1-cover);
        d*=Math.min(1,p*8);
        if(d>0){
          const ci=Math.min(7,1+(d*7)|0);
          code=" .:-=o&@".charCodeAt(ci);
          col=mix3(col,mix3(cl0,[cl0[0]*.72,cl0[1]*.74,cl0[2]*.8],clamp(d*1.4,0,1)),Math.min(1,.5+d));
        }
      }
      CH[o]=code;CK[o]=fin(col[0],col[1],col[2]);CKB[o]=skyK;
    }
  }
  // ---- sprites ----
  if(SET.objects){
    const SD=230;
    const near=nearSprites();if(!S.layer&&inCityV){setG3(T,E,ca,sa,fr,horizon,tanH,fogK);solids(near)}
    const all=near.concat(MOBS,BOLTS,S.layer?[]:FX);
    for(const o of all){
      if(o===S.ride||o.t===CAR||o.t===FCAR||o.t===LAMP||o.t===SIGNAL||(o.t===SIGN&&(o.big||wd(S.py-o.y)*o.face<0)))continue;
      const dx=wd(o.x-S.px),dy=wd(o.y-S.py),depth=dx*ca+dy*sa;
      if(depth<1.2||depth>(o.far?VIEW:SD))continue;
      const side=-dx*sa+dy*ca;
      if(Math.abs(side)>depth*tanH+12)continue;
      const sc=(side/(depth*tanH)*.5+.5)*cols,baseR=(camZ-o.z)*fr/depth+horizon,hr=o.h*fr/depth;
      const em=o.t===GEM,mob=o.t===SHADE,glow=o.t===BOLT||o.t===SPARK;
      if(o.t===GEM&&o.got)continue;
      if(hr<.45&&!em&&!mob&&!glow&&!o.far&&o.t!==BIRD)continue;
      if(hr>6&&(o.t===PINE||o.t===OAK||o.t===PALM||o.t===PED)&&!SET.words){if(S.live&&depth<11)continue;organic(o,sc,baseR,hr,depth,cols/(2*tanH)/depth,T,E,Math.min(1,Math.pow(depth/maxD,1.3)*1.1*fogK));continue}
      const L=o.art||(o.t===BIRD&&((T*.006+o.j)&1)?ARTB:ART[o.t]);
      let a=L[0];for(const l of L)if(l.length<=hr+.5)a=l;
      // up close, stretch the largest drawing to the object's true height (it used to stop at 1.8x, so trees
      // shrank toward their base, which is below the screen, and seemed to sink into the ground)
      let s=1;if(!o.art&&a===L[L.length-1]&&hr>a.length*1.25)s=Math.min(12,hr/a.length);
      const zd=o.art?depth-2.5:depth;   // signs sit on a roof edge: don't let that roof hide them
      const w=a.w,oh=Math.max(1,Math.round(a.length*s)),ow=Math.max(1,Math.round(w*s));
      const c0=Math.round(sc-ow/2),r1=Math.floor(baseR),r0=r1-oh+1;
      const f=Math.min(1,Math.pow(depth/maxD,1.3)*1.1*fogK)*(em||glow||o.far?.3:mob?.45:1);
      const shd=shOn?SH[((o.y|0)&MASK)*Q+((o.x|0)&MASK)]/255:1;
      const d=(.3+.7*shd)*(.35+.65*Lz)*lk,mp=CMAP[o.t];
      const gemC=em?hue((T*.00015+o.k*.083)%1):null;
      const cache={};
      for(let rr=0;rr<oh;rr++){
        const row=r0+rr;if(row<0||row>=rows)continue;
        const ar=a[Math.min(a.length-1,(rr/s)|0)];
        for(let cc=0;cc<ow;cc++){
          const col=c0+cc;if(col<0||col>=cols)continue;
          let ch=ar[Math.min(w-1,(cc/s)|0)];if(ch===' ')continue;
          if(o.t===PORTAL&&ch==='@')ch="*o@O0"[((T/110|0)+cc*3+rr)%5];
          else if(mob&&o.dying)ch="%#@&*+=$"[(hash(cc*3+rr,(T/70|0)+o.k)*8)|0];   // a banished shade's glyphs scramble as it dissolves
          else if(SET.words&&!o.art&&!glow)ch=WORDS[o.t][(cc+rr*3)%WORDS[o.t].length];
          if(mob&&o.fade<1&&hash(cc*7+rr,(T/90|0)+o.k*13)>o.fade)continue;
          const oo=row*cols+col;if(ZB[oo]<=zd)continue;
          const cls=glow?'W':em?'E':o.t===BIRD?'K':mp[ch]||DEFC[o.t],live=cls==='P'||cls==='Q'||cls==='N'||cls==='O';
          let key=live?undefined:cache[cls];
          if(key===undefined){
            let c3;
            if(mob&&o.hurt>T)c3=[255,250,240];
            else if(cls==='W'){const p=o.t===BOLT?1:Math.min(1,o.life*2.5),q=o.col||[255,190,90];c3=o.t===BOLT?[255,244,180]:[q[0]*p,q[1]*p,q[2]*p]}
            else if(cls==='V'){const b=o.c;c3=[b[0]*(amb*AC[0]*1.3+d*sun[0]),b[1]*(amb*AC[1]*1.3+d*sun[1]),b[2]*(amb*AC[2]*1.3+d*sun[2])]}
            else if(cls==='H'){const p=.55+.45*nightK;c3=[255*p,236*p,170*p]}
            else if(cls==='J')c3=[90,230,255];
            else if(cls==='N'){const fl=hash(o.k*7+cc,(T/130|0))>.985?.3:1,q=o.col||hue((o.k*.37)%1,.62),p=(.7+.55*nightK)*fl;c3=[q[0]*p+30,q[1]*p+30,q[2]*p+30]}
            else if(cls==='Z')c3=[230,180,110];
            else if(cls==='I'){const b=o.c||[255,255,255];c3=[b[0],b[1],b[2]]}   // players and their names: their own colour, always lit
            else if(cls==='O'){const q=hue(o.k*.137+T*.00003+rr*.04,.6),p=(.75+.35*Math.sin(T*.003+o.k+cc*.3))*(.75+.45*Math.max(nightK,E.inner?.5:0));c3=[q[0]*p,q[1]*p,q[2]*p]}
            else if(cls==='A')c3=((T/450|0)+o.k)&1?[255,50,40]:[70,14,12];
            else if(cls==='Q')c3=hue((T*.0004+cc*.12)%1);
            else if(cls==='P')c3=hue((T*.00025+o.k*.21+(rr+cc)*.035)%1,.6);
            else if(cls==='U'){const p=amb*1.5+d;c3=[176*p,172*p,198*p]}
            else if(cls==='E'){const p=.8+.2*Math.sin(T*.006+o.k);c3=[gemC[0]*p,gemC[1]*p,gemC[2]*p]}
            else if(cls==='Y'){const p=.8+.2*Math.sin(T*.012+o.k);c3=[255*p,60*p,36*p]}
            else if(cls==='X'){const b=CLS.X,p=.4+amb+d*.3;c3=[b[0]*p,b[1]*p,b[2]*p]}
            else if(cls==='R'){const p=S.won?1.2:.75+.25*Math.sin(T*.003+o.k);const b=CLS.R;c3=[b[0]*p,b[1]*p,b[2]*p]}
            else{const b=CLS[cls];c3=[b[0]*(amb*AC[0]*1.2+d*sun[0]),b[1]*(amb*AC[1]*1.2+d*sun[1]),b[2]*(amb*AC[2]*1.2+d*sun[2])]}
            key=fin(lerp(c3[0],hor[0],f),lerp(c3[1],hor[1],f),lerp(c3[2],hor[2],f));if(!live)cache[cls]=key;
          }
          CH[oo]=ch.charCodeAt(0);CK[oo]=key;if(o.t!==BIRD)CKB[oo]=key;ZB[oo]=depth;MC[oo]=255;
        }
      }
      // beacon of light above distant shards
      if(em&&depth>25&&S.playing){
        const col=Math.round(sc);
        if(col>=0&&col<cols){
          const k=fin(gemC[0]*.45,gemC[1]*.45,gemC[2]*.45);
          for(let row=Math.min(rows-1,r0-1);row>=0;row--){const oo=row*cols+col;if(row%3||ZB[oo]<=depth)continue;CH[oo]=39;CK[oo]=k;ZB[oo]=depth;MC[oo]=255}
        }
      }
    }
  }
  // ---- reflections: open water mirrors whatever stands beyond it (screen space, with a ripple wobble) ----
  {
    const rk=.34+.3*nightK;
    for(let c=0;c<cols;c++){
      let rs=-1;
      for(let r=0;r<rows;r++){
        const o=r*cols+c;
        if(MC[o]!==WATER){rs=-1;continue}
        if(rs<0)rs=r;
        if(!RF[o])continue;
        const sr=2*rs-r-1;if(sr<0)continue;
        const sc2=Math.max(0,Math.min(cols-1,c+Math.round(Math.sin(r*1.7+T*.005)*1.2))),so=sr*cols+sc2;
        const w=rk*Math.max(.3,1-(r-rs)/(rows*.5)),k0=CK[o],k1=CK[so],b0=CKB[o],b1=CKB[so];
        CK[o]=q5(lerp(kr(k0),kr(k1),w),lerp(kg(k0),kg(k1),w),lerp(kb(k0),kb(k1),w));
        CKB[o]=q5(lerp(kr(b0),kr(b1),w*.8),lerp(kg(b0),kg(b1),w*.8),lerp(kb(b0),kb(b1),w*.8));
        if(CH[so]===35&&nightK>.35&&(r&1))CH[o]=124;   // lit windows streak across the water at night
      }
    }
  }
  // ---- outlines: rim-light silhouettes, slant glyphs along ridges ----
  if(SET.edges){
    for(let r=1;r<rows;r++)for(let c=0;c<cols;c++){const o=r*cols+c,m=MC[o];if(m>=254||m===WATER)continue;if(ZB[o-cols]>ZB[o]*1.5+12)ED[o]=1}
    const rim=LOOK===3?.62:1.3,add=LOOK===3?0:14;
    for(let r=1;r<rows;r++)for(let c=0;c<cols;c++){
      const o=r*cols+c;if(!ED[o])continue;
      const L1=c>0&&ED[o-1+cols],R1=c<cols-1&&ED[o+1+cols],LU=c>0&&ED[o-1-cols],RU=c<cols-1&&ED[o+1-cols];
      if(L1&&R1)CH[o]=94;else if(L1||RU)CH[o]=47;else if(LU||R1)CH[o]=92;
      const k=CK[o];CK[o]=q5(kr(k)*rim+add,kg(k)*rim+add,kb(k)*rim+add);
    }
  }
  }
  if(S.inside)renderInterior(T,E);
  weather(T,E,horizon);
  // ---- draw ----
  const top=E.top,bgc3=LOOK===3?PAPER:LOOK===2?[2,7,3]:[top[0]*.22,top[1]*.22,top[2]*.22];
  if(GL){
    if(GT){
      const up=(u,ty,a)=>{GL.activeTexture(GL.TEXTURE0+u);GL.texSubImage2D(GL.TEXTURE_2D,0,0,0,cols,rows,GL.RED_INTEGER,ty,a)};
      up(0,GL.UNSIGNED_BYTE,CH);up(1,GL.UNSIGNED_SHORT,CK);up(2,GL.UNSIGNED_SHORT,CKB);
      const fine=clamp((12-SET.fs)/9,0,1),t=TINTF[SET.tint];
      GL.uniform2f(GU.uCell,cw*dpr,chh*dpr);GL.uniform2f(GU.uOff,ox*dpr,oy*dpr);GL.uniform2f(GU.uGrid,cols,rows);GL.uniform1f(GU.uH,cv.height);
      GL.uniform3f(GU.uBg,bgc3[0]/255,bgc3[1]/255,bgc3[2]/255);GL.uniform3f(GU.uPaper,PAPER[0]/255,PAPER[1]/255,PAPER[2]/255);
      GL.uniform1f(GU.uT,t?t+fine*.14:0);GL.uniform1f(GU.uLook,LOOK);GL.uniform1f(GU.uGain,1+fine*.5);
      GL.drawArrays(GL.TRIANGLES,0,3);
    }
  }else if(ctx){
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.fillStyle=`rgb(${bgc3.map(v=>v|0).join(',')})`;ctx.fillRect(0,0,innerWidth,innerHeight);
    ctx.font=FONT(SET.fs);ctx.textBaseline='top';
    const tint=SET.tint>0;
    for(let r=0;r<rows;r++){
      let c=0;const base=r*cols,y=oy+r*chh;
      while(c<cols){
        const k=CK[base+c],kb2=CKB[base+c];let s='',c0=c;
        while(c<cols&&CK[base+c]===k&&CKB[base+c]===kb2){s+=String.fromCharCode(CH[base+c]);c++}
        if(tint){ctx.fillStyle=bgs(kb2);ctx.fillRect(ox+c0*cw,y,(c-c0)*cw+.6,chh+.6)}
        if(s.trim()){ctx.fillStyle=fgs(k);ctx.fillText(s,ox+c0*cw,y)}
      }
    }
  }
  hctx.setTransform(dpr,0,0,dpr,0,0);hctx.clearRect(0,0,innerWidth,innerHeight);hctx.font=FONT(HG.fs);hctx.textBaseline='top';
  hud(T);
}

