// A small WebGL2 engine for the game's own needs: vertex-coloured and textured geometry lit by
// a sun with soft shadows, a sky and ground ambient, street lamps as point lights, haze with
// distance, and a finishing pass with bloom, a filmic shoulder, a grade, a vignette and grain.
import { type Geo, STRIDE } from "./geo.ts";

const VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec3 aCol; layout(location=3) in vec2 aUv; layout(location=4) in float aMat;
uniform mat4 uVP, uLVP; uniform float uTime;
out vec3 vPos; out vec3 vNrm; out vec3 vCol; out vec2 vUv; out float vMat; out vec4 vL;
void main(){
  vec3 p = aPos;
  if (aMat > 5.5 && aMat < 6.5) { // a crown is ragged, not a ball; and leaves stir
    p += aNrm*(sin(aPos.x*7.3 + aPos.y*5.1)*sin(aPos.z*6.7 - aPos.y*4.3)*0.085 + sin(aPos.x*17.0 + aPos.z*13.0 + aPos.y*11.0)*0.015)*(0.3 + 0.7*smoothstep(1.0, 1.7, aPos.y))*(1.0 - smoothstep(3.6, 4.2, aPos.y));
    float gust = 0.55 + 0.45*sin(uTime*0.37 + aPos.x*0.11 + aPos.z*0.07); p.x += (sin(uTime*1.3 + aPos.z*2.1 + aPos.y*3.0)*0.012 + 0.01*gust)*aPos.y*gust; p.z += cos(uTime*1.1 + aPos.x*1.7)*0.010*aPos.y*gust;
  }
  vPos = p; vNrm = aNrm; vCol = aCol; vUv = aUv; vMat = aMat; vL = uLVP*vec4(p,1.0); gl_Position = uVP*vec4(p,1.0);
}`;

const FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
in vec3 vPos; in vec3 vNrm; in vec3 vCol; in vec2 vUv; in float vMat; in vec4 vL;
uniform sampler2D uTex, uEmis, uRefl; uniform sampler2DShadow uShadow;
uniform vec2 uScreen, uReflShift; uniform float uReflK, uClip, uMist, uSnowK;
uniform vec4 uSeason; // x: Judas trees in flower, y: autumn colour, z: bare branches, w: snow lying
uniform vec3 uSunDir, uSunCol, uSky, uGround, uFog, uFocus, uCamDir;
uniform float uNight, uTime, uAlpha, uShadowK, uWet, uTexel, uLit;
uniform vec4 uLamp[24]; uniform int uLamps;
out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1.0,0.0)), f.x), mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), f.x), f.y); }
// what a mirror facing rd shows: the street and the houses opposite below the horizon (street says
// how bright the paving is in it), sky and drifting cloud above
vec3 envOf(vec3 rd, float street){
  vec3 env = rd.y < 0.0 ? mix(uFog*0.75, uGround*street, smoothstep(0.0, -0.35, rd.y)) : mix(uFog*1.05, uSky*1.15, smoothstep(0.0, 0.5, rd.y));
  float cl = vnoise(rd.xz/max(rd.y, 0.12)*1.3 + vec2(uTime*0.01, 0.0) + vPos.xz*0.05);
  return mix(env, env*0.6 + vec3(0.35)*(1.0 - uNight), smoothstep(0.45, 0.8, cl)*step(0.0, rd.y));
}
float shade(float ndl){
  vec3 p = vL.xyz/vL.w*0.5+0.5;
  if (p.x<0.0||p.x>1.0||p.y<0.0||p.y>1.0||p.z>1.0) return 1.0;
  float bias = 0.0016 + 0.004*(1.0-ndl), s = 0.0;
  // nine taps on a disc turned differently at every pixel: a soft edge instead of a stepped one
  float rot = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))*6.2832;
  for (int i=0;i<9;i++){ float fi = float(i), r = sqrt((fi + 0.5)/9.0)*3.2, a = fi*2.39996 + rot; s += texture(uShadow, vec3(p.xy + vec2(cos(a), sin(a))*r*uTexel, p.z-bias)); }
  return s/9.0;
}
void main(){
  if (uClip > 0.5 && vPos.y < 0.0) discard; // the mirrored pass: nothing below the waterline is reflected
  // (two normals that pull opposite ways can meet in nothing half-way across a face: never divide by that)
  float nl0 = length(vNrm); vec3 n = nl0 > 1e-4 ? vNrm/nl0 : vec3(0.0, 1.0, 0.0); if (!gl_FrontFacing) n = -n;
  if (vMat > 6.5 && vMat < 7.5) { // a halo: light hanging in the air round a lamp, or spilled on the paving from a window
    float fall = pow(max(0.0, 1.0 - length(vUv)), 2.2);
    o = vec4(vCol*fall*uNight*uLit, 0.0); return;
  }
  if (vMat > 9.5 && vMat < 10.5 && uSeason.z < 0.15) discard; // fine twigs: lost among the leaves until the leaves come down
  vec3 alb = vCol; vec3 em = vec3(0.0); float spec = 0.0; float rough = 1.0; float puddle = 0.0; float lit0 = 0.0;
  if (vMat > 3.5 && vMat < 5.5) {
    vec4 t = texture(uTex, vUv); alb = t.rgb;
    if (vMat > 4.5) {
      vec3 e = texture(uEmis, vUv).rgb; em = e*(0.05 + 1.05*uNight)*uLit;
      // window glass: dark panes hold the sky, and flash when the sun finds them
      float lum0 = dot(alb, vec3(0.3,0.59,0.11));
      float glass = smoothstep(0.0, 0.07, alb.b - alb.r*1.2)*(1.0 - smoothstep(0.22, 0.4, lum0));
      if (glass > 0.01) {
        vec3 rd = reflect(uCamDir, n);
        float sweep = vnoise(vec2(vPos.x + vPos.z, vPos.y)*0.45 + 3.0);
        vec3 env = envOf(rd, 0.55);
        float fres = 0.08 + 0.92*pow(1.0 - max(dot(n, -uCamDir), 0.0), 5.0);
        // panes are not perfectly flat: the reflection wobbles a little from pane to pane
        env *= 0.85 + 0.3*sweep;
        alb = mix(alb, alb*0.45, glass*(1.0 - uNight));
        em += env*glass*(0.32 + 0.6*fres)*(1.0 - uNight)*0.9;
        spec += (pow(max(dot(rd, uSunDir), 0.0), 220.0)*3.0 + pow(max(dot(rd, uSunDir), 0.0), 14.0)*0.25)*glass;
        rough = mix(rough, 0.2, glass);
      }
      // plaster is never one flat colour: a little mottling, rain streaks from the cornice, dirt splashed up from the street
      vec2 wq = vec2(vPos.x + vPos.z, vPos.y);
      float mott = vnoise(wq*2.3)*0.6 + vnoise(wq*9.0 + 4.0)*0.4;
      alb *= 0.955 + 0.08*mott;
      // years of weather: broad damp patches, the trowel's grain close to, and soot washed down in long streaks
      float waa = fwidth(wq.x) + fwidth(wq.y);
      alb *= 0.965 + 0.07*vnoise(wq*0.6 + 9.0);
      alb *= 0.985 + 0.03*vnoise(wq*42.0)*smoothstep(0.05, 0.012, waa);
      float streak = vnoise(vec2(wq.x*6.5, wq.y*0.45 + 2.0));
      alb *= 1.0 - 0.06*smoothstep(0.55, 0.85, streak)*smoothstep(0.3, 2.2, vPos.y);
      alb *= 1.0 - 0.10*smoothstep(0.55, 0.0, vPos.y);
      alb *= 1.0 - 0.05*step(0.93, hash(vec2(floor((vPos.x + vPos.z)*3.0), 3.0)))*smoothstep(0.0, 2.5, vPos.y);
    }
    else { // paving: darker and glossy when wet
      // stone has grain; rain darkens it and pools where the paving dips
      alb *= 0.965 + 0.07*vnoise(vPos.xz*36.0);
      float kind = vCol.r*10.0, aa = fwidth(vPos.x) + fwidth(vPos.z);
      if (kind > 4.5 && kind < 5.5) {
        // grass: mown in soft patches, blades catching the light
        float g1 = vnoise(vPos.xz*1.7), g2 = vnoise(vPos.xz*9.0 + 3.0), g3 = vnoise(vPos.xz*vec2(64.0, 71.0));
        alb *= 0.84 + 0.2*g1 + 0.12*g2;
        alb += vec3(0.05,0.07,0.0)*g3*smoothstep(0.03, 0.006, aa);
        alb = mix(alb, alb*vec3(1.12,1.06,0.72), smoothstep(0.62, 0.9, vnoise(vPos.xz*0.9 + 11.0))*0.5);
        // the lawn yellows as the year turns and lies dull and thin through the winter
        alb = mix(alb, alb*vec3(1.1,0.99,0.68), uSeason.y*0.55);
        alb = mix(alb, dot(alb, vec3(0.3,0.59,0.11))*vec3(1.02,0.96,0.72), uSeason.z*0.55);
        // daisies and clover in drifts, thick in some corners and absent in others
        vec2 fc = floor(vPos.xz*9.0), ff = fract(vPos.xz*9.0) - 0.5 - (vec2(hash(fc + 1.0), hash(fc + 2.0)) - 0.5)*0.5;
        // (they flower from spring to the end of summer)
        float fh = hash(fc + 5.0), drift = smoothstep(0.45, 0.75, vnoise(vPos.xz*0.6 + 23.0))*(1.0 - uSeason.y)*(1.0 - uSeason.z);
        if (fh > 1.0 - 0.16*drift) {
          float dot0 = smoothstep(0.16 + aa*9.0, 0.09, length(ff));
          vec3 fcol = fh > 0.985 ? vec3(0.93,0.36,0.5) : fh > 0.95 ? vec3(0.98,0.85,0.3) : vec3(0.97,0.97,0.94);
          alb = mix(alb, fcol, dot0*smoothstep(0.06, 0.015, aa));
        }
      } else if (kind > 3.5 && kind < 4.5) {
        // a pier of planks: gaps between boards, nail heads, each board weathered its own way
        float bw = vPos.z*3.0, bi = floor(bw), bf = fract(bw);
        float gap = smoothstep(0.0, 0.03 + aa*3.0, bf)*smoothstep(1.0, 0.97 - aa*3.0, bf);
        alb *= (0.88 + 0.2*hash(vec2(bi, 4.0)))*(0.55 + 0.45*gap);
        alb *= 0.94 + 0.1*vnoise(vec2(vPos.x*14.0, bi*3.1));
        float end = fract(vPos.x*0.5 + hash(vec2(bi, 9.0)));
        alb *= 1.0 - 0.35*(1.0 - smoothstep(0.0, 0.012 + aa, abs(end - 0.5)));
      } else if (kind > 0.5 && kind < 4.5 || kind > 7.5) {
        // stone: big flags on the square and the quay, small setts on the road and in the alleys
        bool setts = kind < 1.5 || kind > 7.5;
        vec2 sc = setts ? vec2(5.0, 8.0) : vec2(2.0, 3.0);
        vec2 q = vPos.xz*sc; q.x += mod(floor(q.y), 2.0)*0.5;
        vec2 id = floor(q), f = fract(q);
        float jw = (setts ? 0.07 : 0.035), fade = smoothstep(0.5, 0.12, aa*max(sc.x, sc.y));
        vec2 e = smoothstep(vec2(0.0), vec2(jw) + aa*sc, f)*smoothstep(vec2(1.0), vec2(1.0 - jw) - aa*sc, f);
        float joint = 1.0 - e.x*e.y, tone = hash(id + (setts ? 31.0 : 7.0));
        alb *= mix(1.0, (setts ? 0.86 : 0.93) + (setts ? 0.24 : 0.12)*tone, fade);
        alb *= 1.0 - (setts ? 0.34 : 0.26)*joint*fade;
        // the top of each stone is slightly domed: the edge towards the sun is lighter, the other darker
        float bev = (smoothstep(jw, jw*3.5, f.y) - smoothstep(1.0 - jw*3.5, 1.0 - jw, f.y) + smoothstep(jw, jw*3.5, f.x) - smoothstep(1.0 - jw*3.5, 1.0 - jw, f.x));
        alb *= 1.0 + (0.5 - 0.5*bev)*0.05*fade*(1.0 - joint);
        // worn and stained here and there
        alb *= 0.93 + 0.1*vnoise(vPos.xz*0.8 + 5.0) + 0.04*vnoise(vPos.xz*4.0);
        if ((kind < 1.5 || kind > 8.5 || (kind > 2.5 && kind < 3.5 && vPos.x > 42.0 && vPos.x < 51.0)) && vPos.x > 8.0) {
          // the old tram line still runs down the street: two steel rails let into the setts
          float rz = min(abs(vPos.z - 10.55), abs(vPos.z - 11.45));
          float steel = smoothstep(0.035 + aa, 0.02, rz), groove = smoothstep(0.075 + aa, 0.05, rz)*(1.0 - steel);
          alb = mix(alb, alb*0.55, groove);
          alb = mix(alb, vec3(0.52,0.54,0.56), steel);
          if (steel > 0.5) rough = 0.3;
        }
        if (setts) {
          rough = min(rough, 0.88);
          // an iron manhole cover every so often, and a drain grate by the kerb
          vec2 mc = floor(vPos.xz/vec2(7.0, 3.0)), mo = vPos.xz - (mc + 0.5)*vec2(7.0, 3.0) - (vec2(hash(mc + 2.0), hash(mc + 5.0)) - 0.5)*vec2(4.0, 1.2);
          float md = length(mo);
          if (hash(mc + 9.0) > 0.45 && md < 0.3) {
            float ring = smoothstep(0.02, 0.0, abs(md - 0.26)) + smoothstep(0.015, 0.0, abs(md - 0.12));
            vec2 mg = fract(mo*14.0) - 0.5;
            float stud = smoothstep(0.3, 0.2, length(mg))*step(md, 0.24);
            alb = mix(alb, vec3(0.17,0.175,0.185)*(1.0 + 0.5*stud - 0.5*ring), smoothstep(0.3, 0.28, md)*fade + (1.0 - fade)*0.6*smoothstep(0.3, 0.28, md));
            rough = 0.55;
          }
        }
      }
      // fallen leaves lie where the wind has left them: thick in drifts on the grass, thinner on the paving
      float fallen = max(uSeason.y, uSeason.z*0.7)*(1.0 - 0.6*uSeason.w);
      if (fallen > 0.02 && kind > 0.5 && (kind < 5.5 || kind > 7.5)) {
        vec2 lc = floor(vPos.xz*6.0), lo2 = fract(vPos.xz*6.0) - 0.5 - (vec2(hash(lc + 3.1), hash(lc + 7.7)) - 0.5)*0.5;
        float lh2 = hash(lc + 9.3), ldrift = smoothstep(0.3, 0.75, vnoise(vPos.xz*0.33 + 31.0))*(kind > 4.5 && kind < 5.5 ? 1.0 : 0.4);
        if (lh2 > 1.0 - 0.75*ldrift*fallen) {
          float la = hash(lc + 1.7)*6.2832;
          vec2 lr = vec2(cos(la)*lo2.x - sin(la)*lo2.y, sin(la)*lo2.x + cos(la)*lo2.y);
          float leafOn = smoothstep(0.3 + aa*4.0, 0.2, length(lr*vec2(1.0, 1.8)));
          vec3 lcol = mix(vec3(0.72,0.47,0.1), vec3(0.5,0.2,0.07), hash(lc + 4.4))*(0.75 + 0.5*hash(lc + 2.2));
          alb = mix(alb, mix(lcol, vec3(0.4,0.3,0.2), uSeason.z*0.6), leafOn*smoothstep(0.12, 0.03, aa));
        }
      }
      if (uSeason.w > 0.01) {
        // snow lies deep on the grass, trodden thin on the paving, and the tram keeps the street clear
        float sk = floor(vCol.r*10.0 + 0.5), tread = vnoise(vPos.xz*0.55 + 9.0)*0.6 + vnoise(vPos.xz*2.1)*0.4;
        float cover = sk == 5.0 ? 0.97 : (sk == 1.0 || sk == 9.0) ? smoothstep(0.62, 0.9, tread)*0.6 : (sk == 6.0 || sk == 7.0) ? 0.0 : smoothstep(0.3, 0.62, tread)*0.9;
        alb = mix(alb, vec3(0.92,0.94,0.98)*(0.93 + 0.07*vnoise(vPos.xz*6.0)), cover*uSeason.w);
      }
      float pool = smoothstep(0.3, 0.62, sin(vPos.x*1.3 + sin(vPos.z*0.7)*1.4)*sin(vPos.z*1.1 + sin(vPos.x*0.9)*1.4))*uWet;
      alb *= 1.0 - 0.28*uWet - 0.2*pool; rough = 1.0 - 0.6*uWet - 0.35*pool; puddle = pool;
      // rain rings: every drop that lands spreads a circle and is gone
      float ring = 0.0; vec2 rdir = vec2(0.0);
      if (uWet > 0.01) {
        for (int k = 0; k < 2; k++) {
          vec2 rp = vPos.xz*(k == 0 ? 2.3 : 3.7) + float(k)*17.0, rc = floor(rp);
          float ph = fract(uTime*(0.9 + 0.3*hash(rc + 3.0)) + hash(rc));
          vec2 rv = rp - rc - 0.25 - 0.5*vec2(hash(rc + floor(uTime*0.9 + hash(rc)) + 1.0), hash(rc + floor(uTime*0.9 + hash(rc)) + 2.0));
          float rr = length(rv), w = smoothstep(0.035, 0.0, abs(rr - ph*0.3))*(1.0 - ph);
          ring += w; rdir += normalize(rv + 1e-4)*w;
        }
        ring *= smoothstep(0.9, 1.0, uWet); rdir *= smoothstep(0.9, 1.0, uWet); lit0 += ring*0.12;
      }
      if (uReflK > 0.5 && uWet > 0.01) {
        // wet stone mirrors the street: faintly everywhere, clearly in the puddles
        vec2 suv = gl_FragCoord.xy/uScreen + (vnoise(vPos.xz*9.0) - 0.5)*0.006*(1.0 - pool) + rdir*0.006;
        em += texture(uRefl, suv).rgb*(0.16*uWet + 0.42*pool);
      }
    }
  } else if (vMat > 0.5 && vMat < 1.5) {
    // pantiles: courses by height, joints staggered from course to course, each tile its own tone
    float row = floor(vPos.y*13.0), along = (abs(n.x) > abs(n.z) ? vPos.z : vPos.x)*4.5 + mod(row,2.0)*0.5;
    float c = fract(vPos.y*13.0), j = fract(along);
    alb *= 0.86 + 0.2*hash(vec2(row, floor(along))) ;
    alb *= 1.0 - 0.3*smoothstep(0.8,1.0,c) - 0.12*smoothstep(0.9,1.0,j);
    // snow lies on the roofs, thinner towards the eaves where it slides
    alb = mix(alb, vec3(0.93,0.95,0.98), uSeason.w*uSnowK*smoothstep(0.15, 0.6, n.y)*(0.72 + 0.28*vnoise(vPos.xz*1.3)));
  } else if (vMat > 1.5 && vMat < 2.5) {
    // the strait: a long swell, a cross chop on it, and the wind's fine ripple over both
    vec2 q = vPos.xz;
    float waa = fwidth(q.x) + fwidth(q.y), still = clamp(vCol.g, 0.0, 1.0);
    float w1 = sin(q.x*1.7 + q.y*0.9 + uTime*0.9), w2 = sin(q.x*-0.8 + q.y*2.3 + uTime*1.3), w3 = sin(q.x*5.1 - q.y*4.3 + uTime*2.1);
    // (the ripple is the slope of drifting noise, three sizes of it; the finest is let go when it would be smaller than a pixel)
    vec2 c1 = q*2.6 + vec2(uTime*0.33, uTime*0.21), c2 = mat2(0.8, -0.6, 0.6, 0.8)*q*6.3 + vec2(-uTime*0.47, uTime*0.36), c3 = mat2(0.6, 0.8, -0.8, 0.6)*q*15.0 + vec2(uTime*0.7, -uTime*0.55);
    float n1 = vnoise(c1), n2 = vnoise(c2), n3 = vnoise(c3);
    // (the three are turned against one another, so no grid shows through; each slope is turned back)
    vec2 chop = vec2(vnoise(c1 + vec2(0.12, 0.0)) - n1, vnoise(c1 + vec2(0.0, 0.12)) - n1)*1.5
              + vec2(vnoise(c2 + vec2(0.12, 0.0)) - n2, vnoise(c2 + vec2(0.0, 0.12)) - n2)*mat2(0.8, -0.6, 0.6, 0.8)*1.1*smoothstep(0.45, 0.12, waa*6.3)
              + vec2(vnoise(c3 + vec2(0.12, 0.0)) - n3, vnoise(c3 + vec2(0.0, 0.12)) - n3)*mat2(0.6, 0.8, -0.8, 0.6)*0.7*smoothstep(0.45, 0.12, waa*15.0);
    chop *= mix(1.0, 0.3, still)*(1.0 + 0.8*uWet);
    n = normalize(vec3(0.085*w1 - 0.06*w2 + 0.03*w3 + chop.x, 1.0, 0.07*w1 + 0.075*w2 - 0.03*w3 + chop.y));
    float depth = clamp(vCol.r, 0.0, 1.0), shore = (1.0 - depth)*7.0;
    // deep water is dark and blue; over the shallows by the wall the bottom lends it green
    alb = mix(vec3(0.022,0.115,0.2), vec3(0.085,0.37,0.4), depth*depth);
    // the sunward face of each ripple lets light through its back: a paler, greener crest
    float crest = clamp(dot(normalize(vec3(chop.x, 0.0, chop.y) + 1e-4), normalize(vec3(uSunDir.x, 0.0, uSunDir.z) + 1e-4))*length(chop)*5.0, 0.0, 1.0);
    alb += vec3(0.02,0.11,0.1)*crest*(1.0 - uNight);
    vec3 h = normalize(uSunDir - uCamDir);
    float nh = max(dot(n, h), 0.0);
    // the sun's road on the water: a hard glint off each ripple that faces it, and a wide soft glow under them
    spec = (pow(nh, 260.0)*5.0 + pow(nh, 48.0)*0.55 + pow(nh, 9.0)*0.09)*(1.0 + 5.0*uNight);
    // the sky seen in the water, more of it at grazing angles
    float fres = pow(1.0 - max(dot(n, -uCamDir), 0.0), 3.0);
    float rk = clamp(0.2 + fres*1.7, 0.0, 0.66);
    if (uReflK > 0.5 && vCol.g < 0.5) {
      // the quay, the boats and the lamps stand upside down in the water, broken by the ripple
      vec2 suv = gl_FragCoord.xy/uScreen - uReflShift + n.xz*vec2(0.03, 0.055);
      vec4 rs = texture(uRefl, suv)*0.6 + texture(uRefl, suv + vec2(0.0, 0.006))*0.2 + texture(uRefl, suv - vec2(0.0, 0.006))*0.2;
      // where nothing stands in the mirror there is sky, and the same clouds whose shadows cross the square
      vec2 kp = (q + n.xz*6.0)*0.07 + vec2(uTime*0.012, uTime*0.005);
      float cl = smoothstep(0.45, 0.8, vnoise(kp)*0.7 + vnoise(kp*2.7 + 4.0)*0.3)*(1.0 - 0.75*uNight);
      vec3 skyc = mix(uSky*1.25, uSky*0.9 + uSunCol*0.5 + vec3(0.25), cl);
      vec3 rc = mix(skyc, rs.rgb, clamp(rs.a, 0.0, 1.0));
      alb *= 1.0 - rk; em += rc*rk*0.85;
    } else alb = mix(alb, uSky*1.25, rk);
    // foam against the wall: a band that comes and goes with the swell, torn into lace by the ripple
    float lace = vnoise(q*7.0 + vec2(uTime*0.25, -uTime*0.18))*0.6 + vnoise(q*17.0 - vec2(uTime*0.4, uTime*0.3))*0.4;
    float reach = 0.42 + 0.14*w2 + 0.05*w3;
    float fo = smoothstep(reach, reach - 0.3, shore)*smoothstep(0.28 + 0.5*clamp(shore/max(reach, 0.05), 0.0, 1.0), 0.62 + 0.3*clamp(shore/max(reach, 0.05), 0.0, 1.0), lace + 0.25);
    // (a thin bright line where the water actually meets the stone)
    fo = max(fo, smoothstep(0.07, 0.02, shore)*0.85);
    // a basin (marked in green) is still water: no surf, a paler bottom showing through
    alb = mix(alb, vec3(0.88,0.94,0.93), fo*0.8*(1.0 - still));
    spec *= 1.0 - fo*(1.0 - still);
    alb = mix(alb, vec3(0.30,0.62,0.66), still*0.55);
    // (even a basin is never glass: the falling water keeps its face moving, and the light shows it)
    alb *= 1.0 + still*((n2 - 0.5)*0.2*smoothstep(0.45, 0.12, waa*6.3) + (n3 - 0.5)*0.22*smoothstep(0.45, 0.12, waa*15.0));
  } else if (vMat > 2.5 && vMat < 3.5) {
    em = alb*vUv.x*(vUv.y > 0.5 ? 1.0 : uNight);
  } else if (vMat > 10.5) {
    // enamel and glass (vUv.x: 0 painted metal … 1 window glass; vUv.y: lit from within after dark)
    float gl = clamp(vUv.x, 0.0, 1.0);
    vec3 rd = reflect(uCamDir, n);
    float graze = pow(1.0 - max(dot(n, -uCamDir), 0.0), 4.0);
    em = alb*vUv.y*uNight;
    // the lacquer mirrors a little of the sky everywhere and a great deal of it at a glancing angle; glass
    // far more, and what it mirrors slides across it as the car moves (the sunlit street is bright in it)
    float slide = 0.75 + 0.5*vnoise(vec2(vPos.x + vPos.z, vPos.y*1.7)*0.9 + 3.0);
    em += envOf(rd, 1.7)*mix(0.1, 0.5, gl)*(0.45 + 0.55*graze)*mix(1.0, slide, gl)*(1.0 - 0.6*vUv.y*uNight);
    alb *= mix(1.0, 0.6, gl);
    float rs = max(dot(rd, uSunDir), 0.0);
    spec = pow(rs, mix(70.0, 260.0, gl))*mix(1.6, 3.0, gl) + pow(rs, 9.0)*mix(0.12, 0.2, gl);
    rough = mix(0.5, 0.2, gl);
  } else if (vMat > 7.5 && vMat < 9.5) {
    // people: cloth is matte with a soft sheen at the edges; skin is warmer where the light falls off
    rough = 1.0;
  } else if (vMat > 5.5 && vMat < 6.5) {
    // foliage. The crown's normals point out of one soft volume (see Geo.volume); here the mass is
    // broken up into clusters of leaves and single leaves, each catching the light at its own tilt
    vec3 lp = vPos*vec3(1.0, 1.25, 1.0);
    float lf = vnoise(lp.xz*19.0 + lp.y*13.0), lg = vnoise(lp.xz*4.5 + lp.y*3.7 + 7.0), lh = vnoise(lp.xz*41.0 - lp.y*37.0 + 3.0);
    vec3 lq = vPos*vec3(19.0, 25.0, 19.0), li = floor(lq - 0.5), lfr = lq - li;
    float d1 = 8.0, d2 = 8.0, lid = 0.0, lup = 0.0;
    for (int k = 0; k <= 1; k++) for (int j = 0; j <= 1; j++) for (int i = 0; i <= 1; i++) { // the eight nearest cells are enough
      vec3 c = vec3(float(i), float(j), float(k)), cc = li + c;
      vec2 hk = cc.xz + cc.y*vec2(7.13, 3.71);
      vec3 o = c + vec3(hash(hk), hash(hk + 17.3), hash(hk + 41.9))*0.6 + 0.2 - lfr;
      float d = dot(o, o);
      if (d < d1) { d2 = d1; d1 = d; lid = hash(hk + 5.1); lup = -o.y; } else if (d < d2) d2 = d;
    }
    // far off, the leaves are smaller than a pixel: let them merge instead of shimmering
    float lfade = smoothstep(1.1, 0.35, length(fwidth(lq)));
    // leaves overlap like tiles: each is lighter towards its tip and darker where the next one tucks under it
    float sep = sqrt(d2) - sqrt(d1);
    float gap = mix(1.0, smoothstep(0.0, 0.45, sep)*(1.0 - 0.35*sqrt(d1)) + 0.15 + 0.3*lup, lfade), ta = lid*6.2832;
    float pinkish = step(vCol.g*1.15, vCol.r), tall = smoothstep(0.9, 1.6, vPos.y);
    // the year turns: in winter most of the leaves are down, and what hangs on is a leaf here and there
    // (the crown thins in ragged patches, never in squares; the shadow pass thins it the same way)
    if (uSeason.z > 0.01 && tall > 0.5) {
      float thin = vnoise(vPos.xz*9.0 + vPos.y*7.3)*0.6 + vnoise(vPos.xz*23.0 - vPos.y*19.0)*0.4;
      if (thin < uSeason.z*1.0 - 0.1 && !(lfade > 0.3 && lid > 0.985 - 0.03*(1.0 - uSeason.z))) discard;
      if (lfade > 0.3 && sep < 0.2*smoothstep(0.55, 1.0, uSeason.z)) discard;
    }
    // a clump is a shell of leaves: through a gap you see what stands behind it, never its own far side
    if (!gl_FrontFacing && uSeason.z < 0.5) discard;
    // round clumps break up at their edges into single leaves, so the crown has no bubble outlines
    vec3 fnl = normalize(cross(dFdx(vPos), dFdy(vPos)));
    float edgeOn = abs(dot(fnl, uCamDir));
    if (lfade > 0.25 && edgeOn < 0.5 && lid < min(0.82, (0.5 - edgeOn)*2.1)*lfade) discard;
    // clusters of leaves stand proud of the clump, so its light and shade break up as foliage does
    vec3 bump = vec3(vnoise(lp.xz*6.3 + lp.y*5.1), vnoise(lp.zy*6.3 - lp.x*5.1 + 3.0), vnoise(lp.xy*6.3 + lp.z*5.1 + 7.0)) - 0.5;
    vec3 ln = n + bump*0.95 + 0.38*lfade*vec3(cos(ta), 0.35, sin(ta))*(lid*0.6 + 0.4) + 0.12*vec3(lf - 0.5, 0.0, lh - 0.5);
    n = ln/max(length(ln), 1e-3);
    alb *= (0.82 + 0.2*lf + 0.16*lg)*(0.9 + 0.22*mix(0.5, lid, lfade))*(0.78 + 0.26*gap);
    float lum1 = dot(alb, vec3(0.3,0.59,0.11));
    // blossom goes over to green
    alb = mix(alb, vec3(0.3,0.5,0.2)*(0.35 + lum1*1.9), pinkish*(1.0 - uSeason.x));
    pinkish *= uSeason.x;
    // green to gold and rust: tree by tree, clump by clump and leaf by leaf, never all at once
    float turn = vnoise(vPos.xz*0.33 + 5.0)*0.62 + vnoise(lp.xz*1.9 + lp.y*1.4 + 11.0)*0.3 + mix(0.5, lid, lfade)*0.24;
    vec3 fall = mix(vec3(0.5,0.47,0.11), vec3(0.74,0.42,0.07), smoothstep(0.3, 0.52, turn));
    fall = mix(fall, vec3(0.5,0.16,0.06), smoothstep(0.56, 0.82, turn));
    alb = mix(alb, fall*(0.3 + lum1*1.75), uSeason.y*tall*(1.0 - pinkish)*smoothstep(0.1, 0.4, turn + uSeason.y*0.5));
    // what still hangs on in winter is brown and dry
    alb = mix(alb, vec3(0.44,0.31,0.18)*(0.5 + lum1*1.2), uSeason.z*tall);
    alb = mix(alb, vec3(0.93,0.95,0.98), uSeason.w*uSnowK*smoothstep(0.25, 0.7, n.y)*0.85);
    alb = mix(alb, alb*mix(vec3(1.1,1.08,0.7), vec3(1.12,0.95,1.05), pinkish), smoothstep(0.55, 0.9, lg)*0.4);
  }
  // and snow caps whatever faces the sky: awnings, flat roofs, ledges, the tops of walls and lamps
  // (a fine twig holds only a dusting)
  if (uSeason.w*uSnowK > 0.01 && (vMat < 0.5 || vMat > 9.5 || (vMat > 4.5 && vMat < 5.5)) && vPos.y > 0.25) alb = mix(alb, vec3(0.93,0.95,0.98), uSeason.w*uSnowK*smoothstep(0.75, 0.95, n.y)*(vMat > 9.5 && vMat < 10.5 ? 0.3 : 0.9));
  bool leafy = vMat > 5.5 && vMat < 6.5, cloth = vMat > 7.5 && vMat < 8.5, skinny = vMat > 8.5 && vMat < 9.5;
  // leaves wrap the light round the crown and let some of it through; so, a little, does skin
  float nd0 = dot(n, uSunDir), wrap = leafy ? 0.35 : skinny ? 0.25 : cloth ? 0.1 : 0.0;
  float ndl = max((nd0 + wrap)/(1.0 + wrap), 0.0);
  float sh = mix(1.0, shade(ndl), uShadowK);
  // slow cloud shadows drifting across the district by day
  vec2 cp = vPos.xz*0.07 + vec2(uTime*0.012, uTime*0.005), ci = floor(cp), cf = fract(cp); cf = cf*cf*(3.0 - 2.0*cf);
  float cn = mix(mix(hash(ci), hash(ci + vec2(1.0,0.0)), cf.x), mix(hash(ci + vec2(0.0,1.0)), hash(ci + vec2(1.0,1.0)), cf.x), cf.y);
  sh *= 1.0 - 0.34*smoothstep(0.52, 0.8, cn)*(1.0 - uNight);
  vec3 hemi = mix(uGround, uSky, n.y*0.5+0.5);
  // a little of the sun's light bounces back off the ground into shaded walls
  vec3 lit = alb*(hemi + uSunCol*ndl*sh + uSunCol*0.07*(1.0-n.y)*uShadowK);
  if (rough < 0.99) { vec3 h = normalize(uSunDir - uCamDir); lit += uSunCol*pow(max(dot(n,h),0.0), 40.0)*(1.0-rough)*sh*0.5; }
  lit += uSunCol*spec*sh;
  // sunlight comes through the leaves on the far side of the crown, yellower for the passage
  if (leafy) lit += alb*uSunCol*vec3(0.75,0.85,0.35)*max(-nd0, 0.0)*0.45*(1.0 - uNight);
  // the red of blood under the skin shows where light turns to shade
  if (skinny) lit += vec3(0.32,0.07,0.03)*alb*uSunCol*sh*smoothstep(-0.35, 0.05, nd0)*(1.0 - smoothstep(0.05, 0.5, nd0))*0.9;
  // fabric fuzz catches the sky at grazing angles
  if (cloth) lit += alb*(uSky + uSunCol*0.3*sh)*pow(1.0 - max(dot(n, -uCamDir), 0.0), 1.6)*0.18;
  // a soft rim of sky light on round things, so figures and foliage stand off the ground
  if (vMat < 0.5 || vMat > 5.5) lit += alb*uSky*pow(1.0 - max(dot(n, -uCamDir), 0.0), 2.5)*(leafy ? 0.2 : 0.55);
  // wet paving throws lamplight back; enamel and glass keep theirs to a glint
  float lampK = vMat > 10.5 ? 1.0 : 1.0 + (1.0-rough)*1.5;
  for (int i=0;i<24;i++){ if (i>=uLamps) break;
    vec3 d = uLamp[i].xyz - vPos; float r2 = dot(d,d);
    float a = uLamp[i].w*2.3/(1.0 + r2*0.8) * smoothstep(81.0, 9.0, r2);
    a *= 0.35 + 0.65*max(dot(n, normalize(d)), 0.0);
    lit += alb*vec3(1.0,0.70,0.36)*a*(leafy ? 0.45 : 1.0)*lampK;
    // lamps stand doubled in the water, drawn out along the swell
    if (vMat > 1.5 && vMat < 2.5) { vec3 hl = normalize(normalize(d) - uCamDir); lit += vec3(1.0,0.74,0.42)*pow(max(dot(n, hl), 0.0), 420.0)*uLamp[i].w*smoothstep(110.0, 12.0, r2)*0.55; }
  }
  lit += uSky*0.3*puddle + (uSky + vec3(0.25))*lit0;
  lit += em;
  float far = dot(vPos - uFocus, uCamDir);
  lit = mix(lit, uFog, smoothstep(14.0, 52.0, far)*0.62);
  // ground mist: lies low over the water and the streets at first light and in rain, and drifts
  if (uMist > 0.01) {
    float mn = vnoise(vPos.xz*0.16 + vec2(uTime*0.03, uTime*0.012))*0.6 + vnoise(vPos.xz*0.45 - vec2(uTime*0.02, 0.0))*0.4;
    lit = mix(lit, uFog*1.05 + vec3(0.03), clamp(uMist*exp(-max(vPos.y, -0.4)*1.1)*(0.3 + 0.85*mn), 0.0, 0.45));
  }
  // one bad number would be smeared into a black square by the bloom: never let one out
  if (isnan(lit.r + lit.g + lit.b) || isinf(lit.r + lit.g + lit.b)) lit = uFog;
  o = vec4(lit, uAlpha);
}`;

