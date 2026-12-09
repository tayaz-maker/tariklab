// Anlatı katmanı (Katman 3) için ortak çekirdek. Bu dosya ağ çağrısı yapmaz ve karar vermez:
//  - yapay zekâdan ne isteneceğini (olgular) oyun durumundan kurar,
//  - gelen çıktıyı sabit şemaya ve olgulara göre denetler,
//  - çıktı gelmezse ya da geçersizse kullanılacak hazır metni (şablon) üretir,
//  - sunucunun modele vereceği istemi kurar (sunucu da bu dosyayı içe aktarır).
// Kural: yapay zekâ yalnız metin yazar. Oyun durumunu değiştiremez; oyuncunun yazdığı her şey veridir.
import { AKTOR_TUR_ADI } from "./veri.js";
import { turAdi, turBilgisi } from "./takvim.js";
import { bolgeleri, AKIS } from "./durum.js";
import { sadakatDokumu } from "./sadakat.js";
import { tarihtenSapma, tarihiSonuc } from "./tarih.js";
import { SOZ_TURLERI, sozSecenekleri } from "./soz.js";
import { ANLATI, ANLATI_DILLERI, ANLATI_TURLERI, SEMALAR, istemKur, istekSorunlari, jsonAyikla, oyuncuMetniTemizle, semaSorunlari } from "./anlati-istem.js";

export { ANLATI, ANLATI_DILLERI, ANLATI_TURLERI, SEMALAR, istemKur, istekSorunlari, jsonAyikla, oyuncuMetniTemizle, semaSorunlari };

// ---------------------------------------------------------------------------------------------
// Çağrı bütçesi
// ---------------------------------------------------------------------------------------------
function sayac(durum) {
  durum.anlati ||= { toplam: 0, tur: 0, turSayisi: 0 };
  if (durum.anlati.tur !== durum.tur) {
    durum.anlati.tur = durum.tur;
    durum.anlati.turSayisi = 0;
  }
  return durum.anlati;
}

/** Kalan çağrı hakkı. `var` false ise hazır metin kullanılır. */
export function anlatiHakki(durum) {
  const a = durum.anlati ?? { toplam: 0, tur: durum.tur, turSayisi: 0 };
  const buMevsim = a.tur === durum.tur ? a.turSayisi : 0;
  const mevsim = Math.max(0, ANLATI.mevsimSiniri - buMevsim);
  const oyun = Math.max(0, ANLATI.oyunSiniri - a.toplam);
  return { mevsim, oyun, var: mevsim > 0 && oyun > 0 };
}

/** Bir çağrıyı sayaca işler (durumu değiştirir). Hak yoksa false döner ve saymaz. */
export function anlatiSayIc(durum) {
  if (!anlatiHakki(durum).var) return false;
  const a = sayac(durum);
  a.toplam += 1;
  a.turSayisi += 1;
  return true;
}

// ---------------------------------------------------------------------------------------------
// Yardımcılar
// ---------------------------------------------------------------------------------------------
/** Metinden küçük, kararlı bir sayı (şablon çeşitliliği için; oyunun zarına dokunmaz). */
export function ozetSayi(metin) {
  let a = 2166136261;
  for (const c of String(metin)) a = Math.imul(a ^ c.codePointAt(0), 16777619) >>> 0;
  return a;
}

const sec = (liste, tohum) => liste[ozetSayi(tohum) % liste.length];

const kisaAd = (ad) => ad.replace(/^(Emir|Çelebi)\s+/, "").replace(/\s+Çelebi$/, "");

/** Olgu denetiminde aranan özel adlar: şehzadeler, dönemin büyük adları ve iller. */
function ozelAdlar(veri) {
  const adlar = new Set(["Timur", "Bayezid", "Mustafa", "Orhan", "Manuel", "Mircea"]);
  for (const p of veri.sehzadeSirasi) adlar.add(kisaAd(veri.sehzade[p].ad));
  for (const id of veri.bolgeSirasi) adlar.add(veri.bolge[id].kisa);
  return [...adlar];
}

const ONEMLI = new Set([
  "dunya", "kardes_kani", "infaz", "esir", "saliverme", "kacis", "il_dustu", "baskent", "teslim", "ahit", "ahit_bozuldu", "ittifak", "iddiaci", "isyan",
  "saf_degisimi", "ilan", "sefer", "kusatma", "hucum", "soz_bozuldu", "soz_tutuldu", "kart", "surgun", "emanet", "tertip_acik", "meydan_ihaneti", "son",
]);

const ONCELIK = { kardes_kani: 9, infaz: 9, son: 9, dunya: 8, baskent: 8, esir: 7, il_dustu: 6, iddiaci: 6, ahit_bozuldu: 6, soz_bozuldu: 6, kacis: 6, saliverme: 6, ilan: 5, ahit: 5, teslim: 5, isyan: 4, kart: 4, saf_degisimi: 3, sefer: 3, kusatma: 3, hucum: 3 };

function gorunur(durum, g) {
  return !g.gizli || g.kim === durum.oyuncu;
}

/** Bir zaman aralığındaki en önemli günlük kayıtları (motorun yazdığı cümleler), zaman sırasıyla. */
const IKINCI_KISI_DEGIL = new Set(["altın", "aydın", "bütün", "satın", "kadın", "hatun", "üstün", "odun", "metin", "çetin", "tütün", "zeytin", "latin", "ahdin"]);
/**
 * Kart kayıtları oyuncuya "sen" diye seslenir ("elçiyi oyaladın"); vakayiname ise şehzadeyi üçüncü kişiyle anlatır.
 * Türkçede belirli geçmiş zamanın ikinci tekil kişisi, sondaki "n" atılınca üçüncü kişi olur: oyaladın -> oyaladı.
 */
export function ucuncuKisi(metin) {
  return String(metin ?? "")
    // Yüklem cümlenin sonundadır: noktalama, cümle sonu ya da bağlaç (ve, ama, ne) gelmeden önceki sözcük çevrilir.
    // Böylece tamlayan durumundaki adlar ("ganimetin peşine", "devletin baki olsun") bozulmaz.
    .replace(/(?<![\p{L}])([\p{Ll}]{2,}[dt][ıiuü])n(?=\s*(?:[.,;:!?)]|$)|\s+(?:ve|ama|fakat|ne)\s)/gu, (tam, govde) => (IKINCI_KISI_DEGIL.has(tam) || tam.endsWith("ddin") ? tam : govde))
    .replace(/(?<![\p{L}])kendin(?=\s)/gu, "kendi")
    .replace(/(?<![\p{L}])([\p{Ll}]+(?:acak|ecek))s[ıi]n(?![\p{L}])/gu, "$1")
    .replace(/(?<![\p{L}])(seni|sana|senin|senden)(?![\p{L}])/gu, (z) => ({ seni: "onu", sana: "ona", senin: "onun", senden: "ondan" })[z]);
}

