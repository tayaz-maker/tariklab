// FETRET arayüz v2: kabuk. Ekranları kurar (şehzade seçimi, oyun), bağdaştırıcıya abone olur, saati karede yürütür.
// Oyun durumu yalnız durum-adaptoru.js üzerinden okunur. Eski arayüz dosyalarına (arayuz/*.js, stil.css) dokunulmaz.

import { yukle } from "./durum-adaptoru.js";
import { doldur, h } from "./dom.js";
import { ipucuKapat, ipucuKur, ipucuYenile } from "./ipucu.js";
import { ustCubukKur } from "./ust-cubuk.js";
import { secimEkraniKur } from "./secim.js";
import { olayPenceresiKur } from "./olay.js";
import { sekmeleriKur } from "./sekme.js";
import { cekmeceKur } from "./cekmece.js";
import { panellerKur } from "./paneller.js";
import { pencereKur } from "./pencere.js";
import { haritaBolumuKur, haritaModuluYukle } from "./harita-bolmesi.js";
import { m } from "./metin.js";

const BILDIRIM_SURESI = 5200;
/** "Hareketi azalt" tercihi (Ayarlar penceresi): html[data-hareket="az"] canlandırmaları kapatır. */
const HAREKET_ANAHTARI = "tariklab.fetret.v2.hareket";

function guvenliDepo() {
  try {
    const d = window.localStorage;
    d.getItem("tariklab.fetret.v2.sinama");
    return d;
  } catch {
    return null;
  }
}

/** Kısa bildirimler (karar sonrası haberler, uyarılar). Ekran okuyucuya kibarca okunur. */
function bildirimAlaniKur(kok) {
  const alan = h("div", { class: "v2-bildirimler", role: "status", "aria-live": "polite", "data-is": "bildirimler" });
  kok.append(alan);
  // Yer daralınca (telefonda ipucu sayfası açılınca alan kısalır, v2.css) sığmayan en eski balonlar kalkar; yarım
  // kırpılmış balon kalmaz. En yeni balon hep kalır.
  const sigdir = () => {
    const boy = () => alan.lastElementChild.getBoundingClientRect().bottom - alan.firstElementChild.getBoundingClientRect().top;
    while (alan.children.length > 1 && boy() > alan.clientHeight + 1) alan.firstElementChild.remove();
  };
  if (typeof ResizeObserver === "function") new ResizeObserver(sigdir).observe(alan);
  return (metin, tur = "notr") => {
    if (!metin) return;
    const el = h("p", { class: ["v2-bildirim", `v2-bildirim-${tur}`] }, metin);
    alan.append(el);
    while (alan.children.length > 3) alan.firstElementChild.remove();
    sigdir();
    setTimeout(() => el.remove(), BILDIRIM_SURESI);
  };
}

