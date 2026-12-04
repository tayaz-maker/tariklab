// FETRET arayüzü: uygulama kabuğu. Veriyi yükler, ekranları kurar, oyuncunun kararlarını motora iletir.
// Bütün kurallar ../motor içindedir; bu dosya yalnız gösterir ve motorun saf işlevlerini çağırır.
import * as M from "../motor/index.js";
import { h, s, sayi, isaretli, simge, bezemeSeridi, dokumTablosu, doldur } from "./parcalar.js";
import { haritaKur, HARITA_MODLARI } from "./harita.js";
import { pencereKatmani, kartPenceresi, esirPenceresi, ahitPenceresi, seferPenceresi, haberlerPenceresi, sonucPenceresi, yardimPenceresi, kaynaklarPenceresi } from "./pencereler.js";
import { SEKMELER, SEKME_CIZICI, EYLEM_SEKMESI, GRUPLAR, EYLEM_GRUBU, aktorAc, anahtar, cubuk, nokta, sehzadeHali } from "./sekmeler.js";
import { anlatiKur, mevsimSesi, yilBolumu, kapanisBolumu, sapmaBolumu, vakayinamePenceresi } from "./anlati.js";
import { nedenleDurdur, saatKaydet, saatYukle } from "../motor/cekirdek/saat.js";
import { gunNedenleri, mevsimIzi, turBasiGunu } from "../motor/cekirdek/mevsim-koprusu.js";
import { gunRitmi } from "../motor/cekirdek/gun.js";
import { tarihYaz, zamanCarkiKur } from "./zaman-carki.js";
import { dilYukle } from "./dil.js";

const kok = document.getElementById("uygulama");
const OTOMATIK_YUVA = 1;
const AYAR_ANAHTARI = "tariklab.fetret.ayar";
const SAAT_ANAHTARI = "tariklab.fetret.saat";

// Depo: localStorage kapalıysa (gizli sekme, gömülü çerçeve) bellek içi depoya düşer; oyun yine oynanır.
const depo = (() => {
  try {
    const d = window.localStorage;
    d.setItem("tariklab.fetret.sinama", "1");
    d.removeItem("tariklab.fetret.sinama");
    return d;
  } catch {
    const bellek = new Map();
    return { getItem: (k) => bellek.get(k) ?? null, setItem: (k, v) => void bellek.set(k, String(v)), removeItem: (k) => void bellek.delete(k), gecici: true };
  }
})();

const ayarlar = (() => {
  try {
    return { haberler: true, anlati: true, ...JSON.parse(depo.getItem(AYAR_ANAHTARI) ?? "{}") };
  } catch {
    return { haberler: true, anlati: true };
  }
})();
const ayarKaydet = () => {
  try {
    depo.setItem(AYAR_ANAHTARI, JSON.stringify(ayarlar));
  } catch {
    /* depo dolu ya da kapalı: ayar yalnız bu oturumda geçerli */
  }
};

let veri = null;
let harita = null;
let durum = null;
let ozetOnbellek = null;
let eylemOnbellek = null;
let secim = { sekme: "divan", il: null, mod: "siyasi", suzgec: "hepsi", gunlukSiniri: 120 };
let kararSakli = false;
let haritaNesnesi = null;
let P = null;
// Oyun nesli: yeni oyun ya da kayıt yüklenince artar; geç gelen anlatı yanıtları eski oyuna yazılmaz.
let nesil = 0;
// Zaman Çarkı: gün esaslı saat ve arayüzü. Saat her gün motoru bir gün ilerletir (M.gunuIlerlet).
let saat = null;
let cark = null;
const el = {};

// Anlatı katmanı (yapay zekâ): yalnız yazı getirir; kural da karar da motorda kalır.
const anlati = anlatiKur({
  M,
  veriAl: () => veri,
  durumAl: () => durum,
  durumYaz: (yeni) => {
    durum = yeni;
  },
  nesilAl: () => nesil,
  ayarlar,
  // Sınama için: ?anlatiSuresi=1500 yazı isteğinin ve yoklamanın bekleme süresini (ms) kısaltır.
  ...(Number(new URLSearchParams(window.location.search).get("anlatiSuresi")) >= 200
    ? { zamanAsimi: Number(new URLSearchParams(window.location.search).get("anlatiSuresi")), yoklamaZamanAsimi: Number(new URLSearchParams(window.location.search).get("anlatiSuresi")) }
    : {}),
});

const U = {
  M,
  get veri() {
    return veri;
  },
  get P() {
    return P;
  },
  durum: () => durum,
  ozet: () => (ozetOnbellek ??= M.ozet(durum, veri)),
  eylemler: () => (eylemOnbellek ??= M.eylemler(durum, veri)),
  secim: () => secim,
  secimDegistir: (ek) => {
    secim = { ...secim, ...ek };
    ciz();
  },
  ilSec: (id) => {
    secim = { ...secim, il: id, sekme: id ? "il" : secim.sekme };
    ciz();
  },
  aktorAc: (id, ek) => aktorAc(U, id, ek),
  yap: (e) => eylemYap(e),
  anlati,
  nesil: () => nesil,
  bildir: (metin, ton) => bildir(metin, ton),
  /** Denetimden geçmiş anlatı metnini kayda yazar (vakayiname bölümü). Oyun kurallarına dokunmaz. */
  anlatiYaz: (alan, deger, kaynak) => {
    if (!durum) return;
    durum = M.anlatiYaz(durum, alan, deger, kaynak);
    if (durum.sonuc) otomatikKaydet();
  },
  sozVer: (aktorId, soz) => sozVer(aktorId, soz),
  sozTut: (id) => sozTut(id),
  vakayiname: (kapaninca = null) => vakayinamePenceresi(P, U, kapaninca),
  yardim: () => yardimPenceresi(P, () => kararlariAc(true)),
  kararlariAc: () => kararlariAc(true),
};

