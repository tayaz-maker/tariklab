import { etkenToplami } from "./olay.js";
import { talepKarsila } from "./hizip.js";
import { AILE, rehineAdaylari, rehineGeriAl, rehineGeriVerir, rehineleri, rehineVer, rehineyeDusmanlik, uyeTanimi } from "./aile.js";
import { ELCI_KISA, HARAC, haracBagla, haracIstenebilir, haracKes, haracTutari } from "./diplomasi.js";
import { sans, sinirla, zarAralik } from "./rng.js";
import { MESRUIYET_ADI } from "./veri.js";
import {
  ahitBul, bolgeleri, gucPayi, gunlugeYaz, hamGelir, insanGucu, kinEkle, kusatmasi, makamBecerisi, makamSahibi, mesruiyetEkle, ozellikVar, serbestler, siyasetVar, taraftarlar, yasayanlar, sarayaYerles,
} from "./durum.js";
import { hafizaEkle, lutufEkle, makamdanDusur } from "./sadakat.js";
import { DURUSLAR, DURUS_ADI, EN_AZ_SEFER_ASKERI, hucumYap, intikalHedefleri, seferHedefleri, yuruyusBaslat, yuruyusIptal } from "./savas.js";
import { esirDus, kardesKani, saliver, zindandanKac } from "./kardes.js";
import { tertipBaslat, tertipGecerli, tertipMetni, tertipSecenekleri, tertipUygula } from "./tertip.js";
import { AHIT_ADI, ahitDegerlendir, ahitKur, aralarindaKusatma } from "./ahit.js";
import { eHali, iHali, inHali } from "./dil.js";
import { turBasiGunu } from "./cekirdek/mevsim-koprusu.js";
import { UCRETLI, gelirDokumu, ucretliBedeli, ucretliSayisi } from "./ekonomi.js";

export const MALIYET = { askerBirim: 1.5, taraftar: 6, lutuf: 6, hediye: 8, evlilik: 12, vakif: 14, han: 12, kale: 10, tedbir: 8, iade: 25 };
/** Zengin şehzadeden daha büyük ihsan beklenir: bu bedeller mevsimlik gelirin bir oranı kadar artar. */
const GELIR_PAYI = { lutuf: 0.2, hediye: 0.2, evlilik: 0.3, iade: 0.3 };

/** Bir eylemin o şehzade için akçe bedeli (ihsan, hediye, evlilik ve iade gelirle ölçeklenir). */
export function bedel(durum, veri, p, tur) {
  const taban = MALIYET[tur];
  const pay = GELIR_PAYI[tur];
  return pay ? taban + Math.round(pay * gelirDokumu(durum, veri, p).toplam) : taban;
}
/** Sürgünün bir divan eylemiyle topladığı taraftar (bölük). */
export const TARAFTAR_BOLUGU = 4;
export const SALMA_CARPANI = { olagan: 1.2, agir: 2.0 };

/**
 * KARARLAR veridir (oyun_verisi.json > kararlar): her eylem türünün adı, sınıfı ("ordu" mevsimde bir kez emir
 * alır, "divan" Divan Gücü harcar, "serbest" bedelsizdir), Divan Gücü bedeli (1-3), bekleme süresi (gün) ve
 * "mevsimde bir" kuralı oradan okunur.
 */
export function kararBedeli(veri, tip, eylem = null) {
  // Tertibin Divan Gücü bedeli türüne göre veriden okunur (kararlar > tertip > turler).
  if (tip === "tertip" && eylem?.tur) return veri.tertipTuru[eylem.tur]?.divanGucu ?? veri.karar.tertip.divanGucu;
  return veri.karar[tip]?.divanGucu ?? 0;
}

