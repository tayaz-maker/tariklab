// FETRET arayüz v2: sekme gezinmesi ve panel içerikleri. 05-ui-kilavuzu §6 "Sağ panel / alt çekmece".
// On sekme: Divan, İller, Saray, Aile, Ordu, Diplomasi, Entrika, Hedefler, Defter, Günlük.
// Telefonda alt gezinti: Divan, İller, Aile, Hedefler, Daha fazla (öbür altısı "Daha fazla" listesinde).
// Panellerin asıl içeriği motor yığını birleşince bağlanır (Fable'ın panelleri); bugün Divan (salt okunur karar kartları),
// Hedefler ve Günlük bağdaştırıcıdan okunur, öbürleri boş durum yazısı gösterir.

import { doldur, h, kimlik, oznitelik, sayi, yaz, yenile } from "./dom.js";
import { ikon } from "../../tasarim/ikon.js";
import { ipucu, ipucuDevral } from "./ipucu.js";
import { eylemKarti, kucukHarf, m } from "./metin.js";

/** `bant`: panel başlığının arkasındaki resim (varlik/ altında, uzantısız; küçük boyu `~sm`). `bantYer`: başlık ince bir
 *  şerittir; resmin görünen yeri (object-position, dikey) kişileri başsız bırakmayacak biçimde seçilir. */
export const SEKMELER = Object.freeze([
  { id: "divan", simge: "divan", bant: "arayuz/banner.divan", bantYer: "62%", telefon: true },
  { id: "iller", simge: "iller", bant: "arayuz/banner.harita", bantYer: "0%", telefon: true },
  { id: "saray", simge: "saray", bant: "olay/genel.divan", bantYer: "48%" },
  { id: "aile", simge: "aile", bant: "arayuz/banner.aile", bantYer: "46%", telefon: true },
  { id: "ordu", simge: "ordu", bant: "arayuz/banner.ordu", bantYer: "46%" },
  { id: "diplomasi", simge: "diplomasi", bant: "arayuz/banner.diplomasi", bantYer: "56%" },
  { id: "entrika", simge: "entrika", bant: "olay/genel.casus", bantYer: "27%" },
  { id: "hedefler", simge: "hedefler", bant: "olay/genel.tahta_cikis_hazirlik", bantYer: "22%", telefon: true },
  { id: "defter", simge: "defter", bant: "arayuz/banner.hazine", bantYer: "46%" },
  { id: "gunluk", simge: "gunluk", bant: "arayuz/banner.kronik", bantYer: "70%" },
]);
export const DAHA = "daha";
const VARLIK = new URL("../../varlik/", import.meta.url).href;
/** 2x ekran boyu (1920x640) da olan başlık resimleri (PARTİ 20, ham12). */
export const BANNER_IKI_KAT = Object.freeze(["ayarlar", "harita"]);
/** Panel başlığının srcset'i: küçük, büyük ve varsa iki kat boy. */
export function bantSrcset(bant) {
  const [kucuk, buyuk] = bant.startsWith("olay/") ? [640, 1280] : [480, 960];
  const iki = BANNER_IKI_KAT.some((ad) => bant === `arayuz/banner.${ad}`) ? `, ${VARLIK}${bant}~2x.webp 1920w` : "";
  return `${VARLIK}${bant}~sm.webp ${kucuk}w, ${VARLIK}${bant}.webp ${buyuk}w${iki}`;
}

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

/** Sayı aralığı: "6" ya da "6–14" (yalnız pozitif değerler; yoksa null). */
function aralik(degerler) {
  const l = degerler.filter((n) => Number.isFinite(n) && n > 0);
  if (!l.length) return null;
  const [a, b] = [Math.min(...l), Math.max(...l)];
  return a === b ? sayi(a) : `${sayi(a)}–${sayi(b)}`;
}

/**
 * Divan karar kartı (dil rehberi, Blok A): saray dilinde kısa ad, altında imalı tek cümle, sonra sade etki satırı;
 * ardından bedel ve bekleme çipleri (bağdaştırıcı verirse) ve motorun kendi adı küçük "Eski adı" etiketi olarak. Aynı
 * kararın birden çok biçimi (ör. her il için ayrı) tek kartta toplanır; biçimleri "n seçenek" ipucunda motorun yazısıyla
 * okunur. Kartlar salt okunurdur.
 */
