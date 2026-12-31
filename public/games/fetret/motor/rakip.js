import { zarAralik } from "./rng.js";
import { ILK_YIL_AMANI } from "./kardes.js";
import {
  ahitBul, bolgeleri, ulkeBuyuklugu, gucPayi, gucPaylari, hamGelir, icerde, ittifakli, kusatmasi, makamSahibi, serbestler, taraftarlar, yasayanlar, musaYolda, akis, KOL } from "./durum.js";
import { askerKotasi, divanFiyatlari, gecerliEylemler, orduTavani } from "./eylemler.js";
import { bogazAcik } from "./sadakat.js";
import { garnizonToplami, kaleArdinda, konakIcinde, muharebeToplami, seferHedefleri, seferTahmini, tahtSehri, teslimOlacaklar } from "./savas.js";
import { sucOrtaklari, tertipBasariOlasiligi } from "./tertip.js";
import { AHIT_KURALI, ahitCikariBitti, ahitDegerlendir } from "./ahit.js";
import { enGucluRakip } from "./kosul.js";
import { disGucTehditleri, ilFetihTehdidi, ilinEskiSahibi } from "./disguc.js";
import { talepPrimi } from "./hizip.js";
import { HEDEF, etkinHedef, hedefIli } from "./hedef.js";
import { UCRETLI, gelirToplami, giderToplami, ucretliBedeli, ucretliSayisi } from "./ekonomi.js";

/**
 * Rakip şehzadelerin (ve oyuncu yerine oynayan botun) karar kuralları. Dil modeli değil, düz puanlama:
 * her geçerli eylem kişilik, tehdit, hazine ve cepheye göre puanlanır, en yüksek puanlı seçilir.
 * Tohumlu küçük bir sarsıntı oyunların birbirinin kopyası olmasını önler.
 */

/** Tarihî modda rakiplerin tarihteki yönelimleri: zorlamaz, yalnız hedef değerini eğer. */
function tamEgilim(durum, veri, p, bolgeId) {
  const t = durum.tur;
  const yaka = veri.bolge[bolgeId].yaka;
  if (p === "suleyman") {
    if (yaka === "anadolu") return t < 5 ? -60 : t <= 12 ? 16 : 0;
  } else if (p === "mehmed") {
    if (t <= 4 && (bolgeId === "ankara" || bolgeId === "eskisehir" || bolgeId === "bolu")) return 10;
    if (t >= 2 && t <= 6 && bolgeId === "bursa") return 14;
    if (yaka === "rumeli" && t < 34) return -60;
  } else if (p === "musa") {
    if (yaka === "rumeli" && t >= 24) return 18;
  }
  return 0;
}

/** Tarihî önyargı, Tarihi Akış ayarının ağırlığıyla çarpılır: Sıkı tam, Esnek yarım, Serbest sıfır. */
function tarihiEgilim(durum, veri, p, bolgeId) {
  const a = akis(durum).agirlik;
  return a ? tamEgilim(durum, veri, p, bolgeId) * a : 0;
}

/** Bu kadar kin biriktiren kardeş karşısındakini öncelikli hedef sayar (ahit de kabul etmez). */
export const KIN_ESIGI = 30;
/** Bu kadar kin suikasta götürür; altı iftira ve isyan kışkırtmayla yetinir. */
export const KAN_DAVASI = 80;
/** Kinle kurulan iki tertip arasında geçmesi gereken mevsim. */
export const KIN_TERTIP_ARASI = 12;
const KIN_ESIK_TABANI = 1.05;
/** Geç oyunda rakibin ordusunun bulunduğu ile verilen öncelik: `baslangic` mevsiminden sonra mevsim başına `taban`; iki kardeş kalınca `ikiKisi`. */
/** Oyuncu yerine oynayan botun ihtiyatı (denge ölçümü için): güç payı `zayif`ın altındayken güçlüyü hedef almaz; kendisinin `oran` katı güçlü kardeşe `esik` kadar daha yüksek üstünlükle yürür. */
export const BOT_IHTIYAT = { zayif: 0.22, oran: 1.3, esik: 0.3 };
export const ORDU_AVI = { baslangic: 24, taban: 1.5, ikiKisi: 10 };
const BOZGUN_HAFIZASI = 6;
/** Rakibin ordusunu meydanda aramanın önceliği: savaşı bitiren il toplamak değil, kardeşin ordusunu bozmaktır. */
export const MEYDAN_ARAYISI = { taban: 8, gec: 6 };

export function hedefDegeri(durum, veri, p, bolgeId, ayar) {
  const s = durum.sehzadeler[p];
  const k = veri.sehzade[p].kisilik;
  const il = veri.bolge[bolgeId];
  const b = durum.bolgeler[bolgeId];
  const rakip = b.sahip && durum.sehzadeler[b.sahip] ? b.sahip : null;
  let deger = il.gelir * 1.5 + (il.payitaht ? 6 : 0) + (il.donanma ? 3 : 0);
  // Merkez düşünce teslim olacak sursuz çevre iller de hesaba girer (savas.js teslimOlacaklar).
  for (const id of teslimOlacaklar(durum, veri, bolgeId)) deger += veri.bolge[id].gelir * 1.5;
  if (rakip) {
    // Kin hedef seçer: kin bağlanan kardeş öncelikli hedeftir ("öldürmezsen o seni hedef alır").
    const kin = Math.max(0, s.kin[rakip] ?? 0);
    deger += 4 + kin / 2 + (kin >= KIN_ESIGI ? 8 : 0);
    // Güçlüye karşı birleşme: ağır basan kardeş öncelikli hedef, zayıfı ezmek ikinci iş.
    // Oyuncu yerine oynayan bot zayıfken devle boğuşmaz: güçlüyü hedef almak güçlülerin işidir.
    if (!(ayar.oyuncuBotu && gucPayi(durum, veri, p) < BOT_IHTIYAT.zayif)) deger += (gucPayi(durum, veri, rakip) - 0.3) * 40;
    const ahit = ahitBul(durum, p, rakip);
    if (ahit?.tur === "ittifak") deger -= 40;
    // Son hesaplaşma: yıllar geçtikçe il kapmak yetmez, kardeşin ordusu aranır (1410-1413'ün meydanları gibi).
    if (durum.sehzadeler[rakip].konum === bolgeId) deger += ORDU_AVI.taban * Math.max(0, durum.tur - ORDU_AVI.baslangic) + (yasayanlar(durum).length === 2 ? ORDU_AVI.ikiKisi : 0);
  } else if (b.sahip && veri.aktor[b.sahip]) {
    // Komşunun elimden aldığı il: geri almak boş il toplamaktan değerlidir (ahit kurulursa komşu kendisi geri verir).
    deger += ilinEskiSahibi(durum, bolgeId) === p ? 10 : k.saldirganlik > 0.8 ? 0 : -8;
    if (ittifakli(durum, p, b.sahip)) deger -= 60;
  } else {
    deger += 3 + (b.asi?.iddiaci ? 6 : 0);
  }
  if (veri.sehzade[p].yurt.includes(bolgeId)) deger += 8;
  if (!ayar.oyuncuBotu) deger += tarihiEgilim(durum, veri, p, bolgeId);
  // Hedef güdümü: rakip, etkin hedefinin gösterdiği ile küçük bir öncelik verir (zorlamaz).
  if (!ayar.oyuncuBotu && hedefIli(veri, etkinHedef(durum, veri, p), bolgeId)) deger += HEDEF.ilPrimi;
  // Zorluk: rakipler oyuncunun illerini daha çok (zor) ya da daha az (kolay) gözetir.
  if (!ayar.oyuncuBotu && durum.bolgeler[bolgeId].sahip === durum.oyuncu) deger += veri.zorluk[durum.zorluk].oyuncuHedef;
  return deger;
}