const DEPTH_VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=4) in float aMat; uniform mat4 uLVP; uniform float uTime; out vec3 vPos; out float vMat;
void main(){ vMat = aMat; vec3 p = aPos; if (aMat > 5.5 && aMat < 6.5) { p += aNrm*(sin(aPos.x*7.3 + aPos.y*5.1)*sin(aPos.z*6.7 - aPos.y*4.3)*0.085 + sin(aPos.x*17.0 + aPos.z*13.0 + aPos.y*11.0)*0.015)*(0.3 + 0.7*smoothstep(1.0, 1.7, aPos.y))*(1.0 - smoothstep(3.6, 4.2, aPos.y)); float gust = 0.55 + 0.45*sin(uTime*0.37 + aPos.x*0.11 + aPos.z*0.07); p.x += (sin(uTime*1.3 + aPos.z*2.1 + aPos.y*3.0)*0.012 + 0.01*gust)*aPos.y*gust; p.z += cos(uTime*1.1 + aPos.x*1.7)*0.010*aPos.y*gust; } vPos = p; gl_Position = uLVP*vec4(p,1.0); }`;
const DEPTH_FS = `#version 300 es
precision highp float; in vec3 vPos; in float vMat; uniform float uBare;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1.0,0.0)), f.x), mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), f.x), f.y); }
void main(){
  // bare winter crowns throw a thin shadow, not the shadow of a tree in leaf (thinned as the main pass thins them)
  if (uBare > 0.01 && vMat > 5.5 && vMat < 6.5 && vPos.y > 1.25 && vnoise(vPos.xz*9.0 + vPos.y*7.3)*0.6 + vnoise(vPos.xz*23.0 - vPos.y*19.0)*0.4 < uBare*1.0 - 0.1) discard;
  if (vMat > 9.5 && vMat < 10.5 && uBare < 0.15) discard; // fine twigs are hidden while the tree is in leaf
}`;

const QUAD_VS = `#version 300 es
out vec2 v; void main(){ v = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(v*2.0-1.0, 0.0, 1.0); }`;
const BRIGHT_FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; in vec2 v; uniform sampler2D uSrc; out vec4 o;
void main(){ vec3 c = texture(uSrc, v).rgb; float l = max(c.r, max(c.g, c.b)); o = vec4(c*smoothstep(0.92, 1.5, l), 1.0); }`;
const BLUR_FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; in vec2 v; uniform sampler2D uSrc; uniform vec2 uDir; out vec4 o;
void main(){ vec3 c = texture(uSrc, v).rgb*0.227;
  c += (texture(uSrc, v+uDir*1.385).rgb + texture(uSrc, v-uDir*1.385).rgb)*0.316;
  c += (texture(uSrc, v+uDir*3.231).rgb + texture(uSrc, v-uDir*3.231).rgb)*0.070; o = vec4(c,1.0); }`;
const AO_FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; in vec2 v; uniform sampler2D uDepth; uniform float uRad; out vec4 o;
float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy)*2, top = textureSize(uDepth, 0) - 1;
  float d0 = texelFetch(uDepth, p, 0).r;
  if (d0 > 0.9999) { o = vec4(1.0); return; }
  // the surface here, as a plane: take the gentler slope on each axis so edges do not confuse it
  float dl = (d0 - texelFetch(uDepth, max(p - ivec2(2,0), ivec2(0)), 0).r)*0.5, dr = (texelFetch(uDepth, min(p + ivec2(2,0), top), 0).r - d0)*0.5;
  float du = (d0 - texelFetch(uDepth, max(p - ivec2(0,2), ivec2(0)), 0).r)*0.5, dd = (texelFetch(uDepth, min(p + ivec2(0,2), top), 0).r - d0)*0.5;
  vec2 g = vec2(abs(dl) < abs(dr) ? dl : dr, abs(du) < abs(dd) ? du : dd);
  float rot = ign(gl_FragCoord.xy)*6.2832, occ = 0.0;
  const float TILE = 1.0/219.0;
  for (int i=0;i<14;i++){
    float fi = float(i), r = sqrt((fi+0.5)/14.0)*uRad, a = fi*2.39996 + rot;
    ivec2 off = ivec2(round(vec2(cos(a), sin(a))*r));
    float ds = texelFetch(uDepth, clamp(p + off, ivec2(0), top), 0).r, diff = d0 + dot(g, vec2(off)) - ds;
    occ += smoothstep(0.05*TILE, 0.35*TILE, diff)*(1.0 - smoothstep(1.0*TILE, 2.4*TILE, diff));
  }
  o = vec4(vec3(1.0 - occ/14.0), 1.0);
}`;
const COPY_FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; in vec2 v; uniform sampler2D uSrc; out vec4 o; void main(){ o = texture(uSrc, v); }`;
const POST_FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; in vec2 v; uniform sampler2D uSrc, uBloom, uAO, uSoft; uniform vec2 uPx; uniform float uTime, uNight, uGrain, uWarm, uAOK; out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
vec3 softLight(vec3 b, vec3 s){
  vec3 d = mix(((16.0*b - 12.0)*b + 4.0)*b, sqrt(max(b, 0.0)), step(0.25, b));
  return mix(b - (1.0 - 2.0*s)*b*(1.0 - b), b + (2.0*s - 1.0)*(d - b), step(0.5, s));
}
void main(){
  vec3 c = texture(uSrc, v).rgb;
  // a lens that is sharp where the player stands and soft towards the top and bottom of the frame
  float blur = smoothstep(0.33, 0.5, abs(v.y - 0.5))*0.6;
  c = mix(c, texture(uSoft, v).rgb, blur);
  // creases and corners gather shade
  float ao = 0.0;
  for (int i=-1;i<=1;i++) for (int j=-1;j<=1;j++) ao += texture(uAO, v + vec2(float(i), float(j))*uPx*2.0).r;
  ao /= 9.0;
  c *= mix(vec3(1.0), mix(vec3(0.42,0.45,0.6), vec3(1.0), ao), uAOK);
  c += texture(uBloom, v).rgb*(0.4 + 0.2*uNight);
  // a filmic shoulder: bright things roll off instead of clipping
  c *= 0.9; c = clamp((c*(2.51*c + 0.03))/(c*(2.43*c + 0.59) + 0.14), 0.0, 1.0);
  // grade: lifted cool shadows, warm highlights, a touch more contrast
  c = mix(c, c*c*(3.0 - 2.0*c), 0.4);
  float l = dot(c, vec3(0.299,0.587,0.114));
  c = mix(vec3(l), c, 1.22);
  c += vec3(-0.012, 0.0, 0.022)*(1.0 - l) + vec3(0.03, 0.012, -0.02)*l*uWarm;

  vec2 d = v - vec2(0.5, 0.48); c *= 1.0 - dot(d,d)*0.5;
  c += (hash(v*vec2(1920.0,1080.0) + fract(uTime)*91.0) - 0.5)*uGrain;
  // The cinema grade. It used to be three layers the page laid over the canvas with CSS blend modes; a browser that
  // cannot blend a layer over a GL canvas (WebKit) painted them as a plain grey veil. Here it is the same in every browser.
  c = clamp(c, 0.0, 1.0);
  vec2 q = vec2(v.x, 1.0 - v.y);
  // warm where the eye rests, cool towards the top and bottom: soft light
  float ar = 0.2*clamp(1.0 - length((q - vec2(0.5, 0.46))/vec2(1.2, 0.9))/0.55, 0.0, 1.0), al = mix(0.16, 0.2, q.y);
  vec3 cl = mix(vec3(40.0, 90.0, 120.0)*0.16, vec3(20.0, 40.0, 70.0)*0.2, q.y)/(255.0*al);
  float ag = ar + al*(1.0 - ar);
  c = mix(c, softLight(c, (vec3(1.0, 0.839, 0.627)*ar + cl*al*(1.0 - ar))/ag), ag);
  // film grain that does not move: overlay
  float gn = (96.0 + floor(hash(floor(gl_FragCoord.xy) + 0.37)*64.0))/255.0;
  c = mix(c, mix(2.0*c*gn, 1.0 - 2.0*(1.0 - c)*(1.0 - gn), step(0.5, c)), 0.16);
  // the corners fall away
  c = mix(c, vec3(8.0, 12.0, 22.0)/255.0, 0.42*clamp((length((q - vec2(0.5, 0.46))/vec2(0.7071, 0.7637)) - 0.55)/0.45, 0.0, 1.0));
  o = vec4(c, 1.0);
}`;

