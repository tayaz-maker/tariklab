import { HARAC } from "./diplomasi.js";
import { ileti, kalemAdi } from "./ileti.js";
import { AILE, rehineleri } from "./aile.js";
import { kes, sinirla, zarAralik } from "./rng.js";
import { MESRUIYET } from "./veri.js";
import {
  aktorOzellik, bolgeleri, gucPayi, gunlugeYaz, icerde, mesruiyetOrtalamasi, ozellikVar, servetPayi, siyasetVar, yasayanlar,
} from "./durum.js";

/** Bir aktörün bir şehzadeye geçmesi / onu bırakması için eşikler. */
/** Olay kartıyla safa geçen aktörün bağlılığının sınanmadığı süre (mevsim). */
export const BIAT_SURESI = 2;
/**
 * "Gazi şehzade" özelliğinin uç beylerindeki karşılığı (yalnız Musa bu özelliği taşır). Rumeli akıncılarının ve uç
 * beylerinin Musa'nın safına geçişi kaynaklıdır (tarih_verisi "musa_rumeliye_gecer", "suleyman_olumu"); sayının
 * kendisi oyun soyutlamasıdır, tarih iddiası değildir. Faz 5 dengesinde 3'ten 9'a çıkarıldı (K-91).
 */
export const GAZI_SEHZADE_UC = 9;

export const ESIK = {
  katil: 58, // tarafsız aktör bu sadakatin üstünde saf tutar
  birak: 38, // bunun altında efendisini bırakır
  gecis: 55, // başka şehzadeye geçmek için gereken en az sadakat
  fark: 12, // ve mevcut efendisine olan sadakatten en az bu kadar fazla olmalı
  bolge: 62, // uç beyi ilini de götürür
  adim: 9, // sadakat tur başına en fazla bu kadar değişir
};

/**
 * Bir bey ya da tüccar ancak kendi yakasında ayak basmış bir şehzadenin adamı olabilir:
 * şehzade o yakada toprak tutmalı ya da o yakaya komşu bir sarayda sürgün olmalıdır.
 * Ulema, dış güçler ve maiyet erkânı (efendisiyle gezen vezirler, kapıkulu) için böyle bir sınır yoktur.
 */
export function erisir(durum, veri, aktorId, p) {
  const a = veri.aktor[aktorId];
  const s = durum.sehzadeler[p];
  // Rehine şehzadenin yanında yalnız kendi maiyeti durabilir; kimse açıktan onun safını tutamaz.
  if (s.emanet) return Boolean(a.maiyet);
  if (a.tur === "disguc" || a.tur === "ulema" || a.maiyet) return true;
  if (bolgeleri(durum, p).some((b) => veri.bolge[b].yaka === a.yaka)) return true;
  if (s.konum && veri.bolge[s.konum].yaka === a.yaka) return true;
  return s.durum === "surgun" && Boolean(veri.saray[s.saray]?.komsu.some((b) => veri.bolge[b].yaka === a.yaka));
}

/**
 * Sadakat dökümü: aktörün o şehzadeye duyması "gereken" bağlılığın kalem kalem hesabı.
 * Her tur yeniden hesaplanır; gerçek sadakat bu hedefe adım adım yaklaşır.
 * Beyler güçlüye, dış güçler zayıfa meyleder (agirlik.guc işareti). Arayüz bu dökümü aynen gösterir.
 */
