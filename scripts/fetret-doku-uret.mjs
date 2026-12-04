// FETRET zemin dokuları üreticisi: dört kusursuz döşenen (seamless) 512x512 WebP doku.
//   parsomen-acik / -orta / -koyu: geniş yumuşak lekelenme + yatay ağırlıklı kısa kâğıt lifleri + ince tanecik,
//   sarıya ve sepyaya kayan sıcak ton dalgalanması. Leke, delik, yanık, kenar kararması yok.
//   deniz: derin lacivert (--deniz-derin; açık deniz zemini) üstüne yatay hizalı, çok hafif dalga/akıntı çizgileri ve yumuşak lekelenme.
// Kusursuz döşeme: bütün gürültü alanları 512 periyotludur. Alanlar beyaz gürültünün frekans uzayında süzülmesiyle
// (FFT ile dairesel evrişim) üretilir; dairesel evrişim tanımı gereği periyodiktir. Lifler ve çizgiler kenardan
// taşınca öbür kenarda sürer (koordinatlar 512 modunda sarılır). Rastgelelik tohumludur (Math.random yok):
// aynı tohum aynı pikselleri verir.
// Piksel üretimi saf JS'tir (Float32Array); WebP kodlaması Playwright Chromium'da canvas.toDataURL ile yapılır.
// WebP kodlayıcı resmin kenarını bir blok sınırı gibi işler; kenarda küçük bir basamak kalmasın diye kalite ve
// görünüşü değiştirmeyen döngüsel kaydırma, ölçülen dikişe göre seçilir (bkz. uret). Kodlanmış baytlar
// Chromium'un libwebp sürümüne bağlıdır: başka sürüm biraz farklı (ama yine ölçülüp denetlenen) dosya üretir.
//
// Kullanım:
//   node scripts/fetret-doku-uret.mjs                    dört dokuyu üretir, ölçer; sınırlar tutarsa yazar
//   node scripts/fetret-doku-uret.mjs --denetle          var olan dosyaları yalnız ölçer (yazmaz)
//   node scripts/fetret-doku-uret.mjs --cikti <klasör>   başka klasöre yazar ya da oradan okur
// Ölçümler kodlanmış dosya tarayıcıda çözülerek yapılır: ortalama renk (hedefin ±4 içinde), göreli parlaklığın
// 1. ve 99. yüzdelik değerleri arasındaki WCAG oranı, sağ-sol ve alt-üst dikiş farkının iç komşu farkına oranı
// (≤ 1.5), bayt (≤ 40960). Bir sınır aşılırsa çıkış kodu 1 olur ve (üretimde) hiçbir dosya yazılmaz.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (ad, varsayilan) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : varsayilan;
};
const DENETLE = process.argv.includes("--denetle");
const CIKTI = path.resolve(arg("cikti", path.join(KOK, "public/games/fetret/varlik/doku")));

const N = 512; // dokunun kenarı; bütün gürültülerin periyodu
const BAYT_HEDEF = 30 * 1024; // tercih edilen üst sınır
const BAYT_SINIR = 40 * 1024; // kesin üst sınır
const RENK_PAYI = 4; // ortalama renk her kanalda hedefin bu kadar içinde kalmalı
const DIKIS_SINIRI = 1.5; // kenar farkı / iç komşu farkı

/**
 * Doku tarifleri. Ağırlıklar bileşenlerin birbirine oranıdır (8 bit renk birimi); toplam genlik, ham dokunun
 * parlaklık oynaklığı `hedefOran`a eşit olacak biçimde kendiliğinden ölçeklenir. Böylece üç parşömen aynı
 * görünür yoğunlukta olur ve kodlama sonrası oran, sınırın (azamiOran) güvenle altında kalır.
 */
