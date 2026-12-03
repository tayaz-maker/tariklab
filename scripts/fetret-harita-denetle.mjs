// FETRET harita denetçisi (Node 22, bağımlılıksız).
// harita.json geometrisini oyun_verisi.json ile karşılaştırır.
//
// Kullanım:
//   node scripts/fetret-harita-denetle.mjs [--harita <dosya>] [--oyun <dosya>] [--onizleme <dosya.svg>]
// Hata varsa listeler ve 1 ile çıkar.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VARSAYILAN_HARITA = path.join(KOK, 'public/games/fetret/veri/harita.json');
const VARSAYILAN_OYUN = path.join(KOK, 'public/games/fetret/veri/oyun_verisi.json');

const EPS = 0.05; // koordinatlar 0.1 hassasiyetinde

// ---------------------------------------------------------------------------
// Yol ayrıştırma

/** "M x,y L x,y ... Z" yolunu halkalara ayırır. { halkalar, hata } döndürür. */
export function yolAyristir(yol) {
  if (typeof yol !== 'string' || !yol.trim()) return { halkalar: [], hata: 'yol boş' };
  if (!/^[\sMLZ0-9.,-]+$/.test(yol)) return { halkalar: [], hata: 'yalnız M, L, Z komutlarına izin var' };
  const parcalar = yol.match(/[MLZ]|-?\d+(?:\.\d+)?/g) || [];
  const halkalar = [];
  let gecerli = null;
  let komut = null;
  for (let i = 0; i < parcalar.length; ) {
    const t = parcalar[i];
    if (t === 'M') {
      if (gecerli) return { halkalar, hata: 'alt yol Z ile kapanmadan yeni M başladı' };
      gecerli = [];
      komut = 'M';
      i++;
    } else if (t === 'L') {
      if (!gecerli) return { halkalar, hata: 'L komutu M olmadan' };
      komut = 'L';
      i++;
    } else if (t === 'Z') {
      if (!gecerli) return { halkalar, hata: 'Z komutu M olmadan' };
      halkalar.push(gecerli);
      gecerli = null;
      komut = null;
      i++;
    } else {
      if (!gecerli || !komut) return { halkalar, hata: 'komutsuz sayı' };
      const y = parcalar[i + 1];
      if (y === undefined || /[MLZ]/.test(y)) return { halkalar, hata: 'eksik koordinat' };
      gecerli.push([Number(t), Number(y)]);
      i += 2;
    }
  }
  if (gecerli) return { halkalar, hata: 'yol Z ile kapanmıyor' };
  for (const h of halkalar) {
    if (h.length > 1 && esit(h[0], h[h.length - 1])) h.pop();
  }
  return { halkalar, hata: null };
}

/** Açık yol (nehir) ayrıştırma: M ile başlayan nokta dizisi. */
export function acikYolAyristir(yol) {
  const parcalar = (yol || '').match(/[MLZ]|-?\d+(?:\.\d+)?/g) || [];
  const n = [];
  const sayilar = parcalar.filter((t) => !/[MLZ]/.test(t)).map(Number);
  for (let i = 0; i + 1 < sayilar.length; i += 2) n.push([sayilar[i], sayilar[i + 1]]);
  return n;
}

// ---------------------------------------------------------------------------
// Geometri yardımcıları

const esit = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
const capraz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

