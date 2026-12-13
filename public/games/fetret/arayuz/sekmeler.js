// FETRET arayüzü: yan panelin sekmeleri. Her işlev güncel durumdan bir DOM parçası kurar.
// Kural yoktur: eylem listesi motordan (M.eylemler) gelir, burada yalnız yerleştirilir.
import { h, sayi, isaretli, yuzde, simge, etkiRozetleri, etkenParcalari, dokumTablosu, tarihRozeti } from "./parcalar.js";
import { aktorPenceresi, gunlukSatiri, yilTablosu, kaynaklarPenceresi, kinMetni } from "./pencereler.js";
import { sozDefteriBolumu, sozSecenekMetni } from "./anlati.js";
import { tarihYaz } from "./zaman-carki.js";
import { t } from "./dil.js";
import { hizipPaneli } from "./panel-hizip.js";
import { ailePaneli } from "./panel-aile.js";
import { entrikaPaneli } from "./panel-entrika.js";
import { hedefPaneli } from "./panel-hedef.js";
import { mesruiyetPaneli } from "./panel-mesruiyet.js";

export const SEKMELER = [
  { id: "divan", ad: "Divan", simge: "divan" },
  { id: "il", ad: "İller", simge: "kale" },
  { id: "saray", ad: "Saray", simge: "saray" },
  { id: "kardesler", ad: "Kardeşler", simge: "kardes" },
  { id: "tertip", ad: "Tertip", simge: "tertip" },
  { id: "hedefler", ad: "Hedefler", simge: "hedef" },
  { id: "defter", ad: "Defter", simge: "defter" },
  { id: "gunluk", ad: "Günlük", simge: "gunluk" },
];


/**
 * Eylem grupları: düğmeler türüne göre başlıklı gruplarda durur; hiçbir ekran uzun düz bir liste göstermez.
 * Divan ve Saray sekmelerinde gruplar açılıp kapanır (`acik`: ilk görüldüğünde açık mı; Saray'daki kişi grupları
 * türüne göre `kisi-…` adıyla ayrıca açılır). İller, Kardeşler ve Tertip sekmelerinde düğmeler zaten il, kardeş ve
 * tertip türü başlıkları altındadır. Her eylem türü tam bir gruba aittir (test bunu denetler).
 */
export const GRUPLAR = {
  ordu: { sekme: "divan", ad: "Ordu", acik: true, tipler: ["durus", "sefer", "hucum", "akin", "intikal"] },
  kol: { sekme: "divan", ad: "Muhafız kolu", acik: true, tipler: ["kolAyir", "kolTopla"] },
  yol: { sekme: "divan", ad: "Yoldaki ordu", acik: true, tipler: ["yuruyusIptal"] },
  hazine: { sekme: "divan", ad: "Hazine ve asker", acik: true, tipler: ["vergi", "asker", "ucretli", "cagri", "taraftar"] },
  taht: { sekme: "divan", ad: "Taht ve yol", acik: true, tipler: ["divan", "ilan", "siginma", "kacis"] },
  siyaset: { sekme: "divan", ad: "Siyasetler", acik: false, tipler: ["siyaset"] },
  imar: { sekme: "il", ad: "Bu ilde", acik: true, tipler: ["imar"] },
  makam: { sekme: "saray", ad: "Divan makamları", acik: true, tipler: ["ata"] },
  kisiler: { sekme: "saray", ad: "Kişiler ve komşular", acik: true, tipler: ["lutuf", "elci"] },
  kardes: { sekme: "kardesler", ad: "Kardeşler", acik: true, tipler: ["ahit", "iade", "infaz", "saliver"] },
  tertip: { sekme: "tertip", ad: "Tertip ve tedbir", acik: true, tipler: ["tertip", "tertipUygula", "tertipBirak", "tedbir"] },
};
/** Her eylem türünün düğmesinin bulunduğu sekme (kapsam testi bunu kullanır). */
export const EYLEM_SEKMESI = Object.fromEntries(Object.values(GRUPLAR).flatMap((g) => g.tipler.map((t) => [t, g.sekme])));
/** Eylem türünden grubuna. */
export const EYLEM_GRUBU = Object.fromEntries(Object.entries(GRUPLAR).flatMap(([id, g]) => g.tipler.map((t) => [t, id])));

const DURUM_ADI = { hukumdar: "Hükümdar", surgun: "Sürgün", tutsak: "Tutsak" };
const AHIT_NEDENI = {
  ortak: "ikinizden de güçlü bir kardeş var",
  cekinme: "senden çekiniyor",
  oncelik: "önce büyük rakibiyle hesaplaşmak istiyor",
  kin: "sana kin bağlamış",
  soz: "ahit bozduğunu unutmuyor",
  son: "sahada iki kardeş kaldı, taht tektir",
  gurur: "kendinden zayıfa baş eğmez",
  gerek: "buna gerek görmüyor",
  emanet: "rehineyle ahit olmaz",
  kusatma: "aranızda kuşatma sürüyor",
};
/** Saray sekmesinde ilk görüşte açık gelen kişi grupları. */
const ACIK_KISI_GRUPLARI = ["vezir", "bey"];
const ARAZI_ADI = { ova: "Ova", dag: "Dağlık", kiyi: "Kıyı" };
const ESER_ADI = { vakif: "Vakıf", han: "Han" };

const anahtar = (e) => JSON.stringify(Object.fromEntries(Object.entries(e).filter(([k]) => !["sinif", "ad", "metin"].includes(k)).sort()));

/** Bir puandan pahalı kararların dökümü: "hükümdarlık ilanı, ücretli asker 2 eylemlik ister". */
function pahaliKararlar(veri) {
  const gruplar = new Map();
  for (const id of veri.kararSirasi) {
    const k = veri.karar[id];
    if (k.divanGucu > 1) gruplar.set(k.divanGucu, [...(gruplar.get(k.divanGucu) ?? []), k.ad.toLocaleLowerCase("tr")]);
  }
  if (!gruplar.size) return "hepsi aynı bedeldedir";
  return [...gruplar.entries()].map(([n, adlar]) => `${adlar.join(", ")} ${n} eylemlik ister`).join("; ");
}

/** Bir motor eylemi için düğme. Bedel ve sınıf rozetiyle. */
export function eylemDugmesi(U, e, { metin = e.metin, sinif = "", ipucu = null, simgeAdi = null } = {}) {
  const bedel = U.M.eylemBedeli(U.durum(), U.veri, U.durum().oyuncu, e);
  return h(
    "button",
    { class: `eylem eylem-${e.sinif} ${sinif}`, type: "button", "data-eylem": anahtar(e), "data-tip": e.tip, ipucu, onclick: () => U.yap(e) },
    simgeAdi ? simge(simgeAdi) : null,
    h("span", { class: "eylem-metin" }, metin),
    // Bir puandan pahalı karar: Divan Gücü bedeli düğmede baklava olarak görünür.
    e.divanGucu > 1 ? h("span", { class: "eylem-divan", "data-divan": e.divanGucu, title: `Divan Gücü bedeli: ${e.divanGucu} eylemlik`, "aria-label": `Divan Gücü bedeli: ${e.divanGucu} eylemlik` }, "◆".repeat(e.divanGucu)) : null,
    bedel ? h("span", { class: "eylem-bedel" }, simge("akce"), sayi(bedel)) : null,
  );
}

