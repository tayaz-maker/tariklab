import { agirlikliSec, sans } from "./rng.js";
import { gunlugeYaz } from "./durum.js";
import { etkiUygula, kosulSaglar } from "./kosul.js";

export const KART_OLASILIGI = 0.8;
/** O mevsim zorunlu ya da zincir kartı geldiyse yanına ikinci (çekiliş) kartının gelme olasılığı. */
export const EK_KART_OLASILIGI = 0.35;
/** Bir mevsimde oyuncunun önüne en çok bu kadar kart gelir. */
export const MEVSIMLIK_KART_SINIRI = 2;
/** Yinelenebilen kart aynı oyunda en erken bu kadar tur sonra yeniden gelebilir. */
export const TEKRAR_ARASI = 10;

/** Kartın herhangi bir seçeneği oyuncuyu yola çıkarıyor ya da kardeşle ahit yaptırıyor mu? */
function rehineyeUymaz(kart) {
  return kart.secenekler.some((sec) => [sec.etki, sec.zar?.etki, sec.zar?.yoksa].some((e) => e && (e.saray || e.ahit)));
}

export function uygunKartlar(durum, veri, p) {
  return veri.kartSirasi
    .map((id) => veri.kart[id])
    .filter((k) => {
      const son = durum.kartTurlari[k.id];
      const gorulebilir = son === undefined || (k.tekrar && durum.tur - son >= TEKRAR_ARASI);
      // Rehine şehzadeye, onu yola çıkaran ya da kardeşiyle ahit yaptıran kart gelmez (emanet kuralı).
      if (durum.sehzadeler[p].emanet && rehineyeUymaz(k)) return false;
      return gorulebilir && kosulSaglar(durum, veri, p, k.kosul);
    });
}

export function kartSecenekleri(durum, veri, kartId) {
  return veri.kart[kartId].secenekler.filter((sec) => kosulSaglar(durum, veri, durum.oyuncu, sec.kosul)).map((sec) => sec.id);
}

function kartiSun(durum, veri, kart) {
  durum.gorulenKartlar.push(kart.id);
  durum.kartTurlari[kart.id] = durum.tur;
  durum.bekleyen.push({ tip: "kart", kart: kart.id, secenekler: kartSecenekleri(durum, veri, kart.id) });
}

/**
 * Tur başında oyuncuya kart çeker (mevsimde en çok iki). Öncelik sırası: zincirin vakti gelen halkası,
 * zorunlu kartlar (takvime bağlı dönüm noktaları), sonra ağırlıklı çekiliş.
 */
export function kartCek(durum, veri) {
  const p = durum.oyuncu;
  const s = durum.sehzadeler[p];
  if (!s.hayatta || durum.sonuc) return [];
  const cekilen = [];
  const bekleyenPlan = [];
  for (const plan of durum.planliKartlar) {
    const kart = veri.kart[plan.id];
    if (plan.tur > durum.tur) bekleyenPlan.push(plan);
    else if (kart && !cekilen.length && !(durum.sehzadeler[p].emanet && rehineyeUymaz(kart)) && kosulSaglar(durum, veri, p, kart.kosul)) cekilen.push(kart);
    else if (kart && durum.tur - plan.tur < 3) bekleyenPlan.push(plan); // koşul henüz tutmuyorsa birkaç tur bekler
  }
  durum.planliKartlar = bekleyenPlan;
  const uygun = uygunKartlar(durum, veri, p).filter((k) => !cekilen.includes(k));
  for (const k of uygun) if (k.zorunlu && cekilen.length < MEVSIMLIK_KART_SINIRI) cekilen.push(k);
  // Dönüm noktası kartı gelen mevsimde de çekiliş yapılır (daha düşük olasılıkla): yoksa açılış yıllarının
  // dar pencereli kartları, zorunlu kartların gölgesinde hiç görülmezdi.
  if (cekilen.length < MEVSIMLIK_KART_SINIRI && sans(durum, cekilen.length ? EK_KART_OLASILIGI : KART_OLASILIGI)) {
    const planli = new Set(durum.planliKartlar.map((x) => x.id));
    const secmeli = uygun.filter((k) => !k.zorunlu && !planli.has(k.id));
    const kart = agirlikliSec(durum, secmeli, (k) => (k.agirlik ?? 1) * (durum.mod === "tarihi" && k.etiket === "tarihte_olan" ? 2 : 1));
    if (kart) cekilen.push(kart);
  }
  for (const k of cekilen) kartiSun(durum, veri, k);
  return cekilen.map((k) => k.id);
}

/** Oyuncunun kart kararını uygular ve vakayiname için günlüğe işler. */
export function kartSec(durum, veri, kartId, secimId) {
  const kart = veri.kart[kartId];
  const p = durum.oyuncu;
  const sec = kart.secenekler.find((x) => x.id === secimId);
  if (!sec || !kosulSaglar(durum, veri, p, sec.kosul)) return { tamam: false, hata: "Bu seçenek kullanılamaz." };
  etkiUygula(durum, veri, p, sec.etki, kart.baslik);
  let zarSonucu = null;
  if (sec.zar) {
    zarSonucu = sans(durum, sec.zar.olasilik);
    etkiUygula(durum, veri, p, zarSonucu ? sec.zar.etki : sec.zar.yoksa, kart.baslik);
  }
  const ek = sec.zar ? (zarSonucu ? sec.zar.metin : (sec.zar.yoksaMetin ?? "")) : "";
  // Zarın kolu seçimden farklı etiket taşıyabilir: tarihte yapılan bir seçimin tarihte görülmeyen sonucu "alternatif"tir.
  const kolEtiketi = sec.zar ? (zarSonucu ? sec.zar.etiket : sec.zar.yoksaEtiket) : null;
  gunlugeYaz(durum, {
    tip: "kart",
    kim: p,
    etiket: kolEtiketi ?? sec.etiket,
    kaynak: kart.kaynak,
    celiski: Boolean(kart.celiski),
    veri: { kart: kartId, secim: secimId, zar: zarSonucu },
    metin: `${kart.baslik}${/[?!.]$/.test(kart.baslik) ? "" : ":"} ${sec.metin}${ek ? " " + ek : ""}`,
  });
  return { tamam: true, zar: zarSonucu };
}
