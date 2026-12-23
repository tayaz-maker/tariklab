// Racon Manager · yaşayan mahalle: insanlar, araçlar, kayıklar, duman, yağmur.
//
// Everything that moves. Figures and vehicles are drawn as instances of a few
// small models built in code; walking, sitting and waving happen in the vertex
// shader, so a busy street costs a handful of draw calls.

import { fisekMalzemesi, PATLAMA } from "./mahalle-malzeme.js";
import { Kit, YOLLAR, ARABA_YOLU, zemin, kiyi, zar, bolge, SOKAKLAR, YOK, SINIR } from "./mahalle-yapi.js";

const TAU = Math.PI * 2;
const kis = (v, a, b) => Math.max(a, Math.min(b, v));
const ara = (a, b, t) => a + (b - a) * t;

/** Colour slots of a figure; the instance supplies the colours. */
const Y = { TEN: 0, CEKET: 1, PANTOLON: 2, SAPKA: 3, KOYU: 4, GOMLEK: 5 };
/** Body parts the vertex shader can swing. */
const P = { GOVDE: 0, SOLB: 1, SAGB: 2, SOLK: 3, SAGK: 4, BAS: 5 };

function parca(k, yuva, bolum) {
  k.sokak = yuva;
  return { m: bolum };
}

function insanGeometri(THREE) {
  const k = new Kit();
  // legs
  for (const [x, b] of [[-0.12, P.SOLB], [0.12, P.SAGB]]) {
    k.kutu(x, 0.09, 0, 0.17, 0.74, 0.2, 0xffffff, { ...parca(k, Y.PANTOLON, b), alt: 0.8 });
    k.kutu(x, 0, 0.05, 0.18, 0.11, 0.32, 0xffffff, { ...parca(k, Y.KOYU, b), alt: 1 });
  }
  // coat: tapered body in two sections
  const g = parca(k, Y.CEKET, P.GOVDE);
  const kes = [
    [0.7, 0.27, 0.18],
    [0.98, 0.25, 0.165],
    [1.3, 0.31, 0.18],
    [1.44, 0.22, 0.14],
  ];
  for (let i = 0; i < kes.length - 1; i += 1) {
    const [y0, a0, b0] = kes[i];
    const [y1, a1, b1] = kes[i + 1];
    const s = i === 0 ? 0.82 : 1;
    const q = { ...g, g: [s, s, 1, 1] };
    k.dort([-a0, y0, b0], [a0, y0, b0], [a1, y1, b1], [-a1, y1, b1], 0xffffff, q);
    k.dort([a0, y0, b0], [a0, y0, -b0], [a1, y1, -b1], [a1, y1, b1], 0xe6e6e6, q);
    k.dort([a0, y0, -b0], [-a0, y0, -b0], [-a1, y1, -b1], [a1, y1, -b1], 0xffffff, q);
    k.dort([-a0, y0, -b0], [-a0, y0, b0], [-a1, y1, b1], [-a1, y1, -b1], 0xe6e6e6, q);
  }
  k.dort([-0.22, 1.44, 0.14], [0.22, 1.44, 0.14], [0.22, 1.44, -0.14], [-0.22, 1.44, -0.14], 0xffffff, g);
  // shirt front
  k.uc([-0.075, 1.44, 0.15], [0, 1.1, 0.19], [0.075, 1.44, 0.15], 0xffffff, parca(k, Y.GOMLEK, P.GOVDE));
  // arms
  for (const [x, b] of [[-0.36, P.SOLK], [0.36, P.SAGK]]) {
    k.kutu(x, 0.82, 0, 0.13, 0.58, 0.16, 0xffffff, { ...parca(k, Y.CEKET, b), alt: 0.86 });
    k.kutu(x, 0.71, 0.01, 0.1, 0.12, 0.11, 0xffffff, { ...parca(k, Y.TEN, b), alt: 1 });
  }
  // head, hair, moustache, cap
  k.boru(0, 1.42, 0, 0.075, 0.08, 0.1, 6, 0xdddddd, { ...parca(k, Y.TEN, P.BAS), duz: true });
  k.boru(0, 1.5, 0.01, 0.115, 0.14, 0.17, 8, 0xffffff, { ...parca(k, Y.TEN, P.BAS), duz: true });
  k.boru(0, 1.67, 0, 0.14, 0.11, 0.09, 8, 0xffffff, { ...parca(k, Y.KOYU, P.BAS), duz: true, kapak: true });
  k.kutu(0, 1.545, 0.125, 0.12, 0.035, 0.04, 0xffffff, parca(k, Y.KOYU, P.BAS));
  k.kutu(0, 1.58, 0.135, 0.035, 0.05, 0.05, 0xffffff, parca(k, Y.TEN, P.BAS));
  k.boru(0, 1.7, -0.005, 0.175, 0.15, 0.09, 9, 0xffffff, { ...parca(k, Y.SAPKA, P.BAS), duz: true, kapak: true });
  k.dort([-0.12, 1.705, 0.27], [0.12, 1.705, 0.27], [0.14, 1.725, 0.12], [-0.14, 1.725, 0.12], 0xcccccc, parca(k, Y.SAPKA, P.BAS));
  return paketle(THREE, k);
}

/** Kit → BufferGeometry with a compact tag: x part, y slot, z shade. */
function paketle(THREE, k) {
  const n = k.p.length / 3;
  const g = new THREE.InstancedBufferGeometry();
  const nor = new Int8Array(n * 4);
  const et = new Uint8Array(n * 4);
  const renk = new Uint8Array(n * 4);
  for (let i = 0; i < n; i += 1) {
    for (let q = 0; q < 3; q += 1) {
      nor[i * 4 + q] = Math.round(k.n[i * 3 + q] * 127);
      renk[i * 4 + q] = k.c[i * 3 + q];
    }
    renk[i * 4 + 3] = 255;
    et[i * 4] = k.b[i * 4];
    et[i * 4 + 1] = k.b[i * 4 + 1];
    et[i * 4 + 2] = k.b[i * 4 + 2];
  }
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(k.p), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 4, true));
  g.setAttribute("aRenk", new THREE.BufferAttribute(renk, 4, true));
  g.setAttribute("aEt", new THREE.BufferAttribute(et, 4, false));
  g.setIndex(k.i);
  return g;
}

