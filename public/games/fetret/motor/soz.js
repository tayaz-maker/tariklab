// Söz: oyuncunun bir beye, vezire, âlime, tüccara ya da dış güce verdiği yapılandırılmış vaat.
// Serbest yazıyı söze çevirmek anlatı katmanının işidir (anlati.js); burada yalnız kural vardır:
// hangi söz verilebilir, değeri nedir, ne zaman tutulmuş ya da çiğnenmiş sayılır, bedeli nedir.
// Yapay zekâ bu dosyada hiçbir karar vermez; söz ancak motorun sunduğu seçeneklerden biri olabilir.
import { ileti, red } from "./ileti.js";
import { sinirla } from "./rng.js";
import { bolgeleri, gunlugeYaz, hamGelir, makamSahibi, mesruiyetEkle, yasayanlar } from "./durum.js";
import { erisir, hafizaEkle, lutufEkle } from "./sadakat.js";
import { divanHarca, kalanEp, makamaUygun } from "./eylemler.js";
import { iHali } from "./dil.js";

export const SOZ = {
  /** Aynı anda açık durabilecek söz sayısı. */
  enCokAcik: 3,
  /** Aynı kişiye yeni söz vermeden önce beklenen mevsim sayısı. */
  ara: 4,
  /** Sözün tutulması gereken süre (mevsim). */
  vade: { akce: 3, makam: 3, sefer: 4, aman: 6 },
  /** Verilebilecek akçe vaatleri (kese). */
  akceBasamaklari: [5, 10, 15, 20, 30, 40, 60],
  /** Bu kadar sözü çiğneyen ve tuttuğundan çok çiğnemiş olan şehzadenin sözüne kimse inanmaz. */
  itibarsizlik: 3,
  /** Kapanmış söz kayıtlarından saklanan en çok kayıt. */
  gecmis: 30,
};

export const SOZ_TURLERI = {
  akce: { ad: "Akçe vaadi", aciklama: "Belli bir süre içinde kese kese akçe göndermeyi vaat edersin." },
  makam: { ad: "Makam vaadi", aciklama: "Divanında bir makam vaat edersin." },
  sefer: { ad: "Sefer vaadi", aciklama: "Bir kardeşinin üstüne yürümeyi vaat edersin." },
  aman: { ad: "Aman sözü", aciklama: "Toprağına el uzatmayacağına, akın salmayacağına söz verirsin." },
};

const SEFER_KAYITLARI = new Set(["sefer", "kusatma", "hucum"]);

function kayit(durum) {
  durum.sozler ||= [];
  durum.sozKaydi ||= { tutulan: 0, bozulan: 0 };
  durum.sozSayaci ||= 0;
  return durum.sozKaydi;
}

/** Oyuncunun sözünün ağırlığı: tuttukça artar, çiğnedikçe hızla düşer (0,2 ile 1 arası). */
export function sozGuveni(durum) {
  const k = durum.sozKaydi ?? { tutulan: 0, bozulan: 0 };
  return sinirla((1 + k.tutulan) / (1 + k.tutulan + 2 * k.bozulan), 0.2, 1);
}

export function acikSozler(durum) {
  return (durum.sozler ?? []).filter((x) => x.durum === "acik");
}

/** Söz neden verilemiyor? Verilebiliyorsa null. */
export function sozEngeli(durum, veri, aktorId) {
  return sozEngeliIletisi(durum, veri, aktorId)?.metin ?? null;
}

/** Söz verilemiyorsa nedeni (ileti); verilebiliyorsa null. */
export function sozEngeliIletisi(durum, veri, aktorId) {
  const p = durum.oyuncu;
  const s = durum.sehzadeler[p];
  const a = veri.aktor[aktorId];
  const k = durum.aktorler[aktorId];
  if (durum.sonuc) return ileti("h.oyunBitti");
  if (durum.bekleyen.length) return ileti("h.bekleyenKarar");
  if (!a || !k?.hayatta) return ileti("h.soz.kimseYok");
  if (s.durum === "tutsak") return ileti("h.soz.zindan");
  if (s.emanet) return ileti("h.soz.rehine");
  if (!erisir(durum, veri, aktorId, p)) return ileti("h.soz.ulasilamaz");
  if (kalanEp(durum, veri, p) < 1) return ileti("h.divanYetmez");
  const kz = durum.sozKaydi ?? { tutulan: 0, bozulan: 0 };
  if (kz.bozulan >= SOZ.itibarsizlik && kz.bozulan > kz.tutulan) return ileti("h.soz.itibarsiz");
  const aciklar = acikSozler(durum);
  if (aciklar.length >= SOZ.enCokAcik) return ileti("h.soz.enCok", { n: SOZ.enCokAcik });
  if (aciklar.some((x) => x.kime === aktorId)) return ileti("h.soz.acikVar");
  const son = (durum.sozler ?? []).findLast((x) => x.kime === aktorId);
  if (son && durum.tur - son.verildi < SOZ.ara) return ileti("h.soz.yeni");
  return null;
}