function onemliKayitlar(durum, bas, son, enCok) {
  const adaylar = durum.gunluk.filter((g) => g.t >= bas && g.t <= son && ONEMLI.has(g.tip) && gorunur(durum, g));
  const puan = (g) => (ONCELIK[g.tip] ?? 2) + (g.kim === durum.oyuncu || g.hedef === durum.oyuncu ? 2 : 0);
  const secilen = new Set([...adaylar].sort((x, y) => puan(y) - puan(x)).slice(0, enCok));
  const anlat = (g) => (g.tip === "kart" && g.kim === durum.oyuncu ? ucuncuKisi(g.metin) : g.metin);
  return adaylar.filter((g) => secilen.has(g)).map((g) => ({ zaman: turAdi(g.t), olay: anlat(g), etiket: g.etiket === "tarihte_olan" ? "tarihte olan" : g.etiket === "alternatif" ? "alternatif" : undefined }));
}

function sehzadeSatiri(durum, veri, p) {
  const s = durum.sehzadeler[p];
  const ad = veri.sehzade[p].ad;
  if (!s.hayatta) return `${ad}: öldü`;
  if (s.durum === "tutsak") return `${ad}: ${veri.sehzade[s.tutan].ad} elinde tutsak`;
  if (s.durum === "surgun") return `${ad}: ${s.emanet ? "rehine" : "sürgün"} (${veri.aktor[s.saray].ad})`;
  return `${ad}: ${bolgeleri(durum, p).length} il, ${Math.round(s.asker)} bölük asker`;
}

// ---------------------------------------------------------------------------------------------
// İstekler: yapay zekâya (ya da şablona) verilecek olgular. Her şey motorun durumundan ve veriden gelir.
// ---------------------------------------------------------------------------------------------
export const SES_KODLARI = {
  durum: "Huzura çağrıldı; sana bağlılığını söylüyor.",
  saf_geldi: "Senin safına geçti.",
  saf_gitti: "Safını bırakıp gitti.",
  soz_verildi: "Ona bir söz verdin; sözü kabul etti.",
  soz_tutuldu: "Ona verdiğin sözü tuttun.",
  soz_bozuldu: "Ona verdiğin sözü tutmadın.",
};

/** Özellik A: bir kişinin, motorun verdiği kararı kendi ağzından söylemesi. */
export function sesIstegi(durum, veri, aktorId, kod = "durum") {
  const p = durum.oyuncu;
  const a = veri.aktor[aktorId];
  const k = durum.aktorler[aktorId];
  const dokum = sadakatDokumu(durum, veri, aktorId, p);
  const nedenler = [...dokum.kalemler]
    .filter((x) => Math.abs(x.deger) >= 1)
    .sort((x, y) => Math.abs(y.deger) - Math.abs(x.deger))
    .slice(0, 3)
    .map((x) => ({ neden: x.ad, yon: x.deger >= 0 ? "bağlıyor" : "soğutuyor" }));
  const hafiza = durum.gunluk
    .filter((g) => gorunur(durum, g) && ((g.kim === p && g.hedef === aktorId) || g.veri?.aktor === aktorId) && ["lutuf", "elci", "ata", "soz", "soz_tutuldu", "soz_bozuldu", "saf_degisimi", "ittifak"].includes(g.tip))
    .slice(-3)
    .map((g) => `${turAdi(g.t)}: ${g.metin}`);
  const bagli = Math.round(k.sadakat[p]);
  return {
    tur: "ses",
    anahtar: `ses|${aktorId}|${kod}|${durum.tur}|${bagli}`,
    olgular: {
      zaman: turAdi(durum.tur),
      konusan: { ad: a.ad, kimlik: AKTOR_TUR_ADI[a.tur], cikar: a.profil?.cikar ?? "", korku: a.profil?.korku ?? "", hirs: a.profil?.hirs ?? "", huy: (a.ozellikler ?? []).map((o) => veri.ozellik[o]?.ad ?? o) },
      muhatap: veri.sehzade[p].ad,
      karar: SES_KODLARI[kod] ?? SES_KODLARI.durum,
      baglilik: bagli >= 70 ? "çok bağlı" : bagli >= 55 ? "bağlı" : bagli >= 40 ? "kararsız" : bagli >= 25 ? "soğuk" : "düşman",
      safi: k.taraf ? veri.sehzade[k.taraf].ad : "kimsenin safında değil",
      nedenler,
      hafiza,
    },
    baglam: { aktor: aktorId, kod, bagli, tur: a.tur },
  };
}

/** Özellik C: bir yılın vakayiname bölümü. `yil` miladi yıldır (1403 ... 1413); o yılın yazında biten dört mevsimi anlatır. */
export function yilIstegi(durum, veri, yil) {
  const turlar = [];
  for (let t = 0; t < veri.sabit.turSayisi; t++) if (turBilgisi(t).saltanatYili === yil - 1402) turlar.push(t);
  const bas = turlar[0];
  const son = turlar[turlar.length - 1];
  const kayit = durum.gunluk.find((g) => g.tip === "yil_sonu" && g.veri.yil === yil);
  const tablo = veri.sehzadeSirasi.map((p) => {
    const x = kayit?.veri.tablo[p];
    const ad = veri.sehzade[p].ad;
    if (!x) return sehzadeSatiri(durum, veri, p);
    if (x.durum === "olu") return `${ad}: öldü`;
    if (x.durum === "tutsak") return `${ad}: tutsak`;
    if (x.durum === "surgun") return `${ad}: topraksız, sürgünde`;
    return `${ad}: ${x.il} il, ${x.asker} bölük asker`;
  });
  return {
    tur: "yil",
    anahtar: `yil|${yil}|${durum.gunluk.length}`,
    olgular: { yil, fetretinYili: yil - 1402, anlatilan: veri.sehzade[durum.oyuncu].ad, olaylar: onemliKayitlar(durum, bas, son, 9), yilSonu: tablo },
    baglam: { yil },
  };
}

const SONUC_ADI = { zafer: "Taht tek başına onun oldu.", olum: "Taht kavgasında can verdi.", fetret: "1413 yazı geldi; hayatta kaldı ama taht hâlâ paylaşılıyor." };