const PARSOMEN_AGIRLIK = { leke: 1.0, lifDokusu: 0.5, lif: 4.5, lifSayisi: 1400, tane: 1.2, ton: 0.5 };
const DENIZ_AGIRLIK = { leke: 0.75, cizgi: 3.6, cizgiSayisi: 40, kipir: 0.45, tane: 1.2, ton: 0.7 };
const DOKULAR = [
  { ad: "parsomen-acik", tur: "parsomen", hedef: "#EBDDBA", tohum: "fetret-parsomen-acik-1", hedefOran: 1.165 },
  { ad: "parsomen-orta", tur: "parsomen", hedef: "#D8C497", tohum: "fetret-parsomen-orta-1", hedefOran: 1.165 },
  { ad: "parsomen-koyu", tur: "parsomen", hedef: "#BFA877", tohum: "fetret-parsomen-koyu-1", hedefOran: 1.165 },
  { ad: "deniz", tur: "deniz", hedef: "#16324A", tohum: "fetret-deniz-1", hedefOran: 1.22 },
].map((t) =>
  t.tur === "deniz"
    ? { ...t, azamiOran: 1.3, agirlik: DENIZ_AGIRLIK }
    : { ...t, azamiOran: 1.2, agirlik: PARSOMEN_AGIRLIK },
);

// ---------------------------------------------------------------------------
// Tohumlu rastgele sayı üreteci (FNV-1a ile tohumlanan mulberry32).

function uretec(metin) {
  let a = 2166136261;
  for (const c of metin) a = Math.imul(a ^ c.codePointAt(0), 16777619) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Normal dağılımlı sayı (Box-Muller). */
const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

const sar = (i) => ((i % N) + N) % N;

// ---------------------------------------------------------------------------
// FFT ile periyodik gürültü alanları.

/** Yerinde, yinelemeli taban-2 FFT (n ikinin kuvveti). ters=true ise ters dönüşüm (ölçeksiz). */
function fft(re, im, n, ters) {
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let boy = 2; boy <= n; boy <<= 1) {
    const yari = boy >> 1;
    const aci = ((ters ? 2 : -2) * Math.PI) / boy;
    for (let k = 0; k < yari; k++) {
      const wr = Math.cos(aci * k);
      const wi = Math.sin(aci * k);
      for (let i = k; i < n; i += boy) {
        const j = i + yari;
        const vr = re[j] * wr - im[j] * wi;
        const vi = re[j] * wi + im[j] * wr;
        re[j] = re[i] - vr;
        im[j] = im[i] - vi;
        re[i] += vr;
        im[i] += vi;
      }
    }
  }
}

/** İki boyutlu FFT: önce satırlar, sonra sütunlar. */
function fft2(re, im, ters) {
  const sr = new Float64Array(N);
  const si = new Float64Array(N);
  for (let y = 0; y < N; y++) {
    sr.set(re.subarray(y * N, y * N + N));
    si.set(im.subarray(y * N, y * N + N));
    fft(sr, si, N, ters);
    re.set(sr, y * N);
    im.set(si, y * N);
  }
  for (let x = 0; x < N; x++) {
    for (let y = 0; y < N; y++) {
      sr[y] = re[y * N + x];
      si[y] = im[y * N + x];
    }
    fft(sr, si, N, ters);
    for (let y = 0; y < N; y++) {
      re[y * N + x] = sr[y];
      im[y * N + x] = si[y];
    }
  }
}

/** Ortalaması 0, standart sapması 1 olacak biçimde ölçekler (yerinde). */
function standartla(alan) {
  let t = 0;
  for (const v of alan) t += v;
  const ort = t / alan.length;
  let k = 0;
  for (const v of alan) k += (v - ort) ** 2;
  const s = Math.sqrt(k / alan.length) || 1;
  for (let i = 0; i < alan.length; i++) alan[i] = (alan[i] - ort) / s;
  return alan;
}

/**
 * Süzülmüş gürültü alanı: beyaz gürültü → FFT → süzgeç(fx, fy) ile çarp → ters FFT. fx, fy işaretli tam sayı
 * frekanstır (512 piksellik karoda kaç dalga). Süzgeç çift fonksiyon olduğundan sonuç gerçeldir; dairesel
 * evrişim olduğundan 512 periyotludur. Sonuç standartlanır.
 */
function suzulmus(r, suzgec) {
  const re = new Float64Array(N * N);
  const im = new Float64Array(N * N);
  for (let i = 0; i < re.length; i++) re[i] = normal(r);
  fft2(re, im, false);
  for (let y = 0; y < N; y++) {
    const fy = y < N / 2 ? y : y - N;
    for (let x = 0; x < N; x++) {
      const fx = x < N / 2 ? x : x - N;
      const h = suzgec(fx, fy);
      re[y * N + x] *= h;
      im[y * N + x] *= h;
    }
  }
  fft2(re, im, true);
  return standartla(Float32Array.from(re));
}

