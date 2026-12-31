import { aileBaslat } from "./aile.js";
import { ileti, iletiAc } from "./ileti.js";
import { olayTohumu, tohumdan, sinirla } from "./rng.js";
import { MESRUIYET } from "./veri.js";
import { turAdi } from "./takvim.js";
import { turBasiGunu } from "./cekirdek/mevsim-koprusu.js";

export const OYUN_KIMLIGI = "fetret";
export const DURUM_SURUMU = 2;
export const MODLAR = ["tarihi", "esnek", "alternatif"];

/**
 * TARİHİ AKIŞ: oyun başında seçilen kip. Kimlikler eski kayıtlarla uyum için korunur:
 * "tarihi" = Sıkı, "esnek" = Esnek, "alternatif" = Serbest. `agirlik` tarihî önyargının gücüdür (1, 0.75, 0):
 * rakiplerin tarihteki yönelimini, tarihte yaşanmış kartların çekiliş ağırlığını ve rakibin kart seçimini eğer.
 * `kayma`: dünya olaylarının tarihteki mevsiminden en çok kaç mevsim erken/geç gelebileceği.
 * `iptal`: bazı dünya olayları hiç yaşanmayabilir mi. `senaryo`: rakip Musa tarihteki yolu (Kırşehir, Candar,
 * Eflak) adım adım izler mi. `sabitOlum`: rakip şehzadeler tarihteki ölüm mevsimini aşamaz mı (oyunsonu.js). `kurguOlay`: yalnız Serbest kipe özgü, tarihte olmamış dünya olayları açık mı.
 */
export const AKIS = {
  tarihi: { ad: "Sıkı", kisa: "sıkı", agirlik: 1, kayma: [0, 0], iptal: false, senaryo: true, kurguOlay: false, sabitOlum: true },
  esnek: { ad: "Esnek", kisa: "esnek", agirlik: 0.75, kayma: [-1, 1], iptal: false, senaryo: false, kurguOlay: false },
  alternatif: { ad: "Serbest", kisa: "serbest", agirlik: 0, kayma: [-2, 3], iptal: true, senaryo: false, kurguOlay: true },
};

/** Oyunun Tarihi Akış ayarı. */
export function akis(durum) {
  return AKIS[durum.mod];
}

/** Yeni oyunun entrika kaydı (tertip.js okur): bekleme günleri ve casuslar, şehzade başına. */
export function entrikaBaslat(sehzadeler) {
  const bos = () => Object.fromEntries(sehzadeler.map((p) => [p, {}]));
  return { bekleme: bos(), casus: bos() };
}

export function klon(x) {
  return structuredClone(x);
}