/** Bekleme süresi olan kararın en son verildiği mevsim (yoksa null). Ahit teklifi kardeşe göre tutulur. */
function sonKarar(durum, p, eylem) {
  const s = durum.sehzadeler[p];
  if (eylem.tip === "vergi") return s.sonVergi;
  if (eylem.tip === "siginma") return s.sonSiginma;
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
      return MALIYET.taraftar;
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
  return durum.sehzadeler[p].divan + 1e-9 >= kararBedeli(veri, tip, eylem) * DIVAN.bedel;
}

/** Bir divan eyleminin bedelini düşer. */
export function divanHarca(durum, p, puan = 1) {
  const s = durum.sehzadeler[p];
  s.divan = Math.max(0, Math.round((s.divan - DIVAN.bedel * puan) * 100) / 100);
}

export function orduHakki(durum, p) {
  // Yoldaki ordu yeni emir almaz (emir mevsimi aşsa bile).
  return !durum.turKaydi[p]?.ordu && !durum.sehzadeler[p]?.yuruyus;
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
  const bosluk = Math.floor(orduTavani(durum, veri, p) - (s.asker - ucretliSayisi(s)));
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
export function gecerliEylemler(durum, veri, p) {
  const kayit = durum.turKaydi[p] ?? {};
  return hamEylemler(durum, veri, p).filter((e) => {
    const karar = veri.karar[e.tip];
    if (karar.sinif !== "divan") return true;
    if (karar.mevsimdeBir && kayit[e.tip] === true) return false;
    return divanYeter(durum, veri, p, e.tip, e);
  });
}

function hamEylemler(durum, veri, p) {
  const s = durum.sehzadeler[p];
  if (!s.hayatta || durum.sonuc) return [];
  const kayit = durum.turKaydi[p] ?? {};
  const epVar = kalanEp(durum, veri, p) > 0;
  if (s.durum === "tutsak") return epVar && !kayit.kacis ? [{ tip: "kacis" }, { tip: "bekle" }] : [{ tip: "bekle" }];
  // Rehine (emanet): Timur'un otağında elinden pek az şey gelir. Gizlice adam toplar, ihsanla haber salar, tedbir alır.
  if (s.emanet) {
    const liste = [];
    if (epVar) {
      if (s.akce >= MALIYET.taraftar && s.asker + 4 <= orduTavani(durum, veri, p)) liste.push({ tip: "taraftar" });
      const fiyat = bedel(durum, veri, p, "lutuf");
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
  const fiyat = { lutuf: bedel(durum, veri, p, "lutuf"), hediye: bedel(durum, veri, p, "hediye"), evlilik: bedel(durum, veri, p, "evlilik"), iade: bedel(durum, veri, p, "iade") };
  const rakipler = yasayanlar(durum).filter((q) => q !== p);
  const benim = bolgeleri(durum, p);

  if (orduHakki(durum, p)) {
    for (const hedef of intikalHedefleri(durum, veri, p)) liste.push({ tip: "intikal", hedef });
    if (s.asker >= EN_AZ_SEFER_ASKERI) for (const h of seferHedefleri(durum, veri, p)) liste.push({ tip: "sefer", hedef: h.bolge });
    if (kusatmasi(durum, p) && s.asker >= EN_AZ_SEFER_ASKERI) liste.push({ tip: "hucum" });
    if (s.asker >= EN_AZ_SEFER_ASKERI) for (const hedef of akinHedefleri(durum, veri, p)) liste.push({ tip: "akin", hedef });
  }

  if (epVar) {
    if (hukumdar) {
      if (benim.length && !beklemeKalan(durum, veri, p, { tip: "vergi" })) {
        liste.push({ tip: "vergi", agir: false });
        liste.push({ tip: "vergi", agir: true });
      }
      if (askerKotasi(durum, veri, p) >= 2) liste.push({ tip: "asker" });
      // Ücretli asker: mevsimde bir kez, eldeki sayı üst sınırı aşmadıkça, bedeli hazinede varsa.
      if (benim.length && !kayit.ucretli && ucretliSayisi(s) + UCRETLI.boluk <= UCRETLI.enCok && s.akce >= ucretliBedeli(durum, veri, p)) liste.push({ tip: "ucretli" });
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
        if (s.akce >= fiyat.hediye) liste.push({ tip: "elci", guc: id, tur: "hediye" });
        const rehin = rehineleri(durum, p, id);
        // Rehine ahdin güvencesidir: rehinesi olan komşu daha kolay ahit bağlar.
        if (!durum.ittifak[p][id] && k.sadakat[p] >= 55 - (rehin.length ? AILE.ahitIndirimi : 0) && durum.harac[p][id] === undefined) liste.push({ tip: "elci", guc: id, tur: "ittifak" });
        if (durum.harac[p][id] === undefined && (a.guc > 0 || a.gemi)) for (const uye of rehineAdaylari(durum, veri, p, id)) liste.push({ tip: "elci", guc: id, tur: "rehineVer", uye });
        for (const uye of rehin) if (rehineGeriVerir(durum, p, uye)) liste.push({ tip: "elci", guc: id, tur: "rehineGeriAl", uye });
        if (haracIstenebilir(durum, veri, p, id).olur) liste.push({ tip: "elci", guc: id, tur: "haracIste" });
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
        liste.push({ tip: "ahit", kardes: q, tur: "ittifak" });
      }
    }
    for (const t of tertipSecenekleri(durum, veri, p)) liste.push({ tip: "tertip", ...t });
    for (const t of durum.tertipler) if (t.kim === p && t.guc >= 100 && !veri.tertipTuru[t.tur].kendiliginden && tertipGecerli(durum, t)) liste.push({ tip: "tertipUygula", id: t.id });
    if (s.akce >= MALIYET.tedbir && s.tedbir < 4) liste.push({ tip: "tedbir" });
    for (const q of rakipler) {
      if (durum.sehzadeler[q].durum === "tutsak" && durum.sehzadeler[q].tutan === p) {
        liste.push({ tip: "infaz", hedef: q });
        liste.push({ tip: "saliver", hedef: q });
      }
    }
  }

  // Bedelsiz eylemler: atama, siyaset, tertipten vazgeçme.
  for (const m of veri.makamSirasi) {
    if (kayit.ata?.includes(m)) continue;
    const oturan = makamSahibi(durum, p, m);
    if (oturan) liste.push({ tip: "ata", makam: m, aktor: null });
    for (const id of taraftarlar(durum, p)) if (id !== oturan && veri.aktor[id].tur !== "disguc" && makamaUygun(veri, m, id)) liste.push({ tip: "ata", makam: m, aktor: id });
  }
  for (const id of veri.siyasetSirasi) {
    // Siyaset devlet işidir: ancak toprak tutan hükümdar yürürlüğe koyar (kaldırmak her zaman serbesttir).
    if (hukumdar && siyasetDegisebilir(durum, veri, p, id, true)) liste.push({ tip: "siyaset", id, ac: true });
    else if (siyasetDegisebilir(durum, veri, p, id, false)) liste.push({ tip: "siyaset", id, ac: false });
  }
  for (const t of durum.tertipler) if (t.kim === p) liste.push({ tip: "tertipBirak", id: t.id });
  if (hukumdar) for (const deger of DURUSLAR) if (deger !== s.durus) liste.push({ tip: "durus", deger });
  if (s.yuruyus) liste.push({ tip: "yuruyusIptal" });
  liste.push({ tip: "bekle" });
  return liste;
}

export function eylemAyni(a, b) {
  const ka = Object.keys(a).sort();
  const kb = Object.keys(b).sort();
  return ka.length === kb.length && ka.every((k, i) => k === kb[i] && a[k] === b[k]);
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
    default:
      return veri.karar[e.tip]?.ad ?? e.tip;
  }
}

/** Eylemi uygular (durumu değiştirir). Geçersiz eylemde {tamam:false, hata} döner ve durum değişmez. */
export function eylemUygulaIc(durum, veri, p, eylem) {
  const gecerli = gecerliEylemler(durum, veri, p).find((e) => eylemAyni(e, eylem));
  if (!gecerli) return { tamam: false, hata: "Bu eylem şu an yapılamaz." };
  const s = durum.sehzadeler[p];
  const kayit = (durum.turKaydi[p] ||= {});
  const sinif = veri.karar[eylem.tip].sinif;
  if (sinif === "divan") {
    kayit.ep = (kayit.ep ?? 0) + 1;
    divanHarca(durum, p, kararBedeli(veri, eylem.tip, eylem));
  }
  else if (sinif === "ordu") kayit.ordu = true;
  const ad = veri.sehzade[p].ad;
  const yaz = (tip, metin, ek = {}) => gunlugeYaz(durum, { tip, kim: p, metin, ...ek });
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
      mesruiyetEkle(durum, p, "gazi", 5, "Akın");
      mesruiyetEkle(durum, p, "halk", 1, "Akın ganimeti");
      hafizaEkle(durum, hedef, p, -15);
      lutufEkle(durum, hedef, p, -10);
      for (const id of veri.aktorSirasi) {
        if (veri.aktor[id].hristiyan && id !== hedef) lutufEkle(durum, id, p, -4);
        if (veri.aktor[id].tur === "ucbeyi") lutufEkle(durum, id, p, 4);
      }
      // Haraç ödeyen komşuya akın: haraç kesilir.
      if (haracKes(durum, p, hedef)) yaz("harac_kesildi", `${veri.aktor[hedef].ad}, toprağına akın edilince haraç göndermeyi kesti.`, { hedef, veri: { neden: "akin" } });
      rehineyeDusmanlik(durum, veri, p, hedef);
      let ahit = false;
      if (durum.ittifak[p][hedef]) {
        ahit = true;
        delete durum.ittifak[p][hedef];
        mesruiyetEkle(durum, p, "hanedan", -3, "Ahitli komşuya akın");
        hafizaEkle(durum, hedef, p, -15);
      }
      const kayip = sans(durum, 0.2) ? 3 : 0;
      s.asker = Math.max(0, s.asker - kayip);
      yaz(
        "akin",
        `${ad} akıncıları ${veri.aktor[hedef].ad} topraklarını vurdu; ${ganimet} kese ganimet geldi.` + (ahit ? " Ahit bozuldu." : "") + (kayip ? " Dönüşte pusuya düşen bölükler kırıldı." : ""),
        { hedef, veri: { ganimet, kayip, ahit } },
      );
      sonuc.ganimet = ganimet;
      break;
    }
    case "vergi": {
      const kazanc = Math.round(hamGelir(durum, veri, p) * (eylem.agir ? SALMA_CARPANI.agir : SALMA_CARPANI.olagan));
      s.akce += kazanc;
      s.sonVergi = durum.tur;
      mesruiyetEkle(durum, p, "halk", eylem.agir ? -10 : -5, eylem.agir ? "Ağır salma" : "Salma");
      if (eylem.agir) {
        mesruiyetEkle(durum, p, "ulema", -2, "Ağır salma");
        for (const b of bolgeleri(durum, p)) durum.bolgeler[b].huzursuzluk = sinirla(durum.bolgeler[b].huzursuzluk + 1, 0, 10);
      }
      yaz("vergi", `${ad} ${eylem.agir ? "ağır bir " : ""}salma saldı; hazineye ${kazanc} kese akçe girdi.`, { veri: { kazanc, agir: eylem.agir } });
      sonuc.kazanc = kazanc;
      break;
    }
    case "asker": {
      const n = askerKotasi(durum, veri, p);
      s.akce -= n * MALIYET.askerBirim;
      s.asker += n;
      mesruiyetEkle(durum, p, "halk", -1, "Asker yazımı");
      yaz("asker", `${ad} ${n} bölük asker yazdı.`, { veri: { n } });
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
      mesruiyetEkle(durum, p, "gazi", UCRETLI.gazi, "Ücretli asker");
      yaz("ucretli", `${ad} akçeyle ${UCRETLI.boluk} bölük ücretli asker tuttu.`, { veri: { n: UCRETLI.boluk, bedel: fiyat } });
      sonuc.n = UCRETLI.boluk;
      break;
    }
    case "taraftar":
      s.akce -= MALIYET.taraftar;
      s.asker += TARAFTAR_BOLUGU;
      yaz("asker", `${ad} ${s.emanet ? "gözetim altında, gizlice" : "sürgünde"} ${TARAFTAR_BOLUGU} bölük taraftar topladı.`, { veri: { n: TARAFTAR_BOLUGU } });
      break;
    case "lutuf": {
      s.akce -= bedel(durum, veri, p, "lutuf");
      (kayit.lutuf ||= []).push(eylem.aktor);
      lutufEkle(durum, eylem.aktor, p, 14);
      if (veri.aktor[eylem.aktor].tur !== "ulema") mesruiyetEkle(durum, p, "halk", -1, "Tımar ve ihsan yükü");
      yaz("lutuf", `${ad}, ${veri.aktor[eylem.aktor].ad} için hil'at ve ihsan çıkardı.`, { hedef: eylem.aktor });
      break;
    }
    case "elci": {
      const g = eylem.guc;
      const gAd = veri.aktor[g].ad;
      const hristiyan = Boolean(veri.aktor[g].hristiyan);
      if (eylem.tur === "hediye") {
        s.akce -= bedel(durum, veri, p, "hediye");
        lutufEkle(durum, g, p, 12 + (hristiyan && ozellikVar(veri, p, "sulhsever") ? 3 : 0));
        if (hristiyan) mesruiyetEkle(durum, p, "gazi", -1, "Kâfire hediye");
        yaz("elci", `${ad}, ${gAd} katına hediyeli elçi gönderdi.`, { hedef: g });
      } else if (eylem.tur === "ittifak") {
        durum.ittifak[p][g] = true;
        hafizaEkle(durum, g, p, 6);
        if (hristiyan) mesruiyetEkle(durum, p, "gazi", -4, "Kâfirle ahit");
        yaz("ittifak", `${ad} ile ${gAd} arasında ahit bağlandı.`, { hedef: g });
      } else if (eylem.tur === "rehineVer") {
        rehineVer(durum, veri, p, g, eylem.uye);
      } else if (eylem.tur === "rehineGeriAl") {
        rehineGeriAl(durum, veri, p, eylem.uye);
      } else if (eylem.tur === "haracIste") {
        haracBagla(durum, p, g);
        hafizaEkle(durum, g, p, HARAC.hafiza);
        mesruiyetEkle(durum, p, "gazi", HARAC.gazi, "Kâfiri haraca bağladı");
        yaz("harac", `${ad}, ${iHali(gAd)} haraca bağladı.`, { hedef: g, veri: { tutar: haracTutari(veri, g) } });
      } else if (eylem.tur === "haracBirak") {
        haracKes(durum, p, g);
        hafizaEkle(durum, g, p, HARAC.birakHafiza);
        mesruiyetEkle(durum, p, "gazi", HARAC.birakGazi, "Haracı kaldırdı");
        yaz("harac_kalkti", `${ad}, ${gAd} üzerindeki haracı kaldırdı.`, { hedef: g });
      } else {
        s.akce -= bedel(durum, veri, p, "evlilik");
        durum.evlilik[p][g] = true;
        hafizaEkle(durum, g, p, 10);
        mesruiyetEkle(durum, p, "hanedan", 2, "Evlilik bağı");
        if (hristiyan) mesruiyetEkle(durum, p, "ulema", -2, "Kâfirle evlilik bağı");
        yaz("evlilik", `${ad}, ${gAd} hanesiyle evlilik bağı kurdu.`, { hedef: g });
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
        else yaz("ahit_ret", `${veri.sehzade[q].ad}, ${inHali(ad)} ${AHIT_ADI[eylem.tur].toLocaleLowerCase("tr")} teklifini geri çevirdi.`, { hedef: q, veri: { tur: eylem.tur, neden: yanit.neden } });
      }
      break;
    }
    case "imar": {
      const b = durum.bolgeler[eylem.bolge];
      const ilAdi = veri.bolge[eylem.bolge].kisa;
      if (eylem.eser === "vakif") {
        s.akce -= MALIYET.vakif;
        b.eser.vakif += 1;
        mesruiyetEkle(durum, p, "ulema", 5, "Vakıf");
        mesruiyetEkle(durum, p, "halk", 2, "Vakıf");
        mesruiyetEkle(durum, p, "gazi", -2, "Para gazaya değil taşa gitti");
        b.huzursuzluk = sinirla(b.huzursuzluk - 1, 0, 10);
        yaz("imar", `${ad}, ${ilAdi} ilinde cami, medrese ve imaret için vakıf kurdu.`, { veri: { bolge: eylem.bolge, eser: "vakif" } });
      } else if (eylem.eser === "han") {
        s.akce -= MALIYET.han;
        b.eser.han += 1;
        mesruiyetEkle(durum, p, "halk", 1, "Han ve bedesten");
        for (const id of veri.aktorSirasi) if (veri.aktor[id].tur === "tuccar" && veri.aktor[id].yaka === veri.bolge[eylem.bolge].yaka) lutufEkle(durum, id, p, 6);
        yaz("imar", `${ad}, ${ilAdi} ilinde han ve bedesten yaptırdı.`, { veri: { bolge: eylem.bolge, eser: "han" } });
      } else {
        s.akce -= MALIYET.kale;
        b.kale += 1;
        yaz("imar", `${ad}, ${ilAdi} surlarını onarttı.`, { veri: { bolge: eylem.bolge, eser: "kale" } });
      }
      break;
    }
    case "divan": {
      kayit.divan = true;
      mesruiyetEkle(durum, p, "halk", ozellikVar(veri, p, "adil") ? 5 : 4, "Divanda adalet");
      mesruiyetEkle(durum, p, "ulema", 2, "Divanda adalet");
      let bey = null;
      for (const id of taraftarlar(durum, p)) {
        const a = veri.aktor[id];
        if ((a.tur === "bey" || a.tur === "ucbeyi") && (bey === null || a.guc > veri.aktor[bey].guc)) bey = id;
      }
      if (bey) lutufEkle(durum, bey, p, -5);
      const iller = bolgeleri(durum, p).sort((x, y) => durum.bolgeler[y].huzursuzluk - durum.bolgeler[x].huzursuzluk);
      if (s.konum && durum.bolgeler[s.konum].sahip === p) durum.bolgeler[s.konum].huzursuzluk = sinirla(durum.bolgeler[s.konum].huzursuzluk - 2, 0, 10);
      if (iller[0]) durum.bolgeler[iller[0]].huzursuzluk = sinirla(durum.bolgeler[iller[0]].huzursuzluk - 1, 0, 10);
      yaz("divan", `${ad} divan kurup şikâyetleri dinledi.` + (bey ? ` ${veri.aktor[bey].ad} hakkındaki hükümden hoşnut kalmadı.` : ""));
      break;
    }
    case "ilan": {
      s.ilan = true;
      s.tabi = Boolean(eylem.tabi);
      mesruiyetEkle(durum, p, "hanedan", eylem.tabi ? 5 : 10, "Hutbe ve sikke");
      if (eylem.tabi) mesruiyetEkle(durum, p, "gazi", -4, "Timur'a tâbi sikke");
      for (const q of serbestler(durum)) if (q !== p) kinEkle(durum, q, p, 10);
      let baskin = false;
      if (!eylem.tabi && durum.bayraklar.timurAnadoluda && sans(durum, 0.5)) {
        baskin = true;
        s.asker = Math.round(s.asker * 0.7);
        mesruiyetEkle(durum, p, "halk", -6, "Timur'un çapulu");
      }
      yaz(
        "ilan",
        eylem.tabi ? `${ad} adına hutbe okundu; sikkede Timur metbu olarak anıldı.` : `${ad} adına hutbe okundu ve sikke kesildi.` + (baskin ? " Timur'un çapulcuları bunu cezasız bırakmadı." : ""),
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
        if (t.tur === "suikast") mesruiyetEkle(durum, t.kim, "hanedan", -4, "Suikast tertibi açığa çıktı");
      }
      yaz("tedbir", `${ad} muhafızlarını artırdı, sarayı baştan aşağı taratıp yabancı yüzleri uzaklaştırdı.` + (bulunan.length ? ` Bir tertip açığa çıktı: ${bulunan.map((t) => `${tertipMetni(veri, t)} (${veri.sehzade[t.kim].ad})`).join("; ")}.` : ""), { veri: { bulunan: bulunan.length } });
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
        yaz("teslim", `${veri.aktor[ev].ad}, ${inHali(ad)} altınlarını alıp misafiri ${iHali(veri.sehzade[q].ad)} teslim etti.`, { hedef: q, veri: { ev } });
        esirDus(durum, veri, p, q, "iade");
      } else {
        sonuc.basari = false;
        hafizaEkle(durum, ev, p, -6);
        kinEkle(durum, q, p, 10);
        yaz("teslim", `${veri.aktor[ev].ad}, ${inHali(ad)} iade isteğini geri çevirdi: misafir teslim edilmez.`, { hedef: q, veri: { ev, ret: true } });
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
      yaz("siginma", `${ad}, ${veri.aktor[eski].ad} sarayından ayrılıp ${veri.aktor[eylem.saray].ad} yanına geçti.`, {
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
      const olasilik = 0.15 + (durum.sehzadeler[tutan].mesruiyet.halk < 40 ? 0.1 : 0) + veri.sehzade[p].beceri.entrika * 0.01;
      if (sans(durum, olasilik)) {
        zindandanKac(durum, veri, p, tutan);
        sonuc.basari = true;
      } else {
        sonuc.basari = false;
        yaz("kacis", `${ad} kaçmayı denedi; nöbetçiler uyanıktı.`);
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
        yaz("atama", `${ad}, ${iHali(veri.aktor[eylem.aktor].ad)} ${makamAdi.toLocaleLowerCase("tr")} yaptı.` + (eski ? ` ${veri.aktor[eski].ad} azledildi.` : ""), { hedef: eylem.aktor, veri: { makam: eylem.makam, eski } });
      } else {
        s.makamlar[eylem.makam] = null;
        yaz("atama", `${ad}, ${iHali(veri.aktor[eski].ad)} ${makamAdi.toLocaleLowerCase("tr")} makamından azletti.`, { hedef: eski, veri: { makam: eylem.makam, eski } });
      }
      break;
    }
    case "siyaset": {
      s.siyasetSon[eylem.id] = durum.tur;
      if (eylem.ac) s.siyasetler.push(eylem.id);
      else s.siyasetler = s.siyasetler.filter((x) => x !== eylem.id);
      yaz("siyaset", `${ad} "${veri.siyaset[eylem.id].ad}" siyasetini ${eylem.ac ? "yürürlüğe koydu" : "kaldırdı"}.`, { veri: { id: eylem.id, ac: eylem.ac } });
      break;
    }
    case "durus":
      s.durus = eylem.deger;
      break;
    case "bekle":
      break;
    default:
      return { tamam: false, hata: `Bilinmeyen eylem: ${eylem.tip}` };
  }
  // Yapılan iş açık bir hizip talebini karşılıyorsa talep kapanır.
  if (sonuc.tamam && durum.sehzadeler[p].hayatta) talepKarsila(durum, veri, p, eylem);
  return sonuc;
}

export { MESRUIYET_ADI, ELCI_KISA };