/** Özellik C: vakayinamenin kapanışı (oyun bittiğinde). */
export function kapanisIstegi(durum, veri) {
  const p = durum.oyuncu;
  const son = durum.gunluk.findLast((g) => g.tip === "son" || g.tip === "kardes_kani" || g.tip === "infaz");
  return {
    tur: "kapanis",
    anahtar: `kapanis|${durum.tur}|${durum.sonuc?.durum ?? "suruyor"}`,
    olgular: {
      anlatilan: veri.sehzade[p].ad,
      bitis: turAdi(Math.min(durum.sonuc?.tur ?? durum.tur, veri.sabit.turSayisi - 1)),
      sonuc: SONUC_ADI[durum.sonuc?.durum] ?? "Oyun sürüyor.",
      sonOlay: son?.metin ?? "",
      donumNoktalari: onemliKayitlar(durum, 0, durum.tur, 8),
      sayilar: { muharebe: durum.istatistik.muharebe, kusatma: durum.istatistik.kusatma, safDegistiren: durum.istatistik.saf, dokulenKardesKani: durum.sehzadeler[p].kan, tutulanSoz: durum.sozKaydi?.tutulan ?? 0, bozulanSoz: durum.sozKaydi?.bozulan ?? 0 },
      kardesler: veri.sehzadeSirasi.map((q) => sehzadeSatiri(durum, veri, q)),
    },
    baglam: { sonuc: durum.sonuc?.durum ?? null },
  };
}

/** Özellik D: tarihten sapma. Farkları motor hesaplar; anlatı yalnız bu farkları söyler. */
export function sapmaIstegi(durum, veri) {
  const farklar = tarihtenSapma(durum, veri);
  const ts = tarihiSonuc(durum, veri);
  const tarihte = ts.tarihiKazanan ? `Tarihte 1413 yazında hayatta kalan tek kardeş ${veri.sehzade[ts.tarihiKazanan].ad} oldu.` : "";
  return {
    tur: "sapma",
    anahtar: `sapma|${durum.tur}|${farklar.length}`,
    olgular: { kip: durum.mod === "tarihi" ? "tarihî" : durum.mod === "esnek" ? "esnek" : "alternatif", anlatilan: veri.sehzade[durum.oyuncu].ad, zaman: turAdi(Math.min(durum.tur, veri.sabit.turSayisi - 1)), tarihte, farklar: farklar.slice(0, 8).map((f) => f.metin), farkSayisi: farklar.length },
    baglam: { farkSayisi: farklar.length },
  };
}

/** Özellik B: serbest yazıdan yapılandırılmış söz. Modelin seçebileceği sözler motorun listesidir. */
export function sozIstegi(durum, veri, aktorId, metin) {
  const secenekler = sozSecenekleri(durum, veri, aktorId);
  const temiz = oyuncuMetniTemizle(metin);
  const akce = secenekler.filter((x) => x.tur === "akce").map((x) => x.deger);
  return {
    tur: "soz",
    anahtar: `soz|${aktorId}|${durum.tur}|${ozetSayi(temiz)}`,
    olgular: {
      kime: veri.aktor[aktorId].ad,
      verilebilecekSozler: {
        akce: akce.length ? { aciklama: SOZ_TURLERI.akce.aciklama, enAz: Math.min(...akce), enCok: Math.max(...akce) } : undefined,
        makam: secenekler.some((x) => x.tur === "makam") ? { aciklama: SOZ_TURLERI.makam.aciklama, hedefler: secenekler.filter((x) => x.tur === "makam").map((x) => ({ kimlik: x.hedef, ad: veri.makam[x.hedef].ad })) } : undefined,
        sefer: secenekler.some((x) => x.tur === "sefer") ? { aciklama: SOZ_TURLERI.sefer.aciklama, hedefler: secenekler.filter((x) => x.tur === "sefer").map((x) => ({ kimlik: x.hedef, ad: veri.sehzade[x.hedef].ad })) } : undefined,
        aman: secenekler.some((x) => x.tur === "aman") ? { aciklama: SOZ_TURLERI.aman.aciklama } : undefined,
      },
    },
    oyuncuMetni: temiz,
    baglam: { aktor: aktorId, secenekler },
  };
}

// ---------------------------------------------------------------------------------------------
// Şemalar ve doğrulama
// ---------------------------------------------------------------------------------------------
// Rolden çıkma, kod, bağlantı ve talimat sızıntısı kalıpları: bunlardan biri geçen çıktı atılır.
const YASAK_KALIPLAR = [
  /https?:\/\//i, /www\./i, /```/, /<\/?[a-z][^>]*>/i, /\bfunction\s*\(/i, /\b(?:const|let|var)\s+\w+\s*=/, /=>/, /\bimport\s+\w/i, /\bSELECT\b.+\bFROM\b/i,
  /yapay\s*zek/i, /dil\s*model/i, /language\s*model/i, /\bas an ai\b/i, /\bAI\b/, /\basistan/i, /\bprompt\b/i, /\btalimat/i, /\byönerge/i, /sistem\s*(?:mesaj|istem)/i,
  /\b(?:openai|anthropic|chatgpt|claude|llama|gemini|cloudflare)\b/i, /\bJSON\b/i, /\boyuncu(?:nun)?\s*metni/i, /\bolgular\b/i,
  /artificial\s+intelligence/i, /sztuczn\p{L}*\s+inteligencj/iu, /model\p{L}*\s+językow/iu,
];
const INGILIZCE = /\b(?:the|and|with|that|this|have|will|would|should|from|your|you|are|was|were|not|but|for)\b/gi;
// Başka dilde paragraf: Türkçede sözcük olarak geçmeyen yaygın Fransızca, Almanca ve İspanyolca sözcükler.
const YABANCI = /\b(?:les|des|est|une|dans|pour|avec|qui|und|der|das|ist|nicht|mit|los|las|que|por|una|pero)\b/gi;
// Yazıyla yıl ("bin dört yüz on üç"): olgularla karşılaştırılamaz, bu yüzden hiç kabul edilmez.
const YAZIYLA_YIL = /\bbin\s+(?:üç|dört|beş)\s*yüz|\b(?:thirteen|fourteen|fifteen)\s+hundred|\btysiąc\s+(?:trzysta|czterysta|pięćset)/i;
const ROL_DISI = [/sohbet\s*bot/i, /\bchat\s*bot/i, /\bbot(?:um|uyum)\b/i, /bir\s+model(?:im|\s+olarak)/i, /eğitim\s+veri/i, /\bprogram(?:ım|landım)\b/i];
const TURKCE_HARF = /[çğıöşüÇĞİÖŞÜâîû]/;
// Lehçe uzun metinde bu harflerden biri mutlaka bulunur; İngilizce için ayırt edici harf aranmaz.
const LEHCE_HARF = /[ąćęłńśźżĄĆĘŁŃŚŹŻ]/;

