import { olayTohumu } from "./rng.js";
import { ileti } from "./ileti.js";
import { gunlugeYaz } from "./durum.js";
import { ETKEN_ALANLARI, EN_AZ_MTTH } from "./veri.js";

/**
 * OLAY MOTORU (oyun soyutlaması). Üç parça:
 * - Rastgele olaylar: `olay: true` ve `mtth` (gün) taşıyan kartlar. Mevsim başındaki kart çekilişine girmezler;
 *   her gün, her şehzade için "ortalama gerçekleşme süresi"ne göre zar atılır. Rakipler de bu olayları yaşar.
 * - Etkenler: süreli değiştiriciler (gelir, bakım, muharebe gücü, Divan Gücü birikimi). Günü dolunca kalkar.
 * - Gecikmeli etkiler: bir seçimin günler sonra (belli bir olasılıkla) doğurduğu olay.
 *
 * Olay zarı ayrı bir sayaçtan (durum.olayZar) atılır: olay çıkmadığı sürece oyunun ana zar dizisi değişmez.
 */

export { ETKEN_ALANLARI };

export const OLAY = {
  enAzMtth: EN_AZ_MTTH, // veri denetimi: bundan sık olay tanımlanamaz
  tekrarGun: 720, // yinelenebilen olay aynı şehzadeye en erken bu kadar gün sonra yeniden gelir
  // Sıklık tavanı: havuz ne kadar büyürse büyüsün bir şehzadeye rastgele olay ortalama bu kadar günde birden sık
  // gelmez. Havuz küçükken (Σ 1/mtth tavanın altında) etkisizdir; olay sayısı arttıkça sıklık değil çeşit artar.
  tavanGun: 220,
  // Oyuncunun tavanı daha sık: rakipler eski hızda yaşar (denge), oyuncu yılda ~3 rastgele olay görür (220 günle
  // ~1,4'tü; 145 olayın çoğu hiç görülmüyor, oyun durgun geçiyordu).
  oyuncuTavanGun: 110,
  // Sessizlik koruması: oyuncu bu kadar gündür rastgele olay görmediyse tavan kısalır, olay yakında gelir (ölçümde bir
  // buçuk yıl olaysız geçen oyunlar vardı).
  sessizlikGun: 120,
  sessizTavanGun: 30,
  gecikmeBekleme: 30, // koşulu tutmayan gecikmeli olay bu kadar gün daha bekler, sonra düşer
};

export { olayTohumu };

