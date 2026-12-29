// FETRET arayüz v2: başlangıç akışı (05-ui-kilavuzu §6; K-142): açılış → şehzade seçimi → oyun.
// 1. adım, açılış: kapak resmi bütün ekrandır; oyunun adı gökyüzünde, menü resmin koyu ön yamacındadır. Kayıt varsa en
//    üstte "Kaldığın yerden sürdür" durur, altında iki senaryo. Senaryonun adı ve sade açıklaması motordan (veri.senaryo),
//    saray dilindeki imalı cümlesi sözlükten gelir.
// 2. adım, şehzade: dört portre yan yana bir radyo grubudur (oklar seçimi değiştirir); seçilen aydınlanır ve genişler.
//    Altındaki masada seçilenin yolu, özellikleri, tarih özeti, dördünün başlangıç illerini gösteren küçük harita ve oyun
//    ayarları (Tarihi Akış, zorluk, oyun kodu) durur. Başlangıç sayıları seçilen senaryonundur. Tarihî senaryoda portrede
//    motorun ölçtüğü zorluk rozeti, Alternatif tarihte ayarlarda zorluk seçimi çıkar.
// Bütün metinler veriden gelir; boş metin çizilmez (yer tutucu yoktur).

import { h, kimlik, sayi, yuzde } from "./dom.js";
import { ikon, sancak } from "../../tasarim/ikon.js";
import { portreCercevesi, portreResmi } from "./portre.js";
import { getirAlani } from "./kayit-tasi.js";
import { kisaAd, m } from "./metin.js";
import { dilSecici } from "./dil-secici.js";
import { baslangicHaritasiKur } from "./baslangic-haritasi.js";
import { canliKapakKur } from "./canli-kapak.js";

const KAPAK_KOK = new URL("../../varlik/kapak/", import.meta.url).href;

/**
 * Seçim ekranını kurar. `basla(ayar)` oyunu başlatır; hata dönerse ekranda gösterilir. `yukle(yuva)` kayıtlı oyunu
 * açar ("otomatik", "onceki" ya da yuva numarası), `getir(metin)` başka cihazdan gelen kaydı.
 */
