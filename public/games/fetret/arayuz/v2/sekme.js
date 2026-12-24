// FETRET arayüz v2: sekme gezinmesi ve panel içerikleri. 05-ui-kilavuzu §6 "Sağ panel / alt çekmece", K-149.
// On panel beş bölümde durur: Divan, Ülke, Ordu, Saray, Diplomasi. Masaüstünde sağdaki rayda, telefonda alt gezintide aynı
// beş düğme vardır ("Daha fazla" listesi yoktur). Birden çok paneli olan bölümün panelleri başlığın altındaki alt
// sekmelerdedir; bölüm düğmesi o bölümde en son bakılan paneli açar.
// Hedefler ve Günlük burada çizilir; öbür panelleri kabuk verir (paneller.js).

import { doldur, h, kimlik, oznitelik, sayi, yaz, yenile, yerindeYenilenir } from "./dom.js";
import { ikon } from "../../tasarim/ikon.js";
import { ipucu, ipucuDevral } from "./ipucu.js";
import { eylemKarti, kisaAd, kucukHarf, m } from "./metin.js";

/** `bant`: panel başlığının arkasındaki resim (varlik/ altında, uzantısız; küçük boyu `~sm`). `bantYer`: başlık ince bir
 *  şerittir; resmin görünen yeri (object-position, dikey) kişileri başsız bırakmayacak biçimde seçilir. */
export const SEKMELER = Object.freeze([
  { id: "divan", bant: "arayuz/banner.divan", bantYer: "62%" },
  { id: "hedefler", bant: "olay/genel.tahta_cikis_hazirlik", bantYer: "22%" },
  { id: "gunluk", bant: "arayuz/banner.kronik", bantYer: "70%" },
  { id: "iller", bant: "arayuz/banner.harita", bantYer: "0%" },
  { id: "defter", bant: "arayuz/banner.hazine", bantYer: "46%" },
  { id: "ordu", bant: "arayuz/banner.ordu", bantYer: "46%" },
  { id: "saray", bant: "olay/genel.divan", bantYer: "48%" },
  { id: "aile", bant: "arayuz/banner.aile", bantYer: "46%" },
  { id: "diplomasi", bant: "arayuz/banner.diplomasi", bantYer: "56%" },
  { id: "entrika", bant: "olay/genel.casus", bantYer: "27%" },
]);
/** Bölümler: raydaki ve alt gezintideki düğmeler; adları `bolum.<id>` anahtarlarında. İlk panel bölümün açılış panelidir. */
export const BOLUMLER = Object.freeze([
  { id: "divan", simge: "divan", paneller: ["divan", "hedefler", "gunluk"] },
  { id: "ulke", simge: "iller", paneller: ["iller", "defter"] },
  { id: "ordu", simge: "ordu", paneller: ["ordu"] },
  { id: "saray", simge: "saray", paneller: ["saray"] },
  { id: "dis", simge: "diplomasi", paneller: ["aile", "diplomasi", "entrika"] },
]);
/** Bir panelin bölümü. */
export const bolumu = (sekme) => BOLUMLER.find((b) => b.paneller.includes(sekme)) ?? BOLUMLER[0];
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

/** İlerleme çubuğu (0..1) ve yüzdesi. */
function ilerlemeCubugu(oran) {
  const n = Math.round(Math.max(0, Math.min(1, oran)) * 100);
  return h("div", { class: "v2-ilerleme" }, h("span", { class: "v2-ilerleme-cizgi", "aria-hidden": "true" }, h("span", { style: { width: `${n}%` } })), h("span", { class: "sayi" }, m("bicim.yuzde", { n })));
}

/**
 * "Nasıl kazanırsın": iki zafer yolu, bugünkü sayılarla (A.zaferYolu). Yalnız gösterir; kural motordadır.
 * `kisa`: Divan'ın başındaki iki satırlık özet (yenilgi ve süre yazılmaz).
 */
