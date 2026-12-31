// FETRET arayüz v2: harita bölmesi. Gövdenin harita alanına parşömen haritayı kurar (tuval haritası harita-tuval.js;
// ?harita=v3 ile SVG harita, ?harita=v2 ile eski harita; modülü bağdaştırıcı yükler): kip ve yakınlık düğmeleri,
// lejant, il ve saray ipuçları.
// Harita modülü motorun yapılarını kendisi okur; ona verilen ham durum ve veri yalnız bağdaştırıcının haritaGirdisi()
// yüzünden gelir ve olduğu gibi haritaya geçer: bu dosya içlerini okumaz.

import { doldur, h, sayi } from "./dom.js";
import { haritaModuluYukle } from "./durum-adaptoru.js";
import { ipucu, ipucuAc, ipucuBirak, ipucuGoster, ipucuKapat, ipucuYenile, odagiGeriVer } from "./ipucu.js";
import { portreCercevesi } from "./portre.js";
import { ikon } from "../../tasarim/ikon.js";
import { kisaAd, m, mVar, yerel } from "./metin.js";
import { HUKUM_TONU, seferHukmu } from "./paneller.js";

export { haritaModuluYukle };

/** Harita görünümünün anahtarları (harita-tuval.js GORUNUM_VARSAYILAN); adları sözlükte `harita.gorunum.<ad>`. */
export const GORUNUM = Object.freeze(["kabartma", "egim", "su", "mevsim", "maket"]);

/** Eski arayüzle aynı eşik: bundan dar ekranda açılışta iki payitahta ve oyuncunun yöresine yakınlaşılır. */
const DAR_EKRAN = 900;

/**
 * Harita bölmesini kurar. Dönen: { kok, kur(), guncelle(), birak() }. `kur()` bölme sayfaya eklendikten sonra çağrılır:
 * harita yazıları ölçülerek yerleştirilir, ölçüm için öğe belgede olmalıdır.
 */
