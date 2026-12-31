import { etkenToplami } from "./olay.js";
import { ileti, red } from "./ileti.js";
import { talepKarsila } from "./hizip.js";
import { AILE, rehineAdaylari, rehineGeriAl, rehineGeriVerir, rehineleri, rehineVer, rehineyeDusmanlik, uyeTanimi } from "./aile.js";
import { ELCI_KISA, HARAC, haracBagla, haracIstenebilir, haracKes, haracTutari } from "./diplomasi.js";
import { sans, sinirla, zarAralik } from "./rng.js";
import { MESRUIYET_ADI } from "./veri.js";
import {
  KOL, kolAskeri, tumAsker, ahitBul, bolgeleri, gucPayi, gunlugeYaz, hamGelir, insanGucu, kinEkle, kusatmasi, makamBecerisi, makamSahibi, mesruiyetEkle, ozellikVar, serbestler, siyasetVar, taraftarlar, yasayanlar, sarayaYerles,
} from "./durum.js";
import { hafizaEkle, lutufEkle, makamdanDusur } from "./sadakat.js";
import { DURUSLAR, DURUS_ADI, EN_AZ_SEFER_ASKERI, hucumYap, intikalHedefleri, orduEmriPayi, seferHedefleri, yuruyusBaslat, yuruyusIptal } from "./savas.js";
import { esirDus, kardesKani, saliver, zindandanKac } from "./kardes.js";
import { tertipBaslat, tertipGecerli, tertipIletisi, tertipMetni, tertipSecenekleri, tertipUygula } from "./tertip.js";
import { AHIT_ADI, AHIT_KURALI, ahitDegerlendir, ahitKur, ahitleri, aralarindaKusatma, ittifakOrtagi } from "./ahit.js";
import { eHali, iHali, inHali } from "./dil.js";
import { turBasiGunu } from "./cekirdek/mevsim-koprusu.js";
import { UCRETLI, gelirToplami, ucretliBedeli, ucretliSayisi } from "./ekonomi.js";

export const MALIYET = { askerBirim: 1.5, taraftar: 6, lutuf: 6, hediye: 8, evlilik: 12, vakif: 14, han: 12, kale: 10, tedbir: 8, iade: 25 };
/** Zengin şehzadeden daha büyük ihsan beklenir: bu bedeller mevsimlik gelirin bir oranı kadar artar. */
const GELIR_PAYI = { lutuf: 0.2, hediye: 0.2, evlilik: 0.3, iade: 0.3 };

/** Bir eylemin o şehzade için akçe bedeli (ihsan, hediye, evlilik ve iade gelirle ölçeklenir). */
export function bedel(durum, veri, p, tur, gelir = null) {
  const taban = MALIYET[tur];
  const pay = GELIR_PAYI[tur];
  return pay ? taban + Math.round(pay * (gelir ?? gelirToplami(durum, veri, p))) : taban;
}

// All prices in one decision use the same rounded seasonal income.
export function divanFiyatlari(durum, veri, p, gelir) {
  return {
    lutuf: bedel(durum, veri, p, "lutuf", gelir),
    hediye: bedel(durum, veri, p, "hediye", gelir),
    evlilik: bedel(durum, veri, p, "evlilik", gelir),
    iade: bedel(durum, veri, p, "iade", gelir),
  };
}

/**
 * "Beyleri sancağa çağır": yalnız İsa'nın kararı (`sehzadeler[].ozelEylem`). OYUN KURALI; dayanağı İsa'nın
 * 1403-1404'te Candar, Aydın, Saruhan ve Menteşe beyleriyle kurduğu birliktir. Yakınlığı `esik` ve üstü olan, başka
 * kardeşe bağlanmamış en çok `enCok` Anadolu beyliği `boluk`er bölük yollar; her biri `hatir` teveccüh eskitir.
 */
export const CAGRI = { esik: 50, boluk: 3, enCok: 3, hatir: 8 };

/** Çağrıya şu an cevap verecek beylikler (yakınlığa göre sıralı). Karar bu şehzadenin değilse boş. */
export function cagriBeyleri(durum, veri, p) {
  if (veri.sehzade[p].ozelEylem !== "cagri") return [];
  return veri.aktorSirasi
    .filter((id) => {
      const a = veri.aktor[id];
      const k = durum.aktorler[id];
      return a.tur === "disguc" && !a.hristiyan && a.yaka === "anadolu" && k.hayatta && (!k.taraf || k.taraf === p) && k.sadakat[p] >= CAGRI.esik;
    })
    .sort((x, y) => durum.aktorler[y].sadakat[p] - durum.aktorler[x].sadakat[p] || veri.aktorSirasi.indexOf(x) - veri.aktorSirasi.indexOf(y))
    .slice(0, CAGRI.enCok);
}

/** Rehinenin (emanet) gizlice topladığı taraftar: akçe istemez (haber ağızdan ağıza gider), mevsimde bir kez, bu kadar bölük. */
export const REHINE_TARAFTARI = 2;
/** Zindandan kaçış: taban olasılık, her başarısız denemenin eklediği pay ve tavan. */
export const KACIS = { taban: 0.15, denemePayi: 0.08, tavan: 0.75 };
/** Sürgünün bir divan eylemiyle topladığı taraftar (bölük). */
export const TARAFTAR_BOLUGU = 4;
export const SALMA_CARPANI = { olagan: 1.2, agir: 2.0 };

/**
 * KARARLAR veridir (oyun_verisi.json > kararlar): her eylem türünün adı, sınıfı ("ordu" mevsimde bir kez emir
 * alır, "divan" Divan Gücü harcar, "serbest" bedelsizdir), Divan Gücü bedeli (1-3), bekleme süresi (gün) ve
 * "mevsimde bir" kuralı oradan okunur.
 */
export function kararBedeli(veri, tip, eylem = null, durum = null, p = null) {
  // Başka bir kardeşle ahdi sürerken yeni ahit teklifi pahalıdır (durum verilmezse taban bedel döner).
  if (tip === "ahit" && durum && p && eylem?.kardes && ahitleri(durum, p).some((x) => x.kardes !== eylem.kardes)) return (veri.karar.ahit.divanGucu ?? 0) + AHIT_KURALI.ikinciEk;
  // Tertibin Divan Gücü bedeli türüne göre veriden okunur (kararlar > tertip > turler).
  if (tip === "tertip" && eylem?.tur) return veri.tertipTuru[eylem.tur]?.divanGucu ?? veri.karar.tertip.divanGucu;
  return veri.karar[tip]?.divanGucu ?? 0;
}

/** Bekleme süresi olan kararın en son verildiği mevsim (yoksa null). Ahit teklifi kardeşe göre tutulur. */
function sonKarar(durum, p, eylem) {
  const s = durum.sehzadeler[p];
  if (eylem.tip === "vergi") return s.sonVergi;
  if (eylem.tip === "siginma") return s.sonSiginma;
  if (eylem.tip === "cagri") return durum.bayraklar[`cagri_${p}`] ?? null;
  if (eylem.tip === "ahit") return s.ahitTeklif?.[eylem.kardes] ?? null;
  return null;
}

