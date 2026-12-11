import { ahitBul } from "./durum.js";
import { EN_AZ_SEFER_ASKERI, seferHedefleri, seferTahmini } from "./savas.js";
import { KIN_ESIGI } from "./rakip.js";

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
    const t = seferTahmini(sonrasi, veri, q, bolgeId);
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
