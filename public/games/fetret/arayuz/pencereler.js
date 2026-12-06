// FETRET arayüzü: pencereler (olay kartı, esir kararı, ahit teklifi, sefer tahmini, haberler, sonuç, yardım, kaynaklar).
import { tarihNotuPaneli } from "./panel-tarih-notu.js";
import { kisiPaneli } from "./panel-kisi.js";
import { donemSonuPaneli } from "./panel-donem-sonu.js";
import { tarihYaz } from "./zaman-carki.js";
import { h, bosalt, sayi, isaretli, yuzde, simge, etkiRozetleri, dokumTablosu, tarihRozeti, bezemeSeridi } from "./parcalar.js";
import { canliMetin, sozBolumu } from "./anlati.js";

const TEMA_SIMGESI = { savas: "gazi", saray: "saray", diplomasi: "gemi", din: "ulema", ekonomi: "akce", halk: "halk", kisi: "kardes", tarih: "gunluk" };
const TEMA_ADI = { savas: "Savaş", saray: "Saray", diplomasi: "Diplomasi", din: "Din ve ilim", ekonomi: "Hazine", halk: "Halk", kisi: "Kişiler", tarih: "Zamanın akışı" };

/** Pencere katmanı: aynı anda tek pencere; kapatılabilenler Esc ile ve perdeye tıklayarak kapanır. */
export function pencereKatmani(kok) {
  let acik = null;
  const kapat = () => {
    if (!acik) return;
    const { perde, onceki, kapaninca } = acik;
    acik = null;
    perde.remove();
    onceki?.focus?.();
    kapaninca?.();
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && acik?.kapatilabilir) kapat();
  });
  /** ac({ baslik, govde, dugmeler, kapatilabilir, sinif, kapaninca }) */
  const ac = ({ baslik, ustBilgi = null, govde, dugmeler = [], kapatilabilir = true, sinif = "", kapaninca = null }) => {
    if (acik) {
      acik.perde.remove();
      acik = null;
    }
    const onceki = document.activeElement;
    const baslikId = `pencere-baslik-${Date.now()}`;
    const kutu = h(
      "section",
      { class: `pencere ${sinif}`, role: "dialog", "aria-modal": "true", "aria-labelledby": baslikId, tabindex: "-1" },
      h("div", { class: "pencere-serit" }, bezemeSeridi()),
      h(
        "header",
        { class: "pencere-ust" },
        h("div", { class: "pencere-ust-yazi" }, ustBilgi, h("h2", { id: baslikId }, baslik)),
        kapatilabilir ? h("button", { class: "dugme-simge", type: "button", "aria-label": "Kapat", onclick: kapat }, simge("kapat")) : null,
      ),
      h("div", { class: "pencere-govde" }, govde),
      dugmeler.length ? h("footer", { class: "pencere-alt" }, dugmeler) : null,
    );
    // Odak pencerenin içinde döner: Sekme tuşu son ögeden ilke, Shift+Sekme ilkten sona geçer.
    kutu.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const liste = [...kutu.querySelectorAll('button:not([disabled]), a[href], input, select, textarea, summary, [tabindex="0"]')].filter((x) => x.offsetParent !== null);
      if (!liste.length) return e.preventDefault();
      const ilk = liste[0];
      const sonuncu = liste.at(-1);
      const disarida = !kutu.contains(document.activeElement);
      const hedef = e.shiftKey ? (disarida || document.activeElement === ilk ? sonuncu : null) : disarida || document.activeElement === sonuncu ? ilk : null;
      if (hedef) {
        e.preventDefault();
        hedef.focus();
      }
    });
    const perde = h("div", { class: "perde", onclick: (e) => e.target === perde && kapatilabilir && kapat() }, kutu);
    kok.append(perde);
    acik = { perde, onceki, kapatilabilir, kapaninca };
    const ilk = kutu.querySelector("[data-odak]") ?? kutu.querySelector(".pencere-govde button, .pencere-alt button") ?? kutu;
    ilk.focus({ preventScroll: true });
    return kutu;
  };
  return { ac, kapat, acikMi: () => Boolean(acik) };
}

function kaynakListesi(veri, anahtarlar) {
  return h(
    "ul",
    { class: "kaynaklar" },
    anahtarlar.map((k) => {
      const kay = veri.kaynak[k];
      if (!kay) return null;
      if (kay.tur === "kurgu") return h("li", { "data-is": "kurgu-kaynak", style: { fontStyle: "italic" } }, kay.kunye);
      return h("li", {}, kay.url ? h("a", { href: kay.url, target: "_blank", rel: "noopener noreferrer" }, kay.kunye) : kay.kunye);
    }),
  );
}

/** Olay kartı. `sec(secenekId)` çağrılır; `sakla()` kartı küçültüp haritaya bakmaya izin verir. */
export function kartPenceresi(P, U, bekleyen, sec, sakla) {
  const { veri } = U;
  const kart = veri.kart[bekleyen.kart];
  const secenekler = kart.secenekler.filter((x) => bekleyen.secenekler.includes(x.id));
  const zarSatiri = (zar) => {
    if (!zar) return null;
    return h(
      "div",
      { class: "zar" },
      h("div", { class: "zar-satir" }, h("b", {}, `${yuzde(zar.olasilik)} olasılıkla: `), zar.metin ?? "", " ", etkiRozetleri(veri, zar.etki)),
      h("div", { class: "zar-satir" }, h("b", {}, `${yuzde(1 - zar.olasilik)} olasılıkla: `), zar.yoksaMetin || (etkiBos(zar.yoksa) ? "Bir şey olmaz." : ""), " ", etkiRozetleri(veri, zar.yoksa)),
    );
  };
  P.ac({
    sinif: "pencere-kart",
    kapatilabilir: false,
    ustBilgi: h("div", { class: "kart-tema" }, simge(TEMA_SIMGESI[kart.tema] ?? "gunluk"), TEMA_ADI[kart.tema] ?? "Olay", " · ", U.ozet().zaman, " ", tarihRozeti(kart.etiket, kart.celiski)),
    baslik: kart.baslik,
    govde: [
      h("p", { class: "kart-metin" }, kart.metin),
      h(
        "div",
        { class: "secenekler" },
        secenekler.map((x, i) =>
          h(
            "button",
            { class: "secenek", type: "button", "data-secenek": x.id, "data-odak": i === 0 ? "" : null, onclick: () => sec(x.id) },
            h("span", { class: "secenek-ust" }, h("span", { class: "secenek-metin" }, x.metin), tarihRozeti(x.etiket, false)),
            etkiRozetleri(veri, x.etki),
            etkiBos(x.etki) && !x.zar ? h("span", { class: "rozetler" }, h("span", { class: "rozet rozet-notr" }, "Doğrudan etkisi yok")) : null,
            zarSatiri(x.zar),
          ),
        ),
      ),
      h("details", { class: "kaynak-notu" }, h("summary", {}, "Kaynak ve tarih notu"), tarihNotuPaneli({ veri, not: U.M.tarihNotu(veri, kart.id) }), h("p", {}, kart.kaynakNotu), kaynakListesi(veri, kart.kaynak)),
    ],
    dugmeler: [yardimDugmesi(U), h("button", { class: "dugme dugme-ikincil", type: "button", onclick: sakla }, simge("harita"), "Önce haritaya bak")],
  });
}