function bolum(baslik, ...icerik) {
  const dolu = icerik.flat(Infinity).filter(Boolean);
  if (!dolu.length) return null;
  return h("section", { class: "bolum" }, baslik ? h("h3", {}, baslik) : null, dolu);
}

/**
 * Açılıp kapanan eylem grubu. Başlıkta grubun adı ve kısa özeti (kaç iş yapılabilir) durur; oyuncunun açıp kapadığı
 * hâl seçimde saklanır, panel yeniden çizilince korunur.
 */
function grup(U, id, baslik, ozet, icerik, varsayilanAcik = true) {
  const dolu = [icerik].flat(Infinity).filter(Boolean);
  if (!dolu.length) return null;
  const haller = (U.secim().gruplar ??= {});
  const acik = haller[id] ?? varsayilanAcik;
  return h(
    "details",
    { class: "grup", "data-grup": id, open: acik, ontoggle: (olay) => { haller[id] = olay.target.open; } },
    h("summary", { class: "grup-baslik" }, h("span", { class: "grup-ad" }, baslik), ozet ? h("span", { class: "grup-ozet" }, ozet) : null, h("span", { class: "grup-ok", "aria-hidden": "true" })),
    h("div", { class: "grup-govde" }, dolu),
  );
}

/** Grup başlığındaki özet: kaç iş yapılabilir. */
const isSayisi = (n) => (n ? `${n} iş` : "yapılacak iş yok");

function cubuk(deger, { renk = null, enCok = 100, isaretler = [] } = {}) {
  return h("span", { class: "cubuk" }, h("span", { class: "cubuk-dolgu", style: { width: `${Math.max(0, Math.min(100, (deger / enCok) * 100))}%`, background: renk } }), isaretler.map((x) => h("span", { class: "cubuk-isaret", style: { left: `${(x / enCok) * 100}%` } })));
}

const nokta = (renk) => h("span", { class: "nokta", style: { background: renk } });

function sehzadeHali(U, q) {
  const { veri } = U;
  const s = U.durum().sehzadeler[q];
  if (!s.hayatta) return "Öldü";
  if (s.durum === "hukumdar") return s.konum ? `Ordusu ${veri.bolge[s.konum].kisa} ilinde` : "Hükümdar";
  if (s.durum === "surgun") return s.emanet ? "Timur'un elinde rehine" : `Sürgün: ${veri.aktor[s.saray]?.ad ?? ""}`;
  return `Tutsak: ${veri.sehzade[s.tutan]?.ad ?? ""} zindanında`;
}