export function seferEsigi(durum, veri, p, bolgeId, tahmin, ayar) {
  const s = durum.sehzadeler[p];
  const k = veri.sehzade[p].kisilik;
  const b = durum.bolgeler[bolgeId];
  const rakip = b.sahip && durum.sehzadeler[b.sahip] ? b.sahip : null;
  let esik = rakip ? k.esik - durum.tur * 0.009 - (durum.tur >= 36 ? 0.12 : 0) : 1.15;
  if (rakip && tahmin.tip === "garnizon") esik = Math.min(esik, 1.2);
  // Kin gözü karartır: kinli kardeş daha elverişsiz oranda da saldırır (60 kin: eşik 0,3 düşer),
  // ama kazanamayacağı savaşa girmez: kin eşiği 1,05'in altına indiremez.
  const kin = rakip ? Math.max(0, s.kin[rakip] ?? 0) : 0;
  if (kin > 0 && esik > KIN_ESIK_TABANI) esik = Math.max(KIN_ESIK_TABANI, esik - Math.min(0.3, kin / 200));
  // Yakın zamanda eli boş döndüğü ile yeniden yürümeden önce belirgin bir üstünlük arar (aynı duvara baş vurmaz).
  if (s.sonBozgun?.bolge === bolgeId && durum.tur - s.sonBozgun.tur < BOZGUN_HAFIZASI) esik += 0.5;
  if (rakip && yasayanlar(durum).length === 2) esik -= 0.15;
  // Sürgün bir avuç adamla sefere çıkmaz; kin bağladığı kardeşe karşı daha azıyla da dener.
  if (s.durum === "surgun" && s.asker < (kin >= KIN_ESIGI ? 11 : 16)) esik += 5;
  if (Number.isInteger(s.sonSefer) && durum.tur - s.sonSefer < 2 && tahmin.tip === "meydan") esik += 0.2;
  if (ayar.oyuncuBotu) {
    esik -= 0.08; // oyuncu yerine oynayan bot kazanmak için oynar: biraz daha atak
    // ...ama aklı başında bir oyuncu gibi: kendisinden belirgin güçlü kardeşe ancak açık bir üstünlükle yürür.
    if (rakip && gucPayi(durum, veri, rakip) > gucPayi(durum, veri, p) * BOT_IHTIYAT.oran) esik += BOT_IHTIYAT.esik;
  }
  else {
    // Zorluk: rakiplerin genel sefer eşiği ve (ayrıca) oyuncuya yürümek için aradıkları üstünlük.
    const z = veri.zorluk[durum.zorluk];
    esik += z.rakipEsik + (rakip === durum.oyuncu ? z.oyuncuyaEsik : 0);
  }
  const ahit = rakip ? ahitBul(durum, p, rakip) : null;
  if (ahit) {
    // Ahit bağlar; ama rakip, çıkarı bittiğinde (ortak tehdit kalktı, kendisi belirgin güçlü) açık bir üstünlükle ahdi bozmayı göze alır.
    // Oyuncu yerine oynayan bot sözünde durur (denge ölçümü kuralı).
    if (!ayar.oyuncuBotu && ahitCikariBitti(durum, veri, p, rakip)) esik = Math.max(esik, ahit.tur === "ittifak" ? AHIT_KURALI.ittifakEsik : AHIT_KURALI.esik);
    else esik = durum.tur >= 36 ? Math.max(esik, 2) : 99;
  }
  if (durum.bayraklar.kirsehir && rakip && durum.sehzadeler.suleyman.hayatta && [p, rakip].sort().join("-") === "mehmed-musa") esik += 1;
  // Zorluk, kardeşlerin oyuncuya ne kadar erken yürüdüğüdür: kolayda ilk mevsimlerde yürümezler. Oyuncu ilk taşı atarsa
  // (kin eşiği aşılırsa) bu mühlet biter.
  if (!ayar.oyuncuBotu && rakip === durum.oyuncu && durum.tur < veri.zorluk[durum.zorluk].oyuncuyaIlkTur && kin < KIN_ESIGI) esik = Math.max(esik, 99);
  return esik;
}

/** Kendi illeri üzerinden (boğaz açıksa boğazdan) iki il arasındaki konak sayısı. */
function yolUzakligi(durum, veri, p, baslangic, hedefler) {
  if (hedefler.has(baslangic)) return 0;
  const gorulen = new Map([[baslangic, 0]]);
  const kuyruk = [baslangic];
  for (let i = 0; i < kuyruk.length; i++) {
    const simdi = kuyruk[i];
    for (const k of veri.komsu[simdi]) {
      if (durum.bolgeler[k.id].sahip !== p || gorulen.has(k.id)) continue;
      if (k.bogaz && !bogazAcik(durum, veri, p, k.bogaz)) continue;
      gorulen.set(k.id, gorulen.get(simdi) + 1);
      if (hedefler.has(k.id)) return gorulen.get(k.id);
      kuyruk.push(k.id);
    }
  }
  return Infinity;
}

function sinirdakiIllerim(durum, veri, p, bolgeId) {
  const liste = new Set();
  for (const k of veri.komsu[bolgeId]) {
    if (durum.bolgeler[k.id].sahip !== p) {
      // Kalenin ardındaki kasabanın içinden kaleye yürünür: kasabaya komşu illerim de bu kalenin sınırındadır.
      if (!k.bogaz && kaleArdinda(durum, veri, k.id) === bolgeId) for (const k2 of veri.komsu[k.id]) if (!k2.bogaz && durum.bolgeler[k2.id].sahip === p) liste.add(k2.id);
      continue;
    }
    if (k.bogaz && !bogazAcik(durum, veri, p, k.bogaz)) continue;
    liste.add(k.id);
  }
  return liste;
}