/** mulberry32, ayrı sayaçla: [0,1). */
export function olayZari(durum) {
  durum.olayZar = (durum.olayZar + 0x6d2b79f5) >>> 0;
  let t = durum.olayZar;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Ortalama gerçekleşme süresi `mtth` gün olan bir olayın bir günde çıkma olasılığı: 1 − 2^(−1/mtth). */
export function gunlukOlasilik(mtth) {
  return 1 - Math.pow(2, -1 / mtth);
}

/** Birden çok olay aynı gün yarışıyorsa günün toplam olasılığı: 1 − 2^(−Σ 1/mtth). */
export function toplamOlasilik(mtthler) {
  let us = 0;
  for (const m of mtthler) us += 1 / m;
  return 1 - Math.pow(2, -us);
}

/**
 * Bir şehzadenin bugün rastgele olay görme olasılığı: uygun olayların toplam hızı, sıklık tavanıyla sınırlanır.
 * Tavan yalnız günün olasılığını kısar; hangi olayın çıkacağı yine 1/mtth ağırlığıyla seçilir.
 */
export function olayOlasiligi(mtthler, tavanGun = OLAY.tavanGun) {
  let us = 0;
  for (const m of mtthler) us += 1 / m;
  return 1 - Math.pow(2, -Math.min(us, 1 / tavanGun));
}

/** Şehzadenin bugünkü sıklık tavanı (gün): rakiplerde sabit, oyuncuda daha sık; uzun sessizlikte iyice kısalır. */
export function olayTavani(durum, p) {
  if (p !== durum.oyuncu) return OLAY.tavanGun;
  const gunler = Object.values(durum.olayGunleri?.[p] ?? {});
  const son = gunler.length ? Math.max(...gunler) : 0;
  return durum.gun - son >= OLAY.sessizlikGun ? OLAY.sessizTavanGun : OLAY.oyuncuTavanGun;
}

// --- Etkenler ---

/** Şehzadenin yürürlükteki etkenleri (eklenme sırasıyla). */
export function etkenleri(durum, p) {
  return durum.etkenler.filter((e) => e.kim === p);
}

/**
 * Etken ekler. Aynı etken zaten yürürlükteyse yığılmaz: bitişi, daha geç olan güne uzar.
 * `gun` süredir (gün); null ise etken kalıcıdır.
 */
export function etkenEkle(durum, veri, p, id, gun, kaynak = null) {
  if (!veri.etken[id] || !durum.sehzadeler[p]?.hayatta) return null;
  const bitis = gun === null ? null : durum.gun + gun;
  const var_ = durum.etkenler.find((e) => e.kim === p && e.id === id);
  if (var_) {
    var_.bitis = var_.bitis === null || bitis === null ? null : Math.max(var_.bitis, bitis);
    return var_;
  }
  const yeni = { id, kim: p, baslangic: durum.gun, bitis, kaynak };
  durum.etkenler.push(yeni);
  return yeni;
}

/** Bir alandaki etken toplamı (ör. gelir +0.08 ve −0.10 birlikte −0.02). */
export function etkenToplami(durum, veri, p, alan) {
  let toplam = 0;
  for (const e of durum.etkenler) if (e.kim === p) toplam += veri.etken[e.id]?.etki?.[alan] ?? 0;
  return Math.round(toplam * 1000) / 1000;
}

/** Oran alanları için çarpan: 1 + toplam (en az 0.5, en çok 1.5: etkenler tek başına oyunu devirmesin). */
export function etkenCarpani(durum, veri, p, alan) {
  return Math.min(1.5, Math.max(0.5, 1 + etkenToplami(durum, veri, p, alan)));
}

/** Günü dolan etkenler kalkar; ölen şehzadenin etkenleri silinir. Oyuncununki günlüğe yazılır. */
export function etkenleriIsle(durum, veri) {
  if (!durum.etkenler.length) return;
  const kalan = [];
  for (const e of durum.etkenler) {
    const s = durum.sehzadeler[e.kim];
    if (!s?.hayatta) continue;
    if (e.bitis !== null && e.bitis <= durum.gun) {
      gunlugeYaz(durum, {
        tip: "etken_bitti",
        kim: e.kim,
        gizli: e.kim !== durum.oyuncu,
        veri: { etken: e.id },
        ...ileti("g.etkenBitti", { kim: veri.sehzade[e.kim].ad, etken: veri.etken[e.id]?.ad ?? e.id }),
      });
      continue;
    }
    kalan.push(e);
  }
  durum.etkenler = kalan;
}

// --- Rastgele olaylar ve gecikmeli etkiler ---

/** Olay bu şehzadeye bugün gelebilir mi? (tekrar kuralı; koşul ayrıca bakılır) */
function tekrarUygun(durum, p, kart) {
  const son = durum.olayGunleri[p]?.[kart.id];
  if (son === undefined) return true;
  return Boolean(kart.tekrar) && durum.gun - son >= (kart.tekrarGun ?? OLAY.tekrarGun);
}

// The prepared deck is shared across days. Keep its original iteration order
// and look up cards again when a different deck is supplied (e.g. a scenario).
const desteler = new WeakMap();
function olayDestesi(veri) {
  let d = desteler.get(veri);
  if (!d || d.sira !== veri.olaySirasi || d.kart !== veri.kart || d.boy !== veri.olaySirasi.length) {
    const kartlar = veri.olaySirasi.map((id) => veri.kart[id]);
    d = {
      kart: veri.kart, sira: veri.olaySirasi, boy: kartlar.length,
      tetikli: kartlar.filter((k) => k.zorunlu),
      rastgele: kartlar.filter((k) => k.mtth),
    };
    desteler.set(veri, d);
  }
  return d;
}

/**
 * Tetikli olaylar (`olay` + `zorunlu`): koşulu (çoğunlukla bir tarih aralığı) tuttuğu ilk gün, zar atılmadan gelir.
 * Oyuncunun önünde karar beklese de sıraya girer: tarihî bir dönüm noktası kaçmaz. Her şehzadeye bir kez gelir
 * (kart `tekrar` taşıyorsa tekrar kuralıyla).
 */
export function tetiklileriIsle(durum, veri, { uygunMu, sun }) {
  const cikanlar = [];
  for (const p of veri.sehzadeSirasi) {
    if (!durum.sehzadeler[p].hayatta) continue;
    for (const kart of olayDestesi(veri).tetikli) {
      if (durum.sonuc || !durum.sehzadeler[p].hayatta) break;
      if (!tekrarUygun(durum, p, kart) || !uygunMu(p, kart)) continue;
      olayKaydet(durum, p, kart.id);
      sun(p, kart);
      cikanlar.push({ kim: p, kart: kart.id });
    }
  }
  return cikanlar;
}

/**
 * Bugün her şehzade için rastgele olay zarı atar. `uygunMu(p, kart)` koşulu, `sun(p, kart)` olayı sunmayı
 * üstlenir (oyuncuya karar penceresi, rakibe anında seçim): bu modül kart kurallarını bilmez.
 * Şehzade başına günde tek zar atılır; olay çıkarsa hangisi olduğu 1/mtth ağırlığıyla seçilir.
 */
export function olaylariIsle(durum, veri, { uygunMu, sun }) {
  const cikanlar = [];
  for (const p of veri.sehzadeSirasi) {
    if (durum.sonuc) break;
    const s = durum.sehzadeler[p];
    if (!s.hayatta) continue;
    // Oyuncunun önünde karar beklerken yeni olay yığılmaz (zar da atılmaz).
    if (p === durum.oyuncu && durum.bekleyen.length) continue;
    // An empty pool consumes no roll. Once the first eligible card is
    // found the daily roll is certain to be used. A roll above the cap
    // cannot select any card, regardless of the rest of the pool.
    let uygun, z, tavan;
    for (const k of olayDestesi(veri).rastgele) {
      if (!tekrarUygun(durum, p, k) || !uygunMu(p, k)) continue;
      if (!uygun) {
        z = olayZari(durum);
        tavan = olayTavani(durum, p);
        if (z >= gunlukOlasilik(tavan)) break;
        uygun = [];
      }
      uygun.push(k);
    }
    if (!uygun || z >= olayOlasiligi(uygun.map((k) => k.mtth), tavan)) continue;
    // Olay çıktı: hangisi olduğu ikinci bir olay zarıyla, 1/mtth ağırlığıyla seçilir.
    const agirlik = uygun.map((k) => 1 / k.mtth);
    const toplam = agirlik.reduce((a, b) => a + b, 0);
    let hedef = olayZari(durum) * toplam;
    let secilen = uygun[uygun.length - 1];
    for (let i = 0; i < uygun.length; i++) {
      hedef -= agirlik[i];
      if (hedef < 0) {
        secilen = uygun[i];
        break;
      }
    }
    olayKaydet(durum, p, secilen.id);
    sun(p, secilen);
    cikanlar.push({ kim: p, kart: secilen.id });
  }
  return cikanlar;
}

/** Olayın bu şehzadeye geldiği günü yazar (tekrar kuralı bunu okur). */
export function olayKaydet(durum, p, kartId) {
  (durum.olayGunleri[p] ??= {})[kartId] = durum.gun;
}

/** Bir seçimin gecikmeli sonucunu sıraya koyar: `gun` gün sonra, `olasilik` ihtimalle `kart` olayı gelir. */
export function gecikmeEkle(durum, p, { gun, olasilik = 1, kart }) {
  durum.gecikenler.push({ gun: durum.gun + gun, kim: p, kart, olasilik });
}

/**
 * Vakti gelen gecikmeli olayları işler. Zar vakit geldiği gün atılır; koşul o gün tutmuyorsa olay
 * `gecikmeBekleme` gün daha bekler, sonra düşer.
 */
export function gecikenleriIsle(durum, veri, { uygunMu, sun }) {
  if (!durum.gecikenler.length) return [];
  const kalan = [];
  const cikanlar = [];
  for (const g of durum.gecikenler) {
    const kart = veri.kart[g.kart];
    const s = durum.sehzadeler[g.kim];
    if (!kart || !s?.hayatta || durum.sonuc) continue;
    if (g.gun > durum.gun) {
      kalan.push(g);
      continue;
    }
    if (g.olasilik < 1) {
      if (olayZari(durum) >= g.olasilik) continue;
      g.olasilik = 1; // zar bir kez atılır; beklerken yeniden atılmaz
    }
    const mesgul = g.kim === durum.oyuncu && durum.bekleyen.length > 0;
    if (!mesgul && uygunMu(g.kim, kart)) {
      olayKaydet(durum, g.kim, kart.id);
      sun(g.kim, kart);
      cikanlar.push({ kim: g.kim, kart: kart.id });
    } else if (durum.gun - g.gun < OLAY.gecikmeBekleme) kalan.push(g);
  }
  durum.gecikenler = kalan;
  return cikanlar;
}

/** Rakibin olay seçimi: koşulu tutan seçenekler arasından `yz` ağırlığıyla (yoksa 1) seçer. */
export function yzSecimi(durum, secenekler) {
  if (!secenekler.length) return null;
  const agirlik = secenekler.map((x) => Math.max(0, x.yz ?? 1));
  const toplam = agirlik.reduce((a, b) => a + b, 0);
  if (toplam <= 0) return secenekler[0];
  let hedef = olayZari(durum) * toplam;
  for (let i = 0; i < secenekler.length; i++) {
    hedef -= agirlik[i];
    if (hedef < 0) return secenekler[i];
  }
  return secenekler[secenekler.length - 1];
}
