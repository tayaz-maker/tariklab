// Meşruiyet dökümü paneli: dört çubuğun her biri için kayıtlı değişimler, tek tek. Kural yoktur; döküm motordan gelir.
import { h, simge } from "./parcalar.js";
import { dilIsaretli, t } from "./dil.js";

if (typeof document !== "undefined" && !document.querySelector('link[data-panel="mesruiyet"]')) {
  const bag = document.createElement("link");
  bag.rel = "stylesheet";
  bag.href = new URL("./panel-mesruiyet.css", import.meta.url).href;
  bag.dataset.panel = "mesruiyet";
  document.head.append(bag);
}

/** `degerler`: {hanedan, ulema, gazi, halk}; `dokum`: M.ozet(...).mesruiyetDokumu. */
export function mesruiyetPaneli({ M, degerler, dokum }) {
  return h(
    "section",
    { class: "bolum mesruiyet-dokumu", "data-is": "mesruiyet-dokumu" },
    h("h3", {}, simge("hanedan"), t("motor.mesruiyet.baslik")),
    M.MESRUIYET.map((m) =>
      h(
        "details",
        { class: "mesruiyet-kalem", "data-mesruiyet-dokum": m },
        h(
          "summary",
          {},
          simge(m),
          h("b", {}, t(`mesruiyet.${m}`)),
          ` ${Math.round(degerler[m])} · `,
          t("motor.mesruiyet.kayit", { n: dokum[m].length, adet: dokum[m].length }),
        ),
        dokum[m].length
          ? h(
              "table",
              {},
              h(
                "tbody",
                {},
                dokum[m].map((x) =>
                  h(
                    "tr",
                    {},
                    h("td", {}, x.neden),
                    h("td", { class: "kucuk" }, x.zaman),
                    h("td", { class: ["sag", x.n >= 0 ? "iyi" : "kotu"] }, dilIsaretli(x.n)),
                  ),
                ),
              ),
            )
          : h("p", { class: "kucuk" }, t("motor.mesruiyet.bos")),
      ),
    ),
    h("p", { class: "kucuk" }, t("motor.mesruiyet.not")),
  );
}
