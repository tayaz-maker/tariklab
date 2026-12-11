// FETRET arayüz v2: savaş raporu penceresinin içeriği. Veriyi bağdaştırıcı verir (A.savasRaporu); burada kural yoktur.
// İki ordu yan yana: kim, komutan, asker (önce → sonra, kayıp), güç ve dökümü; ortada arazi, sur, mevsim, güç oranı ve
// talih (zar). Rapor motorun o çarpışmada yazdığı kayıttır (motor/savas.js raporYaz).

import { h, sayi, carpan, isaretli } from "./dom.js";
import { m } from "./metin.js";
import { boyaliIkon } from "../../tasarim/boyali-ikon.js";
import { portreCercevesi } from "./portre.js";

/** İki tarafın rolü (`v2.savas.rol.*`). */
export const SAVAS_ROLLERI = Object.freeze(["saldiran", "savunan"]);

function taraf(t, rol) {
  const kayip = Number.isFinite(t.once) && Number.isFinite(t.sonra) ? t.sonra - t.once : null;
  return h(
    "section",
    { class: ["v2-savas-taraf", t.galip ? "v2-savas-galip" : "v2-savas-maglup"], "data-taraf": rol, "data-ben": t.ben ? "1" : "0" },
    h(
      "header",
      { class: "v2-savas-taraf-ust" },
      t.id ? portreCercevesi(t.id, { boy: "hud", ad: t.ad }) : h("span", { class: "v2-portre v2-portre-hud v2-portre-simge" }, boyaliIkon("kale", { boy: 2 })),
      h(
        "div",
        { class: "v2-savas-kunye" },
        h("span", { class: "v2-panel-ozet-alt" }, m(`savas.rol.${rol}`)),
        h("strong", {}, t.ad),
        t.komutanAd ? h("span", { class: "v2-panel-ozet-alt", "data-is": "savas-komutan" }, m("savas.komutan", { ad: t.komutanAd })) : null,
      ),
      h("span", { class: ["v2-cip", t.galip ? "v2-cip-iyi" : "v2-cip-kotu"] }, m(t.galip ? "savas.galip" : "savas.maglup")),
    ),
    h(
      "dl",
      { class: "v2-savas-sayilar" },
      kayip !== null ? h("div", { "data-is": "savas-asker" }, h("dt", {}, m("savas.asker")), h("dd", { class: "sayi" }, m("savas.askerDegisim", { once: sayi(t.once), sonra: sayi(t.sonra) }))) : null,
      kayip !== null ? h("div", { "data-is": "savas-kayip" }, h("dt", {}, m("savas.kayip")), h("dd", { class: "sayi" }, kayip === 0 ? sayi(0) : isaretli(kayip))) : null,
      h("div", { "data-is": "savas-guc" }, h("dt", {}, m("savas.guc")), h("dd", { class: "sayi" }, sayi(t.guc))),
    ),
    h(
      "ul",
      { class: "v2-savas-kalemler" },
      t.kalemler.map((k) => h("li", {}, h("span", {}, k.ad), h("span", { class: "sayi" }, Number.isFinite(k.carpan) ? m("savas.carpan", { n: carpan(k.carpan) }) : sayi(k.deger)))),
    ),
  );
}

/** Pencere gövdesi: `r` bağdaştırıcının rapor görünümüdür. */
export function savasRaporuIcerigi(r) {
  if (!r) return [h("p", { class: "v2-panel-bos" }, m("savas.yok"))];
  const talih = r.zarYuzde === 0 ? m("savas.talihYok") : m(r.zarKimden === "saldiran" ? "savas.talihSaldiran" : "savas.talihSavunan", { n: sayi(Math.abs(r.zarYuzde)) });
  return [
    h("p", { class: ["v2-savas-sonuc", r.benKazandim ? "v2-savas-sonuc-iyi" : "v2-savas-sonuc-kotu"], "data-is": "savas-sonuc", "data-kazandim": r.benKazandim ? "1" : "0" }, h("strong", {}, m(r.benKazandim ? "savas.zafer" : "savas.bozgun")), h("span", {}, r.metin)),
    h(
      "div",
      { class: "v2-cipler v2-savas-kosullar", "data-is": "savas-kosullar" },
      h("span", { class: "v2-cip v2-cip-vurgu" }, r.tipAd),
      h("span", { class: "v2-cip" }, m("savas.yer", { il: r.ilAd, zaman: r.zaman ?? "" })),
      r.araziAd ? h("span", { class: "v2-cip", "data-is": "savas-arazi" }, m("savas.arazi", { ad: r.araziAd })) : null,
      Number.isFinite(r.kale) ? h("span", { class: "v2-cip" }, m("savas.sur", { n: r.kale })) : null,
      r.kis ? h("span", { class: "v2-cip v2-cip-kotu" }, m("savas.kis")) : null,
    ),
    h("div", { class: "v2-savas-ordular" }, taraf(r.saldiran, "saldiran"), taraf(r.savunan, "savunan")),
    h(
      "dl",
      { class: "v2-savas-zar", "data-is": "savas-zar" },
      h("div", {}, h("dt", {}, m("savas.oran")), h("dd", { class: "sayi" }, carpan(r.oran))),
      h("div", {}, h("dt", {}, m("savas.talih")), h("dd", {}, talih)),
    ),
    r.notlar.length ? h("ul", { class: "v2-satirlar v2-savas-notlar" }, r.notlar.map((n) => h("li", {}, n))) : null,
    h("p", { class: "v2-panel-not" }, m("savas.aciklama")),
  ];
}
