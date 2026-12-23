// Racon Manager · Avlu Semti maketi: malzemeler ve ışık.
//
// One material draws the whole model. It extends three.js' Lambert material with
// procedural surfaces (cobbles, tiles, timber, plaster, windows, shutters) and a
// handful of uniforms that carry the game state: owner colour per street, how
// alive a street is, how far its shutters are down, snow, rain and the hour.

/** Light through the day. Hours wrap at 24. */
export const SAATLER = [
  { s: 0, yon: [-0.5, 0.78, 0.55], gun: 0x8fb2ee, guc: 1.55, gok: 0x4a639c, yer: 0x33293a, hemi: 1.25, gece: 1, u: 0x0d1220, a: 0x241c26, poz: 1.16 },
  { s: 4.6, yon: [-0.5, 0.78, 0.55], gun: 0x8fb2ee, guc: 1.4, gok: 0x4a639c, yer: 0x33293a, hemi: 1.2, gece: 1, u: 0x0d1220, a: 0x241c26, poz: 1.16 },
  { s: 6.2, yon: [0.86, 0.3, 0.4], gun: 0xffa583, guc: 1.9, gok: 0x8089bd, yer: 0x574a50, hemi: 1.25, gece: 0.45, u: 0x3b3f63, a: 0x8c5f58, poz: 1.12 },
  { s: 8.5, yon: [0.72, 0.56, 0.5], gun: 0xffe0b4, guc: 2.9, gok: 0xacc6e2, yer: 0x86735f, hemi: 1.35, gece: 0, u: 0x6f8ba6, a: 0xc7b092, poz: 1.02 },
  { s: 13, yon: [0.22, 0.88, 0.5], gun: 0xfff1da, guc: 3.1, gok: 0xbdd5ec, yer: 0x928069, hemi: 1.4, gece: 0, u: 0x7f9db8, a: 0xd2c2a4, poz: 0.98 },
  { s: 16.6, yon: [-0.62, 0.52, 0.55], gun: 0xffcf93, guc: 3.1, gok: 0xaebfda, yer: 0x86694f, hemi: 1.35, gece: 0.06, u: 0x6d7f9c, a: 0xd9a873, poz: 1.02 },
  { s: 18.6, yon: [-0.85, 0.32, 0.5], gun: 0xff9c5e, guc: 2.5, gok: 0x8b80b8, yer: 0x63463f, hemi: 1.35, gece: 0.62, u: 0x3a3558, a: 0xb0603f, poz: 1.12 },
  { s: 20, yon: [-0.7, 0.5, 0.55], gun: 0xb18fd0, guc: 1.5, gok: 0x5d649f, yer: 0x40303c, hemi: 1.35, gece: 0.95, u: 0x1b1d36, a: 0x4a2c36, poz: 1.18 },
  { s: 21.6, yon: [-0.5, 0.78, 0.55], gun: 0x8fb2ee, guc: 1.55, gok: 0x4a639c, yer: 0x33293a, hemi: 1.25, gece: 1, u: 0x0d1220, a: 0x241c26, poz: 1.16 },
];

const kisitla = (v, a, b) => Math.max(a, Math.min(b, v));
const ara = (a, b, t) => a + (b - a) * t;
const hexRgb = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
export const hexAra = (a, b, t) => {
  const x = hexRgb(a);
  const y = hexRgb(b);
  return (Math.round(ara(x[0], y[0], t)) << 16) | (Math.round(ara(x[1], y[1], t)) << 8) | Math.round(ara(x[2], y[2], t));
};

/** Interpolated light setup for an hour between 0 and 24. */
export function isikAni(saat) {
  const s = ((saat % 24) + 24) % 24;
  let i = 0;
  while (i < SAATLER.length - 1 && SAATLER[i + 1].s <= s) i += 1;
  const a = SAATLER[i];
  const b = SAATLER[(i + 1) % SAATLER.length];
  const son = i === SAATLER.length - 1 ? 24 : b.s;
  let t = kisitla((s - a.s) / (son - a.s || 1), 0, 1);
  t = t * t * (3 - 2 * t);
  const yon = a.yon.map((v, k) => ara(v, b.yon[k], t));
  const L = Math.hypot(...yon) || 1;
  return {
    yon: yon.map((v) => v / L),
    gun: hexAra(a.gun, b.gun, t),
    guc: ara(a.guc, b.guc, t),
    gok: hexAra(a.gok, b.gok, t),
    yer: hexAra(a.yer, b.yer, t),
    hemi: ara(a.hemi, b.hemi, t),
    gece: ara(a.gece, b.gece, t),
    u: hexAra(a.u, b.u, t),
    a: hexAra(a.a, b.a, t),
    poz: ara(a.poz, b.poz, t),
  };
}