export type Mesh = { vao: WebGLVertexArrayObject; vbo: WebGLBuffer; count: number; cap: number; dynamic: boolean };
export type Item = { mesh: Mesh; first?: number; count?: number; tex?: WebGLTexture | null; emis?: WebGLTexture | null; alpha?: number; shadow?: boolean; lit?: number; add?: boolean; refl?: boolean; snow?: boolean };
export type Scene = {
  vp: Float32Array; lvp: Float32Array; sunDir: number[]; sunCol: number[]; sky: number[]; ground: number[]; fog: number[];
  focus: number[]; camDir: number[]; night: number; time: number; shadowK: number; aoRadius: number; wet: number; warm: number; lamps: number[]; items: Item[]; mirror?: number; mist?: number; season?: [number, number, number, number];
};

export function createEngine(canvas: HTMLCanvasElement, lite: boolean) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: lite })!;
  if (!gl) return null;
  const float = !!gl.getExtension("EXT_color_buffer_float");
  gl.getExtension("OES_texture_float_linear");
  const software = /llvmpipe|swiftshader|software/i.test(String(gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)));
  const SH = lite || software ? 1536 : 3072,
    samples = lite ? 0 : Math.min(4, gl.getParameter(gl.MAX_SAMPLES));

  const compile = (vs: string, fs: string): WebGLProgram => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as [number, string][]) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`shader: ${gl.getShaderInfoLog(s)}`);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`program: ${gl.getProgramInfoLog(p)}`);
    return p;
  };
  const main = compile(VS, FS),
    depth = compile(DEPTH_VS, DEPTH_FS),
    bright = compile(QUAD_VS, BRIGHT_FS),
    blur = compile(QUAD_VS, BLUR_FS),
    post = compile(QUAD_VS, POST_FS),
    aoProg = compile(QUAD_VS, AO_FS),
    copy = compile(QUAD_VS, COPY_FS);
  const U = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);

  const mesh = (dynamic = false): Mesh => {
    const vao = gl.createVertexArray()!,
      vbo = gl.createBuffer()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    const B = STRIDE * 4;
    for (const [loc, size, off] of [[0, 3, 0], [1, 3, 3], [2, 3, 6], [3, 2, 9], [4, 1, 11]]) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, B, off * 4);
    }
    gl.bindVertexArray(null);
    return { vao, vbo, count: 0, cap: 0, dynamic };
  };
  const fill = (m: Mesh, g: Geo): void => {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vbo);
    const view = g.data.subarray(0, g.n * STRIDE);
    if (g.n > m.cap) {
      gl.bufferData(gl.ARRAY_BUFFER, m.dynamic ? g.data : view, m.dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
      m.cap = m.dynamic ? g.data.length / STRIDE : g.n;
    } else gl.bufferSubData(gl.ARRAY_BUFFER, 0, view);
    m.count = g.n;
  };
  const texture = (src: HTMLCanvasElement | null, repeat = false): WebGLTexture => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  };
  const retexture = (t: WebGLTexture, src: HTMLCanvasElement): void => {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  const black = texture(null);

  // ---- shadow map -----------------------------------------------------------------------------
  const shadowTex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, shadowTex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SH, SH);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const shadowFbo = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);

  // ---- colour targets ---------------------------------------------------------------------------
  type Target = { fbo: WebGLFramebuffer; tex: WebGLTexture; w: number; h: number };
  const IFMT = float ? gl.RGBA16F : gl.RGBA8;
  const target = (w: number, h: number): Target => {
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, IFMT, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { fbo, tex, w, h };
  };
  let W = 0,
    H = 0,
    msaa: WebGLFramebuffer | null = null,
    resolve: Target | null = null,
    half: Target | null = null,
    qa: Target | null = null,
    qb: Target | null = null,
    sceneFbo: WebGLFramebuffer | null = null,
    depthTex: WebGLTexture | null = null,
    aoT: Target | null = null,
    softA: Target | null = null,
    softB: Target | null = null,
    reflT: Target | null = null;
  const resize = (w: number, h: number): void => {
    if (w === W && h === H) return;
    W = canvas.width = w;
    H = canvas.height = h;
    resolve = target(w, h);
    depthTex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, depthTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, resolve.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthTex, 0);
    const depthRb = gl.createRenderbuffer()!;
    if (samples) {
      msaa = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, msaa);
      const colorRb = gl.createRenderbuffer()!;
      gl.bindRenderbuffer(gl.RENDERBUFFER, colorRb);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, IFMT, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colorRb);
      gl.bindRenderbuffer(gl.RENDERBUFFER, depthRb);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthRb);
      sceneFbo = msaa;
    } else {
      sceneFbo = resolve.fbo;
    }
    half = target(w >> 1, h >> 1);
    qa = target(w >> 2, h >> 2);
    qb = target(w >> 2, h >> 2);
    for (const fb of [sceneFbo, resolve.fbo]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("3D render target not supported");
    }
    aoT = target(w >> 1, h >> 1);
    softA = target(w >> 1, h >> 1);
    softB = target(w >> 1, h >> 1);
    if (!lite) {
      reflT = target(w >> 1, h >> 1);
      const rb = gl.createRenderbuffer()!;
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w >> 1, h >> 1);
      gl.bindFramebuffer(gl.FRAMEBUFFER, reflT.fbo);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) reflT = null;
    }
  };

  const drawItems = (items: Item[], prog: WebGLProgram, shadowPass: boolean, transparent: boolean, mirror = false): void => {
    const uAlpha = U(prog, "uAlpha"),
      uLit = U(prog, "uLit"),
      uSnowK = U(prog, "uSnowK");
    for (const it of items) {
      const a = it.alpha ?? 1;
      if (mirror && (it.refl === false || a < 0.5)) continue;
      if (shadowPass ? it.shadow === false || it.add || a < 0.5 : transparent !== (a < 0.999 || !!it.add)) continue;
      if (!it.mesh.count || a <= 0.004) continue;
      gl.bindVertexArray(it.mesh.vao);
      if (!shadowPass) {
        gl.uniform1f(uAlpha, a);
        gl.uniform1f(uLit, it.lit ?? 1);
        gl.uniform1f(uSnowK, it.snow === false ? 0 : 1);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, it.tex ?? black);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, it.emis ?? black);
      }
      if (!shadowPass && transparent) gl.blendFunc(it.add ? gl.ONE : gl.SRC_ALPHA, it.add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLES, it.first ?? 0, it.count ?? it.mesh.count);
    }
  };

  const render = (s: Scene): void => {
    // 1. what the sun sees
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    if (s.shadowK > 0.02) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
      gl.viewport(0, 0, SH, SH);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(depth);
      gl.uniformMatrix4fv(U(depth, "uLVP"), false, s.lvp);
      gl.uniform1f(U(depth, "uTime"), s.time);
      gl.uniform1f(U(depth, "uBare"), s.season ? s.season[2] : 0);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.6, 3);
      drawItems(s.items, depth, true, false);
      gl.disable(gl.POLYGON_OFFSET_FILL);
    }
    // 2. the scene, first upside down for the water and the wet stone to mirror, then as the eye sees it
    const useRefl = !!reflT && (s.mirror ?? 0) !== 0;
    const scene = (mirror: boolean): void => {
      gl.useProgram(main);
      let vp = s.vp;
      if (mirror) {
        vp = new Float32Array(s.vp);
        for (let i = 4; i < 8; i++) vp[i] = -vp[i];
      }
      // a mirror turns every triangle round; tell GL, or the shader would light the mirrored scene inside out
      gl.frontFace(mirror ? gl.CW : gl.CCW);
      gl.uniformMatrix4fv(U(main, "uVP"), false, vp);
      gl.uniformMatrix4fv(U(main, "uLVP"), false, s.lvp);
      gl.uniform3fv(U(main, "uSunDir"), s.sunDir);
      gl.uniform3fv(U(main, "uSunCol"), s.sunCol);
      gl.uniform3fv(U(main, "uSky"), s.sky);
      gl.uniform3fv(U(main, "uGround"), s.ground);
      gl.uniform3fv(U(main, "uFog"), s.fog);
      gl.uniform3fv(U(main, "uFocus"), s.focus);
      gl.uniform3fv(U(main, "uCamDir"), s.camDir);
      gl.uniform1f(U(main, "uNight"), s.night);
      gl.uniform1f(U(main, "uTime"), s.time);
      gl.uniform1f(U(main, "uShadowK"), s.shadowK);
      gl.uniform1f(U(main, "uWet"), s.wet);
      gl.uniform1f(U(main, "uTexel"), 1 / SH);
      gl.uniform1i(U(main, "uTex"), 0);
      gl.uniform1i(U(main, "uEmis"), 1);
      gl.uniform1i(U(main, "uShadow"), 2);
      gl.uniform1i(U(main, "uRefl"), 3);
      gl.uniform1f(U(main, "uClip"), mirror ? 1 : 0);
      gl.uniform1f(U(main, "uMist"), s.mist ?? 0);
      gl.uniform4fv(U(main, "uSeason"), s.season ?? [1, 0, 0, 0]);
      gl.uniform1f(U(main, "uReflK"), !mirror && useRefl ? 1 : 0);
      gl.uniform2f(U(main, "uScreen"), W, H);
      // the mirror is taken about the ground; the sea lies lower, which in this projection is a plain shift of the picture
      gl.uniform2f(U(main, "uReflShift"), s.vp[4] * (s.mirror ?? 0) * 0.5, s.vp[5] * (s.mirror ?? 0) * 0.5);
      gl.uniform1i(U(main, "uLamps"), Math.min(24, s.lamps.length / 4));
      if (s.lamps.length) gl.uniform4fv(U(main, "uLamp"), new Float32Array(s.lamps.slice(0, 96)));
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, shadowTex);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, !mirror && useRefl ? reflT!.tex : black);
      drawItems(s.items, main, false, false, mirror);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      drawItems(s.items, main, false, true, mirror);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.frontFace(gl.CCW);
    };
    if (useRefl) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, reflT!.fbo);
      gl.viewport(0, 0, reflT!.w, reflT!.h);
      gl.clearColor(s.sky[0] * 1.25, s.sky[1] * 1.25, s.sky[2] * 1.25, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      scene(true);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFbo);
    gl.viewport(0, 0, W, H);
    gl.clearColor(s.fog[0], s.fog[1], s.fog[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    scene(false);
    if (msaa) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msaa);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, resolve!.fbo);
      gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    }
    // 3. the finishing pass
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(null);
    const pass = (to: Target | null, prog: WebGLProgram, src: WebGLTexture, set?: () => void) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fbo : null);
      gl.viewport(0, 0, to ? to.w : W, to ? to.h : H);
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, src);
      gl.uniform1i(U(prog, "uSrc"), 0);
      set?.();
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    pass(half, bright, resolve!.tex);
    pass(qa, blur, half!.tex, () => gl.uniform2f(U(blur, "uDir"), 2 / W, 0));
    pass(qb, blur, qa!.tex, () => gl.uniform2f(U(blur, "uDir"), 0, 2 / H));
    pass(qa, blur, qb!.tex, () => gl.uniform2f(U(blur, "uDir"), 4 / W, 0));
    pass(qb, blur, qa!.tex, () => gl.uniform2f(U(blur, "uDir"), 0, 4 / H));
    pass(aoT, aoProg, depthTex!, () => {
      gl.uniform1i(U(aoProg, "uDepth"), 0);
      gl.uniform1f(U(aoProg, "uRad"), s.aoRadius);
    });
    pass(softA, copy, resolve!.tex);
    pass(softB, blur, softA!.tex, () => gl.uniform2f(U(blur, "uDir"), 2.4 / W, 0));
    pass(softA, blur, softB!.tex, () => gl.uniform2f(U(blur, "uDir"), 0, 2.4 / H));
    pass(null, post, resolve!.tex, () => {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, aoT!.tex);
      gl.uniform1i(U(post, "uAO"), 2);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, softA!.tex);
      gl.uniform1i(U(post, "uSoft"), 3);
      gl.uniform2f(U(post, "uPx"), 1 / W, 1 / H);
      gl.uniform1f(U(post, "uAOK"), 0.9);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, qb!.tex);
      gl.uniform1i(U(post, "uBloom"), 1);
      gl.uniform1f(U(post, "uTime"), s.time);
      gl.uniform1f(U(post, "uNight"), s.night);
      gl.uniform1f(U(post, "uGrain"), 0.028);
      gl.uniform1f(U(post, "uWarm"), s.warm);
    });
  };

  /** How many distinct colours a sparse sample of the frame holds: the bot's proof that something was drawn. */
  const colours = (): number => {
    const px = new Uint8Array(W * H * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const seen = new Set<number>();
    for (let i = 0; i < px.length; i += 4 * 997) seen.add((px[i] << 16) | (px[i + 1] << 8) | px[i + 2]);
    return seen.size;
  };

  /** The widest texture this GPU takes; the ground is painted as large as it allows (and the light setting wants). */
  const maxTex = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 4096;
  return { gl, mesh, fill, texture, retexture, resize, render, colours, software, maxTex, lite };
}
export type Engine = NonNullable<ReturnType<typeof createEngine>>;