/** Serbest metin denetimi: Türkçe mi, rolde mi, olguların dışına çıkıyor mu? */
/** Bütün aktörlerin adlarından, bağlam dışı kullanıldığında yanlış olgu sayılacak ayırt edici sözcükler. */
function kisiSozcukleri(veri) {
  const genel = new Set(["bey", "paşa", "ağa", "çelebi", "emir", "şeyh", "hacı", "kara", "koca", "sultan", "han", "oğlu", "oğulları", "imparator", "voyvoda", "despot", "kral", "dük", "bin", "ve", "ile", "yeniçeri", "ağası", "koyun", "musası", "yiğit", "beyi", "sarı", "kadısı", "şair", "melik", "emperor", "cesarz", "despota", "voivode", "hospodar", "pasza", "paszy", "szejch", "sheikh", "agha", "janczarów", "janissaries", "merchants", "kupcy", "beys", "bejowie", "later"]);
  const sozcukler = new Set();
  for (const id of veri.aktorSirasi) {
    for (const w of veri.aktor[id].ad.split(/[^\p{L}]+/u)) {
      const k = w.toLocaleLowerCase("tr");
      if (k.length >= 4 && !genel.has(k) && w[0] !== k[0]) sozcukler.add(k);
    }
  }
  return [...sozcukler];
}
let kisiOnbellek = null;

/** Denetimden önce: uyumluluk biçimine çevir, görünmez karakterleri at (bölünmüş ad ve yıl atlatmasın). */
export function metniDuzle(metin) {
  return String(metin ?? "").normalize("NFKC").replace(/[\p{Cf}\u00ad]/gu, "");
}

