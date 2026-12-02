import { gucPayi, gunlugeYaz, kinEkle, ozellikVar, serbestler, yasayanlar, ahitBul } from "./durum.js";
import { kusatmayiKaldir } from "./savas.js";

/** İki kardeşten biri öbürünün ilini kuşatıyor mu? (Kuşatma sürerken ahit konuşulmaz.) */
export function aralarindaKusatma(durum, a, b) {
  return Object.entries(durum.kusatmalar)
    .filter(([il, k]) => (k.kim === a && durum.bolgeler[il].sahip === b) || (k.kim === b && durum.bolgeler[il].sahip === a))
    .map(([il]) => il);
}

export const AHIT_SURESI = 8;
export const AHIT_ADI = { saldirmazlik: "Saldırmazlık ahdi", ittifak: "İttifak ahdi" };

/**
 * Bir şehzade (hedef) kardeşinden gelen ahit teklifini kabul eder mi?
 * Düz kural: ortak ve ikisinden de güçlü bir üçüncü kardeş varsa ya da teklif eden açıkça daha güçlüyse kabul;
 * kin büyükse, teklif eden daha önce ahit bozduysa ya da sahada yalnız ikisi kaldıysa ret.
 */
export function ahitDegerlendir(durum, veri, hedef, teklifEden, tur) {
  const h = durum.sehzadeler[hedef];
  if (h.emanet || durum.sehzadeler[teklifEden].emanet) return { kabul: false, neden: "emanet" };
  if (aralarindaKusatma(durum, hedef, teklifEden).length) return { kabul: false, neden: "kusatma" };
  const kin = h.kin[teklifEden] ?? 0;
  if (kin >= 30) return { kabul: false, neden: "kin" };
  if (durum.sehzadeler[teklifEden].ahitBozdu) return { kabul: false, neden: "soz" };
  if (yasayanlar(durum).length <= 2) return { kabul: false, neden: "son" };
  const payT = gucPayi(durum, veri, teklifEden);
  const payH = gucPayi(durum, veri, hedef);
  let ucuncu = 0;
  for (const q of serbestler(durum)) if (q !== hedef && q !== teklifEden) ucuncu = Math.max(ucuncu, gucPayi(durum, veri, q));
  const ortakTehdit = ucuncu > Math.max(payT, payH) + 0.03;
  const cekiniyor = payH < payT - 0.1;
  // Öncelik: güçlü kardeş, daha büyük bir rakibi varken küçüğün baş eğmesini kabul eder (önce büyük hesap görülür).
  const oncelik = payH > payT + 0.12 && ucuncu > payT + 0.03 && kin < 20;
  if (ozellikVar(veri, hedef, "gururlu") && payT < payH && !ortakTehdit) return { kabul: false, neden: "gurur" };
  if (tur === "ittifak") return ortakTehdit && kin < 15 ? { kabul: true, neden: "ortak" } : { kabul: false, neden: "gerek" };
  if (ortakTehdit) return { kabul: true, neden: "ortak" };
  if (cekiniyor) return { kabul: true, neden: "cekinme" };
  return oncelik ? { kabul: true, neden: "oncelik" } : { kabul: false, neden: "gerek" };
}

export function ahitKur(durum, veri, a, b, tur) {
  const eski = ahitBul(durum, a, b);
  if (eski) durum.ahitler.splice(durum.ahitler.indexOf(eski), 1);
  durum.ahitler.push({ a, b, tur, baslangic: durum.tur, bitis: durum.tur + AHIT_SURESI });
  // Ahit bağlanınca aralarındaki kuşatma kalkar (olay kartı ya da Kırşehir gibi bir anlaşma kuşatma sürerken gelebilir).
  for (const il of aralarindaKusatma(durum, a, b)) kusatmayiKaldir(durum, veri, il, "ahit bağlandı");
  kinEkle(durum, a, b, -10);
  kinEkle(durum, b, a, -10);
  gunlugeYaz(durum, {
    tip: "ahit",
    kim: a,
    hedef: b,
    veri: { tur },
    metin: `${veri.sehzade[a].ad} ile ${veri.sehzade[b].ad} arasında ${AHIT_ADI[tur].toLocaleLowerCase("tr")} bağlandı (iki yıl).`,
  });
}

/** Süresi dolan ahitleri kapatır. */
export function ahitleriIsle(durum, veri) {
  const kalan = [];
  for (const x of durum.ahitler) {
    if (durum.tur >= x.bitis || !durum.sehzadeler[x.a].hayatta || !durum.sehzadeler[x.b].hayatta) {
      if (durum.sehzadeler[x.a].hayatta && durum.sehzadeler[x.b].hayatta) {
        gunlugeYaz(durum, { tip: "ahit_bitti", kim: x.a, hedef: x.b, metin: `${veri.sehzade[x.a].ad} ile ${veri.sehzade[x.b].ad} arasındaki ahdin süresi doldu.` });
      }
      continue;
    }
    kalan.push(x);
  }
  durum.ahitler = kalan;
}
