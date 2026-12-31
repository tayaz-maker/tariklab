import { gucPaylari, gunlugeYaz, kinEkle, ozellikVar, serbestler, yasayanlar, ahitBul } from "./durum.js";
import { ileti } from "./ileti.js";
import { kusatmayiKaldir } from "./savas.js";

/** İki kardeşten biri öbürünün ilini kuşatıyor mu? (Kuşatma sürerken ahit konuşulmaz.) */
export function aralarindaKusatma(durum, a, b) {
  return Object.entries(durum.kusatmalar)
    .filter(([il, k]) => (k.kim === a && durum.bolgeler[il].sahip === b) || (k.kim === b && durum.bolgeler[il].sahip === a))
    .map(([il]) => il);
}

export const AHIT_SURESI = 8;
/**
 * Ahit dengesi (oyun kuralı, tarih iddiası değil):
 * - `tekIttifak`: bir şehzade aynı anda yalnız bir kardeşiyle ittifak ahdi tutar; ikinci ittifak önerilmez, kabul edilmez.
 * - `ikinciEk`: başka bir kardeşle ahdi sürerken yeni ahit teklifi bu kadar fazla Divan Gücü ister.
 * - Çıkar: rakip, ahdi doğuran ortak tehdit kalktıysa ve belirgin biçimde güçlüyse ahdi bozmayı göze alır;
 *   ahit en az `enAzMevsim` mevsim tutulur, sefer için aranan üstünlük saldırmazlıkta `esik`, ittifakta `ittifakEsik` olur.
 */
export const AHIT_KURALI = { tekIttifak: true, ikinciEk: 1, enAzMevsim: 2, ustunluk: 0.08, esik: 1.6, ittifakEsik: 2.2 };

/** Şehzadenin yürürlükteki ahitleri (karşı taraf ve tür). */
export function ahitleri(durum, p) {
  return durum.ahitler.filter((x) => x.a === p || x.b === p).map((x) => ({ kardes: x.a === p ? x.b : x.a, tur: x.tur, bitis: x.bitis }));
}

/** Şehzadenin `haric` dışındaki bir kardeşle ittifak ahdi var mı? Varsa o kardeşi döndürür. */
export function ittifakOrtagi(durum, p, haric = null) {
  return ahitleri(durum, p).find((x) => x.tur === "ittifak" && x.kardes !== haric)?.kardes ?? null;
}

/**
 * Ahit `p` için çıkarını yitirdi mi? (Rakip yapay zekâ bunu sefer eşiğinde kullanır.)
 * Ahdi doğuran ikisinden de güçlü üçüncü kardeş sürüyorsa ya da `p` ortağından belirgin güçlü değilse ahit değerlidir.
 */
export function ahitCikariBitti(durum, veri, p, q) {
  const ahit = ahitBul(durum, p, q);
  if (!ahit || durum.tur - ahit.baslangic < AHIT_KURALI.enAzMevsim) return false;
  const paylar = gucPaylari(durum, veri);
  const payP = paylar[p];
  const payQ = paylar[q];
  let ucuncu = 0;
  for (const r of serbestler(durum)) if (r !== p && r !== q) ucuncu = Math.max(ucuncu, paylar[r]);
  if (ucuncu > Math.max(payP, payQ) + 0.03) return false;
  return payP > payQ + AHIT_KURALI.ustunluk;
}
export const AHIT_ADI = { saldirmazlik: "Saldırmazlık ahdi", ittifak: "İttifak ahdi" };

/**
 * Bir şehzade (hedef) kardeşinden gelen ahit teklifini kabul eder mi?
 * Düz kural: ortak ve ikisinden de güçlü bir üçüncü kardeş varsa ya da teklif eden açıkça daha güçlüyse kabul;
 * kin büyükse, teklif eden daha önce ahit bozduysa ya da sahada yalnız ikisi kaldıysa ret.
 */
export function ahitDegerlendir(durum, veri, hedef, teklifEden, tur, paylar = null) {
  const h = durum.sehzadeler[hedef];
  if (h.emanet || durum.sehzadeler[teklifEden].emanet) return { kabul: false, neden: "emanet" };
  if (aralarindaKusatma(durum, hedef, teklifEden).length) return { kabul: false, neden: "kusatma" };
  const kin = h.kin[teklifEden] ?? 0;
  if (kin >= 30) return { kabul: false, neden: "kin" };
  if (durum.sehzadeler[teklifEden].ahitBozdu) return { kabul: false, neden: "soz" };
  if (yasayanlar(durum).length <= 2) return { kabul: false, neden: "son" };
  // Bir ittifak ötekini dışlar: iki taraftan biri başka kardeşle ittifaklıysa ikinci ittifak kurulmaz.
  if (tur === "ittifak" && AHIT_KURALI.tekIttifak && (ittifakOrtagi(durum, hedef, teklifEden) || ittifakOrtagi(durum, teklifEden, hedef))) return { kabul: false, neden: "tekIttifak" };
  paylar ??= gucPaylari(durum, veri);
  const payT = paylar[teklifEden];
  const payH = paylar[hedef];
  let ucuncu = 0;
  for (const q of serbestler(durum)) if (q !== hedef && q !== teklifEden) ucuncu = Math.max(ucuncu, paylar[q]);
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
  // Olayla ya da anlaşmayla gelen yeni ittifak eskisini dışlar: öteki kardeşle ittifak saldırmazlığa iner (süresi aynı kalır).
  if (tur === "ittifak" && AHIT_KURALI.tekIttifak) {
    for (const x of durum.ahitler) {
      if (x.tur !== "ittifak" || ![a, b].some((p) => x.a === p || x.b === p)) continue;
      x.tur = "saldirmazlik";
      gunlugeYaz(durum, { tip: "ahit_indi", kim: x.a, hedef: x.b, ...ileti("g.ahit.indi", { a: veri.sehzade[x.a].ad, b: veri.sehzade[x.b].ad }) });
    }
  }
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
    ...ileti(`g.ahit.${tur}`, { a: veri.sehzade[a].ad, b: veri.sehzade[b].ad }),
  });
}

/** Süresi dolan ahitleri kapatır. */
export function ahitleriIsle(durum, veri) {
  const kalan = [];
  for (const x of durum.ahitler) {
    if (durum.tur >= x.bitis || !durum.sehzadeler[x.a].hayatta || !durum.sehzadeler[x.b].hayatta) {
      if (durum.sehzadeler[x.a].hayatta && durum.sehzadeler[x.b].hayatta) {
        gunlugeYaz(durum, { tip: "ahit_bitti", kim: x.a, hedef: x.b, ...ileti("g.ahit.bitti", { a: veri.sehzade[x.a].ad, b: veri.sehzade[x.b].ad }) });
      }
      continue;
    }
    kalan.push(x);
  }
  durum.ahitler = kalan;
}
