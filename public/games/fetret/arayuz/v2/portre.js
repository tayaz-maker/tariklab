// FETRET arayüz v2: şehzade portresi ve kimlik işaretleri (renk + desen + sancak; 05-ui-kilavuzu §2.2, §7).
// Portre dosyaları varlik/portre/kisi.<şehzade>{,@sm,@xs}.webp; yüklenemezse sancak simgesi gösterilir.
// Her portrede "Hayalî portre" notu çıkar (§7): kartta görünür yazıyla, küçük boylarda erişilebilir adla.

import { h } from "./dom.js";
import { sancak } from "../../tasarim/ikon.js";
import { SEHZADE_DESENLERI } from "../../tasarim/desen.js";
import { m } from "./metin.js";

const PORTRE_KOK = new URL("../../varlik/portre/", import.meta.url).href;

/** Boylar: genişlik CSS pikselidir; oran 4:5. */
const BOYLAR = {
  hud: { genislik: 40, sizes: "40px" },
  panel: { genislik: 96, sizes: "96px" },
  kart: { genislik: 192, sizes: "(max-width: 1023px) 128px, 240px" },
  bant: { genislik: 160, sizes: "160px" },
};

export const desenAdi = (id) => SEHZADE_DESENLERI[id]?.ad?.tr ?? null;

/**
 * Portre resmi. `ad` ekran okuyucu adıdır ("<ad>, hayalî portre").
 * Resim yüklenemezse yerine şehzadenin sancağı gelir (aynı çerçevede).
 */
export function portreResmi(id, { boy = "hud", ad = "" } = {}) {
  const b = BOYLAR[boy] ?? BOYLAR.hud;
  const alt = ad ? `${ad}, ${m("secim.hayali").toLocaleLowerCase("tr")}` : "";
  const img = h("img", {
    class: "v2-portre-resim",
    src: `${PORTRE_KOK}kisi.${id}@xs.webp`,
    srcset: `${PORTRE_KOK}kisi.${id}@xs.webp 192w, ${PORTRE_KOK}kisi.${id}@sm.webp 384w, ${PORTRE_KOK}kisi.${id}.webp 768w`,
    sizes: b.sizes,
    width: 192,
    height: 240,
    alt,
    decoding: "async",
    loading: boy === "kart" ? "eager" : "lazy",
    draggable: "false",
  });
  img.addEventListener("error", () => img.replaceWith(sancak(id, { etiket: alt, sinif: "v2-portre-yedek" })), { once: true });
  return img;
}

/**
 * Çerçeveli portre: şehzade rengiyle kenar, altında desen şeridi (renk körlüğü için renk + desen).
 * `rozet`: true ise köşede sancak simgesi de olur.
 */
export function portreCercevesi(id, { boy = "hud", ad = "", rozet = false } = {}) {
  return h(
    "span",
    { class: ["v2-portre", `v2-portre-${boy}`], "data-sehzade": id, style: { "--sehzade": `var(--sehzade-${id})` } },
    portreResmi(id, { boy, ad }),
    h("span", { class: ["v2-desen-serit", `desen-${id}`], "aria-hidden": "true" }),
    rozet ? h("span", { class: "v2-portre-rozet", "aria-hidden": "true" }, sancak(id)) : null,
  );
}

/** Küçük kimlik rozeti: desen örneği + sancak + ad (lejant, liste satırı). */
export function kimlikRozeti(id, ad) {
  return h(
    "span",
    { class: "v2-kimlik-rozeti", "data-sehzade": id, style: { "--sehzade": `var(--sehzade-${id})` } },
    h("span", { class: ["v2-desen-ornek", `desen-${id}`], "aria-hidden": "true" }),
    sancak(id),
    h("span", {}, ad),
  );
}