const etkiBos = (etki) => !etki || Object.keys(etki).length === 0;

/** Kapatılamayan karar pencerelerinde yardıma giden düğme (yardım kapanınca karar geri gelir). */
function yardimDugmesi(U) {
  return U.yardim ? h("button", { class: "dugme dugme-ikincil", type: "button", "data-is": "karar-yardim", onclick: () => U.yardim() }, simge("yardim"), "Nasıl oynanır") : null;
}

/** Ele geçen kardeş: öldür, hapset, salıver. Bedeller motorun öngörüsünden (esirOngorusu) okunur. */
export function esirPenceresi(P, U, bekleyen, sec, sakla) {
  const { veri, M } = U;
  const d = U.durum();
  const p = d.oyuncu;
  const esir = bekleyen.esir;
  const ad = veri.sehzade[esir].ad;
  const ong = M.esirOngorusu(d, veri, p, esir);
  const fetva = ong.fetva;
  const tarih = veri.akis.at(-1);
  const secenek = (id, baslik, aciklama, rozetler, sinif, etiket) =>
    h("button", { class: `secenek ${sinif}`, type: "button", "data-secenek": id, onclick: () => sec(id) }, h("span", { class: "secenek-ust" }, h("span", { class: "secenek-metin" }, baslik), tarihRozeti(etiket, false)), h("span", { class: "secenek-aciklama" }, aciklama), h("span", { class: "rozetler" }, rozetler));
  const mes = (kayit, ton) => Object.entries(kayit).map(([m, n]) => r(`${M.MESRUIYET_ADI[m]} ${isaretli(n)}`, ton));
  const ganimet = [ong.oldur.ganimetAsker ? `${ong.oldur.ganimetAsker} bölük askeri` : null, ong.oldur.ganimetAkce ? `${ong.oldur.ganimetAkce} kese akçesi` : null].filter(Boolean).join(" ve ");
  const r = (metin, ton) => h("span", { class: `rozet rozet-${ton}` }, metin);
  P.ac({
    sinif: "pencere-esir",
    kapatilabilir: false,
    ustBilgi: h("div", { class: "kart-tema" }, simge("kan"), "Kardeş kanı"),
    baslik: `${ad} elinde`,
    govde: [
      h("p", { class: "kart-metin" }, `${ad} zincire vurulmuş, önünde duruyor. Divan susuyor; karar senin. Öldürürsen askeri, hazinesi ve iddiası biter; ama kan elinde kalır. Bağışlarsan itibarın artar; ama yaşayan kardeş yaşayan bir iddiadır.`),
      h(
        "div",
        { class: "secenekler" },
        secenek("oldur", "Boğdur", `Yay kirişiyle, kan dökmeden. ${ganimet ? `${ganimet} sana kalır.` : "Elinde kalan bir şeyi yok; sana yalnız iddiasının bitmesi kalır."}`, [...mes(ong.oldur.mesruiyet, "kotu"), r(`Öbür kardeşler kin bağlar (+${ong.oldur.kardesKini})`, "kotu"), r("Herkes kardeş kanını hatırlar", "kotu"), fetva ? r("Ulema fetva verir: tepki yarıya iner", "iyi") : r(`Fetva yok (ulema ${ong.fetvaEsigi} olmalı)`, "notr")], "secenek-kan", ong.oldur.etiket),
        secenek("hapset", "Zindana kapat", "Hayatta kalır, elinde tutsak olur. Her mevsim kaçmayı dener; rakiplerin onu kaçırmak için tertip kurabilir.", [...mes(ong.hapset.mesruiyet, "iyi"), r("Kaçabilir", "kotu"), r("Yaşadıkça zafer yok", "kotu")], "", ong.hapset.etiket),
        secenek("saliver", "Salıver", "Elini öpüp gider; bir saraya sığınır. Merhametin dillere düşer, ama o bunu unutmaz.", [...mes(ong.saliver.mesruiyet, "iyi"), r(`Sana kin bağlar (${ong.saliver.kin})`, "kotu"), r("Geri dönebilir", "kotu")], "", ong.saliver.etiket),
      ),
      h("p", { class: "dipnot" }, `Kazanmak için 1413 yazında hayatta kalan tek şehzade olmalısın: zindandaki ya da sürgündeki kardeş hâlâ hayattadır. Tarihte 1413'te hayatta kalan tek kardeş ${veri.sehzade[tarih.hayatta[0]].ad} oldu.`),
    ],
    dugmeler: [yardimDugmesi(U), h("button", { class: "dugme dugme-ikincil", type: "button", onclick: sakla }, simge("harita"), "Önce haritaya bak")],
  });
}

