// FETRET arayüz v2: şehzade seçim ekranı (05-ui-kilavuzu §6 "Şehzade seçim ekranı").
// Dört büyük portre kartı: portre, ad, yol (zorluk metni), başlangıç yeri, özellikler, kısa tanıtım, "Seç".
// Kart düzeni özgündür: üstte boyalı portre ve şehzadenin renk + desen şeridi, köşede sancağı, altında künye.
// Bütün metinler veriden gelir (veri.sehzade, veri.ozellik, veri.bolge, veri.zorluk); kabuk yalnız etiket yazar.

import { carpan, h, kimlik, sayi } from "./dom.js";
import { ikon, sancak } from "../../tasarim/ikon.js";
import { ipucu } from "./ipucu.js";
import { portreCercevesi } from "./portre.js";
import { m } from "./metin.js";

/** Seçim ekranını kurar. `basla(ayar)` oyunu başlatır; hata dönerse ekranda gösterilir. */
export function secimEkraniKur(A, { basla, onceki = null } = {}) {
  const sehzadeler = A.sehzadeler();
  const akis = A.akisSecenekleri();
  const zorluk = A.zorlukSecenekleri();
  const secili = {
    sehzade: onceki?.sehzade ?? (sehzadeler.some((s) => s.id === "mehmed") ? "mehmed" : sehzadeler[0].id),
    mod: onceki?.mod ?? akis.varsayilan,
    zorluk: onceki?.zorluk ?? zorluk.varsayilan,
    tohum: onceki?.tohum ?? A.rastgeleTohum(),
  };

  const kartlar = {};
  const baslikId = kimlik("secim-baslik");
  const hataEl = h("p", { class: "v2-hata", role: "alert", hidden: true });
  const baslaDugmesi = h("button", { type: "button", class: "dgm dgm-birincil v2-basla", "data-is": "basla", onclick: baslat });

  function kart(s) {
    const b = s.baslangic;
    const yer = b.ilSayisi > 0 ? (b.konumAd ?? b.iller[0]) : b.sarayAd ? m("secim.saray", { saray: b.sarayAd }) : m("secim.topraksiz");
    const secDugmesi = h(
      "button",
      { type: "button", class: "dgm v2-kart-sec", role: "radio", "aria-checked": "false", "data-is": `sec-${s.id}`, onclick: () => sec(s.id, true) },
      h("span", { class: "v2-kart-sec-yazi" }, m("secim.sec")),
    );
    const ad = kimlik("kart-ad");
    const el = h(
      "article",
      { class: "v2-kart", "data-sehzade": s.id, "aria-labelledby": ad, style: { "--sehzade": `var(--sehzade-${s.id})`, "--sehzade-metin": `var(--sehzade-${s.id}-metin)` } },
      h(
        "div",
        { class: "v2-kart-gorsel" },
        portreCercevesi(s.id, { boy: "kart", ad: s.ad }),
        h("span", { class: "v2-kart-sancak", "aria-hidden": "true" }, sancak(s.id)),
        h("span", { class: "v2-kart-hayali" }, m("secim.hayali")),
      ),
      h(
        "div",
        { class: "v2-kart-kunye" },
        h("h2", { class: "v2-kart-ad", id: ad }, s.ad),
        s.yoluMetni ? h("p", { class: "v2-kart-yol" }, m("secim.yolu", { yol: s.yoluMetni })) : null,
        h(
          "ul",
          { class: "v2-kart-baslangic", "aria-label": m("secim.baslangic") },
          h("li", {}, ikon(b.ilSayisi > 0 ? "iller" : "surgun"), h("span", {}, yer), b.ilSayisi > 0 ? h("span", { class: "v2-kart-sayi" }, m("secim.il", { n: b.ilSayisi })) : null),
          b.asker !== null ? h("li", {}, ikon("asker"), h("span", {}, m("secim.asker", { n: sayi(b.asker) }))) : null,
          b.akce !== null ? h("li", {}, ikon("hazine"), h("span", {}, m("secim.akce", { n: sayi(b.akce) }))) : null,
        ),
        s.ozellikler.length
          ? h(
              "ul",
              { class: "v2-kart-ozellikler", "aria-label": m("secim.ozellikler") },
              s.ozellikler.slice(0, 3).map((o) => h("li", {}, o.aciklama ? ipucu(h("button", { type: "button", class: "v2-ozellik" }, o.ad), o.aciklama, { tetik: "tik", etiket: o.ad }) : h("span", { class: "v2-ozellik" }, o.ad))),
            )
          : null,
        s.tanitim ? h("p", { class: "v2-kart-tanitim" }, s.tanitim) : null,
        secDugmesi,
      ),
    );
    el.addEventListener("click", (e) => {
      // Kartın boş yerine tıklamak da seçer (düğmeler kendi işini yapar).
      if (!e.target.closest("button")) sec(s.id, false);
    });
    kartlar[s.id] = { el, secDugmesi, ad: s.ad };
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

  function radyoGrubu(ad, baslik, liste, deger, aciklama) {
    const id = kimlik(ad);
    return h(
      "fieldset",
      { class: "v2-ayar" },
      h("legend", { id }, baslik),
      h(
        "div",
        { class: "v2-ayar-secenekler" },
        liste.map((x) =>
          h(
            "label",
            { class: "v2-ayar-secenek" },
            h("input", { type: "radio", name: ad, value: x.id, checked: x.id === deger, onchange: () => (secili[ad] = x.id) }),
            h("span", { class: "v2-ayar-ad" }, x.ad),
            aciklama(x) ? h("span", { class: "v2-ayar-aciklama" }, aciklama(x)) : null,
          ),
        ),
      ),
    );
  }

  const kodGirdi = h("input", { type: "text", id: kimlik("kod"), class: "v2-kod", value: secili.tohum, maxlength: 24, spellcheck: "false", autocomplete: "off", "aria-describedby": null, oninput: (e) => (secili.tohum = e.target.value.trim()) });
  const kodAciklama = h("p", { class: "v2-ayar-aciklama", id: kimlik("kod-aciklama") }, m("secim.kodIpucu"));
  kodGirdi.setAttribute("aria-describedby", kodAciklama.id);

  /** Eski arayüzdeki zorluk açıklamasıyla aynı bilgi: motor sözlüğünün metni varsa o; yoksa gelir çarpanları ve rakiplerin atak ya da çekingen oluşu. */
  function zorlukAciklamasi(x) {
    if (x.aciklama) return x.aciklama;
    if (x.oyuncuGelir === null) return null;
    const gelir = m("secim.gelir", { senin: carpan(x.oyuncuGelir), rakip: carpan(x.rakipGelir) });
    return x.rakipEsik ? `${gelir}, ${m(x.rakipEsik < 0 ? "secim.rakipAtak" : "secim.rakipCekingen")}` : gelir;
  }

  const kok = h(
    "main",
    { class: "v2-secim", "data-is": "secim" },
    h("header", { class: "v2-secim-ust" }, h("p", { class: "v2-secim-oyun" }, m("uygulama.ad")), h("h1", { id: baslikId, tabindex: "-1" }, m("secim.baslik"))),
    grup,
    h(
      "section",
      { class: "v2-secim-ayarlar", "aria-label": m("secim.ayarlar") },
      radyoGrubu("mod", m("secim.tur"), akis.liste, secili.mod, (x) => x.aciklama),
      radyoGrubu("zorluk", m("secim.zorluk"), zorluk.liste, secili.zorluk, zorlukAciklamasi),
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

  function baslat() {
    const r = basla({ ...secili, tohum: secili.tohum || A.rastgeleTohum() });
    if (r && !r.tamam) {
      hataEl.textContent = r.hata;
      hataEl.hidden = false;
    }
  }

  sec(secili.sehzade, false);
  return { kok, secili };
}
