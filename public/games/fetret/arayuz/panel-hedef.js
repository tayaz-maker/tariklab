// Hedef paneli: her hedefin ilerlemesi ve motorun "en yakın, en değerli" saydığı hedef.
// Kural yoktur; sayılar M.hedefDurumu çıktısından gelir.
import { h } from "./parcalar.js";
import { etkinDil, t } from "./dil.js";

if (typeof document !== "undefined" && !document.querySelector('link[data-panel="hedef"]')) {
  const bag = document.createElement("link");
  bag.rel = "stylesheet";
  bag.href = new URL("./panel-hedef.css", import.meta.url).href;
  bag.dataset.panel = "hedef";
  document.head.append(bag);
}

const DALLAR = ["tarihi", "saglam", "alt"];
const yuzde = (x) => Math.round(x.ilerleme * 100);
// "1405-12-31" -> "31 Aralık 1405" (etkin dilde, ay adıyla).
function gunYaz(metin) {
  const [yil, ay, gun] = metin.split("-").map(Number);
  const tarih = new Date(Date.UTC(2000, ay - 1, gun));
  tarih.setUTCFullYear(yil);
  return new Intl.DateTimeFormat(etkinDil(), {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(tarih);
}

/** Bir hedef satırı: [T] tarihte olan / [A] alternatif işareti, ad, ilerleme, durum ve varsa son gün. */
function satir(x) {
  const durum = x.suresiGecti
    ? t("hedef.panel.durum.gecti")
    : t(`hedef.panel.durum.${x.durum}`, { n: yuzde(x) });
  const kurgu = x.kaynak.includes("KURGU");
  return h(
    "li",
    {
      "data-hedef-ilerleme": x.id,
      class: [x.etkin ? "etkin" : "", x.suresiGecti ? "gecti" : ""].join(" ").trim(),
    },
    h(
      "span",
      {},
      h(
        "abbr",
        {
          class: "hedef-isaret",
          title:
            t(`hedef.panel.isaret.${x.etiket}`) + (kurgu ? ` (${t("hedef.panel.kurgu")})` : ""),
        },
        x.etiket === "tarihte_olan" ? "[T]" : "[A]",
      ),
      ` ${x.ad}`,
    ),
    h("progress", { max: 100, value: yuzde(x), "aria-label": x.ad }),
    h(
      "span",
      { class: "kucuk" },
      durum,
      x.sure && x.durum !== "tamam" && !x.suresiGecti
        ? ` · ${t("hedef.panel.sure", { tarih: gunYaz(x.sure) })}`
        : "",
    ),
  );
}

/** `hedefler`: M.hedefDurumu(durum, veri, oyuncu). */
export function hedefPaneli({ hedefler }) {
  const etkin = hedefler.find((x) => x.etkin);
  const tamam = hedefler.filter((x) => x.durum === "tamam").length;
  return h(
    "section",
    { class: "bolum hedef-panel", "data-is": "hedef-panel" },
    h("h3", {}, t("hedef.panel.baslik", { tamam, toplam: hedefler.length })),
    etkin
      ? h(
          "p",
          { "data-etkin": etkin.id },
          t("hedef.panel.etkin", { ad: etkin.ad, n: yuzde(etkin) }),
        )
      : h("p", { class: "dipnot" }, t("hedef.panel.etkinYok")),
    DALLAR.map((dal) => {
      const dalHedefleri = hedefler.filter((x) => x.dal === dal);
      if (!dalHedefleri.length) return null;
      return h(
        "div",
        { class: "hedef-dal", "data-hedef-dal": dal },
        h("h4", {}, t(`hedef.panel.dal.${dal}`)),
        h("ul", { class: "hedef-ilerleme" }, dalHedefleri.map(satir)),
      );
    }),
    h("p", { class: "dipnot" }, t("hedef.panel.not")),
  );
}