/** Kin sayısını söze çevirir: eksi kin dostluktur, eşik üstü düşmanlıktır. */
export function kinMetni(ad, kin, esik) {
  const n = Math.round(kin);
  if (n <= -5) return `${ad} sana dostça bakıyor (kin yok).`;
  if (n < 10) return `${ad} sana kin beslemiyor.`;
  if (n < esik) return `${ad} sana kırgın (kin ${n}; ${esik} olunca seni hedef alır).`;
  return `${ad} sana kin bağlamış (kin ${n}): ahit kabul etmez, seni öncelikli hedef sayar.`;
}

/** Rakipten gelen ahit teklifi (Kırşehir dâhil). */
export function ahitPenceresi(P, U, bekleyen, sec, sakla) {
  const { veri, M } = U;
  const d = U.durum();
  const kimden = veri.sehzade[bekleyen.kimden].ad;
  const kirsehir = bekleyen.olay === "kirsehir_ittifaki";
  const olay = kirsehir ? veri.olay.kirsehir_ittifaki : null;
  const yil = M.AHIT_SURESI / 4;
  P.ac({
    sinif: "pencere-kart",
    kapatilabilir: false,
    ustBilgi: h("div", { class: "kart-tema" }, simge("zincir"), "Ahit teklifi", " ", kirsehir ? tarihRozeti("tarihte_olan", Boolean(olay.celiski)) : null),
    baslik: kirsehir ? "Kırşehir'de anlaşma" : `${kimden} elçi gönderdi`,
    govde: [
      h(
        "p",
        { class: "kart-metin" },
        kirsehir
          ? `${kimden} ile ortak düşmanınız Emir Süleyman'a karşı el sıkışma vakti. Anlaşmaya göre Musa Rumeli'ye geçip ağabeyini oradan sıkıştıracak, Anadolu Mehmed'e kalacak. ${olay.ozet}`
          : `${kimden} seninle ${M.AHIT_ADI[bekleyen.tur].toLocaleLowerCase("tr")} bağlamak istiyor. Ahit ${yil} yıl sürer. Kabul edersen o süre içinde birbirinize saldırmazsınız${bekleyen.tur === "ittifak" ? ", kuvvetleriniz birbirinin yardımına koşar" : ""}; ahdi çiğneyen hanedan ve ulema önünde ağır bedel öder.`,
      ),
      h(
        "div",
        { class: "secenekler" },
        h("button", { class: "secenek", type: "button", "data-secenek": "kabul", "data-odak": "", onclick: () => sec("kabul") }, h("span", { class: "secenek-ust" }, h("span", { class: "secenek-metin" }, "Kabul et"), kirsehir ? tarihRozeti("tarihte_olan", false) : null), h("span", { class: "rozetler" }, h("span", { class: "rozet rozet-iyi" }, `${yil} yıl ${bekleyen.tur === "ittifak" ? "ittifak" : "saldırmazlık"}`), h("span", { class: "rozet rozet-kotu" }, `Bozarsan: Hanedan ${isaretli(M.AHIT_BOZMA.hanedan)}, Ulema ${isaretli(M.AHIT_BOZMA.ulema)}, kin`))),
        h("button", { class: "secenek", type: "button", "data-secenek": "ret", onclick: () => sec("ret") }, h("span", { class: "secenek-ust" }, h("span", { class: "secenek-metin" }, "Reddet"), kirsehir ? tarihRozeti("alternatif", false) : null), h("span", { class: "rozetler" }, h("span", { class: "rozet rozet-kotu" }, `${kimden}: sana kin ${isaretli(M.AHIT_RET_KINI)}`))),
      ),
      kirsehir ? h("details", { class: "kaynak-notu" }, h("summary", {}, "Kaynak ve tarih notu"), h("p", {}, olay.not ?? ""), kaynakListesi(veri, olay.kaynak)) : null,
      h("p", { class: "dipnot" }, kinMetni(kimden, d.sehzadeler[bekleyen.kimden].kin[d.oyuncu] ?? 0, M.KIN_ESIGI)),
    ],
    dugmeler: [yardimDugmesi(U), h("button", { class: "dugme dugme-ikincil", type: "button", onclick: sakla }, simge("harita"), "Önce haritaya bak")],
  });
}

const TAHMIN_ADI = { meydan: "Meydan muharebesi", garnizon: "Garnizona karşı", yerel: "Yerel kuvvetlere karşı", yardim: "Kuşatmayı yarma", huruc: "Huruç" };