/**
 * Kararın yeniden verilebilmesine kalan gün (0: beklemiyor). Süre, kararın verildiği mevsimin ilk gününden
 * sayılır: 360 günlük bekleme tam dört mevsimdir, karar mevsimin hangi günü verilmiş olursa olsun.
 */
export function beklemeKalan(durum, veri, p, eylem) {
  const sure = veri.karar[eylem.tip]?.beklemeGun;
  const son = sonKarar(durum, p, eylem);
  if (!sure || !Number.isInteger(son)) return 0;
  return Math.max(0, turBasiGunu(son) + sure - Math.max(durum.gun, turBasiGunu(durum.tur)));
}

/** Bir eylemin hazineden götüreceği akçe (arayüzde düğmenin yanında gösterilir). Bedelsizse 0. */
export function eylemBedeli(durum, veri, p, e) {
  switch (e.tip) {
    case "asker":
      return askerKotasi(durum, veri, p) * MALIYET.askerBirim;
    case "ucretli":
      return ucretliBedeli(durum, veri, p);
    case "taraftar":
      return durum.sehzadeler[p].emanet ? 0 : MALIYET.taraftar;
    case "lutuf":
      return bedel(durum, veri, p, "lutuf");
    case "elci":
      return e.tur === "hediye" || e.tur === "evlilik" ? bedel(durum, veri, p, e.tur) : 0; // ahit ve haraç işleri akçe istemez
    case "imar":
      return MALIYET[e.eser];
    case "tedbir":
      return MALIYET.tedbir;
    case "iade":
      return bedel(durum, veri, p, "iade");
    case "tertip":
      return veri.tertipTuru[e.tur].maliyet;
    default:
      return 0;
  }
}

/**
 * Divan Gücü: divan eylemlerinin harcadığı kaynak. Her ayın 1'inde birikir, tavanı aşmaz; harcanmayan güç
 * sonraki aylara kalır. Birikim hükümdarın ve vezirinin yönetim becerisine bağlıdır.
 */
export const DIVAN = { tavan: 4, baslangic: 3, taban: 1, beceri: 0, bedel: 1 };

/** Bir ayda biriken Divan Gücü. */
export function divanArtisi(durum, veri, p) {
  const yonetim = (veri.sehzade[p].beceri?.yonetim ?? 0) + makamBecerisi(durum, veri, p, "vezir");
  // Etkenler (süreli olay etkileri) aylık birikime eklenir ya da ondan düşer; birikim eksiye inmez.
  return Math.max(0, Math.round((DIVAN.taban + DIVAN.beceri * yonetim + etkenToplami(durum, veri, p, "divan")) * 100) / 100);
}

/** Ay başı: yaşayan her şehzadenin Divan Gücü birikir. */
export function divanBirikimi(durum, veri) {
  for (const p of veri.sehzadeSirasi) {
    const s = durum.sehzadeler[p];
    if (!s.hayatta) continue;
    s.divan = Math.min(DIVAN.tavan, Math.round((s.divan + divanArtisi(durum, veri, p)) * 100) / 100);
  }
}

/** Harcanabilir Divan Gücü (tam puan). Ad eski "eylem puanı"ndan kalmadır. */
export function kalanEp(durum, veri, p) {
  return Math.floor(durum.sehzadeler[p].divan / DIVAN.bedel + 1e-9);
}

/** Şehzadenin Divan Gücü bu kararın bedeline yetiyor mu? */
export function divanYeter(durum, veri, p, tip, eylem = null) {
  return durum.sehzadeler[p].divan + 1e-9 >= kararBedeli(veri, tip, eylem, durum, p) * DIVAN.bedel;
}

/** Bir divan eyleminin bedelini düşer. */
export function divanHarca(durum, p, puan = 1) {
  const s = durum.sehzadeler[p];
  s.divan = Math.max(0, Math.round((s.divan - DIVAN.bedel * puan) * 100) / 100);
}

/** Bu mevsim harcanan ordu hakkı (0-1 ve üstü). Eski kayıtlarda `true` (tam hak) olabilir. */
export function orduHarcanan(durum, p) {
  return Number(durum.turKaydi[p]?.ordu) || 0;
}

export function orduHakki(durum, p) {
  // Yoldaki ordu yeni emir almaz (emir mevsimi aşsa bile). Yarım konaklık emir hakkın yarısını harcar:
  // bölünmüş (küçük) illerde ordu bir mevsimde iki emir alabilir.
  return orduHarcanan(durum, p) < 1 - 1e-9 && !durum.sehzadeler[p]?.yuruyus;
}

/**
 * Elde tutulan toprağın besleyebileceği en büyük ordu. İnsan gücünün kareköküyle büyür:
 * geniş ülke daha büyük ordu çıkarır ama aynı oranda değil (iaşe, yol, garnizon).
 */
export function orduTavani(durum, veri, p) {
  const s = durum.sehzadeler[p];
  if (s.durum !== "hukumdar") return veri.sabit.surgunOrduTavani;
  return Math.round(veri.sabit.orduTavaniTaban + Math.sqrt(insanGucu(durum, veri, p)) * veri.sabit.orduTavaniInsan);
}

export function askerKotasi(durum, veri, p) {
  const s = durum.sehzadeler[p];
  const kota = Math.round(Math.sqrt(insanGucu(durum, veri, p)) * 2 * (0.7 + s.mesruiyet.halk / 170) * (1 - s.bezginlik * 0.02)) + 1;
  // Tavan toprağın beslediği askeri sınırlar; akçeyle tutulan ücretli bölükler tavanın dışındadır.
  const bosluk = Math.floor(orduTavani(durum, veri, p) - (tumAsker(s) - ucretliSayisi(s)));
  return Math.max(0, Math.min(kota, bosluk, Math.floor(s.akce / MALIYET.askerBirim)));
}

function akinHedefleri(durum, veri, p) {
  const s = durum.sehzadeler[p];
  if (s.durum !== "hukumdar" || !s.konum || durum.bolgeler[s.konum].sahip !== p) return [];
  return veri.aktorSirasi.filter((id) => veri.aktor[id].hristiyan && durum.aktorler[id].hayatta && veri.sinir[id].includes(s.konum));
}

export function makamaUygun(veri, makamId, aktorId) {
  const m = veri.makam[makamId];
  const a = veri.aktor[aktorId];
  return m.uygun.includes(a.tur) && a.beceri[m.beceri] >= (m.enAzBeceri ?? 0);
}

