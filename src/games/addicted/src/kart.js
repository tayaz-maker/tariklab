/* ADDICTED — paylaşım kartı. Tek çizim, iki çıktı: durağan kart (PNG) ve başı sonu belli olmayan hareketli kart (GIF).
   GIF yalnızca istenince üretilir: kareler sayfada kısa dilimlerle çizilir, kodlama arka plandaki işçide yapılır; işçi açılmazsa aynı kod sayfada küçük adımlarla çalışır.
   Kodlayıcı gifenc 1.0.3 (MIT) derlemede bu dosyanın önüne gömülür; ağdan hiçbir şey istenmez. */
(function () {
  'use strict';
  const PX = window.ADX_PIX, SH = window.ADX_SAHNE;
  if (!SH) return;
  const W = 216, H = 270, UST = 118, TAU = Math.PI * 2, { kis, parla } = SH;
  const KARE = 40, ARA = 80, ERIME = 12, KATLAR = [5, 4, 3], ENCOK = 3e6; // 40 kare, 80 ms arayla: 3,2 saniyelik döngü; 3 MB'ı aşarsa bir küçük tam sayı kata iner
  const GECE = { d: '#6fe0a0', k: '#ffb547', u: '#ff5a7a' }, BOS = '#241640', KENAR = '#080412';

  /* ---------- çizim ---------- */
  // v: { baslik, alt, kutu: [d|k|u|renk], sayilar: [[ad, değer, renk]], adres, sahne, veri, sakin }
  // f yoksa durağan kart; varsa döngüdeki yer (0..1). Yazılar iki hâlde de aynı yerde durur, döngünün ilk karesi dinleniktir: önizlemede o görünür
  function kutularCiz(P, L, f, sakin) {
    for (let i = 0; i < 30; i++) {
      const x = W / 2 - 15 * 6.6 + (i % 15) * 13.2 + 1, y = 162 + Math.floor(i / 15) * 13, r = L[i] ? GECE[L[i]] || (L[i][0] === '#' ? L[i] : '#4a3a7a') : BOS;
      if (f == null || !L[i]) { P.kutu(x, y, 11, 11, r, KENAR); continue; }
      // ışık birinci geceden otuzuncuya yürür: önünde kısılır, üstünde parlar, arkasında kendi rengine döner
      const q = f - 0.12 - i * 0.021, yan = q >= 0 && q < 0.06, son = q >= 0.06 && q < 0.115, once = q >= -0.09 && q < 0;
      if (yan && !sakin) P.r(x - 1, y - 1, 13, 13, r);
      P.kutu(x, y, 11, 11, yan ? PX.isk(r, sakin ? 0.35 : 0.62) : son ? PX.isk(r, 0.25) : once ? PX.gol(r, 0.5) : r, yan && !sakin ? PX.isk(r, 0.2) : KENAR);
    }
  }
  const ZIPLA = [-3, -5, -4, -1, 1, 0]; // sayı yükselir, düşer, yerine oturur
  function sayilarCiz(g, L, f, sakin) {
    L.forEach(([ad, v, r], i) => {
      const x = W / 2 + (i - (L.length - 1) / 2) * 52; let dy = 0, renk = r;
      if (f != null) { const q = Math.floor((f - 0.675 - i * 0.05) * KARE + 1e-6); if (q >= 0 && q < ZIPLA.length) { dy = sakin ? 0 : ZIPLA[q]; if (q >= 3) renk = PX.isk(r, 0.5); } }
      SH.buyuk(g, String(v), x, 187 + dy, 2, renk, KENAR); PX.yaz(g, ad, Math.round(x - PX.yaziGenislik(ad, true) / 2), 212, '#a898d0', true);
    });
  }
  const KIRP = { 13: 0.8, 14: 0.95, 15: 0.74, 28: 0.86 }; // neon: logo döngüde birkaç kare hafifçe kırpışır
  function ciz(g, v, sahne, f) {
    const P = SH.boya(g), ad = v.baslik, k = Math.min(2, SH.sigdir(ad, W));
    g.imageSmoothingEnabled = false; g.drawImage(sahne, 0, 0);
    P.gec(0, UST, W, H - UST, '#0c0620', '#1c1038'); P.r(0, UST, W, 1, '#a678ff'); P.r(0, UST + 1, W, 1, '#3a2468');
    SH.buyuk(g, ad, W / 2, 120 + (2 - k) * 6, k, '#fff2dc', '#3a1040'); SH.yaziOrta(g, v.alt, W / 2, 151, '#c8b0f0', KENAR, 34);
    kutularCiz(P, v.kutu, f, v.sakin); sayilarCiz(g, v.sayilar, f, v.sakin);
    SH.logo(g, W / 2, 226, 1, f == null ? 3.2 : 3.2 + 1.6 * (1 - Math.abs(1 - 2 * f)), f == null ? undefined : KIRP[Math.round(f * KARE)] || 1); // alevin zamanı gidip gelir, ek yeri olmaz
    SH.yaziOrta(g, v.adres, W / 2, 260, '#8a7ab8', KENAR, 40);
  }
  const sahneAl = (v, t, tur) => SH.resim(v.sahne, W, UST, tur == null ? v.veri : { ...v.veri, tur }, t);
  // durağan kart, tam sayı katıyla büyütülmüş
  function resim(v) {
    const kat = KATLAR[0], c = SH.tuval(W, H); ciz(c.getContext('2d'), v, sahneAl(v, 6));
    const b = SH.tuval(W * kat, H * kat), q = b.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, W * kat, H * kat); return b;
  }

  /* ---------- Sonsuz gece rekorunun tablosu: karanlık deniz, ardında Ses, ortada senin ışığın; sözler üstüne gelir, değmeden söner ---------- */
  const SOZ = [['BİR ŞEY OLMAZ', 42, 18, 24, 12], ['BU GECE', -23, 56, -34, 8], ['YARIN', 18, 94, 44, -6], ['KİMSE BİLMEZ', -39, 24, -22, 12], ['SON KEZ', 24, 50, 36, 8], ['HAK ETTİN', -30, 98, -32, -8]]; // her sözün kendi şeridi var, hiçbiri ötekine değmez: söz, x (eksiyse sağdan), y, gideceği yol
  SH.SAHNE.rekor = {
    ciz(g, P, v, t, dt, d) {
      const { w, h, cx } = v, hex = d.hex, u0 = d.tur == null ? (t / 3.2) % 1 : d.tur / Math.PI, s = u0 * TAU, hy = 58, ix = cx + Math.sin(s) * 8, iy = 86 + Math.sin(s * 2) * 2.5;
      g.drawImage(SH.duragan('rekorGok', w, h, (Q) => { Q.gec(0, 0, w, hy, '#06030f', '#2b1748'); Q.dither(0, hy - 16, w, 16, '#4a2466', 0.24); for (let i = 0; i < 46; i++) Q.p(PX.R(i * 3 + 1) * w, PX.R(i * 5 + 2) * hy * 0.7, i % 5 ? '#6a5a9a' : '#fff8e0'); SH.siluet(Q, w, hy, '#0c0618', '#8a6a5a'); Q.gec(0, hy, w, h - hy, '#160b2c', '#05020e'); }), 0, 0);
      parla(g, cx, 40, 92, hex, 0.4); SH.deniz(P, w, hy, 100, t, 0.3, hex, 3);
      const f = SH.fig(), c = f.ciz({ t, renk: d.renk, olcek: 1, eller: [[-52, 20], [52, 20], [10, 9]], agiz: 0.3 + 0.2 * Math.sin(s * 3), bak: [kis((ix - cx) / 9, -1, 1), 0.9], kizgin: 0.45 });
      g.drawImage(c, Math.round(cx - f.w / 2), Math.round(112 - f.h)); SH.deniz(P, w, 100, h + 6, t + 9, 0.35, hex, 2, '#150a2c');
      SOZ.forEach(([m, x, y, dx, dy], i) => { const u = (u0 + i / SOZ.length) % 1, al = kis(u / 0.16, 0, 1) * kis((1 - u) / 0.22, 0, 1); if (al < 0.05) return; g.globalAlpha = al; SH.yaziOrta(g, m, (x < 0 ? w + x : x) + dx * u, y + dy * u, PX.isk(hex, 0.42), '#1c0a30', 20); }); g.globalAlpha = 1;
      parla(g, ix, iy, 34, '#ffb866', 0.7); parla(g, ix, iy, 13, '#fff0c8', 0.9); P.r(ix - 1, iy - 3, 3, 7, '#fff6dc'); P.r(ix - 2, iy - 1, 5, 4, '#fff6dc'); P.p(ix, iy - 4 - (Math.sin(s * 9) > 0 ? 1 : 0), '#ffd890'); P.r(ix - 1, iy - 1, 3, 3, '#ffffff');
      for (let i = 0; i < 3; i++) { const a = s + i * TAU / 3; P.r(ix + Math.cos(a) * 12 - 1, iy + Math.sin(a) * 6 - 1, 2, 2, '#8ff6ff'); P.p(ix + Math.cos(a - 0.3) * 12, iy + Math.sin(a - 0.3) * 6, '#3a7a9a'); }
    },
  };

  /* ---------- hareketli kart ---------- */
  const BAS = { cezaevi: 10.5, olum: 11.5 }; // kuşun pencerede durduğu, telefonun çaldığı an; ötekiler 8. saniyeden, tablo yerine oturduktan sonra başlar
  // döngünün son kareleri başından önceki karelere erir: ek yeri görünmez
  function sahneKare(v, i) {
    const t0 = BAS[v.veri.id] || 8, tur = (i / KARE) * Math.PI, a = sahneAl(v, t0 + i * ARA / 1000, tur), n = i - (KARE - ERIME); if (n < 0) return a;
    const q = a.getContext('2d'), A = q.getImageData(0, 0, W, UST), p = A.data, r = sahneAl(v, t0 + (i - KARE) * ARA / 1000, tur).getContext('2d').getImageData(0, 0, W, UST).data; let o = (n + 1) / (ERIME + 1); o = o * o * (3 - 2 * o);
    for (let z = 0; z < p.length; z++) p[z] += (r[z] - p[z]) * o;
    q.putImageData(A, 0, 0); return a;
  }
  // Kodlayıcı kendi başına ayakta durur: metni olduğu gibi işçiye de yollanır. Her küçük adımda nefes verir (yield 0..1).
  // K: { w, h, ust, ara, katlar, enCok, kareler: [Uint32Array] }. Tek ve sabit palet; değişmeyen noktalar saydam yazılır, dosya onunla küçülür.
  function* kodla(G, K) {
    const { w, h, kareler: F } = K, N = w * h, sinir = K.ust * w, yazi = new Map(), hepsi = new Map(), ayir = (c) => [c & 255, (c >> 8) & 255, (c >> 16) & 255];
    for (let i = 0; i < F.length; i++) {
      const f = F[i]; for (let z = 0; z < N;) { const c = f[z], e = z < sinir ? sinir : N; let n = z + 1; while (n < e && f[n] === c) n++; hepsi.set(c, (hepsi.get(c) || 0) + n - z); if (z >= sinir) yazi.set(c, (yazi.get(c) || 0) + n - z); z = n; }
      if (i % 4 === 3) yield 0.1 * (i + 1) / F.length;
    }
    let palet = [...hepsi.keys()].map(ayir);
    if (palet.length > 255) {
      // yazıların ve kutuların renkleri olduğu gibi kalır, tablonun ara tonları azaltılır
      const sabit = [...yazi].sort((a, b) => b[1] - a[1]).slice(0, 96).map((x) => x[0]), S = new Set(sabit), kalan = [...hepsi].filter((x) => !S.has(x[0])), kez = kalan.map((x) => Math.min(64, 1 + (x[1] / 48 | 0))), ornek = new Uint32Array(kez.reduce((a, b) => a + b, 0));
      let o = 0; kalan.forEach((x, i) => { ornek.fill(x[0], o, o += kez[i]); });
      palet = sabit.map(ayir).concat(G.quantize(new Uint8Array(ornek.buffer), 255 - sabit.length, { format: 'rgb565' }).map((x) => x.slice(0, 3)));
    }
    yield 0.14;
    const yer = new Map(); palet.forEach((x, i) => { const c = (x[0] | x[1] << 8 | x[2] << 16 | 255 << 24) >>> 0; if (!yer.has(c)) yer.set(c, i); });
    let s = 0; for (const c of hepsi.keys()) {
      if (yer.has(c)) continue; const [r, g, b] = ayir(c); let en = 1e9, k = 0;
      for (let i = 0; i < palet.length; i++) { const p = palet[i], x = p[0] - r, y = p[1] - g, z = p[2] - b, u = x * x * 0.3 + y * y * 0.59 + z * z * 0.11; if (u < en) { en = u; k = i; } }
      yer.set(c, k); if (++s % 1500 === 0) yield 0.14 + 0.05 * s / hepsi.size;
    }
    const S = F.map((f) => { const q = new Uint8Array(N); for (let z = 0, c = -1, k = 0; z < N; z++) { if (f[z] !== c) { c = f[z]; k = yer.get(c); } q[z] = k; } return q; }), renk = palet.length; while (palet.length < 256) palet.push([0, 0, 0]);
    yield 0.2;
    for (let j = 0; j < K.katlar.length; j++) {
      const kat = K.katlar[j], en = w * kat, boy = h * kat, B = new Uint8Array(en * boy), gif = G.GIFEncoder(); let i = 0;
      for (; i < S.length; i++) {
        const q = S[i], o = i ? S[i - 1] : null;
        for (let y = 0, z = 0; y < h; y++) { const b = y * kat * en; for (let x = 0, n = b; x < w; x++, z++) { const r = o && o[z] === q[z] ? 255 : q[z]; for (let k = 0; k < kat; k++) B[n++] = r; } for (let k = 1; k < kat; k++) B.copyWithin(b + k * en, b, b + en); }
        gif.writeFrame(B, en, boy, { palette: i ? null : palet, delay: K.ara, repeat: 0, dispose: 1, transparent: i > 0, transparentIndex: 255 });
        if (j < K.katlar.length - 1 && gif.bytesView().length > K.enCok) break;
        yield 0.2 + 0.8 * (i + 1) / S.length;
      }
      if (i === S.length) { gif.finish(); return { bayt: gif.bytes(), en, boy, renk }; }
    }
  }
  const nefes = () => new Promise((r) => { let ok = false; const b = () => { if (!ok) { ok = true; r(); } }; requestAnimationFrame(() => setTimeout(b, 0)); setTimeout(b, 250); }); // ekran bir kare yenilensin; sekme gizliyse de ilerler
  const DILIM = 12; // sayfadaki iş en çok bu kadar ms sürer, sonra ekrana sıra verilir
  // ilerle(0..1) her adımda çağrılır. Dönen: { soz: Promise<{ blob, en, boy }>, dur() }. Durdurulursa söz { iptal: true } hatasıyla düşer
  function gif(v, ilerle) {
    let durdu = false, isci = null, url = '', birak = null, bekci = 0; const iptal = () => Object.assign(new Error('iptal'), { iptal: true }), bak = () => { if (durdu) throw iptal(); };
    const kapat = () => { clearTimeout(bekci); if (isci) isci.terminate(); if (url) URL.revokeObjectURL(url); isci = null; url = ''; };
    const iscide = (K) => new Promise((ok, ret) => {
      birak = ret; let sus = 0; const kur = () => { clearTimeout(bekci); bekci = setTimeout(() => { if (sus++) ret(new Error('işçi sustu')); else kur(); }, 10000); }; // başka uygulamaya geçip dönen telefonda ilk sessizlik affedilir
      url = URL.createObjectURL(new Blob([`const G=(${window.ADX_GIFENC})();${kodla}\nonmessage=(e)=>{try{const it=kodla(G,e.data);let a;while(!(a=it.next()).done)postMessage({p:a.value});postMessage({r:a.value},[a.value.bayt.buffer]);}catch(x){postMessage({h:String(x)});}};`], { type: 'text/javascript' })); isci = new Worker(url); kur();
      isci.onmessage = (e) => { const d = e.data; sus = 0; if (d.p != null) { kur(); ilerle(0.25 + 0.75 * d.p); } else if (d.r) ok(d.r); else ret(new Error(d.h)); };
      isci.onerror = (e) => { e.preventDefault(); ret(new Error('işçi açılmadı')); }; isci.postMessage(K);
    });
    const sayfada = async (K) => { const it = kodla(window.ADX_GIFENC(), { ...K, katlar: K.katlar.slice(1) }); let a, t0 = performance.now(); while (!(a = it.next()).done) if (performance.now() - t0 > DILIM) { ilerle(0.25 + 0.75 * a.value); await nefes(); bak(); t0 = performance.now(); } return a.value; };
    const is = async () => {
      const F = [], c = SH.tuval(W, H), g = c.getContext('2d', { willReadFrequently: true }), kf = SH.SesFig(118, 156, 1), eski = SH.fig; await nefes(); let t0 = performance.now();
      for (let i = 0; i < KARE; i++) {
        bak(); SH.fig = () => kf; try { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); ciz(g, v, sahneKare(v, i), i / KARE); } finally { SH.fig = eski; } // canlı sahnenin figürüne dokunma
        F.push(new Uint32Array(g.getImageData(0, 0, W, H).data.buffer)); ilerle(0.25 * (i + 1) / KARE); if (performance.now() - t0 > DILIM) { await nefes(); t0 = performance.now(); }
      }
      bak(); const K = { w: W, h: H, ust: UST, ara: ARA, katlar: KATLAR, enCok: ENCOK, kareler: F }; let r;
      try { r = await iscide(K); } catch (x) { bak(); kapat(); r = await sayfada(K); }
      return { blob: new Blob([r.bayt], { type: 'image/gif' }), en: r.en, boy: r.boy };
    };
    return { soz: is().then((r) => { kapat(); return r; }, (x) => { kapat(); throw x; }), dur() { durdu = true; kapat(); if (birak) birak(iptal()); } };
  }
  window.ADX_KART = { W, H, KARE, ARA, resim, gif };
})();