function noktaParcaUzaklik(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  let t = l2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function kenarlar(halka) {
  const k = [];
  for (let i = 0; i < halka.length; i++) k.push([halka[i], halka[(i + 1) % halka.length]]);
  return k;
}

/** İki parça kesişiyor mu (uçların değmesi dahil). */
function parcalarDegiyor(a, b, c, d) {
  const d1 = capraz(c, d, a);
  const d2 = capraz(c, d, b);
  const d3 = capraz(a, b, c);
  const d4 = capraz(a, b, d);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
  if (noktaParcaUzaklik(a, c, d) < 1e-9 || noktaParcaUzaklik(b, c, d) < 1e-9) return true;
  if (noktaParcaUzaklik(c, a, b) < 1e-9 || noktaParcaUzaklik(d, a, b) < 1e-9) return true;
  return false;
}

/** İki parça içlerinden kesişiyor mu (gerçek çaprazlama; değme ve doğrusal örtüşme hariç). */
function parcalarCaprazliyor(a, b, c, d) {
  const d1 = capraz(c, d, a);
  const d2 = capraz(c, d, b);
  const d3 = capraz(a, b, c);
  const d4 = capraz(a, b, d);
  const tol = 1e-7;
  return ((d1 > tol && d2 < -tol) || (d1 < -tol && d2 > tol)) && ((d3 > tol && d4 < -tol) || (d3 < -tol && d4 > tol));
}

/** İki parçanın doğrusal örtüşme uzunluğu (doğrusal değilse 0). */
function dogrusalOrtusme(a, b, c, d) {
  const uz = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (uz < 1e-9) return 0;
  if (Math.abs(capraz(a, b, c)) / uz > EPS || Math.abs(capraz(a, b, d)) / uz > EPS) return 0;
  const ux = (b[0] - a[0]) / uz;
  const uy = (b[1] - a[1]) / uz;
  const tc = (c[0] - a[0]) * ux + (c[1] - a[1]) * uy;
  const td = (d[0] - a[0]) * ux + (d[1] - a[1]) * uy;
  const lo = Math.max(0, Math.min(tc, td));
  const hi = Math.min(uz, Math.max(tc, td));
  return Math.max(0, hi - lo);
}

function halkaIcinde(p, halka) {
  let ic = false;
  for (let i = 0, j = halka.length - 1; i < halka.length; j = i++) {
    const [xi, yi] = halka[i];
    const [xj, yj] = halka[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) ic = !ic;
  }
  return ic;
}

function sinirUzaklik(p, halkalar) {
  let en = Infinity;
  for (const h of halkalar) for (const [a, b] of kenarlar(h)) en = Math.min(en, noktaParcaUzaklik(p, a, b));
  return en;
}

/** Çokgen (halkalar birleşimi) içinde mi; sınırda ise 'sinir'. */
function konum(p, halkalar) {
  if (sinirUzaklik(p, halkalar) < EPS) return 'sinir';
  return halkalar.some((h) => halkaIcinde(p, h)) ? 'ic' : 'dis';
}

function kutu(halkalar) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const h of halkalar) for (const [x, y] of h) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  return [x0, y0, x1, y1];
}
const kutularDegiyor = (a, b) => a[0] <= b[2] + 1 && b[0] <= a[2] + 1 && a[1] <= b[3] + 1 && b[1] <= a[3] + 1;

function halkaKendiniKesiyor(halka) {
  const k = kenarlar(halka);
  const n = k.length;
  for (let i = 0; i < n; i++) {
    const [a, b] = k[i];
    if (esit(a, b)) return `yinelenen köşe (${a})`;
    for (let j = i + 1; j < n; j++) {
      const [c, d] = k[j];
      const komsu = j === i + 1 || (i === 0 && j === n - 1);
      if (komsu) {
        // ardışık kenarlar geri dönüyorsa (sivri iğne) doğrusal örtüşür
        if (dogrusalOrtusme(a, b, c, d) > EPS) return `geri dönen kenar (${a} / ${b} / ${d})`;
        continue;
      }
      if (parcalarDegiyor(a, b, c, d)) return `kenarlar kesişiyor (${a}-${b} ile ${c}-${d})`;
    }
  }
  return null;
}

/** İki çokgen arasında ortak kenar uzunluğu. */
function ortakKenar(A, B) {
  let toplam = 0;
  const segler = [];
  for (const ha of A) for (const [a, b] of kenarlar(ha)) {
    for (const hb of B) for (const [c, d] of kenarlar(hb)) {
      const o = dogrusalOrtusme(a, b, c, d);
      if (o > EPS) {
        toplam += o;
        segler.push([a, b]);
      }
    }
  }
  return { toplam, segler };
}