function siyasetDegisebilir(durum, veri, p, id, ac) {
  const s = durum.sehzadeler[p];
  const son = s.siyasetSon[id];
  if (son !== undefined && durum.tur - son < veri.sabit.siyasetBekleme) return false;
  if (!ac) return s.siyasetler.includes(id);
  if (s.siyasetler.includes(id) || s.siyasetler.length >= veri.sabit.enCokSiyaset) return false;
  return !veri.siyaset[id].dislar.some((d) => s.siyasetler.includes(d));
}

/**
 * Şehzadenin o an yapabileceği bütün eylemlerin somut listesi. Arayüz, terminal ve botlar bunu kullanır.
 * Karar tablosunun genel kuralları burada uygulanır: Divan Gücü bedeli yetmeyen ve "mevsimde bir" hakkı
 * kullanılmış divan kararları listeden düşer.
 */
export function gecerliEylemler(durum, veri, p, { sinif = null, baglam = null, aranan = null } = {}) {
  const kayit = durum.turKaydi[p] ?? {};
  // The UI needs the complete list. AI phases ask for one class in the same
  // order, and validation still checks the exact fields against the current state.
  return hamEylemler(durum, veri, p, sinif, baglam, aranan).filter((e) => {
    if (aranan && e.tip !== aranan.tip) return false;
    const karar = veri.karar[e.tip];
    if (sinif && karar.sinif !== sinif) return false;
    if (karar.sinif !== "divan") return true;
    if (karar.mevsimdeBir && kayit[e.tip] === true) return false;
    return divanYeter(durum, veri, p, e.tip, e);
  });
}

