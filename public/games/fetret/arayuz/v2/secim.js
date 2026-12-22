// FETRET arayüz v2: başlangıç akışı (05-ui-kilavuzu §6 "Şehzade seçim ekranı"): Senaryo seç → Şehzade seç → Başla.
// 1. adım: iki büyük senaryo kartı (Tarihî Senaryo, Alternatif Tarih). Adı ve sade açıklaması motorun senaryosundan
//    (veri.senaryo), saray dilindeki imalı cümlesi senaryo.json'dan gelir.
// 2. adım: dört büyük portre kartı: portre, ad, zorluk rozeti, senaryodaki kısa özet, başlangıç yeri, özellikler, saray
//    dilinde tanıtım, tarih özeti, "Seç". Tarihî senaryoda rozet motorun ölçtüğü zafer oranından gelir ve tarih özeti
//    gösterilir; Alternatif tarihte rozet yoktur, başlat düğmesinin üstünde zorluk seçimi (Kolay / Orta / Zor) çıkar.
//    Senaryonun birden çok Tarihi Akış'ı varsa (Sıkı / Esnek) ayarlarda akış seçimi çıkar. Geri düğmesi 1. adıma döner.
//    Boş metin çizilmez: yer tutucu yoktur.
// Kart düzeni özgündür: üstte boyalı portre ve şehzadenin renk + desen şeridi, köşede sancağı, altında künye.
// Bütün metinler veriden gelir (veri.senaryo, veri.sehzade, veri.ozellik, veri.bolge, veri.zorluk, senaryo.json); kabuk yalnız etiket yazar.

import { h, kimlik, sayi, yuzde } from "./dom.js";
import { ikon, sancak } from "../../tasarim/ikon.js";
import { boyaliIkon } from "../../tasarim/boyali-ikon.js";
import { ipucu } from "./ipucu.js";
import { portreCercevesi } from "./portre.js";
import { getirAlani } from "./kayit-tasi.js";
import { m } from "./metin.js";
import { dilSecici } from "./dil-secici.js";

const KAPAK_KOK = new URL("../../varlik/kapak/", import.meta.url).href;
/** Şehzade kartındaki başlangıç satırının boyalı simgeleri (rem; küçük boy takımdan çizilir). */
const BASLANGIC_SIMGE_BOYU = 1.25;

