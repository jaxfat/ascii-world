const cv=$('cv'),hcv=$('hud'),hctx=hcv.getContext('2d');
// The scene goes out through WebGL: the glyph and colour of every character are uploaded as small textures and one
// shader draws the whole grid from a glyph atlas, so even 100,000+ characters cost almost nothing to put on screen.
let GL=null,ctx=null;
try{GL=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})}catch(e){}
if(!GL)ctx=cv.getContext('2d',{alpha:false});
let cols=0,rows=0,cw=0,chh=0,dpr=1,ox=0,oy=0,CH,CK,CKB,ZB,MC,ED,RF,ybuf,spc,GU=null,GT=null;
const HG={cw:0,chh:0,cols:0,rows:0,ox:0,oy:0,fs:13};
const FONT=s=>`700 ${s}px "IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace`;
function initGL(){
  const sh=(t,src)=>{const o=GL.createShader(t);GL.shaderSource(o,src);GL.compileShader(o);if(!GL.getShaderParameter(o,GL.COMPILE_STATUS))throw new Error(GL.getShaderInfoLog(o));return o};
  const p=GL.createProgram();
  GL.attachShader(p,sh(GL.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}'));
  GL.attachShader(p,sh(GL.FRAGMENT_SHADER,`#version 300 es
precision highp float;precision highp int;precision highp usampler2D;
uniform usampler2D uC,uF,uB;uniform sampler2D uA;uniform vec2 uCell,uOff,uGrid,uPad;uniform vec3 uBg,uPaper;uniform float uT,uLook,uH,uGain;out vec4 o;
vec3 k(uint v){return vec3(float((v>>10)&31u),float((v>>5)&31u),float(v&31u))/31.;}
void main(){
  vec2 g=(vec2(gl_FragCoord.x,uH-gl_FragCoord.y)-uOff)/uCell;ivec2 c=ivec2(floor(g));
  if(g.x<0.||g.y<0.||g.x>=uGrid.x||g.y>=uGrid.y){o=vec4(uBg,1.);return;}
  uint ch=texelFetch(uC,c,0).r;vec3 f=k(texelFetch(uF,c,0).r),b=k(texelFetch(uB,c,0).r);
  vec2 q=clamp(fract(g),uPad,1.-uPad);
  float a=min(1.,texture(uA,(vec2(float(ch&15u),float(ch>>4u))+q)/vec2(16.,8.)).r*uGain);
  vec3 bg=uLook>2.5?mix(uPaper,min(vec3(1.),b*1.7),uT*.5):(uT>0.?b*uT:uBg);
  o=vec4(mix(bg,f,a),1.);
}`));
  GL.linkProgram(p);if(!GL.getProgramParameter(p,GL.LINK_STATUS))throw new Error(GL.getProgramInfoLog(p));
  GL.useProgram(p);GU={};for(const n of ['uC','uF','uB','uA','uCell','uOff','uGrid','uPad','uBg','uPaper','uT','uLook','uH','uGain'])GU[n]=GL.getUniformLocation(p,n);
  GL.bindVertexArray(GL.createVertexArray());GT=null;
}
if(GL){try{initGL()}catch(e){console.warn('WebGL output unavailable',e);GU=null}}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();GT=null});
cv.addEventListener('webglcontextrestored',()=>{try{initGL();resize()}catch(e){}});
function atlas(){
  const px=cw*dpr,py=chh*dpr,k=py<14?2:1,aw=Math.ceil(px*k),ah=Math.ceil(py*k),c=document.createElement('canvas');c.width=aw*16;c.height=ah*8;
  const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.fillStyle='#fff';x.textBaseline='top';
  for(let i=33;i<127;i++){x.save();x.beginPath();x.rect((i&15)*aw,(i>>4)*ah,aw,ah);x.clip();x.setTransform(aw/cw,0,0,ah/chh,(i&15)*aw,(i>>4)*ah);x.font=FONT(SET.fs);x.fillText(String.fromCharCode(i),0,0);x.restore()}
  return {c,aw,ah};
}
function resize(){
  dpr=Math.min(2,window.devicePixelRatio||1);
  const W=innerWidth,Hh=innerHeight;
  cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr);hcv.width=cv.width;hcv.height=cv.height;hctx.setTransform(dpr,0,0,dpr,0,0);
  hctx.font=FONT(100);const adv=hctx.measureText('M').width/100;
  cw=SET.fs*adv;chh=SET.fs*1.12;if(!GL)chh=Math.max(1,Math.round(chh));
  cols=Math.max(20,Math.floor(W/cw));rows=Math.max(10,Math.floor(Hh/chh));
  ox=(W-cols*cw)/2;oy=(Hh-rows*chh)/2;
  HG.fs=W<700?11:13;HG.cw=HG.fs*adv;HG.chh=Math.round(HG.fs*1.2);HG.cols=Math.floor(W/HG.cw);HG.rows=Math.floor(Hh/HG.chh);HG.ox=(W-HG.cols*HG.cw)/2;HG.oy=(Hh-HG.rows*HG.chh)/2;
  const n=cols*rows;
  CH=new Uint8Array(n);CK=new Uint16Array(n);CKB=new Uint16Array(n);ZB=new Float32Array(n);MC=new Uint8Array(n);ED=new Uint8Array(n);RF=new Uint8Array(n);
  ybuf=new Int32Array(cols);spc=new Float32Array(cols);
  if(GL){
    if(GT)for(const t of GT)GL.deleteTexture(t);
    const A=atlas(),mk=(u,f)=>{const t=GL.createTexture();GL.activeTexture(GL.TEXTURE0+u);GL.bindTexture(GL.TEXTURE_2D,t);for(const [a,b] of [[GL.TEXTURE_MIN_FILTER,f],[GL.TEXTURE_MAG_FILTER,f],[GL.TEXTURE_WRAP_S,GL.CLAMP_TO_EDGE],[GL.TEXTURE_WRAP_T,GL.CLAMP_TO_EDGE]])GL.texParameteri(GL.TEXTURE_2D,a,b);return t};
    GL.pixelStorei(GL.UNPACK_ALIGNMENT,1);
    GT=[mk(0,GL.NEAREST)];GL.texStorage2D(GL.TEXTURE_2D,1,GL.R8UI,cols,rows);GT.push(mk(1,GL.NEAREST));GL.texStorage2D(GL.TEXTURE_2D,1,GL.R16UI,cols,rows);
    GT.push(mk(2,GL.NEAREST));GL.texStorage2D(GL.TEXTURE_2D,1,GL.R16UI,cols,rows);GT.push(mk(3,GL.LINEAR));GL.texImage2D(GL.TEXTURE_2D,0,GL.R8,GL.RED,GL.UNSIGNED_BYTE,A.c);
    GL.uniform1i(GU.uC,0);GL.uniform1i(GU.uF,1);GL.uniform1i(GU.uB,2);GL.uniform1i(GU.uA,3);GL.uniform2f(GU.uPad,.5/A.aw,.5/A.ah);
    GL.viewport(0,0,cv.width,cv.height);
  }
}

