// FETRET arayüz v2: dil seçici (açılış ekranı ve Menü > Ayarlar). Üç düğme: Türkçe, English, Polski. Dil adları her
// dilde kendi adıyla yazılır (`v2.dil.ad.<kod>`); seçilen dil `aria-pressed` taşır. Seçim kabuğa bildirilir
// (`sec(kod)`); kabuk tercihi yazar ve sayfayı yeni dille yeniden kurar (kabuk.js > diliDegistir).

import { h } from "./dom.js";
import { dil, m } from "./metin.js";

/** Seçicinin sunduğu diller (sırasıyla). Çekirdeğin DILLER listesiyle aynı olmalı (test denetler). */
export const SECILEBILIR_DILLER = Object.freeze(["tr", "en", "pl"]);

/** `{ sec, sinif }`: `sec(kod)` dil değişince çağrılır; etkin dilin düğmesi basılı görünür ve tıklanınca bir şey olmaz. */
export function dilSecici({ sec, sinif = "" } = {}) {
  const etkin = dil();
  return h(
    "div",
    { class: ["v2-dil-secici", sinif], role: "group", "aria-label": m("dil.baslik"), "data-is": "dil-secici" },
    SECILEBILIR_DILLER.map((kod) =>
      h(
        "button",
        {
          type: "button",
          class: "v2-dil-dugme",
          lang: kod,
          "data-dil": kod,
          "aria-pressed": String(kod === etkin),
          onclick: () => {
            if (kod !== etkin) sec?.(kod);
          },
        },
        m(`dil.ad.${kod}`),
      ),
    ),
  );
}
