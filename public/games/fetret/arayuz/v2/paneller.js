// FETRET arayüz v2 (sürüm 2): panellerin içeriği. Divan, İller, Saray, Aile, Ordu, Diplomasi, Entrika, Defter.
// Kural yoktur: yapılabilecek işler bağdaştırıcıdan (A.eylemListesi) gelir, burada yalnız yerleştirilir ve tıklanınca
// A.oyna ile motora verilir. Sayılar ve adlar da bağdaştırıcının görünüm nesnelerinden okunur.
// Her panel güncel durumdan yeniden kurulur; açılıp kapanan grupların hâli ve kaydırma konumu sekme.js'te korunur.

import { h, isaretli, sayi, yerindeYenilenir } from "./dom.js";
import { ikon } from "../../tasarim/ikon.js";
import { boyaliIkon } from "../../tasarim/boyali-ikon.js";
import { ipucu } from "./ipucu.js";
import { kisiPortresi, portreCercevesi } from "./portre.js";
import { buyukHarf as harfBuyut, kucukHarf, m, mVar } from "./metin.js";

const ARAYUZ_KOK = new URL("../../varlik/arayuz/", import.meta.url).href;
/** Arazi türleri; adları `panel.arazi.<tür>` anahtarlarında (bilinmeyen tür olduğu gibi yazılır). */
export const ARAZI_TURLERI = Object.freeze(["ova", "dag", "kiyi"]);
/** Saray panelindeki kişi grupları (sırasıyla); başlıkları `panel.kisiTur.<tür>` anahtarlarında. */
export const KISI_TURLERI = Object.freeze(["vezir", "bey", "ucbeyi", "ulema", "tuccar"]);
/** Sayı ve çoğul biçimi birlikte: m("panel.gun", n_(5)). */
const n_ = (n, ek = {}) => ({ n, adet: Number(n), ...ek });
const yuzdeYaz = (n) => m("bicim.yuzde", { n });
/** Eylem türü → boyalı simge (takımda yoksa simgesiz kalır). */
const EYLEM_SIMGESI = {
  vergi: "vergi", asker: "piyade", ucretli: "piyade", cagri: "suvari", taraftar: "halk", divan: "divan_gucu", ilan: "meshruiyet", imar: "payitaht", lutuf: "hazine",
  elci: "ulak", ahit: "ittifak", tertip: "entrika", tertipUygula: "entrika", tertipBirak: "entrika", tedbir: "kale", sefer: "ordu", hucum: "kusatma",
  akin: "suvari", intikal: "harita", iade: "esir", infaz: "olum", saliver: "esir", siginma: "kale", kacis: "esir", ata: "divan_gucu", siyaset: "ilim",
};

/** 2x ekran boyu (1920x640) da olan başlık resimleri (PARTİ 20, ham12). */
export const BANNER_IKI_KAT = Object.freeze(["ayarlar", "harita"]);
/** Başlık resminin srcset'i: 480w, 960w ve varsa 1920w. */
export const bannerSrcset = (ad) => [`${ARAYUZ_KOK}banner.${ad}~sm.webp 480w`, `${ARAYUZ_KOK}banner.${ad}.webp 960w`, BANNER_IKI_KAT.includes(ad) ? `${ARAYUZ_KOK}banner.${ad}~2x.webp 1920w` : null].filter(Boolean).join(", ");

/** Panel başlık resmi (3:1). Süs sayılır. */
function banner(ad) {
  return h("img", { class: "v2-banner", src: `${ARAYUZ_KOK}banner.${ad}~sm.webp`, srcset: bannerSrcset(ad), sizes: "(max-width: 599px) 100vw, 24rem", width: 480, height: 160, alt: "", decoding: "async", loading: "lazy", draggable: "false" });
}

/**
 * Panel bölümü. Başlığı olan bölüm açılır kapanır: başlık düğmedir, kapalı bölümler tarayıcıda hatırlanır (başlığın
 * sayısız biçimiyle: "Tehditler (3)" ile "Tehditler (1)" aynı bölümdür). Depolama yoksa her bölüm açık başlar.
 */
const KAPALI_ANAHTAR = "fetret.v2.kapaliBolumler";
let kapaliBolumler = null;
function kapalilar() {
  if (kapaliBolumler) return kapaliBolumler;
  try {
    kapaliBolumler = new Set(JSON.parse(localStorage.getItem(KAPALI_ANAHTAR) ?? "[]"));
  } catch {
    kapaliBolumler = new Set();
  }
  return kapaliBolumler;
}
function kapaliYaz() {
  try {
    localStorage.setItem(KAPALI_ANAHTAR, JSON.stringify([...kapalilar()]));
  } catch {
    // Depolama kapalı: durum yalnız bu oturumda kalır.
  }
}
const bolumKimligi = (baslik) => String(baslik).replace(/\s*\(\d+\)|\d+/g, "").trim();
/** Bölüm başlığına tıklanınca açar ya da kapatır. Bölümü ve gövdesini tıklama anında bulur (panel yerinde yenilenir). */
function bolumuAcKapat(e) {
  const dugme = e.currentTarget;
  const bolumEl = dugme.closest(".v2-panel-bolum");
  const govde = bolumEl.querySelector(":scope > .v2-bolum-govde");
  const kimlik = bolumKimligi(dugme.textContent);
  const ac = govde.hidden;
  govde.hidden = !ac;
  dugme.setAttribute("aria-expanded", String(ac));
  bolumEl.toggleAttribute("data-kapali", !ac);
  if (ac) kapalilar().delete(kimlik);
  else kapalilar().add(kimlik);
  kapaliYaz();
}

function bolum(baslik, ...icerik) {
  const dolu = icerik.flat(Infinity).filter(Boolean);
  if (!dolu.length) return null;
  if (!baslik) return h("section", { class: "v2-panel-bolum" }, dolu);
  const acik = !kapalilar().has(bolumKimligi(baslik));
  const dugme = yerindeYenilenir(h("button", { type: "button", class: "v2-bolum-ac", "aria-expanded": String(acik), onclick: bolumuAcKapat }, h("span", { class: "v2-bolum-ok", "aria-hidden": "true" }), h("span", {}, baslik)));
  return h("section", { class: "v2-panel-bolum", "data-kapali": !acik }, h("h3", {}, dugme), h("div", { class: "v2-bolum-govde", hidden: !acik }, dolu));
}

