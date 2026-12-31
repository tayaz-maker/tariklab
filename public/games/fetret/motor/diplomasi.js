import { gucPayi, gunlugeYaz } from "./durum.js";
import { ileti } from "./ileti.js";
import { rehineleri } from "./aile.js";

/**
 * DİPLOMASİ: HARAÇ (oyun soyutlaması; dayanağı aşağıda).
 *
 * Tarihî dayanak (docs/fetret/data/kronoloji.json):
 * - kr.gelibolu_hukumleri (1403): Süleyman Bizans'ın haracını kaldırdı.
 * - kr.musa_culus (1411): Musa akınları yeniden başlattı ve Bizans'tan haraç istedi.
 * Kaynaklar haracın tutarını, hangi komşunun ne ödediğini ve şartlarını vermez; aşağıdaki sayılar oyun dengesidir,
 * tarih iddiası değildir. Sırbistan ve Eflak için haraç bu oyunda aynı kuralla işler; onlara dair ayrı bir kayıt yoktur.
 *
 * Kural: hükümdar bir şehzade, sınırındaki Hristiyan komşudan haraç isteyebilir. Komşu ancak güçlü şehzadeye boyun
 * eğer. Haraç mevsimlik gelire eklenir, gazileri sevindirir, komşuyu küstürür. Şehzade zayıflarsa ya da sınırını
 * yitirirse haraç kesilir. Haracı kaldırmak (1403'teki gibi) komşunun gönlünü alır, gazileri gücendirir.
 */
export const HARAC = {
  enAzGuc: 0.3, // haraç istemek için güç payı
  kesilmeGuc: 0.2, // güç payı bunun altına inerse komşu ödemeyi keser
  mevsimlik: 0.3, // mevsimlik haraç = komşunun gücü × bu (akçe)
  gazi: 3, // haraç bağlanınca Gaziler
  hafiza: -12, // komşunun kırgınlığı (bir kerelik)
  sadakat: -8, // haraç sürdükçe komşunun bağlılık kalemi
  birakGazi: -3, // haracı kaldırınca Gaziler
  birakHafiza: 12, // haracı kaldırınca komşunun hatırı
};

/** Elçi işlerinin kısa adları (düğme yazısı). */
export const ELCI_KISA = {
  hediye: "Hediye",
  ittifak: "Ahit",
  evlilik: "Evlilik",
  haracIste: "Haraç iste",
  haracBirak: "Haracı kaldır",
  rehineVer: "Rehine ver",
  rehineGeriAl: "Rehineyi iste",
};

/** Bu komşudan haraç istenebilir mi (türü gereği)? Yalnız orduya sahip Hristiyan komşular: Bizans, Sırbistan, Eflak. */
export function haracVerebilir(veri, gucId) {
  const a = veri.aktor[gucId];
  return Boolean(a && a.tur === "disguc" && a.hristiyan && a.guc > 0);
}

/** Komşunun mevsimlik haracı (akçe). */
export function haracTutari(veri, gucId) {
  return Math.round(veri.aktor[gucId].guc * HARAC.mevsimlik * 10) / 10;
}

/** Komşu şu an kime haraç ödüyor? (En çok bir şehzadeye.) */
export function haracAlan(durum, gucId) {
  for (const [p, liste] of Object.entries(durum.harac)) if (liste[gucId] !== undefined) return p;
  return null;
}

/** Şehzadenin o komşuyla sınırı var mı? */
function sinirda(durum, veri, p, gucId) {
  return veri.sinir[gucId].some((b) => durum.bolgeler[b].sahip === p);
}

/**
 * Şehzade bu komşudan haraç isteyebilir mi? Dönen `neden` arayüzde gösterilir.
 * Şartlar: hükümdar, sınır komşusu, güç payı yeterli, komşuyla ahit ya da evlilik bağı yok, komşu başkasına ödemiyor.
 */
export function haracIstenebilir(durum, veri, p, gucId, pay = null) {
  const s = durum.sehzadeler[p];
  if (!haracVerebilir(veri, gucId) || !durum.aktorler[gucId].hayatta)
    return { olur: false, neden: "uygun_degil" };
  if (!s.hayatta || s.durum !== "hukumdar") return { olur: false, neden: "hukumdar_degil" };
  if (haracAlan(durum, gucId)) return { olur: false, neden: "zaten_oduyor" };
  if (durum.ittifak[p]?.[gucId] || durum.evlilik[p]?.[gucId])
    return { olur: false, neden: "bagli" };
  if (rehineleri(durum, p, gucId).length) return { olur: false, neden: "rehine" }; // rehinesini tutandan haraç istenmez
  if (!sinirda(durum, veri, p, gucId)) return { olur: false, neden: "sinir_yok" };
  if ((pay ?? gucPayi(durum, veri, p)) < HARAC.enAzGuc) return { olur: false, neden: "zayif" };
  return { olur: true, neden: null };
}

/** Şehzadenin mevsimlik haraç geliri ve kalemleri. */
export function haracGeliri(durum, veri, p) {
  const kalemler = [];
  let toplam = 0;
  for (const g of Object.keys(durum.harac[p] ?? {})) {
    if (!durum.aktorler[g]?.hayatta) continue;
    const n = haracTutari(veri, g);
    toplam += n;
    kalemler.push({ guc: g, deger: n });
  }
  return { toplam: Math.round(toplam * 10) / 10, kalemler };
}

/** Haracı bağlar (şartlar çağıran tarafından denetlenmiş olmalı). */
export function haracBagla(durum, p, gucId) {
  durum.harac[p][gucId] = durum.gun;
}

/** Haracı sona erdirir; kayıt yoksa false. */
export function haracKes(durum, p, gucId) {
  if (durum.harac[p]?.[gucId] === undefined) return false;
  delete durum.harac[p][gucId];
  return true;
}

/**
 * Ay başında çağrılır: şartı kalmayan haraçlar kesilir (şehzade öldü, tahtını yitirdi, sınırını yitirdi ya da zayıfladı;
 * komşu ortadan kalktı). Kesilen haraç günlüğe yazılır.
 */
export function haraclariDenetle(durum, veri) {
  const kesilen = [];
  for (const p of veri.sehzadeSirasi) {
    const s = durum.sehzadeler[p];
    for (const g of Object.keys(durum.harac[p] ?? {})) {
      let neden = null;
      if (!s.hayatta || s.durum !== "hukumdar") neden = "taht";
      else if (!durum.aktorler[g].hayatta) neden = "komsu";
      else if (!sinirda(durum, veri, p, g)) neden = "sinir";
      else if (gucPayi(durum, veri, p) < HARAC.kesilmeGuc) neden = "zayif";
      if (!neden) continue;
      delete durum.harac[p][g];
      kesilen.push({ kim: p, guc: g, neden });
      if (neden !== "komsu")
        gunlugeYaz(durum, {
          tip: "harac_kesildi",
          kim: p,
          hedef: g,
          veri: { neden },
          ...ileti("g.haracKesildi", { guc: veri.aktor[g].ad, kim: veri.sehzade[p].ad }),
        });
    }
  }
  return kesilen;
}