// ---------------------------------------------------------------------------------------------
export function sekmeDivan(U) {
  const { M, veri } = U;
  const d = U.durum();
  const p = d.oyuncu;
  const s = d.sehzadeler[p];
  const o = U.ozet();
  const liste = U.eylemler();
  const tip = (t) => liste.filter((e) => e.tip === t);

  if (d.sonuc) return h("div", {}, h("p", { class: "dipnot" }, "Oyun bitti. Günlük ve Defter sekmelerinden olup biteni okuyabilirsin."));
  if (d.bekleyen.length) return h("div", {}, h("p", { class: "uyari" }, "Önce önündeki kararı ver."), h("button", { class: "dugme dugme-ana", type: "button", onclick: () => U.kararlariAc() }, "Kararı aç"));

  // Ordu
  const seferler = tip("sefer").map((e) => {
    const t = M.seferTahmini(d, veri, p, e.hedef);
    const ton = t.oran >= 1.15 ? "iyi" : t.oran >= 0.9 ? "notr" : "kotu";
    return h("button", { class: "eylem eylem-ordu", type: "button", "data-eylem": anahtar(e), "data-tip": "sefer", onclick: () => U.yap(e) }, simge("gazi"), h("span", { class: "eylem-metin" }, e.metin), h("span", { class: `rozet rozet-${ton}` }, `güç ${sayi(Math.round(t.oran * 100) / 100)}`), t.kusatmaGerekir ? h("span", { class: "rozet rozet-notr" }, "kuşatma") : null, h("span", { class: "rozet rozet-notr" }, `${M.yuruyusSuresi(d, veri, p, "sefer", e.hedef)} gün`));
  });
  // Yoldaki ordu: emir verilmiş, varış günü bekleniyor.
  const yol = s.yuruyus;
  const yolKutusu = yol
    ? h(
        "div",
        { class: "uyari yol-kutusu", "data-is": "yuruyus" },
        simge("ordu"),
        h("span", {}, `Ordu ${veri.bolge[yol.hedef].kisa} ${yol.tip === "sefer" ? "üzerine yürüyor" : "iline gidiyor"}: ${Math.max(0, yol.varis - d.gun)} gün sonra, ${tarihYaz(yol.varis)} günü varır. O güne dek eski yerinde sayılır.`),
        tip("yuruyusIptal").map((e) => eylemDugmesi(U, e, { metin: "Emri geri al", sinif: "eylem-kucuk" })),
      )
    : null;
  const ucretli = o.sehzadeler[p].ucretli;
  const orduIsleri = seferler.length + tip("hucum").length + tip("akin").length + tip("intikal").length;
  const ordu = grup(
    U,
    "ordu",
    "Ordu",
    yol ? "ordu yolda" : o.orduHakki ? isSayisi(orduIsleri) : "bu mevsim yürüdü",
    [
    h("p", { class: "satir" }, simge("ordu"), h("b", {}, `${o.sehzadeler[p].asker} bölük`), ` / ${o.sehzadeler[p].orduTavani}`, ucretli ? ` (${ucretli} bölüğü ücretli)` : "", " · ", sehzadeHali(U, p)),
    s.durum === "hukumdar"
      ? h(
          "div",
          { class: "durus", role: "group", "aria-label": "Ordunun duruşu" },
          M.DURUSLAR.map((x) => {
            const e = liste.find((y) => y.tip === "durus" && y.deger === x);
            return h("button", { class: ["durus-dugme", s.durus === x ? "secili" : ""], type: "button", disabled: !e && s.durus !== x, "aria-pressed": String(s.durus === x), "data-eylem": e ? anahtar(e) : null, "data-tip": e ? "durus" : null, title: M.DURUS_ADI[x], onclick: () => e && U.yap(e) }, M.DURUS_ADI[x].split(" (")[0]);
          }),
        )
      : null,
    s.durum === "hukumdar" ? h("p", { class: "dipnot" }, `Duruş: ${M.DURUS_ADI[s.durus]}. Düşman bir konak içindeki iline yürüdüğünde ordunun ne yapacağını belirler.`) : null,
    !o.orduHakki && !yol ? h("p", { class: "dipnot" }, "Ordu bu mevsim hareket etti.") : null,
    seferler,
    tip("hucum").map((e) => eylemDugmesi(U, e, { simgeAdi: "kusatma" })),
    tip("akin").map((e) => eylemDugmesi(U, e, { simgeAdi: "ates" })),
    tip("intikal").length ? h("div", { class: "yonca" }, h("span", { class: "yonca-baslik" }, "Yürüt:"), tip("intikal").map((e) => eylemDugmesi(U, e, { metin: `${veri.bolge[e.hedef].kisa} · ${M.yuruyusSuresi(d, veri, p, "intikal", e.hedef)} gün`, sinif: "eylem-kucuk" }))) : null,
    o.orduHakki && !seferler.length && !tip("intikal").length && !tip("akin").length && !tip("hucum").length ? h("p", { class: "dipnot" }, s.emanet ? "Rehinesin: Timur Anadolu'dan çekilene dek hiçbir yere yürüyemezsin." : s.durum === "surgun" ? "Sürgündesin: sefer için ev sahibinin gönlü ve en az birkaç bölük adam gerekir." : "Ordunun yürüyebileceği yer yok.") : null,
    ],
    GRUPLAR.ordu.acik,
  );

  // Divan
  const ep = o.ep;
  // Ücretli asker: bütün sayılar motordan okunur (UCRETLI, eylemBedeli); burada yalnız cümle kurulur.
  const U_ = M.UCRETLI;
  const ucretliIpucu = () =>
    h(
      "div",
      {},
      h("p", {}, `Akçeyle tutulan ${U_.boluk} bölük. Ordu tavanının dışında durur; aynı anda en çok ${U_.enCok} ücretli bölük tutulur.`),
      h("p", {}, `Mevsimlik ulufesi ${sayi(U_.boluk * U_.bakim)} akçe (aynı sayıda olağan askerin ${sayi(U_.bakim / M.EKONOMI.bakim)} katı). Elindeki her ücretli bölük yenisinin bedelini artırır; geliri yüksek olandan daha çok istenir.`),
      h("p", {}, `Sözleşme ilk tutuştan ${U_.sure} mevsim sonra biter, hepsi dağılır. Ulufe çıkmazsa o mevsim dağılırlar. Gaziler bundan hoşlanmaz (gazi ${isaretli(U_.gazi)}).`),
      h("p", { class: "dipnot" }, "Oyun soyutlamasıdır; tarih iddiası değildir."),
    );
  const hazineEylemleri = [
    ...tip("vergi").map((e) => eylemDugmesi(U, e, { simgeAdi: "akce", ipucu: () => h("div", {}, `Hazineye yaklaşık ${sayi(o.sehzadeler[p].gelir * M.SALMA_CARPANI[e.agir ? "agir" : "olagan"])} akçe girer. Yılda bir salınır.`) })),
    ...tip("asker").map((e) => eylemDugmesi(U, e, { metin: `Asker yaz (+${M.askerKotasi(d, veri, p)} bölük)`, simgeAdi: "asker" })),
    ...tip("ucretli").map((e) => eylemDugmesi(U, e, { metin: `Ücretli asker tut (+${U_.boluk} bölük)`, simgeAdi: "asker", ipucu: ucretliIpucu })),
    ...tip("cagri").map((e) => eylemDugmesi(U, e, { metin: `Anadolu beylerini sancağa çağır (+${M.cagriBeyleri(d, veri, p).length * M.CAGRI.boluk} bölük)`, simgeAdi: "asker" })),
    ...tip("taraftar").map((e) => eylemDugmesi(U, e, { metin: `Taraftar topla (+${M.TARAFTAR_BOLUGU} bölük)`, simgeAdi: "asker" })),
  ];
  const ucretliNotu =
    ucretli > 0
      ? h("p", { class: "dipnot", "data-is": "ucretli-notu" }, `${ucretli} ücretli bölüğün var: mevsimlik ulufeleri ${sayi(ucretli * U_.bakim)} akçe, sözleşmeleri ${M.turAdi(Math.min(veri.sabit.turSayisi - 1, o.sehzadeler[p].ucretliBitis - 1))} sonunda biter. Ulufe çıkmazsa hemen dağılırlar.`)
      : s.durum === "hukumdar" && ep
        ? h("p", { class: "dipnot" }, tip("ucretli").length ? "Biriken akçeyle ücretli asker tutabilirsin: ordu tavanının üstünde durur ama pahalıdır ve geçicidir." : "Ücretli asker için hazinede yeterli akçe olmalı (bedel gelirinle ve elindeki ücretli sayısıyla artar).")
        : null;
  const hazine = grup(U, "hazine", GRUPLAR.hazine.ad, ep ? isSayisi(hazineEylemleri.length) : "Divan Gücün bitti", [hazineEylemleri, ucretliNotu], GRUPLAR.hazine.acik);
  const siginma = tip("siginma");
  const tahtEylemleri = [
    ...tip("divan").map((e) => eylemDugmesi(U, e, { simgeAdi: "divan", ipucu: () => h("div", {}, "Halk ve ulema hoşnut olur; en güçlü beyin gücenir.") })),
    ...tip("ilan").map((e) => eylemDugmesi(U, e, { simgeAdi: "hanedan" })),
    ...tip("kacis").map((e) => eylemDugmesi(U, e, { simgeAdi: "zincir" })),
  ];
  const taht = grup(
    U,
    "taht",
    GRUPLAR.taht.ad,
    isSayisi(tahtEylemleri.length + siginma.length),
    [tahtEylemleri, siginma.length ? h("div", { class: "yonca" }, h("span", { class: "yonca-baslik" }, "Saray değiştir:"), siginma.map((e) => eylemDugmesi(U, e, { metin: veri.aktor[e.saray].ad.split(" (")[0], sinif: "eylem-kucuk" }))) : null],
    GRUPLAR.taht.acik,
  );
  const salmaBekleme = s.durum === "hukumdar" ? M.beklemeKalan(d, veri, p, { tip: "vergi" }) : 0;
  const divan = h(
    "section",
    { class: "bolum bolum-divan" },
    h("h3", {}, "Divan"),
    h("p", { class: "satir" }, h("span", { class: "pipler", "aria-label": `Divan Gücü: ${ep} eylemlik` }, Array.from({ length: o.epToplam }, (_, i) => h("span", { class: ["pip", i < ep ? "dolu" : ""] }))), ep ? ` Divan Gücü: ${ep} eylemlik` : " Divan Gücün bitti", h("span", { class: "dipnot" }, ` · her ayın 1'inde +${sayi(o.divanArtisi)} birikir, en çok ${o.epToplam}`)),
    // Karar tablosundan üretilen notlar: bir puandan pahalı kararlar ve bekleme süresi dolmamış salma.
    h("p", { class: "dipnot", "data-is": "karar-notu" }, `Çoğu karar 1 eylemlik güç ister; ${pahaliKararlar(veri)}.`),
    salmaBekleme > 0 ? h("p", { class: "dipnot", "data-is": "salma-bekleme" }, `Salma yılda bir salınır: yeniden salmak için ${salmaBekleme} gün beklemelisin.`) : null,
    hazine,
    taht,
    ep ? h("p", { class: "dipnot" }, "İmar için İller, ihsan ve elçi için Saray, ahit için Kardeşler, gizli işler için Tertip sekmesine bak.") : null,
  );

  // Siyasetler
  const siyasetler = grup(
    U,
    "siyaset",
    GRUPLAR.siyaset.ad,
    `${s.siyasetler.length}/${veri.sabit.enCokSiyaset} yürürlükte`,
    [
    veri.siyasetSirasi.map((id) => {
      const tanim = veri.siyaset[id];
      const acik = s.siyasetler.includes(id);
      const e = liste.find((x) => x.tip === "siyaset" && x.id === id);
      return h(
        "div",
        { class: ["siyaset", acik ? "acik" : ""] },
        h("div", { class: "siyaset-ust" }, h("b", {}, tanim.ad), e ? h("button", { class: "eylem eylem-serbest eylem-kucuk", type: "button", "data-eylem": anahtar(e), "data-tip": "siyaset", onclick: () => U.yap(e) }, e.ac ? "Yürürlüğe koy" : "Kaldır") : h("span", { class: "rozet rozet-notr" }, acik ? "yürürlükte" : "kapalı")),
        h("p", {}, tanim.aciklama),
      );
    }),
    s.durum !== "hukumdar" ? h("p", { class: "dipnot" }, "Siyaset devlet işidir: yürürlüğe koymak için toprak tutan hükümdar olmalısın.") : null,
    ],
    GRUPLAR.siyaset.acik,
  );
  // Tehditler: sana yürüyebilecek kardeşler ve süren kuşatmalar (motorun açık bilgiden çıkardığı liste).
  const tehditListesi = M.tehditler(d, veri);
  const DUZEY = { yuksek: "yüksek", orta: "orta", dusuk: "düşük" };
  const tehdit = tehditListesi.length
    ? h(
        "section",
        { class: "bolum tehditler", "data-tehdit": tehditListesi.length },
        h("h3", {}, simge("ates"), `Tehdit (${tehditListesi.length})`),
        tehditListesi.slice(0, 4).map((t) =>
          h(
            "button",
            { class: `tehdit tehdit-${t.duzey}`, type: "button", onclick: () => U.ilSec(t.bolge) },
            nokta(veri.sehzade[t.kim]?.renk ?? veri.aktor[t.kim]?.renk ?? "#8a7f6a"),
            h(
              "span",
              { class: "tehdit-metin" },
              t.tur === "kusatma"
                ? `${veri.sehzade[t.kim].ad} ${veri.bolge[t.bolge].kisa} kalesini kuşatıyor${t.icerde ? "; içeridesin" : ""}`
                : t.tur === "disguc"
                  ? `${veri.aktor[t.kim].ad} ${veri.bolge[t.bolge].kisa} ${t.duzey === "dusuk" ? "sınırına akın edebilir" : "ilini alabilir: ordun uzakta"}`
                  : `${veri.sehzade[t.kim].ad} ${veri.bolge[t.bolge].kisa} üstüne yürüyebilir`,
            ),
            h("span", { class: "rozet rozet-kotu" }, t.tur === "kusatma" ? `kuşatma %${Math.min(100, Math.round((t.ilerleme / M.kusatmaSuresi(U.durum().bolgeler[t.bolge].kale)) * 100))}` : t.oran == null ? DUZEY[t.duzey] : `güç ${sayi(t.oran)} · ${DUZEY[t.duzey]}`),
          ),
        ),
        tehditListesi.length > 4 ? h("p", { class: "dipnot" }, `ve ${tehditListesi.length - 4} tehdit daha. Ahit, asker ya da ordunun duruşu tehdidi azaltır.`) : h("p", { class: "dipnot" }, "Güç 1'in üstündeyse saldıran üstündür. Ahit, asker ya da ordunun yeri tehdidi azaltır."),
      )
    : null;

  // İlk mevsimin kısa rehberi: ne yapabilirsin?
  const rehber =
    d.tur <= 1 && !d.sonuc
      ? h(
          "section",
          { class: "bolum rehber" },
          h("h3", {}, simge("yardim"), "Bu mevsim ne yapabilirsin?"),
          h(
            "ol",
            { class: "rehber-liste" },
            s.emanet
              ? [h("li", {}, "Rehinesin: yürüyemezsin. Aşağıdan gizlice taraftar topla ya da Saray sekmesinden maiyetine ihsanda bulun."), h("li", {}, "Timur Anadolu'dan çekilince (1403 baharı) serbest kalırsın; o güne akçe ve adam biriktir."), h("li", {}, "Hazır olunca alttaki “Mevsimi bitir”e bas.")]
              : [
                  h("li", {}, s.durum === "hukumdar" ? "Ordun için bir hamle seç: aşağıda sefer açabileceğin iller ve güç oranları yazar (1'in üstü senden yana)." : "Topraksızsın: taraftar topla, ev sahibinin gönlünü al; sınırındaki bir il zayıfsa sefere çık."),
                  h("li", {}, `Üç eylemlik Divan Gücün var (her ay bir eylemlik birikir): asker yaz, salma sal, divan kur; ya da Saray sekmesinden bir beye ihsanda bulun, Kardeşler sekmesinden ahit öner.`),
                  h("li", {}, "Üstteki dört çubuk meşruiyetindir; üstüne gelirsen ya da dokunursan neden değiştiğini görürsün. Hazır olunca “Mevsimi bitir”e bas."),
                ],
          ),
        )
      : null;

  // Vadesi yaklaşan sözler: tutulmayan söz ihanet sayıldığı için divanın en üstünde durur.
  const yakinSozler = M.sozDefteri(d, veri).aciklar.filter((x) => x.kalan <= 2);
  const sozUyarisi = yakinSozler.length
    ? h("section", { class: "bolum soz-uyarisi", "data-is": "soz-uyarisi" }, h("h3", {}, simge("ulema"), `Vadesi yaklaşan söz (${yakinSozler.length})`), yakinSozler.map((x) => h("button", { class: "tehdit tehdit-orta", type: "button", onclick: () => U.aktorAc(x.kime) }, h("span", { class: "tehdit-metin" }, `${x.kimeAd}: ${sozSecenekMetni(U, x)}`), h("span", { class: `rozet rozet-${x.kalan <= 1 ? "kotu" : "notr"}` }, `${x.kalan} mevsim`))))
    : null;
  // Etkenler: olayların bıraktığı süreli etkiler (ad, etki, kalan süre, kaynak olay).
  const etkenler = o.etkenler.length
    ? h(
        "section",
        { class: "bolum etkenler", "data-is": "etkenler" },
        h("h3", {}, simge("gunluk"), `Etkenler (${o.etkenler.length})`),
        o.etkenler.map((e) =>
          h(
            "div",
            { class: "etken", "data-etken": e.id },
            h("div", { class: "etken-ust" }, h("b", {}, e.ad), h("span", { class: "rozetler" }, etkenParcalari(e.etki).map((x) => h("span", { class: `rozet rozet-${x.ton}` }, x.metin))), h("span", { class: "etken-sure" }, e.kalan === null ? t("sure.kalici") : t("etken.kalan", { n: e.kalan, adet: e.kalan }))),
            h("p", {}, e.aciklama, e.kaynak ? ` (${e.kaynak})` : ""),
          ),
        ),
      )
    : null;
  const hizipler = hizipPaneli({ veri, M, hizipler: o.hizipler });
  const mesruiyet = mesruiyetPaneli({ M, degerler: o.sehzadeler[o.oyuncu].mesruiyet, dokum: o.mesruiyetDokumu });
  // Muhafız kolu (ordu kendi ilindeyken): bırak ya da orduya kat.
  const kolIsleri = [...tip("kolAyir"), ...tip("kolTopla")].map((e) => eylemDugmesi(U, e, { simgeAdi: "asker" }));
  const kol = grup(U, "kol", GRUPLAR.kol.ad, isSayisi(kolIsleri.length), kolIsleri, GRUPLAR.kol.acik);
  // Yoldaki ordu kendi grubundadır (GRUPLAR.yol): "Emri geri al" düğmesi ordu emirleriyle karışmaz.
  const yolGrubu = yol ? grup(U, "yol", GRUPLAR.yol.ad, "ordu yolda", [yolKutusu], GRUPLAR.yol.acik) : null;
  return h("div", {}, tehdit, sozUyarisi, rehber, yolGrubu, ordu, kol, etkenler, divan, siyasetler, hizipler, mesruiyet);
}