/** Şehzadenin elinde tuttuğu merkez: taht şehri, yoksa bir payitaht, yoksa en gelirli ili. */
function merkezIl(durum, veri, p) {
  const benim = bolgeleri(durum, p);
  if (!benim.length) return null;
  const taht = tahtSehri(veri, p);
  if (taht && benim.includes(taht)) return taht;
  return benim.find((b) => veri.bolge[b].payitaht) ?? benim.slice().sort((x, y) => veri.bolge[y].gelir - veri.bolge[x].gelir || (x < y ? -1 : 1))[0];
}

/** İki il bir konak içinde mi (komşu ya da iki küçük il ötesi)? `yalnizKendi`: yol şehzadenin kendi illerinden geçmeli. */
function komsuMu(durum, veri, p, a, b, yalnizKendi = false) {
  return a === b || konakIcinde(durum, veri, p, a, b, { yalnizKendi });
}

/** Merkezi, ordu başında değilken düşürebilecek kadar yakın ve güçlü rakip ordular. */
function merkezTehditleri(durum, veri, p, merkez) {
  const liste = [];
  let garnizon;
  for (const q of serbestler(durum)) {
    if (q === p || ahitBul(durum, p, q)) continue;
    const r = durum.sehzadeler[q];
    if (r.durum !== "hukumdar" || !r.konum || r.asker < 6 || !komsuMu(durum, veri, q, r.konum, merkez) || r.konum === merkez) continue;
    garnizon ??= garnizonToplami(durum, veri, merkez);
    if (muharebeToplami(durum, veri, q, merkez, "saldiran") >= garnizon * 0.9) liste.push(q);
  }
  return liste;
}

/** Bu mevsimin ordu hamlesi: huruç, yardım, hücum, sefer, merkeze dönüş, cepheye yürüyüş ya da akın. Yoksa null. */
/** Tarihî modda rakip Musa tarihteki ana hattı izler: Eflak'a çıkana dek (ya da 1410'a dek) sürgünde bekler. */
export function tarihiBekleyis(durum, p) {
  return p === "musa" && p !== durum.oyuncu && Boolean(akis(durum).senaryo) && durum.sehzadeler[p].durum === "surgun" && !durum.bayraklar.musaGecti && durum.tur < 30;
}

export function yzOrduHamlesi(durum, veri, p, ayar = {}) {
  const s = durum.sehzadeler[p];
  const k = veri.sehzade[p].kisilik;
  const eylemler = gecerliEylemler(durum, veri, p, { sinif: "ordu" });
  if (!eylemler.length) return null;
  if (tarihiBekleyis(durum, p)) return null;
  const seferler = seferHedefleri(durum, veri, p);

  const ice = icerde(durum, p);
  if (ice) {
    const t = seferTahmini(durum, veri, p, ice, "huruc", false);
    return t.oran >= 0.9 && eylemler.some((e) => e.tip === "sefer") ? { tip: "sefer", hedef: ice } : null;
  }

  const hukumdar = s.durum === "hukumdar";
  const merkez = hukumdar ? merkezIl(durum, veri, p) : null;
  const tehditler = merkez ? merkezTehditleri(durum, veri, p, merkez) : [];
  // Merkez tehdit altındayken ordu merkezde ya da komşusunda durmalıdır (komşudan karşılamaya yetişir).
  const guvenli = (b) => !tehditler.length || komsuMu(durum, veri, p, b, merkez, true);

  let enIyi = null;
  const dene = (eylem, puan) => {
    const p2 = puan + zarAralik(durum, 0, 3);
    if (enIyi === null || p2 > enIyi.puan) enIyi = { eylem, puan: p2 };
  };

  // Kuşatılan ile yardım.
  for (const h of seferler) {
    if (h.tur !== "yardim") continue;
    const t = seferTahmini(durum, veri, p, h.bolge, "yardim", false);
    if (t.oran >= 0.95) dene({ tip: "sefer", hedef: h.bolge }, 60 + veri.bolge[h.bolge].gelir + (h.bolge === merkez ? 20 : 0) + (t.oran - 0.95) * 20);
  }

  // Yürüyen kuşatma: bitirebiliyorsan hücum et, tehlike yoksa sürdür; ev tehlikedeyse bırakıp dön.
  const kusatilan = kusatmasi(durum, p);
  if (kusatilan) {
    const S = muharebeToplami(durum, veri, p, kusatilan, "saldiran");
    const G = garnizonToplami(durum, veri, kusatilan);
    const evTehlikede = !guvenli(kusatilan) || bolgeleri(durum, p).some((b) => durum.kusatmalar[b] && (b === merkez || veri.sehzade[p].yurt.includes(b)));
    const hucumOlur = eylemler.some((e) => e.tip === "hucum");
    if (hucumOlur && S >= G * 1.35 * (evTehlikede ? 1.1 : 1.3)) return { tip: "hucum" };
    if (!evTehlikede) return enIyi?.eylem ?? null; // kuşatmayı sürdür (ordu yerinde kalır)
  }

  // Sefer hedefleri.
  for (const h of seferler) {
    if (h.tur !== "saldiri") continue;
    const t = seferTahmini(durum, veri, p, h.bolge, "saldiri", false);
    const esik = seferEsigi(durum, veri, p, h.bolge, t, ayar);
    if (t.oran < esik) continue;
    let puan = 22 + (Math.min(t.oran, 2.2) - esik) * 25 * (0.5 + k.saldirganlik) + hedefDegeri(durum, veri, p, h.bolge, ayar) - (t.kusatmaGerekir ? 3 : 0);
    // Rakibin ordusunu meydanda yakalamak, boş il toplamaktan değerlidir: savaşı bitiren budur.
    if (t.tip === "meydan") puan += MEYDAN_ARAYISI.taban + (durum.tur >= 24 ? MEYDAN_ARAYISI.gec : 0);
    const sahip = durum.bolgeler[h.bolge].sahip;
    const tehdidinKendisi = tehditler.includes(sahip) && durum.sehzadeler[sahip].konum === h.bolge;
    if (!guvenli(h.bolge) && !tehdidinKendisi) puan -= 30;
    dene({ tip: "sefer", hedef: h.bolge }, puan);
  }
  if (enIyi && enIyi.puan > 20) return enIyi.eylem;

  // Akın mevsimi: gazi huylu (ya da gazilerin gönlünü yitirmiş) şehzade, evi tehdit altında değilse her bahar akın salar.
  const akinlar = eylemler.filter((e) => e.tip === "akin" && !ittifakli(durum, p, e.hedef));
  const akinci = akinlar.length > 0 && (k.saldirganlik > 0.6 || s.mesruiyet.gazi < 30) && !s.siyasetler.includes("ahde_vefa");
  if (akinci && durum.tur % 4 === 2 && !tehditler.length) return akinlar[0];

  // Yürüyüş: tehlikedeki ile, tehdit altındaki merkeze ya da cepheye.
  const adaylar = eylemler.filter((e) => e.tip === "intikal").map((e) => e.hedef);
  if (adaylar.length && hukumdar) {
    const benim = bolgeleri(durum, p);
    // 1) Kuşatılan ilimin yanına git.
    for (const b of benim) {
      if (!durum.kusatmalar[b]) continue;
      const yakin = sinirdakiIllerim(durum, veri, p, b);
      const hedef = adaylar.find((a) => yakin.has(a));
      if (hedef) dene({ tip: "intikal", hedef }, 40 + veri.bolge[b].gelir + (b === merkez ? 20 : 0));
    }
    // 2) Merkez tehdit altında ve ordu uzakta: merkeze (ya da ona en yakın ile) dön.
    if (tehditler.length && !guvenli(s.konum)) {
      const hedefler = new Set([merkez]);
      const simdiki = yolUzakligi(durum, veri, p, s.konum, hedefler);
      let enAday = null;
      for (const a of adaylar) {
        const d = yolUzakligi(durum, veri, p, a, hedefler);
        if (d < simdiki && (!enAday || d < enAday.d)) enAday = { a, d };
      }
      if (enAday) dene({ tip: "intikal", hedef: enAday.a }, 45);
    }
    // 2b) Kırgın bir komşu, ordunun uzak olduğu bir ili almaya hazırlanıyor: o ile (ya da yanına) dön.
    for (const t of disGucTehditleri(durum, veri, p)) {
      if (t.duzey === "dusuk") continue;
      const hedefler = new Set([t.bolge]);
      const simdiki = yolUzakligi(durum, veri, p, s.konum, hedefler);
      let enAday = null;
      for (const a of adaylar) {
        if (!guvenli(a)) continue;
        const d = yolUzakligi(durum, veri, p, a, hedefler);
        if (d < simdiki && (!enAday || d < enAday.d)) enAday = { a, d };
      }
      if (enAday) dene({ tip: "intikal", hedef: enAday.a }, 18 + veri.bolge[t.bolge].gelir);
    }
    // 3) En değerli erişilebilir hedefin sınırına yürü (merkezi açıkta bırakmadan).
    let enHedef = null;
    for (const bolgeId of veri.bolgeSirasi) {
      if (durum.bolgeler[bolgeId].sahip === p || durum.kusatmalar[bolgeId]) continue;
      const sinir = sinirdakiIllerim(durum, veri, p, bolgeId);
      if (!sinir.size || sinir.has(s.konum)) continue;
      const t = seferTahmini(durum, veri, p, bolgeId, "saldiri", false);
      const esik = seferEsigi(durum, veri, p, bolgeId, t, ayar);
      if (t.oran < esik) continue;
      const puan = hedefDegeri(durum, veri, p, bolgeId, ayar) + (Math.min(t.oran, 2) - esik) * 20;
      if (!enHedef || puan > enHedef.puan) enHedef = { bolgeId, sinir, puan };
    }
    if (enHedef) {
      const simdiki = yolUzakligi(durum, veri, p, s.konum, enHedef.sinir);
      let enAday = null;
      for (const a of adaylar) {
        if (!guvenli(a)) continue;
        const d = yolUzakligi(durum, veri, p, a, enHedef.sinir);
        if (d < simdiki && (!enAday || d < enAday.d)) enAday = { a, d };
      }
      if (enAday) dene({ tip: "intikal", hedef: enAday.a }, 15 + enHedef.puan * 0.5);
    }
  }
  if (enIyi) return enIyi.eylem;
  // Yapacak başka iş yoksa akın.
  if (akinci) return akinlar[0];
  return null;
}

