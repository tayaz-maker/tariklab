// FETRET arayüz v2: "ne değişti" listesi (kararın sonucu, mevsim özeti, Taht yolu penceresi). Her satır bir kalemin
// öncesini, sonrasını, farkını ve ne işe yaradığını söyler; sayıları bağdaştırıcı verir (durum-adaptoru.js KALEMLER).

import { h, isaretli, sayi } from "./dom.js";
import { boyaliIkon } from "../../tasarim/boyali-ikon.js";
import { m } from "./metin.js";

/** Kalem → boyalı simge (üst çubuktakiyle aynı). */
export const KALEM_SIMGESI = Object.freeze({ il: "kale", akce: "hazine", asker: "ordu", hanedan: "hanedan", ulema: "din", gazi: "meshruiyet", halk: "halk" });

/**
 * Kalem satırları. `hepsi`: değişmeyenler de yazılır (Taht yolu); yoksa yalnız değişenler. `aciklama`: kalemin ne işe
 * yaradığı altında yazsın mı. Değişen yoksa null.
 */
export function kalemListesi(kalemler, { hepsi = false, aciklama = true } = {}) {
  const l = kalemler.filter((x) => hepsi || x.fark);
  if (!l.length) return null;
  return h(
    "ul",
    { class: "v2-kalemler", "data-is": "kalemler" },
    l.map((x, i) => {
      const ton = x.fark > 0 ? "iyi" : x.fark < 0 ? "kotu" : "notr";
      return h(
        "li",
        { class: "v2-kalem", "data-kalem": x.id, "data-ton": ton, style: { "--sira": i } },
        boyaliIkon(KALEM_SIMGESI[x.id], { boy: 1.75 }),
        h(
          "div",
          { class: "v2-kalem-yazi" },
          h("strong", {}, x.ad),
          x.tavirDegisti ? h("span", { class: ["v2-cip", x.fark > 0 ? "v2-cip-iyi" : "v2-cip-kotu"] }, x.tavirAd) : null,
          aciklama ? h("span", { class: "v2-kalem-ne" }, m(`kalem.ne.${x.id}`)) : null,
        ),
        h(
          "span",
          { class: "v2-kalem-deger sayi" },
          x.fark ? h("span", { class: "v2-kalem-once" }, sayi(x.once), h("span", { "aria-hidden": "true" }, " → ")) : null,
          h("strong", {}, sayi(x.sonra)),
          x.fark ? h("span", { class: ["v2-kalem-fark", x.fark > 0 ? "etki-arti" : "etki-eksi"] }, isaretli(x.fark)) : null,
        ),
      );
    }),
  );
}

/** Bir zümrenin açık isteği: ne istediği, kaç gün kaldığı, yapınca ve yapmayınca ne olacağı. `d`: A.destek(id). */
export function istekYazisi(d) {
  return m("destek.istek", { talep: String(d.talep ?? "").replace(/[.!]+$/u, ""), n: sayi(d.kalanGun ?? 0), odul: isaretli(d.odul), ceza: isaretli(d.ceza) });
}