/** Yeni oyun durumu üretir. Aynı (şehzade, mod, zorluk, tohum) her zaman aynı oyunu verir. */
export function yeniOyun(veri, { sehzade, mod = "tarihi", zorluk = "sehzade", tohum = "fetret", gozlemci = false, senaryo = null } = {}) {
  if (!veri.sehzade[sehzade]) throw new Error(`Bilinmeyen şehzade: ${sehzade}`);
  if (!MODLAR.includes(mod)) throw new Error(`Bilinmeyen mod: ${mod}`);
  if (!veri.zorluk[zorluk]) throw new Error(`Bilinmeyen zorluk: ${zorluk}`);
  // SENARYO: verilmişse kuralları uygulanır (izinli Tarihi Akış kipleri; zorluk seçici yoksa zorluk hep olağandır).
  // Verilmemişse (eski çağrılar) Tarihî Senaryo'nun başlangıcı kullanılır, kip ve zorluk serbesttir.
  const sen = senaryo ? veri.senaryo[senaryo] : null;
  if (senaryo && !sen) throw new Error(`Bilinmeyen senaryo: ${senaryo}`);
  if (sen && !sen.akislar.includes(mod)) throw new Error(`${sen.ad}: Tarihi Akış ${sen.akislar.join(", ")} olabilir`);
  if (sen && !sen.zorlukSecici) zorluk = "sehzade";
  const baslangic = (id) => sen?.sehzadeler[id].baslangic ?? veri.sehzade[id].baslangic;
  const durum = {
    oyun: OYUN_KIMLIGI,
    surum: DURUM_SURUMU,
    tohum: String(tohum),
    rng: tohumdan(tohum),
    mod,
    zorluk,
    oyuncu: sehzade,
    senaryo: sen?.id ?? "tarihi",
    // Gözlemci kipi (oyunsonu.js): koltuktaki şehzadeyi de rakip yapay zekâsı oynatır; oyun onun ölümüyle bitmez.
    gozlemci: Boolean(gozlemci),
    tur: 0,
    // Oyun günü (cekirdek/gun.js): mevsim 0, 1 Eylül 1402'de başlar. Motor gün gün ilerler; `tur` o günün mevsimidir.
    gun: turBasiGunu(0),
    sehzadeler: {},
    bolgeler: {},
    aktorler: {},
    kusatmalar: {},
    tertipler: [],
    tertipSayaci: 0,
    // Entrika (tertip.js): bekleme[p]["tür:hedef"] = kurulduğu gün; casus[p][rakip] = casusun çalıştığı son gün.
    entrika: entrikaBaslat(veri.sehzadeSirasi),
    // Senaryonun açılış ahitleri (veri: senaryo.ahitler): oyun bu sözlerle başlar; süresi dolunca kendiliğinden düşer.
    ahitler: ((sen ?? veri.senaryo?.tarihi)?.ahitler ?? []).map((x) => ({ a: x.a, b: x.b, tur: x.tur, baslangic: 0, bitis: x.sure })),
    ittifak: {},
    evlilik: {},
    // Aile (aile.js): hanedan üyeleri; aile[üye] = { hane, hayatta, rehine }.
    aile: aileBaslat(veri),
    // Haraç (diplomasi.js): harac[şehzade][komşu] = haracın bağlandığı gün.
    harac: {},
    turKaydi: {},
    bayraklar: { timurAnadoluda: true, timurHayatta: true },
    dunya: {},
    bekleyen: [],
    gorulenKartlar: [],
    kartTurlari: {},
    planliKartlar: [],
    // Olay motoru (olay.js): ayrı zar sayacı, süreli etkenler, gecikmeli olaylar, olayların şehzadeye geldiği günler.
    olayZar: olayTohumu(tohum),
    etkenler: [],
    gecikenler: [],
    olayGunleri: {},
    // Hizipler (hizip.js): açık talepler ve her hizbin son talebini açtığı gün.
    talepler: [],
    talepGunleri: {},
    olaySonucu: {},
    gunluk: [],
    istatistik: { muharebe: 0, kusatma: 0, saf: 0, tertip: 0, isyan: 0 },
    // Oyuncunun verdiği sözler (soz.js) ve anlatı katmanının çağrı sayacı (anlati.js).
    sozler: [],
    sozSayaci: 0,
    sozKaydi: { tutulan: 0, bozulan: 0 },
    anlati: { toplam: 0, tur: 0, turSayisi: 0 },
    sonuc: null,
  };
  for (const id of veri.bolgeSirasi) {
    durum.bolgeler[id] = { sahip: null, kale: veri.bolge[id].kale, huzursuzluk: 0, yikim: 0, asi: null, sonEl: null, eser: { vakif: 0, han: 0 } };
  }
  for (const id of veri.sehzadeSirasi) {
    const b = baslangic(id);
    durum.sehzadeler[id] = {
      id,
      hayatta: true,
      durum: b.konum ? "hukumdar" : "surgun",
      akce: b.akce,
      asker: b.asker,
      // Akçeyle tutulan bölükler (asker sayısının içindedir; bkz. ekonomi.js UCRETLI).
      ucretli: 0,
      ucretliBitis: null,
      konum: b.konum,
      saray: b.saray,
      tutan: null,
      // Emanet: Timur Anadolu'dayken onun elinde rehine olan şehzade ne saray değiştirebilir ne sefere çıkabilir.
      emanet: Boolean(b.emanet),
      mesruiyet: { ...b.mesruiyet },
      kan: 0,
      ilan: false,
      tabi: false,
      kin: {},
      tedbir: 0,
      durus: "temkinli",
      bezginlik: 0,
      siyasetler: [],
      siyasetSon: {},
      makamlar: Object.fromEntries(veri.makamSirasi.map((m) => [m, null])),
      hedefler: {},
      zaferler: { toplam: 0 },
      ahitBozdu: false,
      sonSefer: null,
      sonBozgun: null,
      yuruyus: null,
      divan: 3, // Divan Gücü (eylemler.js: DIVAN.baslangic)
      sonTertip: null,
      sonSiginma: null,
      sonVergi: null,
      ahitTeklif: {},
      degisim: [],
      olum: null,
    };
    for (const bolgeId of b.bolgeler) durum.bolgeler[bolgeId].sahip = id;
    durum.ittifak[id] = {};
    durum.evlilik[id] = {};
    durum.harac[id] = {};
    durum.turKaydi[id] = {};
  }
  for (const id of veri.aktorSirasi) {
    const a = veri.aktor[id];
    const kayit = { hayatta: true, taraf: a.ilkTaraf ?? null, sadakat: {}, lutuf: {}, hafiza: {}, makam: null, biat: null };
    for (const p of veri.sehzadeSirasi) {
      kayit.sadakat[p] = a.taban[p];
      kayit.lutuf[p] = 0;
      kayit.hafiza[p] = 0;
    }
    if (a.ilkMakam && a.ilkTaraf) {
      kayit.makam = a.ilkMakam;
      durum.sehzadeler[a.ilkTaraf].makamlar[a.ilkMakam] = id;
    }
    durum.aktorler[id] = kayit;
  }
  // Rakipler oyuna kişiliklerine uygun siyasetlerle başlar; oyuncu kendi siyasetini kendi seçer.
  for (const id of veri.sehzadeSirasi) {
    if (id === sehzade) continue;
    durum.sehzadeler[id].siyasetler = [...(veri.sehzade[id].kisilik.siyasetler ?? [])];
  }
  gunlugeYaz(durum, {
    tip: "baslangic",
    kim: sehzade,
    etiket: "tarihte_olan",
    kaynak: ["TDV-FETRET"],
    ...ileti("g.baslangic", { kim: veri.sehzade[sehzade].ad }),
  });
  return durum;
}