export function sadakatDokumu(durum, veri, aktorId, p, on = null) {
  const a = veri.aktor[aktorId];
  const kayit = durum.aktorler[aktorId];
  const s = durum.sehzadeler[p];
  const kalemler = [];
  if (!s.hayatta) return { toplam: 0, kalemler };
  const ekle = (yazi, deger) => {
    const v = Math.round(deger * 10) / 10;
    if (v !== 0) kalemler.push({ ...kalemAdi(yazi), deger: v });
  };
  const oz = (x) => aktorOzellik(veri, aktorId, x);
  const n = Math.max(1, yasayanlar(durum).length);
  const benim = kayit.taraf === p;

  ekle(ileti("d.sadakat.eskiBaglarVeMizac"), a.taban[p]);
  for (const m of MESRUIYET) {
    let agirlik = a.agirlik[m];
    if (m === "gazi" && oz("gazi")) agirlik *= 1.15;
    if (m === "ulema" && oz("dindar")) agirlik *= 1.15;
    if (m === "halk" && oz("halkci")) agirlik *= 1.15;
    ekle(ileti("d.sadakat.mesruiyet", { alan: ileti(`ad.mesruiyet.${m}`) }), agirlik * (s.mesruiyet[m] - 50) * 0.35);
  }
  const gucAgirligi = a.agirlik.guc * (oz("temkinli") ? 1.5 : 1);
  ekle(a.agirlik.guc < 0 ? ileti("d.sadakat.gucDengesiZayifiTutar") : ileti("d.sadakat.gucDengesiGucluyuTutar"), gucAgirligi * ((on ? on.guc[p] : gucPayi(durum, veri, p)) - 1 / n) * 70);
  ekle(ileti("d.sadakat.hazineninDolgunlugu"), a.agirlik.servet * (oz("tamahkar") ? 1.5 : 1) * ((on ? on.servet[p] : servetPayi(durum, p)) - 1 / n) * 40);
  const ihsanCarpani = (oz("tamahkar") ? 1.3 : 1) * (ozellikVar(veri, p, "comert") && kayit.lutuf[p] > 0 ? 1.25 : 1);
  ekle(ileti("d.sadakat.ihsanVeTeveccuh"), kayit.lutuf[p] * ihsanCarpani);
  ekle(kayit.hafiza[p] >= 0 ? ileti("d.sadakat.hatir") : ileti("d.sadakat.kirginlikVeKin"), kayit.hafiza[p]);
  ekle(ileti("d.sadakat.kardesKani"), -(a.agirlik.kan + (oz("dindar") ? 3 : 0)) * s.kan * 2.5);
  if (a.bolge && durum.bolgeler[a.bolge].sahip === p) ekle(ileti("d.sadakat.iliniOTutuyor"), 8);
  if (durum.ittifak[p]?.[aktorId]) ekle(ileti("d.sadakat.ahit"), 8);
  if (durum.evlilik[p]?.[aktorId]) ekle(ileti("d.sadakat.evlilikBagi"), 6);
  if (durum.harac[p]?.[aktorId] !== undefined) ekle(ileti("d.sadakat.onaHaracOduyor"), HARAC.sadakat);
  if (a.tur === "disguc" && rehineleri(durum, p, aktorId).length) ekle(ileti("d.sadakat.rehinesiElinde"), AILE.rehineSadakat);
  if (s.durum === "surgun" && s.saray === aktorId) ekle(ileti("d.sadakat.misafirHakki"), 5);
  if (benim && kayit.makam) ekle(ileti("d.sadakat.divandaMakamiVar"), oz("hirsli") ? 16 : 10);
  if (benim && !kayit.makam && oz("hirsli")) ekle(ileti("d.sadakat.makamBekliyor"), -8);
  if (benim && oz("sadik")) ekle(ileti("d.sadakat.sadakatYemini"), 8);
  if (oz("gazi")) {
    const hristiyanAhit = Object.keys(durum.ittifak[p] ?? {}).filter((g) => veri.aktor[g]?.hristiyan).length;
    if (hristiyanAhit) ekle(ileti("d.sadakat.kafirleAhit"), -Math.min(12, 4 * hristiyanAhit));
    if (siyasetVar(durum, p, "akin_serbest")) ekle(ileti("d.sadakat.akinSerbest"), 3);
    if (siyasetVar(durum, p, "ahde_vefa")) ekle(ileti("d.sadakat.akinYasak"), -3);
  }
  if (oz("halkci")) {
    if (siyasetVar(durum, p, "garibe_arka")) ekle(ileti("d.sadakat.garibeArkaCikiyor"), 5);
    if (siyasetVar(durum, p, "avariz")) ekle(ileti("d.sadakat.halkiEziyor"), -4);
  }
  if (oz("magrur") && mesruiyetOrtalamasi(durum, p) < 45) ekle(ileti("d.sadakat.zayifHukumdaraBasEgmez"), -6);
  for (const r of a.rakip ?? []) {
    const rk = durum.aktorler[r];
    if (rk.hayatta && rk.taraf === p && rk.makam && !(benim && kayit.makam)) ekle(ileti("d.sadakat.rakibi", { aktor: veri.aktor[r].ad }), -8);
  }
  for (const d of a.dost ?? []) {
    const dk = durum.aktorler[d];
    if (dk.hayatta && dk.taraf === p) ekle(ileti("d.sadakat.dostu", { aktor: veri.aktor[d].ad }), 5);
  }
  // Şehzadenin mizacı
  if (ozellikVar(veri, p, "sert")) {
    if (a.tur === "vezir" || a.tur === "ucbeyi" || (a.tur === "bey" && a.bolge)) ekle(ileti("d.sadakat.sertHukumdardanCekinir"), a.maiyet && benim ? 0 : -4);
    if (oz("halkci")) ekle(ileti("d.sadakat.sertligiHalkaDegilBeye"), 4);
  }
  if (ozellikVar(veri, p, "adil") && (a.tur === "ulema" || a.tur === "tuccar")) ekle(ileti("d.sadakat.adaletineGuvenir"), 3);
  if (ozellikVar(veri, p, "sulhsever")) {
    if (a.hristiyan) ekle(ileti("d.sadakat.sulhseverBilinir"), 4);
    if (a.tur === "ucbeyi") ekle(ileti("d.sadakat.fazlaSulhsever"), -3);
  }
  if (ozellikVar(veri, p, "gazi_sehzade")) {
    if (a.tur === "ucbeyi") ekle(ileti("d.sadakat.gaziSehzade"), GAZI_SEHZADE_UC);
    if (a.hristiyan) ekle(ileti("d.sadakat.akincilarinSehzadesi"), -3);
  }
  let toplam = kalemler.reduce((t, k) => t + k.deger, 0);
  if (s.durum === "tutsak") {
    ekle(ileti("d.sadakat.zincirdeBirSehzade"), -toplam * 0.5);
    toplam *= 0.5;
  }
  return { toplam: sinirla(toplam, 0, 100), kalemler };
}

