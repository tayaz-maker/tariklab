// FETRET arayüz v2: panel kabuğu. Telefonda (< 600 px) alt çekmece: kapalı, yarım, tam; tutamakla sürüklenir.
// Tablet ve masaüstünde aynı öğe sağda sabit paneldir; yatay telefonda sağda dar şerittir (05-ui-kilavuzu §8.1).
// Çekmece durumu `data-cekmece` özniteliğindedir; boylar oyun.css'te. Azaltılmış harekette geçişler kapanır.
// Masaüstünde sekmeler panelin sağ kenarında dik bir raydır; panel başlığındaki düğmeyle içerik kapanır, yalnız ray kalır
// ve harita genişler (`data-dar`). Raydan bir sekme seçince panel yeniden açılır.

import { h } from "./dom.js";
import { odagiGeriVer } from "./ipucu.js";
import { ikon } from "../../tasarim/ikon.js";
import { m } from "./metin.js";

const DURUMLAR = ["kapali", "yarim", "tam"];
const SURUKLEME_ESIGI = 8;

export function cekmeceKur(sekmeler) {
  let durum = "kapali";
  const telefon = () => window.matchMedia("(max-width: 599.98px)").matches && !window.matchMedia("(max-height: 480px) and (orientation: landscape)").matches;

  const tutamak = h(
    "button",
    { type: "button", class: "v2-tutamak", "aria-label": m("cekmece.tutamak"), "aria-expanded": "false", "aria-controls": sekmeler.govde.id, "data-is": "tutamak" },
    h("span", { class: "v2-tutamak-cizgi", "aria-hidden": "true" }),
  );
  const masaustu = () => window.matchMedia("(min-width: 1024px) and (min-height: 480.02px)").matches;
  const dar = () => kok.dataset.dar === "1" && masaustu();
  function darAyarla(evet) {
    if (evet) kok.dataset.dar = "1";
    else delete kok.dataset.dar;
    if (!evet) sekmeler.tazele();
  }
  const daralt = h("button", {
    type: "button",
    class: "dgm dgm-simge v2-panel-daralt",
    "aria-label": m("cekmece.daralt"),
    "data-is": "panel-daralt",
    onclick: () => {
      darAyarla(true);
      sekmeler.sekmeCubugu.querySelector('[aria-selected="true"]')?.focus();
    },
  }, ikon("ileri"));
  const kapat = h("button", { type: "button", class: "dgm dgm-simge v2-cekmece-kapat", "aria-label": m("cekmece.kapat"), "data-is": "cekmece-kapat", onclick: () => kapatVeDon() }, ikon("asagi"));

  const kok = h(
    "aside",
    { class: "v2-panel", "data-cekmece": durum, "aria-label": m("sekme.liste"), "data-is": "panel" },
    h("div", { class: "v2-panel-ust" }, sekmeler.bant, tutamak, sekmeler.baslik, daralt, kapat),
    sekmeler.sekmeCubugu,
    sekmeler.altSekmeler,
    sekmeler.govde,
  );

  /** Panel ekranda mı: telefonda çekmece kapalıyken, masaüstünde yalnız ray dururken içi görünmez. */
  const gorunurMu = () => (durum !== "kapali" || !telefon()) && !dar();

  function ayarla(yeni) {
    if (!DURUMLAR.includes(yeni)) return;
    durum = yeni;
    sekmeler.tazele();
    kok.dataset.cekmece = yeni;
    kok.style.removeProperty("--v2-cekmece-surukle");
    tutamak.setAttribute("aria-expanded", String(yeni !== "kapali"));
    document.documentElement.dataset.cekmece = yeni;
    // Kapalı çekmecenin içeriği klavye ve ekran okuyucudan da gizlenir (telefonda).
    if (telefon() && yeni === "kapali") kok.setAttribute("inert", "");
    else kok.removeAttribute("inert");
  }

  tutamak.addEventListener("click", (e) => {
    if (tutamak.dataset.surukleniyor === "1") {
      e.preventDefault();
      return;
    }
    ayarla(durum === "tam" ? "yarim" : "tam");
  });

  // Sürükleme: tutamağı tutup yukarı-aşağı çek; bırakınca en yakın duruma oturur.
  let basY = 0;
  let basYukseklik = 0;
  let suruyor = false;
  tutamak.addEventListener("pointerdown", (e) => {
    if (!telefon()) return;
    basY = e.clientY;
    basYukseklik = kok.getBoundingClientRect().height;
    suruyor = false;
    tutamak.dataset.surukleniyor = "0";
    tutamak.setPointerCapture(e.pointerId);
  });
  tutamak.addEventListener("pointermove", (e) => {
    if (!tutamak.hasPointerCapture(e.pointerId)) return;
    const dy = e.clientY - basY;
    if (!suruyor && Math.abs(dy) < SURUKLEME_ESIGI) return;
    suruyor = true;
    tutamak.dataset.surukleniyor = "1";
    kok.classList.add("v2-suruklenen");
    kok.style.setProperty("--v2-cekmece-surukle", `${Math.max(0, basYukseklik - dy)}px`);
  });
  const birak = (e) => {
    if (!tutamak.hasPointerCapture(e.pointerId)) return;
    tutamak.releasePointerCapture(e.pointerId);
    kok.classList.remove("v2-suruklenen");
    if (!suruyor) return;
    const y = kok.getBoundingClientRect().height;
    const tam = window.innerHeight;
    ayarla(y < tam * 0.22 ? "kapali" : y < tam * 0.62 ? "yarim" : "tam");
    // Ardından gelen tık durum değiştirmesin.
    setTimeout(() => (tutamak.dataset.surukleniyor = "0"), 0);
  };
  tutamak.addEventListener("pointerup", birak);
  tutamak.addEventListener("pointercancel", birak);

  /** Telefonda çekmeceyi kapatır; odak (kapalı çekmece inert olduğundan) çekmeceyi açan alt gezinti düğmesine döner. */
  function kapatVeDon() {
    const odakIcerde = kok.contains(document.activeElement);
    ayarla("kapali");
    if (!telefon() || !odakIcerde) return;
    odagiGeriVer(document.querySelector(`.v2-alt-dugme[data-bolum="${sekmeler.etkinBolum()}"]`));
  }

  sekmeler.sekmeCubugu.addEventListener("click", (e) => {
    if (dar() && e.target.closest('[role="tab"]')) darAyarla(false);
  });

  kok.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && telefon() && durum !== "kapali") kapatVeDon();
  });

  // Ekran düzeni değişince (döndürme, pencere boyu) inert durumu yeniden değerlendirilir. Dinleyiciler pencereye
  // bağlıdır: oyun kaldırılınca `sorgulariBirak` ile çözülür, yoksa her yeni oyun eskisinin panelini bellekte tutar.
  const duzenDegisti = () => ayarla(durum);
  const sorgular = ["(max-width: 599.98px)", "(max-width: 1023.98px)", "(max-height: 480px) and (orientation: landscape)"].map((s) => window.matchMedia(s));
  for (const q of sorgular) q.addEventListener("change", duzenDegisti);
  const sorgulariBirak = () => {
    for (const q of sorgular) q.removeEventListener("change", duzenDegisti);
  };

  /** Alt gezintiden seçim: açık bölümün düğmesine yeniden dokunmak çekmeceyi kapatır. */
  function altSecildi(bolum) {
    if (sekmeler.etkinBolum() === bolum && durum !== "kapali") return ayarla("kapali");
    sekmeler.bolumSec(bolum);
    if (durum === "kapali") ayarla("yarim");
  }

  /** Panelden ya da rehberden bir paneli açar; telefonda çekmece kapalıysa yarım açılır, masaüstünde daraltılmış panel genişler. */
  function panelAc(id) {
    sekmeler.sec(id);
    if (telefon() && durum === "kapali") ayarla("yarim");
    if (dar()) darAyarla(false);
  }

  ayarla("kapali");
  return { kok, ayarla, durum: () => durum, gorunurMu, altSecildi, panelAc, birak: sorgulariBirak };
}