/** Alçak frekansları yumuşakça kesen çarpan: f < alt iken ~0, f > alt iken ~1. */
const altKesim = (f, alt) => 1 - Math.exp(-((f / alt) ** 4));

/**
 * Geniş, yumuşak lekelenme süzgeci: 1/f^us genlikli (bulutsu) bant. Karoda 1-2 dalgalık en büyük ölçek bastırılır;
 * yoksa 512 pikselde bir tekrar eden iri lekeler döşemenin ızgarasını ele verir.
 */
const lekeSuzgeci = (alt, ust, us = 1) => (fx, fy) => {
  const f = Math.hypot(fx, fy);
  return f === 0 ? 0 : (altKesim(f, alt) * Math.exp(-((f / ust) ** 2))) / f ** us;
};

/**
 * İnce tanecik: süzülmemiş (beyaz) gürültü, piksel başına bağımsız. Komşu pikseller arasındaki farkı her
 * yönde eşit artırır; WebP'nin 4x4 blok sınırlarında bıraktığı küçük basamakları (resmin kenarı da bir blok
 * sınırıdır) içinde eritir. Yumuşatılmış taneye göre aynı dikiş payını daha az baytla verir.
 */
function beyaz(r) {
  const alan = new Float32Array(N * N);
  for (let i = 0; i < alan.length; i++) alan[i] = normal(r);
  return standartla(alan);
}

/** Yönlü (anizotrop) süzgeç: x'te ax, y'de ay genişlikli Gauss. ax < ay ise desen yatayda uzar. */
const yonluSuzgec = (ax, ay) => (fx, fy) => Math.exp(-((fx / ax) ** 2) - (fy / ay) ** 2);

/** Çift doğrusal nokta bırakma; koordinatlar sarılır, kenardan taşan iz öbür yanda sürer. */
function birak(alan, px, py, deger) {
  const x0 = Math.floor(px);
  const y0 = Math.floor(py);
  const fx = px - x0;
  const fy = py - y0;
  const xa = sar(x0);
  const xb = sar(x0 + 1);
  const ya = sar(y0) * N;
  const yb = sar(y0 + 1) * N;
  alan[ya + xa] += deger * (1 - fx) * (1 - fy);
  alan[ya + xb] += deger * fx * (1 - fy);
  alan[yb + xa] += deger * (1 - fx) * fy;
  alan[yb + xb] += deger * fx * fy;
}

/**
 * Kâğıt lifleri: kısa, hafif kavisli, yatay ağırlıklı (çoğu ±6° içinde, az bir kısmı daha eğik) ince çizgiler;
 * uçlara doğru incelir. Açık ve koyu lifler karışıktır. Birim: en güçlü lifin tepe değeri ≈ 1 (yarım piksel
 * adımla iki paralel iz bırakılır; 1 piksellik çizgi WebP kodlamasında silinir).
 */
function lifler(r, adet) {
  const alan = new Float32Array(N * N);
  for (let n = 0; n < adet; n++) {
    const cx = r() * N;
    const cy = r() * N;
    const boy = 4 + 20 * r() ** 2;
    const aci = normal(r) * 0.1 + (r() < 0.1 ? normal(r) * 0.4 : 0);
    const guc = (r() < 0.55 ? 1 : -0.85) * (0.4 + 0.6 * r());
    const egri = normal(r) * 0.6;
    const dx = Math.cos(aci);
    const dy = Math.sin(aci);
    const adim = Math.ceil(boy * 2);
    for (let s = 0; s <= adim; s++) {
      const t = s / adim - 0.5;
      const buk = egri * (1 - 4 * t * t);
      const sivri = Math.sin(Math.PI * (t + 0.5)) ** 0.7;
      const px = cx + dx * t * boy - dy * buk;
      const py = cy + dy * t * boy + dx * buk;
      birak(alan, px, py, guc * sivri * 0.3);
      birak(alan, px - dy * 0.7, py + dx * 0.7, guc * sivri * 0.3); // ikinci iz: lif ≈ 1.5-2 px kalınlıkta

    }
  }
  return alan;
}

/** Bir alanın yatay ve dikey türevi (sarılı merkezi fark). */
function egim(alan) {
  const gx = new Float32Array(N * N);
  const gy = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      gx[y * N + x] = (alan[y * N + sar(x + 1)] - alan[y * N + sar(x - 1)]) / 2;
      gy[y * N + x] = (alan[sar(y + 1) * N + x] - alan[sar(y - 1) * N + x]) / 2;
    }
  }
  return { gx, gy };
}

