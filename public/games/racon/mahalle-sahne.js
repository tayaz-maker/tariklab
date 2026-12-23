// Racon Manager · yaşayan mahalle: sahne, kamera ve çizim döngüsü.
//
// Presentation only. The scene is told what to show through guncelle(model) and
// never reads or writes the save. It draws nothing while hidden, slows down when
// nothing moves, lowers its own resolution on slow devices, and any failure
// (no WebGL, lost context) hands over to the plain map in map-view.js.

import { mahalleKur, SOKAKLAR, YOK, MERKEZ, HEDEF, kiyi, zemin, SINIR, zar } from "./mahalle-yapi.js";
import { yapiMalzemesi, haleMalzemesi, suMalzemesi, tabelaMalzemesi, isikAni } from "./mahalle-malzeme.js";

const kis = (v, a, b) => Math.max(a, Math.min(b, v));
const ara = (a, b, t) => a + (b - a) * t;
const yumusat = (a, b, hiz, dt) => ara(a, b, 1 - Math.exp(-hiz * dt));

export const BOS_RENK = 0x9d9484;

/** Text atlas for every sign board. Returns the canvas and one uv box per sign. */
export function tabelaAtlasi(belge, tabelalar, { lakap = "", genislik = 2048 } = {}) {
  const c = belge.createElement("canvas");
  const satirH = 104;
  const kutular = [];
  let x = 4;
  let y = 4;
  for (const t of tabelalar) {
    const w0 = Math.hypot(t.q[1][0] - t.q[0][0], t.q[1][1] - t.q[0][1], t.q[1][2] - t.q[0][2]);
    const h0 = Math.hypot(t.q[3][0] - t.q[0][0], t.q[3][1] - t.q[0][1], t.q[3][2] - t.q[0][2]);
    const w = Math.min(genislik - 12, Math.round((w0 / h0) * satirH));
    if (x + w + 8 > genislik) {
      x = 4;
      y += satirH + 8;
    }
    kutular.push({ x, y, w, h: satirH });
    x += w + 8;
  }
  const yukseklik = 2 ** Math.ceil(Math.log2(y + satirH + 8));
  c.width = genislik;
  c.height = yukseklik;
  const g = c.getContext("2d");
  const css = (h) => `#${h.toString(16).padStart(6, "0")}`;
  const YAZI = '"Racon Afis", "League Gothic", "Arial Narrow", Impact, sans-serif';
  tabelalar.forEach((t, i) => {
    const k = kutular[i];
    const yazi = t.kimlik === "kahve" && lakap ? lakap.toLocaleUpperCase("tr-TR") : t.yazi;
    g.save();
    g.translate(k.x, k.y);
    g.fillStyle = css(t.fon);
    g.fillRect(-2, -2, k.w + 4, k.h + 4);
    const acik = ((t.fon >> 16) & 255) > 150;
    const neonRenk = { 1: "#ff5a3c", 2: "#ff5fa8", 3: "#dfe9ff", 4: "#4fd8d0" }[t.neon];
    if (!t.neon) {
      const gr = g.createLinearGradient(0, 0, 0, k.h);
      gr.addColorStop(0, "rgba(255,255,255,.10)");
      gr.addColorStop(1, "rgba(0,0,0,.22)");
      g.fillStyle = gr;
      g.fillRect(0, 0, k.w, k.h);
      g.strokeStyle = acik ? "rgba(90,30,20,.8)" : "rgba(232,206,150,.75)";
      g.lineWidth = 4;
      g.strokeRect(8, 8, k.w - 16, k.h - 16);
    }
    let boy = k.h * 0.74;
    g.textAlign = "center";
    g.textBaseline = "middle";
    const sigdir = () => {
      g.font = `400 ${boy}px ${YAZI}`;
      if ("letterSpacing" in g) g.letterSpacing = `${Math.round(boy * 0.05)}px`;
      return g.measureText(yazi).width;
    };
    while (sigdir() > k.w - 34 && boy > 20) boy -= 2;
    if (t.neon) {
      g.shadowColor = neonRenk;
      g.shadowBlur = 18;
      g.fillStyle = neonRenk;
      g.fillText(yazi, k.w / 2, k.h * 0.54);
      g.fillText(yazi, k.w / 2, k.h * 0.54);
      g.shadowBlur = 0;
      g.fillStyle = "rgba(255,255,255,.78)";
      g.globalAlpha = 0.55;
      g.fillText(yazi, k.w / 2, k.h * 0.54);
      g.globalAlpha = 1;
      if (t.neon === 2)
        for (let a = 0; a < k.w; a += 20) {
          g.fillStyle = a % 40 ? "#ffd98a" : "#fff3d0";
          for (const yy of [7, k.h - 7]) {
            g.beginPath();
            g.arc(a + 10, yy, 4.4, 0, 7);
            g.fill();
          }
        }
    } else {
      g.fillStyle = "rgba(0,0,0,.45)";
      if (!acik) g.fillText(yazi, k.w / 2 + 3, k.h * 0.54 + 4);
      g.fillStyle = acik ? "#6b1d16" : "#f1ddb0";
      g.fillText(yazi, k.w / 2, k.h * 0.54);
    }
    g.restore();
  });
  return { tuval: c, kutular };
}

