// Apartman — the estate itself: geometry and shaders behind map3d.js.
//
// Everything solid is merged into a handful of meshes and lit by one small set
// of shaders instead of three's materials: façades whose windows open onto rooms
// (interior mapping: lamps, curtains, television flicker, somebody walking past),
// props that sway, drive, walk or appear when a system wears out, a ground that
// gets wet and mirrors the street lamps, and a sky with weather. Shadows of the
// blocks are computed per pixel from their boxes, so there is no shadow map.
// Units are metres; blocks come from estateLayout() in map3d.js.

const LAMBA_SINIR = 16;

const ORTAK = /* glsl */ `
precision highp float;
uniform float uTime, uNight, uGolge, uKar, uIslak, uSimsek, uYuk, uKalite, uDpr, uFogD;
uniform vec3 uSun, uSunC, uSkyC, uGroundC, uFog, uZen, uUfuk;
uniform vec4 uKutu[10]; uniform int uKutuN;
uniform vec4 uLamba[${LAMBA_SINIR}]; uniform int uLambaN; uniform vec3 uLambaC;
uniform vec4 uFener; uniform float uKes;
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float gur(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return gur(p)*.55+gur(p*2.13+7.)*.29+gur(p*4.31+3.)*.16; }
float golge(vec3 p, vec3 n){
  if(uGolge<.5) return 1.;
  vec3 o=p+n*.12; float s=1.;
  for(int i=0;i<10;i++){ if(i>=uKutuN) break; vec4 k=uKutu[i]; if(k.y>uKes) continue;
    vec3 t1=(vec3(k.x-k.z,0.,k.y-k.w)-o)/uSun, t2=(vec3(k.x+k.z,uYuk,k.y+k.w)-o)/uSun;
    vec3 a=min(t1,t2), b=max(t1,t2); float tn=max(max(a.x,a.y),a.z), tf=min(min(b.x,b.y),b.z);
    if(tf>max(tn,.03)) s=min(s,1.-clamp((tf-max(tn,0.))*1.6/(1.+.09*max(tn,0.)),0.,1.)); }
  return s; }
vec3 gok(vec3 d){ float y=max(d.y,0.); return mix(uUfuk,uZen,1.-exp(-y*3.4)); }
vec3 film(vec3 c){ /* one print stock for everything: calm colour, cool shadows, amber lights */
  float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,.84); c*=mix(vec3(.9,.98,1.1),vec3(1.07,1.,.9),smoothstep(.0,.42,l)); c*=1.12;
  c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
vec3 lambalar(vec3 p, vec3 n){ vec3 t=vec3(0.); for(int i=0;i<${LAMBA_SINIR};i++){ if(i>=uLambaN) break; vec3 l=uLamba[i].xyz-p; float d2=dot(l,l); if(d2>620.) continue; t+=uLamba[i].w*max(dot(n,l)*inversesqrt(d2)*.85+.15,0.)/(1.+d2*.055); } return t*uLambaC*uNight; }
`;

// ---------------------------------------------------------------- façades
const SON = /* glsl */ `
vec3 son(vec3 c, vec3 p){
  float d=length(p-cameraPosition); float f=1.-exp(-pow(d*uFogD,1.6)); c=mix(c,uFog,clamp(f,0.,1.));
  c+=uSimsek*vec3(.32,.38,.5)*(1.-f*.5);
  if(uFener.w>.01){ vec2 q=(gl_FragCoord.xy-uFener.xy)/uFener.z; float r=length(q);
    float isik=smoothstep(1.,.25,r)*1.75+smoothstep(1.5,.7,r)*.16; c=mix(c,c*(.24+isik*2.1)+vec3(1.,.86,.55)*isik*.018,uFener.w); }
  return film(c); }
`;

const CEPHE_V = /* glsl */ `
attribute vec2 aUV; attribute vec3 aB; varying vec3 vP, vN; varying vec2 vU; varying vec3 vB;
void main(){ vP=position; vN=normal; vU=aUV; vB=aB; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
const CEPHE_F = /* glsl */ `${ORTAK}${SON}
varying vec3 vP, vN; varying vec2 vU; varying vec3 vB;   // vB: block, face (0 front 1 back 2 side 3 city), width
uniform vec4 uDaire[16]; uniform float uBina, uMerdiven, uGuc, uIsi; uniform vec3 uBoya[10];
float kutu(vec2 p, vec2 b){ vec2 d=abs(p)-b; return max(d.x,d.y); }
/* somebody standing a step behind the glass */
float insan(vec2 p, float h){ float bas=length((p-vec2(0.,1.62+.06*h))*vec2(1.,.86))-.125; float boy=kutu(p-vec2(0.,.86),vec2(.2+.05*h,.6))-.05; float omz=length(max(abs(p-vec2(0.,1.36))-vec2(.17+.05*h,.05),0.))-.09; return min(bas,min(boy,omz)); }
vec3 oda(vec2 q, vec3 rd, float h, float h2, vec4 dr, float gen, out float parla){
  const float D=3.6; const float H=2.75; float W=gen;
  vec3 ro=vec3(q,0.); rd.z=max(rd.z,.001);
  vec3 inv=1./(abs(rd)+1e-4)*sign(rd+1e-6);
  float tx=((rd.x>0.?W:-W)-ro.x)*inv.x, ty=((rd.y>0.?H:0.)-ro.y)*inv.y, tz=D/rd.z; float t=min(tz,min(tx,ty)); vec3 p=ro+rd*t;
  vec3 duv=mix(vec3(.86,.74,.56),mix(vec3(.6,.74,.7),vec3(.84,.62,.58),h2),step(.45,h)); duv=mix(duv,vec3(.88,.86,.8),step(.75,h2));
  vec3 c; float ao=1.;
  if(t==tz){ c=duv; c*=1.-.12*step(.5,fract(p.x*3.2+h*7.))*step(.6,h2); /* wallpaper */
    float r=kutu(p.xy-vec2(mix(-.6,.6,h),1.72),vec2(.34,.25)); c=mix(c,vec3(.24,.16,.12),smoothstep(.05,.03,r)); c=mix(c,mix(vec3(.35,.5,.55),vec3(.75,.5,.3),h),smoothstep(.0,-.02,r));
    float kol=kutu(p.xy-vec2(mix(.7,-.7,h),.95),vec2(.42,1.05)); c=mix(c,vec3(.42,.27,.17)*(.8+.2*step(0.,p.x-mix(.7,-.7,h))),smoothstep(.02,.0,kol)*step(.35,h2));
  } else if(t==ty) c=rd.y>0.?vec3(.95,.92,.85):mix(vec3(.5,.33,.2),vec3(.6,.24,.2),step(.5,h2))*(.8+.2*step(.5,fract(p.z*2.)));
  else c=duv*.86;
  /* sofa and table at mid depth */
  float tm=2.2/rd.z; vec3 pm=ro+rd*tm; if(tm<t&&uKalite>.5){ float s=kutu(pm.xy-vec2(mix(-.4,.4,h2),.42),vec2(.8,.36))-.05; vec3 kc=mix(vec3(.45,.17,.15),vec3(.16,.3,.32),h); c=mix(c,kc,smoothstep(.02,.0,s)); }
  vec3 lam=vec3(mix(-.2,.2,h),2.42,1.7); float dl=length(lam-p); float isik=dr.x*(1.55/(1.+dl*dl*.36));
  vec3 ton=mix(vec3(1.,.66,.32),vec3(1.,.86,.62),dr.y);
  vec3 cikis=c*ton*isik;
  /* the lamp itself */
  vec3 lv=lam-ro; float lb=length(cross(rd,lv))/length(rd); cikis+=ton*dr.x*smoothstep(.2,.05,lb)*2.4*step(0.,dot(lv,rd));
  /* television: cold, nervous light from one side */
  float tv=dr.z*(.55+.45*sin(uTime*7.+h*40.)*sin(uTime*3.1+h*9.)+.3*h11(floor(uTime*5.)+h*77.));
  cikis+=c*vec3(.34,.55,1.)*tv*(1.1/(1.+dot(p-vec3(-W,.8,2.4),p-vec3(-W,.8,2.4))*.5));
  parla=dr.x+dr.z*.45;
  if(uKalite>.5&&dr.w>.0){ float tp=1.05/rd.z; vec3 pp=ro+rd*tp; float yer=sin(uTime*.21+h*30.)*W*.62; float gor=smoothstep(.2,.5,sin(uTime*.13+h*50.)+dr.w-.35);
    float s=insan(vec2(pp.x-yer,pp.y),h2); cikis=mix(cikis,cikis*.07,smoothstep(.02,-.02,s)*gor); }
  return cikis; }
