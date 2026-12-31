import { haracGeliri } from "./diplomasi.js";
import { ileti, kalemAdi } from "./ileti.js";
import { etkenCarpani } from "./olay.js";
import { tumAsker, ulkeBuyuklugu, gucPayi, gunlugeYaz, hamGelir, ittifakli, makamBecerisi, mesruiyetEkle, ozellikVar, siyasetCarpani, yasayanlar } from "./durum.js";

/** Ekonominin sabitleri tek yerde durur; denge ayarı buradan yapılır. */
export const EKONOMI = {
  pay: 0.75, // illerin ham gelirinden hazineye mevsimlik giren pay
  halkTaban: 0.55, // halk meşruiyeti 0 iken tahsilat oranı (100'de 1.05)
  vezir: 0.03, // vezirin her yönetim puanı
  ticaret: 2, // her tüccar loncası ya da ahitli denizci cumhuriyet
  genislik: 0.04, // üçten sonraki her il (pay toplamı) tahsilatı bu oranda seyreltir (uzak ilin vergisi yolda erir)
  bakim: 0.12, // bölük başına mevsimlik ulufe
  surgunBakim: 0.08,
  yayilma: 0.05, // dörtten sonraki her il için garnizon yükü
  harclik: 2, // sürgün şehzadeye ev sahibinin verdiği
  firar: 0.1, // ulufe ödenmezse dağılan ordu oranı
  dengeEsigi: 0.8, // güç payı (1/yaşayan sayısı) x bu oranın altına düşen şehzade "zayıf" sayılır
  dengeAkce: 1.5, // zayıfı tutan her dost güçten mevsimlik yardım
  dengeEnCok: 3,
};

/**
 * ÜCRETLİ ASKER (oyun soyutlaması; tarih iddiası değildir): akçeyle tutulan, ordu tavanının üstünde duran bölükler.
 * Biriken hazinenin harcanacağı yerdir, bedava güç değildir: her tutuşta bedel artar, zenginden daha çok istenir,
 * ulufesi olağan askerin `bakim / EKONOMI.bakim` katıdır, ulufe ödenemediği mevsim hepsi dağılır ve bir yıllığına
 * tutulurlar: ilk bölüğün tutulduğu mevsimden `sure` mevsim sonra sözleşme biter, hepsi dağılır.
 */
export const UCRETLI = {
  boluk: 4, // bir divan eylemiyle tutulan bölük
  birim: 3, // bölük başına taban bedel (asker yazmanın iki katı)
  artis: 0.5, // elde tutulan her `boluk` bölük, yeni tutuşun taban bedelini bu oranda artırır
  gelirPayi: 0.3, // bedele mevsimlik gelirin bu oranı eklenir (zenginden daha çok istenir)
  enCok: 16, // aynı anda eldeki en çok ücretli bölük
  bakim: 0.36, // bölük başına mevsimlik ulufe
  sure: 4, // sözleşme süresi (mevsim): ilk tutuştan bu kadar mevsim sonra hepsi dağılır
  gazi: -1, // her tutuşta gazi meşruiyeti (akçeyle tutulan asker gazanın askerine denk sayılmaz)
};

/** Şehzadenin elindeki ücretli bölük sayısı (ordunun içindedir; ordu bu sayının altına inerse kalanın hepsi ücretlidir). */
export function ucretliSayisi(s) {
  if (!s.hayatta || s.durum !== "hukumdar") return 0;
  return Math.max(0, Math.min(s.ucretli ?? 0, Math.floor(s.asker)));
}

/** Yeni bir ücretli bölük grubunun bedeli: eldeki her grup bedeli artırır, gelir payı eklenir. */
export function ucretliBedeli(durum, veri, p, gelir = gelirToplami(durum, veri, p)) {
  const s = durum.sehzadeler[p];
  const grup = ucretliSayisi(s) / UCRETLI.boluk;
  return Math.round(UCRETLI.boluk * UCRETLI.birim * (1 + UCRETLI.artis * grup) + UCRETLI.gelirPayi * gelir);
}

/**
 * Denge desteği: dış güçler tek ve güçlü bir sultan istemez. Güç payı düşen şehzadeye, ahitli olduğu,
 * safında duran ya da onu misafir eden "zayıfı tutan" güçler (agirlik.guc < 0) akçe ve asker yollar.
 * Döndürdüğü sayı destek veren güç sayısıdır.
 */