// ---------------------------------------------------------------------------------------------
// İpuçları: fareyle üstüne gelince, dokunmatikte basılı tutunca ya da dokununca açılır.
// ---------------------------------------------------------------------------------------------
const ipucuKutusu = h("div", { class: "ipucu", role: "tooltip", hidden: true });
let ipucuZamani = null;
function ipucuGoster(hedef, x, y) {
  const icerik = typeof hedef.__ipucu === "function" ? hedef.__ipucu() : hedef.__ipucu;
  if (!icerik) return;
  doldur(ipucuKutusu, icerik instanceof Node ? icerik : document.createTextNode(String(icerik)));
  ipucuKutusu.hidden = false;
  const kutu = ipucuKutusu.getBoundingClientRect();
  const sol = Math.max(8, Math.min(window.innerWidth - kutu.width - 8, x + 14));
  const ust = y + 18 + kutu.height > window.innerHeight ? Math.max(8, y - kutu.height - 12) : y + 18;
  ipucuKutusu.style.left = `${sol}px`;
  ipucuKutusu.style.top = `${ust}px`;
}
function ipucuGizle() {
  clearTimeout(ipucuZamani);
  ipucuKutusu.hidden = true;
}
function ipuclariniKur() {
  document.body.append(ipucuKutusu);
  const bul = (t) => (t instanceof Element ? t.closest(".ipuclu") : null);
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const hedef = bul(e.target);
    clearTimeout(ipucuZamani);
    if (!hedef) return ipucuGizle();
    ipucuZamani = setTimeout(() => ipucuGoster(hedef, e.clientX, e.clientY), 220);
  });
  document.addEventListener("pointerout", (e) => e.pointerType === "mouse" && !bul(e.relatedTarget) && ipucuGizle());
  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return ipucuGizle();
    const hedef = bul(e.target);
    ipucuGizle();
    // Dokunmatikte: düğme olmayan ipuçlu ögeye dokununca, düğmelerde basılı tutunca açılır.
    if (!hedef) return;
    if (hedef.matches("button, select, path, a")) ipucuZamani = setTimeout(() => ipucuGoster(hedef, e.clientX, e.clientY), 480);
    else ipucuGoster(hedef, e.clientX, e.clientY);
  });
  document.addEventListener("pointerup", () => clearTimeout(ipucuZamani));
  window.addEventListener("scroll", ipucuGizle, true);
  document.addEventListener("focusin", (e) => {
    const hedef = bul(e.target);
    if (hedef && e.target.matches(":focus-visible")) {
      const r = hedef.getBoundingClientRect();
      ipucuGoster(hedef, r.left, r.bottom - 14);
    }
  });
  document.addEventListener("focusout", ipucuGizle);
}

// ---------------------------------------------------------------------------------------------
// Bildirimler (kısa, kendiliğinden kaybolan satırlar)
// ---------------------------------------------------------------------------------------------
const bildirimKutusu = h("div", { class: "bildirimler", role: "status", "aria-live": "polite" });
function bildir(metin, ton = "notr") {
  const satir = h("div", { class: `bildirim bildirim-${ton}` }, metin);
  if (!bildirimKutusu.isConnected) document.body.append(bildirimKutusu);
  bildirimKutusu.append(satir);
  while (bildirimKutusu.children.length > 2) bildirimKutusu.firstChild.remove();
  const sure = Math.min(6500, 2600 + String(metin).length * 35);
  setTimeout(() => satir.classList.add("soluyor"), sure);
  setTimeout(() => satir.remove(), sure + 700);
}

// ---------------------------------------------------------------------------------------------
// Kayıt
// ---------------------------------------------------------------------------------------------
function otomatikKaydet() {
  if (!durum) return;
  saatYaz();
  const r = M.yuvayaKaydet(depo, OTOMATIK_YUVA, durum, "Otomatik kayıt");
  if (!r.tamam) bildir(r.hata, "kotu");
}
function yuvaAdi(n) {
  return n === OTOMATIK_YUVA ? "Otomatik kayıt" : `Yuva ${n}`;
}
/** Yuva bilgisi geçerli mi? (Depoda yabancı ya da bozuk bir kayıt durabilir.) */
function yuvaGecerli(bilgi) {
  return Boolean(bilgi && veri.sehzade[bilgi.oyuncu] && Number.isInteger(bilgi.tur) && bilgi.tur >= 0 && bilgi.tur <= veri.sabit.turSayisi && M.MODLAR.includes(bilgi.mod));
}
function yuvaOzeti(bilgi) {
  if (!bilgi) return "boş";
  if (!yuvaGecerli(bilgi)) return "okunamayan kayıt";
  return `${veri.sehzade[bilgi.oyuncu].ad} · ${M.turAdi(Math.min(veri.sabit.turSayisi - 1, bilgi.tur))} · ${bilgi.mod === "tarihi" ? "tarihî" : "alternatif"}${bilgi.bitti ? " · bitti" : ""}`;
}
function disaAktar() {
  const metin = M.kayitMetni(durum);
  const baglanti = h("a", { href: URL.createObjectURL(new Blob([metin], { type: "application/json" })), download: `fetret-${durum.oyuncu}-${M.turAdi(Math.min(43, durum.tur)).replace(" ", "-").toLocaleLowerCase("tr")}.json` });
  document.body.append(baglanti);
  baglanti.click();
  setTimeout(() => {
    URL.revokeObjectURL(baglanti.href);
    baglanti.remove();
  }, 500);
}
function iceAktar(dosya) {
  dosya
    .text()
    .then((metin) => oyunuAc(M.kayittanYukle(metin, veri)))
    .then(() => bildir("Kayıt yüklendi.", "iyi"))
    .catch((e) => bildir(e.message, "kotu"));
}

function anlatiHali() {
  const hal = anlati.hal();
  const hak = hal.hak ? ` Bu mevsim ${hal.hak.mevsim}, bu oyunda ${hal.hak.oyun} çağrı hakkın var.` : "";
  if (!hal.ayar) return "Kapalı: bütün yazılar oyunun kendi hazır metinlerinden gelir.";
  if (hal.sunucu === "kapali") return "Sunucuda anlatıcı kapalı: oyun hazır metinlerle eksiksiz sürer.";
  if (hal.sunucu === "erisilemez" || hal.ara) return "Anlatıcıya ulaşılamıyor: oyun hazır metinlerle eksiksiz sürer.";
  if (hal.sunucu === "acik") return `Açık. Anlatıcı yalnız yazı yazar; kuralları ve sonuçları oyun belirler.${hak}`;
  return `Bağlantı ilk yazıda denenir.${hak}`;
}

