import { yasayanlar } from "./durum.js";
import { kusatmaSuresi } from "./savas.js";

/**
 * İL DURUMU (harita için): her ilin sahibi, fiilen kimin elinde olduğu, kimlerin hak iddia ettiği, hükümdarının
 * adı ve payitaht olup olmadığı. Kural yazmaz; durumdan ve veriden okur. Harita bu çıktıyı çizer.
 *
 * - `sahip`: ilin sahibi şehzade (yoksa null).
 * - `kontrol`: fiilen ilin elinde olduğu taraf: `{ tur: "sehzade" | "devlet" | "asi" | "sahipsiz", kim }`. İl
 *   ayaklanmışsa sahibi olsa da olmasa da "asi"dir. Sahibi şehzade değilse (Gelibolu Antlaşması'yla Bizans'a geçen
 *   Selanik gibi) "devlet"tir; `kim` o devletin kimliğidir.
 * - `kusatan`: ili kuşatan şehzade (yoksa null); `kusatmaIlerlemesi` 0..1.
 * - `hakIddia`: ili yurdu sayan ya da ana hedefinde adı geçen, yaşayan öbür şehzadeler (oyun kuralı).
 * - `hukumdar`: sahibin adı: şehzadenin ya da devletin (veri.aktor) adı; sahipsizse null. `payitaht`: taht şehri mi
 *   (Edirne, Bursa).
 * - `saray`: ordusu ve sarayı o anda bu ilde olan şehzadeler.
 */
export function ilDurumu(durum, veri) {
  const yasayan = yasayanlar(durum);
  return veri.bolgeSirasi.map((id) => {
    const b = durum.bolgeler[id];
    const v = veri.bolge[id];
    const k = durum.kusatmalar[id] ?? null;
    const hak = yasayan.filter((p) => {
      if (p === b.sahip) return false;
      const z = veri.sehzade[p];
      return (z.yurt ?? []).includes(id) || (z.anaHedef?.kosul?.sahip ?? []).includes(id);
    });
    return {
      id,
      ad: v.ad,
      kisa: v.kisa,
      yaka: v.yaka,
      sahip: b.sahip,
      kontrol: b.asi
        ? { tur: "asi", kim: b.asi.ad ?? null }
        : b.sahip
          ? { tur: veri.sehzade[b.sahip] ? "sehzade" : "devlet", kim: b.sahip }
          : { tur: "sahipsiz", kim: null },
      kusatan: k?.kim ?? null,
      kusatmaIlerlemesi: k ? Math.min(1, k.ilerleme / Math.max(1, kusatmaSuresi(b.kale))) : 0,
      hakIddia: hak,
      hukumdar: b.sahip ? (veri.sehzade[b.sahip]?.ad ?? veri.aktor?.[b.sahip]?.ad ?? b.sahip) : null,
      payitaht: Boolean(v.payitaht),
      saray: yasayan.filter((p) => durum.sehzadeler[p].konum === id),
    };
  });
}
