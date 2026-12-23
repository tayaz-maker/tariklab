// FETRET kabartma haritası: ülke adının yeri. Saf hesap (DOM ve WebGL yok); testi scripts/fetret-harita-kabartma.test.mjs.
//
// Ad, ülkenin en geniş yerinden geçen hafif bir yay boyunca, toprağa sığan en büyük boyda yazılır (grand strategy
// haritalarındaki gibi): toprak büyüdükçe ad da büyür, uzak iki parçaya bölünmüş ülkede her parçaya ayrı ad düşer.
// Yöntem: toprağın ızgarasında her hücrenin sınıra uzaklığı bir kez hesaplanır; aday eğriler bu uzaklığa göre sınanır.

/** Kare uzaklık dönüşümü, tek satır (Felzenszwalb ve Huttenlocher). f: girdi, d: çıktı. */
function satirDonusumu(f, n, d, v, z) {
  let k = 0;
  v[0] = 0;
  z[0] = -1e20;
  z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s;
    do {
      const r = v[k];
      s = (f[q] - f[r] + q * q - r * r) / (2 * (q - r));
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k];
    d[q] = (q - r) * (q - r) + f[r];
  }
}

/**
 * Her hücrenin, etiketi kendisinden farklı en yakın hücreye uzaklığı (hücre). Etiketi 0 olan hücre (deniz, sahipsiz)
 * sıfırdır.
 */
export function uzaklikHaritasi(etiket, w, h) {
  const g = new Float64Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const e = etiket[i];
      const kenar = !e || (x > 0 && etiket[i - 1] !== e) || (x < w - 1 && etiket[i + 1] !== e) || (y > 0 && etiket[i - w] !== e) || (y < h - 1 && etiket[i + w] !== e);
      g[i] = kenar ? 0 : 1e10;
    }
  const n = Math.max(w, h);
  const [f, d, v, z] = [new Float64Array(n), new Float64Array(n), new Int32Array(n), new Float64Array(n + 1)];
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = g[y * w + x];
    satirDonusumu(f, h, d, v, z);
    for (let y = 0; y < h; y++) g[y * w + x] = d[y];
  }
  const c = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = g[y * w + x];
    satirDonusumu(f, w, d, v, z);
    for (let x = 0; x < w; x++) c[y * w + x] = etiket[y * w + x] ? Math.sqrt(d[x]) + 0.5 : 0;
  }
  return c;
}

/** Aynı etiketli bitişik hücre kümeleri: [{ etiket, hucreler, no, izgara }], büyükten küçüğe. `enAz`dan küçükler atlanır. */
export function parcalar(etiket, w, h, enAz = 12) {
  const gorulen = new Uint16Array(w * h); // hücrenin parça numarası (1'den başlar)
  const sonuc = [];
  let no = 0;
  const yigin = [];
  for (let i0 = 0; i0 < etiket.length; i0++) {
    const e = etiket[i0];
    if (!e || gorulen[i0]) continue;
    const hucreler = [];
    yigin.push(i0);
    gorulen[i0] = ++no;
    while (yigin.length) {
      const i = yigin.pop();
      hucreler.push(i);
      const x = i % w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
        if (j >= 0 && j < etiket.length && !gorulen[j] && etiket[j] === e) {
          gorulen[j] = no;
          yigin.push(j);
        }
    }
    if (hucreler.length >= enAz) sonuc.push({ etiket: e, hucreler, no, izgara: gorulen });
  }
  return sonuc.sort((a, b) => b.hucreler.length - a.hucreler.length);
}

const ACILAR = [0, 10, -10, 20, -20, 32, -32, 46, -46, 62, -62];
const HARF_YARI = 0.41; // büyük harfin yarı boyu ve payı (em): sınıra değmesin
const EN_COK_DONUS = 0.85; // yazının başı ile sonu arasındaki en büyük dönüş (radyan)