export function sadakatHedefi(durum, veri, aktorId, p, on = null) {
  return sadakatDokumu(durum, veri, aktorId, p, on).toplam;
}

/** Güç ve servet payları tur içinde aktörden aktöre değişmez; toplu hesapta bir kez çıkarılır. */
function onHesap(durum, veri) {
  const on = { guc: {}, servet: {} };
  for (const p of veri.sehzadeSirasi) {
    on.guc[p] = gucPayi(durum, veri, p);
    on.servet[p] = servetPayi(durum, p);
  }
  return on;
}

/** Oyun başında sadakatleri hedef değerlere oturtur (zar atmadan). */
export function sadakatBaslat(durum, veri) {
  const on = onHesap(durum, veri);
  for (const id of veri.aktorSirasi) {
    for (const p of veri.sehzadeSirasi) durum.aktorler[id].sadakat[p] = Math.round(sadakatHedefi(durum, veri, id, p, on));
  }
}

export function lutufEkle(durum, aktorId, p, n) {
  const k = durum.aktorler[aktorId];
  if (!k || !k.hayatta) return;
  k.lutuf[p] = sinirla(k.lutuf[p] + n, -40, 40);
}

export function hafizaEkle(durum, aktorId, p, n) {
  const k = durum.aktorler[aktorId];
  if (!k || !k.hayatta) return;
  k.hafiza[p] = sinirla(k.hafiza[p] + n, -60, 45);
}

/** Boğaz geçişi için gemi verebilecek bir dostu var mı? (Safında duran, ona meyleden ya da ahitli olduğu denizci güç.) */
export function gemiDostu(durum, veri, p) {
  for (const id of veri.aktorSirasi) {
    const a = veri.aktor[id];
    const k = durum.aktorler[id];
    if (a.gemi && k.hayatta && (k.taraf === p || k.sadakat[p] >= 55 || durum.ittifak[p]?.[id] || durum.evlilik[p]?.[id])) return id;
  }
  return null;
}

/** Boğazı geçebilir mi: Timur Anadolu'dayken hayır; sonra donanma (Çanakkale için) ya da gemi veren dost gerekir. */
export function bogazAcik(durum, veri, p, bogaz) {
  if (durum.bayraklar.timurAnadoluda) return false;
  if (bogaz.donanmaYeter && bolgeleri(durum, p).some((b) => veri.bolge[b].donanma)) return true;
  return Boolean(gemiDostu(durum, veri, p));
}

/** Aktörü makamından indirir (saf değiştirdi, öldü ya da azledildi). */
export function makamdanDusur(durum, aktorId) {
  const k = durum.aktorler[aktorId];
  if (!k.makam) return null;
  const makam = k.makam;
  for (const s of Object.values(durum.sehzadeler)) if (s.makamlar[makam] === aktorId) s.makamlar[makam] = null;
  k.makam = null;
  return makam;
}

/**
 * Tur sonu sadakat hesabı. Tüm aktörler tüm yaşayan şehzadeler için sadakatini
 * yeniden hesaplar; eşikler aşılırsa saf değiştirir. Saf değişimlerini döndürür.
 */