export function zaferKutusu(A, { kisa = false } = {}) {
  const z = A.zaferYolu?.();
  if (!z) return null;
  const kalan = z.kardesler.filter((k) => k.hayatta);
  const satir = (x) =>
    h(
      "li",
      { class: ["v2-kosul", x.tamam ? "v2-kosul-tamam" : ""] },
      ikon(x.tamam ? "onay" : "hedefler", { sinif: "ikon-kucuk" }),
      h("span", {}, x.tur === "il" ? m("yol.kosul.il", { il: x.ad }) : x.tur === "sayi" ? m("yol.kosul.sayi", { n: x.gereken, adet: x.gereken }) : m("yol.kosul.mesruiyet", { esik: x.esik })),
      x.tur === "il" ? null : h("strong", { class: "sayi" }, `${x.n}/${x.gereken}`),
    );
  return h(
    "section",
    { class: ["v2-zafer", kisa ? "v2-zafer-kisa" : ""], "data-is": "zafer-yolu", "aria-label": m("yol.baslik") },
    h("h3", {}, m("yol.baslik")),
    h(
      "ol",
      { class: "v2-zafer-yollar" },
      h("li", {}, h("strong", {}, m("yol.tek")), h("ul", { class: "v2-zafer-kardesler" }, z.kardesler.map((k) => h("li", { class: k.hayatta ? "" : "v2-zafer-olu" }, h("span", { class: "v2-harita-nokta", style: { "--renk": `var(--sehzade-${k.id})` }, "aria-hidden": "true" }), kisaAd(k.ad), k.hayatta ? null : h("span", { class: "v2-gizli" }, ` ${m("durum.olu")}`)))), kisa || !kalan.length ? null : h("p", { class: "v2-panel-ozet-alt" }, m("yol.tekNot", { n: kalan.length })), z.iddiaci ? h("p", { class: "v2-panel-ozet-alt", "data-is": "iddiaci-notu" }, m("yol.iddiaci")) : null),
      h("li", {}, h("strong", {}, m("yol.ya", { ad: z.ana.ad })), h("ul", { class: "v2-kosullar" }, z.ana.satirlar.map(satir)), kisa ? null : h("p", { class: "v2-panel-ozet-alt" }, z.ana.mevsim > 0 ? m("yol.anaSayac", { n: z.ana.mevsim, gereken: z.ana.gereken }) : m("yol.anaNot", { gereken: z.ana.gereken }))),
    ),
    kisa
      ? null
      : h(
          "p",
          { class: ["v2-panel-ozet-alt", z.cokus.mevsim > 0 ? "etki-eksi" : ""], "data-is": "yenilgi-notu" },
          z.cokus.mevsim > 0 ? m("yol.cokusSayac", { ortalama: z.cokus.ortalama, esik: z.cokus.esik, n: z.cokus.mevsim, sinir: z.cokus.sinir }) : m("yol.yenilgi", { ortalama: z.cokus.ortalama, esik: z.cokus.esik }),
        ),
  );
}

/** Hedefler: önce nasıl kazanılacağı, sonra açık hedefler (izlenen başta, ilerlemesi çok olan önce), sonra kapalı listeler. */
function hedefPaneli(A, B) {
  const l = A.hedefler();
  const acik = l.filter((x) => x.durum === "acik" && !x.suresiGecti).sort((a, b) => Number(b.etkin) - Number(a.etkin) || (b.ilerleme ?? 0) - (a.ilerleme ?? 0));
  const kart = (x) =>
    h(
      "li",
      { class: ["v2-hedef", `v2-hedef-${x.durum}`], "data-hedef": x.id },
      h("div", { class: "v2-hedef-ust" }, h("strong", {}, x.ad), x.durum === "acik" && !x.suresiGecti ? null : h("span", { class: "v2-cip" }, ikon(x.durum === "tamam" ? "onay" : "kilit", { sinif: "ikon-kucuk" }), x.suresiGecti ? m("panel.hedef.gecti") : HEDEF_DURUMLARI.includes(x.durum) ? m(`panel.hedef.${x.durum}`) : x.durum)),
      x.aciklama ? h("p", {}, x.aciklama) : null,
      x.durum === "acik" && !x.suresiGecti && x.ilerleme !== null ? ilerlemeCubugu(x.ilerleme) : null,
      x.odulSatirlari.length ? h("div", { class: "v2-hedef-odul" }, h("span", { class: "v2-panel-ozet-alt" }, m("panel.odul")), etkiListesi(x.odulSatirlari)) : null,
      x.durum === "acik" && !x.suresiGecti && x.iller.length && B?.ilSec ? h("button", { type: "button", class: "dgm v2-hedef-goster", "data-is": "hedef-goster", onclick: () => B.ilSec(x.iller[0]) }, ikon("iller"), m("oneri.goster")) : null,
    );
  const kapali = (id, baslik, liste) =>
    liste.length
      ? yerindeYenilenir(h("details", { class: "v2-grup", "data-grup": id }, h("summary", { class: "v2-grup-baslik" }, h("span", { class: "v2-grup-ad" }, baslik), h("span", { class: "v2-grup-ozet sayi" }, sayi(liste.length)), ikon("asagi", { sinif: "ikon-kucuk v2-grup-ok" })), h("ul", { class: "v2-satirlar v2-grup-govde" }, liste.map(kart))))
      : null;
  return [
    zaferKutusu(A),
    acik.length ? h("section", { class: "v2-panel-bolum" }, h("h3", {}, m("panel.hedef.siradaki")), h("p", { class: "v2-panel-ozet-alt" }, m("panel.hedef.not")), h("ul", { class: "v2-satirlar" }, acik.map(kart))) : null,
    kapali("hedef-sonra", m("panel.hedef.sonra"), l.filter((x) => x.durum === "kilitli" && !x.suresiGecti)),
    kapali("hedef-biten", m("panel.hedef.biten"), l.filter((x) => x.durum === "tamam")),
    kapali("hedef-kacan", m("panel.hedef.kacan"), l.filter((x) => x.suresiGecti && x.durum !== "tamam")),
  ];
}