// ---------------------------------------------------------------------------------------------
export function sekmeIl(U) {
  const { M, veri } = U;
  const d = U.durum();
  const p = d.oyuncu;
  const liste = U.eylemler();
  const secili = U.secim().il;

  const ozetSatiri = (id) => {
    const b = d.bolgeler[id];
    const sahip = b.asi ? b.asi.ad : b.sahip ? (veri.sehzade[b.sahip]?.ad ?? veri.aktor[b.sahip]?.ad) : "Sahipsiz";
    return h("button", { class: ["il-satiri", id === secili ? "secili" : ""], type: "button", "data-il-satiri": id, onclick: () => U.ilSec(id) }, nokta(veri.sehzade[b.sahip]?.renk ?? "#9a8f76"), h("span", { class: "il-ad" }, veri.bolge[id].kisa), h("span", { class: "il-bilgi" }, `${sahip} · gelir ${veri.bolge[id].gelir} · sur ${b.kale}${b.huzursuzluk >= 3 ? ` · huzursuz ${sayi(b.huzursuzluk)}` : ""}`));
  };

  let ayrinti = null;
  if (secili) {
    const tanim = veri.bolge[secili];
    const b = d.bolgeler[secili];
    const beyId = veri.beyBolgesi[secili];
    const bey = beyId && d.aktorler[beyId].hayatta ? beyId : null;
    const sahipAd = b.asi ? `${b.asi.ad} (ayaklanma)` : b.sahip ? (veri.sehzade[b.sahip]?.ad ?? veri.aktor[b.sahip]?.ad) : "Sahipsiz (hisar erleri)";
    const garnizon = M.garnizonGucu(d, veri, secili);
    const kusatma = d.kusatmalar[secili];
    const ordular = veri.sehzadeSirasi.filter((q) => d.sehzadeler[q].hayatta && d.sehzadeler[q].konum === secili);
    const buradaki = liste.filter((e) => (e.tip === "imar" && e.bolge === secili) || ((e.tip === "sefer" || e.tip === "intikal") && e.hedef === secili) || (e.tip === "hucum" && M.kusatmasi(d, p) === secili));
    const bilgi = (ad, deger) => h("div", { class: "bilgi" }, h("span", {}, ad), h("b", {}, deger));
    ayrinti = bolum(
      null,
      h("div", { class: "il-baslik" }, nokta(veri.sehzade[b.sahip]?.renk ?? "#9a8f76"), h("h3", {}, tanim.ad), h("button", { class: "dugme-simge", type: "button", "aria-label": "Seçimi kaldır", onclick: () => U.ilSec(null) }, simge("kapat"))),
      h("p", { class: "satir" }, sahipAd, tanim.payitaht ? " · payitaht" : "", ` · ${tanim.yaka === "rumeli" ? "Rumeli" : "Anadolu"} · ${ARAZI_ADI[tanim.arazi]}`),
      h(
        "div",
        { class: "bilgiler" },
        bilgi("Gelir", `${tanim.gelir} akçe`),
        bilgi("İnsan gücü", tanim.insan),
        bilgi("Sur", `${b.kale} / 4`),
        bilgi("Huzursuzluk", `${sayi(b.huzursuzluk)} / 10`),
        bilgi("Yıkım", `${sayi(b.yikim)} / 5`),
        bilgi("Eserler", Object.entries(b.eser ?? {}).filter(([, n]) => n).map(([k, n]) => `${ESER_ADI[k] ?? k} ${n}`).join(", ") || "yok"),
      ),
      bey
        ? h("button", { class: "aktor-satiri", type: "button", onclick: () => U.aktorAc(bey) }, h("span", { class: "aktor-ad" }, veri.aktor[bey].ad), h("span", { class: "aktor-alt" }, `İlin beyi · sana bağlılığı ${Math.round(d.aktorler[bey].sadakat[p])}`, b.sahip === p ? ` · vergiden sana düşen pay ${yuzde(M.beyPayi(d, veri, secili))}` : ""), cubuk(d.aktorler[bey].sadakat[p], { renk: veri.sehzade[p].renk, isaretler: [M.ESIK.birak, M.ESIK.katil] }))
        : null,
      ordular.length ? h("p", { class: "satir" }, simge("ordu"), ordular.map((q) => `${veri.sehzade[q].ad} (${Math.round(d.sehzadeler[q].asker)} bölük)`).join(", ")) : null,
      kusatma ? h("p", { class: "uyari" }, simge("kusatma"), `Kuşatma altında: ${veri.sehzade[kusatma.kim].ad}. Surlar her gün yıpranıyor: %${Math.min(100, Math.round((kusatma.ilerleme / M.kusatmaSuresi(b.kale)) * 100))}.`) : null,
      b.sahip !== p ? dokumTablosu("Savunan garnizon", garnizon, "", "kotu") : null,
      buradaki.length ? h("div", { class: "eylemler" }, buradaki.map((e) => eylemDugmesi(U, e))) : h("p", { class: "dipnot" }, b.sahip === p ? "Bu ilde şu an yapılabilecek imar ya da hamle yok (eylem puanı, akçe ya da üst sınır)." : "Bu il şu an ordunun erişiminde değil."),
    );
  }

  const benim = veri.bolgeSirasi.filter((id) => d.bolgeler[id].sahip === p);
  const oburleri = veri.bolgeSirasi.filter((id) => d.bolgeler[id].sahip !== p);
  return h("div", {}, ayrinti ?? h("p", { class: "dipnot" }, "Haritadan ya da aşağıdan bir il seç: geliri, beyi, surları ve orada yapabileceklerin görünür."), bolum(`Senin illerin (${benim.length})`, benim.length ? benim.map(ozetSatiri) : h("p", { class: "dipnot" }, "Elinde il yok.")), bolum("Öbür iller", oburleri.map(ozetSatiri)));
}