export function dengeDestegi(durum, veri, p, pay = null) {
  const s = durum.sehzadeler[p];
  const n = yasayanlar(durum).length;
  if (!s.hayatta || s.durum === "tutsak" || n < 2) return 0;
  if ((pay ?? gucPayi(durum, veri, p)) >= (1 / n) * EKONOMI.dengeEsigi) return 0;
  let destek = 0;
  for (const id of veri.aktorSirasi) {
    const a = veri.aktor[id];
    if (a.tur !== "disguc" || a.agirlik.guc >= 0 || !durum.aktorler[id].hayatta) continue;
    if (ittifakli(durum, p, id) || durum.aktorler[id].taraf === p || (s.durum === "surgun" && s.saray === id)) destek += 1;
  }
  return Math.min(destek, EKONOMI.dengeEnCok);
}

const yuvarla = (x) => Math.round(x * 10) / 10 + 0;

/** Mevsimlik gelirin kalem kalem dökümü. Arayüz bunu aynen gösterir; ekonomi bunu aynen uygular. */
export function gelirDokumu(durum, veri, p) {
  const kalemler = [];
  return { toplam: gelirToplami(durum, veri, p, kalemler), kalemler };
}

// Only the UI requests itemized statements. Both paths use the same factors and rounding.
export function gelirToplami(durum, veri, p, kalemler = null, pay = null) {
  const s = durum.sehzadeler[p];
  if (!s.hayatta || s.durum === "tutsak") return 0;
  if (s.durum === "surgun") {
    const ev = durum.aktorler[s.saray];
    const harclik = EKONOMI.harclik + (ev?.hayatta ? ev.sadakat[p] / 25 : 0);
    kalemler?.push({ ...kalemAdi(veri.aktor[s.saray] ? ileti("d.ekonomi.harclik", { ev: veri.aktor[s.saray].ad }) : ileti("d.ekonomi.harclikEvSahibi")), deger: yuvarla(harclik) });
    const yardim = dengeDestegi(durum, veri, p, pay) * EKONOMI.dengeAkce;
    if (yardim) kalemler?.push({ ...kalemAdi(ileti("d.ekonomi.zayifiAyaktaTutanDostlarin")), deger: yardim });
    return yuvarla(harclik + yardim);
  }
  let gelir = hamGelir(durum, veri, p) * EKONOMI.pay;
  kalemler?.push({ ...kalemAdi(ileti("d.ekonomi.illerinVergisiBeyPayi")), deger: yuvarla(gelir) });
  const carp = (ad, c) => {
    if (Math.abs(c - 1) < 0.005) return;
    gelir *= c;
    kalemler?.push({ ...kalemAdi(ileti(ad)), carpan: Math.round(c * 100) / 100 });
  };
  carp("d.ekonomi.genisUlkedeTahsilatKaybi", 1 / (1 + EKONOMI.genislik * Math.max(0, ulkeBuyuklugu(durum, veri, p) - 3)));
  carp("d.ekonomi.halkinHosnutlugu", EKONOMI.halkTaban + s.mesruiyet.halk / 200);
  const vezir = makamBecerisi(durum, veri, p, "vezir");
  carp("d.ekonomi.vezirinIdaresi", 1 + EKONOMI.vezir * vezir);
  carp("d.ekonomi.siyasetler", siyasetCarpani(durum, veri, p, "gelir"));
  carp("d.ekonomi.etkenlerSureliOlayEtkileri", etkenCarpani(durum, veri, p, "gelir"));
  if (ozellikVar(veri, p, "zevke_duskun") && vezir < 7) carp("d.ekonomi.dirayetliVezirYokIsler", 0.9);
  let ticaret = 0;
  for (const id of veri.aktorSirasi) {
    const a = veri.aktor[id];
    const k = durum.aktorler[id];
    if (!k.hayatta) continue;
    if ((a.ticaret && ittifakli(durum, p, id)) || (a.tur === "tuccar" && k.taraf === p)) ticaret += EKONOMI.ticaret;
  }
  if (ticaret) kalemler?.push({ ...kalemAdi(ileti("d.ekonomi.ticaretTuccarlarAhitliDenizci")), deger: ticaret });
  const harac = haracGeliri(durum, veri, p);
  if (kalemler) for (const k of harac.kalemler) kalemler.push({ ...kalemAdi(ileti("d.ekonomi.harac", { guc: veri.aktor[k.guc].ad })), deger: k.deger });
  const yardim = dengeDestegi(durum, veri, p, pay) * EKONOMI.dengeAkce;
  if (yardim) kalemler?.push({ ...kalemAdi(ileti("d.ekonomi.zayifiAyaktaTutanDostlarin")), deger: yardim });
  return yuvarla(gelir + ticaret + harac.toplam + yardim);
}

/** Mevsimlik giderin dökümü. */
export function giderDokumu(durum, veri, p) {
  const kalemler = [];
  return { toplam: giderToplami(durum, veri, p, kalemler), kalemler };
}