/** Savaş raporu düğmesi: kabuk `fetret-savas-raporu` olayını dinler ve pencereyi açar (panel pencereyi tanımaz). */
function raporDugmesi(id) {
  return h("button", { type: "button", class: "dgm v2-gunluk-rapor", "data-is": "savas-raporu-ac", "data-rapor": id, onclick: (e) => e.currentTarget.dispatchEvent(new CustomEvent("fetret-savas-raporu", { bubbles: true, detail: { id } })) }, m("savas.ac"));
}

/** Günlük'ün süzgeci: "onemli" (rakiplerin gündelik işleri gizli) ya da "hepsi". Oturum boyunca hatırlanır. */
let gunlukSuzgeci = "onemli";
export const GUNLUK_SUZGECLERI = Object.freeze(["onemli", "hepsi"]);

function gunlukPaneli(A, B, yeniden) {
  const hepsi = A.gunluk({ sinir: gunlukSuzgeci === "hepsi" ? 80 : 240 });
  if (!hepsi.length) return h("p", { class: "v2-panel-bos" }, m("panel.gunlukBos"));
  const l = gunlukSuzgeci === "hepsi" ? hepsi : hepsi.filter((g) => !g.siradan).slice(0, 80);
  const suzgec = h(
    "div",
    { class: "v2-durus v2-gunluk-suzgec", role: "group", "aria-label": m("panel.gunluk.suzgec") },
    GUNLUK_SUZGECLERI.map((x) => h("button", { type: "button", class: "v2-durus-dugme", "aria-pressed": String(x === gunlukSuzgeci), "data-suzgec": x, onclick: () => ((gunlukSuzgeci = x), yeniden()) }, m(`panel.gunluk.${x}`))),
  );
  const gruplar = [];
  for (const g of l) {
    const son = gruplar[gruplar.length - 1];
    if (son && son.zaman === g.zaman) son.liste.push(g);
    else gruplar.push({ zaman: g.zaman, liste: [g] });
  }
  const satir = (x) => h("li", { class: ["v2-gunluk", x.kim === A.ustCubuk()?.sehzade.id ? "v2-gunluk-ben" : ""] }, x.metin, x.rapor ? raporDugmesi(x.rapor) : null);
  return [suzgec, gruplar.map((g) => h("section", { class: "v2-panel-bolum" }, h("h3", {}, g.zaman ?? ""), h("ul", { class: "v2-satirlar" }, g.liste.map(satir))))];
}

const PANELLER = { divan: divanPaneli, hedefler: hedefPaneli, gunluk: gunlukPaneli };
// Kabuk `paneller` verirse (paneller.js) o paneller buradakilerin önüne geçer; Hedefler ve Günlük burada kalır.

/**
 * Bölüm düğmeleri, alt sekmeler ve panel gövdesi. `gorunur()`: panel ekranda mı (telefonda kapalı çekmecenin içi
 * görünmez; görünmeyen panel çizilmez, açılınca `tazele()` ile güncellenir). `B`: panellerin ortak bağlamı.
 * Dönen: { sekmeCubugu, altGezinti, altSekmeler, govde, baslik, bant, sec(id), bolumSec(id), etkin(), etkinBolum(), guncelle(), tazele() }.
 */
