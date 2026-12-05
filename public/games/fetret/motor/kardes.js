import { haneDagit } from "./aile.js";
import { sans } from "./rng.js";
import { tarihtenTura } from "./takvim.js";
import { bolgeleri, gunlugeYaz, kinEkle, makamBecerisi, mesruiyetEkle, sarayaYerles, taraftarlar, yasayanlar, kinTabanli } from "./durum.js";
import { lutufEkle, makamdanDusur } from "./sadakat.js";
import { iHali, inHali } from "./dil.js";

/** Tarihte kimi kimin ortadan kaldırdığı; etiketleme için (kaynak: tarih_verisi olayları). */
export const TARIHI_FAIL = { isa: "mehmed", suleyman: "musa", musa: "mehmed" };
/** İsa'nın ölümü: oyun 1405-06 kışını esas alır; 1403'e kadar geri giden versiyonlar da "tarihte olan" sayılır (mevsim). */
const ISA_ARALIGI = 12;
export const TARIHI_OLAY = { isa: "isa_olumu", suleyman: "suleyman_olumu", musa: "camurlu" };

/** Kardeş kanının meşruiyet bedeli. Fetva yalnız halk ve ulema tepkisini yarılar; hanedan bedeli tam ödenir. */
export const KAN_BEDELI = { hanedan: -14, halk: -9, ulema: -7 };
/** Merhametin ve kanın öbür sayıları: arayüz bunları buradan okur, kendisi yazmaz. */
export const MERHAMET = {
  hapset: { hanedan: 4, ulema: 3, halk: 3 },
  saliver: { hanedan: 6, halk: 5, ulema: 2 },
  saliverKini: 40,
  kacisKini: 50,
  ganimetAsker: 0.35,
  ganimetAkce: 0.5,
  kardesKini: 10,
  fetvaCarpani: 0.5,
};
export const FETVA_ESIGI = 65;

/** Bir ölüm tarihteki akışa uyuyor mu? Uyuyorsa "tarihte_olan", yoksa "alternatif". */
export function olumEtiketi(veri, kurban, tur, fail) {
  const olay = veri.olay[TARIHI_OLAY[kurban]];
  if (!olay) return "alternatif";
  const tarihiTur = tarihtenTura(olay.tarih);
  // İsa'nın sonu için kaynaklar farklı anlatıyor (1403 ile 1406 arası): o aralığın tamamı tarihe uygun sayılır.
  const erken = kurban === "isa" ? ISA_ARALIGI : 2;
  return TARIHI_FAIL[kurban] === fail && tur <= tarihiTur + 2 && tur >= tarihiTur - erken ? "tarihte_olan" : "alternatif";
}

/** Fetva eşiği: ilmi yüksek bir kazasker fetvayı kolaylaştırır. */
export function fetvaEsigi(durum, veri, p) {
  return FETVA_ESIGI - Math.max(0, makamBecerisi(durum, veri, p, "kazasker") - 5) * 2;
}

/** Düşen şehzadenin toprakları: galibin topraklarına karadan bitişik olanlar ona, kalanı sahipsiz. */
export function topraklariDagit(durum, veri, kimden, kime) {
  const kalan = new Set(bolgeleri(durum, kimden));
  const alinan = [];
  if (kime && durum.sehzadeler[kime]?.hayatta) {
    let degisti = true;
    while (degisti) {
      degisti = false;
      const benim = new Set(bolgeleri(durum, kime));
      for (const b of [...kalan]) {
        if (veri.komsu[b].some((k) => !k.bogaz && benim.has(k.id))) {
          durum.bolgeler[b].sahip = kime;
          durum.bolgeler[b].sonEl = durum.tur;
          kalan.delete(b);
          alinan.push(b);
          degisti = true;
        }
      }
    }
  }
  for (const b of kalan) durum.bolgeler[b].sahip = null;
  return alinan;
}

function taraftarlariDagit(durum, kimden, korkulan) {
  for (const a of taraftarlar(durum, kimden)) {
    makamdanDusur(durum, a);
    durum.aktorler[a].taraf = null;
    if (korkulan) lutufEkle(durum, a, korkulan, 5);
  }
}

