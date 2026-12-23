// FETRET arayüz v2: olay (karar) penceresi. 05-ui-kilavuzu §6 "Olay penceresi", §1.3-1.4.
// Üstte görsel bandı, başlık, metin, seçenek düğmeleri (her birinde en çok 3 etki satırı), "Tarihte" notu.
// Masaüstünde ortada pencere; telefonda tam ekran sayfa. Üst çubuk açık kalır: portre ve kaynaklar görünür.
// Karar penceresi kapatılamaz; "Önce haritaya bak" pencereyi gizler, karar bekler (üst çubukta düğme çıkar).

import { h, isaretli, kimlik, odaklanabilirler, sayi } from "./dom.js";
import { ikon } from "../../tasarim/ikon.js";
import { ipucu } from "./ipucu.js";
import { portreResmi } from "./portre.js";
import { kucukHarf, m } from "./metin.js";

const OLAY_KOK = new URL("../../varlik/olay/", import.meta.url).href;
const SON_KOK = new URL("../../varlik/son/", import.meta.url).href;

/**
 * Kartın teması → genel olay görseli. Kartın kendi görseli (kart verisinin `gorsel` alanı) yalnız o dosya çevrilmişse
 * (varlik/gorsel-kaynak.json) kullanılır; yoksa bu eşleme süs bandına konur, tarih iddiası taşımaz. "kisi" ve "tarih"
 * temaları görselsiz kalır. Bkz. docs/fetret/gorsel/ARAYUZ-V2.md §5.
 */
export const TEMA_GORSELI = Object.freeze({
  savas: "genel.ordugah",
  saray: "genel.divan",
  diplomasi: "genel.elci",
  din: "genel.medrese",
  ekonomi: "genel.hazine",
  halk: "genel.pazar",
});
const TEMA_SIMGESI = { savas: "ordu", saray: "saray", diplomasi: "diplomasi", din: "ulema", ekonomi: "hazine", halk: "halk", kisi: "aile", tarih: "defter" };

const EN_COK_SATIR = 3;

function bant(karar) {
  if (karar.tip === "esir" || karar.tip === "ahit") {
    const id = karar.tip === "esir" ? karar.esir : karar.kimden;
    return h("div", { class: "v2-olay-bant v2-olay-bant-portre", style: { "--sehzade": `var(--sehzade-${id})` } }, h("span", { class: ["v2-desen-serit", `desen-${id}`], "aria-hidden": "true" }), portreResmi(id, { boy: "bant", ad: karar.esirAd ?? karar.kimdenAd ?? "" }));
  }
  const gorsel = karar.gorsel ?? TEMA_GORSELI[karar.tema];
  if (gorsel) return resimBandi(OLAY_KOK, gorsel, ikon(TEMA_SIMGESI[karar.tema] ?? "olay", { sinif: "v2-olay-bant-simge" }));
  return h("div", { class: "v2-olay-bant v2-olay-bant-sus", "aria-hidden": "true" }, ikon(TEMA_SIMGESI[karar.tema] ?? "olay", { sinif: "v2-olay-bant-simge" }));
}

/**
 * 16:9 sahne bandı (olay ya da son görseli). Sahne KIRPILMAZ: bant her ekranda 16:9'dur (v2-ek.css); dar ekranda ~sm
 * boyu iner. Süs: alt metni boş. Resim gelene dek ve gelmezse (`v2-olay-bant-yok`) lacivert zeminde `simge` (tema
 * simgesi öğesi) görünür; pencerenin boyu resim gelince değişmez.
 */
function resimBandi(kok, ad, simge) {
  const resim = h("img", { src: `${kok}${ad}.webp`, alt: "", width: 1280, height: 720, decoding: "async" });
  const serit = h(
    "div",
    { class: "v2-olay-bant v2-olay-bant-sahne" },
    h("span", { class: "v2-olay-bant-bekle", "aria-hidden": "true" }, simge),
    h("picture", {}, h("source", { media: "(max-width: 700px)", srcset: `${kok}${ad}~sm.webp` }), resim),
  );
  resim.addEventListener("error", () => serit.classList.add("v2-olay-bant-yok"), { once: true });
  return serit;
}