/** Sefer tahmini: iki tarafın güç dökümü ve beklenen sonuç. Onaylanırsa `onayla()` çağrılır. */
export function seferPenceresi(P, U, eylem, onayla) {
  const { veri, M } = U;
  const d = U.durum();
  const p = d.oyuncu;
  const t = M.seferTahmini(d, veri, p, eylem.hedef);
  const hedef = M.seferHedefleri(d, veri, p).find((x) => x.bolge === eylem.hedef);
  const il = veri.bolge[eylem.hedef];
  const oran = t.oran;
  const hukum = oran >= 1.6 ? ["Ezici üstünlük", "iyi"] : oran >= 1.15 ? ["Üstünsün", "iyi"] : oran >= 0.9 ? ["Başa baş: zar belirler", "notr"] : oran >= 0.65 ? ["Zayıfsın", "kotu"] : ["Bu sefer felaket olur", "kotu"];
  const notlar = [];
  if (hedef?.ahit) notlar.push(h("li", { class: "kotu" }, "Bu il ahitli kardeşinin: sefer ahdi bozar (Hanedan −8, Ulema −5, ağır kin)."));
  if (hedef?.bogaz) notlar.push(h("li", {}, `${hedef.bogaz} aşılacak: karşı yakada ikmal zorlaşır.`));
  if (t.kusatmaGerekir) notlar.push(h("li", {}, `Meydanı kazansan da surlar (düzey ${d.bolgeler[eylem.hedef].kale}) hemen düşmez: kuşatma mevsimler sürer, hücum hızlandırır ama kan ister.`));
  if (t.cozulme) notlar.push(h("li", { class: t.cozulme.kimden === p ? "kotu" : "iyi" }, `Çözülme: ${veri.sehzade[t.cozulme.kimden].ad} ordusundan ${t.cozulme.giden} bölük dağılır, ${t.cozulme.gecen} bölüğü karşıya geçer (itibar farkı).`));
  if (M.turBilgisi(d.tur).mevsim === "Kış") notlar.push(h("li", { class: "kotu" }, "Kış seferi: saldıranın gücü düşer."));
  P.ac({
    sinif: "pencere-sefer",
    ustBilgi: h("div", { class: "kart-tema" }, simge("gazi"), TAHMIN_ADI[t.tip] ?? "Sefer"),
    baslik: `${il.ad} seferi`,
    govde: [
      h("div", { class: `hukum hukum-${hukum[1]}` }, h("b", {}, hukum[0]), ` · güç oranı ${sayi(Math.round(oran * 100) / 100)}`),
      h("div", { class: "iki-sutun" }, dokumTablosu("Senin gücün", { kalemler: t.kalemler.saldiri, toplam: t.saldiri }), dokumTablosu("Karşı güç", { kalemler: t.kalemler.savunma, toplam: t.savunma }, "", "kotu")),
      notlar.length ? h("ul", { class: "notlar" }, notlar) : null,
      h("p", { class: "dipnot" }, `Ordu ${U.M.yuruyusSuresi(U.durum(), U.veri, U.durum().oyuncu, "sefer", eylem.hedef)} gün sonra varır; muharebe o gün olur. Tahmin bugünün gücüne göredir: o güne dek değişebilir, muharebede küçük bir talih payı da vardır. Emri yolda geri alabilirsin; ordu mevsimde bir kez emir alır.`),
    ],
    dugmeler: [h("button", { class: "dugme dugme-ikincil", type: "button", onclick: () => P.kapat() }, "Vazgeç"), h("button", { class: "dugme dugme-ana", type: "button", "data-odak": "", "data-onay": "sefer", onclick: onayla }, simge("gazi"), eylem.metin)],
  });
}

const HABER_SIMGESI = {
  sefer: "gazi", meydan: "gazi", garnizon: "gazi", yerel: "gazi", hucum: "gazi", karsilama: "gazi", cozulme: "gazi", meydan_ihaneti: "gazi", akin: "gazi", capul: "ates",
  kusatma: "kusatma", kusatma_kalkti: "kusatma", il_dustu: "kale", baskent: "kale", teslim: "kale", intikal: "ordu",
  kardes_kani: "kan", infaz: "kan", esir: "zincir", hapis: "zincir", saliver: "zincir", saliverme: "zincir", kacis: "zincir", iade: "zincir",
  dunya: "zaman", yil_sonu: "defter", son: "hanedan", baslangic: "hanedan", emanet: "zincir",
  saf_degisimi: "kardes", lutuf: "akce", vergi: "akce", ulufe: "akce", imar: "cami", divan: "divan", ilan: "hanedan", ata: "saray", atama: "saray", siyaset: "siyaset",
  tertip: "tertip", tertip_sonuc: "tertip", tertip_hazir: "tertip", tertip_acik: "tertip", tedbir: "tertip",
  ahit: "zincir", ahit_ret: "zincir", ahit_bozuldu: "zincir", ahit_bitti: "zincir", ittifak: "gemi", evlilik: "gemi", elci: "gemi",
  isyan: "isyan", iddiaci: "isyan", hedef: "hedef", kart: "gunluk", siginma: "saray", surgun: "saray", asker: "asker", taraftar: "asker", ucretli: "asker", ucretli_bitti: "asker", durus: "ordu",
};

/** Tek bir günlük satırı (haberler penceresi ve günlük sekmesi ortak kullanır). */
export function gunlukSatiri(U, g) {
  const { veri } = U;
  const renk = g.kim && veri.sehzade[g.kim] ? veri.sehzade[g.kim].renk : null;
  return h(
    "li",
    { class: ["haber", `haber-${g.tip}`, g.kim === U.durum().oyuncu ? "haber-benim" : ""], "data-tip": g.tip, title: Number.isInteger(g.g) ? tarihYaz(g.g) : null },
    h("span", { class: "haber-simge", style: renk ? { color: renk } : null }, simge(HABER_SIMGESI[g.tip] ?? "gunluk")),
    h("span", { class: "haber-metin" }, g.metin, " ", tarihRozeti(g.etiket, g.celiski)),
  );
}

/** Mevsim sonu haberleri: biten mevsimde olup bitenler. */
const BUYUK_HABER = new Set(["dunya", "kardes_kani", "infaz", "esir", "baskent", "iddiaci", "son", "emanet"]);
const KUCUK_IS = new Set(["asker", "ucretli", "taraftar", "vergi", "lutuf", "elci", "imar", "divan", "siyaset", "atama", "ata", "intikal", "tedbir", "hedef", "tertip", "soz"]);

export function haberlerPenceresi(P, U, kayitlar, baslik, kapaninca, ekGovde = null) {
  const d = U.durum();
  const onemli = kayitlar.filter((g) => !g.gizli || g.kim === d.oyuncu).filter((g) => !["durus", "bekle"].includes(g.tip));
  const yil = onemli.find((g) => g.tip === "yil_sonu");
  // Önce seni ilgilendirenler: sana yapılanlar, senin yaptıkların, dünya olayları ve kardeş kanı; gerisi katlanır.
  const benim = (g) => g.hedef === d.oyuncu || BUYUK_HABER.has(g.tip) || (g.kim === d.oyuncu && !KUCUK_IS.has(g.tip)) || (g.veri?.bolge && d.gunluk.length && (g.tip === "il_dustu" || g.tip === "kusatma") && g.hedef === d.oyuncu);
  const ust = onemli.filter((g) => g.tip !== "yil_sonu" && benim(g));
  const alt = onemli.filter((g) => g.tip !== "yil_sonu" && !benim(g));
  P.ac({
    sinif: "pencere-haber",
    kapaninca,
    ustBilgi: h("div", { class: "kart-tema" }, simge("gunluk"), "Ulaklar ve casuslar bildiriyor"),
    baslik,
    govde: [
      ekGovde,
      ust.length ? h("ul", { class: "haberler haberler-ust" }, ust.map((g) => gunlukSatiri(U, g))) : h("p", { class: "dipnot" }, "Bu mevsim seni doğrudan ilgilendiren bir haber gelmedi."),
      alt.length ? h("details", { class: "haber-gerisi", open: ust.length < 3 ? true : null }, h("summary", {}, `Öbür saraylardan ${alt.length} haber`), h("ul", { class: "haberler" }, alt.map((g) => gunlukSatiri(U, g)))) : null,
      yil ? yilTablosu(U, yil) : null,
    ],
    dugmeler: [h("button", { class: "dugme dugme-ana", type: "button", "data-odak": "", "data-onay": "haber", onclick: () => P.kapat() }, "Devam", simge("ileri"))],
  });
}

