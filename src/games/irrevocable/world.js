// Dünya: arazi, yol, gökyüzü, ışık, hava, sahne ve kamera.
import * as T from 'three';
import {T as cevir} from './dil.js';
const sonYazisi=T=>T('YOL BURADA / BİTİYOR').replace(' / ','\n');
import {PROPS,P,M,boz,vmat,mat,mesh,box,cyl,sph,cone,ico,kule,pencereDoku,yazi,yapKaravan,yapInsan,yapKopek,yapHayvan,yapArac} from './models.js';
import {HAYVAN,HAZARD} from './data.js';
import {pikselHatti} from './piksel.js';
import {ANIT} from './ek-anit.js';import {yapAmhane} from './amhane.js';import {YAPI,YOLB,UZAK,PANO,TOZ} from './yol.js';
const lerp=(a,b,t)=>a+(b-a)*t,sat=t=>Math.max(0,Math.min(1,t)),ss=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
const h2=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(h2(i,j),h2(i+1,j),u),lerp(h2(i,j+1),h2(i+1,j+1),u),v)*2-1};
const fbm=(x,y,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
const rdg=(x,y)=>{let s=0,a=.55,w=1;for(let i=0;i<5;i++){let n=1-Math.abs(vn(x,y));n*=n*w;w=sat(n*1.6);s+=a*n;x=x*2.07+31;y=y*2.07+7;a*=.5}return s};

// yer: yakın/uzak zemin rengi; tepe: [genlik, ölçek]; dag: [genlik, ölçek, başlangıç]; kar: kar çizgisi
const B={
 metropol:{yer:[0x86a556,0x6f8f4e],kaya:0x9a978c,tepe:[2,90],sirt:.03,prop:[['agac',7,14,40,.8,1.2,0x7fa04f],['cali',6,8,40,.8,1.3,0x6f8a4a],['ot',12,6,20,.6,1,0x9ab55c]],kule:1},
 orman:{yer:[0x7f9a4c,0x55753f],kaya:0x7d7a70,tepe:[16,120],dag:[34,260,150],sirt:.06,prop:[['cicek',26,6,34,.7,1.3,0xf2d14a],['agac',34,15,130,.9,1.9,0x6f9a45],['agac',12,14,100,.8,1.5,0x9fae4c],['cam',12,22,150,1,1.8],['cali',10,7,40,.7,1.4,0x68873f],['ot',26,6,24,.7,1.3,0x93a854],['kaya',3,9,60,.5,1.4,0x8a867b]]},
 sekoya:{yer:[0x5f7340,0x46613a],kaya:0x6b675d,tepe:[18,110],dag:[34,240,130],sirt:.08,pus:.4,prop:[['sekoya',15,17,130,.75,1.25],['cam',16,15,120,.7,1.3],['cali',26,7,40,.8,1.7,0x4f7a40],['ot',20,6,22,.7,1.2,0x6b8c45]]},
 bozkir:{ray:1,yer:[0xc9a552,0xb99650],kaya:0x9a8560,tepe:[5,170],sirt:.03,direk:1,prop:[['cicek',26,6,34,.7,1.3,0xf6efd8],['ot',70,6,60,.9,1.7,0xd9b75e],['cali',9,10,90,.7,1.3,0x8f8a4a],['agac',2,40,150,1,1.6,0x74884a],['cit',4,15,17,1,1],['kaya',2,10,60,.4,.9,0xa89468]]},
 col:{ray:1,yer:[0xd6a26a,0xc98e58],kaya:0xa9603c,tepe:[7,120],dag:[36,210,150],sirt:.07,direk:1,prop:[['kaktus',9,13,110,.8,1.6],['joshua',5,16,110,.9,1.5],['cali',26,7,80,.5,1.1,0x9a9a5c],['agave',14,7,40,.8,1.4],['ot',16,6,30,.6,1,0xd2bd78],['kaya',6,9,80,.5,1.9,0xc07a4e]]},
 mesa:{ray:1,yer:[0xc9713f,0xb95d35],kaya:0x9c4426,tepe:[6,140],dag:[26,260,190],sirt:.06,prop:[['mesa',.8,170,400,.6,1.3],['cali',30,7,90,.5,1.1,0x8d9460],['ot',22,6,40,.6,1.1,0xd8ae68],['kaya2',9,9,110,.6,2.4,0xc0683c]]},
 dag:{yer:[0x86a052,0x5c7a45],kaya:0x7f8286,kar:34,tepe:[13,110],dag:[82,190,125],sirt:.13,gol:1,prop:[['cicek',26,6,34,.7,1.3,0xf4f1ff],['cam',40,15,130,.9,2],['cam',10,14,80,.6,1.1],['ot',26,6,26,.7,1.2,0x9db45c],['kaya',7,8,70,.5,1.9,0x8d9094],['cali',8,7,40,.7,1.2,0x7c9148]]},
 tayga:{yer:[0x7b8a4e,0x5b7048],kaya:0x74776f,kar:36,tepe:[14,150],dag:[46,260,170],sirt:.07,gol:1,prop:[['cam',62,14,150,.7,1.7],['hus',12,14,60,.9,1.4,0xb9b44e],['ot',22,6,26,.7,1.1,0xa3a65a],['kaya',3,9,50,.5,1.2,0x85887f]]},
 tundra:{yer:[0xa9743f,0x8c7a48],kaya:0x7a7c80,kar:26,tepe:[10,150],dag:[78,230,150],sirt:.12,gol:1,prop:[['cicek',26,6,34,.7,1.3,0xc98ae0],['cam',7,16,110,.4,.8],['cali',38,7,80,.5,1.1,0xb1552f],['ot',38,6,50,.6,1.1,0xc99a4c],['kaya',8,8,80,.5,1.7,0x8f9195]]},
 kiyi:{yer:[0xb09a5c,0x8d8a4f],kaya:0x8a7358,tepe:[4,80],deniz:1,sirt:0,prop:[['cali',24,7,26,.6,1.2,0x7f8f4c],['ot',44,6,26,.7,1.3,0xc9b163],['agave',8,7,24,.8,1.4],['kaya',9,14,44,.6,2.4,0x8d7a62],['cam',3,14,25,.7,1.2]]},
 kiyisoguk:{yer:[0x7e8f57,0x66794d],kaya:0x6d7176,tepe:[4,80],deniz:1,karsi:1,kar:40,sirt:.13,prop:[['cam',20,13,30,.6,1.4],['ot',30,6,26,.7,1.2,0xa3a860],['kaya',9,14,44,.6,2.2,0x767a7e]]},
 kiyitropik:{yer:[0xcdb077,0x9fae5a],kaya:0x8d7a5e,tepe:[2.5,80],deniz:1,plaj:1,sirt:0,prop:[['palmiye',10,12,30,.8,1.3],['palmiye2',7,13,32,.8,1.2],['muz',6,12,26,.8,1.4],['cali',16,8,28,.6,1.2,0x5f9348],['ot',16,6,24,.6,1,0xb9b45e]]},
 kiyicol:{yer:[0xcfa96c,0xc79a5e],kaya:0xb58a5c,tepe:[4,90],deniz:1,plaj:1,sirt:0,prop:[['ot',14,6,26,.6,1,0xd5bf80],['kaya',6,9,40,.6,1.6,0xbd9468],['palmiye',2,13,28,.8,1.1],['kaktus',2,12,26,.7,1.1]]},
 tropik:{yer:[0x6f9a45,0x4a7f3e],kaya:0x6f6a58,tepe:[16,120],dag:[38,230,130],sirt:.07,pus:.3,prop:[['palmiye',13,13,80,.9,1.6],['palmiye2',10,14,90,.9,1.5],['agac',26,16,130,1,2.1,0x4f8f3f],['muz',24,8,50,.9,1.7],['cali',30,7,50,.7,1.6,0x4f8c42],['ot',20,6,24,.7,1.2,0x79a84c]]},
 balmumu:{yer:[0x7fae52,0x5f9147],kaya:0x74765e,tepe:[24,130],dag:[62,230,130],sirt:.1,pus:.55,prop:[['cicek',26,6,34,.7,1.3,0xf08aa0],['balmumu',13,17,120,.8,1.35],['cali',12,8,70,.6,1.2,0x5f9148],['ot',34,6,40,.6,1.1,0x9cc062],['cit',4,14,16,1,1]]},
 kolonyal:{yer:[0xb4a06a,0x8a9455],kaya:0x8a7a62,tepe:[20,120],dag:[46,230,140],sirt:.11,ev:1,prop:[['agac',10,15,90,.7,1.3,0x6f9548],['agave',12,8,40,.8,1.5],['cali',16,8,50,.6,1.2,0x7d934f],['kaktus',3,14,60,.7,1.2],['ot',18,6,26,.6,1.1,0xc2b064]]},
 and:{yer:[0xb39a5a,0x9a8a55],kaya:0x7c706a,kar:40,tepe:[18,130],dag:[92,210,130],sirt:.14,prop:[['ot',64,6,70,.7,1.3,0xd0b25c],['kaya',12,8,90,.5,1.9,0x8f8078],['cali',10,8,60,.5,1,0x8c8f52],['cit',2,14,16,1,1]]},
 tuz:{ray:1,yer:[0xf4f5f6,0xeef2f6],kaya:0xc9b8a8,tepe:[0,100],dag:[42,260,300],sirt:.05,duz:1,prop:[['y_tuzyigin',7,10,40,.8,1.7]]},
 pampa:{ray:1,yer:[0xa3b45a,0x90a350],kaya:0x8c8a6a,tepe:[4,180],dag:[70,250,270],kar:34,sirt:.09,direk:1,prop:[['cicek',26,6,34,.7,1.3,0xf2d14a],['asma',60,16,70,1,1.2],['agac',4,30,120,.9,1.5,0x6b8c45],['ot',44,6,50,.7,1.3,0xbcc068],['cit',7,13.5,14.5,1,1]]},
 patagonya:{yer:[0xb79a56,0x9c8f55],kaya:0x787a80,kar:30,tepe:[11,150],dag:[66,220,150],sirt:.11,gol:1,prop:[['ot',76,6,80,.7,1.3,0xd2b25f],['cali',22,7,80,.5,1,0x8b8a4d],['kaya',9,8,90,.5,1.9,0x8e9096],['cit',4,14,16,1,1],['agac',3,24,90,.6,1,0xb5653a]]},
};
const KL=80,NX=16,ZN=[-150,-128,-108,-92,-78,-66,-55,-45,-37,-30,-24,-19,-15,-11.5,-8.5,-6,6,8.5,11.5,15,19,24,30,37,46,58,74,95,120],DENIZ=-6;
const yolZ=x=>13*(Math.sin(x*.0021)+.5*Math.sin(x*.0053+1.3)),yolY=x=>1.9*Math.sin(x*.0043)+.9*Math.sin(x*.0117+.6);

export function yapDunya(canvas,{dusuk=false,azHareket=false}={}){
 const R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:!!globalThis.TEST});R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
 const S=new T.Scene(),K=new T.PerspectiveCamera(36,1,.25,1600),H=pikselHatti(R,K);S.fog=new T.Fog(0xffffff,90,640);
 const gunes=new T.DirectionalLight(0xffffff,3);gunes.castShadow=true;const sm=dusuk?1024:2048;gunes.shadow.mapSize.set(sm,sm);Object.assign(gunes.shadow.camera,{left:-34,right:34,top:26,bottom:-20,near:1,far:220});gunes.shadow.bias=-.0004;gunes.shadow.normalBias=.018;S.add(gunes,gunes.target);
 const gok=new T.HemisphereLight(0xffffff,0x888888,1);S.add(gok);const dolgu=new T.DirectionalLight(0xffffff,.5);S.add(dolgu,dolgu.target);
 // GÖK KUBBESİ
 const gU={ust:{value:new T.Color()},ufuk:{value:new T.Color()},gun:{value:new T.Vector3()},gunR:{value:new T.Color()},yildiz:{value:0},t:{value:0},bulut:{value:.4},sirt:{value:.05},sirtR:{value:new T.Color()},kay:{value:0},isik:{value:0},bR:{value:new T.Color()}};
 const kubbe=new T.Mesh(new T.SphereGeometry(1200,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:gU,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 ust,ufuk,gun,gunR,sirtR,bR;uniform float yildiz,t,bulut,sirt,kay,isik;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float f4(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(ufuk,ust,pow(smoothstep(-.02,.36,y),.8));float g=max(dot(v,normalize(gun)),0.);
 c+=gunR*(pow(g,900.)*3.+pow(g,60.)*.28+pow(g,7.)*.16);
 if(yildiz>.01){vec2 p=vec2(atan(v.z,v.x)*90.,v.y*130.);vec2 q=floor(p);float r=h(q);vec2 o=fract(p)-.5-(vec2(h(q+3.),h(q+9.))-.5)*.6;float s=step(.965,r)*smoothstep(.13,.0,length(o))*(.55+.45*sin(t*2.+r*400.));float my=smoothstep(.34,.0,abs(v.y*.8-v.x*.5-.28+.1*f4(v.xz*4.)));c+=yildiz*smoothstep(.02,.25,y)*(s*vec3(1.,.96,.88)*1.3+my*f4(v.xy*9.+3.)*vec3(.16,.17,.28));}
 if(isik>.01){float a=atan(v.z,v.x);float w=f4(vec2(a*3.+t*.03,t*.05))*.9;float b=smoothstep(.0,.05,y-.16-w*.18)*smoothstep(.62,.16,y-w*.1);float r=.45+.55*n(vec2(a*46.+t*.6,1.));c+=isik*b*r*mix(vec3(.1,.95,.5),vec3(.45,.2,.85),smoothstep(.2,.6,y));}
 // güneş ya da ay: net disk
 {float ga=dot(v,normalize(gun));float ds=smoothstep(.99885,.9990,ga);vec3 dc=mix(vec3(1.9,1.55,1.05)*max(gunR/3.2,vec3(.35)),vec3(.95,.97,1.05),yildiz);if(yildiz>.4){vec3 g2=normalize(gun+vec3(.022,.012,0.));dc*=1.-.92*smoothstep(.9988,.99895,dot(v,g2));}c=mix(c,dc*1.5,ds*(1.-smoothstep(.75,1.,bulut)));}
 if(y>.004){vec3 gg=normalize(gun);
 // yüksek ince bulut
 vec2 p=v.xz/(y+.16);float q=f4(p*vec2(.5,1.5)+vec2(t*.004,0.));c=mix(c,mix(bR,ufuk,.35),smoothstep(.56,.8,q+bulut*.12)*.35*smoothstep(.08,.3,y));
 // kümeler: ufka doğru küçülen kabarık bulutlar
 for(int L=0;L<3;L++){float fl=float(L);float az_=atan(v.z,v.x)*(5.2-fl*1.1)+t*(.0022+.0013*fl)+fl*13.7;float yb=.07+fl*.115;float hy=(v.y-yb)/(.085+fl*.035);float hu=az_*1.25;float blk=f4(vec2(hu*.55,fl*7.));float bo=smoothstep(.56-bulut*.36,.8-bulut*.3,blk);float kb=f4(vec2(hu*2.6,v.y*(26.-fl*6.)+fl*3.))*.62+f4(vec2(hu*6.5,v.y*62.))*.3;float ust_=bo*1.25*(.35+kb);float m=smoothstep(-.03,.03,hy)*smoothstep(ust_+.012,ust_-.012,hy)*step(.02,bo);
 float is=clamp((hy/max(ust_,.05))*.95+(kb-.42)*1.5+dot(gg.xz,v.xz)*.18,0.,1.);is=floor(is*4.+.5)/4.;vec3 bc=mix(bR*vec3(.66,.74,.92),bR*1.75,is);bc+=gunR*pow(g,6.)*.16*is;c=mix(c,mix(bc,ufuk,.42-fl*.15),m*.96);}
 }
 if(sirt>.001){float a=atan(v.z,v.x)*9.+kay;for(int i=0;i<3;i++){float fi=float(i);float m=sirt*(1.25-fi*.36)*(.35+1.05*f4(vec2(a*(1.+fi*.7)+fi*31.,fi*5.)))-.012;c=mix(c,mix(ufuk,sirtR,.2+fi*.2),smoothstep(m+.0018,m-.0006,v.y));}}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));kubbe.renderOrder=-10;S.add(kubbe);
 // DENİZ
 const dU={t:{value:0},derin:{value:new T.Color(0x1f6f86)},sig:{value:new T.Color(0x59b3b0)},ufuk:gU.ufuk,gun:gU.gun,gunR:gU.gunR,isi:{value:1},kam:{value:new T.Vector3()},sis:{value:new T.Vector2(90,640)}};
 const deniz=new T.Mesh(new T.PlaneGeometry(2400,2400).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:dU,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`varying vec3 w;uniform vec3 derin,sig,ufuk,gun,gunR,kam;uniform float t,isi;uniform vec2 sis;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){float D=distance(w,kam);vec2 p=w.xz*vec2(.12,.3);float a=n(p+vec2(t*.35,t*.5)),b=n(p*2.3-vec2(t*.5,t*.2));vec3 N=normalize(vec3((a-.5)*.5+(b-.5)*.35,1.,(b-.5)*.5));vec3 V=normalize(kam-w);float fr=pow(1.-max(dot(N,V),0.),3.);vec3 c=mix(mix(sig,derin,smoothstep(20.,150.,D))*isi,ufuk,fr*.62);vec3 H=normalize(V+normalize(gun));c+=gunR*pow(max(dot(N,H),0.),140.)*1.3;c+=isi*.3*smoothstep(.79,.86,a*.6+b*.5)*smoothstep(190.,20.,D);c=mix(c,ufuk,smoothstep(sis.x,sis.y,D));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));deniz.position.y=DENIZ;S.add(deniz);
 // YAĞIŞ
 const yN=dusuk?500:1100,yg=new T.BufferGeometry(),yp=new Float32Array(yN*6),yo=new Float32Array(yN*2);for(let i=0;i<yN;i++){const x=h2(i,1)*60,y=h2(i,2)*30,z=h2(i,3)*44;yp.set([x,y,z,x,y,z],i*6);yo[i*2+1]=1}yg.setAttribute('position',new T.BufferAttribute(yp,3));yg.setAttribute('u',new T.BufferAttribute(yo,1));const yU={t:{value:0},k:{value:new T.Vector3()},hiz:{value:26},boy:{value:.8},ruz:{value:3},op:{value:0},r:{value:new T.Color(0xcfe0ea)}};
 const yagis=new T.LineSegments(yg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:yU,vertexShader:'attribute float u;uniform float t,hiz,boy,ruz;uniform vec3 k;void main(){vec3 p=position;p.y-=t*hiz;p.x-=t*ruz;p=mod(p-k,vec3(60.,30.,44.))+k-vec3(30.,12.,34.);p.y+=u*boy;p.x+=u*boy*ruz/hiz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'uniform float op;uniform vec3 r;void main(){gl_FragColor=vec4(r,op);}'}));yagis.frustumCulled=false;S.add(yagis);
 const kg=new T.BufferGeometry(),kp=new Float32Array(yN*3);for(let i=0;i<yN;i++)kp.set([h2(i,4)*50,h2(i,5)*26,h2(i,6)*44],i*3);kg.setAttribute('position',new T.BufferAttribute(kp,3));const kU={t:yU.t,k:yU.k,op:{value:0},ruz:yU.ruz};const kar=new T.Points(kg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:kU,vertexShader:'uniform float t,ruz;uniform vec3 k;void main(){vec3 p=position;p.y-=t*2.4;p.x-=t*ruz*.7+sin(t+position.z)*.6;p=mod(p-k,vec3(50.,26.,44.))+k-vec3(25.,10.,34.);vec4 m=viewMatrix*vec4(p,1.);gl_PointSize=clamp(90./-m.z,1.5,9.);gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float op;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,1.,1.,op*smoothstep(.5,.2,d));}'}));kar.frustumCulled=false;S.add(kar);
 const tU={t:yU.t,k:yU.k,op:{value:0},ruz:yU.ruz,r:{value:new T.Color()}};const ucusan=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(kp.slice(0,dusuk?210:420),3)),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:tU,vertexShader:'uniform float t,ruz;uniform vec3 k;varying float f;void main(){vec3 p=position;f=fract(position.x*7.3);p.y-=t*(.35+f*.3)-sin(t*1.3+position.z)*.5;p.x-=t*(.7+f)+sin(t+position.z)*.8;p=mod(p-k,vec3(50.,26.,44.))+k-vec3(25.,10.,34.);vec4 m=viewMatrix*vec4(p,1.);gl_PointSize=clamp(46./-m.z*(.7+f*.6),1.,4.);gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float op;uniform vec3 r;varying float f;void main(){if(op<.05)discard;gl_FragColor=vec4(r*(.8+f*.35),op);}'}));ucusan.frustumCulled=false;S.add(ucusan);

 // ---- ortak geometriler ----
 const pgU={value:0};vmat.onBeforeCompile=s=>{s.uniforms.gc=pgU;s.vertexShader='varying vec3 pW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\npW=(modelMatrix*q).xyz;}');s.fragmentShader='varying vec3 pW;uniform float gc;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 #ifdef USE_COLOR
 {float d=distance(vColor.rgb,vec3(.0252,.0437,.0630));if(d<.006){vec2 q=floor(pW.xy*vec2(.62,.42)+.1);float h=fract(sin(dot(q,vec2(12.99,78.23)))*43758.5);totalEmissiveRadiance+=step(.34,h)*gc*mix(vec3(1.25,.62,.17),vec3(1.05,.8,.42),h);}
 float e=distance(vColor.rgb,vec3(1.,.7454,.2582));if(e<.02)totalEmissiveRadiance+=gc*vec3(3.4,2.1,.8);}
 #endif`)};
 const pg={},PG=n=>pg[n]||(pg[n]=PROPS[n]());
 const [pd,pe]=pencereDoku();const kuleM=[0xd8cdbd,0xb98b73,0x9fb0ba].map(c=>new T.MeshLambertMaterial({color:c,map:pd,emissiveMap:pe,emissive:0xffffff,emissiveIntensity:0}));
 const kuleG=[kule(14,46,14,1),kule(18,30,16,3),kule(12,64,12,5),kule(22,20,18,2)];
 const yolM=new T.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const zemM=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