// ---------------------------------------------------------------------------------------------
export function sekmeSaray(U) {
  const { M, veri } = U;
  const d = U.durum();
  const p = d.oyuncu;
  const s = d.sehzadeler[p];
  const liste = U.eylemler();
  const renk = veri.sehzade[p].renk;

  const makamlar = grup(
    U,
    "makam",
    GRUPLAR.makam.ad,
    `${veri.makamSirasi.filter((m) => s.makamlar[m]).length}/${veri.makamSirasi.length} dolu`,
    veri.makamSirasi.map((m) => {
      const tanim = veri.makam[m];
      const oturan = s.makamlar[m];
      const adaylar = liste.filter((e) => e.tip === "ata" && e.makam === m);
      const sec = adaylar.length
        ? h(
            "select",
            { class: "makam-sec", "aria-label": `${tanim.ad} ata`, "data-tip": "ata", "data-makam": m, onchange: (olay) => olay.target.value && U.yap(adaylar[Number(olay.target.value)]) },
            h("option", { value: "" }, "Değiştir…"),
            adaylar.map((e, i) => h("option", { value: String(i), "data-eylem": anahtar(e) }, e.aktor ? `${veri.aktor[e.aktor].ad} (${M.BECERI_ADI[tanim.beceri].toLocaleLowerCase("tr")} ${veri.aktor[e.aktor].beceri[tanim.beceri]})` : "Makamı boşalt")),
          )
        : null;
      return h("div", { class: "makam" }, h("div", { class: "makam-ust" }, h("b", {}, tanim.ad), sec), oturan ? h("button", { class: "baglanti", type: "button", onclick: () => U.aktorAc(oturan) }, veri.aktor[oturan].ad) : h("span", { class: "bos" }, "boş"), h("p", {}, tanim.etki));
    }),
    GRUPLAR.makam.acik,
  );

  const satir = (id) => {
    const a = veri.aktor[id];
    const k = d.aktorler[id];
    const taraf = k.taraf ? veri.sehzade[k.taraf] : null;
    const eylemler = liste.filter((e) => (e.tip === "lutuf" && e.aktor === id) || (e.tip === "elci" && e.guc === id));
    const baglar = [d.ittifak[p]?.[id] ? "ahitli" : null, d.harac?.[p]?.[id] !== undefined ? "haraç ödüyor" : null, d.evlilik[p]?.[id] ? "akraba" : null, s.saray === id ? "ev sahibin" : null, k.makam && k.taraf === p ? veri.makam[k.makam].ad.toLocaleLowerCase("tr") : null].filter(Boolean);
    return h(
      "div",
      { class: ["aktor", k.taraf === p ? "aktor-benim" : ""], "data-aktor": id },
      h("button", { class: "aktor-satiri", type: "button", onclick: () => U.aktorAc(id) }, h("span", { class: "aktor-ad" }, taraf ? nokta(taraf.renk) : h("span", { class: "nokta nokta-bos" }), a.ad), h("span", { class: "aktor-alt" }, [a.bolge ? veri.bolge[a.bolge].kisa : null, taraf ? `${taraf.ad} safında` : "tarafsız", ...baglar].filter(Boolean).join(" · ")), h("span", { class: "aktor-sayi" }, Math.round(k.sadakat[p])), cubuk(k.sadakat[p], { renk, isaretler: [M.ESIK.birak, M.ESIK.katil] })),
      eylemler.length ? h("div", { class: "aktor-eylemler" }, eylemler.map((e) => eylemDugmesi(U, e, { metin: e.tip === "lutuf" ? "İhsan" : M.ELCI_KISA[e.tur], sinif: "eylem-kucuk" }))) : null,
    );
  };
  const gruplar = ["vezir", "bey", "ucbeyi", "ulema", "tuccar", "disguc"].map((tur) => {
    const idler = veri.aktorSirasi.filter((id) => veri.aktor[id].tur === tur && d.aktorler[id].hayatta).sort((x, y) => Number(d.aktorler[y].taraf === p) - Number(d.aktorler[x].taraf === p) || d.aktorler[y].sadakat[p] - d.aktorler[x].sadakat[p]);
    // Kişiler türüne göre gruplanır; ilk iki grup açık gelir, öbürleri başlığına dokununca açılır.
    const isler = liste.filter((e) => (e.tip === "lutuf" && veri.aktor[e.aktor].tur === tur) || (e.tip === "elci" && veri.aktor[e.guc].tur === tur)).length;
    return grup(U, `kisi-${tur}`, { vezir: "Vezirler ve kullar", bey: "Beyler", ucbeyi: "Uç beyleri", ulema: "Ulema", tuccar: "Tüccarlar", disguc: "Komşu güçler" }[tur], `${idler.length} ${tur === "disguc" ? "güç" : tur === "tuccar" ? "lonca" : "kişi"} · ${isSayisi(isler)}`, idler.map(satir), ACIK_KISI_GRUPLARI.includes(tur));
  });
  const olenler = veri.aktorSirasi.filter((id) => !d.aktorler[id].hayatta);
  return h("div", {}, ailePaneli({ veri, aile: U.ozet().aile }), makamlar, h("p", { class: "dipnot" }, `Sayı, o kişinin sana bağlılığıdır (0-100). Çizgiler: ${M.ESIK.birak} altında efendisini bırakır, ${M.ESIK.katil} üstünde saf tutar. Adına tıklarsan hesabın dökümünü görürsün.`), gruplar, olenler.length ? bolum("Ölenler", h("p", { class: "dipnot" }, olenler.map((id) => veri.aktor[id].ad).join(", "))) : null);
}

