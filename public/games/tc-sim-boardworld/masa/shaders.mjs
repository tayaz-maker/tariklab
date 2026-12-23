/** Shader pieces shared by the table's materials. */
export const NOISE = `
float bwHash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float bwNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(bwHash(i),bwHash(i+vec2(1.,0.)),f.x),mix(bwHash(i+vec2(0.,1.)),bwHash(i+vec2(1.,1.)),f.x),f.y);}
float bwCloud(vec2 p,float t){vec2 q=p*.0068+vec2(t*.010,t*.004);return smoothstep(.46,.78,bwNoise(q)*.62+bwNoise(q*2.3+7.)*.38);}
`;
const COMMON = `
uniform sampler2D uBake;uniform vec2 uSize;uniform float uTime,uNight,uLit,uCloud,uWind;uniform float uHere,uSel,uHover,uPulse;
${NOISE}
`;
/** Lifts instanced or plain geometry with the tile it stands on. */
const LIFTED = `
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition.y += uLift[int(bwTile + .5)];
vWorld = mvPosition.xyz;
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;
`;
/** Adds our varyings, tile lift, colour and night-light code to a stock lit material. */
export function patch(material, uniforms, { tile = "aTile", attributes = "", varyings = "", vertex = "", color = "", emissive = "", key }) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${attributes}\nuniform float uLift[20];varying vec3 vWorld;varying vec3 vFace;${varyings}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\nfloat bwTile=${tile};vFace=normal;${vertex}`)
      .replace("#include <project_vertex>", LIFTED);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${COMMON}\nvarying vec3 vWorld;varying vec3 vFace;${varyings}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\nvec2 bwUv=vWorld.xz/uSize+.5;${color}\ndiffuseColor.rgb*=1.-bwCloud(vWorld.xz,uTime*uWind)*uCloud*.34*(1.-uNight*.7);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${emissive}`);
  };
  material.customProgramCacheKey = () => `bw-${key}`;
  return material;
}

