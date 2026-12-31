// FETRET arayüz v2: bir önerinin (A.oneriler) kısa yazısı. Taht yolu şeridi, kararın sonuç sayfası ve mevsim özeti aynı
// cümleyi yazar; Divan'daki "Şimdi ne yapabilirsin" kutusu (paneller.js) aynı önerilerin düğmeli, ayrıntılı hâlidir.

import { h } from "./dom.js";
import { ikon } from "../../tasarim/ikon.js";
import { boyaliIkon } from "../../tasarim/boyali-ikon.js";
import { m } from "./metin.js";

/** Öneri türü → boyalı simge. */
const SIMGE = { sefer: "ordu", kurtar: "ordu", kusatma: "kusatma", makam: "divan_gucu", asker: "piyade", taraftar: "halk", vergi: "vergi", divan: "divan_gucu", kacis: "esir", bekle: "zaman", bekleYuruyus: "zaman" };

/**
 * Önerinin yazısı: { simge, metin, bekle }. `bekle`: iş yoktur, zamanı akıtmak gerekir. `akiyor`: saat işliyor (öneri
 * "Zamanı akıt" demesin).
 */
export function oneriOzeti(x, { akiyor = false } = {}) {
  if (!x) return null;
  const bekle = x.tur === "bekle" || x.tur === "bekleYuruyus";
  let metin;
  if (x.tur === "sefer" || x.tur === "kurtar") metin = m(`oneri.${x.tur}`, { il: x.ilAd });
  else if (x.tur === "kusatma") metin = m("oneri.kusatma", { il: x.ilAd });
  else if (x.tur === "makam") metin = m("oneri.makam", { n: x.n });
  else if (x.tur === "asker") metin = m("panel.ordu.askerYaz", { n: x.n });
  else if (x.tur === "bekleYuruyus") metin = m("oneri.yolda", { n: x.gun, il: x.ilAd });
  else if (bekle) metin = m(akiyor ? "oneri.akiyor" : "oneri.bekle");
  else metin = m(`panel.is.ad.${x.eylem.tip}`);
  return { simge: SIMGE[x.tur] ?? "zaman", metin, bekle };
}

/** Şeritteki kısa yazı ("Sefer: Ankara"): dar telefonda tek satıra sığar; tam cümle erişilebilir adda ve pencerelerdedir. */
export const KISA_ONERILER = Object.freeze(["sefer", "kurtar", "kusatma", "makam", "asker", "taraftar", "vergi", "divan", "kacis", "bekle", "bekleYuruyus"]);
export const oneriKisa = (x) => m(`simdi.kisa.${x.tur}`, { il: x.ilAd ?? "", n: x.n ?? x.gun ?? x.yuzde ?? 0 });

/** Öneriye götüren düğme (sonuç sayfası, mevsim özeti). `git(x)` kabuktadır. */
export function oneriDugmesi(x, git) {
  const o = oneriOzeti(x);
  return h("button", { type: "button", class: "v2-oneri-git", "data-is": "oneri-git", "data-oneri": x.tur, onclick: () => git(x) }, boyaliIkon(o.simge, { boy: 1.75 }), h("span", {}, o.metin), ikon("ileri", { sinif: "ikon-kucuk" }));
}