/** Aktör penceresini o aktöre ait eylem düğmeleriyle açar. */
export function aktorAc(U, id, ek = {}) {
  const liste = U.eylemler().filter((e) => (e.tip === "lutuf" && e.aktor === id) || (e.tip === "elci" && e.guc === id) || (e.tip === "ata" && e.aktor === id));
  aktorPenceresi(U.P, U, id, liste.map((e) => eylemDugmesi(U, e)), ek);
}

// ---------------------------------------------------------------------------------------------
export function sekmeKardesler(U) {
  const { M, veri } = U;
  const d = U.durum();
  const p = d.oyuncu;
  const o = U.ozet();
  const liste = U.eylemler();
  const kart = (q) => {
    const x = o.sehzadeler[q];
    const s = d.sehzadeler[q];
    const tanim = veri.sehzade[q];
    const kisi = veri.kisi[q];
    if (!x.hayatta) {
      const kayit = d.gunluk.find((g) => g.hedef === q && ["kardes_kani", "infaz"].includes(g.tip)) ?? d.gunluk.findLast((g) => g.hedef === q || g.kim === q);
      return h("article", { class: "kardes kardes-olu", "data-kardes": q }, h("header", {}, nokta(tanim.renk), h("h3", {}, tanim.ad), h("span", { class: "rozet rozet-kotu" }, `öldü · ${M.turAdi(x.olum.tur)}`)), h("p", {}, kayit?.metin ?? "", " ", tarihRozeti(x.olum.etiket, false)));
    }
    const ahit = M.ahitBul(d, p, q);
    const eylemler = liste.filter((e) => (e.tip === "ahit" && e.kardes === q) || (["iade", "infaz", "saliver"].includes(e.tip) && e.hedef === q));
    const kin = Math.round(s.kin[p] ?? 0);
    return h(
      "article",
      { class: "kardes", "data-kardes": q, style: { borderColor: tanim.renk } },
      h("header", {}, nokta(tanim.renk), h("h3", {}, tanim.ad), h("span", { class: "rozet rozet-notr" }, DURUM_ADI[x.durum])),
      h("p", { class: "satir" }, sehzadeHali(U, q), x.ilan ? " · hükümdarlığını ilan etti" : "", x.kan ? ` · elinde ${x.kan} kardeş kanı` : ""),
      h("div", { class: "bilgiler" }, h("div", { class: "bilgi" }, h("span", {}, "İl"), h("b", {}, x.iller.length)), h("div", { class: "bilgi" }, h("span", {}, "Asker"), h("b", {}, x.asker)), h("div", { class: "bilgi" }, h("span", {}, "Güç payı"), h("b", {}, `%${x.gucPayi}`)), h("div", { class: "bilgi", title: kinMetni(tanim.ad, kin, M.KIN_ESIGI) }, h("span", {}, "Sana kini"), h("b", { class: kin >= M.KIN_ESIGI ? "kotu" : kin <= -5 ? "iyi" : "" }, kin <= -5 ? "dost" : kin < 10 ? "yok" : kin))),
      h("div", { class: "mini-cubuklar" }, M.MESRUIYET.map((m) => h("div", { class: "mini-cubuk", title: `${M.MESRUIYET_ADI[m]} ${Math.round(x.mesruiyet[m])}` }, h("span", {}, M.MESRUIYET_ADI[m]), cubuk(x.mesruiyet[m], { renk: tanim.renk }), h("b", {}, Math.round(x.mesruiyet[m]))))),
      ahit ? h("p", { class: "satir" }, simge("zincir"), `${M.AHIT_ADI[ahit.tur]}: ${M.turAdi(Math.min(43, ahit.bitis))} sonuna dek`) : null,
      eylemler.length
        ? h(
            "div",
            { class: "eylemler" },
            eylemler.map((e) => {
              if (e.tip !== "ahit") return eylemDugmesi(U, e, { sinif: e.tip === "infaz" ? "eylem-kan" : "" });
              // Kardeşin yanıtı düz kuraldır (ahitDegerlendir): önceden gösterilir, böylece boşa eylem harcanmaz.
              const yanit = M.ahitDegerlendir(d, veri, q, p, e.tur);
              return h("div", { class: "ahit-onerisi" }, eylemDugmesi(U, e), h("span", { class: ["rozet", yanit.kabul ? "rozet-iyi" : "rozet-kotu"] }, yanit.kabul ? `Kabul eder: ${AHIT_NEDENI[yanit.neden] ?? ""}` : `Reddeder: ${AHIT_NEDENI[yanit.neden] ?? ""}`));
            }),
          )
        : null,
      kisi ? h("details", { class: "kaynak-notu" }, h("summary", {}, "Tarihte"), h("p", {}, [kisi.rol, kisi.not].filter(Boolean).join(" ")), kisi.celiski ? h("p", {}, tarihRozeti(null, true), " ", kisi.celiski.konu, ": ", kisi.celiski.versiyonlar.map((v) => v.iddia).join(" / ")) : null) : null,
    );
  };
  const ben = o.sehzadeler[p];
  return h(
    "div",
    {},
    bolum(null, h("p", { class: "satir" }, nokta(veri.sehzade[p].renk), h("b", {}, veri.sehzade[p].ad), ` · ${sehzadeHali(U, p)} · ${ben.iller.length} il · güç payı %${ben.gucPayi}`, ben.kan ? ` · elinde ${ben.kan} kardeş kanı` : "")),
    veri.sehzadeSirasi.filter((q) => q !== p).map(kart),
    h("p", { class: "dipnot" }, `Ahit ${M.AHIT_SURESI / 4} yıl sürer. Kini ${M.KIN_ESIGI} ve üstünde olan kardeş ahit kabul etmez ve seni öncelikli hedef sayar. Ahit önerirken düğmede kardeşin ne diyeceği yazar.`),
  );
}