function menuPenceresi() {
  const yuvalar = M.yuvaBilgileri(depo);
  const oyunda = Boolean(durum);
  const satir = ({ yuva, bilgi }) =>
    h(
      "div",
      { class: "yuva", "data-yuva": yuva },
      h("div", { class: "yuva-yazi" }, h("b", {}, yuvaAdi(yuva)), h("span", {}, yuvaOzeti(bilgi))),
      h(
        "div",
        { class: "yuva-dugmeler" },
        oyunda && yuva !== OTOMATIK_YUVA
          ? h("button", { class: "dugme dugme-ikincil", type: "button", "data-is": "kaydet", onclick: () => {
              const r = M.yuvayaKaydet(depo, yuva, durum, "Elle kayıt");
              bildir(r.tamam ? `${yuvaAdi(yuva)} kaydedildi.` : r.hata, r.tamam ? "iyi" : "kotu");
              menuPenceresi();
            } }, "Kaydet")
          : null,
        yuvaGecerli(bilgi)
          ? h("button", { class: "dugme dugme-ikincil", type: "button", "data-is": "yukle", onclick: () => {
              const r = M.yuvadanYukle(depo, yuva, veri);
              if (!r.tamam) return bildir(r.hata, "kotu");
              P.kapat();
              oyunuAc(r.durum);
              bildir(r.yedek ? "Asıl kayıt bozuktu; bir önceki kayıt yüklendi." : "Kayıt yüklendi.", r.yedek ? "kotu" : "iyi");
            } }, "Yükle")
          : null,
        bilgi && yuva !== OTOMATIK_YUVA
          ? h("button", { class: "dugme dugme-ikincil", type: "button", "data-is": "sil", onclick: () => {
              M.yuvayiSil(depo, yuva);
              menuPenceresi();
            } }, "Sil")
          : null,
      ),
    );
  const dosyaGirdisi = h("input", { type: "file", accept: "application/json,.json", hidden: true, onchange: (e) => e.target.files[0] && (P.kapat(), iceAktar(e.target.files[0])) });
  P.ac({
    sinif: "pencere-menu",
    ustBilgi: h("div", { class: "kart-tema" }, simge("menu"), "FETRET"),
    baslik: "Menü",
    govde: [
      depo.gecici ? h("p", { class: "uyari" }, "Bu tarayıcıda kalıcı depolama kapalı: kayıtlar yalnız bu sekme açıkken durur. Kaydını dosya olarak indirebilirsin.") : null,
      h("h3", {}, "Kayıtlar"),
      yuvalar.map(satir),
      h("div", { class: "eylemler" }, oyunda ? h("button", { class: "dugme dugme-ikincil", type: "button", onclick: disaAktar }, simge("kaydet"), "Kaydı dosyaya indir") : null, h("button", { class: "dugme dugme-ikincil", type: "button", onclick: () => dosyaGirdisi.click() }, "Dosyadan yükle"), dosyaGirdisi),
      h("h3", {}, "Ayarlar"),
      h("label", { class: "onay" }, h("input", { type: "checkbox", checked: ayarlar.haberler, onchange: (e) => {
        ayarlar.haberler = e.target.checked;
        ayarKaydet();
      } }), "Her mevsim sonunda haberler penceresini göster"),
      h("label", { class: "onay" }, h("input", { type: "checkbox", "data-is": "anlati-ayari", checked: ayarlar.anlati !== false, onchange: (e) => {
        ayarlar.anlati = e.target.checked;
        ayarKaydet();
        menuPenceresi();
      } }), "Yapay zekâ anlatıcı: karakter sesi, vakayiname, serbest yazıyla söz"),
      h("p", { class: "dipnot", "data-is": "anlati-hali" }, anlatiHali()),
      h("h3", {}, "Yardım"),
      h("div", { class: "eylemler" }, h("button", { class: "dugme dugme-ikincil", type: "button", "data-is": "yardim", onclick: () => yardimPenceresi(P) }, simge("yardim"), "Nasıl oynanır"), h("button", { class: "dugme dugme-ikincil", type: "button", "data-is": "kaynakca", onclick: () => kaynaklarPenceresi(P, U) }, simge("ulema"), "Kaynakça")),
    ],
    dugmeler: [oyunda ? h("button", { class: "dugme dugme-ikincil", type: "button", onclick: () => {
      otomatikKaydet();
      P.kapat();
      girisEkrani();
    } }, "Ana menüye dön") : null, h("button", { class: "dugme dugme-ana", type: "button", "data-odak": "", onclick: () => P.kapat() }, "Kapat")],
  });
}

// ---------------------------------------------------------------------------------------------
// Giriş ve yeni oyun ekranları
// ---------------------------------------------------------------------------------------------
function amblem() {
  // Özgün amblem: sekiz köşeli yıldızın çevresinde dört şehzadenin sancağı.
  const g = s("svg", { class: "amblem", viewBox: "-60 -60 120 120", "aria-hidden": "true" });
  g.append(s("circle", { r: 56, class: "amblem-halka" }), s("circle", { r: 50, class: "amblem-zemin" }));
  const yildiz = [];
  for (let i = 0; i < 16; i++) {
    const r = i % 2 ? 13 : 30;
    const a = (i * Math.PI) / 8;
    yildiz.push(`${(Math.sin(a) * r).toFixed(1)},${(-Math.cos(a) * r).toFixed(1)}`);
  }
  g.append(s("polygon", { points: yildiz.join(" "), class: "amblem-yildiz" }), s("circle", { r: 7, class: "amblem-gobek" }));
  veri.sehzadeSirasi.forEach((p, i) => {
    const a = i * 90 + 45;
    g.append(s("g", { transform: `rotate(${a}) translate(0 -36)` }, s("path", { d: "M0 0 L11 3 L7 6 L11 9 L0 11 Z", fill: veri.sehzade[p].renk, class: "amblem-sancak" }), s("line", { x1: 0, y1: -2, x2: 0, y2: 15, class: "amblem-direk" })));
  });
  return g;
}

function girisEkrani() {
  saatYaz();
  cark?.kaldir();
  cark = saat = null;
  durum = null;
  document.body.dataset.ekran = "giris";
  const yuvalar = M.yuvaBilgileri(depo).filter((y) => y.bilgi);
  const sonKayit = yuvalar.find((y) => y.yuva === OTOMATIK_YUVA && yuvaGecerli(y.bilgi) && !y.bilgi.bitti) ?? yuvalar.find((y) => yuvaGecerli(y.bilgi) && !y.bilgi.bitti);
  doldur(kok,
    h(
      "main",
      { class: "giris" },
      h("div", { class: "giris-kart" },
        h("div", { class: "pencere-serit" }, bezemeSeridi()),
        amblem(),
        h("p", { class: "giris-ust" }, "1402 – 1413"),
        h("h1", {}, "FETRET"),
        h("p", { class: "giris-alt" }, "Dört şehzade, bir taht."),
        h("p", { class: "giris-metin" }, "Ankara'da Yıldırım Bayezid yenildi. Edirne'de Süleyman, Bursa'da İsa, Amasya'da Mehmed ve Timur'un otağında rehine Musa: on bir yıl sürecek kardeş kavgası başlıyor. Meşruiyetini dört ayrı terazide tart, beylerin gönlünü tut, kardeş kanının bedelini hesapla."),
        h(
          "div",
          { class: "giris-dugmeler" },
          sonKayit
            ? h("button", { class: "dugme dugme-ana", type: "button", "data-is": "devam", onclick: () => {
                const r = M.yuvadanYukle(depo, sonKayit.yuva, veri);
                if (r.tamam) oyunuAc(r.durum);
                else bildir(r.hata, "kotu");
              } }, "Devam et", h("small", {}, yuvaOzeti(sonKayit.bilgi)))
            : null,
          h("button", { class: ["dugme", sonKayit ? "dugme-ikincil" : "dugme-ana"], type: "button", "data-is": "yeni", onclick: yeniOyunEkrani }, "Yeni oyun"),
          h("button", { class: "dugme dugme-ikincil", type: "button", onclick: menuPenceresi }, "Kayıtlar"),
          h("button", { class: "dugme dugme-ikincil", type: "button", onclick: () => yardimPenceresi(P) }, "Nasıl oynanır"),
          h("button", { class: "dugme dugme-ikincil", type: "button", onclick: () => kaynaklarPenceresi(P, U) }, "Kaynakça"),
        ),
        // TarikLab'ın oyun listesine dönüş. Oyun /oyna/fetret çerçevesinde açıksa portalın kendi dönüş çubuğu
        // zaten görünür; bu bağlantı yalnız oyun doğrudan /games/fetret/ adresinden açıldığında gösterilir.
        window.self === window.top ? h("a", { class: "giris-donus", href: "/", "data-is": "oyunlara-don" }, "← Oyunlar") : null,
        h("p", { class: "giris-dipnot" }, `${veri.kartSirasi.length} kaynaklı olay kartı · ${veri.aktorSirasi.length} bey, vezir, âlim ve komşu güç · ${veri.bolgeSirasi.length} il · tarihî ve alternatif kip`),
      ),
    ),
  );
}