export const GROUND = {
  attributes: "attribute float aTile;",
  varyings: "varying float vTile;",
  vertex: "vTile=aTile;",
  color: `
vec3 bk=texture2D(uBake,bwUv).rgb;
float up=smoothstep(.55,.95,vFace.y);
float town=smoothstep(.10,.62,bk.g);
vec3 field=mix(vec3(.30,.43,.20),vec3(.44,.50,.25),bwNoise(vWorld.xz*.045));
vec3 meadow=mix(diffuseColor.rgb,field,(1.-town)*.72*step(.5,vTile))*(.90+.16*bwNoise(vWorld.xz*.22)+.10*bwNoise(vWorld.xz*1.3));
vec3 paved=mix(diffuseColor.rgb,vec3(.74,.69,.60),.62)*(.97+.06*bwNoise(vWorld.xz*2.1));
vec3 groundTop=mix(meadow,paved,town*step(.5,vTile));
groundTop*=1.-bk.r*.42;
float layer=step(.5,fract(vWorld.y*.62));
vec3 groundSide=mix(diffuseColor.rgb*vec3(.60,.56,.50),diffuseColor.rgb*vec3(.80,.75,.66),layer);
diffuseColor.rgb=mix(groundSide,groundTop,up);
float isSel=step(.5,uSel)*(1.-step(.5,abs(vTile-uSel))),isHere=step(.5,uHere)*(1.-step(.5,abs(vTile-uHere))),isHover=step(.5,uHover)*(1.-step(.5,abs(vTile-uHover)));
float rim=smoothstep(.12,.4,vFace.y)*(1.-smoothstep(.90,.985,vFace.y));
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.10+vec3(.03),max(isSel,isHover)*up);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.98,.92),rim*max(isSel,isHover*.6));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.52,.04),rim*isHere);
`,
  emissive: `
vec3 bkE=texture2D(uBake,bwUv).rgb;
totalEmissiveRadiance+=vec3(1.,.60,.26)*bkE.g*bkE.g*uNight*(.10+uLit*.42)*smoothstep(.5,.95,vFace.y);
totalEmissiveRadiance+=vec3(1.,.50,.04)*rim*isHere*(.22+.30*uPulse+uNight*.45)+vec3(.9,.95,1.)*rim*isSel*(.10+uNight*.35);
`,
  key: "ground",
};
/** Woven green cloth: lawns, woods, graveyards and reeds each get their own grain. */
export const GREENS = {
  tile: "aGreen.x", attributes: "attribute vec2 aGreen;", varyings: "varying float vKind;", vertex: "vKind=aGreen.y;",
  color: `
vec3 bk=texture2D(uBake,bwUv).rgb;
float coarse=bwNoise(vWorld.xz*.55),fine=bwNoise(vWorld.xz*2.6);
float woods=step(.5,vKind)*(1.-step(1.5,vKind)),reeds=step(2.5,vKind);
diffuseColor.rgb*=mix(.90+.16*coarse+.06*fine,.72+.30*coarse+.20*fine,woods);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,vec3(.42,.52,.44),smoothstep(.45,.62,bwNoise(vWorld.xz*vec2(.35,.9)))),reeds);
diffuseColor.rgb*=1.-bk.r*.30;
`,
  key: "greens",
};
export const HOUSES = {
  tile: "aInfo.x",
  attributes: "attribute vec4 aInfo;attribute vec3 aRoof;",
  varyings: "varying vec4 vInfo;varying vec3 vRoof;varying vec3 vLocal;varying float vHigh;",
  vertex: "vInfo=aInfo;vRoof=aRoof;vec3 bwS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vLocal=position*bwS;vHigh=bwS.y;",
  color: `
float roofTop=step(.5,vFace.y);
float along=abs(vFace.x)>.5?vLocal.z:vLocal.x;
bool office=vInfo.y>1.5&&vInfo.y<2.5;bool shed=vInfo.y>2.5&&vInfo.y<3.5;
vec2 pitch=office?vec2(.52,.62):vec2(.70,.78);
vec2 g=vec2(along/pitch.x+.5,(vLocal.y-.16)/pitch.y);
vec2 cell=floor(g),f=fract(g);
float sharp=1.-smoothstep(.30,.95,max(fwidth(g.x),fwidth(g.y)));
float pane=office?step(.10,f.x)*step(f.x,.90)*step(.16,f.y)*step(f.y,.86):step(.27,f.x)*step(f.x,.73)*step(.26,f.y)*step(f.y,.80);
float inside=(1.-roofTop)*step(0.,g.y)*step(vLocal.y,vHigh-.12)*(shed?.35:1.);
float cover=office?.56:.25;
float glass=inside*mix(cover,pane,sharp);
vec3 wall=diffuseColor.rgb*(1.-.22*smoothstep(1.1,0.,vLocal.y));
vec3 dayGlass=office?vec3(.24,.38,.47):vec3(.25,.30,.33);
diffuseColor.rgb=mix(mix(wall,dayGlass,glass*(office?.78:.62)),vRoof,roofTop);
`,
  emissive: `
float r1=bwHash(cell+vInfo.z*vec2(17.3,9.1)+(abs(vFace.x)>.5?3.7:0.)+vFace.x+vFace.z*2.);
float on=mix(uLit*.9,step(r1,uLit*(office?.7:1.)),sharp);
vec3 lamp=mix(vec3(1.,.70,.34),vec3(1.,.86,.62),step(.72,fract(r1*7.)));
totalEmissiveRadiance+=lamp*glass*on*uNight*(vInfo.x<.5?.35:1.25);
`,
  key: "houses",
};
export const ROOFS = {
  tile: "aInfo.x", attributes: "attribute vec4 aInfo;", varyings: "varying vec4 vInfo;", vertex: "vInfo=aInfo;",
  color: "diffuseColor.rgb*=.94+.12*bwNoise(vWorld.xz*3.+vWorld.y*5.);", key: "roofs",
};
export const MODELS = {
  tile: "aExtra.x", attributes: "attribute vec2 aExtra;", varyings: "varying float vGlow;", vertex: "vGlow=aExtra.y;",
  emissive: "totalEmissiveRadiance+=diffuseColor.rgb*vGlow*uNight*vec3(1.,.80,.52)*.62;", key: "models",
};
export const LEAVES = {
  tile: "aInfo.x", attributes: "attribute vec4 aInfo;",
  color: "diffuseColor.rgb*=.80+.34*smoothstep(-.6,.9,vFace.y);", key: "leaves",
};
export const STREETS = {
  attributes: "attribute float aTile;attribute vec3 aRoad;", varyings: "varying vec3 vRoad;", vertex: "vRoad=aRoad;",
  color: `
float edge=abs(vRoad.x);
float street=1.-step(.5,vRoad.z),avenue=step(.5,vRoad.z)*(1.-step(1.5,vRoad.z)),rail=step(1.5,vRoad.z)*(1.-step(2.5,vRoad.z)),river=step(2.5,vRoad.z)*(1.-step(3.5,vRoad.z)),runway=step(3.5,vRoad.z);
float far=1.-smoothstep(.25,.9,fwidth(vRoad.y*.32));
float dash=step(.55,fract(vRoad.y*.32))*(1.-smoothstep(.05,.10,edge))*far;
vec3 tar=mix(diffuseColor.rgb,vec3(.93,.90,.82),street*.42);
tar=mix(tar,vec3(.90,.62,.26),avenue*.30);
tar=mix(tar,vec3(.90,.85,.72),smoothstep(.80,.96,edge)*(street+avenue));
tar=mix(tar,vec3(.98,.95,.84),dash*avenue);
float sleeper=step(.5,fract(vRoad.y*1.9)),steel=smoothstep(.40,.48,edge)*(1.-smoothstep(.60,.68,edge));
vec3 track=mix(mix(vec3(.40,.35,.30),vec3(.56,.51,.45),sleeper*(1.-smoothstep(.3,.9,fwidth(vRoad.y*1.9)))),vec3(.80,.82,.82),steel);
tar=mix(tar,track,rail);
tar=mix(tar,mix(vec3(.18,.42,.47),vec3(.36,.60,.60),smoothstep(.45,1.,edge)),river);
vec3 strip=mix(vec3(.30,.32,.33),vec3(.95,.95,.92),max(step(.5,fract(vRoad.y*.24))*(1.-smoothstep(.06,.12,edge)),smoothstep(.86,.90,edge)*(1.-smoothstep(.95,.99,edge))));
tar=mix(tar,strip,runway);
diffuseColor.rgb=tar*(1.-texture2D(uBake,bwUv).r*.25*(street+avenue));
`,
  emissive: "float lampAt=abs(fract(vRoad.y*.21)-.5)*2.;totalEmissiveRadiance+=vec3(1.,.66,.30)*uNight*(street*.55+avenue)*(.05+.75*exp(-(1.-lampAt)*(1.-lampAt)*26.)*(1.-edge*.4))*(.35+uLit)+vec3(.45,.7,1.)*runway*uNight*step(.8,edge)*step(.7,fract(vRoad.y*.5))*.9;",
  key: "streets",
};
export const FRAME = {
  tile: "0.",
  color: `
vec2 half2=uSize*.5;vec2 q=abs(vWorld.xz)-half2;float d=max(q.x,q.y);bool side=q.x>q.y;
float run=side?vWorld.z:vWorld.x,across=side?vWorld.x:vWorld.z;
float grain=bwNoise(vec2(run*.035,across*1.15))*.6+bwNoise(vec2(run*.10,across*3.6))*.4;
float ring=.5+.5*sin((across+grain*7.)*1.6);
vec3 wood=mix(vec3(.115,.052,.026),vec3(.285,.142,.070),grain*.75+ring*.22);
float top=step(.8,vFace.y);
float band=(d-15.)/3.3;float cellAt=abs(fract(run*.115)-.5)*2.;
float gem=step(cellAt+abs(band),.80);float gemIn=step(cellAt+abs(band),.42);
float lines=step(abs(abs(d-15.)-4.6),.28);
vec3 pearl=mix(vec3(.80,.76,.66),vec3(.70,.80,.80),bwNoise(vec2(run*.5,across*.8)));
wood=mix(wood,pearl,top*max(lines,gem*(1.-gemIn)));
wood=mix(wood,vec3(.36,.10,.07),top*gemIn);
diffuseColor.rgb=wood;
`,
  key: "frame",
};
export const FELT = {
  tile: "0.",
  color: `
vec2 fp=vWorld.xz;float weave=bwNoise(fp*vec2(1.9,.55))*.5+bwNoise(fp*vec2(.5,1.7)+9.)*.5;
float wear=bwNoise(fp*.012)*.5+bwNoise(fp*.05)*.5;
diffuseColor.rgb*=.78+.34*weave;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.28,wear*.5);
`,
  key: "felt",
};
export const WATER_VERTEX = `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;}`;
export const WATER_FRAGMENT = `
#include <common>
uniform vec3 uDeep,uShallow,uSkyTint,uSunTint,uSunDir;${COMMON}
varying vec3 vW;
vec2 slope(vec2 p){float e=.35,a=bwNoise(p),b=bwNoise(p+vec2(e,0.)),c=bwNoise(p+vec2(0.,e));return vec2(b-a,c-a)/e;}
void main(){
 vec2 uv=vW.xz/uSize+.5;vec3 bk=texture2D(uBake,uv).rgb;float shore=bk.b,t=uTime*uWind;vec2 p=vW.xz;
 float near=1.-smoothstep(260.,900.,distance(cameraPosition,vW));
 vec2 s=slope(p*.42+vec2(t*.20,t*.12))*.55+slope(p*1.25-vec2(t*.31,-t*.17))*.42*near+slope(p*.09+t*.02)*.5;
 vec3 n=normalize(vec3(-s.x*(.20+.10*uWind),1.,-s.y*(.20+.10*uWind))),v=normalize(cameraPosition-vW);
 float fres=pow(1.-max(dot(n,v),0.),3.);
 vec3 col=mix(uDeep,uShallow,smoothstep(.16,.80,shore)*.92);
 col*=.93+.14*bwNoise(p*.035+t*.01);
 col=mix(col,uSkyTint,fres*.62+.04);
 vec3 h=normalize(uSunDir+v);float glint=pow(max(dot(n,h),0.),220.)*1.7+pow(max(dot(n,h),0.),34.)*.10;
 col+=uSunTint*glint*(1.-uCloud*.75);
 float lap=shore+(bwNoise(p*.8+vec2(t*.25,-t*.1))-.5)*.13+sin(t*.8+p.x*.10+p.y*.07)*.018;
 float foam=smoothstep(.47,.53,lap)*(1.-smoothstep(.60,.72,lap))*.55+smoothstep(.70,.80,lap)*.22;
 col=mix(col,vec3(.90,.95,.93)*(1.-uNight*.86),foam*.55*(1.-uNight*.55));
 // Shore lights smear toward the viewer, broken up by the ripples.
 float glow=0.;for(int i=1;i<5;i++)glow+=texture2D(uBake,uv-vec2(0.,float(i)*.0055)).g*(1.-float(i)*.21);
 float streak=smoothstep(.50,.92,bwNoise(vec2(p.x*1.5+s.x*.9,p.y*.16+t*.35)));
 col+=vec3(1.,.62,.26)*min(1.1,glow)*(.04+streak*.42)*uNight*(.10+uLit*.62)*near;
 col*=1.-bwCloud(p,t)*uCloud*.24*(1.-uNight);
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
