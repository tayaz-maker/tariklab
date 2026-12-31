// FETRET arayüz v2: kabuk. Ekranları kurar (şehzade seçimi, oyun), bağdaştırıcıya abone olur, saati karede yürütür.
// Oyun durumu yalnız durum-adaptoru.js üzerinden okunur. Eski arayüz dosyalarına (arayuz/*.js, stil.css) dokunulmaz.

import { yukle } from "./durum-adaptoru.js";
import { doldur, h, isaretli } from "./dom.js";
import { ipucuKapat, ipucuKur, ipucuYenile, odagiGeriVer } from "./ipucu.js";
import { ustCubukKur } from "./ust-cubuk.js";
import { secimEkraniKur } from "./secim.js";
import { olayPenceresiKur } from "./olay.js";
import { sekmeleriKur } from "./sekme.js";
import { cekmeceKur } from "./cekmece.js";
import { panellerKur } from "./paneller.js";
import { pencereKur } from "./pencere.js";
import { kisiPortresi } from "./portre.js";
import { ikon } from "../../tasarim/ikon.js";
import { haritaBolumuKur, haritaModuluYukle } from "./harita-bolmesi.js";
import { isKuyruguKur } from "./is-kuyrugu.js";
import { parlat, rehberKur } from "./rehber.js";
import { gecisKur } from "./gecis.js";
import { yolSeridiKur } from "./yol-seridi.js";
import { DIL_ANAHTARI, PORTAL_DIL_ANAHTARI, dil, m } from "./metin.js";

const BILDIRIM_SURESI = 5200;
/** "Hareketi azalt" tercihi (Ayarlar penceresi): html[data-hareket="az"] canlandırmaları kapatır. */
const HAREKET_ANAHTARI = "tariklab.fetret.v2.hareket";
/**
 * "Tarihte olan / alternatif" rozeti karar anında gizlidir (tarih bir cevap anahtarı değil): seçim yapıldıktan sonra
 * günlükte ve vakayinamede görünür. Ayarlar'dan açılabilir: html[data-tarih-rozeti="goster"].
 */
const TARIH_ROZETI_ANAHTARI = "tariklab.fetret.v2.tarihRozeti";
/** Dil değişince sayfa yeniden açılır; bu oturum işareti varsa açılışta otomatik kayıttan sürdürülür. */
const DIL_SURDUR_ANAHTARI = "tariklab.fetret.v2.dilSurdur";
/**
 * İlk adımlar rehberi (rehber.js) bu tarayıcıda bir kez açılır: seçim ekranından oyun başlatan oyuncuya, açılış kararları
 * bitince. Adresten hızlı başlatılan oyunda (sınama, paylaşılan bağlantı) çıkmaz.
 */
const REHBER_ANAHTARI = "tariklab.fetret.v2.rehber";

function guvenliDepo() {
  try {
    const d = window.localStorage;
    d.getItem("tariklab.fetret.v2.sinama");
    return d;
  } catch {
    return null;
  }
}

const BILDIRIM_EN_COK = 3; // aynı anda görünen balon
const BILDIRIM_EN_COK_DAR = 1; // telefonda tek balon: üst üste binen balonlar haritayı örtüyordu; fazlası kuyrukta bekler
const BILDIRIM_SURESI_DAR = 3400; // telefonda balonlar sırayla görünür: kuyruk uzamasın diye daha kısa
/** Telefon, dik ya da yatay (v2.css'teki koşullar). */
const telefonMu = () => window.innerWidth < 600 || window.matchMedia("(max-height: 480px) and (orientation: landscape)").matches;
const bildirimEnCok = () => (telefonMu() ? BILDIRIM_EN_COK_DAR : BILDIRIM_EN_COK);
const BILDIRIM_KUYRUK = 6; // bekleyen balon; fazlası gelirse en eskisi düşer
const BILDIRIM_KENAR = 12; // balon ile pencere ve ekran kenarı arasındaki boşluk (CSS pikseli)
const BILDIRIM_EN_AZ_EN = 224; // pencerenin yanında balona yetecek en dar yer
const BILDIRIM_EN_COK_EN = 448; // balon alanının en çok eni (v2.css: 28rem)
const BILDIRIM_KENAR_EN = 352; // harita kenarındaki balon sütununun eni (22rem)
/** Aynı ana yığılan balonlar zamana yayılır: iki balonun görünmesi arasında en az bu kadar süre (ms) geçer. */
const BILDIRIM_ARALIK = 900;
/** Bir günün ya da mevsimin haberlerinden en çok bu kadarı balon olur (gerisi Günlük'te); bir yazışta en çok bu kadar yüz tepki verir. */
const BILDIRIM_HABER = 4;
const BILDIRIM_YUZ = 2;
/**
 * Saat, oyuncunun bir iş görmesi için kendiliğinden durduysa (karar, savaş raporu, açılan pencere) iş bitince bu kadar
 * sonra yeniden akar: Paradox oyunlarındaki gibi oyun karar verince kaldığı yerden sürer. Oyuncunun kendi duraklatması
 * (düğme, Boşluk), sekmeden çıkış ve dikkat çeken duruşlar (mevsim özeti, sınırda düşman, kuşatma sonucu) saati durgun
 * bırakır.
 */
export const OTO_SURDUR_MS = 700;
/** Saat akarken açık panel en çok bu sıklıkta (ms) yeniden çizilir; saat durunca hemen yenilenir. */
export const PANEL_ARALIK = 900;
const OTO_SURDUR_NEDENLERI = new Set(["karar_olayi", "muharebe"]);
/** Balon olmayan haberler: aynı şeyi haritanın üstünde açılan şerit söyler (gecis.js). */
const SERITLI_HABERLER = new Set(["il_dustu", "disguc_fetih", "sefer", "hucum", "kusatma"]);
/** Mevsim kimliği → şeridin simgesi (mevsim özeti kapalıyken). */
const MEVSIM_SIMGESI = { guz: "sonbahar", kis: "kis", ilkbahar: "ilkbahar", yaz: "yaz" };

/**
 * Kısa bildirimler (karar sonrası haberler, uyarılar). Ekran okuyucuya kibarca okunur.
 *
 * Pencere açıkken (karar penceresi ya da oyuncunun açtığı pencere) balonlar pencereyi örtmez: pencerenin dışındaki boş
 * yerde durur (geniş ekranda yanında, dar ekranda altında ya da üstünde). Yer yoksa (telefonda pencere tam ekrandır)
 * kuyruğa girer ve pencere kapanınca gösterilir; kararın sonucu zaten pencerenin içinde yazar.
 * Dönen işlev balon ekler; `yerlestir()` pencere açılıp kapandıkça çağrılır, `temizle()` oyun ekranı kalkınca.
 */