function rastgeleTohum() {
  const dizi = new Uint32Array(2);
  (window.crypto ?? window.msCrypto).getRandomValues(dizi);
  return Array.from(dizi, (n) => n.toString(36)).join("").slice(0, 10);
}

function yeniOyunEkrani() {
  document.body.dataset.ekran = "yeni";
  const secili = { sehzade: "mehmed", mod: "tarihi", zorluk: "sehzade", tohum: rastgeleTohum() };
  const ciz2 = () => {
    const sehzadeKarti = (p) => {
      const t = veri.sehzade[p];
      const b = t.baslangic;
      return h(
        "button",
        { class: ["sehzade-karti", secili.sehzade === p ? "secili" : ""], type: "button", role: "radio", "aria-checked": String(secili.sehzade === p), "data-sehzade": p, style: { "--renk": t.renk }, onclick: () => {
          secili.sehzade = p;
          ciz2();
        } },
        h("span", { class: "sehzade-bant" }),
        h("span", { class: "sehzade-ad" }, t.ad),
        h("span", { class: "sehzade-zorluk" }, `Yolu: ${t.zorluk}`),
        h("span", { class: "sehzade-tanitim" }, t.tanitim),
        h("span", { class: "sehzade-sayilar" }, b.bolgeler.length ? `${b.bolgeler.length} il` : "topraksız", ` · ${b.asker} bölük · ${b.akce} akçe`),
        h("span", { class: "sehzade-cubuklar" }, M.MESRUIYET.map((m) => h("span", { class: "mini-cubuk" }, h("span", {}, M.MESRUIYET_ADI[m]), cubuk(b.mesruiyet[m], { renk: t.renk }), h("b", {}, b.mesruiyet[m])))),
        h("span", { class: "ozellikler" }, t.ozellikler.map((o) => h("span", { class: "ozellik", title: veri.ozellik[o]?.aciklama ?? "" }, veri.ozellik[o]?.ad ?? o))),
      );
    };
    const secenek = (alan, deger, ad, aciklama) =>
      h("button", { class: ["secim-karti", secili[alan] === deger ? "secili" : ""], type: "button", role: "radio", "aria-checked": String(secili[alan] === deger), [`data-${alan}`]: deger, onclick: () => {
        secili[alan] = deger;
        ciz2();
      } }, h("b", {}, ad), h("span", {}, aciklama));
    doldur(kok,
      h(
        "main",
        { class: "yeni" },
        h("header", { class: "yeni-ust" }, h("button", { class: "dugme dugme-ikincil", type: "button", onclick: girisEkrani }, "Geri"), h("h1", {}, "Şehzadeni seç")),
        h("div", { class: "sehzade-kartlari", role: "radiogroup", "aria-label": "Şehzade" }, veri.sehzadeSirasi.map(sehzadeKarti)),
        h("h2", {}, "Kip"),
        h("div", { class: "secim-kartlari", role: "radiogroup", "aria-label": "Kip" }, secenek("mod", "tarihi", "Tarihî", "Dünya olayları tarihteki mevsiminde yaşanır; rakipler tarihteki ana hattı izler. Tarihten ayrılan her şey senin kararındır ve “alternatif” diye etiketlenir."), secenek("mod", "alternatif", "Alternatif", "Dünya olayları kayabilir ya da hiç olmayabilir, Düzmece Mustafa erken çıkabilir, rakipler serbesttir. Her sapma etiketlenir ve oyun sonunda dökülür.")),
        h("h2", {}, "Zorluk"),
        h("div", { class: "secim-kartlari", role: "radiogroup", "aria-label": "Zorluk" }, Object.entries(veri.zorluk).map(([id, z]) => secenek("zorluk", id, z.ad, `Senin gelirin ×${sayi(z.oyuncuGelir)}, rakiplerin geliri ×${sayi(z.rakipGelir)}${z.rakipEsik ? `, rakipler ${z.rakipEsik < 0 ? "daha atak" : "daha çekingen"}` : ""}.`))),
        h("h2", {}, "Tohum"),
        h("p", { class: "dipnot" }, "Aynı şehzade, kip, zorluk ve tohum her zaman aynı oyunu başlatır. Boş bırakma; değiştirmek istersen yaz."),
        h("input", { class: "tohum", type: "text", value: secili.tohum, maxlength: "24", "aria-label": "Tohum", oninput: (e) => (secili.tohum = e.target.value.trim() || secili.tohum) }),
        h("div", { class: "yeni-alt" }, h("button", { class: "dugme dugme-ana dugme-buyuk", type: "button", "data-is": "basla", onclick: () => oyunuAc(M.yeniOyun(veri, { ...secili })) }, `${veri.sehzade[secili.sehzade].ad} ile başla`, simge("ileri"))),
      ),
    );
  };
  ciz2();
}

// ---------------------------------------------------------------------------------------------
// Oyun ekranı
// ---------------------------------------------------------------------------------------------
function oyunuAc(yeniDurum) {
  durum = yeniDurum;
  nesil += 1;
  ozetOnbellek = eylemOnbellek = null;
  secim = { sekme: "divan", il: null, mod: "siyasi", suzgec: "hepsi", gunlukSiniri: 120 };
  kararSakli = false;
  document.body.dataset.ekran = "oyun";
  el.ust = h("header", { class: "ust-cubuk" });
  el.haritaKap = h("div", { class: "harita-kap" });
  el.haritaArac = h("div", { class: "harita-arac" });
  el.sekmeler = h("nav", { class: "sekmeler", role: "tablist", "aria-label": "Paneller" });
  el.panel = h("div", { class: "panel-govde", role: "tabpanel", tabindex: "0" });
  el.alt = h("footer", { class: "alt-cubuk" });
  el.cark = h("div", { class: "zc-oyun", "data-is": "zaman-carki" });
  doldur(kok, h("div", { class: "oyun" }, el.ust, h("div", { class: "harita-bolmesi" }, el.haritaKap, el.haritaArac, bildirimKutusu), h("aside", { class: "panel" }, el.sekmeler, el.panel), el.cark, el.alt));
  saatKur();
  haritaNesnesi = haritaKur(el.haritaKap, {
    harita,
    veri,
    olaylar: { ilSec: (id) => U.ilSec(id), ulkeSec: (id) => veri.aktor[id] && U.aktorAc(id), ilIpucu, ulkeIpucu },
  });
  // Dar ekranda harita bütünüyle sığınca yazılar okunmaz: oyuncunun bulunduğu yöreye yakınlaşılır.
  if (window.innerWidth < 900) {
    const ben = durum.sehzadeler[durum.oyuncu];
    const il = ben.konum ?? M.bolgeleri(durum, durum.oyuncu)[0] ?? veri.saray[ben.saray]?.komsu[0] ?? veri.sehzade[durum.oyuncu].yurt[0];
    if (il) {
      haritaNesnesi.yakinlas(2);
      haritaNesnesi.odakla(il);
    }
  }
  ciz();
  otomatikKaydet();
  if (durum.sonuc) sonucuGoster();
  else kararlariAc(false);
}