const YERLESTIR = /* glsl */ `
attribute vec4 aYer;   // x, y, z, yaw
attribute vec4 aHar;   // phase, gait, pose, light
attribute vec4 aRnk;   // four packed colours
attribute vec4 aEt;
attribute vec4 aRenk;
varying vec3 vRenk; varying float vIsk; varying float vEt;
uniform float uT;
vec3 ac(float c){ vec3 r = vec3(floor(c / 65536.), mod(floor(c / 256.), 256.), mod(c, 256.)) / 255.; return r * r; }
vec3 don(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); }
vec3 egx(vec3 v, float a, float py){ float c = cos(a), s = sin(a); float y = v.y - py; return vec3(v.x, y * c - v.z * s + py, y * s + v.z * c); }
`;

function insanMalzemesi(THREE, u) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uT: u.uT, uGece: u.uGece });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\n${YERLESTIR}\nfloat gAci;`)
      .replace(
        "#include <beginnormal_vertex>",
        /* glsl */ `
        vec3 objectNormal = normal;
        float bol = aEt.x; float yuva = aEt.y; float faz = aHar.x; float hiz = aHar.y; float poz = aHar.z;
        float adim = sin(uT * 7.4 * max(.5, hiz) + faz) * hiz;
        float a = 0.; float pv = 0.;
        float otur = step(.5, poz) * (1. - step(1.5, poz));
        if (bol > .5 && bol < 1.5) { a = adim * .62; pv = .84; }
        else if (bol > 1.5 && bol < 2.5) { a = -adim * .62; pv = .84; }
        else if (bol > 2.5 && bol < 3.5) { a = -adim * .5; pv = 1.38; }
        else if (bol > 3.5 && bol < 4.5) { a = adim * .5; pv = 1.38; }
        if (otur > .5) { if (bol > .5 && bol < 2.5) a = -1.32; if (bol > 2.5 && bol < 4.5) a = -.62 + .1 * sin(uT * .7 + faz); }
        if (poz > 1.5 && poz < 2.5) { if (bol > 3.5 && bol < 4.5) a = -1.5; }
        if (poz > 2.5 && poz < 3.5) { if (bol > 2.5 && bol < 4.5) a = -2.7; }
        if (poz > 3.5 && poz < 4.5) { if (bol > 2.5 && bol < 4.5) a = -.35 + .06 * sin(uT * 1.3 + faz); }
        if (poz > 4.5) { if (bol > 3.5 && bol < 4.5) a = -2.1 + .5 * sin(uT * 6. + faz); }
        if (a != 0.) objectNormal = egx(objectNormal, a, 0.);
        objectNormal = don(objectNormal, aYer.w);`,
      )
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `
        vec3 transformed = position;
        if (a != 0.) transformed = egx(transformed, a, pv);
        if (bol > 4.5) transformed = vec3(don(transformed, .35 * sin(uT * .45 + faz * 3.)));
        transformed.y += abs(cos(uT * 7.4 * max(.5, hiz) + faz)) * .045 * hiz - otur * .4;
        transformed.y += sin(uT * 1.7 + faz) * .006 * (1. - hiz) * step(1., position.y);
        float boy = aHar.w < 0. ? .72 : 1.;
        transformed = don(transformed * boy, aYer.w) + aYer.xyz;
        vec3 kat = aRenk.rgb;
        vRenk = kat * (yuva < .5 ? ac(aRnk.w) : yuva < 1.5 ? ac(aRnk.x) : yuva < 2.5 ? ac(aRnk.y) : yuva < 3.5 ? ac(aRnk.z) : yuva < 4.5 ? vec3(.018, .014, .012) : vec3(.62, .58, .5));
        vIsk = abs(aHar.w);`,
      );
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vRenk; varying float vIsk; uniform float uGece;")
      .replace("#include <color_fragment>", "diffuseColor.rgb = vRenk;")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vRenk * vec3(1., .66, .34) * vIsk * 1.9 * uGece;");
  };
  m.customProgramCacheKey = () => "racon-insan";
  return m;
}

function sedan(THREE, tur) {
  const k = new Kit();
  const L = tur === 1 ? 5.2 : 4.2;
  const w = tur === 1 ? 2.0 : 1.66;
  k.sokak = 1; // painted body
  const o = { m: 0, alt: 0.82 };
  if (tur === 1) {
    k.kutu(0, 0.42, 0, w, 0.95, L, 0xffffff, o);
    k.kutu(0, 1.37, -0.25, w * 0.94, 0.85, L * 0.86, 0xf4f4f4, o);
    k.sokak = 2;
    for (const t of [-1, 1]) k.duvar(t > 0 ? w * 0.475 : -w * 0.475, t > 0 ? 1.75 : -2.1, t > 0 ? w * 0.475 : -w * 0.475, t > 0 ? -2.1 : 1.75, 1.45, 2.0, 0xffffff, { alt: 1 });
    k.duvar(-w * 0.42, 2.0, w * 0.42, 2.0, 1.42, 2.05, 0xffffff, { alt: 1 });
    k.sokak = 3;
    k.kutu(0, 2.22, -0.3, 1.2, 0.18, 2.6, 0xffffff);
  } else {
    k.kutu(0, 0.38, 0, w, 0.5, L, 0xffffff, o);
    // bonnet and boot lines
    k.kutu(0, 0.88, 1.45, w * 0.92, 0.1, 1.2, 0xfafafa, o);
    k.kutu(0, 0.88, -1.6, w * 0.92, 0.12, 0.95, 0xf2f2f2, o);
    // cabin with sloped screens
    const y0 = 0.88;
    const y1 = 1.42;
    const a = w * 0.46;
    const b = w * 0.39;
    const F = [
      [[-a, y0, 0.85], [a, y0, 0.85], [b, y1, 0.32], [-b, y1, 0.32]],
      [[a, y0, 0.85], [a, y0, -1.2], [b, y1, -0.82], [b, y1, 0.32]],
      [[a, y0, -1.2], [-a, y0, -1.2], [-b, y1, -0.82], [b, y1, -0.82]],
      [[-a, y0, -1.2], [-a, y0, 0.85], [-b, y1, 0.32], [-b, y1, -0.82]],
    ];
    k.sokak = 2;
    F.forEach((q) => k.dort(...q, 0xffffff));
    k.sokak = 1;
    k.dort([-b, y1, 0.32], [b, y1, 0.32], [b, y1, -0.82], [-b, y1, -0.82], 0xffffff);
    for (const t of [-1, 1]) {
      k.kutu(t * (a + b) * 0.5, y0, -0.18, 0.07, y1 - y0, 0.09, 0xffffff);
    }
    if (tur === 2) {
      k.sokak = 4;
      k.kutu(0, 1.42, -0.2, 0.9, 0.16, 0.26, 0xffffff);
    }
    if (tur === 3) {
      k.sokak = 5;
      k.kutu(0, 1.42, -0.2, 0.5, 0.17, 0.2, 0xffffff);
    }
  }
  k.sokak = 3;
  k.kutu(0, 0.3, L / 2 + 0.02, w * 1.0, 0.16, 0.12, 0xdddddd);
  k.kutu(0, 0.3, -L / 2 - 0.02, w * 1.0, 0.16, 0.12, 0xdddddd);
  for (const x of [-w * 0.44, w * 0.44])
    for (const z of [L * 0.31, -L * 0.31]) {
      k.gir(x, 0.33, z, 0);
      const s = 9;
      for (let i = 0; i < s; i += 1) {
        const q0 = (i / s) * TAU;
        const q1 = ((i + 1) / s) * TAU;
        const r = 0.33;
        const c = x > 0 ? 0.1 : -0.1;
        const A = [c, Math.sin(q0) * r, Math.cos(q0) * r];
        const B = [c, Math.sin(q1) * r, Math.cos(q1) * r];
        k.sokak = 6;
        if (x > 0) k.uc([c, 0, 0], B, A, 0xffffff);
        else k.uc([c, 0, 0], A, B, 0xffffff);
        k.dort([-c, A[1], A[2]], A, B, [-c, B[1], B[2]], 0xffffff);
      }
      k.cik();
    }
  k.sokak = 7;
  for (const x of [-w * 0.36, w * 0.36]) k.kutu(x, 0.6, L / 2 + 0.01, 0.28, 0.2, 0.06, 0xffffff);
  k.sokak = 8;
  for (const x of [-w * 0.38, w * 0.38]) k.kutu(x, 0.62, -L / 2 - 0.01, 0.24, 0.16, 0.06, 0xffffff);
  return paketle(THREE, k);
}

function aracMalzemesi(THREE, u) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uT: u.uT, uGece: u.uGece });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\n${YERLESTIR}`)
      .replace("#include <beginnormal_vertex>", "vec3 objectNormal = don(normal, aYer.w);")
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `
        vec3 transformed = position; transformed.y += sin(uT * 9. + aHar.x) * .012 * aHar.y;
        transformed = don(transformed, aYer.w) + aYer.xyz; vRenk = aRenk.rgb; vEt = aEt.y; vIsk = aHar.w;
        if (aEt.y < 1.5) vRenk *= ac(aRnk.x); else if (aEt.y > 3.5 && aEt.y < 4.5) vRenk *= ac(aRnk.y);`,
      );
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vRenk; varying float vIsk; varying float vEt; uniform float uGece; uniform float uT;")
      .replace(
        "#include <color_fragment>",
        /* glsl */ `
        vec3 rk = vRenk; vec3 is = vec3(0.);
        if (vEt > 1.5 && vEt < 2.5) { rk = vec3(.03, .045, .055); is = vec3(.5, .34, .16) * uGece * .22; }
        else if (vEt > 2.5 && vEt < 3.5) rk = vec3(.42, .42, .4);
        else if (vEt > 3.5 && vEt < 4.5) is = rk * uGece * 1.2;
        else if (vEt > 4.5 && vEt < 5.5) { float y = step(.5, fract(uT * 1.7)); rk = vec3(.02, .1, .5); is = mix(vec3(1.4, .05, .04), vec3(.05, .25, 2.2), y) * (.4 + uGece); }
        else if (vEt > 5.5 && vEt < 6.5) rk = vec3(.02, .02, .021);
        else if (vEt > 6.5 && vEt < 7.5) { rk = vec3(.8, .76, .62); is = vec3(1.9, 1.5, .85) * uGece; }
        else if (vEt > 7.5) { rk = vec3(.35, .02, .015); is = vec3(1.3, .06, .03) * uGece; }
        is += rk * vec3(1., .66, .34) * vIsk * 1.6 * uGece;
        diffuseColor.rgb = rk;`,
      )
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += is;");
  };
  m.customProgramCacheKey = () => "racon-arac";
  return m;
}