function enGucluKomsuTehdidi(durum, veri, p) {
  const s = durum.sehzadeler[p];
  let en = 0;
  for (const q of serbestler(durum)) {
    if (q === p) continue;
    en = Math.max(en, durum.sehzadeler[q].asker * (1 + (durum.sehzadeler[q].kin[p] ?? 0) / 100));
  }
  return s.durum === "hukumdar" ? en : en * 0.3;
}

function karsiYakadaRakip(durum, veri, p) {
  const benim = bolgeleri(durum, p);
  if (!benim.length) return false;
  const yaka = veri.bolge[benim[0]].yaka;
  if (benim.some((b) => veri.bolge[b].yaka !== yaka || veri.bolge[b].donanma)) return false;
  for (const q of serbestler(durum)) {
    if (q === p) continue;
    const iller = bolgeleri(durum, q);
    if (iller.length && iller.every((b) => veri.bolge[b].yaka !== yaka)) return true;
  }
  return false;
}

/**
 * Sürgündeki şehzade için bir saraydan dönüş kapısı olan en yakın saraya kaç konak var (dost saraylar üzerinden;
 * bağlılığı 45'in altındaki saraydan geçilmez). Yol yoksa Infinity.
 */
function kapiyaUzaklik(durum, veri, p, bas, kapilar) {
  const gorulen = new Set([bas]);
  let sinir = [bas];
  for (let d = 0; sinir.length && d < 6; d++) {
    if (sinir.some((x) => kapilar[x])) return d;
    const sonraki = [];
    for (const x of sinir)
      for (const y of veri.saray[x].gecis) {
        if (gorulen.has(y) || !durum.aktorler[y]?.hayatta || (durum.aktorler[y].sadakat[p] ?? 0) < 45) continue;
        gorulen.add(y);
        sonraki.push(y);
      }
    sinir = sonraki;
  }
  return Infinity;
}

/**
 * Divan kararlarının ortak bağlamı: bir seçim turunda bir kez hesaplanır, bütün adaylar aynı bağlamla puanlanır.
 * Yalnız herkesin görebildiği bilgiye bakar (ordular, iller, hazine, açık kin); rakiplerin gizli tertiplerine bakmaz.
 */