/**
 * Seçim ekranını kurar. `basla(ayar)` oyunu başlatır; hata dönerse ekranda gösterilir. `yukle(yuva)` kayıtlı oyunu
 * açar ("otomatik" ya da yuva numarası), `getir(metin)` başka cihazdan gelen kaydı: verilirse ve kayıt varsa 1. adımın üstünde "Kayıtlı oyunlar" çıkar.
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

  const kartlar = {};
  const baslikId = kimlik("secim-baslik");
  const baslik = h("h1", { id: baslikId, tabindex: "-1" });
  const adimYazi = h("p", { class: "v2-secim-adim" });
  const hataEl = h("p", { class: "v2-hata", role: "alert", hidden: true });
  const baslaDugmesi = h("button", { type: "button", class: "dgm dgm-birincil v2-basla", "data-is": "basla", onclick: baslat });

  // ------------------------------------------------------------------ 1. adım: senaryo
  const senaryoKartlari = {};
  function senaryoKarti(x) {
    const adId = kimlik("senaryo-ad");
    const imaId = kimlik("senaryo-ima");
    const aciklamaId = kimlik("senaryo-aciklama");
    const tanim = [x.ima ? imaId : null, x.aciklama ? aciklamaId : null].filter(Boolean).join(" ") || null;
    const el = h(
      "button",
      { type: "button", class: "v2-senaryo", "data-is": `senaryo-${x.id}`, "data-senaryo": x.id, "aria-labelledby": adId, "aria-describedby": tanim, onclick: () => senaryoSec(x.id) },
      h("span", { class: "v2-senaryo-simge", "aria-hidden": "true" }, ikon(x.id === "tarihi" ? "defter" : "olasilik", { sinif: "ikon-buyuk" })),
      h(
        "span",
        { class: "v2-senaryo-metin" },
        h("span", { class: "v2-senaryo-ad", id: adId }, x.ad),
        x.ima ? h("span", { class: "v2-senaryo-ima", id: imaId }, x.ima) : null,
        x.aciklama ? h("span", { class: "v2-senaryo-aciklama", id: aciklamaId }, x.aciklama) : null,
      ),
      ikon("ileri", { sinif: "v2-senaryo-ok" }),
    );
    senaryoKartlari[x.id] = el;
    return el;
  }
  // Kayıtlı oyunlar: otomatik kayıt ("kaldığın yerden sürdür") ve dolu yuvalar. Kayıt yoksa bölüm çizilmez.
  function kayitBolumu() {
    if (!yukle || !A.kayitVar) return null;
    const otomatik = A.otomatikKayit();
    const onceki = A.oncekiKayit?.() ?? null;
    const yuvalar = A.kayitlar().filter((y) => y.dolu);
    if (!otomatik && !onceki && !yuvalar.length) return null;
    const kayitBaslikId = kimlik("secim-kayit");
    const kayitHata = h("p", { class: "v2-hata", role: "alert", hidden: true });
    const satir = (anahtar, ad, y, birincil) =>
      h(
        "li",
        { class: "v2-kayit", "data-yuva": anahtar },
        y.sehzade ? portreCercevesi(y.sehzade, { boy: "hud", ad: y.sehzadeAd ?? "" }) : h("span", { class: "v2-portre v2-portre-hud v2-portre-simge", "aria-hidden": "true" }, ikon("defter")),
        h("div", { class: "v2-kayit-yazi" }, h("strong", {}, ad), h("span", { class: "v2-secim-kayit-ozet" }, [y.sehzadeAd, y.zaman, y.bitti ? m("secim.kayitBitti") : null].filter(Boolean).join(" · "))),
        h(
          "div",
          { class: "v2-kayit-dugmeler" },
          h(
            "button",
            {
              type: "button",
              class: birincil ? "dgm dgm-birincil" : "dgm",
              "data-is": "kayit-yukle",
              onclick: () => {
                const r = yukle(anahtar);
                if (r && !r.tamam) {
                  kayitHata.textContent = r.hata;
                  kayitHata.hidden = false;
                }
              },
            },
            m(birincil ? "secim.surdur" : "secim.yukle"),
          ),
        ),
      );
    return h(
      "section",
      { class: "v2-secim-kayitlar", "data-is": "secim-kayitlar", "aria-labelledby": kayitBaslikId },
      h("h2", { id: kayitBaslikId, class: "v2-secim-kayit-baslik" }, m("secim.kayitlar")),
      h("ul", { class: "v2-kayitlar" }, otomatik ? satir("otomatik", m("secim.otomatik"), otomatik, true) : null, onceki ? satir("onceki", m("secim.onceki"), onceki, !otomatik) : null, yuvalar.map((y) => satir(y.yuva, m("secim.yuva", { n: y.yuva }), y, false))),
      kayitHata,
    );
  }

  /** Yeni cihazda kayıt yoktur: başka cihazda başlayan oyun buradan, kodla ya da dosyayla açılır. Kapalı başlar. */
  function getirBolumu() {
    if (!getir) return null;
    return h("details", { class: "v2-tasi v2-secim-getir", "data-is": "secim-getir" }, h("summary", {}, m("tasi.getirBaslik")), getirAlani({ ac: getir }));
  }

  const senaryoAdimi = h("section", { class: "v2-secim-adimi", "data-is": "senaryo-adim", "aria-label": m("secim.senaryolar") }, kayitBolumu(), h("div", { class: "v2-senaryolar" }, S.liste.map(senaryoKarti)), getirBolumu());

  // ------------------------------------------------------------------ 2. adım: şehzade
  /**
   * Tarihî senaryodaki zorluk rozeti: dört basamaklı gösterge (biçim) + yazı, altında motorun ölçtüğü zafer oranı
   * (bot oyunları). Rozet yoksa hiçbir şey çizilmez.
   */
  function zorlukRozeti(z) {
    if (!z) return [];
    return [
      h(
        "p",
        { class: "v2-kart-zorluk", "data-seviye": z.id },
        h(
          "span",
          { class: "v2-pipler", "aria-hidden": "true" },
          Array.from({ length: z.enCok }, (_, i) => h("span", { class: ["v2-pip", i < z.sira ? "v2-pip-dolu" : null] })),
        ),
        h("span", {}, m("secim.zorlukRozet", { ad: z.ad })),
      ),
      z.oran !== null ? h("p", { class: "v2-kart-oran" }, z.oyun ? m("secim.zaferOrani", { oran: yuzde(z.oran), oyun: sayi(z.oyun) }) : m("secim.zaferOraniSayisiz", { oran: yuzde(z.oran) })) : null,
    ].filter(Boolean);
  }

  function kart(s) {
    const b = s.baslangic;
    const t = S.sehzade[s.id] ?? { tarihOzeti: null, senaryo: {} };
    const yer = b.ilSayisi > 0 ? (b.konumAd ?? b.iller[0]) : b.emanet && b.sarayAd ? m("durum.emanetSaray", { saray: b.sarayAd }) : b.sarayAd ? m("secim.saray", { saray: b.sarayAd }) : m("secim.topraksiz");
    const secDugmesi = h(
      "button",
      { type: "button", class: "dgm v2-kart-sec", role: "radio", "aria-checked": "false", "data-is": `sec-${s.id}`, onclick: () => sec(s.id, true) },
      h("span", { class: "v2-kart-sec-yazi" }, m("secim.sec")),
    );
    const ad = kimlik("kart-ad");
    // Rozet ve senaryodaki kısa özet seçilen senaryoya göre doldurulur (senaryoyuYansit). Tarih özeti yalnız yazılmışsa çizilir.
    const rozet = h("div", { class: "v2-kart-rozet", "data-is": `rozet-${s.id}` });
    const senaryoOzeti = h("p", { class: "v2-kart-yol", "data-is": `senaryo-ozet-${s.id}`, hidden: true });
    const ozet = t.tarihOzeti ? h("div", { class: "v2-kart-ozet" }, h("p", { class: "v2-kart-ozet-baslik" }, m("secim.ozet")), h("p", {}, t.tarihOzeti)) : h("div", { class: "v2-kart-ozet", hidden: true });
    const el = h(
      "article",
      { class: "v2-kart", "data-sehzade": s.id, "aria-labelledby": ad, style: { "--sehzade": `var(--sehzade-${s.id})`, "--sehzade-metin": `var(--sehzade-${s.id}-metin)` } },
      h(
        "div",
        { class: "v2-kart-gorsel" },
        portreCercevesi(s.id, { boy: "kart", ad: s.ad }),
        h("span", { class: "v2-kart-sancak", "aria-hidden": "true" }, sancak(s.id)),
        h("span", { class: "v2-kart-hayali" }, m("secim.hayali")),
        h("span", { class: "v2-kart-flama", "aria-hidden": "true" }, sancak(s.id)),
      ),
      h(
        "div",
        { class: "v2-kart-kunye" },
        h("h2", { class: "v2-kart-ad", id: ad }, s.ad),
        rozet,
        senaryoOzeti,
        h(
          "ul",
          { class: "v2-kart-baslangic", "aria-label": m("secim.baslangic") },
          // Oyun ekranındaki boyalı simgelerle aynı: kale (il), tuğlu miğfer (asker), kese (akçe). Sürgünün boyalı
          // simgesi yok; o çizgi simgeyle kalır.
          h("li", {}, b.ilSayisi > 0 ? boyaliIkon("kale", { boy: BASLANGIC_SIMGE_BOYU }) : ikon("surgun"), h("span", {}, yer), b.ilSayisi > 0 ? h("span", { class: "v2-kart-sayi" }, m("secim.il", { n: b.ilSayisi })) : null),
          b.asker !== null ? h("li", {}, boyaliIkon("ordu", { boy: BASLANGIC_SIMGE_BOYU }), h("span", {}, m("secim.asker", { n: sayi(b.asker) }))) : null,
          b.akce !== null ? h("li", {}, boyaliIkon("hazine", { boy: BASLANGIC_SIMGE_BOYU }), h("span", {}, m("secim.akce", { n: sayi(b.akce) }))) : null,
        ),
        s.ozellikler.length
          ? h(
              "ul",
              { class: "v2-kart-ozellikler", "aria-label": m("secim.ozellikler") },
              s.ozellikler.slice(0, 3).map((o) => h("li", {}, o.aciklama ? ipucu(h("button", { type: "button", class: "v2-ozellik" }, o.ad), o.aciklama, { tetik: "tik", etiket: o.ad }) : h("span", { class: "v2-ozellik" }, o.ad))),
            )
          : null,
        s.tanitim ? h("p", { class: "v2-kart-tanitim" }, s.tanitim) : null,
        ozet,
        secDugmesi,
      ),
    );
    el.addEventListener("click", (e) => {
      // Kartın boş yerine tıklamak da seçer (düğmeler kendi işini yapar).
      if (!e.target.closest("button")) sec(s.id, false);
    });
    kartlar[s.id] = { el, secDugmesi, ad: s.ad, rozet, senaryoOzeti, ozet, senaryo: t.senaryo ?? {}, seviye: null };
    return el;
  }

  function sec(id, odakla) {
    secili.sehzade = id;
    for (const [k, v] of Object.entries(kartlar)) {
      v.el.classList.toggle("v2-secili", k === id);
      v.secDugmesi.setAttribute("aria-checked", String(k === id));
      v.secDugmesi.tabIndex = k === id ? 0 : -1;
      const yazi = k === id ? m("secim.secili") : m("secim.sec");
      v.secDugmesi.querySelector(".v2-kart-sec-yazi").textContent = yazi;
      v.secDugmesi.setAttribute("aria-label", `${yazi}: ${v.ad}`);
    }
    baslaDugmesi.textContent = m("secim.basla", { ad: kartlar[id].ad });
    if (odakla) kartlar[id].secDugmesi.focus();
  }

  // Şehzade kartları bir radyo grubu: oklar seçimi değiştirir (WAI-ARIA radio group).
  const grup = h("div", { class: "v2-kartlar", role: "radiogroup", "aria-labelledby": baslikId }, sehzadeler.map(kart));
  grup.addEventListener("keydown", (e) => {
    const sira = sehzadeler.map((s) => s.id);
    const i = sira.indexOf(secili.sehzade);
    const ileri = e.key === "ArrowRight" || e.key === "ArrowDown";
    const geri = e.key === "ArrowLeft" || e.key === "ArrowUp";
    if (!ileri && !geri) return;
    e.preventDefault();
    sec(sira[(i + (ileri ? 1 : sira.length - 1)) % sira.length], true);
  });

  /** Zorluk cümlesi motor sözlüğünden gelir: kardeşlerin oyuncuya ne kadar erken ve hangi üstünlükle yürüdüğünü söyler. */
  const zorlukAciklamasi = (x) => x?.aciklama ?? "";

  // Alternatif tarihte zorluk seçimi: bölümlü düğme görünümünde bir radyo grubu (oklar ve Tab yerlidir).
  const seviyeAdi = kimlik("seviye");
  const seviyeAciklama = h("p", { class: "v2-ayar-aciklama", id: kimlik("seviye-aciklama"), "aria-live": "polite" });
  const seviyeSec = (id) => {
    secili.seviye = id;
    seviyeAciklama.textContent = zorlukAciklamasi(S.zorluklar.find((z) => z.id === id));
  };
  const zorlukSecimi = h(
    "fieldset",
    { class: "v2-ayar v2-zorluk-secimi", "data-is": "zorluk-secimi" },
    h("legend", {}, m("secim.zorluk")),
    h(
      "div",
      { class: "v2-segment" },
      S.zorluklar.map((z) =>
        h(
          "label",
          { class: "v2-segment-secenek" },
          h("input", { type: "radio", name: seviyeAdi, value: z.id, checked: z.id === secili.seviye, "aria-describedby": seviyeAciklama.id, "data-is": `seviye-${z.id}`, onchange: () => seviyeSec(z.id) }),
          h("span", {}, z.ad),
        ),
      ),
    ),
    seviyeAciklama,
  );
  seviyeSec(secili.seviye);

  // Tarihi Akış seçimi (Sıkı / Esnek): senaryonun birden çok akışı varsa çıkar; seçenekler senaryoya göre kurulur.
  const akisAdi = kimlik("akis");
  const akisAciklama = h("p", { class: "v2-ayar-aciklama", id: kimlik("akis-aciklama"), "aria-live": "polite" });
  const akisSecenekleri = h("div", { class: "v2-segment" });
  const akisSecimi = h("fieldset", { class: "v2-ayar v2-akis-secimi", "data-is": "akis-secimi", hidden: true }, h("legend", {}, m("secim.akis")), akisSecenekleri, akisAciklama);
  function akisSec(x, id) {
    secili.akis = id;
    const a = x.akislar.find((y) => y.id === id);
    akisAciklama.textContent = a?.aciklama ?? "";
  }
  function akisSeceneginiKur(x) {
    if (!x?.akislar.some((a) => a.id === secili.akis)) secili.akis = x?.varsayilanAkis ?? null;
    akisSecimi.hidden = !x || x.akislar.length < 2;
    akisSecenekleri.replaceChildren(
      ...(x?.akislar ?? []).map((a) =>
        h(
          "label",
          { class: "v2-segment-secenek" },
          h("input", { type: "radio", name: akisAdi, value: a.id, checked: a.id === secili.akis, "aria-describedby": akisAciklama.id, "data-is": `akis-${a.id}`, onchange: () => akisSec(x, a.id) }),
          h("span", {}, a.ad),
        ),
      ),
    );
    if (x) akisSec(x, secili.akis);
  }

  const kodGirdi = h("input", { type: "text", id: kimlik("kod"), class: "v2-kod", value: secili.tohum, maxlength: 24, spellcheck: "false", autocomplete: "off", "aria-describedby": null, oninput: (e) => (secili.tohum = e.target.value.trim()) });
  const kodAciklama = h("p", { class: "v2-ayar-aciklama", id: kimlik("kod-aciklama") }, m("secim.kodIpucu"));
  kodGirdi.setAttribute("aria-describedby", kodAciklama.id);

  const senaryoCipi = h("p", { class: "v2-secim-senaryo", "data-is": "secili-senaryo" });
  const geriDugmesi = h("button", { type: "button", class: "dgm v2-geri", "data-is": "secim-geri", onclick: () => adimaGec("senaryo", { odak: senaryoKartlari[secili.senaryo] }) }, ikon("geri"), m("secim.geri"));
  const sehzadeAdimi = h(
    "section",
    { class: "v2-secim-adimi", "data-is": "sehzade-adim", hidden: true },
    h("div", { class: "v2-secim-gezinti" }, geriDugmesi, senaryoCipi),
    grup,
    h(
      "section",
      { class: "v2-secim-ayarlar", "aria-label": m("secim.ayarlar") },
      akisSecimi,
      zorlukSecimi,
      h(
        "div",
        { class: "v2-ayar" },
        h("label", { class: "v2-ayar-baslik", for: kodGirdi.id }, m("secim.kod")),
        h(
          "div",
          { class: "v2-kod-satir" },
          kodGirdi,
          h("button", { type: "button", class: "dgm", onclick: () => ((secili.tohum = A.rastgeleTohum()), (kodGirdi.value = secili.tohum)) }, ikon("yukle"), m("secim.kodYenile")),
        ),
        kodAciklama,
      ),
      hataEl,
      baslaDugmesi,
    ),
  );

  // Kapak (PARTİ 14, kapak.3): oyunun adı resmin ÜST gökyüzünde canlı metindir. Alt solda otağ vardır, oraya yazı
  // konmaz. Resim süstür (alt boş); gelmeden ve gelmezse gün batımı tonlarında yer tutucu görünür, ad yine okunur.
  const kapakResim = h("img", {
    class: "v2-secim-kapak-resim",
    src: `${KAPAK_KOK}kapak~sm.webp`,
    srcset: `${KAPAK_KOK}kapak~sm.webp 800w, ${KAPAK_KOK}kapak.webp 1600w`,
    sizes: "(min-width: 90rem) 90rem, 100vw",
    width: 1600,
    height: 900,
    alt: "",
    decoding: "async",
    loading: "lazy", // yatay telefonda şerit gizlidir: resim hiç istenmez
    draggable: "false",
  });
  const kapak = h("div", { class: "v2-secim-kapak", "data-is": "kapak" }, kapakResim, h("p", { class: "v2-secim-oyun" }, m("uygulama.ad")));
  kapakResim.addEventListener("error", () => kapak.classList.add("v2-secim-kapak-yok"), { once: true });

  const kok = h(
    "main",
    { class: "v2-secim", "data-is": "secim" },
    h("header", { class: "v2-secim-ust" }, kapak, dilDegistir ? dilSecici({ sec: dilDegistir, sinif: "v2-secim-dil" }) : null, baslik, adimYazi),
    senaryoAdimi,
    sehzadeAdimi,
  );

  /** Seçilen senaryoyu 2. adıma yansıtır: Tarihî'de rozet ve tarih özeti, Alternatif'te zorluk seçimi; kısa özet ve akış seçimi senaryodan. */
  function senaryoyuYansit() {
    const x = S.liste.find((s) => s.id === secili.senaryo);
    const tarihi = !x?.zorlukSecilir;
    senaryoCipi.textContent = x ? m("secim.senaryo", { ad: x.ad }) : "";
    for (const v of Object.values(kartlar)) {
      const t = x ? v.senaryo[x.id] : null;
      v.seviye = tarihi ? (t?.zorluk?.id ?? null) : null;
      v.rozet.replaceChildren(...(tarihi ? zorlukRozeti(t?.zorluk ?? null) : []));
      v.rozet.hidden = !v.rozet.childElementCount;
      v.senaryoOzeti.textContent = t?.ozet ?? "";
      v.senaryoOzeti.hidden = !t?.ozet;
      v.ozet.hidden = !tarihi || !v.ozet.childElementCount;
    }
    akisSeceneginiKur(x);
    zorlukSecimi.hidden = tarihi || !S.zorluklar.length;
    kok.dataset.senaryo = secili.senaryo ?? "";
    for (const [id, el] of Object.entries(senaryoKartlari)) el.classList.toggle("v2-secili", id === secili.senaryo);
  }

  function senaryoSec(id) {
    secili.senaryo = id;
    hataEl.hidden = true;
    senaryoyuYansit();
    adimaGec("sehzade");
  }

  /** Adım değiştirir; başlık ve adım yazısı güncellenir, odak başlığa (ya da verilen öğeye) konur. */
  function adimaGec(adim, { odak = baslik } = {}) {
    const ilk = adim === "senaryo";
    senaryoAdimi.hidden = !ilk;
    sehzadeAdimi.hidden = ilk;
    kok.dataset.adim = adim;
    baslik.textContent = m(ilk ? "secim.senaryoBaslik" : "secim.baslik");
    adimYazi.textContent = m("secim.adim", { n: ilk ? 1 : 2, toplam: 2 });
    if (odak) {
      window.scrollTo(0, 0);
      odak.focus();
    }
  }

  function baslat() {
    const seviye = S.liste.find((s) => s.id === secili.senaryo)?.zorlukSecilir ? secili.seviye : kartlar[secili.sehzade].seviye;
    const r = basla({ senaryo: secili.senaryo, akis: secili.akis, seviye, sehzade: secili.sehzade, tohum: secili.tohum || A.rastgeleTohum() });
    if (r && !r.tamam) {
      hataEl.textContent = r.hata;
      hataEl.hidden = false;
    }
  }

  sec(secili.sehzade, false);
  senaryoyuYansit();
  adimaGec("senaryo", { odak: null });
  return { kok, secili };
}