/** Sahadan çekilen (ölen, esir düşen) şehzadenin kuşatmaları, ahitleri ve tertipleri kapanır. */
function sahadanCek(durum, p) {
  for (const [bolge, k] of Object.entries(durum.kusatmalar)) {
    if (k.kim === p || k.icerde === p || durum.bolgeler[bolge].sahip === p) delete durum.kusatmalar[bolge];
  }
  durum.ahitler = durum.ahitler.filter((x) => x.a !== p && x.b !== p);
  durum.tertipler = durum.tertipler.filter((t) => t.kim !== p && t.hedef !== p);
  // Ölen ya da esir düşen şehzadenin verdiği yürüyüş emri düşer.
  durum.sehzadeler[p].yuruyus = null;
}

/** Bir şehzadenin elindeki tutsakları serbest kalır (tutan esir düşünce, ölünce ya da topraksız kalınca). */
export function tutsaklariSal(durum, veri, tutan) {
  for (const p of yasayanlar(durum)) {
    const s = durum.sehzadeler[p];
    if (s.durum === "tutsak" && s.tutan === tutan) {
      surguneGit(durum, veri, p, null, true);
      s.asker = Math.max(s.asker, 4);
      kinEkle(durum, p, tutan, 20);
      gunlugeYaz(durum, {
        tip: "kacis",
        kim: p,
        hedef: tutan,
        etiket: "alternatif",
        metin: `${veri.sehzade[p].ad} karışıklıktan yararlanıp zindandan kurtuldu.`,
      });
    }
  }
}

/** Ölümü işler: topraklar, taraftarlar, tutsaklar. Kardeş kanı cezası burada DEĞİL, kardesKani içindedir. */
export function olumIsle(durum, veri, kurban, { sebep, fail = null, mirasci = null }) {
  const s = durum.sehzadeler[kurban];
  const etiket = olumEtiketi(veri, kurban, durum.tur, fail);
  s.hayatta = false;
  s.durum = "olu";
  s.olum = { tur: durum.tur, sebep, fail, etiket };
  sahadanCek(durum, kurban);
  s.konum = null;
  s.saray = null;
  s.tutan = null;
  topraklariDagit(durum, veri, kurban, mirasci);
  taraftarlariDagit(durum, kurban, fail);
  tutsaklariSal(durum, veri, kurban);
  haneDagit(durum, veri, kurban, mirasci ?? fail);
  s.asker = 0;
  s.ucretli = 0;
  for (const kayit of Object.values(durum.aktorler)) kayit.sadakat[kurban] = 0;
  return etiket;
}

/**
 * KARDEŞ KANI. Öldürmek güç verir (asker, hazine, toprak) ama hanedan, halk ve ulema
 * meşruiyetini düşürür; her aktör bunu sadakat hesabında (agirlik.kan) sonuna dek hatırlar.
 * Ulema desteği yüksekse (fetva eşiği) "nizam-ı âlem" fetvası halk ve ulema tepkisini yarılar.
 */
