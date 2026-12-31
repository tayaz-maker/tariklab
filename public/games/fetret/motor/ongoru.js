import { ahitBul, icerde, kusatmasi } from "./durum.js";
import { EN_AZ_SEFER_ASKERI, seferHedefleri, seferTahmini } from "./savas.js";
import { KIN_ESIGI, hedefDegeri, seferEsigi, tarihiBekleyis } from "./rakip.js";

/** Sefer öngörüsünün sayıları: kardeşin iline yürümenin onda bıraktığı kin ve "yürüyebilir" sayılan en düşük güç oranı. */
export const SEFER_ONGORU = { kin: 12, cevapOrani: 0.9 };

/**
 * Bu ile sefer açılırsa kim düşman olur, il alınırsa kim cevap verebilir? (Arayüz sefer tahmininin altına yazar.)
 * Yalnız herkesin gördüğü bilgiye bakar (sınırlar, orduların yeri, güç oranı, ahitler); zar atmaz, durumu değiştirmez.
 *  - `sahip`: ilin sahibi kardeş (yoksa null: sahipsiz ya da isyandaki il).
 *  - `kin`: sahibin oyuncuya kini, seferden önce ve sonra; `hedefAlir`: kin eşiği aşılır, kardeş seni öncelikli hedef sayar.
 *  - `ahit`: bozulacak ahdin türü (yoksa null).
 *  - `cevap`: il senin olunca oraya yürüyebilecek kardeşler ve bugünkü ordularla güç oranı (büyükten küçüğe).
 */
export function seferOngorusu(durum, veri, p, bolgeId) {
  const b = durum.bolgeler[bolgeId];
  const hedef = seferHedefleri(durum, veri, p).find((h) => h.bolge === bolgeId);
  if (!b || !hedef || hedef.tur !== "saldiri") return null;
  const sahip = b.sahip && durum.sehzadeler[b.sahip] ? b.sahip : null;
  const ahit = sahip ? ahitBul(durum, p, sahip) : null;
  const once = sahip ? Math.round(durum.sehzadeler[sahip].kin?.[p] ?? 0) : null;
  const sonra = sahip ? Math.min(100, once + SEFER_ONGORU.kin) : null;
  // İl oyuncunun olmuş, ordusu orada, kuşatma kalkmış ve (varsa) ahit bozulmuş varsayılır; gerisi bugünkü gibidir.
  const kusatmalar = { ...durum.kusatmalar };
  delete kusatmalar[bolgeId];
  const sonrasi = {
    ...durum,
    bolgeler: { ...durum.bolgeler, [bolgeId]: { ...b, sahip: p, asi: null } },
    sehzadeler: { ...durum.sehzadeler, [p]: { ...durum.sehzadeler[p], konum: bolgeId, durum: "hukumdar" } },
    kusatmalar,
    ahitler: ahit ? durum.ahitler.filter((x) => x !== ahit) : durum.ahitler,
  };
  const cevap = [];
  for (const q of veri.sehzadeSirasi) {
    const r = durum.sehzadeler[q];
    if (q === p || !r.hayatta || r.durum === "tutsak" || r.emanet || r.asker < EN_AZ_SEFER_ASKERI) continue;
    if (ahitBul(sonrasi, p, q)) continue;
    if (!seferHedefleri(sonrasi, veri, q).some((h) => h.bolge === bolgeId && h.tur === "saldiri")) continue;
    const t = seferTahmini(sonrasi, veri, q, bolgeId, null, false);
    if (t.oran >= SEFER_ONGORU.cevapOrani) cevap.push({ kim: q, oran: Math.round(t.oran * 100) / 100 });
  }
  cevap.sort((x, y) => y.oran - x.oran);
  return {
    bolge: bolgeId,
    sahip,
    kin: sahip ? { once, sonra } : null,
    hedefAlir: sahip ? once < KIN_ESIGI && sonra >= KIN_ESIGI : false,
    zatenHedef: sahip ? once >= KIN_ESIGI : false,
    ahit: ahit?.tur ?? null,
    cevap,
  };
}