const VERT_BAS = /* glsl */ `
attribute vec4 aRenk;
attribute vec4 aBilgi;
attribute vec4 aFener;
attribute vec2 aUv;
varying vec3 vRenk;
varying vec2 vU;
varying vec3 vFen;
varying float vSinir;
varying float vUst;
varying vec3 vYer;
flat varying vec4 vB;
uniform float uT;
uniform float uRuzgar;
`;
const VERT_GOVDE = /* glsl */ `
vRenk = aRenk.rgb;
vU = aUv;
vFen = aFener.rgb;
vB = aBilgi;
vSinir = aBilgi.z;
vUst = normal.y;
vYer = position;
{
  float s = aFener.w * uRuzgar;
  float f = position.x * .55 + position.z * .43;
  transformed.x += sin(uT * 1.7 + f) * s * .16;
  transformed.z += cos(uT * 1.35 + f * 1.3) * s * .2;
  transformed.y += sin(uT * 2.1 + f * 1.7) * s * .04;
}
`;

/** Cutaway shared by every material: 1 where something stands between the lens and the people on stage. */
const KES = /* glsl */ `
uniform vec4 uKes; uniform float uKesY; uniform vec2 uKesB;
float kesik(vec3 p, float pay){
  if (uKesY < -50.) return 0.;
  vec2 d = p.xz - uKes.xy; float o = dot(d, uKes.zw);
  if (o < 3. || p.y + pay < uKesY + o * uKesB.x) return 0.;
  float l = abs(d.x * uKes.w - d.y * uKes.z);
  return smoothstep(3., 4.6, o) * (1. - smoothstep(uKesB.y, uKesB.y + 1.8, l - o * .1));
}
`;

const FRAG_BAS = /* glsl */ `
${KES}
varying vec3 vRenk;
varying vec2 vU;
varying vec3 vFen;
varying float vSinir;
varying float vUst;
varying vec3 vYer;
flat varying vec4 vB;
uniform float uT;
uniform float uGece;
uniform float uKar;
uniform float uIslak;
uniform float uFener;
uniform float uOdak;
uniform float uSecili;
uniform float uBoya;
uniform vec3 uSahip[7];
uniform vec4 uSokak[7];
float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float gur(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float basamak(float e, float x){ float w = fwidth(x) * .8 + 1e-5; return smoothstep(e - w, e + w, x); }
vec3 dogrusal(vec3 c){ return c * (c * (c * .305306011 + .682171111) + .012522878); }
/* joints of a brick-like bond; id is a per-stone random */
float derz(vec2 p, vec2 boy, float en, out float id, out float w){
  p /= boy; float r = floor(p.y); p.x += mod(r, 2.) * .5; vec2 c = floor(p); id = h21(c + 7.);
  vec2 f = abs(fract(p) - .5); w = max(fwidth(p.x), fwidth(p.y)); return smoothstep(.5 - en - w, .5 - en * .25, max(f.x, f.y));
}
`;