function hamEylemler(durum, veri, p, sinif, baglam, aranan) {
  const s = durum.sehzadeler[p];
  if (!s.hayatta || durum.sonuc) return [];
  const kayit = durum.turKaydi[p] ?? {};
  const epVar = (!sinif || sinif === "divan") && kalanEp(durum, veri, p) > 0;
  if (s.durum === "tutsak") return epVar && !kayit.kacis ? [{ tip: "kacis" }, { tip: "bekle" }] : [{ tip: "bekle" }];
  // Rehine (emanet): Timur'un otağında elinden pek az şey gelir. Gizlice adam toplar, ihsanla haber salar, tedbir alır.
  if (s.emanet) {
    const liste = [];
    if (epVar) {
      // Rehinenin tek büyük işi: gizlice taraftar toplamak. Akçe istemez; mevsimde bir kez.
      if (!kayit.taraftar && s.asker + REHINE_TARAFTARI <= orduTavani(durum, veri, p)) liste.push({ tip: "taraftar" });
      const fiyat = baglam?.fiyat.lutuf ?? bedel(durum, veri, p, "lutuf");
      for (const id of veri.aktorSirasi) {
        if (veri.aktor[id].tur === "disguc" || !durum.aktorler[id].hayatta) continue;
        if (s.akce >= fiyat && !kayit.lutuf?.includes(id)) liste.push({ tip: "lutuf", aktor: id });
      }
      if (s.akce >= MALIYET.tedbir && s.tedbir < 4) liste.push({ tip: "tedbir" });
    }
    liste.push({ tip: "bekle" });
    return liste;
  }
  const liste = [];
  const hukumdar = s.durum === "hukumdar";

  if ((!sinif || sinif === "ordu") && orduHakki(durum, p)) {
    for (const hedef of intikalHedefleri(durum, veri, p)) liste.push({ tip: "intikal", hedef });
    if (s.asker >= EN_AZ_SEFER_ASKERI) for (const h of seferHedefleri(durum, veri, p)) liste.push({ tip: "sefer", hedef: h.bolge });
    if (kusatmasi(durum, p) && s.asker >= EN_AZ_SEFER_ASKERI) liste.push({ tip: "hucum" });
    if (s.asker >= EN_AZ_SEFER_ASKERI) for (const hedef of akinHedefleri(durum, veri, p)) liste.push({ tip: "akin", hedef });
  }

  if (epVar) {
    const pay = baglam?.paylar[p] ?? gucPayi(durum, veri, p);
    const gelir = baglam ? null : gelirToplami(durum, veri, p, null, pay);
    const fiyat = baglam?.fiyat ?? divanFiyatlari(durum, veri, p, gelir);
    const rakipler = yasayanlar(durum).filter((q) => q !== p);
    if (hukumdar) {
      const benim = bolgeleri(durum, p);
      if (benim.length && !beklemeKalan(durum, veri, p, { tip: "vergi" })) {
        liste.push({ tip: "vergi", agir: false });
        liste.push({ tip: "vergi", agir: true });
      }
      if ((baglam?.kota ?? askerKotasi(durum, veri, p)) >= 2) liste.push({ tip: "asker" });
      if (benim.length && !beklemeKalan(durum, veri, p, { tip: "cagri" }) && cagriBeyleri(durum, veri, p).length) liste.push({ tip: "cagri" });
      // Ücretli asker: mevsimde bir kez, eldeki sayı üst sınırı aşmadıkça, bedeli hazinede varsa.
      if (benim.length && !kayit.ucretli && ucretliSayisi(s) + UCRETLI.boluk <= UCRETLI.enCok && s.akce >= (baglam?.ucretli.fiyat ?? ucretliBedeli(durum, veri, p, gelir))) liste.push({ tip: "ucretli" });
      for (const b of benim) {
        if (durum.kusatmalar[b]) continue;
        const kayitB = durum.bolgeler[b];
        if (s.akce >= MALIYET.vakif && kayitB.eser.vakif < 2) liste.push({ tip: "imar", bolge: b, eser: "vakif" });
        if (s.akce >= MALIYET.han && kayitB.eser.han < 2) liste.push({ tip: "imar", bolge: b, eser: "han" });
        if (s.akce >= MALIYET.kale && kayitB.kale < 4) liste.push({ tip: "imar", bolge: b, eser: "kale" });
      }
      if (!kayit.divan && benim.length) liste.push({ tip: "divan" });
      if (!s.ilan && benim.some((b) => veri.bolge[b].payitaht)) {
        liste.push({ tip: "ilan", tabi: false });
        if (durum.bayraklar.timurHayatta) liste.push({ tip: "ilan", tabi: true });
      }
      if (s.akce >= fiyat.iade && !kayit.iade) for (const q of rakipler) if (durum.sehzadeler[q].durum === "surgun") liste.push({ tip: "iade", hedef: q });
    } else {
      if (s.akce >= MALIYET.taraftar && s.asker + 4 <= orduTavani(durum, veri, p)) liste.push({ tip: "taraftar" });
      const beklemede = beklemeKalan(durum, veri, p, { tip: "siginma" }) > 0;
      // Kırşehir anlaşmasıyla Musa'ya Sinop üzerinden Eflak yolu açılır: bekleme ve komşuluk aranmaz.
      const eflakYolu = p === "musa" && durum.bayraklar.kirsehir && s.saray !== "eflak" && durum.aktorler.eflak.hayatta && durum.aktorler.eflak.sadakat[p] >= 35;
      if (eflakYolu && !s.emanet) liste.push({ tip: "siginma", saray: "eflak" });
      if (!beklemede && !s.emanet) {
        for (const id of veri.saray[s.saray]?.gecis ?? []) {
          if (id === "eflak" && eflakYolu) continue;
          if (durum.aktorler[id].hayatta && durum.aktorler[id].sadakat[p] >= 45) liste.push({ tip: "siginma", saray: id });
        }
      }
    }
    for (const id of veri.aktorSirasi) {
      const a = veri.aktor[id];
      const k = durum.aktorler[id];
      if (!k.hayatta) continue;
      if (a.tur === "disguc") {
        if (aranan && (aranan.tip !== "elci" || aranan.guc !== id)) continue;
        if (s.akce >= fiyat.hediye) liste.push({ tip: "elci", guc: id, tur: "hediye" });
        const rehin = rehineleri(durum, p, id);
        // Rehine ahdin güvencesidir: rehinesi olan komşu daha kolay ahit bağlar.
        if (!durum.ittifak[p][id] && k.sadakat[p] >= 55 - (rehin.length ? AILE.ahitIndirimi : 0) && durum.harac[p][id] === undefined) liste.push({ tip: "elci", guc: id, tur: "ittifak" });
        if (durum.harac[p][id] === undefined && (a.guc > 0 || a.gemi)) for (const uye of rehineAdaylari(durum, veri, p, id)) liste.push({ tip: "elci", guc: id, tur: "rehineVer", uye });
        for (const uye of rehin) if (rehineGeriVerir(durum, p, uye)) liste.push({ tip: "elci", guc: id, tur: "rehineGeriAl", uye });
        if (haracIstenebilir(durum, veri, p, id, pay).olur) liste.push({ tip: "elci", guc: id, tur: "haracIste" });
        if (durum.harac[p][id] !== undefined) liste.push({ tip: "elci", guc: id, tur: "haracBirak" });
        if (a.evlilik && !durum.evlilik[p][id] && s.akce >= fiyat.evlilik && k.sadakat[p] >= 40) liste.push({ tip: "elci", guc: id, tur: "evlilik" });
      } else if (s.akce >= fiyat.lutuf && !kayit.lutuf?.includes(id)) {
        liste.push({ tip: "lutuf", aktor: id });
      }
    }
    for (const q of rakipler) {
      const r = durum.sehzadeler[q];
      if (r.durum === "tutsak" || r.emanet) continue; // tutsakla da rehineyle de ahit olmaz
      if (aralarindaKusatma(durum, p, q).length) continue; // kuşatma sürerken ahit konuşulmaz
      if (!ahitBul(durum, p, q) && !beklemeKalan(durum, veri, p, { tip: "ahit", kardes: q })) {
        liste.push({ tip: "ahit", kardes: q, tur: "saldirmazlik" });
        // Bir ittifak ötekini dışlar: iki taraftan biri başka kardeşle ittifaklıyken ikinci ittifak önerilmez.
        if (!(AHIT_KURALI.tekIttifak && (ittifakOrtagi(durum, p, q) || ittifakOrtagi(durum, q, p)))) liste.push({ tip: "ahit", kardes: q, tur: "ittifak" });
      }
    }
    if (!aranan || aranan.tip === "tertip") for (const t of tertipSecenekleri(durum, veri, p)) liste.push({ tip: "tertip", ...t });
    for (const t of durum.tertipler) if (t.kim === p && t.guc >= 100 && !veri.tertipTuru[t.tur].kendiliginden && tertipGecerli(durum, t)) liste.push({ tip: "tertipUygula", id: t.id });
    if (s.akce >= MALIYET.tedbir && s.tedbir < 4) liste.push({ tip: "tedbir" });
    for (const q of rakipler) {
      if (durum.sehzadeler[q].durum === "tutsak" && durum.sehzadeler[q].tutan === p) {
        liste.push({ tip: "infaz", hedef: q });
        liste.push({ tip: "saliver", hedef: q });
      }
    }
  }

  if (sinif && sinif !== "serbest") return liste;

  // Bedelsiz eylemler: atama, siyaset, tertipten vazgeçme.
  const adaylar = taraftarlar(durum, p);
  for (const m of veri.makamSirasi) {
    if (kayit.ata?.includes(m)) continue;
    const oturan = makamSahibi(durum, p, m);
    if (oturan) liste.push({ tip: "ata", makam: m, aktor: null });
    for (const id of adaylar) if (id !== oturan && veri.aktor[id].tur !== "disguc" && makamaUygun(veri, m, id)) liste.push({ tip: "ata", makam: m, aktor: id });
  }
  for (const id of veri.siyasetSirasi) {
    // Siyaset devlet işidir: ancak toprak tutan hükümdar yürürlüğe koyar (kaldırmak her zaman serbesttir).
    if (hukumdar && siyasetDegisebilir(durum, veri, p, id, true)) liste.push({ tip: "siyaset", id, ac: true });
    else if (siyasetDegisebilir(durum, veri, p, id, false)) liste.push({ tip: "siyaset", id, ac: false });
  }
  for (const t of durum.tertipler) if (t.kim === p) liste.push({ tip: "tertipBirak", id: t.id });
  if (hukumdar) for (const deger of DURUSLAR) if (deger !== s.durus) liste.push({ tip: "durus", deger });
  if (s.yuruyus) liste.push({ tip: "yuruyusIptal" });
  // Muhafız kolu: ordu kendi ilinde durup yürümüyorken bir birlik bırakılır ya da oradaki kol orduya katılır.
  if (hukumdar && !s.yuruyus && s.konum && durum.bolgeler[s.konum].sahip === p && !durum.kusatmalar[s.konum]) {
    if (s.asker - KOL.birim >= KOL.enAzOrdu) liste.push({ tip: "kolAyir", hedef: s.konum });
    if (kolAskeri(s, s.konum) > 0) liste.push({ tip: "kolTopla", hedef: s.konum });
  }
  liste.push({ tip: "bekle" });
  return liste;
}

export function eylemAyni(a, b) {
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => kb.includes(k) && a[k] === b[k]);
}