/** Bir söz kabul edilirse aktörün teveccühüne eklenecek puan (söz güveniyle çarpılmadan önce). */
function hamDeger(durum, veri, aktorId, soz) {
  const k = durum.aktorler[aktorId];
  if (soz.tur === "akce") return Math.min(14, 4 + soz.deger * 0.3);
  if (soz.tur === "makam") return 10 + (veri.aktor[aktorId].ozellikler?.includes("hirsli") ? 3 : 0);
  if (soz.tur === "sefer") return k.sadakat[soz.hedef] < 40 ? 10 : 6;
  return 8;
}

/**
 * Oyuncunun bu kişiye şu an verebileceği sözler. Arayüz bu listeyi gösterir; serbest yazıdan çıkan söz de
 * ancak bu listedeki bir kalemle eşleşirse geçerlidir.
 */
export function sozSecenekleri(durum, veri, aktorId) {
  if (sozEngeli(durum, veri, aktorId)) return [];
  const p = durum.oyuncu;
  const s = durum.sehzadeler[p];
  const a = veri.aktor[aktorId];
  const k = durum.aktorler[aktorId];
  const liste = [];
  // Akçe: hazinenin ve vade içindeki gelirin kaldırabileceği kadar; ötesi inandırıcı değildir.
  const kaldirir = s.akce + Math.max(0, hamGelir(durum, veri, p)) * SOZ.vade.akce * 0.6;
  for (const deger of SOZ.akceBasamaklari) if (deger <= kaldirir) liste.push({ tur: "akce", hedef: null, deger });
  // Makam: uygun olduğu ve şu an oturmadığı divan makamları (dış güç makam almaz).
  if (a.tur !== "disguc") {
    for (const m of veri.makamSirasi) if (makamaUygun(veri, m, aktorId) && makamSahibi(durum, p, m) !== aktorId) liste.push({ tur: "makam", hedef: m, deger: null });
  }
  // Sefer: yaşayan bir kardeşin üstüne yürüme vaadi (âlimler ve tüccarlar sefer istemez).
  if (!["ulema", "tuccar"].includes(a.tur)) {
    for (const q of yasayanlar(durum)) if (q !== p && k.taraf !== q) liste.push({ tur: "sefer", hedef: q, deger: null });
  }
  // Aman: toprağı olan dış güce ya da kendi ilini tutan beye el uzatmama sözü.
  if (a.tur === "disguc" || (a.bolge && durum.bolgeler[a.bolge].sahip !== p)) liste.push({ tur: "aman", hedef: null, deger: null });
  return liste.map((x) => ({ ...x, vade: SOZ.vade[x.tur], puan: Math.round(hamDeger(durum, veri, aktorId, x) * sozGuveni(durum)) }));
}

/** Sözün kısa tarifi, ileti olarak; `sozMetni` bunun Türkçe metnidir. */
export function sozIletisi(veri, soz) {
  const kime = veri.aktor[soz.kime]?.ad ?? "";
  if (soz.tur === "akce") return ileti("soz.akce", { kime, n: soz.deger });
  if (soz.tur === "makam") return ileti("soz.makam", { kime, makam: veri.makam[soz.hedef].ad });
  if (soz.tur === "sefer") return ileti("soz.sefer", { kime, hedef: veri.sehzade[soz.hedef].ad });
  return ileti("soz.aman", { kime });
}

export function sozMetni(veri, soz) {
  return sozIletisi(veri, soz).metin;
}

const ayni = (a, b) => a.tur === b.tur && (a.hedef ?? null) === (b.hedef ?? null) && (a.deger ?? null) === (b.deger ?? null);