function bildirimAlaniKur(kok, { simdi = () => performance.now() } = {}) {
  const alan = h("div", { class: "v2-bildirimler", role: "status", "aria-live": "polite", "data-is": "bildirimler", "data-yer": "olagan" });
  kok.append(alan);
  const kuyruk = []; // { metin, tur, yuz?, tikla? }
  let sonGosterim = -Infinity;
  let aralikZamani = null;
  const sureler = new Map(); // balon öğesi → { b, zaman }
  const icerikBoyu = () => (alan.children.length ? alan.lastElementChild.getBoundingClientRect().bottom - alan.firstElementChild.getBoundingClientRect().top : 0);
  // Yer daralınca (telefonda ipucu sayfası açılınca alan kısalır, v2.css) sığmayan en eski balonlar kalkar; yarım
  // kırpılmış balon kalmaz. En yeni balon hep kalır.
  const sigdir = () => {
    while (alan.children.length > 1 && icerikBoyu() > alan.clientHeight + 1) kaldir(alan.firstElementChild, false);
  };
  const pencereAcik = () => document.documentElement.dataset.pencere === "1";
  const pencereler = () => [...document.querySelectorAll('.v2-pencere-katmani [role="dialog"]')].filter((p) => p.getClientRects().length);

  /** Açık pencerelerin dışında balona kalan yer: { yer, sol, ust, en, boy } (CSS pikseli) ya da null. */
  function bosYer() {
    const kutular = pencereler().map((p) => p.getBoundingClientRect());
    if (!kutular.length) return null;
    const [W, Y] = [document.documentElement.clientWidth, window.innerHeight];
    const p = { sol: Math.min(...kutular.map((r) => r.left)), sag: Math.max(...kutular.map((r) => r.right)), ust: Math.min(...kutular.map((r) => r.top)), alt: Math.max(...kutular.map((r) => r.bottom)) };
    const olcu = (ad) => parseFloat(document.documentElement.style.getPropertyValue(ad)) || 0;
    const [ustCubuk, altSerit] = [olcu("--v2-ust-yukseklik"), olcu("--v2-alt-yukseklik")];
    const K = BILDIRIM_KENAR;
    const enCok = Math.min(BILDIRIM_EN_COK_EN, W - 2 * K);
    // Yanında: pencerenin sağı, olmazsa solu; balonlar alt şeridin üstünden yukarı dizilir.
    const yan = (bos) => Math.min(enCok, bos - 2 * K);
    const yanBoy = Y - ustCubuk - altSerit - 2 * K;
    if (yan(W - p.sag) >= BILDIRIM_EN_AZ_EN && yanBoy > 0) return { yer: "yan", sol: p.sag + K, ust: ustCubuk + K, en: yan(W - p.sag), boy: yanBoy };
    if (yan(p.sol) >= BILDIRIM_EN_AZ_EN && yanBoy > 0) return { yer: "yan", sol: p.sol - K - yan(p.sol), ust: ustCubuk + K, en: yan(p.sol), boy: yanBoy };
    // Altında ya da üstünde (hangisi genişse): balon sığacak kadar yer varsa gösterilir, yoksa kuyrukta bekler.
    const sol = (W - enCok) / 2;
    const [altBoy, ustBoy] = [Y - p.alt - 2 * K, p.ust - ustCubuk - 2 * K];
    if (altBoy >= ustBoy && altBoy > 0) return { yer: "alt", sol, ust: p.alt + K, en: enCok, boy: altBoy };
    if (ustBoy > 0) return { yer: "ust", sol, ust: ustCubuk + K, en: enCok, boy: ustBoy };
    return null;
  }

  /**
   * Pencere yokken balonların yeri haritanın kenarıdır: harita ile panel yan yanaysa (geniş ekran) balonlar haritanın
   * panele bakan kenarına, kardeş şeridinin üstüne dizilir; haritayı ortadan bölmez, paneli örtmez. Harita ekranı boydan
   * boya kaplıyorsa (telefon) null döner: balonlar alt gezintinin üstünde, haritanın alt kenarında kalır (v2.css).
   */
  function haritaKenari() {
    const harita = document.querySelector('[data-is="harita"]');
    const r = harita?.getBoundingClientRect();
    const W = document.documentElement.clientWidth;
    if (!r || !r.width || r.width > W - BILDIRIM_EN_AZ_EN || r.width < BILDIRIM_EN_AZ_EN + 2 * BILDIRIM_KENAR) return null;
    const en = Math.min(BILDIRIM_KENAR_EN, r.width - 2 * BILDIRIM_KENAR);
    const sag = document.documentElement.dir === "rtl" ? r.left + BILDIRIM_KENAR + en : r.right - BILDIRIM_KENAR;
    // Haritanın altındaki satırlar (rehber açıksa o, yoksa kardeş şeridi) örtülmez.
    const serit = [...harita.querySelectorAll('[data-is="rehber"], [data-is="kardes-seridi"]')].map((x) => x.getBoundingClientRect()).find((x) => x.height);
    const altKenar = serit?.height ? serit.top : r.bottom;
    return { yer: "kenar", sol: sag - en, ust: r.top + BILDIRIM_KENAR, en, boy: Math.max(96, altKenar - r.top - 2 * BILDIRIM_KENAR), taban: window.innerHeight - altKenar + BILDIRIM_KENAR };
  }

  function kaldir(el, sonraki = true) {
    clearTimeout(sureler.get(el)?.zaman);
    sureler.delete(el);
    el.remove();
    if (sonraki) bosalt();
  }
  /**
   * Balonu gösterir. Pencere açıkken pencerenin dışındaki yere, görünen balonlarla birlikte sığmazsa göstermez (false):
   * çağıran kuyruğa koyar, görünenin süresi dolunca ya da pencere kapanınca sırası gelir; görünen balon okunmadan
   * silinmez. Pencere yokken sığmayan en eski balonlar kalkar.
   */
  function goster(b) {
    // Yüzlü balon (meşruiyet tepkisi): ilgili kişinin portresi kızarır ya da aydınlanır, balon o kişinin ağzındandır;
    // dokununca kişi penceresi açılır.
    const el = b.yuz
      ? h(
          "button",
          { type: "button", class: ["v2-bildirim", "v2-bildirim-yuz", `v2-bildirim-${b.tur}`], "data-kisi": b.yuz.id, "data-ton": b.tur === "uyari" ? "kotu" : "iyi", onclick: () => b.tikla?.() },
          h("span", { class: "v2-bildirim-portre" }, kisiPortresi(b.yuz.id, { boy: "liste", ad: b.yuz.ad }) ?? ikon("saray")),
          h("span", { class: "v2-bildirim-govde" }, h("strong", {}, b.yuz.ad), h("span", {}, b.metin)),
        )
      : b.tikla
        ? // Yeri olan haber (il düştü, savaş, akın): dokununca harita o ile kayar. Kenarı haberin sahibinin renginde.
          h(
            "button",
            { type: "button", class: ["v2-bildirim", "v2-bildirim-yer", `v2-bildirim-${b.tur}`], "data-kim": b.kim ?? "", "aria-label": b.etiket ?? m("bildirim.haritada", { metin: b.metin }), onclick: () => b.tikla?.() },
            h("span", { class: "v2-bildirim-nokta", "aria-hidden": "true" }),
            h("span", { class: "v2-bildirim-metin" }, b.metin),
          )
        : h("p", { class: ["v2-bildirim", `v2-bildirim-${b.tur}`] }, b.metin);
    alan.append(el);
    if (!pencereAcik()) sigdir();
    else if (icerikBoyu() > alan.clientHeight + 1) {
      el.remove();
      return false;
    }
    sureler.set(el, { b, zaman: setTimeout(() => kaldir(el), b.sure ?? (telefonMu() ? BILDIRIM_SURESI_DAR : BILDIRIM_SURESI)) });
    sonGosterim = simdi();
    return true;
  }
  /** Bekleyen balonları, yer oldukça ve en çok üçü görünecek biçimde gösterir. */
  function bosalt() {
    clearTimeout(aralikZamani);
    aralikZamani = null;
    while (kuyruk.length && alan.dataset.yer !== "yok" && alan.children.length < bildirimEnCok()) {
      // Zamana yayma: bir önceki balonun üstünden BILDIRIM_ARALIK geçmeden sıradaki görünmez.
      const bekle = sonGosterim + BILDIRIM_ARALIK - simdi();
      if (bekle > 0) {
        aralikZamani = setTimeout(bosalt, bekle);
        break;
      }
      if (!goster(kuyruk[0])) break;
      kuyruk.shift();
    }
  }
  function beklet(b) {
    kuyruk.push(b);
    while (kuyruk.length > BILDIRIM_KUYRUK) kuyruk.shift();
  }

  // Açık pencerenin boyu değişince (karar → sonuç, başka pencere türü) yer yeniden ölçülür.
  let izlenen = [];
  const gozlem = typeof ResizeObserver === "function" ? new ResizeObserver(() => yerlestir()) : null;
  function yerlestir() {
    const acik = pencereAcik();
    const yer = acik ? bosYer() : haritaKenari();
    const stil = alan.style;
    for (const [ad, deger] of [["sol", yer?.sol], ["ust", yer?.ust], ["en", yer?.en], ["boy", yer?.boy]]) {
      if (yer) stil.setProperty(`--v2-bildirim-${ad}`, `${Math.round(deger)}px`);
      else stil.removeProperty(`--v2-bildirim-${ad}`);
    }
    if (yer?.taban !== undefined) stil.setProperty("--v2-bildirim-taban", `${Math.round(yer.taban)}px`);
    else stil.removeProperty("--v2-bildirim-taban");
    alan.dataset.yer = !acik ? (yer?.yer ?? "olagan") : (yer?.yer ?? "yok");
    const simdi = acik ? pencereler() : [];
    if (gozlem && (simdi.length !== izlenen.length || simdi.some((p, i) => p !== izlenen[i]))) {
      gozlem.disconnect();
      for (const p of simdi) gozlem.observe(p);
      izlenen = simdi;
    }
    // Yer kalmadıysa ya da daraldıysa görünen balonlar kuyruğun başına döner; yer açılınca tam süreleriyle gösterilir.
    if (acik && (!yer || icerikBoyu() > alan.clientHeight + 1)) {
      const geri = [...alan.children].map((el) => sureler.get(el)?.b).filter(Boolean);
      for (const el of [...alan.children]) kaldir(el, false);
      kuyruk.unshift(...geri);
      while (kuyruk.length > BILDIRIM_KUYRUK) kuyruk.shift();
    }
    bosalt();
  }
  if (typeof ResizeObserver === "function") new ResizeObserver(sigdir).observe(alan);
  window.addEventListener("resize", yerlestir);

  const bildir = (metin, tur = "notr", { yuz = null, tikla = null, kim = null, sure = null, etiket = null } = {}) => {
    if (!metin) return;
    const b = { metin, tur, yuz, tikla, kim, sure, etiket };
    if (!pencereAcik()) yerlestir();
    // Sırada bekleyen eski balon varken yenisi öne geçmez (kısa yeni balon dar yere sığıp eskinin önüne düşüyordu).
    // Az önce bir balon çıktıysa yenisi sıraya girer: aynı ana yığılan haberler art arda, aralıkla görünür.
    if (alan.dataset.yer === "yok" || kuyruk.length || sonGosterim + BILDIRIM_ARALIK > simdi()) {
      beklet(b);
      return bosalt();
    }
    // Yer var: yeni balon hemen görünür, üçten fazlaysa en eskisi kalkar.
    while (alan.children.length >= bildirimEnCok()) kaldir(alan.firstElementChild, false);
    if (!goster(b)) beklet(b);
  };
  bildir.yerlestir = yerlestir;
  bildir.temizle = () => {
    clearTimeout(aralikZamani);
    aralikZamani = null;
    sonGosterim = -Infinity;
    kuyruk.length = 0;
    for (const el of [...alan.children]) kaldir(el, false);
  };
  return bildir;
}