export function yasayanlar(durum) {
  return Object.keys(durum.sehzadeler).filter((p) => durum.sehzadeler[p].hayatta);
}

/** Sahada serbestçe hareket edenler: tutsak olmayan yaşayan şehzadeler. */
export function serbestler(durum) {
  return yasayanlar(durum).filter((p) => durum.sehzadeler[p].durum !== "tutsak");
}

export function bolgeleri(durum, sahip) {
  return Object.keys(durum.bolgeler).filter((b) => durum.bolgeler[b].sahip === sahip);
}

/**
 * Ülkenin büyüklüğü: tutulan illerin pay toplamı (bölünmemiş il 1; bölünmüş bir ilin parçaları birlikte 1 eder).
 * Geniş ülkenin tahsilat kaybı, garnizon yükü, bırakılan müfreze ve "kim daha büyük" karşılaştırmaları bunu kullanır;
 * hedeflerdeki "şu kadar il tut" koşulları gerçek il sayısını sayar.
 */
export function ulkeBuyuklugu(durum, veri, sahip) {
  let t = 0;
  for (const b of Object.keys(durum.bolgeler)) if (durum.bolgeler[b].sahip === sahip) t += veri?.bolge?.[b]?.pay ?? 1;
  return Math.round(t * 1000) / 1000;
}

/**
 * Bir ilin payıyla ölçeklenmiş etki (onda bire yuvarlanır): il almanın, yitirmenin ve ayaklanmanın bedelleri küçük
 * ilde küçüktür; bölünmüş bir ilin bütün parçaları için toplam, bölünmeden önceki tek ilin bedeline eşittir.
 */
export function ilOlcegi(veri, bolgeId, n) {
  return Math.round(n * (veri?.bolge?.[bolgeId]?.pay ?? 1) * 10) / 10 + 0;
}

export function mevsimNo(durum) {
  return durum.tur % 4;
}

export function kisMi(durum) {
  return mevsimNo(durum) === 1;
}

export function ozellikVar(veri, sehzadeId, ozellik) {
  return veri.sehzade[sehzadeId].ozellikler.includes(ozellik);
}

export function aktorOzellik(veri, aktorId, ozellik) {
  return (veri.aktor[aktorId].ozellikler ?? []).includes(ozellik);
}

/** Makamda oturan aktör (hayatta ve hâlâ o şehzadenin safındaysa), yoksa null. */
export function makamSahibi(durum, p, makamId) {
  const a = durum.sehzadeler[p].makamlar[makamId];
  if (!a) return null;
  const k = durum.aktorler[a];
  return k.hayatta && k.taraf === p && k.makam === makamId ? a : null;
}

/** Makam sahibinin ilgili becerisi; makam boşsa 0. */
export function makamBecerisi(durum, veri, p, makamId) {
  const a = makamSahibi(durum, p, makamId);
  return a ? veri.aktor[a].beceri[veri.makam[makamId].beceri] : 0;
}