// ---- matrices (column-major) -------------------------------------------------------------------
export function ortho(l: number, r: number, b: number, t: number, n: number, f: number): Float32Array {
  const m = new Float32Array(16);
  m[0] = 2 / (r - l);
  m[5] = 2 / (t - b);
  m[10] = -2 / (f - n);
  m[12] = -(r + l) / (r - l);
  m[13] = -(t + b) / (t - b);
  m[14] = -(f + n) / (f - n);
  m[15] = 1;
  return m;
}
export function lookAt(eye: number[], at: number[], up: number[]): Float32Array {
  const z = norm([eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]]),
    x = norm(cross(up, z)),
    y = cross(z, x),
    m = new Float32Array(16);
  m[0] = x[0];
  m[4] = x[1];
  m[8] = x[2];
  m[1] = y[0];
  m[5] = y[1];
  m[9] = y[2];
  m[2] = z[0];
  m[6] = z[1];
  m[10] = z[2];
  m[12] = -(x[0] * eye[0] + x[1] * eye[1] + x[2] * eye[2]);
  m[13] = -(y[0] * eye[0] + y[1] * eye[1] + y[2] * eye[2]);
  m[14] = -(z[0] * eye[0] + z[1] * eye[1] + z[2] * eye[2]);
  m[15] = 1;
  return m;
}
export function mul(a: Float32Array, b: Float32Array): Float32Array {
  const m = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) m[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return m;
}
export const cross = (a: number[], b: number[]): number[] => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: number[]): number[] => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