function satirOgesi(s, { olasilik = false } = {}) {
  const sinif = olasilik ? "etki-olasilik" : s.ton === "iyi" ? "etki-arti" : s.ton === "kotu" ? "etki-eksi" : "v2-etki-notr";
  const isaret = olasilik ? "◆" : s.yon === "artis" ? "▲" : s.yon === "azalis" ? "▼" : "•";
  return h("li", { class: ["etki", sinif] }, h("span", { class: "v2-isaret", "aria-hidden": "true" }, isaret), h("span", {}, s.metin));
}

/** Bir seçeneğin bütün etki satırları (zar dahil), sırayla. */
function butunSatirlar(s) {
  const l = s.etkiSatirlari.map((x) => ({ x }));
  if (s.zar) {
    const y = Math.round(s.zar.olasilik * 100);
    l.push({ x: { metin: s.zar.metin ? `${m("olay.olasilik", { y })}: ${s.zar.metin}` : m("olay.olasilik", { y }) }, olasilik: true });
    for (const x of s.zar.etkiSatirlari) l.push({ x });
    if (s.zar.yoksaMetin) l.push({ x: { metin: `${m("olay.olmazsa")}: ${s.zar.yoksaMetin}` }, olasilik: true });
    for (const x of s.zar.yoksaSatirlari) l.push({ x });
  }
  return l;
}

function etiketRozeti(etiket) {
  if (etiket === "tarihte_olan") return h("span", { class: "guven v2-secenek-etiket" }, ikon("guven-a", { sinif: "ikon-kucuk" }), m("olay.secenekEtiketi.tarihte_olan"));
  if (etiket === "alternatif") return h("span", { class: "guven guven-k v2-secenek-etiket" }, ikon("guven-k", { sinif: "ikon-kucuk" }), m("olay.secenekEtiketi.alternatif"));
  return null;
}

function secenekDugmesi(s, sec) {
  const satirlar = butunSatirlar(s);
  const gorunen = satirlar.slice(0, EN_COK_SATIR);
  const artan = satirlar.length - gorunen.length;
  const dugme = h(
    "button",
    { type: "button", class: "v2-secenek", "data-secenek": s.id, onclick: () => sec(s.id) },
    h("span", { class: "v2-secenek-ust" }, h("span", { class: "v2-secenek-metin" }, s.metin ?? m(`secenek.${s.id}`)), etiketRozeti(s.etiket)),
    satirlar.length
      ? h("ul", { class: "v2-etkiler", role: "list" }, gorunen.map(({ x, olasilik }) => satirOgesi(x, { olasilik })), artan > 0 ? h("li", { class: "v2-etki-daha" }, m("olay.dahaEtki", { n: artan })) : null)
      : h("p", { class: "v2-etki-yok" }, m("olay.etkiYok")),
  );
  // Üçten çok satır varsa hepsi ipucunda (fareyle üzerine gelince, dokunmatikte basılı tutunca).
  if (artan > 0) ipucu(dugme, () => h("ul", { class: "v2-etkiler" }, satirlar.map(({ x, olasilik }) => satirOgesi(x, { olasilik }))), { etiket: s.metin ?? m(`secenek.${s.id}`) });
  return dugme;
}

/** Yayın adı: künyesi tırnakla başlayan (yazarsız madde) kaynaklar anahtarın önekinden okunur. */
const YAYIN = [
  ["WP-", () => m("olay.yayin.wp")],
  ["TDV-", () => m("olay.yayin.tdv")],
  ["KURE-", () => m("olay.yayin.kure")],
  ["BRITANNICA-", () => m("olay.yayin.britannica")],
  ["TUBITAK-", () => m("olay.yayin.tubitak")],
  ["BIYOGRAFYA-", () => m("olay.yayin.biyografya")],
  ["HT-", () => m("olay.yayin.ht")],
  ["DP-", () => m("olay.yayin.dp")],
];

/**
 * Olay penceresinin özet satırında kaynağın okunur kısa adı: "Keskin 2014", "Uzunçarşılı", "Wikipedia". Ham anahtar
 * ("TTK-BELLETEN-KESKIN-2014") oyuncuya kod gibi görünüyordu; tam künye açılan listede kalır.
 */