/** Eylemi oyuncuya gösterilecek kısa Türkçe cümleye çevirir. */
export function eylemMetni(durum, veri, e) {
  switch (e.tip) {
    case "intikal":
      return `Orduyu ${veri.bolge[e.hedef].kisa} iline yürüt`;
    case "sefer": {
      const b = durum.bolgeler[e.hedef];
      if (b.sahip === durum.oyuncu) return `${veri.bolge[e.hedef].kisa}: kuşatmayı yar`;
      return `${veri.bolge[e.hedef].kisa} üzerine sefere çık`;
    }
    case "hucum":
      return `${veri.bolge[kusatmasi(durum, durum.oyuncu)]?.ad ?? "Kale"} surlarına hücum et`;
    case "akin":
      return `${veri.aktor[e.hedef].ad} topraklarına akın düzenle`;
    case "vergi":
      return e.agir ? "Ağır salma sal (halk ve ulema küser, illerde huzursuzluk artar)" : "Salma sal (olağanüstü vergi; halk hoşnutsuz olur)";
    case "ucretli":
      return `Ücretli asker tut (+${UCRETLI.boluk} bölük; bir yıllığına, ulufesi ağır)`;
    case "cagri":
      return `Anadolu beylerini sancağa çağır (+${cagriBeyleri(durum, veri, durum.oyuncu).length * CAGRI.boluk} bölük)`;
    case "lutuf":
      return `${veri.aktor[e.aktor].ad} için ihsanda bulun`;
    case "elci":
      return `${veri.aktor[e.guc].ad}: ${{ hediye: "hediyeli elçi gönder", ittifak: "ahit bağla", evlilik: "evlilik bağı kur", haracIste: `haraç iste (mevsimde +${haracTutari(veri, e.guc)} akçe)`, haracBirak: "haracı kaldır", rehineVer: `${e.uye ? uyeTanimi(durum, veri, e.uye)?.ad : ""} rehin bırak`, rehineGeriAl: `${e.uye ? uyeTanimi(durum, veri, e.uye)?.ad : ""} geri iste` }[e.tur]}`;
    case "ahit":
      return `${eHali(veri.sehzade[e.kardes].ad)} ${AHIT_ADI[e.tur].toLocaleLowerCase("tr")} öner`;
    case "imar":
      return `${veri.bolge[e.bolge].kisa}: ${{ vakif: "cami ve medrese vakfı kur", han: "han ve bedesten yaptır", kale: "surları tahkim et" }[e.eser]}`;
    case "ilan":
      return e.tabi ? "Hükümdarlık ilan et (sikkede Timur'u metbu an)" : "Hutbe ve sikke ile hükümdarlık ilan et";
    case "tertip":
      return `Tertip kur: ${tertipMetni(veri, e)}`;
    case "tertipUygula": {
      const t = durum.tertipler.find((x) => x.id === e.id);
      return `Tertibi uygula: ${t ? tertipMetni(veri, t) : ""}`;
    }
    case "tertipBirak": {
      const t = durum.tertipler.find((x) => x.id === e.id);
      return `Tertipten vazgeç: ${t ? tertipMetni(veri, t) : ""}`;
    }
    case "tedbir":
      return "Tedbir al (muhafızları artır, sarayı tara)";
    case "iade":
      return `${inHali(veri.sehzade[e.hedef].ad)} iadesini iste`;
    case "infaz":
      return `Tutsak ${iHali(veri.sehzade[e.hedef].ad)} idam ettir`;
    case "saliver":
      return `Tutsak ${iHali(veri.sehzade[e.hedef].ad)} salıver`;
    case "siginma":
      return `${veri.aktor[e.saray].ad} sarayına geç`;
    case "ata":
      return e.aktor ? `${veri.makam[e.makam].ad}: ${iHali(veri.aktor[e.aktor].ad)} ata` : `${veri.makam[e.makam].ad} makamını boşalt`;
    case "siyaset":
      return `${veri.siyaset[e.id].ad}: ${e.ac ? "yürürlüğe koy" : "kaldır"}`;
    case "durus":
      return `Ordu duruşu: ${DURUS_ADI[e.deger]}`;
    case "kolAyir":
      return `${veri.bolge[e.hedef].kisa} iline muhafız kolu bırak (${KOL.birim} bölük)`;
    case "kolTopla":
      return `${veri.bolge[e.hedef].kisa} muhafız kolunu orduya kat`;
    default:
      return veri.karar[e.tip]?.ad ?? e.tip;
  }
}

