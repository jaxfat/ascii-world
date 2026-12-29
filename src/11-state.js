// ================= state =================
const DET=[0,9,7,5.6,4.6,3.8];   // X1 to X5: character size in pixels
const SET={look:1,tint:2,fs:matchMedia('(pointer:coarse)').matches?9:7,wx:0,real:false,sound:true,shadows:true,edges:true,objects:true,mobs:true,words:false};
const FOOT=2.9,CARH=2.1;
const S={px:180,py:300,pz:40,vz:0,a:.4,pitch:0,t:.4,fly:false,playing:false,tour:false,live:null,talk:null,way:null,race:null,aboard:null,chase:true,map:false,won:false,hearts:3,invuln:0,flash:0,wasNight:false,safe:false,sx:180,sy:300,charge:4,recoil:0,kills:0,inside:null,ride:null,spd:0,pcd:0,pflash:0,tcd:0,top:false,zoom:1,matter:0,maxH:3,upg:0,layer:0,exw:0};
S.px=CX+20;S.py=CY+165;S.a=-Math.PI/2;   // the Southbank Riverwalk, facing the skyline
let camZ=40,onGround=false;
const msgs=[];const msg=(t,ms=3000)=>{msgs.length=0;msgs.push({t,until:performance.now()+ms})};

