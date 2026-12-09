// FETRET arayüz v2 (sürüm 2): genel pencere (menü, kayıt, nasıl oynanır, vakayiname, kişi).
// Karar penceresinden (olay.js) ayrıdır: o motorun beklettiği kararı gösterir, bu oyuncunun kendi açtığı pencerelerdir.
// Açıkken arkası tıklanamaz (kabuk inert yapar), saat durur, Escape kapatır, odak pencerede kalır ve kapanınca açan
// düğmeye döner. Oyun kuralı yoktur; veriler bağdaştırıcıdan gelir.

import { doldur, h, kimlik, odaklanabilirler, sayi, isaretli } from "./dom.js";
import { m } from "./metin.js";
import { ikon } from "../../tasarim/ikon.js";
import { boyaliIkon } from "../../tasarim/boyali-ikon.js";
import { kisiPortresi, portreCercevesi } from "./portre.js";

const ARAYUZ_KOK = new URL("../../varlik/arayuz/", import.meta.url).href;

/** Nasıl oynanır: kısa, sade anlatım. Sayılar motorun kurallarını özetler; ayrıntı ipuçlarındadır. */
const NASIL = [
  ["zaman", "Zaman", "Oyun gün gün akar. Alttaki Zaman Çarkı'ndan saati başlat, durdur ya da bir gün ilerlet. Önüne bir karar gelince saat kendiliğinden durur."],
  ["diplomasi", "Kararlar", "Olaylar pencere olarak gelir. Her seçeneğin altında ne getirip ne götüreceği yazar: yeşil kazanç, kırmızı kayıp, mavi ihtimaldir. “Tarihte olan” seçenek gerçekte yaşananı izler."],
  ["divan_gucu", "Divan Gücü", "Asker yazmak, salma salmak, ihsanda bulunmak, elçi göndermek Divan Gücü ister. Her ay birikir; harcamadan biriktirirsen tavanda kalır."],
  ["meshruiyet", "Meşruiyet", "Üstteki dört çubuk tahta hakkını gösterir: Hanedan, Ulema, Gaziler, Halk. Düşerse beyler yüz çevirir, iller karışır. Üstüne gelirsen neden değiştiğini görürsün."],
  ["ordu", "Ordu ve sefer", "Ordu panelinde sefer açabileceğin iller ve güç oranı yazar. Oran 1'in üstündeyse saldıran üstündür. Haritada bir ile dokunursan o ilin durumunu görürsün."],
  ["sadakat", "Beyler ve saray", "Beylerin ve vezirlerin sadakati ihsanla, makamla ve gücünle değişir. Saray panelinden kişilere dokun: kim neden senden yana ya da değil, dökümü oradadır."],
  ["hanedan", "Amaç", "Dört kardeşten tahta tek kişi oturur. Kardeşlerini saf dışı bırak ya da 1413'e dek en güçlü şehzade ol. Ölürsen ya da meşruiyetin çökerse oyun biter."],
];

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
    h("header", { class: "v2-pencere-ust" }, h("img", { class: "v2-pencere-kose", src: `${ARAYUZ_KOK}kose.webp`, alt: "", width: 64, height: 46, decoding: "async" }), baslik, h("button", { type: "button", class: "dgm dgm-simge v2-pencere-kapat", "aria-label": "Pencereyi kapat", "data-is": "pencere-kapat", onclick: () => kapat() }, ikon("kapat"))),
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

  const ayrac = () => h("img", { class: "v2-ayrac", src: `${ARAYUZ_KOK}ayrac.1.webp`, alt: "", width: 360, height: 30, decoding: "async", loading: "lazy" });
  const satir = (etiket, deger) => h("div", { class: "v2-pencere-satir" }, h("span", {}, etiket), h("span", { class: "sayi" }, deger));

  // ------------------------------------------------------------------ içerikler
  function menu() {
    const d = (metin, simge, tur, ek = {}) => h("button", { type: "button", class: "v2-menu-dugme", "data-menu": tur, onclick: ek.onclick ?? (() => ac(tur)) }, boyaliIkon(simge, { boy: 2 }), h("span", {}, metin));
    return [
      h(
        "div",
        { class: "v2-menu" },
        A.kayitVar ? d("Kaydet ve yükle", "ilim", "kayit") : null,
        d("Nasıl oynanır", "harita", "nasil"),
        d("Vakayiname", "sair", "vakayiname"),
        d("Ayarlar", "ayar", "ayarlar"),
        d("Yeni oyun", "hanedan", "yeni", { onclick: () => ac("yeni") }),
      ),
      h("section", { class: "v2-menu-hakkinda", "data-is": "menu-hakkinda" }, h("h3", {}, m("menu.hakkinda")), h("p", {}, m("menu.hakkinda.yapayZeka"))),
    ];
  }

  function kayit() {
    const l = A.kayitlar();
    const u = A.ustCubuk();
    return [
      h("p", {}, "Oyun bu tarayıcıda saklanır. Tarayıcı verisini silersen kayıtlar da gider."),
      h(
        "ul",
        { class: "v2-kayitlar" },
        l.map((y) =>
          h(
            "li",
            { class: "v2-kayit", "data-yuva": y.yuva },
            y.dolu && y.sehzade ? portreCercevesi(y.sehzade, { boy: "hud", ad: y.sehzadeAd ?? "" }) : h("span", { class: "v2-portre v2-portre-hud v2-portre-simge" }, boyaliIkon("ilim", { boy: 2 })),
            h("div", { class: "v2-kayit-yazi" }, h("strong", {}, `Yuva ${y.yuva}`), h("span", { class: "v2-panel-ozet-alt" }, y.dolu ? [y.sehzadeAd, y.zaman, y.bitti ? "oyun bitti" : null].filter(Boolean).join(" · ") : "Boş")),
            h(
              "div",
              { class: "v2-kayit-dugmeler" },
              u && !u.sonuc
                ? h("button", { type: "button", class: "dgm dgm-birincil", "data-is": "kaydet", onclick: () => {
                    const r = A.kaydet(y.yuva);
                    B.bildir(r.tamam ? `Yuva ${y.yuva}: oyun kaydedildi.` : r.hata, r.tamam ? "notr" : "uyari");
                    ciz();
                  } }, y.dolu ? "Üstüne yaz" : "Kaydet")
                : null,
              y.dolu
                ? h("button", { type: "button", class: "dgm", "data-is": "yukle", onclick: () => {
                    const r = A.kayitYukle(y.yuva);
                    if (!r.tamam) return B.bildir(r.hata, "uyari");
                    kapat();
                    B.yuklendi();
                    B.bildir(`Yuva ${y.yuva} yüklendi.`);
                  } }, "Yükle")
                : null,
              y.dolu
                ? h("button", { type: "button", class: "dgm dgm-simge", "aria-label": `Yuva ${y.yuva} kaydını sil`, onclick: () => {
                    A.kayitSil(y.yuva);
                    ciz();
                  } }, ikon("kapat"))
                : null,
            ),
          ),
        ),
      ),
    ];
  }

  function nasil() {
    return [
      h("ol", { class: "v2-nasil" }, NASIL.map(([simge, ad, metin]) => h("li", {}, boyaliIkon(simge, { boy: 2.5 }), h("div", {}, h("strong", {}, ad), h("p", {}, metin))))),
      ayrac(),
      h("p", { class: "v2-panel-not" }, "Oyun tarihten esinlenir; her ayrıntı belgeye dayanmaz. Kartların altındaki “Tarihte” notu neyin kaynaklı, neyin kurgu olduğunu söyler."),
    ];
  }

  function ayarlar() {
    const s = A.saatDurumu();
    const azalt = document.documentElement.dataset.hareket === "az";
    return [
      s?.gunluk
        ? h(
            "div",
            { class: "v2-tercih" },
            h("strong", {}, "Saatin hızı"),
            h("div", { class: "v2-durus", role: "group", "aria-label": "Saatin hızı" }, Array.from({ length: s.enYuksekHiz }, (_, i) => h("button", { type: "button", class: "v2-durus-dugme", "aria-pressed": String(s.hiz === i + 1), onclick: () => {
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
        h("span", {}, h("strong", {}, "Hareketi azalt"), h("span", { class: "v2-panel-ozet-alt" }, "Geçiş ve kayma canlandırmalarını kapatır.")),
      ),
      h("p", { class: "v2-panel-not" }, "Aygıtın “hareketi azalt” ayarı açıksa canlandırmalar zaten kapalıdır."),
    ];
  }

  function yeni() {
    return [
      h("p", {}, "Yeni oyuna başlarsan bu oyun kapanır. Kaydetmediysen geri gelmez."),
      h("div", { class: "v2-pencere-dugmeler" }, A.kayitVar ? h("button", { type: "button", class: "dgm", onclick: () => ac("kayit") }, "Önce kaydet") : null, h("button", { type: "button", class: "dgm dgm-tehlike", "data-is": "yeni-oyun-onay", onclick: () => {
        kapat({ odak: false });
        B.yeniOyun();
      } }, "Yeni oyuna başla")),
    ];
  }

  function vakayiname() {
    const v = A.vakayiname();
    if (!v) return [h("p", { class: "v2-panel-not" }, "Vakayiname bu oyunda tutulmuyor.")];
    return [
      h("img", { class: "v2-banner", src: `${ARAYUZ_KOK}banner.kronik@sm.webp`, srcset: `${ARAYUZ_KOK}banner.kronik@sm.webp 480w, ${ARAYUZ_KOK}banner.kronik.webp 960w`, sizes: "(max-width: 599px) 100vw, 40rem", width: 480, height: 160, alt: "", decoding: "async" }),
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
                h("span", { class: "v2-cip" }, b.kaynak === "yz" ? "anlatıcının kaleminden" : "vakanüvisin hazır kalıbı"),
                b.kaynak !== "yz" && b.yil
                  ? h("button", { type: "button", class: "dgm", "data-is": "anlatici", onclick: async (e) => {
                      const dgm = e.currentTarget;
                      dgm.disabled = true;
                      dgm.textContent = "Anlatıcı yazıyor…";
                      const r = await A.anlatiYil(b.yil);
                      if (r.kaynak !== "yz") B.bildir(r.neden || "Anlatıcı şu an yazamıyor; hazır metin kaldı.", "uyari");
                      if (acik?.tur === "vakayiname") ciz();
                    } }, boyaliIkon("sair", { boy: 1.25 }), "Anlatıcıya yazdır")
                  : null,
              ),
            ),
          )
        : h("p", { class: "v2-panel-not" }, "İlk yıl dolunca vakanüvis yazmaya başlar."),
      v.kapanis ? h("article", { class: "v2-vakayiname-bolum" }, v.kapanis.baslik ? h("h3", {}, v.kapanis.baslik) : null, h("p", {}, v.kapanis.metin)) : null,
      h("p", { class: "v2-panel-not" }, "Anlatıcı bir yapay zekâdır: olanı değiştirmez, yalnız anlatır. Kapalıysa vakanüvisin hazır metni kalır."),
    ];
  }

  function kisi(id) {
    const x = A.kisi(id);
    if (!x) return [h("p", { class: "v2-panel-not" }, "Bu kişi artık yok.")];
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
          h("p", { class: "v2-cipler" }, h("span", { class: "v2-cip" }, x.turAd), x.makam && x.makam !== x.turAd ? h("span", { class: "v2-cip v2-cip-vurgu" }, x.makam) : null, x.ahit ? h("span", { class: "v2-cip v2-cip-iyi" }, "ahitli") : null, !x.hayatta ? h("span", { class: "v2-cip v2-cip-kotu" }, "öldü") : null),
          h("p", {}, x.tarafAd ? (x.benden ? "Senin yanında." : `${x.tarafAd} yanında.`) : "Kimseye bağlı değil.", x.bolgeAd ? ` ${x.bolgeAd} beyi.` : ""),
          x.beceri.length ? h("p", { class: "v2-cipler" }, x.beceri.map((b) => h("span", { class: "v2-cip sayi" }, `${b.ad} ${b.n}`))) : null,
        ),
      ),
      h("div", { class: "v2-olcek-satir v2-olcek-buyuk" }, h("strong", { class: "sayi" }, `${x.tur === "disguc" ? "Yakınlık" : "Sadakat"} ${x.sadakat}/100`), B.olcek(x.sadakat, { ton: B.sadakatTonu(x.sadakat) })),
      dokum
        ? h(
            "table",
            { class: "v2-dokum v2-dokum-acik" },
            h("caption", {}, "Neden böyle?"),
            h("tbody", {}, dokum.kalemler.map((k) => h("tr", {}, h("th", { scope: "row" }, k.ad), h("td", { class: ["sayi", (k.deger ?? 0) < 0 ? "etki-eksi" : (k.deger ?? 0) > 0 ? "etki-arti" : ""] }, k.carpan !== undefined ? `×${sayi(k.carpan)}` : isaretli(k.deger)))), h("tr", { class: "v2-dokum-toplam" }, h("th", { scope: "row" }, "Toplam"), h("td", { class: "sayi" }, sayi(dokum.toplam)))),
          )
        : null,
      x.ozellikler.length ? h("ul", { class: "v2-satirlar" }, x.ozellikler.map((o) => h("li", {}, h("strong", {}, o.ad), o.aciklama ? ` ${o.aciklama}` : ""))) : null,
      x.profil ? h("div", { class: "v2-profil" }, x.profil.cikar ? satir("Çıkarı", x.profil.cikar) : null, x.profil.korku ? satir("Korkusu", x.profil.korku) : null, x.profil.hirs ? satir("Hırsı", x.profil.hirs) : null) : null,
      isler.length ? h("div", { class: "v2-is-dizi" }, isler.map((e) => B.is(e, { sinif: "v2-is-kucuk" }))) : null,
    ];
  }

  const TURLER = {
    menu: { baslik: () => "Menü", icerik: menu },
    kayit: { baslik: () => "Kaydet ve yükle", icerik: kayit },
    nasil: { baslik: () => "Nasıl oynanır", icerik: nasil },
    ayarlar: { baslik: () => "Ayarlar", icerik: ayarlar },
    yeni: { baslik: () => "Yeni oyun", icerik: yeni },
    vakayiname: { baslik: () => A.vakayiname()?.baslik ?? "Vakayiname", icerik: vakayiname },
    kisi: { baslik: (id) => A.kisi(id)?.ad ?? "Kişi", icerik: kisi },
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
    (odaklanabilirler(govde)[0] ?? govde).focus();
  }

  function kapat({ odak = true } = {}) {
    if (!acik) return;
    const { donus } = acik;
    acik = null;
    katman.hidden = true;
    doldur(govde);
    B.degisti();
    if (odak && donus?.isConnected) donus.focus();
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
