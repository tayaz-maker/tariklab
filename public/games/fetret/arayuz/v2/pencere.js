// FETRET arayüz v2 (sürüm 2): genel pencere (menü, kayıt, nasıl oynanır, vakayiname, kişi).
// Karar penceresinden (olay.js) ayrıdır: o motorun beklettiği kararı gösterir, bu oyuncunun kendi açtığı pencerelerdir.
// Açıkken arkası tıklanamaz (kabuk inert yapar), saat durur, Escape kapatır, odak pencerede kalır ve kapanınca açan
// düğmeye döner. Oyun kuralı yoktur; veriler bağdaştırıcıdan gelir.

import { doldur, h, kimlik, odaklanabilirler, sayi, isaretli } from "./dom.js";
import { odagiGeriVer } from "./ipucu.js";
import { getirAlani, gonderBolumu } from "./kayit-tasi.js";
import { m } from "./metin.js";
import { ikon } from "../../tasarim/ikon.js";
import { boyaliIkon } from "../../tasarim/boyali-ikon.js";
import { kisiPortresi, portreCercevesi, portreDosyasiAta, portreResmi } from "./portre.js";
import { dilSecici } from "./dil-secici.js";
import { savasRaporuIcerigi } from "./savas-raporu.js";
import { atlasIcerigi } from "./atlas.js";
import { istekYazisi, kalemListesi } from "./kalemler.js";
import { oneriDugmesi } from "./oneri.js";
import { zaferKutusu } from "./sekme.js";

const ARAYUZ_KOK = new URL("../../varlik/arayuz/", import.meta.url).href;
const OLAY_KOK = new URL("../../varlik/olay/", import.meta.url).href;
/** Mevsim özetinin başındaki resim: başlayan mevsimden. */
const MEVSIM_RESMI = { guz: "genel.pazar", kis: "genel.kis", ilkbahar: "genel.yayla", yaz: "genel.hasat" };

/** Nasıl oynanır: kısa, sade anlatım. Sayılar motorun kurallarını özetler; ayrıntı ipuçlarındadır. */
/** Maddeler: [simge, kimlik]; başlık `nasil.baslik.<kimlik>`, metin `nasil.metin.<kimlik>`. */
export const NASIL = Object.freeze([
  ["hanedan", "amac"],
  ["zaman", "zaman"],
  ["diplomasi", "kararlar"],
  ["ordu", "ordu"],
  ["divan_gucu", "divan"],
  ["meshruiyet", "mesruiyet"],
  ["sadakat", "saray"],
]);
/** Kapalı duran ayrıntılar (`nasil.ayrinti.<id>`) ve küçük sözlük (`nasil.soz.<id>`: "Terim: anlamı"). */
export const NASIL_AYRINTI = Object.freeze(["kasaba", "yarim", "yorgun", "cekilme"]);
export const NASIL_SOZLUK = Object.freeze(["boluk", "salma", "ihsan", "ahit", "tertip", "ulema", "gazi", "makam", "kin"]);

/**
 * Pencere yöneticisi. `katman` kabuğun verdiği kapsayıcıdır (gizli başlar).
 * Dönen: { ac(tur, veri), kapat(), acikMi(), guncelle(), birak() }.
 */