/** İki çokgen birbirine taşıyor mu: kenar çaprazlaması ya da köşe/kenar ortası ötekinin içinde. */
function tasmaVar(A, B) {
  for (const ha of A) for (const [a, b] of kenarlar(ha)) {
    for (const hb of B) for (const [c, d] of kenarlar(hb)) {
      if (parcalarCaprazliyor(a, b, c, d)) return `kenarlar kesişiyor (${a}-${b} ile ${c}-${d})`;
    }
  }
  const dene = (X, Y) => {
    for (const h of X) for (const [a, b] of kenarlar(h)) {
      for (const p of [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]) {
        if (konum(p, Y) === 'ic') return `nokta (${p.map((v) => v.toFixed(1))}) ötekinin içinde`;
      }
    }
    return null;
  };
  return dene(A, B) || dene(B, A);
}

const ciftAnahtar = (a, b) => [a, b].sort().join('|');

// ---------------------------------------------------------------------------
// Denetim

/** Sorun listesini döndürür (boşsa harita geçerlidir). */
export function haritaDenetle(harita, oyun) {
  return denetimAyrinti(harita, oyun).sorunlar;
}

function denetimAyrinti(harita, oyun) {
  const sorunlar = [];
  const hata = (m) => sorunlar.push(m);
  const [vx, vy, vw, vh] = harita.gorunum || [0, 0, 1200, 760];
  const ilIdleri = oyun.bolgeler.map((b) => b.id);
  const iller = harita.iller || {};
  const ulkeler = harita.ulkeler || {};

  // (a) il kümesi ve yollar
  for (const id of ilIdleri) if (!iller[id]) hata(`(a) il eksik: ${id}`);
  for (const id of Object.keys(iller)) if (!ilIdleri.includes(id)) hata(`(a) fazla il: ${id}`);

  const geo = {}; // ad -> halkalar
  const yolDenetle = (ad, yol, enAz = 4, etiket = '(a)') => {
    const { halkalar, hata: h } = yolAyristir(yol);
    if (h) { hata(`${etiket} ${ad}: yol ayrıştırılamadı: ${h}`); return null; }
    if (!halkalar.length) { hata(`${etiket} ${ad}: boş yol`); return null; }
    let iyi = true;
    halkalar.forEach((r, i) => {
      if (r.length < enAz) { hata(`${etiket} ${ad}: ${i}. halka ${r.length} köşeli (en az ${enAz})`); iyi = false; }
      for (const [x, y] of r) {
        if (!Number.isFinite(x) || !Number.isFinite(y) || x < vx || y < vy || x > vx + vw || y > vy + vh) {
          hata(`${etiket} ${ad}: köşe görünüm dışında (${x},${y})`); iyi = false; break;
        }
        if (Math.round(x * 10) !== x * 10 && Math.abs(Math.round(x * 10) - x * 10) > 1e-6) {
          hata(`${etiket} ${ad}: 1 ondalıktan fazla basamak (${x})`); iyi = false; break;
        }
      }
    });
    return iyi ? halkalar : null;
  };

  for (const id of ilIdleri) {
    if (!iller[id]) continue;
    const h = yolDenetle(id, iller[id].yol);
    if (h) geo[id] = h;
  }
  const ulkeGeo = {};
  for (const [id, u] of Object.entries(ulkeler)) {
    const h = yolDenetle(`ülke ${id}`, u.yol, 3, '(ek)');
    if (h) ulkeGeo[id] = h;
    if (!['saray', 'cevre'].includes(u.tur)) hata(`(ek) ülke ${id}: tur 'saray' ya da 'cevre' olmalı`);
  }
  const adaGeo = [];
  for (const a of harita.adalar || []) {
    const h = yolDenetle(`ada ${a.ad}`, a.yol, 3, '(ek)');
    if (h) adaGeo.push([a.ad, h]);
  }

  // (b) kendini kesme ve taşma
  const kendi = (ad, halkalar, etiket) => {
    halkalar.forEach((r, i) => {
      const s = halkaKendiniKesiyor(r);
      if (s) hata(`${etiket} ${ad}${halkalar.length > 1 ? ` (${i}. halka)` : ''} kendini kesiyor: ${s}`);
    });
    for (let i = 0; i < halkalar.length; i++) for (let j = i + 1; j < halkalar.length; j++) {
      const t = tasmaVar([halkalar[i]], [halkalar[j]]);
      if (t) hata(`${etiket} ${ad}: alt yollar birbirine taşıyor: ${t}`);
    }
  };
  for (const [id, h] of Object.entries(geo)) kendi(id, h, '(b)');
  for (const [id, h] of Object.entries(ulkeGeo)) kendi(`ülke ${id}`, h, '(ek)');
  for (const [ad, h] of adaGeo) kendi(`ada ${ad}`, h, '(ek)');

  const tumu = [
    ...Object.entries(geo).map(([id, h]) => ({ ad: id, tip: 'il', h, k: kutu(h) })),
    ...Object.entries(ulkeGeo).map(([id, h]) => ({ ad: id, tip: 'ulke', h, k: kutu(h) })),
    ...adaGeo.map(([ad, h]) => ({ ad, tip: 'ada', h, k: kutu(h) })),
  ];
  const ilKomsu = new Set();
  const ortakSegler = {};
  const ulkeIl = {};
  for (let i = 0; i < tumu.length; i++) {
    for (let j = i + 1; j < tumu.length; j++) {
      const A = tumu[i];
      const B = tumu[j];
      if (A.tip !== 'il' && B.tip !== 'il' && !(A.tip === 'ada' || B.tip === 'ada')) {
        // ülke-ülke: yalnız taşma denetimi
      }
      if (!kutularDegiyor(A.k, B.k)) continue;
      const t = tasmaVar(A.h, B.h);
      if (t) {
        const etiket = A.tip === 'il' && B.tip === 'il' ? '(b)' : '(ek)';
        hata(`${etiket} ${A.tip} ${A.ad} ile ${B.tip} ${B.ad} birbirine taşıyor: ${t}`);
      }
      const { toplam, segler } = ortakKenar(A.h, B.h);
      if (toplam <= EPS) continue;
      if (A.tip === 'ada' || B.tip === 'ada') {
        hata(`(ek) ada ${A.tip === 'ada' ? A.ad : B.ad} karaya değiyor (${A.tip === 'ada' ? B.ad : A.ad})`);
      } else if (A.tip === 'il' && B.tip === 'il') {
        ilKomsu.add(ciftAnahtar(A.ad, B.ad));
        ortakSegler[ciftAnahtar(A.ad, B.ad)] = segler;
      } else if (A.tip !== B.tip) {
        const [u, il] = A.tip === 'ulke' ? [A.ad, B.ad] : [B.ad, A.ad];
        (ulkeIl[u] ||= new Set()).add(il);
      }
    }
  }

  // (c) il-il komşuluğu
  const beklenen = new Set(oyun.komsuluk.map(([a, b]) => ciftAnahtar(a, b)));
  const gecilmez = new Set();
  for (const c of harita.gecilmez || []) {
    if (!Array.isArray(c) || c.length !== 2 || !ilIdleri.includes(c[0]) || !ilIdleri.includes(c[1])) {
      hata(`(c) geçersiz gecilmez çifti: ${JSON.stringify(c)}`);
      continue;
    }
    const k = ciftAnahtar(c[0], c[1]);
    if (beklenen.has(k)) hata(`(c) gecilmez çifti komsuluk listesinde de var: ${k}`);
    gecilmez.add(k);
  }
  const izinli = new Set([...beklenen, ...gecilmez]);
  for (const k of izinli) if (!ilKomsu.has(k)) hata(`(c) ortak kenar yok ama olmalı: ${k}${gecilmez.has(k) ? ' (gecilmez)' : ''}`);
  for (const k of ilKomsu) if (!izinli.has(k)) hata(`(c) beklenmeyen ortak kenar: ${k}`);

  // (d) saray güçleri
  for (const [guc, s] of Object.entries(oyun.saraylar || {})) {
    if (!ulkeGeo[guc]) { hata(`(d) saray gücü çizilmemiş: ${guc}`); continue; }
    if (ulkeler[guc].tur !== 'saray') hata(`(d) ${guc} türü 'saray' olmalı`);
    const gercek = ulkeIl[guc] || new Set();
    // Sarayın denizden ulaştığı iller (denizle) ortak kenar değil, bir deniz yolu ister.
    const deniz = new Set(s.denizle || []);
    for (const il of deniz) if (!(s.komsu || []).includes(il)) hata(`(d) ${guc}: denizle listesindeki ${il} komsu listesinde yok`);
    const ist = new Set((s.komsu || []).filter((il) => !deniz.has(il)));
    for (const il of ist) if (!gercek.has(il)) hata(`(d) ${guc}: ${il} ile ortak kenar yok ama olmalı`);
    for (const il of gercek) if (!ist.has(il)) hata(`(d) ${guc}: ${il} ile beklenmeyen ortak kenar`);
    for (const il of deniz) {
      const k = ciftAnahtar(guc, il);
      const yol = (harita.denizYollari || []).find((x) => Array.isArray(x.uclar) && x.uclar.length === 2 && ciftAnahtar(...x.uclar) === k);
      if (!yol) { hata(`(d) ${guc}: ${il} için deniz yolu çizilmemiş`); continue; }
      const cizgi = yol.cizgi || [];
      if (cizgi.length < 2 || !geo[il]) { hata(`(d) deniz yolu ${yol.ad}: çizgi ya da il geometrisi eksik`); continue; }
      const uz = (p, H) => (konum(p, H) === 'ic' ? 0 : sinirUzaklik(p, H));
      const [bas, son] = [cizgi[0], cizgi[cizgi.length - 1]];
      const d1 = Math.max(uz(bas, ulkeGeo[guc]), uz(son, geo[il]));
      const d2 = Math.max(uz(bas, geo[il]), uz(son, ulkeGeo[guc]));
      if (Math.min(d1, d2) > 12) hata(`(d) deniz yolu ${yol.ad}: uçlar kıyıya ${Math.min(d1, d2).toFixed(1)} birim uzak (en çok 12)`);
      // Ara noktalar denizde olmalı: hiçbir il, ülke ya da adanın içine girmemeli.
      for (const p of cizgi.slice(1, -1)) {
        for (const t of tumu) if (konum(p, t.h) === 'ic') hata(`(d) deniz yolu ${yol.ad}: (${p}) noktası karada (${t.ad})`);
      }
    }
  }
  for (const yol of harita.denizYollari || []) {
    const [a, b] = yol.uclar || [];
    const saray = oyun.saraylar?.[a] ? a : oyun.saraylar?.[b] ? b : null;
    const il = saray === a ? b : a;
    if (!saray || !(oyun.saraylar[saray].denizle || []).includes(il)) hata(`(d) deniz yolu ${yol.ad}: oyun verisinde karşılığı yok`);
  }

  // (e) etiket ve şehir noktaları
  for (const [id, h] of Object.entries(geo)) {
    const il = iller[id];
    for (const [ad, p] of [['etiket', il.etiket], ['sehir.nokta', il.sehir?.nokta]]) {
      if (!Array.isArray(p) || p.length !== 2) { hata(`(e) ${id}: ${ad} eksik`); continue; }
      if (konum(p, h) !== 'ic') hata(`(e) ${id}: ${ad} (${p}) çokgenin içinde değil`);
    }
    if (!il.sehir?.ad) hata(`(e) ${id}: sehir.ad eksik`);
  }

  // (e2) İstanbul: Bizans'ın şehir simgesi kendi şeridinin içinde, adı harita alanında olmalı.
  {
    const ist = ulkeler.bizans?.sehir;
    if (!ist || ist.ad !== 'İstanbul') hata('(e2) Bizans\'ın İstanbul şehir simgesi yok');
    else {
      if (!ulkeGeo.bizans || konum(ist.nokta, ulkeGeo.bizans) !== 'ic') hata(`(e2) İstanbul simgesi (${ist.nokta}) Bizans çokgeninin içinde değil`);
      const [gx, gy, gw, gh] = harita.gorunum;
      if (!Array.isArray(ist.etiket) || ist.etiket[0] < gx || ist.etiket[0] > gx + gw || ist.etiket[1] < gy || ist.etiket[1] > gy + gh) hata('(e2) İstanbul yazısı harita alanının dışında');
    }
  }

  // (f) boğazlar
  for (const b of oyun.bogazlar || []) {
    const k = ciftAnahtar(...b.uclar);
    const hb = (harita.bogazlar || []).find((x) => Array.isArray(x.uclar) && ciftAnahtar(...x.uclar) === k);
    if (!hb) { hata(`(f) boğaz eksik: ${b.ad}`); continue; }
    if (beklenen.has(k)) hata(`(f) boğaz çifti komsuluk listesinde: ${k}`);
    if (ilKomsu.has(k)) hata(`(f) boğaz çifti ${k} ortak kenar paylaşıyor (aralarında deniz olmalı)`);
    const [p1, p2] = hb.cizgi || [];
    const [A, B] = b.uclar.map((u) => geo[u]);
    if (!p1 || !p2 || !A || !B) { hata(`(f) ${b.ad}: çizgi ya da il geometrisi eksik`); continue; }
    const uz = (p, H) => (konum(p, H) === 'ic' ? 0 : sinirUzaklik(p, H));
    const d1 = Math.max(uz(p1, A), uz(p2, B));
    const d2 = Math.max(uz(p1, B), uz(p2, A));
    if (Math.min(d1, d2) > 12) hata(`(f) ${b.ad}: çizgi uçları illere ${Math.min(d1, d2).toFixed(1)} birim uzak (en çok 12)`);
  }

  return { sorunlar, ilKomsu, ortakSegler, ulkeIl };
}

