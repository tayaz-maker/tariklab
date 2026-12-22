// FETRET kabartma haritası: tabela yerleşimi. Saf hesap; testi scripts/fetret-harita-kabartma.test.mjs.
//
// Tabelalar (yer adları, ordu kalkanları, sancaklar) ekranda sabit boydadır. Önemlisi önce yerleşir; yeri dolu olan ad
// önce şehrin öbür yanlarına bakar, yer yoksa gizlenir. Son karedeki yer önce denenir: ad iki yer arasında gidip gelmez.

/** Yazının noktaya göre yeri: altında, üstünde, sağında, solunda, çaprazlarda; önemli yer için bir halka daha uzakta. */
export const ADAYLAR = ["alt", "ust", "sag", "sol", "sagalt", "solalt", "sagust", "solust"];
export const UZAK_ADAYLAR = ["sag2", "sol2", "alt2", "ust2"];

/** Adayın sol üst köşesi (noktaya göre, CSS pikseli). r: noktanın yarıçapı; f: üstteki boşluk çarpanı (maket yüksekliği). */
export function adayYeri(aday, { w, h }, r, f = 1) {
  const u = r * 0.7;
  switch (aday) {
    case "alt":
      return [-w / 2, r + 0.5];
    case "ust":
      return [-w / 2, -h - r * f - 0.5];
    case "sag":
      return [r + 1.5, -h / 2];
    case "sol":
      return [-w - r - 1.5, -h / 2];
    case "sagalt":
      return [u, u];
    case "solalt":
      return [-w - u, u];
    case "sagust":
      return [u, -h - u * f];
    case "sag2":
      return [r + 13, -h / 2 + 2];
    case "sol2":
      return [-w - r - 13, -h / 2 + 2];
    case "alt2":
      return [-w / 2, r + 11];
    case "ust2":
      return [-w / 2, -h - r * f - 34];
    default:
      return [-w - u, -h - u * f];
  }
}

const carpar = (a, l, pay = 0) => {
  for (let i = 0; i < l.length; i++) {
    const b = l[i];
    if (a[0] < b[2] + pay && a[2] > b[0] - pay && a[1] < b[3] + pay && a[3] > b[1] - pay) return true;
  }
  return false;
};

/**
 * adaylar: [{ k: kayıt, sx, sy, r, binmez? }] — kayıt: { anahtar, w, h, oncelik, sabit?, ox?, oy? }; r: noktanın yarıçapı;
 * binmez: yer bulamazsa ülke adının üstüne binmek ya da uzağa kaymak yerine gizlenir. Dönen:
 * yerleşenler [{ k, aday, dx, dy, kutu }]. engeller: sayfadaki düğme ve kutular (yazı altlarına girmez); adKutulari: ülke
 * adlarının harfleri (yazılar kaçar; en önemli adlar yer bulamazsa üstüne biner).
 */
export function yerlestir(adaylar, { W, Y, engeller = [], adKutulari = [], onceki = () => null, yukari = 1 }) {
  const dolu = [];
  const sonuc = [];
  const sirali = [...adaylar].sort((a, b) => Number(Boolean(b.k.sabit)) - Number(Boolean(a.k.sabit)) || a.k.oncelik - b.k.oncelik || (a.k.anahtar < b.k.anahtar ? -1 : 1));
  for (const { k, sx, sy, r, binmez = false } of sirali) {
    if (k.sabit) {
      const kutu = [sx + k.ox, sy + k.oy, sx + k.ox + k.w, sy + k.oy + k.h];
      // Ordu ve kuşatma işaretleri (öncelik 0) hep görünür; süs sayılanlar (sancak, madalyon, arma) dolu yere çizilmez.
      if (k.oncelik > 0 && carpar(kutu, dolu, -3)) continue;
      dolu.push(kutu);
      sonuc.push({ k, aday: "sabit", dx: k.ox, dy: k.oy, kutu });
      continue;
    }
    const eski = onceki(k.anahtar);
    const hepsi = k.oncelik < 2 && !binmez ? [...ADAYLAR, ...UZAK_ADAYLAR] : ADAYLAR;
    const sira = eski && eski !== "sabit" ? [eski, ...hepsi.filter((a) => a !== eski)] : hepsi;
    let secilen = null;
    for (const adlardanKac of k.oncelik < 2 && !binmez && adKutulari.length ? [true, false] : [true]) {
      for (const aday of sira) {
        const [dx, dy] = adayYeri(aday, k, r ?? 4, yukari);
        const kutu = [sx + dx, sy + dy, sx + dx + k.w, sy + dy + k.h];
        if (kutu[0] < 2 || kutu[1] < 2 || kutu[2] > W - 2 || kutu[3] > Y - 2) continue;
        if (carpar(kutu, engeller) || carpar(kutu, dolu, -1.5) || (adlardanKac && carpar(kutu, adKutulari, -1))) continue;
        secilen = { k, aday, dx, dy, kutu };
        break;
      }
      if (secilen) break;
    }
    if (!secilen) continue;
    dolu.push(secilen.kutu);
    sonuc.push(secilen);
  }
  return sonuc;
}