/** Ölçek çubuğu (0-100). `ton`: iyi | kotu | notr. Değer yazıyla da görünür; çubuk süs sayılır. */
function olcek(deger, { enCok = 100, ton = "notr", etiket = null } = {}) {
  const y = Math.max(0, Math.min(100, (deger / enCok) * 100));
  return h("span", { class: ["v2-olcek", `v2-olcek-${ton}`], role: etiket ? "img" : null, "aria-label": etiket, "aria-hidden": etiket ? null : "true" }, h("span", { class: "v2-olcek-dolgu", style: { width: `${y}%` } }));
}

const sadakatTonu = (n) => (n >= 60 ? "iyi" : n >= 35 ? "notr" : "kotu");

/** Simge + yazı çipi. Boyalı simge takımda yoksa çizgi simge (ad aynı sözlükte olmayabilir; o zaman simgesiz). */
function cip(simge, metin, { ton = null } = {}) {
  return h("span", { class: ["v2-cip", ton ? `v2-cip-${ton}` : ""] }, simge ? boyaliIkon(simge, { boy: 1.25 }) : null, h("span", { class: "sayi" }, metin));
}

export function panellerKur(A, B) {
  /** Açılıp kapanan grup; hâli B.gruplar'da saklanır (panel yeniden çizilince korunur). */
  function grup(id, baslik, ozet, icerik, acik = true) {
    const dolu = [icerik].flat(Infinity).filter(Boolean);
    if (!dolu.length) return null;
    const hal = B.gruplar.get(id) ?? acik;
    return yerindeYenilenir(h(
      "details",
      { class: "v2-grup", "data-grup": id, open: hal, ontoggle: (e) => B.gruplar.set(id, e.target.open) },
      h("summary", { class: "v2-grup-baslik" }, h("span", { class: "v2-grup-ad" }, baslik), ozet ? h("span", { class: "v2-grup-ozet" }, ozet) : null, ikon("asagi", { sinif: "ikon-kucuk v2-grup-ok" })),
      h("div", { class: "v2-grup-govde" }, dolu),
    ));
  }

  const ONAY_SURESI = 5000; // ms: onay kipindeki düğme bu süre içinde ikinci tıkı bekler
  const onayBekleyen = new Map(); // işin anahtarı → onay kipinin bittiği an (Date.now)
  /**
   * Motor eylemi için düğme: yazı, Divan Gücü ve akçe bedeli. Tıklanınca eylem uygulanır.
   * onay: verilirse ilk tık işi yapmaz, düğmeyi uyarı kipine alır (metin: onay); birkaç saniye içinde ikinci tık işi yapar.
   * Geri dönülmez ve bedeli ağır işler için (kardeşle ahdi bozan sefer).
   */
  function is(e, { metin = e.metin, simge = EYLEM_SIMGESI[e.tip] ?? null, sinif = "", aciklama = null, onay = null } = {}) {
    const anahtar = JSON.stringify(Object.entries(e.ham).filter(([k]) => !["sinif", "ad", "metin", "divanGucu"].includes(k)).sort());
    const d = h(
      "button",
      {
        type: "button",
        class: ["v2-is", `v2-is-${e.sinif ?? "diger"}`, sinif],
        "data-is": "eylem",
        "data-tip": e.tip,
        "data-anahtar": anahtar,
        onclick: () => {
          // Onay kipi panel yeniden çizilse de sürsün diye düğmede değil işin anahtarında tutulur (ONAY_SURESI).
          if (onay && !((onayBekleyen.get(anahtar) ?? 0) > Date.now())) {
            onayBekleyen.set(anahtar, Date.now() + ONAY_SURESI);
            d.dataset.onay = "1";
            d.querySelector(".v2-is-metin").textContent = onay;
            return;
          }
          onayBekleyen.delete(anahtar);
          const r = A.oyna(e.ham);
          if (!r.tamam) B.bildir(r.hata, "uyari");
          else for (const g of (r.yeniHaberler ?? []).slice(-2)) B.bildir(g.metin);
        },
      },
      simge ? boyaliIkon(simge, { boy: 1.5 }) : null,
      h("span", { class: "v2-is-metin" }, onay && (onayBekleyen.get(anahtar) ?? 0) > Date.now() ? onay : metin),
      e.divanGucu > 0 ? h("span", { class: "v2-is-bedel" }, boyaliIkon("divan_gucu", { boy: 1.1 }), h("span", { class: "sayi" }, String(e.divanGucu)), h("span", { class: "v2-gizli" }, ` ${m("panel.is.divanGucu")}`)) : null,
      e.akce ? h("span", { class: "v2-is-bedel" }, boyaliIkon("hazine", { boy: 1.1 }), h("span", { class: "sayi" }, sayi(e.akce)), h("span", { class: "v2-gizli" }, ` ${m("panel.is.akce")}`)) : null,
    );
    if (onay && (onayBekleyen.get(anahtar) ?? 0) > Date.now()) d.dataset.onay = "1";
    const k = A.kararBilgisi(e.tip);
    if (k.soz || aciklama) ipucu(d, () => [h("strong", { class: "v2-ipucu-baslik" }, k.ad), aciklama ? h("p", {}, aciklama) : null, k.soz ? h("p", { class: "v2-ipucu-not" }, k.soz) : null]);
    return d;
  }

  const kisaMetin = (e) => (e.metin.includes(": ") ? e.metin.slice(e.metin.indexOf(": ") + 2) : e.metin);
  const buyukHarf = (s) => (s ? harfBuyut(s.charAt(0)) + s.slice(1) : s);
  const kisiDugmesi = (id, ad) => h("button", { type: "button", class: "v2-kisi-ad", "data-kisi": id, onclick: () => B.kisiAc(id) }, ad);

  /** Karar beklerken ya da oyun bitince panelin üstündeki not; yoksa null. */
  function engelNotu() {
    const u = A.ustCubuk();
    if (u.sonuc) return h("p", { class: "v2-panel-not" }, m("panel.engel.bitti"));
    if (u.bekleyen) return h("div", { class: "v2-uyari-kutu" }, boyaliIkon("diplomasi", { boy: 1.75 }), h("p", {}, m("panel.engel.karar")), h("button", { type: "button", class: "dgm dgm-birincil", onclick: () => A.kararGoster() }, m("panel.engel.kararAc")));
    return null;
  }

  // ------------------------------------------------------------------------------------------- Divan
  function divan() {
    const u = A.ustCubuk();
    const L = A.eylemListesi();
    const tip = (...t) => L.filter((e) => t.includes(e.tip));
    const defter = A.defter();
    // Salma ve asker yazma "Divan işleri" yuvalarındadır (hep açık); buradaki grup geri kalan hazine işlerini tutar.
    const hazine = tip("ucretli", "cagri", "taraftar");
    const dan = A.danisman();
    const dolu = dan.some((d) => d.tur === "divan");
    const ordu = A.orduBilgisi();
    const ent = A.entrika();
    const vergi = tip("vergi")[0] ?? null;
    const asker = tip("asker")[0] ?? null;
    const yeniTertip = tip("tertip").length;
    /** Hep açık iş yuvası. `bos`: iş verilebilir ama verilmemiş; Divan Gücü doluyken böyle yuva dikkat çeker. */
    const yuva = (id, simge, baslik, icerik, bos) =>
      h("div", { class: "v2-yuva", "data-divan-yuva": id, "data-dikkat": dolu && bos ? "1" : null }, h("span", { class: "v2-yuva-baslik" }, boyaliIkon(simge, { boy: 1.4 }), baslik), icerik);
    const yuvaNotu = (metin) => h("p", { class: "v2-panel-not v2-yuva-not" }, metin);
    const taht = tip("divan", "ilan", "kacis");
    const siginma = tip("siginma");
    const tehditler = A.tehditler();
    const salma = A.kararBilgisi("vergi");
    return [
      banner("divan"),
      h(
        "div",
        { class: "v2-divan-gucu", "data-is": "divan-gucu" },
        boyaliIkon("divan_gucu", { boy: 2.25 }),
        h("div", {}, h("strong", { class: "sayi" }, m("panel.divanOzet", { ep: u.divan.ep, toplam: u.divan.epToplam })), h("span", { class: "v2-noktalar", "aria-hidden": "true" }, Array.from({ length: u.divan.epToplam }, (_, i) => h("span", { class: ["v2-nokta", i < u.divan.ep ? "v2-nokta-dolu" : ""] }))), h("p", { class: "v2-panel-ozet-alt" }, u.divan.divanArtisi !== null ? `${m("panel.divan.artis", { n: isaretli(u.divan.divanArtisi) })} ${m("panel.divan.bedel")}` : m("panel.divan.bedel"))),
      ),
      engelNotu(),
      dan.length
        ? h(
            "ul",
            { class: "v2-danisman", "data-is": "danisman", "aria-label": m("panel.danisman.baslik") },
            dan.map((d) =>
              h(
                "li",
                { class: "v2-uyari-kutu", "data-uyari": d.tur },
                boyaliIkon(d.tur === "yuruyus" || d.tur === "surgun" ? "ordu" : d.tur === "divan" ? "divan_gucu" : "hazine", { boy: 1.75 }),
                h(
                  "p",
                  {},
                  d.tur === "surgun"
                    ? m(`panel.danisman.surgun.${d.adim}`, { saray: d.sarayAd, asker: d.asker, gereken: d.gereken, baglilik: d.baglilik, iller: d.iller })
                    : d.tur === "yuruyus"
                      ? m("panel.danisman.yuruyus", n_(d.gun, { kim: d.kimAd, il: d.bolgeAd }))
                      : d.tur === "divan"
                        ? m("panel.danisman.divan", { n: d.n })
                        : m("panel.danisman.akce", { n: d.n }),
                ),
              ),
            ),
          )
        : null,
      h(
        "section",
        { class: "v2-yuvalar", "data-is": "divan-yuvalari", "aria-label": m("panel.yuva.baslik") },
        h("h3", { class: "v2-yuvalar-baslik" }, m("panel.yuva.baslik")),
        yuva("salma", "hazine", m("panel.yuva.salma"), vergi ? is(vergi) : yuvaNotu(salma.kalanGun > 0 ? m("panel.divan.salmaBekle", n_(salma.kalanGun)) : m("panel.yuva.olmaz")), Boolean(vergi)),
        yuva("asker", "ordu", m("panel.yuva.asker"), asker ? is(asker, { metin: ordu?.askerKotasi ? m("panel.ordu.askerYaz", n_(ordu.askerKotasi)) : asker.metin }) : yuvaNotu(m("panel.yuva.askerYok")), Boolean(asker)),
        yuva(
          "tertip",
          "casus",
          m("panel.yuva.tertip"),
          [
            ent?.tertipler.length ? h("p", { class: "v2-yuva-not" }, m("panel.yuva.tertipSuren", n_(ent.tertipler.length)), ent.tertipler.some((t) => t.hazir) ? h("span", { class: "v2-cip v2-cip-iyi" }, m("panel.ent.hazir")) : null) : yuvaNotu(m("panel.ent.yok")),
            h("button", { type: "button", class: "dgm v2-yuva-dugme", "data-is": "entrika-ac", onclick: () => B.sekmeAc("entrika") }, m("panel.yuva.entrikaAc")),
          ],
          !ent?.tertipler.length && yeniTertip > 0,
        ),
      ),
      grup("hazine", m("panel.grup.hazine"), hazine.length ? m("panel.isSayisi", n_(hazine.length)) : null, hazine.map((e) => is(e))),
      grup("taht", m("panel.grup.taht"), taht.length + siginma.length ? m("panel.isSayisi", n_(taht.length + siginma.length)) : null, [taht.map((e) => is(e)), siginma.length ? h("div", { class: "v2-is-dizi" }, h("span", { class: "v2-is-dizi-baslik" }, m("panel.divan.sarayDegistir")), siginma.map((e) => is(e, { sinif: "v2-is-kucuk", simge: null }))) : null]),
      grup(
        "siyaset",
        m("panel.grup.siyaset"),
        m("panel.siyaset.yururlukte", { n: `${defter.siyasetler.filter((x) => x.acik).length}${defter.enCokSiyaset ? `/${defter.enCokSiyaset}` : ""}` }),
        defter.siyasetler.map((x) => {
          const e = L.find((y) => y.tip === "siyaset" && y.ham.id === x.id);
          return h(
            "div",
            { class: ["v2-siyaset", x.acik ? "v2-siyaset-acik" : ""] },
            h("div", { class: "v2-satir-ust" }, h("strong", {}, x.ad), e ? is(e, { metin: e.ham.ac ? m("panel.siyaset.koy") : m("panel.siyaset.kaldir"), sinif: "v2-is-kucuk", simge: null }) : h("span", { class: "v2-cip" }, x.acik ? m("panel.siyaset.acik") : m("panel.siyaset.kapali"))),
            x.aciklama ? h("p", {}, x.aciklama) : null,
          );
        }),
        false,
      ),
      tehditler.length
        ? bolum(
            m("panel.tehditler", { n: tehditler.length }),
            h(
              "ul",
              { class: "v2-satirlar" },
              tehditler.slice(0, 5).map((t) =>
                h("li", {}, h("button", { type: "button", class: ["v2-tehdit-satir", `v2-tehdit-${t.duzey}`], onclick: () => B.ilSec(t.bolge) }, boyaliIkon(t.tur === "kusatma" ? "kusatma" : "ordu", { boy: 1.5 }), h("span", {}, m(t.tur === "kusatma" ? "panel.tehdit.kusatma" : t.tur !== "disguc" ? "panel.tehdit.yuruyus" : t.duzey === "dusuk" ? "panel.tehdit.disguc" : "panel.tehdit.disgucFetih", { kim: t.kimAd, il: t.bolgeAd })), t.oran ? h("span", { class: "v2-cip sayi" }, m("panel.tehdit.guc", { n: sayi(t.oran) })) : null)),
              ),
            ),
          )
        : null,
      hizipBolumu(),
      etkenBolumu(defter),
    ];
  }

  function hizipBolumu() {
    const l = A.hizipler();
    if (!l.length) return null;
    return bolum(
      m("panel.zumreler"),
      h(
        "ul",
        { class: "v2-satirlar" },
        l.map((x) => h("li", { class: "v2-zumre" }, h("div", { class: "v2-satir-ust" }, h("strong", {}, x.ad), h("span", { class: "v2-cip sayi" }, `${x.memnuniyet} · ${x.tavirAd}`)), olcek(x.memnuniyet, { ton: sadakatTonu(x.memnuniyet) }), x.talep ? h("p", { class: "v2-panel-not" }, m("panel.zumre.istek", { talep: x.talep })) : null)),
      ),
    );
  }

  function etkenBolumu(defter) {
    if (!defter.etkenler.length) return null;
    return bolum(
      m("panel.etkenler", { n: defter.etkenler.length }),
      h(
        "ul",
        { class: "v2-satirlar" },
        defter.etkenler.map((e) => h("li", {}, h("div", { class: "v2-satir-ust" }, h("strong", {}, e.ad), h("span", { class: "v2-cip sayi" }, e.kalan === null ? m("panel.etken.kalici") : m("panel.gun", n_(e.kalan)))), e.aciklama ? h("p", {}, e.aciklama) : null)),
      ),
    );
  }

  // ------------------------------------------------------------------------------------------- İller
  function iller() {
    const l = A.iller();
    const L = A.eylemListesi();
    const benim = l.filter((x) => x.benim);
    const oteki = l.filter((x) => !x.benim);
    const ilKarti = (x) => {
      const imar = L.filter((e) => e.tip === "imar" && e.ham.bolge === x.id);
      return h(
        "li",
        { class: "v2-il-kart", "data-il-kart": x.id },
        h(
          "div",
          { class: "v2-satir-ust" },
          h("button", { type: "button", class: "v2-il-ad", onclick: () => B.ilSec(x.id) }, boyaliIkon(x.payitaht ? "payitaht" : "kale", { boy: 1.75 }), h("strong", {}, x.kisa)),
          h("span", { class: "v2-cipler" }, x.payitaht ? h("span", { class: "v2-cip v2-cip-vurgu" }, m("panel.il.payitaht")) : null, x.ordum ? h("span", { class: "v2-cip v2-cip-vurgu" }, m("panel.il.ordun")) : null, x.kusatanAd ? h("span", { class: "v2-cip v2-cip-kotu" }, m("panel.il.kusatan", { ad: x.kusatanAd })) : null),
        ),
        h("div", { class: "v2-cipler" }, cip("vergi", m("panel.il.gelir", { n: sayi(x.gelir) })), cip("halk", m("panel.il.insan", { n: sayi(x.insan) })), cip("kale", m("panel.il.kale", { n: sayi(x.kale) })), x.arazi ? cip("arazi", mVar(`panel.arazi.${x.arazi}`) ? m(`panel.arazi.${x.arazi}`) : x.arazi) : null, x.vakif ? cip("din", m("panel.il.vakif", { n: x.vakif })) : null, x.han ? cip("ticaret", m("panel.il.han", { n: x.han })) : null),
        x.huzursuzluk > 0 ? h("div", { class: "v2-olcek-satir" }, h("span", {}, m("panel.il.huzursuzluk", { n: sayi(x.huzursuzluk) })), olcek(x.huzursuzluk, { enCok: 10, ton: "kotu" })) : null,
        x.yikim > 0 ? h("div", { class: "v2-olcek-satir" }, h("span", {}, m("panel.il.yikim", { n: sayi(x.yikim) })), olcek(x.yikim, { enCok: 10, ton: "kotu" })) : null,
        x.bey ? h("p", { class: "v2-panel-ozet-alt" }, m("panel.il.bey", { ad: x.bey.ad, n: x.bey.sadakat })) : null,
        imar.length ? h("div", { class: "v2-is-dizi" }, imar.map((e) => is(e, { metin: buyukHarf(kisaMetin(e)), sinif: "v2-is-kucuk" }))) : null,
      );
    };
    return [
      banner("harita"),
      engelNotu(),
      benim.length ? bolum(m("panel.illerin", { n: benim.length }), h("ul", { class: "v2-pano" }, benim.map(ilKarti))) : h("p", { class: "v2-panel-not" }, m("panel.il.yok")),
      grup(
        "oteki-iller",
        m("panel.grup.obur"),
        m("panel.ilSayisi", n_(oteki.length)),
        h(
          "ul",
          { class: "v2-satirlar v2-sik" },
          oteki.map((x) => h("li", {}, h("button", { type: "button", class: "v2-il-satir", onclick: () => B.ilSec(x.id) }, h("span", { class: "v2-il-satir-ad" }, x.kisa), h("span", { class: "v2-panel-ozet-alt" }, x.asi ? (x.asiAd ? m("panel.il.asiAdli", { ad: x.asiAd }) : m("panel.il.asi")) : (x.sahipAd ?? m("panel.il.sahipsiz"))), h("span", { class: "v2-cip sayi" }, m("panel.il.kale", { n: sayi(x.kale) }))))),
        ),
        false,
      ),
    ];
  }

  // ------------------------------------------------------------------------------------------- Saray
  function kisiSatiri(x, L) {
    const lutuf = L.find((e) => e.tip === "lutuf" && e.ham.aktor === x.id);
    return h(
      "li",
      { class: ["v2-kisi", x.benden ? "v2-kisi-benden" : ""], "data-kisi-satir": x.id },
      kisiPortresi(x.id, { ad: x.ad }) ?? h("span", { class: "v2-portre v2-portre-hud v2-portre-simge" }, boyaliIkon("ticaret", { boy: 2 })),
      h(
        "div",
        { class: "v2-kisi-govde" },
        h("div", { class: "v2-satir-ust" }, kisiDugmesi(x.id, x.ad), x.makam ? h("span", { class: "v2-cip v2-cip-vurgu" }, x.makam) : null),
        h("p", { class: "v2-panel-ozet-alt" }, x.tarafAd ? (x.benden ? m("panel.kisi.benden") : m("panel.kisi.taraf", { ad: x.tarafAd })) : m("panel.kisi.bagsiz"), x.bolgeAd ? ` · ${m("panel.kisi.beyi", { il: x.bolgeAd })}` : ""),
        h("div", { class: "v2-olcek-satir" }, h("span", { class: "sayi" }, m("panel.kisi.sadakat", { n: x.sadakat })), olcek(x.sadakat, { ton: sadakatTonu(x.sadakat) })),
      ),
      lutuf ? is(lutuf, { metin: m("panel.kisi.ihsan"), sinif: "v2-is-kucuk" }) : null,
    );
  }

  function saray() {
    const L = A.eylemListesi();
    const kisiler = A.kisiler().filter((x) => x.hayatta);
    const makamlar = A.makamlar();
    return [
      engelNotu(),
      bolum(
        m("panel.makamlar"),
        h(
          "ul",
          { class: "v2-pano" },
          makamlar.map((mk) => {
            const adaylar = L.filter((e) => e.tip === "ata" && e.ham.makam === mk.id);
            return h(
              "li",
              { class: "v2-makam" },
              h("div", { class: "v2-satir-ust" }, h("strong", {}, mk.ad), mk.sahip ? kisiDugmesi(mk.sahip, mk.sahipAd) : h("span", { class: "v2-cip" }, m("panel.makam.bos"))),
              mk.etki ? h("p", { class: "v2-panel-ozet-alt" }, mk.etki) : null,
              adaylar.length ? grup(`makam-${mk.id}`, mk.sahip ? m("panel.makam.degistir") : m("panel.makam.ata"), m("panel.secenekSayisi", n_(adaylar.length)), h("div", { class: "v2-is-dizi" }, adaylar.map((e) => is(e, { metin: e.ham.aktor ? (A.kisi(e.ham.aktor)?.ad ?? e.metin) : m("panel.makam.bosalt"), sinif: "v2-is-kucuk", simge: null }))), false) : null,
            );
          }),
        ),
      ),
      KISI_TURLERI.map((tur) => {
        const l = kisiler.filter((x) => x.tur === tur).sort((a, b) => Number(b.benden) - Number(a.benden) || b.sadakat - a.sadakat);
        return l.length ? grup(`kisi-${tur}`, m(`panel.kisiTur.${tur}`), m("panel.kisi.yandas", { n: l.filter((x) => x.benden).length, toplam: l.length }), h("ul", { class: "v2-satirlar" }, l.map((x) => kisiSatiri(x, L))), tur === "vezir" || tur === "bey") : null;
      }),
      hizipBolumu(),
    ];
  }

  // ------------------------------------------------------------------------------------------- Aile
  function kardesHali(x) {
    if (!x.hayatta) return x.olum ? m("panel.kardes.olduNe", { neden: x.olum }) : m("durum.olu");
    if (x.durum === "hukumdar") return x.konumAd ? m("durum.ordu", { il: x.konumAd }) : m("durum.hukumdar");
    if (x.durum === "surgun") return x.emanet ? (x.sarayAd ? m("durum.emanetSaray", { saray: x.sarayAd }) : m("durum.emanet")) : m("durum.surgun", { saray: x.sarayAd ?? "" });
    return m("durum.tutsak", { tutan: x.tutanAd ?? "" });
  }

  function aile() {
    const L = A.eylemListesi();
    const hane = A.hane();
    const kardesler = A.kardesler();
    return [
      banner("aile"),
      engelNotu(),
      bolum(
        m("panel.kardesler"),
        h(
          "ul",
          { class: "v2-pano" },
          kardesler.map((x) => {
            const isler = L.filter((e) => ["ahit", "iade", "infaz", "saliver"].includes(e.tip) && Object.values(e.ham).includes(x.id));
            return h(
              "li",
              { class: ["v2-kardes", x.hayatta ? "" : "v2-kardes-olu"], "data-kardes": x.id },
              portreCercevesi(x.id, { boy: "panel", ad: x.ad }),
              h(
                "div",
                { class: "v2-kisi-govde" },
                h("div", { class: "v2-satir-ust" }, h("strong", {}, x.ad), x.ilan ? h("span", { class: "v2-cip v2-cip-vurgu" }, m("panel.kardes.ilan")) : null),
                h("p", { class: "v2-panel-ozet-alt" }, kardesHali(x)),
                x.hayatta ? h("div", { class: "v2-cipler" }, cip("kale", m("panel.ilSayisi", n_(x.ilSayisi))), cip("ordu", m("panel.boluk", n_(sayi(x.asker), { adet: x.asker }))), cip("meshruiyet", m("panel.kardes.mesruiyet", { n: x.mesruiyet })), h("span", { class: "v2-cip sayi" }, m("panel.kardes.gucPayi", { n: x.gucPayi }))) : null,
                x.hayatta && x.kin > 0 ? h("div", { class: "v2-olcek-satir" }, h("span", { class: "sayi" }, m("panel.kardes.kin", { n: x.kin })), olcek(x.kin, { ton: "kotu" })) : null,
                x.ahit ? h("p", { class: "v2-cip v2-cip-iyi" }, boyaliIkon("ittifak", { boy: 1.25 }), x.ahit.turAd ? m("panel.kardes.ahit", { tur: kucukHarf(x.ahit.turAd) }) : m("panel.kardes.ahitVar")) : null,
                x.ahit?.sallantida ? h("p", { class: "v2-cip v2-cip-kotu", "data-ahit-sallantida": "" }, m("panel.kardes.ahitSallantida")) : null,
                x.ittifakEngeli ? h("p", { class: "v2-panel-ozet-alt", "data-ittifak-engeli": x.ittifakEngeli.kimin }, x.ittifakEngeli.kimin === "sen" ? m("panel.kardes.ittifakTek", { kim: x.ittifakEngeli.kimAd }) : m("panel.kardes.ittifakTekO", { kardes: x.ad, kim: x.ittifakEngeli.kimAd })) : null,
                isler.length ? h("div", { class: "v2-is-dizi" }, isler.map((e) => is(e, { sinif: "v2-is-kucuk" }))) : null,
              ),
            );
          }),
        ),
      ),
      h("button", { type: "button", class: "dgm", "data-is": "soy-ac", onclick: () => B.pencereAc?.("soy") }, boyaliIkon("dogum", { boy: 1.4 }), m("soy.ac")),
      bolum(
        m("panel.hane"),
        hane.yasSirasi ? h("p", {}, m("panel.hane.sira", { n: hane.yasSirasi }), " ", hane.buyukler.length ? m("panel.hane.buyukler", { adlar: hane.buyukler.join(", ") }) : m("panel.hane.buyukYok")) : null,
        hane.ogullar.length ? h("ul", { class: "v2-satirlar" }, hane.ogullar.map((x) => h("li", {}, boyaliIkon("dogum", { boy: 1.5 }), h("strong", {}, x.ad), x.not ? h("p", { class: "v2-panel-ozet-alt" }, x.not) : null))) : null,
        hane.uyeler.length ? h("ul", { class: "v2-satirlar" }, hane.uyeler.map((x) => h("li", {}, h("div", { class: "v2-satir-ust" }, h("strong", {}, x.ad), x.bag ? h("span", { class: "v2-cip" }, x.bag) : null, x.rehine ? h("span", { class: "v2-cip v2-cip-kotu" }, m("panel.hane.rehin", { ad: x.rehine })) : null), x.not ? h("p", { class: "v2-panel-ozet-alt" }, x.not) : null))) : null,
        hane.evlilikler.length ? h("ul", { class: "v2-satirlar" }, hane.evlilikler.map((x) => h("li", {}, boyaliIkon("evlilik", { boy: 1.5 }), h("span", {}, [x.es, x.kimle].filter(Boolean).join(" · "))))) : null,
        !hane.ogullar.length && !hane.uyeler.length && !hane.evlilikler.length ? h("p", { class: "v2-panel-not" }, m("panel.hane.bos")) : null,
      ),
    ];
  }

  // ------------------------------------------------------------------------------------------- Ordu
  function ordu() {
    const o = A.orduBilgisi();
    const L = A.eylemListesi();
    const tip = (...t) => L.filter((e) => t.includes(e.tip));
    const duruslar = tip("durus");
    const seferler = tip("sefer").map((e) => {
      const t = o.tahmin(e.ham.hedef);
      const gun = o.gun("sefer", e.ham.hedef);
      const ton = !t ? "notr" : t.oran >= 1.15 ? "iyi" : t.oran >= 0.9 ? "notr" : "kotu";
      // Kardeşle ahit varken onun iline sefer ahdi bozar: bedel önceden yazılır, düğme iki tık ister.
      const ab = o.ahitBozar?.(e.ham.hedef) ?? null;
      const bedel = ab ? m("panel.ordu.ahitBozar", { kardes: ab.kardesAd, hanedan: isaretli(ab.hanedan), ulema: isaretli(ab.ulema) }) : null;
      // Sonuç cümlesi: bu sefer kimi düşman eder, il alınınca kim cevap verebilir (motorun öngörüsü; zar yok).
      const g = o.ongoru?.(e.ham.hedef) ?? null;
      const kinP = g?.kin ? { kardes: g.sahipAd, once: sayi(g.kin.once), sonra: sayi(g.kin.sonra) } : null;
      const sonucCumlesi = g
        ? [
            !kinP ? m("panel.ordu.ongoru.dusmanYok") : g.hedefAlir ? m("panel.ordu.ongoru.hedefAlir", kinP) : g.zatenHedef ? m("panel.ordu.ongoru.zatenHedef", kinP) : m("panel.ordu.ongoru.kin", kinP),
            g.cevap.length ? m("panel.ordu.ongoru.cevap", { liste: g.cevap.map((x) => m("panel.ordu.ongoru.cevapKim", { kim: x.ad, n: sayi(x.oran) })).join(", ") }) : m("panel.ordu.ongoru.cevapYok"),
          ].join(" ")
        : null;
      return h(
        "li",
        { class: "v2-sefer" },
        is(e, { aciklama: t ? m("panel.ordu.tahmin", { saldiri: sayi(t.saldiri), savunma: sayi(t.savunma) }) : null, onay: ab ? m("panel.ordu.ahitOnay") : null }),
        h("div", { class: "v2-cipler" }, t ? h("span", { class: ["v2-cip", `v2-cip-${ton}`, "sayi"] }, m("panel.ordu.oran", { n: sayi(t.oran) })) : null, t?.kusatma ? cip("kusatma", m("panel.ordu.kusatmaGerekir")) : null, gun ? h("span", { class: "v2-cip sayi" }, m("panel.gun", n_(gun))) : null, o.yipranma("sefer", e.ham.hedef) ? h("span", { class: "v2-cip v2-cip-kotu sayi" }, m("harita.emir.yipranma", { n: sayi(o.yipranma("sefer", e.ham.hedef)) })) : null, ab ? h("span", { class: "v2-cip v2-cip-kotu" }, bedel) : null),
        sonucCumlesi ? h("p", { class: "v2-panel-ozet-alt", "data-sefer-ongoru": g.cevap.length ? "cevap" : "sakin" }, sonucCumlesi) : null,
      );
    });
    const intikal = tip("intikal");
    const digerOrdu = tip("hucum", "akin");
    const yol = tip("yuruyusIptal");
    return [
      banner("ordu"),
      h(
        "div",
        { class: "v2-divan-gucu" },
        boyaliIkon("ordu", { boy: 2.25 }),
        h("div", {}, h("strong", { class: "sayi" }, m("panel.boluk", n_(sayi(o.asker), { adet: o.asker }))), o.tavan ? h("p", { class: "v2-panel-ozet-alt" }, m("panel.ordu.tavan", { n: sayi(o.tavan) })) : null, o.tavan ? olcek(Math.min(o.asker, o.tavan), { enCok: o.tavan, ton: "notr" }) : null, h("p", { class: "v2-panel-ozet-alt" }, [o.konumAd ? m("panel.ordu.konum", { il: o.konumAd }) : m("panel.ordu.konumYok"), o.ucretli ? m("panel.ordu.ucretli", n_(o.ucretli)) : null, o.bezginlik ? m("panel.ordu.bezginlik", { n: sayi(o.bezginlik) }) : null].filter(Boolean).join(" · "))),
      ),
      engelNotu(),
      // Rehinenin ordusu yürümez: boş bir bekleme odası yerine elindeki tek iş ve nedeni yazılır.
      A.rehine() ? h("div", { class: "v2-uyari-kutu", "data-is": "rehine-ordu" }, boyaliIkon("ordu", { boy: 1.75 }), h("p", {}, m("panel.ordu.rehine"))) : null,
      o.hukumdar && o.duruslar.length
        ? bolum(
            m("panel.ordu.durus"),
            h(
              "div",
              { class: "v2-durus", role: "group", "aria-label": m("panel.ordu.durus") },
              o.duruslar.map((x) => {
                const e = duruslar.find((y) => y.ham.deger === x.id);
                const secili = o.durus === x.id;
                const dgm = h("button", { type: "button", class: "v2-durus-dugme", "aria-pressed": String(secili), disabled: !e && !secili, "data-is": e ? "eylem" : null, "data-tip": e ? "durus" : null, onclick: () => e && A.oyna(e.ham) }, x.ad);
                return x.aciklama ? ipucu(dgm, () => [h("strong", { class: "v2-ipucu-baslik" }, x.ad), h("p", {}, x.aciklama)]) : dgm;
              }),
            ),
            h("p", { class: "v2-panel-ozet-alt" }, m("panel.ordu.durusNot")),
          )
        : null,
      o.yuruyus ? h("div", { class: "v2-uyari-kutu" }, boyaliIkon("harita", { boy: 1.75 }), h("p", {}, m(o.yuruyus.tip === "sefer" ? "panel.ordu.yuruyusSefer" : "panel.ordu.yuruyusIntikal", n_(o.yuruyus.kalanGun, { il: o.yuruyus.hedefAd }))), yol.map((e) => is(e, { metin: m("panel.ordu.geriAl"), sinif: "v2-is-kucuk", simge: null }))) : null,
      !o.orduHakki && !o.yuruyus && !A.ustCubuk().bekleyen ? h("p", { class: "v2-panel-not" }, m("panel.ordu.yurudu")) : null,
      seferler.length ? bolum(m("panel.ordu.seferler", { n: seferler.length }), h("ul", { class: "v2-pano" }, seferler)) : null,
      digerOrdu.length ? bolum(m("panel.ordu.hucum"), digerOrdu.map((e) => is(e))) : null,
      intikal.length ? bolum(m("panel.ordu.yurut"), h("div", { class: "v2-is-dizi" }, intikal.map((e) => is(e, { metin: `${A.ilBilgisi(e.ham.hedef)?.kisa ?? e.metin}${o.gun("intikal", e.ham.hedef) ? ` · ${m("panel.gun", n_(o.gun("intikal", e.ham.hedef)))}` : ""}`, sinif: "v2-is-kucuk" })))) : null,
      o.kusatmalar.length ? bolum(m("panel.ordu.kusatmalar"), h("ul", { class: "v2-satirlar" }, o.kusatmalar.map((k) => h("li", {}, h("div", { class: "v2-satir-ust" }, h("strong", {}, k.bolgeAd), h("span", { class: ["v2-cip", k.benim ? "v2-cip-iyi" : "v2-cip-kotu"] }, k.benim ? m("panel.ordu.senKusatiyorsun") : m("panel.il.kusatan", { ad: k.kimAd }))), h("div", { class: "v2-olcek-satir" }, h("span", { class: "sayi" }, yuzdeYaz(k.yuzde)), olcek(k.yuzde, { ton: k.benim ? "iyi" : "kotu" })))))) : null,
      // Muhafız kolları: illerde bırakılan birlikler; ordu kendi ilindeyken kol bırakılır ya da orduya katılır.
      o.kollar.length || tip("kolAyir", "kolTopla").length
        ? bolum(
            m("panel.ordu.kollar"),
            o.kollar.length ? h("ul", { class: "v2-satirlar", "data-is": "kollar" }, o.kollar.map((k) => h("li", {}, h("div", { class: "v2-satir-ust" }, h("button", { type: "button", class: "v2-il-ad", onclick: () => B.ilSec(k.il) }, k.ilAd), h("span", { class: "v2-cip sayi" }, m("panel.boluk", n_(sayi(k.asker), { adet: k.asker }))))))) : null,
            tip("kolAyir", "kolTopla").map((e) => is(e)),
            h("p", { class: "v2-panel-ozet-alt" }, m("panel.ordu.kolNot")),
          )
        : null,
      bolum(m("panel.ordu.askerTopla"), tip("asker", "ucretli", "cagri", "taraftar").map((e) => is(e, { metin: e.tip === "asker" && o.askerKotasi ? m("panel.ordu.askerYaz", n_(o.askerKotasi)) : e.metin }))),
    ];
  }

  // ------------------------------------------------------------------------------------------- Diplomasi
  function diplomasi() {
    const L = A.eylemListesi();
    const gucler = A.disGucler();
    return [
      banner("diplomasi"),
      engelNotu(),
      bolum(
        m("panel.dip.baslik"),
        h(
          "ul",
          { class: "v2-pano" },
          gucler.map((x) => {
            const elci = L.filter((e) => e.tip === "elci" && e.ham.guc === x.id);
            return h(
              "li",
              { class: "v2-guc", "data-guc": x.id },
              kisiPortresi(x.id, { ad: x.ad }),
              h(
                "div",
                { class: "v2-kisi-govde" },
                h("div", { class: "v2-satir-ust" }, kisiDugmesi(x.id, x.ad), x.ahit ? h("span", { class: "v2-cip v2-cip-iyi" }, m("panel.dip.ahitli")) : null),
                h("p", { class: "v2-panel-ozet-alt" }, x.tarafAd ? (x.benden ? m("panel.dip.benden") : m("panel.kisi.taraf", { ad: x.tarafAd })) : m("panel.dip.tarafsiz"), x.konuklar.length ? ` · ${m("panel.dip.konuk", { adlar: x.konuklar.join(", ") })}` : ""),
                h("div", { class: "v2-olcek-satir" }, h("span", { class: "sayi" }, m("panel.dip.yakinlik", { n: x.sadakat })), olcek(x.sadakat, { ton: sadakatTonu(x.sadakat) })),
                elci.length ? h("div", { class: "v2-is-dizi" }, elci.map((e) => is(e, { metin: buyukHarf(kisaMetin(e)), sinif: "v2-is-kucuk" }))) : null,
              ),
            );
          }),
        ),
      ),
      h("p", { class: "v2-panel-not" }, m("panel.dip.not")),
    ];
  }

  // ------------------------------------------------------------------------------------------- Entrika
  /** İzlenen komplo kartı: hedef, elebaşı, ilerleme ("bu mevsim ilerliyor"), ifşa riski, tutma olasılığı, emirler. */
  function komplo(t, emirler) {
    const satir = (etiket, ...icerik) => h("div", { class: "v2-komplo-satir" }, h("dt", {}, etiket), h("dd", {}, icerik));
    const durumu = t.hazir
      ? m(t.kendiliginden ? "panel.ent.kendiliginden" : "panel.ent.hazirNot")
      : t.hiz
        ? `${m("panel.ent.ilerliyor", { n: sayi(t.hiz) })} · ${m("panel.ent.kalan", n_(t.kalanMevsim))}`
        : null;
    return h(
      "li",
      { class: "v2-komplo", "data-komplo": String(t.id), "data-hazir": t.hazir ? "1" : null },
      h("div", { class: "v2-satir-ust" }, h("strong", {}, t.metin), h("span", { class: ["v2-cip", t.hazir ? "v2-cip-iyi" : ""] }, t.hazir ? m("panel.ent.hazir") : yuzdeYaz(t.guc))),
      olcek(t.guc, { ton: t.hazir ? "iyi" : "notr" }),
      durumu ? h("p", { class: "v2-komplo-durum", "data-is": "komplo-ilerleme" }, durumu) : null,
      h(
        "dl",
        { class: "v2-komplo-bilgi" },
        satir(m("panel.ent.hedef"), kisiDugmesi(t.hedefId, t.hedefAd)),
        satir(m("panel.ent.elebasi"), t.elebasi ? kisiDugmesi(t.elebasi.id, t.elebasi.ad) : m("panel.ent.elebasiYok")),
        satir(m("panel.ent.ortaklar"), t.ortaklar.length ? t.ortaklar.map((o) => kisiDugmesi(o.id, o.ad)) : m("panel.ent.ortakYok")),
        t.ifsa !== null ? satir(m("panel.ent.ifsa"), h("span", { class: ["sayi", t.ifsa >= 15 ? "etki-eksi" : ""] }, m("panel.ent.ifsaOran", { n: sayi(t.ifsa) }))) : null,
        t.basari !== null ? satir(m("panel.ent.basari"), h("span", { class: "sayi" }, yuzdeYaz(t.basari))) : null,
      ),
      emirler.length ? h("div", { class: "v2-is-dizi" }, emirler.map((e) => is(e))) : null,
    );
  }

  function entrika() {
    const L = A.eylemListesi();
    const x = A.entrika();
    const tip = (...t) => L.filter((e) => t.includes(e.tip));
    const yeni = tip("tertip");
    const hedefler = [...new Set(yeni.map((e) => e.ham.hedef))];
    return [
      engelNotu(),
      bolum(
        m("panel.ent.tedbir"),
        h("p", {}, x.tedbir ? m("panel.ent.tedbirVar") : m("panel.ent.tedbirYok")),
        tip("tedbir").map((e) => is(e)),
      ),
      bolum(
        m("panel.ent.tertipler", { n: x.tertipler.length }),
        x.tertipler.length ? h("ul", { class: "v2-komplolar" }, x.tertipler.map((t) => komplo(t, tip("tertipUygula", "tertipBirak").filter((e) => e.ham.id === t.id)))) : h("p", { class: "v2-panel-not" }, m("panel.ent.yok")),
      ),
      x.raporlar.length ? bolum(m("panel.ent.raporlar"), h("ul", { class: "v2-satirlar" }, x.raporlar.map((r) => h("li", {}, boyaliIkon("casus", { boy: 1.5 }), h("span", {}, r.kim ? `${r.kim}: ${r.metin}` : r.metin))))) : null,
      hedefler.length
        ? bolum(
            m("panel.ent.yeni"),
            hedefler.map((q) => {
              const l = yeni.filter((e) => e.ham.hedef === q);
              const ad = A.kardesler().find((k) => k.id === q)?.ad ?? A.kisi(q)?.ad ?? q;
              return grup(`tertip-${q}`, ad, m("panel.ent.tertipSayisi", n_(l.length)), h("div", { class: "v2-is-dizi" }, l.map((e) => is(e, { metin: buyukHarf(kisaMetin(e)), sinif: "v2-is-kucuk" }))), false);
            }),
          )
        : null,
    ];
  }

  // ------------------------------------------------------------------------------------------- Defter
  function dokum(baslik, d) {
    return h(
      "table",
      { class: "v2-dokum v2-dokum-acik" },
      h("caption", {}, baslik),
      h("tbody", {}, d.kalemler.map((k) => h("tr", {}, h("th", { scope: "row" }, k.ad), h("td", { class: "sayi" }, k.carpan !== undefined ? `×${sayi(k.carpan)}` : isaretli(k.deger)))), h("tr", { class: "v2-dokum-toplam" }, h("th", { scope: "row" }, m("ust.toplam")), h("td", { class: "sayi" }, sayi(d.toplam)))),
    );
  }

  function defter() {
    const u = A.ustCubuk();
    const d = A.hazineDokumu();
    const x = A.defter();
    return [
      banner("hazine"),
      h("div", { class: "v2-divan-gucu" }, boyaliIkon("hazine", { boy: 2.25 }), h("div", {}, h("strong", { class: "sayi" }, m("ust.akce", { n: sayi(u.hazine.akce) })), h("p", { class: ["v2-panel-ozet-alt", "sayi", u.hazine.net < 0 ? "etki-eksi" : "etki-arti"] }, m("panel.defter.net", { n: isaretli(u.hazine.net) })))),
      bolum(m("ust.hazine"), dokum(m("panel.defter.gelir"), d.gelir), dokum(m("panel.defter.gider"), d.gider)),
      bolum(
        m("ust.mesruiyet"),
        h(
          "ul",
          { class: "v2-satirlar" },
          u.mesruiyet.map((mm) => {
            const son = A.mesruiyetDokumu(mm.id)?.[0];
            return h("li", {}, h("div", { class: "v2-satir-ust" }, h("strong", {}, mm.ad), h("span", { class: "v2-cip sayi" }, `${sayi(mm.deger)}/100`)), olcek(mm.deger, { ton: sadakatTonu(mm.deger) }), son ? h("p", { class: "v2-panel-ozet-alt" }, m("panel.defter.sonDegisim", { n: isaretli(son.n), neden: son.neden })) : null);
          }),
        ),
      ),
      etkenBolumu(x),
      x.sozler
        ? bolum(
            m("panel.defter.sozler"),
            h("p", { class: "v2-panel-ozet-alt" }, m("panel.defter.sozSayim", { tutulan: x.sozler.tutulan, bozulan: x.sozler.bozulan })),
            x.sozler.aciklar.length ? h("ul", { class: "v2-satirlar" }, x.sozler.aciklar.map((s) => h("li", {}, h("strong", {}, s.kimeAd), " ", s.metin, s.kalan !== null ? h("span", { class: "v2-cip sayi" }, m("panel.mevsim", n_(s.kalan))) : null))) : h("p", { class: "v2-panel-not" }, m("panel.defter.sozYok")),
          )
        : null,
      h("div", { class: "v2-is-dizi" }, h("button", { type: "button", class: "dgm", onclick: () => B.pencere("vakayiname") }, boyaliIkon("sair", { boy: 1.5 }), m("panel.defter.vakayiname"))),
    ];
  }

  return { divan, iller, saray, aile, ordu, diplomasi, entrika, defter, is, banner, olcek, cip, sadakatTonu };
}
