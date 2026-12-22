// FETRET arayüz v2: üst çubuk (HUD). 05-ui-kilavuzu §6 "Üst çubuk".
// Sol: seçili şehzadenin portresi (her zaman görünür) + adı ve durumu. Orta: tarih, oynat/duraklat, hız, ilerle.
// Sağ: Hazine, Asker, Divan Gücü (simge + sayı; dokununca döküm). İkinci satırda dört meşruiyet: geniş ekranda
// çubuk, telefonda halka. Erzak ve Prestij motorda yok: bağdaştırıcı null döndürür, burada çizilmez.
// Bütün veriler durum-adaptoru.js üzerinden gelir.

import { doldur, h, isaretli, oznitelik, sayi, yaz } from "./dom.js";
import { ikon } from "../../tasarim/ikon.js";
import { boyaliIkon } from "../../tasarim/boyali-ikon.js";
import { ipucu } from "./ipucu.js";
import { desenAdi, portreCercevesi, portreDosyasiAta } from "./portre.js";
import { m } from "./metin.js";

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
    return [
      h("strong", { class: "v2-ipucu-baslik" }, `${m("ust.divan")}: ${d.ep}/${d.epToplam}`),
      // "Her ay birikir" yalnız gün saatli motorda doğru: eski motorda Divan Gücü mevsim başında dolar.
      d.divanArtisi !== null ? h("p", {}, m("ust.divanIpucu")) : null,
      d.divanArtisi !== null ? satir(m("ust.divanArtisi", { n: d.divanArtisi }), "") : null,
      h("p", {}, d.orduHakki ? m("ust.orduHakkiVar") : m("ust.orduHakkiYok")),
    ];
  }
  function tehditIpucu() {
    const t = A.ustCubuk().tehdit;
    if (!t.liste.length) return m("ust.tehditYok");
    return [h("strong", { class: "v2-ipucu-baslik" }, m("ust.tehdit", { n: t.sayi })), h("ul", { class: "v2-ipucu-liste" }, t.liste.map((x) => h("li", {}, m("ust.tehditSatir", { kim: x.kimAd ?? "", il: x.bolgeAd ?? "" }))))];
  }
  function mesruiyetIpucu(id) {
    const x = A.ustCubuk().mesruiyet.find((q) => q.id === id);
    const dokum = A.mesruiyetDokumu(id);
    return [
      h("strong", { class: "v2-ipucu-baslik" }, `${x.ad}: ${sayi(Math.round(x.deger))}/100`),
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
  el.hizSayi = h("span", { class: "v2-hiz-sayi sayi" });
  el.hiz = h("button", { type: "button", class: "dgm dgm-koyu dgm-simge v2-hiz", "data-is": "hiz", onclick: () => eylem.hiz() }, ikon("hizli"), el.hizSayi);
  el.ilerle = h("button", { type: "button", class: "dgm dgm-birincil v2-ilerle", "data-is": "ilerle", onclick: () => eylem.ilerle() });
  // Zaman Çarkı (sürüm 2): tarih ve saat düğmeleri ekranın altındaki çarkta durur; kabuk `zaman` öğesini oraya koyar.
  // Solda mevsimin boyalı simgesi, altta oyunun ne kadarının geçtiğini gösteren ince şerit.
  el.mevsim = h("span", { class: "v2-cark-mevsim", "aria-hidden": "true" });
  el.zaman = h("div", { class: "v2-zaman", role: "group", "aria-label": m("ust.zaman") }, el.tarih, el.oynat, el.hiz, el.ilerle);
  el.cark = h("div", { class: "v2-cark", "data-is": "zaman-carki" }, h("div", { class: "v2-cark-govde" }, el.mevsim, el.zaman), (el.carkSerit = h("span", { class: "v2-cark-serit", "aria-hidden": "true" }, h("span", { class: "v2-cark-serit-dolgu" }))));

  // Kaynak simgeleri boyalıdır (koyu zeminde krem madalyon); takımda yoksa çizgi simgeye düşer.
  const kaynakDugmesi = (ad, simge, boyali, icerik, etiket) => ipucu(h("button", { type: "button", class: "v2-kaynak", "data-kaynak": ad }, boyaliIkon(boyali, { madalyon: true, kucuk: true }) ?? ikon(simge), h("span", { class: "v2-kaynak-ad" }, etiket), h("span", { class: "v2-kaynak-deger sayi" })), icerik, { tetik: "tik", etiket });
  el.hazine = kaynakDugmesi("hazine", "hazine", "hazine", hazineIpucu, m("ust.hazine"));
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
      doldur(el.mevsim, boyaliIkon(mevsimKodu, { madalyon: true }));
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
    oznitelik(el.hazine, "aria-label", `${m("ust.hazine")}: ${m("ust.akce", { n: sayi(u.hazine.akce) })}`);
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
          h("span", { class: "v2-mes-halka", "aria-hidden": "true" }, boyaliIkon(MESRUIYET_SIMGESI[x.id], { madalyon: true, kucuk: true }) ?? ikon(x.id)),
          h("span", { class: "v2-mes-ad" }, x.ad),
          h("span", { class: "v2-mes-cubuk", "aria-hidden": "true" }, h("span", { class: "v2-mes-dolgu" })),
          h("span", { class: "v2-mes-deger sayi" }),
        );
        ipucu(d, () => mesruiyetIpucu(x.id), { tetik: "tik", etiket: x.ad });
        el.mesruiyetDugmeleri[x.id] = d;
        el.mesruiyet.append(d);
      }
      // Motor meşruiyeti kesirli tutar (60,2); oyuncuya hep tam sayı gösterilir (önce 50, sonra 60,2 tutarsız okunuyordu).
      const tam = sayi(Math.round(x.deger));
      degisken(d, "--deger", Math.max(0, Math.min(100, x.deger)));
      yaz(deger(d), tam);
      oznitelik(d, "aria-label", `${x.ad}: ${tam}/100`);
    }
  }

  return { kok, guncelle, cark: el.cark };
}