// ---------------------------------------------------------------------------
// Önizleme SVG'si

const kacis = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function onizlemeSvg(harita, oyun) {
  const { ortakSegler } = denetimAyrinti(harita, oyun);
  const [vx, vy, vw, vh] = harita.gorunum;
  const adlar = Object.fromEntries(oyun.bolgeler.map((b) => [b.id, b.ad.replace(/\s*\(.*\)$/, '')]));
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${vw}" height="${vh}" font-family="DejaVu Sans, Arial, sans-serif">`);
  out.push(`<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#cfe3ef"/>`);
  for (const d of harita.denizler || []) {
    out.push(`<text x="${d.etiket[0]}" y="${d.etiket[1]}" font-size="${d.ad === 'Marmara' || d.ad === 'Adriyatik' ? 9 : 15}" font-style="italic" fill="#4f7d9c" text-anchor="middle" letter-spacing="1">${kacis(d.ad)}</text>`);
  }
  for (const u of Object.values(harita.ulkeler || {})) {
    const saray = u.tur === 'saray';
    out.push(`<path d="${u.yol}" fill="${saray ? '#cbc6bb' : '#e4e1da'}" stroke="${saray ? '#857f72' : '#a8a397'}" stroke-width="0.8" stroke-linejoin="round"/>`);
  }
  for (const a of harita.adalar || []) {
    out.push(`<path d="${a.yol}" fill="#e4e1da" stroke="#a8a397" stroke-width="0.7"/>`);
  }
  const ilIdleri = Object.keys(harita.iller || {});
  ilIdleri.forEach((id, i) => {
    const hue = Math.round((i * 137.5) % 360);
    out.push(`<path d="${harita.iller[id].yol}" fill="hsl(${hue},55%,82%)" stroke="#4a4a4a" stroke-width="0.9" stroke-linejoin="round"/>`);
  });
  for (const n of harita.nehirler || []) {
    out.push(`<path d="${n.yol}" fill="none" stroke="#5b8fb8" stroke-width="1.3" stroke-linejoin="round" opacity="0.85"/>`);
  }
  for (const c of harita.gecilmez || []) {
    for (const [a, b] of ortakSegler[ciftAnahtar(c[0], c[1])] || []) {
      out.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#7a4a1e" stroke-width="4" stroke-linecap="round"/>`);
    }
  }
  for (const b of harita.bogazlar || []) {
    const [p, q] = b.cizgi;
    out.push(`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#c0392b" stroke-width="2.2" stroke-dasharray="3 2"/>`);
  }
  const satirla = (ad) => (ad.length > 12 && ad.includes(' ve ') ? [ad.split(' ve ')[0], 've ' + ad.split(' ve ').slice(1).join(' ve ')] : [ad]);
  for (const u of Object.values(harita.ulkeler || {})) {
    // Parçalı ülkede (Saruhan ve Menteşe) her parça kendi adıyla yazılır.
    const yazilar = u.etiketler ? u.etiketler.map((e) => [e.ad, e.nokta]) : [[u.ad, u.etiket]];
    for (const [ad, nokta] of yazilar) {
      const satirlar = satirla(ad);
      satirlar.forEach((s, i) => {
        const yy = nokta[1] + 3 + (i - (satirlar.length - 1) / 2) * 10.5;
        out.push(`<text x="${nokta[0]}" y="${yy}" font-size="${u.tur === 'saray' ? 10 : 9}" fill="${u.tur === 'saray' ? '#4d473d' : '#7d786e'}" text-anchor="middle" font-weight="${u.tur === 'saray' ? 'bold' : 'normal'}">${kacis(s)}</text>`);
      });
    }
  }
  for (const d of harita.denizYollari || []) {
    out.push(`<path d="${d.cizgi.map((p, i) => `${i ? 'L' : 'M'} ${p[0]},${p[1]}`).join(' ')}" fill="none" stroke="#3d6f8f" stroke-width="1.1" stroke-dasharray="4 3" stroke-linejoin="round"/>`);
  }
  for (const a of harita.adalar || []) {
    const n = yolAyristir(a.yol).halkalar[0];
    const [x0, , x1, y1] = kutu([n]);
    out.push(`<text x="${(x0 + x1) / 2}" y="${y1 + 9}" font-size="7.5" fill="#6d685e" text-anchor="middle">${kacis(a.ad)}</text>`);
  }
  for (const id of ilIdleri) {
    const il = harita.iller[id];
    const [sx, sy] = il.sehir.nokta;
    out.push(`<circle cx="${sx}" cy="${sy}" r="2.4" fill="#222"/>`);
  }
  for (const id of ilIdleri) {
    const il = harita.iller[id];
    const ad = adlar[id] || id;
    const satirlar = satirla(ad);
    const [x, y] = il.etiket;
    satirlar.forEach((s, i) => {
      const yy = y + 4 + (i - (satirlar.length - 1) / 2) * 11;
      out.push(`<text x="${x}" y="${yy}" font-size="10" font-weight="bold" fill="#1d1d1d" text-anchor="middle" stroke="#ffffff" stroke-width="2.5" paint-order="stroke">${kacis(s)}</text>`);
    });
  }
  out.push('</svg>');
  return out.join('\n') + '\n';
}