export function haritaBolumuKur(A, { bildir = () => {}, ilPaneli = null, ilSecildi = () => {} } = {}) {
  const kap = h("div", { class: "v2-harita-kap", "data-is": "harita-kap" }, h("p", { class: "v2-harita-yer", role: "status" }, m("harita.yukleniyor")));
  // Kipler tek düğmenin ardındadır: düğme etkin kipi söyler, açılan listede her kipin ne gösterdiği yazar.
  const kipler = h("div", { class: "v2-harita-kipler", id: "v2-harita-kipler", role: "group", "aria-label": m("harita.kipler"), "data-is": "harita-kipler", hidden: true });
  const kipDugmesi = h("button", { type: "button", class: "v2-harita-kip-ac", "aria-expanded": "false", "aria-controls": "v2-harita-kipler", "data-is": "harita-kip-ac", onclick: () => kipleriAc(kipler.hidden) }, ikon("katman"), h("span", { class: "v2-harita-kip-adi" }), ikon("asagi", { sinif: "ikon-kucuk" }));
  function kipleriAc(acik) {
    kipler.hidden = !acik;
    // Liste harita bölmesinden taşmaz (yatay telefonda bölme 150 px olabilir): kalan boya sığar, içi kaydırılır.
    if (acik) kipler.style.maxHeight = `${Math.max(88, Math.floor(sahne.getBoundingClientRect().bottom - kipler.getBoundingClientRect().top - 8))}px`;
    kipDugmesi.setAttribute("aria-expanded", String(acik));
  }
  const lejant = h("p", { class: "v2-harita-lejant", "data-is": "harita-lejant" });
  const yakinlik = h("div", { class: "v2-harita-yakinlik", hidden: true });
  const arac = h("div", { class: "v2-harita-arac", hidden: true }, h("div", { class: "v2-harita-sol" }, kipDugmesi, kipler, lejant), yakinlik);
  // Kardeş şeridi haritayı örtmez: haritanın alt kenarında kendi satırıdır, her sekmede görünür. Kartlar sığmazsa
  // (yatay telefon) şerit yatay kaydırılır.
  const serit = h("div", { class: "v2-serit", role: "group", "aria-label": m("serit.ad"), "data-is": "kardes-seridi", "data-yatay-kaydirma": "", hidden: true });
  // Rehine oyuncunun tek büyük işi ekranın ortasında durur (bekleme odası yok): gizlice taraftar topla.
  const rehine = h("div", { class: "v2-rehine", role: "region", "aria-label": m("rehine.baslik"), "data-is": "rehine", hidden: true });
  const sahne = h("div", { class: "v2-harita-sahne" }, kap, arac, rehine);
  const kok = h("section", { class: "v2-harita", "aria-label": m("harita.ad"), "data-is": "harita" }, sahne, serit);

  let HM = null;
  let nesne = null;
  let kip = "siyasi";
  let seciliIl = null;
  let birakildi = false;

  const capaBul = (secici) => kap.querySelector(secici);

  // ---- Harita görünümü (üç boyut, eğim, deniz, kar, maketler): yalnız kabartma haritayı açabilen aygıtta düğmesi vardır.
  const gorunumKutusu = h("div", { class: "v2-harita-gorunum", id: "v2-harita-gorunum", role: "group", "aria-label": m("harita.gorunumBaslik"), "data-is": "harita-gorunum", hidden: true });
  const gorunumDugmesi = h(
    "button",
    {
      type: "button",
      class: "dgm dgm-simge",
      "aria-label": m("harita.gorunumBaslik"),
      "aria-expanded": "false",
      "aria-controls": "v2-harita-gorunum",
      "data-is": "harita-gorunum-ac",
      hidden: true,
      onclick: () => gorunumAc(gorunumKutusu.hidden),
    },
    ikon("katman"),
  );
  function gorunumCiz() {
    const g = nesne?.gorunum?.();
    gorunumDugmesi.hidden = !g?.uygun;
    if (!g?.uygun) return;
    if (!gorunumKutusu.firstChild)
      doldur(
        gorunumKutusu,
        h("p", { class: "v2-harita-gorunum-baslik" }, m("harita.gorunumBaslik")),
        GORUNUM.map((ad) =>
          h(
            "label",
            { class: "v2-harita-gorunum-satir" },
            h("input", { type: "checkbox", "data-ayar": ad, onchange: (e) => (nesne?.gorunumVer?.(ad, e.target.checked), gorunumCiz()) }),
            h("span", {}, m(`harita.gorunum.${ad}`)),
          ),
        ),
        h("p", { class: "v2-harita-gorunum-not" }, m("harita.gorunumNot")),
      );
    for (const el of gorunumKutusu.querySelectorAll("input")) {
      el.checked = g.ayar[el.dataset.ayar];
      el.disabled = el.dataset.ayar !== "kabartma" && !g.ayar.kabartma;
    }
  }
  function gorunumAc(acik) {
    if (acik) gorunumCiz();
    gorunumKutusu.hidden = !acik;
    gorunumDugmesi.setAttribute("aria-expanded", String(acik));
  }
  // Dışına basınca ya da Esc ile kapanır; Esc odağı düğmeye verir.
  const disaDokunma = (e) => {
    if (!gorunumKutusu.hidden && !gorunumKutusu.contains(e.target) && !gorunumDugmesi.contains(e.target)) gorunumAc(false);
    if (!kipler.hidden && !kipler.contains(e.target) && !kipDugmesi.contains(e.target)) kipleriAc(false);
  };
  document.addEventListener("pointerdown", disaDokunma, true);
  gorunumKutusu.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    gorunumAc(false);
    odagiGeriVer(gorunumDugmesi);
  });
  // Odak düğmede ya da listede olabilir.
  const kiplerdenCik = (e) => {
    if (e.key !== "Escape" || kipler.hidden) return;
    e.stopPropagation();
    kipleriAc(false);
    odagiGeriVer(kipDugmesi);
  };
  for (const el of [kipDugmesi, kipler]) el.addEventListener("keydown", kiplerdenCik);

  // ---- Haritadan ordu emri: il ipucundaki düğmeler ve sağ tık. Ahdi bozan sefer ikinci onayı ister.
  const ONAY_SURESI = 5000;
  const emirOnayi = new Map(); // il → onayın bittiği an
  function emirVer(id, e) {
    if (e.ahitBozar && !((emirOnayi.get(id) ?? 0) > Date.now())) {
      emirOnayi.set(id, Date.now() + ONAY_SURESI);
      ipucuYenile();
      return false;
    }
    emirOnayi.delete(id);
    const r = A.oyna(e.ham);
    if (!r.tamam) bildir(r.hata, "uyari");
    else for (const g of (r.yeniHaberler ?? []).slice(-1)) bildir(g.metin);
    ipucuKapat();
    return r.tamam;
  }
  function emirDugmeleri(id) {
    const emirler = A.ilEmirleri?.(id) ?? [];
    if (!emirler.length) return null;
    const onayda = (emirOnayi.get(id) ?? 0) > Date.now();
    return h(
      "div",
      { class: "v2-harita-emirler", "data-is": "harita-emirler" },
      emirler.map((e) => {
        const hukum = e.oran === null ? null : seferHukmu(e.oran);
        const ton = hukum ? HUKUM_TONU[hukum] : "";
        const ek = [
          hukum ? `${m(`hukum.${hukum}`)} (${m("panel.ordu.oran", { n: sayi(e.oran) })})` : null,
          e.kusatma ? m("panel.ordu.kusatmaGerekir") : null,
          e.gun ? m("harita.emir.gun", { n: sayi(e.gun) }) : null,
          e.yarim ? m("harita.emir.yarim") : null,
        ]
          .filter(Boolean)
          .join(" · ");
        return h(
          "button",
          {
            type: "button",
            class: ["dgm", e.tip === "sefer" ? "dgm-birincil" : "", "v2-harita-emir"],
            "data-is": "harita-emir",
            "data-tip": e.tip,
            "data-ton": ton,
            "data-onay": onayda && e.ahitBozar ? "1" : null,
            onclick: () => emirVer(id, e),
          },
          h("span", { class: "v2-harita-emir-ad" }, onayda && e.ahitBozar ? m("panel.ordu.ahitOnay") : (e.metin ?? m(`harita.emir.${e.tip}`))),
          ek ? h("span", { class: "v2-harita-emir-ek sayi" }, ek) : null,
          e.yipranma ? h("span", { class: "v2-harita-emir-uyari sayi" }, m("harita.emir.yipranma", { n: sayi(e.yipranma) })) : null,
          e.ahitBozar ? h("span", { class: "v2-harita-emir-uyari" }, m("panel.ordu.ahitBozar", { kardes: e.ahitBozar.kardesAd, hanedan: sayi(e.ahitBozar.hanedan), ulema: sayi(e.ahitBozar.ulema) })) : null,
        );
      }),
    );
  }

  function ilIpucu(id) {
    const b = A.ilBilgisi(id);
    if (!b) return null;
    const sahip = b.asi ? (b.asiAd ? m("harita.il.asi", { ad: b.asiAd }) : m("harita.il.asiAdsiz")) : (b.sahipAd ?? m("harita.il.sahipsiz"));
    const sayilar = [m("harita.il.sayilar", { gelir: sayi(b.gelir), insan: sayi(b.insan), kale: sayi(b.kale) })];
    if (b.huzursuzluk) sayilar.push(m("harita.il.huzursuzluk", { n: sayi(b.huzursuzluk) }));
    if (b.yikim) sayilar.push(m("harita.il.yikim", { n: sayi(b.yikim) }));
    return h(
      "div",
      { class: "v2-harita-ipucu" },
      h("b", { class: "v2-harita-ipucu-ad" }, b.ad),
      h("p", {}, sahip),
      h("p", {}, sayilar.join(" · ")),
      b.bey ? h("p", {}, m("harita.il.bey", { ad: b.bey.ad, n: b.bey.sadakat })) : null,
      b.ordular.length ? h("p", {}, b.ordular.map((o) => m("harita.il.ordu", { ad: o.ad, n: sayi(o.asker) })).join(" · ")) : null,
      b.kol ? h("p", {}, m("harita.il.kol", { n: sayi(b.kol) })) : null,
      b.kusatanAd ? h("p", { class: "v2-harita-ipucu-kotu" }, b.kusatmaYuzde === null ? m("harita.il.kusatan", { ad: b.kusatanAd }) : m("harita.il.kusatanYuzde", { ad: b.kusatanAd, n: sayi(b.kusatmaYuzde) })) : null,
      (b.komsuTehdidi ?? []).map((x) => h("p", { class: "v2-harita-ipucu-kotu", "data-is": "komsu-tehdidi" }, m(x.fetih ? "harita.il.komsuFetih" : "harita.il.komsuAkin", { ad: x.ad }))),
      b.himaye ? h("p", { class: "v2-harita-ipucu-not", "data-is": "il-himaye" }, m("harita.il.himaye", { il: b.himaye })) : null,
      b.teslim?.length ? h("p", { class: "v2-harita-ipucu-not", "data-is": "il-teslim" }, m("harita.il.teslim", { iller: b.teslim.join(", ") })) : null,
      b.benimdi ? h("p", { class: "v2-harita-ipucu-not" }, m("harita.il.benimdi")) : null,
      id === A.orduIli?.() ? h("p", { class: "v2-harita-ipucu-not" }, m("harita.emir.orduBurada")) : null,
      emirDugmeleri(id),
      ilEki(id),
    );
  }

  /** İl kartının sonu: emir verilemiyorsa nedeni; kendi ilinde yapı işleri varsa İller panelindeki karta giden düğme. */
  function ilEki(id) {
    const engel = A.ilEngeli(id);
    if (engel) return h("p", { class: "v2-harita-ipucu-not", "data-is": "il-engeli", "data-neden": engel.neden }, m(`harita.engel.${engel.neden}`, { il: engel.ad ?? "", kim: engel.ad ?? "", n: engel.n ?? 0 }));
    const n = ilPaneli ? A.ilIsleri(id).length : 0;
    return n ? h("button", { type: "button", class: "dgm v2-harita-imar", "data-is": "il-imar", onclick: () => (ipucuKapat(), ilPaneli(id)) }, m("harita.imar", { n })) : null;
  }

  function ulkeIpucu(id) {
    const u = A.ulkeBilgisi(id);
    if (!u) return null;
    const taraf = u.tarafAd ? m("harita.ulke.taraf", { ad: u.tarafAd }) : m("harita.ulke.tarafsiz");
    return h(
      "div",
      { class: "v2-harita-ipucu" },
      h("b", { class: "v2-harita-ipucu-ad" }, u.ad),
      h("p", {}, u.sadakat === null ? taraf : `${taraf} · ${m("harita.ulke.bag", { n: u.sadakat })}`),
      u.ahit ? h("p", {}, m("harita.ulke.ahit")) : null,
      u.kirgin ? h("p", { class: "v2-harita-ipucu-kotu" }, m("harita.ulke.kirgin")) : null,
      u.iller?.length ? h("p", {}, m("harita.ulke.iller", { adlar: u.iller.join(", ") })) : null,
      u.konuklar.length ? h("p", {}, m("harita.ulke.konuk", { adlar: u.konuklar.join(", ") })) : null,
    );
  }

  const olaylar = {
    ilSec(id) {
      seciliIl = id;
      guncelle();
      ipucuAc(capaBul(`[data-il="${CSS.escape(id)}"]`));
      ilSecildi(id);
    },
    /** Sağ tık (masaüstü): ordunun bu il için ilk emri doğrudan verilir; ahdi bozan sefer önce ipucunda onay ister. */
    ilEmir(id) {
      const e = (A.ilEmirleri?.(id) ?? [])[0];
      if (!e) return;
      seciliIl = id;
      guncelle();
      if (e.ahitBozar && !((emirOnayi.get(id) ?? 0) > Date.now())) {
        emirOnayi.set(id, Date.now() + ONAY_SURESI);
        return ipucuAc(capaBul(`[data-il="${CSS.escape(id)}"]`));
      }
      emirVer(id, e);
    },
    ulkeSec(id) {
      ipucuAc(capaBul(`[data-ulke="${CSS.escape(id)}"][role="button"]`) ?? (id === "bizans" ? capaBul('[data-sehir="istanbul"]') : null));
    },
    ilIpucu,
    ulkeIpucu,
    // Tuval haritası: il çapaları görünmez düğmelerdir; üzerine gelme ve basılı tutma haritada sınanır.
    ipucuGoster,
    ipucuBirak,
    ipucuSabitle: ipucuAc,
    gorunumDegisti: () => gorunumCiz(),
  };

  // Kip adları ve açıklamaları haritanın kendi listesinden (Türkçe) gelir; sözlükte karşılığı olan dilde o yazılır.
  const kipAdi = (md) => (mVar(`harita.kipAd.${md.id}`) ? m(`harita.kipAd.${md.id}`) : md.ad);
  const kipAciklamasi = (md) => (mVar(`harita.kipAciklama.${md.id}`) ? m(`harita.kipAciklama.${md.id}`) : md.aciklama);

  function kipleriKur() {
    doldur(
      kipler,
      HM.HARITA_MODLARI.map((md) =>
        h(
          "button",
          {
            type: "button",
            class: "v2-harita-kip",
            "data-mod": md.id,
            "aria-pressed": "false",
            onclick: () => {
              kip = md.id;
              kipleriAc(false);
              odagiGeriVer(kipDugmesi);
              guncelle();
            },
          },
          h("strong", {}, kipAdi(md)),
          h("span", {}, kipAciklamasi(md)),
        ),
      ),
    );
  }

  /**
   * Kip düğmeleri yerinde güncellenir (yeniden kurulsa basılan düğme odağı yitirirdi); lejant yalnız kip ya da
   * şehzadelerin hâli değişince yeniden yazılır (saat akarken harita her haberde yenilenir).
   */
  let aracImzasi = "";
  function araclariCiz(g) {
    const imza = `${kip}|${g ? g.sehzadeler.map((z) => (z.hayatta ? 1 : 0)).join("") : ""}`;
    if (imza === aracImzasi) return;
    aracImzasi = imza;
    for (const d of kipler.children) d.setAttribute("aria-pressed", String(d.dataset.mod === kip));
    const etkin = HM.HARITA_MODLARI.find((x) => x.id === kip);
    kipDugmesi.querySelector(".v2-harita-kip-adi").textContent = m("harita.kipDugme", { kip: etkin ? kipAdi(etkin) : "" });
    // v3 haritası güçleri kendi lejantında (adı, rengi, deseni, il sayısıyla) gösterir: şehzade listesi yinelenmez.
    if (kip === "siyasi" && kap.querySelector(".h3-lejant")) doldur(lejant);
    else if (kip === "siyasi" && g) {
      doldur(
        lejant,
        g.sehzadeler.map((z) =>
          h(
            "span",
            { class: ["v2-harita-lejant-kalem", z.hayatta ? "" : "v2-harita-lejant-olu"] },
            h("span", { class: "v2-harita-nokta", style: { "--renk": z.renk ?? "currentColor" }, "aria-hidden": "true" }),
            kisaAd(z.ad),
          ),
        ),
      );
    } else {
      const md = HM.HARITA_MODLARI.find((x) => x.id === kip);
      doldur(lejant, md ? kipAciklamasi(md) : "");
    }
  }

  const niyetYazisi = (n) => (n ? m(`serit.niyet.${n.tur}`, { il: n.hedefAd ?? "", gun: sayi(n.gun ?? 0) }) : "");

  function seritIpucu(k) {
    return h(
      "div",
      { class: "v2-harita-ipucu" },
      h("b", { class: "v2-harita-ipucu-ad" }, k.ad),
      k.hayatta ? h("p", {}, [m("serit.ilAsker", { il: sayi(k.ilSayisi), asker: sayi(k.asker) }), m("serit.kin", { n: sayi(k.kin) })].join(" · ")) : null,
      k.konumAd ? h("p", {}, m("serit.konum", { il: k.konumAd })) : null,
      k.ahit ? h("p", {}, k.ahit.kalan ? m("serit.ahit", { tur: k.ahit.turAd, n: sayi(k.ahit.kalan) }) : k.ahit.turAd) : null,
      k.ahit?.sallantida ? h("p", {}, h("b", {}, m("serit.ahitSallantida"))) : null,
      h("p", {}, niyetYazisi(k.niyet)),
      k.niyet?.sana ? h("p", {}, h("b", {}, m("serit.sana"))) : null,
      k.hayatta ? h("p", { class: "v2-serit-not" }, m("serit.niyetNotu")) : null,
    );
  }

  /** Kartlar yerinde güncellenir (düğme yeniden kurulsa odağı ve açık ipucunu yitirirdi). */
  const kartlar = new Map();
  function seridiCiz() {
    const liste = A.kardesSeridi();
    if (serit.hidden !== !liste.length) serit.hidden = !liste.length;
    for (const k of liste) {
      let kart = kartlar.get(k.id);
      if (!kart) {
        const el = h("button", { type: "button", class: "v2-serit-kart", "data-kardes": k.id, onclick: () => ipucuAc(el) });
        kart = { el, veri: k };
        ipucu(el, () => seritIpucu(kart.veri), { etiket: k.ad });
        kartlar.set(k.id, kart);
        serit.append(el);
      }
      kart.veri = k;
      const { el } = kart;
      // Kart yalnız gösterdiği değişince yeniden kurulur (saat akarken kardeşlerin çoğu günlerce aynı kalır).
      const imza = JSON.stringify(k);
      if (kart.imza === imza) continue;
      kart.imza = imza;
      el.dataset.durum = k.hayatta ? (k.niyet?.sana ? "tehdit" : "sag") : "olu";
      el.style.setProperty("--renk", k.renk ?? "currentColor");
      const niyet = niyetYazisi(k.niyet);
      const ahit = k.ahit ? (k.ahit.kalan ? m("serit.ahit", { tur: k.ahit.turAd, n: sayi(k.ahit.kalan) }) : k.ahit.turAd) : null;
      const sayilar = k.hayatta ? [m("serit.ilAsker", { il: sayi(k.ilSayisi), asker: sayi(k.asker) }), m("serit.kin", { n: sayi(k.kin) })] : [];
      el.setAttribute("aria-label", [k.ad, ...sayilar, ahit, niyet, k.niyet?.sana ? m("serit.sana") : null].filter(Boolean).join(", "));
      // Portre bir kez kurulur (resim titremesin), yazılar değişince yenilenir.
      kart.portre ??= h("span", { class: "v2-serit-portre", "aria-hidden": "true" }, portreCercevesi(k.id, { boy: "hud" }));
      doldur(
        el,
        kart.portre,
        h("span", { class: "v2-serit-ad" }, h("span", { class: "v2-harita-nokta", "aria-hidden": "true" }), kisaAd(k.ad)),
        h(
          "span",
          { class: "v2-serit-sayilar" },
          k.hayatta ? h("span", { class: "v2-serit-sayi" }, ikon("kale-2"), sayi(k.ilSayisi)) : null,
          k.hayatta ? h("span", { class: "v2-serit-sayi" }, ikon("asker"), sayi(k.asker)) : null,
          k.hayatta ? h("span", { class: "v2-serit-sayi v2-serit-kin", "data-kin": k.kin >= 30 ? "yuksek" : "" }, sayilar[1]) : null,
        ),
        h("span", { class: "v2-serit-niyet" }, ahit ? h("span", { class: "v2-serit-ahit", "data-sallantida": k.ahit.sallantida ? "1" : null }, ahit) : null, h("span", {}, niyet)),
      );
    }
  }

  function rehineyiCiz() {
    const r = A.rehine();
    if (rehine.hidden !== !r) rehine.hidden = !r;
    if (!r) {
      if (rehine.childElementCount) doldur(rehine);
      delete rehine.dataset.hal;
      return;
    }
    // Düğme yerinde kalır (odak yitmesin); yalnız durum değişince yeniden kurulur.
    const hal = r.karar ? "karar" : r.eylem ? "eylem" : r.yapildi ? "yapildi" : "dolu";
    if (rehine.dataset.hal === hal && rehine.dataset.asker === String(r.asker)) return;
    rehine.dataset.hal = hal;
    rehine.dataset.asker = String(r.asker);
    doldur(
      rehine,
      h("h2", { class: "v2-rehine-baslik" }, m("rehine.baslik")),
      h("p", {}, r.sarayAd ? m("rehine.metinSaray", { saray: r.sarayAd }) : m("rehine.metin")),
      r.eylem
        ? h(
            "button",
            {
              type: "button",
              class: "dgm dgm-birincil v2-rehine-dugme",
              "data-is": "eylem",
              "data-tip": "taraftar",
              onclick: () => {
                const s = A.oyna(r.eylem.ham);
                if (!s.tamam) bildir(s.hata, "uyari");
                else for (const g of (s.yeniHaberler ?? []).slice(-1)) bildir(g.metin);
              },
            },
            m("rehine.dugme", { n: sayi(r.boluk ?? 0) }),
          )
        : h("p", { class: "v2-rehine-not", role: "status" }, m(`rehine.${hal}`, { n: sayi(r.asker) })),
    );
  }

  function guncelle() {
    seridiCiz();
    rehineyiCiz();
    if (!nesne) return;
    const g = A.haritaGirdisi();
    if (!g) return;
    nesne.guncelle(g.durum, { mod: kip, seciliIl, hedefler: g.hedefler, tehdit: g.tehdit, baslangicIlleri: g.baslangicIlleri });
    araclariCiz(g);
  }

  async function kur() {
    try {
      HM = await haritaModuluYukle();
    } catch (hata) {
      if (!birakildi) doldur(kap, h("p", { class: "v2-harita-yer", role: "alert" }, m("harita.hata", { hata: hata.message })));
      return;
    }
    const g = A.haritaGirdisi();
    if (birakildi || !g) return;
    doldur(kap);
    nesne = HM.haritaKur(kap, { harita: null, veri: g.veri, olaylar, ...(A.haritaAdlari?.() ?? {}), yerel: yerel(), zaman: () => A.zamanAkisi?.() ?? null });
    kipleriKur();
    // Haritanın ipucu taşıyan öğeleri (iller, saraylar, İstanbul) v2 ipucu sistemine bağlanır.
    for (const el of kap.querySelectorAll(".ipuclu")) {
      if (typeof el.__ipucu === "function") ipucu(el, () => el.__ipucu() ?? el.getAttribute("aria-label"), { etiket: el.getAttribute("aria-label") });
    }
    doldur(
      yakinlik,
      h("button", { type: "button", class: "dgm dgm-simge", "aria-label": m("harita.yakinlas"), "data-is": "yakinlas", onclick: () => nesne.yakinlas(1.4) }, ikon("arti")),
      h("button", { type: "button", class: "dgm dgm-simge", "aria-label": m("harita.uzaklas"), "data-is": "uzaklas", onclick: () => nesne.yakinlas(1 / 1.4) }, ikon("eksi")),
      h("button", { type: "button", class: "dgm dgm-simge", "aria-label": m("harita.tamami"), "data-is": "tamami", onclick: () => nesne.sifirla() }, ikon("tamami")),
      gorunumDugmesi,
    );
    yakinlik.append(gorunumKutusu);
    gorunumCiz();
    arac.hidden = false;
    yakinlik.hidden = false;
    guncelle();
    if (window.innerWidth < DAR_EKRAN && g.acilisIli) {
      if (nesne.darEkranAcilisi) nesne.darEkranAcilisi(g.acilisIli, g.acilisIlleri);
      else {
        nesne.yakinlas(2);
        nesne.odakla(g.acilisIli);
      }
    } else if (g.acilisIli) nesne.uzunBolmeAcilisi?.(g.acilisIli, g.acilisIlleri);
    kok.dataset.hazir = "1";
  }

  return {
    kok,
    /** Haritanın sahnesi: üstünde açılan şeritler (gecis.js) buraya konur. */
    sahne,
    kur,
    guncelle,
    /** Harita kipini değiştirir (Taht yolu penceresindeki "Haritada göster": Fetihler). */
    kipSec(id) {
      if (!HM?.HARITA_MODLARI.some((x) => x.id === id)) return;
      kip = id;
      guncelle();
    },
    /** El değiştiren iller: harita ilkine kayar, illerin çevresi parlar, sancak dikilir. */
    elDegisti(iller) {
      const l = iller.filter((il) => A.ilBilgisi(il));
      if (nesne && l.length) nesne.elDegisti?.(l);
    },
    /** Panelden il seçimi (sürüm 2): il haritada seçilir, görünüm ona kayar, il kartı açılır. */
    ilSec(id) {
      if (!nesne || !A.ilBilgisi(id)) return;
      seciliIl = id;
      guncelle();
      nesne.odakla?.(id);
      const capa = capaBul(`[data-il="${CSS.escape(id)}"]`);
      if (capa) ipucuAc(capa);
    },
    /** Haber balonundan: harita haberin iline kayar, ilde yaldız halka atar. */
    goster(il) {
      if (nesne && il && A.ilBilgisi(il)) nesne.goster?.(il);
    },
    /** Saat başladı ya da durdu: haritanın canlı katmanı (yürüyen ordular, nabız) buna göre kare ister. */
    zaman() {
      nesne?.zamanDegisti?.();
    },
    birak() {
      birakildi = true;
      document.removeEventListener("pointerdown", disaDokunma, true);
      nesne?.birak?.();
      nesne = null;
    },
  };
}
