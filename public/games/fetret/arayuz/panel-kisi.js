// Kişi notu: araştırma dizinindeki kişinin rolü, doğum ve ölümü, güven etiketi ve TTK atıfları.
// Kural yoktur; her şey M.kisiNotu çıktısından gelir. Portre dosyaları henüz oyunda değildir; panel yalnız
// portre kimliğini `data-portre` olarak taşır (görsel kol bağlayacak).
import { h } from "./parcalar.js";
import { etkinDil, t } from "./dil.js";

if (typeof document !== "undefined" && !document.querySelector('link[data-panel="kisi"]')) {
  const bag = document.createElement("link");
  bag.rel = "stylesheet";
  bag.href = new URL("./panel-kisi.css", import.meta.url).href;
  bag.dataset.panel = "kisi";
  document.head.append(bag);
}

/** `not`: M.kisiNotu(veri, kimlik); null ise panel çizilmez. */
export function kisiPaneli({ veri, not }) {
  if (!not) return null;
  const yil = (metin) => metin.replace("..", "-");
  const olum = not.olum
    ? t("motor.kisi.olum", {
        tarih: yil(not.olum.tarih),
        yer: not.olum.yer ?? t("motor.kisi.belirsiz"),
        tip: t(`motor.kisi.olumTipi.${not.olum.tip}`),
      })
    : t("motor.kisi.olumBelirsiz");
  return h(
    "section",
    { class: "kisi-notu", "data-is": "kisi-notu", "data-kisi": not.id, "data-portre": not.portre },
    h(
      "h4",
      {},
      not.ad[etkinDil()] ?? not.ad.tr,
      " ",
      h(
        "span",
        { class: `rozet tarih-guven-${not.guven}`, "data-guven": not.guven },
        t(`olay.tarih.guven.${not.guven}`),
      ),
      not.rivayet
        ? [
            " ",
            h("span", { class: "rozet rozet-notr", "data-rivayet": "" }, t("olay.tarih.rivayet")),
          ]
        : null,
    ),
    h("p", {}, not.rol),
    h(
      "p",
      { class: "kucuk" },
      not.dogum ? `${t("motor.kisi.dogum", { tarih: yil(not.dogum) })} · ` : "",
      olum,
    ),
    not.atif.length
      ? h(
          "ul",
          { class: "kucuk" },
          not.atif.map((a) =>
            h(
              "li",
              {},
              veri.kaynak[a.kaynak]?.kunye ? `${a.yer} (${veri.kaynak[a.kaynak].kunye})` : a.yer,
            ),
          ),
        )
      : h("p", { class: "kucuk" }, t("olay.tarih.ttkYok")),
    not.temsili ? h("p", { class: "kucuk" }, t("motor.kisi.temsili")) : null,
  );
}