/** Kardeş niyeti tahmininin sayıları: bir sefer hedefinin "yürür" sayılması için gereken puan (rakip YZ'nin eşiğiyle aynı). */
export const NIYET = { seferPuani: 20 };

/**
 * Kardeşin sıradaki niyeti (kardeş şeridi için tahmin). Zar atmaz, durumu değiştirmez: rakip YZ'nin sefer tartısını
 * (seferEsigi + hedefDegeri) zarsız okur; bu yüzden kesinlik değil, "bugünkü tabloyla en olası hamle"dir.
 * Dönen `tur`:
 *  - "olu" | "tutsak" | "rehine" | "surgun": elinde ordu hamlesi yok ya da hükümdar değil (sürgünün hedefi varsa "sefer" döner).
 *  - "yuruyus": ordu yolda (`hedef`, `gun`: varışa kalan gün).
 *  - "kusatma": bir ili kuşatıyor (`hedef`); "kapali": kendi kalesinde kuşatma altında (`hedef`: o il; `sana`: kuşatan sensen).
 *  - "sefer": bugünkü güçle yürümeyi göze alacağı en değerli il (`hedef`).
 *  - "toplaniyor": sefere yetecek askeri yok; "bekliyor": yürümeye değer hedef görmüyor.
 * `sana`: hedef `kime`nin (oyuncunun) ili ise true.
 */
export function kardesNiyeti(durum, veri, p, kime = durum.oyuncu) {
  const s = durum.sehzadeler[p];
  if (!s) return null;
  const sana = (bolge) => durum.bolgeler[bolge]?.sahip === kime;
  if (!s.hayatta) return { tur: "olu" };
  if (s.durum === "tutsak") return { tur: "tutsak" };
  if (s.emanet || s.durum === "rehine") return { tur: "rehine" };
  const y = s.yuruyus;
  if (y?.hedef && durum.bolgeler[y.hedef]) return { tur: "yuruyus", hedef: y.hedef, gun: Math.max(0, (y.varis ?? durum.gun) - durum.gun), sana: sana(y.hedef) };
  if (icerde(durum, p)) return { tur: "kapali", hedef: icerde(durum, p), sana: durum.kusatmalar[icerde(durum, p)]?.kim === kime };
  if (tarihiBekleyis(durum, p)) return { tur: "surgun" };
  const kusatilan = kusatmasi(durum, p);
  if (kusatilan) return { tur: "kusatma", hedef: kusatilan, sana: sana(kusatilan) };
  const bos = s.durum === "surgun" ? "surgun" : null;
  if (s.asker < EN_AZ_SEFER_ASKERI) return { tur: bos ?? "toplaniyor" };
  const k = veri.sehzade[p].kisilik;
  let enIyi = null;
  for (const h of seferHedefleri(durum, veri, p)) {
    if (h.tur !== "saldiri") continue;
    const t = seferTahmini(durum, veri, p, h.bolge, "saldiri", false);
    const esik = seferEsigi(durum, veri, p, h.bolge, t, {});
    if (t.oran < esik) continue;
    const puan = 22 + (Math.min(t.oran, 2.2) - esik) * 25 * (0.5 + k.saldirganlik) + hedefDegeri(durum, veri, p, h.bolge, {}) - (t.kusatmaGerekir ? 3 : 0) + (t.tip === "meydan" ? 8 + (durum.tur >= 24 ? 6 : 0) : 0);
    if (enIyi === null || puan > enIyi.puan) enIyi = { hedef: h.bolge, puan };
  }
  if (enIyi && enIyi.puan > NIYET.seferPuani) return { tur: "sefer", hedef: enIyi.hedef, sana: sana(enIyi.hedef) };
  return { tur: bos ?? "bekliyor" };
}