function eylemKartiKur(tip, liste) {
  const ilk = liste[0];
  const k = eylemKarti(tip);
  // Motor kararın sözünü veriyorsa (veri.karar[tip].soz, PR #394) başlık motorun karar adı, imalı cümle o sözdür; kabuğun
  // kendi adı ve cümlesi yalnız söz yokken kullanılır. Sade etki satırı her iki durumda kabuktan gelir.
  const motorSozu = Boolean(ilk.soz);
  const baslik = motorSozu ? (ilk.kararAd ?? ilk.ad) : (k?.ad ?? ilk.ad);
  const ima = motorSozu ? ilk.soz : (k?.ima ?? null);
  const eskiAd = !motorSozu && k && ilk.ad && kucukHarf(ilk.ad) !== kucukHarf(baslik) ? ilk.ad : null;
  const akce = aralik(liste.map((e) => e.akce));
  const divanGucu = aralik(liste.map((e) => e.divanGucu));
  const b = ilk.bekleme;
  const secenekler = [...new Set(liste.map((e) => e.metin).filter(Boolean))];
  const bedeller = [
    akce ? h("li", { class: "v2-cip" }, ikon("hazine", { sinif: "ikon-kucuk" }), h("span", { class: "sayi" }, m("panel.bedelAkce", { n: akce }))) : null,
    divanGucu ? h("li", { class: "v2-cip" }, ikon("divan-gucu", { sinif: "ikon-kucuk" }), h("span", { class: "sayi" }, m("panel.bedelDivan", { n: divanGucu }))) : null,
    b ? h("li", { class: "v2-cip" }, ikon("sure", { sinif: "ikon-kucuk" }), h("span", { class: "sayi" }, m(b.birim === "gun" ? "panel.beklemeGun" : "panel.beklemeMevsim", { n: sayi(b.n) }))) : null,
  ].filter(Boolean);
  return h(
    "li",
    { class: "v2-eylem", "data-eylem": tip },
    h(
      "div",
      { class: "v2-eylem-ust" },
      h("strong", { class: "v2-eylem-baslik" }, baslik),
      secenekler.length > 1
        ? ipucu(h("button", { type: "button", class: "v2-eylem-secenek" }, m("panel.secenekSayisi", { n: secenekler.length })), () => h("ul", { class: "v2-eylem-secenekler" }, secenekler.map((x) => h("li", {}, x))), { tetik: "tik", etiket: baslik })
        : null,
    ),
    ima ? h("p", { class: "v2-eylem-ima" }, ima) : null,
    k?.etki ? h("p", { class: "v2-eylem-etki" }, k.etki) : null,
    bedeller.length ? h("ul", { class: "v2-eylem-bedel" }, bedeller) : null,
    eskiAd ? h("p", { class: "v2-eylem-eski" }, m("panel.eskiAd", { ad: eskiAd })) : null,
  );
}