// ---------------------------------------------------------------------------------------------
export function sekmeTertip(U) {
  const { M, veri } = U;
  const d = U.durum();
  const p = d.oyuncu;
  const s = d.sehzadeler[p];
  const liste = U.eylemler();
  const aktif = U.ozet().tertipler;
  const tertipKarti = (t) => {
    const hiz = M.tertipHizi(d, veri, t);
    const uygula = liste.find((e) => e.tip === "tertipUygula" && e.id === t.id);
    const birak = liste.find((e) => e.tip === "tertipBirak" && e.id === t.id);
    const ortaklar = M.sucOrtaklari(d, veri, t.kim, t.hedef);
    return h(
      "article",
      { class: ["tertip", t.hazir ? "hazir" : ""], "data-tertip": t.id },
      h("header", {}, h("b", {}, veri.tertipTuru[t.tur].ad), h("span", { class: "rozet rozet-notr" }, t.hazir ? "hazır" : `%${Math.round(t.guc)}`)),
      h("p", {}, t.metin),
      cubuk(t.guc, { renk: "#6b2a1c" }),
      h("p", { class: "satir kucuk" }, `Mevsimde +${sayi(hiz.toplam)} · açığa çıkma ${yuzde(M.kesifOlasiligi(d, veri, t))} · tutma olasılığı ${yuzde(M.tertipBasariOlasiligi(d, veri, t))}`, ortaklar.length ? ` · suç ortakları: ${ortaklar.map((id) => veri.aktor[id].ad).join(", ")}` : ""),
      h("div", { class: "eylemler" }, uygula ? eylemDugmesi(U, uygula, { metin: "Şimdi uygula", sinif: "eylem-kan" }) : null, birak ? eylemDugmesi(U, birak, { metin: "Vazgeç", sinif: "eylem-kucuk" }) : null),
    );
  };
  const yeni = liste.filter((e) => e.tip === "tertip");
  const tureGore = veri.tertipSirasi.map((tur) => {
    const secenekler = yeni.filter((e) => e.tur === tur);
    if (!secenekler.length) return null;
    const tanim = veri.tertipTuru[tur];
    return h("details", { class: "tertip-turu" }, h("summary", {}, h("b", {}, tanim.ad), h("span", { class: "eylem-bedel" }, simge("akce"), tanim.maliyet), h("span", { class: "rozet rozet-notr" }, `${secenekler.length} hedef`)), h("p", {}, tanim.aciklama), h("div", { class: "eylemler" }, secenekler.map((e) => eylemDugmesi(U, e, { metin: e.metin.replace("Tertip kur: ", "") }))));
  });
  const tedbir = liste.find((e) => e.tip === "tedbir");
  return h(
    "div",
    {},
    bolum(`Kurduğun tertipler (${aktif.length}/${veri.sabit.enCokTertip})`, aktif.length ? aktif.map(tertipKarti) : h("p", { class: "dipnot" }, "Yürüyen tertibin yok. Tertip mevsim mevsim olgunlaşır; subaşın ve hedefin yakınındaki suç ortakları işi hızlandırır, hedefin subaşısı ve tedbiri açığa çıkarabilir.")),
    bolum("Yeni tertip", tureGore.some(Boolean) ? tureGore : h("p", { class: "dipnot" }, d.bekleyen.length ? "Önce önündeki kararı ver." : s.emanet ? "Rehineyken tertip kuramazsın." : "Şu an kurulabilecek tertip yok (eylem puanı, akçe ya da tertip sınırı).")),
    entrikaPaneli({ veri, rapor: U.ozet().casusRaporu }),
    bolum("Tedbir", h("p", { class: "satir" }, simge("tertip"), `Tedbir düzeyin ${s.tedbir}. Her düzey, sana kurulan tertiplerin açığa çıkma olasılığını artırır ve tutma olasılığını düşürür.`), tedbir ? eylemDugmesi(U, tedbir, { simgeAdi: "tertip" }) : null),
  );
}