export function divanBaglami(durum, veri, p) {
  const s = durum.sehzadeler[p];
  const gelir = hamGelir(durum, veri, p);
  const paylar = gucPaylari(durum, veri);
  const mevsimlik = gelirToplami(durum, veri, p, null, paylar[p]);
  // One pass over the actors serves every court bordering a friendly lord.
  const yakin = new Set();
  for (const id of veri.aktorSirasi) {
    const il = veri.aktor[id].bolge;
    if (il && durum.aktorler[id].hayatta && durum.aktorler[id].sadakat[p] >= 54 && durum.bolgeler[il].sahip !== p) yakin.add(il);
  }
  const kapilar = {};
  for (const id of Object.keys(veri.saray)) kapilar[id] = veri.saray[id].komsu.some((il) => yakin.has(il));
  const yasayan = yasayanlar(durum);
  return {
    gelir,
    bakim: s.asker * 0.12,
    ucretli: s.durum === "hukumdar" ? { fiyat: ucretliBedeli(durum, veri, p, mevsimlik), net: mevsimlik - giderToplami(durum, veri, p), sayi: ucretliSayisi(s) } : null,
    tehdit: enGucluKomsuTehdidi(durum, veri, p),
    gecOyun: durum.tur >= 30,
    kilit: s.durum === "hukumdar" && durum.tur >= 16 && durum.tur - (s.sonSefer ?? -99) >= 4,
    paylar,
    enGuclu: enGucluRakip(durum, veri, p, paylar),
    karsiYaka: karsiYakadaRakip(durum, veri, p),
    tavan: orduTavani(durum, veri, p),
    kota: s.durum === "hukumdar" ? askerKotasi(durum, veri, p) : 0,
    fiyat: divanFiyatlari(durum, veri, p, mevsimlik),
    kuskulu: serbestler(durum).some((q) => q !== p && (durum.sehzadeler[q].kin[p] ?? 0) >= 30 && veri.sehzade[q].beceri.entrika >= 5),
    yasayan: yasayan.length,
    kinli: yasayan.some((q) => q !== p && (s.kin[q] ?? 0) >= KIN_ESIGI),
    kapilar,
    hedef: etkinHedef(durum, veri, p),
  };
}