export function kaynakKisaAdi(k) {
  const anahtar = String(k?.anahtar ?? "");
  const kunye = String(k?.kunye ?? "").trim();
  // Yayın yılı yalnız anahtarın sonunda ayrı duruyorsa ("…-KESKIN-2014", "ELAM2011"); "DP-BIZANS1403" konunun yılıdır.
  const yil = anahtar.match(/-(\d{4})[A-Z]?$/)?.[1] ?? anahtar.match(/^[A-Z]+(\d{4})$/)?.[1] ?? null;
  const yazar = kunye && !/^["“]/.test(kunye) ? kunye.split(",")[0].trim() : "";
  // Yazar adı: "İsmail Hakkı Uzunçarşılı", "İ. H. Uzunçarşılı", "Paul Wittek" → soyadı. Cümle gibi uzun baş (yazarsız
  // künye) yazar sayılmaz.
  if (yazar && yazar.split(/\s+/).length <= 4 && !/['’]/.test(yazar)) {
    const soyad = yazar.split(/\s+/).pop();
    return yil ? `${soyad} ${yil}` : soyad;
  }
  const yayin = YAYIN.find(([on]) => anahtar.startsWith(on));
  return yayin ? yayin[1]() : anahtar;
}

/** TTK yayınları önce (projenin esas kaynağı), ikincil ansiklopediler sonda. */
const kaynakSirasi = (k) => (String(k.anahtar).startsWith("TTK-") ? 0 : /^(WP|TUBITAK|BIYOGRAFYA|KURE|HT)-/.test(String(k.anahtar)) ? 2 : 1);

function tarihteNotu(karar) {
  if (karar.tip !== "kart" && !karar.olay) return null;
  let rozet;
  if (karar.kurgu) rozet = [ikon("guven-k"), m("olay.kurgu")];
  else if (karar.etiket === "alternatif") rozet = [ikon("guven-k"), m("olay.alternatif")];
  else if (karar.celiski) rozet = [ikon("guven-b"), m("olay.celiski")];
  else rozet = [ikon("guven-a"), m("olay.tarihte")];
  const kaynaklar = (karar.kaynaklar ?? []).filter((k) => !k.kurgu).sort((x, y) => kaynakSirasi(x) - kaynakSirasi(y));
  const not = karar.kaynakNotu ?? karar.olay?.not ?? null;
  if (!not && !kaynaklar.length) return h("p", { class: ["guven", "v2-tarihte-tek", karar.kurgu || karar.etiket === "alternatif" ? "guven-k" : null] }, rozet);
  return h(
    "details",
    { class: "v2-tarihte" },
    h("summary", { class: ["guven", karar.kurgu || karar.etiket === "alternatif" ? "guven-k" : null] }, rozet, kaynaklar.length ? h("span", { class: "v2-tarihte-kisa" }, [...new Set(kaynaklar.map(kaynakKisaAdi))].join(" · ")) : null),
    not ? h("p", {}, not) : null,
    kaynaklar.length
      ? h(
          "ul",
          { class: "v2-kaynaklar-liste", "aria-label": m("olay.kaynaklar") },
          kaynaklar.map((k) => h("li", {}, h("span", { class: "v2-kaynak-anahtar" }, kaynakKisaAdi(k)), k.kunye ? (k.url ? h("a", { href: k.url, target: "_blank", rel: "noopener noreferrer" }, k.kunye) : h("span", {}, k.kunye)) : null)),
        )
      : null,
  );
}

/**
 * Ahit seçeneklerinin etki satırları, bağdaştırıcının verdiği motor sabitlerinden (eski arayüzdeki rozetlerin
 * karşılığı): kabulde süre ve bozmanın bedeli, retde teklif edenin kini. Sabit yoksa satır yok.
 */
function ahitSatirlari(karar, id) {
  const k = karar.kosullar ?? {};
  const l = [];
  if (id === "kabul") {
    if (Number.isFinite(k.yil)) l.push({ metin: m(karar.tur === "ittifak" ? "olay.ahitSure.ittifak" : "olay.ahitSure.saldirmazlik", { yil: k.yil }), ton: "iyi", yon: "yok" });
    if (k.bozma && Number.isFinite(k.bozma.hanedan) && Number.isFinite(k.bozma.ulema)) l.push({ metin: m("olay.ahitBozma", { hanedan: isaretli(k.bozma.hanedan), ulema: isaretli(k.bozma.ulema) }), ton: "kotu", yon: "azalis" });
  } else if (id === "ret" && Number.isFinite(k.retKini)) {
    l.push({ metin: m("olay.ahitRetKini", { ad: karar.kimdenAd ?? "", kin: isaretli(k.retKini) }), ton: "kotu", yon: "artis" });
  }
  return l;
}

/**
 * Pencerenin künyesi: zaman satırı, başlık ve sağ üstte mum mühür. Mühür süs: yardımcı teknolojiye okunmaz, yazı
 * altına girmesin diye künye ona sağda yer ayırır (bkz. v2-ek.css `.v2-olay-kunye`).
 */
function kunye(ust, baslik) {
  return h("div", { class: "v2-olay-kunye" }, ust, baslik, h("span", { class: "v2-olay-muhur", "aria-hidden": "true" }));
}

function kararIcerigi(karar, baslikId, metinId, sec, sakla) {
  let baslik;
  let metin;
  let ek = null;
  if (karar.tip === "kart") {
    baslik = karar.baslik;
    metin = karar.metin;
  } else if (karar.tip === "esir") {
    baslik = m("olay.esirBaslik");
    metin = m("olay.esirMetin", { ad: karar.esirAd });
  } else if (karar.tip === "ahit") {
    baslik = karar.olay?.ad ?? karar.turAd ?? m("olay.bilinmeyen");
    metin = karar.olay?.ozet ?? m("olay.ahitMetin", { kimden: karar.kimdenAd, tur: kucukHarf(karar.turAd ?? "") });
    if (karar.kin !== null && karar.kin !== undefined) ek = h("p", { class: "v2-olay-ek" }, m("olay.kin", { n: karar.kin }));
  } else {
    baslik = m("olay.bilinmeyen");
    metin = "";
  }
  return [
    bant(karar),
    h(
      "div",
      { class: "v2-olay-govde" },
      // İki bölüm: anlatı (zaman, başlık, metin) ve karar (seçenekler, "Tarihte" notu, haritaya bak). Dar ekranda alt
      // alta dururlar; geniş ya da alçak ekranda sahneli pencerede anlatı sahnenin altına, karar sağ sütuna geçer.
      h(
        "div",
        { class: "v2-olay-anlati v2-kagit" },
        kunye(h("p", { class: "v2-olay-ust" }, karar.zaman ? h("span", {}, karar.zaman) : null, karar.kuyruk > 1 ? h("span", { class: "v2-olay-kuyruk" }, m("olay.kuyruk", { n: karar.kuyruk })) : null), h("h2", { class: "v2-olay-baslik", id: baslikId, tabindex: "-1" }, baslik)),
        metin ? h("p", { class: "v2-olay-metin", id: metinId }, metin) : null,
        ek,
      ),
      h(
        "div",
        { class: "v2-olay-karar" },
        h("p", { class: "v2-olay-hukum", "aria-hidden": "true" }, m("olay.hukum")),
        h(
          "div",
          { class: "v2-secenekler", role: "group", "aria-labelledby": baslikId },
          karar.secenekler.map((s) => secenekDugmesi(karar.tip === "ahit" && !s.etkiSatirlari.length ? { ...s, etkiSatirlari: ahitSatirlari(karar, s.id) } : s, sec)),
          (karar.kapaliSecenekler ?? []).map((s) => h("div", { class: "v2-secenek v2-secenek-kapali", "aria-disabled": "true" }, h("span", { class: "v2-secenek-ust" }, h("span", { class: "v2-secenek-metin" }, s.metin), h("span", { class: "v2-secenek-etiket" }, ikon("kilit", { sinif: "ikon-kucuk" }), m("olay.kapali"))))),
        ),
        tarihteNotu(karar),
        h("div", { class: "v2-olay-alt" }, h("button", { type: "button", class: "dgm", "data-is": "karar-sakla", onclick: sakla }, ikon("katman"), m("olay.sakla"))),
      ),
    ),
  ];
}

/** Bitiş ekranının dökümü: elde kalan, oyunun sayıları, kardeşlerin sonu (bu oyunda ve tarihte), tarihle karşılaştırma. */
function sonDokumu(son) {
  const o = son.ozet;
  const satir = (ad, deger) => (deger === null || deger === undefined ? null : h("div", { class: "v2-son-satir" }, h("dt", {}, ad), h("dd", { class: "sayi" }, String(deger))));
  const kardesHali = (k) => m(`bitis.kardes.${k.hal}`, { zaman: k.zaman ?? "", fail: k.failAd ?? "–", tutan: k.tutanAd ?? "–", saray: k.sarayAd ?? "–", il: sayi(k.il), asker: sayi(k.asker) });
  const tarihte = (k) => (k.tarihteKazandi ? m("bitis.tarih.kazandi") : k.tarihteOlum ? m("bitis.tarih.oldu", { zaman: k.tarihteOlum.zaman ?? "", fail: k.tarihteOlum.failAd ?? "–" }) : m("bitis.tarih.kayitYok"));
  const t = son.tarih;
  return h(
    "div",
    { class: "v2-son", "data-is": "son-dokum" },
    h(
      "section",
      { class: "v2-son-bolum", "aria-label": m("bitis.bolum.ozet") },
      h("h3", { class: "v2-son-baslik" }, m("bitis.bolum.ozet")),
      h(
        "dl",
        { class: "v2-son-satirlar" },
        satir(m("bitis.satir.mevsim"), o.mevsim === null ? null : sayi(o.mevsim)),
        satir(m("bitis.satir.il"), sayi(o.il)),
        satir(m("bitis.satir.asker"), sayi(o.asker)),
        satir(m("bitis.satir.hazine"), sayi(o.akce)),
        satir(m("bitis.satir.mesruiyet"), o.mesruiyet === null ? null : sayi(o.mesruiyet)),
        o.failAd ? satir(m("bitis.satir.olduren"), o.failAd) : null,
      ),
    ),
    son.sayilar.length
      ? h(
          "section",
          { class: "v2-son-bolum", "aria-label": m("bitis.bolum.sayilar") },
          h("h3", { class: "v2-son-baslik" }, m("bitis.bolum.sayilar")),
          h(
            "ul",
            { class: "v2-son-sayilar", "data-is": "son-sayilar" },
            son.sayilar.map((x) => h("li", { "data-sayi": x.id }, h("strong", { class: "sayi" }, x.toplam === undefined ? sayi(x.n) : m("bitis.kesir", { n: sayi(x.n), toplam: sayi(x.toplam) })), h("span", {}, m(`bitis.sayi.${x.id}`)))),
          ),
        )
      : null,
    h(
      "section",
      { class: "v2-son-bolum", "aria-label": m("bitis.bolum.kardesler") },
      h("h3", { class: "v2-son-baslik" }, m("bitis.bolum.kardesler")),
      h(
        "ul",
        { class: "v2-son-kardesler", "data-is": "son-kardesler" },
        son.kardesler.map((k) =>
          h(
            "li",
            { "data-kardes": k.id, "data-hayatta": k.hayatta ? "1" : "0", style: { "--sehzade": `var(--sehzade-${k.id})` } },
            h("strong", {}, k.ad, k.oyuncu ? h("span", { class: "v2-cip" }, m("bitis.kardes.sen")) : null),
            k.varis ? h("span", { class: "v2-son-oyunda", "data-is": "son-varis" }, m("bitis.kardes.varis", { baba: k.varis.babaAd, zaman: k.varis.zaman ?? "", fail: k.varis.failAd ?? "–" })) : null,
            h("span", { class: "v2-son-oyunda" }, kardesHali(k)),
            h("span", { class: "v2-son-tarihte" }, tarihte(k)),
          ),
        ),
      ),
    ),
    h(
      "section",
      { class: "v2-son-bolum", "aria-label": m("bitis.bolum.tarih") },
      h("h3", { class: "v2-son-baslik" }, m("bitis.bolum.tarih")),
      t.kazananAd ? h("p", {}, m(t.ayni ? "bitis.tarih.ayni" : "bitis.tarih.farkli", { ad: t.kazananAd })) : null,
      t.uygunluk ? h("p", { "data-is": "son-uygunluk" }, m("bitis.tarih.uygunluk", { n: sayi(t.uygunluk.yuzde), tutan: sayi(t.uygunluk.tutan), toplam: sayi(t.uygunluk.toplam) })) : null,
      t.farklar.length || t.toprak
        ? h(
            "ul",
            { class: "v2-son-farklar", "data-is": "son-farklar" },
            t.farklar.map((f) => h("li", {}, m(`bitis.fark.${f.tur}`, { ad: f.ad ?? "", zaman: f.zaman ?? "", tarihte: f.tarihte ?? "", oyunda: f.oyunda ?? "" }))),
            t.kalan ? h("li", {}, m("bitis.fark.kalan", { n: sayi(t.kalan) })) : null,
            t.toprak ? h("li", {}, m("bitis.fark.toprak", { n: sayi(t.toprak) })) : null,
          )
        : h("p", {}, m("bitis.fark.yok")),
      t.epilog.length
        ? h(
            "details",
            { class: "v2-son-epilog", "data-is": "son-epilog" },
            h("summary", {}, m("bitis.tarih.epilog")),
            h("p", { class: "v2-son-not" }, m("bitis.tarih.epilogGiris")),
            h("ol", {}, t.epilog.map((e) => h("li", {}, h("strong", {}, e.baslik), h("span", { class: "v2-son-tarih" }, e.tarih), h("p", {}, e.ozet)))),
          )
        : null,
    ),
  );
}

function sonIcerigi(son, baslikId, yeniOyun) {
  return [
    son.gorsel ? resimBandi(SON_KOK, son.gorsel, ikon("defter", { sinif: "v2-olay-bant-simge" })) : son.kazanan ? h("div", { class: "v2-olay-bant v2-olay-bant-portre", style: { "--sehzade": `var(--sehzade-${son.kazanan})` } }, h("span", { class: ["v2-desen-serit", `desen-${son.kazanan}`], "aria-hidden": "true" }), portreResmi(son.kazanan, { boy: "bant", ad: son.kazananAd ?? "" })) : h("div", { class: "v2-olay-bant v2-olay-bant-sus", "aria-hidden": "true" }, ikon("sure", { sinif: "v2-olay-bant-simge" })),
    h(
      "div",
      { class: "v2-olay-govde v2-kagit" },
      kunye(h("p", { class: "v2-olay-ust" }, son.durum ? m(`son.${son.durum}`) : null), h("h2", { class: "v2-olay-baslik", id: baslikId, tabindex: "-1" }, m("son.baslik"))),
      son.ozetTuru && son.ozet ? h("p", { class: "v2-olay-metin", "data-is": "son-ozet" }, m(`bitis.ozet.${son.ozetTuru}`, { ad: son.ozet.ad ?? "", zaman: son.ozet.zaman ?? "" })) : null,
      son.kazananAd && son.durum !== "zafer" ? h("p", { class: "v2-olay-metin" }, m("son.kazanan", { ad: son.kazananAd })) : null,
      son.ozet ? sonDokumu(son) : null,
      h("div", { class: "v2-olay-alt" }, h("button", { type: "button", class: "dgm dgm-birincil", "data-is": "yeni-oyun", onclick: yeniOyun }, m("son.yeni"))),
    ),
  ];
}

/**
 * Olay penceresi yöneticisi. `katman` pencerenin konacağı öğe.
 * `secildi(sonuc)`: karar verildikten sonra kabuğa haber (bildirim için). `yeniOyun()`: oyun sonundan seçime dönüş.
 * `kapandi()`: pencere kapanınca, odak geri verilmeden önce (kabuk arkadaki `inert`i burada kaldırır).
 * `yedekOdak()`: pencereden önceki öğe artık odak alamıyorsa (gizlendi, kapandı) odağın gideceği öğe.
 */
export function olayPenceresiKur(A, katman, { secildi = () => {}, yeniOyun = () => {}, kapandi = () => {}, yedekOdak = () => null } = {}) {
  let acikAnahtar = null;
  let pencere = null;
  let oncekiOdak = null;

  function kapat() {
    if (!pencere) return;
    const odakIcerde = pencere.contains(document.activeElement);
    pencere.remove();
    pencere = null;
    acikAnahtar = null;
    katman.hidden = true;
    document.documentElement.classList.remove("v2-pencere-acik");
    kapandi();
    // Odak penceredeydiyse (ya da boşa düştüyse) açılmadan önceki öğeye, o odak alamıyorsa kabuğun yedeğine döner.
    if (!odakIcerde && document.activeElement && document.activeElement !== document.body) return;
    if (oncekiOdak?.isConnected) oncekiOdak.focus();
    if (!oncekiOdak || oncekiOdak === document.body || document.activeElement !== oncekiOdak) yedekOdak()?.focus();
    oncekiOdak = null;
  }

  function sec(id) {
    const r = A.kararVer(id);
    secildi(r);
  }

  // Odak tuzağı, pencere açıkken belge düzeyinde: Tab pencerenin içinde döner; başlıktan (tabindex -1) Shift+Tab sona
  // gider. Odak pencerenin dışındaysa (üst çubuk inert değildir; portre ve ipuçları fareyle açılabilir) Tab pencerenin
  // başına, Shift+Tab sonuna döner. Telefondaki ipucu sayfası (kendi kapat düğmesiyle) bu kuralın dışındadır.
  function tusa(e) {
    if (e.key !== "Tab" || !pencere?.isConnected) return;
    const a = document.activeElement;
    if (a?.closest?.(".v2-ipucu-katmani")) return;
    const l = odaklanabilirler(pencere);
    if (!l.length) return;
    const ilk = l[0];
    const son_ = l[l.length - 1];
    let hedef = null;
    if (!pencere.contains(a)) hedef = e.shiftKey ? son_ : ilk;
    else if (e.shiftKey && (a === ilk || a === pencere || a?.classList.contains("v2-olay-baslik"))) hedef = son_;
    else if (!e.shiftKey && a === son_) hedef = ilk;
    if (!hedef) return;
    e.preventDefault();
    hedef.focus();
  }
  document.addEventListener("keydown", tusa);

  /**
   * Bekleyen karar ya da oyun sonu varsa pencereyi açar, yoksa kapatır. `odakSonra(odakla)`: saat akarken açılan
   * pencerenin odağı sonraki kareye bırakılır (odaklanmak tarayıcıya sayfanın düzenini hemen, bir kez daha hesaplatır).
   */
  function guncelle({ odakSonra = null } = {}) {
    const son = A.oyunSonu();
    const karar = son ? null : A.bekleyenKarar();
    const goster = son ? { tip: "son" } : karar && !karar.sakli ? karar : null;
    if (!goster) return kapat();
    const anahtar = son ? "son" : `${karar.tip}:${karar.id ?? karar.esir ?? karar.kimden}:${karar.kuyruk}`;
    if (anahtar === acikAnahtar) return;
    const ilkAcilis = !pencere;
    if (ilkAcilis) oncekiOdak = document.activeElement;
    pencere?.remove();
    const baslikId = kimlik("olay-baslik");
    const metinId = kimlik("olay-metin");
    const icerik = son ? sonIcerigi(son, baslikId, yeniOyun) : kararIcerigi(goster, baslikId, metinId, sec, () => A.kararSakla());
    const sahneli = icerik[0].classList.contains("v2-olay-bant-sahne");
    pencere = h(
      "section",
      { class: ["v2-olay", son ? "v2-olay-son" : `v2-olay-${goster.tip}`, sahneli ? "v2-olay-sahneli" : null], role: "dialog", "aria-modal": "true", "aria-labelledby": baslikId, "aria-describedby": son ? null : metinId, "data-is": "olay-penceresi" },
      icerik,
    );
    if (!pencere.querySelector(`#${metinId}`)) pencere.removeAttribute("aria-describedby");
    katman.hidden = false;
    katman.append(pencere);
    document.documentElement.classList.add("v2-pencere-acik");
    acikAnahtar = anahtar;
    const odakla = () => pencere?.querySelector(".v2-olay-baslik")?.focus({ preventScroll: true });
    if (odakSonra) odakSonra(odakla);
    else odakla();
  }

  /** Oyun ekranı kaldırılınca belge dinleyicisini bırakır. */
  const birak = () => document.removeEventListener("keydown", tusa);

  return { guncelle, kapat, birak, acikMi: () => pencere !== null };
}
