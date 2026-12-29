// ================= top-down view: the same world as a lit ASCII map, north up =================
const TOPG=[126,46,34,38,94,42,42,126,35,46,58,61,42,111,37,34,94];
const TOPS=['A','@','Y','o','n','*','v','%','*','.','=','+','>','O','^','@','.','+','i','i','','^','T','n','|','@','','Y','!'];
const TOPC={[PINE]:[60,170,80],[OAK]:[90,190,80],[CACT]:[80,170,90],[BOULD]:[170,160,150],[STONE]:[150,230,255],[BIRD]:[40,40,50],
  [SHADE]:[255,60,40],[BOLT]:[255,244,180],[SPARK]:[255,190,90],[PLANE]:[235,235,245],[SHIP]:[150,255,230],[ROCKET]:[240,240,240],
  [LAMP]:[255,236,170],[DOOR]:[230,180,110],[SPIRE]:[255,60,50],[CRYSTAL]:[190,240,255],[MUSH]:[230,110,255],[CAVE]:[255,90,60],[SHAFT]:[255,240,170],[PALM]:[110,200,90],[SIGNAL]:[255,190,60]};
function renderTop(T,E){
  const sc=S.zoom,asp=chh/cw*sc,amb=E.amb,Lx=E.lx,Ly=E.ly,Lz=E.lz,lk=E.lk,sun=E.sun,AC=E.ac,nightK=1-E.day,hor=E.hor;
  const inC2=!S.layer&&Math.hypot(wd(S.px-CX),wd(S.py-CY))<CR+400;
  const fogC=(r,g,b,dd)=>{const f=Math.min(1,Math.max(0,(dd-120)/260));return fin(lerp(r,hor[0],f),lerp(g,hor[1],f),lerp(b,hor[2],f))};
  for(let r=0;r<rows;r++){
    const wy=S.py+(r-rows/2+.5)*asp;
    for(let c=0;c<cols;c++){
      const wx=S.px+(c-cols/2+.5)*sc,ix=Math.floor(wx)&MASK,iy=Math.floor(wy)&MASK,i=iy*Q+ix,m=M[i],o=r*cols+c;
      const shd=SET.shadows?.3+.7*SH[i]/255:1;
      let cr=COL[i*3],cg=COL[i*3+1],cb=COL[i*3+2],code=TOPG[m],l,sl=0;
      if(m===WATER){
        const w=Math.sin(ix*.7+T*.0045+Math.sin(iy*.5+T*.0015))*.5+.5;l=amb+(.3+.5*Lz)*lk*shd;
        code=WG[Math.min(WG.length-1,1+(w*(WG.length-1))|0)];
        const ds=DSH[i];
        if(ds<16){const wv=Math.sin(ds*.5+T*.0024+hash(ix>>3,iy>>3)*2.4);
          let fo=wv>.8?(wv-.8)*5*(1-ds/16):0;if(ds<=1)fo=Math.max(fo,.45+.25*Math.sin(T*.0024+ix*.3));
          if(fo>0){code=fo>.5?61:126;cr=lerp(cr,236,fo);cg=lerp(cg,244,fo);cb=lerp(cb,250,fo)}}
      }else{
        const d=Math.max(0,NX[i]*Lx+NY[i]*Ly+NZ[i]*Lz)*lk*shd;l=amb*AO[i]+d+R[i]/HMAX*.18;
        sl=m>=ROAD&&m<=PAD?nightK*.6:0;
        if(m===BLDG){
          // roofs: brighter the taller the tower; outlined walls; a few lit skylights at night
          const B=BID[i],ed=BID[i+1&(NN-1)]!==B||BID[(i-1+NN)&(NN-1)]!==B,ev=BID[(i+Q)&(NN-1)]!==B||BID[(i-Q+NN)&(NN-1)]!==B;
          l=amb+.55*lk+Math.min(.6,(R[i]-CITYZ)/300);code=ed?124:ev?45:35;
          if(!ed&&!ev&&nightK>.35&&hash(ix*3,iy*5)>.9){code=43;cr=255;cg=200;cb=110;l=1.1}
        }else if(m===FOREST)code=hash(ix,iy)>.5?38:37;
        else if(m===GRASS)code=hash(ix,iy)>.7?39:hash(ix,iy)>.35?44:34;
        else if(m===ROCK){const sn=NX[i]-NY[i];code=sn>.25?47:sn<-.25?92:94}
      }
      if(m===WATER&&inC2&&deckAt(wx,wy)>-1e8){code=61;cr=_bg.c[0];cg=_bg.c[1];cb=_bg.c[2]}
      if(SET.words&&code!==61&&code!==126&&code!==43&&code!==124&&code!==45)code=wordAt(m,c,r,l>.6);
      const k=fogC(cr*(l*AC[0]+sl*1.15),cg*(l*AC[1]+sl*.95),cb*(l*AC[2]+sl*.65),Math.hypot((c-cols/2)*sc,(r-rows/2)*asp));
      CH[o]=code;CK[o]=k;CKB[o]=k;ZB[o]=1e9;MC[o]=254;
    }
  }
  // everything that moves or stands, as a single glyph
  const put1=(x,y,ch,col,z)=>{const c=Math.round(wd(x-S.px)/sc+cols/2-.5),r=Math.round(wd(y-S.py)/asp+rows/2-.5);
    if(c<0||c>=cols||r<0||r>=rows)return;const o=r*cols+c;if(ZB[o]<-z)return;
    CH[o]=ch.charCodeAt(0);CK[o]=fin(col[0],col[1],col[2]);ZB[o]=-z};
  const lit=amb*1.3+.6*lk;
  for(const o of nearSprites().concat(MOBS,BOLTS,S.layer?[]:FX)){
    if(o===S.ride||(o.t===GEM&&o.got)||o.t===SIGN||o.t===TAG)continue;
    let ch=TOPS[o.t],col=TOPC[o.t]||[200,200,200];
    if(o.t===GEM)col=hue((T*.00015+o.k*.083)%1);
    else if(o.t===PORTAL){col=hue((T*.00025+o.k*.21)%1);ch="*o@O0"[((T/110|0)+o.k)%5]}
    else if(o.c)col=[o.c[0]*lit,o.c[1]*lit,o.c[2]*lit];
    else if(o.col)col=o.col;
    else if(o.t<=STONE)col=[col[0]*lit,col[1]*lit,col[2]*lit];
    if(o.t===PLANE)ch=['>','v','<','^'][((Math.round(wrapA(o.ang)/(Math.PI/2))%4)+4)%4];
    if(o.t===SHADE&&o.dying)ch="%#@&*+="[(T/60|0)%7];
    else if(SET.words&&ch)ch=WORDS[o.t][0];
    put1(o.x,o.y,ch,col,o.z);
  }
  // you
  const pc=Math.round(cols/2-.5),pr=Math.round(rows/2-.5);
  const ar=['>','v','<','^'][((Math.round(wrapA(S.a)/(Math.PI/2))%4)+4)%4];
  const me=S.ride?(S.ride.fly?'+':'='):'@';
  CH[pr*cols+pc]=me.charCodeAt(0);CK[pr*cols+pc]=q5(255,255,255);
  const ac=pc+Math.round(Math.cos(S.a)),arw=pr+Math.round(Math.sin(S.a));
  if(ac>=0&&ac<cols&&arw>=0&&arw<rows){CH[arw*cols+ac]=ar.charCodeAt(0);CK[arw*cols+ac]=q5(255,236,120)}
}