/** Divan eyleminin puanı. */
export function divanPuani(durum, veri, p, e, baglam = null) {
  const s = durum.sehzadeler[p];
  const k = veri.sehzade[p].kisilik;
  const c = baglam ?? divanBaglami(durum, veri, p);
  const { gelir, bakim, tehdit, gecOyun, kilit, enGuclu } = c;

  switch (e.tip) {
    case "kacis":
      return 20;
    case "vergi":
      if (e.agir) return s.akce < 6 && s.mesruiyet.halk > 55 ? 17 : 0;
      if (s.mesruiyet.halk < 30) return s.akce < 6 ? 14 : 0;
      return s.akce < 12 ? 20 : s.akce < 30 && s.mesruiyet.halk > 45 ? 9 : 0;
    case "asker": {
      // Tavana yakın bir ordu ister; hazine ulufeyi kaldırmıyorsa durur.
      const hedef = Math.min(c.tavan, Math.max(22, tehdit * 0.95, c.tavan * 0.9));
      if (s.akce < 10 || (gelir * 0.75 < bakim + 1 && s.asker >= 20 && s.akce < 30)) return 0;
      return s.asker < hedef ? Math.min(30, 14 + (hedef - s.asker) * 0.6 + Math.min(6, c.kota * 0.4)) : 0;
    }
    case "ucretli": {
      // Ücretli asker son çaredir: önce kendi askerini yazar; hazinede bedelin üstünde bir pay ve ulufeyi taşıyacak
      // net gelir yoksa tutmaz. Tehdit altındayken, geç oyunda ya da cephe kilitlenince tutar.
      const u = c.ucretli;
      if (!u || s.akce < u.fiyat + 30 || u.net < UCRETLI.boluk * UCRETLI.bakim + 1) return 0;
      if (s.asker - u.sayi < c.tavan * 0.9) return 0;
      return tehdit > s.asker * 0.9 || gecOyun || kilit ? 11 + Math.min(6, (s.akce - u.fiyat) / 20) : 0;
    }
    case "cagri":
      // Beylerin süvarisi bedavadır ama hatır eskitir: ordu zayıfken ya da tehdit varken çağırır.
      return s.asker < Math.max(c.tavan, tehdit) ? 18 : 6;
    case "taraftar":
      // Kin bağlamış sürgün dönmek için adam toplar: tavana dek durmaz.
      return s.asker < 16 ? 16 : c.kinli ? 13 : 4;
    case "lutuf": {
      const a = veri.aktor[e.aktor];
      const kayit = durum.aktorler[e.aktor];
      const sad = kayit.sadakat[p];
      const degerli = a.guc > 0 || a.tur === "vezir" || Boolean(a.bolge);
      if (s.akce < c.fiyat.lutuf + 14 || !degerli) return 0;
      if (kayit.taraf === p) return sad < 52 ? 10 + a.guc * 0.8 : 0;
      if (kilit && kayit.taraf === enGuclu && a.guc >= 5 && sad >= 38) return 9;
      return sad >= 42 && sad < 62 ? (6 + a.guc * 0.8) * (0.5 + k.diplomasi) : 0;
    }
    case "elci": {
      const a = veri.aktor[e.guc];
      const sad = durum.aktorler[e.guc].sadakat[p];
      const sinir = veri.sinir[e.guc].some((b) => durum.bolgeler[b].sahip === p);
      const onem = (sinir ? 1 : 0.4) * (a.guc > 5 || a.gemi ? 1 : 0.5);
      const gaziFren = a.hristiyan && k.saldirganlik > 0.8 ? 0.3 : 1;
      let puan;
      if (e.tur === "hediye") puan = s.akce > c.fiyat.hediye + 18 && sad < 56 ? 7 * k.diplomasi * onem * gaziFren : 0;
      else if (e.tur === "ittifak") puan = 14 * k.diplomasi * onem * gaziFren + (c.hedef?.gucler.has(e.guc) ? HEDEF.gucPrimi : 0);
      // Haraç: gazi mizaçlı şehzade ister (tarihte Musa); sulhçu olan istemez. Yapay zekâ haracı kendiliğinden kaldırmaz.
      else if (e.tur === "haracIste") return k.saldirganlik > 0.6 ? 12 * k.saldirganlik : 0;
      else if (e.tur === "haracBirak") return 0;
      // Rehine: yalnız gemisine muhtaç olduğu denizci güce, başka yol kalmayınca verir; geri alabiliyorsa alır.
      else if (e.tur === "rehineVer") return a.gemi && sad < 55 && c.karsiYaka ? 9 : 0;
      else if (e.tur === "rehineGeriAl") return 5;
      else puan = s.akce > c.fiyat.evlilik + 22 ? 9 * k.diplomasi * onem * gaziFren + (c.hedef?.gucler.has(e.guc) ? HEDEF.gucPrimi : 0) : 0;
      if (s.durum === "surgun" && s.saray === e.guc && sad < 50 && e.tur === "hediye") puan = 18;
      // Karşı yakada rakip var ama gemi yoksa: gemisi olan güçlerin gönlünü yapmak tek yoldur.
      if (a.gemi && sad < 58 && c.karsiYaka && e.tur !== "evlilik") puan = Math.max(puan, 15);
      return puan;
    }
    case "ahit": {
      const q = e.kardes;
      // Kendisi de aynı teklifi kabul edecek durumdaysa önerir.
      const istek = ahitDegerlendir(durum, veri, p, q, e.tur, c.paylar);
      if (!istek.kabul || istek.neden !== "ortak") return 0;
      return e.tur === "ittifak" ? 13 * k.diplomasi : 11 * k.diplomasi;
    }
    case "imar": {
      if (e.eser === "vakif") return s.akce > 45 && (s.mesruiyet.ulema < 55 || s.mesruiyet.halk < 50) && e.bolge === s.konum ? 8 * k.imar + (55 - s.mesruiyet.ulema) * 0.2 : 0;
      if (e.eser === "han") return s.akce > 70 && veri.bolge[e.bolge].gelir >= 6 ? 5 * k.imar : 0;
      return e.bolge === s.konum && durum.bolgeler[e.bolge].kale < 3 && s.akce > 35 && tehdit > s.asker ? 9 : 0;
    }
    case "divan": {
      const huzursuz = bolgeleri(durum, p).some((b) => durum.bolgeler[b].huzursuzluk >= 5);
      return s.mesruiyet.halk < 32 ? 21 : huzursuz ? 14 : s.mesruiyet.halk < 45 ? 10 : 4;
    }
    case "ilan":
      if (durum.bayraklar.timurAnadoluda) return e.tabi ? 14 : 2;
      return e.tabi ? 0 : 16;
    case "tertip": {
      // Kin tertibin de hedefini seçer: kinli kardeş, en güçlü rakip olmasa da hedef alınır.
      const kin = Math.max(0, s.kin[e.hedef] ?? 0);
      // Kin tek bir işe bağlanır: elinde süren bir tertip varken ya da yakın zamanda tertip kurmuşken yenisini kurmaz
      // (saray entrikaya boğulmasın; açığa çıkan tertip karşı tertibi, o da yenisini doğurup sarmal kurmasın).
      const kinli = kin >= KIN_ESIGI && !durum.tertipler.some((t) => t.kim === p) && !(Number.isInteger(s.sonTertip) && durum.tur - s.sonTertip < KIN_TERTIP_ARASI);
      if (s.akce < (kinli ? 22 : 28)) return 0;
      const hedefGuclu = e.hedef === enGuclu;
      // Casus yalnız asıl rakibin sarayına, kilit dönemde ya da açık kin varken yerleştirilir.
      if (e.tur === "casusluk") return hedefGuclu && (kinli || kilit) ? 6 : 0;
      // Hizip desteği: rakibin en zayıf dayanağı (ulema ya da halk) kışkırtılır.
      if (e.tur === "hizip") {
        const r = durum.sehzadeler[e.hedef].mesruiyet;
        const enZayif = ["ulema", "halk", "gazi", "hanedan"].reduce((a, b) => (r[b] < r[a] ? b : a));
        if (e.alan !== enZayif || r[e.alan] >= 50) return 0;
        return kinli ? 6 + kin / 25 : hedefGuclu && kilit ? 6 : 0;
      }
      // Suikast ancak kan davasına dönmüş kinle kurulur; altı iftira ve isyanla yetinir.
      if (kinli && e.tur === "suikast") return kin >= KAN_DAVASI ? 10 + kin / 10 + sucOrtaklari(durum, veri, p, e.hedef).length * 2 : 0;
      if (kinli && e.tur === "iftira" && e.alan === "hanedan") return 7 + kin / 20;
      if (kinli && e.tur === "isyan" && durum.sehzadeler[e.hedef].mesruiyet.halk < 50) return 7 + kin / 20;
      if (e.tur === "suikast") return hedefGuclu && (kilit || (k.zalim > 0.8 && durum.tur >= 16)) ? 11 + (gecOyun ? 6 : 0) + sucOrtaklari(durum, veri, p, e.hedef).length * 2 : 0;
      if (e.tur === "ayartma") {
        const a = veri.aktor[e.aktor];
        const sad = durum.aktorler[e.aktor].sadakat[p];
        return hedefGuclu && a.guc >= 5 && sad >= 36 && (kilit || k.diplomasi > 0.7) ? 8 + a.guc * 0.3 : 0;
      }
      if (e.tur === "isyan") return hedefGuclu && kilit && durum.sehzadeler[e.hedef].mesruiyet.halk < 45 ? 7 : 0;
      if (e.tur === "iftira") return hedefGuclu && kilit && e.alan === "hanedan" ? 6 : 0;
      return durum.sehzadeler[e.hedef] && e.hedef === enGuclu ? 8 : 0;
    }
    case "tertipUygula": {
      const t = durum.tertipler.find((x) => x.id === e.id);
      if (!t) return 0;
      const o = tertipBasariOlasiligi(durum, veri, t);
      return t.tur === "suikast" ? (o >= 0.25 || durum.tur - t.baslangic > 10 ? 40 : 0) : 40;
    }
    case "tedbir": {
      // Gizli bilgiye bakmaz: yalnız kendisine açıkça kin tutan, entrikaya yatkın bir kardeş varsa kuşkulanır.
      if (s.akce <= 30 || s.tedbir >= 2 || durum.tur < 12) return 0;
      if (c.kuskulu) return 11;
      return (s.mesruiyet.hanedan + s.mesruiyet.halk) / 2 < 42 ? 7 : 0;
    }
    case "iade": {
      const ev = durum.aktorler[durum.sehzadeler[e.hedef].saray];
      const fark = ev.sadakat[p] - ev.sadakat[e.hedef];
      return s.akce > c.fiyat.iade + 15 && fark > -15 ? 10 + fark / 4 + (gecOyun ? 8 : 0) + (s.kin[e.hedef] ?? 0) / 5 : 0;
    }
    case "infaz": {
      // İlk yıllarda zindandaki kardeşe dokunmaz; kin birikirse, yıllar geçerse ya da tahtın önündeki son engel oysa dokunur.
      // İlk yıl amanı (kardes.js, K-128, K-129): Fetret'in ilk iki yılında zindandaki oyuncu infaz edilmez.
      if (e.hedef === durum.oyuncu && !durum.gozlemci && durum.tur < ILK_YIL_AMANI.olumsuz) return 0;
      const kin = s.kin[e.hedef] ?? 0;
      if (gecOyun || c.yasayan <= 2) return 30;
      if (kin >= 45) return 12;
      return k.zalim >= 0.8 && durum.tur >= 16 ? 9 : 0;
    }
    case "saliver":
      return 0;
    case "siginma": {
      const simdiki = durum.aktorler[s.saray].sadakat[p];
      const yeni = durum.aktorler[e.saray].sadakat[p];
      let puan = simdiki < 40 && yeni > simdiki + 8 ? 24 : 0;
      // Fırsat: o sarayın sınırındaki ili tutan bey bana meyilliyse oraya geçmek dönüş kapısıdır.
      // Kapı iki konak ötedeyse (Germiyan'dan Candar'a, oradan Eflak'a) yola şimdiden çıkar.
      if (!c.kapilar[s.saray] && s.asker >= 8) {
        if (c.kapilar[e.saray]) puan = Math.max(puan, 26);
        else if (veri.saray[e.saray].gecis.some((x) => c.kapilar[x] && durum.aktorler[x].hayatta && durum.aktorler[x].sadakat[p] >= 45)) puan = Math.max(puan, 18);
        else {
          // Kapı daha uzaktaysa (Menteşe'den Germiyan ve Candar üzerinden Eflak'a): dost saraylar üstünden en kısa yola gir.
          const dSimdi = kapiyaUzaklik(durum, veri, p, s.saray, c.kapilar);
          const dYeni = kapiyaUzaklik(durum, veri, p, e.saray, c.kapilar);
          if (dYeni < dSimdi && yeni >= 40) puan = Math.max(puan, 16);
          // Kapı hiç yoksa ve bu saray hiçbir ile komşu değilse (Aydın, Menteşe): sınırı olan dost saraya geç.
          else if (dSimdi === Infinity && !veri.saray[s.saray].komsu.length && veri.saray[e.saray].komsu.length && yeni >= 45) puan = Math.max(puan, 12);
        }
      }
      // Kin yolu gösterir: kin bağladığı kardeşin sınırındaki saraya geçer ki dönüşü onun toprağından olsun.
      const hasimSiniri = (saray) => veri.saray[saray].komsu.some((b) => (s.kin[durum.bolgeler[b].sahip] ?? 0) >= KIN_ESIGI);
      if (c.kinli && !hasimSiniri(s.saray) && hasimSiniri(e.saray) && yeni >= 30) puan = Math.max(puan, 22);
      if (akis(durum).senaryo && p === "musa" && p !== durum.oyuncu) {
        // Tarihte Musa Kırşehir anlaşmasına dek Anadolu'da kaldı; anlaşma hiç kurulmazsa 1410'dan sonra kendi yolunu arar.
        // Anlaşmadan sonra Karadeniz'i dünya olayı aştırır: o güne dek konuk olduğu saraydan ayrılmaz.
        if (musaYolda(durum)) return -200;
        if (!durum.bayraklar.kirsehir && durum.tur < 30) puan += e.saray === "eflak" ? -100 : -15;
      }
      return puan;
    }
    default:
      return 0;
  }
}

