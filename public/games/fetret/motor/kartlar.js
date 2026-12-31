import { agirlikliSec, sans } from "./rng.js";
import { ileti, red } from "./ileti.js";
import { gunlugeYaz, akis } from "./durum.js";
import { etkiUygula, kosulSaglar } from "./kosul.js";
import { gecikenleriIsle, olaylariIsle, tetiklileriIsle, yzSecimi } from "./olay.js";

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
      // Olay motorunun kartları (rastgele ve gecikmeli olaylar) mevsim çekilişine girmez: günlük zarla gelir.
      if (k.olay) return false;
      const son = durum.kartTurlari[k.id];
      const gorulebilir = son === undefined || (k.tekrar && durum.tur - son >= TEKRAR_ARASI);
      // Rehine şehzadeye, onu yola çıkaran ya da kardeşiyle ahit yaptıran kart gelmez (emanet kuralı).
      if (durum.sehzadeler[p].emanet && rehineyeUymaz(k)) return false;
      return gorulebilir && kosulSaglar(durum, veri, p, k.kosul);
    });
}

export function kartSecenekleri(durum, veri, kartId, p = durum.oyuncu) {
  return veri.kart[kartId].secenekler.filter((sec) => kosulSaglar(durum, veri, p, sec.kosul)).map((sec) => sec.id);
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
    const kart = agirlikliSec(durum, secmeli, (k) => (k.agirlik ?? 1) * (k.etiket === "tarihte_olan" ? 1 + akis(durum).agirlik : 1));
    if (kart) cekilen.push(kart);
  }
  for (const k of cekilen) kartiSun(durum, veri, k);
  return cekilen.map((k) => k.id);
}

/** Olay bu şehzadeye gelebilir mi? Koşulu tutmalı, en az bir seçeneği açık olmalı; rehineye yol ve ahit kartı gelmez. */
export function olayUygun(durum, veri, p, kart) {
  if (durum.sehzadeler[p].emanet && rehineyeUymaz(kart)) return false;
  return kosulSaglar(durum, veri, p, kart.kosul) && kart.secenekler.some((sec) => kosulSaglar(durum, veri, p, sec.kosul));
}

/** Olayı sunar: oyuncuya karar olarak, rakibe anında (yapay zekâ `yz` ağırlığıyla seçer). */
function olaySun(durum, veri, p, kart) {
  if (p === durum.oyuncu) return kartiSun(durum, veri, kart);
  const acik = kart.secenekler.filter((sec) => kosulSaglar(durum, veri, p, sec.kosul));
  // Tarihî kipte rakip, tarihte yapılmış seçimi yapar (varsa); öbür durumda `yz` ağırlığıyla seçer.
  // Esnek kipte tarihteki seçim yalnız ağır basar (ağırlığı üçe katlanır); Serbest kipte önyargı yoktur.
  const a = akis(durum).agirlik;
  const tarihi = a >= 1 ? acik.find((x) => x.etiket === "tarihte_olan") : null;
  const egik = a > 0 && a < 1 ? yzSecimi(durum, acik.map((x) => ({ id: x.id, yz: (x.yz ?? 1) * (x.etiket === "tarihte_olan" ? 3 : 1) }))) : null;
  const sec = tarihi ?? (egik ? acik.find((x) => x.id === egik.id) : yzSecimi(durum, acik));
  if (sec) kartSec(durum, veri, kart.id, sec.id, p);
}

/**
 * Açılış: oyunun ilk günü koşulu tutan tetikli olaylar (Ankara'dan Haber gibi) oyuncuya oyun açılırken gelir ve mevsim
 * kartlarının önüne geçer; oyun tarihî açılışla başlar, ilk gün beklenmez. Yalnız oyuncu için ve zarsız işler (rakipler
 * kendi olaylarını yine ilk gün alır): tohumlu oyunların zar dizisi değişmez.
 */
export function acilisOlaylari(durum, veri) {
  const p = durum.oyuncu;
  if (durum.sonuc || !durum.sehzadeler[p]?.hayatta) return [];
  const once = durum.bekleyen.length;
  const kanca = { uygunMu: (q, kart) => q === p && olayUygun(durum, veri, q, kart), sun: (q, kart) => kartiSun(durum, veri, kart) };
  const cikan = tetiklileriIsle(durum, veri, kanca);
  if (durum.bekleyen.length > once) durum.bekleyen.unshift(...durum.bekleyen.splice(once));
  return cikan;
}

/** Günlük olay işleyişi: tetikli olaylar, vakti gelen gecikmeli olaylar, sonra rastgele olay zarı (bütün şehzadeler için). */
export function olayGunu(durum, veri) {
  const kanca = { uygunMu: (p, kart) => olayUygun(durum, veri, p, kart), sun: (p, kart) => olaySun(durum, veri, p, kart) };
  return [...tetiklileriIsle(durum, veri, kanca), ...gecikenleriIsle(durum, veri, kanca), ...olaylariIsle(durum, veri, kanca)];
}

/** Kart kararını uygular ve vakayiname için günlüğe işler. `p` verilmezse karar oyuncunundur. */
/** Kart günlük satırı: başlık, seçimin sonucu, zarın eki; rakibin kartında başa adı gelir. Metinler veriden (çevrilmiş) gelir. */
function kartIletisi(veri, kimAdi, baslik, sonuc, ek) {
  let yazi = ileti(/[?!.]$/.test(baslik) ? "g.kart.soru" : "g.kart", { baslik, sonuc });
  if (ek) yazi = ileti("cift", { a: yazi, b: ek });
  return kimAdi ? ileti("g.kart.kimin", { kim: kimAdi, yazi }) : yazi;
}

export function kartSec(durum, veri, kartId, secimId, p = durum.oyuncu) {
  const kart = veri.kart[kartId];
  const sec = kart.secenekler.find((x) => x.id === secimId);
  if (!sec || !kosulSaglar(durum, veri, p, sec.kosul)) return red("h.secenekYok");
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
    // Rakibin yaşadığı olay oyuncunun vakayinamesine düşmez (saray içi iştir, duyulmaz).
    gizli: p !== durum.oyuncu ? true : undefined,
    etiket: kolEtiketi ?? sec.etiket,
    kaynak: kart.kaynak,
    celiski: Boolean(kart.celiski),
    veri: { kart: kartId, secim: secimId, zar: zarSonucu },
    ...kartIletisi(veri, p === durum.oyuncu ? null : veri.sehzade[p].ad, kart.baslik, sec.sonuc ?? sec.metin, ek),
  });
  return { tamam: true, zar: zarSonucu };
}
