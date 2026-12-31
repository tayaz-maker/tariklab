// FETRET arayüz v2: geçiş sahneleri. Savaşın ve taht davasını değiştiren olayların (kardeşin ölümü, koltuğun varise
// geçmesi) ardından ekranı kaplayan kısa bir sahne; il alınınca, yitirilince ya da hedef tamamlanınca haritanın üstünde
// açılan bir sancak şeridi. Oyunun kendi resimleri, portreleri ve desenleriyle kurulur; ses yoktur. Sahne kendiliğinden
// biter, dokununca ya da tuşa basınca hemen geçilir. Az hareket tercihinde sahne hiç oynamaz (raporu doğrudan açılır),
// şerit kıpırdamadan durur. Canlandırma yalnız dönüşüm ve saydamlıktır: telefonda kare kaçırmaz.

import { doldur, h, sayi } from "./dom.js";
import { ikon } from "../../tasarim/ikon.js";
import { boyaliIkon } from "../../tasarim/boyali-ikon.js";
import { m } from "./metin.js";
import { portreResmi } from "./portre.js";

const OLAY_KOK = new URL("../../varlik/olay/", import.meta.url).href;
/** Sahnenin ve şeridin süresi (ms). */
export const SAHNE_SURESI = Object.freeze({ savas: 2700, olum: 3200, varis: 3200 });
export const SERIT_SURESI = 3000;
/** Sahnenin arkasındaki resim. */
const ARKA = { meydan: "genel.ordugah", kusatma: "genel.kusatma", olum: "genel.cenaze", varis: "genel.tahta_cikis_hazirlik" };

export const azHareket = () => document.documentElement.dataset.hareket === "az" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const SVG = "http://www.w3.org/2000/svg";
/**
 * Çapraz iki kılıç: biri soldan, öbürü sağdan iner, ortada çakışır. Eğri yalmanlı kılıç (kabza, balçak, namlu) burada
 * çizilir; renkleri biçemdedir.
 */
function kiliclar() {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "-50 -50 100 100");
  svg.setAttribute("class", "v2-sahne-kilic");
  for (const yon of ["sol", "sag"]) {
    const dis = document.createElementNS(SVG, "g");
    dis.setAttribute("data-yer", yon);
    const g = document.createElementNS(SVG, "g");
    g.setAttribute("transform", yon === "sol" ? "rotate(42)" : "scale(-1 1) rotate(42)");
    for (const [sinif, yol] of [
      ["v2-kilic-namlu", "M-2.4 18C-3.4 2-1.6-14 7.6-40C9-43.6 12-44.6 11.6-41.4C8.6-22 3.8-4 2.6 18Z"],
      ["v2-kilic-kabza", "M-9 18.5C-5 16.6 5 16.6 9 18.5L8.4 21.4C4.6 20.4 3 20.8 2.6 22L3.6 35C4.4 39.6-1.6 41.4-3.4 37.4L-2.6 22C-3 20.8-4.6 20.4-8.4 21.4Z"],
    ]) {
      const y = document.createElementNS(SVG, "path");
      y.setAttribute("class", sinif);
      y.setAttribute("d", yol);
      g.append(y);
    }
    dis.append(g);
    svg.append(dis);
  }
  const parilti = document.createElementNS(SVG, "circle");
  parilti.setAttribute("class", "v2-kilic-parilti");
  parilti.setAttribute("r", "34");
  svg.append(parilti);
  return svg;
}

/** Sahnedeki taraf: portre (şehzadeyse) ya da kale simgesi, altında adı ve ordusu. */
function taraf(t, yer) {
  return h(
    "div",
    { class: "v2-sahne-taraf", "data-yer": yer, "data-galip": t.galip ? "1" : "0", style: t.id ? { "--sehzade": `var(--sehzade-${t.id})` } : null },
    h("span", { class: "v2-sahne-portre" }, t.id ? portreResmi(t.id, { boy: "bant" }) : boyaliIkon("kale", { boy: 5.5 }), t.id ? h("span", { class: ["v2-desen-serit", `desen-${t.id}`] }) : null),
    h("strong", {}, t.ad),
    Number.isFinite(t.once) ? h("span", { class: "v2-sahne-asker sayi" }, ikon("asker", { sinif: "ikon-kucuk" }), sayi(t.once)) : null,
  );
}

