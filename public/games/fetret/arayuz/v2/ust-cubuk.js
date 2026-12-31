// FETRET arayüz v2: üst çubuk (HUD). 05-ui-kilavuzu §6 "Üst çubuk"; K-142.
// Masaüstünde tek satırdır: seçili şehzadenin portresi, adı ve durumu; Hazine (net geliriyle), Asker, Divan Gücü; dört
// meşruiyet (altında çubuğuyla); en sağda tarih, oynat/duraklat, hız, bir gün ilerle ve menü. Zaman Çarkı kabukta ayrı
// ögedir (`cark`): geniş ekranda bu satırın sağına, tablet ve telefonda ekranın altına oturur (oyun.css).
// Erzak ve Prestij motorda yok: bağdaştırıcı null döndürür, burada çizilmez.
// Bütün veriler durum-adaptoru.js üzerinden gelir.

import { doldur, h, isaretli, oznitelik, sayi, yaz } from "./dom.js";
import { ikon } from "../../tasarim/ikon.js";
import { boyaliIkon } from "../../tasarim/boyali-ikon.js";
import { ipucu } from "./ipucu.js";
import { desenAdi, portreCercevesi, portreDosyasiAta } from "./portre.js";
import { m } from "./metin.js";
import { istekYazisi } from "./kalemler.js";

/** Meşruiyet dayanağı ve mevsim → boyalı simge. */
const MESRUIYET_SIMGESI = { hanedan: "hanedan", ulema: "din", gazi: "meshruiyet", halk: "halk" };
/** Mevsim kimliği (motor/cekirdek/gun.js MEVSIMLER) → simge. */
const MEVSIM_SIMGESI = { ilkbahar: "ilkbahar", yaz: "yaz", guz: "sonbahar", kis: "kis" };

function durumSatiri(s) {
  if (!s.hayatta) return m("durum.olu");
  if (s.durum === "hukumdar") return s.konumAd ? m("durum.ordu", { il: s.konumAd }) : m("durum.hukumdar");
  if (s.durum === "surgun") return s.emanet ? m("durum.emanet") : m("durum.surgun", { saray: s.sarayAd ?? "" });
  return m("durum.tutsak", { tutan: s.tutanAd ?? "" });
}

function dokumTablosu(baslik, dokum, { birim = "" } = {}) {
  return h(
    "table",
    { class: "v2-dokum" },
    h("caption", {}, baslik),
    h(
      "tbody",
      {},
      dokum.kalemler.map((k) =>
        h("tr", {}, h("th", { scope: "row" }, k.ad), h("td", { class: "sayi" }, k.carpan !== undefined ? `×${sayi(k.carpan)}` : isaretli(k.deger))),
      ),
      h("tr", { class: "v2-dokum-toplam" }, h("th", { scope: "row" }, m("ust.toplam")), h("td", { class: "sayi" }, `${sayi(dokum.toplam)}${birim}`)),
    ),
  );
}

// Yalnız değişeni yazan küçük yardımcılar (saat akarken üst çubuk her gün güncellenir).
const gizle = (el, gizli) => {
  if (el.hidden !== gizli) el.hidden = gizli;
};
const veriYaz = (el, ad, deger) => {
  if (el.dataset[ad] !== String(deger)) el.dataset[ad] = String(deger);
};
const degisken = (el, ad, deger) => {
  if (el.style.getPropertyValue(ad) !== String(deger)) el.style.setProperty(ad, String(deger));
};
const degerler = new WeakMap(); // düğme → değerinin yazıldığı öge
const deger = (dugme) => {
  let el = degerler.get(dugme);
  if (!el) degerler.set(dugme, (el = dugme.querySelector(".v2-kaynak-deger, .v2-mes-deger")));
  return el;
};

function satir(etiket, deger) {
  return h("div", { class: "v2-ipucu-satir" }, h("span", {}, etiket), h("span", { class: "sayi" }, deger));
}