export function doluMakamSayisi(durum, veri, p) {
  return veri.makamSirasi.filter((m) => makamSahibi(durum, p, m)).length;
}

export function siyasetVar(durum, p, id) {
  return durum.sehzadeler[p].siyasetler.includes(id);
}

/** Yürürlükteki siyasetlerin bir alandaki (gelir, bakim, muharebe) bileşik çarpanı. */
export function siyasetCarpani(durum, veri, p, alan) {
  let c = 1;
  for (const id of durum.sehzadeler[p].siyasetler) c *= veri.siyaset[id].carpan?.[alan] ?? 1;
  return c;
}

/**
 * Bey payı: uç beyinin ya da yerel beyin tuttuğu ilde gelir ve asker, beyin bağlılığı ölçüsünde
 * şehzadeye akar. Bey başkasının adamıysa ya da tarafsızsa il kâğıt üzerinde senindir, o kadar.
 */
export function beyPayi(durum, veri, bolgeId) {
  const beyId = veri.beyBolgesi[bolgeId];
  const sahip = durum.bolgeler[bolgeId].sahip;
  if (!beyId || !sahip || !durum.sehzadeler[sahip]) return 1;
  const k = durum.aktorler[beyId];
  if (!k.hayatta) return 1;
  if (k.taraf !== sahip) return 0.35;
  return 0.5 + 0.5 * (k.sadakat[sahip] / 100);
}

/** Bir ilin sahibine bıraktığı pay: bey payı, yıkım ve kuşatma düşülmüş (0-1). */
export function ilVerimi(durum, veri, bolgeId) {
  const b = durum.bolgeler[bolgeId];
  let c = beyPayi(durum, veri, bolgeId) * (1 - 0.1 * b.yikim);
  if (durum.kusatmalar[bolgeId]) c *= 0.5;
  return c;
}

/** İllerden gelen ham gelir (bey payı, yıkım ve kuşatma düşülmüş; han eserleri eklenmiş). */
export function hamGelir(durum, veri, p) {
  let t = 0;
  for (const b of bolgeleri(durum, p)) t += (veri.bolge[b].gelir + durum.bolgeler[b].eser.han) * ilVerimi(durum, veri, b);
  return t;
}

/** Tek bir ilin o anki vergi geliri (sahibi kim olursa olsun aynı kuralla). */
export function ilGeliri(durum, veri, bolgeId) {
  return (veri.bolge[bolgeId].gelir + durum.bolgeler[bolgeId].eser.han) * ilVerimi(durum, veri, bolgeId);
}

export function insanGucu(durum, veri, p) {
  let t = 0;
  for (const b of bolgeleri(durum, p)) t += veri.bolge[b].insan * ilVerimi(durum, veri, b);
  return t;
}

/** Bir şehzadenin kaba gücü: ordusu ve elindeki toprakların geliri. */
/**
 * MUHAFIZ KOLU. Hükümdar ordusundan ayırıp kendi iline bıraktığı birlik: ili savunur (garnizona katılır), orduyla
 * yürümez, ordu yeniden o ile gelince orduya katılabilir. Kayıtta `s.kollar` yalnız kol varken bulunur ({ il: bölük }).
 */
export const KOL = { birim: 4, enAzOrdu: 6 };
export const kolAskeri = (s, bolgeId) => s?.kollar?.[bolgeId] ?? 0;
export const kolToplami = (s) => Object.values(s?.kollar ?? {}).reduce((a, n) => a + n, 0);
/** Şehzadenin bütün askeri: ordu ve muhafız kolları (ulufe, tavan ve güç payı bununla ölçülür). */
export const tumAsker = (s) => s.asker + kolToplami(s);
/** İli elden çıkan, ölen ya da tutsak düşen şehzadenin o ildeki kolu dağılır. Dağılan olduysa true. */
export function kollariDuzelt(durum) {
  let oldu = false;
  for (const [p, s] of Object.entries(durum.sehzadeler)) {
    if (!s.kollar) continue;
    for (const il of Object.keys(s.kollar)) {
      if (s.hayatta && s.durum === "hukumdar" && durum.bolgeler[il]?.sahip === p && s.kollar[il] > 0) continue;
      delete s.kollar[il];
      oldu = true;
    }
    if (!Object.keys(s.kollar).length) delete s.kollar;
  }
  return oldu;
}