/** Yıl sonu tablosu: dört kardeşin o yaz sonundaki hâli. */
export function yilTablosu(U, kayit) {
  const { veri, M } = U;
  const t = kayit.veri.tablo;
  const DURUM = { hukumdar: "hükümdar", surgun: "sürgün", tutsak: "tutsak", olu: "öldü" };
  return h(
    "div",
    { class: "yil-tablosu" },
    h("div", { class: "dokum-baslik" }, `${kayit.veri.yil} yazı sonunda kardeşler`),
    h(
      "table",
      {},
      h("thead", {}, h("tr", {}, ["Şehzade", "Hâl", "İl", "Asker", "Akçe", ...M.MESRUIYET.map((m) => M.MESRUIYET_ADI[m])].map((x) => h("th", {}, x)))),
      h(
        "tbody",
        {},
        veri.sehzadeSirasi.map((p) => {
          const x = t[p];
          return h("tr", { class: x.durum === "olu" ? "olu" : "" }, h("td", {}, h("span", { class: "nokta", style: { background: veri.sehzade[p].renk } }), veri.sehzade[p].ad), h("td", {}, DURUM[x.durum]), ...(x.durum === "olu" ? [h("td", { colspan: "7" }, "")] : [h("td", { class: "sag" }, x.il), h("td", { class: "sag" }, x.asker), h("td", { class: "sag" }, x.akce), ...M.MESRUIYET.map((m) => h("td", { class: "sag" }, Math.round(x.mesruiyet[m])))]));
        }),
      ),
    ),
  );
}

const SONUC_BASLIGI = { zafer: "Taht senin", olum: "Yolun sonu", yenilgi: "Yolun sonu", fetret: "Fetret sürüyor" };

/** Oyun sonu: sonuç, tarihten sapmalar, istatistikler. */
/** Oyuncu öldüyse: kim, ne zaman, nasıl; ondan önce nasıl ele geçti. */
function sonucAyrintisi(U) {
  const d = U.durum();
  const p = d.oyuncu;
  if (d.sonuc.durum !== "olum") return null;
  const olum = d.gunluk.findLast((g) => g.hedef === p && ["kardes_kani", "infaz", "tertip_sonuc"].includes(g.tip));
  const esir = d.gunluk.findLast((g) => g.tip === "esir" && (g.hedef === p || g.veri?.esir === p));
  const satirlar = [esir && esir !== olum ? `${esir.zaman ?? U.M.turAdi(esir.t)}: ${esir.metin}` : null, olum ? `${U.M.turAdi(olum.t)}: ${olum.metin}` : null].filter(Boolean);
  return satirlar.length ? h("ul", { class: "notlar sonuc-ayrinti" }, satirlar.map((x) => h("li", {}, x))) : null;
}

export function sonucPenceresi(P, U, { yeniOyun, gunlugeBak, ekGovde = null, sapmaGovde = null, ekDugmeler = [] }) {
  const { veri, M } = U;
  const d = U.durum();
  const sonuc = d.sonuc;
  const son = d.gunluk.at(-1);
  const sapmalar = M.tarihtenSapma(d, veri);
  const ist = d.istatistik;
  const ad = veri.sehzade[d.oyuncu].ad;
  P.ac({
    sinif: `pencere-sonuc pencere-sonuc-${sonuc.durum}`,
    kapatilabilir: false,
    ustBilgi: h("div", { class: "kart-tema" }, simge("hanedan"), `${ad} · ${M.turAdi(Math.min(sonuc.tur, 43))}`),
    baslik: SONUC_BASLIGI[sonuc.durum],
    govde: [
      h("p", { class: "kart-metin" }, son.metin),
      sonucAyrintisi(U),
      ekGovde,
      h("div", { class: "sayaclar" }, [["Muharebe", ist.muharebe], ["Kuşatma", ist.kusatma], ["Saf değiştiren", ist.saf], ["Tertip", ist.tertip], ["İsyan", ist.isyan], ["Kardeş kanı", d.sehzadeler[d.oyuncu].kan], ["Görülen olay", d.gorulenKartlar.length]].map(([k, v]) => h("div", { class: "sayac" }, h("b", {}, v), h("span", {}, k)))),
      h("h3", {}, "Tarihte öyle olmamıştı"),
      sapmaGovde,
      sapmalar.length
        ? h("ul", { class: "sapmalar" }, sapmalar.map((x) => h("li", {}, x.metin)))
        : h("p", { class: "dipnot" }, "Bu oyun, ana hatlarıyla tarihin izinden gitti."),
      h("p", { class: "dipnot" }, `Tarihte 1413 yazında hayatta kalan tek kardeş ${veri.sehzade[M.tarihiSonuc(d, veri).tarihiKazanan].ad} oldu (Çamurlu, 5 Temmuz 1413).`),
      donemSonuPaneli({ veri, ozet: M.donemSonu(d, veri) }),
    ],
    dugmeler: [...ekDugmeler, h("button", { class: "dugme dugme-ikincil", type: "button", onclick: gunlugeBak }, simge("gunluk"), "Günlüğü oku"), h("button", { class: "dugme dugme-ana", type: "button", "data-odak": "", onclick: yeniOyun }, "Yeni oyun")],
  });
}