// ---------------------------------------------------------------------------
// Komut satırı

function argDegeri(ad) {
  const i = process.argv.indexOf(ad);
  return i > 0 ? process.argv[i + 1] : undefined;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const haritaYolu = path.resolve(argDegeri('--harita') || VARSAYILAN_HARITA);
  const oyunYolu = path.resolve(argDegeri('--oyun') || VARSAYILAN_OYUN);
  const harita = JSON.parse(readFileSync(haritaYolu, 'utf8'));
  const oyun = JSON.parse(readFileSync(oyunYolu, 'utf8'));
  const sorunlar = haritaDenetle(harita, oyun);
  const onizleme = argDegeri('--onizleme');
  if (onizleme) {
    const hedef = path.resolve(onizleme);
    mkdirSync(path.dirname(hedef), { recursive: true });
    writeFileSync(hedef, onizlemeSvg(harita, oyun));
    console.log(`önizleme yazıldı: ${hedef}`);
  }
  if (sorunlar.length) {
    console.error(`HARİTA DENETİMİ BAŞARISIZ: ${sorunlar.length} sorun`);
    for (const s of sorunlar) console.error(' - ' + s);
    process.exit(1);
  }
  const boyut = Buffer.byteLength(readFileSync(haritaYolu));
  console.log(`harita denetimi geçti: ${Object.keys(harita.iller).length} il, ${Object.keys(harita.ulkeler).length} ülke, ` +
    `${(harita.adalar || []).length} ada, ${oyun.komsuluk.length} komşuluk, ${(harita.gecilmez || []).length} geçilmez; ` +
    `${(boyut / 1024).toFixed(1)} KB`);
}
