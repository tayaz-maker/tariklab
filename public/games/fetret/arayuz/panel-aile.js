// Aile paneli: hane üyeleri, evlilik bağları, rehineler ve veraset sırası. Kural yoktur; her şey motordan gelir.
import { h, simge } from "./parcalar.js";
import { t } from "./dil.js";

if (typeof document !== "undefined" && !document.querySelector('link[data-panel="aile"]')) {
  const bag = document.createElement("link");
  bag.rel = "stylesheet";
  bag.href = new URL("./panel-aile.css", import.meta.url).href;
  bag.dataset.panel = "aile";
  document.head.append(bag);
}

/** `aile`: M.ozet(...).aile (verasetDurumu). */
export function ailePaneli({ veri, aile }) {
  const ad = (q) => veri.sehzade[q].ad;
  const uyeSatiri = (u) =>
    h(
      "li",
      { class: "aile-uye", "data-uye": u.id },
      h("b", {}, u.ad),
      ` · ${t(`aile.bag.${u.bag}`)}`,
      u.rehine
        ? h(
            "span",
            { class: "rozet rozet-kotu" },
            t("aile.rehine", { kim: veri.aktor[u.rehine].ad }),
          )
        : null,
      h("span", { class: "rozet" }, u.kurgu ? t("aile.kurgu") : t("aile.kaynakli")),
    );
  return h(
    "section",
    { class: "bolum aile", "data-is": "aile" },
    h("h3", {}, simge("hanedan"), t("aile.baslik")),
    aile.uyeler.length
      ? h("ul", { class: "aile-liste" }, aile.uyeler.map(uyeSatiri))
      : h("p", { class: "kucuk" }, t("aile.uyeYok")),
    h(
      "p",
      { class: "kucuk" },
      aile.evlilikler.length
        ? t("aile.evlilikler", { adlar: aile.evlilikler.map((g) => veri.aktor[g].ad).join(", ") })
        : t("aile.evlilikYok"),
    ),
    h("h4", {}, t("aile.veraset.baslik")),
    h(
      "ul",
      { class: "aile-veraset", "data-is": "veraset" },
      h("li", {}, t("aile.veraset.sira", { n: aile.yasSirasi })),
      h(
        "li",
        {},
        aile.buyukler.length
          ? t("aile.veraset.buyukler", { adlar: aile.buyukler.map(ad).join(", ") })
          : t("aile.veraset.enBuyuk"),
      ),
      h("li", {}, aile.kardesler.length ? t("aile.veraset.toprak") : t("aile.veraset.tek")),
      h(
        "li",
        {},
        aile.ogullar.length
          ? t("aile.veraset.ogul", { adlar: aile.ogullar.map((u) => u.ad).join(", ") })
          : t("aile.veraset.ogulYok"),
      ),
    ),
    h("p", { class: "kucuk" }, t("aile.not")),
  );
}