const rzU={value:0};
 const doku=(m,yol)=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP;').replace('#include <begin_vertex>','#include <begin_vertex>\nwP=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 wP;float h_(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1,0)),f.x),mix(h_(i+vec2(0,1)),h_(i+vec2(1,1)),f.x),f.y);}`).replace('#include <color_fragment>','#include <color_fragment>\n'+(yol?`float dq=length(vViewPosition),k0=smoothstep(60.,8.,dq);float g0=n_(wP.xz*19.)*.6+n_(wP.xz*43.)*.4;float iz=n_(vec2(wP.x*.05,wP.z*2.2));diffuseColor.rgb*=1.+(smoothstep(.66,.7,g0)-smoothstep(.34,.3,g0))*.12*k0+(iz-.5)*.2;float ck=n_(wP.xz*vec2(.9,1.3)+n_(wP.xz*2.)*1.4);diffuseColor.rgb*=1.-.35*k0*smoothstep(.035,.0,abs(ck-.5));`:`float dq=length(vViewPosition),k1=smoothstep(130.,12.,dq);vec2 q=wP.xz+wP.yy*.6;float a0=n_(q*.55),a1=n_(q*2.7),a2=n_(q*11.);float b0=smoothstep(.56,.62,a0)-smoothstep(.42,.36,a0),b1=smoothstep(.66,.7,a1)-smoothstep(.32,.28,a1);diffuseColor.rgb*=1.+b0*.07+b1*.11*k1;`))};m.customProgramCacheKey=()=>yol?'yol':'zem';return m};doku(yolM,1);doku(zemM,0);
 const otM=new T.MeshLambertMaterial({vertexColors:true,side:2});otM.onBeforeCompile=s=>{s.uniforms.rz=rzU;s.uniforms.gt=gU.t;s.vertexShader='uniform float rz,gt;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 float fz=instanceMatrix[3].x*.35+instanceMatrix[3].z*.21;transformed.x+=position.y*position.y*(sin(gt*(1.6+rz)+fz)*.16*(1.+rz)-.12*rz);transformed.z+=position.y*position.y*cos(gt*1.3+fz*1.7)*.07;

 #endif`);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')};
 // ---- biyom akışı ----
 let segs=[{x:-1e9,b:'col'}],karO=0,kampX=0,tohum=1,sis_=0;const parcalar=new Map(),ekler=[];
 const biyom=x=>{let i=segs.length-1;while(i&&segs[i].x>x)i--;const a=segs[i],n=segs[i+1];if(n&&n.x-x<70)return[B[a.b],B[n.b],ss(n.x-70,n.x,x)*.5];if(i&&x-a.x<70)return[B[segs[i-1].b],B[a.b],.5+ss(a.x,a.x+70,x)*.5];return[B[a.b],B[a.b],0]};
 const yuk1=(b,x,z)=>{const d=Math.abs(z),ar=z<0?1:.5;if(b.duz&&d<330)return 0;let h=fbm(x*.045,z*.045+tohum,3)*1.1*ss(8,24,d)*(b.duz?0:1);
  h+=(fbm(x/b.tepe[1],z/b.tepe[1]+tohum*3,4)+.28)*b.tepe[0]*1.5*ss(16,75,d)*ar;
  if(b.gol&&z<0){const g=ss(-.05,.25,vn(x/150+tohum,3.3));h-=16*g*ss(22,40,d)*(1-ss(100,150,d))}
  if(b.dag)h+=Math.max(0,rdg(x/b.dag[1]+tohum,z/b.dag[1]+tohum*2)-.24)*b.dag[0]*1.25*ss(b.dag[2]*.6,b.dag[2]*2.1,d)*ar;
  if(b.deniz&&z<0){const k=(b.plaj?30:27)+5*vn(x*.03,tohum);h=lerp(h,-15,ss(k,k+(b.plaj?30:11),d));if(b.karsi)h+=ss(300,430,d)*(20+rdg(x/200,z/200+tohum)*125)}
  else if(!b.gol)h=Math.max(h,-4.6);return h};
 let duzluk=[],rayVar=false;const rayK=x=>{const[a,b,t]=biyom(x);return lerp(a.ray?1:0,b.ray?1:0,t)};
 const yuk=(x,z)=>{const[a,b,t]=biyom(x);const h=t<=0?yuk1(a,x,z):t>=1?yuk1(b,x,z):lerp(yuk1(a,x,z),yuk1(b,x,z),t);const kz=Math.exp(-((x-kampX)**2)/500);let h2_=z>5&&z<34?h*(1-kz):h;if(z<0){for(const p of duzluk){const w=(1-ss(p.r,p.r+9,Math.abs(x-p.x)))*(1-ss(p.d,p.d+9,Math.abs(z-p.z)));if(w>0)h2_=lerp(h2_,0,w)}if(rayVar&&z<-38&&z>-72){const w=(1-ss(6,16,Math.abs(z+55)))*rayK(x);h2_=lerp(h2_,.6,w)}}return yolY(x)*(1-ss(60,220,Math.abs(z)))+h2_-.02};
 const c1=new T.Color(),c2=new T.Color(),c3=new T.Color(),KAR=new T.Color(0xf1f5fa);
 const zRenk=(b,x,z,h,eg,o)=>{const d=Math.abs(z);o.set(b.yer[0]).lerp(c2.set(b.yer[1]),ss(20,110,d)*.8+.2*sat(vn(x*.03,z*.03)));const v=1+.1*vn(x*.21,z*.21)+.07*vn(x*.7,z*.7);o.multiplyScalar(v);
  if(d<9.5)o.lerp(c2.set(b.kaya),.38*(1-ss(6,9.5,d)));o.lerp(c2.set(b.kaya).multiplyScalar(.9+.2*vn(x*.05,h*.12)),ss(.42,.95,eg));
  if(b.plaj&&z<0&&d>24)o.lerp(c2.set(0xdfc78e),ss(24,30,d));if(b.deniz&&h<DENIZ+1.4)o.lerp(c2.set(0x6d6a55),.4);
  if(b.duz){const a=vn(x*.16,z*.16),e=Math.abs(vn(x*.09+9,z*.09));o.multiplyScalar(1-.07*ss(.12,0,e)+.02*a)}
  const kc=b.kar?ss(b.kar-9,b.kar+9,h+10*vn(x*.05,z*.05)):0;const k=Math.max(kc*(1-ss(.9,1.5,eg)*.75),karO*(d>5.5?1:.25)*(1-ss(.9,1.6,eg)*.6));if(k>0)o.lerp(KAR,sat(k));return o};
 function izgara(xs,zs,uzak){const nx=xs.length,nz=zs.length,pos=[],col=[],H=[],q=new T.Color();for(let i=0;i<nx;i++){H[i]=[];for(let j=0;j<nz;j++){let jx=0,jz=0;if(!uzak&&Math.abs(zs[j])>12&&i&&i<nx-1){jx=(h2(xs[i],zs[j])-.5)*2.4;jz=(h2(zs[j],xs[i])-.5)*Math.abs(zs[j])*.09}if(uzak&&i&&i<nx-1&&j){jx=(h2(xs[i]*7,zs[j]*3)-.5)*8;jz=(h2(zs[j]*5,xs[i]*11)-.5)*8}const x=xs[i]+jx,z=zs[j]+jz;H[i][j]=[x,yuk(x,z)-(uzak&&j===0?1.5:0),z]}}
  const [b1,b2,t]=biyom((xs[0]+xs[nx-1])/2);const tri=(a,b,c)=>{const mx=(a[0]+b[0]+c[0])/3,my=(a[1]+b[1]+c[1])/3,mz=(a[2]+b[2]+c[2])/3;const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];const nX=uy*vz-uz*vy,nY=uz*vx-ux*vz,nZ=ux*vy-uy*vx;const eg=Math.hypot(nX,nZ)/Math.max(.001,Math.abs(nY));const[ba,bb,tt]=b1===b2?[b1,b1,0]:biyom(mx);zRenk(ba,mx,mz,my,eg,q);if(tt>0)q.lerp(zRenk(bb,mx,mz,my,eg,c3),tt);const o=yolZ(mx);for(const p of[a,b,c]){pos.push(p[0],p[1],p[2]+yolZ(p[0]));col.push(q.r,q.g,q.b)}};
  const on=zs[1]>zs[0];for(let i=0;i<nx-1;i++)for(let j=0;j<nz-1;j++){const a=H[i][j],b=H[i+1][j],c=H[i+1][j+1],d=H[i][j+1];if(on){if((i+j)&1){tri(a,d,b);tri(b,d,c)}else{tri(a,d,c);tri(a,c,b)}}else{tri(a,b,d);tri(b,c,d)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return new T.Mesh(g,zemM)}
 function yolParca(x0){const pos=[],col=[];const sr=(za,zb,c,xa,xb,dy)=>{c1.set(c);if(karO>.4)c1.lerp(KAR,karO*.22);for(let x=xa;x<xb-.01;x+=2.5){const X=Math.min(xb,x+2.5),y=yolY(x)+.05+dy,Y=yolY(X)+.05+dy,o=yolZ(x),O=yolZ(X);pos.push(x,y,o+za,x,y,o+zb,X,Y,O+zb,x,y,o+za,X,Y,O+zb,X,Y,O+za);const v=dy?1:1+.05*vn(x,za);for(let i=0;i<6;i++)col.push(c1.r*v,c1.g*v,c1.b*v)}};const[b]=biyom(x0+40);const tuz=b.duz;const as=tuz?0xd9dde0:0x4b4e52;for(let k=0;k<4;k++)sr(-4.2+k*2.1,-2.1+k*2.1,as,x0,x0+KL,0);if(!tuz){const bk=new T.Color(b.kaya).lerp(new T.Color(b.yer[0]),.35).multiplyScalar(1.12).getHex();sr(-5,-4.2,bk,x0,x0+KL,-.02);sr(4.2,5,bk,x0,x0+KL,-.02);sr(-3.95,-3.8,0xf0ece0,x0,x0+KL,.012);sr(3.8,3.95,0xf0ece0,x0,x0+KL,.012);for(let x=x0+2.5;x<x0+KL;x+=10)sr(-.09,.09,0xf2bd2e,x,x+5,.014)}else{sr(.9,1.35,0xbfc6cc,x0,x0+KL,.012);sr(2.7,3.15,0xbfc6cc,x0,x0+KL,.012)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();const m=new T.Mesh(g,yolM);m.receiveShadow=true;return m}
 const _o=new T.Object3D(),_c=new T.Color();
 // Yalnız bitki örneklerini seyrelt. Tam sayıya dönerken konumlar değişmesin.
 const bitki=new Set(['ot','agac','cam','camk','sekoya','joshua','hus','palmiye','palmiye2','muz','balmumu']);
 function yogunluk(m){if(m.userData.bitki)m.count=D.hafif?Math.ceil(m.instanceMatrix.count*.4):m.instanceMatrix.count}
 function kopya(G,geo,mt,l,golge=true,tur){if(!l.length)return;const m=new T.InstancedMesh(geo,mt,l.length);l.forEach((p,i)=>{_o.position.set(p[0],p[1],p[2]);_o.rotation.set(0,p[4],0);_o.scale.setScalar(p[3]);_o.updateMatrix();m.setMatrixAt(i,_o.matrix);if(p[5]!=null)m.setColorAt(i,_c.set(p[5]).multiplyScalar(.86+.28*h2(p[0]*9,p[2]*7)))});m.castShadow=golge;m.receiveShadow=true;m.computeBoundingSphere();if(bitki.has(tur)){m.userData.bitki=true;yogunluk(m)}G.add(m)}
 function* parca(i){const x0=i*KL,G=new T.Group(),xs=[];for(let k=0;k<=NX;k++)xs.push(x0+k*KL/NX);const z=izgara(xs,ZN);z.receiveShadow=true;G.add(z);S.add(G);parcalar.set(i,G);yield;G.add(yolParca(x0));yield;
  const[ba,bb,t]=biyom(x0+40),b=t>.5?bb:ba;const az=dusuk?.55:1;
  for(let pi=0;pi<b.prop.length;pi++){const[ad,n,z0,z1,s0,s1,rk]=b.prop[pi];const l=[],N=n<1?(h2(i*7+tohum,pi)<n?1:0):Math.round(n*az*(ad==='ot'?2.6:1));for(let k=0;k<N;k++){const s=i*131+k*17+pi*1009+tohum*7;let on=h2(s,3)>(ad==='ot'||ad==='cicek'||ad==='cali'?.5:.7),d=z0+(z1-z0)*h2(s,1)**1.35;if(ad==='kaya'&&on&&d<14)d=14;const x=x0+(ad==='cit'?(k+.5)*KL/n:h2(s,2)*KL);const kucuk=ad==='ot'||ad==='cicek'||ad==='cali'||ad==='agave'||(ad==='kaya'&&d<20);if(on&&!kucuk)d=Math.max(d,38+20*h2(s,5));if(ad==='cit')on=false;if(ad==='asma'){d=16+Math.round((d-16)/3.2)*3.2}if(on&&Math.abs(x-kampX)<15&&d<32)continue;if(!on&&Math.abs(x-kampX)<9&&d<13&&!kucuk)continue;if(!on&&duzluk.some(p=>Math.abs(x-p.x)<p.r+1&&d<p.d-p.z+(kucuk?0:3)&&(d>-p.z-p.d+1||!kucuk)))continue;if(!on&&rayVar&&d>49&&d<61)continue;const zr=on?d:-d,y=yuk(x,zr);if(y<DENIZ+.6||(b.kar&&y>b.kar+8&&ad!=='kaya'))continue;l.push([x,y-.06,zr+yolZ(x),s0+(s1-s0)*h2(s,4),ad==='cit'?0:h2(s,6)*6.28,rk])}
   const nm=ad==='cam'&&karO>.35?'camk':ad;kopya(G,PG(nm),ad==='ot'||ad==='cicek'?otM:vmat,l,ad!=='ot'&&ad!=='cicek'&&ad!=='asma',nm);yield}
  // ön plan: kameranın önünden hızla geçen ot, çiçek, çalı
  if(!b.duz){for(const[ad,n,a,c]of[['ot',dusuk?14:30,1.15,1.9],['cicek',8,1.6,2.4],['kaya',2,.35,.7]]){const q=b.prop.find(p=>p[0]===ad);if(!q)continue;const l=[];for(let k=0;k<n;k++){const s=i*419+k*31+tohum*5+ad.length*97,x=x0+h2(s,1)*KL,d=9.6+h2(s,2)*4.2;if(Math.abs(x-kampX)<26)continue;l.push([x,yuk(x,d)-.05,d+yolZ(x),a+(c-a)*h2(s,3),h2(s,4)*6.28,q[6]])}kopya(G,PG(ad),ad==='ot'||ad==='cicek'?otM:vmat,l,false,ad)}yield}
  if(rayVar){const l=[];for(let k=0;k<8;k++){const x=x0+5+k*10;if(rayK(x)<.98)continue;l.push([x,yolY(x)+.95,-55+yolZ(x),1,-Math.atan(yolZ(x+1)-yolZ(x))])}kopya(G,PG('y_ray'),vmat,l,false)}
  if(b.kule){for(let g=0;g<4;g++){const l=[];for(let k=0;k<4;k++){const s=i*57+k*13+g*301;const x=x0+(k+.5)*KL/4+(h2(s,2)-.5)*6,d=58+g%2*30+h2(s,1)*70;if(h2(s,8)<.3||kentsel.some(p=>x>p-50&&x<p-12))continue;l.push([x,yuk(x,-d)-1,-d+yolZ(x),(.34+h2(s,3)*.42),0])}kopya(G,kuleG[g],kuleM[g%3],l)}}
  if(b.kule||b.ev){const l=[],q=[],yn=b.kule?1:0;for(let k=0;k<2;k++)l.push([x0+20+k*40,yolY(x0+20+k*40),-7.4+yolZ(x0+20+k*40),1,0]);kopya(G,PG('lamba'),vmat,l);if(yn){for(let v=0;v<3;v++){const w=[];for(let k=v;k<9;k+=3){const x=x0+4.4+k*8.9;if(Math.abs(x-kampX-15)<11||h2(i*9+k,4)<.12||kentsel.some(p=>x>p-26&&x<p-9))continue;w.push([x,yolY(x)-.05,-20.5+yolZ(x)-h2(i+k,2)*1.6,1,0])}kopya(G,PG('dukkan'+v),vmat,w)}}}
  if(b.ev){for(let g=0;g<5;g++){const l=[];for(let k=0;k<4;k++){const s=i*61+k*19+g*211;const x=x0+h2(s,2)*KL,r=Math.floor(h2(s,1)*6),d=19+r*10;if(Math.abs(x-kampX)<8&&d<22||duzluk.some(p=>Math.abs(x-p.x)<p.r+4&&d<p.d-p.z+4))continue;l.push([x,yuk(x,-d)-.3,-d+yolZ(x),.85+h2(s,3)*.35,(h2(s,4)-.5)*.3])}kopya(G,PG('ev'+(g+1)),vmat,l)}}
  if(b.direk){const l=[];for(let k=0;k<2;k++){const x=x0+20+k*40;l.push([x,yolY(x),-11.5+yolZ(x),1,0])}kopya(G,PG('direk'),vmat,l);const tp=[];for(let k=0;k<2;k++){const a=x0+20+k*40;for(const w of[-.95,-.35,.35,.95])for(let q=0;q<8;q++){const f=u=>{const x=a+u*40;return[x,lerp(yolY(a),yolY(a+40),u)+7.55-1.3*4*u*(1-u),-11.5+lerp(yolZ(a),yolZ(a+40),u)+w]};tp.push(...f(q/8),...f((q+1)/8))}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tp,3));G.add(new T.LineSegments(g,telM))}
  if(!b.duz){const l=[];for(let k=0;k<4;k++)for(const s of[-1,1]){const x=x0+10+k*20;if(Math.abs(x-kampX)<14&&s>0)continue;l.push([x,yolY(x),s*5.4+yolZ(x),1,0])}kopya(G,delG,vmat,l)}
  }
 const telM=new T.LineBasicMaterial({color:0x2c2f31}),delG=M([P(box(.12,1,.12),0xf4f1e6,0,.5,0),P(box(.13,.16,.13),0xd8432e,0,.86,0)]);
 const uzaklar=new Map(),UL=320;function uzak(i){const xs=[],zs=[];const nn=dusuk?20:30;for(let k=0;k<=nn;k++)xs.push(i*UL+k*UL/nn);for(let k=0;k<=nn;k++){const q=k/nn;zs.push(-146-q*(300+q*300))}const m=izgara(xs,zs,1);S.add(m);uzaklar.set(i,[m])}
 // Değişen modelin şekillerini ve çizilmiş yüzeylerini bırak; ortak olan bir sonraki çizimde kendiliğinden geri yüklenir.
 const birak=g=>{S.remove(g);g.traverse(o=>{o.geometry?.dispose();for(const m of[o.material].flat())if(m){const d=Object.values(m).filter(x=>x?.isTexture);if(d.length){d.forEach(x=>x.dispose());m.dispose()}}})};
 const sil=(o)=>{S.remove(o);o.traverse(m=>{if(m.isInstancedMesh)m.dispose();else if(m.geometry&&m.geometry!==delG)m.geometry.dispose()})};
 let is=null;const simdi=()=>performance.now();
 // Kare başına en çok ~3 ms çalışır; dünya donmadan, parça parça kurulur
 function guncelle(x,hepsi){const a=Math.floor((x-170)/KL),b=Math.floor((x+560)/KL);for(const[i,g]of parcalar)if(i<a||i>b+1){if(is?.i===i)is=null;sil(g);parcalar.delete(i)}const son=simdi()+(hepsi?1e9:3);
  do{if(!is){for(let i=a;i<=b;i++)if(!parcalar.has(i)){is={i,g:parca(i)};break}}if(!is)break;if(is.g.next().done)is=null}while(simdi()<son);
  const c=Math.floor((x-420)/UL),d=Math.floor((x+900)/UL);for(const[i,g]of uzaklar)if(i<c||i>d){g.forEach(sil);uzaklar.delete(i)}if(!is||hepsi)for(let i=c;i<=d;i++)if(!uzaklar.has(i)){uzak(i);if(!hepsi)break}}
 function temizle(){hayvanSil();is=null;for(const g of parcalar.values())sil(g);parcalar.clear();for(const g of uzaklar.values())g.forEach(sil);uzaklar.clear();{const ort=new Set(Object.values(pg));ekler.splice(0).forEach(e=>{S.remove(e.g);e.tek?.dispose();e.g.traverse(m=>{if(m.isMesh&&!ort.has(m.geometry))m.geometry.dispose();if(m.isMesh&&m.material.map&&!kuleM.includes(m.material)){m.material.map.dispose();m.material.dispose()}})})}}

 // ---- duman/ışık parçacıkları ----
 const yumusak=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
 const duman=(n,o)=>{const g=new T.Group(),l=[];for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map:yumusak,color:o.renk,transparent:true,depthWrite:false,opacity:0,blending:o.isikli?T.AdditiveBlending:T.NormalBlending}));l.push(s);g.add(s)}return{g,tik(t){l.forEach((s,i)=>{const f=(t*o.hiz+i/n)%1;s.position.set(Math.sin(i*7+t*.5)*o.yay*f+f*f*(o.ruz||0),f*o.boy,Math.cos(i*5)*o.yay*f);s.scale.setScalar(o.b0+(o.b1-o.b0)*f);s.material.opacity=o.op*Math.sin(Math.PI*Math.min(1,f*1.15))*(o.isikli?1:.9)})}}};
 // ---- simge yapılar ----
 // Dikey kamp kadrajında aracı önde bırakıp simgeye doğru bak.
 const bakis={siluet:.38,butte:.39,kopru:.31,gayzer:.52,zirve:.32,kemer:.49,volkan:.35,fitzroy:.35,son:.53};
 let kampBakis=0;const kentsel=[];
 function anit(ad,x,isim){const G=new T.Group(),e={g:G};const y0=yolY(x),z0=yolZ(x);G.position.set(x,y0,z0);const ek=(g,m,X,Y,Z)=>{const o=mesh(g,m,X,Y,Z);G.add(o);return o};
  if(ANIT[ad])ek(ANIT[ad](),vmat,0,0,0).castShadow=false;
  if(ad==='siluet'){
   kentsel.push(x);
   // İki sivri kuleyi yakındaki dükkânların arkasından görünür kıl.
   const l=[[-55,11],[-48,15],[-41,12],[-35,18],[-30,12],[-24,16],[-18,11],[10,20],[18,14],[25,17]];
   l.forEach(([X,h],i)=>{
    const Z=-70-i%3*5,w=i%2?4.2:5;
    ek(kule(w,h+2,w,i),kuleM[i%3],X,-2,Z);
    if(i===3||i===7){
     ek(cone(w*.56,3.4,4).rotateY(.785),kuleM[2],X,h+1.7,Z);
     ek(cyl(.08,.16,2.6,5),mat(0x8d969b),X,h+4,Z)
    }
   })
  }
  if(ad==='butte')[[-120,-255,.95],[-44,-330,1.14],[112,-265,.9]].forEach(([X,Z,s],i)=>{const o=ek(PG('mesa'),vmat,X,-5,Z);o.scale.setScalar(s);o.rotation.y=i*2;if(i!==1){const p=ek(PG('mesa'),vmat,X+(i?-34:34)*s*.8,-5,Z+6);p.scale.set(s*.3,s*.92,s*.3)}});
  if(ad==='kopru'){const k=mat(0xc0432b,{roughness:.6}),Z=-205;for(const X of[-70,62]){for(const q of[-5,5])ek(box(4,66,3.4),k,X,20,Z+q);for(let i=0;i<4;i++)ek(box(3.2,3,10),k,X,14+i*12.5,Z)}ek(box(420,2.4,12),k,-4,4,Z);for(const q of[-5,5]){const f=X=>{const u=(X+4)/66;return Math.abs(u)<1?8+44*u*u:Math.max(6,52-(Math.abs(u)-1)*48)};let pr=null;for(let X=-150;X<=142;X+=8){const p=new T.Vector3(X,f(X),Z+q);if(pr){const o=ek(cyl(.38,.38,p.distanceTo(pr)+.2,5),k,(p.x+pr.x)/2,(p.y+pr.y)/2,p.z);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),p.clone().sub(pr).normalize())}if(f(X)>7)ek(cyl(.1,.1,f(X)-5,4),k,X,(f(X)+5)/2,Z+q);pr=p}}}
  if(ad==='gayzer'){
   // Molalar kurulduktan sonra yalnızca bu havzanın zeminini aç.
   const X=-23,Z=-26;
   duzluk.push({x:x+X,z:Z,r:9,d:9});
   ek(boz(cyl(5.6,8,2.4,16),.36,3),mat(0xe9dbc0),X,-.25,Z);
   ek(cyl(4.9,5.6,.45,16),mat(0xdb8536),X,1.12,Z);
   ek(cyl(3.6,3.8,.35,16),mat(0x32b5ba),X,1.48,Z);
   // Fışkıran suyun çevresindeki damlalar yerçekimiyle havuza döner.
   const su=mat(0x92ddf5),jet=ek(boz(cyl(.33,.9,1,8),.1,4).translate(0,.5,0),su,X,1.5,Z);
   const damla=new T.InstancedMesh(ico(.15,0),su,36),at=new T.Matrix4();
   damla.frustumCulled=false;G.add(damla);e.tek=damla;
   const d=duman(26,{renk:0xffffff,hiz:.29,yay:2.3,boy:10,b0:1,b1:6,op:.88,ruz:2.8});
   d.g.position.set(X,1.8,Z);G.add(d.g);
   e.tik=t=>{
    jet.scale.y=5.2+1.1*Math.sin(3*t)+.5*Math.sin(8*t);d.tik(t);
    for(let i=0;i<36;i++){
     const u=(t*.6+i/36)%1,r=u*(1.8+1.8*h2(i,1)),h=4*u*(1-u)*(4+4*h2(i,2));
     damla.setMatrixAt(i,at.makeTranslation(X+r*Math.sin(i*2.4),1.5+h,Z+r*Math.cos(i*2.4)))
    }
    damla.instanceMatrix.needsUpdate=true
   }
  }
  if(ad==='volkan'||ad==='zirve'){const vol=ad==='volkan',H=vol?88:128,g=new T.ConeGeometry(vol?120:215,H,40,16,true);const p=g.attributes.position,c=[];const q=new T.Color();for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i)+H/2,Z=p.getZ(i);const a=Math.atan2(Z,X),r=Math.hypot(X,Z);const kes=vol?1+.35*(Y/H)**2:1;const n=(rdg(Math.cos(a)*2.2+9,Math.sin(a)*2.2+Y*.012)-.5)*(vol?.25:.75);const rr=r*kes*(1+n)+(vol?7:0);p.setXYZ(i,Math.cos(a)*rr,vol?Math.min(Y,H*.94):Y+(rdg(X*.02,Z*.02)-.4)*26*(1-Y/H),Math.sin(a)*rr);vol?q.set(0x5f7a48).lerp(c2.set(0x6b5a52),ss(.25,.6,Y/H+n*.3)):q.set(0x737a80).lerp(KAR,ss(.16,.36,Y/H+n*.25));q.toArray(c,i*3)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));const gg=g.toNonIndexed();gg.computeVertexNormals();const o=ek(gg,zemM,vol?-107:-130,-8,vol?-290:-380);o.scale.setScalar(vol?.88:.72);o.castShadow=false;if(vol){const d=duman(14,{renk:0xd9d2cc,hiz:.05,yay:6,boy:24,b0:10,b1:32,op:.75,ruz:23});d.g.position.set(-107,H*.94*.88-10,-290);G.add(d.g);e.tik=d.tik}}
  if(ad==='kemer'){const g=boz(new T.TorusGeometry(17,4.2,7,15,Math.PI),2.2,4);ek(g,mat(0xc0683c,{roughness:1,flatShading:true}),-24,1,-31).scale.set(.45,.52,.52);ek(PG('mesa'),vmat,66,-4,-190).scale.setScalar(.9)}
  if(ad==='fitzroy'){const m=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});[[0,112,30],[-34,74,22],[-62,58,24],[32,80,21],[58,62,24],[88,46,28],[-96,42,32]].forEach(([X,h,w],i)=>{const g=boz(new T.CylinderGeometry(w*.09,w,h,7,6),w*.24,i+3);const p=g.attributes.position,c=[];for(let k=0;k<p.count;k++){const Y=(p.getY(k)+h/2)/h;_c.set(0x8f8a8c).lerp(c2.set(0xb59a86),Y).lerp(KAR,h2(k/3|0,i)*ss(.55,.15,Y)>.33?1:0);_c.toArray(c,k*3)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));const o=ek(g,m,X*.35-57,h*.16-4,-144-(i%3)*6);o.scale.set(.35,.32,.35);o.castShadow=false})}
  if(ad==='son'){
   const X=-24,Z=-25,kirmizi=mat(0xbb3721),demir=mat(0x303036);
   duzluk.push({x:x+X,z:Z,r:6,d:7});
   for(let i=-2;i<=2;i++)ek(boz(ico(2.3,0),.35,i+4),mat(i%2?0x62534e:0x735e51),X+i*1.7,-.35,Z-i%2);
   ek(cyl(1.55,2.45,9.6,14),mat(0xfff2d9),X,4.6,Z);
   ek(cyl(1.89,2.16,2.85,14),kirmizi,X,5.15,Z);
   ek(cyl(2,2,.48,14),demir,X,9.46,Z);
   const isik=new T.MeshStandardMaterial({color:0xfff2c4,emissive:0xffd77a,emissiveIntensity:2});
   ek(cyl(1.25,1.25,1.55,10),isik,X,10.45,Z);
   ek(cone(1.92,1.65,12),kirmizi,X,12,Z);
   const bx=-13.6,bz=-15.2;
   ek(box(5.4,2.2,.16),mat(0x7a5236),bx,3.7,bz);
   ek(new T.PlaneGeometry(5.2,2.04),new T.MeshStandardMaterial({map:yazi(sonYazisi(cevir),{w:640,h:256,bg:'#7a4f30',fg:'#fdf1d6',font:'700 96px "Jersey 20", monospace'})}),bx,3.7,bz+.09);
   for(const q of[-2.2,2.2])ek(cyl(.1,.1,4.5,6),mat(0x5d4634),bx+q,1.65,bz-.1)
  }
  if(isim&&ad!=='son'){const w=Math.min(6.4,2.4+isim.length*.3);const g=new T.Group();g.add(mesh(box(w,1.5,.09),mat(0xc9ced0,{metalness:.4}),0,3.1,0));const u=mesh(new T.PlaneGeometry(w-.06,1.44),new T.MeshStandardMaterial({map:yazi(isim.toUpperCase(),{w:Math.round(w*110),h:165,font:'700 112px "Jersey 20", monospace'}),roughness:.6}),0,3.1,.05);u.material.emissive.set(0xffffff);u.material.emissiveMap=u.material.map;u.material.emissiveIntensity=.3;g.add(u);for(const q of[-w*.32,w*.32])g.add(mesh(box(.12,3.2,.12),mat(0x8d9396),q,1.4,-.08));const sag=ad==='gayzer'||ad==='kemer';g.position.set(sag?12:bakis[ad]&&w>5.5?-13:-11.6,0,-7.6);g.rotation.y=sag?-.12:.12;G.add(g);e.lv=g}
  S.add(G);ekler.push(e);return e}

 // ---- yol üstü yapılar ve uzaktaki hareket ----
 const tabela=(m,w,h,bg,fg,neon)=>{m=cevir(m);const o=new T.MeshStandardMaterial({map:yazi(m,{w:Math.round(w*64),h:Math.round(h*64),bg,fg,font:`700 ${Math.round(Math.min(h*64/(m.split('\n').length*1.12+.25),w*64*1.75/Math.max(...m.split('\n').map(q=>q.length))))}px "Jersey 20", monospace`,cerceve:!neon}),roughness:.8});o.emissive.set(0xffffff);o.emissiveMap=o.map;o.emissiveIntensity=.25;o.neon=neon;return o};
 let molalar=[],ufukta=[],trenO=null;
 function yolYapi(ad,x){const y=YAPI[ad],G=new T.Group(),e={g:G};G.position.set(x,yolY(x),yolZ(x)+y.z);G.add(mesh(PG(y.g),vmat));const isiklar=[];
  for(const[m,X,Y,Z,w,h,bg,fg,n]of y.yazi||[]){const mt=tabela(m,w,h,bg,fg,n);isiklar.push(mt);G.add(mesh(new T.PlaneGeometry(w,h),mt,X,Y,Z,false))}
  let dm,pv,kl;if(y.duman){dm=duman(7,{renk:0xd9d5cc,hiz:.14,yay:.5,boy:5,b0:.5,b1:2.2,op:.4,ruz:2});dm.g.position.set(...y.duman);G.add(dm.g)}
  if(y.pervane){const u=mesh(PG('y_degirmen'),vmat,y.pervane[0],0,0);G.add(u);pv=mesh(PG('y_pervane'),vmat,y.pervane[0],y.pervane[1],.7);G.add(pv)}if(y.kol){kl=mesh(PG('y_petrolkol'),vmat,0,4.5,0);G.add(kl)}
  let hz=null;if(ad==='fener'){hz=new T.Group();const bm=new T.MeshBasicMaterial({color:0xffe2a0,transparent:true,opacity:.2,depthWrite:false,fog:false,blending:T.AdditiveBlending,side:2});for(const q of[0,Math.PI]){const o=mesh(new T.ConeGeometry(5,60,8,1,true).rotateZ(Math.PI/2).translate(30,0,0),bm,0,0,0,false);o.rotation.y=q;hz.add(o)}hz.position.set(0,14.6,0);G.add(hz)}
  e.tik=t=>{if(Math.abs(D.x-x)>330)return;if(hz){hz.visible=(D.ge||0)>.3;hz.rotation.y=t*.8}dm?.tik(t);if(pv)pv.rotation.z=-t*2.6;if(kl)kl.rotation.z=Math.sin(t*1.5)*.2;for(const m of isiklar){const g=D.ge||0;m.emissiveIntensity=m.neon?(g>.3?(Math.sin(t*19+x)>.97?.5:1.5):.55):.25+g*.5}};S.add(G);ekler.push(e);molalar.push({ad,x})}
 function yolSus(son,yakitLazim){duzluk=[];molalar=[];ufukta=[];trenO=null;const R=k=>h2(k*13+7,tohum*29+3);
  if(son<200){rayVar=false;return}
  const kul=[];[.24,.52,.78].forEach((o,i)=>{const x=son*(o+(R(i)-.5)*.07);if(son-x<62||x<58)return;const l=(YOLB[bAd(x)]||[]).filter(k=>!kul.includes(k));if(!l.length)return;const ad=yakitLazim&&i===1&&!['tundra','tayga','patagonya','sekoya'].includes(bAd(x))?'benzin':l[Math.floor(R(i+9)*l.length)];if(kul.includes(ad))return;kul.push(ad);const y=YAPI[ad];duzluk.push({x,z:y.z,r:y.r,d:y.d,ad})});
  const U=new Set([0,.35,.7,1].flatMap(o=>UZAK[bAd(son*o)]||[]));rayVar=U.has('tren')&&R(30)<.75;}
 const bAd=x=>{let i=segs.length-1;while(i&&segs[i].x>x)i--;return segs[i].b};
 function yolKur(son){if(son<200)return;for(const p of duzluk)yolYapi(p.ad,p.x);const R=k=>h2(k*13+7,tohum*29+3);const var_=(k,x)=>(UZAK[bAd(x)]||[]).includes(k);
  // reklam panosu
  {const x=son*(.38+R(40)*.04);if(!['metropol','sekoya','tuz'].includes(bAd(x))&&duzluk.every(p=>Math.abs(p.x-x)>p.r+9)){const G=new T.Group();G.add(mesh(PG('y_pano'),vmat));const pr=[['#f2bd2e','#20180a'],['#0b6b4c','#fdf6e0'],['#b5372a','#fdf6e0'],['#fbf3e0','#20180a']][Math.floor(R(42)*4)],m=tabela(PANO[Math.floor(R(41)*PANO.length)],9,3.3,...pr);G.add(mesh(new T.PlaneGeometry(9,3.3),m,0,5.42,.24,false));G.position.set(x,yuk(x,-13)-.2,yolZ(x)-13);G.rotation.y=-.12;S.add(G);ekler.push({g:G,tik:()=>m.emissiveIntensity=.25+(D.ge||0)*.7})}}
  if(rayVar){const N=dusuk?12:18,G=new T.Group(),lk=mesh(PG('y_loko'),vmat),vg=new T.InstancedMesh(PG('y_vagon'),vmat,N);vg.frustumCulled=false;const RV=[0xa8503a,0x4f7d9a,0xd9a640,0x7d8a5a,0x8d9396,0xc9c2b0];for(let i=0;i<N;i++)vg.setColorAt(i,_c.set(RV[Math.floor(h2(i,tohum)*6)]));G.add(lk,vg);S.add(G);const yon=R(31)<.6?1:-1;let X=yon>0?-60:son*.9+150;
   ekler.push({g:G,tek:vg,tik(t,dt){X+=yon*(yon>0?33:15)*dt;const koy_=(o,x)=>{o.position.set(x,yolY(x)+1.1,yolZ(x)-55);o.rotation.set(0,(yon>0?0:Math.PI)-Math.atan(yolZ(x+1)-yolZ(x)),0);const k=rayK(x)>.97&&x<son+260?1:.0001;o.scale.setScalar(k)};koy_(lk,X);for(let i=0;i<N;i++){koy_(_o,X-yon*(13+i*12.2));_o.updateMatrix();vg.setMatrixAt(i,_o.matrix)}vg.instanceMatrix.needsUpdate=true}})}
  for(let i=0;i<4;i++){const x=son*(.12+i*.25)+90;
   if(var_('balon',x)&&R(50)<.7&&!karO){const m=new T.InstancedMesh(PG('y_balon'),vmat,1);m.setColorAt(0,_c.set([0xd9482f,0xf2a13a,0x4f9ab8,0xf2d14a][i]));m.frustumCulled=false;const z=-120-R(i+51)*80,y=15+R(i+55)*15;S.add(m);ekler.push({g:m,tek:m,tik(t){m.visible=D.yagisK<.2;_o.position.set(x+t*.9%60,yolY(x)+y+Math.sin(t*.3+i)*2.4,z);_o.rotation.set(0,t*.05+i,0);_o.scale.setScalar(1.15);_o.updateMatrix();m.setMatrixAt(0,_o.matrix);m.instanceMatrix.needsUpdate=true}})}
   if(var_('turbin',x)&&R(60)<.8){for(let k=0;k<2;k++){const X=x+k*46-20,z=-105-R(i*2+k+61)*45,G=new T.Group(),ka=mesh(PG('y_kanat'),vmat,0,41.4,2.6,false);G.add(mesh(PG('y_turbin'),vmat,0,0,0,false),ka);G.position.set(X,yuk(X,z)-1,yolZ(X)+z);G.rotation.y=.35;G.scale.setScalar(.62);S.add(G);ekler.push({g:G,tik:t=>ka.rotation.z=-t*1.15-i-k})}}
   if(var_('tekne',x)){const b=i%2,m=mesh(PG(b?'y_balikteknesi':'y_yelken'),vmat,0,0,0,false),z=-62-R(i+70)*75,v=(R(i+75)-.5)*5;S.add(m);ekler.push({g:m,tik(t){m.position.set(x+t*v%80,DENIZ+.1+Math.sin(t*1.1+i)*.18,z);m.rotation.set(Math.sin(t*.9+i)*.05,v<0?Math.PI:0,Math.sin(t*.8+i*2)*.05)}})}}
  // yol kenarı sürüsü
  {const x=son*(.64+R(80)*.03),bb=bAd(x),ad=HAZARD[bb],h=HAYVAN[ad];if(h&&!B[bb].kule&&bb!=='tuz'&&duzluk.every(p=>Math.abs(p.x-x)>p.r+10)){const q=yapHayvan(h[0],h[1],h[2],ad),N=ad==='ayı'?2:6;const m=new T.InstancedMesh(q.geometry,q.material,N);m.frustumCulled=false;m.castShadow=true;const L=[];for(let i=0;i<N;i++){const X=x-13+i*5+R(i+81)*4,z=-(9.5+R(i+87)*13),y=yuk(X,z);L.push([X,y,z+yolZ(X),R(i+93)*6.28,y>DENIZ+.8?.85+R(i+99)*.3:.0001])}S.add(m);ekler.push({g:m,tek:m,tik(t){if(Math.abs(D.x-x)>200)return;L.forEach((p,i)=>{_o.position.set(p[0],p[1],p[2]);_o.rotation.set(0,p[3]+Math.sin(t*.4+i*2)*.3,-Math.max(0,Math.sin(t*.5+i*1.7))*.16);_o.scale.setScalar(p[4]);_o.updateMatrix();m.setMatrixAt(i,_o.matrix)});m.instanceMatrix.needsUpdate=true}})}}
  if(['col','mesa'].includes(bAd(son*.3)))for(let i=0;i<3;i++){const m=mesh(PG('y_top'),vmat);S.add(m);let X=son*(.15+i*.3);ekler.push({g:m,tik(t,dt){X-=3.4*dt;const z=-7+i*1.5+((t*2.2+i*30)%46);m.position.set(X+20,yolY(X+20)+.5+Math.abs(Math.sin(t*3.1+i))*.8,yolZ(X+20)+z-20);m.rotation.set(t*4,0,t*3)}})}}

 // Karavanın boyası ve kromu için gökyüzünden küçük yansıma haritası
 const pm=new T.PMREMGenerator(R),yS=new T.Scene();let yR=null;const yK=new T.Mesh(new T.SphereGeometry(60,24,16),new T.ShaderMaterial({side:T.BackSide,uniforms:{ust:gU.ust,ufuk:gU.ufuk,gun:gU.gun,gunR:gU.gunR,yer:{value:new T.Color()}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;uniform vec3 ust,ufuk,gun,gunR,yer;void main(){vec3 v=normalize(d);vec3 c=v.y>0.?mix(ufuk,ust,smoothstep(0.,.6,v.y)):mix(ufuk*.8,yer,smoothstep(0.,-.12,v.y));c+=gunR*pow(max(dot(v,normalize(gun)),0.),60.)*2.;gl_FragColor=vec4(c,1.);}'}));yS.add(yK);let yHed=null;
 function yansit(){yK.material.uniforms.yer.value.set(biyom(D.x)[0].yer[0]).multiplyScalar(D.ge>.5?.08:.5);const n=pm.fromScene(yS,0,1,100);S.environment=n.texture;S.environmentIntensity=.55;yHed?.dispose();yHed=n;yR=D.saat}
 // ---- oyuncular ----
 let kar_=null,kopek=null,insan=yapInsan({sapka:0xd9a21b}),misafir=null;S.add(insan.g);
 const toz=duman(12,{renk:0xd8c39a,hiz:.9,yay:.5,boy:.9,b0:.35,b1:1.7,op:.34,ruz:-5.5});S.add(toz.g);const bocek=[];for(let i=0;i<16;i++){const q=new T.Sprite(new T.SpriteMaterial({map:yumusak,color:0xd8ff6a,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));q.scale.setScalar(.16);q.visible=false;S.add(q);bocek.push(q)}const onM=[null,new T.MeshLambertMaterial({color:0x9a948a,flatShading:true})];const kampG=new T.Group();S.add(kampG);const tas=[];for(let i=0;i<9;i++)tas.push(P(boz(ico(.16,0),.06,i),0x7d7a74,Math.cos(i*.7)*.52,.06,Math.sin(i*.7)*.52));for(let i=0;i<4;i++)tas.push(P(cyl(.06,.06,.75,6),0x5a3a24,0,.14,0,Math.PI/2.4,i*.8,0));const ates=mesh(M(tas),vmat,-4.7,0,3.1);kampG.add(ates);
 const alevM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:{t:gU.t,g:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float t,g;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){float y=u.y;float sw=(n(vec2(y*2.-t*1.6,t*.7))-.5)*.5*y;float x=abs(u.x-.5+sw)*2.;float w=.62*pow(1.-y,.62)*(.72+.5*smoothstep(0.,.16,y));float f=n(vec2(u.x*7.,y*4.6-t*3.4))*.62+n(vec2(u.x*15.,y*9.-t*5.6))*.38;float v=1.-x/max(w,.001);v+=(f-.52)*(1.1+y*1.7);v-=y*.42;if(v<.04)discard;vec3 c=v<.26?vec3(.8,.13,.01):v<.52?vec3(1.3,.36,.015):v<1.02?vec3(1.55,.7,.04):vec3(1.75,1.2,.22);gl_FragColor=vec4(c*g,1.);}`});
 const alev={g:mesh(new T.PlaneGeometry(1.25,1.42).translate(0,.7,0),alevM,0,0,0,false),tik(){alev.g.rotation.y=Math.atan2(K.position.x-(D.x-4.7),K.position.z-(D.kz+3.1))}},alev2=duman(14,{renk:0xffa030,hiz:.42,yay:.9,boy:3.4,b0:.075,b1:.03,op:1,ruz:.5,isikli:1}),is_=duman(8,{renk:0x9a9a9a,hiz:.16,yay:.7,boy:4.5,b0:.4,b1:2,op:.16,ruz:1.6});alev.g.position.set(-4.7,.2,3.1);alev2.g.position.set(-4.7,.18,3.16);kampG.add(alev2.g);is_.g.position.set(-4.7,1.1,3.1);kampG.add(alev.g,is_.g);const atI=new T.PointLight(0xff8a3a,0,17,1.5);S.add(atI);
 const san=(x,z,r,c)=>{const g=new T.Group();for(const q of[-.26,.26]){for(const s of[-1,1]){const l=mesh(cyl(.018,.018,.78,5),mat(0x3a3d40),0,.32,q);l.rotation.z=s*.62;g.add(l)}}const o=mesh(box(.5,.04,.52),mat(c,{roughness:1}),0,.44,0),a=mesh(box(.04,.56,.52),mat(c,{roughness:1}),-.29,.74,0);a.rotation.z=.25;g.add(o,a);g.position.set(x,0,z);g.rotation.y=r;kampG.add(g);return g};san(-6.1,3.2,0,0xc8452f);const san2=san(-3.6,4.4,2.5,0x1f6f78);
 const mangal=new T.Group();mangal.add(mesh(cyl(.26,.17,.2,12),mat(0x24272a,{metalness:.4}),0,.62,0),mesh(cyl(.25,.25,.03,12),mat(0x9aa0a3,{metalness:.7}),0,.73,0));for(let i=0;i<3;i++){const l=mesh(cyl(.015,.015,.66,5),mat(0x8d9396),Math.cos(i*2.1)*.15,.29,Math.sin(i*2.1)*.15);mangal.add(l)}mangal.position.set(4.6,0,2.9);kampG.add(mangal);
 const jen=new T.Group();jen.add(mesh(box(.62,.42,.42),mat(0xd9a21b,{roughness:.5}),0,.28,0),mesh(box(.68,.06,.46),mat(0x25282b),0,.52,0),mesh(box(.68,.06,.46),mat(0x25282b),0,.05,0));jen.position.set(5.6,0,1.6);kampG.add(jen);const kap=mesh(cyl(.13,.1,.08,10),mat(0x1f6f78),-1.9,.04,3.9);kampG.add(kap);
 onM[0]=otM.clone();onM[0].onBeforeCompile=otM.onBeforeCompile;const onG=new T.Group();kampG.add(onG);for(let i=0;i<26;i++){const x=-11+h2(i,1)*20,z=7+h2(i,2)*3.4;const m=mesh(i%4?PG('ot'):PG('kaya'),onM[i%4?0:1],x,0,z);m.scale.setScalar(i%4?.35+h2(i,3)*.45:.06+h2(i,3)*.13);m.rotation.y=i;onG.add(m)}const hale=[0,1].map(()=>{const s=new T.Sprite(new T.SpriteMaterial({map:yumusak,color:0xffe2a6,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.75}));s.scale.setScalar(1.7);s.visible=false;S.add(s);return s});const golge=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:yumusak,color:0x000000,transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));golge.scale.set(8.4,1,3.9);S.add(golge);const golgeK=golge.clone();golgeK.material=golge.material.clone();golgeK.material.opacity=.4;golgeK.scale.set(1.5,1,.85);S.add(golgeK);const farl=[];{const l=new T.SpotLight(0xffe7b8,0,85,.46,.7,1.05);S.add(l,l.target);farl.push(l)}
 // trafik ve hayvan
 const trafik=[];const RN=[0xb63a2f,0x2f5f8a,0xe6e2d6,0x3f6b4a,0x8d9396,0xd9a21b,0x24323a];for(let i=0;i<6;i++){const m=yapArac(['oto','pikap','tir','oto','pikap','oto'][i],RN[i]);m.visible=false;S.add(m);trafik.push({m,x:0,v:0,w:1.2+i*2.7,y:i%3!==1})}
 function hayvanSil(){if(hayvan){sil(hayvan.m);hayvan=null}}
 let hayvan=null;const kuslar=[];for(let i=0;i<7;i++){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.5,0,1.2,.25,0,.2,0,0,0,.25,0,-.2,-.5,0,-1.2],3));const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0x2a2d30,side:2}));S.add(m);kuslar.push(m)}

 // ---- yayalar, otlayan hayvanlar, neon ----
 const yaya=[],suru=[];const YG=[{ceket:0xb8562f,tip:'kisa',sakal:false,sac:0x2a1f18},{ceket:0x4f7d6a,tip:'uzun',sakal:false,ten:0xb57a50,sac:0x1a1310},{ceket:0xc7a23a,tip:'sapkali',sapka:0x3b4a6b,ten:0x8a5a3c,sac:0x15100d}];
 let neonM=null;function canlandir(b,sehir,x){for(const y of yaya.splice(0))y.o.g.visible=false;for(const h of suru.splice(0)){S.remove(h.m);h.m.geometry.dispose()}
  if(sehir)YG.slice(0,dusuk?2:3).forEach((g,i)=>{const o=g.o||(g.o=yapInsan(g));S.add(o.g);o.g.visible=true;yaya.push({o,x:x-14+i*11,v:(i%2?-1:1)*(1+i*.17),z:-6.7-i*.8,f:i*2,x0:x})});
  else{const ad=HAZARD[b],h=HAYVAN[ad];if(h)for(let i=0;i<4;i++){const m=yapHayvan(h[0],h[1],h[2],ad);const X=x-24+i*13+h2(i,tohum)*8,zr=-(17+h2(i+3,tohum)*15);const y=yuk(X,zr);if(y<DENIZ+.8){m.geometry.dispose();continue}m.position.set(X,y,zr+yolZ(X));m.rotation.y=h2(i,tohum+5)*6;S.add(m);suru.push({m,r:m.rotation.y,f:i})}}
  if(sehir){const g=new T.Group();g.add(mesh(box(9,4.6,6),mat(0x3a2c44,{roughness:1}),0,2.3,0),mesh(box(9.4,.3,6.4),mat(0x241b2c),0,4.7,0),mesh(box(1.5,2.4,.1),mat(0x120d18),-2.4,1.2,3.03));neonM=new T.MeshStandardMaterial({map:yazi('AMHANE',{w:512,h:128,bg:'#1a1022',fg:'#ff5ea8',font:'700 116px "Jersey 20", monospace'}),emissive:0xffffff,emissiveIntensity:.2});neonM.emissiveMap=neonM.map;g.add(mesh(new T.PlaneGeometry(6.2,1.55),neonM,.6,3.4,3.08,false));const hl=new T.Sprite(new T.SpriteMaterial({map:yumusak,color:0xff4a9a,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));hl.scale.set(11,6,1);hl.position.set(.6,3.3,3.4);g.add(hl);neonM.hl=hl;const X=x+15.5;g.position.set(X,yolY(X)-.1,-15.5+yolZ(X));g.rotation.y=-.2;S.add(g);ekler.push({g})}else neonM=null}
 // ---- durum ----
 const D={hafif:false,x:0,hiz:0,hedefHiz:0,saat:9,hedefSaat:9,mod:'kamp',kam:'yan',z:2.1,kampZ:13.5,yan:0,hava:'acik',havaK:0,yagisK:0,karK:0,bulutK:.35,enlem:40,aurora:0,t:0,sars:0,orbit:0,orbY:0,yak:1,ofs:[0,0],kopekX:-2.9,kopekH:-2.9,esya:{},varisX:null,ates:true};
 const kp_=new T.Vector3(),kh=new T.Vector3();let ilkK=true;
 // saat: [saat, üst, ufuk, güneş rengi, güneş gücü, gök, yer, gök gücü, pozlama]
 const Gz=[[0,0x070d1f,0x16233c,0x8fb0e8,.85,0x54709c,0x1c2530,.95,1.25],[5,0x14203f,0x4b4a66,0x9db4e0,.7,0x6b7da8,0x2a2c38,.95,1.2],[6.4,0x4f7fb4,0xf2b58a,0xffb070,2,0xa9bfe0,0x6b5a4a,1.2,1.05],[8.5,0x2b78cc,0xb9dcf0,0xffe2b4,3.3,0xc4dcf2,0x8a7a5a,1.45,1],[13,0x1f6cc8,0xa6d4f0,0xfff4dc,3.7,0xcfe4f6,0x94845e,1.5,.98],[16.5,0x2f74c4,0xd8dccf,0xffe0a4,3.4,0xc8d8ea,0x8f7a58,1.4,1],[18.6,0x44609e,0xffa860,0xffb678,3,0xcfc6e6,0x9a7a6a,1.75,1.04],[19.8,0x3a4a86,0xf07a50,0xff8a5c,1.9,0xb0a2d6,0x74586a,1.6,1.1],[20.8,0x141d42,0x5e4668,0x9aa6e0,.7,0x6a6f9c,0x2c2834,1,1.2],[22,0x080e22,0x1b2a4a,0x9dbcf0,1.7,0x7296cc,0x34456a,1.75,1.3],[24,0x070d1f,0x16233c,0x8fb0e8,.85,0x54709c,0x1c2530,.95,1.25]].map(a=>[a[0],...[1,2,3].map(i=>new T.Color(a[i])),a[4],new T.Color(a[5]),new T.Color(a[6]),a[7],a[8]]);
 const gri=new T.Color();
 function isikla(){let s=((D.saat%24)+24)%24;const kutup=D.yazgece||0;if(kutup&&(s>20||s<6))s=s>20?lerp(s,19.4,kutup):lerp(s,6.4,kutup);let i=0;while(Gz[i+1][0]<s)i++;const a=Gz[i],b=Gz[i+1],t=(s-a[0])/(b[0]-a[0]);const mx=k=>a[k].clone().lerp(b[k],t);const kap_=D.havaK;const gece=1-ss(5,6.6,s)+ss(19.9,21.2,s);const ge=sat(gece),aksam=ss(17.5,19,s)*(1-ge);
  toz.g.children.forEach(q=>q.material.color.set(biyom(D.x)[0].yer[0]).lerp(gU.ufuk.value,.45));gU.ust.value.copy(mx(1)).lerp(gri.set(0x7f8d98).multiplyScalar(lerp(.95,.1,ge)),kap_*.8);gU.ufuk.value.copy(mx(2)).lerp(gri.set(0xb4bec4).multiplyScalar(lerp(.95,.13,ge)),kap_*.8);const[bi,bj,bt]=biyom(D.x+60);const pus=lerp(bi.pus||0,bj.pus||0,bt);gU.sirt.value=lerp(bi.sirt,bj.sirt,bt);gU.sirtR.value.set((bt>.5?bj:bi).yer[1]).lerp(gU.ust.value,.55).multiplyScalar(lerp(1,.16,ge));gU.kay.value=D.x*.00035;
  S.fog.color.copy(gU.ufuk.value);S.fog.near=lerp(lerp(lerp(85,45,aksam),30,pus),18,D.yagisK*.8);S.fog.far=lerp(lerp(lerp(700,540,aksam),420,pus),260,D.yagisK*.75);dU.sis.value.set(S.fog.near,S.fog.far);
  const el=ge>.5?.9:Math.max(.13,Math.sin(Math.PI*sat((s-4.7)/14.6))*1.05),az=ge>.5?.7:lerp(.9,-.95,sat((s-6)/14));
  gU.gun.value.set(Math.sin(az)*.8,el,lerp(.55,-.75,aksam)-(s<8?.0:0)).normalize();const gd=D.g0;gunes.color.copy(mx(3));gunes.intensity=lerp(a[4],b[4],t)*(1-kap_*.72);gunes.position.copy(gunes.target.position).addScaledVector(gU.gun.value,95);
  gU.gunR.value.copy(gunes.color).multiplyScalar((1-kap_*.9)*lerp(1,.55,ge));gok.color.copy(mx(5));gok.groundColor.copy(mx(6));gok.intensity=lerp(a[7],b[7],t)*(1+kap_*.25);dolgu.intensity=lerp(.55,.42,ge)+aksam*.75;dolgu.color.set(ge>.5?0x9ab4e0:0xffe6cc);R.toneMappingExposure=lerp(a[8],b[8],t);
  gU.yildiz.value=ge*(1-kap_*.95);gU.isik.value+=(D.aurora*ge*(1-kap_)-gU.isik.value)*.05;gU.bulut.value=lerp(D.bulutK,1,kap_);gU.bR.value.set(0xffffff).lerp(gU.ufuk.value,.35+aksam*.4).multiplyScalar(lerp(1,.14,ge)*lerp(1,.72,kap_));
  dU.isi.value=lerp(1,.12,ge)*(1-kap_*.3);const ks=(bt>.5?bj:bi);onM[0].color.set((ks.prop.find(p=>p[0]==='ot')||[])[6]||0xb9b45e);onM[1].color.set(ks.kaya);onG.visible=!ks.duz;dU.derin.value.set(ks.plaj?0x1f8fa0:ks.gol?0x1f7f92:0x1f5f7c);dU.sig.value.set(ks.plaj?0x6fd0c4:ks.gol?0x58c0bd:0x4c9a9c);kuleM.forEach(m=>m.emissiveIntensity=ge*1.5+aksam*.4);pgU.value=ge+aksam*.35;return ge}
 function esyaGoster(e){D.esya=e;if(!kar_)return;const v=k=>(e[k]||0)>0;kar_.canak.visible=v('internet');kar_.panel2.visible=v('panel');kar_.yedek.visible=v('lastik');kar_.tv.visible=v('konsol');kar_.pc.visible=v('laptop');kar_.keyif.visible=v('keyif');mangal.visible=v('mangal');jen.visible=v('jenerator')}
 const A={D,R,S,K,
  karavan(spec){if(kar_){birak(kar_.g)}kar_=null;if(!spec)return;kar_=yapKaravan(spec);S.add(kar_.g);esyaGoster(D.esya)},
  esya:esyaGoster,
  kopekKoy(k){if(kopek)birak(kopek.g);kopek=null;if(k){kopek=yapKopek(k.renk);S.add(kopek.g)}kap.visible=!!k},
  misafirKoy(g){if(misafir){birak(misafir.g)}misafir=null;if(g){misafir=yapInsan(g);S.add(misafir.g)}},
  // sahneyi kurar: baslangic biyomu, bitiş biyomu, geçiş yeri (0-1), mesafe, varılacak durak
  kur({b0,b1=b0,gecis=1,mesafe=0,kar=0,tohumN=1,anitAd,isim,varis=false,basIsim,basAnit,sehir=false,canli=false,yakitLazim=false}){temizle();karO=kar;tohum=1+(tohumN*37%97);D.x=0;const son=mesafe;segs=[{x:-1e9,b:b0}];if(b1!==b0)segs.push({x:son*gecis,b:b1});kampX=son;kentsel.length=0;kampBakis=varis?bakis[anitAd]||0:0;yolSus(son,yakitLazim);yolKur(son);if(varis)anit(anitAd,son,isim);if(basAnit!==undefined&&mesafe>0)anit(basAnit,0,basIsim);ilkK=true;yR=null;guncelle(0,true);canlandir(b1,sehir&&canli,canli?son:-900)},
  kampa(x=D.x){D.mod='kamp';D.hiz=D.hedefHiz=0;D.x=x;kampX=x;if(Math.abs(D.z-D.kampZ)>6)D.z=D.kampZ;D.yan=.001;D.sag=0},
  yola(){D.mod='yol';D.sag=0;D.mola=0;D.orbit=0;D.varY=!azHareket},
  hayvanKoy(biy,mes=70){hayvanSil();const ad=HAZARD[biy]||'geyik',h=HAYVAN[ad];const m=yapHayvan(h[0],h[1],h[2],ad);S.add(m);hayvan={m,x:D.x+mes,z:-7,ad,t:0,k:0};return ad},
  hayvanUzak:()=>hayvan?hayvan.x-D.x:null,hayvanKac(){if(hayvan)hayvan.k=1},
  nokta(id){const v=new T.Vector3();if(id==='kopek'){if(!kopek)return null;kopek.g.getWorldPosition(v);v.y+=.75}else if(id==='ates')v.set(D.x-4.7,yolY(D.x)+.9,D.kz+3.1);else if(id==='mangal')v.set(D.x+4.6,yolY(D.x)+.95,D.kz+2.9);else if(id==='jen')v.set(D.x+5.6,yolY(D.x)+.75,D.kz+1.6);else{const n=kar_?.nokta[id];if(!n)return null;v.set(...n).applyMatrix4(kar_.g.matrixWorld)}return v},
  ekran(v,w,h){const p=v.clone().project(K);return p.z<1?{x:(p.x+1)/2*w,y:(1-p.y)/2*h}:null},
  sars(){D.sars=1},molalar:()=>molalar,
  boyut(w,h,pr){const dp=pr||globalThis.devicePixelRatio||1,cz=D.ince||360,px=Math.max(1,Math.round(Math.min(w*1.15,h)*dp/(w<h?cz*.92:cz)));const lw=Math.ceil(w*dp/px),lh=Math.ceil(h*dp/px);R.setPixelRatio(1);R.setSize(lw,lh,false);H.boyut(lw,lh);const cs=R.domElement.style;cs.width=lw*px/dp+'px';cs.height=lh*px/dp+'px';D.px=px/dp;K.aspect=w/h;D.w=w;D.h=h;K.updateProjectionMatrix()},
  derle(){[...hale,yagis,kar].forEach(o=>o.visible=true);R.compile(S,K)},
  golgeAc(b){R.shadowMap.enabled=b;gunes.castShadow=b;R.shadowMap.needsUpdate=b},
  hafif(b){D.hafif=!!b;A.golgeAc(!b);for(const g of parcalar.values())g.children.forEach(yogunluk)},
  foto(){A.ciz();const c=document.createElement('canvas'),s=R.domElement,w=Math.min(s.width,240),h=Math.min(s.height,160);c.width=w;c.height=h;c.getContext('2d').drawImage(s,(s.width-w)/2,Math.max(0,(s.height-h)*.45),w,h,0,0,w,h);return c.toDataURL('image/png')},
  // Kişi ya da köpeğin piksel portresi, aynı hatla çizilir
  portre(o,zemin){const G=o.g,sah=new T.Scene();sah.background=new T.Color(zemin||0x3b6f86).convertSRGBToLinear?.()||null;sah.background=new T.Color(zemin||0x3b6f86);const l=new T.DirectionalLight(0xfff0d8,3.2);l.position.set(3,4,5);sah.add(l,new T.HemisphereLight(0xcfe0ff,0x7a6a5a,1.4),G);const k=new T.PerspectiveCamera(o.kopek?20:14,1,.1,50);k.position.set(1.35,o.kopek?.86:.9,1.55);k.lookAt(o.kopek?.16:.02,o.kopek?.62:.77,0);const e=[H.rt.width,H.rt.height];const ce=R.domElement;const sw=ce.width,sh=ce.height;R.setSize(56,56,false);H.boyut(56,56);const pz=R.toneMappingExposure;R.toneMappingExposure=1;H.ciz(sah,k);const u=ce.toDataURL('image/png');R.toneMappingExposure=pz;R.setSize(sw,sh,false);H.boyut(...e);G.traverse(m=>{if(m.isMesh)m.geometry.dispose()});return u},
  mekan(b){if(b&&!D.am)D.am=yapAmhane(yumusak);D.mekan=!!b},tik(dt){tik(dt);if(D.mekan)D.am.tik(D.t,K.aspect,D)},ciz(){D.mekan?H.ciz(D.am.S,D.am.K):H.ciz(S,K)},isin(x,z){const c=new T.Raycaster(new T.Vector3(x,60,z),new T.Vector3(0,-1,0));return c.intersectObjects([...parcalar.values()].map(g=>g.children[0]))[0]?.point.y},yolY,bilgi:()=>({...R.info.render,geo:R.info.memory.geometries}),B};
 function tik(dt){dt=Math.min(dt,.06);D.t+=dt;const t=D.t,k=1-Math.exp(-dt*1.6);D.hiz+=(D.hedefHiz-D.hiz)*(1-Math.exp(-dt*(D.hedefHiz<D.hiz?1.9:.85)));if(D.hiz<.05&&!D.hedefHiz)D.hiz=0;D.x+=D.hiz*dt;D.saat+=(D.hedefSaat-D.saat)*(D.mod==='yol'?0:1-Math.exp(-dt*1.7));
  const yk=D.hava==='yagmur'?.75:D.hava==='firtina'?1:0,kk=D.hava==='kar'?1:0,hk=D.hava==='firtina'?1:yk||kk?.8:D.hava==='bulut'?.42:0;D.yagisK+=(Math.max(yk,kk*.8)-D.yagisK)*k*.6;D.karK+=(kk-D.karK)*k*.6;D.havaK+=(hk-D.havaK)*k*.6;yU.op.value=yk?D.yagisK*.34:Math.max(0,yU.op.value-dt);kU.op.value=D.karK*.9;yagis.visible=yU.op.value>.01;kar.visible=kU.op.value>.01;{const tr=TOZ[bAd(D.x)],h=tr&&!karO&&D.yagisK<.15?.9*(1-(D.ge||0)*.75):0;tU.op.value+=(h-tU.op.value)*k*.5;if(tr)tU.r.value.set(tr);ucusan.visible=tU.op.value>.05}yU.t.value=t;yU.ruz.value=(D.hava==='firtina'?11:3)+D.hiz*.75;yU.hiz.value=26;gU.t.value=t;dU.t.value=t;
  const x=D.x,yy=yolY(x),e=.5,eg=Math.atan2(yolY(x+e)-yolY(x-e),2*e),ya=-Math.atan2(yolZ(x+e)-yolZ(x-e),2*e);const hz=D.mod!=='yol'||D.sag?D.kampZ:D.mola?5.6:2.1;const oz=D.z;D.z+=(hz-D.z)*(1-Math.exp(-dt*(D.hiz>.5?(D.sag?1.7:.9):D.mod==='yol'?0:3)));const kz=yolZ(x)+D.z;D.kz=kz;const kampta=D.mod!=='yol';
  if(kar_){const g=kar_.g;g.position.set(x,yy+(D.hiz>.5?Math.sin(t*13)*.008+Math.sin(t*5.1)*.012:0),kz);g.rotation.set(D.hiz>.5?Math.sin(t*2.3)*.006:0,kampta?0:ya-(D.z-oz)*.5,kampta?0:eg);golge.visible=true;golge.position.set(x-.1,yy+.075,kz);golge.rotation.y=g.rotation.y;kar_.teker.forEach(w=>w.rotation.z-=D.hiz*dt/.41);D.yan+=((D.mod==='kamp'&&D.hiz<.2?1:0)-D.yan)*(1-Math.exp(-dt*2.2));kar_.yan.rotation.x=-ss(0,1,D.yan)*1.64;const ge=D.ge||0;kar_.cikart.forEach((c,i)=>c.visible=i<(D.cik??3));kar_.ampul.emissiveIntensity=kampta?.3+ge*2.4:0;kar_.lamba.emissiveIntensity=.5+ge*2;kar_.icIsik.intensity=(kampta?2.2+ge*4.6:ge*3)*(D.akuYok?.15:1);kar_.farMat.emissiveIntensity=!kampta&&(ge>.3||D.havaK>.5)?3:.15;kar_.stopMat.emissiveIntensity=D.hedefHiz<D.hiz-1?3:.25;kar_.ekranMat.emissiveIntensity=D.oyun?1.3+Math.sin(t*9)*.25:.12;g.updateMatrixWorld()}
  farl.forEach((l,i)=>{const on=kar_&&!kampta&&((D.ge||0)>.3||D.havaK>.6);l.intensity=on?260:0;l.position.set(x+3.3,yy+1.05,kz);l.target.position.set(x+26,yolY(x+26)-.3,yolZ(x+26)+2.1);hale.forEach((h,k)=>{h.visible=on&&k<2;h.position.set(x+3.35,yy+.94,kz+(k?.76:-.76))})});
  kampG.visible=kampta&&!!kar_;kampG.position.set(x,yy,kz);alev.g.visible=alev2.g.visible=is_.g.visible=D.ates;if(kampG.visible){alev.tik(t);alev2.tik(t+3);is_.tik(t);atI.position.set(x-4.7,yy+1.1,kz+3.3);atI.intensity=D.ates?(9+Math.sin(t*13)*2+Math.sin(t*7.7)*1.6)*(.35+(D.ge||0)*1.5):0}else atI.intensity=0;san2.visible=!!misafir;
  insan.g.visible=!!kar_;if(kar_){if(!kampta){insan.g.position.set(1.42,1.26,-.45).applyMatrix4(kar_.g.matrixWorld);insan.g.rotation.set(0,kar_.g.rotation.y,kar_.g.rotation.z);insan.g.scale.setScalar(.92);insan.poz('surus',t)}else{insan.g.scale.setScalar(1.05);if(D.poz==='pisir'){insan.g.position.set(x+4.6,yy+.86,kz+3.6);insan.g.rotation.set(0,Math.PI/2,0);insan.poz('pisir',t)}else{insan.g.position.set(x-6.05,yy+.4,kz+3.2);insan.g.rotation.set(0,-.05,0);insan.poz('otur',t)}}}
  if(misafir){misafir.g.visible=kampta;misafir.g.position.set(x-3.6,yy+.42,kz+4.4);misafir.g.rotation.y=2.5;misafir.g.scale.setScalar(1.02);misafir.poz('otur',t+3)}
  if(kopek){const g=kopek.g;if(!kampta&&kar_){g.position.set(1.5,1.16,.5).applyMatrix4(kar_.g.matrixWorld);g.rotation.set(0,kar_.g.rotation.y-.55,0);g.scale.setScalar(.95);kopek.poz(D.hiz>6?'cam':'otur',t)}else{g.scale.setScalar(1.12);const hx=D.kopekH??(D.kopekH=-2.9),mv=hx-(D.kopekX??-2.9);if(Math.abs(mv)>.06){D.kopekX+=Math.sign(mv)*dt*1.3;g.rotation.set(0,mv>0?0:Math.PI,0);kopek.poz('yuru',t)}else{g.rotation.set(0,-.55,0);kopek.poz('otur',t);D.kopekS=(D.kopekS??7)-dt;if(D.kopekS<0){D.kopekS=9+h2(t*7,3)*12;D.kopekH=[-2.9,-1.6,.6,-2.4,1.2][Math.floor(h2(t*11,5)*5)]}}g.position.set(x+(D.kopekX??-2.9),yolY(x+(D.kopekX??-2.9))-.01,kz+3.75);golgeK.position.copy(g.position);golgeK.position.y+=.05}}golgeK.visible=!!kopek&&kampta;
  toz.g.visible=D.mod==='yol'&&D.hiz>7&&!!kar_&&D.yagisK<.2;if(toz.g.visible){toz.tik(t);toz.g.position.set(x-3.1,yy+.1,kz+.5)}
  {const b=biyom(x)[0],v=kampta&&(D.ge||0)>.6&&D.yagisK<.2&&!karO&&!b.duz&&!b.kule&&b.yer[0]!==0xc9713f;bocek.forEach((q,i)=>{q.visible=v;if(v){q.position.set(x-10+i*1.35+Math.sin(t*.3+i*2)*1.4,yy+.6+Math.sin(t*.5+i*1.7)*.5+(i%4)*.35,kz-4+(i%5)*2.1+Math.cos(t*.27+i)*1.1);q.material.opacity=Math.max(0,Math.sin(t*1.7+i*2.3))}})}
  // trafik
  trafik.forEach((c,i)=>{if(!c.m.visible){c.w-=dt*(D.hiz>4||kampta?1:.4);if(c.w<0){c.m.visible=true;c.v=c.y?-(20+i*1.5):kampta?21+i:Math.max(12,D.hiz+7);c.x=x+(c.v<0?(kampta?330:460):-150)}}else{c.x+=c.v*dt;if(c.x<x-170||c.x>x+480){c.m.visible=false;c.w=(D.tenha?14:5)+h2(t*3,i)*16}const z=c.v<0?-2.1:(kampta?2.1:-2.1);if(c.v>0&&!kampta){c.m.visible=false;c.w=9}c.m.position.set(c.x,yolY(c.x)+.05,yolZ(c.x)+z);c.m.rotation.y=(c.v<0?Math.PI:0)-Math.atan2(yolZ(c.x+1)-yolZ(c.x-1),2)}});
  if(hayvan){const h=hayvan;h.t+=dt;const ya_=h.x-x;const tz=h.k?-13:ya_<48?2.1:-6.5;h.z+=Math.sign(tz-h.z)*Math.min(Math.abs(tz-h.z),dt*(h.k?7:3.4));h.m.position.set(h.x,yolY(h.x)+Math.abs(Math.sin(h.t*9))*.05*(Math.abs(tz-h.z)>.1),yolZ(h.x)+h.z);h.m.rotation.y=h.k?Math.PI/2:Math.abs(tz-h.z)>.1?-Math.PI/2:-.4;if(ya_<-60)hayvanSil()}
  kuslar.forEach((b,i)=>{b.visible=(D.ge||0)<.5&&D.yagisK<.3;const u=(t*.012+i*.01)%1;b.position.set(x-120+u*260+i%3*3,yy+26+i*1.1+Math.sin(t+i)*1,yolZ(x)-90-i*2.4);b.scale.set(1.3,1,1+.0*i);b.rotation.x=Math.sin(t*5+i)*.35;b.scale.z=1.1+Math.sin(t*6+i)*.35});
  for(const y of yaya){y.x+=y.v*dt;if(Math.abs(y.x-y.x0)>24)y.v*=-1;y.o.g.position.set(y.x,yolY(y.x)+.8,yolZ(y.x)+y.z);y.o.g.rotation.y=y.v>0?0:Math.PI;y.o.poz('yuru',t+y.f)}for(const h of suru){const q=Math.sin(t*.35+h.f*2);h.m.rotation.y=h.r+q*.25;h.m.rotation.z=-Math.max(0,Math.sin(t*.5+h.f*1.7))*.16}if(neonM){const n=(D.ge||0)>.4?(Math.sin(t*23)>.96?.4:1.5):.2;neonM.emissiveIntensity=n;neonM.hl.material.opacity=n>1?.32:0}
  ekler.forEach(e=>e.tik?.(t,dt));guncelle(x);
  // KAMERA
  const dar=K.aspect<1,hg=new T.Vector3(),hp=new T.Vector3();let fov=36;const cx=x,mo=D.mod==='yol'?D.kam:D.mod;const [bi]=biyom(x);
  // Dikey ekranda isim levhası karavanın arkasında kalıyor; ad zaten üst göstergede.
  for(const e of ekler)if(e.lv)e.lv.visible=!(dar&&mo==='kamp');
  if(mo==='kamp'){
   const dik=dar&&kampBakis,yakin=dik>=.4,kisa=!dar&&kampBakis&&D.h<500;
   const temel=dar?11.2/Math.max(.44,K.aspect):Math.max(11,21/Math.min(1.9,K.aspect));
   // Dikey ekranda derinlik, kısa yatay ekranda üst gösterge için pay bırak.
   const uz=(dik?Math.max(20,temel+2+(D.h<720?8:0))+(yakin?2.5:0):kisa?Math.max(14.5,temel):temel)*D.yak;
   const cX=x+(dar?.1:-1.5),a=D.orbit*.5+(dik||.07);
   const hedef=yakin?5.12:dik?4.14:kisa?2.78:1.9;
   const goz=yakin?6.78:dik?hedef-.067*uz:kisa?1.48:1.75;
   hg.set(cX,yy+hedef,kz+.4);
   hp.set(cX+Math.sin(a)*uz,yy+goz+D.orbY*2.4+(D.yak>1.3?1.4*(D.yak-1):0),kz+1.2+Math.cos(a)*uz)
  }
  else if(mo==='vitrin'){const uz=dar?19:10;const a=.55+Math.sin(t*.22)*.5;hg.set(x-.2,yy+1.45,kz);hp.set(x+Math.sin(a)*uz,yy+2.3,kz+Math.cos(a)*uz)}
  else if(mo==='arka'){hg.set(x+16,yolY(x+16)+1.7,yolZ(x+16)+1.6);hp.set(x-(dar?13.5:10.5),yolY(x-9)+4.3,yolZ(x-9)+2.3);fov=dar?58:48}
  else if(mo==='surucu'){hg.set(x+34,yolY(x+34)+1.3,yolZ(x+34)+1);hp.set(x+2.9,yy+2.05,kz-.35);fov=dar?72:58}
  else{const uz=dar?27:16.5,s=Math.sin(t*.07);hg.set(x+(dar?1.2:2.6)+s*1.6,yy+2.5,yolZ(x)+(dar?0:0));hp.set(x+(dar?3:4.5)+s*5.5,yy+3.3+Math.sin(t*.05)*.7,yolZ(x)+2.1+uz);fov=dar?44:36;const a=(1-ss(8,120,x))*(D.varY?1:0);hp.y+=a*4;hp.z+=a*9;hg.x+=a*(dar?.5:2);hg.y+=a*2.6;if(D.mola){hp.z+=5;hp.y+=1.4;hg.y+=1}}
  if(D.orbit&&mo==='yan')hp.x-=D.orbit*8;
  const sabit=mo==='surucu'||ilkK;const ku=sabit?1:1-Math.exp(-dt*(mo==='kamp'||mo==='vitrin'?2.6:3.4));if(!ilkK&&D.hiz){kp_.x+=D.hiz*dt;kh.x+=D.hiz*dt}kp_.lerp(hp,ku);kh.lerp(hg,ku);ilkK=false;const yer=yuk(kp_.x,kp_.z-yolZ(kp_.x))+.7;if(kp_.y<yer&&mo!=='surucu')kp_.y=yer;K.position.copy(kp_);if(D.sars>0&&!azHareket){D.sars=Math.max(0,D.sars-dt*1.8);K.position.y+=Math.sin(t*50)*.12*D.sars;K.position.x+=Math.sin(t*43)*.1*D.sars}K.lookAt(kh);K.fov+=(fov-K.fov)*ku;
  if(D.w){const[ox,oy]=D.ofs;D.ox=(D.ox||0)+((ox-(D.ox||0))*Math.min(1,dt*6));D.oy=(D.oy||0)+((oy-(D.oy||0))*Math.min(1,dt*6));K.setViewOffset(D.w,D.h,D.ox,D.oy,D.w,D.h)}
  gunes.target.position.set(x+4,yy,kz-8);dolgu.position.set(x+4,yy+9,kz+30);dolgu.target.position.set(x,yy+1,kz);D.ge=isikla();if(yR===null||(Math.abs(yR-D.saat)>1.6&&D.mod==='kamp'))yansit();rzU.value+=((D.hava==='firtina'?2.2:D.hava==='acik'?.35:.8)-rzU.value)*k;kubbe.position.set(K.position.x,yy-6,K.position.z);deniz.position.x=x;dU.kam.value.copy(K.position);yU.k.value.copy(K.position);
 }
 R.domElement.addEventListener('webglcontextlost',e=>e.preventDefault());
 return A}
