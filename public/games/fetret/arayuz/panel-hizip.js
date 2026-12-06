// Hizipler paneli: dört meşruiyet çubuğunun sahipleri. Kural yoktur; gösterilen her şey motordan (M.ozet) gelir.
import { h, simge } from "./parcalar.js";
import { t } from "./dil.js";

// Panel kendi stil dosyasını kendisi yükler (ortak stil dosyasına dokunmaz).
if (typeof document !== "undefined" && !document.querySelector('link[data-panel="hizip"]')) {
  const bag = document.createElement("link");
  bag.rel = "stylesheet";
  bag.href = new URL("./panel-hizip.css", import.meta.url).href;
  bag.dataset.panel = "hizip";
  document.head.append(bag);
}

const TAVIR_ROZETI = { sadik: "rozet rozet-iyi", kararsiz: "rozet", huzursuz: "rozet rozet-kotu" };

/** `hizipler`: M.ozet(...).hizipler. Tavır, safındaki üyeler ve varsa süreli talep. */
export function hizipPaneli({ veri, M, hizipler }) {
  return h(
    "section",
    { class: "bolum hizipler", "data-is": "hizipler" },
    h("h3", {}, simge("saray"), t("motor.hizip.baslik")),
    hizipler.map((x) =>
      h(
        "div",
        { class: `hizip hizip-${x.tavir}`, "data-hizip": x.id },
        h(
          "div",
          { class: "hizip-ust" },
          simge(x.id),
          h("b", {}, x.ad),
          h(
            "span",
            { class: TAVIR_ROZETI[x.tavir] },
            `${t(`motor.hizip.tavir.${x.tavir}`)} · ${Math.round(x.memnuniyet)}`,
          ),
        ),
        h(
          "p",
          { class: "kucuk" },
          veri.hizip[x.id].aciklama,
          " ",
          x.uyeler.length
            ? t("motor.hizip.uyeler", { adlar: x.uyeler.map((a) => veri.aktor[a].ad).join(", ") })
            : t("motor.hizip.uyeYok"),
        ),
        x.talep
          ? h(
              "div",
              { class: "hizip-talep", "data-is": "hizip-talep" },
              h("b", {}, t("motor.hizip.talep", { ad: x.talep.ad })),
              h(
                "span",
                { class: "etken-sure" },
                t("etken.kalan", { n: x.talep.kalan, adet: x.talep.kalan }),
              ),
              h(
                "p",
                {},
                x.talep.metin,
                " ",
                t("motor.hizip.bedel", {
                  alan: M.MESRUIYET_ADI[x.id],
                  odul: M.HIZIP.odul,
                  ceza: Math.abs(M.HIZIP.ceza),
                }),
              ),
            )
          : null,
      ),
    ),
  );
}