/** Geçişleri kurar. `katman`: sahnenin kapladığı öğe; `seritYeri`: haritanın sahnesi. */
export function gecisKur(katman, seritYeri) {
  const kok = h("div", { class: "v2-gecis", "data-is": "gecis", "aria-hidden": "true", hidden: true });
  const serit = h("div", { class: "v2-mujde", role: "status", "data-is": "mujde", hidden: true });
  katman.append(kok);
  seritYeri.append(serit);
  let bitir = null; // oynayan sahnenin bitiricisi
  let seritZamani = 0;
  let seritBitir = null;

  const tusa = (e) => {
    if (!bitir || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
    e.preventDefault();
    e.stopPropagation();
    bitir();
  };
  kok.addEventListener("click", () => bitir?.());

  /** Sahneyi oynatır; bitince ya da geçilince çözülür. */
  function oynat(tur, arka, icerik) {
    if (azHareket()) return Promise.resolve();
    bitir?.();
    doldur(
      kok,
      h("img", { class: "v2-gecis-arka", src: `${OLAY_KOK}${arka}~sm.webp`, srcset: `${OLAY_KOK}${arka}~sm.webp 640w, ${OLAY_KOK}${arka}.webp 1280w`, sizes: "100vw", alt: "", decoding: "async" }),
      h("div", { class: "v2-gecis-perde" }),
      icerik,
      h("span", { class: "v2-gecis-gec" }, m("gecis.gec")),
    );
    kok.dataset.tur = tur;
    kok.hidden = false;
    document.documentElement.dataset.gecis = "1";
    document.addEventListener("keydown", tusa, true);
    return new Promise((coz) => {
      const zaman = setTimeout(() => bitir?.(), SAHNE_SURESI[tur]);
      bitir = () => {
        clearTimeout(zaman);
        bitir = null;
        document.removeEventListener("keydown", tusa, true);
        kok.hidden = true;
        delete document.documentElement.dataset.gecis;
        doldur(kok);
        coz();
      };
    });
  }

  return {
    /** Muharebe: iki ordu karşı karşıya gelir, kılıçlar çakışır, hüküm iner. `r`: A.savasRaporu. */
    savas(r) {
      const kusatma = r.tip === "hucum" || r.tip === "huruc" || r.tip === "yardim";
      return oynat("savas", kusatma ? ARKA.kusatma : ARKA.meydan, [
        h("div", { class: "v2-sahne-baslik" }, h("span", {}, r.tipAd), h("strong", {}, r.ilAd)),
        h("div", { class: "v2-sahne-ordular" }, taraf(r.saldiran, "sol"), kiliclar(), taraf(r.savunan, "sag")),
        h("div", { class: "v2-sahne-hukum", "data-kazandim": r.benKazandim ? "1" : "0" }, m(r.benKazandim ? "savas.zafer" : "savas.bozgun")),
      ]);
    },
    /** Kardeşin ölümü. `x`: A'nın onemli.olum kalemi. */
    olum: (x) =>
      oynat("olum", ARKA.olum, h("div", { class: "v2-sahne-tek", style: { "--sehzade": `var(--sehzade-${x.id})` } }, h("span", { class: "v2-sahne-portre" }, portreResmi(x.id, { boy: "bant" }), h("span", { class: ["v2-desen-serit", `desen-${x.id}`] })), h("strong", {}, m("gecis.olum", { ad: x.ad })), x.failAd ? h("span", {}, m("gecis.olumFail", { fail: x.failAd })) : null, x.kalan ? h("span", {}, m("gecis.kalan", { n: x.kalan })) : null)),
    /** Koltuk varise geçti. */
    varis: (x) =>
      oynat("varis", ARKA.varis, h("div", { class: "v2-sahne-tek", style: { "--sehzade": `var(--sehzade-${x.id})` } }, h("span", { class: "v2-sahne-portre" }, portreResmi(x.id, { boy: "bant" }), h("span", { class: ["v2-desen-serit", `desen-${x.id}`] })), h("strong", {}, m("gecis.varis", { ad: x.ad })), x.babaAd ? h("span", {}, m("gecis.varisAlt", { baba: x.babaAd })) : null)),
    /**
     * Sancak şeridi: haritanın üstünde açılır, haritayı ve düğmeleri kilitlemez. `ton`: iyi | kotu | altin. Süresi dolunca
     * ya da dokununca kalkar.
     */
    serit({ ton, simge, baslik, alt = null }) {
      seritBitir?.();
      doldur(serit, h("span", { class: "v2-mujde-zemin", "aria-hidden": "true" }), boyaliIkon(simge, { boy: 2.25 }), h("span", { class: "v2-mujde-yazi" }, h("strong", {}, baslik), alt ? h("span", {}, alt) : null));
      serit.dataset.ton = ton;
      serit.hidden = false;
      return new Promise((coz) => {
        seritBitir = () => {
          clearTimeout(seritZamani);
          seritBitir = null;
          serit.hidden = true;
          doldur(serit);
          coz();
        };
        serit.onclick = () => seritBitir?.();
        seritZamani = setTimeout(() => seritBitir?.(), SERIT_SURESI);
      });
    },
    /** Ekranı kaplayan sahne oynuyor mu (saat bu sırada durur). */
    sahnedeMi: () => bitir !== null,
    seritteMi: () => seritBitir !== null,
    birak() {
      bitir?.();
      seritBitir?.();
    },
  };
}
