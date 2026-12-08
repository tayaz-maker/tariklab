// FETRET arayüz v2 (sürüm 2): panellerin içeriği. Divan, İller, Saray, Aile, Ordu, Diplomasi, Entrika, Defter.
// Kural yoktur: yapılabilecek işler bağdaştırıcıdan (A.eylemListesi) gelir, burada yalnız yerleştirilir ve tıklanınca
// A.oyna ile motora verilir. Sayılar ve adlar da bağdaştırıcının görünüm nesnelerinden okunur.
// Her panel güncel durumdan yeniden kurulur; açılıp kapanan grupların hâli ve kaydırma konumu sekme.js'te korunur.

import { h, isaretli, sayi } from "./dom.js";
import { ikon } from "../../tasarim/ikon.js";
import { boyaliIkon } from "../../tasarim/boyali-ikon.js";
import { ipucu } from "./ipucu.js";
import { kisiPortresi, portreCercevesi } from "./portre.js";

const ARAYUZ_KOK = new URL("../../varlik/arayuz/", import.meta.url).href;
const ARAZI_ADI = { ova: "Ova", dag: "Dağlık", kiyi: "Kıyı" };
const KISI_TURLERI = [
  ["vezir", "Vezirler ve paşalar"],
  ["bey", "Beyler"],
  ["ucbeyi", "Uç beyleri"],
  ["ulema", "Ulema"],
  ["tuccar", "Tüccarlar"],
];
/** Eylem türü → boyalı simge (takımda yoksa simgesiz kalır). */
const EYLEM_SIMGESI = {
  vergi: "vergi", asker: "ordu", ucretli: "ordu", taraftar: "halk", divan: "divan_gucu", ilan: "meshruiyet", imar: "payitaht", lutuf: "hazine",
  elci: "diplomasi", ahit: "ittifak", tertip: "casus", tertipUygula: "casus", tertipBirak: "casus", tedbir: "kale", sefer: "ordu", hucum: "kusatma",
  akin: "okcu", intikal: "harita", iade: "esir", infaz: "olum", saliver: "esir", siginma: "kale", kacis: "esir", ata: "divan_gucu", siyaset: "ilim",
};

/** Panel başlık resmi (3:1). Süs sayılır. */
function banner(ad) {
  return h("img", { class: "v2-banner", src: `${ARAYUZ_KOK}banner.${ad}@sm.webp`, srcset: `${ARAYUZ_KOK}banner.${ad}@sm.webp 480w, ${ARAYUZ_KOK}banner.${ad}.webp 960w`, sizes: "(max-width: 599px) 100vw, 24rem", width: 480, height: 160, alt: "", decoding: "async", loading: "lazy", draggable: "false" });
}