const FRAG_RENK = /* glsl */ `
int mat = int(vB.x + .5);
int sk = int(vB.y + .5);
if (mat != 1 && mat != 2 && mat != 6) {
  // cutaway: whatever stands between the camera and the people on stage opens up; a tree goes whole
  float k = kesik(vYer, mat == 18 ? 3.4 : mat == 14 ? 1. : 0.);
  if (k > 0. && k > fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))) discard;
}
float rnd = vB.z / 255.;
float own = vB.w / 255.;
vec3 renk = dogrusal(vRenk);
vec3 sahip = uSahip[sk];
vec4 hal = uSokak[sk];
vec3 isima = vec3(0.);
float kar = 1.;
float id, w;
if (mat == 1) {
  float j = derz(vU, vec2(.42, .3), .1, id, w); float g = 1. - smoothstep(.22, .6, w);
  renk *= mix(1., (.86 + id * .26) * (1. - j * .34), g);
  renk = mix(renk, sahip * .5, own * uBoya * .6);
} else if (mat == 2) {
  float j = derz(vU, vec2(.92, .62), .035, id, w); float g = 1. - smoothstep(.3, .9, w);
  renk *= mix(1., (.88 + id * .2) * (1. - j * .45), g);
  renk = mix(renk, sahip * .75, own * uBoya * .8);
} else if (mat == 3) {
  float s = vU.y / .25; float f = fract(s); w = fwidth(s); float g = 1. - smoothstep(.25, .8, w);
  float j = smoothstep(.86 - w, .97, f);
  renk *= mix(1., (1. - j * .48) * (.86 + .24 * h11(floor(s) + rnd * 91.)) * (.93 + .12 * gur(vec2(vU.x * 1.1, floor(s) * 3.7))), g);
  renk *= .92 + .14 * gur(vU * vec2(.35, .6) + rnd * 40.);
} else if (mat == 4) {
  vec2 p = vec2(vU.x / .3, vU.y / .4); w = max(fwidth(p.x), fwidth(p.y)); float g = 1. - smoothstep(.3, .95, w);
  float r = fract(p.y); float c = abs(sin(p.x * 3.14159));
  renk *= mix(1., mix(.62, 1.12, r) * mix(.72, 1.08, c) * (.84 + .3 * h21(floor(p) + rnd * 60.)), g);
} else if (mat == 5) {
  float n = gur(vU * .55 + rnd * 70.) * .6 + gur(vU * 2.3 + rnd * 20.) * .4;
  renk *= .88 + .2 * n;
  float leke = smoothstep(.62, .82, gur(vU * vec2(.42, .16) + rnd * 130.));
  renk = mix(renk, renk * vec3(.74, .7, .66), leke * .6);
} else if (mat == 6) {
  float n = gur(vU * .5) * .55 + gur(vU * 2.1) * .3 + gur(vU * 6.) * .15;
  renk *= .76 + .44 * n;
  float s = vSinir;
  float cizgi = (1. - smoothstep(4., 10., s));
  renk = mix(renk, sahip * (.55 + .3 * n), uBoya * (.2 + .34 * hal.z));
  renk = mix(renk, sahip * 1.1, cizgi * uBoya * (.42 + .5 * hal.z));
  isima += sahip * cizgi * uBoya * (.1 + .5 * hal.z) * (.3 + uGece);
} else if (mat == 7) {
  float j = derz(vU, vec2(.42, .17), .07, id, w); float g = 1. - smoothstep(.3, .9, w);
  renk = mix(renk, mix(renk * (.8 + id * .36), vec3(.42, .37, .31), j * .7), g);
  renk *= .9 + .16 * gur(vU * .7);
} else if (mat == 8) {
  vec2 u = vU; float kx = min(u.x, 1. - u.x), ky = min(u.y, 1. - u.y);
  float cer = max(1. - basamak(.1, kx), 1. - basamak(.07, ky));
  cer = max(cer, max(1. - basamak(.035, abs(u.x - .5)), 1. - basamak(.028, abs(u.y - .66))));
  float yan = smoothstep(rnd * .8 + .06, rnd * .8 + .12, uGece * hal.x);
  vec3 cam = mix(vec3(.018, .03, .042), vec3(.1, .15, .19), u.y * (1. - uGece * .6));
  float perde = basamak(.2 + .16 * h11(rnd * 31.), abs(u.x - .5));
  float cins = h11(rnd * 77.);
  vec3 sicak = cins < .62 ? vec3(1., .47, .12) : cins < .86 ? vec3(1., .6, .24) : cins < .94 ? vec3(.95, .34, .14) : vec3(.24, .44, 1.);
  if (cins > .94) sicak *= .55 + .55 * h11(floor(uT * 5.) + rnd * 50.);
  float ic = mix(1., .62, perde) * (.72 + .4 * u.y);
  cam = mix(cam, dogrusal(vec3(.78, .7, .58)) * .32, perde * .55);
  renk = mix(cam, renk, cer);
  isima += sicak * ic * (1. - cer) * yan * 1.02;
  isima += sicak * cer * yan * .07;
} else if (mat == 9) {
  float en = vU.x; float y = vU.y; float dar = fract(en / 1.05);
  float inis = clamp(hal.y * 1.35 - rnd * .35, 0., 1.);
  float cer = max(1. - basamak(.05, min(dar, 1. - dar)), max(1. - basamak(.045, abs(y - .8)), 1. - basamak(.1, y)));
  vec2 r = vec2(floor(en / .19), floor(y / .16)); float urun = h21(r + rnd * 90.);
  vec3 ic = mix(vec3(.2, .12, .06), mix(vec3(.62, .3, .12), vec3(.22, .36, .3), h11(urun * 9.)), step(.35, urun) * step(.14, y) * step(y, .74));
  float raf = 1. - basamak(.12, abs(fract(y / .16) - .06));
  ic = mix(ic, vec3(.16, .1, .06), raf * .6);
  vec3 cam = mix(ic, renk * .28, cer);
  float acik = .22 + .95 * uGece;
  vec3 yan = vec3(1., .52, .18) * (.45 + .6 * y) * (.5 + ic * 1.6);
  float kap = step(1. - inis, y);
  float s = fract(y / .055); w = fwidth(y / .055); float g = 1. - smoothstep(.3, .9, w);
  vec3 kepenk = dogrusal(mix(vec3(.4, .43, .42), vec3(.36, .3, .27), h11(rnd * 13.))) * mix(1., mix(.62, 1.2, s), g);
  renk = mix(cam, kepenk, kap);
  isima += yan * acik * (1. - cer) * (1. - kap);
} else if (mat == 10) {
  float s = step(.5, fract(vU.x / .74));
  vec3 a = mix(renk, sahip, step(.5, own) * .92);
  renk = mix(renk, a, s);
  renk *= .9 + .14 * gur(vU * vec2(5., 1.));
} else if (mat == 11) {
  float s = vU.x / .16; w = fwidth(s); renk *= mix(1., .72 + .42 * abs(sin(s * 3.14159)), 1. - smoothstep(.3, .9, w));
  renk *= .84 + .22 * gur(vU * 1.6);
} else if (mat == 12) {
  float s = abs(fract(vU.x / .17) - .5); w = fwidth(vU.x / .17);
  if (w < .5) { if (s > .17 && fract(vU.y / .87) < .88 && fract(vU.y / .87) > .08) discard; }
  else renk *= .62 + .2 * smoothstep(.5, 1., w);
  kar = 0.;
} else if (mat == 13) {
  vec2 u = vU; float p = max(1. - basamak(.07, min(u.x, 1. - u.x)), 1. - basamak(.05, min(u.y, 1. - u.y)));
  p = max(p, max(1. - basamak(.03, abs(u.x - .5)), 1. - basamak(.035, abs(u.y - .45))));
  renk *= mix(.72, 1.18, p);
} else if (mat == 14) {
  renk = mix(renk, sahip, own); isima += renk * .12 * uGece;
  kar = 0.;
} else if (mat == 15) {
  float s = abs(fract(vU.x) - .5); renk *= .86 + .22 * smoothstep(.5, .4, s); renk *= .9 + .18 * gur(vU * 3.);
} else if (mat == 16) {
  float s = vU.y / .3; w = fwidth(s); float g = 1. - smoothstep(.3, .9, w);
  renk *= mix(1., (1. - smoothstep(.88, .98, fract(s)) * .5) * (.82 + .3 * h11(floor(s) + rnd * 17.)), g);
  renk *= .9 + .18 * gur(vec2(vU.x * .7, vU.y * 9.));
} else if (mat == 17) {
  float j = derz(vU, vec2(1.05, .46), .03, id, w); float g = 1. - smoothstep(.3, .9, w);
  renk *= mix(1., (.86 + id * .24) * (1. - j * .36), g); renk *= .9 + .18 * gur(vU * 1.1 + 5.);
} else if (mat == 18) {
  renk *= .86 + .26 * gur(vU * 3.1);
} else if (mat == 19) {
  if (rnd > .7) {
    float k = floor(uT * 1.3); vec2 u = vU;
    float c1 = smoothstep(.34, .3, length((u - vec2(.35 + .2 * h11(k), .42)) * vec2(1.6, 1.)));
    float c2 = smoothstep(.2, .17, length((u - vec2(.68 - .15 * h11(k + 3.), .38)) * vec2(1.6, 1.)));
    float g = mix(.75, .2, clamp(c1 + c2, 0., 1.)) * (.8 + .2 * h11(floor(uT * 12.)));
    renk = mix(renk, vec3(g) * vec3(.82, .92, 1.1), smoothstep(.3, .8, uGece));
    isima += vec3(g) * vec3(.7, .84, 1.1) * uGece * 1.1;
  } else {
    float s = fract((vU.x * .9 + vU.y) * 1.6 - uT * .35);
    renk = s < .25 ? vec3(.55, .05, .05) : s < .5 ? renk : s < .75 ? vec3(.05, .1, .35) : renk;
    isima += renk * .5 * uGece;
  }
} else if (mat == 20) {
  isima += renk * uGece * 2.4 * mix(1., .75 + .4 * h11(floor(uT * 9.) + rnd), step(rnd, .03));
} else if (mat == 21) {
  float n = gur(vU * vec2(.5, 1.4)); float y = vU.y + n * .8;
  float s = fract(y * .55); renk *= .62 + .5 * smoothstep(.2, .9, s); renk = mix(renk, vec3(.2, .17, .14), smoothstep(.72, .8, gur(vU * vec2(1.6, 3.))) * .7);
  kar = 0.;
}
if (mat != 6 && mat != 1 && mat != 2) renk *= mix(1., .82, smoothstep(.0, 1., uIslak) * .6);
else renk *= mix(1., .55, uIslak);
{
  float ust = smoothstep(.45, .85, vUst) * kar;
  float ort = mat == 4 || mat == 15 ? .95 : mat == 1 ? .42 : mat == 2 ? .55 : .86;
  renk = mix(renk, vec3(.74, .8, .88), ust * uKar * ort * (.72 + .28 * gur(vU * 1.7)));
}
isima += vFen * 2.4 * (renk + .012) * uFener * mix(.3, 1., hal.x) * (1. + uIslak * .8 * step(.8, vUst));
float disari = uOdak * (abs(uSecili - vB.y) < .5 ? 0. : 1.);
renk *= 1. - .5 * disari;
isima *= 1. - .5 * disari;
diffuseColor.rgb = renk;
`;