function ilIpucu(id) {
  const b = durum.bolgeler[id];
  const tanim = veri.bolge[id];
  const sahip = b.asi ? `${b.asi.ad} (ayaklanma)` : b.sahip ? (veri.sehzade[b.sahip]?.ad ?? veri.aktor[b.sahip]?.ad) : "Sahipsiz";
  const bey = veri.beyBolgesi[id];
  const ordular = veri.sehzadeSirasi.filter((q) => durum.sehzadeler[q].hayatta && durum.sehzadeler[q].konum === id);
  return h(
    "div",
    {},
    h("b", {}, tanim.ad),
    h("div", {}, sahip),
    h("div", {}, `Gelir ${tanim.gelir} · insan ${tanim.insan} · sur ${b.kale}${b.huzursuzluk ? ` · huzursuzluk ${sayi(b.huzursuzluk)}` : ""}${b.yikim ? ` · yıkım ${sayi(b.yikim)}` : ""}`),
    bey && durum.aktorler[bey].hayatta ? h("div", {}, `${veri.aktor[bey].ad}: sana bağlılığı ${Math.round(durum.aktorler[bey].sadakat[durum.oyuncu])}`) : null,
    ordular.length ? h("div", {}, ordular.map((q) => `${veri.sehzade[q].ad}: ${Math.round(durum.sehzadeler[q].asker)} bölük`).join(" · ")) : null,
    durum.kusatmalar[id] ? h("div", { class: "kotu" }, `Kuşatan: ${veri.sehzade[durum.kusatmalar[id].kim].ad}`) : null,
  );
}

function ulkeIpucu(id) {
  const a = veri.aktor[id];
  if (!a) return h("div", {}, harita.ulkeler[id].ad);
  const k = durum.aktorler[id];
  const p = durum.oyuncu;
  const konuklar = veri.sehzadeSirasi.filter((q) => durum.sehzadeler[q].hayatta && durum.sehzadeler[q].saray === id);
  return h(
    "div",
    {},
    h("b", {}, a.ad),
    h("div", {}, k.taraf ? `${veri.sehzade[k.taraf].ad} tarafını tutuyor` : "Taraf tutmuyor", ` · sana bağlılığı ${Math.round(k.sadakat[p])}`),
    durum.ittifak[p]?.[id] ? h("div", {}, "Seninle ahitli") : null,
    konuklar.length ? h("div", {}, `Konuğu: ${konuklar.map((q) => veri.sehzade[q].ad).join(", ")}`) : null,
  );
}

function mesruiyetIpucu(m) {
  const sz = durum.sehzadeler[durum.oyuncu];
  const son = sz.degisim.filter((x) => x.m === m).slice(-7).toReversed();
  return h(
    "div",
    { class: "dokum" },
    h("div", { class: "dokum-baslik" }, `${M.MESRUIYET_ADI[m]}: ${sayi(sz.mesruiyet[m])}`),
    son.length
      ? h("table", {}, h("tbody", {}, son.map((x) => h("tr", {}, h("td", {}, `${M.turAdi(Math.min(43, x.t))}: ${x.neden}`), h("td", { class: ["sag", x.n >= 0 ? "iyi" : "kotu"] }, isaretli(x.n))))))
      : h("div", {}, "Henüz değişim yok."),
    h("div", { class: "kucuk" }, "40-60 bandının dışına taşan kısım her mevsim biraz erir; 70'in üstünde kazanç küçülür."),
  );
}

function ustCubuguCiz() {
  const o = U.ozet();
  const p = o.oyuncu;
  const ben = o.sehzadeler[p];
  const net = ben.gelir - ben.gider;
  const tanim = veri.sehzade[p];
  const tehditSayisi = M.tehditler(durum, veri).filter((t) => t.duzey !== "dusuk").length;
  doldur(el.ust,
    h("button", { class: "dugme-simge", type: "button", "aria-label": "Menü", "data-is": "menu", onclick: menuPenceresi }, simge("menu")),
    h(
      "div",
      { class: "ust-zaman", ipucu: () => h("div", {}, `Mevsim ${o.turNo} / ${o.turSayisi}. Oyun 1413 yazı bitince sona erer.`, h("br"), `Kip: ${o.mod === "tarihi" ? "tarihî" : "alternatif"} · ${veri.zorluk[o.zorluk].ad}`) },
      h("b", {}, o.zaman),
      h("span", { class: "tur-cubugu", "aria-hidden": "true" }, h("span", { style: { width: `${(o.turNo / o.turSayisi) * 100}%` } })),
      h("small", {}, `Mevsim ${o.turNo}/${o.turSayisi}`),
    ),
    h("div", { class: "ust-sehzade", style: { "--renk": tanim.renk } }, nokta(tanim.renk), h("span", {}, h("b", {}, tanim.ad), h("small", {}, sehzadeHali(U, p)))),
    h(
      "div",
      { class: "ust-deger", ipucu: () => h("div", {}, dokumTablosu("Mevsimlik gelir", M.gelirDokumu(durum, veri, p)), dokumTablosu("Mevsimlik gider", M.giderDokumu(durum, veri, p), "", "kotu"), h("div", { class: "kucuk" }, "Her ayın 1'inde bu tutarların üçte biri işlenir.")) },
      simge("akce"),
      h("b", { "data-deger": "akce" }, ben.akce),
      h("small", { class: net >= 0 ? "iyi" : "kotu" }, isaretli(net)),
    ),
    h("div", { class: "ust-deger", ipucu: () => h("div", {}, `Ordu: ${ben.asker} bölük${ben.ucretli ? ` (${ben.ucretli} bölüğü ücretli)` : ""}. Elindeki toprağın besleyebileceği en büyük ordu: ${ben.orduTavani}.`, h("br"), `Savaş bezginliği: ${sayi(ben.bezginlik)}`) }, simge("asker"), h("b", { "data-deger": "asker" }, ben.asker), h("small", {}, `/${ben.orduTavani}`)),
    tehditSayisi
      ? h("button", { class: "ust-tehdit", type: "button", "data-is": "tehdit", "aria-label": `${tehditSayisi} tehdit`, ipucu: () => h("div", {}, `${tehditSayisi} açık tehdit var: kuşatma ya da sana yürüyebilecek bir kardeş. Ayrıntı Divan sekmesinin başında.`), onclick: () => U.secimDegistir({ sekme: "divan" }) }, simge("ates"), h("b", {}, tehditSayisi))
      : null,
    h(
      "div",
      { class: "ust-mesruiyet", role: "group", "aria-label": "Meşruiyet" },
      M.MESRUIYET.map((m) => h("div", { class: `mesruiyet mesruiyet-${m}`, "data-mesruiyet": m, tabindex: "0", ipucu: () => mesruiyetIpucu(m) }, simge(m), h("span", { class: "mesruiyet-ad" }, M.MESRUIYET_ADI[m]), cubuk(ben.mesruiyet[m], { isaretler: [40, 60] }), h("b", {}, Math.round(ben.mesruiyet[m])))),
    ),
  );
}