export function sekmeleriKur(A, { degisti = () => {}, altSecildi = () => {}, gorunur = () => true, paneller = {}, B = {} } = {}) {
  const P = { ...PANELLER, ...paneller };
  let etkin = "divan";
  const sonPanel = new Map(); // bölüm → en son bakılan panel
  const govdeId = kimlik("panel");
  const bolumDugmeleri = {};
  const altDugmeler = {};
  const altSekmeDugmeleri = {};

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

  // Oklar, Home ve End ile gezinen sekme listesi (WAI-ARIA tabs; odak = seçim).
  function okTuslari(cubuk, sira, secili, gec) {
    cubuk.addEventListener("keydown", (e) => {
      const l = sira();
      const i = l.indexOf(secili());
      let j = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % l.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i + l.length - 1) % l.length;
      else if (e.key === "Home") j = 0;
      else if (e.key === "End") j = l.length - 1;
      if (j === null) return;
      e.preventDefault();
      gec(l[j]);
    });
  }
  const sayacKutusu = () => h("span", { class: "v2-sekme-sayac sayi", hidden: true });

  const sekmeCubugu = h(
    "div",
    { class: "v2-sekmeler", role: "tablist", "aria-label": m("sekme.liste"), "data-is": "sekmeler" },
    BOLUMLER.map((b) => {
      const d = h(
        "button",
        { type: "button", class: "v2-sekme", role: "tab", id: kimlik(`bolum-${b.id}`), "aria-controls": govdeId, "aria-selected": "false", tabindex: "-1", "data-bolum": b.id, onclick: () => bolumSec(b.id) },
        ikon(b.simge),
        h("span", { class: "v2-sekme-ad" }, m(`bolum.${b.id}`)),
        sayacKutusu(),
      );
      bolumDugmeleri[b.id] = d;
      return d;
    }),
  );
  okTuslari(
    sekmeCubugu,
    () => BOLUMLER.map((b) => b.id),
    () => bolumu(etkin).id,
    (id) => (bolumSec(id), bolumDugmeleri[id].focus()),
  );

  // Alt sekmeler: bölümün panelleri. Tek panelli bölümde (Ordu, Saray) çubuk gizlidir.
  const altSekmeler = h("div", { class: "v2-altsekmeler", role: "tablist", "aria-label": m("sekme.alt"), "data-is": "alt-sekmeler" });
  for (const s of SEKMELER)
    altSekmeDugmeleri[s.id] = h("button", { type: "button", class: "v2-altsekme", role: "tab", id: kimlik(`sekme-${s.id}`), "aria-controls": govdeId, "aria-selected": "false", tabindex: "-1", "data-sekme": s.id, onclick: () => sec(s.id) }, h("span", { class: "v2-altsekme-ad" }, m(`sekme.${s.id}`)), sayacKutusu());
  okTuslari(
    altSekmeler,
    () => bolumu(etkin).paneller,
    () => etkin,
    (id) => (sec(id), altSekmeDugmeleri[id].focus()),
  );

  const altGezinti = h(
    "nav",
    { class: "v2-alt-gezinti", "aria-label": m("sekme.liste"), "data-is": "alt-gezinti" },
    BOLUMLER.map((b) => {
      const d = h("button", { type: "button", class: "v2-alt-dugme", "data-bolum": b.id, "aria-controls": govdeId, onclick: () => altSecildi(b.id) }, ikon(b.simge), h("span", { class: "v2-sekme-ad" }, m(`bolum.${b.id}`)), sayacKutusu());
      altDugmeler[b.id] = d;
      return d;
    }),
  );

  // Karar beklerken panel kısalır ve tarayıcı kaydırmayı başa alır; içerik geri gelince oyuncunun baktığı yere dönülür.
  // Oyuncu bu arada kendisi kaydırırsa eski yer unutulur.
  let kaydirmaYeri = null;
  for (const olay of ["wheel", "touchmove", "pointerdown", "keydown"]) govde.addEventListener(olay, () => (kaydirmaYeri = null), { passive: true });

  let bayat = false; // panel gizliyken oyun ilerledi: açılınca yeniden çizilir

  function ciz() {
    bayat = false;
    const sekme = SEKMELER.find((s) => s.id === etkin);
    const bolum = bolumu(etkin);
    bantYaz(sekme);
    yaz(baslik, m(`bolum.${bolum.id}`));
    const cok = bolum.paneller.length > 1;
    if (altSekmeler.dataset.bolum !== bolum.id) {
      altSekmeler.dataset.bolum = bolum.id;
      altSekmeler.hidden = !cok;
      doldur(altSekmeler, cok ? bolum.paneller.map((id) => altSekmeDugmeleri[id]) : []);
    }
    oznitelik(govde, "aria-labelledby", cok ? altSekmeDugmeleri[etkin].id : bolumDugmeleri[bolum.id].id);
    // Aynı panel yeniden çizilirken yalnız değişen bölümler değişir: kaydırma konumu ve odaktaki iş düğmesi korunur.
    const ayniPanel = govde.dataset.panel === etkin;
    const odak = ayniPanel && govde.contains(document.activeElement) ? document.activeElement : null;
    const odakAnahtari = odak?.dataset?.anahtar ?? null;
    const odakTipi = odak?.dataset?.tip ?? null;
    govde.dataset.panel = etkin;
    const icerik = A.oyunVar() ? (P[etkin]?.(A, B, ciz) ?? bosDurum()) : null;
    if (ayniPanel) {
      const yer = kaydirmaYeri ?? govde.scrollTop;
      yenile(govde, icerik, ipucuDevral);
      if (govde.scrollTop < yer) govde.scrollTop = yer;
      kaydirmaYeri = govde.scrollTop < yer - 1 ? yer : null;
    } else {
      doldur(govde, icerik);
      govde.scrollTop = 0;
      kaydirmaYeri = null;
    }
    if (odak && !odak.isConnected) {
      const ayni = odakAnahtari ? [...govde.querySelectorAll("[data-anahtar]")].find((d) => d.dataset.anahtar === odakAnahtari) : null;
      const suzgec = odak.dataset.suzgec ? govde.querySelector(`[data-suzgec="${odak.dataset.suzgec}"]`) : null;
      (ayni ?? suzgec ?? (odakTipi ? govde.querySelector(`[data-tip="${odakTipi}"]`) : null) ?? govde).focus({ preventScroll: true });
    }
    for (const [id, d] of Object.entries(bolumDugmeleri)) {
      oznitelik(d, "aria-selected", id === bolum.id);
      oznitelik(d, "tabindex", id === bolum.id ? 0 : -1);
    }
    for (const [id, d] of Object.entries(altSekmeDugmeleri)) {
      oznitelik(d, "aria-selected", id === etkin);
      oznitelik(d, "tabindex", id === etkin ? 0 : -1);
    }
    for (const [id, d] of Object.entries(altDugmeler)) {
      if (id === bolum.id) oznitelik(d, "aria-current", "page");
      else if (d.hasAttribute("aria-current")) d.removeAttribute("aria-current");
    }
  }

  // Bölümün sayacı panellerinin sayaçlarının toplamıdır; alt sekmede hangi panelde olduğu görünür.
  const sayacOgeleri = [
    ...BOLUMLER.flatMap((b) => [bolumDugmeleri[b.id], altDugmeler[b.id]].map((d) => [b.paneller, d.querySelector(".v2-sekme-sayac")])),
    ...SEKMELER.map((s) => [[s.id], altSekmeDugmeleri[s.id].querySelector(".v2-sekme-sayac")]),
  ];
  function sayaclar() {
    const s = A.sekmeSayaclari();
    for (const [ids, el] of sayacOgeleri) {
      const n = ids.reduce((t, id) => t + (s[id] ?? 0), 0);
      if (el.hidden !== !n) el.hidden = !n;
      yaz(el, n ? (n > 99 ? "99+" : sayi(n)) : "");
    }
  }

  function sec(id) {
    etkin = id;
    sonPanel.set(bolumu(id).id, id);
    ciz();
    degisti(id);
  }
  /** Bölümü açar: o bölümde en son bakılan panel, yoksa ilki. */
  function bolumSec(id) {
    sec(sonPanel.get(id) ?? BOLUMLER.find((b) => b.id === id).paneller[0]);
  }

  return {
    sekmeCubugu,
    altSekmeler,
    altGezinti,
    govde,
    baslik,
    bant,
    sec,
    bolumSec,
    etkin: () => etkin,
    etkinBolum: () => bolumu(etkin).id,
    guncelle() {
      sayaclar();
      if (gorunur()) ciz();
      else bayat = true;
    },
    /** Panel ekrana geliyor (çekmece açıldı, düzen değişti): gizliyken eskidiyse şimdi çizilir. */
    tazele() {
      if (bayat && gorunur()) ciz();
    },
  };
}