/** Yumuşak kırpma: küçük değerlere dokunmaz, uç değerleri ±sinir'a doğru sıkıştırır (göze batan tek leke olmasın). */
const yumusakKirp = (v, sinir) => sinir * Math.tanh(v / sinir);

const yumusakBasamak = (a, b, t) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

// ---------------------------------------------------------------------------
// Renk yardımcıları.

const onaltilik = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const onaltiliYaz = (m) => "#" + m.map((v) => Math.round(v).toString(16).padStart(2, "0").toUpperCase()).join("");
const dogrusal = (s8) => {
  const s = s8 / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const LUMA = [0.2126, 0.7152, 0.0722];

/**
 * Ton kayması yönünü göreli parlaklığa dik hâle getirir (birinci dereceden): kayma rengi değiştirir ama
 * parlaklığı (dolayısıyla üstteki yazının kontrastını) neredeyse değiştirmez.
 */
function parlaklikNotr(yon, C) {
  const g = C.map((c, i) => LUMA[i] * (dogrusal(c + 0.5) - dogrusal(c - 0.5)));
  const gg = g.reduce((t, v) => t + v * v, 0);
  const iz = yon.reduce((t, v, i) => t + v * g[i], 0) / gg;
  return yon.map((v, i) => v - iz * g[i]);
}

// ---------------------------------------------------------------------------
// Doku bileşimi. Çıktı: { C, acik, ton } — acik: orantılı açıklık değişimi (8 bit birimi, ortalama kanala göre),
// ton: [R,G,B] ton kayması alanı (üç kanallı). Genlikler sonra ortak bir çarpanla ölçeklenir.

function parsomen(tarif) {
  const r = uretec(tarif.tohum);
  const C = onaltilik(tarif.hedef);
  const a = tarif.agirlik;
  // 15-150 px'lik yumuşak bulutlanma; uçları sıkıştırılır: tekrarı ele veren belirgin tek bulut kalmaz.
  const leke = suzulmus(r, lekeSuzgeci(3.5, 36, 0.8)).map((v) => yumusakKirp(v, 1.6));
  const lifDokusu = suzulmus(r, yonluSuzgec(18, 150)); // her yerde, yatayda 5-7 kat uzun ince lif dokusu
  // Tek tek seçilebilen kısa lifler; üst üste binen liflerin toplamı kırpılır (tekrarda göze batan parlak çizgi olmasın).
  const lif = lifler(r, a.lifSayisi).map((v) => yumusakKirp(v, 0.9));
  const tane = beyaz(r);
  // Ton: tek alan; artı yönü sarıya, eksi yönü sepyaya kayar. İkisi de sıcaktır: grileşen ya da yeşillenen yer
  // olmaz. Koyu bulutlar biraz daha sepyadır. En iri ölçek (karoda 1-2 dalga) bastırılır: tekrar göze batmasın.
  const tonKendi = suzulmus(r, lekeSuzgeci(2.2, 7));
  const SARI = parlaklikNotr([0.8, 0.4, -4.5], C);
  const SEPYA = parlaklikNotr([1.8, -0.7, -3.0], C);
  const acik = new Float32Array(N * N);
  const ton = new Float32Array(N * N * 3);
  for (let k = 0; k < N * N; k++) {
    acik[k] = leke[k] * a.leke + lifDokusu[k] * a.lifDokusu + lif[k] * a.lif + tane[k] * a.tane;
    const t = yumusakKirp(0.75 * tonKendi[k] + 0.5 * leke[k], 1.3);
    const sari = Math.max(t, 0) * a.ton;
    const sepya = Math.max(-t, 0) * a.ton;
    for (let c = 0; c < 3; c++) ton[k * 3 + c] = sari * SARI[c] + sepya * SEPYA[c];
  }
  return { C, acik, ton };
}

/**
 * Deniz: akıntı çizgileri φ(x, y) = y + D(x, y) işlevinin eş değer eğrileridir; D yatayda uzun, dikeyde yavaş
 * değişen bir kayma alanıdır (dikey türevi 1'den küçük kalır), bu yüzden çizgiler hiç kapanmaz, kesişmez; yan
 * yana, yatay hizalı, dalgalı uzanır. Aralık 512'yi tam böler: φ(x, y + 512) = φ + 512 olduğundan çizgiler
 * alt kenardan üst kenara kesintisiz geçer. Görünürlük yatayda uzamış bir maskeyle açılıp kapanır: çizgiler
 * akıntı demetleri gibi belirip söner, düzenli bir çizgili kumaş görünmez.
 */
function deniz(tarif) {
  const r = uretec(tarif.tohum);
  const C = onaltilik(tarif.hedef);
  const a = tarif.agirlik;
  const leke = suzulmus(r, lekeSuzgeci(3.5, 30, 0.8)).map((v) => yumusakKirp(v, 1.6));
  const kaymaD = suzulmus(r, yonluSuzgec(4.5, 3.2)); // iri, yatay kıvrım
  const kipirD = suzulmus(r, yonluSuzgec(22, 6)); // küçük dalgacık
  const D = new Float32Array(N * N);
  for (let k = 0; k < N * N; k++) D[k] = kaymaD[k] * 9 + kipirD[k] * 1.1;
  const { gx, gy } = egim(D);
  const ARALIK = N / a.cizgiSayisi; // piksel; 512'yi tam böler
  const maske = suzulmus(r, yonluSuzgec(2.2, 7)); // akıntı demetleri: yatayda uzun görünürlük bölgeleri
  const kipir = suzulmus(r, yonluSuzgec(40, 160)); // suyun yatay ince kıpırtısı
  const tane = beyaz(r);
  const tonAlani = suzulmus(r, lekeSuzgeci(2.6, 10));
  const CAMGOBEGI = parlaklikNotr([-1.6, 1.4, 0.9], C);
  const acik = new Float32Array(N * N);
  const ton = new Float32Array(N * N * 3);
  for (let y = 0, k = 0; y < N; y++) {
    for (let x = 0; x < N; x++, k++) {
      const phi = (y + D[k]) / ARALIK;
      const kesir = phi - Math.floor(phi);
      const g = Math.hypot(gx[k], 1 + gy[k]); // |∇φ| (piksel başına)
      const uzaklik = (Math.min(kesir, 1 - kesir) * ARALIK) / g; // en yakın çizgiye piksel uzaklığı
      const cizgi = 1 - yumusakBasamak(0.35, 1.3, uzaklik);
      const gorunur = yumusakBasamak(-0.2, 1.4, maske[k]);
      acik[k] = leke[k] * a.leke + cizgi * gorunur * a.cizgi + kipir[k] * a.kipir + tane[k] * a.tane;
      for (let c = 0; c < 3; c++) ton[k * 3 + c] = tonAlani[k] * CAMGOBEGI[c] * a.ton;
    }
  }
  return { C, acik, ton };
}

/** Ortak çarpanla RGB (kayan noktalı, 0-255) üretir; ortalama henüz düzeltilmemiştir. */
function birlestir({ C, acik, ton }, carpan) {
  const ortC = (C[0] + C[1] + C[2]) / 3;
  const rgb = new Float32Array(N * N * 3);
  for (let k = 0; k < N * N; k++) {
    for (let c = 0; c < 3; c++) rgb[k * 3 + c] = C[c] + carpan * ((acik[k] * C[c]) / ortC + ton[k * 3 + c]);
  }
  return rgb;
}

// ---------------------------------------------------------------------------
// Ölçüm.

const DOGRUSAL = Array.from({ length: 256 }, (_, i) => dogrusal(i));

/** Göreli parlaklığın 1. ve 99. yüzdelik değerleri arasındaki WCAG oranı. al(k, c) piksel k'nın c kanalını verir. */
function oynaklik(al) {
  const L = new Float32Array(N * N);
  for (let k = 0; k < N * N; k++) {
    L[k] = LUMA[0] * DOGRUSAL[al(k, 0)] + LUMA[1] * DOGRUSAL[al(k, 1)] + LUMA[2] * DOGRUSAL[al(k, 2)];
  }
  L.sort();
  const p1 = L[Math.floor(0.01 * (L.length - 1))];
  const p99 = L[Math.floor(0.99 * (L.length - 1))];
  return (p99 + 0.05) / (p1 + 0.05);
}

/** Çözülmüş RGBA üstünde bütün ölçümler. */
function olc(rgba) {
  const toplam = [0, 0, 0];
  for (let k = 0; k < N * N; k++) for (let c = 0; c < 3; c++) toplam[c] += rgba[k * 4 + c];
  const ortalama = toplam.map((t) => t / (N * N));
  // Dikiş: 511. ile 0. sütun (satır) arasındaki ortalama mutlak fark / iç komşu sütunların (satırların) farkı.
  const fark = (k1, k2) =>
    Math.abs(rgba[k1] - rgba[k2]) + Math.abs(rgba[k1 + 1] - rgba[k2 + 1]) + Math.abs(rgba[k1 + 2] - rgba[k2 + 2]);
  let icX = 0;
  let kenarX = 0;
  let icY = 0;
  let kenarY = 0;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N - 1; x++) icX += fark((y * N + x) * 4, (y * N + x + 1) * 4);
    kenarX += fark((y * N + N - 1) * 4, y * N * 4);
  }
  for (let x = 0; x < N; x++) {
    for (let y = 0; y < N - 1; y++) icY += fark((y * N + x) * 4, ((y + 1) * N + x) * 4);
    kenarY += fark(((N - 1) * N + x) * 4, x * 4);
  }
  return {
    ortalama,
    oynaklik: oynaklik((k, c) => rgba[k * 4 + c]),
    dikisX: kenarX / N / (icX / (N * (N - 1))),
    dikisY: kenarY / N / (icY / (N * (N - 1))),
  };
}

