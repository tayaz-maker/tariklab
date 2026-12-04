// FETRET arayüz v2: sekme gezinmesi ve panel içerikleri. 05-ui-kilavuzu §6 "Sağ panel / alt çekmece".
// On sekme: Divan, İller, Saray, Aile, Ordu, Diplomasi, Entrika, Hedefler, Defter, Günlük.
// Telefonda alt gezinti: Divan, İller, Aile, Hedefler, Daha fazla (öbür altısı "Daha fazla" listesinde).
// Panellerin asıl içeriği motor yığını birleşince bağlanır (Fable'ın panelleri); bugün Divan, Hedefler ve Günlük
// bağdaştırıcıdan okunan sade listelerdir, öbürleri boş durum yazısı gösterir.

import { doldur, h, kimlik, sayi } from "./dom.js";
import { ikon } from "../../tasarim/ikon.js";
import { m } from "./metin.js";

export const SEKMELER = Object.freeze([
  { id: "divan", simge: "divan", telefon: true },
  { id: "iller", simge: "iller", telefon: true },
  { id: "saray", simge: "saray" },
  { id: "aile", simge: "aile", telefon: true },
  { id: "ordu", simge: "ordu" },
  { id: "diplomasi", simge: "diplomasi" },
  { id: "entrika", simge: "entrika" },
  { id: "hedefler", simge: "hedefler", telefon: true },
  { id: "defter", simge: "defter" },
  { id: "gunluk", simge: "gunluk" },
]);
export const DAHA = "daha";

const SINIF_SIRASI = ["divan", "ordu", "serbest"];
/** Divan panelindeki eylem grupları (sırasıyla; tanınmayan sınıf "diger"e düşer). Metin anahtarları `panel.sinif.<id>`. */
export const PANEL_SINIFLARI = Object.freeze([...SINIF_SIRASI, "diger"]);
/** Hedef durumları; metin anahtarları `panel.hedef.<durum>`. Bilinmeyen durum olduğu gibi yazılır. */
export const HEDEF_DURUMLARI = Object.freeze(["acik", "tamam", "kilitli"]);

function bosDurum() {
  return h("p", { class: "v2-panel-bos" }, ikon("bilgi"), h("span", {}, m("panel.bos")));
}

function etkiListesi(satirlar) {
  return h(
    "ul",
    { class: "v2-etkiler" },
    satirlar.map((s) => h("li", { class: ["etki", s.ton === "iyi" ? "etki-arti" : s.ton === "kotu" ? "etki-eksi" : "v2-etki-notr"] }, h("span", { class: "v2-isaret", "aria-hidden": "true" }, s.yon === "artis" ? "▲" : s.yon === "azalis" ? "▼" : "•"), h("span", {}, s.metin))),
  );
}

/** Divan: Divan Gücü özeti ve yapılabilecek kararlar (türüne göre, salt okunur). */
function divanPaneli(A) {
  const u = A.ustCubuk();
  const eylemler = A.eylemler();
  const gruplar = new Map();
  for (const e of eylemler) {
    const s = SINIF_SIRASI.includes(e.sinif) ? e.sinif : "diger";
    if (!gruplar.has(s)) gruplar.set(s, new Map());
    const g = gruplar.get(s);
    g.set(e.ad, (g.get(e.ad) ?? 0) + 1);
  }
  const sira = PANEL_SINIFLARI.filter((s) => gruplar.has(s));
  return [
    h("p", { class: "v2-panel-ozet" }, ikon("divan-gucu"), h("span", { class: "sayi" }, m("panel.divanOzet", { ep: u.divan.ep, toplam: u.divan.epToplam })), h("span", { class: "v2-panel-ozet-alt" }, m("panel.eylemSayisi", { n: eylemler.length }))),
    sira.map((s) =>
      h(
        "section",
        { class: "v2-panel-bolum" },
        h("h3", {}, m(`panel.sinif.${s}`)),
        h(
          "ul",
          { class: "v2-satirlar" },
          [...gruplar.get(s)].map(([ad, n]) => h("li", { class: "v2-satir" }, h("span", {}, ad), n > 1 ? h("span", { class: "v2-cip sayi" }, `×${n}`) : null)),
        ),
      ),
    ),
    h("p", { class: "v2-panel-not" }, m("panel.eylemNot")),
  ];
}

function hedefPaneli(A) {
  const l = A.hedefler();
  if (!l.length) return bosDurum();
  return h(
    "ul",
    { class: "v2-satirlar" },
    l.map((x) =>
      h(
        "li",
        { class: ["v2-hedef", `v2-hedef-${x.durum}`] },
        h("div", { class: "v2-hedef-ust" }, h("strong", {}, x.ad), h("span", { class: "v2-cip" }, ikon(x.durum === "tamam" ? "onay" : x.durum === "kilitli" ? "kilit" : "hedefler", { sinif: "ikon-kucuk" }), HEDEF_DURUMLARI.includes(x.durum) ? m(`panel.hedef.${x.durum}`) : x.durum)),
        x.aciklama ? h("p", {}, x.aciklama) : null,
        x.odulSatirlari.length ? h("div", { class: "v2-hedef-odul" }, h("span", { class: "v2-panel-ozet-alt" }, m("panel.odul")), etkiListesi(x.odulSatirlari)) : null,
      ),
    ),
  );
}

function gunlukPaneli(A) {
  const l = A.gunluk({ sinir: 80 });
  if (!l.length) return h("p", { class: "v2-panel-bos" }, m("panel.gunlukBos"));
  const gruplar = [];
  for (const g of l) {
    const son = gruplar[gruplar.length - 1];
    if (son && son.zaman === g.zaman) son.liste.push(g);
    else gruplar.push({ zaman: g.zaman, liste: [g] });
  }
  return gruplar.map((g) => h("section", { class: "v2-panel-bolum" }, h("h3", {}, g.zaman ?? ""), h("ul", { class: "v2-satirlar" }, g.liste.map((x) => h("li", { class: "v2-gunluk" }, x.metin)))));
}