/** Üst çubuğu kurar. `A` bağdaştırıcı; `eylem` kabuğun düğme işleyicileri ({ilerle, oynat, hiz, kararGoster}). */
export function ustCubukKur(A, eylem) {
  const el = {};
  const kok = h(
    "header",
    { class: "v2-ust", "data-is": "ust-cubuk" },
    h(
      "div",
      { class: "v2-ust-satir" },
      (el.kimlik = h("button", { type: "button", class: "v2-kimlik", "data-is": "kimlik" })),
      (el.kaynak = h("div", { class: "v2-kaynaklar", role: "group", "aria-label": m("ust.kaynaklar") })),
      (el.menu = h("button", { type: "button", class: "dgm dgm-koyu dgm-simge v2-menu-ac", "aria-label": m("menu.baslik"), "aria-haspopup": "dialog", "data-is": "menu", onclick: () => eylem.menu?.() }, ikon("menu"))),
    ),
    (el.mesruiyet = h("div", { class: "v2-mesruiyet", role: "group", "aria-label": m("ust.mesruiyet"), "data-is": "mesruiyet" })),
  );

  // ---------------------------------------------------------------- ipuçları (her açılışta güncel veriden)
  ipucu(
    el.kimlik,
    () => {
      const u = A.ustCubuk();
      const s = u.sehzade;
      return [
        h("strong", { class: "v2-ipucu-baslik" }, s.ad),
        h("p", {}, durumSatiri(s)),
        s.babaAd ? h("p", { "data-is": "varis-notu" }, m("ust.varis", { baba: s.babaAd })) : null,
        h("p", {}, m("ust.tur", { tur: u.modAd, zorluk: u.zorlukAd })),
        desenAdi(s.id) ? h("p", { class: "v2-ipucu-not" }, h("span", { class: ["v2-desen-ornek", `desen-${s.id}`], "aria-hidden": "true", style: { "--sehzade": `var(--sehzade-${s.id})` } }), desenAdi(s.id)) : null,
        h("p", { class: "v2-ipucu-not" }, `${m("secim.hayali")}: ${m("secim.hayaliIpucu")}`),
      ];
    },
    // Telefonda ipucu adlı bir sayfa (dialog) olarak açılır; şehzade oyun boyunca değişmez.
    { tetik: "tik", etiket: A.ustCubuk().sehzade.ad },
  );

  function hazineIpucu() {
    const u = A.ustCubuk();
    const d = A.hazineDokumu();
    return [
      h("strong", { class: "v2-ipucu-baslik" }, `${m("ust.hazine")}: ${m("ust.akce", { n: sayi(u.hazine.akce) })}`),
      dokumTablosu(m("ust.gelir"), d.gelir),
      dokumTablosu(m("ust.gider"), d.gider),
      satir(m("ust.net"), isaretli(u.hazine.net)),
    ];
  }
  function askerIpucu() {
    const o = A.ustCubuk().ordu;
    return [
      h("strong", { class: "v2-ipucu-baslik" }, `${m("ust.asker")}: ${m("ust.bolukBirim", { n: sayi(o.asker) })}`),
      o.orduTavani !== null ? satir(m("ust.orduTavani"), sayi(o.orduTavani)) : null,
      o.ucretli ? satir(m("ust.ucretli"), sayi(o.ucretli)) : null,
      satir(m("ust.bezginlik"), sayi(o.bezginlik)),
    ];
  }
  function divanIpucu() {
    const d = A.ustCubuk().divan;
    const makamlar = A.makamlar();
    return [
      h("strong", { class: "v2-ipucu-baslik" }, `${m("ust.divan")}: ${d.ep}/${d.epToplam}`),
      h("p", {}, m("ust.divanIpucu")),
      // "Her ay birikir" yalnız gün saatli motorda doğru: eski motorda Divan Gücü mevsim başında dolar.
      d.divanArtisi !== null ? satir(m("ust.divanArtisi", { n: d.divanArtisi }), "") : null,
      h("p", {}, m("ust.divanTavan", { n: d.epToplam })),
      h("p", {}, m("ust.divanMakam", { n: makamlar.filter((x) => x.sahip).length, toplam: makamlar.length })),
      h("p", { class: "v2-ipucu-not" }, d.orduHakki ? m("ust.orduHakkiVar") : m("ust.orduHakkiYok")),
    ];
  }
  function tehditIpucu() {
    const t = A.ustCubuk().tehdit;
    if (!t.liste.length) return m("ust.tehditYok");
    return [h("strong", { class: "v2-ipucu-baslik" }, m("ust.tehdit", { n: t.sayi })), h("ul", { class: "v2-ipucu-liste" }, t.liste.map((x) => h("li", {}, m("ust.tehditSatir", { kim: x.kimAd ?? "", il: x.bolgeAd ?? "" }))))];
  }
  /** Desteğin kartı: kaç, hangi hâlde, ne işe yarar (bugünkü sayısıyla), düşerse ne olur, nasıl artar, neden değişti. */
  function mesruiyetIpucu(id) {
    const x = A.ustCubuk().mesruiyet.find((q) => q.id === id);
    const s = A.destek(id);
    const dokum = A.mesruiyetDokumu(id);
    const yuzdeli = (n) => `${n > 0 && id === "gazi" ? "+" : n < 0 ? "−" : ""}${m("bicim.yuzde", { n: sayi(Math.abs(n)) })}`;
    const madde = (baslik, metin) => h("p", { class: "v2-destek-madde" }, h("strong", {}, baslik), " ", metin);
    return [
      h("strong", { class: "v2-ipucu-baslik" }, `${x.ad}: ${sayi(s.deger)}/100 · ${s.tavirAd}`),
      h("span", { class: "v2-destek-olcek", "data-tavir": s.tavir, "aria-hidden": "true" }, h("span", { style: { width: `${s.deger}%` } })),
      h("p", { class: "v2-ipucu-not" }, m("destek.olcek")),
      madde(m("destek.ne"), m(`destek.ne.${id}`)),
      s.etki === null ? null : satir(m(id === "gazi" || id === "halk" ? `destek.etki.${id}` : "destek.etki.sadakat"), id === "gazi" || id === "halk" ? yuzdeli(s.etki) : isaretli(s.etki)),
      s.fetva === null ? null : satir(m("destek.fetva"), sayi(s.fetva)),
      madde(m("destek.duserse"), m(`destek.duserse.${id}`)),
      madde(m("destek.artar"), m(`destek.artar.${id}`)),
      s.talep ? h("p", { class: "v2-destek-madde v2-destek-istek" }, h("strong", {}, m("mevsimOzeti.istek")), " ", istekYazisi(s)) : null,
      dokum?.length ? h("p", { class: "v2-ipucu-alt" }, m("ust.sonDegisim")) : null,
      dokum?.length ? h("ul", { class: "v2-ipucu-liste" }, dokum.slice(0, 7).map((d) => h("li", {}, h("span", { class: "sayi" }, isaretli(d.n)), " ", d.neden))) : null,
    ];
  }
  function tarihIpucu() {
    const u = A.ustCubuk();
    const t = u.tarih;
    return [
      h("strong", { class: "v2-ipucu-baslik" }, t.gunAd ?? t.zaman),
      h("p", {}, m("ust.mevsimNo", { n: t.turNo, toplam: t.turSayisi })),
      t.bitti ? null : h("p", {}, t.kalanGun !== null ? m("ust.kalanGun", { n: sayi(t.kalanGun) }) : m("ust.kalanMevsim", { n: t.kalanMevsim })),
      h("p", {}, m("ust.tur", { tur: u.modAd, zorluk: u.zorlukAd })),
    ];
  }

  // ---------------------------------------------------------------- kalıcı düğmeler
  // Saat akarken üst çubuk her gün güncellenir: yazılar yerinde değişir, simgeler yalnız durum değişince kurulur.
  // (İmlecin altındaki öğe her gün değişseydi tarayıcı yeni pointerover verir, ipucunun 220 ms'lik açılışı hiç dolmazdı;
  // her <use> da simge dosyasını yeniden isterdi.)
  el.tarih = h("button", { type: "button", class: "v2-tarih", "data-is": "tarih" }, (el.tarihAna = h("span", { class: "v2-tarih-ana" })), (el.tarihAlt = h("span", { class: "v2-tarih-alt" })));
  ipucu(el.tarih, tarihIpucu, { tetik: "tik", etiket: m("ust.zaman") });
  el.oynat = h("button", { type: "button", class: "dgm dgm-koyu dgm-simge v2-oynat", "data-is": "oynat", onclick: () => eylem.oynat() });
  // Hız: simgenin altında kademe sayısı kadar bölmeli çizgi (dolu bölme = hız), yanında sayısı.
  el.hizSayi = h("span", { class: "v2-hiz-sayi sayi" });
  el.hiz = h("button", { type: "button", class: "dgm dgm-koyu dgm-simge v2-hiz", "data-is": "hiz", onclick: () => eylem.hiz() }, ikon("hizli"), el.hizSayi, h("span", { class: "v2-hiz-kademe", "aria-hidden": "true" }));
  el.ilerle = h("button", { type: "button", class: "dgm dgm-birincil v2-ilerle", "data-is": "ilerle", onclick: () => eylem.ilerle() });
  // Zaman Çarkı (sürüm 2): tarih ve saat düğmeleri ekranın altındaki çarkta durur; kabuk `zaman` öğesini oraya koyar.
  // Solda mevsimin boyalı simgesi, altta oyunun ne kadarının geçtiğini gösteren ince şerit.
  el.mevsim = h("span", { class: "v2-cark-mevsim", "aria-hidden": "true" });
  el.zaman = h("div", { class: "v2-zaman", role: "group", "aria-label": m("ust.zaman") }, el.tarih, el.oynat, el.hiz, el.ilerle);
  el.cark = h("div", { class: "v2-cark", "data-is": "zaman-carki" }, h("div", { class: "v2-cark-govde" }, el.mevsim, el.zaman), (el.carkSerit = h("span", { class: "v2-cark-serit", "aria-hidden": "true" }, h("span", { class: "v2-cark-serit-dolgu" }))));

  // Kaynak simgeleri altın kakmadır (boyalı takımın koyu zemin maskesi; boyu oyun.css'ten); takımda yoksa çizgi simge.
  const kaynakDugmesi = (ad, simge, boyali, icerik, etiket) => ipucu(h("button", { type: "button", class: "v2-kaynak", "data-kaynak": ad }, boyaliIkon(boyali) ?? ikon(simge), h("span", { class: "v2-kaynak-deger sayi" }), h("span", { class: "v2-kaynak-ad" }, etiket), h("span", { class: "v2-kisa-ad", "aria-hidden": "true" }, m(`ust.kisa.${ad}`))), icerik, { tetik: "tik", etiket });
  el.hazine = kaynakDugmesi("hazine", "hazine", "hazine", hazineIpucu, m("ust.hazine"));
  // Net gelir hazinenin yanında durur: kesenin dolduğu mu boşaldığı mı ilk bakışta görünür.
  el.hazine.append((el.net = h("span", { class: "v2-kaynak-net sayi", "aria-hidden": "true" })));
  el.asker = kaynakDugmesi("asker", "asker", "ordu", askerIpucu, m("ust.asker"));
  el.divan = kaynakDugmesi("divan", "divan-gucu", "divan_gucu", divanIpucu, m("ust.divan"));
  el.tehdit = ipucu(h("button", { type: "button", class: "v2-kaynak v2-tehdit", "data-kaynak": "tehdit" }, ikon("uyari"), h("span", { class: "v2-kaynak-deger sayi" })), tehditIpucu, { tetik: "tik", etiket: m("ust.tehdit", { n: "" }).trim() });
  el.karar = h("button", { type: "button", class: "dgm dgm-birincil v2-karar-cip", "data-is": "karar-cip", onclick: () => eylem.kararGoster() }, ikon("olay"), h("span", { class: "v2-karar-cip-yazi" }, m("ust.karar")));
  el.kaynak.append(el.hazine, el.asker, el.divan, el.tehdit, el.karar);

  el.mesruiyetDugmeleri = {};

  function guncelle() {
    const u = A.ustCubuk();
    if (!u) return;
    const s = u.sehzade;
    const saat = A.saatDurumu();

    // Kimlik: portre her güncellemede yeniden kurulmaz (resim titremesin); şehzade değişirse kurulur.
    portreDosyasiAta(s.id, s.portre);
    if (el.kimlik.dataset.sehzade !== s.id || (el.kimlik.dataset.portre ?? "") !== (s.portre ?? "")) {
      el.kimlik.dataset.sehzade = s.id;
      el.kimlik.dataset.portre = s.portre ?? "";
      el.kimlik.style.setProperty("--sehzade", `var(--sehzade-${s.id})`);
      doldur(
        el.kimlik,
        portreCercevesi(s.id, { boy: "hud", ad: s.ad }),
        h("span", { class: "v2-kimlik-yazi" }, (el.ad = h("span", { class: "v2-kimlik-ad" })), (el.durum = h("span", { class: "v2-kimlik-durum" }))),
      );
    }
    // Saat akarken burası her gün çalışır: yalnız değişen yazı ve öznitelik yazılır (dom.js yaz, oznitelik).
    yaz(el.ad, s.ad);
    yaz(el.durum, durumSatiri(s));
    el.kimlik.classList.toggle("v2-olu", !s.hayatta);
    oznitelik(el.kimlik, "aria-label", `${s.ad}. ${durumSatiri(s)}`);

    // Zaman
    const t = u.tarih;
    yaz(el.tarihAna, t.gunAd ?? t.zaman);
    yaz(el.tarihAlt, t.gunluk ? t.zaman : m("ust.mevsimNo", { n: t.turNo, toplam: t.turSayisi }));
    oznitelik(el.tarih, "aria-label", `${t.gunAd ?? t.zaman}, ${m("ust.mevsimNo", { n: t.turNo, toplam: t.turSayisi })}`);
    const engelli = Boolean(saat.engel);
    // Çark: mevsimin simgesi yalnız mevsim değişince kurulur; şerit oyunun geçen payını gösterir.
    const mevsimKodu = MEVSIM_SIMGESI[t.mevsim] ?? "zaman";
    if (el.mevsim.dataset.mevsim !== mevsimKodu) {
      el.mevsim.dataset.mevsim = mevsimKodu;
      doldur(el.mevsim, boyaliIkon(mevsimKodu));
    }
    degisken(el.carkSerit, "--ilerleme", Math.max(0, Math.min(1, t.gunluk && t.sonGun ? t.gun / t.sonGun : (t.turNo - 1) / Math.max(1, t.turSayisi))).toFixed(3));
    veriYaz(el.cark, "calisiyor", Boolean(saat.calisiyor));
    gizle(el.oynat, !saat.gunluk);
    gizle(el.hiz, !saat.gunluk);
    if (saat.gunluk) {
      if (el.oynat.dataset.calisiyor !== String(saat.calisiyor)) {
        el.oynat.dataset.calisiyor = String(saat.calisiyor);
        doldur(el.oynat, ikon(saat.calisiyor ? "duraklat" : "oynat"));
      }
      oznitelik(el.oynat, "aria-label", saat.calisiyor ? m("ust.duraklat") : m("ust.oynat"));
      oznitelik(el.oynat, "aria-pressed", saat.calisiyor);
      el.oynat.disabled = engelli && !saat.calisiyor;
      // Saat duruyor ve önünde engel yok: düğme hafifçe parlar (oyuncu zamanı akıtabileceğini görür).
      veriYaz(el.oynat, "bekliyor", !saat.calisiyor && !engelli);
      yaz(el.hizSayi, saat.hiz);
      degisken(el.hiz, "--hiz", saat.hiz / Math.max(1, saat.enYuksekHiz ?? 5));
      oznitelik(el.hiz, "aria-label", m("ust.hiz", { n: saat.hiz }));
    }
    const ilerleEtiket = saat.ilerlemeBirimi === "gun" ? m("ust.ilerleGun") : m("ust.ilerleMevsim");
    if (el.ilerle.dataset.birim !== saat.ilerlemeBirimi) {
      el.ilerle.dataset.birim = saat.ilerlemeBirimi;
      doldur(el.ilerle, ikon(saat.ilerlemeBirimi === "gun" ? "adim" : "ileri"), h("span", { class: "v2-ilerle-yazi" }, ilerleEtiket));
    }
    oznitelik(el.ilerle, "aria-label", ilerleEtiket);
    el.ilerle.disabled = engelli;

    // Kaynaklar
    yaz(deger(el.hazine), sayi(u.hazine.akce));
    const net = Number.isFinite(u.hazine.net) ? u.hazine.net : 0;
    yaz(el.net, net ? isaretli(net) : "");
    veriYaz(el.net, "yon", net > 0 ? "arti" : net < 0 ? "eksi" : "");
    oznitelik(el.hazine, "aria-label", `${m("ust.hazine")}: ${m("ust.akce", { n: sayi(u.hazine.akce) })}${net ? `, ${m("ust.net")} ${isaretli(net)}` : ""}`);
    el.hazine.classList.toggle("v2-eksi", u.hazine.akce < 0);
    yaz(deger(el.asker), sayi(u.ordu.asker));
    oznitelik(el.asker, "aria-label", `${m("ust.asker")}: ${m("ust.bolukBirim", { n: sayi(u.ordu.asker) })}`);
    yaz(deger(el.divan), `${u.divan.ep}/${u.divan.epToplam}`);
    oznitelik(el.divan, "aria-label", `${m("ust.divan")}: ${u.divan.ep}/${u.divan.epToplam}`);
    gizle(el.tehdit, u.tehdit.sayi === 0);
    el.tehdit.classList.toggle("v2-yuksek", u.tehdit.yuksek);
    yaz(deger(el.tehdit), u.tehdit.sayi);
    oznitelik(el.tehdit, "aria-label", m("ust.tehdit", { n: u.tehdit.sayi }));
    gizle(el.karar, !u.kararSakli);

    // Meşruiyet: düğmeler bir kez kurulur, değerler güncellenir.
    for (const x of u.mesruiyet) {
      let d = el.mesruiyetDugmeleri[x.id];
      if (!d) {
        d = h(
          "button",
          { type: "button", class: "v2-mes", "data-mesruiyet": x.id },
          h("span", { class: "v2-mes-simge", "aria-hidden": "true" }, boyaliIkon(MESRUIYET_SIMGESI[x.id]) ?? ikon(x.id)),
          h("span", { class: "v2-mes-deger sayi" }),
          h("span", { class: "v2-mes-ad" }, x.ad),
          h("span", { class: "v2-kisa-ad", "aria-hidden": "true" }, m(`ust.kisa.${x.id}`)),
          h("span", { class: "v2-mes-cubuk", "aria-hidden": "true" }, h("span", { class: "v2-mes-dolgu" })),
        );
        ipucu(d, () => mesruiyetIpucu(x.id), { tetik: "tik", etiket: x.ad });
        el.mesruiyetDugmeleri[x.id] = d;
        el.mesruiyet.append(d);
      }
      // Motor meşruiyeti kesirli tutar (60,2); oyuncuya hep tam sayı gösterilir (önce 50, sonra 60,2 tutarsız okunuyordu).
      const tam = sayi(Math.round(x.deger));
      degisken(d, "--deger", Math.max(0, Math.min(100, x.deger)));
      veriYaz(d, "hal", x.deger < 40 ? "dusuk" : x.deger >= 60 ? "yuksek" : "orta");
      yaz(deger(d), tam);
      oznitelik(d, "aria-label", `${x.ad}: ${tam}/100`);
    }
  }

  return { kok, guncelle, cark: el.cark };
}