export function kardesKani(durum, veri, katil, kurban, yontem) {
  const k = durum.sehzadeler[katil];
  const v = durum.sehzadeler[kurban];
  const fetva = k.mesruiyet.ulema >= fetvaEsigi(durum, veri, katil);
  const carpan = fetva ? MERHAMET.fetvaCarpani : 1;
  const idam = yontem === "idam";
  const ganimetAsker = idam ? Math.round(v.asker * MERHAMET.ganimetAsker) : 0;
  const ganimetAkce = idam ? Math.round(Math.max(0, v.akce) * MERHAMET.ganimetAkce) : 0;
  const etiket = olumIsle(durum, veri, kurban, { sebep: yontem, fail: katil, mirasci: idam ? katil : null });
  k.kan += 1;
  k.asker += ganimetAsker;
  k.akce += ganimetAkce;
  mesruiyetEkle(durum, katil, "hanedan", KAN_BEDELI.hanedan, "Kardeş kanı");
  mesruiyetEkle(durum, katil, "halk", KAN_BEDELI.halk * carpan, "Kardeş kanı");
  mesruiyetEkle(durum, katil, "ulema", KAN_BEDELI.ulema * carpan, "Kardeş kanı");
  for (const p of yasayanlar(durum)) if (p !== katil) kinEkle(durum, p, katil, MERHAMET.kardesKini);
  const olay = veri.olay[TARIHI_OLAY[kurban]];
  gunlugeYaz(durum, {
    tip: "kardes_kani",
    kim: katil,
    hedef: kurban,
    etiket,
    // Tarihte bu dönemde ölmeyen kardeş (Mehmed) için dayanak onun kişi kaydıdır: öldürülmesi tarihten sapmadır.
    kaynak: olay?.kaynak ?? veri.kisi[kurban]?.kaynak ?? [],
    celiski: Boolean(olay?.celiski),
    veri: { yontem, fetva, ganimetAsker, ganimetAkce },
    metin:
      `${veri.sehzade[katil].ad}, kardeşi ${iHali(veri.sehzade[kurban].ad)} ${idam ? "boğdurttu" : "suikastle ortadan kaldırttı"}.` +
      (fetva ? " Ulema nizam-ı âlem için fetva verdi; tepki yumuşadı." : " Hanedan, halk ve ulema bunu unutmayacak."),
  });
  return { etiket, fetva, ganimetAsker, ganimetAkce };
}

/** Öldürmeyip hapsetmek: meşruiyet kazandırır ama tutsak kaçabilir ve intikam için döner. */
export function hapset(durum, veri, tutan, esir) {
  const s = durum.sehzadeler[esir];
  s.durum = "tutsak";
  s.ucretli = 0;
  s.tutan = tutan;
  s.konum = null;
  s.saray = null;
  for (const [m, n] of Object.entries(MERHAMET.hapset)) mesruiyetEkle(durum, tutan, m, n, "Kardeşini bağışladı");
  gunlugeYaz(durum, {
    tip: "hapis",
    kim: tutan,
    hedef: esir,
    etiket: "alternatif",
    metin: `${veri.sehzade[tutan].ad}, kardeşi ${inHali(veri.sehzade[esir].ad)} kanına girmedi; onu kalede göz hapsine aldı.`,
  });
}

/** Tutsağın zindandan çıkışı (salıverilme ya da kaçış): bir saraya sığınır, yanında bir avuç adam kalır. */
export function zindandanCik(durum, veri, esir, tutan, asker = 3) {
  const s = durum.sehzadeler[esir];
  surguneGit(durum, veri, esir, tutan, true);
  s.asker = Math.max(s.asker, asker);
  return s.saray;
}

/** Tutsağın kaçışı: tutana kin bağlar, hesabı kapanmamıştır. */
export function zindandanKac(durum, veri, p, tutan) {
  const saray = zindandanCik(durum, veri, p, tutan, 4);
  // Zindandan kaçan, eski ahdi ya da dostluğu saymaz: kin sıfırın altından değil, sıfırdan başlar.
  kinTabanli(durum, p, tutan, MERHAMET.kacisKini);
  gunlugeYaz(durum, {
    tip: "kacis",
    kim: p,
    hedef: tutan,
    etiket: "alternatif",
    metin: `${veri.sehzade[p].ad} zindandan kaçtı ve ${veri.aktor[saray].ad} yanına sığındı. Hesabı kapanmadı.`,
  });
}

/** Salıvermek: en yüksek meşruiyet kazancı, en yüksek risk. Salınan kardeş bir saraya sığınır ve geri döner. */
export function saliver(durum, veri, salan, esir) {
  for (const [m, n] of Object.entries(MERHAMET.saliver)) mesruiyetEkle(durum, salan, m, n, "Kardeşini salıverdi");
  zindandanCik(durum, veri, esir, null);
  const s = durum.sehzadeler[esir];
  kinTabanli(durum, esir, salan, MERHAMET.saliverKini);
  gunlugeYaz(durum, {
    tip: "saliverme",
    kim: salan,
    hedef: esir,
    etiket: "alternatif",
    metin: `${veri.sehzade[salan].ad}, kardeşi ${iHali(veri.sehzade[esir].ad)} ant içirip salıverdi. ${veri.sehzade[esir].ad} ${veri.aktor[s.saray].ad} yanına sığındı.`,
  });
}