/** Eylemi uygular (durumu değiştirir). Geçersiz eylemde {tamam:false, hata} döner ve durum değişmez. */
export function eylemUygulaIc(durum, veri, p, eylem) {
  const gecerli = gecerliEylemler(durum, veri, p, { sinif: veri.karar[eylem.tip]?.sinif, aranan: eylem }).some((e) => eylemAyni(e, eylem));
  if (!gecerli) return red("h.eylemYapilamaz");
  const s = durum.sehzadeler[p];
  const kayit = (durum.turKaydi[p] ||= {});
  const sinif = veri.karar[eylem.tip].sinif;
  if (sinif === "divan") {
    kayit.ep = (kayit.ep ?? 0) + 1;
    divanHarca(durum, p, kararBedeli(veri, eylem.tip, eylem, durum, p));
  }
  else if (sinif === "ordu") kayit.ordu = Math.round((orduHarcanan(durum, p) + orduEmriPayi(durum, veri, p, eylem.tip, eylem.hedef)) * 100) / 100;
  const ad = veri.sehzade[p].ad;
  const yaz = (tip, yazi, ek = {}) => gunlugeYaz(durum, { tip, kim: p, ...yazi, ...ek });
  let sonuc = { tamam: true };

  switch (eylem.tip) {
    case "intikal":
    case "sefer":
      // Emir verilir; ordu yürüyüş süresi dolunca varır ve sonuç o gün alınır (tur.js: gunIsleIc).
      sonuc = yuruyusBaslat(durum, veri, p, eylem.tip, eylem.hedef);
      break;
    case "yuruyusIptal":
      sonuc = yuruyusIptal(durum, veri, p);
      break;
    case "hucum":
      sonuc = hucumYap(durum, veri, p);
      break;
    case "akin": {
      const hedef = eylem.hedef;
      const ganimet = Math.round(6 + zarAralik(durum, 0, 8) + s.mesruiyet.gazi / 20 + (ozellikVar(veri, p, "gazi_sehzade") ? 3 : 0) + (siyasetVar(durum, p, "akin_serbest") ? 2 : 0));
      s.akce += ganimet;
      mesruiyetEkle(durum, p, "gazi", 5, ileti("n.akin"));
      mesruiyetEkle(durum, p, "halk", 1, ileti("n.akinGanimeti"));
      hafizaEkle(durum, hedef, p, -15);
      lutufEkle(durum, hedef, p, -10);
      for (const id of veri.aktorSirasi) {
        if (veri.aktor[id].hristiyan && id !== hedef) lutufEkle(durum, id, p, -4);
        if (veri.aktor[id].tur === "ucbeyi") lutufEkle(durum, id, p, 4);
      }
      // Haraç ödeyen komşuya akın: haraç kesilir.
      if (haracKes(durum, p, hedef)) yaz("harac_kesildi", ileti("g.haracKesildi.akin", { kim: veri.aktor[hedef].ad }), { hedef, veri: { neden: "akin" } });
      rehineyeDusmanlik(durum, veri, p, hedef);
      let ahit = false;
      if (durum.ittifak[p][hedef]) {
        ahit = true;
        delete durum.ittifak[p][hedef];
        mesruiyetEkle(durum, p, "hanedan", -3, ileti("n.ahitliAkin"));
        hafizaEkle(durum, hedef, p, -15);
      }
      const kayip = sans(durum, 0.2) ? 3 : 0;
      s.asker = Math.max(0, s.asker - kayip);
      yaz(
        "akin",
        [ahit && ileti("g.akin.ahitBozuldu"), kayip && ileti("g.akin.pusu")].reduce((a, b) => (b ? ileti("cift", { a, b }) : a), ileti("g.akin", { kim: ad, hedef: veri.aktor[hedef].ad, n: ganimet })),
        { hedef, veri: { ganimet, kayip, ahit } },
      );
      sonuc.ganimet = ganimet;
      break;
    }
    case "vergi": {
      const kazanc = Math.round(hamGelir(durum, veri, p) * (eylem.agir ? SALMA_CARPANI.agir : SALMA_CARPANI.olagan));
      s.akce += kazanc;
      s.sonVergi = durum.tur;
      mesruiyetEkle(durum, p, "halk", eylem.agir ? -10 : -5, ileti(eylem.agir ? "n.agirSalma" : "n.salma"));
      if (eylem.agir) {
        mesruiyetEkle(durum, p, "ulema", -2, ileti("n.agirSalma"));
        for (const b of bolgeleri(durum, p)) durum.bolgeler[b].huzursuzluk = sinirla(durum.bolgeler[b].huzursuzluk + 1, 0, 10);
      }
      yaz("vergi", ileti(eylem.agir ? "g.vergi.agir" : "g.vergi", { kim: ad, n: kazanc }), { veri: { kazanc, agir: eylem.agir } });
      sonuc.kazanc = kazanc;
      break;
    }
    case "asker": {
      const n = askerKotasi(durum, veri, p);
      s.akce -= n * MALIYET.askerBirim;
      s.asker += n;
      mesruiyetEkle(durum, p, "halk", -1, ileti("n.askerYazimi"));
      yaz("asker", ileti("g.asker", { kim: ad, n }), { veri: { n } });
      sonuc.n = n;
      break;
    }
    case "ucretli": {
      const fiyat = ucretliBedeli(durum, veri, p);
      s.akce -= fiyat;
      if (ucretliSayisi(s) === 0 || !Number.isInteger(s.ucretliBitis)) s.ucretliBitis = durum.tur + UCRETLI.sure;
      s.ucretli = ucretliSayisi(s) + UCRETLI.boluk;
      s.asker += UCRETLI.boluk;
      kayit.ucretli = true;
      mesruiyetEkle(durum, p, "gazi", UCRETLI.gazi, ileti("n.ucretli"));
      yaz("ucretli", ileti("g.ucretli", { kim: ad, n: UCRETLI.boluk }), { veri: { n: UCRETLI.boluk, bedel: fiyat } });
      sonuc.n = UCRETLI.boluk;
      break;
    }
    case "cagri": {
      const beyler = cagriBeyleri(durum, veri, p);
      const n = beyler.length * CAGRI.boluk;
      s.asker += n;
      durum.bayraklar[`cagri_${p}`] = durum.tur;
      for (const id of beyler) lutufEkle(durum, id, p, -CAGRI.hatir);
      yaz("asker", ileti("g.cagri", { kim: ad, beyler: beyler.map((id) => veri.aktor[id].ad).join(", "), n }), { veri: { n, beyler, cagri: true } });
      sonuc.n = n;
      sonuc.beyler = beyler;
      break;
    }
    case "taraftar": {
      const n = s.emanet ? REHINE_TARAFTARI : TARAFTAR_BOLUGU;
      if (!s.emanet) s.akce -= MALIYET.taraftar;
      else kayit.taraftar = true;
      s.asker += n;
      yaz("asker", ileti(s.emanet ? "g.taraftar.emanet" : "g.taraftar.surgun", { kim: ad, n }), { veri: { n } });
      break;
    }
    case "lutuf": {
      s.akce -= bedel(durum, veri, p, "lutuf");
      (kayit.lutuf ||= []).push(eylem.aktor);
      lutufEkle(durum, eylem.aktor, p, 14);
      if (veri.aktor[eylem.aktor].tur !== "ulema") mesruiyetEkle(durum, p, "halk", -1, ileti("n.ihsanYuku"));
      yaz("lutuf", ileti("g.lutuf", { kim: ad, aktor: veri.aktor[eylem.aktor].ad }), { hedef: eylem.aktor });
      break;
    }
    case "elci": {
      const g = eylem.guc;
      const gAd = veri.aktor[g].ad;
      const hristiyan = Boolean(veri.aktor[g].hristiyan);
      if (eylem.tur === "hediye") {
        s.akce -= bedel(durum, veri, p, "hediye");
        lutufEkle(durum, g, p, 12 + (hristiyan && ozellikVar(veri, p, "sulhsever") ? 3 : 0));
        if (hristiyan) mesruiyetEkle(durum, p, "gazi", -1, ileti("n.kafireHediye"));
        yaz("elci", ileti("g.elci.hediye", { kim: ad, guc: gAd }), { hedef: g });
      } else if (eylem.tur === "ittifak") {
        durum.ittifak[p][g] = true;
        hafizaEkle(durum, g, p, 6);
        if (hristiyan) mesruiyetEkle(durum, p, "gazi", -4, ileti("n.kafirleAhit"));
        yaz("ittifak", ileti("g.elci.ittifak", { kim: ad, guc: gAd }), { hedef: g });
      } else if (eylem.tur === "rehineVer") {
        rehineVer(durum, veri, p, g, eylem.uye);
      } else if (eylem.tur === "rehineGeriAl") {
        rehineGeriAl(durum, veri, p, eylem.uye);
      } else if (eylem.tur === "haracIste") {
        haracBagla(durum, p, g);
        hafizaEkle(durum, g, p, HARAC.hafiza);
        mesruiyetEkle(durum, p, "gazi", HARAC.gazi, ileti("n.haracaBagladi"));
        yaz("harac", ileti("g.harac", { kim: ad, guc: gAd }), { hedef: g, veri: { tutar: haracTutari(veri, g) } });
      } else if (eylem.tur === "haracBirak") {
        haracKes(durum, p, g);
        hafizaEkle(durum, g, p, HARAC.birakHafiza);
        mesruiyetEkle(durum, p, "gazi", HARAC.birakGazi, ileti("n.haraciKaldirdi"));
        yaz("harac_kalkti", ileti("g.haracKalkti", { kim: ad, guc: gAd }), { hedef: g });
      } else {
        s.akce -= bedel(durum, veri, p, "evlilik");
        durum.evlilik[p][g] = true;
        hafizaEkle(durum, g, p, 10);
        mesruiyetEkle(durum, p, "hanedan", 2, ileti("n.evlilik"));
        if (hristiyan) mesruiyetEkle(durum, p, "ulema", -2, ileti("n.kafirleEvlilik"));
        yaz("evlilik", ileti("g.evlilik", { kim: ad, guc: gAd }), { hedef: g });
      }
      break;
    }
    case "ahit": {
      const q = eylem.kardes;
      (s.ahitTeklif ||= {})[q] = durum.tur;
      if (q === durum.oyuncu) {
        durum.bekleyen.push({ tip: "ahit", kimden: p, tur: eylem.tur, secenekler: ["kabul", "ret"] });
        sonuc.bekliyor = true;
      } else {
        const yanit = ahitDegerlendir(durum, veri, q, p, eylem.tur);
        sonuc.kabul = yanit.kabul;
        if (yanit.kabul) ahitKur(durum, veri, p, q, eylem.tur);
        else yaz("ahit_ret", ileti(`g.ahitRet.${eylem.tur}`, { kim: veri.sehzade[q].ad, kimden: ad }), { hedef: q, veri: { tur: eylem.tur, neden: yanit.neden } });
      }
      break;
    }
    case "imar": {
      const b = durum.bolgeler[eylem.bolge];
      const ilAdi = veri.bolge[eylem.bolge].kisa;
      if (eylem.eser === "vakif") {
        s.akce -= MALIYET.vakif;
        b.eser.vakif += 1;
        mesruiyetEkle(durum, p, "ulema", 5, ileti("n.vakif"));
        mesruiyetEkle(durum, p, "halk", 2, ileti("n.vakif"));
        mesruiyetEkle(durum, p, "gazi", -2, ileti("n.tasaGitti"));
        b.huzursuzluk = sinirla(b.huzursuzluk - 1, 0, 10);
        yaz("imar", ileti("g.imar.vakif", { kim: ad, il: ilAdi }), { veri: { bolge: eylem.bolge, eser: "vakif" } });
      } else if (eylem.eser === "han") {
        s.akce -= MALIYET.han;
        b.eser.han += 1;
        mesruiyetEkle(durum, p, "halk", 1, ileti("n.hanBedesten"));
        for (const id of veri.aktorSirasi) if (veri.aktor[id].tur === "tuccar" && veri.aktor[id].yaka === veri.bolge[eylem.bolge].yaka) lutufEkle(durum, id, p, 6);
        yaz("imar", ileti("g.imar.han", { kim: ad, il: ilAdi }), { veri: { bolge: eylem.bolge, eser: "han" } });
      } else {
        s.akce -= MALIYET.kale;
        b.kale += 1;
        yaz("imar", ileti("g.imar.kale", { kim: ad, il: ilAdi }), { veri: { bolge: eylem.bolge, eser: "kale" } });
      }
      break;
    }
    case "divan": {
      kayit.divan = true;
      mesruiyetEkle(durum, p, "halk", ozellikVar(veri, p, "adil") ? 5 : 4, ileti("n.divanAdalet"));
      mesruiyetEkle(durum, p, "ulema", 2, ileti("n.divanAdalet"));
      let bey = null;
      for (const id of taraftarlar(durum, p)) {
        const a = veri.aktor[id];
        if ((a.tur === "bey" || a.tur === "ucbeyi") && (bey === null || a.guc > veri.aktor[bey].guc)) bey = id;
      }
      if (bey) lutufEkle(durum, bey, p, -5);
      const iller = bolgeleri(durum, p).sort((x, y) => durum.bolgeler[y].huzursuzluk - durum.bolgeler[x].huzursuzluk);
      if (s.konum && durum.bolgeler[s.konum].sahip === p) durum.bolgeler[s.konum].huzursuzluk = sinirla(durum.bolgeler[s.konum].huzursuzluk - 2, 0, 10);
      if (iller[0]) durum.bolgeler[iller[0]].huzursuzluk = sinirla(durum.bolgeler[iller[0]].huzursuzluk - 1, 0, 10);
      yaz("divan", bey ? ileti("g.divan.bey", { kim: ad, bey: veri.aktor[bey].ad }) : ileti("g.divan", { kim: ad }));
      break;
    }
    case "ilan": {
      s.ilan = true;
      s.tabi = Boolean(eylem.tabi);
      mesruiyetEkle(durum, p, "hanedan", eylem.tabi ? 5 : 10, ileti("n.hutbeSikke"));
      if (eylem.tabi) mesruiyetEkle(durum, p, "gazi", -4, ileti("n.tabiSikke"));
      for (const q of serbestler(durum)) if (q !== p) kinEkle(durum, q, p, 10);
      let baskin = false;
      if (!eylem.tabi && durum.bayraklar.timurAnadoluda && sans(durum, 0.5)) {
        baskin = true;
        s.asker = Math.round(s.asker * 0.7);
        mesruiyetEkle(durum, p, "halk", -6, ileti("n.timurCapulu"));
      }
      yaz(
        "ilan",
        ileti(eylem.tabi ? "g.ilan.tabi" : baskin ? "g.ilan.baskin" : "g.ilan", { kim: ad }),
        { etiket: eylem.tabi && p === "mehmed" ? "tarihte_olan" : undefined, kaynak: ["WP-INTERREGNUM", "TDV-FETRET"], veri: { baskin } },
      );
      break;
    }
    case "tertip": {
      const t = tertipBaslat(durum, veri, p, eylem);
      sonuc.id = t.id;
      break;
    }
    case "tertipUygula":
      sonuc = tertipUygula(durum, veri, eylem.id);
      break;
    case "tertipBirak":
      durum.tertipler = durum.tertipler.filter((t) => !(t.id === eylem.id && t.kim === p));
      break;
    case "tedbir": {
      s.akce -= MALIYET.tedbir;
      s.tedbir = sinirla(s.tedbir + 1, 0, 5);
      const bulunan = [];
      durum.tertipler = durum.tertipler.filter((t) => {
        if (t.hedef !== p || !sans(durum, 0.35)) return true;
        bulunan.push(t);
        return false;
      });
      for (const t of bulunan) {
        kinEkle(durum, p, t.kim, 15);
        if (t.tur === "suikast") mesruiyetEkle(durum, t.kim, "hanedan", -4, ileti("n.suikastAcikta"));
      }
      yaz("tedbir", bulunan.length ? ileti("g.tedbir.bulundu", { kim: ad, liste: bulunan.map((t) => ileti("tertip.kimin", { tertip: tertipIletisi(veri, t), kim: veri.sehzade[t.kim].ad })).reduce((a, b) => ileti("liste", { a, b })) }) : ileti("g.tedbir", { kim: ad }), { veri: { bulunan: bulunan.length } });
      sonuc.bulunan = bulunan.length;
      break;
    }
    case "iade": {
      // Sığınan kardeşi ev sahibinden parayla ve gözdağıyla istemek. Ev sahibi kime daha yakınsa ona göre davranır.
      const q = eylem.hedef;
      const ev = durum.sehzadeler[q].saray;
      const k = durum.aktorler[ev];
      s.akce -= bedel(durum, veri, p, "iade");
      kayit.iade = true;
      const olasilik = sinirla(0.15 + (k.sadakat[p] - k.sadakat[q]) / 100 + gucPayi(durum, veri, p) * 0.3, 0.05, 0.8);
      if (sans(durum, olasilik)) {
        sonuc.basari = true;
        yaz("teslim", ileti("g.iade.verildi", { ev: veri.aktor[ev].ad, kim: ad, misafir: veri.sehzade[q].ad }), { hedef: q, veri: { ev } });
        esirDus(durum, veri, p, q, "iade");
      } else {
        sonuc.basari = false;
        hafizaEkle(durum, ev, p, -6);
        kinEkle(durum, q, p, 10);
        yaz("teslim", ileti("g.iade.ret", { ev: veri.aktor[ev].ad, kim: ad }), { hedef: q, veri: { ev, ret: true } });
      }
      break;
    }
    case "infaz":
      kardesKani(durum, veri, p, eylem.hedef, "idam");
      break;
    case "saliver":
      saliver(durum, veri, p, eylem.hedef);
      break;
    case "siginma": {
      const eski = s.saray;
      sarayaYerles(durum, p, eylem.saray);
      hafizaEkle(durum, eski, p, -4);
      // Musa'nın Eflak'a çıkışı ancak Kırşehir anlaşmasının ardından ve tarihteki mevsiminde (kaynakların
      // mevsim payı içinde) "tarihte olan"dır; başka her yol ve zaman alternatiftir.
      const eflakYolu = p === "musa" && eylem.saray === "eflak";
      const gecis = veri.olay.musa_rumeliye_gecer;
      const tarihi = Boolean(durum.bayraklar.kirsehir) && Math.abs(durum.tur - gecis.tur) <= (gecis.mevsimPayi ?? 0);
      yaz("siginma", ileti("g.siginma.gecti", { kim: ad, eski: veri.aktor[eski].ad, ev: veri.aktor[eylem.saray].ad }), {
        hedef: eylem.saray,
        etiket: eflakYolu ? (tarihi ? "tarihte_olan" : "alternatif") : undefined,
        kaynak: eflakYolu ? gecis.kaynak : undefined,
        celiski: eflakYolu ? Boolean(gecis.celiski) : undefined,
      });
      break;
    }
    case "kacis": {
      kayit.kacis = true;
      const tutan = s.tutan;
      // Her başarısız deneme sonrakini kolaylaştırır (tutsak nöbet düzenini öğrenir): zindan yıllarca süren bir
      // bekleyişe dönmez (ölçümde oyuncunun iki buçuk yıl "kaçmayı dene"den başka iş yapamadığı oyunlar vardı, K-128).
      const deneme = s.kacisDenemesi ?? 0;
      const olasilik = Math.min(KACIS.tavan, KACIS.taban + (durum.sehzadeler[tutan].mesruiyet.halk < 40 ? 0.1 : 0) + veri.sehzade[p].beceri.entrika * 0.01 + deneme * KACIS.denemePayi);
      if (sans(durum, olasilik)) {
        zindandanKac(durum, veri, p, tutan);
        sonuc.basari = true;
      } else {
        s.kacisDenemesi = deneme + 1;
        sonuc.basari = false;
        yaz("kacis", ileti("g.kacis.basarisiz", { kim: ad }));
      }
      break;
    }
    case "ata": {
      (kayit.ata ||= []).push(eylem.makam);
      const makamAdi = veri.makam[eylem.makam].ad;
      const eski = makamSahibi(durum, p, eylem.makam);
      if (eski) {
        makamdanDusur(durum, eski);
        hafizaEkle(durum, eski, p, -12);
      }
      if (eylem.aktor) {
        const k = durum.aktorler[eylem.aktor];
        const ilkMakam = !k.makam;
        if (k.makam) makamdanDusur(durum, eylem.aktor);
        k.makam = eylem.makam;
        s.makamlar[eylem.makam] = eylem.aktor;
        if (ilkMakam) hafizaEkle(durum, eylem.aktor, p, 6);
        yaz("atama", eski ? ileti("g.atama.azilli", { kim: ad, aktor: veri.aktor[eylem.aktor].ad, makam: makamAdi, eski: veri.aktor[eski].ad }) : ileti("g.atama", { kim: ad, aktor: veri.aktor[eylem.aktor].ad, makam: makamAdi }), { hedef: eylem.aktor, veri: { makam: eylem.makam, eski } });
      } else {
        s.makamlar[eylem.makam] = null;
        yaz("atama", ileti("g.azil", { kim: ad, aktor: veri.aktor[eski].ad, makam: makamAdi }), { hedef: eski, veri: { makam: eylem.makam, eski } });
      }
      break;
    }
    case "siyaset": {
      s.siyasetSon[eylem.id] = durum.tur;
      if (eylem.ac) s.siyasetler.push(eylem.id);
      else s.siyasetler = s.siyasetler.filter((x) => x !== eylem.id);
      yaz("siyaset", ileti(eylem.ac ? "g.siyaset.ac" : "g.siyaset.kaldir", { kim: ad, siyaset: veri.siyaset[eylem.id].ad }), { veri: { id: eylem.id, ac: eylem.ac } });
      break;
    }
    case "durus":
      s.durus = eylem.deger;
      break;
    case "kolAyir":
      s.asker -= KOL.birim;
      (s.kollar ??= {})[eylem.hedef] = kolAskeri(s, eylem.hedef) + KOL.birim;
      yaz("kol", ileti("g.kol.ayir", { kim: ad, il: veri.bolge[eylem.hedef].kisa, n: KOL.birim }), { gizli: p !== durum.oyuncu, veri: { bolge: eylem.hedef, n: KOL.birim } });
      break;
    case "kolTopla": {
      const n = kolAskeri(s, eylem.hedef);
      s.asker += n;
      delete s.kollar[eylem.hedef];
      if (!Object.keys(s.kollar).length) delete s.kollar;
      yaz("kol", ileti("g.kol.topla", { kim: ad, il: veri.bolge[eylem.hedef].kisa, n }), { gizli: p !== durum.oyuncu, veri: { bolge: eylem.hedef, n: -n } });
      break;
    }
    case "bekle":
      break;
    default:
      return red("h.bilinmeyenEylem", { tip: eylem.tip });
  }
  // Yapılan iş açık bir hizip talebini karşılıyorsa talep kapanır.
  if (sonuc.tamam && durum.sehzadeler[p].hayatta) talepKarsila(durum, veri, p, eylem);
  return sonuc;
}

export { MESRUIYET_ADI, ELCI_KISA };
