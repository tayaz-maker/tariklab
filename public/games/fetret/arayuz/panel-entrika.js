// Entrika paneli: tertip türlerinin veriden okunan sayıları (bedel, bekleme, başarı, ifşa) ve casus raporu.
// Kural yoktur; her şey motordan ve veriden gelir.
import { h, simge } from "./parcalar.js";
import { t } from "./dil.js";

if (typeof document !== "undefined" && !document.querySelector('link[data-panel="entrika"]')) {
  const bag = document.createElement("link");
  bag.rel = "stylesheet";
  bag.href = new URL("./panel-entrika.css", import.meta.url).href;
  bag.dataset.panel = "entrika";
  document.head.append(bag);
}

const yuzde = (x) => `%${Math.round(x * 100)}`;

/** `rapor`: M.ozet(...).casusRaporu. */
export function entrikaPaneli({ veri, rapor }) {
  const ad = (q) => veri.sehzade[q].ad;
  const kayip = (b) =>
    Object.entries(b.mesruiyet)
      .map(([alan, n]) => `${t(`mesruiyet.${alan}`)} ${n}`)
      .join(", ");
  return h(
    "section",
    { class: "bolum entrika", "data-is": "entrika" },
    h("h3", {}, simge("tertip"), t("motor.entrika.baslik")),
    rapor.length
      ? rapor.map((r) =>
          h(
            "article",
            { class: "entrika-rapor", "data-casus": r.kim },
            h("b", {}, t("motor.entrika.rapor", { kim: ad(r.kim) })),
            h(
              "p",
              { class: "kucuk" },
              t("motor.entrika.raporSatir", {
                akce: r.akce,
                asker: r.asker,
                divan: r.divan,
                gun: r.kalanGun,
              }),
            ),
            r.tertipler.length
              ? h(
                  "ul",
                  {},
                  r.tertipler.map((x) => h("li", {}, `${x.metin} · %${x.guc}`)),
                )
              : h("p", { class: "kucuk" }, t("motor.entrika.tertipYok")),
          ),
        )
      : h("p", { class: "kucuk" }, t("motor.entrika.casusYok")),
    h(
      "details",
      { class: "entrika-sayilar" },
      h("summary", {}, t("motor.entrika.sayilar")),
      h(
        "table",
        {},
        h(
          "thead",
          {},
          h(
            "tr",
            {},
            ["tur", "akce", "divan", "bekleme", "basari", "ifsa", "bedel"].map((k) =>
              h("th", {}, t(`motor.entrika.sutun.${k}`)),
            ),
          ),
        ),
        h(
          "tbody",
          {},
          veri.tertipSirasi.map((tur) => {
            const x = veri.tertipTuru[tur];
            return h(
              "tr",
              { "data-entrika-turu": tur },
              h("td", {}, x.ad),
              h("td", { class: "sag" }, x.maliyet),
              h("td", { class: "sag" }, x.divanGucu),
              h(
                "td",
                { class: "sag" },
                x.beklemeGun ? t("motor.entrika.gun", { n: x.beklemeGun }) : "—",
              ),
              h("td", { class: "sag" }, yuzde(x.basari)),
              h("td", { class: "sag" }, yuzde(x.ifsa)),
              h(
                "td",
                {},
                t("motor.entrika.bedel", { kayip: kayip(x.ifsaBedeli), kin: x.ifsaBedeli.kin }),
              ),
            );
          }),
        ),
      ),
      h("p", { class: "kucuk" }, t("motor.entrika.not")),
    ),
  );
}