function bolum(baslik, ...icerik) {
  const dolu = icerik.flat(Infinity).filter(Boolean);
  if (!dolu.length) return null;
  return h("section", { class: "v2-panel-bolum" }, baslik ? h("h3", {}, baslik) : null, dolu);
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
    return h(
      "details",
      { class: "v2-grup", "data-grup": id, open: hal, ontoggle: (e) => B.gruplar.set(id, e.target.open) },
      h("summary", { class: "v2-grup-baslik" }, h("span", { class: "v2-grup-ad" }, baslik), ozet ? h("span", { class: "v2-grup-ozet" }, ozet) : null, ikon("asagi", { sinif: "ikon-kucuk v2-grup-ok" })),
      h("div", { class: "v2-grup-govde" }, dolu),
    );
  }

  /** Motor eylemi için düğme: yazı, Divan Gücü ve akçe bedeli. Tıklanınca eylem uygulanır. */
  function is(e, { metin = e.metin, simge = EYLEM_SIMGESI[e.tip] ?? null, sinif = "", aciklama = null } = {}) {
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
          const r = A.oyna(e.ham);
          if (!r.tamam) B.bildir(r.hata, "uyari");
          else for (const g of (r.yeniHaberler ?? []).slice(-2)) B.bildir(g.metin);
        },
      },
      simge ? boyaliIkon(simge, { boy: 1.5 }) : null,
      h("span", { class: "v2-is-metin" }, metin),
      e.divanGucu > 0 ? h("span", { class: "v2-is-bedel" }, boyaliIkon("divan_gucu", { boy: 1.1 }), h("span", { class: "sayi" }, String(e.divanGucu)), h("span", { class: "v2-gizli" }, " Divan Gücü")) : null,
      e.akce ? h("span", { class: "v2-is-bedel" }, boyaliIkon("hazine", { boy: 1.1 }), h("span", { class: "sayi" }, sayi(e.akce)), h("span", { class: "v2-gizli" }, " akçe")) : null,
    );
    const k = A.kararBilgisi(e.tip);
    if (k.soz || aciklama) ipucu(d, () => [h("strong", { class: "v2-ipucu-baslik" }, k.ad), aciklama ? h("p", {}, aciklama) : null, k.soz ? h("p", { class: "v2-ipucu-not" }, k.soz) : null]);
    return d;
  }

  const kisaMetin = (e) => (e.metin.includes(": ") ? e.metin.slice(e.metin.indexOf(": ") + 2) : e.metin);
  const buyukHarf = (s) => (s ? s.charAt(0).toLocaleUpperCase("tr") + s.slice(1) : s);
  const kisiDugmesi = (id, ad) => h("button", { type: "button", class: "v2-kisi-ad", "data-kisi": id, onclick: () => B.kisiAc(id) }, ad);

  /** Karar beklerken ya da oyun bitince panelin üstündeki not; yoksa null. */
  function engelNotu() {
    const u = A.ustCubuk();
    if (u.sonuc) return h("p", { class: "v2-panel-not" }, "Oyun bitti. Günlük ve Defter panellerinden olup biteni okuyabilirsin.");
    if (u.bekleyen) return h("div", { class: "v2-uyari-kutu" }, boyaliIkon("diplomasi", { boy: 1.75 }), h("p", {}, "Önce önündeki kararı ver; işler ondan sonra açılır."), h("button", { type: "button", class: "dgm dgm-birincil", onclick: () => A.kararGoster() }, "Kararı aç"));
    return null;
  }

  // ------------------------------------------------------------------------------------------- Divan
  function divan() {
    const u = A.ustCubuk();
    const L = A.eylemListesi();
    const tip = (...t) => L.filter((e) => t.includes(e.tip));
    const defter = A.defter();
    const hazine = tip("vergi", "asker", "ucretli", "taraftar");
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
        h("div", {}, h("strong", { class: "sayi" }, `Divan Gücü ${u.divan.ep}/${u.divan.epToplam}`), h("span", { class: "v2-noktalar", "aria-hidden": "true" }, Array.from({ length: u.divan.epToplam }, (_, i) => h("span", { class: ["v2-nokta", i < u.divan.ep ? "v2-nokta-dolu" : ""] }))), h("p", { class: "v2-panel-ozet-alt" }, u.divan.divanArtisi !== null ? `Her ayın birinde ${isaretli(u.divan.divanArtisi)} birikir. Çoğu karar 1 Divan Gücü ister.` : "Çoğu karar 1 Divan Gücü ister.")),
      ),
      engelNotu(),
      grup("hazine", "Hazine ve asker", hazine.length ? `${hazine.length} iş` : null, [hazine.map((e) => is(e)), salma.kalanGun > 0 ? h("p", { class: "v2-panel-not" }, `Salma yılda bir salınır: yeniden salmak için ${salma.kalanGun} gün beklemelisin.`) : null]),
      grup("taht", "Taht ve adalet", taht.length + siginma.length ? `${taht.length + siginma.length} iş` : null, [taht.map((e) => is(e)), siginma.length ? h("div", { class: "v2-is-dizi" }, h("span", { class: "v2-is-dizi-baslik" }, "Saray değiştir:"), siginma.map((e) => is(e, { sinif: "v2-is-kucuk", simge: null }))) : null]),
      grup(
        "siyaset",
        "Siyasetler",
        `${defter.siyasetler.filter((x) => x.acik).length}${defter.enCokSiyaset ? `/${defter.enCokSiyaset}` : ""} yürürlükte`,
        defter.siyasetler.map((x) => {
          const e = L.find((y) => y.tip === "siyaset" && y.ham.id === x.id);
          return h(
            "div",
            { class: ["v2-siyaset", x.acik ? "v2-siyaset-acik" : ""] },
            h("div", { class: "v2-satir-ust" }, h("strong", {}, x.ad), e ? is(e, { metin: e.ham.ac ? "Yürürlüğe koy" : "Kaldır", sinif: "v2-is-kucuk", simge: null }) : h("span", { class: "v2-cip" }, x.acik ? "yürürlükte" : "kapalı")),
            x.aciklama ? h("p", {}, x.aciklama) : null,
          );
        }),
        false,
      ),
      tehditler.length
        ? bolum(
            `Tehditler (${tehditler.length})`,
            h(
              "ul",
              { class: "v2-satirlar" },
              tehditler.slice(0, 5).map((t) =>
                h("li", {}, h("button", { type: "button", class: ["v2-tehdit-satir", `v2-tehdit-${t.duzey}`], onclick: () => B.ilSec(t.bolge) }, boyaliIkon(t.tur === "kusatma" ? "kusatma" : "ordu", { boy: 1.5 }), h("span", {}, t.tur === "kusatma" ? `${t.kimAd} ${t.bolgeAd} kalesini kuşatıyor` : `${t.kimAd} ${t.bolgeAd} üstüne yürüyebilir`), t.oran ? h("span", { class: "v2-cip sayi" }, `güç ${sayi(t.oran)}`) : null)),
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
      "Zümreler",
      h(
        "ul",
        { class: "v2-satirlar" },
        l.map((x) => h("li", { class: "v2-zumre" }, h("div", { class: "v2-satir-ust" }, h("strong", {}, x.ad), h("span", { class: "v2-cip sayi" }, `${x.memnuniyet} · ${x.tavirAd}`)), olcek(x.memnuniyet, { ton: sadakatTonu(x.memnuniyet) }), x.talep ? h("p", { class: "v2-panel-not" }, `İsteği: ${x.talep}`) : null)),
      ),
    );
  }

  function etkenBolumu(defter) {
    if (!defter.etkenler.length) return null;
    return bolum(
      `Etkenler (${defter.etkenler.length})`,
      h(
        "ul",
        { class: "v2-satirlar" },
        defter.etkenler.map((e) => h("li", {}, h("div", { class: "v2-satir-ust" }, h("strong", {}, e.ad), h("span", { class: "v2-cip sayi" }, e.kalan === null ? "kalıcı" : `${e.kalan} gün`)), e.aciklama ? h("p", {}, e.aciklama) : null)),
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
          h("span", { class: "v2-cipler" }, x.payitaht ? h("span", { class: "v2-cip v2-cip-vurgu" }, "payitaht") : null, x.ordum ? h("span", { class: "v2-cip v2-cip-vurgu" }, "ordun burada") : null, x.kusatanAd ? h("span", { class: "v2-cip v2-cip-kotu" }, `kuşatan: ${x.kusatanAd}`) : null),
        ),
        h("div", { class: "v2-cipler" }, cip("vergi", `gelir ${sayi(x.gelir)}`), cip("halk", `insan ${sayi(x.insan)}`), cip("kale", `kale ${sayi(x.kale)}`), x.arazi ? cip("arazi", ARAZI_ADI[x.arazi] ?? x.arazi) : null, x.vakif ? cip("din", `vakıf ${x.vakif}`) : null, x.han ? cip("ticaret", `han ${x.han}`) : null),
        x.huzursuzluk > 0 ? h("div", { class: "v2-olcek-satir" }, h("span", {}, `Huzursuzluk ${sayi(x.huzursuzluk)}`), olcek(x.huzursuzluk, { enCok: 10, ton: "kotu" })) : null,
        x.yikim > 0 ? h("div", { class: "v2-olcek-satir" }, h("span", {}, `Yıkım ${sayi(x.yikim)}`), olcek(x.yikim, { enCok: 10, ton: "kotu" })) : null,
        x.bey ? h("p", { class: "v2-panel-ozet-alt" }, `Beyi ${x.bey.ad} · sadakat ${x.bey.sadakat}`) : null,
        imar.length ? h("div", { class: "v2-is-dizi" }, imar.map((e) => is(e, { metin: buyukHarf(kisaMetin(e)), sinif: "v2-is-kucuk" }))) : null,
      );
    };
    return [
      engelNotu(),
      benim.length ? bolum(`İllerin (${benim.length})`, h("ul", { class: "v2-pano" }, benim.map(ilKarti))) : h("p", { class: "v2-panel-not" }, "Elinde il yok. Bir saraya sığınıp taraftar topla; zayıf bir ile sefer aç."),
      grup(
        "oteki-iller",
        "Öbür iller",
        `${oteki.length} il`,
        h(
          "ul",
          { class: "v2-satirlar v2-sik" },
          oteki.map((x) => h("li", {}, h("button", { type: "button", class: "v2-il-satir", onclick: () => B.ilSec(x.id) }, h("span", { class: "v2-il-satir-ad" }, x.kisa), h("span", { class: "v2-panel-ozet-alt" }, x.asi ? `isyancılar${x.asiAd ? ` (${x.asiAd})` : ""}` : (x.sahipAd ?? "sahipsiz")), h("span", { class: "v2-cip sayi" }, `kale ${sayi(x.kale)}`)))),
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
        h("p", { class: "v2-panel-ozet-alt" }, x.tarafAd ? (x.benden ? "Senin yanında" : `${x.tarafAd} yanında`) : "Kimseye bağlı değil", x.bolgeAd ? ` · ${x.bolgeAd} beyi` : ""),
        h("div", { class: "v2-olcek-satir" }, h("span", { class: "sayi" }, `Sadakat ${x.sadakat}`), olcek(x.sadakat, { ton: sadakatTonu(x.sadakat) })),
      ),
      lutuf ? is(lutuf, { metin: "İhsan", sinif: "v2-is-kucuk" }) : null,
    );
  }

  function saray() {
    const L = A.eylemListesi();
    const kisiler = A.kisiler().filter((x) => x.hayatta);
    const makamlar = A.makamlar();
    return [
      engelNotu(),
      bolum(
        "Divan makamları",
        h(
          "ul",
          { class: "v2-pano" },
          makamlar.map((mk) => {
            const adaylar = L.filter((e) => e.tip === "ata" && e.ham.makam === mk.id);
            return h(
              "li",
              { class: "v2-makam" },
              h("div", { class: "v2-satir-ust" }, h("strong", {}, mk.ad), mk.sahip ? kisiDugmesi(mk.sahip, mk.sahipAd) : h("span", { class: "v2-cip" }, "boş")),
              mk.etki ? h("p", { class: "v2-panel-ozet-alt" }, mk.etki) : null,
              adaylar.length ? grup(`makam-${mk.id}`, mk.sahip ? "Değiştir" : "Ata", `${adaylar.length} seçenek`, h("div", { class: "v2-is-dizi" }, adaylar.map((e) => is(e, { metin: e.ham.aktor ? (A.kisi(e.ham.aktor)?.ad ?? e.metin) : "Makamı boşalt", sinif: "v2-is-kucuk", simge: null }))), false) : null,
            );
          }),
        ),
      ),
      KISI_TURLERI.map(([tur, baslik]) => {
        const l = kisiler.filter((x) => x.tur === tur).sort((a, b) => Number(b.benden) - Number(a.benden) || b.sadakat - a.sadakat);
        return l.length ? grup(`kisi-${tur}`, baslik, `${l.filter((x) => x.benden).length}/${l.length} senden yana`, h("ul", { class: "v2-satirlar" }, l.map((x) => kisiSatiri(x, L))), tur === "vezir" || tur === "bey") : null;
      }),
      hizipBolumu(),
    ];
  }

  // ------------------------------------------------------------------------------------------- Aile
  function kardesHali(x) {
    if (!x.hayatta) return x.olum ? `Öldü: ${x.olum}` : "Öldü";
    if (x.durum === "hukumdar") return x.konumAd ? `Ordusu ${x.konumAd} ilinde` : "Hükümdar";
    if (x.durum === "surgun") return x.emanet ? "Timur'un elinde rehine" : `Sürgün: ${x.sarayAd ?? ""}`;
    return `Tutsak: ${x.tutanAd ?? ""} zindanında`;
  }

  function aile() {
    const L = A.eylemListesi();
    const hane = A.hane();
    const kardesler = A.kardesler();
    return [
      banner("aile"),
      engelNotu(),
      bolum(
        "Kardeşler",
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
                h("div", { class: "v2-satir-ust" }, h("strong", {}, x.ad), x.ilan ? h("span", { class: "v2-cip v2-cip-vurgu" }, "hükümdarlığını ilan etti") : null),
                h("p", { class: "v2-panel-ozet-alt" }, kardesHali(x)),
                x.hayatta ? h("div", { class: "v2-cipler" }, cip("kale", `${x.ilSayisi} il`), cip("ordu", `${sayi(x.asker)} bölük`), cip("meshruiyet", `meşruiyet ${x.mesruiyet}`), h("span", { class: "v2-cip sayi" }, `güç payı %${x.gucPayi}`)) : null,
                x.hayatta && x.kin > 0 ? h("div", { class: "v2-olcek-satir" }, h("span", { class: "sayi" }, `Sana kini ${x.kin}`), olcek(x.kin, { ton: "kotu" })) : null,
                x.ahit ? h("p", { class: "v2-cip v2-cip-iyi" }, boyaliIkon("ittifak", { boy: 1.25 }), `Aranızda ${x.ahit.turAd?.toLocaleLowerCase("tr") ?? "ahit"} var`) : null,
                isler.length ? h("div", { class: "v2-is-dizi" }, isler.map((e) => is(e, { sinif: "v2-is-kucuk" }))) : null,
              ),
            );
          }),
        ),
      ),
      bolum(
        "Hanen",
        hane.yasSirasi ? h("p", {}, `Bayezid'in hayattaki oğulları arasında yaşça ${hane.yasSirasi}. sıradasın.`, hane.buyukler.length ? ` Senden büyükler: ${hane.buyukler.join(", ")}.` : " Senden büyük kardeş kalmadı.") : null,
        hane.ogullar.length ? h("ul", { class: "v2-satirlar" }, hane.ogullar.map((x) => h("li", {}, boyaliIkon("dogum", { boy: 1.5 }), h("strong", {}, x.ad), x.not ? h("p", { class: "v2-panel-ozet-alt" }, x.not) : null))) : null,
        hane.uyeler.length ? h("ul", { class: "v2-satirlar" }, hane.uyeler.map((x) => h("li", {}, h("div", { class: "v2-satir-ust" }, h("strong", {}, x.ad), x.bag ? h("span", { class: "v2-cip" }, x.bag) : null, x.rehine ? h("span", { class: "v2-cip v2-cip-kotu" }, `rehin: ${x.rehine}`) : null), x.not ? h("p", { class: "v2-panel-ozet-alt" }, x.not) : null))) : null,
        hane.evlilikler.length ? h("ul", { class: "v2-satirlar" }, hane.evlilikler.map((x) => h("li", {}, boyaliIkon("evlilik", { boy: 1.5 }), h("span", {}, [x.es, x.kimle].filter(Boolean).join(" · "))))) : null,
        !hane.ogullar.length && !hane.uyeler.length && !hane.evlilikler.length ? h("p", { class: "v2-panel-not" }, "Hanende kayıtlı oğul, rehine ya da evlilik yok.") : null,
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
      return h(
        "li",
        { class: "v2-sefer" },
        is(e, { aciklama: t ? `Saldırı ${sayi(t.saldiri)}, savunma ${sayi(t.savunma)}. Oran 1'in üstündeyse saldıran üstündür.` : null }),
        h("div", { class: "v2-cipler" }, t ? h("span", { class: ["v2-cip", `v2-cip-${ton}`, "sayi"] }, `güç oranı ${sayi(t.oran)}`) : null, t?.kusatma ? cip("kusatma", "kuşatma gerekir") : null, gun ? h("span", { class: "v2-cip sayi" }, `${gun} gün`) : null),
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
        h("div", {}, h("strong", { class: "sayi" }, `${sayi(o.asker)} bölük`, o.tavan ? ` / ${sayi(o.tavan)}` : ""), o.tavan ? olcek(o.asker, { enCok: o.tavan, ton: "notr" }) : null, h("p", { class: "v2-panel-ozet-alt" }, [o.konumAd ? `Ordu ${o.konumAd} ilinde` : "Ordunun durduğu bir il yok", o.ucretli ? `${o.ucretli} bölüğü ücretli` : null, o.bezginlik ? `bezginlik ${sayi(o.bezginlik)}` : null].filter(Boolean).join(" · "))),
      ),
      engelNotu(),
      o.hukumdar && o.duruslar.length
        ? bolum(
            "Ordunun duruşu",
            h(
              "div",
              { class: "v2-durus", role: "group", "aria-label": "Ordunun duruşu" },
              o.duruslar.map((x) => {
                const e = duruslar.find((y) => y.ham.deger === x.id);
                const secili = o.durus === x.id;
                const dgm = h("button", { type: "button", class: "v2-durus-dugme", "aria-pressed": String(secili), disabled: !e && !secili, "data-is": e ? "eylem" : null, "data-tip": e ? "durus" : null, onclick: () => e && A.oyna(e.ham) }, x.ad);
                return x.aciklama ? ipucu(dgm, () => [h("strong", { class: "v2-ipucu-baslik" }, x.ad), h("p", {}, x.aciklama)]) : dgm;
              }),
            ),
            h("p", { class: "v2-panel-ozet-alt" }, "Düşman komşu iline yürüdüğünde ordunun ne yapacağını belirler."),
          )
        : null,
      o.yuruyus ? h("div", { class: "v2-uyari-kutu" }, boyaliIkon("harita", { boy: 1.75 }), h("p", {}, `Ordu ${o.yuruyus.hedefAd} ${o.yuruyus.tip === "sefer" ? "üzerine yürüyor" : "iline gidiyor"}: ${o.yuruyus.kalanGun} gün sonra varır.`), yol.map((e) => is(e, { metin: "Emri geri al", sinif: "v2-is-kucuk", simge: null }))) : null,
      !o.orduHakki && !o.yuruyus && !A.ustCubuk().bekleyen ? h("p", { class: "v2-panel-not" }, "Ordu bu mevsim yürüdü; yeni emir gelecek mevsim verilir.") : null,
      seferler.length ? bolum(`Sefer açılabilecek iller (${seferler.length})`, h("ul", { class: "v2-pano" }, seferler)) : null,
      digerOrdu.length ? bolum("Hücum ve akın", digerOrdu.map((e) => is(e))) : null,
      intikal.length ? bolum("Orduyu yürüt", h("div", { class: "v2-is-dizi" }, intikal.map((e) => is(e, { metin: `${A.ilBilgisi(e.ham.hedef)?.ad?.split(" ve ")[0] ?? e.metin}${o.gun("intikal", e.ham.hedef) ? ` · ${o.gun("intikal", e.ham.hedef)} gün` : ""}`, sinif: "v2-is-kucuk" })))) : null,
      o.kusatmalar.length ? bolum("Kuşatmalar", h("ul", { class: "v2-satirlar" }, o.kusatmalar.map((k) => h("li", {}, h("div", { class: "v2-satir-ust" }, h("strong", {}, k.bolgeAd), h("span", { class: ["v2-cip", k.benim ? "v2-cip-iyi" : "v2-cip-kotu"] }, k.benim ? "sen kuşatıyorsun" : `kuşatan: ${k.kimAd}`)), h("div", { class: "v2-olcek-satir" }, h("span", { class: "sayi" }, `%${k.yuzde}`), olcek(k.yuzde, { ton: k.benim ? "iyi" : "kotu" })))))) : null,
      bolum("Asker topla", tip("asker", "ucretli", "taraftar").map((e) => is(e, { metin: e.tip === "asker" && o.askerKotasi ? `Asker yaz (+${o.askerKotasi} bölük)` : e.metin }))),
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
        "Komşu saraylar ve beylikler",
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
                h("div", { class: "v2-satir-ust" }, kisiDugmesi(x.id, x.ad), x.ahit ? h("span", { class: "v2-cip v2-cip-iyi" }, "ahitli") : null),
                h("p", { class: "v2-panel-ozet-alt" }, x.tarafAd ? (x.benden ? "Senden yana" : `${x.tarafAd} yanında`) : "Tarafsız", x.konuklar.length ? ` · konuğu: ${x.konuklar.join(", ")}` : ""),
                h("div", { class: "v2-olcek-satir" }, h("span", { class: "sayi" }, `Yakınlık ${x.sadakat}`), olcek(x.sadakat, { ton: sadakatTonu(x.sadakat) })),
                elci.length ? h("div", { class: "v2-is-dizi" }, elci.map((e) => is(e, { metin: buyukHarf(kisaMetin(e)), sinif: "v2-is-kucuk" }))) : null,
              ),
            );
          }),
        ),
      ),
      h("p", { class: "v2-panel-not" }, "Kardeşlerle ahit Aile panelinden önerilir."),
    ];
  }

  // ------------------------------------------------------------------------------------------- Entrika
  function entrika() {
    const L = A.eylemListesi();
    const x = A.entrika();
    const tip = (...t) => L.filter((e) => t.includes(e.tip));
    const yeni = tip("tertip");
    const hedefler = [...new Set(yeni.map((e) => e.ham.hedef))];
    return [
      engelNotu(),
      bolum(
        "Tedbir",
        h("p", {}, x.tedbir ? "Tedbir alındı: muhafızlar artırıldı, saray taranıyor." : "Tedbir alınmadı. Suikast ve casusa karşı saray açık."),
        tip("tedbir").map((e) => is(e)),
      ),
      bolum(
        `Kurulan tertipler (${x.tertipler.length})`,
        x.tertipler.length
          ? h("ul", { class: "v2-satirlar" }, x.tertipler.map((t) => h("li", {}, h("div", { class: "v2-satir-ust" }, h("span", {}, t.metin), h("span", { class: ["v2-cip", t.hazir ? "v2-cip-iyi" : ""] }, t.hazir ? "hazır" : `%${t.guc}`)), olcek(t.guc, { ton: t.hazir ? "iyi" : "notr" }))))
          : h("p", { class: "v2-panel-not" }, "Kurulmuş tertip yok."),
        tip("tertipUygula", "tertipBirak").map((e) => is(e)),
      ),
      x.raporlar.length ? bolum("Casus raporları", h("ul", { class: "v2-satirlar" }, x.raporlar.map((r) => h("li", {}, boyaliIkon("casus", { boy: 1.5 }), h("span", {}, r.kim ? `${r.kim}: ${r.metin}` : r.metin))))) : null,
      hedefler.length
        ? bolum(
            "Yeni tertip",
            hedefler.map((q) => {
              const l = yeni.filter((e) => e.ham.hedef === q);
              const ad = A.kardesler().find((k) => k.id === q)?.ad ?? A.kisi(q)?.ad ?? q;
              return grup(`tertip-${q}`, ad, `${l.length} tertip`, h("div", { class: "v2-is-dizi" }, l.map((e) => is(e, { metin: buyukHarf(kisaMetin(e)), sinif: "v2-is-kucuk" }))), false);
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
      h("tbody", {}, d.kalemler.map((k) => h("tr", {}, h("th", { scope: "row" }, k.ad), h("td", { class: "sayi" }, k.carpan !== undefined ? `×${sayi(k.carpan)}` : isaretli(k.deger)))), h("tr", { class: "v2-dokum-toplam" }, h("th", { scope: "row" }, "Toplam"), h("td", { class: "sayi" }, sayi(d.toplam)))),
    );
  }

  function defter() {
    const u = A.ustCubuk();
    const d = A.hazineDokumu();
    const x = A.defter();
    return [
      banner("hazine"),
      h("div", { class: "v2-divan-gucu" }, boyaliIkon("hazine", { boy: 2.25 }), h("div", {}, h("strong", { class: "sayi" }, `${sayi(u.hazine.akce)} akçe`), h("p", { class: ["v2-panel-ozet-alt", "sayi", u.hazine.net < 0 ? "etki-eksi" : "etki-arti"] }, `Mevsimlik net ${isaretli(u.hazine.net)} akçe`))),
      bolum("Hazine", dokum("Gelir (mevsimlik)", d.gelir), dokum("Gider (mevsimlik)", d.gider)),
      bolum(
        "Meşruiyet",
        h(
          "ul",
          { class: "v2-satirlar" },
          u.mesruiyet.map((mm) => {
            const son = A.mesruiyetDokumu(mm.id)?.[0];
            return h("li", {}, h("div", { class: "v2-satir-ust" }, h("strong", {}, mm.ad), h("span", { class: "v2-cip sayi" }, `${sayi(mm.deger)}/100`)), olcek(mm.deger, { ton: sadakatTonu(mm.deger) }), son ? h("p", { class: "v2-panel-ozet-alt" }, `Son değişim: ${isaretli(son.n)} ${son.neden}`) : null);
          }),
        ),
      ),
      etkenBolumu(x),
      x.sozler
        ? bolum(
            "Verdiğin sözler",
            h("p", { class: "v2-panel-ozet-alt" }, `Tutulan ${x.sozler.tutulan} · bozulan ${x.sozler.bozulan}`),
            x.sozler.aciklar.length ? h("ul", { class: "v2-satirlar" }, x.sozler.aciklar.map((s) => h("li", {}, h("strong", {}, s.kimeAd), " ", s.metin, s.kalan !== null ? h("span", { class: "v2-cip sayi" }, `${s.kalan} mevsim`) : null))) : h("p", { class: "v2-panel-not" }, "Açık sözün yok."),
          )
        : null,
      h("div", { class: "v2-is-dizi" }, h("button", { type: "button", class: "dgm", onclick: () => B.pencere("vakayiname") }, boyaliIkon("sair", { boy: 1.5 }), "Vakayinameyi aç")),
    ];
  }

  return { divan, iller, saray, aile, ordu, diplomasi, entrika, defter, is, banner, olcek, cip, sadakatTonu };
}