function denetim(tarif, o, bayt) {
  const C = onaltilik(tarif.hedef);
  const hatalar = [];
  o.ortalama.forEach((m, c) => {
    if (Math.abs(m - C[c]) > RENK_PAYI) hatalar.push(`ortalama ${"RGB"[c]} ${m.toFixed(1)} (hedef ${C[c]})`);
  });
  if (o.oynaklik > tarif.azamiOran) hatalar.push(`oynaklık ${o.oynaklik.toFixed(3)} > ${tarif.azamiOran}`);
  if (o.dikisX > DIKIS_SINIRI) hatalar.push(`sütun dikişi ${o.dikisX.toFixed(2)} > ${DIKIS_SINIRI}`);
  if (o.dikisY > DIKIS_SINIRI) hatalar.push(`satır dikişi ${o.dikisY.toFixed(2)} > ${DIKIS_SINIRI}`);
  if (bayt > BAYT_SINIR) hatalar.push(`${bayt} bayt > ${BAYT_SINIR}`);
  return hatalar;
}

function raporla(tarif, o, bayt, ek = "") {
  const C = onaltilik(tarif.hedef);
  const sapma = o.ortalama.map((m, c) => (m - C[c] >= 0 ? "+" : "") + (m - C[c]).toFixed(1)).join("/");
  const hatalar = denetim(tarif, o, bayt);
  console.log(
    `${tarif.ad.padEnd(14)} ortalama ${onaltiliYaz(o.ortalama)} (hedef ${tarif.hedef}, sapma ${sapma})` +
      ` | oynaklık ${o.oynaklik.toFixed(3)} (≤ ${tarif.azamiOran})` +
      ` | dikiş sütun ${o.dikisX.toFixed(2)} satır ${o.dikisY.toFixed(2)} (≤ ${DIKIS_SINIRI})` +
      ` | ${bayt} bayt${ek} | ${hatalar.length ? "HATA: " + hatalar.join("; ") : "tamam"}`,
  );
  return hatalar;
}

