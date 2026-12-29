// ================= minimap =================
// the whole world (or the whole hollow earth) at about 107 x 213 cells per character, built the first time it is shown
const MW=48,MH=24,MSX=N/MW,MSY=N/MH,MAPS=[];
const MAPGL={[WATER]:['~',[60,130,220]],[SAND]:['.',[236,214,160]],[GRASS]:[',',[110,190,80]],[FLOWER]:[',',[230,120,170]],
  [FOREST]:['&',[40,140,64]],[DUNE]:[':',[226,172,96]],[ROCK]:['^',[170,156,142]],[SNOW]:['A',[244,248,255]],
  [BLDG]:['#',[206,210,222]],[ROAD]:['+',[130,130,140]],[PLAZA]:['#',[206,210,222]],[PAD]:['=',[232,196,60]],
  [CRYST]:['*',[170,230,255]],[FUNG]:['T',[220,90,255]],[PRISM]:['%',[255,120,200]],[MOSS]:['"',[70,200,140]],[BASALT]:['^',[150,110,130]]};
function mapFor(L){
  if(MAPS[L])return MAPS[L];
  const G=[],C=[];
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
    cellInfo((x*MSX+MSX/2)|0,(y*MSY+MSY/2)|0,L);let g=MAPGL[_M];
    if(_M===WATER&&(L||_X>.35))g=['~',L?[90,240,200]:LAKE[_T]];
    G.push(g[0]);C.push(`rgb(${g[1].map(v=>v|0).join(',')})`);
  }
  return MAPS[L]={G,C};
}