/**
 * Parçanın adı nereye, hangi boyda yazılır? `oran`: adın 1 em boydaki doğal genişliği (em); `harf`: harf sayısı;
 * `uz`: uzaklikHaritasi; `hucre`: hücrenin harita birimi boyu; [ox, oy]: ızgaranın köşesi.
 * Dönen: { boy, ek, noktalar: [[x, y], ...] } — boy: em (harita birimi), ek: harf başına ek aralık (em), noktalar:
 * yazının orta çizgisi boyunca, soldan sağa eşit aralıklı. Sığacak yer yoksa null. `kacin`: üstüne binilmesi istenmeyen
 * kutular (harita birimi [x0, y0, x1, y1]; başkentin adı ve ordusu): ad az küçülerek yanlarından geçebiliyorsa geçer.
 */
export function adYeri(parca, uz, w, h, { oran, harf, hucre, ox, oy, enCok = 90, enAz = 6, kacin = [] }) {
  const { hucreler, no, izgara } = parca;
  // Ağırlıklı orta ve asal eksen: kalın yerler ağır basar.
  let [t, mx, my] = [0, 0, 0];
  for (const i of hucreler) {
    const a = uz[i] * uz[i];
    t += a;
    mx += a * (i % w);
    my += a * ((i / w) | 0);
  }
  if (!t) return null;
  mx /= t;
  my /= t;
  let [xx, yy, xy] = [0, 0, 0];
  for (const i of hucreler) {
    const a = uz[i] * uz[i];
    const [dx, dy] = [(i % w) - mx, ((i / w) | 0) - my];
    xx += a * dx * dx;
    yy += a * dy * dy;
    xy += a * dx * dy;
  }
  const asal = (0.5 * Math.atan2(2 * xy, xx - yy) * 180) / Math.PI;
  const acilar = [...new Set([Math.max(-66, Math.min(66, asal)), ...ACILAR])];
  const adim = Math.max(1, Math.floor(hucreler.length / 700));
  const uzAl = (x, y) => {
    const [i, j] = [Math.round(x), Math.round(y)];
    if (i < 0 || j < 0 || i >= w || j >= h) return 0;
    const k = j * w + i;
    return izgara[k] === no ? uz[k] : 0;
  };
  const kacinHucre = kacin.map(([a, b, c2, d2]) => [(a - ox) / hucre, (b - oy) / hucre, (c2 - ox) / hucre, (d2 - oy) / hucre]);
  /** Yazının kaçınılacak kutulara binen payı (0-1). */
  const binme = (nokta, bas, son, em) => {
    if (!kacinHucre.length) return 0;
    let n = 0;
    const y = em * 0.36;
    for (let i = 0; i <= 14; i++) {
      const [px, py] = nokta[Math.round(bas + ((son - bas) * i) / 14)];
      if (kacinHucre.some(([a, b, c2, d2]) => px + y > a && px - y < c2 && py + y > b && py - y < d2)) n++;
    }
    return n / 15;
  };
  let en = null;
  for (const derece of acilar) {
    const aci = (derece * Math.PI) / 180;
    const [c, s] = [Math.cos(aci), Math.sin(aci)];
    // Eğri: v = a u² + b u + d; kalın yerlerden geçsin diye ağırlıklı en küçük kareler.
    let [s0, s1, s2, s3, s4, t0, t1, t2, u0, u1] = [0, 0, 0, 0, 0, 0, 0, 0, Infinity, -Infinity];
    for (let q = 0; q < hucreler.length; q += adim) {
      const i = hucreler[q];
      const [dx, dy] = [(i % w) - mx, ((i / w) | 0) - my];
      const u = dx * c + dy * s;
      const v = -dx * s + dy * c;
      const a = uz[i] * uz[i];
      const uu = u * u;
      s0 += a;
      s1 += a * u;
      s2 += a * uu;
      s3 += a * uu * u;
      s4 += a * uu * uu;
      t0 += a * v;
      t1 += a * u * v;
      t2 += a * uu * v;
      if (u < u0) u0 = u;
      if (u > u1) u1 = u;
    }
    const det = s4 * (s2 * s0 - s1 * s1) - s3 * (s3 * s0 - s1 * s2) + s2 * (s3 * s1 - s2 * s2);
    const egriler = [[0, 0, 0]];
    if (Math.abs(det) > 1e-6) {
      const a = (t2 * (s2 * s0 - s1 * s1) - s3 * (t1 * s0 - s1 * t0) + s2 * (t1 * s1 - s2 * t0)) / det;
      const b = (s4 * (t1 * s0 - t0 * s1) - t2 * (s3 * s0 - s1 * s2) + s2 * (s3 * t0 - t1 * s2)) / det;
      const d = (s4 * (s2 * t0 - s1 * t1) - s3 * (s3 * t0 - t1 * s2) + t2 * (s3 * s1 - s2 * s2)) / det;
      const enA = EN_COK_DONUS / (2 * Math.max(8, u1 - u0));
      const [ka, kb] = [Math.max(-enA, Math.min(enA, a)), Math.max(-0.5, Math.min(0.5, b))];
      egriler.push([ka, kb, d], [ka / 2, kb / 2, d / 2]);
    }
    if (kacinHucre.length) for (const [a, b, d] of [...egriler]) for (const k of [-9, -5, 5, 9]) egriler.push([a, b, d + (k * 3) / hucre]);
    for (const [a, b, d] of egriler) {
      const n = Math.max(4, Math.ceil(u1 - u0));
      const nokta = [];
      const boy = [0];
      for (let i = 0; i <= n; i++) {
        const u = u0 + ((u1 - u0) * i) / n;
        const v = a * u * u + b * u + d;
        const [x, y] = [mx + u * c - v * s, my + u * s + v * c];
        nokta.push([x, y, uzAl(x, y)]);
        if (i) boy.push(boy[i - 1] + Math.hypot(x - nokta[i - 1][0], y - nokta[i - 1][1]));
      }
      const ucAci = Math.abs(derece) + Math.abs(Math.atan(b) * 57.3) * 0.5;
      const egimCezasi = 1 - 0.0042 * ucAci - (ucAci > 50 ? 0.12 : 0);
      const enKalin = Math.max(...nokta.map((q) => q[2]));
      // Büyükten küçüğe: bu boyda adın sığdığı en uzun aralık var mı?
      let deneme = 0;
      for (let em = Math.min(enCok / hucre, enKalin / HARF_YARI); em * hucre >= enAz; em *= 0.93) {
        if (en && em * egimCezasi * 1.12 <= en.puan) break;
        const gerek = em * HARF_YARI;
        let [bas, iyi] = [-1, null];
        for (let i = 0; i <= n + 1; i++) {
          const uygun = i <= n && nokta[i][2] >= gerek;
          if (uygun && bas < 0) bas = i;
          if (!uygun && bas >= 0) {
            const L = boy[i - 1] - boy[bas];
            if (!iyi || L > iyi.L) iyi = { L, bas, son: i - 1 };
            bas = -1;
          }
        }
        if (!iyi || iyi.L < em * oran) continue;
        const bol = Math.min(1, iyi.L / (em * oran) - 1);
        const orta = (boy[iyi.bas] + boy[iyi.son]) / 2;
        const kiyi = (s) => boy.findIndex((b2) => b2 >= s);
        const yari = Math.min(iyi.L * 0.45, (em * oran * (1 + 0.5 * bol)) / 2);
        const puan = em * egimCezasi * (1 + 0.12 * bol) * (1 - 0.6 * binme(nokta, Math.max(iyi.bas, kiyi(orta - yari)), Math.max(iyi.bas, Math.min(iyi.son, kiyi(orta + yari))), em));
        if (!en || puan > en.puan) en = { puan, em, iyi, nokta, boy };
        // Kutuya binen ad daha küçük boyda kenara sığabilir: aramaya biraz daha devam edilir.
        if (!kacinHucre.length || ++deneme > 6) break;
      }
    }
  }
  if (!en) return null;
  const { em, iyi, nokta, boy } = en;
  // Harfler toprağa yayılır ama kopmaz: harf başına en çok 0,75 em ek aralık.
  const ek = harf > 1 ? Math.max(0, Math.min(0.75, (iyi.L * 0.9 - em * oran) / (harf - 1) / em)) : 0;
  const uzunluk = em * (oran + ek * Math.max(0, harf - 1));
  const orta = (boy[iyi.bas] + boy[iyi.son]) / 2;
  const al = (s) => {
    let i = 1;
    while (i < nokta.length - 1 && boy[i] < s) i++;
    const o = (s - boy[i - 1]) / (boy[i] - boy[i - 1] || 1);
    return [ox + (nokta[i - 1][0] + (nokta[i][0] - nokta[i - 1][0]) * o + 0.5) * hucre, oy + (nokta[i - 1][1] + (nokta[i][1] - nokta[i - 1][1]) * o + 0.5) * hucre];
  };
  const N = 20;
  const noktalar = Array.from({ length: N + 1 }, (_, i) => al(orta - uzunluk / 2 + (uzunluk * i) / N));
  return { boy: em * hucre, ek, uzunluk: uzunluk * hucre, noktalar };
}

