/**
 * What the window shows: the player's own city as a painted backdrop.
 * One plane, one shader: sky, silhouettes, lit windows, clouds, a ferry, rain and snow.
 */
import { canvas } from "./doku.js";
import { seeded } from "./yapi.js";

const W = 1024, H = 640, HORIZON = 0.56;
const dome = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, r * 0.86, 0, Math.PI, 0); g.fill(); g.fillRect(x - r * 1.06, y - 1, r * 2.12, r * 0.62); g.fillRect(x - 1.5, y - r * 1.12, 3, r * 0.3); };
const minaret = (g, x, y, h, w, c) => { g.fillStyle = c; g.fillRect(x - w / 2, y - h, w, h); g.fillRect(x - w, y - h * 0.72, w * 2, 4); g.fillRect(x - w, y - h * 0.46, w * 2, 4); g.beginPath(); g.moveTo(x - w * 0.8, y - h); g.lineTo(x, y - h - w * 4.6); g.lineTo(x + w * 0.8, y - h); g.fill(); };
function hills(g, y, amp, c, seed) { const r = seeded(seed), a = r() * 9, b = r() * 9; g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 12) g.lineTo(x, y - amp * (0.5 + 0.32 * Math.sin(x / 130 + a) + 0.18 * Math.sin(x / 47 + b))); g.lineTo(W, H); g.fill(); }
/** Rows of apartment blocks; their windows also go to the night layer. */
function houses(g, n, y0, seed, { roof = true, modern = 0, tones }) {
  const r = seeded(seed);
  for (let x = -20; x < W + 20;) {
    const w = 44 + r() * 46, tall = r() < modern, h = tall ? 120 + r() * 120 : 46 + r() * 54, y = y0 - h + (r() - 0.5) * 16, c = tones[Math.floor(r() * tones.length)];
    g.fillStyle = tall ? ["#9fb4c0", "#8ea6b5", "#b9c6cc"][Math.floor(r() * 3)] : c; g.fillRect(x, y, w - 3, H - y);
    g.fillStyle = "rgba(0,0,0,.09)"; g.fillRect(x + w * 0.66, y, w * 0.34 - 3, H - y);
    if (roof && !tall) { g.fillStyle = ["#b0492f", "#a8533a", "#bf5b3a"][Math.floor(r() * 3)]; g.beginPath(); g.moveTo(x - 3, y + 1); g.lineTo(x + w * 0.2, y - 13); g.lineTo(x + w * 0.8, y - 13); g.lineTo(x + w, y + 1); g.fill(); }
    else { g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(x + w * 0.3, y - 8, 9, 8); g.fillRect(x + w * 0.62, y - 12, 2, 12); }
    for (let yy = y + 12; yy < H - 10; yy += 21) for (let xx = x + 8; xx < x + w - 13; xx += 15) {
      g.fillStyle = "rgba(38,52,66,.62)"; g.fillRect(xx, yy, 8, 11);
      if (r() < 0.42) { n.fillStyle = ["#ffd58a", "#ffc067", "#fff0c4", "#bfe0ff"][Math.floor(r() * 4)]; n.fillRect(xx, yy, 8, 11); }
      if (r() < 0.16) { g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(xx - 2, yy + 13, 12, 4); }
    }
    x += w;
  }
}
const trees = (g, y, seed, tones, k = 26) => { const r = seeded(seed); for (let i = 0; i < k; i++) { const x = r() * W, s = 12 + r() * 17; g.fillStyle = tones[Math.floor(r() * tones.length)]; g.beginPath(); g.ellipse(x, y + r() * 26, s, s * 0.86, 0, 0, 7); g.fill(); } };
const LEAF = { ilkbahar: ["#7fae5a", "#e59ab8", "#94bf6b"], yaz: ["#4f8a4a", "#5f9a55", "#3f7a45"], sonbahar: ["#c58a3a", "#a8622f", "#8f8f45"], kis: ["#6f6a5c", "#7c7768", "#5f6f5c"] };
const TONE = { "80": ["#d9c3a0", "#c9a98a", "#dccfb4", "#b9a58c", "#c7b299"], yeni: ["#ead9bd", "#e3c3a3", "#efe6d6", "#d6b08f", "#cfd3cd", "#e2a98a"] };