/** Aktör kartı: profil, beceriler, özellikler ve sadakat dökümü. */
export function aktorPenceresi(P, U, id, eylemler, { sesKodu = "durum", sozNotu = null, sozTaslagi = "" } = {}) {
  const { veri, M } = U;
  const d = U.durum();
  const p = d.oyuncu;
  const a = veri.aktor[id];
  const k = d.aktorler[id];
  const dokum = M.sadakatDokumu(d, veri, id, p);
  const taraf = k.taraf ? veri.sehzade[k.taraf] : null;
  const tarih = a.tarihRef ? (veri.kisi[a.tarihRef] ?? veri.guc[a.tarihRef]) : null;
  // Karakterin sesi ve hafızası aynı olgu kartından gelir: motorun bağlılık dökümü ve günlükteki ortak geçmiş.
  const sesIstegi = k.hayatta ? M.sesIstegi(d, veri, id, sesKodu) : null;
  const hafiza = sesIstegi?.olgular.hafiza ?? [];
  P.ac({
    sinif: "pencere-aktor",
    ustBilgi: h("div", { class: "kart-tema" }, simge(a.tur === "disguc" ? "gemi" : "saray"), M.AKTOR_TUR_ADI[a.tur], a.bolge ? ` · ${veri.bolge[a.bolge].kisa}` : "", k.makam && veri.makam[k.makam].ad !== M.AKTOR_TUR_ADI[a.tur] ? ` · ${veri.makam[k.makam].ad}` : ""),
    baslik: a.ad,
    govde: [
      !k.hayatta ? h("p", { class: "hukum hukum-kotu" }, "Artık hayatta değil.") : null,
      h("p", { class: "aktor-taraf" }, taraf ? [h("span", { class: "nokta", style: { background: taraf.renk } }), `${taraf.ad} safında`] : "Kimsenin safında değil", ` · sana bağlılığı ${Math.round(k.sadakat[p])} (hedef ${Math.round(dokum.toplam)})`),
      sesIstegi ? canliMetin(U, sesIstegi, { otomatik: sesKodu !== "durum", konusan: a.ad }) : null,
      a.profil
        ? h("dl", { class: "profil" }, h("dt", {}, "Çıkarı"), h("dd", {}, a.profil.cikar), h("dt", {}, "Korkusu"), h("dd", {}, a.profil.korku), h("dt", {}, "Hırsı"), h("dd", {}, a.profil.hirs), h("dt", {}, "Hafızası"), h("dd", { "data-is": "hafiza" }, hafiza.length ? h("ul", { class: "hafiza" }, hafiza.map((x) => h("li", {}, x))) : "Aranızda henüz anılacak bir şey geçmedi."))
        : null,
      h("div", { class: "beceriler" }, Object.entries(a.beceri ?? {}).map(([b, n]) => h("span", { class: "beceri" }, M.BECERI_ADI[b], " ", h("b", {}, n)))),
      h("div", { class: "ozellikler" }, (a.ozellikler ?? []).map((o) => h("span", { class: "ozellik", title: veri.ozellik[o]?.aciklama ?? "" }, veri.ozellik[o]?.ad ?? o))),
      dokumTablosu("Sana bağlılığı neden böyle?", dokum),
      k.hayatta && !d.sonuc ? sozBolumu(P, U, id, { not: sozNotu, taslak: sozTaslagi }) : null,
      h("p", { class: "dipnot" }, `Bağlılık her mevsim hedefe doğru en çok ${M.ESIK.adim} puan kayar. ${M.ESIK.katil} ve üstündeyse saf tutar; başka bir kardeşe bağlıyken sana geçmesi için en az ${M.ESIK.gecis} ve belirgin bir fark gerekir; ${M.ESIK.birak} altına düşerse efendisini bırakır.`),
      tarih ? h("details", { class: "kaynak-notu" }, h("summary", {}, "Tarihte kimdi?"), kisiPaneli({ veri, not: M.kisiNotu(veri, id) }), h("p", {}, [tarih.rol, tarih.merkez ? `Merkez: ${tarih.merkez}` : null, tarih.not].filter(Boolean).join(" ")), tarih.celiski ? h("p", {}, tarihRozeti(null, true), " ", tarih.celiski.konu) : null, kaynakListesi(veri, tarih.kaynak ?? [])) : null,
    ],
    dugmeler: [...eylemler, h("button", { class: "dugme dugme-ikincil", type: "button", onclick: () => P.kapat() }, "Kapat")],
  });
}