export function sahneKur({ THREE, kap, yaziYukle, kalite = {}, G = mahalleKur() }) {
  const at = new Set();
  const el = document.createElement("div");
  el.className = "mh-sahne";
  kap.appendChild(el);
  const ciz = new THREE.WebGLRenderer({ antialias: kalite.kenar !== false, alpha: true, powerPreference: "high-performance", stencil: false });
  ciz.outputColorSpace = THREE.SRGBColorSpace;
  ciz.toneMapping = THREE.ACESFilmicToneMapping;
  ciz.shadowMap.enabled = kalite.golge !== false;
  ciz.shadowMap.type = THREE.PCFShadowMap;
  ciz.shadowMap.autoUpdate = false;
  ciz.setClearColor(0x000000, 0);
  const tuval = ciz.domElement;
  tuval.className = "mh-tuval";
  tuval.setAttribute("aria-hidden", "true");
  tuval.style.cssText = "display:block;width:100%;height:100%";
  el.appendChild(tuval);

  const sahne = new THREE.Scene();
  const kamera = new THREE.PerspectiveCamera(26, 1, 4, 1500);

  const sahipR = Array.from({ length: 7 }, () => new THREE.Color(BOS_RENK));
  const sokakV = Array.from({ length: 7 }, () => new THREE.Vector4(1, 0, 0, 0));
  const u = {
    uT: { value: 0 },
    uGece: { value: 1 },
    uKar: { value: 0 },
    uIslak: { value: 0 },
    uFener: { value: 1 },
    uRuzgar: { value: 1 },
    uOdak: { value: 0 },
    uSecili: { value: 0 },
    uBoya: { value: 0.6 },
    uSahip: { value: sahipR },
    uSokak: { value: sokakV },
    uKes: { value: new THREE.Vector4() },
    uKesY: { value: -99 },
    uKesB: { value: new THREE.Vector2(0.1, 7) },
  };

  // the model itself
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(G.pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(G.nor, 4, true));
  geo.setAttribute("aRenk", new THREE.BufferAttribute(G.renk, 4, true));
  geo.setAttribute("aUv", new THREE.BufferAttribute(G.uv, 2));
  geo.setAttribute("aBilgi", new THREE.BufferAttribute(G.bilgi, 4, false));
  geo.setAttribute("aFener", new THREE.BufferAttribute(G.fener, 4, true));
  geo.setIndex(new THREE.BufferAttribute(G.idx, 1));
  geo.computeBoundingSphere();
  const yapi = new THREE.Mesh(geo, yapiMalzemesi(THREE, u));
  yapi.castShadow = true;
  yapi.receiveShadow = true;
  yapi.frustumCulled = false;
  sahne.add(yapi);

  // halos
  const hg = new THREE.BufferGeometry();
  hg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(G.hale.flatMap((h) => [h.x, h.y, h.z])), 3));
  hg.setAttribute("aHale", new THREE.BufferAttribute(new Float32Array(G.hale.flatMap((h) => [...h.renk, h.boy])), 4));
  hg.setAttribute("aTur", new THREE.BufferAttribute(new Float32Array(G.hale.flatMap((h, i) => [h.sokak, h.tur, i * 7.3, 0])), 4));
  const hale = new THREE.Points(hg, haleMalzemesi(THREE, u));
  hale.frustumCulled = false;
  hale.renderOrder = 5;
  sahne.add(hale);

  // water
  const kiyiLambalari = G.isik
    .filter((l) => l.z > kiyi(l.x) - 9 && l.z < 45)
    .sort((a, b) => b.guc * b.r - a.guc * a.r)
    .slice(0, 14)
    .map((l) => ({ x: l.x, z: kiyi(l.x), c: l.renk }));
  const sg = new THREE.PlaneGeometry(SINIR.x1 - SINIR.x0 - 0.02, 28, 1, 1);
  sg.rotateX(-Math.PI / 2);
  sg.translate(0, 0, SINIR.z1 - 14 - 0.01);
  const su = new THREE.Mesh(sg, suMalzemesi(THREE, u, kiyiLambalari));
  su.position.y = -0.02;
  sahne.add(su);

  // signs
  const tg = new THREE.BufferGeometry();
  {
    const p = [];
    const n = [];
    const t = [];
    const ix = [];
    G.tabela.forEach((s, i) => {
      const a = s.q[0];
      const b = s.q[1];
      const d = s.q[3];
      const U = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const V = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      const N = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
      const L = Math.hypot(...N) || 1;
      for (const v of s.q) {
        p.push(v[0] + (N[0] / L) * 0.03, v[1], v[2] + (N[2] / L) * 0.03);
        n.push(N[0] / L, N[1] / L, N[2] / L);
        t.push(s.sokak, s.neon, i * 3.7, 0);
      }
      ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    });
    tg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(p), 3));
    tg.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n), 3));
    tg.setAttribute("aTur", new THREE.BufferAttribute(new Float32Array(t), 4));
    tg.setAttribute("aUv", new THREE.BufferAttribute(new Float32Array(G.tabela.length * 8), 2));
    tg.setIndex(ix);
  }
  const doku = new THREE.CanvasTexture(document.createElement("canvas"));
  doku.colorSpace = THREE.SRGBColorSpace;
  doku.anisotropy = 4;
  const tabela = new THREE.Mesh(tg, tabelaMalzemesi(THREE, u, doku));
  tabela.frustumCulled = false;
  sahne.add(tabela);
  let tabelaAd = null;
  function tabelaYaz(lakap) {
    if (tabelaAd === lakap) return;
    tabelaAd = lakap;
    const { tuval: c, kutular } = tabelaAtlasi(document, G.tabela, { lakap });
    doku.image = c;
    doku.dispose();
    doku.needsUpdate = true;
    const a = tg.getAttribute("aUv");
    kutular.forEach((k, i) => {
      const x0 = k.x / c.width;
      const x1 = (k.x + k.w) / c.width;
      const y1 = 1 - k.y / c.height;
      const y0 = 1 - (k.y + k.h) / c.height;
      a.array.set([x0, y0, x1, y0, x1, y1, x0, y1], i * 8);
    });
    a.needsUpdate = true;
  }

  // light
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
  sahne.add(hemi);
  const gunes = new THREE.DirectionalLight(0xffffff, 1);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(kalite.golgeBoy || 2048, kalite.golgeBoy || 2048);
  gunes.shadow.camera.left = -78;
  gunes.shadow.camera.right = 78;
  gunes.shadow.camera.top = 62;
  gunes.shadow.camera.bottom = -62;
  gunes.shadow.camera.near = 20;
  gunes.shadow.camera.far = 260;
  gunes.shadow.bias = -0.0009;
  gunes.shadow.normalBias = 0.12;
  gunes.shadow.radius = 2.4;
  sahne.add(gunes, gunes.target);

  let W = 1;
  let H = 1;
  /* ------------------------------------------------------------- camera rig */
  const rig = {
    hedef: new THREE.Vector3(1, 3, 1),
    hx: new THREE.Vector3(1, 3, 1),
    yaw: 0.14,
    hyaw: 0.14,
    egim: 0.66,
    hegim: 0.66,
    uzak: 230,
    huzak: 230,
    fov: 26,
    ox: 0,
    oy: 0,
  };
  /** Distance at which the whole slab fits a w×h window cut out of a canvas H tall. */
  function genelHesap(w, h, H0) {
    const t = Math.tan((rig.fov * Math.PI) / 360);
    return Math.max(136 / 2 / (t * (w / H0)) + 26, 66 / 2 / (t * (h / H0)) + 26);
  }
  function kameraKoy() {
    const c = Math.cos(rig.egim);
    kamera.position.set(rig.hedef.x + Math.sin(rig.yaw) * c * rig.uzak, rig.hedef.y + Math.sin(rig.egim) * rig.uzak, rig.hedef.z + Math.cos(rig.yaw) * c * rig.uzak);
    kamera.lookAt(rig.hedef);
    const v = kamera.view;
    if (kamera.fov !== rig.fov || !v || v.offsetX !== rig.ox || v.offsetY !== rig.oy || v.fullWidth !== W || v.fullHeight !== H) {
      kamera.fov = rig.fov;
      kamera.setViewOffset(W, H, rig.ox, rig.oy, W, H);
    }
  }

  /* ------------------------------------------------------------------ state */
  let saat = 19;
  let golgeKirli = true;
  let sonGolgeSaat = -9;
  function isikVer() {
    const a = isikAni(saat);
    hemi.color.setHex(a.gok);
    hemi.groundColor.setHex(a.yer);
    hemi.intensity = a.hemi * 1.35;
    gunes.color.setHex(a.gun);
    gunes.intensity = a.guc * 1.25;
    gunes.position.set(a.yon[0] * 140, a.yon[1] * 140, a.yon[2] * 140);
    u.uGece.value = a.gece;
    u.uFener.value = kis((a.gece - 0.12) / 0.6, 0, 1);
    ciz.toneMappingExposure = a.poz;
    su.material.uniforms.uGokU.value.setHex(a.u);
    su.material.uniforms.uGokA.value.setHex(a.a);
    su.material.uniforms.uGunes.value.setHex(a.gun).multiplyScalar(ara(0.9, 0.35, a.gece));
    tabela.material.uniforms.uIsik.value.setHex(a.gun).multiplyScalar(ara(0.85, 0.2, a.gece)).addScalar(ara(0.18, 0.06, a.gece));
    if (Math.abs(saat - sonGolgeSaat) > 0.18) {
      golgeKirli = true;
      sonGolgeSaat = saat;
    }
    return a;
  }

  ciz.setPixelRatio(Math.min(kalite.oran || 2, window.devicePixelRatio || 1));
  function boyutla(zorla) {
    const w = Math.max(1, el.clientWidth);
    const h = Math.max(1, el.clientHeight);
    if (!zorla && w === W && h === H) return;
    W = w;
    H = h;
    const oran = ciz.getPixelRatio();
    ciz.setSize(w, h, false);
    kamera.aspect = w / h;
    kamera.updateProjectionMatrix();
    hale.material.uniforms.uOlcek.value = (h * oran) / (2 * Math.tan((rig.fov * Math.PI) / 360));
  }

  function cizKare() {
    if (golgeKirli) {
      ciz.shadowMap.needsUpdate = true;
      golgeKirli = false;
    }
    su.material.uniforms.uKamera.value.copy(kamera.position);
    ciz.render(sahne, kamera);
  }

  const api = { G, el, tuval, ciz, sahne, kamera, rig, u, sahipR, sokakV, hale, su, tabela, tabelaYaz, isikVer, boyutla, cizKare, kameraKoy, at, MERKEZ, HEDEF, SOKAKLAR, YOK, zemin, zar, yumusat, yaziYukle, genelHesap, get saat() { return saat; }, set saat(v) { saat = v; }, golgeYenile() { golgeKirli = true; } };
  return api;
}