function paint(city, donem, season) {
  const tones = donem === "80" || donem === "90" ? TONE["80"] : TONE.yeni, modern = { 80: 0.02, 90: 0.07, "00": 0.12, 10: 0.2, 20: 0.26 }[donem] ?? 0.2;
  const night = document.createElement("canvas"); night.width = W; night.height = H;
  const n = night.getContext("2d"), y = H * HORIZON, stone = "#8c97a0", far = "#a7b4bb";
  const day = canvas(W, H, (g) => {
    g.clearRect(0, 0, W, H);
    if (city === "istanbul") {
      hills(g, y + 6, 46, far, 4); hills(g, y + 10, 22, "#97a8a6", 9);
      // Old city on its hill: domes and six thin towers.
      dome(g, 330, y - 34, 46, stone); dome(g, 282, y - 20, 26, stone); dome(g, 378, y - 20, 26, stone); g.fillStyle = stone; g.fillRect(238, y - 24, 184, 40);
      for (const [x, h] of [[228, 104], [262, 122], [398, 122], [432, 104]]) minaret(g, x, y + 10, h, 7, stone);
      dome(g, 600, y - 16, 28, "#99a4aa"); for (const x of [556, 644]) minaret(g, x, y + 10, 82, 6, "#99a4aa");
      if (modern > 0.05) { // The strait bridge
        g.strokeStyle = "#8d99a3"; g.lineWidth = 4; for (const x of [772, 936]) { g.fillStyle = "#8d99a3"; g.fillRect(x - 5, y - 96, 4, 102); g.fillRect(x + 4, y - 96, 4, 102); g.fillRect(x - 5, y - 70, 13, 4); }
        g.fillRect(690, y - 26, 334, 6); g.lineWidth = 2.4; g.beginPath(); g.moveTo(690, y - 24); g.quadraticCurveTo(740, y - 40, 772, y - 94); g.quadraticCurveTo(854, y - 2, 936, y - 94); g.quadraticCurveTo(980, y - 40, 1024, y - 30); g.stroke();
        for (let x = 780; x < 936; x += 13) { const t = (x - 772) / 164, cy = y - 94 + 4 * 46 * t * (1 - t); g.lineWidth = 1; g.beginPath(); g.moveTo(x, cy); g.lineTo(x, y - 26); g.stroke(); }
        for (let x = 696; x < 1020; x += 22) { n.fillStyle = "#ffcf7a"; n.fillRect(x, y - 31, 4, 4); }
      }
      g.fillStyle = "#c9b9a2"; g.fillRect(486, y - 66, 26, 76); g.beginPath(); g.moveTo(480, y - 66); g.lineTo(499, y - 104); g.lineTo(518, y - 66); g.fill();
      for (let i = 0; i < 60; i++) { n.fillStyle = "#ffd58a"; n.fillRect((i * 83) % W, y - 4 - ((i * 37) % 22), 3, 3); }
    } else if (city === "izmir") {
      hills(g, y + 4, 92, far, 14); hills(g, y + 8, 48, "#9aa99b", 5);
      for (let i = 0; i < 150; i++) { const x = (i * 137) % W, q = y - 4 - ((i * 53) % 34); g.fillStyle = ["#e6d3b3", "#d9b79a", "#efe6d6"][i % 3]; g.fillRect(x, q, 10, 9); if (i % 3) { n.fillStyle = "#ffd58a"; n.fillRect(x + 3, q + 3, 3, 3); } }
      // Clock tower on the waterfront
      g.fillStyle = "#efe3cc"; g.fillRect(516, y - 62, 24, 70); g.fillRect(508, y - 26, 40, 34); g.fillStyle = "#c8b58f"; g.fillRect(510, y - 68, 36, 7); g.beginPath(); g.ellipse(528, y - 68, 13, 16, 0, Math.PI, 0); g.fill(); g.fillStyle = "#4a4036"; g.beginPath(); g.arc(528, y - 48, 7, 0, 7); g.fill();
      for (const x of [120, 210, 640, 720, 820, 930]) { g.fillStyle = "#8a6f52"; g.fillRect(x, y - 40, 5, 46); g.fillStyle = "#5d8a55"; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(x + 2 + Math.cos(k * 0.9) * 13, y - 42 + Math.sin(k * 0.9) * 7, 13, 4, k * 0.9, 0, 7); g.fill(); } }
    } else {
      hills(g, y + 20, 96, "#b3b6a8", 21); hills(g, y + 26, 54, "#a3a690", 8);
      dome(g, 300, y - 44, 44, "#c9cbc8"); g.fillStyle = "#c9cbc8"; g.fillRect(236, y - 40, 128, 70); for (const x of [232, 368]) { minaret(g, x, y + 26, 150, 8, "#c9cbc8"); minaret(g, x + (x < 300 ? 24 : -24), y + 26, 138, 8, "#c9cbc8"); }
      g.fillStyle = "#d8d3c6"; g.fillRect(764, y - 118, 15, 150); g.beginPath(); g.ellipse(771, y - 118, 38, 13, 0, 0, 7); g.fill(); g.fillStyle = "#a9b3b8"; g.fillRect(742, y - 128, 59, 9); n.fillStyle = "#ffd58a"; for (let i = 0; i < 6; i++) n.fillRect(744 + i * 10, y - 125, 5, 4);
      houses(g, n, y + 52, 61, { roof: true, modern: modern * 0.6, tones });
    }
    trees(g, H * 0.75, 12, LEAF[season]); houses(g, n, H * 0.88, 33, { modern, tones, roof: true }); trees(g, H * 0.93, 5, LEAF[season], 18);
    if (season === "kis" && city === "ankara") { g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over"; }
  });
  // The night layer hides behind nothing: windows belong to the houses in front.
  return { day, night };
}