function altCubuguCiz() {
  const o = U.ozet();
  const son = durum.gunluk.findLast((g) => !g.gizli || g.kim === durum.oyuncu);
  const bitir = durum.sonuc
    ? h("button", { class: "dugme dugme-ana", type: "button", onclick: sonucuGoster }, "Sonucu göster")
    : durum.bekleyen.length
      ? h("button", { class: "dugme dugme-ana dugme-uyari", type: "button", "data-is": "karar", onclick: () => kararlariAc(true) }, simge("gunluk"), `Bekleyen karar (${durum.bekleyen.length})`)
      : h(
          "button",
          { class: "dugme dugme-ana", type: "button", "data-is": "bitir", ipucu: () => h("div", {}, o.ep ? `Divan Gücün ${o.ep} eyleme yetiyor.` : "Divan Gücün bitti; ayın 1'inde yenilenir.", o.orduHakki ? " Ordu bu mevsim yürümedi." : "") , onclick: mevsimiBitir },
          "Mevsimi bitir",
          simge("ileri"),
        );
  doldur(el.alt,
    h("div", { class: "alt-haber", onclick: () => U.secimDegistir({ sekme: "gunluk" }), role: "button", tabindex: "0", title: "Günlüğü aç" }, simge("gunluk"), h("span", {}, son ? `${son.zaman}: ${son.metin}` : "")),
    h("div", { class: "alt-sayaclar" }, h("span", { class: "pipler", title: `Divan Gücü: ${o.ep} eylemlik. Her ayın 1'inde +${o.divanArtisi} birikir, en çok ${o.epToplam}; harcamadığın güç sonraki aya kalır.` }, Array.from({ length: o.epToplam }, (_, i) => h("span", { class: ["pip", i < o.ep ? "dolu" : ""] }))), h("span", { class: ["ordu-hakki", o.orduHakki ? "var" : ""], title: o.orduHakki ? "Ordu bu mevsim yürüyebilir" : "Ordu bu mevsim hareket etti" }, simge("ordu"))),
    bitir,
  );
}

function haritaAraclariniCiz() {
  doldur(el.haritaArac,
    h("div", { class: "harita-modlari", role: "group", "aria-label": "Harita kipi" }, HARITA_MODLARI.map((m) => h("button", { class: ["mod-dugme", secim.mod === m.id ? "secili" : ""], type: "button", "aria-pressed": String(secim.mod === m.id), "data-mod": m.id, title: m.aciklama, onclick: () => U.secimDegistir({ mod: m.id }) }, m.ad))),
    h("div", { class: "harita-yakinlik" }, h("button", { class: "dugme-simge", type: "button", "aria-label": "Yakınlaş", onclick: () => haritaNesnesi.yakinlas(1.4) }, simge("arti")), h("button", { class: "dugme-simge", type: "button", "aria-label": "Uzaklaş", onclick: () => haritaNesnesi.yakinlas(1 / 1.4) }, simge("eksi")), h("button", { class: "dugme-simge", type: "button", "aria-label": "Haritanın tamamı", onclick: () => haritaNesnesi.sifirla() }, simge("harita"))),
    h(
      "div",
      { class: "lejant" },
      secim.mod === "siyasi"
        ? veri.sehzadeSirasi.map((q) => h("span", { class: ["lejant-kalem", durum.sehzadeler[q].hayatta ? "" : "olu"] }, nokta(veri.sehzade[q].renk), veri.sehzade[q].ad.replace("Çelebi", "").replace("Emir", "").trim()))
        : h("span", { class: "lejant-kalem" }, HARITA_MODLARI.find((m) => m.id === secim.mod).aciklama),
    ),
  );
}

function ciz() {
  if (!durum) return;
  ozetOnbellek = eylemOnbellek = null;
  if (saat) {
    // Topraklarından biri kuşatılıyorsa tehlike yakındır: akan zaman en çok 2. hızda akar.
    saat.tehlike = M.tehditler(durum, veri).some((t) => t.duzey === "yuksek");
    // Karar verildiyse "kararını bekleyen olay" yazısı kalkar.
    if (!saat.calisiyor && saat.durmaNedeni === "karar_olayi" && !durum.bekleyen.length) saat.durmaNedeni = null;
    cark?.ciz();
  }
  ustCubuguCiz();
  altCubuguCiz();
  haritaAraclariniCiz();
  const liste = U.eylemler();
  const hedefler = {};
  for (const e of liste) {
    if (e.tip === "intikal") hedefler[e.hedef] = "intikal";
    if (e.tip === "sefer") hedefler[e.hedef] = "sefer";
  }
  const tehdit = {};
  for (const t of M.tehditler(durum, veri)) if (t.duzey !== "dusuk") tehdit[t.bolge] = t.duzey;
  haritaNesnesi.guncelle(durum, { mod: secim.mod, seciliIl: secim.il, hedefler, tehdit });
  // Sekmeler
  const sayac = { kardesler: 0, tertip: U.ozet().tertipler.filter((t) => t.hazir).length };
  doldur(el.sekmeler,
    SEKMELER.map((x) =>
      h(
        "button",
        { class: ["sekme", secim.sekme === x.id ? "secili" : ""], type: "button", role: "tab", "aria-selected": String(secim.sekme === x.id), "data-sekme": x.id, onclick: () => U.secimDegistir({ sekme: x.id }) },
        simge(x.simge),
        h("span", {}, x.ad),
        sayac[x.id] ? h("span", { class: "sekme-sayac" }, sayac[x.id]) : null,
      ),
    ),
  );
  el.sekmeler.querySelector(".sekme.secili")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  const kaydirma = el.panel.dataset.sekme === secim.sekme ? el.panel.scrollTop : 0;
  el.panel.dataset.sekme = secim.sekme;
  doldur(el.panel, SEKME_CIZICI[secim.sekme](U));
  el.panel.scrollTop = kaydirma;
}

// ---------------------------------------------------------------------------------------------
// Akış: eylem, karar, mevsim sonu, sonuç
// ---------------------------------------------------------------------------------------------
// Sonucu o an alınan ordu işleri. Sefer ve yürüyüş emirdir: sonuçları varış günü gelir (cephedenHaber).
const SAVAS_TIPLERI = new Set(["hucum", "akin"]);