/** Lambert material with the surfaces above; `u` are the shared uniforms. */
export function yapiMalzemesi(THREE, u) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${VERT_BAS}`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${VERT_GOVDE}`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\n${FRAG_BAS}`)
      .replace("#include <color_fragment>", FRAG_RENK)
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += isima;");
  };
  m.customProgramCacheKey = () => "racon-yapi";
  return m;
}

export const PATLAMA = 7; // bursts in the air at once
/**
 * Fireworks for a new rank and the last page. Each burst is one vec4 (place and
 * start time); the vertex shader works out every spark, so nothing is moved per
 * frame from JavaScript.
 */
export function fisekMalzemesi(THREE, u) {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...u,
      uOlcek: { value: 400 },
      uPat: { value: Array.from({ length: PATLAMA }, () => new THREE.Vector4(0, 0, 0, -99)) },
      uPatR: { value: Array.from({ length: PATLAMA }, () => new THREE.Color(1, 1, 1)) },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    vertexShader: /* glsl */ `
      attribute vec3 aE; varying vec4 vC;
      uniform vec4 uPat[${PATLAMA}]; uniform vec3 uPatR[${PATLAMA}]; uniform float uT; uniform float uOlcek;
      void main(){
        int k = int(aE.x + .5);
        vec4 q = uPat[k];
        float t = uT - q.w;
        vec3 p = q.xyz;
        float g = 0.;
        float boy = 1.15;
        if (t > -1.1 && t < 0.) {
          // the shell climbs with a short tail of sparks
          float e = clamp((t + 1.1) / 1.1 - aE.y * .4, 0., 1.);
          e = 1. - (1. - e) * (1. - e);
          p.y = mix(4., q.y, e);
          p.x += sin(e * 6. + q.x) * .5 * (1. - e);
          g = step(aE.y, .3) * (1. - aE.y / .3) * .7;
          boy = .7;
        } else if (t >= 0. && t < 2.8) {
          p += position * (1. - exp(-2.3 * t)) * .92;
          p.y -= t * t * 1.5;
          g = max(0., 1. - t / (1.8 + aE.y));
          g *= g * (t > .8 ? .6 + .4 * sin(t * 30. + aE.z * 40.) : 1.);
        }
        vC = vec4(mix(vec3(1., .96, .86), uPatR[k], clamp(t * 2.6, 0., .88)), g);
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = g < .003 ? vec4(2., 2., 2., 1.) : projectionMatrix * mv;
        gl_PointSize = clamp(boy * uOlcek / -mv.z, 2., 30.);
      }`,
    fragmentShader: /* glsl */ `
      varying vec4 vC;
      void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = max(0., 1. - d); gl_FragColor = vec4(vC.rgb * vC.a * (a * a * .7 + smoothstep(.45, .1, d)), 0.); }`,
  });
}

/** Additive light halos around lamps, bulbs and neon. */
export function haleMalzemesi(THREE, u) {
  return new THREE.ShaderMaterial({
    uniforms: { ...u, uOlcek: { value: 400 } },
    transparent: true,
    depthWrite: false,
    // additive in colour, untouched alpha: halos also glow over the page behind the canvas
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    vertexShader: /* glsl */ `
      attribute vec4 aHale; attribute vec4 aTur; varying vec3 vC; varying float vG;
      uniform float uOlcek; uniform float uT; uniform float uGece; uniform vec4 uSokak[7]; uniform float uOdak; uniform float uSecili;
      ${KES}
      float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = min(220., aHale.w * uOlcek / -mv.z);
        vC = aHale.rgb;
        int sk = int(aTur.x + .5);
        float g = smoothstep(.12, .6, uGece) * mix(.35, 1., uSokak[sk].x);
        if (aTur.y > .5 && aTur.y < 1.5) g *= .55 + .45 * step(.5, fract(uT * .8));
        if (aTur.y > 1.5) g *= mix(1., .35 + .65 * step(.12, h11(floor(uT * 11.) + aTur.z)), step(.86, h11(floor(uT * .7) + aTur.z)));
        g *= 1. - .6 * uOdak * (abs(uSecili - aTur.x) < .5 ? 0. : 1.);
        if (kesik(position, .6) > .2) g = 0.;
        vG = g;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vC; varying float vG;
      void main(){ vec2 p = gl_PointCoord - .5; float d = length(p) * 2.; float a = pow(max(0., 1. - d), 2.6); if (a * vG < .004) discard; gl_FragColor = vec4(vC * a * vG * .85, 0.); }`,
  });
}

/** Water of the inlet with broken lamp reflections. */
export function suMalzemesi(THREE, u, fenerler) {
  const n = Math.max(1, fenerler.length);
  return new THREE.ShaderMaterial({
    uniforms: {
      ...u,
      uLamba: { value: fenerler.map((f) => new THREE.Vector4(f.x, f.z, f.c[0], f.c[1])) },
      uLambaB: { value: fenerler.map((f) => f.c[2]) },
      uGokU: { value: new THREE.Color(0x0d1220) },
      uGokA: { value: new THREE.Color(0x241c26) },
      uGunes: { value: new THREE.Color(0xffffff) },
      uKamera: { value: new THREE.Vector3() },
    },
    vertexShader: /* glsl */ `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */ `
      varying vec3 vP; uniform float uT; uniform float uGece; uniform vec4 uLamba[${n}]; uniform float uLambaB[${n}];
      uniform vec3 uGokU; uniform vec3 uGokA; uniform vec3 uGunes; uniform vec3 uKamera; uniform float uIslak; uniform float uOdak;
      float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float gur(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      void main(){
        vec2 p = vP.xz; float t = uT * .45;
        float a = gur(p * vec2(.55, 1.5) + vec2(t, t * .7)); float b = gur(p * vec2(1.5, 3.7) - vec2(t * 1.2, t * .5)); float c = gur(p * vec2(4.2, 8.) + vec2(t, -t * 1.4));
        float dalga = a * .5 + b * .32 + c * .18;
        vec3 bak = normalize(uKamera - vP); float fr = pow(1. - max(0., bak.y), 2.2);
        vec3 derin = mix(vec3(.012, .05, .062), vec3(.02, .1, .115), 1. - uGece);
        vec3 gok = mix(uGokA, uGokU, .45 + dalga * .4);
        vec3 r = mix(derin, gok * .8, clamp(fr * .8 + dalga * .28 - .06, 0., 1.));
        float par = smoothstep(.66, .84, dalga); r += uGunes * par * (.1 + .24 * fr);
        for (int i = 0; i < ${n}; i++) {
          vec2 d = p - uLamba[i].xy; float kir = (dalga - .5) * 3.6;
          float x = exp(-abs(d.x + kir) * 1.5); float z = smoothstep(-.6, .8, d.y) * exp(-max(0., d.y) * .2);
          r += vec3(uLamba[i].z, uLamba[i].w, uLambaB[i]) * x * z * (.35 + .9 * step(.47, dalga)) * smoothstep(.15, .7, uGece) * .55;
        }
        r *= 1. - .3 * uOdak;
        gl_FragColor = vec4(r, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

/** Sign boards and neon from one text atlas. */
export function tabelaMalzemesi(THREE, u, doku) {
  return new THREE.ShaderMaterial({
    uniforms: { ...u, uDoku: { value: doku }, uIsik: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: /* glsl */ `
      attribute vec4 aTur; attribute vec2 aUv; varying vec2 vU; flat varying vec4 vT; varying float vK; varying float vO;
      ${KES}
      void main(){ vU = aUv; vT = aTur; vO = kesik(position, 1.); vK = normalize(mat3(modelMatrix) * normal).z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vU; flat varying vec4 vT; varying float vK; varying float vO; uniform sampler2D uDoku; uniform vec3 uIsik; uniform float uGece; uniform float uT; uniform vec4 uSokak[7]; uniform float uOdak; uniform float uSecili;
      float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
      void main(){
        if (vO > .3) discard;
        vec4 d = texture2D(uDoku, vU); int sk = int(vT.x + .5); float can = mix(.4, 1., uSokak[sk].x);
        float neon = vT.y; vec3 c = d.rgb * uIsik;
        float n = 1.;
        if (neon > .5) n = mix(1., .25 + .75 * step(.2, h11(floor(uT * 13.) + vT.z)), step(.9, h11(floor(uT * .6) + vT.z)));
        float g = smoothstep(.1, .55, uGece);
        c += d.rgb * (neon > .5 ? (.25 + 1.9 * g) * n : .62 * g) * can;
        c *= 1. - .5 * uOdak * (abs(uSecili - vT.x) < .5 ? 0. : 1.);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

/** Territory outline: a painted line on the ground plus a light curtain on the selected street. */
export function sinirMalzemesi(THREE, u) {
  return new THREE.ShaderMaterial({
    uniforms: { ...u, uUstunde: { value: -1 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec4 aSin; varying vec3 vC; varying float vY; varying float vA; varying float vS; flat varying float vTur;
      uniform vec3 uSahip[7]; uniform float uSecili; uniform float uOdak; uniform float uUstunde; uniform float uBoya; uniform float uGece;
      void main(){
        int q = int(aSin.x + .5); vC = uSahip[q]; vY = aSin.y; vS = aSin.w; vTur = aSin.z;
        float sec = (abs(uSecili - aSin.x) < .5 ? 1. : 0.) * uOdak; float ust = abs(uUstunde - aSin.x) < .5 ? 1. : 0.;
        vA = aSin.z < .5 ? mix(.55, 1., max(sec, ust)) * smoothstep(0., .3, uBoya) * mix(1., .5, uOdak * (1. - sec)) : max(sec, ust * .7);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        if (vA < .01) gl_Position = vec4(2., 2., 2., 1.);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vC; varying float vY; varying float vA; varying float vS; flat varying float vTur; uniform float uT; uniform float uGece;
      void main(){
        float a = vA; vec3 c = vC * mix(1.05, 1.5, uGece);
        if (vTur > .5) { a *= pow(1. - vY, 1.8) * (.42 + .12 * sin(vS * 1.6 - uT * 2.2)); c *= 1.35; }
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