/**
 * Sürgün: toprağı kalmayan şehzade kendisine en bağlı saraya sığınır.
 * Hiçbir saray onu istemiyorsa (sadakat < 35) ve zorla=false ise false döner: kaçamadı.
 */
export function surguneGit(durum, veri, p, kovalayan, zorla = false) {
  const s = durum.sehzadeler[p];
  let enIyi = null;
  for (const id of Object.keys(veri.saray)) {
    const k = durum.aktorler[id];
    if (!k.hayatta) continue;
    if (kovalayan && k.taraf === kovalayan) continue;
    if (enIyi === null || k.sadakat[p] > durum.aktorler[enIyi].sadakat[p]) enIyi = id;
  }
  if (enIyi === null) enIyi = Object.keys(veri.saray)[0];
  if (!zorla && durum.aktorler[enIyi].sadakat[p] < 35) return false;
  for (const b of bolgeleri(durum, p)) durum.bolgeler[b].sahip = null;
  for (const [bolge, k] of Object.entries(durum.kusatmalar)) if (k.kim === p || k.icerde === p) delete durum.kusatmalar[bolge];
  s.durum = "surgun";
  sarayaYerles(durum, p, enIyi, false);
  s.konum = null;
  s.tutan = null;
  s.asker = Math.max(2, Math.round(s.asker * 0.3));
  s.ucretli = 0; // ücretli bölükler toprağını yitiren efendiyle sürgüne gitmez
  return true;
}

/** Güçlü bir üçüncü kardeş varken esirin öldürülme olasılığındaki indirim; `oran`: üçüncünün gücü galibin gücünün kaç katıysa "güçlü" sayılır. */
export const ESIR_KOZU = { oran: 1, indirim: 0.4 };

/** Yapay zekâ bir kardeşini ele geçirince ne yapar? Kişilik, kin, takvim ve güç dengesi belirler. */
export function yzEsirKarari(durum, veri, galip, esir) {
  const kisilik = veri.sehzade[galip].kisilik;
  const kin = durum.sehzadeler[galip].kin[esir] ?? 0;
  // İlk yıllarda kardeş kanına girmek ağır gelir; yıllar geçtikçe eller alışır.
  let olasilik = kisilik.zalim * 0.6 + durum.tur / 60 + (kin > 20 ? 0.15 : 0);
  if (durum.tur >= 36) olasilik += 0.3;
  if (yasayanlar(durum).length <= 2) olasilik += 0.2;
  // Elindeki kardeş bir kozdur: kendisinden güçlü bir üçüncü kardeş ayaktayken onu öldürmez, zindanda tutar ya da
  // o kardeşin üstüne salar (tarihte Mehmed, Musa'yı yıllarca yanında tutup 1409'da Süleyman'ın üstüne saldı).
  const guc = (q) => bolgeleri(durum, q).length + durum.sehzadeler[q].asker / 12;
  const gucluUcuncu = yasayanlar(durum).some((q) => q !== galip && q !== esir && durum.sehzadeler[q].durum === "hukumdar" && guc(q) > guc(galip) * ESIR_KOZU.oran);
  if (gucluUcuncu && durum.tur < 36) olasilik -= ESIR_KOZU.indirim;
  if (sans(durum, Math.min(0.98, olasilik))) return "oldur";
  return sans(durum, 0.7) ? "hapset" : "saliver";
}

export function esirKarariUygula(durum, veri, galip, esir, secim) {
  if (secim === "oldur") kardesKani(durum, veri, galip, esir, "idam");
  else if (secim === "hapset") hapset(durum, veri, galip, esir);
  else if (secim === "saliver") saliver(durum, veri, galip, esir);
  else throw new Error(`Bilinmeyen esir kararı: ${secim}`);
}