/**
 * Bir gücün adının (toprağı parçalıysa her büyük parçanın) yeri: [{ boy, ek, noktalar }]. Harita işçisinde
 * (ad-isci.js) ya da işçi yoksa ana iş parçacığında çalışır; girdisi düz veridir.
 * `izgara`: hücre → bölge numarası (iw x ih); `dahil`: gücün bölge numaraları; [gx, gy]: ızgaranın köşesi, `hucre`:
 * hücrenin boyu (harita birimi). `yer`: toprağı iki adla anılan ülkede bu adın noktası, `oteki`: öbür adlarınki (hücre en
 * yakın adındır). `oyuk`: yazılmayan daire [x, y, yarıçap] (İstanbul'un maketi Bizans'ın küçük toprağının çoğunu kaplar).
 */
export function gucAdYerleri({ izgara, iw, ih, gx, gy, hucre }, { dahil: numaralar, oran, harf, enCok, enAz = 6, kacin = [], yer = null, oteki = [], oyuk = null }) {
  const dahil = new Uint8Array(256);
  for (const n of numaralar) dahil[n] = 1;
  // Kutu: gücün hücreleri ve bir hücre pay.
  let [x0, y0, x1, y1] = [iw, ih, -1, -1];
  for (let y = 0, i = 0; y < ih; y++)
    for (let x = 0; x < iw; x++, i++)
      if (dahil[izgara[i]]) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < 0) return [];
  [x0, y0, x1, y1] = [Math.max(0, x0 - 1), Math.max(0, y0 - 1), Math.min(iw - 1, x1 + 1), Math.min(ih - 1, y1 + 1)];
  const [w, h] = [x1 - x0 + 1, y1 - y0 + 1];
  const etiket = new Uint8Array(w * h);
  const uzak = ([px, py], x, y) => (gx + (x + x0) * hucre - px) ** 2 + (gy + (y + y0) * hucre - py) ** 2;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const ic = dahil[izgara[(y + y0) * iw + x + x0]];
      const bos = oyuk && uzak(oyuk, x, y) < oyuk[2] ** 2;
      etiket[y * w + x] = ic && !bos && (!yer || oteki.every((o) => uzak(yer, x, y) <= uzak(o, x, y))) ? 1 : 0;
    }
  const uz = uzaklikHaritasi(etiket, w, h);
  const sonuc = [];
  let enBuyuk = 0;
  for (const p of parcalar(etiket, w, h, oyuk ? 14 : 40)) {
    if (!p.etiket) continue;
    // Küçük kopuk parçada ad yinelenmez (Karaman'ın Beypazarı adacığı gibi).
    if (enBuyuk && p.hucreler.length < enBuyuk * 0.2) continue;
    enBuyuk ||= p.hucreler.length;
    const y = adYeri(p, uz, w, h, { oran, harf, hucre, ox: gx + x0 * hucre, oy: gy + y0 * hucre, enCok, enAz, kacin });
    if (y) sonuc.push({ boy: y.boy, ek: y.ek + 0.07, noktalar: y.noktalar });
  }
  return sonuc;
}