export async function baslat(kok = document.getElementById("v2-kok")) {
  // Sözlük henüz yüklenmedi: sayfanın kendi "yükleniyor" satırı (index.html) kalır.
  if (!kok.childElementCount) kok.append(h("p", { class: "v2-yukleniyor", role: "status" }, "…"));
  // Harita modülü (veri ve biçemiyle) seçim ekranı açıkken iner; yüklenemezse harita bölmesi hatayı kendisi gösterir.
  haritaModuluYukle(location.search).catch(() => {});
  const depo = guvenliDepo();
  let A;
  // Tarayıcının boş anına bırakılan işler (otomatik kayıt, gün işçisinin açılması): oyuncunun gördüğü kareyi bekletmez.
  const ertele = (is) => (typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(() => is(), { timeout: 1200 }) : setTimeout(is, 160));
  try {
    A = await yukle({ sorgu: location.search, depo, ertele });
  } catch (hata) {
    const metin = m("uygulama.hata", { hata: hata.message });
    doldur(kok, h("p", { class: "v2-hata", role: "alert" }, metin === "uygulama.hata" ? hata.message : metin));
    throw hata;
  }
  try {
    if (depo?.getItem(HAREKET_ANAHTARI) === "az") document.documentElement.dataset.hareket = "az";
    if (depo?.getItem(TARIH_ROZETI_ANAHTARI) === "goster") document.documentElement.dataset.tarihRozeti = "goster";
  } catch {
    /* depo okunamadı: aygıtın ayarı geçerli */
  }
  // Etkin dil: sayfanın dili (ekran okuyucu, heceleme, yazı tipi seçimi). Sekme başlığı (index.html) dilden bağımsızdır.
  document.documentElement.lang = dil();
  for (const el of document.querySelectorAll(".v2-yukleniyor")) el.textContent = m("uygulama.yukleniyor");
  ipucuKur(document.body);
  const bildir = bildirimAlaniKur(document.body);

  /**
   * Dil seçici (açılış ekranı, Ayarlar): tercih yazılır, oyun sürüyorsa otomatik kayda alınır ve sayfa yeni dille
   * yeniden açılır (sözlük ve içerik çevirisi baştan yüklenir); açılışta kayıttan sürdürülür. Adreste `?dil=` varsa o
   * da yeni dile çevrilir (yoksa adres değeri kayıtlı tercihin önüne geçerdi).
   */
  function diliDegistir(kod) {
    try {
      depo?.setItem(DIL_ANAHTARI, kod);
    } catch {
      /* depo kapalı: yalnız adres değeriyle geçerli */
    }
    const adres = new URL(location.href);
    if (adres.searchParams.has("dil") || !depo) adres.searchParams.set("dil", kod);
    if (oyun && !A.ustCubuk()?.sonuc && A.otomatikKaydetSimdi()) {
      try {
        sessionStorage.setItem(DIL_SURDUR_ANAHTARI, "1");
      } catch {
        /* oturum deposu kapalı: açılış ekranındaki "Kaldığın yerden sürdür" kalır */
      }
    }
    location.replace(adres.href);
  }
  // Sitenin üst çubuğundaki dil düğmesi (TR/EN/PL) oyunu da çevirsin: aynı kökenli üst sayfa tercihi yazınca bu
  // belgeye "storage" olayı gelir. Oyun sürüyorsa otomatik kayda alınıp yeni dille sürdürülür (diliDegistir).
  window.addEventListener("storage", (e) => {
    if (e.key !== PORTAL_DIL_ANAHTARI || !["tr", "en", "pl"].includes(e.newValue) || e.newValue === dil()) return;
    diliDegistir(e.newValue);
  });

  let oyun = null; // oyun ekranının parçaları
  let secimiBirak = null;
  let sonAyar = null;
  let kare = 0;
  let sonZaman = 0;
  let akista = false; // saatin karesindeyiz: günün yansıması sonraki karelere bölünür (gunuYansit)
  let otoSurdur = false; // saat oyuncuyu beklemek için durdu: iş bitince yeniden akar
  let otoZaman = 0;
  let rehberBekliyor = false; // seçim ekranından başlayan ilk oyun: açılış kararları bitince ilk adımlar rehberi açılır

  function secimEkrani() {
    oyunuKaldir();
    const s = secimEkraniKur(A, {
      onceki: sonAyar,
      basla: (ayar) => {
        sonAyar = ayar;
        const r = A.yeniOyun(ayar);
        if (r.tamam) {
          let goruldu = true;
          try {
            goruldu = !depo || depo.getItem(REHBER_ANAHTARI) === "1";
          } catch {
            goruldu = true;
          }
          rehberBekliyor = !goruldu;
          oyunEkrani();
        }
        return r;
      },
      getir: (metin) => {
        const r = A.iceAktar(metin);
        if (r.tamam) {
          sonAyar = null;
          oyunEkrani();
          bildir(m("tasi.geldi"));
        }
        return r;
      },
      // Kayıtlı oyun açılış ekranından da açılır: otomatik kayıt ("otomatik") ya da dolu bir yuva.
      dilDegistir: diliDegistir,
      yukle: (yuva) => {
        const r = yuva === "otomatik" ? A.otomatikYukle() : yuva === "onceki" ? A.otomatikYukle(true) : A.kayitYukle(yuva);
        if (r.tamam) {
          sonAyar = null;
          oyunEkrani();
        }
        return r;
      },
    });
    secimiBirak = s.birak;
    document.documentElement.dataset.ekran = "secim";
    doldur(kok, s.kok);
    window.scrollTo(0, 0);
    // Her adımın kendi başlığı var; görünen adımınki odaklanır.
    [...kok.querySelectorAll("h1")].find((x) => x.getClientRects().length)?.focus();
  }

  function oyunuKaldir() {
    // The cover pauses during prince selection, so its next frame cannot detect removal.
    secimiBirak?.();
    secimiBirak = null;
    cancelAnimationFrame(kare);
    kare = 0;
    oyun?.abonelik?.();
    oyun?.isler.bosalt();
    oyun?.boyGozlem?.disconnect();
    oyun?.olay?.birak();
    oyun?.pencere?.birak();
    oyun?.cekmece?.birak();
    oyun?.gecis?.birak();
    oyun?.harita?.birak();
    oyun = null;
    otoSurdur = false;
    clearTimeout(otoZaman);
    ipucuKapat();
    // Oyun ekranı kalkınca açık pencere de kalkar: bekleyen balonlar öbür oyuna taşınmaz.
    document.documentElement.dataset.pencere = "0";
    bildir.temizle();
    bildir.yerlestir();
  }

  function oyunEkrani() {
    oyunuKaldir();
    const pencereKatmani = h("div", { class: "v2-pencere-katmani", hidden: true, "data-is": "pencere-katmani" });
    const olay = olayPenceresiKur(A, pencereKatmani, {
      // Ne olduğunu ve ne değiştiğini pencerenin sonuç sayfası söyler (olay.js); balon yalnız hata içindir.
      secildi: (r) => {
        if (!r.tamam) bildir(r.hata, "uyari");
      },
      oneriyeGit: (x) => oneriyeGit(x),
      akacak: () => otoSurdur,
      yeniOyun: () => secimEkrani(),
      // Kapanınca önce arkadaki inert kalkar, sonra odak geri verilir (inert öğe odak alamaz).
      kapandi: () => pencereyiYansit(),
      yedekOdak: () => {
        const q = (s) => ust.kok.querySelector(s);
        return q('[data-is="karar-cip"]:not([hidden])') ?? q('[data-is="ilerle"]:not([disabled])') ?? q('[data-is="kimlik"]');
      },
    });
    let cekmece = null;
    let harita = null;
    let pencere = null;
    let rehber = null;
    // Sürüm 2: panellerin ve pencerelerin ortak bağlamı (bildirim, il seçimi, kişi penceresi, açık grupların hâli).
    const B = {
      bildir,
      gruplar: new Map(),
      ilSec: (id) => {
        if (document.documentElement.dataset.cekmece !== "kapali" && window.matchMedia("(max-width: 1023.98px)").matches) cekmece.ayarla("kapali");
        harita.ilSec(id);
        rehber?.oldu("il");
      },
      kisiAc: (id) => pencere.ac("kisi", id),
      pencereAc: (tur, veri = null) => pencere.ac(tur, veri),
      sekmeAc: (id) => cekmece.panelAc(id),
      oynat: () => zamaniBaslat(),
      akit: () => {
        if (!A.saatDurumu()?.calisiyor) zamaniBaslat();
      },
      oneriyeGit: (x) => oneriyeGit(x),
      haritaKipi: (id) => {
        if (window.matchMedia("(max-width: 1023.98px)").matches) cekmece.ayarla("kapali");
        harita.kipSec(id);
      },
      rehberAc: () => {
        pencere.kapat();
        rehberiAc();
      },
      pencere: (tur, veri) => pencere.ac(tur, veri),
      degisti: () => pencereyiYansit(),
      yeniOyun: () => secimEkrani(),
      yuklendi: () => {
        sonAyar = null;
        saatiYurut();
      },
      dilDegistir: diliDegistir,
      tarihRozetiAyarla: (goster) => {
        if (goster) document.documentElement.dataset.tarihRozeti = "goster";
        else delete document.documentElement.dataset.tarihRozeti;
        try {
          depo?.setItem(TARIH_ROZETI_ANAHTARI, goster ? "goster" : "");
        } catch {
          /* depo kapalı: ayar yalnız bu oturumda geçerli */
        }
      },
      hareketAyarla: (az) => {
        if (az) document.documentElement.dataset.hareket = "az";
        else delete document.documentElement.dataset.hareket;
        try {
          depo?.setItem(HAREKET_ANAHTARI, az ? "az" : "");
        } catch {
          /* depo kapalı: ayar yalnız bu oturumda geçerli */
        }
      },
    };
    const P = panellerKur(A, B);
    Object.assign(B, { is: P.is, olcek: P.olcek, sadakatTonu: P.sadakatTonu });
    const ekKatman = h("div", { class: "v2-pencere-katmani v2-ek-katman", hidden: true, "data-is": "ek-katman" });
    pencere = pencereKur(A, ekKatman, B);
    const sekmeler = sekmeleriKur(A, { degisti: (id) => id === "hedefler" && rehber?.oldu("hedef"), altSecildi: (id) => cekmece.altSecildi(id), gorunur: () => cekmece?.gorunurMu() ?? true, B, paneller: { divan: P.divan, iller: P.iller, saray: P.saray, aile: P.aile, ordu: P.ordu, diplomasi: P.diplomasi, entrika: P.entrika, defter: P.defter } });
    cekmece = cekmeceKur(sekmeler);
    const zamaniBaslat = () => {
      otoSurdur = false;
      A.oynatDuraklat();
      saatiYurut();
    };
    const ust = ustCubukKur(A, {
      oynat: zamaniBaslat,
      hiz: () => {
        const s = A.saatDurumu();
        if (s.gunluk) A.hizAyarla(s.hiz >= s.enYuksekHiz ? 1 : s.hiz + 1);
      },
      ilerle: () => {
        const r = A.ilerle();
        if (!r.tamam) bildir(r.hata, "uyari");
      },
      kararGoster: () => A.kararGoster(),
      menu: () => pencere.ac("menu"),
    });
    // İl kartındaki "Yapı kur": İller panelini açar, ilin kartına kayar ve kartı parlatır.
    const ilPaneli = (id) => {
      cekmece.panelAc("iller");
      B.gruplar.set(`imar-${id}`, true); // yapı listesi açık gelsin
      sekmeler.guncelle();
      const kart = sekmeler.govde.querySelector(`[data-il-kart="${CSS.escape(id)}"]`);
      kart?.querySelector("details")?.setAttribute("open", "");
      kart?.scrollIntoView({ block: "start" });
      parlat(kart);
    };
    harita = haritaBolumuKur(A, { bildir, ilPaneli, ilSecildi: () => rehber?.oldu("il") });
    /** Bir öneriye götürür: il önerisi haritada ilini, makam önerisi Saray'ı, Divan işi Divan'daki düğmesini açar. */
    const oneriyeGit = (x) => {
      if (x.tur === "bekle" || x.tur === "bekleYuruyus") return B.akit();
      // Oyuncu iş görecek: karar ya da savaş yüzünden duran saat arkasından kendiliğinden akmasın.
      otoSurdur = false;
      if (x.il) return B.ilSec(x.il);
      if (x.sekme) return cekmece.panelAc(x.sekme);
      cekmece.panelAc("divan");
      parlat(sekmeler.govde.querySelector(`[data-oneri="${x.tur}"]`));
    };
    const yolAc = () => {
      pencere.ac("yol");
      rehber?.oldu("hedef");
    };
    const yolSeridi = yolSeridiKur(A, { yolAc, git: oneriyeGit, kararAc: () => A.kararGoster() });
    harita.kok.prepend(yolSeridi.kok);
    const ekranda = (secici) => [...ekran.querySelectorAll(secici)].find((x) => x.getClientRects().length) ?? null;
    /** Rehberin gösterdiği il: önerilen seferin ili, yoksa ordunun durduğu ya da ilk il. */
    const rehberIli = () => A.oneriler().find((x) => x.il)?.il ?? A.eylemListesi().find((e) => e.tip === "sefer")?.ham.hedef ?? A.orduIli() ?? A.iller()[0]?.id;
    rehber = rehberKur(A, {
      git: {
        il: () => B.ilSec(rehberIli()),
        sefer: () => B.ilSec(rehberIli()),
        is: () => {
          cekmece.panelAc("divan");
          parlat(sekmeler.govde.querySelector('.v2-is[data-is="eylem"]'));
        },
        zaman: () => parlat(ekranda('[data-is="oynat"]')),
        hedef: () => yolAc(),
      },
      bitti: (odakIcerde) => {
        rehberGoruldu();
        if (odakIcerde) odagiGeriVer(ekranda('[data-is="oynat"]'));
      },
    });
    harita.kok.querySelector(".v2-serit").before(rehber.kok);
    const govde = h("div", { class: "v2-govde" }, harita.kok, cekmece.kok);
    // Alt şerit (sürüm 2): Zaman Çarkı her düzende ekranın altındadır; telefonda altında panel gezintisi durur.
    const alt = h("div", { class: "v2-alt", "data-is": "alt" }, ust.cark, sekmeler.altGezinti);
    const ekran = h("div", { class: "v2-oyun", "data-is": "oyun" }, ust.kok, govde, alt, pencereKatmani, ekKatman);
    const gecis = gecisKur(ekran, harita.sahne);
    // Pencere açıkken (aria-modal) arkadaki gövde ve alt gezinti tıklanamaz ve odak alamaz. Üst çubuk görünür kalır:
    // portre ve sayılar karar verirken de okunur, ipuçları fareyle açılabilir.
    let sonPencere = ""; // son yansıtılan hâl: hiç pencere açılıp kapanmadıysa balonların yeri yeniden ölçülmez
    const pencereyiYansit = () => {
      const [karar, acilan] = [olay.acikMi(), pencere.acikMi()];
      const acik = karar || acilan;
      const hal = `${karar}|${acilan}`;
      if (acik || hal !== sonPencere) {
        sonPencere = hal;
        govde.inert = acik;
        alt.inert = acik;
        // Pencere açıkken bildirimler pencerenin dışındaki boş yerde durur; yer yoksa pencere kapanınca gösterilir.
        document.documentElement.dataset.pencere = acik ? "1" : "0";
        bildir.yerlestir();
        // Oyuncunun açtığı pencere karar penceresinin önündedir; açıkken karar penceresi de tıklanamaz.
        pencereKatmani.inert = acilan;
      }
      // Kapanan pencere işini bitirsin (odağı geri versin); sıradaki pencere ondan sonra açılır ve odağı kendi alır.
      queueMicrotask(sirayiIsle);
      surdurGerekirse();
      rehberGerekirse(); // ilk oyunun açılış kararlarının sonuncusu da okundu
    };

    /*
     * Önemli değişimler üst üste yığılmaz, sırayla gösterilir: önce savaşın sahnesi ve raporu, sonra ölüm ve varis
     * sahneleri, pencereler kapanınca haritanın üstünde alınan ve yitirilen iller, tamamlanan hedefler, en son mevsim
     * özeti. Fetih, savaş raporunun altında kalıp görülmeden bitmesin diye harita da o anda kayar.
     */
    const sira = [];
    let isleniyor = false;
    function sirayaKoy(e) {
      const o = e.onemli;
      const bitti = Boolean(A.ustCubuk()?.sonuc);
      // Oyuncunun taraf olduğu çarpışma: iki ordunun dökümü ve neyin değiştiği.
      const rapor = (e.yeniHaberler ?? []).findLast((g) => g.rapor)?.rapor;
      if (rapor) sira.push({ tur: "savas", id: rapor, kalemler: e.kalemler ?? [], bitti });
      if (!o) return;
      if (o.varis) sira.push({ tur: "varis", veri: o.varis });
      for (const x of o.olum) sira.push({ tur: "olum", veri: x });
      if (bitti) return;
      if (o.kayip.length) sira.push({ tur: "kayip", iller: o.kayip });
      if (o.fetih.length) sira.push({ tur: "fetih", iller: o.fetih });
      // Hedefler mevsim kapanırken tamamlanır: özet açılacaksa orada yazar, açılmayacaksa her birinin şeridi vardır.
      const ozet = e.mevsimOzeti && A.mevsimOzetiAcik();
      if (!ozet) for (const x of o.hedef) sira.push({ tur: "hedef", veri: x });
      if (e.mevsimOzeti) sira.push({ tur: "mevsim", veri: { ...e.mevsimOzeti, hedefler: ozet ? o.hedef : [] } });
    }
    /** Harita ortada mı: dik telefonda açık çekmece onu örter, yatay telefonda ve geniş ekranda panel yanında durur. */
    const haritaGorunur = () => {
      const kutu = harita.sahne.getBoundingClientRect();
      if (!kutu.height || !cekmece.gorunurMu()) return kutu.height > 0;
      const p = cekmece.kok.getBoundingClientRect();
      return p.left >= kutu.right - 1 || p.right <= kutu.left + 1 || p.top >= kutu.top + kutu.height / 2;
    };
    /** Haritanın üstünde şerit; harita çekmecenin altındaysa aynı söz balon olur. */
    const seritGoster = (x) => {
      if (haritaGorunur()) return gecis.serit(x);
      bildir([x.baslik, x.alt].filter(Boolean).join(" · "), x.ton === "kotu" ? "uyari" : "iyi");
      return null;
    };
    async function gosterilen(x) {
      if (x.tur === "savas") {
        const r = A.savasRaporu(x.id);
        if (!r) return;
        await gecis.savas(r);
        if (oyun?.gecis === gecis && !x.bitti) pencere.ac("savas", x);
      } else if (x.tur === "olum" || x.tur === "varis") await gecis[x.tur](x.veri);
      else if (x.tur === "fetih" || x.tur === "kayip") {
        const [ilk, ...oteki] = x.iller;
        const y = A.yol();
        if (haritaGorunur()) harita.elDegisti(x.iller.map((i) => i.il));
        const aldi = x.tur === "fetih";
        const baslik = m(oteki.length ? (aldi ? "gecis.fetihCok" : "gecis.kayipCok") : aldi ? "gecis.fetih" : "gecis.kayip", { il: ilk.ilAd, n: oteki.length });
        const alt = aldi ? (y ? m("gecis.ilin", { n: y.il, gereken: y.gereken }) : null) : ilk.yeniAd ? m("gecis.kimde", { kim: ilk.yeniAd }) : ilk.asi ? m("gecis.asi") : null;
        await seritGoster({ ton: aldi ? "iyi" : "kotu", simge: aldi ? "kale" : "isyan", baslik, alt });
      } else if (x.tur === "hedef") await seritGoster({ ton: "altin", simge: "meshruiyet", baslik: m("gecis.hedef", { ad: x.veri.ad }), alt: x.veri.odulSatirlari.map((o) => o.metin).join(" · ") || null });
      else if (x.tur === "mevsim") {
        if (A.mevsimOzetiAcik()) {
          otoSurdur = false; // özetten sonra zamanı oyuncu akıtır
          pencere.ac("mevsim", x.veri);
        } else await seritGoster({ ton: "altin", simge: MEVSIM_SIMGESI[x.veri.mevsim] ?? "zaman", baslik: x.veri.yeniAd });
      }
    }
    async function sirayiIsle() {
      if (isleniyor) return;
      isleniyor = true;
      try {
        while (sira.length && oyun?.gecis === gecis) {
          // Oyuncunun açık penceresinin üstüne sahne gelmez; haritanın şeritleri karar penceresini de bekler.
          const sahne = ["savas", "olum", "varis"].includes(sira[0].tur);
          if (pencere.acikMi() || (!sahne && olay.acikMi())) break;
          await gosterilen(sira.shift());
        }
      } finally {
        isleniyor = false;
      }
      surdurGerekirse();
    }
    document.documentElement.dataset.ekran = "oyun";
    doldur(kok, ekran);

    // Üst çubuğun ve alt gezintinin boyu CSS'e: pencere ve çekmece bunların arasına oturur.
    const boyGozlem = new ResizeObserver(() => {
      const kokStil = document.documentElement.style;
      const [ustKutu, altKutu] = [ust.kok.getBoundingClientRect(), alt.getBoundingClientRect()];
      kokStil.setProperty("--v2-ust-yukseklik", `${Math.ceil(ustKutu.height)}px`);
      // Geniş ekranda Zaman Çarkı üst çubuğun sağındadır: ekranın altında şerit yoktur.
      kokStil.setProperty("--v2-alt-yukseklik", `${altKutu.top < ustKutu.bottom - 1 ? 0 : Math.ceil(altKutu.height)}px`);
      // Çubukların boyu değişince pencere katmanı, onunla da açık pencere yer değiştirir (boyu değişmeden): balon
      // alanı eski yerinde kalıp pencereyi örtmesin diye yeniden ölçülür.
      bildir.yerlestir();
    });
    boyGozlem.observe(ust.kok);
    boyGozlem.observe(alt);

    /** Günün haberleri ve saraydaki tepkiler balon olur; önemli değişimler sıraya girer (sirayaKoy). */
    const haberleriGoster = (e) => {
      const seritli = new Set([...(e.onemli?.fetih ?? []), ...(e.onemli?.kayip ?? [])].map((x) => x.il));
      const ben = A.ustCubuk()?.sehzade.id;
      if (e.sebep === "gun" || e.sebep === "mevsim") {
        // Koltuğun varise geçtiği haber kalabalıkta kaybolmaz: son haberlerin dışında kalsa da gösterilir.
        // Rakiplerin oyuncuya dokunmayan gündelik işleri (ihsan, elçi, asker yazma…) balon olmaz; Günlük'te durur.
        // El değiştiren ilini ve tamamladığı hedefi haritanın üstünde açılan şerit söyler; balon yinelemez.
        const haberler = (e.yeniHaberler ?? []).filter((g) => !g.siradan && !(SERITLI_HABERLER.has(g.tip) && seritli.has(g.il)) && !(g.tip === "hedef" && g.kim === ben));
        const son = haberler.slice(-BILDIRIM_HABER);
        for (const g of [...haberler.filter((x) => x.tip === "varis" && !son.includes(x)), ...son])
          bildir(g.metin, g.tip === "varis" ? "uyari" : "notr", g.il ? { kim: g.kim, tikla: () => harita.goster(g.il) } : {});
      }
      // Meşruiyet değişti: sarayda o sütunun yüzü tepki verir (bildirim o kişiye düşer, portresi kızarır ya da aydınlanır).
      // Kararın değiştirdiğini sonuç sayfası, savaşınkini rapor yazar: aynı sayı bir de balon olmaz.
      const yazili = e.sebep === "karar" || (e.yeniHaberler ?? []).some((g) => g.rapor);
      for (const t of (yazili ? [] : [...(e.tepkiler ?? [])]).sort((a, b) => Math.abs(b.n) - Math.abs(a.n)).slice(0, BILDIRIM_YUZ)) {
        const metin = [m(t.n < 0 ? "tepki.dusus" : "tepki.artis", { alan: t.alanAd, n: isaretli(t.n) }), t.neden ? m("tepki.neden", { neden: t.neden.replace(/[.!…]+$/u, "") }) : null].filter(Boolean).join(" ");
        bildir(metin, t.n < 0 ? "uyari" : "iyi", t.yuz ? { yuz: t.yuz, tikla: () => pencere.ac("kisi", t.yuz.id) } : {});
      }
      sirayaKoy(e);
      sirayiIsle();
    };

    /** Rehberin adımları oyuncunun gerçek işleriyle ilerler. */
    function rehbereBildir(e) {
      if (A.saatDurumu()?.calisiyor || e.sebep === "gun" || e.sebep === "mevsim") rehber.oldu("zaman");
      const ep = A.ustCubuk().divan.ep;
      if (e.sebep === "eylem") {
        if (A.orduBilgisi()?.yuruyus?.tip === "sefer") rehber.oldu("sefer");
        if (ep < sonEp) rehber.oldu("is");
      }
      sonEp = ep;
    }
    let sonEp = 0;
    const rehberiAc = () => {
      // Karar beklerken iş listesi boştur, adımlar eksik kurulurdu: rehber kararlar bitince açılır.
      if (A.bekleyenKarar()) return void (rehberBekliyor = true);
      sonEp = A.ustCubuk().divan.ep;
      rehber.baslat();
    };

    const isler = isKuyruguKur();
    let bekleyenHaber = [];
    let sonPanel = 0;
    const haberleriBosalt = () => {
      const l = bekleyenHaber;
      bekleyenHaber = [];
      for (const e of l) haberleriGoster(e);
      surdurGerekirse();
      rehberGerekirse();
    };
    const paneliYenile = () => {
      sonPanel = performance.now();
      sekmeler.guncelle();
    };
    /**
     * Akan saatte bir günün ekrana yansıması: karar ve bitiş penceresi hemen açılır, gerisi sonraki karelere dağılır
     * (is-kuyrugu.js). Hepsi günün işlendiği kareye yığılınca harita ve yürüyen ordular her haberde takılıyordu.
     */
    const yoluYenile = () => yolSeridi.guncelle();
    const gunuYansit = (e) => {
      olay.guncelle({
        odakSonra: (odakla) =>
          isler.ekle("pencere-acildi", () => {
            pencereyiYansit();
            odakla();
          }),
      });
      bekleyenHaber.push(e);
      isler.ekle("haber", haberleriBosalt);
      isler.ekle("harita", () => harita.guncelle());
      isler.ekle("panel", paneliYenile, { gecikme: Math.max(0, sonPanel + PANEL_ARALIK - performance.now()) });
      isler.ekle("yol", yoluYenile, { gecikme: PANEL_ARALIK });
      if (pencere.acikMi()) isler.ekle("pencere", () => pencere.guncelle());
      isler.ekle("ipucu", ipucuYenile);
    };

    const abonelik = A.abone((e) => {
      if (rehber.acikMi()) rehbereBildir(e);
      if (akista && (e.sebep === "gun" || e.sebep === "mevsim")) return gunuYansit(e);
      ust.guncelle();
      if (e.sebep === "yukle") {
        sira.length = 0;
        olay.sonucuBirak();
      }
      if (e.sebep !== "saat") {
        // Oyuncunun işi: bekleyen yenilemeler beklemez, ekran şimdi bütünüyle tazelenir.
        for (const ad of ["harita", "panel", "pencere", "yol"]) isler.sil(ad);
        paneliYenile();
        yoluYenile();
        harita.guncelle();
      } else harita.zaman();
      // Saat durdu, başladı ya da bir gün ilerledi: panel de tazelenir. Olağan günler abonelere haber verilmez; duran
      // saatte birkaç gün eski panel okunuyordu. Divan'ın önerisi de saatin akıp akmadığını söyler.
      if (e.sebep === "saat") {
        isler.ekle("panel", paneliYenile);
        isler.ekle("yol", yoluYenile);
        if (!A.saatDurumu()?.calisiyor) isler.hizlandir();
      }
      olay.guncelle();
      if (e.sebep !== "saat") pencere.guncelle();
      pencereyiYansit();
      // Paneller ve karar penceresi yenilendikten sonra: çapası kalkan ya da gizlenen ipucu kapanır.
      ipucuYenile();
      haberleriGoster(e);
      surdurGerekirse();
      rehberGerekirse();
    });
    ekran.addEventListener("fetret-savas-raporu", (e) => pencere.ac("savas", e.detail?.id ?? null));
    oyun = { abonelik, isler, boyGozlem, olay, ust, cekmece, harita, pencere, gecis, rehberiAc, mesgul: () => sira.length > 0 || gecis.sahnedeMi() || gecis.seritteMi() };
    harita.kur();
    ust.guncelle();
    yoluYenile();
    sekmeler.sec("divan");
    olay.guncelle();
    pencereyiYansit();
  }

  /** Saat akıyorsa her karede bağdaştırıcıya geçen süreyi verir (yalnız motor yığınında). */
  function saatiYurut() {
    if (kare) return;
    sonZaman = performance.now();
    const adim = (simdi) => {
      kare = 0;
      if (!oyun) return;
      const dt = simdi - sonZaman;
      sonZaman = simdi;
      const pencereAcik = oyun.olay.acikMi() || oyun.pencere.acikMi() || oyun.gecis.sahnedeMi();
      // Günler gün işçisinden hazır gelir (`onden`): motorun ağır günü bu kareyi bekletmez.
      let r = null;
      akista = true;
      try {
        r = A.saatKare(dt, { pencereAcik, onden: true });
      } finally {
        akista = false;
      }
      const s = A.saatDurumu();
      if (r && !s?.calisiyor) {
        // Saat bu karede durdu: oyuncuyu bekleyen bir neden mi (karar, savaş, açık pencere)?
        otoSurdur = (r.neden === "oyuncu" && pencereAcik) || OTO_SURDUR_NEDENLERI.has(s?.durmaNedeni) || OTO_SURDUR_NEDENLERI.has(r.neden);
        surdurGerekirse();
        oyun?.isler.hizlandir(); // saat durdu: panel beklemeden yenilensin
      }
      // Bağdaştırıcı olağan günde abonelere haber vermez (ay başı, haber, kuşatma dışında); tarih ve sayılar her
      // işlenen günde burada tazelenir (açık ipucu da). Paneller ve pencere yalnız bildirimle yenilenir.
      if (r?.islenenGun && oyun) {
        oyun.ust.guncelle();
        oyun.isler.ekle("ipucu", ipucuYenile);
      }
      if (A.saatDurumu()?.calisiyor) kare = requestAnimationFrame(adim);
    };
    kare = requestAnimationFrame(adim);
  }

  /** İlk oyunun açılış kararları bitti, önünde pencere yok: ilk adımlar rehberi açılır (rehber.js). */
  function rehberGerekirse() {
    if (!rehberBekliyor || !oyun || A.bekleyenKarar() || A.ustCubuk()?.sonuc || oyun.olay.acikMi() || oyun.pencere.acikMi()) return;
    rehberBekliyor = false;
    oyun.rehberiAc();
  }
  /** Rehber bitti ya da kapatıldı: bu tarayıcıda bir daha kendiliğinden açılmaz. */
  function rehberGoruldu() {
    try {
      depo?.setItem(REHBER_ANAHTARI, "1");
    } catch {
      /* depo kapalı: rehber bu oturumda bir kez çıkar */
    }
  }

  /** Saat oyuncuyu beklemek için durduysa ve iş bittiyse (karar verildi, pencere kapandı) kısa bir aralıkla yeniden akar. */
  function surdurGerekirse() {
    if (!otoSurdur || !oyun) return;
    clearTimeout(otoZaman);
    otoZaman = setTimeout(() => {
      if (!otoSurdur || !oyun || document.hidden) return;
      const s = A.saatDurumu();
      if (!s?.gunluk || s.calisiyor || s.engel || oyun.olay.acikMi() || oyun.pencere.acikMi() || oyun.mesgul()) return;
      otoSurdur = false;
      if (A.oynatDuraklat()) saatiYurut();
    }, OTO_SURDUR_MS);
  }
  // Sekme gizlenince saat durur (eski arayüzdeki gibi).
  // Klavye kısayolları (oyun ekranı): Boşluk saati başlatır/durdurur, + ve − hızı değiştirir. Yazı alanında, düğme
  // odaktayken (Boşluk düğmeyi tıklar) ve bir pencere ya da karar açıkken çalışmaz.
  document.addEventListener("keydown", (e) => {
    if (!oyun || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const t = e.target;
    if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (oyun.olay.acikMi() || oyun.pencere.acikMi() || oyun.gecis.sahnedeMi()) return;
    const s = A.saatDurumu();
    if (!s) return;
    if (e.key === " ") {
      if (t instanceof HTMLElement && /^(BUTTON|A|SUMMARY)$/.test(t.tagName)) return;
      e.preventDefault();
      otoSurdur = false;
      A.oynatDuraklat();
      saatiYurut();
    } else if ((e.key === "+" || e.key === "=") && s.gunluk && s.hiz < s.enYuksekHiz) A.hizAyarla(s.hiz + 1);
    else if ((e.key === "-" || e.key === "_") && s.gunluk && s.hiz > 1) A.hizAyarla(s.hiz - 1);
  });
  /**
   * Sekme gizlenince ya da sayfa kapanınca saat durur ve oyun otomatik kayda yazılır: otomatik kayıt yalnız karar, emir
   * ve mevsim başında yazılıyordu; saat akarken sayfayı kapatan oyuncu "Kaldığın yerden sürdür" deyince haftalar önceye
   * dönüyordu (telefonda uygulama değiştirmek de sayfayı öldürebilir).
   */
  const gizlenince = () => {
    otoSurdur = false;
    if (A.saatDurumu()?.calisiyor) A.oynatDuraklat();
    if (oyun && !A.ustCubuk()?.sonuc) A.gizlenirkenKaydet();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) gizlenince();
  });
  window.addEventListener("pagehide", gizlenince);

  let surdur = false;
  try {
    surdur = sessionStorage.getItem(DIL_SURDUR_ANAHTARI) === "1";
    sessionStorage.removeItem(DIL_SURDUR_ANAHTARI);
  } catch {
    surdur = false;
  }
  const url = A.urlBaslangici(location.search);
  if (surdur && A.otomatikYukle().tamam) oyunEkrani();
  else if (url && A.yeniOyun(url).tamam) {
    sonAyar = url;
    oyunEkrani();
  } else secimEkrani();

  // Tarayıcı sınamaları için (eski arayüzdeki window.__fetret gibi).
  window.__fetretV2 = { A, secimEkrani, oyunEkrani, bildir };
  return A;
}