/**
 * Bir şehzade ele geçirildi. Toprakları ve ordusunun bir kısmı galibe kalır.
 * Galip oyuncuysa karar oyuncuya sorulur (bekleyen karar); değilse yapay zekâ hemen karar verir.
 */
export function esirDus(durum, veri, galip, esir, baglam) {
  const s = durum.sehzadeler[esir];
  const g = durum.sehzadeler[galip];
  const ganimet = Math.round(s.asker * 0.3);
  sahadanCek(durum, esir);
  topraklariDagit(durum, veri, esir, galip);
  taraftarlariDagit(durum, esir, galip);
  tutsaklariSal(durum, veri, esir);
  g.asker += ganimet;
  s.asker = 0;
  s.ucretli = 0;
  s.durum = "tutsak";
  s.tutan = galip;
  s.konum = null;
  s.saray = null;
  gunlugeYaz(durum, { tip: "esir", kim: galip, hedef: esir, veri: { baglam }, metin: `${veri.sehzade[esir].ad}, ${veri.sehzade[galip].ad} eline düştü.` });
  if (galip === durum.oyuncu) {
    durum.bekleyen.push({ tip: "esir", esir, secenekler: ["oldur", "hapset", "saliver"] });
  } else {
    esirKarariUygula(durum, veri, galip, esir, yzEsirKarari(durum, veri, galip, esir));
  }
}

/** Alternatif modda ortaya çıkan Mustafa hâlâ bir il tutuyor mu? Tutuyorsa taht davası kapanmamıştır. */
export function iddiaciSuruyor(durum) {
  return Object.values(durum.bolgeler).some((b) => b.asi?.iddiaci === "mustafa");
}

/** Oyun bitti mi? Tek yaşayan kaldıysa ya da oyuncu öldüyse sonucu yazar. */
export function sonucKontrol(durum, veri) {
  if (durum.sonuc) return durum.sonuc;
  const oyuncu = durum.sehzadeler[durum.oyuncu];
  const yasayan = yasayanlar(durum);
  if (durum.gozlemci) {
    // Gözlemci kipi: oyun koltuktaki şehzadenin ölümüyle bitmez; tek kardeş kalınca ya da süre dolunca biter.
    if (yasayan.length === 1 && !iddiaciSuruyor(durum)) durum.sonuc = { durum: "zafer", tur: durum.tur, kazanan: yasayan[0], gozlemci: true };
    else if (durum.tur >= veri.sabit.turSayisi) durum.sonuc = { durum: "fetret", tur: durum.tur, kazanan: null, yasayan, alt: "paylasim", gozlemci: true };
  } else if (!oyuncu.hayatta) {
    durum.sonuc = { durum: "olum", tur: durum.tur, kazanan: yasayan.length === 1 ? yasayan[0] : null, olum: oyuncu.olum };
  } else if (yasayan.length === 1 && !iddiaciSuruyor(durum)) {
    durum.sonuc = { durum: "zafer", tur: durum.tur, kazanan: durum.oyuncu };
  } else if (durum.bayraklar.anaHedef) {
    // Ana hedef (oyunsonu.js): kardeşler yaşasa da taht kavgası oyuncunun lehine fiilen bitmiştir (alternatif son).
    durum.sonuc = { durum: "zafer", tur: durum.tur, kazanan: durum.oyuncu, alt: "hedef", yasayan };
  } else if (durum.bayraklar.cokus) {
    // Meşruiyet çöküşü (oyunsonu.js): şehzade yaşar ama taht iddiası biter.
    durum.sonuc = { durum: "yenilgi", tur: durum.tur, kazanan: null, alt: "cokus", yasayan };
  } else if (durum.tur >= veri.sabit.turSayisi) {
    // Öbür kardeşlerin hepsi oyuncunun zindanındaysa taht fiilen onundur ama tanım gereği zafer sayılmaz (K-05).
    const zindan = yasayan.every((q) => q === durum.oyuncu || (durum.sehzadeler[q].durum === "tutsak" && durum.sehzadeler[q].tutan === durum.oyuncu));
    durum.sonuc = { durum: "fetret", tur: durum.tur, kazanan: null, yasayan, alt: zindan ? "zindan" : iddiaciSuruyor(durum) && yasayan.length === 1 ? "iddiaci" : "paylasim" };
  }
  if (durum.sonuc) {
    durum.bekleyen = [];
    gunlugeYaz(durum, { tip: "son", kim: durum.oyuncu, veri: durum.sonuc, metin: sonucMetni(durum, veri) });
  }
  return durum.sonuc;
}

