// FETRET tarayıcı testleri için ortak gezinme: on panel beş bölümde durur (arayuz/v2/sekme.js BOLUMLER). Bir panele
// oyuncunun yoluyla gidilir: önce bölüm düğmesi (masaüstünde ray, telefonda alt gezinti), sonra varsa alt sekme.
import { BOLUMLER, SEKMELER, bolumu } from "../public/games/fetret/arayuz/v2/sekme.js";

/** On panelin kimlikleri, ekrandaki sırasıyla. */
export const PANELLER = SEKMELER.map((s) => s.id);
/** Panel → bölüm (sayfanın içinde çalışan işlevlere verilir). */
export const PANEL_BOLUMU = Object.fromEntries(PANELLER.map((id) => [id, bolumu(id).id]));
const cokPanelli = (id) => BOLUMLER.find((b) => b.id === PANEL_BOLUMU[id]).paneller.length > 1;

/** Panelin göründüğü (telefonda çekmecenin açık olduğu) an. */
const acikMi = (id) => document.querySelector('[data-is="panel-govde"]').dataset.panel === id && (!document.querySelector('[data-is="alt-gezinti"]').getClientRects().length || document.querySelector('[data-is="panel"]').dataset.cekmece !== "kapali");

/** Panele tıklayarak gider. Telefonda açık bölümün düğmesine yeniden basmak çekmeceyi kapatır: açıksa basılmaz. */
export async function paneleGit(sayfa, id) {
  if (!(await sayfa.evaluate(acikMi, id))) {
    const telefon = await sayfa.locator('[data-is="alt-gezinti"]').isVisible();
    const bolumAcik = await sayfa.evaluate(
      ({ bolum, telefon }) => {
        const d = document.querySelector(`.v2-sekme[data-bolum="${bolum}"]`);
        return d.getAttribute("aria-selected") === "true" && (!telefon || document.querySelector('[data-is="panel"]').dataset.cekmece !== "kapali");
      },
      { bolum: PANEL_BOLUMU[id], telefon },
    );
    if (!bolumAcik) await sayfa.locator(`${telefon ? ".v2-alt-dugme" : ".v2-sekme"}[data-bolum="${PANEL_BOLUMU[id]}"]`).click();
    if (cokPanelli(id)) await sayfa.locator(`.v2-altsekme[data-sekme="${id}"]`).click();
  }
  await sayfa.waitForFunction(acikMi, id, { timeout: 5000 });
}

/** Harita kipini değiştirir: kip düğmesi listeyi açar, listeden seçilir. */
export async function kipSec(sayfa, mod) {
  await sayfa.locator('[data-is="harita-kip-ac"]').click();
  await sayfa.locator(`.v2-harita-kip[data-mod="${mod}"]`).click();
}