// ---------------------------------------------------------------------------
// Tarayıcıda WebP kodlama ve çözme.

async function tarayiciAc() {
  const tarayici = await chromium.launch({
    headless: true,
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
    args: ["--no-sandbox"],
  });
  const sayfa = await tarayici.newPage();
  await sayfa.setContent("<!doctype html><title>doku</title>");
  return { tarayici, sayfa };
}

/** RGBA baytlarını verilen kalitelerin her biriyle WebP'ye kodlar; Buffer dizisi döner. */
async function kodla(sayfa, rgba, kaliteler) {
  const sonuc = await sayfa.evaluate(
    ({ veri, kaliteler, n }) => {
      const ikili = atob(veri);
      const ham = new Uint8ClampedArray(ikili.length);
      for (let i = 0; i < ikili.length; i++) ham[i] = ikili.charCodeAt(i);
      const tuval = document.createElement("canvas");
      tuval.width = n;
      tuval.height = n;
      tuval.getContext("2d").putImageData(new ImageData(ham, n, n), 0, 0);
      return kaliteler.map((q) => tuval.toDataURL("image/webp", q).split(",")[1]);
    },
    { veri: Buffer.from(rgba.buffer, rgba.byteOffset, rgba.byteLength).toString("base64"), kaliteler, n: N },
  );
  return sonuc.map((b) => Buffer.from(b, "base64"));
}