/** Söz verir (durumu değiştirir). Divan eylemi sayılır. */
export function sozVerIc(durum, veri, aktorId, soz) {
  const engel = sozEngeliIletisi(durum, veri, aktorId);
  if (engel) return { tamam: false, hata: engel.metin, hataM: engel.m };
  const secenek = sozSecenekleri(durum, veri, aktorId).find((x) => ayni(x, soz ?? {}));
  if (!secenek) return red("h.soz.verilemez");
  const p = durum.oyuncu;
  kayit(durum);
  const tk = (durum.turKaydi[p] ||= {});
  tk.ep = (tk.ep ?? 0) + 1;
  divanHarca(durum, p);
  const yeni = { id: ++durum.sozSayaci, kime: aktorId, tur: secenek.tur, hedef: secenek.hedef, deger: secenek.deger, verildi: durum.tur, sira: durum.gunluk.length, vade: durum.tur + secenek.vade, puan: secenek.puan, durum: "acik" };
  durum.sozler.push(yeni);
  lutufEkle(durum, aktorId, p, secenek.puan);
  gunlugeYaz(durum, {
    tip: "soz",
    kim: p,
    hedef: aktorId,
    veri: { id: yeni.id, tur: yeni.tur, vade: yeni.vade },
    ...ileti("g.soz.verdi", { kim: veri.sehzade[p].ad, soz: sozIletisi(veri, yeni), n: secenek.vade }),
  });
  return { tamam: true, soz: yeni };
}

function kapat(durum, veri, soz, tutuldu, neden) {
  const p = durum.oyuncu;
  const k = kayit(durum);
  const ad = veri.aktor[soz.kime].ad;
  soz.durum = tutuldu ? "tutuldu" : "bozuldu";
  soz.kapandi = durum.tur;
  if (tutuldu) {
    k.tutulan += 1;
    hafizaEkle(durum, soz.kime, p, 8);
    gunlugeYaz(durum, { tip: "soz_tutuldu", kim: p, hedef: soz.kime, veri: { id: soz.id, tur: soz.tur }, ...ileti("g.soz.tuttu", { kim: veri.sehzade[p].ad, soz: sozIletisi(veri, soz), kime: ad }) });
    return;
  }
  // Tutulmayan söz hafızaya yazılır ve ihanet olarak döner: teveccüh geri alınır, hatır kırılır, bağlılık bir anda düşer;
  // haber yayılır, herkes biraz soğur; söz güveni düşer.
  k.bozulan += 1;
  lutufEkle(durum, soz.kime, p, -(soz.puan + 6));
  hafizaEkle(durum, soz.kime, p, -25);
  const a = durum.aktorler[soz.kime];
  if (a.hayatta) a.sadakat[p] = Math.max(0, a.sadakat[p] - 15);
  if (durum.ittifak[p]?.[soz.kime]) delete durum.ittifak[p][soz.kime];
  for (const id of veri.aktorSirasi) if (id !== soz.kime) lutufEkle(durum, id, p, -2);
  mesruiyetEkle(durum, p, "hanedan", -2, ileti("n.sozTutulmadi"));
  gunlugeYaz(durum, {
    tip: "soz_bozuldu",
    kim: p,
    hedef: soz.kime,
    veri: { id: soz.id, tur: soz.tur, neden },
    ...ileti("g.soz.bozdu", { kim: veri.sehzade[p].ad, soz: sozIletisi(veri, soz), kime: ad }),
  });
}

/** Akçe sözünü yerine getirir (durumu değiştirir). Bedelsiz eylemdir; akçe hazineden çıkar. */
export function sozTutIc(durum, veri, id) {
  if (durum.sonuc) return red("h.oyunBitti");
  const soz = acikSozler(durum).find((x) => x.id === id);
  if (!soz || soz.tur !== "akce") return red("h.soz.akceYok");
  const s = durum.sehzadeler[durum.oyuncu];
  if (s.akce < soz.deger) return red("h.soz.hazine", { n: soz.deger });
  if (!durum.aktorler[soz.kime].hayatta) return red("h.soz.olmus");
  s.akce -= soz.deger;
  kapat(durum, veri, soz, true);
  return { tamam: true, soz };
}

/**
 * Sözden SONRA yazılmış günlük kayıtları. Sıra mevsime göre değil günlükteki yere göre tutulur: aynı mevsimde
 * sözden önce yapılan sefer sözü tutmuş saymaz, sözden önce salınan akın da amanı bozmuş saymaz.
 */
