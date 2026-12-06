// Dönem sonu paneli: tarihe uygunluk, sapma sayımı ve epilog (gerçekte sonra olanlar). Kural yoktur.
import { h, simge } from "./parcalar.js";
import { etkinDil, t } from "./dil.js";

if (typeof document !== "undefined" && !document.querySelector('link[data-panel="donem-sonu"]')) {
  const bag = document.createElement("link");
  bag.rel = "stylesheet";
  bag.href = new URL("./panel-donem-sonu.css", import.meta.url).href;
  bag.dataset.panel = "donem-sonu";
  document.head.append(bag);
}

/** `ozet`: M.donemSonu(durum, veri). */
export function donemSonuPaneli({ veri, ozet }) {
  const kim = veri.sehzade[ozet.tarihiKazanan].ad;
  const sayimlar = ["hayat", "toprak", "olay"].filter((k) => ozet.sayim[k] > 0);
  return h(
    "section",
    { class: "donem-sonu", "data-is": "donem-sonu" },
    h("h3", {}, simge("hanedan"), t("motor.donem.baslik")),
    h(
      "p",
      { class: "donem-uygunluk", "data-uygunluk": ozet.uygunluk.yuzde },
      h("b", {}, t("motor.donem.uygunluk", { n: ozet.uygunluk.yuzde })),
    ),
    h(
      "p",
      { class: "kucuk" },
      t("motor.donem.uygunlukAciklama", {
        tutan: ozet.uygunluk.tutan,
        toplam: ozet.uygunluk.toplam,
      }),
    ),
    h(
      "p",
      {},
      t(ozet.kazananAyni ? "motor.donem.kazananAyni" : "motor.donem.kazananFarkli", { kim }),
    ),
    sayimlar.length
      ? h(
          "ul",
          { class: "donem-sayim" },
          sayimlar.map((k) =>
            h("li", {}, t(`motor.donem.sapma.${k}`, { n: ozet.sayim[k], adet: ozet.sayim[k] })),
          ),
        )
      : null,
    h("h3", {}, t("motor.donem.epilog")),
    h("p", { class: "kucuk" }, t("motor.donem.epilogGiris")),
    h(
      "ol",
      { class: "donem-epilog" },
      ozet.epilog.map((e) =>
        h(
          "li",
          { "data-epilog": e.id },
          h("b", {}, e.baslik[etkinDil()] ?? e.baslik.tr),
          ` · ${t(`motor.donem.kesinlik.${e.kesinlik}`, { tarih: e.tarih.replace("..", " – ") })}`,
          // Binlik ayırıcı nokta yerine dar boşlukla gösterilir ("300 000 akçe"): metin araştırma verisindekiyle aynıdır.
          h("p", {}, e.ozet.replace(/(\d)\.(\d{3})(?!\d)/g, "$1\u00a0$2")),
          h(
            "p",
            { class: "kucuk" },
            h("span", { class: "rozet", "data-guven": e.guven }, t(`motor.donem.guven.${e.guven}`)),
            e.farkliAnlatim
              ? h("span", { class: "rozet rozet-notr" }, t("motor.donem.farkli"))
              : null,
            ` ${t("motor.donem.atif", { atif: e.atif.join("; ") })}`,
          ),
        ),
      ),
    ),
  );
}