export function secimEkraniKur(A, { basla, yukle = null, getir = null, onceki = null, dilDegistir = null } = {}) {
  const sehzadeler = A.sehzadeler();
  const S = A.senaryolar();
  const once = A.senaryoSecimi(onceki);
  const secili = {
    senaryo: S.liste.some((x) => x.id === once.senaryo) ? once.senaryo : null,
    sehzade: onceki?.sehzade ?? (sehzadeler.some((s) => s.id === "mehmed") ? "mehmed" : sehzadeler[0].id),
    seviye: S.zorluklar.some((z) => z.id === once.seviye) ? once.seviye : S.varsayilanZorluk,
    akis: once.akis,
    tohum: onceki?.tohum ?? A.rastgeleTohum(),
  };
  const senaryosu = () => S.liste.find((s) => s.id === secili.senaryo) ?? null;
  const dolu = (l) => l.filter(Boolean);

  // ================================================================== 1. adım: açılış
  const acilisBasligi = h("h1", { class: "v2-acilis-baslik", tabindex: "-1" }, m("menu.yeni"));
  const senaryoKartlari = {};
  function senaryoKarti(x) {
    const [adId, imaId, aciklamaId] = [kimlik("senaryo-ad"), kimlik("senaryo-ima"), kimlik("senaryo-aciklama")];
    const el = h(
      "button",
      {
        type: "button",
        class: "v2-senaryo",
        "data-is": `senaryo-${x.id}`,
        "data-senaryo": x.id,
        "aria-labelledby": adId,
        "aria-describedby": dolu([x.ima && imaId, x.aciklama && aciklamaId]).join(" ") || null,
        onclick: () => senaryoSec(x.id),
      },
      h("span", { class: "v2-senaryo-ad", id: adId }, x.ad),
      x.ima ? h("span", { class: "v2-senaryo-ima", id: imaId }, x.ima) : null,
      x.aciklama ? h("span", { class: "v2-senaryo-aciklama", id: aciklamaId }, x.aciklama) : null,
    );
    senaryoKartlari[x.id] = el;
    return el;
  }

  // Kayıtlı oyunlar: en yeni otomatik kayıt büyük "sürdür" düğmesidir, öbürleri altında kapalı listededir. Kayıt yoksa
  // bölüm çizilmez.
  function kayitBolumu() {
    if (!yukle || !A.kayitVar) return null;
    const otomatik = A.otomatikKayit();
    const oncekiOyun = A.oncekiKayit?.() ?? null;
    const oteki = dolu([
      otomatik && oncekiOyun ? { anahtar: "onceki", ad: m("secim.onceki"), y: oncekiOyun } : null,
      ...A.kayitlar()
        .filter((y) => y.dolu)
        .map((y) => ({ anahtar: y.yuva, ad: m("secim.yuva", { n: y.yuva }), y })),
    ]);
    const ilk = otomatik ? { anahtar: "otomatik", y: otomatik } : oncekiOyun ? { anahtar: "onceki", y: oncekiOyun } : null;
    if (!ilk && !oteki.length) return null;
    const hata = h("p", { class: "v2-hata", role: "alert", hidden: true });
    const ac = (anahtar) => () => {
      const r = yukle(anahtar);
      if (r && !r.tamam) {
        hata.textContent = r.hata;
        hata.hidden = false;
      }
    };
    const portre = (y) => (y.sehzade ? portreCercevesi(y.sehzade, { boy: "hud", ad: y.sehzadeAd ?? "" }) : null);
    const kunye = (y) => h("span", { class: "v2-kayit-kunye" }, dolu([y.sehzadeAd, y.zaman, y.bitti ? m("secim.kayitBitti") : null]).map((x) => h("span", {}, x)));
    const satir = ({ anahtar, ad, y }) =>
      h("li", { "data-yuva": anahtar }, h("button", { type: "button", class: "v2-kayit-satir", "data-is": "kayit-yukle", onclick: ac(anahtar) }, portre(y), h("span", { class: "v2-kayit-yazi" }, h("strong", {}, ad), kunye(y)), h("span", { class: "v2-kayit-eylem" }, m("secim.yukle"))));
    return h(
      "section",
      { class: "v2-secim-kayitlar", "data-is": "secim-kayitlar", "aria-label": m("secim.kayitlar") },
      ilk ? h("div", { "data-yuva": ilk.anahtar }, h("button", { type: "button", class: "v2-surdur", "data-is": "kayit-yukle", onclick: ac(ilk.anahtar) }, portre(ilk.y), h("span", { class: "v2-kayit-yazi" }, h("strong", {}, m("secim.surdur")), kunye(ilk.y)), ikon("ileri"))) : null,
      oteki.length ? h("details", { class: "v2-acilir", "data-is": "oteki-kayitlar", open: !ilk }, h("summary", {}, m(ilk ? "secim.otekiKayitlar" : "secim.kayitlar"), h("span", { class: "v2-acilir-sayi" }, sayi(oteki.length))), h("ul", { class: "v2-kayit-liste" }, oteki.map(satir))) : null,
      hata,
    );
  }

  /** Yeni cihazda kayıt yoktur: başka cihazda başlayan oyun buradan, kodla ya da dosyayla açılır. Kapalı başlar. */
  const getirBolumu = getir ? h("details", { class: "v2-acilir v2-secim-getir", "data-is": "secim-getir" }, h("summary", {}, m("tasi.getirBaslik")), getirAlani({ ac: getir })) : null;

  const senaryoAdimi = h("section", { class: "v2-acilis", "data-is": "senaryo-adim", "aria-label": m("secim.senaryolar") }, kayitBolumu(), acilisBasligi, h("div", { class: "v2-senaryolar" }, S.liste.map(senaryoKarti)), getirBolumu);
  // Üstünde durulan ya da odaklanan senaryo resmin ışığını değiştirir: Alternatif tarihte gün batımı şafağa döner.
  const bak = (id) => {
    kok.dataset.bakilan = id ?? "";
    canli.safak(id === "alternatif");
  };
  for (const olay of ["pointerover", "focusin"]) senaryoAdimi.addEventListener(olay, (e) => bak(e.target.closest?.(".v2-senaryo")?.dataset.senaryo));
  senaryoAdimi.addEventListener("pointerleave", () => bak(null));

  // ================================================================== 2. adım: şehzade
  const sehzadeBasligi = h("h1", { class: "v2-secim-baslik", id: kimlik("secim-baslik"), tabindex: "-1" }, m("secim.baslik"));
  const hataEl = h("p", { class: "v2-hata", role: "alert", hidden: true });
  const baslaDugmesi = h("button", { type: "button", class: "dgm dgm-birincil v2-basla", "data-is": "basla", onclick: baslat });
  const kartlar = {};

  /** Senaryodaki başlangıcı: yeri (merkez, sığındığı saray ya da topraksız) ve sayıları. */
  const yerYazisi = (b) => (b.ilSayisi > 0 ? (b.konumAd ?? b.iller[0]) : b.emanet && b.sarayAd ? m("durum.emanetSaray", { saray: b.sarayAd }) : b.sarayAd ? m("secim.saray", { saray: b.sarayAd }) : m("secim.topraksiz"));
  const sayilar = (b) =>
    dolu([
      h("li", {}, ikon(b.ilSayisi > 0 ? "kale-2" : "surgun"), h("span", {}, b.ilSayisi > 0 ? m("secim.il", { n: b.ilSayisi }) : m("secim.topraksiz"))),
      b.asker !== null ? h("li", {}, ikon("asker"), h("span", {}, m("secim.asker", { n: sayi(b.asker) }))) : null,
      b.akce !== null ? h("li", {}, ikon("hazine"), h("span", {}, m("secim.akce", { n: sayi(b.akce) }))) : null,
    ]);

  /** Tarihî senaryodaki zorluk rozeti: dört basamaklı gösterge (biçim) + yazı. Rozet yoksa hiçbir şey çizilmez. */
  const zorlukRozeti = (z) =>
    z
      ? h(
          "span",
          { class: "v2-kart-zorluk", "data-seviye": z.id },
          h(
            "span",
            { class: "v2-pipler", "aria-hidden": "true" },
            Array.from({ length: z.enCok }, (_, i) => h("span", { class: ["v2-pip", i < z.sira ? "v2-pip-dolu" : null] })),
          ),
          h("span", {}, m("secim.zorlukRozet", { ad: z.ad })),
        )
      : null;

  function kart(s) {
    const [adId, kunyeId] = [kimlik("kart-ad"), kimlik("kart-kunye")];
    const rozet = h("span", { class: "v2-kart-rozet", "data-is": `rozet-${s.id}` });
    // Saray dilindeki tanıtım tarihteki başlangıcı anlatır ("Ne iliniz var ne ordunuz"); Alternatif tarihte gizlenir.
    const tanitim = s.tanitim ? h("span", { class: "v2-kart-tanitim" }, s.tanitim) : null;
    const el = h(
      "button",
      { type: "button", class: "v2-kart", role: "radio", "aria-checked": "false", "aria-labelledby": adId, "aria-describedby": kunyeId, "data-is": `sec-${s.id}`, "data-sehzade": s.id, onclick: () => sec(s.id, true) },
      h("span", { class: "v2-kart-gorsel" }, portreResmi(s.id, { boy: "kart", ad: "" })),
      h("span", { class: ["v2-kart-serit", `desen-${s.id}`], "aria-hidden": "true" }),
      h(
        "span",
        { class: "v2-kart-kunye" },
        h("span", { class: "v2-kart-sancak", "aria-hidden": "true" }, sancak(s.id)),
        h("span", { class: "v2-kart-ad", id: adId }, s.ad),
        h("span", { class: "v2-kart-kisa", "aria-hidden": "true" }, kisaAd(s.ad)),
        h("span", { class: "v2-kart-bilgi", id: kunyeId }, tanitim, rozet),
      ),
    );
    // Seçilenin masadaki yazısı: yeri ve sayıları, senaryodaki yolu, özellikleri, tarih özeti.
    const baslangic = h("ul", { class: "v2-ayrinti-sayilar", "aria-label": m("secim.baslangic") });
    const yer = h("p", { class: "v2-ayrinti-yer" });
    const zorlugu = h("p", { class: "v2-ayrinti-zorluk", hidden: true });
    const yol = h("p", { class: "v2-ayrinti-yol", "data-is": `senaryo-ozet-${s.id}`, hidden: true });
    const oran = h("p", { class: "v2-ayrinti-oran", hidden: true });
    const gecmis = h("div", { class: "v2-ayrinti-tarih", hidden: true }, S.sehzade[s.id]?.tarihOzeti ? h("div", {}, h("h3", {}, m("secim.ozet")), h("p", {}, S.sehzade[s.id].tarihOzeti)) : null, oran);
    const ayrinti = h(
      "div",
      { class: "v2-ayrinti", "data-ayrinti": s.id, hidden: true },
      h(
        "div",
        { class: "v2-ayrinti-kunye" },
        h("div", { class: "v2-ayrinti-ust" }, h("h2", {}, s.ad), yer, zorlugu),
        baslangic,
        yol,
        s.ozellikler.length ? h("dl", { class: "v2-ayrinti-ozellikler", "aria-label": m("secim.ozellikler") }, s.ozellikler.slice(0, 3).map((o) => h("div", {}, h("dt", {}, o.ad), o.aciklama ? h("dd", {}, o.aciklama) : null))) : null,
      ),
      gecmis,
    );
    kartlar[s.id] = { el, ad: s.ad, rozet, zorlugu, ayrinti, baslangic, yer, yol, oran, gecmis, tanitim, senaryo: S.sehzade[s.id]?.senaryo ?? {}, tarihi: s.baslangic, seviye: null };
    return el;
  }

  const sira = sehzadeler.map((s) => s.id);
  // Kartlar bir radyo grubu: oklar seçimi değiştirir (WAI-ARIA radio group).
  const grup = h("div", { class: "v2-kartlar", role: "radiogroup", "aria-labelledby": sehzadeBasligi.id }, sehzadeler.map(kart));
  grup.addEventListener("keydown", (e) => {
    const ileri = e.key === "ArrowRight" || e.key === "ArrowDown";
    const geri = e.key === "ArrowLeft" || e.key === "ArrowUp";
    if (!ileri && !geri) return;
    e.preventDefault();
    sec(sira[(sira.indexOf(secili.sehzade) + (ileri ? 1 : sira.length - 1)) % sira.length], true);
  });
  const ayrintilar = h("div", { class: "v2-ayrintilar", "aria-live": "polite" }, sira.map((id) => kartlar[id].ayrinti));
  const harita = baslangicHaritasiKur(A.secimHaritasi?.(), sira);

  const baslangici = (id) => kartlar[id].senaryo[secili.senaryo]?.baslangic ?? kartlar[id].tarihi;
  function haritayiYansit() {
    const b = baslangici(secili.sehzade);
    harita.goster(Object.fromEntries(sira.map((id) => [id, baslangici(id)])), secili.sehzade, `${kartlar[secili.sehzade].ad}: ${b.iller.length ? b.iller.join(", ") : yerYazisi(b)}`);
  }

  function sec(id, odakla) {
    secili.sehzade = id;
    for (const [k, v] of Object.entries(kartlar)) {
      v.el.setAttribute("aria-checked", String(k === id));
      v.el.tabIndex = k === id ? 0 : -1;
      v.ayrinti.hidden = k !== id;
    }
    baslaDugmesi.textContent = m("secim.basla", { ad: kartlar[id].ad });
    haritayiYansit();
    if (odakla) kartlar[id].el.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------------ oyun ayarları: Tarihi Akış, zorluk, oyun kodu
  /** Bölümlü düğme görünümünde bir radyo grubu (oklar ve Tab yerlidir). */
  function segment(baslik, is, sinif, sec) {
    const ad = kimlik(is);
    const aciklama = h("p", { class: "v2-ayar-aciklama", id: kimlik(`${is}-aciklama`), "aria-live": "polite" });
    const secenekler = h("div", { class: "v2-segment" });
    const el = h("fieldset", { class: ["v2-ayar", sinif], "data-is": `${is}-secimi`, hidden: true }, h("legend", {}, baslik), secenekler, aciklama);
    const doldur = (liste, etkin) =>
      secenekler.replaceChildren(
        ...liste.map((x) =>
          h(
            "label",
            { class: "v2-segment-secenek" },
            h("input", { type: "radio", name: ad, value: x.id, checked: x.id === etkin, "aria-describedby": aciklama.id, "data-is": `${is === "zorluk" ? "seviye" : is}-${x.id}`, onchange: () => sec(x.id) }),
            h("span", {}, x.ad),
          ),
        ),
      );
    return { el, aciklama, doldur };
  }
  // Zorluk (Alternatif tarih): cümlesi motor sözlüğünden gelir; kardeşlerin ne kadar erken ve hangi üstünlükle yürüdüğünü söyler.
  const zorluk = segment(m("secim.zorluk"), "zorluk", "v2-zorluk-secimi", seviyeSec);
  function seviyeSec(id) {
    secili.seviye = id;
    zorluk.aciklama.textContent = S.zorluklar.find((z) => z.id === id)?.aciklama ?? "";
  }
  zorluk.doldur(S.zorluklar, secili.seviye);
  seviyeSec(secili.seviye);
  // Tarihi Akış (Sıkı / Esnek): senaryonun birden çok akışı varsa çıkar.
  const akis = segment(m("secim.akis"), "akis", "v2-akis-secimi", akisSec);
  function akisSec(id) {
    secili.akis = id;
    akis.aciklama.textContent = senaryosu()?.akislar.find((a) => a.id === id)?.aciklama ?? "";
  }
  function akislariKur(x) {
    if (!x?.akislar.some((a) => a.id === secili.akis)) secili.akis = x?.varsayilanAkis ?? null;
    akis.el.hidden = !x || x.akislar.length < 2;
    akis.doldur(x?.akislar ?? [], secili.akis);
    if (x) akisSec(secili.akis);
  }

  const kodAciklama = h("p", { class: "v2-ayar-aciklama", id: kimlik("kod-aciklama") }, m("secim.kodIpucu"));
  const kodGirdi = h("input", { type: "text", id: kimlik("kod"), class: "v2-kod", value: secili.tohum, maxlength: 24, spellcheck: "false", autocomplete: "off", "aria-describedby": kodAciklama.id, oninput: (e) => (secili.tohum = e.target.value.trim()) });
  const kodAyari = h(
    "div",
    { class: "v2-ayar v2-kod-ayari" },
    h("label", { class: "v2-ayar-baslik", for: kodGirdi.id }, m("secim.kod")),
    h("div", { class: "v2-kod-satir" }, kodGirdi, h("button", { type: "button", class: "dgm", onclick: () => ((secili.tohum = A.rastgeleTohum()), (kodGirdi.value = secili.tohum)) }, m("secim.kodYenile"))),
    kodAciklama,
  );

  const senaryoCipi = h("span", { class: "v2-secim-senaryo", "data-is": "secili-senaryo" });
  const geriDugmesi = h("button", { type: "button", class: "dgm v2-geri", "data-is": "secim-geri", "aria-label": m("secim.geri"), onclick: () => adimaGec("senaryo", { odak: senaryoKartlari[secili.senaryo] }) }, ikon("geri"), senaryoCipi);
  const sehzadeAdimi = h(
    "section",
    { class: "v2-sehzade", "data-is": "sehzade-adim", hidden: true },
    grup,
    h("div", { class: "v2-masa" }, ayrintilar, h("div", { class: "v2-masa-harita" }, harita.kok, h("p", { class: "v2-ayar-aciklama" }, m("secim.hayaliNot"))), h("section", { class: "v2-secim-ayarlar", "aria-label": m("secim.ayarlar") }, zorluk.el, h("details", { class: "v2-acilir v2-gelismis", "data-is": "gelismis-ayarlar" }, h("summary", {}, m("secim.gelismis")), akis.el, kodAyari), hataEl), baslaDugmesi),
  );

  // ================================================================== ortak çerçeve
  // Kapak resmi süstür (alt boş); gelmeden ve gelmezse gün batımı tonlarında yer tutucu görünür, ad yine okunur.
  const kapakResim = h("img", {
    class: "v2-secim-kapak-resim",
    src: `${KAPAK_KOK}kapak~sm.webp`,
    srcset: `${KAPAK_KOK}kapak~sm.webp 800w, ${KAPAK_KOK}kapak.webp 1600w`,
    sizes: "max(100vw, 178vh)",
    width: 1600,
    height: 900,
    alt: "",
    decoding: "async",
    fetchpriority: "high",
    draggable: "false",
  });
  const canli = canliKapakKur(kapakResim, { zorla: new URLSearchParams(location.search).get("canli") === "1" });
  const kapak = h("div", { class: "v2-secim-kapak", "data-is": "kapak", "aria-hidden": "true" }, kapakResim, h("span", { class: "v2-kapak-safak" }), canli.kok, h("span", { class: "v2-kapak-perde" }));
  kapakResim.addEventListener("error", () => kapak.classList.add("v2-secim-kapak-yok"), { once: true });

  const [adYazisi, yillar] = [m("uygulama.ad").split(" ")[0], m("uygulama.ad").split(" ").slice(1).join(" ")];
  const kok = h(
    "main",
    { class: "v2-secim", "data-is": "secim" },
    kapak,
    h(
      "header",
      { class: "v2-secim-ust" },
      h("div", { class: "v2-secim-ad" }, h("p", { class: "v2-secim-oyun" }, h("span", { class: "v2-logo" }, h("span", { class: "v2-gizli" }, adYazisi)), " ", h("span", { class: "v2-logo-yil" }, yillar)), h("p", { class: "v2-secim-slogan" }, m("secim.slogan"))),
      geriDugmesi,
      sehzadeBasligi,
      dilDegistir ? dilSecici({ sec: dilDegistir, sinif: "v2-secim-dil" }) : null,
    ),
    senaryoAdimi,
    sehzadeAdimi,
  );

  /** Seçilen senaryoyu 2. adıma yansıtır: başlangıç sayıları ve harita; Tarihî'de rozet ve tarih özeti, Alternatif'te zorluk seçimi. */
  function senaryoyuYansit() {
    const x = senaryosu();
    const tarihi = !x?.zorlukSecilir;
    senaryoCipi.textContent = x?.ad ?? m("secim.geri");
    for (const [id, v] of Object.entries(kartlar)) {
      const t = x ? v.senaryo[x.id] : null;
      const b = baslangici(id);
      const z = tarihi ? (t?.zorluk ?? null) : null;
      v.seviye = z?.id ?? null;
      // Rozet geniş ekranda her portrede (karşılaştırmak için), telefonda yalnız seçilenin bilgisinde görünür.
      for (const yeri of [v.rozet, v.zorlugu]) {
        yeri.replaceChildren(...dolu([zorlukRozeti(z)]));
        yeri.hidden = !z;
      }
      v.yer.textContent = yerYazisi(b);
      v.baslangic.replaceChildren(...sayilar(b));
      v.yol.textContent = t?.ozet ?? "";
      v.yol.hidden = !t?.ozet;
      v.oran.hidden = !z || z.oran === null;
      if (!v.oran.hidden) v.oran.textContent = z.oyun ? m("secim.zaferOrani", { oran: yuzde(z.oran), oyun: sayi(z.oyun) }) : m("secim.zaferOraniSayisiz", { oran: yuzde(z.oran) });
      v.gecmis.hidden = !tarihi;
      if (v.tanitim) v.tanitim.hidden = !tarihi;
    }
    akislariKur(x);
    zorluk.el.hidden = tarihi || !S.zorluklar.length;
    kok.dataset.senaryo = secili.senaryo ?? "";
    haritayiYansit();
  }

  function senaryoSec(id) {
    secili.senaryo = id;
    hataEl.hidden = true;
    senaryoyuYansit();
    adimaGec("sehzade");
  }

  /** Adım değiştirir; odak yeni adımın başlığına (ya da verilen öğeye) konur. */
  function adimaGec(adim, { odak } = {}) {
    const ilk = adim === "senaryo";
    senaryoAdimi.hidden = !ilk;
    sehzadeAdimi.hidden = ilk;
    geriDugmesi.hidden = ilk;
    sehzadeBasligi.hidden = ilk;
    kok.dataset.adim = adim;
    canli.calis(ilk);
    if (odak === null) return;
    window.scrollTo(0, 0);
    (odak ?? (ilk ? acilisBasligi : sehzadeBasligi)).focus();
  }

  function baslat() {
    const seviye = senaryosu()?.zorlukSecilir ? secili.seviye : kartlar[secili.sehzade].seviye;
    const r = basla({ senaryo: secili.senaryo, akis: secili.akis, seviye, sehzade: secili.sehzade, tohum: secili.tohum || A.rastgeleTohum() });
    if (r && !r.tamam) {
      hataEl.textContent = r.hata;
      hataEl.hidden = false;
    }
  }

  senaryoyuYansit();
  sec(secili.sehzade, false);
  adimaGec("senaryo", { odak: null });
  return { kok, secili, birak: canli.birak };
}