const PANELLER = { divan: divanPaneli, hedefler: hedefPaneli, gunluk: gunlukPaneli };

/**
 * Sekme çubuğu ve panel gövdesi. `degisti(id)` sekme değişince çağrılır (çekmece için).
 * Dönen: { sekmeCubugu, altGezinti, govde, baslik, sec(id), etkin(), guncelle() }.
 */
export function sekmeleriKur(A, { degisti = () => {}, altSecildi = () => {} } = {}) {
  let etkin = "divan";
  const govdeId = kimlik("panel");
  const sekmeDugmeleri = {};
  const altDugmeler = {};

  const govde = h("div", { class: "v2-panel-govde", id: govdeId, role: "tabpanel", tabindex: "0", "data-is": "panel-govde" });
  const baslik = h("h2", { class: "v2-panel-baslik", id: kimlik("panel-baslik") });

  const sekmeCubugu = h(
    "div",
    { class: "v2-sekmeler", role: "tablist", "aria-label": m("sekme.liste"), "data-is": "sekmeler" },
    SEKMELER.map((s) => {
      const d = h(
        "button",
        { type: "button", class: "v2-sekme", role: "tab", id: kimlik(`sekme-${s.id}`), "aria-controls": govdeId, "aria-selected": "false", tabindex: "-1", "data-sekme": s.id, onclick: () => sec(s.id) },
        ikon(s.simge),
        h("span", { class: "v2-sekme-ad" }, m(`sekme.${s.id}`)),
        h("span", { class: "v2-sekme-sayac sayi", hidden: true }),
      );
      sekmeDugmeleri[s.id] = d;
      return d;
    }),
  );
  // Sekme listesinde oklar, Home ve End (WAI-ARIA tabs, elle etkinleştirme değil: odak = seçim).
  sekmeCubugu.addEventListener("keydown", (e) => {
    const sira = SEKMELER.map((s) => s.id);
    const i = sira.indexOf(etkin);
    let j = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % sira.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i + sira.length - 1) % sira.length;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = sira.length - 1;
    if (j === null) return;
    e.preventDefault();
    sec(sira[j]);
    sekmeDugmeleri[sira[j]].focus();
  });

  const altGezinti = h(
    "nav",
    { class: "v2-alt-gezinti", "aria-label": m("sekme.liste"), "data-is": "alt-gezinti" },
    [...SEKMELER.filter((s) => s.telefon), { id: DAHA, simge: "menu" }].map((s) => {
      const d = h(
        "button",
        { type: "button", class: "v2-alt-dugme", "data-sekme": s.id, "aria-controls": govdeId, onclick: () => altSecildi(s.id) },
        ikon(s.simge),
        h("span", { class: "v2-sekme-ad" }, m(`sekme.${s.id}`)),
        h("span", { class: "v2-sekme-sayac sayi", hidden: true }),
      );
      altDugmeler[s.id] = d;
      return d;
    }),
  );

  /** "Daha fazla" listesi: telefonda alt gezintide olmayan altı sekme. */
  function dahaListesi() {
    return h(
      "ul",
      { class: "v2-daha-liste", "data-is": "daha-liste" },
      SEKMELER.filter((s) => !s.telefon).map((s) => h("li", {}, h("button", { type: "button", class: "v2-daha-dugme", "data-sekme": s.id, onclick: () => altSecildi(s.id) }, ikon(s.simge), h("span", {}, m(`sekme.${s.id}`))))),
    );
  }

  let dahaAcik = false;

  function ciz() {
    const sekme = SEKMELER.find((s) => s.id === etkin);
    if (dahaAcik) {
      baslik.textContent = m("sekme.daha");
      govde.removeAttribute("aria-labelledby");
      govde.setAttribute("aria-label", m("sekme.daha"));
      doldur(govde, dahaListesi());
    } else {
      baslik.textContent = m(`sekme.${sekme.id}`);
      govde.removeAttribute("aria-label");
      govde.setAttribute("aria-labelledby", sekmeDugmeleri[etkin].id);
      doldur(govde, A.oyunVar() ? (PANELLER[etkin]?.(A) ?? bosDurum()) : null);
    }
    for (const [id, d] of Object.entries(sekmeDugmeleri)) {
      d.setAttribute("aria-selected", String(id === etkin));
      d.tabIndex = id === etkin ? 0 : -1;
    }
    const altEtkin = dahaAcik || !SEKMELER.find((s) => s.id === etkin)?.telefon ? DAHA : etkin;
    for (const [id, d] of Object.entries(altDugmeler)) {
      if (id === altEtkin) d.setAttribute("aria-current", "page");
      else d.removeAttribute("aria-current");
    }
  }

  function sayaclar() {
    const s = A.sekmeSayaclari();
    for (const [id, d] of [...Object.entries(sekmeDugmeleri), ...Object.entries(altDugmeler)]) {
      const n = s[id];
      const el = d.querySelector(".v2-sekme-sayac");
      el.hidden = !n;
      el.textContent = n ? (n > 99 ? "99+" : sayi(n)) : "";
    }
  }

  function sec(id, { daha = false } = {}) {
    dahaAcik = daha;
    if (!daha) etkin = id;
    ciz();
    degisti(daha ? DAHA : etkin);
  }

  return {
    sekmeCubugu,
    altGezinti,
    govde,
    baslik,
    sec,
    etkin: () => (dahaAcik ? DAHA : etkin),
    guncelle() {
      sayaclar();
      if (!dahaAcik) ciz();
    },
  };
}
