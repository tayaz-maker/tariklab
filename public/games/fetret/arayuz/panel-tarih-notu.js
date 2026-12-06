// "Tarihte" notu: kartın bağlandığı kronoloji kayıtları, güven etiketi, TTK atıfları ve
// "kaynaklar farklı anlatıyor" işareti. Kural yoktur; her şey M.tarihNotu çıktısından gelir.
import { h } from "./parcalar.js";
import { etkinDil, t } from "./dil.js";

if (typeof document !== "undefined" && !document.querySelector('link[data-panel="tarih-notu"]')) {
  const bag = document.createElement("link");
  bag.rel = "stylesheet";
  bag.href = new URL("./panel-tarih-notu.css", import.meta.url).href;
  bag.dataset.panel = "tarih-notu";
  document.head.append(bag);
}

/** `not`: M.tarihNotu(veri, kartId); null ise panel çizilmez. */
export function tarihNotuPaneli({ veri, not }) {
  if (!not) return null;
  const baslik = (k) => k.baslik[etkinDil()] ?? k.baslik.tr;
  const rozetler = [
    not.guven
      ? h(
          "span",
          { class: `rozet tarih-guven-${not.guven}`, "data-guven": not.guven },
          t(`olay.tarih.guven.${not.guven}`),
        )
      : null,
    not.rivayet
      ? h("span", { class: "rozet rozet-notr", "data-rivayet": "" }, t("olay.tarih.rivayet"))
      : null,
    not.farkli
      ? h("span", { class: "rozet rozet-notr", "data-farkli": "" }, t("olay.tarih.farkli"))
      : null,
    not.durum === "tamamlayici"
      ? h(
          "span",
          { class: "rozet rozet-notr", "data-tamamlayici": "" },
          t("olay.tarih.tamamlayici"),
        )
      : null,
  ];
  return h(
    "section",
    { class: "tarih-notu", "data-is": "tarih-notu", "data-durum": not.durum },
    h("h4", {}, t("olay.tarih.baslik"), " ", rozetler),
    not.durum === "tamamlayici"
      ? h("p", { class: "kucuk" }, t("olay.tarih.tamamlayiciAciklama"))
      : null,
    not.kayitlar.map((k) =>
      h(
        "article",
        { class: "tarih-kayit", "data-kayit": k.id },
        h("b", {}, baslik(k)),
        h("p", {}, k.ozet),
        k.atif.length
          ? h(
              "ul",
              { class: "kucuk" },
              k.atif.map((a) =>
                h(
                  "li",
                  {},
                  veri.kaynak[a.kaynak]?.kunye
                    ? `${a.yer} (${veri.kaynak[a.kaynak].kunye})`
                    : a.yer,
                ),
              ),
            )
          : h("p", { class: "kucuk" }, t("olay.tarih.ttkYok")),
      ),
    ),
  );
}