export function gucPuani(durum, veri, p) {
  const s = durum.sehzadeler[p];
  if (!s.hayatta || s.durum === "tutsak") return 0;
  return tumAsker(s) + 1.5 * hamGelir(durum, veri, p);
}

// A decision observes one position. Never retain its shares across a move.
// Keep the original summation order and divide each score by that same sum.
export function gucPaylari(durum, veri) {
  const paylar = {};
  const sirasi = Object.keys(durum.sehzadeler);
  let toplam = 0;
  for (const q of sirasi) {
    const puan = gucPuani(durum, veri, q);
    paylar[q] = puan;
    toplam += puan;
  }
  for (const q of sirasi) paylar[q] = toplam > 0 ? paylar[q] / toplam : 0;
  return paylar;
}

export function gucPayi(durum, veri, p) {
  return gucPaylari(durum, veri)[p];
}

export function servetPayi(durum, p) {
  let toplam = 0;
  for (const q of yasayanlar(durum)) toplam += Math.max(0, durum.sehzadeler[q].akce);
  return toplam > 0 ? Math.max(0, durum.sehzadeler[p].akce) / toplam : 0;
}

/** Meşruiyeti değiştirir ve nedenini kaydeder (arayüzde "neden değişti" dökümü için son 40 neden tutulur). */
export function mesruiyetEkle(durum, p, anahtar, n, nedenIletisi = null) {
  if (!MESRUIYET.includes(anahtar)) throw new Error(`Bilinmeyen meşruiyet: ${anahtar}`);
  // Neden bir iletidir (motor/ileti.js): Türkçe metni birikme anahtarıdır, `nm` arayüzün çevirdiği sözlük kaydıdır.
  const neden = nedenIletisi && typeof nedenIletisi === "object" ? nedenIletisi.metin : nedenIletisi;
  const nm = nedenIletisi && typeof nedenIletisi === "object" ? nedenIletisi.m : undefined;
  const s = durum.sehzadeler[p];
  const once = s.mesruiyet[anahtar];
  // Azalan getiri: 70'in üstünde her kazanç küçülür (100'e yaklaşırken yarıya iner). Dolu çubuğu doldurmak pahalıdır.
  if (n > 0 && once > 70) n *= 1 - (once - 70) / 60;
  s.mesruiyet[anahtar] = sinirla(Math.round((once + n) * 10) / 10, 0, 100);
  const fark = Math.round((s.mesruiyet[anahtar] - once) * 10) / 10;
  if (neden && fark !== 0) {
    // Aynı nedenle yinelenen değişim (mevsimlik siyaset etkisi gibi) tek satırda birikir; defter kısa ve okunur kalır.
    const sira = s.degisim.findIndex((d) => d.m === anahtar && d.neden === neden);
    const onceki = sira >= 0 ? s.degisim.splice(sira, 1)[0].n : 0;
    const kayit = { t: durum.tur, m: anahtar, n: Math.round((onceki + fark) * 10) / 10 + 0, neden };
    if (nm) kayit.nm = nm;
    s.degisim.push(kayit);
    if (s.degisim.length > 40) s.degisim.shift();
  }
}

export function mesruiyetOrtalamasi(durum, p) {
  const m = durum.sehzadeler[p].mesruiyet;
  return (m.hanedan + m.ulema + m.gazi + m.halk) / 4;
}

export function kinEkle(durum, kimde, kime, n) {
  if (kimde === kime) return;
  const s = durum.sehzadeler[kimde];
  s.kin[kime] = sinirla((s.kin[kime] ?? 0) + n, -50, 100);
}

/** İleti kaydındaki `eski` adını `yeni` ile (ad ya da ad iletisi) değiştirir; değişmediyse aynı nesneyi döndürür. */
function adDegistir(m, eski, yeni) {
  if (!m?.p) return m;
  let p = null;
  for (const [ad, v] of Object.entries(m.p)) {
    const y = v === eski ? yeni : v && typeof v === "object" && typeof v.k === "string" ? adDegistir(v, eski, yeni) : v;
    if (y !== v) (p ??= { ...m.p })[ad] = y;
  }
  return p ? { ...m, p } : m;
}

/**
 * Koltuğu varis devraldıysa (kardes.js `varisGecisi`) o günden sonraki kayıtlarda babanın adı yerine varisin adı
 * yazılır: motorun öbür yerleri koltuğu hâlâ şehzadenin kimliğiyle tanır, adı veriden okur.
 */
