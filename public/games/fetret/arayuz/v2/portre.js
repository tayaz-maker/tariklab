// FETRET arayüz v2: şehzade portresi ve kimlik işaretleri (renk + desen + sancak; 05-ui-kilavuzu §2.2, §7).
// Portre dosyaları varlik/portre/kisi.<şehzade>{,~sm,~xs}.webp; yüklenemezse sancak simgesi gösterilir.
// Her portrede "Hayalî portre" notu çıkar (§7): kartta görünür yazıyla, küçük boylarda erişilebilir adla.

import { h } from "./dom.js";
import { sancak } from "../../tasarim/ikon.js";
import { SEHZADE_DESENLERI } from "../../tasarim/desen.js";
import { dil, kucukHarf, m } from "./metin.js";

const PORTRE_KOK = new URL("../../varlik/portre/", import.meta.url).href;

/** Boylar: genişlik CSS pikselidir; oran 4:5. */
const BOYLAR = {
  hud: { genislik: 40, sizes: "40px" },
  panel: { genislik: 96, sizes: "96px" },
  kart: { genislik: 192, sizes: "(max-width: 599px) 32vw, (max-width: 1023px) 40vw, 36vw" },
  bant: { genislik: 160, sizes: "160px" },
};

/** Şehzadenin deseninin adı, etkin dilde ("Yatay tarama" / "Horizontal hatching" / "Kreskowanie poziome"). */
export const desenAdi = (id) => SEHZADE_DESENLERI[id]?.ad?.[dil()] ?? SEHZADE_DESENLERI[id]?.ad?.tr ?? null;

/** Koltuğu varis devraldıysa o koltuğun portre dosyası (ör. `kisi.orhan`); üst çubuk her güncellemede bildirir. */
const OZEL_PORTRE = {};
export function portreDosyasiAta(id, dosya) {
  if (dosya) OZEL_PORTRE[id] = dosya;
  else delete OZEL_PORTRE[id];
}

/**
 * Portre resmi. `ad` ekran okuyucu adıdır ("<ad>, hayalî portre").
 * Resim yüklenemezse yerine şehzadenin sancağı gelir (aynı çerçevede).
 */
export function portreResmi(id, { boy = "hud", ad = "" } = {}) {
  const b = BOYLAR[boy] ?? BOYLAR.hud;
  const alt = ad ? `${ad}, ${kucukHarf(m("secim.hayali"))}` : "";
  const dosya = OZEL_PORTRE[id] ?? `kisi.${id}`;
  const img = h("img", {
    class: "v2-portre-resim",
    src: `${PORTRE_KOK}${dosya}~xs.webp`,
    srcset: `${PORTRE_KOK}${dosya}~xs.webp 192w, ${PORTRE_KOK}${dosya}~sm.webp 384w, ${PORTRE_KOK}${dosya}.webp 768w`,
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

/**
 * Saray kişileri ve dış güçler için portre dosyası (varlik/portre/<ad>{,~sm,~xs}.webp). Kendi portresi olan kişi onu,
 * olmayan türüne uygun hayalî tip portresini alır; tüccar loncaları gibi topluluklar portresizdir (null).
 */
const KISI_PORTRESI = Object.freeze({
  bayezid_pasa: "kisi.bayezid_pasa", candarli_ali: "kisi.candarli_ali", candarli_ibrahim: "kisi.candarli_ibrahim", kor_sah_melik: "kisi.kor_sah_melik",
  evrenos: "kisi.evrenos", mihaloglu_mehmed: "kisi.mihaloglu_mehmed", pasa_yigit: "kisi.pasa_yigit", seyh_bedreddin: "kisi.seyh_bedreddin",
  imamzade_halil: "tip.vezir.1", eyne_bey: "tip.komutan.1", hasan_aga: "tip.yeniceri.1", koyun_musasi: "tip.komutan.2", sinan_bey: "tip.anadolu_beyi.1",
  sari_timurtas: "tip.komutan.3", umur_bey: "tip.anadolu_beyi.2", mezid_bey: "tip.turkmen_beyi.1", fazlullah: "tip.kadi.1", ahmedi: "tip.alim.2",
  bizans: "kisi.manuel2", sirbistan: "kisi.stefan", eflak: "kisi.mircea", venedik: "tip.latin_elci.1", ceneviz: "tip.latin_elci.2",
  karaman: "kisi.karamanoglu_mehmed", germiyan: "kisi.yakub2", candar: "kisi.isfendiyar", aydin: "kisi.cuneyd", saruhan: "tip.anadolu_beyi.3", mentese: "tip.turkmen_beyi.3", dulkadir: "tip.turkmen_beyi.2",
  suleyman: "kisi.suleyman", mehmed: "kisi.mehmed", musa: "kisi.musa", isa: "kisi.isa",
});

export const kisiPortresiVar = (id) => Boolean(KISI_PORTRESI[id]);

/** Kişi portresi (çerçeveli). `boy`: "liste" 40 px, "panel" 96 px. Portresi yoksa null. */
export function kisiPortresi(id, { boy = "liste", ad = "" } = {}) {
  const dosya = KISI_PORTRESI[id];
  if (!dosya) return null;
  const alt = ad ? `${ad}, ${kucukHarf(m("secim.hayali"))}` : "";
  const img = h("img", {
    class: "v2-portre-resim",
    src: `${PORTRE_KOK}${dosya}~xs.webp`,
    srcset: `${PORTRE_KOK}${dosya}~xs.webp 192w, ${PORTRE_KOK}${dosya}~sm.webp 384w`,
    sizes: boy === "panel" ? "96px" : "40px",
    width: 192,
    height: 240,
    alt,
    decoding: "async",
    loading: "lazy",
    draggable: "false",
  });
  img.addEventListener("error", () => img.closest(".v2-portre")?.classList.add("v2-portre-yok"), { once: true });
  return h("span", { class: ["v2-portre", `v2-portre-${boy === "panel" ? "panel" : "hud"}`, "v2-portre-kisi"], "data-kisi": id }, img);
}