const paket = (h) => h & 0xffffff;

/** Instance pool with typed attribute arrays. */
class Suru {
  constructor(THREE, geo, mat, n) {
    this.n = n;
    this.yer = new Float32Array(n * 4);
    this.har = new Float32Array(n * 4);
    this.rnk = new Float32Array(n * 4);
    this.aYer = new THREE.InstancedBufferAttribute(this.yer, 4);
    this.aHar = new THREE.InstancedBufferAttribute(this.har, 4);
    this.aRnk = new THREE.InstancedBufferAttribute(this.rnk, 4);
    this.aYer.setUsage(THREE.DynamicDrawUsage);
    this.aHar.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute("aYer", this.aYer);
    geo.setAttribute("aHar", this.aHar);
    geo.setAttribute("aRnk", this.aRnk);
    geo.instanceCount = 0;
    this.geo = geo;
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
  }
  koy(i, x, y, z, ry, faz, hiz, poz, isik) {
    this.yer[i * 4] = x;
    this.yer[i * 4 + 1] = y;
    this.yer[i * 4 + 2] = z;
    this.yer[i * 4 + 3] = ry;
    this.har[i * 4] = faz;
    this.har[i * 4 + 1] = hiz;
    this.har[i * 4 + 2] = poz;
    this.har[i * 4 + 3] = isik;
  }
  boya(i, a, b, c, d) {
    this.rnk[i * 4] = paket(a);
    this.rnk[i * 4 + 1] = paket(b);
    this.rnk[i * 4 + 2] = paket(c);
    this.rnk[i * 4 + 3] = paket(d);
  }
  bitir(n, renkDe) {
    this.geo.instanceCount = n;
    this.mesh.visible = n > 0;
    this.aYer.needsUpdate = true;
    this.aHar.needsUpdate = true;
    if (renkDe) this.aRnk.needsUpdate = true;
  }
}