export function pencereKur(A, katman, B) {
  let acik = null; // { tur, veri, donus }
  const baslikId = kimlik("pencere-baslik");
  const govde = h("div", { class: "v2-pencere-govde", tabindex: "-1" });
  const baslik = h("h2", { id: baslikId, class: "v2-pencere-baslik" });
  const kutu = h(
    "section",
    { class: "v2-pencere", role: "dialog", "aria-modal": "true", "aria-labelledby": baslikId, "data-is": "pencere" },
    h("header", { class: "v2-pencere-ust" }, baslik, h("button", { type: "button", class: "dgm dgm-simge v2-pencere-kapat", "aria-label": m("pencere.kapat"), "data-is": "pencere-kapat", onclick: () => kapat() }, ikon("kapat"))),
    govde,
  );
  katman.append(kutu);
  katman.addEventListener("pointerdown", (e) => {
    if (e.target === katman) kapat();
  });
  katman.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      kapat();
      return;
    }
    if (e.key !== "Tab") return;
    const l = odaklanabilirler(kutu);
    if (!l.length) return;
    const [ilk, son] = [l[0], l[l.length - 1]];
    if (e.shiftKey && document.activeElement === ilk) {
      e.preventDefault();
      son.focus();
    } else if (!e.shiftKey && document.activeElement === son) {
      e.preventDefault();
      ilk.focus();
    }
  });

  const satir = (etiket, deger) => h("div", { class: "v2-pencere-satir" }, h("span", {}, etiket), h("span", { class: "sayi" }, deger));

  // ------------------------------------------------------------------ içerikler
  function menu() {
    const d = (metin, simge, tur, ek = {}) => h("button", { type: "button", class: "v2-menu-dugme", "data-menu": tur, onclick: ek.onclick ?? (() => ac(tur)) }, boyaliIkon(simge, { boy: 2 }), h("span", {}, metin));
    return [
      h(
        "div",
        { class: "v2-menu" },
        A.kayitVar ? d(m("menu.kayit"), "ilim", "kayit") : null,
        d(m("menu.nasil"), "harita", "nasil"),
        d(m("menu.vakayiname"), "sair", "vakayiname"),
        d(m("atlas.baslik"), "harita", "atlas"),
        d(m("menu.ayarlar"), "ayar", "ayarlar"),
        d(m("menu.yeni"), "hanedan", "yeni", { onclick: () => ac("yeni") }),
      ),
      h("section", { class: "v2-menu-hakkinda", "data-is": "menu-hakkinda" }, h("h3", {}, m("menu.hakkinda")), h("p", {}, m("menu.hakkinda.yapayZeka"))),
    ];
  }

  function kayit() {
    const l = A.kayitlar();
    const u = A.ustCubuk();
    return [
      h("p", {}, m("kayit.not")),
      h(
        "ul",
        { class: "v2-kayitlar" },
        l.map((y) =>
          h(
            "li",
            { class: "v2-kayit", "data-yuva": y.yuva },
            y.dolu && y.sehzade ? portreCercevesi(y.sehzade, { boy: "hud", ad: y.sehzadeAd ?? "" }) : h("span", { class: "v2-portre v2-portre-hud v2-portre-simge" }, boyaliIkon("ilim", { boy: 2 })),
            h("div", { class: "v2-kayit-yazi" }, h("strong", {}, m("secim.yuva", { n: y.yuva })), h("span", { class: "v2-panel-ozet-alt" }, y.dolu ? [y.sehzadeAd, y.zaman, y.bitti ? m("secim.kayitBitti") : null].filter(Boolean).join(" · ") : m("kayit.bos"))),
            h(
              "div",
              { class: "v2-kayit-dugmeler" },
              u && !u.sonuc
                ? h("button", { type: "button", class: "dgm dgm-birincil", "data-is": "kaydet", onclick: () => {
                    const r = A.kaydet(y.yuva);
                    B.bildir(r.tamam ? m("kayit.kaydedildi", { n: y.yuva }) : r.hata, r.tamam ? "notr" : "uyari");
                    ciz();
                  } }, y.dolu ? m("kayit.ustuneYaz") : m("kayit.kaydet"))
                : null,
              y.dolu
                ? h("button", { type: "button", class: "dgm", "data-is": "yukle", onclick: () => {
                    const r = A.kayitYukle(y.yuva);
                    if (!r.tamam) return B.bildir(r.hata, "uyari");
                    kapat();
                    B.yuklendi();
                    B.bildir(m("kayit.yuklendi", { n: y.yuva }));
                  } }, m("secim.yukle"))
                : null,
              y.dolu
                ? h("button", { type: "button", class: "dgm dgm-simge", "aria-label": m("kayit.sil", { n: y.yuva }), onclick: () => {
                    A.kayitSil(y.yuva);
                    ciz();
                  } }, ikon("kapat"))
                : null,
            ),
          ),
        ),
      ),
      // Başka cihaza taşıma (kayit-tasi.js): kayıt bu tarayıcıdadır; kod ya da dosya ile telefondan bilgisayara geçer.
      gonderBolumu(A, B),
      h(
        "section",
        { class: "v2-tasi", "data-is": "tasi-getir" },
        h("h3", {}, m("tasi.getirBaslik")),
        getirAlani({
          ac: (metin) => {
            const r = A.iceAktar(metin);
            if (r.tamam) {
              kapat();
              B.yuklendi();
              B.bildir(m("tasi.geldi"));
            }
            return r;
          },
        }),
      ),
    ];
  }

  function nasil() {
    const oyunda = A.oyunVar() && !A.ustCubuk()?.sonuc;
    const kapali = (baslik, icerik) => h("details", { class: "v2-grup v2-nasil-ek" }, h("summary", { class: "v2-grup-baslik" }, h("span", { class: "v2-grup-ad" }, baslik), ikon("asagi", { sinif: "ikon-kucuk v2-grup-ok" })), h("div", { class: "v2-grup-govde" }, icerik));
    return [
      oyunda && B.rehberAc ? h("div", { class: "v2-nasil-rehber" }, h("p", {}, m("nasil.rehber")), h("button", { type: "button", class: "dgm dgm-birincil", "data-is": "rehber-ac", onclick: () => B.rehberAc() }, m("nasil.rehberAc"))) : null,
      h("ol", { class: "v2-nasil" }, NASIL.map(([simge, a]) => h("li", {}, boyaliIkon(simge, { boy: 2.5 }), h("div", {}, h("strong", {}, m(`nasil.baslik.${a}`)), h("p", {}, m(`nasil.metin.${a}`)))))),
      kapali(m("nasil.sozluk"), h("dl", { class: "v2-sozluk" }, NASIL_SOZLUK.map((x) => {
        const [terim, ...anlam] = m(`nasil.soz.${x}`).split(": ");
        return h("div", {}, h("dt", {}, terim), h("dd", {}, anlam.join(": ")));
      }))),
      kapali(m("nasil.ayrinti"), h("ul", { class: "v2-nasil-ayrinti" }, NASIL_AYRINTI.map((x) => h("li", {}, m(`nasil.ayrinti.${x}`))))),
      h("p", { class: "v2-panel-not" }, m("nasil.not")),
    ];
  }

  function ayarlar() {
    const s = A.saatDurumu();
    const azalt = document.documentElement.dataset.hareket === "az";
    return [
      h("img", { class: "v2-banner", src: `${ARAYUZ_KOK}banner.ayarlar~sm.webp`, srcset: `${ARAYUZ_KOK}banner.ayarlar~sm.webp 480w, ${ARAYUZ_KOK}banner.ayarlar.webp 960w, ${ARAYUZ_KOK}banner.ayarlar~2x.webp 1920w`, sizes: "(max-width: 599px) 100vw, 23rem", width: 480, height: 160, alt: "", decoding: "async" }),
      B.dilDegistir ? h("div", { class: "v2-tercih" }, h("strong", {}, m("dil.baslik")), dilSecici({ sec: B.dilDegistir }), h("span", { class: "v2-panel-ozet-alt" }, m("dil.not"))) : null,
      s?.gunluk
        ? h(
            "div",
            { class: "v2-tercih" },
            h("strong", {}, m("ayar.hiz")),
            h("div", { class: "v2-durus", role: "group", "aria-label": m("ayar.hiz") }, Array.from({ length: s.enYuksekHiz }, (_, i) => h("button", { type: "button", class: "v2-durus-dugme", "aria-pressed": String(s.hiz === i + 1), onclick: () => {
              A.hizAyarla(i + 1);
              ciz();
            } }, `${i + 1}×`))),
          )
        : null,
      h(
        "label",
        { class: "v2-tercih v2-onay" },
        h("input", { type: "checkbox", checked: azalt, onchange: (e) => {
          B.hareketAyarla(e.target.checked);
        } }),
        h("span", {}, h("strong", {}, m("ayar.hareket")), h("span", { class: "v2-panel-ozet-alt" }, m("ayar.hareketNot"))),
      ),
      h("p", { class: "v2-panel-not" }, m("ayar.hareketAygit")),
      h("p", { class: "v2-panel-not", "data-is": "kisayol-notu" }, m("kisayol.not")),
      s?.gunluk
        ? h(
            "label",
            { class: "v2-tercih v2-onay" },
            h("input", { type: "checkbox", "data-is": "ayar-mevsim", checked: A.mevsimOzetiAcik(), onchange: (e) => A.mevsimOzetiAyarla(e.target.checked) }),
            h("span", {}, h("strong", {}, m("ayar.mevsim")), h("span", { class: "v2-panel-ozet-alt" }, m("ayar.mevsimNot"))),
          )
        : null,
      B.tarihRozetiAyarla
        ? h(
            "label",
            { class: "v2-tercih v2-onay" },
            h("input", { type: "checkbox", checked: document.documentElement.dataset.tarihRozeti === "goster", onchange: (e) => B.tarihRozetiAyarla(e.target.checked) }),
            h("span", {}, h("strong", {}, m("ayar.tarihRozeti")), h("span", { class: "v2-panel-ozet-alt" }, m("ayar.tarihRozetiNot"))),
          )
        : null,
    ];
  }

  function yeni() {
    return [
      h("p", {}, m("yeni.uyari")),
      h("div", { class: "v2-pencere-dugmeler" }, A.kayitVar ? h("button", { type: "button", class: "dgm", onclick: () => ac("kayit") }, m("yeni.onceKaydet")) : null, h("button", { type: "button", class: "dgm dgm-tehlike", "data-is": "yeni-oyun-onay", onclick: () => {
        kapat({ odak: false });
        B.yeniOyun();
      } }, m("yeni.basla"))),
    ];
  }

  function vakayiname() {
    const v = A.vakayiname();
    if (!v) return [h("p", { class: "v2-panel-not" }, m("vak.yok"))];
    return [
      h("img", { class: "v2-banner", src: `${ARAYUZ_KOK}banner.kronik~sm.webp`, srcset: `${ARAYUZ_KOK}banner.kronik~sm.webp 480w, ${ARAYUZ_KOK}banner.kronik.webp 960w`, sizes: "(max-width: 599px) 100vw, 40rem", width: 480, height: 160, alt: "", decoding: "async" }),
      v.altBaslik ? h("p", { class: "v2-panel-ozet-alt" }, v.altBaslik) : null,
      v.bolumler.length
        ? v.bolumler.map((b) =>
            h(
              "article",
              { class: "v2-vakayiname-bolum", "data-yil": b.yil },
              h("h3", {}, b.baslik),
              h("p", {}, b.metin),
              h(
                "div",
                { class: "v2-pencere-dugmeler" },
                // Hazır metnin damgası yok: ne olduğunu pencerenin altındaki not söyler. Yalnız anlatıcının yazdığı bâb imzalanır.
                b.kaynak === "yz" ? h("span", { class: "v2-cip", "data-vak-kaynak": "yz" }, m("vak.yz")) : null,
                b.kaynak !== "yz" && b.yil
                  ? h("button", { type: "button", class: "dgm", "data-is": "anlatici", onclick: async (e) => {
                      const dgm = e.currentTarget;
                      dgm.disabled = true;
                      dgm.textContent = m("vak.yaziyor");
                      const r = await A.anlatiYil(b.yil);
                      if (r.kaynak !== "yz") B.bildir(r.neden || m("vak.yazamadi"), "uyari");
                      if (acik?.tur === "vakayiname") ciz();
                    } }, boyaliIkon("sair", { boy: 1.25 }), m("vak.yazdir"))
                  : null,
              ),
            ),
          )
        : h("p", { class: "v2-panel-not" }, m("vak.ilkYil")),
      v.kapanis ? h("article", { class: "v2-vakayiname-bolum" }, v.kapanis.baslik ? h("h3", {}, v.kapanis.baslik) : null, h("p", {}, v.kapanis.metin)) : null,
      h("p", { class: "v2-panel-not" }, m("vak.not")),
    ];
  }

  /** Söz ver: kişi penceresinin üstünde durur (motor/soz.js). Söz bağlılığı hemen artırır, tutulmazsa ihanet sayılır. */
  function sozBolumu(id) {
    const s = A.sozBilgisi(id);
    if (!s) return null;
    const sonuc = (r) => {
      if (!r.tamam) B.bildir(r.hata, "uyari");
      else for (const g of (r.yeniHaberler ?? []).slice(-1)) B.bildir(g.metin);
    };
    const dugme = (x) =>
      h(
        "button",
        { type: "button", class: "v2-is v2-is-kucuk v2-soz-dugme", "data-is": "soz", "data-soz": `${x.tur}:${x.hedefAd ?? x.deger ?? ""}`, onclick: () => sonuc(A.sozVer(id, x.ham)) },
        h("span", { class: "v2-is-metin" }, x.tur === "akce" ? m("kisi.soz.akce", { n: x.deger }) : x.tur === "aman" ? m("kisi.soz.aman") : x.hedefAd),
        h("span", { class: "v2-soz-etki sayi" }, m("kisi.soz.etki", { puan: x.puan })),
      );
    const tur = (kimlik_, baslik) => {
      const liste = s.secenekler.filter((x) => x.tur === kimlik_);
      if (!liste.length) return null;
      return h("div", { class: "v2-is-dizi v2-soz-tur", "data-soz-tur": kimlik_ }, h("span", { class: "v2-is-dizi-baslik" }, baslik, " ", h("span", { class: "v2-cip sayi" }, m("kisi.soz.vade", { n: liste[0].vade, adet: liste[0].vade }))), liste.map(dugme));
    };
    return h(
      "section",
      { class: "v2-soz", "data-soz-bolumu": id },
      h("h3", { class: "v2-soz-baslik" }, boyaliIkon("diplomasi", { boy: 1.4 }), m("kisi.soz.baslik"), h("span", { class: "v2-is-bedel" }, boyaliIkon("divan_gucu", { boy: 1.375 }), h("span", { class: "sayi" }, "1"), h("span", { class: "v2-gizli" }, ` ${m("panel.is.divanGucu")}`))),
      h("p", { class: "v2-panel-not" }, m("kisi.soz.aciklama", { n: s.guven })),
      s.acik
        ? h(
            "p",
            { class: "v2-soz-acik", "data-soz-acik": String(s.acik.id) },
            h("strong", {}, m("kisi.soz.acik")),
            " ",
            s.acik.metin,
            " ",
            h("span", { class: "v2-cip sayi" }, m("kisi.soz.kalan", { n: s.acik.kalan, adet: s.acik.kalan })),
            s.acik.tur === "akce" ? h("button", { type: "button", class: "v2-is v2-is-kucuk", "data-is": "soz-tut", disabled: !s.acik.odenir, onclick: () => sonuc(A.sozTut(s.acik.id)) }, h("span", { class: "v2-is-metin" }, m("kisi.soz.tut", { n: s.acik.deger }))) : null,
          )
        : null,
      s.engel ? (s.acik ? null : h("p", { class: "v2-panel-not v2-soz-engel", "data-soz-engel": "" }, s.engel)) : [tur("akce", m("kisi.soz.tur.akce")), tur("makam", m("kisi.soz.tur.makam")), tur("sefer", m("kisi.soz.tur.sefer")), tur("aman", m("kisi.soz.tur.aman"))],
    );
  }

  function kisi(id) {
    const x = A.kisi(id);
    if (!x) return [h("p", { class: "v2-panel-not" }, m("kisi.yok"))];
    const dokum = A.sadakatDokumu(id);
    const isler = A.eylemListesi().filter((e) => ["lutuf", "elci", "ata"].includes(e.tip) && (e.ham.aktor === id || e.ham.guc === id));
    return [
      h(
        "div",
        { class: "v2-kisi-ust" },
        kisiPortresi(id, { boy: "panel", ad: x.ad }),
        h(
          "div",
          {},
          h("p", { class: "v2-cipler" }, h("span", { class: "v2-cip" }, x.turAd), x.makam && x.makam !== x.turAd ? h("span", { class: "v2-cip v2-cip-vurgu" }, x.makam) : null, x.ahit ? h("span", { class: "v2-cip v2-cip-iyi" }, m("kisi.ahitli")) : null, !x.hayatta ? h("span", { class: "v2-cip v2-cip-kotu" }, m("kisi.oldu")) : null),
          h("p", {}, x.tarafAd ? (x.benden ? m("kisi.benden") : m("kisi.taraf", { ad: x.tarafAd })) : m("kisi.bagsiz"), x.bolgeAd ? ` ${m("kisi.beyi", { il: x.bolgeAd })}` : ""),
          x.beceri.length ? h("p", { class: "v2-cipler" }, x.beceri.map((b) => h("span", { class: "v2-cip sayi" }, `${b.ad} ${b.n}`))) : null,
        ),
      ),
      h("div", { class: "v2-olcek-satir v2-olcek-buyuk" }, h("strong", { class: "sayi" }, m(x.tur === "disguc" ? "kisi.yakinlik" : "kisi.sadakat", { n: x.sadakat })), B.olcek(x.sadakat, { ton: B.sadakatTonu(x.sadakat) })),
      sozBolumu(id),
      dokum && x.tur !== "disguc" ? h("p", { class: "v2-panel-not" }, m("kisi.hedefNot", { n: x.sadakat, hedef: sayi(dokum.toplam) })) : null,
      dokum
        ? h(
            "table",
            { class: "v2-dokum v2-dokum-acik" },
            h("caption", {}, m("kisi.neden")),
            h("tbody", {}, dokum.kalemler.map((k) => h("tr", {}, h("th", { scope: "row" }, k.ad), h("td", { class: ["sayi", (k.deger ?? 0) < 0 ? "etki-eksi" : (k.deger ?? 0) > 0 ? "etki-arti" : ""] }, k.carpan !== undefined ? `×${sayi(k.carpan)}` : isaretli(k.deger)))), h("tr", { class: "v2-dokum-toplam" }, h("th", { scope: "row" }, m("kisi.hedefToplam")), h("td", { class: "sayi" }, sayi(dokum.toplam)))),
          )
        : null,
      x.ozellikler.length ? h("ul", { class: "v2-satirlar" }, x.ozellikler.map((o) => h("li", {}, h("strong", {}, o.ad), o.aciklama ? ` ${o.aciklama}` : ""))) : null,
      x.profil ? h("div", { class: "v2-profil" }, x.profil.cikar ? satir(m("kisi.cikar"), x.profil.cikar) : null, x.profil.korku ? satir(m("kisi.korku"), x.profil.korku) : null, x.profil.hirs ? satir(m("kisi.hirs"), x.profil.hirs) : null) : null,
      isler.length ? h("div", { class: "v2-is-dizi" }, isler.map((e) => B.is(e, { sinif: "v2-is-kucuk" }))) : null,
    ];
  }

  // ---- Soy ağacı: Bayezid'den şehzadelere, onlardan çocuklarına. Portresi olmayan üyeye tür portresi verilir.
  const SOY_PORTRE = { kasim: "tip.sehzade_cocuk.1", fatma: "tip.hatun.1" };
  function soy() {
    const a = A.soyAgaci();
    if (!a) return [];
    const yuz = (id, ad_, yedek) => {
      if (SOY_PORTRE[id] ?? yedek) portreDosyasiAta(id, SOY_PORTRE[id] ?? yedek);
      return h("span", { class: "v2-soy-yuz" }, portreResmi(id, { boy: "panel", ad: ad_ }));
    };
    const durumYazisi = (z) =>
      z.durum === "olu" ? m("durum.olu") : z.durum === "emanet" ? m("durum.emanet") : z.durum === "hukumdar" ? (z.yerAd ? m("durum.ordu", { il: z.yerAd }) : m("durum.hukumdar")) : z.durum === "surgun" ? m("durum.surgun", { saray: z.yerAd ?? "" }) : m("durum.tutsak", { tutan: z.yerAd ?? "" });
    const uyeKarti = (u, i) =>
      h(
        "li",
        { class: ["v2-soy-kart", "v2-soy-kucuk", u.hayatta ? "" : "v2-soy-olu"], "data-uye": u.id },
        yuz(u.id, u.ad, u.kurgu || !["orhan", "murad", "mustafa"].includes(u.id) ? (u.erkek ? `tip.sehzade_cocuk.${(i % 3) + 1}` : `tip.hatun.${(i % 3) + 1}`) : null),
        h("strong", {}, u.ad),
        h("span", { class: "v2-soy-not" }, !u.hayatta ? m("durum.olu") : u.taht ? m("soy.tahtta") : u.rehineAd ? m("soy.rehine", { kim: u.rehineAd }) : m("soy.hanede", { kim: u.haneAd })),
        u.dogum ? h("span", { class: "v2-soy-yas", "data-is": "soy-yas" }, m("soy.dogdu", { yil: u.dogum, n: u.yas })) : null,
      );
    // Şehzadenin yaşı: kaynaklar kesin değilse aralık ("15–16 yaşında"), bilinmiyorsa söylenir.
    const yasYazisi = (z) => (!z.yas ? m("soy.yasBilinmiyor") : z.yas.en === z.yas.son ? m("soy.yas", { n: z.yas.en }) : m("soy.yasAralik", { a: z.yas.en, b: z.yas.son }));
    return [
      h("p", { class: "v2-panel-not" }, m("soy.not")),
      // Ağaç dar ekrana sığmaz: yalnız kendisi yatay kayar, üstündeki not yerinde durur.
      h(
        "div",
        { class: "v2-soy-kap", "data-yatay-kaydirma": "", tabindex: "0", role: "group", "aria-label": m("soy.baslik") },
        h(
          "div",
          { class: "v2-soy", "data-is": "soy-agaci" },
          h("div", { class: ["v2-soy-kart", "v2-soy-ata", a.ata.hayatta ? "" : "v2-soy-olu"] }, yuz(a.ata.id, m("soy.ata")), h("strong", {}, m("soy.ata")), h("span", { class: "v2-soy-not" }, a.ata.hayatta ? m("soy.ataTutsak") : m("soy.ataOldu"))),
          h(
            "ul",
            { class: "v2-soy-dal" },
            a.sehzadeler.map((z) =>
              h(
                "li",
                { class: "v2-soy-kol", "data-sehzade": z.id },
                h(
                  "div",
                  { class: ["v2-soy-kart", z.hayatta ? "" : "v2-soy-olu", z.oyuncu ? "v2-soy-oyuncu" : ""] },
                  portreCercevesi(z.id, { boy: "panel", ad: z.ad }),
                  h("strong", {}, z.ad),
                  h("span", { class: "v2-soy-not" }, durumYazisi(z)),
                  z.hayatta ? h("span", { class: "v2-soy-yas", "data-is": "soy-yas" }, yasYazisi(z)) : null,
                  z.oyuncu ? h("span", { class: "v2-cip v2-cip-vurgu" }, m("soy.sen")) : null,
                  z.ilan && z.hayatta ? h("span", { class: "v2-cip" }, m("panel.kardes.ilan")) : null,
                  z.esler.map((e) => h("span", { class: "v2-cip", "data-is": "soy-es" }, boyaliIkon("evlilik", { boy: 1.1 }), m("soy.es", { kim: e }))),
                ),
                z.cocuklar.length ? h("ul", { class: "v2-soy-dal v2-soy-alt" }, z.cocuklar.map(uyeKarti)) : null,
              ),
            ),
            a.kardesler.map((u, i) => h("li", { class: "v2-soy-kol" }, h("ul", { class: "v2-soy-tek" }, uyeKarti(u, i)))),
          ),
        ),
      ),
    ];
  }

  /** Taht yolu: nerede olduğun, başladığından beri ne değiştiği, nasıl kazanacağın. */
  function yol() {
    const y = A.yol();
    if (!y) return [];
    const oran = (n) => `${Math.min(100, (n / y.gereken) * 100)}%`;
    return [
      h(
        "div",
        { class: "v2-yol-pano", "data-is": "yol-pano" },
        h("p", { class: "v2-yol-buyuk sayi" }, h("strong", {}, sayi(y.il)), h("span", {}, `/${sayi(y.gereken)}`)),
        h("span", { class: "v2-yol-ray", "aria-hidden": "true" }, h("span", { class: "v2-yol-ray-dolgu", style: { width: oran(y.il) } }), h("span", { class: "v2-yol-ray-bas", style: { left: oran(y.bas) } })),
        h("p", {}, m("yol.ilerleme", { bas: sayi(y.bas), n: sayi(y.il), gereken: sayi(y.gereken) })),
      ),
      zaferKutusu(A),
      h("section", { class: "v2-pencere-bolum" }, h("h3", {}, m("yol.basla")), kalemListesi(A.bastanBeri(), { hepsi: true })),
      h(
        "div",
        { class: "v2-pencere-dugmeler" },
        h("button", { type: "button", class: "dgm", "data-is": "yol-haritada", onclick: () => (kapat(), B.haritaKipi("fetih")) }, ikon("iller"), m("yol.haritada")),
        h("button", { type: "button", class: "dgm dgm-birincil", "data-is": "yol-hedefler", onclick: () => (kapat(), B.sekmeAc("hedefler")) }, m("yol.hedefler")),
      ),
    ];
  }

  /** Mevsim özeti: mevsim kapanınca saat durur; ne değiştiği, senden ne istendiği ve şimdi ne yapabileceğin. */
  function mevsim(o) {
    const resim = MEVSIM_RESMI[o.mevsim];
    const liste = kalemListesi(o.kalemler);
    const istekler = A.hizipler().filter((x) => x.talep);
    const oneriler = A.oneriler().filter((x) => x.tur !== "bekle" && x.tur !== "bekleYuruyus");
    const git = (x) => {
      kapat({ odak: false });
      B.oneriyeGit(x);
    };
    const y = A.yol();
    return [
      resim ? h("img", { class: "v2-banner v2-mevsim-resmi", src: `${OLAY_KOK}${resim}~sm.webp`, srcset: `${OLAY_KOK}${resim}~sm.webp 640w, ${OLAY_KOK}${resim}.webp 1280w`, sizes: "(max-width: 599px) 100vw, 40rem", width: 640, height: 360, alt: "", decoding: "async" }) : null,
      h("p", { class: "v2-mevsim-giris" }, m("mevsimOzeti.yeni", { mevsim: o.yeniAd }), y ? h("span", { class: "sayi" }, `${m("yol.serit")}: ${m("yol.il", { n: sayi(y.il), gereken: sayi(y.gereken) })}`) : null),
      (o.hedefler ?? []).map((x) => h("p", { class: "v2-mevsim-hedef", "data-is": "mevsim-hedef" }, boyaliIkon("meshruiyet", { boy: 1.75 }), h("span", {}, h("strong", {}, m("gecis.hedef", { ad: x.ad })), x.odulSatirlari.length ? h("span", {}, x.odulSatirlari.map((l) => l.metin).join(" · ")) : null))),
      h("section", { class: "v2-pencere-bolum" }, h("h3", {}, m("mevsimOzeti.degisen")), liste ?? h("p", { class: "v2-panel-not" }, m("mevsimOzeti.ayni"))),
      oneriler.length ? h("section", { class: "v2-pencere-bolum" }, h("h3", {}, m("oneri.baslik")), h("div", { class: "v2-mevsim-oneriler" }, oneriler.map((x) => oneriDugmesi(x, git)))) : null,
      istekler.length ? h("section", { class: "v2-pencere-bolum", "data-is": "mevsim-istekler" }, h("h3", {}, m("mevsimOzeti.istek")), h("ul", { class: "v2-satirlar" }, istekler.map((x) => h("li", {}, h("strong", {}, x.ad), " ", istekYazisi(A.destek(x.id)))))) : null,
      o.haberler.length ? h("section", { class: "v2-pencere-bolum" }, h("h3", {}, m("mevsimOzeti.olan")), h("ul", { class: "v2-satirlar" }, o.haberler.map((x) => h("li", {}, x)))) : null,
      h(
        "section",
        { class: "v2-pencere-bolum" },
        h("h3", {}, m("mevsimOzeti.kardes")),
        h(
          "ul",
          { class: "v2-mevsim-kardesler" },
          o.kardesler.map((k) => h("li", { class: k.hayatta ? "" : "v2-zafer-olu" }, h("span", { class: "v2-harita-nokta", style: { "--renk": `var(--sehzade-${k.id})` }, "aria-hidden": "true" }), h("strong", {}, k.ad), h("span", { class: "sayi" }, k.hayatta ? m("panel.ilSayisi", { n: sayi(k.il) }) : m("durum.olu"), k.hayatta && k.fark ? h("span", { class: "v2-kalem-fark" }, isaretli(k.fark)) : null))),
        ),
      ),
      h(
        "div",
        { class: "v2-pencere-dugmeler v2-pencere-son" },
        h("button", { type: "button", class: "dgm", onclick: () => kapat() }, m("mevsimOzeti.bekle")),
        h("button", { type: "button", class: "dgm dgm-birincil", "data-is": "mevsim-devam", onclick: () => (kapat(), B.akit()) }, m("mevsimOzeti.devam")),
      ),
    ];
  }

  /** Savaş raporu; savaşın hemen ardından açıldıysa (`x.kalemler`) önce neyin değiştiği ve "Devam et". */
  function savas(x) {
    const id = x && typeof x === "object" ? x.id : x;
    const liste = x?.kalemler ? kalemListesi(x.kalemler) : null;
    const [sonucSatiri, ...gerisi] = savasRaporuIcerigi(A.savasRaporu(id));
    return [
      sonucSatiri,
      liste ? h("section", { class: "v2-pencere-bolum", "data-is": "savas-degisen" }, h("h3", {}, m("sonuc.degisen")), liste) : null,
      gerisi,
      x?.kalemler ? h("div", { class: "v2-pencere-dugmeler v2-pencere-son" }, h("button", { type: "button", class: "dgm dgm-birincil", "data-is": "savas-devam", onclick: () => kapat() }, m("sonuc.devam"))) : null,
    ];
  }

  const TURLER = {
    menu: { baslik: () => m("menu.baslik"), icerik: menu },
    kayit: { baslik: () => m("menu.kayit"), icerik: kayit },
    nasil: { baslik: () => m("menu.nasil"), icerik: nasil },
    ayarlar: { baslik: () => m("menu.ayarlar"), icerik: ayarlar },
    yeni: { baslik: () => m("menu.yeni"), icerik: yeni },
    vakayiname: { baslik: () => A.vakayiname()?.baslik ?? m("menu.vakayiname"), icerik: vakayiname },
    kisi: { baslik: (id) => A.kisi(id)?.ad ?? m("kisi.baslik"), icerik: kisi },
    soy: { baslik: () => m("soy.baslik"), icerik: soy },
    atlas: { baslik: () => m("atlas.baslik"), icerik: () => atlasIcerigi(A) },
    savas: { baslik: (x) => m("savas.baslik", { il: A.savasRaporu(x?.id ?? x)?.ilAd ?? "" }), icerik: savas },
    yol: { baslik: () => m("yol.serit"), icerik: yol },
    mevsim: { baslik: (o) => m("mevsimOzeti.baslik", { mevsim: o.bitenAd }), icerik: mevsim },
  };

  function ciz() {
    if (!acik) return;
    const t = TURLER[acik.tur];
    const kaydirma = govde.scrollTop;
    // Yeniden çizim odaktaki düğmeyi siler: odak pencerede kalsın diye aynı işin düğmesine, yoksa gövdeye verilir
    // (odak boşa düşerse Escape ve Tab pencereye ulaşmaz).
    const odakta = govde.contains(document.activeElement) ? document.activeElement : null;
    const iz = odakta ? [odakta.dataset.is, odakta.closest("[data-yuva]")?.dataset.yuva] : null;
    baslik.textContent = t.baslik(acik.veri);
    kutu.dataset.tur = acik.tur;
    // Vakayiname okunan belgedir: gövdesi kâğıttır (tasarim/gece.css).
    govde.classList.toggle("v2-kagit", acik.tur === "vakayiname");
    doldur(govde, t.icerik(acik.veri));
    govde.scrollTop = kaydirma;
    if (iz) {
      const yeni = iz[0] ? [...govde.querySelectorAll(`[data-is="${iz[0]}"]`)].find((e) => (e.closest("[data-yuva]")?.dataset.yuva ?? null) === (iz[1] ?? null) && !e.disabled) : null;
      (yeni ?? govde).focus({ preventScroll: true });
    }
  }

  function ac(tur, veri = null) {
    if (!TURLER[tur]) return;
    const donus = acik?.donus ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    acik = { tur, veri, donus };
    katman.hidden = false;
    govde.scrollTop = 0;
    ciz();
    B.degisti();
    // Kişi penceresinin ilk düğmesi ipuçlu bir iştir: odak ona verilirse ipucu pencerenin üstüne açılır. Vakayinamenin tek
    // düğmesi yazının altında, soy ağacının kaydırma kabı notun altındadır: odak onlara verilirse pencere aşağı kayar.
    // Üçünde gövde odaklanır.
    // Savaşın ve mevsimin ardından açılan pencerede asıl düğme en alttadır: odak ona kaydırmadan verilir.
    const asil = govde.querySelector('[data-is="savas-devam"], [data-is="mevsim-devam"]');
    if (asil) asil.focus({ preventScroll: true });
    else (["kisi", "vakayiname", "soy", "yol"].includes(tur) ? govde : (odaklanabilirler(govde)[0] ?? govde)).focus();
    // Soy ağacı dar ekrana sığmaz: kök (Bayezid) ortada açılır, iki yana kaydırılır.
    const agac = govde.querySelector(".v2-soy-kap");
    if (agac) agac.scrollLeft = (agac.scrollWidth - agac.clientWidth) / 2;
  }

  function kapat({ odak = true } = {}) {
    if (!acik) return;
    const { donus } = acik;
    acik = null;
    katman.hidden = true;
    doldur(govde);
    B.degisti();
    if (odak) odagiGeriVer(donus);
  }

  return {
    ac,
    kapat,
    acikMi: () => acik !== null,
    /** Oyun durumu değişince açık pencere yenilenir (ör. kişi penceresinde ihsan sonrası sadakat). */
    guncelle() {
      if (acik && ["kisi", "kayit"].includes(acik.tur)) ciz();
    },
    birak() {
      acik = null;
      katman.hidden = true;
    },
  };
}