function sonucMetni(durum, veri) {
  const ad = veri.sehzade[durum.oyuncu].ad;
  if (durum.sonuc.gozlemci) {
    return durum.sonuc.kazanan
      ? `${veri.sehzade[durum.sonuc.kazanan].ad} Bayezid'in hayatta kalan tek oğlu olarak tahta tek başına oturdu. Fetret sona erdi.`
      : "1413 yazı geldi; taht hâlâ paylaşılmış. Fetret sürüyor.";
  }
  if (durum.sonuc.alt === "hedef") return `${ad} ana hedefine ulaştı: ${veri.sehzade[durum.oyuncu].anaHedef.ad}. Kardeşi hayatta ama taht kavgası fiilen bitti. Tarihte böyle olmadı.`;
  if (durum.sonuc.durum === "yenilgi") return `${ad} hayatta; ama bir yıldır ne hanedan ne ulema ne gaziler ne halk onu tanıyor. Meşruiyeti çöktü, taht iddiası bitti.`;
  if (durum.sonuc.durum === "zafer") return `${ad} Bayezid'in hayatta kalan tek oğlu olarak tahta tek başına oturdu. Fetret sona erdi.`;
  if (durum.sonuc.durum === "olum") return `${ad} taht kavgasında can verdi.`;
  if (durum.sonuc.alt === "zindan") return `1413 yazı geldi. Taht fiilen ${inHali(ad)}; ama zindanında yaşayan kardeşi var. Vakanüvisler buna zafer demedi: fetret bitmedi, ertelendi.`;
  if (durum.sonuc.alt === "iddiaci") return `1413 yazı geldi. ${ad} kardeşlerinin hepsinden uzun yaşadı; ama Mustafa Çelebi hâlâ bayrak açmış duruyor. Fetret sürüyor.`;
  return `1413 yazı geldi; taht hâlâ paylaşılmış. ${ad} hayatta ama fetret sürüyor.`;
}

/**
 * Esir kararının öngörüsü (arayüz için): üç seçeneğin meşruiyet etkisi, ganimet ve tarih etiketi.
 * Sayılar yukarıdaki kuralların kendisinden hesaplanır; arayüz hiçbirini yeniden yazmaz.
 */
export function esirOngorusu(durum, veri, tutan, esir) {
  const k = durum.sehzadeler[tutan];
  const v = durum.sehzadeler[esir];
  const fetva = k.mesruiyet.ulema >= fetvaEsigi(durum, veri, tutan);
  const carpan = fetva ? MERHAMET.fetvaCarpani : 1;
  return {
    fetva,
    fetvaEsigi: fetvaEsigi(durum, veri, tutan),
    oldur: {
      mesruiyet: { hanedan: KAN_BEDELI.hanedan, halk: KAN_BEDELI.halk * carpan, ulema: KAN_BEDELI.ulema * carpan },
      ganimetAsker: Math.round(v.asker * MERHAMET.ganimetAsker),
      ganimetAkce: Math.round(Math.max(0, v.akce) * MERHAMET.ganimetAkce),
      kardesKini: MERHAMET.kardesKini,
      etiket: olumEtiketi(veri, esir, durum.tur, tutan),
    },
    hapset: { mesruiyet: { ...MERHAMET.hapset }, etiket: "alternatif" },
    saliver: { mesruiyet: { ...MERHAMET.saliver }, kin: MERHAMET.saliverKini, etiket: "alternatif" },
  };
}