/** Divan eyleminin kimliği: aynı gün aynı elçiliğin ikinci kez seçilmemesi için. */
export const eylemAnahtari = (e) => [e.tip, e.guc ?? "", e.tur ?? "", e.hedef ?? "", e.uye ?? ""].join(":");

/**
 * En yüksek puanlı divan eylemini seçer; kayda değer bir şey yoksa null. `haric`: o gün zaten yapılmış elçilikler
 * (anahtarları). Elçilik aynı gün aynı kata ikinci kez gitmez: puanı değişmediği için Divan Gücü yettikçe ikinci hediye
 * de seçiliyordu (aynı gün iki "Venedik katına hediyeli elçi" haberi, iki kez bedel).
 */
export function yzDivanEylemi(durum, veri, p, haric = null) {
  let en = null;
  let enPuan = 4;
  const baglam = divanBaglami(durum, veri, p);
  for (const e of gecerliEylemler(durum, veri, p, { sinif: "divan", baglam })) {
    if (haric && haric.size !== 0 && haric.has(eylemAnahtari(e))) continue;
    const puan = divanPuani(durum, veri, p, e, baglam) + talepPrimi(durum, veri, p, e) + zarAralik(durum, 0, 4);
    if (puan > enPuan) {
      enPuan = puan;
      en = e;
    }
  }
  return en;
}

/**
 * Muhafız kolu kararı (bedelsiz): ordu bir ilinden sefere ya da yürüyüşe çıkarken o il tehdit altındaysa (komşu bir kardeş
 * ordusu ya da fetih düşünen kırgın bir komşu) geride bir kol bırakır; sefer bundan zayıflamayacaksa. Tehdit kalkmışsa
 * ve ordu kolun olduğu ildeyse kolu geri toplar. Ordu hamlesi seçildikten sonra, uygulanmadan önce çağrılır.
 */
export function yzKolKarari(durum, veri, p, hamle) {
  const s = durum.sehzadeler[p];
  if (s.durum !== "hukumdar" || !s.konum || durum.bolgeler[s.konum].sahip !== p || durum.kusatmalar[s.konum]) return null;
  const il = s.konum;
  const liste = gecerliEylemler(durum, veri, p, { sinif: "serbest" });
  const ayir = liste.find((e) => e.tip === "kolAyir" && e.hedef === il);
  const topla = liste.find((e) => e.tip === "kolTopla" && e.hedef === il);
  const ayriliyor = hamle && ["sefer", "intikal"].includes(hamle.tip) && hamle.hedef !== il;
  if (!topla && !(ayriliyor && ayir)) return null;
  const merkez = merkezIl(durum, veri, p);
  const kardesTehdidi = il === merkez && merkezTehditleri(durum, veri, p, merkez).length > 0;
  const komsuTehdidi = ilFetihTehdidi(durum, veri, p, il);
  const tehdit = kardesTehdidi || komsuTehdidi;
  if (ayriliyor && tehdit && ayir && !topla && Object.keys(s.kollar ?? {}).length < 2 && s.asker >= KOL.enAzOrdu + KOL.birim * 2) {
    if (hamle.tip !== "sefer") return ayir;
    // Sefer kolsuz ordu ile de tutuyor mu? (Geçici olarak askeri düşür, tahmini al, geri koy.)
    s.asker -= KOL.birim;
    const t = seferTahmini(durum, veri, p, hamle.hedef, "saldiri", false);
    s.asker += KOL.birim;
    return t.oran >= 1.15 ? ayir : null;
  }
  if (topla && !tehdit) return topla;
  return null;
}