const VERT = "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
const FRAG = `
uniform sampler2D uDay,uNightMap;uniform float uNight,uTime,uGrey,uRain,uSnow,uPower,uSea;uniform vec3 uTint,uTop,uLow,uWater;varying vec2 vUv;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.55+n(p*2.1+3.)*.28+n(p*4.3+7.)*.17;}
void main(){
  vec2 u=vUv;float hor=1.-${HORIZON.toFixed(2)};
  vec3 c=mix(uLow,uTop,smoothstep(hor,1.,u.y));
  float cl=smoothstep(.5-.22*uGrey,.86,fbm(vec2(u.x*3.2-uTime*.012,u.y*7.)));c=mix(c,mix(vec3(1.),vec3(.62,.67,.72),uGrey)*mix(vec3(1.),uTint,.7),cl*.78*step(hor,u.y)*(1.-uNight*.8));
  if(uNight>.4&&u.y>hor){vec2 s=floor(u*vec2(150.,96.));float k=h(s);c+=step(.993,k)*(uNight-.4)*1.4*(.6+.4*sin(uTime*2.+k*90.))*(1.-uGrey);}
  if(u.y<hor&&uSea>.5){float w=n(vec2(u.x*46.,u.y*170.-uTime*.7));c=mix(uWater,uWater*1.5+.08,smoothstep(.62,.95,w)*.5);
    float fx=fract(uTime*.0065)*1.4-.2,fy=hor-.055;vec2 q=(u-vec2(fx,fy))*vec2(1.,1.6);
    float hull=step(abs(q.x),.045-.02*clamp(-q.y*50.,0.,1.))*step(-.012,q.y)*step(q.y,.004),deck=step(abs(q.x+.004),.033)*step(.004,q.y)*step(q.y,.019),fun=step(abs(q.x+.006),.005)*step(.019,q.y)*step(q.y,.036);
    c=mix(c,vec3(.13,.16,.2),hull);c=mix(c,vec3(.95,.93,.88),deck);c=mix(c,vec3(.86,.62,.16),fun);
    c=mix(c,vec3(1.,.82,.5),deck*uNight*step(.5,fract(q.x*120.)));}
  vec4 d=texture2D(uDay,u);vec3 dc=d.rgb;c=mix(c,dc*mix(vec3(1.),uTint,.5),d.a);c*=mix(vec3(1.),uTint,.35);
  c=mix(c,c*vec3(.2,.26,.44)+vec3(.012,.02,.05),uNight);
  vec4 l=texture2D(uNightMap,u);c+=l.rgb*l.a*uNight*1.15;
  if(uRain>.01){float a=n(vec2(u.x*150.+u.y*26.,u.y*9.+uTime*7.5));c=mix(c,c*.86+.07,uRain*.6);c+=smoothstep(.78,.98,a)*.2*uRain;}
  if(uSnow>.01){float s=0.;for(int i=0;i<3;i++){float f=float(i);vec2 p=u*vec2(26.+f*13.,18.+f*9.)+vec2(sin(uTime*.5+f)*.6,uTime*(1.1+f*.42));vec2 g=floor(p);vec2 o=vec2(h(g),h(g+4.))*.6+.2;s+=smoothstep(.13,.04,length(fract(p)-o))*step(.45,h(g+9.));}c=mix(c,vec3(.93,.96,1.)*(1.-uNight*.45),min(1.,s)*uSnow*.92);c=mix(c,vec3(.86,.9,.95)*(1.-uNight*.6),uSnow*.16);}
  gl_FragColor=vec4(c*uPower,1.);
  #include <colorspace_fragment>
}`;
export function createManzara(T) {
  const U = { uDay: { value: null }, uNightMap: { value: null }, uNight: { value: 0 }, uTime: { value: 20 }, uGrey: { value: 0 }, uRain: { value: 0 }, uSnow: { value: 0 }, uPower: { value: 1 }, uSea: { value: 1 }, uTint: { value: new T.Color(0xffffff) }, uTop: { value: new T.Color() }, uLow: { value: new T.Color() }, uWater: { value: new T.Color() } };
  const mesh = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG }));
  let key = "";
  return {
    mesh, U,
    set({ city, donem, season, weather }) {
      const next = `${city}|${donem}|${season}`;
      if (next !== key) {
        key = next; const { day, night } = paint(city, donem, season);
        for (const [slot, c] of [["uDay", day], ["uNightMap", night]]) { U[slot].value?.dispose(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; U[slot].value = t; }
      }
      U.uSea.value = city === "ankara" ? 0 : 1; U.uGrey.value = weather === "acik" ? 0.08 : weather === "bulut" ? 0.7 : 0.92; U.uRain.value = weather === "yagmur" ? 1 : 0; U.uSnow.value = weather === "kar" ? 1 : 0;
      U.uTop.value.set(weather === "acik" ? (season === "kis" ? 0x8fb8d6 : 0x5fa3d6) : 0x9fb0bd); U.uLow.value.set(weather === "acik" ? 0xdbeaf0 : 0xcfd8dd); U.uWater.value.set(city === "izmir" ? 0x2f86a6 : 0x34789a);
    },
    light(l) { U.uNight.value = l.night; U.uTint.value.set(l.view); U.uPower.value = l.vi; },
    dispose() { for (const s of ["uDay", "uNightMap"]) U[s].value?.dispose(); mesh.geometry.dispose(); mesh.material.dispose(); },
  };
}