/** Gün içinde bir çarpışma olduysa ya da üstümüze ordu yürüdüyse haberi pencereyle verir. */
function cephedenHaber(nedenler, yeni) {
  if (!yeni.length || durum.sonuc || durum.bekleyen.length) return false;
  if (!nedenler.includes("muharebe") && !nedenler.includes("dusman_sinirda")) return false;
  haberlerPenceresi(P, U, yeni, `${tarihYaz(durum.gun)}: ${nedenler.includes("muharebe") ? "cepheden haber" : "sınırdan haber"}`, sonrakiAdim);
  return true;
}

function eylemYap(e, onayli = false) {
  if (e.tip === "sefer" && !onayli) return seferPenceresi(P, U, e, () => eylemYap(e, true));
  const onceki = durum.gunluk.length;
  const r = M.oyna(durum, veri, e);
  if (!r.sonuc.tamam) {
    bildir(r.sonuc.hata ?? "Bu eylem şu an yapılamıyor.", "kotu");
    return ciz();
  }
  durum = r.durum;
  if (P.acikMi()) P.kapat();
  const yeni = durum.gunluk.slice(onceki).filter((g) => !g.gizli || g.kim === durum.oyuncu);
  ciz();
  if (SAVAS_TIPLERI.has(e.tip) && yeni.length) {
    return haberlerPenceresi(P, U, yeni, e.tip === "akin" ? "Akından haber" : "Hücumdan haber", sonrakiAdim);
  }
  for (const g of yeni.slice(-3)) bildir(g.metin, "notr");
  sonrakiAdim();
}

// Söz: motor yalnız `sozSecenekleri` listesindeki sözü kabul eder; serbest yazı buraya hiç ulaşmaz.
function sozVer(aktorId, soz) {
  const r = M.sozVer(durum, veri, aktorId, soz);
  if (!r.sonuc.tamam) {
    bildir(r.sonuc.hata ?? "Bu söz şu an verilemiyor.", "kotu");
    return U.aktorAc(aktorId);
  }
  durum = r.durum;
  ciz();
  bildir(durum.gunluk.at(-1).metin, "iyi");
  U.aktorAc(aktorId, { sesKodu: "soz_verildi" });
}

function sozTut(id) {
  const soz = M.acikSozler(durum).find((x) => x.id === id);
  const r = M.sozTut(durum, veri, id);
  if (!r.sonuc.tamam) return bildir(r.sonuc.hata ?? "Bu söz şu an tutulamıyor.", "kotu");
  durum = r.durum;
  ciz();
  bildir(durum.gunluk.at(-1).metin, "iyi");
  if (soz) U.aktorAc(soz.kime, { sesKodu: "soz_tutuldu" });
}

function sonrakiAdim() {
  if (durum.sonuc) return sonucuGoster();
  if (durum.bekleyen.length) kararlariAc(false);
}

function kararlariAc(zorla) {
  if (!durum || durum.sonuc || !durum.bekleyen.length) return;
  if (kararSakli && !zorla) return;
  kararSakli = false;
  const b = durum.bekleyen[0];
  const sec = (secimId) => {
    const onceki = durum.gunluk.length;
    const r = M.kararVer(durum, veri, secimId);
    if (!r.sonuc.tamam) return bildir(r.sonuc.hata ?? "Bu seçenek artık geçerli değil.", "kotu");
    durum = r.durum;
    P.kapat();
    ciz();
    for (const g of durum.gunluk.slice(onceki).filter((x) => !x.gizli || x.kim === durum.oyuncu).slice(-2)) bildir(g.metin, "notr");
    if (durum.sonuc) return sonucuGoster();
    if (durum.bekleyen.length) kararlariAc(true);
  };
  const sakla = () => {
    kararSakli = true;
    P.kapat();
    ciz();
  };
  if (b.tip === "kart") kartPenceresi(P, U, b, sec, sakla);
  else if (b.tip === "esir") esirPenceresi(P, U, b, sec, sakla);
  else ahitPenceresi(P, U, b, sec, sakla);
}

// ---------------------------------------------------------------------------------------------
// Zaman Çarkı: saat her gün motoru bir gün ilerletir. Kuşatmalar gün gün, gelir gider ay başında,
// kalan kurallar mevsim kapanışında işler; mevsimin günü oyun kaydındadır (durum.gun).
// ---------------------------------------------------------------------------------------------
function saatOku() {
  try {
    return JSON.parse(depo.getItem(SAAT_ANAHTARI) ?? "null") ?? {};
  } catch {
    return {};
  }
}

/** Saatin ayarları (biçim, hız, durma nedenleri). Gün oyun kaydındadır, burada tutulmaz. */
function saatYaz() {
  if (!saat || !durum) return;
  try {
    const { gun: _gun, ...ayar } = saatKaydet(saat);
    depo.setItem(SAAT_ANAHTARI, JSON.stringify(ayar));
  } catch {
    /* depo dolu ya da kapalı: saat ayarı yalnız bu oturumda geçerli */
  }
}

/** Saat şu an akabilir mi? Akamıyorsa nedenini (ya da yalnız "hayır"ı) verir. */
function saatEngeli() {
  if (!durum) return true;
  if (durum.sonuc) return "oyun_sonu";
  if (durum.bekleyen.length) {
    if (!P.acikMi()) kararlariAc(true);
    return "karar_olayi";
  }
  return P.acikMi();
}

function saatKur() {
  cark?.kaldir();
  saat = saatYukle({ ...saatOku(), gun: durum.gun });
  if (durum.sonuc) nedenleDurdur(saat, "oyun_sonu");
  else if (durum.bekleyen.length) nedenleDurdur(saat, "karar_olayi");
  cark = zamanCarkiKur(el.cark, {
    saat,
    engel: saatEngeli,
    sonGun: turBasiGunu(veri.sabit.turSayisi) - 1,
    gunIsle: gunuIsle,
    // Saat durduğu an oyun kaydedilir (gün kayıttadır); ayar değişiklikleri de yazılır.
    degisti: (s2, sonuc) => (sonuc?.durdu ? otomatikKaydet() : !s2.calisiyor && saatYaz()),
  });
}

const gorunen = (kayitlar) => kayitlar.filter((g) => !g.gizli || g.kim === durum.oyuncu);