/** Nasıl oynanır. */
export function yardimPenceresi(P, kapaninca = null) {
  const b = (baslik, ...p) => [h("h3", {}, baslik), ...p.map((x) => h("p", {}, x))];
  P.ac({
    sinif: "pencere-yardim",
    kapaninca,
    ustBilgi: h("div", { class: "kart-tema" }, simge("yardim"), "Kılavuz"),
    baslik: "Nasıl oynanır",
    govde: [
      ...b("Amaç", "Yıl 1402. Yıldırım Bayezid Ankara'da Timur'a yenildi; dört oğlu taht için karşı karşıya. Birini seç. 1413 yazı bittiğinde hayatta kalan tek şehzade sen olursan kazanırsın. Ölürsen kaybedersin. Kardeşlerinden biri bile hayattaysa (zindanda ya da sürgünde olsa da) fetret sürer: bu zafer sayılmaz."),
      ...b("Mevsim", "Oyun 44 mevsimdir (11 yıl). Divan eylemleri Divan Gücü harcar: her ayın 1'inde bir eylemlik güç birikir, en çok dört eylemlik birikir ve harcamadığın sonraki aya kalır. Çoğu karar bir eylemlik güç ister; hükümdarlık ilanı, iade isteği ve idam gibi ağır kararlar iki eylemlik ister (düğmede iki baklava görünür). Ordu mevsimde bir kez emir alır. Atama, siyaset ve ordu duruşu bedelsizdir. İşin bitince “Mevsimi bitir”e bas: kardeşlerin oynar, dünya döner, haberler gelir."),
      ...b("Haraç", "Hükümdarsan, sınırındaki Hristiyan komşudan (Bizans, Sırbistan, Eflak) haraç isteyebilirsin. Komşu ancak güçlüye boyun eğer: güç payın en az %30 olmalı, o komşuyla ahdin ya da evlilik bağın olmamalı. Haraç her mevsim hazinene girer ve gazileri sevindirir; komşu ise sana küser. Zayıflarsan, sınırını yitirirsen ya da toprağına akın edersen haraç kesilir. Haracı kendin de kaldırabilirsin: komşunun gönlü olur, gaziler gücenir. Tarihte Süleyman 1403'te Bizans'ın haracını kaldırdı; Musa 1411'de yeniden haraç istedi. Haracın tutarı ve şartları oyun soyutlamasıdır."),
      ...b("Aile ve rehine", "Saray sekmesinde hanen görünür: kaynaklarda adı geçen üyeler ve (rastgele olaylarla gelen) kurgu çocuklar. Doğum yılları ve annelerin adları kaynaklarda yoktur; oyunda da yoktur. Hükümdarsan bir hane üyesini komşuya rehin bırakabilirsin: komşunun gönlü olur, ahit daha kolay bağlanır; hanedan ise gücenir. Rehinesini tutan komşudan haraç isteyemezsin; ona akın edersen, elindeki erkek rehineyi taht adayı diye öne sürmekle tehdit eder. Komşunun bağlılığı 60'ı bulunca rehineyi geri isteyebilirsin. Ölürsen oğulların Bizans'a sığınır, rehineler oldukları yerde kalır. Tarihte Süleyman, kardeşleri Kasım ile Fatma'yı Bizans'a rehin bıraktı; Bizans 1411-1412'de Süleyman'ın oğlu Orhan'ı taht adayı olarak öne sürdü. Rehinenin sayıları oyun soyutlamasıdır."),
      ...b("Entrika", "Tertip sekmesinde yedi tür iş kurabilirsin: casusluk, suikast, bey ayartma, isyan kışkırtma, hizip desteği, iftira ve tutsak kaçırma. Her birinin akçe ve Divan Gücü bedeli, bekleme süresi, başarı ve ifşa olasılığı aynı sekmedeki çizelgede yazar. Tertip hemen sonuç vermez: mevsim mevsim olgunlaşır, o sırada açığa çıkabilir. Açığa çıkarsa meşruiyetin düşer, kardeşin sana kin bağlar. Casusluk ve hizip desteği olgunlaşınca kendiliğinden sonuçlanır. Casus tutarsa bir yıl boyunca rakibin hazinesini, ordusunu ve tertiplerini görürsün. Hizip desteği tutarsa rakibin o hizbi ondan soğur ve hemen yeni bir talepte bulunabilir. Bu mekanikler oyun soyutlamasıdır; belirli bir tarih kaydına dayanmaz."),
      ...b("Hizipler", "Dört meşruiyet çubuğunun her biri bir hizbin memnuniyetidir: hanedan ve kapı halkı, ulema, gaziler, halk. Çubuk 60 ve üstündeyse hizip sadık, 35'in altındaysa huzursuzdur. Hizipler zaman zaman bir talepte bulunur: boş makama adam atamanı, vakıf kurmanı, akına çıkmanı, divan toplamanı ister. Talep altı ay açık kalır; o işi yaparsan hizbin çubuğu yükselir, süre dolarsa düşer. Hoşnutsuz hizip daha sık ister. Hizipler ve talepler oyun soyutlamasıdır; tarih iddiası değildir."),
      ...b("Olaylar ve etkenler", "Mevsim başındaki kartların yanında, yıl içinde beklenmedik günlerde olaylar çıkar: bereketli hasat, kurak yaz, yol kesen eşkıya gibi. Bunlar tarih iddiası değil, oyunun kurgusudur ve kardeşlerinin başına da gelir. Bazı seçimler bir etken bırakır: geliri, ordunun bakımını, muharebe gücünü ya da Divan Gücü birikimini belli bir süre değiştirir. Yürürlükteki etkenleri ve kalan günlerini Divan sekmesinde görürsün."),
      ...b("Zaman Çarkı", "Haritanın altındaki şerit günü gösterir. “Akan zaman”da saati başlatırsın (Boşluk), 1-5 ile hızını seçersin; mevsimin son günü geçince mevsim kendiliğinden kapanır. Karar isteyen bir olay çıkınca saat durur. “Tur tur”da saat kendiliğinden akmaz: mevsimi sen bitirirsin. İki biçim arasında istediğin an geçebilirsin; kurallar aynıdır. Kuşatmalar gün gün ilerler ve kale, surları tükendiği gün düşer; gelir ve gider her ayın 1'inde, mevsimlik tutarın üçte biri olarak işlenir. Ordu emri hemen sonuçlanmaz: komşu ile yürüyüş 10, boğaz geçişi 20 gün sürer, kış yolu yarı yarıya uzatır; ordu varış gününe dek eski yerinde sayılır ve emri yolda geri alabilirsin. Kardeşlerin her biri mevsim içinde kendi gününde oynar; üstüne ordu yürürse haberi gelir ve saat durur, karşılık verecek vaktin olur. Sadakat, meşruiyet ve il işleri mevsim kapanırken görülür."),
      ...b("Dört meşruiyet", "Hanedan (saray ve kullar), ulema, gaziler ve halk. Her biri ayrı bir çubuktur ve neredeyse her karar birini doldururken ötekini yakar: vakıf ulemayı ve halkı sevindirir, gaziyi soğutur; akın gaziyi coşturur, komşuyu düşman eder; Hristiyan güçle ahit hazineyi ve sınırı rahatlatır, gaziyi küstürür. Çubukların üstüne gelirsen son değişimlerin nedenini görürsün."),
      ...b("Sadakat", "Beyler, vezirler, ulema, tüccarlar ve komşu güçler her mevsim sana ve kardeşlerine bağlılığını yeniden tartar: meşruiyetine, gücüne, hazinene, ihsanına, hatıra ve kine bakar. Bağlılığı düşen bey safını değiştirir; uç beyi ilini de götürür. Komşu güçler zayıfı kollar, beyler güçlüye yanaşır. “Saray” sekmesinde herkesin hesabını kalem kalem görebilirsin."),
      ...b("Savaş", "Ordun tek parçadır ve mevsimde bir kez yürür. Sefere çıkmadan önce tahmin penceresi iki tarafın gücünü kalem kalem gösterir. Surlu iller kuşatma ister. İki kardeş meydanda karşılaşınca itibarı düşük olanın askeri çözülüp karşıya geçebilir: savaşı çoğu zaman kılıç değil meşruiyet kazanır. Boğazları geçmek için Gelibolu ya da gemili bir dost gerekir."),
      ...b("Hazine ve ücretli asker", "Toprağın besleyebileceği ordunun bir tavanı vardır. Hazinede akçe biriktiyse Divan sekmesinden ücretli asker tutabilirsin: tavanın üstünde durur, ama ulufesi ağırdır, her yeni bölük öncekinden pahalıdır, sözleşmesi bir yıl sonra biter ve ulufe çıkmadığı mevsim hepsi dağılır. Gaziler akçeyle tutulan askeri sevmez. Bu düzen oyun soyutlamasıdır; tarih iddiası değildir."),
      ...b("Kardeş kanı", "Kardeşini ele geçirirsen üç yol var: öldür, hapset, salıver. Öldürmek rakibi bitirir ama hanedan, halk ve ulema önünde bedeli ağırdır ve herkes bunu hatırlar. Bağışlamak itibar kazandırır; ama kaçan ya da salıverilen kardeş kin bağlar ve geri döner."),
      ...b("Olay kartları", "Her mevsim önüne olaylar gelir. Her kartta ve her seçenekte bir etiket vardır: “tarihte olan” belgeli olayı ya da tarihteki tercihi, “alternatif” belgesiz ya da tarihte olmamış yolu gösterir. Kaynaklar birbirini tutmuyorsa “kaynaklar çelişiyor” yazar; ayrıntı kartın altındaki kaynak notundadır."),
      ...b("Tarihî ve alternatif kip", "Tarihî kipte dünya olayları (Bayezid'in ölümü, Timur'un çekilişi, Kırşehir anlaşması...) tarihteki mevsiminde yaşanır ve rakiplerin tarihteki ana hattı izler. Alternatif kipte bu olaylar kayabilir ya da hiç olmayabilir; Düzmece Mustafa erken çıkabilir. İki kipte de senin kararların serbesttir; oyun sonunda tarihten nerede ayrıldığın dökülür."),
      ...b("Söz", "Bir kişinin penceresinde ona kendi sözlerinle yazabilirsin. Kâtip yazıdan akçe, makam, sefer ya da aman vaadini çıkarır; sen onaylamadan hiçbir şey olmaz. Söz verildiği an hatır kazandırır. Vadesinde tutmazsan ihanet sayılır: o kişi bunu unutmaz, haber öbür kapılara da yayılır ve sonraki sözlerinin ağırlığı düşer."),
      ...b("Anlatıcı ve vakayiname", "Karakterlerin sözlerini, her yılın sonunda yazılan vakayiname bölümünü ve oyun sonundaki “tarihte öyle olmamıştı” anlatısını bir yapay zekâ kalemi yazabilir. Bu kalem yalnız anlatır: kuralları, sayıları ve sonuçları oyun belirler; yazdığı her şey denetlenir, uymayan yazı atılır. Anlatıcı kapalıysa ya da ulaşılamıyorsa oyun kendi hazır metinleriyle eksiksiz sürer. Menüden kapatabilirsin."),
      ...b("Kayıt", "Oyun her mevsim sonunda kendiliğinden kaydedilir. Menüden iki ayrı yuvaya elle kaydedebilir, kaydı dosya olarak indirip başka cihazda yükleyebilirsin."),
    ],
    dugmeler: [h("button", { class: "dugme dugme-ana", type: "button", "data-odak": "", onclick: () => P.kapat() }, "Anladım")],
  });
}