function golgeSurusu(THREE, n) {
  const g = new THREE.InstancedBufferGeometry();
  const p = [];
  const ix = [];
  const s = 10;
  p.push(0, 0, 0);
  for (let i = 0; i < s; i += 1) p.push(Math.cos((i / s) * TAU), 0, Math.sin((i / s) * TAU));
  for (let i = 0; i < s; i += 1) ix.push(0, 1 + ((i + 1) % s), 1 + i);
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(p), 3));
  g.setIndex(ix);
  const yer = new Float32Array(n * 4);
  const a = new THREE.InstancedBufferAttribute(yer, 4);
  const b = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  a.setUsage(THREE.DynamicDrawUsage);
  b.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute("aYer", a);
  g.setAttribute("aBoy", b);
  g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `
      attribute vec4 aYer; attribute vec4 aBoy; varying float vD; varying vec4 vC;
      void main(){ float c = cos(aYer.w), s = sin(aYer.w); vec3 q = vec3(position.x * aBoy.x, 0., position.z * aBoy.y); q = vec3(q.x * c + q.z * s, 0., -q.x * s + q.z * c) + aYer.xyz; vD = length(position);
        float k = floor(aBoy.w); vC = vec4(vec3(floor(k / 65536.), mod(floor(k / 256.), 256.), mod(k, 256.)) / 255., aBoy.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }`,
    fragmentShader: /* glsl */ `
      varying float vD; varying vec4 vC;
      void main(){ if (vC.a > 1.5) { float r = smoothstep(.72, .78, vD) * (1. - smoothstep(.94, 1., vD)); float i = (1. - vD) * .22; gl_FragColor = vec4(vC.rgb * vC.rgb * 1.6, r * .95 + i); }
        else gl_FragColor = vec4(0., 0., 0., vC.a * (1. - vD * vD));
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return { mesh, g, yer, boy: b.array, a, b };
}

/* --------------------------------------------------------------- the crowd */

const CEKET = [0x4a3b30, 0x2f3438, 0x5a4a3a, 0x39424a, 0x6a5138, 0x3a2c28, 0x51584a, 0x70604c, 0x463a4c, 0x7a3a30, 0x2c3a4a, 0x8a7556];
const PANT = [0x2a2622, 0x34302c, 0x23282e, 0x3d342b, 0x4a4238];
const SAPKA = [0x3a3028, 0x2b2b2b, 0x4d4236, 0x5a4b3a, 0x39393f];
const TEN = [0xe0b48c, 0xd3a079, 0xc48f68, 0xe8c09a, 0xb8835c];

export function canliKur({ THREE, sahne, u, G, sokakV }) {
  const rn = zar(4242);
  const sec = (l) => l[Math.floor(rn() * l.length)];
  const N = 96;
  const insan = new Suru(THREE, insanGeometri(THREE), insanMalzemesi(THREE, u), N);
  const golge = golgeSurusu(THREE, N + 24);
  sahne.add(insan.mesh, golge.mesh);

  // light a figure receives from the lamps around it
  const lambalar = G.isik.map((l) => [l.x, l.y, l.z, l.guc, l.r]);
  function isikAt(x, y, z) {
    let v = 0;
    for (const l of lambalar) {
      const dx = l[0] - x;
      const dz = l[2] - z;
      if (dx > l[4] || dx < -l[4] || dz > l[4] || dz < -l[4]) continue;
      const d2 = dx * dx + dz * dz + (l[1] - y - 1) * (l[1] - y - 1);
      if (d2 > l[4] * l[4]) continue;
      const a = 1 - Math.sqrt(d2) / l[4];
      v += (l[3] * a * a) / (0.5 + d2 * 0.035);
    }
    return Math.min(1, v * 0.4 + 0.02);
  }

  const boyYol = YOLLAR.map((y) => {
    let s = 0;
    const L = [0];
    for (let i = 1; i < y.p.length; i += 1) {
      s += Math.hypot(y.p[i][0] - y.p[i - 1][0], y.p[i][1] - y.p[i - 1][1]);
      L.push(s);
    }
    return { p: y.p, L, uz: s, w: y.w, k: y.kaldirim };
  });
  function yolda(y, s, yan) {
    const t = kis(s, 0, y.uz - 0.01);
    let a = 0;
    let b = y.L.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (y.L[m] <= t) a = m;
      else b = m;
    }
    const f = (t - y.L[a]) / (y.L[a + 1] - y.L[a] || 1);
    const dx = y.p[a + 1][0] - y.p[a][0];
    const dz = y.p[a + 1][1] - y.p[a][1];
    const L = Math.hypot(dx, dz) || 1;
    return [ara(y.p[a][0], y.p[a + 1][0], f) - (dz / L) * yan, ara(y.p[a][1], y.p[a + 1][1], f) + (dx / L) * yan, Math.atan2(dx, dz)];
  }
  const yuk = new Map();
  const zeminHizli = (x, z) => {
    const k = `${Math.round(x * 1.5)},${Math.round(z * 1.5)}`;
    let v = yuk.get(k);
    if (v == null) {
      v = zemin(x, z);
      if (yuk.size > 6000) yuk.clear();
      yuk.set(k, v);
    }
    return v;
  };

  // walkers on the pavements
  const yayalar = [];
  for (let i = 0; i < 46; i += 1) {
    const y = boyYol[[0, 0, 1, 2, 2, 0, 3, 1, 4, 5, 6][i % 11]];
    const yan = (rn() < 0.5 ? 1 : -1) * (y.w + y.k * (0.35 + rn() * 0.4));
    yayalar.push({ y, yan, s: rn() * y.uz, yon: rn() < 0.5 ? 1 : -1, hiz: 0.85 + rn() * 0.55, dur: 0, faz: rn() * 6, c: [sec(CEKET), sec(PANT), sec(SAPKA), sec(TEN)], yy: 0, esik: rn(), isik: 0, sayac: Math.floor(rn() * 20) });
  }
  // regulars at the tables
  const M = G.nokta;
  const sabit = [];
  const oturt = (q, n, sk) => {
    const r0 = rn() * 6;
    for (let i = 0; i < n; i += 1) {
      const a = (i / 3) * TAU + r0;
      const c = Math.cos(a);
      const s = Math.sin(a);
      sabit.push({ x: q[0] + c * 0.95, y: q[1], z: q[2] + s * 0.95, ry: Math.atan2(-c, -s), poz: 1, esik: rn(), sk, faz: rn() * 6, c: [sec(CEKET), sec(PANT), sec(SAPKA), sec(TEN)] });
    }
  };
  M.kahveMasa.forEach((q, i) => oturt(q, i === 1 ? 2 : 3, 0));
  for (const q of [[-19.6, 1.35, 34], [-16.6, 1.35, 34.6], [-13.4, 1.35, 34.1]]) oturt(q, 3, 5);
  // stall keepers and shoppers
  for (let i = 0; i < 5; i += 1) {
    const x = 23.2 + i * 3;
    sabit.push({ x, y: 10.52, z: -20.9, ry: 0, poz: 4, esik: 0.1 + rn() * 0.5, sk: 2, faz: rn() * 6, c: [0x5a4a3a, 0x2a2622, sec(SAPKA), sec(TEN)] });
    if (i % 2 === 0) sabit.push({ x: x + 0.5, y: 10.52, z: -17.9, ry: Math.PI + rn() - 0.5, poz: 0, esik: 0.3 + rn() * 0.5, sk: 2, faz: rn() * 6, c: [sec(CEKET), sec(PANT), sec(SAPKA), sec(TEN)] });
  }
  const isikli = (o) => {
    o.isik = isikAt(o.x, o.y, o.z);
    return o;
  };
  sabit.forEach(isikli);

  // children playing football by day
  const cocuk = [];
  for (let i = 0; i < 5; i += 1) cocuk.push({ faz: rn() * 6, a: (i / 5) * TAU, r: 1 + rn() * 2.4, c: [[0xb5473a, 0x3b6f8a, 0xd9a441, 0x5a7a4a, 0xc9c2b0][i], 0x3a3a3a, 0x3a2a20, sec(TEN)] });

  /* ------------------------------------------------------------- vehicles */
  const amt = aracMalzemesi(THREE, u);
  const arac = [0, 1, 2, 3].map((t) => {
    const a = new Suru(THREE, sedan(THREE, t), amt, 8);
    sahne.add(a.mesh);
    return a;
  });
  const tur = ARABA_YOLU;
  const TL = [0];
  for (let i = 1; i < tur.length; i += 1) TL.push(TL[i - 1] + Math.hypot(tur[i][0] - tur[i - 1][0], tur[i][1] - tur[i - 1][1]));
  const kapa = Math.hypot(tur[0][0] - tur[tur.length - 1][0], tur[0][1] - tur[tur.length - 1][1]);
  const TUR = TL[TL.length - 1] + kapa;
  function turda(s0, yan) {
    const s = ((s0 % TUR) + TUR) % TUR;
    let a = 0;
    let b = TL.length - 1;
    if (s >= TL[b]) a = b;
    else
      while (b - a > 1) {
        const m = (a + b) >> 1;
        if (TL[m] <= s) a = m;
        else b = m;
      }
    const p = tur[a];
    const q = tur[(a + 1) % tur.length];
    const uz = a === tur.length - 1 ? kapa : TL[a + 1] - TL[a];
    const f = (s - TL[a]) / (uz || 1);
    const dx = q[0] - p[0];
    const dz = q[1] - p[1];
    const L = Math.hypot(dx, dz) || 1;
    return [ara(p[0], q[0], f) - (dz / L) * yan, ara(p[1], q[1], f) + (dx / L) * yan, Math.atan2(dx, dz)];
  }
  const RENK = [0x9c3b2e, 0xd9cfb8, 0x4f6d7a, 0x6f7f5a, 0xb58a45, 0x2f3338];
  const trafik = [];
  for (let i = 0; i < 10; i += 1) {
    const yon = i % 2 ? 1 : -1;
    trafik.push({ t: [0, 2, 0, 1, 2, 0, 3, 0, 3, 3][i], yon, s: (i / 10) * TUR + rn() * 6, hiz: 0, azami: 4.2 + rn() * 1.8, renk: RENK[i % RENK.length], ry: null, faz: rn() * 6, kademe: [0.1, 0.2, 0.35, 0.3, 0.5, 0.6, 0, 0.8, 0.4, 0.75][i] });
  }

  // headlight and tail-light glow
  const FN = 44;
  const fg = new THREE.BufferGeometry();
  const fp = new Float32Array(FN * 3);
  const fh = new Float32Array(FN * 4);
  const ft = new Float32Array(FN * 4);
  const fpA = new THREE.BufferAttribute(fp, 3);
  const fhA = new THREE.BufferAttribute(fh, 4);
  fpA.setUsage(THREE.DynamicDrawUsage);
  fhA.setUsage(THREE.DynamicDrawUsage);
  fg.setAttribute("position", fpA);
  fg.setAttribute("aHale", fhA);
  fg.setAttribute("aTur", new THREE.BufferAttribute(ft.fill(0).map((_, i) => (i % 4 === 0 ? YOK : 0)), 4));
  const farlar = { geo: fg, nokta: null };

  /* ---------------------------------------------------------------- smoke */
  const DN = 6;
  const dpos = [];
  const dtoh = [];
  for (const d of G.duman)
    for (let i = 0; i < DN; i += 1) {
      dpos.push(d[0], d[1], d[2]);
      dtoh.push(i / DN + rn() * 0.05, 0.7 + rn() * 0.7, rn() * 6, d[3]);
    }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(dpos), 3));
  dg.setAttribute("aD", new THREE.BufferAttribute(new Float32Array(dtoh), 4));
  const dumanM = new THREE.ShaderMaterial({
    uniforms: { ...u, uOlcek: { value: 400 }, uRenk: { value: new THREE.Color(0x8a8590) } },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute vec4 aD; uniform float uT; uniform float uOlcek; uniform float uRuzgar; varying float vA; varying float vS;
      void main(){ float t = fract(uT * .055 * aD.y + aD.x); vec3 p = position; p.y += t * 5.2 * aD.y; p.x += (t * t * 3.4 + sin(uT * .6 + aD.z + t * 4.) * .3 * t) * uRuzgar; p.z += sin(uT * .4 + aD.z * 2.) * .25 * t;
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = (.5 + t * 2.3) * uOlcek / -mv.z; vA = smoothstep(0., .12, t) * pow(1. - t, 1.7) * .34; vS = aD.z; }`,
    fragmentShader: /* glsl */ `
      varying float vA; varying float vS; uniform vec3 uRenk;
      void main(){ vec2 p = gl_PointCoord - .5; float d = length(p) * 2.; float a = smoothstep(1., .1, d) * vA; if (a < .004) discard; gl_FragColor = vec4(uRenk, a);
        #include <colorspace_fragment>
      }`,
  });
  const duman = new THREE.Points(dg, dumanM);
  duman.frustumCulled = false;
  duman.renderOrder = 4;
  sahne.add(duman);

  /* ---------------------------------------------------------------- gulls */
  const mg = new THREE.BufferGeometry();
  {
    const p = [];
    const m = [];
    for (let i = 0; i < 9; i += 1) {
      const t = [-20 + rn() * 44, 7 + rn() * 7, 34 + rn() * 7, 4 + rn() * 7];
      const f = [rn() * 6, (0.16 + rn() * 0.14) * (rn() < 0.5 ? -1 : 1), 0.45 + rn() * 0.25];
      for (const yan of [-1, 1]) for (const v of [[0, 0, 0.35], [yan, 1, -0.1], [0, 0, -0.35]]) {
        p.push(...t.slice(0, 3));
        m.push(v[0], v[1], v[2], t[3], ...f, 0);
      }
    }
    mg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(p), 3));
    const a = new THREE.InterleavedBuffer(new Float32Array(m), 8);
    mg.setAttribute("aK", new THREE.InterleavedBufferAttribute(a, 4, 0));
    mg.setAttribute("aF", new THREE.InterleavedBufferAttribute(a, 4, 4));
  }
  const marti = new THREE.Mesh(
    mg,
    new THREE.ShaderMaterial({
      uniforms: u,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        attribute vec4 aK; attribute vec4 aF; uniform float uT; varying float vR;
        void main(){ float a = uT * aF.y + aF.x; float yon = a + (aF.y > 0. ? 1.5708 : -1.5708) + 1.5708; float c = cos(-yon), s = sin(-yon); float kan = sin(uT * 5.5 + aF.x * 7.) * step(.2, fract(uT * .13 + aF.x)); vec3 v = vec3(aK.x * .85, aK.y * (.12 + .42 * kan), aK.z) * aF.z * 1.7; v = vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
          vec3 p = position + vec3(cos(a) * aK.w, sin(a * 1.7) * .8, sin(a) * aK.w * .6) + v; vR = aK.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: /* glsl */ `varying float vR; uniform float uGece; void main(){ vec3 c = mix(vec3(.92), vec3(.45, .48, .52), vR * .7) * mix(1., .34, uGece); gl_FragColor = vec4(c, 1.); }`,
    }),
  );
  marti.frustumCulled = false;
  sahne.add(marti);

  /* ------------------------------------------------------------ rain, snow */
  const yagis = (kar) => {
    const n = kar ? 620 : 720;
    const p = [];
    const e = [];
    for (let i = 0; i < n; i += 1) {
      const v = [ara(SINIR.x0, SINIR.x1, rn()), rn() * 34, ara(SINIR.z0, SINIR.z1, rn())];
      const h = rn();
      if (kar) {
        p.push(...v);
        e.push(h, 0);
      } else {
        p.push(...v, ...v);
        e.push(h, 0, h, 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(p), 3));
    g.setAttribute("aE", new THREE.BufferAttribute(new Float32Array(e), 2));
    const m = new THREE.ShaderMaterial({
      uniforms: { ...u, uOlcek: { value: 400 }, uGuc: { value: 0 } },
      transparent: true,
      depthWrite: false,
      vertexShader: kar
        ? /* glsl */ `attribute vec2 aE; uniform float uT; uniform float uOlcek; void main(){ vec3 p = position; p.y = mod(p.y - uT * (1.5 + aE.x * 1.3), 34.) - 1.; p.x += sin(uT * .8 + aE.x * 40.) * .9; p.z += cos(uT * .6 + aE.x * 60.) * .7; vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = max(1.5, (.16 + aE.x * .16) * uOlcek / -mv.z); }`
        : /* glsl */ `attribute vec2 aE; uniform float uT; varying float vA; void main(){ vec3 p = position; p.y = mod(p.y - uT * (26. + aE.x * 9.), 34.) - 1.; p.y += aE.y * 1.15; p.x += aE.y * .2; vA = aE.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: kar
        ? /* glsl */ `uniform float uGuc; uniform float uGece; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(mix(.95, .8, uGece)), (1. - d * d) * .85 * uGuc); }`
        : /* glsl */ `uniform float uGuc; varying float vA; void main(){ gl_FragColor = vec4(.72, .8, .92, (.12 + .26 * vA) * uGuc); }`,
    });
    const o = kar ? new THREE.Points(g, m) : new THREE.LineSegments(g, m);
    o.frustumCulled = false;
    o.visible = false;
    o.renderOrder = 6;
    sahne.add(o);
    return o;
  };
  const yagmur = yagis(false);
  const kar = yagis(true);

  /* ------------------------------------------------------------- fireworks */
  const fisekM = fisekMalzemesi(THREE, u);
  const fisek = (() => {
    const KIV = 120;
    const n = PATLAMA * KIV;
    const yon = new Float32Array(n * 3);
    const ek = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 1) {
      const y = 1 - (2 * ((i % KIV) + 0.5)) / KIV;
      const r = Math.sqrt(1 - y * y);
      const v = 10 + rn() * 4.4;
      yon.set([Math.cos(i * 2.39996) * r * v, y * v, Math.sin(i * 2.39996) * r * v], i * 3);
      ek.set([Math.floor(i / KIV), rn(), rn()], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(yon, 3));
    g.setAttribute("aE", new THREE.BufferAttribute(ek, 3));
    const o = new THREE.Points(g, fisekM);
    o.frustumCulled = false;
    o.visible = false;
    o.renderOrder = 7;
    sahne.add(o);
    return o;
  })();
  const FISEK_RENK = [0xffc24a, 0xff5a3c, 0x5fd6c4, 0xffe7b0, 0xff8a3a, 0xc79bff];
  let senlikSon = -1; // scene time after which no new shell goes up
  function patlat(k, t) {
    const q = fisekM.uniforms.uPat.value[k];
    q.set(ara(-40, 40, Math.random()), ara(27, 41, Math.random()), ara(-34, 2, Math.random()), t);
    fisekM.uniforms.uPatR.value[k].setHex(FISEK_RENK[Math.floor(Math.random() * FISEK_RENK.length)]);
  }
  function senlik(sure) {
    const t = u.uT.value;
    if (!sure) {
      senlikSon = -1;
      fisekM.uniforms.uPat.value.forEach((q) => (q.w = -99));
      return;
    }
    if (t > senlikSon) for (let k = 0; k < PATLAMA; k += 1) patlat(k, t + 1.2 + k * 0.52);
    senlikSon = t + sure;
  }

  /* ------------------------------------------------------------- the model */
  const durum = { adamlar: [], rakipler: [], polis: 0, aracim: null, yagmur: 0, kar: 0, renkler: null };
  let renkKirli = true;
  let gorunen = new Map();

  function guncelle(m) {
    Object.assign(durum, m);
    renkKirli = true;
  }

  const HALKA = 2;
  /** Nobody walks or drives through a scene that is being played. */
  const sahnede = (x, z, r = 0) => durum.bos && Math.hypot(x - durum.bos[0], z - durum.bos[1]) < durum.bos[2] + r;
  function adim(dt, t, saat) {
    const gunduz = 1 - u.uGece.value;
    let i = 0;
    let g = 0;
    const gol = (x, y, z, ry, bx, bz, a, renk) => {
      if (g >= N + 24) return;
      golge.yer.set([x, y, z, ry], g * 4);
      golge.boy.set([bx, bz, a, renk || 0], g * 4);
      g += 1;
    };
    const kisi = (o, x, y, z, ry, hiz, poz, c, isik) => {
      if (i >= N) return;
      insan.koy(i, x, y, z, ry, o.faz || 0, hiz, poz, isik);
      insan.boya(i, c[0], c[1], c[2], c[3]);
      i += 1;
    };
    // walkers: fewer at night, in the rain and where the street has gone quiet
    const kalabalik = (0.38 + 0.62 * gunduz) * (1 - 0.5 * durum.yagmur);
    for (const y of yayalar) {
      if (y.dur > 0) y.dur -= dt;
      else {
        y.s += y.yon * y.hiz * dt;
        if (y.s < 0.5 || y.s > y.y.uz - 0.5) {
          y.yon *= -1;
          y.s = kis(y.s, 0.5, y.y.uz - 0.5);
        }
        if (Math.random() < dt * 0.03) y.dur = 1.5 + Math.random() * 4;
      }
      const q = yolda(y.y, y.s, y.yan);
      const sk = bolgeHizli(q[0], q[1]);
      const can = sokakV[sk].x;
      if (y.esik > kalabalik * (0.35 + 0.75 * can) || sahnede(q[0], q[1])) continue;
      const yy = zeminHizli(q[0], q[1]) + 0.2;
      y.yy = y.yy ? ara(y.yy, yy, Math.min(1, dt * 8)) : yy;
      y.sayac += 1;
      if (y.sayac % 16 === 0) y.isik = isikAt(q[0], y.yy, q[1]);
      const ry = y.yon > 0 ? q[2] : q[2] + Math.PI;
      kisi(y, q[0], y.yy, q[1], ry, y.dur > 0 ? 0 : 0.75, 0, y.c, y.isik);
      gol(q[0], y.yy + 0.03, q[1], 0, 0.36, 0.36, 0.42);
    }
    for (const o of sabit) {
      const can = sokakV[o.sk].x * (o.sk === 2 ? 0.15 + gunduz * 0.95 : 0.55 + 0.45 * u.uGece.value) * (1 - 0.7 * durum.yagmur);
      if (o.esik > can || sahnede(o.x, o.z, -4)) continue;
      kisi(o, o.x, o.y, o.z, o.ry, 0, o.poz, o.c, o.isik);
      gol(o.x, o.y + 0.03, o.z, 0, 0.42, 0.42, 0.42);
    }
    if (gunduz > 0.45 && durum.yagmur < 0.3) {
      const A = M.arsa;
      cocuk.forEach((o, k) => {
        const a = o.a + t * 0.7;
        const x = A[0] + Math.cos(a) * (2.4 + Math.sin(t * 0.9 + k) * 1.6);
        const z = A[2] + Math.sin(a * 1.3) * 1.5;
        const dx = -Math.sin(a);
        const dz = Math.cos(a * 1.3);
        kisi(o, x, A[1] + 0.05, z, Math.atan2(dx, dz), 1.25, 0, o.c, -0.02);
        gol(x, A[1] + 0.08, z, 0, 0.28, 0.28, 0.36);
      });
    }
    // named people: your men in gold, theirs in their own colour
    const yeni = new Map();
    for (const o of [...durum.adamlar, ...durum.rakipler]) {
      const e = gorunen.get(o.id) || { x: o.x, z: o.z, ry: o.ry || 0, hiz: 0, faz: rn() * 6 };
      const dx = o.x - e.x;
      const dz = o.z - e.z;
      const d = Math.hypot(dx, dz);
      const v = o.kos ? 4.2 : 1.7;
      if (d > 26) {
        e.x = o.x;
        e.z = o.z;
        e.hiz = 0;
      } else if (d > 0.06) {
        const k = Math.min(1, (v * dt) / d);
        e.x += dx * k;
        e.z += dz * k;
        e.hiz = o.kos ? 1.5 : 0.85;
        const h = Math.atan2(dx, dz);
        e.ry += Math.atan2(Math.sin(h - e.ry), Math.cos(h - e.ry)) * Math.min(1, dt * 9);
      } else {
        e.hiz = 0;
        const h = o.ry || 0;
        e.ry += Math.atan2(Math.sin(h - e.ry), Math.cos(h - e.ry)) * Math.min(1, dt * 6);
      }
      const yy = o.y == null ? zeminHizli(e.x, e.z) + (o.dy == null ? 0.18 : o.dy) : o.y;
      e.y = e.y == null ? yy : ara(e.y, yy, Math.min(1, dt * 8));
      e.sayac = (e.sayac || 0) + 1;
      if (e.isik == null || e.sayac % 18 === 0) e.isik = isikAt(e.x, e.y, e.z);
      yeni.set(o.id, e);
      if (o.gizli) continue;
      kisi(e, e.x, e.y, e.z, e.ry, e.hiz, e.hiz > 0 ? 0 : o.poz || 0, o.c, Math.max(0.1, e.isik));
      gol(e.x, e.y + 0.05, e.z, 0, 0.66, 0.66, HALKA, o.halka);
      gol(e.x, e.y + 0.03, e.z, 0, 0.36, 0.36, 0.42);
    }
    gorunen = yeni;
    // the officer at the station door
    if (M.karakol) {
      const o = { faz: 1 };
      kisi(o, M.karakol[0] + 2.2, M.karakol[1] + 0.14, M.karakol[2] - 0.4, 0.2, 0, 4, [0x26364a, 0x1d2733, 0x1a2430, 0xd3a079], 0.5);
      gol(M.karakol[0] + 2.2, M.karakol[1] + 0.17, M.karakol[2] - 0.4, 0, 0.36, 0.36, 0.42);
    }
    insan.bitir(i, true);

    // traffic
    const say = [0, 0, 0, 0];
    let f = 0;
    const far = (x, y, z, r, gg, b, boy) => {
      if (f >= FN) return;
      fp.set([x, y, z], f * 3);
      fh.set([r, gg, b, boy], f * 4);
      f += 1;
    };
    const ciz = (o, x, y, z, ry, hiz, isikli_) => {
      const a = arac[o.t];
      const n = say[o.t];
      if (n >= a.n) return;
      a.koy(n, x, y, z, ry, o.faz || 0, hiz, 0, isikAt(x, y, z) * 0.8);
      a.boya(n, o.t === 2 ? 0xd9a21e : o.t === 3 ? 0xdfe3e4 : o.renk, 0xf2d13a, 0, 0);
      say[o.t] += 1;
      const uz = o.t === 1 ? 2.6 : 2.1;
      gol(x, y + 0.02, z, ry, o.t === 1 ? 1.35 : 1.15, uz + 0.5, 0.5);
      if (!isikli_ || u.uGece.value < 0.25) return;
      const c = Math.cos(ry);
      const s = Math.sin(ry);
      for (const k of [-0.6, 0.6]) {
        far(x + s * (uz + 0.1) + c * k, y + 0.7, z + c * (uz + 0.1) - s * k, 1, 0.85, 0.55, 1.7);
        far(x - s * (uz + 0.1) + c * k, y + 0.7, z - c * (uz + 0.1) - s * k, 1, 0.08, 0.04, 0.8);
      }
    };
    const yogun = 0.45 + 0.55 * gunduz;
    for (const o of trafik) {
      if (o.t === 3 ? o.kademe >= durum.polis : o.kademe > yogun) continue;
      let on = 1e9;
      for (const b of trafik) {
        if (b === o || b.yon !== o.yon || (b.t === 3 ? b.kademe >= durum.polis : b.kademe > yogun)) continue;
        const d = (((b.s - o.s) * o.yon) % TUR + TUR) % TUR;
        if (d < on) on = d;
      }
      const hedef = on < 7 ? 0 : on < 14 ? o.azami * 0.5 : o.azami * (o.t === 3 ? 0.72 : 1);
      o.hiz += (hedef - o.hiz) * Math.min(1, dt * 1.6);
      o.s += o.hiz * o.yon * dt;
      const q = turda(o.s, o.yon > 0 ? 1.25 : -1.25);
      const h = o.yon > 0 ? q[2] : q[2] + Math.PI;
      o.ry = o.ry == null ? h : o.ry + Math.atan2(Math.sin(h - o.ry), Math.cos(h - o.ry)) * Math.min(1, dt * 5);
      if (sahnede(q[0], q[1], 6)) continue;
      const yy = zeminHizli(q[0], q[1]) + 0.08;
      o.yy = o.yy == null ? yy : ara(o.yy, yy, Math.min(1, dt * 7));
      ciz(o, q[0], o.yy, q[1], o.ry, o.hiz > 0.3 ? 1 : 0, true);
    }
    for (const o of durum.duranAraclar || []) ciz(o, o.x, o.y == null ? zeminHizli(o.x, o.z) + 0.08 : o.y, o.z, o.ry, 0, !!o.far);
    arac.forEach((a, k) => a.bitir(say[k], true));
    for (let k = f; k < FN; k += 1) fh[k * 4 + 3] = 0;
    fpA.needsUpdate = true;
    fhA.needsUpdate = true;
    golge.g.instanceCount = g;
    golge.a.needsUpdate = true;
    golge.b.needsUpdate = true;

    fisek.visible = false;
    fisekM.uniforms.uPat.value.forEach((q, k) => {
      if (t > q.w + 2.8 && t < senlikSon) patlat(k, t + 1.1 + Math.random() * 1.1);
      if (t < q.w + 2.8) fisek.visible = true;
    });
    marti.visible = u.uGece.value < 0.8 && durum.yagmur < 0.4 && !durum.bos;
    yagmur.visible = durum.yagmur > 0.02;
    kar.visible = durum.kar > 0.02;
    yagmur.material.uniforms.uGuc.value = durum.yagmur;
    kar.material.uniforms.uGuc.value = durum.kar;
    renkKirli = false;
    return i;
  }
  const bk = new Map();
  function bolgeHizli(x, z) {
    const k = `${Math.round(x / 2)},${Math.round(z / 2)}`;
    let v = bk.get(k);
    if (v == null) {
      v = bolge(x, z).i;
      bk.set(k, v);
    }
    return v;
  }
  function olcek(v) {
    dumanM.uniforms.uOlcek.value = v;
    kar.material.uniforms.uOlcek.value = v;
    fisekM.uniforms.uOlcek.value = v;
  }
  return { oturanlar: sabit, guncelle, adim, olcek, senlik, farlar, dumanM, yer: (id) => gorunen.get(id), kirli: () => renkKirli, isikAt, TUR, SOKAKLAR };
}