/** Saatin bir günü: motor bir gün ilerler; olan biten ekrana yansır; saati durduracak nedenler döner. */
function gunuIsle() {
  const once = mevsimIzi(durum);
  const biten = U.ozet().zaman;
  const onceki = durum.gunluk.length;
  const r = M.gunuIlerlet(durum, veri);
  if (!r.sonuc.tamam) {
    saat.gun = durum.gun;
    return [durum.sonuc ? "oyun_sonu" : "karar_olayi"];
  }
  durum = r.durum;
  saat.gun = durum.gun;
  const nedenler = gunNedenleri(once, mevsimIzi(durum));
  if (durum.tur !== once.tur || durum.sonuc) {
    // Mevsim özeti için durulmuyorsa haberler penceresi açılmaz; son haberler kısa bildirim olur.
    mevsimSonrasi(biten, onceki, saat.durmalar.mevsim_ozeti && saat.adim?.tur !== "olay");
    return nedenler;
  }
  const yeni = gorunen(durum.gunluk.slice(onceki));
  const ritim = gunRitmi(durum.gun);
  // Olağan günde ekran yeniden çizilmez: ay başında (hazine), haber gelince ve kuşatma sürerken haftada bir çizilir.
  if (yeni.length || nedenler.length || ritim.ayBasi || (durum.gun % 7 === 0 && Object.keys(durum.kusatmalar).length)) ciz();
  for (const g of yeni.slice(-2)) bildir(`${tarihYaz(durum.gun)}: ${g.metin}`, "notr");
  if (nedenler.length) {
    otomatikKaydet();
    // Pencere, saat durduktan sonra açılır (bu karede açılırsa saat "pencere açık" diye durmuş görünür).
    setTimeout(() => cephedenHaber(nedenler, yeni) || sonrakiAdim(), 0);
  }
  return nedenler;
}

/** Mevsim kapandıktan (ya da oyun bittikten) sonra: kayıt, çizim, haberler. */
function mevsimSonrasi(biten, onceki, pencere) {
  kararSakli = false;
  otomatikKaydet();
  ciz();
  const yeni = durum.gunluk.slice(onceki);
  const yilSonu = yeni.find((g) => g.tip === "yil_sonu");
  // Yıl bölümü pencere kapalı olsa da yazılır: vakayiname eksik kalmaz.
  const yilYazisi = yilSonu ? yilBolumu(U, yilSonu.veri.yil) : null;
  if ((pencere && ayarlar.haberler) || durum.sonuc) haberlerPenceresi(P, U, yeni, `${biten} haberleri`, sonrakiAdim, [mevsimSesi(U, yeni), yilYazisi ? h("section", { class: "anlati-yil", "data-is": "yil-bolumu" }, yilYazisi) : null]);
  else {
    if (!pencere) for (const g of gorunen(yeni).slice(-2)) bildir(g.metin, "notr");
    sonrakiAdim();
  }
}

/** "Mevsimi bitir" düğmesi: kalan günleri hemen işler. Ortada karar çıkarsa o gün durur. */
function mevsimiBitir() {
  const once = mevsimIzi(durum);
  const biten = U.ozet().zaman;
  const onceki = durum.gunluk.length;
  const r = M.turuBitir(durum, veri);
  if (!r.sonuc.tamam) return bildir(r.sonuc.hata, "kotu");
  durum = r.durum;
  saat.gun = durum.gun;
  const nedenler = gunNedenleri(once, mevsimIzi(durum));
  const ara = nedenler.find((n) => n === "muharebe" || n === "dusman_sinirda");
  nedenleDurdur(saat, durum.sonuc ? "oyun_sonu" : durum.bekleyen.length ? "karar_olayi" : r.sonuc.mevsimBitti ? "mevsim_ozeti" : (ara ?? "karar_olayi"));
  if (r.sonuc.mevsimBitti) mevsimSonrasi(biten, onceki, true);
  else {
    // Mevsim ortasında duruldu: karar, çarpışma ya da üstümüze yürüyen ordu.
    otomatikKaydet();
    ciz();
    const yeni = gorunen(durum.gunluk.slice(onceki));
    if (!cephedenHaber(nedenler, yeni)) {
      for (const g of yeni.slice(-2)) bildir(`${tarihYaz(durum.gun)}: ${g.metin}`, "notr");
      sonrakiAdim();
    }
  }
  cark.ciz();
}

function sonucuGoster() {
  otomatikKaydet();
  sonucPenceresi(P, U, {
    yeniOyun: () => {
      P.kapat();
      yeniOyunEkrani();
    },
    gunlugeBak: () => {
      P.kapat();
      U.secimDegistir({ sekme: "gunluk" });
    },
    ekGovde: kapanisBolumu(U),
    sapmaGovde: sapmaBolumu(U),
    ekDugmeler: [h("button", { class: "dugme dugme-ikincil", type: "button", "data-is": "vakayiname", onclick: () => vakayinamePenceresi(P, U, sonucuGoster) }, simge("ulema"), "Vakayinameyi oku")],
  });
}

// ---------------------------------------------------------------------------------------------
// Açılış
// ---------------------------------------------------------------------------------------------
async function yukle() {
  const oku = async (ad) => {
    const yanit = await fetch(new URL(`../veri/${ad}`, import.meta.url));
    if (!yanit.ok) throw new Error(`${ad} yüklenemedi (${yanit.status})`);
    return yanit.json();
  };
  const sozlukOku = async (ad) => {
    const yanit = await fetch(new URL(`../dil/${ad}`, import.meta.url));
    if (!yanit.ok) throw new Error(`${ad} sözlüğü yüklenemedi (${yanit.status})`);
    return yanit.json();
  };
  const [tarih, oyun, kartlar, h2] = await Promise.all([oku("tarih_verisi.json"), oku("oyun_verisi.json"), oku("kartlar.json"), oku("harita.json"), dilYukle(sozlukOku, { sorgu: location.search, depo })]);
  veri = M.veriHazirla({ tarih, oyun, kartlar });
  harita = h2;
}

async function basla() {
  P = pencereKatmani(document.body);
  ipuclariniKur();
  document.body.append(bildirimKutusu);
  try {
    await yukle();
  } catch (e) {
    doldur(kok, h("main", { class: "giris" }, h("div", { class: "giris-kart" }, h("h1", {}, "FETRET"), h("p", { class: "uyari" }, "Oyun verisi yüklenemedi. Bağlantını denetleyip sayfayı yenile."), h("p", { class: "dipnot" }, String(e?.message ?? e)))));
    return;
  }
  // Sınama ve paylaşım için: ?sehzade=musa&mod=alternatif&zorluk=sehzade&tohum=abc doğrudan oyuna girer.
  const q = new URLSearchParams(window.location.search);
  window.__fetret = { M, veri, durum: () => durum, kapsam: EYLEM_SEKMESI, gruplar: GRUPLAR, grubu: EYLEM_GRUBU, anahtar, anlati };
  // Anlatıcı açık mı diye bir kez sorulur (model çağırmaz); yanıt gelmese de oyun başlar.
  anlati.yokla();
  window.addEventListener("pagehide", otomatikKaydet);
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && otomatikKaydet());
  if (q.get("sehzade") && veri.sehzade[q.get("sehzade")]) {
    try {
      return oyunuAc(M.yeniOyun(veri, { sehzade: q.get("sehzade"), mod: q.get("mod") ?? "tarihi", zorluk: q.get("zorluk") ?? "sehzade", tohum: q.get("tohum") ?? rastgeleTohum() }));
    } catch (e) {
      bildir(String(e?.message ?? e), "kotu");
    }
  }
  girisEkrani();
}

basla();