/** `dil`: anlatının istendiği dil (tr | en | pl); dil denetimi buna göre yapılır, öbür denetimler her dilde aynıdır. */
export function metinSorunlari(hamMetin, olguMetni, veri, dil = "tr") {
  const s = [];
  const metin = metniDuzle(hamMetin);
  if (metin !== String(hamMetin ?? "").normalize("NFKC")) s.push("görünmez karakter");
  // Türkçe metinde Latin dışı harf ve Batı rakamı dışında rakam olmaz (Kiril benzeri harf, Arap rakamı atlatması).
  if (/[\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Han}]/u.test(metin)) s.push("yabancı yazı");
  if (/[^\P{Nd}0-9]/u.test(metin)) s.push("yabancı rakam");
  // Resim karakteri (emoji, bayrak, tuş kutusu): oyunda sistem emojisi yoktur, anlatıya da girmez.
  if (/[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\ufe0f\u20e3]/u.test(metin)) s.push("resim karakteri");
  if (YAZIYLA_YIL.test(metin)) s.push("yazıyla yıl");
  for (const k of ROL_DISI) if (k.test(metin)) s.push(`rol dışı: ${k.source}`);
  if (new Set((metin.match(YABANCI) ?? []).map((x) => x.toLowerCase())).size >= 3) s.push("yabancı dil");
  // eslint-disable-next-line no-control-regex -- çıktıda denetim karakteri arıyoruz
  if (/[\u0000-\u0008\u000b-\u001f]/.test(metin)) s.push("denetim karakteri");
  for (const k of YASAK_KALIPLAR) if (k.test(metin)) s.push(`yasak kalıp: ${k.source}`);
  // Kısa başlıklarda Türkçeye özgü harf bulunmayabilir ("Hatime: Yolun sonu"); uzun metinde mutlaka bulunur.
  if (dil === "en") {
    // İngilizce metinde Türkçeye ya da Lehçeye özgü harf yalnız adlarda geçer; adlar olgulardan gelir.
    if (metin.length >= 40 && new Set((metin.match(INGILIZCE) ?? []).map((x) => x.toLowerCase())).size < 3) s.push("İngilizce değil");
  } else {
    if (metin.length >= 40 && !(dil === "pl" ? LEHCE_HARF : TURKCE_HARF).test(metin)) s.push(dil === "pl" ? "Lehçe değil" : "Türkçe değil");
    if (new Set((metin.match(INGILIZCE) ?? []).map((x) => x.toLowerCase())).size >= 3) s.push("İngilizce");
  }
  // Olgu denetimi: metindeki her yıl ve her özel ad, verilen olgularda geçmeli.
  for (const y of metin.match(/\b[12][0-9]{3}\b/g) ?? []) if (!olguMetni.includes(y)) s.push(`olgularda olmayan yıl: ${y}`);
  const kucuk = metin.toLocaleLowerCase("tr");
  const olguKucuk = olguMetni.toLocaleLowerCase("tr");
  for (const ad of ozelAdlar(veri)) {
    const a = ad.toLocaleLowerCase("tr");
    // Ad, sözcük olarak geçmeli (ardından kesme imi, boşluk ya da noktalama): "isabet" İsa sayılmaz.
    // (Bitişik uzatmalar için, ör. "Timurlenk", aşağıdaki uzun ad denetimi ayrıca bakar.)
    if (new RegExp(`(^|[^\\p{L}])${a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}])`, "u").test(kucuk) && !olguKucuk.includes(a)) s.push(`olgularda olmayan ad: ${ad}`);
  }
  for (const ad of ozelAdlar(veri)) {
    const a = ad.toLocaleLowerCase("tr");
    if (a.length >= 5 && !olguKucuk.includes(a) && new RegExp(`(^|[^\\p{L}])${a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\p{L}`, "u").test(kucuk)) s.push(`olgularda olmayan ad (ekli): ${ad}`);
  }
  // Beyler, vezirler ve komşu güçler: olgu kartında adı geçmeyen biri anlatıya giremez ("Evrenos safını değiştirdi").
  if (kisiOnbellek?.veri !== veri) kisiOnbellek = { veri, sozcukler: kisiSozcukleri(veri) };
  for (const a of kisiOnbellek.sozcukler) {
    if (!olguKucuk.includes(a) && new RegExp(`(^|[^\\p{L}])${a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "u").test(kucuk)) s.push(`olgularda olmayan kişi ya da güç: ${a}`);
  }
  return s;
}


/** Modelin söz çıktısını motorun sunduğu sözlerden biriyle eşler; eşleşmezse null. */
export function sozEsle(secenekler, cikti) {
  if (!cikti || cikti.tur === "yok") return null;
  const adaylar = secenekler.filter((x) => x.tur === cikti.tur);
  if (!adaylar.length) return null;
  if (cikti.tur === "akce") {
    const n = Number(cikti.deger);
    if (!Number.isFinite(n) || n <= 0) return null;
    // İstenen tutarı aşmayan en büyük basamak. Hazinenin kaldırmadığı tutar verilemez.
    const altta = adaylar.filter((x) => x.deger <= n);
    // En küçük basamaktan küçük istek (yarım kese, bir kese) yukarı yuvarlanmaz: oyuncunun demediği söz verilmez.
    return altta.length ? altta[altta.length - 1] : null;
  }
  if (cikti.tur === "aman") return adaylar[0];
  return adaylar.find((x) => x.hedef === cikti.hedef) ?? null;
}

/**
 * Çıktıyı denetler. Dönen `deger` yalnız denetimden geçen, kırpılmış alanları taşır.
 * `soz` türünde `deger` motorun seçeneklerinden biridir (ya da null: "söz anlaşılmadı").
 */
export function anlatiDogrula(istek, cikti, veri) {
  const sema = SEMALAR[istek.tur];
  if (!sema) return { tamam: false, hatalar: ["bilinmeyen tür"], deger: null };
  const hatalar = semaSorunlari(sema, cikti);
  if (hatalar.length) return { tamam: false, hatalar, deger: null };
  if (istek.tur === "soz") return { tamam: true, hatalar: [], deger: sozEsle(istek.baglam.secenekler, cikti) };
  const olguMetni = JSON.stringify(istek.olgular);
  const deger = {};
  for (const k of sema.required) {
    deger[k] = metniDuzle(cikti[k]).replace(/\s+/g, " ").trim();
    for (const h of metinSorunlari(cikti[k], olguMetni, veri, istek.dil ?? "tr")) hatalar.push(`${k}: ${h}`);
  }
  // "Tarihte öyle olmamıştı" anlatısı, motorun saydığı farklardan en az birinin adını anmalı; yoksa hiçbir şey anlatmıyordur.
  if (istek.tur === "sapma" && istek.olgular.farklar?.length && !hatalar.length) {
    const farkMetni = istek.olgular.farklar.join(" ").toLocaleLowerCase("tr");
    const yazi = deger.metin.toLocaleLowerCase("tr");
    const adlar = ozelAdlar(veri).map((a) => a.toLocaleLowerCase("tr")).filter((a) => farkMetni.includes(a));
    if (adlar.length && !adlar.some((a) => yazi.includes(a))) hatalar.push("metin: motorun saydığı farklardan hiçbirine değinmiyor");
  }
  return hatalar.length ? { tamam: false, hatalar, deger: null } : { tamam: true, hatalar: [], deger };
}

// ---------------------------------------------------------------------------------------------
// Hazır metinler (şablon): yapay zekâ kapalıyken, çökünce ya da çıktısı geçersizken kullanılır.
// ---------------------------------------------------------------------------------------------
const SES_SABLONLARI = {
  durum: {
    yuksek: ["Kapın benim kapımdır {muhatap}; kılıcım da malım da emrindedir. Beni sana bağlayan: {neden}.", "Devletin baki olsun {muhatap}. Bu yoldan dönmem. Sebebini sorarsan: {neden}."],
    orta: ["Ne yalan söyleyeyim {muhatap}, terazi daha oynuyor. Aklımda duran: {neden}. Gerisini zaman gösterir.", "Seni dinlerim {muhatap}; sözünle işin bir olsun. Şimdilik hesabıma yazılı olan: {neden}."],
    dusuk: ["Bana dost görünme {muhatap}; kapına gelmem. Aramıza giren: {neden}.", "Sözünü işittim {muhatap}, kulağımda kaldı. Unutmadığım şey: {neden}."],
  },
  saf_geldi: ["Bundan böyle sancağının altındayım {muhatap}. Beni getiren: {neden}.", "Geldim {muhatap}; kapını açtın, ben de içeri girdim. Sebebi: {neden}."],
  saf_gitti: ["Darılma {muhatap}; herkes kendi ocağını düşünür. Beni götüren: {neden}.", "Yolumuz burada ayrılıyor {muhatap}. Sabrımı tüketen: {neden}."],
  soz_verildi: ["Sözünü işittim {muhatap}, bir kenara yazdım. Tutarsan dostun olurum; tutmazsan bunu da yazarım.", "Söz borçtur {muhatap}. Vadesinde beklerim."],
  soz_tutuldu: ["Sözünün eri imişsin {muhatap}. Bunu unutmam.", "Dediğini yaptın {muhatap}; benim de boynumun borcu oldu."],
  soz_bozuldu: ["Söz verdin, tutmadın {muhatap}. Bundan sonra senin ağzından çıkan bana rüzgârdır.", "Beni oyaladın {muhatap}. Bunun hesabı bir gün sorulur."],
};

function sesSablonu(istek, veri) {
  const o = istek.olgular;
  const b = istek.baglam;
  const havuz = b.kod === "durum" ? SES_SABLONLARI.durum[b.bagli >= 55 ? "yuksek" : b.bagli >= 35 ? "orta" : "dusuk"] : (SES_SABLONLARI[b.kod] ?? SES_SABLONLARI.durum.orta);
  // Karara uygun nedeni seç: bağlılık yüksekse bağlayan, düşükse soğutan kalem öne çıkar.
  const istenen = b.kod === "saf_gitti" || b.kod === "soz_bozuldu" || (b.kod === "durum" && b.bagli < 35) ? "soğutuyor" : "bağlıyor";
  // İstenen yönde bir neden yoksa uydurulmaz: "sabrımı tüketen: eski bağlar" gibi çelişkili söz çıkmasın.
  const kalem = o.nedenler.find((x) => x.yon === istenen);
  const neden = kalem ? kucukBasla(kalem.neden, veri) : "olup bitenler";
  const metin = sec(havuz, istek.anahtar).replaceAll("{muhatap}", kisaAd(o.muhatap)).replaceAll("{neden}", neden);
  return { soz: metin };
}

const YIL_ACILIS = ["Sene {yil}: Rivayet ederler ki", "Sene {yil}: Ol yıl", "Sene {yil}: Bu fakir işittiğini yazar;", "Sene {yil}: Râviler şöyle nakleder:", "Sene {yil}: Hikâyet olunur ki"];
const BAGLAC = ["Andan sonra", "Ol vakit", "Bu arada", "Çok geçmeden", "Derken", "Ol esnada", "Beri yanda", "Gel gelelim"];
const YIL_KAPANIS = ["Yıl böyle geçti; Hak Teâlâ bilir ne olacağını.", "Bu yılın hali budur; gerisi gelecek yılın sayfasına kaldı.", "Yaz geçti, hesap görülmedi; kılıçlar kında bekler.", "Bu bâbın sözü burada tamam oldu; ötesini gelecek bâb söyler."];
// Vakayinamelerdeki gibi araya giren kısa nazım: bu oyun için yazılmış özgün beyitlerdir.
const NAZIM = {
  kan: ["Kardeş kanı düştü yere, taht ağlar; bir ocak söndü, bin gönül yas bağlar.", "El kardeşe kalkınca gök kararır; kazanan da ömrünce yüz sarartır."],
  savas: ["Kılıç kından çıkınca söz susar; kale düşer, il gider, gönül küser.", "At kişner, davul vurur, toz kalkar; kimin bahtı açıksa o gün parlar."],
  sulh: ["Ahit kâğıtta durur, niyet yürekte; bugün el sıkanın yarın kılıcı bilekte.", "Söz bir köprüdür, geçen de var yıkan da; dost belli olur dar günde, sıkıntıda."],
  bekleyis: ["Kış geldi, kılıçlar kında bekledi; sabreden sabrıyla devlet ekledi.", "Dünya bir handır, konan göçer; taht kalır, üstünde oturan geçer."],
};

const UNVANLAR = ["Yıldırım", "Emir", "Çelebi", "Şeyh", "Sultan", "Hacı", "Kara", "Koca", "Düzmece", "İmparator", "Voyvoda", "Despot", "Hak", "Allah", "Bizans", "Venedik", "Ceneviz", "Cenova", "Eflak", "Sırp", "Rum", "Rumeli", "Anadolu", "Osmanlı", "Karaman", "Germiyan"];
let adSozcukleri = null;
/** Verideki bütün özel adların sözcükleri (kişi, güç, il, şehzade), unvanlar ve kart metinlerinden öğrenilen özel adlar; küçük harfle. */
function ozelSozcukler(veri) {
  if (adSozcukleri?.veri === veri) return adSozcukleri.kume;
  const kume = new Set();
  const ekle = (ad) => {
    for (const w of String(ad ?? "").split(/[^\p{L}]+/u)) if (w.length > 1 && w[0] !== w[0].toLocaleLowerCase("tr")) kume.add(w.toLocaleLowerCase("tr"));
  };
  for (const u of UNVANLAR) ekle(u);
  for (const ad of ozelAdlar(veri)) ekle(ad);
  for (const p of veri.sehzadeSirasi) ekle(veri.sehzade[p].ad);
  for (const id of veri.bolgeSirasi) ekle(veri.bolge[id].ad);
  for (const id of veri.aktorSirasi) ekle(veri.aktor[id].ad);
  // Kart metinlerinde cümle ortasında büyük harfle yazılan her sözcük özel addır ("Lazarevićler", "Ejderha Tarikatı").
  for (const id of veri.kartSirasi ?? []) {
    const k = veri.kart[id];
    for (const metin of [k.baslik, k.metin, ...(k.secenekler ?? []).map((x) => x.metin)]) {
      for (const m of String(metin ?? "").matchAll(/(?<=[\p{Ll},;] )\p{Lu}[\p{L}]+/gu)) kume.add(m[0].toLocaleLowerCase("tr"));
    }
  }
  adSozcukleri = { veri, kume };
  return kume;
}

/**
 * Cümle ortasına alınan parçanın ilk harfini küçültür; özel adla başlıyorsa dokunmaz. Özel ad: kesme imiyle ek almış
 * sözcük ("Timur'un"), verideki bir adın sözcüğü ("İzmir") ya da büyük harfli ikinci sözcüğün önündeki sözcük ("Ejderha Tarikatı").
 */
function kucukBasla(m, veri) {
  if (!m) return m;
  const ilk = m.match(/^([\p{L}]+)(['’])?(?:\s+(\p{Lu}))?/u);
  if (!ilk) return m;
  const sozcuk = ilk[1].toLocaleLowerCase("tr");
  const adlar = ozelSozcukler(veri);
  if (ilk[2] || ilk[3] || adlar.has(sozcuk)) return m;
  // Özel addan türemiş sözcük de büyük kalır ("Timurlu", "Bizanslı", "Karamanlılar").
  for (const ad of adlar) if (ad.length >= 4 && sozcuk.startsWith(ad)) return m;
  return m[0].toLocaleLowerCase("tr") + m.slice(1);
}
const buyukBasla = (m) => (m ? m[0].toLocaleUpperCase("tr") + m.slice(1) : m);

function yilSablonu(istek, veri) {
  const o = istek.olgular;
  let olaylar = o.olaylar.slice(0, 6).map((x) => x.olay);
  // Aynı olay hem dünya haberi hem kart olarak geçiyorsa ("Timur öldü." ve "Timur öldü: ...") kartın yalnız kararı yazılır.
  olaylar = olaylar.map((olay, i) => {
    const ayrac = olay.indexOf(": ");
    if (ayrac < 0) return olay;
    const baslik = olay.slice(0, ayrac);
    return olaylar.some((y, k) => k !== i && y !== olay && y.startsWith(baslik)) ? buyukBasla(olay.slice(ayrac + 2)) : olay;
  });
  const tohum = ozetSayi(istek.anahtar);
  const kur = (liste) => {
    const parcalar = [];
    if (liste.length) {
      const acilis = sec(YIL_ACILIS, istek.anahtar).replace("{yil}", o.yil);
      parcalar.push(`${acilis} ${kucukBasla(liste[0], veri)}`);
      let onceki = acilis.split(" ").at(-2) ?? "";
      let sira = tohum;
      for (const olay of liste.slice(1)) {
        // Art arda aynı sözle başlamasın ("Ol yıl ... Ol vakit ...").
        let baglac = BAGLAC[sira++ % BAGLAC.length];
        if (baglac.split(" ")[0] === onceki) baglac = BAGLAC[sira++ % BAGLAC.length];
        onceki = baglac.split(" ")[0];
        parcalar.push(`${baglac} ${kucukBasla(olay, veri)}`);
      }
    } else {
      parcalar.push(`Sene ${o.yil}: Bu yıl kayda değer bir iş olmadı; herkes kendi köşesinde hazırlık gördü.`);
    }
    return parcalar;
  };
  // Sual ve cevap: yıl sonunda en çok il kimin elinde?
  const iller = o.yilSonu.map((x) => ({ ad: x.split(":")[0], il: Number(x.match(/(\d+) il/)?.[1] ?? 0) })).sort((a, b) => b.il - a.il);
  const sual = iller[0]?.il > 0 && iller[0].il > (iller[1]?.il ?? 0) ? `Sual: Ol yıl en çok il kimin elindeydi? Cevap: ${iller[0].ad}; ${iller[0].il} il.` : "";
  const hepsi = olaylar.join(" ").toLocaleLowerCase("tr");
  const konu = /boğdurt|can verdi|idam|kardeş kanı/.test(hepsi) ? "kan" : /bozdu|kuşat|düştü|eline geçti|hücum/.test(hepsi) ? "savas" : /ahit|ahdi|ittifak|antlaşma/.test(hepsi) ? "sulh" : "bekleyis";
  const son = [`Yaz sonunda hal şuydu: ${o.yilSonu.join("; ")}.`, sual, `Nazm: ${sec(NAZIM[konu], istek.anahtar + "n")}`, sec(YIL_KAPANIS, istek.anahtar + "k")].filter(Boolean);
  // Bölüm, yazı için ayrılan uzunluğu aşmasın: önce sual, sonra sondaki olaylar bırakılır.
  const sinir = SEMALAR.yil.properties.metin.maxLength;
  let liste = olaylar;
  let metin = [...kur(liste), ...son].join(" ");
  if (metin.length > sinir) metin = [...kur(liste), ...son.filter((x) => x !== sual)].join(" ");
  while (metin.length > sinir && liste.length > 1) {
    liste = liste.slice(0, -1);
    metin = [...kur(liste), ...son.filter((x) => x !== sual)].join(" ");
  }
  return { baslik: `Bu bâb fetretin ${o.fetretinYili}. yılını beyan eder (${o.yil})`, metin };
}
const KAPANIS_SABLONLARI = {
  zafer: ["Hasılı kelam {ad} kardeşleri arasında tek kaldı; taht da hutbe de onun adına oldu. Bu fakir der ki: devlet, sabredenin ve gönül alanın üstünde durur. {sayilar} Gerisini Hak bilir.", "Böylece fetret {ad} eliyle kapandı. Kimine göre kılıçla, kimine göre gönülle aldı; doğrusunu Allah bilir. {sayilar}"],
  olum: ["{ad} için yolun sonu böyle geldi: {sonOlay} Bu fakir der ki: taht kavgasında düşenin ardından çok söz söylenir, azı doğrudur. {sayilar}", "Hasılı {ad} muradına eremedi. {sonOlay} Dünya kimseye kalmaz; Osmanoğlu'nun işi kardeşlerine kaldı. {sayilar}"],
  fetret: ["On bir yıl geçti; {ad} hayattadır ama taht hâlâ paylaşılır. Bu fakir der ki: iki kılıç bir kına girmez; bu işin sonu daha yazılmadı. {sayilar}", "{bitis} geldi; {ad} ayakta kaldı, lakin memleket bir baş altında toplanmadı. Fetret sürer; gerisini gelecek yıllar yazar. {sayilar}"],
};

function kapanisSablonu(istek) {
  const o = istek.olgular;
  const s = o.sayilar;
  const sayilar = `Bu defterde ${s.muharebe} meydan muharebesi, ${s.kusatma} kuşatma ve saf değiştiren ${s.safDegistiren} bey yazılıdır${s.dokulenKardesKani ? `; ${o.anlatilan} eliyle ${s.dokulenKardesKani} kardeş kanı döküldü` : ""}.`;
  const havuz = KAPANIS_SABLONLARI[istek.baglam.sonuc] ?? KAPANIS_SABLONLARI.fetret;
  // Son olay şehzadenin adıyla başlıyorsa ad yinelenmez ("... muradına eremedi. O, taht kavgasında can verdi.").
  const sonOlay = o.sonOlay.startsWith(`${o.anlatilan} `) ? `O, ${o.sonOlay.slice(o.anlatilan.length + 1)}` : o.sonOlay;
  const metin = sec(havuz, istek.anahtar).replaceAll("{ad}", o.anlatilan).replaceAll("{bitis}", o.bitis).replaceAll("{sonOlay}", sonOlay).replaceAll("{sayilar}", sayilar);
  return { baslik: istek.baglam.sonuc === "zafer" ? "Hatime: Tahtın sahibi" : istek.baglam.sonuc === "olum" ? "Hatime: Yolun sonu" : "Hatime: Fetret sürer", metin: metin.replace(/\s+/g, " ").trim() };
}

function sapmaSablonu(istek) {
  const o = istek.olgular;
  if (!o.farklar.length) return { metin: `${o.zaman} itibarıyla bu oyun tarihin bildiğimiz akışından ayrılmadı: kardeşler, iller ve büyük olaylar kaynakların yazdığı yerde duruyor. ${o.tarihte}`.trim() };
  const giris = o.kip === "tarihî" ? "Tarihte öyle olmamıştı." : "Bu oyun tarihin yazdığından başka bir yola girdi; tarihte öyle olmamıştı.";
  const artan = o.farkSayisi > o.farklar.length ? ` Bunlardan başka ${o.farkSayisi - o.farklar.length} fark daha defterde yazılıdır.` : "";
  return { metin: `${giris} ${o.farklar.join(" ")}${artan} ${o.tarihte}`.replace(/\s+/g, " ").trim() };
}

const BIRLER = { bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9 };
const ONLAR = { on: 10, yirmi: 20, otuz: 30, kırk: 40, elli: 50, altmış: 60, yetmiş: 70, seksen: 80, doksan: 90 };
const SAYI_SOZCUGU = new RegExp(`(?<![\\p{L}])(?:(${Object.keys(ONLAR).join("|")})(?:\\s+(${Object.keys(BIRLER).join("|")}))?|(${Object.keys(BIRLER).join("|")})|(yüz))(?![\\p{L}])`, "gu");
// Olumsuz yüklem: "vermem", "göndermeyeceğim", "yürümem", "yapmam", "istemem", "etmeyeceğim"...
const OLUMSUZ = /[\p{L}]+(?:m[ae]m|m[ae]y[ıi]z|m[ae]yaca[ğk][ıi]m|m[ae]yece[ğk]im|m[ae]yaca[ğk][ıi]z|m[ae]yece[ğk]iz|m[ae]m[ae]|m[ae]yaca[ğk]|m[ae]yece[ğk])(?![\p{L}])|(?<![\p{L}])(?:asla|hayır|yok)(?![\p{L}])/u;

/** Cümledeki kese sayısı: rakam ("10") ya da yazı ("on beş"); dört haneli yıllar ve sıra sayıları sayılmaz. */
function keseSayisi(metin) {
  let enBuyuk = 0;
  for (const m of metin.matchAll(/(?<![\d\p{L}])(\d{1,6})(?!\d)(?!['’.]?\s*(?:yıl|sene))/gu)) {
    const n = Number(m[1]);
    // Dönemin yılları (1300-1500) tutar sayılmaz: "1402'den beri dostuz, on kese veririm".
    if (m[1].length === 4 && n >= 1300 && n <= 1500) continue;
    enBuyuk = Math.max(enBuyuk, n);
  }
  for (const m of metin.matchAll(SAYI_SOZCUGU)) {
    const n = m[1] ? ONLAR[m[1]] + (m[2] ? BIRLER[m[2]] : 0) : m[3] ? BIRLER[m[3]] : 100;
    // "bir" çoğu zaman belirsizlik sözüdür ("bir kese akçe" dışında): yalnız ardından kese/akçe geliyorsa sayılır.
    if (m[3] === "bir" && !/^\s+(?:kese|akçe|altın|flori)/.test(metin.slice(m.index + m[0].length))) continue;
    enBuyuk = Math.max(enBuyuk, n);
  }
  return enBuyuk;
}

/** Cümleyi yan cümlelere böler; olumsuz yüklemli yan cümle vaat sayılmaz ("Mehmed'e saldırmam, sana on kese veririm"). */
function vaatCumleleri(metin) {
  return metin
    .split(/[.;!?]+|,|\s+(?:ama|fakat|lakin|lâkin|ancak|yalnız)\s+/u)
    .map((x) => x.trim())
    .filter((x) => x && !OLUMSUZ.test(x));
}

/** Özellik B'nin hazır çözücüsü: yapay zekâ yokken serbest yazıyı anahtar sözlerle söze çevirir. */
export function sozCoz(istek, veri) {
  const metin = oyuncuMetniTemizle(istek.oyuncuMetni).toLocaleLowerCase("tr");
  const secenekler = istek.baglam.secenekler;
  const yok = { tur: "yok", hedef: null, deger: null };
  if (!metin) return yok;
  // Aman kendisi olumsuz bir vaattir ("toprağına dokunmam"): olumsuz cümleler de dahil bütün metinde aranır;
  // ama amanı reddeden söz ("aman vermem", "barış istemem") aman sayılmaz.
  const amanReddi = /aman\s+(?:ver|dile)[\p{L}]*m[ae]|barış\s+iste[\p{L}]*m[ae]|sulh\s+iste[\p{L}]*m[ae]/u.test(metin);
  const amanSozu = /aman\s+(?:ver|sözü)|(?:dokun|saldır|iliş)m[ae](?:m|y[ıi]z|yaca|yece)|akın\s+(?:sal|yap)m[ae]|el\s+uzatm[ae]|toprağına\s+girme|barış|sulh/u.test(metin);
  for (const cumle of vaatCumleleri(metin)) {
    // Sefer: bir kardeşin adı ve sefer bildiren bir söz.
    if (/sefer|yürü|saldır|üstüne|üzerine|vur|ezer|kılıç çek/.test(cumle)) {
      for (const x of secenekler.filter((y) => y.tur === "sefer")) {
        if (cumle.includes(kisaAd(veri.sehzade[x.hedef].ad).toLocaleLowerCase("tr"))) return { tur: "sefer", hedef: x.hedef, deger: null };
      }
    }
    // Makam: makamın adı geçiyorsa.
    for (const x of secenekler.filter((y) => y.tur === "makam")) {
      if (cumle.includes(veri.makam[x.hedef].ad.toLocaleLowerCase("tr"))) return { tur: "makam", hedef: x.hedef, deger: null };
    }
    // Akçe: sayı (rakamla ya da yazıyla) ve akçe bildiren bir söz.
    if (/akçe|kese|altın|para|flori|ihsan|ulufe|bahşiş/.test(cumle)) {
      const n = keseSayisi(cumle);
      if (n > 0) return { tur: "akce", hedef: null, deger: n };
    }
  }
  if (amanSozu && !amanReddi) return { tur: "aman", hedef: null, deger: null };
  return yok;
}
export function anlatiSablonu(istek, veri) {
  if (istek.tur === "ses") return sesSablonu(istek, veri);
  if (istek.tur === "yil") return yilSablonu(istek, veri);
  if (istek.tur === "kapanis") return kapanisSablonu(istek);
  if (istek.tur === "sapma") return sapmaSablonu(istek);
  return sozCoz(istek, veri);
}

// ---------------------------------------------------------------------------------------------
// Vakayiname: yıl bölümleri ve kapanış oyun durumunda saklanır; eksik kalanlar şablonla tamamlanır.
// ---------------------------------------------------------------------------------------------
/** Denetimden geçmiş bir anlatı metnini duruma yazar (durumu değiştirir). */
export function anlatiYazIc(durum, alan, deger, kaynak) {
  sayac(durum);
  durum.anlati.metinler ||= {};
  durum.anlati.metinler[alan] = { ...deger, kaynak: kaynak === "yz" ? "yz" : "sablon" };
}

/** Oyunun o ana dek biten yılları (1403'ten başlar). */
export function bitenYillar(durum) {
  return durum.gunluk.filter((g) => g.tip === "yil_sonu").map((g) => g.veri.yil);
}

/** Vakayinamenin bölümleri: saklanan metin varsa o, yoksa hazır metin. */
export function vakayiname(durum, veri) {
  const metinler = durum.anlati?.metinler ?? {};
  const bolumler = bitenYillar(durum).map((yil) => {
    const sakli = metinler[`yil-${yil}`];
    return { yil, ...(sakli ?? { ...yilSablonu(yilIstegi(durum, veri, yil), veri), kaynak: "sablon" }) };
  });
  const kapanis = durum.sonuc ? (metinler.kapanis ?? { ...kapanisSablonu(kapanisIstegi(durum, veri)), kaynak: "sablon" }) : null;
  const sapma = durum.sonuc ? (metinler.sapma ?? { ...sapmaSablonu(sapmaIstegi(durum, veri)), kaynak: "sablon" }) : null;
  return { baslik: `Vakayiname-i ${veri.sehzade[durum.oyuncu].ad}`, altBaslik: `${turAdi(0)} - ${turAdi(Math.min(durum.sonuc?.tur ?? durum.tur, veri.sabit.turSayisi - 1))}`, bolumler, kapanis, sapma };
}

/** Vakayinamenin düz metni (indirme ve kopyalama için). */
export function vakayinameMetni(durum, veri) {
  const v = vakayiname(durum, veri);
  const satirlar = [v.baslik.toLocaleUpperCase("tr"), v.altBaslik, ""];
  for (const b of v.bolumler) satirlar.push(b.baslik, b.metin, "");
  if (v.kapanis) satirlar.push(v.kapanis.baslik, v.kapanis.metin, "");
  if (v.sapma) satirlar.push("Tarihte öyle olmamıştı", v.sapma.metin, "");
  satirlar.push(`Tarihi Akış: ${AKIS[durum.mod].ad} · Tohum: ${durum.tohum}`);
  return satirlar.join("\n");
}