function varisAdlariyla(durum, kayit) {
  if (!kayit.m?.p || kayit.tip === "varis") return kayit;
  let m = kayit.m;
  for (const s of Object.values(durum.sehzadeler)) if (s.varis) m = adDegistir(m, s.varis.baba, s.varis.adM ?? s.varis.ad);
  return m === kayit.m ? kayit : { ...kayit, m, metin: iletiAc(m) };
}

export function gunlugeYaz(durum, hamKayit) {
  const kayit = varisAdlariyla(durum, hamKayit);
  const satir = { t: durum.tur, g: durum.gun, zaman: turAdi(Math.min(durum.tur, 43)) };
  // Tanımsız alan yazılmaz: durum her an düz JSON'dur (kaydet/yükle birebir geri verir).
  for (const [anahtar, deger] of Object.entries(kayit)) if (deger !== undefined) satir[anahtar] = deger;
  durum.gunluk.push(satir);
}

export function taraftarlar(durum, p) {
  return Object.keys(durum.aktorler).filter((a) => durum.aktorler[a].hayatta && durum.aktorler[a].taraf === p);
}

/** İki kardeş arasında yürürlükte ahit var mı? Varsa kaydı döndürür. */
export function ahitBul(durum, a, b) {
  return durum.ahitler.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a)) ?? null;
}

/**
 * Sürgündeki şehzadeyi bir saraya yerleştirir. Saray değişimi hep bu kapıdan geçer ki kalıcı izler kaçmasın:
 * Musa'nın Eflak'a çıkışı (tarihte Rumeli'ye dönüş yolu) bayrağa ve dünya olayı kaydına bir kez işlenir.
 */
export function sarayaYerles(durum, p, saray, sayac = true, gecis = sayac) {
  const s = durum.sehzadeler[p];
  s.saray = saray;
  if (sayac) s.sonSiginma = durum.tur;
  if (p === "musa" && saray === "eflak") {
    // Davranış bayrağı: Musa artık Tuna'nın ötesinde (rakip Musa'nın sefer yasağı kalkar).
    durum.bayraklar.musaGecti = true;
    // "Musa Eflak üzerinden Rumeli'ye geçer" olayı ancak kendi isteğiyle geçişte yazılır (sığınma, kart, dünya olayı).
    // Savaşta yenilip, zindandan çıkıp ya da ev sahibince kovulup Eflak'a düşmek (gecis = false) o olay değildir.
    if (gecis && !durum.olaySonucu.musa_rumeliye_gecer?.oldu) durum.olaySonucu.musa_rumeliye_gecer = { tur: durum.tur, oldu: true };
  }
}

/** Kin, eski dostluğun eksiye çektiği yerden değil en az sıfırdan sayılarak artar (ihanet, zindan, salıverme). */
export function kinTabanli(durum, kimde, kime, n) {
  const s = durum.sehzadeler[kimde];
  s.kin[kime] = Math.max(0, s.kin[kime] ?? 0);
  kinEkle(durum, kimde, kime, n);
}

/**
 * Tarihî modda rakip Musa, Kırşehir anlaşmasından sonra Karadeniz'i aşana dek konuk olduğu sarayda bekler:
 * ne saray değiştirir ne sefere çıkar. Geçişi dünya olayı (musa_rumeliye_gecer) yaptırır.
 */
export function musaYolda(durum) {
  const m = durum.sehzadeler.musa;
  return (
    akis(durum).senaryo && durum.oyuncu !== "musa" && Boolean(durum.bayraklar.kirsehir) && !durum.bayraklar.musaGecti &&
    !durum.olaySonucu.musa_rumeliye_gecer && Number.isInteger(durum.dunya.musa_rumeliye_gecer) && m.hayatta && m.durum === "surgun"
  );
}

/** Bir şehzadenin yürüttüğü kuşatma (il kimliği) ya da null. */
export function kusatmasi(durum, p) {
  for (const [bolge, k] of Object.entries(durum.kusatmalar)) if (k.kim === p) return bolge;
  return null;
}

/** Şehzade kendi kalesinde kuşatma altında kapalı mı? */
export function icerde(durum, p) {
  for (const [bolge, k] of Object.entries(durum.kusatmalar)) if (k.icerde === p) return bolge;
  return null;
}

export function ittifakli(durum, p, gucId) {
  return Boolean(durum.ittifak[p]?.[gucId] || durum.evlilik[p]?.[gucId]);
}