/** Bedelsiz kararlar: makamlara en becerikli adamı oturt, kişiliğe uygun siyasetleri yürürlüğe koy. */
export function yzSerbestEylemler(durum, veri, p) {
  const secilen = [];
  const s = durum.sehzadeler[p];
  if (s.durum === "tutsak") return secilen;
  const liste = gecerliEylemler(durum, veri, p, { sinif: "serbest" });
  const atanacak = new Set();
  for (const m of veri.makamSirasi) {
    const beceri = veri.makam[m].beceri;
    const oturan = makamSahibi(durum, p, m);
    const simdiki = oturan ? veri.aktor[oturan].beceri[beceri] : -1;
    let en = null;
    for (const e of liste) {
      if (e.tip !== "ata" || e.makam !== m || !e.aktor || atanacak.has(e.aktor)) continue;
      const k = durum.aktorler[e.aktor];
      if (k.makam && k.makam !== m) continue; // başka makamda oturanı yerinden etme
      const puan = veri.aktor[e.aktor].beceri[beceri] + (k.sadakat[p] - 50) / 25;
      if (puan >= simdiki + 2 && (!en || puan > en.puan)) en = { e, puan };
    }
    if (en) {
      secilen.push(en.e);
      atanacak.add(en.e.aktor);
    }
  }
  // Siyaset: mizaç bir eğilimdir, hâl ise belirleyici. Mevsimde en çok bir kaldırma ve bir koyma yapılır.
  if (s.durum === "hukumdar") {
    const puan = siyasetPuanlari(durum, veri, p);
    const kaldir = liste
      .filter((e) => e.tip === "siyaset" && !e.ac && puan[e.id] <= 0)
      .sort((x, y) => puan[x.id] - puan[y.id])[0];
    if (kaldir) secilen.push(kaldir);
    const kalan = s.siyasetler.filter((id) => id !== kaldir?.id);
    const koy = liste
      .filter((e) => e.tip === "siyaset" && e.ac && puan[e.id] >= 2 && !veri.siyaset[e.id].dislar.some((d) => kalan.includes(d) && puan[d] >= puan[e.id]))
      .sort((x, y) => puan[y.id] - puan[x.id] || (x.id < y.id ? -1 : 1))[0];
    // Yer doluysa ya da dışladığı bir siyaset yürürlükteyse bu mevsim koyamaz; eylem listesi bunu zaten süzer.
    if (koy && kalan.length === s.siyasetler.length) secilen.push(koy);
  }
  return secilen;
}

/**
 * Her siyasetin o anki hâle göre puanı (2 ve üstü: yürürlüğe konmaya değer; 0 ve altı: kaldırılmalı).
 * Kurallar düz ve okunur: hazine darsa avarız, ulema soğuksa vakıf muafiyeti, beyler küskünse tımar,
 * cephe açıksa kapıkulu, gaziler küskünse akın serbestliği, Hristiyan ahdi varsa ahde vefa.
 */
export function siyasetPuanlari(durum, veri, p) {
  const s = durum.sehzadeler[p];
  const k = veri.sehzade[p].kisilik;
  const m = s.mesruiyet;
  const benim = bolgeleri(durum, p);
  const gelir = gelirToplami(durum, veri, p);
  const gider = giderToplami(durum, veri, p);
  const darlik = gelir < gider || s.akce < gider * 2;
  const bolluk = gelir > gider * 1.2 && s.akce > gider * 8;
  const beyler = taraftarlar(durum, p).filter((id) => ["bey", "ucbeyi"].includes(veri.aktor[id].tur));
  const beySadakati = beyler.length ? beyler.reduce((t, id) => t + durum.aktorler[id].sadakat[p], 0) / beyler.length : 60;
  const merkez = merkezIl(durum, veri, p);
  const cephe = Boolean(kusatmasi(durum, p)) || benim.some((b) => durum.kusatmalar[b]) || (merkez ? merkezTehditleri(durum, veri, p, merkez).length > 0 : false);
  const hristiyanAhit = Object.keys(durum.ittifak[p] ?? {}).filter((g) => veri.aktor[g]?.hristiyan && durum.aktorler[g].hayatta).length;
  const huzursuz = benim.some((b) => durum.bolgeler[b].huzursuzluk >= 5);
  const puan = {};
  for (const id of veri.siyasetSirasi) {
    let x = (k.siyasetler ?? []).includes(id) ? 2 : 0;
    switch (id) {
      case "avariz":
        x += darlik ? 3 : bolluk ? -3 : -1;
        if (m.halk < 35 || huzursuz) x -= 4;
        break;
      case "esnaf_berati":
        x += m.halk < 45 || huzursuz ? 2 : 0;
        if (darlik) x -= 2;
        break;
      case "vakif_muafiyeti":
        x += m.ulema < 45 ? 3 : m.ulema > 70 ? -2 : 0;
        if (darlik) x -= 2;
        break;
      case "garibe_arka":
        x += m.halk < 35 ? 3 : 0;
        if (m.ulema < 35) x -= 2;
        break;
      case "timar_bollugu":
        x += beySadakati < 50 ? 3 : beySadakati > 72 ? -1 : 0;
        if (darlik) x -= 3;
        break;
      case "kul_ocagi":
        x += cephe ? 3 : 0;
        if (darlik) x -= 3;
        break;
      case "akin_serbest":
        x += m.gazi < 40 ? 3 : 0;
        x -= hristiyanAhit * 2;
        break;
      case "ahde_vefa":
        x += hristiyanAhit ? 2 + (k.diplomasi > 0.7 ? 1 : 0) : 0;
        if (m.gazi < 30) x -= 3;
        break;
      default:
        break;
    }
    puan[id] = x;
  }
  return puan;
}

/** Oyuncu yerine oynayan bot: bekleyen kararlar için basit ve tutarlı bir seçim yapar. */
export function botKarar(durum, veri) {
  const b = durum.bekleyen[0];
  if (!b) return null;
  const p = durum.oyuncu;
  if (b.tip === "esir") {
    const zalim = veri.sehzade[p].kisilik.zalim;
    return durum.tur >= 24 || zalim > 0.7 || ulkeBuyuklugu(durum, veri, p) >= 6 ? "oldur" : "hapset";
  }
  if (b.tip === "ahit") return ahitDegerlendir(durum, veri, p, b.kimden, b.tur).kabul ? "kabul" : "ret";
  const kart = veri.kart[b.kart];
  let en = b.secenekler[0];
  let enPuan = -Infinity;
  for (const id of b.secenekler) {
    const sec = kart.secenekler.find((x) => x.id === id);
    const e = sec.etki ?? {};
    let puan = (e.akce ?? 0) * 0.6 + (e.asker ?? 0) * 1.2 - (e.bezginlik ?? 0) * 2;
    for (const n of Object.values(e.mesruiyet ?? {})) puan += n * 1.2;
    for (const n of Object.values(e.sadakat ?? {})) puan += n * 0.4;
    for (const n of Object.values(e.hafiza ?? {})) puan += n * 0.5;
    for (const n of Object.values(e.kin ?? {})) puan -= n * 0.3;
    for (const n of Object.values(e.huzursuzluk ?? {})) puan -= n * 1.5;
    if (e.bolge) puan -= 12;
    // Etken: oranlar yüzde puanı, Divan Gücü birikimi aylık puan olarak tartılır (bakım artışı zarardır).
    for (const id of Object.keys(e.etken ?? {})) {
      const t = veri.etken[id].etki;
      puan += ((t.gelir ?? 0) - (t.bakim ?? 0) + (t.muharebe ?? 0)) * 40 + (t.divan ?? 0) * 8;
    }
    if (sec.etiket === "tarihte_olan") puan += akis(durum).agirlik;
    if (puan > enPuan) {
      enPuan = puan;
      en = id;
    }
  }
  return en;
}

export { taraftarlar };