/** Divan: Divan Gücü özeti ve yapılabilecek kararlar (sınıfına göre, salt okunur karar kartları). */
function divanPaneli(A) {
  const u = A.ustCubuk();
  const eylemler = A.eylemler();
  const gruplar = new Map();
  for (const e of eylemler) {
    const s = SINIF_SIRASI.includes(e.sinif) ? e.sinif : "diger";
    if (!gruplar.has(s)) gruplar.set(s, new Map());
    const g = gruplar.get(s);
    if (!g.has(e.tip)) g.set(e.tip, []);
    g.get(e.tip).push(e);
  }
  const sira = PANEL_SINIFLARI.filter((s) => gruplar.has(s));
  const sinifNotu = { divan: m("panel.sinifNot.divan"), ordu: m("panel.sinifNot.ordu"), serbest: m("panel.sinifNot.serbest") };
  return [
    h("p", { class: "v2-panel-ozet" }, ikon("divan-gucu"), h("span", { class: "sayi" }, m("panel.divanOzet", { ep: u.divan.ep, toplam: u.divan.epToplam })), h("span", { class: "v2-panel-ozet-alt" }, m("panel.eylemSayisi", { n: eylemler.length }))),
    sira.map((s) =>
      h(
        "section",
        { class: "v2-panel-bolum" },
        h("h3", {}, m(`panel.sinif.${s}`)),
        sinifNotu[s] ? h("p", { class: "v2-panel-ozet-alt v2-sinif-not" }, sinifNotu[s]) : null,
        h(
          "ul",
          { class: "v2-eylemler" },
          [...gruplar.get(s)].map(([tip, liste]) => eylemKartiKur(tip, liste)),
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

/** Savaş raporu düğmesi: kabuk `fetret-savas-raporu` olayını dinler ve pencereyi açar (panel pencereyi tanımaz). */
function raporDugmesi(id) {
  return h("button", { type: "button", class: "dgm v2-gunluk-rapor", "data-is": "savas-raporu-ac", "data-rapor": id, onclick: (e) => e.currentTarget.dispatchEvent(new CustomEvent("fetret-savas-raporu", { bubbles: true, detail: { id } })) }, m("savas.ac"));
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
  return gruplar.map((g) => h("section", { class: "v2-panel-bolum" }, h("h3", {}, g.zaman ?? ""), h("ul", { class: "v2-satirlar" }, g.liste.map((x) => h("li", { class: "v2-gunluk" }, x.metin, x.rapor ? raporDugmesi(x.rapor) : null)))));
}

const PANELLER = { divan: divanPaneli, hedefler: hedefPaneli, gunluk: gunlukPaneli };
// Sürüm 2: kabuk `paneller` verirse (paneller.js) o paneller buradakilerin önüne geçer; Hedefler ve Günlük burada kalır.

/**
 * Sekme çubuğu ve panel gövdesi. `degisti(id)` sekme değişince çağrılır (çekmece için). `gorunur()`: panel ekranda mı
 * (telefonda kapalı çekmecenin içi görünmez; görünmeyen panel çizilmez, açılınca `tazele()` ile güncellenir).
 * Dönen: { sekmeCubugu, altGezinti, govde, baslik, bant, sec(id), etkin(), guncelle(), tazele() }.
 */
export function sekmeleriKur(A, { degisti = () => {}, altSecildi = () => {}, gorunur = () => true, paneller = {} } = {}) {
  const P = { ...PANELLER, ...paneller };
  let etkin = "divan";
  const govdeId = kimlik("panel");
  const sekmeDugmeleri = {};
  const altDugmeler = {};

  const govde = h("div", { class: "v2-panel-govde", id: govdeId, role: "tabpanel", tabindex: "0", "data-is": "panel-govde" });
  const baslik = h("h2", { class: "v2-panel-baslik", id: kimlik("panel-baslik") });
  // Başlığın arkasındaki resim süstür; gelmezse koyu zemin kalır.
  const bant = h("img", { class: "v2-panel-bant", alt: "", decoding: "async", draggable: "false" });
  bant.addEventListener("error", () => (bant.hidden = true));
  function bantYaz(sekme) {
    if (bant.dataset.bant === (sekme?.bant ?? "")) return;
    bant.dataset.bant = sekme?.bant ?? "";
    bant.hidden = !sekme;
    if (!sekme) return;
    bant.style.objectPosition = `50% ${sekme.bantYer}`;
    bant.sizes = "(max-width: 599.98px) 100vw, 34rem";
    bant.srcset = bantSrcset(sekme.bant);
    bant.src = `${VARLIK}${sekme.bant}~sm.webp`;
  }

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
  let bayat = false; // panel gizliyken oyun ilerledi: açılınca yeniden çizilir

  function ciz() {
    bayat = false;
    const sekme = SEKMELER.find((s) => s.id === etkin);
    if (dahaAcik) {
      baslik.textContent = m("sekme.daha");
      govde.removeAttribute("aria-labelledby");
      govde.setAttribute("aria-label", m("sekme.daha"));
      govde.dataset.panel = DAHA;
      doldur(govde, dahaListesi());
      bantYaz(null);
    } else {
      bantYaz(sekme);
      yaz(baslik, m(`sekme.${sekme.id}`));
      govde.removeAttribute("aria-label");
      oznitelik(govde, "aria-labelledby", sekmeDugmeleri[etkin].id);
      // Aynı panel yeniden çizilirken yalnız değişen bölümler değişir: kaydırma konumu ve odaktaki iş düğmesi korunur.
      const ayniPanel = govde.dataset.panel === etkin;
      const odak = ayniPanel && govde.contains(document.activeElement) ? document.activeElement : null;
      const odakAnahtari = odak?.dataset?.anahtar ?? null;
      const odakTipi = odak?.dataset?.tip ?? null;
      govde.dataset.panel = etkin;
      const icerik = A.oyunVar() ? (P[etkin]?.(A) ?? bosDurum()) : null;
      if (ayniPanel) yenile(govde, icerik, ipucuDevral);
      else {
        doldur(govde, icerik);
        govde.scrollTop = 0;
      }
      if (odak && !odak.isConnected) {
        const ayni = odakAnahtari ? [...govde.querySelectorAll("[data-anahtar]")].find((d) => d.dataset.anahtar === odakAnahtari) : null;
        (ayni ?? (odakTipi ? govde.querySelector(`[data-tip="${odakTipi}"]`) : null) ?? govde).focus({ preventScroll: true });
      }
    }
    for (const [id, d] of Object.entries(sekmeDugmeleri)) {
      oznitelik(d, "aria-selected", id === etkin);
      oznitelik(d, "tabindex", id === etkin ? 0 : -1);
    }
    const altEtkin = dahaAcik || !SEKMELER.find((s) => s.id === etkin)?.telefon ? DAHA : etkin;
    for (const [id, d] of Object.entries(altDugmeler)) {
      if (id === altEtkin) oznitelik(d, "aria-current", "page");
      else if (d.hasAttribute("aria-current")) d.removeAttribute("aria-current");
    }
  }

  const sayacOgeleri = [...Object.entries(sekmeDugmeleri), ...Object.entries(altDugmeler)].map(([id, d]) => [id, d.querySelector(".v2-sekme-sayac")]);
  function sayaclar() {
    const s = A.sekmeSayaclari();
    for (const [id, el] of sayacOgeleri) {
      const n = s[id];
      if (el.hidden !== !n) el.hidden = !n;
      yaz(el, n ? (n > 99 ? "99+" : sayi(n)) : "");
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
    bant,
    sec,
    etkin: () => (dahaAcik ? DAHA : etkin),
    guncelle() {
      sayaclar();
      if (dahaAcik) return;
      if (gorunur()) ciz();
      else bayat = true;
    },
    /** Panel ekrana geliyor (çekmece açıldı, düzen değişti): gizliyken eskidiyse şimdi çizilir. */
    tazele() {
      if (bayat && !dahaAcik && gorunur()) ciz();
    },
  };
}