/** WebP baytlarını tarayıcıda çözer; RGBA Uint8Array döner. */
async function coz(sayfa, webp) {
  const b64 = await sayfa.evaluate(
    async ({ veri, n }) => {
      const resim = new Image();
      resim.src = `data:image/webp;base64,${veri}`;
      await resim.decode();
      if (resim.naturalWidth !== n || resim.naturalHeight !== n) {
        throw new Error(`boyut ${resim.naturalWidth}x${resim.naturalHeight}, beklenen ${n}x${n}`);
      }
      const tuval = document.createElement("canvas");
      tuval.width = n;
      tuval.height = n;
      const ctx = tuval.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(resim, 0, 0);
      const d = ctx.getImageData(0, 0, n, n).data;
      let s = "";
      for (let i = 0; i < d.length; i += 0x8000) s += String.fromCharCode.apply(null, d.subarray(i, i + 0x8000));
      return btoa(s);
    },
    { veri: Buffer.from(webp).toString("base64"), n: N },
  );
  return new Uint8Array(Buffer.from(b64, "base64"));
}

/** Kayan noktalı RGB'yi kaydırarak RGBA baytlarına çevirir. */
function baytla(rgb, kaydir) {
  const rgba = new Uint8ClampedArray(N * N * 4);
  for (let k = 0; k < N * N; k++) {
    for (let c = 0; c < 3; c++) rgba[k * 4 + c] = Math.round(rgb[k * 3 + c] + kaydir[c]);
    rgba[k * 4 + 3] = 255;
  }
  return rgba;
}

/** Ortalamayı tam hedefe getiren kaydırma. */
function ortalamaKaydir(rgb, C) {
  const ort = [0, 0, 0];
  for (let k = 0; k < N * N; k++) for (let c = 0; c < 3; c++) ort[c] += rgb[k * 3 + c];
  return C.map((h, c) => h - ort[c] / (N * N));
}

/** Ham (kodlanmamış) dokunun oynaklığını hedefOran'a getiren ortak genlik çarpanı (ikiye bölme araması). */
function carpanBul(bilesen, hedefOran) {
  let alt = 0;
  let ust = 8;
  for (let i = 0; i < 22; i++) {
    const orta = (alt + ust) / 2;
    const rgb = birlestir(bilesen, orta);
    const kay = ortalamaKaydir(rgb, bilesen.C);
    const al = (k, c) => Math.min(255, Math.max(0, Math.round(rgb[k * 3 + c] + kay[c])));
    if (oynaklik(al) > hedefOran) ust = orta;
    else alt = orta;
  }
  return alt;
}

// Denenecek kaliteler (1.0 Chromium'da kayıpsız WebP demektir; dokular için çok büyük, denenmez).
const KALITELER = [0.97, 0.96, 0.95, 0.94, 0.93, 0.92, 0.91, 0.9, 0.89, 0.88, 0.86, 0.84];
const DIKIS_TERCIH = 1.35; // sınırın (1.5) altında rahat pay

/** Dokuyu döngüsel kaydırır (dx, dy piksel). Periyodik doku için görünüş aynıdır; yalnız kenara düşen yer değişir. */
function dongusel(rgb, dx, dy) {
  const s = new Float32Array(N * N * 3);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const k = (sar(y + dy) * N + sar(x + dx)) * 3;
      s.set(rgb.subarray(k, k + 3), (y * N + x) * 3);
    }
  }
  return s;
}

/**
 * Üretir, kodlar, çözer ve ölçer. WebP 4x4 bloklarla kodlar ve resmin kenarı her zaman bir blok sınırıdır;
 * kenardaki kodlama hatası, kenara düşen içeriğe göre değişir. Bu yüzden periyodik doku birkaç döngüsel
 * kaydırmayla (görünüşü değiştirmez) ve birkaç kaliteyle kodlanır; bütün ölçütleri tutanlar arasından şu
 * sırayla seçilir: dikişi DIKIS_TERCIH altında kalan, bayt hedefine (30 KB) sığan, (sığıyorsa) kalitesi en
 * yüksek / (sığmıyorsa) baytı en az olan, dikişi en küçük olan. Kodlamanın ortalama renkte yarattığı küçük kayma ölçülüp girdiye ters yönde eklenir.
 */