/** Kaynakça: tarih verisinin dayandığı bütün kaynaklar. */
export function kaynaklarPenceresi(P, U) {
  const { veri } = U;
  const TUR = { ansiklopedi: "Ansiklopedi", "ansiklopedi-ikincil": "Ansiklopedi (ikincil)", makale: "Akademik makale", monografi: "Monografi" };
  const liste = Object.entries(veri.kaynak).filter(([, k]) => k.tur !== "kurgu").sort((x, y) => x[1].kunye.localeCompare(y[1].kunye, "tr"));
  P.ac({
    sinif: "pencere-yardim",
    ustBilgi: h("div", { class: "kart-tema" }, simge("ulema"), `${liste.length} kaynak`),
    baslik: "Kaynakça",
    govde: [
      h("p", {}, "Oyundaki kişi, tarih ve olay bilgileri aşağıdaki kaynaklara dayanır. Her olay kartının altında o kartın kendi kaynak notu vardır. Kaynakların çeliştiği yerde tek bir anlatı kesinmiş gibi yazılmamış, çelişki belirtilmiştir. İl sınırları, gelirler ve bağlılık sayıları ise oyun soyutlamasıdır; tarih iddiası değildir."),
      h("ul", { class: "kaynaklar kaynaklar-tam" }, liste.map(([, k]) => h("li", {}, k.url ? h("a", { href: k.url, target: "_blank", rel: "noopener noreferrer" }, k.kunye) : k.kunye, k.tur && TUR[k.tur] ? h("span", { class: "kaynak-tur" }, ` · ${TUR[k.tur]}`) : null))),
    ],
    dugmeler: [h("button", { class: "dugme dugme-ana", type: "button", "data-odak": "", onclick: () => P.kapat() }, "Kapat")],
  });
}

export { bosalt };