export async function baslat(kok = document.getElementById("v2-kok")) {
  doldur(kok, h("p", { class: "v2-yukleniyor", role: "status" }, m("uygulama.yukleniyor")));
  // Harita modülü (veri ve biçemiyle) seçim ekranı açıkken iner; yüklenemezse harita bölmesi hatayı kendisi gösterir.
  haritaModuluYukle(location.search).catch(() => {});
  const depo = guvenliDepo();
  let A;
  try {
    A = await yukle({ sorgu: location.search, depo });
  } catch (hata) {
    doldur(kok, h("p", { class: "v2-hata", role: "alert" }, m("uygulama.hata", { hata: hata.message })));
    throw hata;
  }
  try {
    if (depo?.getItem(HAREKET_ANAHTARI) === "az") document.documentElement.dataset.hareket = "az";
  } catch {
    /* depo okunamadı: aygıtın ayarı geçerli */
  }
  ipucuKur(document.body);
  const bildir = bildirimAlaniKur(document.body);

  let oyun = null; // oyun ekranının parçaları
  let sonAyar = null;
  let kare = 0;
  let sonZaman = 0;

  function secimEkrani() {
    oyunuKaldir();
    const s = secimEkraniKur(A, {
      onceki: sonAyar,
      basla: (ayar) => {
        sonAyar = ayar;
        const r = A.yeniOyun(ayar);
        if (r.tamam) oyunEkrani();
        return r;
      },
    });
    document.documentElement.dataset.ekran = "secim";
    doldur(kok, s.kok);
    window.scrollTo(0, 0);
    kok.querySelector("h1")?.focus?.();
  }

  function oyunuKaldir() {
    cancelAnimationFrame(kare);
    kare = 0;
    oyun?.abonelik?.();
    oyun?.boyGozlem?.disconnect();
    oyun?.olay?.birak();
    oyun?.pencere?.birak();
    oyun?.cekmece?.birak();
    oyun?.harita?.birak();
    oyun = null;
    ipucuKapat();
  }

  function oyunEkrani() {
    oyunuKaldir();
    const pencereKatmani = h("div", { class: "v2-pencere-katmani", hidden: true, "data-is": "pencere-katmani" });
    const olay = olayPenceresiKur(A, pencereKatmani, {
      secildi: (r) => {
        if (!r.tamam) return bildir(r.hata, "uyari");
        for (const g of r.yeniHaberler.slice(-2)) bildir(g.metin);
      },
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
    // Sürüm 2: panellerin ve pencerelerin ortak bağlamı (bildirim, il seçimi, kişi penceresi, açık grupların hâli).
    const B = {
      bildir,
      gruplar: new Map(),
      ilSec: (id) => {
        if (document.documentElement.dataset.cekmece !== "kapali" && window.matchMedia("(max-width: 1023.98px)").matches) cekmece.ayarla("kapali");
        harita.ilSec(id);
      },
      kisiAc: (id) => pencere.ac("kisi", id),
      pencere: (tur, veri) => pencere.ac(tur, veri),
      degisti: () => pencereyiYansit(),
      yeniOyun: () => secimEkrani(),
      yuklendi: () => {
        sonAyar = null;
        saatiYurut();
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
    const sekmeler = sekmeleriKur(A, { altSecildi: (id) => cekmece.altSecildi(id), paneller: { divan: P.divan, iller: P.iller, saray: P.saray, aile: P.aile, ordu: P.ordu, diplomasi: P.diplomasi, entrika: P.entrika, defter: P.defter } });
    cekmece = cekmeceKur(sekmeler);
    const ust = ustCubukKur(A, {
      oynat: () => {
        A.oynatDuraklat();
        saatiYurut();
      },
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
    harita = haritaBolumuKur(A);
    const govde = h("div", { class: "v2-govde" }, harita.kok, cekmece.kok);
    // Alt şerit (sürüm 2): Zaman Çarkı her düzende ekranın altındadır; telefonda altında panel gezintisi durur.
    const alt = h("div", { class: "v2-alt", "data-is": "alt" }, ust.cark, sekmeler.altGezinti);
    const ekran = h("div", { class: "v2-oyun", "data-is": "oyun" }, ust.kok, govde, alt, pencereKatmani, ekKatman);
    // Pencere açıkken (aria-modal) arkadaki gövde ve alt gezinti tıklanamaz ve odak alamaz. Üst çubuk görünür kalır:
    // portre ve sayılar karar verirken de okunur, ipuçları fareyle açılabilir.
    const pencereyiYansit = () => {
      const acik = olay.acikMi() || pencere.acikMi();
      govde.inert = acik;
      alt.inert = acik;
      // Karar penceresi açıkken bildirimler üste çıkar (pencerenin alt kenarındaki düğmeleri örtmesin).
      document.documentElement.dataset.pencere = acik ? "1" : "0";
      // Oyuncunun açtığı pencere karar penceresinin önündedir; açıkken karar penceresi de tıklanamaz.
      pencereKatmani.inert = pencere.acikMi();
    };
    document.documentElement.dataset.ekran = "oyun";
    doldur(kok, ekran);

    // Üst çubuğun ve alt gezintinin boyu CSS'e: pencere ve çekmece bunların arasına oturur.
    const boyGozlem = new ResizeObserver(() => {
      const kokStil = document.documentElement.style;
      kokStil.setProperty("--v2-ust-yukseklik", `${Math.ceil(ust.kok.getBoundingClientRect().height)}px`);
      kokStil.setProperty("--v2-alt-yukseklik", `${Math.ceil(alt.getBoundingClientRect().height)}px`);
    });
    boyGozlem.observe(ust.kok);
    boyGozlem.observe(alt);

    const abonelik = A.abone((e) => {
      ust.guncelle();
      if (e.sebep !== "saat") {
        sekmeler.guncelle();
        harita.guncelle();
      }
      olay.guncelle();
      if (e.sebep !== "saat") pencere.guncelle();
      pencereyiYansit();
      // Paneller ve karar penceresi yenilendikten sonra: çapası kalkan ya da gizlenen ipucu kapanır.
      ipucuYenile();
      if (e.sebep === "gun" || e.sebep === "mevsim") for (const g of (e.yeniHaberler ?? []).slice(-2)) bildir(g.metin);
    });
    oyun = { abonelik, boyGozlem, olay, ust, cekmece, harita, pencere };
    harita.kur();
    ust.guncelle();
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
      const r = A.saatKare(dt, { pencereAcik: oyun.olay.acikMi() || oyun.pencere.acikMi() });
      // Bağdaştırıcı olağan günde abonelere haber vermez (ay başı, haber, kuşatma dışında); tarih ve sayılar her
      // işlenen günde burada tazelenir (açık ipucu da). Paneller ve pencere yalnız bildirimle yenilenir.
      if (r?.islenenGun && oyun) {
        oyun.ust.guncelle();
        ipucuYenile();
      }
      if (A.saatDurumu()?.calisiyor) kare = requestAnimationFrame(adim);
    };
    kare = requestAnimationFrame(adim);
  }
  // Sekme gizlenince saat durur (eski arayüzdeki gibi).
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && A.saatDurumu()?.calisiyor) A.oynatDuraklat();
  });

  const url = A.urlBaslangici(location.search);
  if (url && A.yeniOyun(url).tamam) {
    sonAyar = url;
    oyunEkrani();
  } else secimEkrani();

  // Tarayıcı sınamaları için (eski arayüzdeki window.__fetret gibi).
  window.__fetretV2 = { A, secimEkrani, oyunEkrani };
  return A;
}