function sozdenSonra(durum, soz) {
  const bas = soz.sira ?? durum.gunluk.findIndex((g) => g.t > soz.verildi);
  return bas < 0 ? [] : durum.gunluk.slice(bas);
}

/** Oyuncu, söz verdikten sonra o kardeşin bir iline sefer açtı mı? */
function seferEtti(durum, soz) {
  const p = durum.oyuncu;
  return sozdenSonra(durum, soz).some((g) => g.kim === p && SEFER_KAYITLARI.has(g.tip) && g.hedef === soz.hedef);
}

/** Oyuncu, aman verdiği güce ya da beyin iline saldırdı ya da akın saldı mı? */
function amanBozuldu(durum, veri, soz) {
  const p = durum.oyuncu;
  const bolge = veri.aktor[soz.kime].bolge;
  return sozdenSonra(durum, soz).some((g) => {
    if (g.kim !== p) return false;
    if (g.tip === "akin" && g.hedef === soz.kime) return true;
    if (!SEFER_KAYITLARI.has(g.tip)) return false;
    return g.hedef === soz.kime || (bolge && g.veri?.bolge === bolge);
  });
}

/** Mevsim sonu: açık sözler tutuldu mu, vadesi doldu mu, çiğnendi mi? */
export function sozleriDenetle(durum, veri) {
  const p = durum.oyuncu;
  if (!durum.sehzadeler[p].hayatta) return;
  for (const soz of acikSozler(durum)) {
    const a = durum.aktorler[soz.kime];
    if (!a.hayatta) {
      // Söz verilen kişi öldüyse söz düşer: ne tutulmuş ne çiğnenmiş sayılır.
      soz.durum = "dustu";
      soz.kapandi = durum.tur;
      continue;
    }
    if (soz.tur === "makam" && makamSahibi(durum, p, soz.hedef) === soz.kime) kapat(durum, veri, soz, true);
    else if (soz.tur === "sefer" && !durum.sehzadeler[soz.hedef].hayatta) {
      // Kardeş öldüyse sefer sözü düşer.
      soz.durum = "dustu";
      soz.kapandi = durum.tur;
    } else if (soz.tur === "sefer" && seferEtti(durum, soz)) kapat(durum, veri, soz, true);
    else if (soz.tur === "aman" && amanBozuldu(durum, veri, soz)) kapat(durum, veri, soz, false, "saldiri");
    // Zindandaki ya da rehin tutulan şehzadeden söz beklenmez: vade, serbest kalana dek işlemez (aman zaten tutuluyor sayılır).
    else if (soz.tur !== "aman" && (durum.sehzadeler[p].durum === "tutsak" || durum.sehzadeler[p].emanet)) soz.vade += 1;
    // Vade: sözün verildiği mevsim dahil `vade` mevsim. Son mevsimin sonunda hâlâ açıksa süresi dolmuştur.
    else if (durum.tur + 1 >= soz.vade) kapat(durum, veri, soz, soz.tur === "aman", "vade");
  }
  const kapali = durum.sozler.filter((x) => x.durum !== "acik");
  if (kapali.length > SOZ.gecmis) {
    const atilacak = new Set(kapali.slice(0, kapali.length - SOZ.gecmis).map((x) => x.id));
    durum.sozler = durum.sozler.filter((x) => !atilacak.has(x.id));
  }
}

/** Arayüz için: oyuncunun söz defteri. */
export function sozDefteri(durum, veri) {
  const k = durum.sozKaydi ?? { tutulan: 0, bozulan: 0 };
  return {
    guven: sozGuveni(durum),
    tutulan: k.tutulan,
    bozulan: k.bozulan,
    aciklar: acikSozler(durum).map((x) => ({ ...x, ...sozIletisi(veri, x), kalan: x.vade - durum.tur, kimeAd: veri.aktor[x.kime].ad })),
    gecmis: (durum.sozler ?? []).filter((x) => x.durum !== "acik").map((x) => ({ ...x, ...sozIletisi(veri, x), kimeAd: veri.aktor[x.kime].ad })),
  };
}

// Dışa aktarılan yardımcılar yalnız test ve anlatı katmanı içindir.
export { ayni as sozAyni, bolgeleri as _bolgeleri, iHali as _iHali };
