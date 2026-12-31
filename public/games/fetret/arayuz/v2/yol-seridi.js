// FETRET arayüz v2: Taht yolu şeridi. Haritanın üstünde tek satır, her düzende görünür. Solda oyuncunun nerede olduğu
// (tuttuğu il, tahtın istediği il, oyunun başındaki yeri), sağda sıradaki iş: karar bekliyorsa o, saat kendiliğinden
// durduysa nedeniyle birlikte en önemli öneri, yapılacak iş yoksa zamanı akıtmak. İkisi de düğmedir: sol, Taht yolu
// penceresini; sağ, işin yapıldığı yeri açar. Kural yoktur; sayılar bağdaştırıcıdan gelir (A.yol, A.oneriler).

import { doldur, h, isaretli, oznitelik, sayi, yaz } from "./dom.js";
import { ikon } from "../../tasarim/ikon.js";
import { boyaliIkon } from "../../tasarim/boyali-ikon.js";
import { m } from "./metin.js";
import { oneriKisa, oneriOzeti } from "./oneri.js";

/** Şeridi kurar. `yolAc()`: pencereyi açar; `git(oneri)`: önerinin yerine götürür; `kararAc()`: bekleyen kararı açar. */
export function yolSeridiKur(A, { yolAc, git, kararAc }) {
  const el = {};
  let oneri = null;
  const kok = h(
    "div",
    { class: "v2-yol-serit", role: "group", "aria-label": m("yol.serit"), "data-is": "yol-seridi", hidden: true },
    h(
      "button",
      { type: "button", class: "v2-yol-hedef", "data-is": "yol-hedef", "aria-haspopup": "dialog", onclick: () => yolAc() },
      h("span", { class: "v2-yol-ust" }, m("yol.serit")),
      h("span", { class: "v2-yol-sayi sayi" }, (el.il = h("strong", {})), (el.fark = h("span", { class: "v2-yol-fark" }))),
      h("span", { class: "v2-yol-cizgi", "aria-hidden": "true" }, h("span", { class: "v2-yol-dolgu" }), h("span", { class: "v2-yol-bas" })),
    ),
    (el.is = h(
      "button",
      { type: "button", class: "v2-yol-is", "data-is": "yol-is", onclick: () => (el.is.dataset.hal === "karar" ? kararAc() : oneri && git(oneri)) },
      (el.simge = h("span", { class: "v2-yol-simge", "aria-hidden": "true" })),
      (el.ust = h("span", { class: "v2-yol-ust" })),
      (el.metin = h("span", { class: "v2-yol-metin" })),
      ikon("ileri", { sinif: "ikon-kucuk v2-yol-ok" }),
    )),
  );
  el.hedef = kok.firstElementChild;

  function simgeYaz(ad) {
    if (el.simge.dataset.simge === ad) return;
    el.simge.dataset.simge = ad;
    doldur(el.simge, boyaliIkon(ad, { boy: 1.625 }));
  }

  return {
    kok,
    guncelle() {
      const y = A.yol();
      const u = A.ustCubuk();
      const gizli = !y || !u || Boolean(u.sonuc);
      if (kok.hidden !== gizli) kok.hidden = gizli;
      if (gizli) return;
      yaz(el.il, y.tutan > 0 ? m("yol.seritTutan", { n: y.tutan, gereken: y.tutanGereken }) : m("yol.il", { n: sayi(y.il), gereken: sayi(y.gereken) }));
      yaz(el.fark, y.fark ? isaretli(y.fark) : "");
      oznitelik(el.fark, "data-yon", y.fark > 0 ? "arti" : y.fark < 0 ? "eksi" : "");
      el.hedef.style.setProperty("--oran", y.oran.toFixed(4));
      el.hedef.style.setProperty("--bas", Math.min(1, y.bas / y.gereken).toFixed(4));
      oznitelik(el.hedef, "aria-label", m("yol.seritEtiket", { n: sayi(y.il), gereken: sayi(y.gereken) }));

      if (u.bekleyen) {
        oneri = null;
        oznitelik(el.is, "data-hal", "karar");
        simgeYaz("diplomasi");
        yaz(el.ust, m("simdi.sirada"));
        yaz(el.metin, m("simdi.karar"));
        oznitelik(el.is, "aria-label", m("simdi.etiket", { metin: m("simdi.karar") }));
        return;
      }
      const akiyor = Boolean(A.saatDurumu()?.calisiyor);
      const neden = A.durusNedeni();
      oneri = A.oneriler()[0] ?? { tur: "bekle" };
      const o = oneriOzeti(oneri, { akiyor });
      oznitelik(el.is, "data-hal", neden && neden !== "mevsim_ozeti" ? "uyari" : o.bekle ? "bekle" : "is");
      simgeYaz(o.simge);
      yaz(el.ust, neden ? m(`durdu.${neden}`) : akiyor && !o.bekle ? m("simdi.akiyor") : m("simdi.sirada"));
      yaz(el.metin, oneri.tur === "bekle" && akiyor ? o.metin : oneriKisa(oneri));
      oznitelik(el.is, "aria-label", `${neden ? `${m(`durdu.${neden}`)}. ` : ""}${m("simdi.etiket", { metin: o.metin })}`);
    },
  };
}
