// FETRET arayüz v2: ilk adımlar rehberi (K-150). İlk oyununu başlatan oyuncuya haritanın altında tek satırlık bir kart:
// sıradaki adım, "Göster" (ilgili yeri açar ve parlatır) ve "Geç". Adım, oyuncu işi gerçekten yapınca kendiliğinden
// ilerler; hiçbir şeyi kilitlemez, oyunu durdurmaz. Adımlar oyunun o anki hâline göre seçilir (rehine şehzadenin seferi
// yoktur). Bitince ya da kapatılınca bu tarayıcıda bir daha çıkmaz; "Nasıl oynanır" penceresinden yeniden açılır.

import { doldur, h } from "./dom.js";
import { ikon } from "../../tasarim/ikon.js";
import { m } from "./metin.js";

/** Adımlar sırasıyla; metinleri `rehber.adim.<id>` anahtarlarında. */
export const REHBER_ADIMLARI = Object.freeze(["il", "sefer", "is", "zaman", "hedef"]);
/** Parlayan hedefin sönme süresi (ms). */
export const PARLAMA_SURESI = 2600;

/** Bu oyunda anlamlı adımlar: açılacak sefer yoksa "sefer", verilecek Divan işi yoksa "is" atlanır. */
export function rehberAdimlari(A) {
  const isler = A.eylemListesi();
  return REHBER_ADIMLARI.filter((x) => (x === "sefer" ? isler.some((e) => e.tip === "sefer") : x === "is" ? isler.some((e) => e.divanGucu > 0) : true));
}

/** Bir öğeyi kısa süre parlatır (hareket azaltılmışsa yalnız çerçeve durur). */
export function parlat(el) {
  if (!el) return;
  el.classList.remove("v2-parla");
  void el.offsetWidth; // canlandırma baştan başlasın
  el.classList.add("v2-parla");
  setTimeout(() => el.classList.remove("v2-parla"), PARLAMA_SURESI);
}

/**
 * Rehberi kurar. `git`: adımın "Göster" düğmesi ({ il, sefer, is, zaman, hedef } işlevleri); `bitti(odakIcerde)`: rehber kapanınca (odak rehberdeyse kabuk onu zaman düğmesine verir).
 * Dönen: { kok, baslat(), oldu(adim), acikMi() }.
 */
export function rehberKur(A, { git = {}, bitti = () => {} } = {}) {
  const kok = h("aside", { class: "v2-rehber", "aria-label": m("rehber.baslik"), "data-is": "rehber", hidden: true });
  let adimlar = [];
  const yapilan = new Set();
  const siradaki = () => adimlar.find((x) => !yapilan.has(x)) ?? null;

  function kapat() {
    if (kok.hidden) return;
    const odakIcerde = kok.contains(document.activeElement);
    kok.hidden = true;
    doldur(kok);
    bitti(odakIcerde);
  }

  function ciz() {
    const adim = siradaki();
    if (!adim) {
      // Son söz: rehber bitti; kart bir dokunuşla kapanır.
      kok.dataset.adim = "bitti";
      doldur(kok, ikon("onay"), h("p", { role: "status" }, h("strong", {}, m("rehber.bitti")), " ", m("rehber.bittiNot")), h("div", { class: "v2-rehber-dugmeler" }, h("button", { type: "button", class: "dgm dgm-birincil", "data-is": "rehber-kapat", onclick: kapat }, m("rehber.tamam"))));
      return;
    }
    kok.dataset.adim = adim;
    doldur(
      kok,
      h("span", { class: "v2-rehber-sayi sayi" }, `${adimlar.indexOf(adim) + 1}/${adimlar.length}`),
      h("p", { role: "status" }, m(`rehber.adim.${adim}`)),
      h(
        "div",
        { class: "v2-rehber-dugmeler" },
        h("button", { type: "button", class: "dgm dgm-birincil", "data-is": "rehber-goster", onclick: () => git[adim]?.() }, m("oneri.goster")),
        h("button", { type: "button", class: "dgm", "data-is": "rehber-gec", "aria-label": m("rehber.gecEtiket"), onclick: kapat }, m("rehber.gec")),
      ),
    );
  }

  return {
    kok,
    baslat() {
      adimlar = rehberAdimlari(A);
      yapilan.clear();
      kok.hidden = false;
      ciz();
    },
    /** Oyuncu bir işi yaptı. Sıradan önce yapılan iş de sayılır: o adım gelince yeniden istenmez. */
    oldu(adim) {
      if (kok.hidden || !adimlar.includes(adim) || yapilan.has(adim)) return;
      yapilan.add(adim);
      ciz();
    },
    acikMi: () => !kok.hidden,
  };
}