// ---------------------------------------------------------------------------------------------
export function sekmeHedefler(U) {
  const { M, veri } = U;
  const d = U.durum();
  const hedefler = M.hedefDurumu(d, veri, d.oyuncu);
  const DURUM = { tamam: ["tamamlandı", "iyi"], acik: ["açık", "notr"], kilitli: ["kilitli", "kotu"] };
  return h(
    "div",
    {},
    h("p", { class: "dipnot" }, "Hedefler şehzadene özgü yol haritasıdır: zorunlu değildir, ama her biri bir ödül verir ve çoğu tarihteki bir dönemece dayanır."),
    hedefPaneli({ hedefler, ana: M.anaHedefDurumu(d, veri, d.oyuncu) }),
    hedefler.map((x) =>
      h(
        "article",
        { class: `hedef hedef-${x.durum}`, "data-hedef": x.id },
        h("header", {}, h("b", {}, x.ad), h("span", { class: `rozet rozet-${DURUM[x.durum][1]}` }, DURUM[x.durum][0]), tarihRozeti(x.etiket, false)),
        h("p", {}, x.aciklama),
        h("p", { class: "satir kucuk" }, "Ödül: ", etkiRozetleri(veri, x.odul) ?? "itibar"),
        x.durum === "kilitli" && x.onkosul.length ? h("p", { class: "satir kucuk" }, `Önce: ${x.onkosul.map((id) => veri.hedef[id].ad).join(", ")}`) : null,
      ),
    ),
  );
}

// ---------------------------------------------------------------------------------------------
export function sekmeDefter(U) {
  const { M, veri } = U;
  const d = U.durum();
  const p = d.oyuncu;
  const o = U.ozet();
  const ben = o.sehzadeler[p];
  const ist = d.istatistik;
  const yillar = d.gunluk.filter((g) => g.tip === "yil_sonu");
  const sapmalar = M.tarihtenSapma(d, veri);
  const net = ben.gelir - ben.gider;
  return h(
    "div",
    {},
    bolum("Hazine", h("p", { class: "satir" }, simge("akce"), h("b", {}, `${ben.akce} akçe`), ` · mevsimlik net `, h("b", { class: net >= 0 ? "iyi" : "kotu" }, isaretli(net))), h("div", { class: "iki-sutun" }, dokumTablosu("Mevsimlik gelir", M.gelirDokumu(d, veri, p)), dokumTablosu("Mevsimlik gider", M.giderDokumu(d, veri, p), "", "kotu")), h("p", { class: "dipnot" }, "Ulufe ödenemezse ordu dağılmaya başlar.")),
    bolum("Bu oyunun sayıları", h("div", { class: "sayaclar" }, [["Muharebe", ist.muharebe], ["Kuşatma", ist.kusatma], ["Saf değiştiren", ist.saf], ["Tertip", ist.tertip], ["İsyan", ist.isyan], ["Görülen olay", d.gorulenKartlar.length]].map(([k, v]) => h("div", { class: "sayac" }, h("b", {}, v), h("span", {}, k))))),
    bolum("Söz defteri", sozDefteriBolumu(U)),
    bolum("Vakayiname", h("p", { class: "dipnot" }, "Her yılın sonunda bu oyunun vakayinamesine bir bölüm eklenir."), h("button", { class: "dugme dugme-ikincil", type: "button", "data-is": "vakayiname", onclick: () => U.vakayiname() }, simge("gunluk"), `Vakayinameyi oku (${yillar.length} bölüm)`)),
    bolum("Yıl sonu tabloları", yillar.length ? yillar.toReversed().map((y, i) => h("details", { open: i === 0 }, h("summary", {}, `${y.veri.yil} · fetretin ${y.veri.saltanatYili}. yılı`), yilTablosu(U, y))) : h("p", { class: "dipnot" }, "İlk tablo 1403 yazı bitince gelir.")),
    bolum("Tarihte öyle olmamıştı", sapmalar.length ? h("ul", { class: "sapmalar" }, sapmalar.map((x) => h("li", {}, x.metin))) : h("p", { class: "dipnot" }, "Şu ana dek ana hatlarıyla tarihin izindesin."), h("p", { class: "dipnot" }, `Kip: ${d.mod === "tarihi" ? "tarihî" : "alternatif"} · zorluk: ${veri.zorluk[d.zorluk].ad} · tohum: ${d.tohum}`)),
    h("button", { class: "dugme dugme-ikincil", type: "button", onclick: () => kaynaklarPenceresi(U.P, U) }, simge("ulema"), "Kaynakça"),
  );
}

// ---------------------------------------------------------------------------------------------
const SUZGECLER = [
  { id: "hepsi", ad: "Hepsi", tip: null },
  { id: "savas", ad: "Savaş", tip: ["sefer", "meydan", "garnizon", "yerel", "hucum", "kusatma", "kusatma_kalkti", "il_dustu", "baskent", "karsilama", "cozulme", "meydan_ihaneti", "akin", "capul", "teslim", "intikal"] },
  { id: "saray", ad: "Saray", tip: ["saf_degisimi", "lutuf", "ata", "atama", "tertip", "tertip_sonuc", "tertip_hazir", "tertip_acik", "tedbir", "siyaset", "divan", "ilan", "vergi", "imar", "ulufe", "ucretli", "ucretli_bitti", "hedef", "isyan"] },
  { id: "kardes", ad: "Kardeşler", tip: ["kardes_kani", "infaz", "esir", "hapis", "saliver", "saliverme", "kacis", "iade", "ahit", "ahit_ret", "ahit_bozuldu", "ahit_bitti", "siginma", "surgun", "emanet", "iddiaci"] },
  { id: "dunya", ad: "Dünya ve olaylar", tip: ["dunya", "kart", "yil_sonu", "ittifak", "evlilik", "elci", "baslangic", "son"] },
];

export function sekmeGunluk(U) {
  const d = U.durum();
  const suzgec = SUZGECLER.find((x) => x.id === U.secim().suzgec) ?? SUZGECLER[0];
  const gorunen = d.gunluk.filter((g) => (!g.gizli || g.kim === d.oyuncu) && !["durus", "bekle"].includes(g.tip) && (!suzgec.tip || suzgec.tip.includes(g.tip)));
  const sinir = U.secim().gunlukSiniri ?? 120;
  const son = gorunen.slice(-sinir).toReversed();
  const gruplar = [];
  for (const g of son) {
    if (gruplar.at(-1)?.zaman !== g.zaman) gruplar.push({ zaman: g.zaman, kayitlar: [] });
    gruplar.at(-1).kayitlar.push(g);
  }
  return h(
    "div",
    {},
    h("div", { class: "suzgecler", role: "group", "aria-label": "Günlük süzgeci" }, SUZGECLER.map((x) => h("button", { class: ["suzgec", x.id === suzgec.id ? "secili" : ""], type: "button", "aria-pressed": String(x.id === suzgec.id), "data-suzgec": x.id, onclick: () => U.secimDegistir({ suzgec: x.id }) }, x.ad))),
    gruplar.map((gr) => h("section", { class: "gunluk-grubu" }, h("h3", {}, gr.zaman), h("ul", { class: "haberler" }, gr.kayitlar.toReversed().map((g) => gunlukSatiri(U, g))))),
    gorunen.length > sinir ? h("button", { class: "dugme dugme-ikincil", type: "button", onclick: () => U.secimDegistir({ gunlukSiniri: sinir + 200 }) }, "Daha eski kayıtlar") : null,
    !gorunen.length ? h("p", { class: "dipnot" }, "Bu süzgeçte kayıt yok.") : null,
  );
}

export const SEKME_CIZICI = { divan: sekmeDivan, il: sekmeIl, saray: sekmeSaray, kardesler: sekmeKardesler, tertip: sekmeTertip, hedefler: sekmeHedefler, defter: sekmeDefter, gunluk: sekmeGunluk };

export { cubuk, nokta, sehzadeHali, anahtar };