export function sadakatGuncelle(durum, veri) {
  const degisimler = [];
  const yasayan = yasayanlar(durum);
  const on = onHesap(durum, veri);
  for (const id of veri.aktorSirasi) {
    const a = veri.aktor[id];
    const k = durum.aktorler[id];
    if (!k.hayatta) continue;
    const oynaklik = aktorOzellik(veri, id, "donek") ? 7 : 2;
    const adim = aktorOzellik(veri, id, "sadik") ? ESIK.adim * 0.6 : ESIK.adim;
    const hafizaErimesi = aktorOzellik(veri, id, "kindar") ? 0.985 : 0.96;
    for (const p of veri.sehzadeSirasi) {
      if (!durum.sehzadeler[p].hayatta) {
        k.sadakat[p] = 0;
        continue;
      }
      const hedef = sadakatHedefi(durum, veri, id, p, on);
      const fark = sinirla(hedef - k.sadakat[p], -adim, adim);
      k.sadakat[p] = Math.round(sinirla(k.sadakat[p] + fark + zarAralik(durum, -oynaklik, oynaklik), 0, 100));
      k.lutuf[p] = kes(k.lutuf[p] * 0.85);
      k.hafiza[p] = kes(k.hafiza[p] * hafizaErimesi);
    }
    const eski = k.taraf && durum.sehzadeler[k.taraf].hayatta ? k.taraf : null;
    let enIyi = null;
    for (const p of yasayan) {
      if (durum.sehzadeler[p].durum === "tutsak" || !erisir(durum, veri, id, p)) continue;
      if (enIyi === null || k.sadakat[p] > k.sadakat[enIyi]) enIyi = p;
    }
    let yeni = eski;
    // Olay kartıyla yeni biat etmiş aktör (bu mevsim ve gelecek mevsim) saf değiştirmez; efendisi düşerse serbest kalır.
    const biatTaze = Number.isInteger(k.biat) && durum.tur - k.biat < BIAT_SURESI && (eski === null || durum.sehzadeler[eski].durum !== "tutsak");
    if (biatTaze) {
      yeni = eski;
    } else if (eski === null) {
      if (enIyi && k.sadakat[enIyi] >= ESIK.katil) yeni = enIyi;
    } else if (durum.sehzadeler[eski].durum === "tutsak" || !erisir(durum, veri, id, eski)) {
      yeni = enIyi && k.sadakat[enIyi] >= ESIK.gecis ? enIyi : null;
    } else if (enIyi && enIyi !== eski && k.sadakat[enIyi] >= ESIK.gecis && k.sadakat[enIyi] >= k.sadakat[eski] + ESIK.fark) {
      yeni = enIyi;
    } else if (k.sadakat[eski] < ESIK.birak) {
      yeni = null;
    }
    if (yeni !== k.taraf) {
      const onceki = k.taraf;
      const makam = makamdanDusur(durum, id);
      k.taraf = yeni;
      const d = { aktor: id, eski: onceki, yeni, bolge: null, makam };
      if (yeni && a.bolge && (a.tur === "ucbeyi" || a.tur === "bey")) {
        const bolge = durum.bolgeler[a.bolge];
        const yeniSahip = durum.sehzadeler[yeni];
        const eskiSahip = bolge.sahip ? durum.sehzadeler[bolge.sahip] : null;
        const ulasir = yeniSahip.durum === "hukumdar" || (yeniSahip.durum === "surgun" && veri.saray[yeniSahip.saray]?.komsu.includes(a.bolge));
        const merkezDegil = !eskiSahip || eskiSahip.konum !== a.bolge;
        const kusatmasiz = !durum.kusatmalar[a.bolge];
        if (bolge.sahip === onceki && onceki && ulasir && merkezDegil && kusatmasiz && k.sadakat[yeni] >= ESIK.bolge) {
          bolge.sahip = yeni;
          bolge.sonEl = durum.tur;
          d.bolge = a.bolge;
          if (yeniSahip.durum === "surgun") {
            yeniSahip.durum = "hukumdar";
            yeniSahip.konum = a.bolge;
            yeniSahip.saray = null;
          }
        }
      }
      degisimler.push(d);
      durum.istatistik.saf += 1;
      gunlugeYaz(durum, { tip: "saf_degisimi", kim: id, hedef: yeni, veri: d, ...safIletisi(veri, d) });
    }
  }
  return degisimler;
}

function safIletisi(veri, d) {
  const ad = veri.aktor[d.aktor].ad;
  const kime = d.yeni ? veri.sehzade[d.yeni].ad : null;
  const kimden = d.eski ? veri.sehzade[d.eski].ad : null;
  let m;
  if (kimden && kime) m = ileti("g.saf.gecti", { aktor: ad, kimden, kime });
  else if (kime) m = ileti("g.saf.tuttu", { aktor: ad, kime });
  else m = ileti("g.saf.kopardi", { aktor: ad, kimden });
  if (d.makam) m = ileti("cift", { a: m, b: ileti("g.saf.makam", { makam: veri.makam[d.makam].ad }) });
  if (d.bolge) m = ileti("cift", { a: m, b: ileti("g.saf.il", { il: veri.bolge[d.bolge].kisa }) });
  return m;
}

/** Kuşatma altında kapalı kalan şehzade için yardım edemeyenler dışında herkes sahada sayılır. */
export function aktorSahada(durum, veri, aktorId, p, bolgeId) {
  const a = veri.aktor[aktorId];
  if (a.tur === "disguc") return Boolean(veri.sinir[aktorId]?.includes(bolgeId)) && a.guc > 0;
  if (a.maiyet) return !icerde(durum, p) || icerde(durum, p) === bolgeId;
  return a.yaka === veri.bolge[bolgeId].yaka;
}