export function giderToplami(durum, veri, p, kalemler = null) {
  const s = durum.sehzadeler[p];
  if (!s.hayatta || s.durum === "tutsak") return 0;
  const ucretli = ucretliSayisi(s);
  let gider = (tumAsker(s) - ucretli) * (s.durum === "surgun" ? EKONOMI.surgunBakim : EKONOMI.bakim);
  kalemler?.push({ ...kalemAdi(ileti("d.ekonomi.ordununUlufesiVeIasesi")), deger: yuvarla(gider) });
  if (ucretli) {
    gider += ucretli * UCRETLI.bakim;
    kalemler?.push({ ...kalemAdi(ileti("d.ekonomi.ucretliAskerinUlufesi")), deger: yuvarla(ucretli * UCRETLI.bakim) });
  }
  const carp = (ad, c) => {
    if (Math.abs(c - 1) < 0.005) return;
    gider *= c;
    kalemler?.push({ ...kalemAdi(ileti(ad)), carpan: Math.round(c * 100) / 100 });
  };
  carp("d.ekonomi.genisUlkeninGarnizonYuku", 1 + EKONOMI.yayilma * Math.max(0, ulkeBuyuklugu(durum, veri, p) - 4));
  carp("d.ekonomi.siyasetler", siyasetCarpani(durum, veri, p, "bakim"));
  carp("d.ekonomi.etkenlerSureliOlayEtkileri", etkenCarpani(durum, veri, p, "bakim"));
  return yuvarla(gider);
}

/** Mevsim sonu: gelir girer, ulufe çıkar. Ulufe ödenemezse ordunun bir kısmı dağılır. */
/**
 * Gelir ve gideri işler. `pay` mevsimlik tutarın ne kadarının işleneceğidir: günlük işleyişte her ay başında
 * üçte biri (1/3) işlenir. `hesap` yalnız mevsim kapanışında doğrudur: hazine mevsim içinde eksiye düşebilir
 * (borç), hesap mevsim kapanırken görülür: ulufe çıkmadıysa asker dağılır, ücretli sözleşmeleri dolar.
 */
export function ekonomiIsle(durum, veri, { pay = 1, hesap = true } = {}) {
  for (const p of Object.keys(durum.sehzadeler)) {
    const s = durum.sehzadeler[p];
    // Ücretli bölük sayısı ordudan büyük olamaz; toprağını yitiren (sürgün, tutsak, ölü) şehzadenin ücretlisi kalmaz.
    s.ucretli = ucretliSayisi(s);
    if (s.ucretli === 0) s.ucretliBitis = null;
    if (!s.hayatta || s.durum === "tutsak") continue;
    const gelir = gelirToplami(durum, veri, p);
    const gider = giderToplami(durum, veri, p);
    // Aylık pay küsuratlıdır: onda bire yuvarlamak her ay kayıp biriktirirdi, binde bire yuvarlanır.
    // `+ 0`: küçük bir eksi tutar yuvarlanınca -0 çıkabilir; durum düz JSON kalsın diye 0'a çevrilir.
    s.akce = Math.round((s.akce + (gelir - gider) * pay) * 1000) / 1000 + 0;
    if (hesap) s.akce = yuvarla(s.akce);
    if (hesap && s.akce < 0) {
      // Ulufe çıkmadı: parayla gelen parasız kalınca ilk giden olur. Ücretli yoksa ordunun bir kısmı dağılır.
      const ucretli = s.ucretli;
      const kacan = ucretli > 0 ? ucretli : Math.max(1, Math.round(s.asker * EKONOMI.firar));
      s.asker = Math.max(0, s.asker - kacan);
      s.ucretli = 0;
      s.ucretliBitis = null;
      s.akce = 0;
      mesruiyetEkle(durum, p, "gazi", -2, ileti("n.ulufe"));
      gunlugeYaz(durum, {
        tip: "ulufe",
        kim: p,
        veri: ucretli > 0 ? { kacan, ucretli: true } : { kacan },
        ...ileti(ucretli > 0 ? "g.ulufe.ucretli" : "g.ulufe", { kim: veri.sehzade[p].ad, n: kacan }),
      });
    }
    // Sözleşme: ücretliler bir yıllığına tutulur; süre dolunca hepsi dağılır (yeniden tutmak yeni bedel ister).
    if (hesap && s.ucretli > 0 && Number.isInteger(s.ucretliBitis) && durum.tur + 1 >= s.ucretliBitis) {
      const giden = s.ucretli;
      s.asker = Math.max(0, s.asker - giden);
      s.ucretli = 0;
      gunlugeYaz(durum, { tip: "ucretli_bitti", kim: p, veri: { giden }, ...ileti("g.ucretliBitti", { kim: veri.sehzade[p].ad, n: giden }) });
    }
    if (s.ucretli === 0) s.ucretliBitis = null;
  }
}