async function uret(sayfa, tarif) {
  const bilesen = tarif.tur === "deniz" ? deniz(tarif) : parsomen(tarif);
  const carpan = carpanBul(bilesen, tarif.hedefOran);
  const ham = birlestir(bilesen, carpan);
  const r = uretec(`${tarif.tohum}/kaydirma`);
  const kaymalar = [[0, 0], ...Array.from({ length: 7 }, () => [Math.floor(r() * N), Math.floor(r() * N)])];
  const anahtar = (a) => [
    a.hatalar ? 1 : 0,
    Math.max(a.o.dikisX, a.o.dikisY) <= DIKIS_TERCIH ? 0 : 1,
    a.bayt <= BAYT_HEDEF ? 0 : 1,
    a.bayt <= BAYT_HEDEF ? -a.q : a.bayt,
    Math.max(a.o.dikisX, a.o.dikisY),
  ];
  const once = (a, b) => {
    const ka = anahtar(a);
    const kb = anahtar(b);
    for (let i = 0; i < ka.length; i++) if (ka[i] !== kb[i]) return ka[i] < kb[i];
    return false;
  };
  let enIyi = null;
  for (const [dx, dy] of kaymalar) {
    const rgb = dongusel(ham, dx, dy);
    let kaydir = ortalamaKaydir(rgb, bilesen.C);
    // Ortalama düzeltmesi: bir kez orta kaliteyle kodlanıp ölçülen kayma girdiye ters yönde eklenir.
    const [deneme] = await kodla(sayfa, baytla(rgb, kaydir), [0.92]);
    const sapma = olc(await coz(sayfa, deneme)).ortalama.map((m, c) => bilesen.C[c] - m);
    kaydir = kaydir.map((v, c) => v + sapma[c]);
    const adaylar = await kodla(sayfa, baytla(rgb, kaydir), KALITELER);
    for (let i = 0; i < KALITELER.length; i++) {
      const webp = adaylar[i];
      if (webp.length > BAYT_SINIR) continue;
      const o = olc(await coz(sayfa, webp));
      const aday = { webp, o, q: KALITELER[i], bayt: webp.length, hatalar: denetim(tarif, o, webp.length).length };
      aday.ek = `, kalite ${aday.q.toFixed(2)}, kaydırma ${dx},${dy}, genlik çarpanı ${carpan.toFixed(2)}`;
      if (!enIyi || once(aday, enIyi)) enIyi = aday;
    }
  }
  if (!enIyi) throw new Error(`${tarif.ad}: hiçbir kalite ${BAYT_SINIR} bayta sığmadı`);
  return enIyi;
}

// ---------------------------------------------------------------------------

/** Komut satırı: üret ya da (--denetle) yalnız ölç. Dışarıdan içe aktarılınca çalışmaz. */
async function ana() {
  const { tarayici, sayfa } = await tarayiciAc();
  let basarisiz = 0;
  try {
    if (DENETLE) {
      for (const tarif of DOKULAR) {
        const webp = readFileSync(path.join(CIKTI, `${tarif.ad}.webp`));
        if (raporla(tarif, olc(await coz(sayfa, webp)), webp.length).length) basarisiz++;
      }
    } else {
      const uretilen = [];
      for (const tarif of DOKULAR) {
        const { webp, o, ek } = await uret(sayfa, tarif);
        if (raporla(tarif, o, webp.length, ek).length) basarisiz++;
        uretilen.push([tarif, webp]);
      }
      if (basarisiz) {
        console.error(`${basarisiz} doku sınırı aşıyor; dosyalar yazılmadı.`);
      } else {
        mkdirSync(CIKTI, { recursive: true });
        for (const [tarif, webp] of uretilen) writeFileSync(path.join(CIKTI, `${tarif.ad}.webp`), webp);
        console.log(`Yazıldı: ${path.relative(KOK, CIKTI) || "."}/ (${uretilen.length} dosya)`);
      }
    }
  } finally {
    await tarayici.close();
  }
  if (basarisiz) process.exitCode = 1;
}

export { DOKULAR, coz, olc, raporla, tarayiciAc, uret };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await ana();