void main(){ if(vP.z>uKes) discard;
  vec3 n=normalize(vN), V=normalize(vP-cameraPosition); float u=vU.x, v=vU.y; int yuz=int(vB.y+.5); float blok=floor(vB.x+.5);
  float kat=floor(v/3.), y=v-kat*3.; vec3 tan1=vec3(n.z,0.,-n.x);
  vec3 rl=vec3(dot(V,tan1),V.y,-dot(V,n));
  float px=length(fwidth(vP));
  vec3 boya; float kirli=1.-uBina;
  float cam2=0.;
  if(yuz==3){ float k=h11(blok*3.7); boya=mix(vec3(.4,.37,.33),mix(vec3(.3,.29,.3),vec3(.5,.47,.42),k),h11(blok*9.1)); boya*=.86+.14*step(.06,fract(v/3.)); }
  else { boya=uBoya[int(blok+.5)]; float yakin=clamp(.09/px,0.,1.);
    if(v<3.){ /* polished dark granite underneath, like every good address on the avenue */ boya=vec3(.052,.056,.052)*(.75+.5*gur(vec2(u,v)*23.))*(1.-.35*yakin*(1.-step(.02,fract(u/1.2)))); cam2=.55; }
    else { /* travertine slabs hung in courses, no two cut from the same block */
      vec2 lv=vec2(u/1.2+.5*step(1.,mod(v,1.5)/.75),v/.75); vec2 lf=fract(lv); float ton2=h21(floor(lv)+blok*7.);
      boya*=.9+.14*ton2; boya*=1.-.09*smoothstep(.5,.85,gur(vec2(u*1.1+ton2*9.,v*11.)))*yakin; boya*=mix(1.,.74+.26*step(.018,lf.x)*step(.03,lf.y),yakin*.8); }
    if(yuz==0&&v>=3.){ /* bands of glass mosaic behind the balconies, brass edges */
      float bu=abs(abs(u)-4.8); float bant=step(bu,2.42); vec2 g=fract(vec2(u,v)*5.); float derz=step(.12,g.x)*step(.12,g.y); float tane=h21(floor(vec2(u,v)*5.)+blok);
      float k=mod(blok,4.); vec3 cini=k<.5?vec3(.045,.135,.1):k<1.5?vec3(.15,.036,.044):k<2.5?vec3(.045,.075,.15):vec3(.17,.1,.042);
      cini*=.62+.9*tane+1.5*step(.93,tane); cini=mix(cini*.85,cini*(.35+.65*derz),yakin); boya=mix(boya,cini,bant); cam2=max(cam2,bant*(.4+.6*tane)); float pr=smoothstep(.075+px*.5,.05,abs(bu-2.46)); boya=mix(boya,vec3(.55,.36,.13),pr); cam2=max(cam2,pr*.8); } }
  /* age: rain streaks, patches, cracks */
  float leke=fbm(vec2(u*2.1+blok*9.,v*.09+3.))*fbm(vec2(u*.35,v*.5+blok)); boya*=1.-(.05+.72*kirli)*smoothstep(.2,.52,leke);
  float catlak=smoothstep(.03+px*.6,.0,abs(gur(vec2(u*.5+blok*4.,v*.42))-.5))*smoothstep(.45,.9,kirli+.25*gur(vec2(u,v)*.2)); boya*=1.-catlak*.55;
  if(yuz<3&&v>3.) boya=mix(boya,vec3(.6,.56,.48),.75*smoothstep(.17+px*.4,.15,y)); /* marble string course */
  /* light on the wall */
  float ndl=max(dot(n,uSun),0.); float g=ndl>0.?golge(vP,n):0.;
  float ao=.6+.4*smoothstep(0.,7.,v); if(yuz<3){ ao*=1.-.42*smoothstep(uYuk-3.4,uYuk-1.6,v); ao*=1.-.3*smoothstep(.55,.17,y)*step(3.,v)*step(.17,y); }
  if(yuz==0&&v>3.){ float bal=step(abs(abs(u)-4.8),2.2); ao*=1.-.46*bal*smoothstep(1.35,3.,y); }
  vec3 isik=uSunC*ndl*g+mix(uGroundC,uSkyC,.55+.45*n.y)*ao+lambalar(vP,n);
  vec3 c=boya*isik; if(cam2>.0){ vec3 Rd=reflect(V,n); c+=gok(vec3(Rd.x,abs(Rd.y)*.6+.04,Rd.z))*cam2*(.05+.5*pow(1.-max(dot(-V,n),0.),4.)); }
  float isima=0.; vec3 cam=vec3(0.); float maske=0.; vec2 q=vec2(0.); vec2 yari=vec2(.6,.7); float merkez=0.; bool var=false; int slot=0;
  if(yuz==0){
    if(abs(u)<1.15){ if(kat>0.){ merkez=0.; yari=vec2(.62,.82); q=vec2(u,y-1.5); var=true; slot=9; } }
    else if(kat<1.){ merkez=sign(u)*5.; yari=vec2(3.1,1.08); q=vec2(u-merkez,y-1.42); var=blok<.5; slot=8; if(!var){ float s=abs(u)<3.6?2.4:abs(u)<6.?4.8:7.2; merkez=sign(u)*s; yari=vec2(.72,.66); q=vec2(u-merkez,y-1.65); var=true; slot=0; } }
    else { float s=abs(u)<3.6?2.4:abs(u)<6.?4.8:7.2; merkez=sign(u)*s; bool kapi=s>3.6&&s<6.; yari=kapi?vec2(.95,1.13):vec2(.72,.74); q=vec2(u-merkez,y-(kapi?1.22:1.62)); var=true; slot=kapi?1:0; }
  } else if(yuz==1){ float s=floor((u+9.)/2.25); merkez=(s+.5)*2.25-9.; float k=mod(s,4.); yari=k<.5||k>2.5?vec2(.62,.7):vec2(.3,.42); q=vec2(u-merkez,y-(yari.x>.5?1.62:1.9)); var=true; }
  else if(yuz==2){ merkez=u>0.?3.1:-3.1; yari=vec2(.5,.62); q=vec2(u-merkez,y-1.65); var=abs(u)>1.6&&vN.x<0.; }
  else { float s=floor(u/2.6); merkez=(s+.5)*2.6; yari=vec2(.66,.7); q=vec2(u-merkez,y-1.55); var=abs(u)<vB.z-.8&&v<floor(vB.z*4.)*3.+90.; }
  if(var){ float dk=kutu(q,yari); float cer=.085; 
    if(dk<.0){ maske=1.;
      float id=blok*131.+kat*17.+merkez*3.3+float(yuz)*61.; float h=h11(id), h2=h11(id+7.7), h3=h11(id+3.1);
      vec4 dr; 
      if(yuz==0&&blok<.5&&slot<8){ int f=int(kat+.5)*2+(u>0.?1:0); dr=uDaire[f]; float s1=h11(id+1.9); dr.x*=step(.22,s1+dr.x*.25); dr.z*=step(.55,s1); dr.w*=step(.35,h2); }
      else if(slot==9) dr=vec4(step(kat,uMerdiven)*1.15,1.,0.,0.);
      else if(slot==8) dr=vec4(uDaire[u>0.?1:0].x*1.35,.8,0.,uDaire[u>0.?1:0].w);
      else { float yan=step(h,(yuz==3?.24:mix(.5,.34,clamp(uNight,0.,1.)))*(.6+.4*uGuc)); dr=vec4(yan,h3,step(.86,h2),step(.5,h3)*yan); if(yuz==1&&yari.x<.5) dr=vec4(step(h,.24),1.,0.,0.); }
      dr.x*=uNight; dr.z*=uNight; float tit=uGuc<.5&&h2<(.5-uGuc)*1.8?step(.42,h11(floor(uTime*9.)+id)):1.; dr.x*=tit;
      float parla; vec3 ic;
      if(yuz==3||uKalite<.5){ vec3 ton=mix(vec3(1.,.62,.28),vec3(1.,.84,.58),h3); ic=ton*dr.x*(.5+.4*h2)*(1.-.35*smoothstep(0.,1.,q.y/yari.y*.5+.5)); ic+=vec3(.3,.5,1.)*dr.z*.4; parla=dr.x; }
      else ic=oda(vec2(q.x,q.y+(slot==1?1.22:slot==8?1.42:1.62)),normalize(rl),h,h2,dr,slot==8?3.1:1.5,parla);
      /* curtains and net */
      if(slot<8&&yuz<3){ float ort=mix(.0,.62,h3)*step(.18,h2); float kv=.5+.5*sin(q.x*46.+h*9.); float per=smoothstep(yari.x*(1.-ort),yari.x*(1.-ort)+.03,abs(q.x)); vec3 pr=mix(vec3(.82,.72,.56),mix(vec3(.62,.24,.2),vec3(.3,.44,.42),h),step(.5,h3)); ic=mix(ic,pr*(.35+.4*kv)*(dr.x*vec3(1.,.72,.42)*.62+isik*.22),per);
        float tul=step(.55,h2)*.38; ic=mix(ic,vec3(.95,.9,.8)*(dr.x*vec3(1.,.78,.5)*.55+isik*.25)*(.86+.14*sin(q.x*120.)),tul*(1.-per)); }
      /* glass: sky by day, a dark mirror at night */
      vec3 R=reflect(V,n); float fr=.05+.6*pow(1.-max(dot(-V,n),0.),4.); vec3 ay=gok(vec3(R.x,abs(R.y)*.7+.05,R.z)); vec3 dis=mix(vec3(.018,.024,.034),vec3(.05,.06,.07),1.-uNight)+ay*mix(.34,.1,uNight);
      cam=mix(dis,vec3(0.),clamp(parla,0.,1.)*.8)+ic+ay*fr*.6;
      float cv=max(smoothstep(-cer-.012-px*.4,-cer+.004,dk),slot==1||slot==8?smoothstep(.045+px*.4,.03,abs(abs(q.x)-(slot==8?1.05:.0))):smoothstep(.04+px*.4,.026,abs(q.x)));
      vec3 cerc=(yuz==3?vec3(.4,.38,.35):slot==9?vec3(.42,.28,.11):vec3(.085,.075,.062))*isik*1.1; c=mix(cam,cerc,cv); isima=parla;
    } else if(slot<8&&q.y<0.&&abs(q.x)<yari.x+.12&&q.y>-yari.y-.11&&slot!=1){ c=(yuz==3?vec3(.45,.43,.4):vec3(.62,.58,.5))*isik*1.05; }
    else { /* light spilling onto the reveal */ c*=1.-.22*smoothstep(.16,.0,dk); }
  }
  if(yuz==0&&blok<.5&&kat<1.&&v>2.62&&abs(u)>1.3){ c=mix(c,vec3(.12,.13,.15)*isik,.9); }
  gl_FragColor=vec4(son(c,vP),1.); }`;

// ---------------------------------------------------------------- props
const ESYA_V = /* glsl */ `${ORTAK}
attribute vec3 aC; attribute float aE; attribute vec4 aT; varying vec3 vP, vN, vC, vL; varying float vE;
uniform float uParca[8], uIz[16]; uniform float uLift, uYaprakO, uRuzgar, uGuc; uniform vec3 uYaprak, uYaprak2;
void main(){
  vec3 p=position, n=normal; vC=aC; vE=aE; float t=aT.x;
  if(t>.5&&t<1.5){ /* walker: ellipse around the court, bobbing */ float a=uTime*.09*aT.w+aT.y*6.283; vec2 m=vec2(cos(a),sin(a))*vec2(aT.z,aT.z*.42); vec2 yn=normalize(vec2(-sin(a),cos(a)*.42)*sign(aT.w)); vec2 l=p.xz; p.xz=m+vec2(l.x*yn.y+l.y*yn.x,-l.x*yn.x+l.y*yn.y); n.xz=vec2(n.x*yn.y+n.z*yn.x,-n.x*yn.x+n.z*yn.y); p.y+=abs(sin(uTime*5.+aT.y*20.))*.06; }
  else if(t<2.5&&t>1.5){ /* car on the street */ float L=260.; p.z+=mod(uTime*aT.w+aT.y*L,L)-L*.5; }
  else if(t<3.5&&t>2.5){ /* laundry and flags */ float w=sin(uTime*2.1+aT.y*9.+p.x*1.7)*aT.z*uRuzgar; p.z+=w; p.x+=w*.3; }
  else if(t<4.5&&t>3.5){ /* leaves: aT.yzw is the crown's centre */ float r=h11(aT.y*7.+aT.w); vec3 o=vec3(aT.y,aT.z,aT.w); float s=uYaprakO*(.9+.2*r); p=o+(p-o)*s; p.xz+=sin(uTime*.9+r*20.+p.y)*.07*uRuzgar; vC=mix(uYaprak,uYaprak2,h11(floor(position.x*2.)+floor(position.z*2.)*7.))*aC; if(uYaprakO<.05) p.y=-60.; }
  else if(t<5.5&&t>4.5){ p.y+=uLift; }
  else if(t<7.5&&t>6.5){ float tit=uGuc<.5&&h11(aT.y*3.3)<(.5-uGuc)*2.2?step(.45,h11(floor(uTime*9.)+aT.y)):1.; vE*=tit*uNight; }
  else if(t<8.5&&t>7.5){ if(uParca[int(aT.y+.5)]>=aT.z) p.y=-80.; }
  else if(t<9.5&&t>8.5){ if(uParca[int(aT.y+.5)]<aT.z) p.y=-80.; }
  else if(t<10.5&&t>9.5){ /* swing */ float a=sin(uTime*1.7+aT.y)*.28*aT.z; float l=p.y-aT.w; p.x+=-sin(a)*l; p.y=aT.w+cos(a)*l; }
  else if(t>10.5){ /* what decisions leave behind: 11 stands while its slot is on, 12 while it is off, 13 leaves, 14 fairy lights */ float k=uIz[int(aT.y+.5)];
    if(t>11.5&&t<12.5){ if(k>.5) p.y=-80.; }
    else if(k<.01) p.y=-80.;
    else if(t>13.5) vE*=uNight*(.35+.65*step(.4,fract(uTime*.45+aT.z)));
    else { vec3 o=vec3(aT.z,0.,aT.w); if(aT.z==0.&&aT.w==0.) p.y*=k; else p=o+(p-o)*k;
      if(t>12.5){ p.xz+=sin(uTime*.9+p.y+p.x)*.05*uRuzgar; if(aC.r>.99) vC=mix(uYaprak,uYaprak2,h11(floor(position.x*2.)+floor(position.z*2.)*7.)); if(uYaprakO<.05) p.y=-60.; } } }
  vP=p; vN=n; vL=lambalar(p,normalize(n));
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const ESYA_F = /* glsl */ `${ORTAK}${SON}
varying vec3 vP, vN, vC, vL; varying float vE;
void main(){ if(vP.z>uKes) discard; if(vE<-.5&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.) discard; /* netting */ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float ndl=max(dot(n,uSun),0.); float g=ndl>0.?golge(vP,n):0.;
  vec3 c=vC; float kar=uKar*smoothstep(.45,.8,n.y); c=mix(c,vec3(.86,.9,.96),kar*(1.-step(.01,vE)));
  c*=1.-.25*uIslak*(1.-kar);
  vec3 isik=uSunC*ndl*g+mix(uGroundC,uSkyC,.5+.5*n.y)*(.7+.3*smoothstep(0.,2.5,vP.y))+vL;
  vec3 o=c*isik+vC*max(vE,0.)*mix(.35,1.9,uNight);
  vec3 V=normalize(vP-cameraPosition), R=reflect(V,n); float fr=pow(1.-max(dot(-V,n),0.),4.); o+=gok(vec3(R.x,abs(R.y),R.z))*(.018+.3*fr)*(1.-kar)*step(-.5,vE); if(uIslak>.1&&n.y>.6) o+=gok(R)*.12*uIslak;
  gl_FragColor=vec4(son(o,vP),1.); }`;

// ---------------------------------------------------------------- ground
const ZEMIN_V = /* glsl */ `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
const ZEMIN_F = /* glsl */ `${ORTAK}${SON}
varying vec3 vP; uniform vec4 uAlan, uPark, uCim; uniform float uYol, uBozuk, uTemiz, uSiz; uniform vec3 uCimC; uniform vec2 uSizY;
float dik(vec2 p, vec4 r){ vec2 d=max(r.xy-p,p-r.zw); return max(d.x,d.y); }
void main(){ vec2 p=vP.xz; vec3 V=normalize(vP-cameraPosition); float px=length(fwidth(p)); float ince=clamp(.22/px,0.,1.);
  float g1=fbm(p*.7), g2=gur(p*9.); float ici=dik(p,uAlan); vec3 c; float islak=uIslak; float cim=0.;
  /* the city: blocks of pavement cut by streets */
  float cad=abs(p.x-uYol); vec2 ad=abs(fract((p-vec2(uYol,0.))/vec2(74.,68.)+.5)-.5)*vec2(74.,68.); float yol=min(min(ad.x,ad.y)-4.6,cad-5.2); 
  vec3 asf=vec3(.105,.108,.118)*(.8+.3*g1)*(.92+.16*g2*ince); vec3 kal=vec3(.2,.188,.172)*(.85+.2*g1);
  vec2 kt=fract(p/vec2(1.2,.6)+vec2(step(1.,mod(p.y/.6,2.))*.5,0.)); kal*=mix(1.,.86+.14*step(.05,kt.x)*step(.08,kt.y),ince);
  c=mix(asf,kal,smoothstep(-.02,.12,yol));
  float serit=step(cad,.09)*step(.45,fract(p.y/6.)); serit=max(serit,step(abs(cad-4.6),.07)); c=mix(c,vec3(.55,.53,.48),serit*step(yol,0.)*step(5.2,abs(p.y)-0.)*.8);
  if(ici<0.){ /* inside the walls */
    c=kal*1.25; float pk=dik(p,uPark); float cm=dik(p,uCim);
    if(pk<0.){ c=asf*1.15; vec2 q=p-uPark.xy; float s=abs(fract(q.y/2.7)-.5)*2.7; float kol=min(q.x,uPark.z-uPark.x-q.x); float ciz=step(abs(s-1.35),.06)*step(kol,5.); c=mix(c,vec3(.72,.7,.62),ciz*(.35+.6*uBozuk)*(.7+.3*g2));
      float cuk=smoothstep(.62+.2*uBozuk,.7+.2*uBozuk,fbm(p*.55+11.)); c=mix(c,vec3(.05,.045,.04)*(1.+g2),cuk); islak=max(islak,cuk*.5*uIslak); 
      float yag=smoothstep(.7,.78,fbm(p*.8+31.)); c*=1.-.35*yag; }
    if(cm<0.){ /* lawn with paths: a cross and a ring around the fountain */ float yl=min(abs(p.x)-1.1,abs(p.y)-1.1); float hk=abs(length(p*vec2(1.,1.))-5.4)-1.2; float pat=min(yl,hk); cim=smoothstep(.0,.12,pat)*smoothstep(.0,-.3,cm);
      vec3 ot=uCimC*(.62+.5*fbm(p*2.2))*(.86+.28*g2*ince); vec3 tas=vec3(.36,.325,.275)*(.85+.3*g1); vec2 tk=fract(p/.9); tas*=mix(1.,.8+.2*step(.04,tk.x)*step(.04,tk.y),ince); c=mix(tas,ot,cim); islak*=1.-cim*.8; }
    float s=smoothstep(2.6,.4,length((p-uSizY)*vec2(1.,1.4))+fbm(p*1.7)*1.4)*uSiz; c=mix(c,c*.45,s); islak=max(islak,s);
    float cop=step(.86,h21(floor(p*1.6)))*step(uTemiz,h21(floor(p*1.6)+4.))*step(length(fract(p*1.6)-.5),.16)*ince; c=mix(c,vec3(.6,.55,.45),cop*.7);
  }
  float kar=uKar*smoothstep(.12,.5,fbm(p*.45+2.)+uKar*.62)*mix(1.,.45,step(yol,0.)*step(0.,ici)); c=mix(c,vec3(.8,.85,.93)*(.9+.14*g1),kar);
  vec3 n=vec3(0.,1.,0.); float ndl=max(uSun.y,0.); float g=golge(vP,n);
  float ao=1.; for(int i=0;i<10;i++){ if(i>=uKutuN) break; vec4 k=uKutu[i]; float d=dik(p,vec4(k.x-k.z,k.y-k.w,k.x+k.z,k.y+k.w)); if(k.y<uKes) ao*=1.-.42*smoothstep(4.5,0.,d); }
  vec3 isik=uSunC*ndl*g+mix(uGroundC,uSkyC,.92)*ao+lambalar(vP,n);
  vec3 o=c*isik;
  /* standing water mirrors the sky and drags every lamp towards the eye */
  float su=islak*smoothstep(.34,.62,fbm(p*.23+5.)+islak*.24)*(1.-kar); float isl=islak*(1.-kar);
  if(isl>.02){ vec3 R=reflect(V,normalize(n+vec3(gur(p*3.+uTime*.7)-.5,0.,gur(p*3.-uTime*.6)-.5)*.05)); float fr=.04+.75*pow(1.-max(-V.y,0.),4.); o=mix(o*(1.-.3*isl),gok(R),su*(.12+fr*.7)); vec3 sp=vec3(0.); 
    for(int i=0;i<${LAMBA_SINIR};i++){ if(i>=uLambaN) break; vec3 l=uLamba[i].xyz-vP; float d2=dot(l,l); if(d2>1400.) continue; vec3 ln=l*inversesqrt(d2); float a=max(dot(normalize(R*vec3(1.,.34,1.)),normalize(ln*vec3(1.,.34,1.))),0.); sp+=uLamba[i].w*pow(a,mix(26.,90.,su))/(1.+d2*.006); }
    o+=sp*uLambaC*uNight*(.09+.3*su)*isl; }
  gl_FragColor=vec4(son(o,vP),1.); }`;

// ---------------------------------------------------------------- sky, signs, light, weather
const GOK_V = /* glsl */ `varying vec3 vD; void main(){ vD=position; vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=q.xyww; }`;
const GOK_F = /* glsl */ `${ORTAK} varying vec3 vD; uniform vec4 uAy; uniform float uBulut, uYildiz;
void main(){ vec3 d=normalize(vD); vec3 c=gok(d); float y=max(d.y,0.);
  if(uYildiz>.01){ vec2 q=d.xz/(d.y+.35)*90.; vec2 i=floor(q); float h=h21(i); float r=length(fract(q)-.5-.3*(vec2(h21(i+3.),h21(i+9.))-.5)); c+=vec3(.8,.88,1.)*step(.965,h)*smoothstep(.12,.0,r)*(.5+.5*sin(uTime*1.7+h*99.))*uYildiz*smoothstep(.03,.3,d.y); }
  float a=dot(d,normalize(uAy.xyz)); c+=uAy.w*(vec3(1.,.95,.82)*smoothstep(.99935,.99955,a)*(.82+.18*gur(d.xy*160.))+vec3(.4,.48,.62)*pow(max(a,0.),420.)*.55+vec3(.2,.26,.36)*pow(max(a,0.),24.)*.22);
  vec2 b=d.xz/(d.y+.22)*1.5+uTime*vec2(.006,.002); float bl=smoothstep(.62-.42*uBulut,.95-.2*uBulut,fbm(b)*1.15)*smoothstep(.02,.22,d.y); c=mix(c,mix(uUfuk,uSkyC*.5+uUfuk*.35,.5)*(.75+.4*fbm(b*2.3)),bl*(.35+.6*uBulut));
  c+=uSimsek*vec3(.3,.36,.5);
  if(uFener.w>.01) c*=mix(1.,.42,uFener.w);
  gl_FragColor=vec4(film(c),1.); }`;
const YAZI_V = /* glsl */ `attribute vec3 aN; attribute float aE; varying vec3 vP, vN2; varying vec2 vUv; varying float vE; void main(){ vP=position; vN2=aN; vUv=uv; vE=aE; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
const YAZI_F = /* glsl */ `${ORTAK}${SON} varying vec3 vP, vN2; varying vec2 vUv; varying float vE; uniform sampler2D uYazi; uniform float uGuc;
void main(){ if(vP.z>uKes) discard; vec4 t=texture2D(uYazi,vUv); if(t.a<.04) discard; vec3 r=pow(t.rgb,vec3(2.2)); float ndl=max(dot(vN2,uSun),0.); float g=ndl>0.?golge(vP,vN2):0.; vec3 isik=uSunC*ndl*g+mix(uGroundC,uSkyC,.55)+lambalar(vP,vN2);
  float neon=vE*(vE>1.&&uGuc<.5?step(.35,h11(floor(uTime*8.))):1.); vec3 o=r*isik+r*neon*uNight; gl_FragColor=vec4(son(o,vP),t.a); }`;
const HALE_V = /* glsl */ `attribute vec4 aH; attribute vec3 aC; varying vec3 vC; varying float vA; uniform float uBoy, uNight, uTime, uGuc;
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
void main(){ vec4 m=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(aH.x*uBoy/-m.z,420.); float tit=uGuc<.5&&h11(aH.z*3.3)<(.5-uGuc)*2.2?step(.45,h11(floor(uTime*9.)+aH.z)):1.; vC=aC; vA=aH.y*uNight*tit; }`;
const HALE_F = /* glsl */ `precision highp float; varying vec3 vC; varying float vA; uniform vec4 uFener; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=pow(max(1.-r,0.),2.6)*.55+smoothstep(.16,.0,r)*.7; gl_FragColor=vec4(vC*a*vA*(1.-.6*uFener.w),1.); }`;
const YAGIS_V = /* glsl */ `attribute vec3 aR; attribute float aK; uniform float uTime, uTur, uGucY; uniform vec3 uMerkez; varying float vA; varying vec2 vQ;
void main(){ float kar=step(1.5,uTur); vec3 kutu=vec3(110.,46.,110.); float hiz=mix(38.,3.4,kar)*(0.8+.4*aR.y); vec3 p=aR*kutu; p.y=mod(p.y-uTime*hiz,kutu.y); p.x=mod(p.x+uTime*mix(5.,1.2,kar)+sin(uTime*.8+aR.z*40.)*kar*1.6,kutu.x); p+=vec3(uMerkez.x-55.,0.,uMerkez.z-55.);
  vec4 m=viewMatrix*vec4(p,1.); vec2 k=vec2(mod(aK,2.)*2.-1.,floor(aK/2.)*2.-1.); vQ=k; vec2 b=mix(vec2(.016,.62),vec2(.09),kar); vec3 yuk=(viewMatrix*vec4(-.13*(1.-kar),1.,0.,0.)).xyz; m.xyz+=vec3(k.x*b.x*(1.+.012*-m.z),0.,0.)+normalize(yuk)*k.y*b.y; vA=step(aR.x*.97+aR.z*.03,uGucY)*smoothstep(130.,40.,-m.z); gl_Position=projectionMatrix*m; }`;
const YAGIS_F = /* glsl */ `precision highp float; varying float vA; varying vec2 vQ; uniform float uTur; uniform vec3 uYagisC; void main(){ float kar=step(1.5,uTur); float a=mix((1.-abs(vQ.x))*(1.-abs(vQ.y))*.34,smoothstep(1.,.2,length(vQ))*.85,kar); gl_FragColor=vec4(uYagisC*a*vA,1.); }`;

// ---------------------------------------------------------------- merged geometry
function Yigin() {
  const P = [];
  const N = [];
  const C = [];
  const E = [];
  const G = [];
  let blok = { x: 0, z: 0, rot: 0 };
  let renk = [1, 1, 1];
  let tag = [0, 0, 0, 0];
  let isi = 0;
  const lin = (h) => [16, 8, 0].map((k) => (((h >> k) & 255) / 255) ** 2.2);
  const donustur = (x, z) => {
    const c = Math.cos(blok.rot);
    const s = Math.sin(blok.rot);
    return [blok.x + x * c + z * s, blok.z - x * s + z * c];
  };
  const nokta = (p, n) => {
    const [x, z] = donustur(p[0], p[2]);
    const c = Math.cos(blok.rot);
    const s = Math.sin(blok.rot);
    P.push(x, p[1], z);
    N.push(n[0] * c + n[2] * s, n[1], -n[0] * s + n[2] * c);
    C.push(...renk);
    E.push(isi);
    G.push(...tag);
  };
  const ucgen = (a, b, c, na, nb = na, nc = na) => { nokta(a, na); nokta(b, nb); nokta(c, nc); };
  const y = {
    P, N, C, E, G,
    yer(b) { blok = b || { x: 0, z: 0, rot: 0 }; return y; },
    boya(h, e = 0, t = null) { renk = typeof h === "number" ? lin(h) : h; isi = e; tag = t || [0, 0, 0, 0]; return y; },
    dunya: donustur,
    dort(a, b, c, d) {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(...n) || 1;
      const m = n.map((q) => q / l);
      ucgen(a, b, c, m); ucgen(a, c, d, m);
      return y;
    },
    /** Box from its bottom centre; ry turns it around its own axis. */
    kutu(x, yy, z, w, h, d, ry = 0, ust = 1) {
      const c = Math.cos(ry);
      const s = Math.sin(ry);
      const k = (sx, sy, sz) => { const o = sy ? ust : 1; const lx = (sx * w * o) / 2; const lz = (sz * d * o) / 2; return [x + lx * c + lz * s, yy + sy * h, z - lx * s + lz * c]; };
      const p = [k(-1, 0, 1), k(1, 0, 1), k(1, 1, 1), k(-1, 1, 1), k(-1, 0, -1), k(1, 0, -1), k(1, 1, -1), k(-1, 1, -1)];
      for (const f of [[0, 1, 2, 3], [5, 4, 7, 6], [1, 5, 6, 2], [4, 0, 3, 7], [3, 2, 6, 7], [4, 5, 1, 0]]) y.dort(...f.map((i) => p[i]));
      return y;
    },
    /** Tapered cylinder standing at (x, yy, z). */
    boru(x, yy, z, r0, r1, h, n = 8, kapak = true) {
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        const b = ((i + 1) / n) * Math.PI * 2;
        const na = [Math.cos(a), 0, Math.sin(a)];
        const nb = [Math.cos(b), 0, Math.sin(b)];
        const A = [x + na[0] * r0, yy, z + na[2] * r0];
        const B = [x + nb[0] * r0, yy, z + nb[2] * r0];
        const D = [x + na[0] * r1, yy + h, z + na[2] * r1];
        const F = [x + nb[0] * r1, yy + h, z + nb[2] * r1];
        ucgen(A, D, F, na, na, nb); ucgen(A, F, B, na, nb, nb);
        if (kapak && r1 > 0.01) ucgen(D, [x, yy + h, z], F, [0, 1, 0]);
      }
      return y;
    },
    kure(x, yy, z, r, n = 8, m = 5, ez = 1) {
      const p = (i, j) => { const a = (i / n) * Math.PI * 2; const b = (j / m) * Math.PI - Math.PI / 2; return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; };
      const q = (v) => [x + v[0] * r, yy + v[1] * r * ez, z + v[2] * r];
      for (let j = 0; j < m; j += 1) for (let i = 0; i < n; i += 1) {
        const a = p(i, j); const b = p(i + 1, j); const c = p(i + 1, j + 1); const d = p(i, j + 1);
        ucgen(q(a), q(d), q(c), a, d, c); ucgen(q(a), q(c), q(b), a, c, b);
      }
      return y;
    },
  };
  return y;
}
const rast = (tohum) => { let x = (tohum * 2654435761) >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };

/** One block's furniture: balconies, pipes, roof, everything people bolt onto a building. */
function blokDonat(y, b, B, hale) {
  const z0 = B.depth / 2;
  const H = B.height;
  const r = rast(b.index * 77 + 13);
  y.yer(b);
  const RENK = [0xd9ceb8, 0xcbbfaa, 0xd2c6b0, 0xc6b79d];
  for (let kat = 1; kat < B.floors; kat += 1) for (const yan of [-1, 1]) {
    const x = yan * 4.8;
    const t = kat * B.floorHeight;
    const camli = r() < 0.27;
    y.boya(0xd8cfbd).kutu(x, t - 0.16, z0 + 0.7, 4.3, 0.2, 1.4); y.boya(0x8a6630).kutu(x, t - 0.17, z0 + 1.41, 4.32, 0.05, 0.03);
    if (camli) { // glazed-in balcony: somebody gained a room
      y.boya(0xd2c6b0).kutu(x, t + 0.02, z0 + 0.7, 4.24, 0.85, 1.34);
      y.boya(0x2a241c); for (const k of [-2.08, -1.04, 0, 1.04, 2.08]) y.kutu(x + k, t + 0.87, z0 + 1.34, 0.08, 1.75, 0.08);
      y.kutu(x, t + 2.6, z0 + 0.7, 4.24, 0.14, 1.34);
      const yanik = r() < 0.4;
      for (let k = 0; k < 16; k += 1) { const acikP = yanik && r() < 0.16; y.boya(yanik ? (acikP ? 0x8a5a2c : k % 2 ? 0xf0ad62 : 0xd98f45) : k % 2 ? 0x44606d : 0x354a56, yanik ? (acikP ? 0.2 : 0.42) : 0, yanik ? [7, kat * 3 + yan + b.index * 9, 0, 0] : null).kutu(x - 1.9 + k * 0.253, t + 0.9, z0 + 1.24, 0.253, 1.7, 0.02); }
      if (r() < 0.6) { y.boya(0x2f5a34); for (let k = 0; k < 3; k += 1) y.kure(x - 1.4 + r() * 2.8, t + 1.08, z0 + 1.3, 0.2, 6, 4); }
    } else {
      const demir = r() < 0.5;
      y.boya(demir ? 0x2a241c : RENK[(b.index + 1) % 4]);
      if (demir) { for (let k = -2.1; k <= 2.11; k += 0.35) y.kutu(x + k, t + 0.02, z0 + 1.36, 0.035, 0.95, 0.035); y.boya(0xa07a3c).kutu(x, t + 0.95, z0 + 1.36, 4.26, 0.07, 0.08).boya(0x2a241c); y.kutu(x - 2.1, t + 0.95, z0 + 0.7, 0.06, 0.06, 1.34); y.kutu(x + 2.1, t + 0.95, z0 + 0.7, 0.06, 0.06, 1.34); }
      else { y.kutu(x, t + 0.02, z0 + 1.36, 4.3, 0.8, 0.09); y.kutu(x - 2.1, t + 0.02, z0 + 0.7, 0.09, 0.8, 1.34); y.kutu(x + 2.1, t + 0.02, z0 + 0.7, 0.09, 0.8, 1.34); y.boya(0xa07a3c).kutu(x, t + 0.93, z0 + 1.36, 4.26, 0.05, 0.05); for (const k of [-2, -1, 0, 1, 2]) y.kutu(x + k, t + 0.8, z0 + 1.36, 0.04, 0.15, 0.04); }
      const ne = r();
      if (ne < 0.42) { // washing line
        y.boya(0xb9b4a8).kutu(x, t + 1.86, z0 + 1.5, 3.9, 0.02, 0.02);
        for (let k = 0; k < 7; k += 1) { const g = 0.28 + r() * 0.3; y.boya([0xf0e9da, 0x8c2f2c, 0x34505e, 0xc79a4a, 0xe6ddca, 0xe8e4da, 0x4a6552][Math.floor(r() * 7)], 0, [3, kat + k * 0.3, 0.09, 0]).kutu(x - 1.7 + k * 0.56, t + 1.84 - (0.5 + r() * 0.35), z0 + 1.5, g, 0.5 + r() * 0.3, 0.03); }
      } else if (ne < 0.7) { for (let k = 0; k < 4; k += 1) { const px = x - 1.6 + k * 1.05; y.boya(0x7d4a30).kutu(px, t + 0.94, z0 + 1.42, 0.34, 0.2, 0.2); y.boya([0x3b5f3a, 0x55753f, 0x9a3a48][Math.floor(r() * 3)]).kure(px, t + 1.28, z0 + 1.42, 0.24, 6, 4); } }
      else { y.boya(0x8a5a35).kutu(x - 0.9, t + 0.04, z0 + 0.8, 0.5, 0.46, 0.5); y.boya(0xe5e0d4).boru(x + 0.2, t + 0.04, z0 + 0.8, 0.32, 0.32, 0.6, 8); }
    }
    if (r() < 0.55) { y.boya(0xb9b3a6).kutu(x + yan * 3.4, t + 0.35, z0 + 0.22, 0.86, 0.6, 0.36); y.boya(0x8c9093).boru(x + yan * 3.4 - 0.12, t + 0.42, z0 + 0.41, 0.2, 0.2, 0.02, 8); }
    if (r() < 0.24) { y.boya(0xb4b3ac, 0, [12, 3, 0, 0]).kure(x + yan * 1.7, t + 1.5, z0 + 1.62, 0.42, 8, 4, 0.9); }
  }
  // Back: gas pipe, drains, extractor flues.
  y.boya(0xb08a2e); for (const x of [-5.6, 3.4]) { y.kutu(x, 0.3, -z0 - 0.09, 0.09, H - 1.6, 0.09); for (let k = 0; k < B.floors; k += 1) y.kutu(x + 0.75, k * 3 + 2.62, -z0 - 0.09, 1.5, 0.07, 0.07); }
  y.boya(0x8f8a80); for (const x of [-8.8, 0, 8.8]) y.kutu(x, 0, -z0 - 0.1, 0.16, H, 0.16);
  for (let k = 1; k < B.floors; k += 1) if (r() < 0.6) y.boya(0xe4e2dc).kutu(-7.1 + r() * 13, k * 3 + 0.5, -z0 - 0.2, 0.82, 0.58, 0.34);
  if (b.index % 2 === 1 || b.index === 0) { // fire escape
    y.boya(0x5a6266);
    for (let k = 1; k < B.floors; k += 1) { y.kutu(6.7, k * 3 - 0.06, -z0 - 0.95, 3, 0.09, 1.7); y.kutu(6.7, k * 3 + 0.95, -z0 - 1.78, 3, 0.05, 0.05); const a = k % 2 ? 1 : -1; const bx = 6.7 - a * 1.3; const ex = 6.7 + a * 1.3; y.dort([bx, (k - 1) * 3, -z0 - 1.1], [ex, k * 3, -z0 - 1.1], [ex, k * 3, -z0 - 1.6], [bx, (k - 1) * 3, -z0 - 1.6]); y.dort([bx, (k - 1) * 3 + 0.9, -z0 - 1.6], [ex, k * 3 + 0.9, -z0 - 1.6], [ex, k * 3 + 0.97, -z0 - 1.6], [bx, (k - 1) * 3 + 0.97, -z0 - 1.6]); }
    for (const x of [5.25, 8.15]) for (const z of [0.2, 1.76]) y.kutu(x, 0, -z0 - z, 0.09, H - 2, 0.09);
  }
  // Lift shaft on the east side, with a glass front.
  const lx = B.width / 2 + 1.3;
  y.boya(0x39332a).kutu(lx, 0, -1.2, 2.5, H + 2.6, 0.16).kutu(lx - 1.2, 0, 0, 0.12, H + 2.6, 2.3);
  y.boya(0x2c2a27).kutu(lx - 0.62, 0, 1.2, 1.26, H + 2.6, 0.16); y.boya(0xa07a3c); for (const [bx, bz] of [[lx + 1.24, 1.24], [lx + 1.24, -1.24], [lx + 1.24, 0], [lx, 1.27]]) y.kutu(bx, 0, bz, 0.09, H + 2.5, 0.09);
  for (let k = 0; k < B.floors; k += 1) y.boya(k % 3 ? 0x6b5230 : 0x8a6a3c, 0.32, [7, 80 + k + b.index * 9, 0, 0]).kutu(lx - 1.1, k * 3 + 0.12, 0, 0.05, 2.7, 2.2).kutu(lx + 0.6, k * 3 + 0.12, -1.1, 1.1, 2.7, 0.04);
  y.boya(0x2a241c); for (let k = 0; k <= B.floors; k += 1) y.kutu(lx, k * 3 - 0.08, 0, 2.6, 0.16, 2.6);
  y.kutu(lx, H + 2.4, 0, 2.9, 0.3, 2.9);
  y.boya(0xffdf9a, 0.95, [5, 0, 0, 0]).kutu(lx + 0.1, 0.25, 0, 1.9, 2.1, 1.9); y.boya(0x39444b, 0, [5, 0, 0, 0]).kutu(lx + 0.1, 2.35, 0, 2, 0.16, 2);
  y.boya(0xff3b22, 1.6, [8, 1, 45, 0]).kure(lx, H + 3, 0, 0.3, 8, 5);
  // Roof: tiles, tarp, chimneys, solar tanks and the forest of dishes.
  const c = 0.7; const w = B.width / 2 + c; const d = B.depth / 2 + c; const yh = H + 3.2;
  y.boya(0xd8cfbd).kutu(0, H, 0, B.width + 1, 0.34, B.depth + 1); y.boya(0xa07a3c).kutu(0, H + 0.3, 0, B.width + 1.06, 0.07, B.depth + 1.06);
  y.boya(0x5d3829); const s = w - d; const A = [-w, H + 0.3, d]; const Bb = [w, H + 0.3, d]; const Cc = [w, H + 0.3, -d]; const Dd = [-w, H + 0.3, -d]; const T1 = [-s, yh, 0]; const T2 = [s, yh, 0];
  y.dort(A, Bb, T2, T1); y.dort(Cc, Dd, T1, T2); y.dort(Bb, Cc, T2, T2); y.dort(Dd, A, T1, T1);
  y.boya(0x452a20); for (let k = 1; k < 9; k += 1) { const f = k / 9; const yy = H + 0.32 + f * 2.9; const ww = w - f * (w - s); const dd = d * (1 - f); y.kutu(0, yy, dd, ww * 2, 0.05, 0.1); y.kutu(0, yy, -dd, ww * 2, 0.05, 0.1); }
  y.kutu(0, yh - 0.05, 0, s * 2 + 0.3, 0.16, 0.3);
  y.boya(0x2f5f7c, 0, [8, 0, 45, 0]).dort([-4.4, H + 1.12, d - 1.4], [1.2, H + 1.12, d - 1.4], [1.2, H + 2.72, d - 4.2], [-4.4, H + 2.72, d - 4.2]);
  y.boya(0x54342a); for (const x of [-5.4, 4.6]) { y.kutu(x, H + 0.6, -1.6, 1.1, 3.4, 0.8); y.boya(0x2c2a28).kutu(x, H + 4, -1.6, 0.8, 0.3, 0.5); y.boya(0x54342a); }
  for (let k = 0; k < 3; k += 1) { const x = -2.4 + k * 2.6; y.boya(0x1e3550).dort([x - 0.9, H + 1.5, 3.9], [x + 0.9, H + 1.5, 3.9], [x + 0.9, H + 2.6, 2.4], [x - 0.9, H + 2.6, 2.4]); y.boya(0xdfe3e4).boru(x - 0.85, H + 2.65, 2.2, 0.01, 0.01, 0.01, 3); y.kutu(x, H + 2.62, 2.25, 1.9, 0.5, 0.5); }
  y.boya(0xa9a8a2, 0, [12, 3, 0, 0]); for (let k = 0; k < 6; k += 1) { const x = -7.6 + r() * 15; const zz = -3.4 + r() * 1.6; y.boru(x, H + 1, zz, 0.04, 0.04, 1.5, 4); y.kure(x, H + 2.6, zz + 0.12, 0.46, 8, 4, 0.92); }
  if (b.index === 0) for (const [m, r1] of [[-5, 0x6d1a24], [5, 0x17382e]]) for (let k = 0; k < 8; k += 1) { const xa = m - 3.2 + k * 0.8; y.boya(k % 2 ? 0xd9ccb0 : r1).dort([xa, 2.28, z0 + 2.5], [xa + 0.8, 2.28, z0 + 2.5], [xa + 0.8, 2.86, z0 + 1.5], [xa, 2.86, z0 + 1.5]).dort([xa, 2.04, z0 + 2.5], [xa + 0.8, 2.04, z0 + 2.5], [xa + 0.8, 2.28, z0 + 2.5], [xa, 2.28, z0 + 2.5]); }
  // Front door: canopy, steps, lamp.
  y.boya(0xc9c0ae).kutu(0, 0, z0 + 0.9, 3.4, 0.16, 1.8).kutu(0, 0, z0 + 0.65, 3, 0.32, 1.3);
  y.boya(0x2a241c).kutu(0, 2.74, z0 + 0.85, 3.3, 0.14, 1.7); y.boya(0xb8893f).kutu(0, 2.7, z0 + 0.85, 3.36, 0.06, 1.76); y.boya(0xffd9a0, 0.9, [7, 40 + b.index, 0, 0]).kutu(0, 2.67, z0 + 0.85, 2.4, 0.03, 0.9);
  y.boya(0x8a6630).kutu(0, 0.32, z0 + 0.05, 1.96, 2.34, 0.1); y.boya(0xffd08a, 0.8, [7, 40 + b.index, 0, 0]).kutu(-0.45, 0.5, z0 + 0.12, 0.78, 1.95, 0.03).kutu(0.45, 0.5, z0 + 0.12, 0.78, 1.95, 0.03);
  y.boya(0xc9b27a).kutu(1.28, 1.05, z0 + 0.08, 0.34, 0.62, 0.06);
  const [hx, hz] = y.dunya(0, z0 + 1.3); hale.push([hx, 2.6, hz, 8, 0.42, 40 + b.index, 1, 0.72, 0.4]);
}

function agac(y, x, z, boy, r, mevsimsiz = false) {
  y.yer(null).boya(0x4a3526).boru(x, 0, z, 0.16 * boy, 0.09 * boy, boy * 1.5, 7);
  if (mevsimsiz) { y.boya(0x1f3f2c); for (let k = 0; k < 4; k += 1) y.boru(x, boy * (0.4 + k * 0.62), z, boy * (0.62 - k * 0.13), 0.02, boy * 0.95, 8, false); return; }
  const o = [4, x, boy * 2.1, z];
  for (const [dx, dy, dz, k] of [[0, 0, 0, 1], [0.7, -0.25, 0.2, 0.66], [-0.65, -0.2, -0.3, 0.7], [0.1, 0.5, -0.45, 0.62], [-0.2, -0.3, 0.7, 0.6]]) y.boya([1, 1, 1], 0, o).kure(x + dx * r, boy * 2.1 + dy * r, z + dz * r, r * k, 8, 5, 0.86);
  y.boya(0x4a3526); for (let k = 0; k < 5; k += 1) { const a = k * 1.3 + x; const ux = x + Math.cos(a) * r * 0.85; const uz = z + Math.sin(a) * r * 0.85; for (const [ka, kb] of [[0.16, 0], [0, 0.16]]) { y.dort([x - ka, boy * 1.36, z - kb], [x + ka, boy * 1.36, z + kb], [ux + ka * 0.2, boy * 2.5, uz + kb * 0.2], [ux - ka * 0.2, boy * 2.5, uz - kb * 0.2]); y.dort([(x + ux) / 2 - ka * 0.5, boy * 1.9, (z + uz) / 2 - kb * 0.5], [(x + ux) / 2 + ka * 0.5, boy * 1.9, (z + uz) / 2 + kb * 0.5], [(x + ux) / 2 - Math.sin(a) * r * 0.5, boy * 2.6, (z + uz) / 2 + Math.cos(a) * r * 0.5], [(x + ux) / 2 - Math.sin(a) * r * 0.5 - 0.04, boy * 2.58, (z + uz) / 2 + Math.cos(a) * r * 0.5]); } }
}
function araba(y, x, z, ry, renk, t = null, far = false) {
  y.yer({ x, z, rot: ry }).boya(renk, 0, t).kutu(0, 0.34, 0, 1.75, 0.56, 4.1).kutu(0, 0.9, -0.15, 1.58, 0.56, 2.1, 0, 0.84);
  y.boya(0x18222b, 0, t).kutu(0, 0.95, -0.15, 1.62, 0.4, 1.9, 0, 0.86);
  y.boya(0x15171a, 0, t); for (const a of [-0.86, 0.86]) for (const b of [-1.3, 1.3]) y.kutu(a, 0, b, 0.22, 0.62, 0.62);
  y.boya(0xffe9b8, far ? 2.2 : 0, t).kutu(-0.6, 0.52, 2.05, 0.34, 0.18, 0.06).kutu(0.6, 0.52, 2.05, 0.34, 0.18, 0.06);
  y.boya(0xd63a28, far ? 1.6 : 0.1, t).kutu(-0.6, 0.55, -2.06, 0.34, 0.15, 0.05).kutu(0.6, 0.55, -2.06, 0.34, 0.15, 0.05);
}
function kisiCiz(y, t, renk, boy = 1, bas = 0xe5b38c, x = 0, z = 0) {
  y.yer(null).boya(renk, 0, t).boru(x, 0.42 * boy, z, 0.26 * boy, 0.17 * boy, 0.85 * boy, 7).boya(0x2b3038, 0, t).kutu(x - 0.1 * boy, 0, z, 0.13 * boy, 0.46 * boy, 0.17 * boy).kutu(x + 0.1 * boy, 0, z, 0.13 * boy, 0.46 * boy, 0.17 * boy);
  y.boya(bas, 0, t).kure(x, 1.45 * boy, z, 0.17 * boy, 7, 5);
}

/** The atlas of painted and lit lettering: names on the gables, plaques, shop signs. */
function yaziAtlasi(adlar) {
  const cv = document.createElement("canvas");
  cv.width = 2048; cv.height = 2048;
  const g = cv.getContext("2d");
  const F = '"Bodoni Moda", Didot, "Bodoni MT", Georgia, serif';
  const U2 = '"Hanken Grotesk", Arial, sans-serif';
  const sigdir = (t, w, px, kalin = 600, f = F) => { let p = px; do { g.font = `${kalin} ${p}px ${f}`; p -= 3; } while (g.measureText(t).width > w && p > 14); };
  const kutular = { duvar: [], plaka: [] };
  g.textAlign = "center"; g.textBaseline = "alphabetic";
  /** Centres by the ink, so Ö, Ü and İ keep their dots and Ğ its breve. */
  const ortala = (t, x, orta, tavan, kalin) => { let m = g.measureText(t); while (tavan && m.actualBoundingBoxAscent + m.actualBoundingBoxDescent > tavan) { const [, k, p] = /^(\S+) (?:normal )?([\d.]+)px/.exec(g.font) || [0, 600, 40]; g.font = `${k} ${p - 3}px ${F}`; m = g.measureText(t); if (p < 16) break; } const y = orta + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; if (kalin) g.strokeText(t, x, y); g.fillText(t, x, y); };
  const pirinc = (x, y, w) => { const d = g.createLinearGradient(x, y, x + w, y + w * 0.12); [[0, "#a37a3b"], [0.22, "#e9d199"], [0.4, "#c1954e"], [0.58, "#f2e1b6"], [0.8, "#a57c3c"], [1, "#d4b06c"]].forEach(([k, r]) => d.addColorStop(k, r)); return d; };
  adlar.slice(0, 10).forEach((ad, i) => {
    const Y = i * 180; const t = ad.toLocaleUpperCase("tr");
    // brass letters standing off the wall, lit from behind
    sigdir(t, 976, 190, 700); g.lineJoin = "round"; g.fillStyle = g.strokeStyle = "#1a1006b0"; g.lineWidth = 9; ortala(t, 517, Y + 96, 152, true);
    g.fillStyle = g.strokeStyle = "#f6dda9"; g.lineWidth = 5; ortala(t, 512, Y + 89, 152, true);
    kutular.duvar.push([0, Y + 2, 1024, 176]);
    const px = 1040; const py = i * 116; g.fillStyle = pirinc(px, py, 480); yuvarlak(g, px, py + 4, 480, 104, 5); g.fill(); g.strokeStyle = "#6b4a1c"; g.lineWidth = 3; yuvarlak(g, px + 9, py + 13, 462, 86, 2); g.stroke();
    g.fillStyle = "#2a1b07"; sigdir(`${ad} Apt.`, 420, 68, 700); ortala(`${ad} Apt.`, px + 240, py + 57); kutular.plaka.push([px, py + 4, 480, 104]);
  });
  const tabela = (x, Y, w, h, zemin, yazi, t, alt) => { g.fillStyle = zemin; g.fillRect(x, Y, w, h); g.strokeStyle = yazi; g.globalAlpha = 0.55; g.lineWidth = 3; g.strokeRect(x + 9, Y + 9, w - 18, h - 18); g.globalAlpha = 1; g.fillStyle = yazi; sigdir(t, w - 90, h * 0.6); ortala(t, x + w / 2, Y + h * (alt ? 0.41 : 0.5)); if (alt) { g.font = `600 ${h * 0.16}px ${U2}`; g.fillText(alt, x + w / 2, Y + h * 0.84); } return [x, Y, w, h]; };
  kutular.cemal = tabela(1040, 1180, 980, 190, "#571018", "#f0cf8e", "Cemal'in Ocağı", "Lahmacun, pide, mercimek");
  kutular.hakan = tabela(1040, 1380, 980, 190, "#0f2b23", "#f0e3c6", "Hakan Nalbur", "Bant, vida, umut");
  kutular.satilik = tabela(1040, 1580, 300, 200, "#d9b25c", "#17120d", "Satılık", "Kemal'den");
  kutular.simit = tabela(1360, 1580, 300, 200, "#efe6d4", "#6d1a24", "Simit");
  kutular.kapi = tabela(1040, 1800, 980, 130, "#17120d", "#ecd3a0", `${adlar[0]} Sitesi`);
  return { cv, kutular };
}
function yuvarlak(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/** Colour sets for the hour: dusk, evening, the small hours and noon. */
const SAAT = {
  aksam: { gece: 0.8, zen: 0x18233c, ufuk: 0xd98f5c, gunes: [-0.62, 0.2, 0.55], gunesC: [1.05, 0.52, 0.26], gok: [0.105, 0.115, 0.155], yer: [0.065, 0.055, 0.05], sis: 0x574b47, yildiz: 0.12 },
  gece: { gece: 1, zen: 0x060a12, ufuk: 0x20283a, gunes: [0.52, 0.72, 0.42], gunesC: [0.125, 0.165, 0.27], gok: [0.05, 0.066, 0.105], yer: [0.032, 0.028, 0.026], sis: 0x131a29, yildiz: 0.8 },
  derin: { gece: 1, zen: 0x03060e, ufuk: 0x131c30, gunes: [0.3, 0.8, 0.5], gunesC: [0.095, 0.13, 0.225], gok: [0.036, 0.048, 0.08], yer: [0.022, 0.02, 0.02], sis: 0x0b101c, yildiz: 1 },
  gunduz: { gece: 0, zen: 0x3a6f9f, ufuk: 0xd3dbdc, gunes: [0.58, 0.62, 0.52], gunesC: [1.32, 1.12, 0.86], gok: [0.21, 0.26, 0.33], yer: [0.13, 0.115, 0.09], sis: 0xb4c0c4, yildiz: 0 },
};
const YAPRAK = [[0xa85f28, 0xc48c34, 1], [0x5d4f3e, 0x76644c, 0], [0x6f9448, 0xe0b3bf, 0.92], [0x33602f, 0x527f3b, 1.06]];
const CIM = [0x59602f, 0x4b5139, 0x4c7534, 0x5f7636];
export const YERLER = ["cati", "asansor", "su", "elektrik", "isitma", "temizlik", "guvenlik", "otopark", "avlu", "sokak", "merdiven", "kat2", "kat3", "kat4", "kat5", "kat6"];

/** Where each mark stands. The court in front of Blok A is shared between them. */
function izYerleri(layout, B) {
  const a = layout.blocks[0];
  const on = a.z + B.depth / 2;
  const tek = layout.cols === 1;
  const parkX = layout.halfW + 5.2;
  return {
    saha: [a.x + (tek ? 6 : -4.6), -6.2], kedievi: [a.x + (tek ? -3.9 : 5), -8.5], fidan: [a.x + (tek ? 12.6 : 1.9), -6.4],
    aski: [a.x + (tek ? -8.6 : 8.7), -8.2], kardan: [a.x + (tek ? 1.7 : -10.6), -8.8], dolap: [a.x + 10.3, on - 0.4], kamera: [parkX - 0.5, -9.2], sarj: [parkX + 0.45, -1.93],
  };
}
/** Camera for a closer look at one mark: target, distance, turn, tilt. */
export function izBakisi(id, layout, B) {
  const a = layout.blocks[0];
  const on = a.z + B.depth / 2;
  const n = izYerleri(layout, B);
  const yer = { kale: "saha", ihlamur: "fidan", erik: "fidan", muz: "fidan", sahte: "kamera" }[id] || id;
  if (id === "iskele") return { hedef: [a.x + 1, 11, on], uzak: 46, theta: 0.62, phi: 1.32 };
  if (["gunes", "gunesAz", "canak"].includes(id)) return { hedef: [a.x, B.height + 1.4, a.z + 2.4], uzak: 27, theta: 0.42, phi: 1.02 };
  const p = n[yer];
  if (!p) return null;
  // Each angle keeps the trees, the pergola and the lamp posts out of the way.
  const [boy, uzak, theta] = { kale: [0.6, 19, -0.16], kedievi: [1.4, 12.5, 1.1], dolap: [1.4, 12.5, 0.95], sarj: [1.4, 12.5, 0.9], aski: [1.4, 11.5, layout.cols === 1 ? 0 : 0.9], kamera: [3.5, 11, 1.25], sahte: [3.5, 11, 1.25] }[id] || [1.6, 15, 0.5];
  return { hedef: [p[0], boy, p[1]], uzak, theta, phi: 1.2 };
}

/** Builds every mark once; the vertex shader shows the slots that are on. */
function izKur(y, layout, B, park) {
  const a = layout.blocks[0];
  const on = a.z + B.depth / 2;
  const H = B.height;
  const n = izYerleri(layout, B);
  const iz = (renk, no, e = 0, x = 0, z = 0) => y.boya(renk, e, [11, no, x, z]);
  y.yer(null);

  // 0 · scaffold with patches of green netting, and two people who know each other's songs
  const z1 = on + 1.9; const z2 = on + 3.1;
  iz(0xa8b0b4, 0); for (let k = 0; k < 9; k += 1) { const x = a.x - 9.5 + k * 2.375; y.kutu(x, 0, z2, 0.09, 25.6, 0.09); y.kutu(x, 4.3, z1, 0.09, 21.3, 0.09); }
  for (let f = 0; f < 7; f += 1) {
    const t = 4.4 + f * 3;
    iz(0xb98a52, 0).kutu(a.x, t, (z1 + z2) / 2, 19.1, 0.09, 1.15);
    iz(0xd9b23a, 0).kutu(a.x, t + 1.05, z2, 19.1, 0.05, 0.05); iz(0xa8b0b4, 0).kutu(a.x, t + 0.55, z2, 19.1, 0.05, 0.05);
    for (let k = f % 2; k < 8; k += 2) { const x = a.x - 9.5 + k * 2.375; const [p, q] = k % 4 < 2 ? [0, 2.375] : [2.375, 0]; y.dort([x + p, t, z2 + 0.05], [x + p + 0.07, t, z2 + 0.05], [x + q + 0.07, t + 3, z2 + 0.05], [x + q, t + 3, z2 + 0.05]); }
    for (let k = 0; k < 8; k += 1) if ((k * 3 + f * 5) % 7 < 3) { const x = a.x - 9.5 + k * 2.375; iz(0x2f8a55, 0, -1).dort([x, t, z2 + 0.09], [x + 2.375, t, z2 + 0.09], [x + 2.375, t + 2.9, z2 + 0.09], [x, t + 2.9, z2 + 0.09]); }
  }
  for (const [x, f, renk] of [[-3.4, 2, 0xd9822b], [4.1, 4, 0x2f6a8a]]) { const t = 4.49 + f * 3; const z = (z1 + z2) / 2; iz(0x2b3038, 0).kutu(a.x + x, t, z, 0.3, 0.8, 0.22); iz(renk, 0).kutu(a.x + x, t + 0.8, z, 0.44, 0.62, 0.26); iz(0xe5b38c, 0).kure(a.x + x, t + 1.6, z, 0.17, 7, 5); iz(0xf2c72e, 0).kure(a.x + x, t + 1.68, z, 0.2, 7, 4, 0.7); }

  // 1, 2 · solar panels lying on the front slope of the roof
  const e = B.depth / 2 + 0.7;
  const cati = (x, f, o) => [a.x + x, H + 0.3 + f * 2.9 + 0.906 * o, a.z + e * (1 - f) + 0.424 * o];
  const panel = (no, x, w, f0, f1) => {
    const levha = (renk, xa, xb, fa, fb, o) => iz(renk, no).dort(cati(xa, fa, o), cati(xb, fa, o), cati(xb, fb, o), cati(xa, fb, o));
    levha(0xdfe5e8, x, x + w, f0, f1, 0.16);
    for (let i = 0; i < 2; i += 1) for (let j = 0; j < 3; j += 1) levha((i + j) % 2 ? 0x173a63 : 0x1d4678, x + 0.05 + (i * w) / 2, x + ((i + 1) * w) / 2 - 0.05, f0 + 0.008 + (j * (f1 - f0)) / 3, f0 + ((j + 1) * (f1 - f0)) / 3 - 0.008, 0.19);
  };
  for (let k = 0; k < 8; k += 1) panel(1, -7.5 + k * 1.9, 1.76, 0.07, 0.33);
  panel(1, -5.7, 1.76, 0.37, 0.61); panel(1, 4.1, 1.6, 0.37, 0.61);
  panel(2, -1.9, 1.76, 0.07, 0.33); panel(2, 0.14, 1.76, 0.07, 0.33);
  iz(0xe8ecea, 1).kutu(a.x + 8.4, H + 0.32, a.z + 5.2, 0.7, 0.9, 0.3); iz(0x5be08a, 1, 1.8).kutu(a.x + 8.4, H + 0.95, a.z + 5.36, 0.3, 0.1, 0.03);

  // 3 · one shared dish per roof, instead of the forest
  for (const b of layout.blocks) {
    const yon = b.rot ? -1 : 1; const c = [b.x + 1.6 * yon, H + 4.9, b.z]; const r = 1.15;
    iz(0x9aa3a7, 3).kutu(c[0], H + 3, c[2], 0.12, 1.9, 0.12);
    const m = [0, 0.42, 0.907 * yon]; const v = [0, 0.907, -0.42 * yon]; const dip = c.map((q, i) => q - m[i] * 0.38);
    iz(0xeceeec, 3); for (let k = 0; k < 14; k += 1) { const p = (k / 14) * Math.PI * 2; const q = ((k + 1) / 14) * Math.PI * 2; const U0 = [c[0] + Math.cos(p) * r, c[1] + v[1] * Math.sin(p) * r, c[2] + v[2] * Math.sin(p) * r]; const U1 = [c[0] + Math.cos(q) * r, c[1] + v[1] * Math.sin(q) * r, c[2] + v[2] * Math.sin(q) * r]; y.dort(dip, U0, U1, U1); }
    iz(0x6b757a, 3); const uc = c.map((q, i) => q + m[i] * 0.75); y.dort([dip[0] - 0.04, dip[1], dip[2]], [dip[0] + 0.04, dip[1], dip[2]], [uc[0] + 0.04, uc[1], uc[2]], [uc[0] - 0.04, uc[1], uc[2]]); y.kutu(uc[0], uc[1] - 0.1, uc[2], 0.2, 0.2, 0.2);
  }

  // 4 · the cat house, two residents and their bowls
  {
    const [x, z] = n.kedievi; const k = (renk, isi = 0) => iz(renk, 4, isi, x, z);
    k(0x5c4530).kutu(x, 0, z, 2, 0.16, 1.5); k(0xc08a52).kutu(x, 0.16, z, 1.8, 0.95, 1.3); k(0x9a6b3c); for (let i = 0; i < 3; i += 1) y.kutu(x, 0.4 + i * 0.26, z + 0.66, 1.82, 0.03, 0.02);
    k(0x7c2a22).dort([x - 1.15, 1.02, z + 0.92], [x + 1.15, 1.02, z + 0.92], [x + 1.15, 1.78, z], [x - 1.15, 1.78, z]).dort([x + 1.15, 1.02, z - 0.92], [x - 1.15, 1.02, z - 0.92], [x - 1.15, 1.78, z], [x + 1.15, 1.78, z]);
    k(0xc08a52).dort([x + 0.9, 1.1, z + 0.65], [x + 0.9, 1.1, z - 0.65], [x + 0.9, 1.72, z], [x + 0.9, 1.72, z]).dort([x - 0.9, 1.1, z - 0.65], [x - 0.9, 1.1, z + 0.65], [x - 0.9, 1.72, z], [x - 0.9, 1.72, z]);
    for (const m of [-0.42, 0.42]) { k(0xffb45a, 0.7).kutu(x + m, 0.2, z + 0.655, 0.44, 0.5, 0.02).boru(x + m, 0.62, z + 0.62, 0.22, 0.22, 0.05, 10); }
    const kedi = (kx, ky, kz, renk, don) => { k(renk).kure(kx, ky + 0.2, kz, 0.2, 8, 5, 1.1).kure(kx + 0.12 * don, ky + 0.48, kz + 0.05, 0.14, 8, 5); for (const q of [-0.07, 0.07]) y.kutu(kx + 0.12 * don + q, ky + 0.56, kz + 0.05, 0.06, 0.12, 0.05, 0, 0.2); y.kutu(kx - 0.24 * don, ky + 0.06, kz - 0.05, 0.3, 0.07, 0.07).kutu(kx - 0.37 * don, ky + 0.06, kz - 0.05, 0.07, 0.34, 0.07); k(0x9dff6a, 0.9).kutu(kx + 0.12 * don - 0.05, ky + 0.48, kz + 0.18, 0.035, 0.035, 0.02).kutu(kx + 0.12 * don + 0.05, ky + 0.48, kz + 0.18, 0.035, 0.035, 0.02); };
    kedi(x + 0.35, 1.72, z, 0xd98a3a, 1); kedi(x - 1.5, 0, z + 0.7, 0x5e646b, 1); kedi(x + 1.7, 0, z + 0.9, 0x20242a, -1);
    k(0x3f7f9a).boru(x - 0.35, 0, z + 1.25, 0.16, 0.2, 0.1, 9); k(0xd9533b).boru(x + 0.25, 0, z + 1.3, 0.16, 0.2, 0.1, 9);
  }

  // 5 · two goals, one ball, three players without a referee
  {
    const [x, z] = n.saha;
    for (const s of [-1, 1]) {
      const g = x + s * 3.6; iz(0xf4f4ee, 5).kutu(g, 0, z - 1.3, 0.1, 1.6, 0.1).kutu(g, 0, z + 1.3, 0.1, 1.6, 0.1).kutu(g, 1.55, z, 0.1, 0.1, 2.7).kutu(g + s * 0.75, 0, z - 1.3, 0.06, 0.9, 0.06).kutu(g + s * 0.75, 0, z + 1.3, 0.06, 0.9, 0.06);
      iz(0xdfe6ea, 5, -1).dort([g, 1.6, z - 1.3], [g, 1.6, z + 1.3], [g + s * 0.75, 0.9, z + 1.3], [g + s * 0.75, 0.9, z - 1.3]).dort([g + s * 0.75, 0.9, z - 1.3], [g + s * 0.75, 0.9, z + 1.3], [g + s * 0.75, 0, z + 1.3], [g + s * 0.75, 0, z - 1.3]);
      for (const q of [-1.3, 1.3]) y.dort([g, 0, z + q], [g + s * 0.75, 0, z + q], [g + s * 0.75, 0.9, z + q], [g, 1.6, z + q]);
    }
    iz(0xfbfbf6, 5).kure(x + 0.5, 0.21, z + 0.35, 0.21, 9, 6); iz(0x22262b, 5).kutu(x + 0.5, 0.33, z + 0.42, 0.13, 0.1, 0.13);
    kisiCiz(y, [11, 5, 0, 0], 0xe8b11f, 0.64, 0xe5b38c, x + 1.1, z + 0.6); kisiCiz(y, [11, 5, 0, 0], 0xc2485a, 0.6, 0xd9a077, x - 1.3, z - 0.5); kisiCiz(y, [11, 5, 0, 0], 0x3f7f9a, 0.7, 0xe5b38c, x - 3.1, z + 0.2);
  }

  // 6 · the parcel locker at the corner of the façade
  {
    const [x, z] = n.dolap; iz(0xf2b91f, 6).kutu(x, 0, z, 2.3, 2.15, 0.7).kutu(x, 2.15, z + 0.12, 2.5, 0.1, 1);
    for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) if (i !== 1 || j < 1) iz((i + j) % 3 ? 0xf6f1e4 : 0xe4dcc8, 6).kutu(x - 0.84 + i * 0.56, 0.12 + j * 0.5, z + 0.355, 0.5, 0.44, 0.02);
    iz(0x1b2a2e, 6).kutu(x - 0.28, 0.62, z + 0.355, 0.5, 1.44, 0.02); iz(0x7fe0e6, 6, 1.1).kutu(x - 0.28, 1.45, z + 0.37, 0.38, 0.46, 0.02); iz(0x5be08a, 6, 1.5).kutu(x - 0.28, 1.2, z + 0.37, 0.12, 0.06, 0.02);
  }

  // 7, 8 · a camera with a red light, and one that has everything but the light
  for (const no of [7, 8]) {
    const [x, z] = n.kamera; iz(0x4a5358, no).boru(x, 0, z, 0.1, 0.07, 4.3, 7).kutu(x + 0.45, 4.15, z, 1, 0.08, 0.08); iz(0xf1f3f1, no).kutu(x + 0.95, 3.8, z, 0.62, 0.3, 0.3, 0.35); iz(0x14181b, no).kutu(x + 1.26, 3.83, z - 0.11, 0.05, 0.22, 0.22, 0.35);
    if (no === 7) iz(0xff3322, 7, 2.4).kutu(x + 1.24, 4.12, z - 0.02, 0.09, 0.07, 0.09); else iz(0xf2c72e, 8).kutu(x, 1.7, z + 0.12, 0.9, 0.6, 0.03);
  }

  // 9 to 11 · the sapling everybody argued about
  {
    const [x, z] = n.fidan; const kok = (renk, no) => iz(renk, no, 0, x, z); const yaprak = (renk, no) => y.boya(renk, 0, [13, no, x, z]);
    const dal = (renk, no, boy, r) => { kok(renk, no); for (let k = 0; k < 6; k += 1) { const p = k * 1.05 + 0.4; const [c, s] = [Math.cos(p), Math.sin(p)]; const t = boy * (0.62 + (k % 3) * 0.17); for (const [u, w] of [[0.05, 0], [0, 0.05]]) y.dort([x - u, t, z - w], [x + u, t, z + w], [x + c * r + u * 0.3, t + r * 1.15, z + s * r + w * 0.3], [x + c * r - u * 0.3, t + r * 1.15, z + s * r - w * 0.3]); } };
    dal(0x5a4330, 9, 3, 1.15); dal(0x3f2b2a, 10, 2.4, 1);
    kok(0x5a4330, 9).boru(x, 0, z, 0.2, 0.12, 3, 7); for (const [dx, dy, dz, k] of [[0, 0, 0, 1], [0.8, -0.3, 0.3, 0.68], [-0.75, -0.2, -0.3, 0.7], [0.1, 0.75, -0.2, 0.72], [-0.2, -0.3, 0.8, 0.62]]) yaprak([1, 1, 1], 9).kure(x + dx * 1.5, 3.9 + dy * 1.5, z + dz * 1.5, 1.5 * k, 9, 6, 1.05);
    kok(0x3f2b2a, 10).boru(x, 0, z, 0.18, 0.1, 2.4, 7); for (const [dx, dy, dz, k, renk] of [[0, 0, 0, 1, 0x9a4468], [0.8, -0.1, 0.2, 0.7, 0xc76a8f], [-0.75, 0.1, -0.2, 0.72, 0x8a3a5c], [0.1, 0.7, -0.3, 0.66, 0xd98aa9], [-0.1, -0.2, 0.8, 0.62, 0xb2557c]]) yaprak(renk, 10).kure(x + dx * 1.35, 3.2 + dy * 1.35, z + dz * 1.35, 1.35 * k, 9, 6, 0.92);
    kok(0x9db06a, 11).boru(x, 0, z, 0.24, 0.17, 2.5, 9); for (let k = 0; k < 8; k += 1) { const p = k * 0.785 + 0.3; const c = Math.cos(p); const s = Math.sin(p); const g = 0.36; const uz = 1.9 + (k % 3) * 0.35; const nok = (r, h, w) => [[x + c * r - s * w, h, z + s * r + c * w], [x + c * r + s * w, h, z + s * r - c * w]]; const [A, D] = nok(0.12, 2.5, 0.08); const [E1, F] = nok(uz * 0.5, 3.25 + (k % 2) * 0.3, g); const [G, M] = nok(uz, 2.55 + (k % 2) * 0.35, 0.05); yaprak(k % 2 ? 0x5da33f : 0x4a8f36, 11).dort(A, D, F, E1).dort(E1, F, M, G); }
    for (let k = 0; k < 6; k += 1) yaprak(0xf2cf3a, 11).kutu(x + 0.3 + (k % 3) * 0.1, 2.02 - Math.floor(k / 3) * 0.18, z + 0.14, 0.09, 0.26, 0.09);
    for (const no of [9, 10, 11]) { kok(0xb98a52, no).kutu(x - 0.55, 0, z, 0.09, 1.7, 0.09); kok(0xf4efe4, no).kutu(x - 0.28, 1.25, z, 0.6, 0.1, 0.05); }
  }

  // 12 · a charging point, already taken
  {
    const [x, z] = n.sarj; iz(0xf3f6f4, 12).kutu(x, 0, z - 1.1, 0.4, 1.6, 0.34); iz(0x2f8a55, 12).kutu(x, 1.6, z - 1.1, 0.46, 0.1, 0.4); iz(0x5be08a, 12, 1.9).kutu(x + 0.21, 0.95, z - 1.1, 0.02, 0.44, 0.16);
    iz(0x17191c, 12).kutu(x + 0.45, 0.32, z - 1, 0.6, 0.06, 0.06).kutu(x + 0.22, 0.32, z - 1, 0.06, 0.5, 0.06); iz(0x2f9a5c, 12).kutu(park[0] + 2.75, 0.015, z, 4.9, 0.02, 2.3);
    araba(y, park[0] + 2.95, z, Math.PI * 0.5, 0xeef2ef, [11, 12, 0, 0]); y.yer(null);
  }

  // 13 · the rug rail
  {
    const [x, z] = n.aski; iz(0x5f6a6f, 13); for (const s of [-1.5, 1.5]) y.boru(x + s, 0, z, 0.07, 0.07, 2.1, 7); y.kutu(x, 2.05, z, 3.1, 0.08, 0.08).kutu(x, 1.3, z, 3.1, 0.06, 0.06);
    for (const [dx, w, renk, kenar] of [[-0.72, 1.25, 0x9c2b2b, 0xe0b04a], [0.72, 1.1, 0x2f6a77, 0xe8dcc0]]) { iz(renk, 13).kutu(x + dx, 0.42, z + 0.07, w, 1.72, 0.04).kutu(x + dx, 0.9, z - 0.07, w, 1.24, 0.04); iz(kenar, 13).kutu(x + dx, 0.56, z + 0.095, w - 0.24, 0.06, 0.01).kutu(x + dx, 1.86, z + 0.095, w - 0.24, 0.06, 0.01).kutu(x + dx, 1.05, z + 0.095, 0.46, 0.46, 0.01, 0); iz(renk, 13).kutu(x + dx, 1.17, z + 0.1, 0.22, 0.22, 0.01); iz(kenar, 13); for (let k = 0; k < 7; k += 1) y.kutu(x + dx - w / 2 + 0.1 + (k * (w - 0.2)) / 6, 0.3, z + 0.07, 0.03, 0.12, 0.03); }
  }

  // 14 · New Year's lights: balconies, eaves and the old linden
  {
    const RENK = [0xffd27a, 0xff6a4a, 0x7fe09a, 0x78b8ff]; let s = 0;
    const ampul = (x, yy, z, renk) => { s += 1; y.boya(renk ?? RENK[s % 4], 2.3, [14, 14, (s % 5) / 5, 0]).kutu(x, yy, z, 0.13, 0.13, 0.13); };
    for (let k = 1; k < B.floors; k += 1) for (const yan of [-1, 1]) for (let i = 0; i < 7; i += 1) { const u = i / 6; ampul(a.x + yan * 4.8 - 2.05 + u * 4.1, k * 3 + 0.98 - Math.sin(u * Math.PI) * 0.34, on + 1.5); }
    for (let i = 0; i < 26; i += 1) ampul(a.x - 9.4 + i * 0.752, H + 0.16, on + 0.62, 0xffdca0);
    for (let i = 0; i < 12; i += 1) ampul(-4.6 + Math.cos(i * 1.1) * 0.42, 0.7 + i * 0.26, -4.4 + Math.sin(i * 1.1) * 0.42);
    for (let k = 0; k < 5; k += 1) { const p = k * 1.3 - 4.6; const [c, s2] = [Math.cos(p) * 2.12, Math.sin(p) * 2.12]; for (let i = 1; i < 7; i += 1) { const u = i / 6; ampul(-4.6 + c * u, 3.44 + u * 3, -4.4 + s2 * u); if (i > 3) { const q = (i - 3) / 3; ampul(-4.6 + c / 2 - Math.sin(p) * 1.25 * q, 4.95 + q * 1.8, -4.4 + s2 / 2 + Math.cos(p) * 1.25 * q); } } }
  }

  // 15 · a snowman with somebody's scarf
  {
    const [x, z] = n.kardan; iz(0xf3f7fb, 15).kure(x, 0.5, z, 0.62, 11, 7, 0.9).kure(x, 1.3, z, 0.45, 11, 7, 0.95).kure(x, 1.92, z, 0.31, 11, 7);
    iz(0xe8792b, 15).kutu(x, 1.88, z + 0.42, 0.08, 0.08, 0.34); iz(0x1a1d20, 15).kutu(x - 0.11, 2, z + 0.27, 0.06, 0.06, 0.05).kutu(x + 0.11, 2, z + 0.27, 0.06, 0.06, 0.05).kutu(x, 1.42, z + 0.42, 0.06, 0.06, 0.05).kutu(x, 1.2, z + 0.44, 0.06, 0.06, 0.05).boru(x, 2.14, z, 0.36, 0.36, 0.06, 10).boru(x, 2.18, z, 0.24, 0.22, 0.34, 10);
    iz(0xc9302b, 15).boru(x, 1.6, z, 0.34, 0.32, 0.15, 10).kutu(x + 0.2, 1.1, z + 0.36, 0.16, 0.55, 0.06); iz(0x5a4330, 15).dort([x + 0.4, 1.42, z], [x + 0.4, 1.36, z], [x + 1, 1.86, z], [x + 1, 1.9, z]).dort([x - 0.4, 1.42, z], [x - 0.4, 1.36, z], [x - 1.02, 1.62, z], [x - 1.02, 1.66, z]);
  }
}

/** World positions the night round points at. */
export function yerNoktasi(yer, layout, B) {
  const a = layout.blocks[0];
  const on = a.z + B.depth / 2;
  const kat = /^kat(\d)$/.exec(yer);
  if (kat) return [a.x + (Number(kat[1]) % 2 ? 5 : -5), Number(kat[1]) * 3 + 1.5, on + 1.5];
  if (yer === "avlu") return [5.5, 2.4, 1.6];
  if (yer === "sokak") return [layout.extent.maxX + 6, 2, layout.extent.maxZ - 6];
  if (yer === "merdiven") return [a.x, 9, on + 0.4];
  return layout.anchors[yer] || [0, 3, 0];
}

export function kurSahne(THREE, layout, { BLOCK: B, adlar = ["Daramcık"], kalite = 1 }) {
  const T = THREE;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34, 1.4, 1, 900);
  const e = layout.extent;
  const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const v4 = (x = 0, y = 0, z = 0, w = 0) => new T.Vector4(x, y, z, w);
  const lin = (h) => new T.Vector3(...[16, 8, 0].map((k) => (((h >> k) & 255) / 255) ** 2.2));
  const park = [layout.halfW + 5.2, -13, e.maxX - 1.4, 15.5];
  const yolX = e.maxX + 9.5;
  const U = {
    uTime: { value: 0 }, uNight: { value: 1 }, uGolge: { value: 1 }, uKar: { value: 0 }, uIslak: { value: 0 }, uSimsek: { value: 0 }, uYuk: { value: B.height + 1.6 }, uKalite: { value: kalite }, uDpr: { value: 1 }, uFogD: { value: 0.0042 },
    uSun: { value: v3(0.5, 0.7, 0.4) }, uSunC: { value: v3(1, 1, 1) }, uSkyC: { value: v3() }, uGroundC: { value: v3() }, uFog: { value: v3() }, uZen: { value: v3() }, uUfuk: { value: v3() },
    uKutu: { value: Array.from({ length: 10 }, (_, i) => { const b = layout.blocks[i]; return b ? v4(b.x, b.z, B.width / 2, B.depth / 2) : v4(); }) }, uKutuN: { value: Math.min(10, layout.blocks.length) },
    uLamba: { value: Array.from({ length: LAMBA_SINIR }, () => v4()) }, uLambaN: { value: 0 }, uLambaC: { value: v3(1.55, 0.95, 0.45) }, uFener: { value: v4(0, 0, 200, 0) }, uKes: { value: 400 },
    uDaire: { value: Array.from({ length: 16 }, () => v4()) }, uBina: { value: 0.6 }, uMerdiven: { value: -1 }, uGuc: { value: 0.7 }, uIsi: { value: 0.6 },
    uBoya: { value: [0xd2c2a2, 0xc9b8a4, 0xbfb9ab, 0xcdb48e, 0xb9b1a2, 0xd0c3ac, 0xc2ad92, 0xbdb7a6, 0xcab9a0, 0xb4aa98].map(lin) },
    uParca: { value: [60, 60, 60, 60, 60, 60, 60, 60] }, uLift: { value: 0 }, uYaprakO: { value: 1 }, uRuzgar: { value: 1 }, uYaprak: { value: lin(0x3c7a35) }, uYaprak2: { value: lin(0x5d9a40) },
    uAlan: { value: v4(e.minX - 1, e.minZ - 3, e.maxX + 1.5, e.maxZ + 3) }, uPark: { value: v4(...park) }, uCim: { value: v4(-layout.halfW - 1, -B.court / 2 + 3.2, layout.halfW + 2, B.court / 2 - 3.2) }, uYol: { value: yolX }, uBozuk: { value: 0.6 }, uTemiz: { value: 0.6 }, uSiz: { value: 0 }, uSizY: { value: new T.Vector2(-6, layout.blocks[0].z + B.depth / 2 + 2) }, uCimC: { value: lin(0x5f9a3c) },
    uAy: { value: v4(-0.86, 0.17, -0.66, 1) }, uBulut: { value: 0.3 }, uYildiz: { value: 1 }, uYazi: { value: null }, uBoy: { value: 800 },
    uIz: { value: new Array(16).fill(0) }, uTur: { value: 1 }, uGucY: { value: 0 }, uMerkez: { value: v3() }, uYagisC: { value: v3(0.5, 0.58, 0.7) },
  };
  const geos = [];
  const mats = [];
  const malz = (vertexShader, fragmentShader, ek = {}) => { const m = new T.ShaderMaterial({ uniforms: U, vertexShader, fragmentShader, ...ek }); mats.push(m); return m; };
  const geo = (nitelik) => { const g = new T.BufferGeometry(); for (const [k, [dizi, n]] of Object.entries(nitelik)) g.setAttribute(k, new T.BufferAttribute(new Float32Array(dizi), n)); geos.push(g); return g; };
  const ekle = (g, m, sira = 0) => { const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = sira; scene.add(o); return o; };

  // façades of the estate and the city around it
  {
    const P = []; const N = []; const UV = []; const K = [];
    const yuz = (a, b, h0, h1, n, blok, tur) => { // vertical quad from a to b, seen from n
      const w = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
      for (const [p, y, u] of [[a, h0, -w], [b, h0, w], [b, h1, w], [a, h0, -w], [b, h1, w], [a, h1, -w]]) { P.push(p[0], y, p[1]); N.push(...n); UV.push(u, y); K.push(blok, tur, w); }
    };
    for (const b of layout.blocks) {
      const w = B.width / 2; const d = B.depth / 2; const yon = b.rot ? -1 : 1;
      const kose = (x, z) => [b.x + x * yon, b.z + z * yon];
      yuz(kose(-w, d), kose(w, d), 0, B.height, [0, 0, yon], b.index, 0);
      yuz(kose(w, -d), kose(-w, -d), 0, B.height, [0, 0, -yon], b.index, 1);
      yuz(kose(w, d), kose(w, -d), 0, B.height, [yon, 0, 0], b.index, 2);
      yuz(kose(-w, -d), kose(-w, d), 0, B.height, [-yon, 0, 0], b.index, 2);
    }
    const r = rast(91); const y = Yigin(); const alan = [e.minX - 9, e.minZ - 11, yolX + 7, e.maxZ + 11];
    for (let i = -4; i <= 4; i += 1) for (let j = -4; j <= 4; j += 1) for (let k = 0; k < 2; k += 1) {
      const cx = yolX + i * 74 + 37 + (k ? 16 : -15) + (r() - 0.5) * 7; const cz = j * 68 + 34 + (r() - 0.5) * 20; const w = 9 + r() * 6; const d = 9 + r() * 8; const h = (3 + Math.floor(r() * 6)) * 3;
      if (cx + w > alan[0] && cx - w < alan[2] && cz + d > alan[1] && cz - d < alan[3]) continue;
      if (Math.hypot(cx, cz) > 290) continue;
      const id = 20 + Math.floor(r() * 900);
      yuz([cx - w, cz + d], [cx + w, cz + d], 0, h, [0, 0, 1], id, 3); yuz([cx + w, cz - d], [cx - w, cz - d], 0, h, [0, 0, -1], id, 3); yuz([cx + w, cz + d], [cx + w, cz - d], 0, h, [1, 0, 0], id, 3); yuz([cx - w, cz - d], [cx - w, cz + d], 0, h, [-1, 0, 0], id, 3);
      y.boya([0x4f3129, 0x3f3c3a, 0x493429][Math.floor(r() * 3)]); y.dort([cx - w - 0.5, h, cz + d + 0.5], [cx + w + 0.5, h, cz + d + 0.5], [cx + w * 0.5, h + 2.6, cz], [cx - w * 0.5, h + 2.6, cz]); y.dort([cx + w + 0.5, h, cz - d - 0.5], [cx - w - 0.5, h, cz - d - 0.5], [cx - w * 0.5, h + 2.6, cz], [cx + w * 0.5, h + 2.6, cz]); y.dort([cx + w + 0.5, h, cz + d + 0.5], [cx + w + 0.5, h, cz - d - 0.5], [cx + w * 0.5, h + 2.6, cz], [cx + w * 0.5, h + 2.6, cz]); y.dort([cx - w - 0.5, h, cz - d - 0.5], [cx - w - 0.5, h, cz + d + 0.5], [cx - w * 0.5, h + 2.6, cz], [cx - w * 0.5, h + 2.6, cz]);
    }
    ekle(geo({ position: [P, 3], normal: [N, 3], aUV: [UV, 2], aB: [K, 3] }), malz(CEPHE_V, CEPHE_F));
    scene.userData.sehir = y;
  }

  // everything else that is solid
  const hale = []; // x, y, z, size, strength, id, r, g, b
  const lamba = [];
  const y = scene.userData.sehir;
  layout.blocks.forEach((b) => blokDonat(y, b, B, hale));
  y.yer(null);
  {
    const Wx = layout.west; const a = layout.blocks[0]; const q = rast(5);
    // boiler house, transformer, water tank
    y.boya(0x6b3c2c).kutu(Wx, 0, -8, 7, 3.6, 7); y.boya(0x55524d).kutu(Wx, 3.6, -8, 7.5, 0.3, 7.5); y.boya(0x5e3529).boru(Wx - 1.5, 3.8, -8, 0.75, 0.55, 6.6, 10); y.boya(0xe8e2d2).boru(Wx - 1.5, 9.2, -8, 0.6, 0.58, 0.5, 10);
    y.boya(0x2a3236).kutu(Wx + 1, 0, -4.45, 1.5, 2.3, 0.1); y.boya(0xffa24a, 0.9, [9, 4, 40, 0]).kutu(Wx - 1.6, 1.3, -4.44, 1.6, 1, 0.05);
    y.boya(0x6b757a).kutu(Wx, 0, 0.5, 3.4, 2.6, 3); y.boya(0xe5b72c).kutu(Wx + 1.72, 1.1, 0.5, 0.05, 0.7, 0.7); y.boya(0x9cc8ff, 2.6, [8, 3, 45, 0]).kure(Wx + 1.2, 2.9, 0.9, 0.24, 6, 4);
    y.boya(0x7c8d96).boru(Wx, 0.9, 8, 1.9, 1.9, 4.2, 14); y.boya(0x515d63); for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) y.kutu(Wx + x, 0, 8 + z, 0.2, 1, 0.2); y.boya(0x9fb0b8).boru(Wx, 5.1, 8, 2, 0.3, 0.8, 14);
    // bins by the gate; bags pile up as cleaning slips
    const bx = layout.halfW - 3 + 6.2; for (let k = 0; k < 2; k += 1) { y.boya(0x24493a).kutu(bx, 0.15, -16.8 + k * 2.4, 1.2, 1.25, 1.9); y.boya(0x1b382c).kutu(bx, 1.4, -16.8 + k * 2.4, 1.3, 0.12, 2); }
    for (let k = 0; k < 14; k += 1) y.boya([0x23262b, 0x2f3b52, 0x51585c][k % 3], 0, [8, 5, 70 - k * 3.4, 0]).kure(bx + 1.2 + q() * 2.2, 0.35, -18 + q() * 4.4, 0.4 + q() * 0.16, 6, 4, 0.8);
    // walls, gate, booth, barrier
    const [x0, z0, x1, z1] = [e.minX - 1, e.minZ - 3, e.maxX + 1.5, e.maxZ + 3]; y.boya(0x8f8674); const duvar = (xa, za, xb, zb) => y.kutu((xa + xb) / 2, 0, (za + zb) / 2, Math.abs(xb - xa) + 0.3, 1.15, Math.abs(zb - za) + 0.3);
    duvar(x0, z0, x1, z0); duvar(x0, z0, x0, z1); duvar(x0, z1, x1, z1); duvar(x1, z0, x1, 5.6); duvar(x1, 13.6, x1, z1);
    y.boya(0x4a5358); for (let k = x0; k < x1; k += 1.4) { y.kutu(k, 1.15, z0, 0.06, 0.9, 0.06); y.kutu(k, 1.15, z1, 0.06, 0.9, 0.06); }
    const kx = x1; y.boya(0xe5dfcf).kutu(kx - 2.6, 0, 15.6, 2.4, 2.6, 2.4); y.boya(0x24433c).kutu(kx - 2.6, 2.6, 15.6, 3, 0.2, 3); y.boya(0xffd9a0, 1.1, [9, 6, 45, 0]).kutu(kx - 2.6, 1.1, 14.37, 1.7, 1, 0.05).kutu(kx - 1.37, 1.1, 15.6, 0.05, 1, 1.7);
    y.boya(0x7c2a22).kutu(kx, 0, 13.4, 0.4, 1.05, 0.4);
    for (let k = 0; k < 5; k += 1) { y.boya(k % 2 ? 0xa6332a : 0xf2efe6, 0, [9, 6, 45, 0]).kutu(kx, 1, 12.4 - k * 1.45, 0.1, 0.13, 1.45); y.boya(k % 2 ? 0xa6332a : 0xf2efe6, 0, [8, 6, 45, 0]).kutu(kx, 1 + k * 1.4, 13.2 - k * 0.3, 0.1, 1.4, 0.13); }
    y.boya(0x40494d).kutu(kx, 0, 5.4, 0.35, 4.6, 0.35).kutu(kx, 0, 13.9, 0.35, 4.6, 0.35).kutu(kx, 4.4, 9.65, 0.3, 1.25, 8.6);
    // the court: fountain, pergola, benches, swing, the linden
    y.boya(0xc4baa6).boru(0, 0, 0, 2.5, 2.4, 0.55, 18, false).boru(0, 0, 0, 0.28, 0.22, 1.35, 8); y.boya(0x24505f, 0.05).boru(0, 0.02, 0, 2.2, 2.2, 0.4, 18); y.boya(0xc4baa6).boru(0, 1.3, 0, 0.2, 0.85, 0.2, 12);
    const kp = [layout.halfW * 0.55 + 1.6, -0.2]; y.boya(0x7a4a2b); for (let k = 0; k < 6; k += 1) { const an = (k / 6) * Math.PI * 2; y.kutu(kp[0] + Math.cos(an) * 1.9, 0, kp[1] + Math.sin(an) * 1.9, 0.14, 2.3, 0.14); } y.boya(0x5d3829).boru(kp[0], 2.3, kp[1], 2.7, 0.1, 1.2, 6, false); y.boya(0x9a6b42).kutu(kp[0], 0.7, kp[1], 1.3, 0.08, 1.3).boru(kp[0], 0, kp[1], 0.1, 0.1, 0.7, 5); y.boya(0xffc67a, 1.3, [7, 61, 0, 0]).kure(kp[0], 2.1, kp[1], 0.12, 6, 4); hale.push([kp[0], 2.1, kp[1], 2.6, 0.5, 61, 1, 0.7, 0.36]);
    for (const [x, z, ry] of [[-3.8, 4.2, 0], [3.9, 4.4, 0], [-7.6, -2, Math.PI / 2]]) { y.yer({ x, z, rot: ry }).boya(0x8a5a35).kutu(0, 0.44, 0, 1.9, 0.08, 0.5).kutu(0, 0.66, -0.24, 1.9, 0.4, 0.06); y.boya(0x3c4448).kutu(-0.8, 0, 0, 0.08, 0.44, 0.45).kutu(0.8, 0, 0, 0.08, 0.44, 0.45); }
    y.yer(null); const sx = -layout.halfW * 0.5 - 1; const sz = 3.2; y.boya(0x8f3a2c); for (const k of [-1.6, 1.6]) { y.kutu(sx + k, 0, sz - 0.8, 0.1, 2.5, 0.1); y.kutu(sx + k, 0, sz + 0.8, 0.1, 2.5, 0.1); } y.kutu(sx, 2.44, sz, 3.4, 0.1, 0.1); for (const k of [-0.7, 0.7]) { y.boya(0x2b3038, 0, [10, k * 3, k > 0 ? 1 : 0.25, 2.44]).kutu(sx + k - 0.22, 0.55, sz, 0.03, 1.9, 0.03).kutu(sx + k + 0.22, 0.55, sz, 0.03, 1.9, 0.03).kutu(sx + k, 0.5, sz, 0.55, 0.06, 0.28); } kisiCiz(y, [10, 2.1, 1, 2.44], 0xe8b11f, 0.62, 0xe5b38c, sx + 0.7, sz);
    agac(y, -4.6, -4.4, 2.6, 2.5); agac(y, 7.4 + (layout.cols > 1 ? 8 : 0), 4.6, 1.9, 1.7); agac(y, -layout.halfW + 1.4, -4.8, 1.7, 1.5);
    for (let k = 0; k < Math.max(2, layout.cols); k += 1) { agac(y, -layout.halfW + 4 + k * 15, e.maxZ + 1.6, 1.5 + q() * 0.6, 1.5); agac(y, -layout.halfW + 9 + k * 14, e.minZ - 1.2, 1.7, 1.2, true); }
    for (let k = 0; k < 5; k += 1) agac(y, yolX + 7.2, -44 + k * 21, 1.8, 1.6);
    for (let k = 0; k < 7; k += 1) agac(y, x1 - 1.2 - (k > 3 ? 0 : 0), z0 + 2.2 + k * 2.1, 1.6 + (k % 3) * 0.18, 1, true);
    // cars: parked, and passing on the street
    const RENK = [0xd8d0bf, 0x6d1a24, 0x1d2c44, 0x7f8180, 0xb8893f, 0x1f4034, 0x15171a, 0x4b2c33]; const adet = 5 + Math.min(5, layout.count);
    for (let k = 0; k < adet; k += 1) { const sol = k % 2; const sira = 0.6 + Math.floor(k / 2) + (k > 5 ? 1 : 0); const cz = park[1] + 1.35 + sira * 2.7; if (cz < park[3] - 3) araba(y, sol ? park[0] + 2.6 : park[2] - 2.6, cz, (sol ? 1 : -1) * Math.PI * 0.5, RENK[k % 8]); }
    y.yer(null).boya(0xb8371f).kutu(park[0] + 2.4, 0.42, park[3] - 1.4, 0.3, 0.36, 1.3).boya(0x18222b).kutu(park[0] + 2.4, 0.78, park[3] - 1.55, 0.26, 0.12, 0.7); y.boya(0x15171a); for (const k of [-0.6, 0.6]) y.kutu(park[0] + 2.4, 0, park[3] - 1.4 + k, 0.12, 0.58, 0.58); y.boya(0xcdeb3c).kutu(park[0] + 2.4, 0.86, park[3] - 0.95, 0.4, 0.42, 0.4);
    araba(y, yolX - 2.2, 0, 0, 0xe2b23a, [2, 0.1, 0, 9.5], true); araba(y, yolX - 2.2, 0, 0, 0x8d9296, [2, 0.62, 0, 9.5], true); araba(y, yolX + 2.2, 0, Math.PI, 0xb23a2c, [2, 0.35, 0, -11], true);
    // simit cart on the corner
    const cx = layout.extent.maxX + 5.2; const cz = e.maxZ - 6; y.yer(null).boya(0x6d1a24).kutu(cx, 0.55, cz, 0.9, 0.75, 1.7); y.boya(0xf7f3e6).kutu(cx, 1.3, cz, 0.95, 0.06, 1.8).kutu(cx, 2.25, cz, 1.2, 0.1, 2); y.boya(0x4a5358); for (const k of [-0.8, 0.8]) y.kutu(cx, 1.3, cz + k, 0.05, 1, 0.05); y.boya(0x15171a).boru(cx + 0.5, 0.02, cz, 0.04, 0.04, 0.7, 4); y.boya(0xc88435); for (let k = 0; k < 6; k += 1) y.boru(cx, 1.36 + (k % 3) * 0.08, cz - 0.5 + Math.floor(k / 3) * 0.9, 0.2, 0.2, 0.07, 8); y.boya(0xffd9a0, 1.5, [7, 70, 0, 0]).kure(cx, 2.15, cz, 0.1, 6, 4); hale.push([cx, 2.15, cz, 3, 0.55, 70, 1, 0.72, 0.4]); lamba.push([cx, 2.6, cz, 0.8]); kisiCiz(y, [0, 0, 0, 0], 0xf4efe4, 1, 0xd9a077, cx + 1.1, cz + 0.3);
    // people crossing the court, the watchman by his booth
    const R = Math.max(9, layout.halfW * 0.72); [[0.1, 1, 0x8a6d93], [0.36, -0.8, 0x26324a], [0.63, 1.3, 0xd9822b], [0.84, -1.05, 0x2f6a77]].forEach(([f, h, c], k) => kisiCiz(y, [1, f, R - k * 0.7, h], c, 0.94 + k * 0.04));
    kisiCiz(y, [1, 0.66, R - 1.4, 1.3], 0xe8b11f, 0.6); kisiCiz(y, [9, 6, 45, 0], 0x1c2430, 1, 0xe5b38c, kx - 4.4, 13.2);
    // street and court lamps
    const direk = (x, z, h, g, id) => { y.yer(null).boya(0x343c40).boru(x, 0, z, 0.09, 0.06, h, 6); y.boya(0xffd9a0, 2.2, [7, id, 0, 0]).kure(x, h + 0.1, z, 0.2, 7, 5); hale.push([x, h + 0.1, z, 12, 0.55, id, 1, 0.66, 0.32]); lamba.push([x, h - 0.1, z, g]); };
    let id = 0; for (const [x, z] of [[-5.6, 2.2], [5.4, -4.8], [park[0] + 0.6, -4], [park[2] + 0.4, 2.5], [park[2] + 0.4, -10.5]]) { direk(x, z, 4.1, 1, id); id += 1; }
    for (let k = 0; k < 4; k += 1) { direk(yolX - 6.1, -33 + k * 21, 6.2, 1.5, id); id += 1; }
    for (let k = 1; k < layout.cols; k += 1) { direk(-layout.halfW + k * 26 + 0.4, k % 2 ? 4.8 : -4.8, 4.1, 1, id); id += 1; }
    izKur(y, layout, B, park);
    lamba.push([a.x, 2.5, a.z + B.depth / 2 + 1.6, 0.9]); lamba.push([a.x + 5, 2.4, a.z + B.depth / 2 + 1.8, 1.1]); lamba.push([a.x - 5, 2.4, a.z + B.depth / 2 + 1.8, 1.1]);
  }
  lamba.slice(0, LAMBA_SINIR).forEach((l, i) => U.uLamba.value[i].set(...l)); U.uLambaN.value = Math.min(LAMBA_SINIR, lamba.length);
  ekle(geo({ position: [y.P, 3], normal: [y.N, 3], aC: [y.C, 3], aE: [y.E, 1], aT: [y.G, 4] }), malz(ESYA_V, ESYA_F, { side: T.DoubleSide }));
  scene.userData.sehir = null;

  // ground and sky
  { const s = 420; ekle(geo({ position: [[-s, 0, s, s, 0, s, s, 0, -s, -s, 0, s, s, 0, -s, -s, 0, -s], 3] }), malz(ZEMIN_V, ZEMIN_F)); }
  { const k = Yigin(); k.kure(0, 0, 0, 1, 20, 12); const m = ekle(geo({ position: [k.P, 3] }), malz(GOK_V, GOK_F, { side: T.BackSide, depthWrite: false, depthFunc: T.LessEqualDepth }), -1); m.renderOrder = 5; }

  // lettering
  const atlas = yaziAtlasi(adlar);
  const doku = new T.CanvasTexture(atlas.cv); doku.anisotropy = 4; doku.generateMipmaps = true; U.uYazi.value = doku;
  {
    const P = []; const N = []; const UV = []; const E = [];
    const levha = (kose, n, [x, yy, w, h], parla, don = false) => { // corners: bottom-left, bottom-right, top-right, top-left
      const u0 = x / 2048; const u1 = (x + w) / 2048; const v0 = 1 - (yy + h) / 2048; const v1 = 1 - yy / 2048;
      const uv = don ? [[u0, v1], [u0, v0], [u1, v0], [u1, v1]] : [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
      for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...kose[i]); N.push(...n); UV.push(...uv[i]); E.push(parla); }
    };
    layout.blocks.forEach((b, i) => {
      const yon = b.rot ? -1 : 1; const d = B.depth / 2; const w = B.width / 2 + 0.05; const boy = 19.5; const en = 3.35;
      // Gable lettering reads bottom to top; the east wall of every block faces the street.
      const X = b.x + w; const zc = b.z + (b.rot ? 2.7 : 3.1); const kutu = atlas.kutular.duvar[i];
      if (kutu) { levha([[X, 2.4, zc + en / 2], [X, 2.4, zc - en / 2], [X, 2.4 + boy, zc - en / 2], [X, 2.4 + boy, zc + en / 2]], [1, 0, 0], kutu, 0.62, true);
        const Y = b.x - w; levha([[Y, 2.4, b.z - en / 2], [Y, 2.4, b.z + en / 2], [Y, 2.4 + boy, b.z + en / 2], [Y, 2.4 + boy, b.z - en / 2]], [-1, 0, 0], kutu, 0.62, true); }
      const zf = b.z + yon * (d + 1.76); const pl = atlas.kutular.plaka[i]; if (pl) levha([[b.x - yon * 1.55, 2.9, zf], [b.x + yon * 1.55, 2.9, zf], [b.x + yon * 1.55, 3.57, zf], [b.x - yon * 1.55, 3.57, zf]], [0, 0, yon], pl, 0.7);
    });
    const a = layout.blocks[0]; const zf = a.z + B.depth / 2 + 1.62; for (const [k, m] of [["cemal", -5], ["hakan", 5]]) levha([[a.x + m - 3.1, 2.92, zf], [a.x + m + 3.1, 2.92, zf], [a.x + m + 3.1, 4.02, zf], [a.x + m - 3.1, 4.02, zf]], [0, 0, 1], atlas.kutular[k], 1.05);
    const kx = e.maxX + 1.5 + 0.17; levha([[kx, 4.5, 13.7], [kx, 4.5, 5.6], [kx, 5.55, 5.6], [kx, 5.55, 13.7]], [1, 0, 0], atlas.kutular.kapi, 0.9);
    const cx = layout.extent.maxX + 5.2 + 0.62; const cz = e.maxZ - 6; levha([[cx, 1.75, cz + 0.6], [cx, 1.75, cz - 0.6], [cx, 2.2, cz - 0.6], [cx, 2.2, cz + 0.6]], [1, 0, 0], atlas.kutular.simit, 0.7);
    ekle(geo({ position: [P, 3], aN: [N, 3], uv: [UV, 2], aE: [E, 1] }), malz(YAZI_V, YAZI_F, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 6);
  }
  // glow around every lamp
  { const P = []; const HH = []; const C = []; for (const [x, yy, z, s, g, id, r, gg, b] of hale) { P.push(x, yy, z); HH.push(s, g, id, 0); C.push(r, gg, b); }
    const o = new T.Points(geo({ position: [P, 3], aH: [HH, 4], aC: [C, 3] }), malz(HALE_V, HALE_F, { transparent: true, depthWrite: false, blending: T.AdditiveBlending })); o.frustumCulled = false; o.renderOrder = 8; scene.add(o); }
  // rain and snow
  const YN = kalite > 1 ? 2600 : kalite > 0 ? 1500 : 700; const q = rast(17); const R = []; const K = []; for (let i = 0; i < YN; i += 1) { const a = [q(), q(), q()]; for (const k of [0, 1, 3, 0, 3, 2]) { R.push(...a); K.push(k); } }
  const yagis = ekle(geo({ position: [R, 3], aR: [R, 3], aK: [K, 1] }), malz(YAGIS_V, YAGIS_F, { transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), 9); yagis.visible = false;

  // ---- live state
  const hedef = { saat: "gece", hava: "acik", mevsim: 0, fener: 0, merdiven: -1, kes: 400 };
  let izHedef = new Array(16).fill(0);
  let liftFaz = 0; let sisTemel = 0.0034; let liftArizali = false; let simsek = 0; let sonraki = 6;
  const ton = (o) => { const c = SAAT[o]; return c; };
  function saatKur(ad) {
    const c = ton(ad); const h = hedef.hava; const kapali = { yagmur: 0.75, firtina: 1, kar: 0.7, sis: 0.8, bulut: 0.55, sicak: 0.12, acik: 0.2 }[h] ?? 0.2; const gun = ad === "gunduz";
    const kar = (a, b, k) => a.clone().lerp(b, k);
    const gri = gun ? lin(0x9aa7b0) : ad === "aksam" ? lin(0x57525c) : lin(0x181f2c);
    U.uNight.value = c.gece; U.uZen.value.copy(kar(lin(c.zen), gri.clone().multiplyScalar(gun ? 0.9 : 0.55), kapali * 0.7)); U.uUfuk.value.copy(kar(lin(c.ufuk), gri, kapali * 0.75));
    U.uSun.value.set(...c.gunes).normalize(); U.uSunC.value.set(...c.gunesC).multiplyScalar(1 - kapali * 0.72); U.uSkyC.value.set(...c.gok).multiplyScalar(1 + kapali * 0.12); U.uGroundC.value.set(...c.yer);
    if (h === "sicak") { U.uSunC.value.multiply(v3(1.12, 1.02, 0.86)); U.uUfuk.value.lerp(lin(gun ? 0xf0d7a6 : 0x6b4a4c), 0.35); }
    U.uFog.value.copy(kar(lin(c.sis), gri, kapali * 0.6)); sisTemel = (h === "sis" ? 0.0096 : h === "firtina" ? 0.0062 : h === "yagmur" || h === "kar" ? 0.0054 : gun ? 0.0023 : 0.0034) * (90 / Math.max(90, layout.halfW * 1.2 + 60)); U.uFogD.value = sisTemel;
    U.uBulut.value = kapali; U.uYildiz.value = c.yildiz * (1 - kapali); U.uAy.value.w = gun ? 0 : (1 - kapali * 0.9) * (ad === "aksam" ? 0.5 : 1);
    const karli = h === "kar" ? 1 : hedef.mevsim === 1 ? 0.32 : 0; U.uKar.value = karli; U.uIslak.value = h === "yagmur" ? 0.85 : h === "firtina" ? 1 : h === "sis" ? 0.3 : hedef.mevsim === 1 ? 0.22 : 0;
    U.uRuzgar.value = h === "firtina" ? 2.6 : h === "yagmur" ? 1.5 : h === "sicak" ? 0.3 : 0.9;
    const [y1, y2, o] = YAPRAK[hedef.mevsim]; U.uYaprak.value.copy(lin(y1)); U.uYaprak2.value.copy(lin(y2)); U.uYaprakO.value = o; U.uCimC.value.copy(lin(CIM[hedef.mevsim]));
    yagis.visible = ["yagmur", "firtina", "kar"].includes(h); U.uTur.value = h === "kar" ? 2 : 1; U.uGucY.value = h === "firtina" ? 1 : h === "kar" ? 0.8 : 0.6; U.uYagisC.value.set(...(gun ? [0.5, 0.55, 0.6] : [0.34, 0.42, 0.56])).multiplyScalar(h === "kar" ? (gun ? 0.9 : 0.8) : 1);
  }
  saatKur("gece");

  return {
    scene, camera, U, layout,
    sesYeri: (yer) => yerNoktasi(yer, layout, B),
    ortam({ saat, hava, mevsim }) { Object.assign(hedef, { saat, hava, mevsim }); saatKur(saat); },
    golge(on) { U.uGolge.value = on ? 1 : 0; },
    kalite(k) { U.uKalite.value = k; U.uLambaN.value = Math.min(k ? LAMBA_SINIR : 8, lamba.length); },
    /** parts: {id: condition}; flats: 16 × [light, warmth, tv, person]. */
    durum({ parts, bina, daireler, sira }) {
      sira.forEach((id, i) => { U.uParca.value[i] = parts[id] ?? 60; });
      U.uBina.value = kis((bina - 18) / 62); U.uGuc.value = kis((parts.elektrik ?? 60) / 90); U.uIsi.value = kis((parts.isitma ?? 60) / 90); U.uBozuk.value = kis((parts.otopark ?? 60) / 90); U.uTemiz.value = kis((parts.temizlik ?? 60) / 85); U.uSiz.value = kis((58 - (parts.su ?? 60)) / 26);
      daireler.forEach((d, i) => U.uDaire.value[i].set(...d)); liftArizali = (parts.asansor ?? 60) < 45;
    },
    /** What the player's decisions have put up; `hemen` skips the rise. */
    izler(dizi, hemen = false) { izHedef = dizi; if (hemen) U.uIz.value = [...dizi]; },
    /** Everything south of this line steps aside so the front of Blok A is in view. */
    kesit(z) { hedef.kes = z ?? 400; if (z != null && U.uKes.value > 80) U.uKes.value = 80; },
    /** Highest lit landing of the stairwell; -1 is dark. */
    merdiven(k) { hedef.merdiven = k; },
    fener(acik, x = 0, yy = 0, r = 200) { hedef.fener = acik ? 1 : 0; if (acik) { U.uFener.value.x = x; U.uFener.value.y = yy; U.uFener.value.z = r; } },
    adim(dt, animasyon) {
      if (animasyon) U.uTime.value += dt;
      const t = U.uTime.value; const kd = hedef.kes - U.uKes.value; if (Math.abs(kd) > 0.05) U.uKes.value += kd * Math.min(1, dt * 4.5); else U.uKes.value = hedef.kes; if (hedef.kes > 300 && U.uKes.value > 70) U.uKes.value = 400; U.uFener.value.w += (hedef.fener - U.uFener.value.w) * Math.min(1, dt * 5); U.uFogD.value = sisTemel * (1 - 0.64 * U.uFener.value.w); U.uMerdiven.value += Math.sign(hedef.merdiven - U.uMerdiven.value) * Math.min(Math.abs(hedef.merdiven - U.uMerdiven.value), dt * 7);
      let izlerOynuyor = false;
      izHedef.forEach((v, i) => { const f = v - U.uIz.value[i]; if (Math.abs(f) < 0.004) U.uIz.value[i] = v; else { U.uIz.value[i] += f * Math.min(1, dt * 2.6); izlerOynuyor = true; } });
      if (animasyon) { liftFaz += dt * 0.32; const k = Math.sin(liftFaz) * 0.5 + 0.5; U.uLift.value = liftArizali ? 10.4 : Math.round(k * 7) * 3 + (k * 7 - Math.round(k * 7)) * 1.4; }
      if (animasyon && hedef.hava === "firtina") { sonraki -= dt; if (sonraki <= 0) { simsek = 1; sonraki = 5 + ((t * 7.3) % 7); } simsek = Math.max(0, simsek - dt * 2.6); U.uSimsek.value = simsek * (simsek > 0.72 || (simsek < 0.5 && simsek > 0.3) ? 1 : 0.25); } else U.uSimsek.value = 0;
      return izlerOynuyor || Math.abs(hedef.kes - U.uKes.value) > 0.05 || Math.abs(hedef.fener - U.uFener.value.w) > 0.01 || Math.abs(hedef.merdiven - U.uMerdiven.value) > 0.01;
    },
    boyut(h) { U.uBoy.value = h * 1.15; },
    dispose() { geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); doku.dispose(); },
  };
}
const kis = (n) => Math.max(0, Math.min(1, n));
