// Hedef paneli: her hedefin ilerlemesi ve motorun "en yakın, en değerli" saydığı hedef.
// Kural yoktur; sayılar M.hedefDurumu çıktısından gelir.
import { h } from "./parcalar.js";
import { t } from "./dil.js";

if (typeof document !== "undefined" && !document.querySelector('link[data-panel="hedef"]')) {
  const bag = document.createElement("link");
  bag.rel = "stylesheet";
  bag.href = new URL("./panel-hedef.css", import.meta.url).href;
  bag.dataset.panel = "hedef";
  document.head.append(bag);
}

/** `hedefler`: M.hedefDurumu(durum, veri, oyuncu). */
export function hedefPaneli({ hedefler }) {
  const yuzde = (x) => Math.round(x.ilerleme * 100);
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
    h(
      "ul",
      { class: "hedef-ilerleme" },
      hedefler.map((x) =>
        h(
          "li",
          { "data-hedef-ilerleme": x.id, class: x.etkin ? "etkin" : "" },
          h("span", {}, x.ad),
          h("progress", { max: 100, value: yuzde(x), "aria-label": x.ad }),
          h("span", { class: "kucuk" }, t(`hedef.panel.durum.${x.durum}`, { n: yuzde(x) })),
        ),
      ),
    ),
    h("p", { class: "dipnot" }, t("hedef.panel.not")),
  );
}
