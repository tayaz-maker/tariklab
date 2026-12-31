import { etkenCarpani } from "./olay.js";
import { ileti, kalemAdi, red } from "./ileti.js";
import { sans, sinirla, zarAralik } from "./rng.js";
import {
  kolAskeri, kollariDuzelt, ahitBul, bolgeleri, ulkeBuyuklugu, ilOlcegi, gunlugeYaz, icerde, kinEkle, kisMi, kusatmasi, makamBecerisi, makamSahibi, mesruiyetEkle, ozellikVar, siyasetCarpani, taraftarlar, kinTabanli,
} from "./durum.js";
import { aktorSahada, bogazAcik, hafizaEkle, lutufEkle } from "./sadakat.js";
import { esirDus, surguneGit, tutsaklariSal } from "./kardes.js";
import { disGucTehditleri } from "./disguc.js";

export const EN_AZ_SEFER_ASKERI = 6;

/** Muharebe hesabının sabitleri tek yerde durur; denge ayarı buradan yapılır. */
export const SAVAS = {
  yuruyus: 0.95, // sefere çıkan ordu yolda ve geride bıraktığı garnizonda erir
  beylerbeyi: 0.015, // beylerbeyinin her savaş puanı
  surMeydan: 2, // meydan muharebesinde savunana kalenin katkısı (kale başına)
  halkMeydan: 0.3, // ve yerli halkın (insan gücü başına)
  zar: 0.18, // savaş şansının genliği (üstel)
  galipKayip: 0.1,
  maglupKayip: 0.32,
  cozulmeEsigi: 10, // birlik puanı farkı bunu aşarsa asker saf değiştirmeye başlar
  cozulmeEnCok: 0.3,
  // Hâkimiyet: geç oyunda illerin çoğunu tutan kardeşin sancağı ağır basar; asker "devletin sahibi belli oldu" der.
  // `hakimiyetBaslangic` mevsiminden sonra, il payı farkı (0-1) mevsim başına `hakimiyetArtis` ile çarpılıp birlik farkına eklenir.
  hakimiyetBaslangic: 24,
  hakimiyetArtis: 5,
  gecOyunEnCok: 0.3,
};

/**
 * Geç oyunda bozulan ordunun başındaki şehzadenin yakalanma payı: kaçacak dost kapı azalır, kovalayan ısrarcı olur.
 * `yurtSonTur`dan sonra 0,1 ile başlar, son mevsime doğru `SAVAS.gecOyunEnCok`a çıkar.
 */
function gecOyunPayi(durum, veri) {
  const { yurtSonTur, turSayisi } = veri.sabit;
  if (durum.tur <= yurtSonTur) return 0;
  return 0.1 + (SAVAS.gecOyunEnCok - 0.1) * Math.min(1, (durum.tur - yurtSonTur) / (turSayisi - 4 - yurtSonTur));
}

/** İki kardeşin tuttuğu iller arasında a'nın payı ile b'nin payı arasındaki fark (-1 ... 1). */
function ilPayiFarki(durum, veri, a, b) {
  const na = ulkeBuyuklugu(durum, veri, a);
  const nb = ulkeBuyuklugu(durum, veri, b);
  return na + nb ? (na - nb) / (na + nb) : 0;
}

/**
 * Birlik puanı: bir şehzadenin askerini bir arada tutan itibar. Hanedan, gazi ve halk meşruiyetinin ortalaması;
 * kardeş kanı ve savaş bezginliği düşürür.
 */
export function birlikPuani(durum, p) {
  const s = durum.sehzadeler[p];
  return (s.mesruiyet.hanedan + s.mesruiyet.gazi + s.mesruiyet.halk) / 3 - s.kan * 3 - s.bezginlik * 0.5;
}

/**
 * ÇÖZÜLME: iki kardeş meydanda karşılaşınca itibarı düşük olanın askerinin bir kısmı dağılır, yarısı karşı safa geçer.
 * (Tarihte 1411'de Süleyman'ın, 1413'te Musa'nın ordusu böyle çözüldü.) Zar yoktur: fark neyse o olur.
 */
export function cozulme(durum, a, b, veri = null) {
  const artis = Math.max(0, durum.tur - SAVAS.hakimiyetBaslangic) * SAVAS.hakimiyetArtis;
  const hakimiyet = artis === 0 ? 0 : artis * ilPayiFarki(durum, veri, a, b);
  const fark = birlikPuani(durum, a) - birlikPuani(durum, b) + hakimiyet;
  if (Math.abs(fark) <= SAVAS.cozulmeEsigi) return null;
  const oran = Math.min(SAVAS.cozulmeEnCok, (Math.abs(fark) - SAVAS.cozulmeEsigi) / 100);
  const kimden = fark > 0 ? b : a;
  const kime = fark > 0 ? a : b;
  const giden = Math.round(durum.sehzadeler[kimden].asker * oran);
  return giden > 0 ? { kimden, kime, oran, giden, gecen: Math.round(giden / 2) } : null;
}

/** Çözülmeyi geçici olarak uygulayıp verilen hesabı yapar, sonra orduları eski hâline döndürür (tahminler için). */
function cozulmeyle(durum, veri, a, b, hesap) {
  const c = cozulme(durum, a, b, veri);
  if (!c) return hesap(null);
  const x = durum.sehzadeler[c.kimden];
  const y = durum.sehzadeler[c.kime];
  const eski = [x.asker, y.asker];
  x.asker -= c.giden;
  y.asker += c.gecen;
  try {
    return hesap(c);
  } finally {
    [x.asker, y.asker] = eski;
  }
}

/** Yurt savunması üstünlüğü son yıllarda erir: ülke savaştan yorulmuştur, herkes bir sonuç ister. */
export function yurtCarpani(durum, veri) {
  const { yurtCarpani: c, yurtSonTur, turSayisi } = veri.sabit;
  if (durum.tur <= yurtSonTur) return c;
  return 1 + (c - 1) * Math.max(0, (turSayisi - durum.tur) / (turSayisi - yurtSonTur));
}

/** Yeni el değiştirmiş ilde galibin taze garnizonu iki mevsim boyunca ek savunma sağlar. */
function tazeGarnizon(durum, bolgeId) {
  const son = durum.bolgeler[bolgeId].sonEl;
  return Number.isInteger(son) && durum.tur - son < 2 ? 6 : 0;
}

function yuvarla(x) {
  return Math.round(x * 10) / 10;
}

/**
 * Bir şehzadenin o ildeki muharebe gücü ve dökümü.
 * rol: "saldiran" (sefer), "savunan" (ordusuyla ilini savunuyor), "kusatan" (kuşatma hattında saldırıya uğruyor),
 *      "yardim" (kuşatılan iline dışarıdan yardıma geliyor), "huruc" (kuşatıldığı kaleden çıkış yapıyor).
 */
export function muharebeGucu(durum, veri, p, bolgeId, rol) {
  const kalemler = [];
  return { toplam: muharebeToplami(durum, veri, p, bolgeId, rol, kalemler), kalemler };
}

// Simulation callers need the same rounded number without formatting the report.
export function muharebeToplami(durum, veri, p, bolgeId, rol, kalemler = null) {
  const s = durum.sehzadeler[p];
  const tanim = veri.sehzade[p];
  const il = veri.bolge[bolgeId];
  let ordu = s.asker;
  if (kalemler) kalemler.push({ ...kalemAdi(ileti("d.savas.orduBoluk")), deger: yuvarla(ordu) });
  const carp = (ad, c) => {
    if (Math.abs(c - 1) < 0.005) return;
    ordu *= c;
    if (kalemler) kalemler.push({ ...kalemAdi(ileti(ad)), carpan: Math.round(c * 100) / 100 });
  };
  const hucumda = rol === "saldiran" || rol === "yardim";
  if (hucumda) carp("d.savas.yuruyusVeGerideBirakilan", SAVAS.yuruyus);
  carp("d.savas.moralGaziHalkBezginlik", 0.8 + s.mesruiyet.gazi / 250 + s.mesruiyet.halk / 500 - s.bezginlik * 0.01);
  carp("d.savas.komutaSehzadeVeBeylerbeyi", 1 + 0.02 * (tanim.beceri.savas - 5) + SAVAS.beylerbeyi * makamBecerisi(durum, veri, p, "beylerbeyi"));
  if (hucumda && tanim.evYaka && il.yaka !== tanim.evYaka) carp("d.savas.karsiYakadaIkmal", veri.senaryo?.[durum.senaryo]?.sabit?.karsiYakaCarpani ?? veri.sabit.karsiYakaCarpani); // senaryo kendi çarpanını taşıyabilir
  if (hucumda && kisMi(durum)) carp("d.savas.kisSeferi", veri.sabit.kisCarpani);
  if (rol === "savunan" && il.arazi === "dag") carp("d.savas.daglikArazi", veri.sabit.araziCarpani);
  if (rol !== "saldiran" && rol !== "kusatan" && tanim.yurt.includes(bolgeId)) carp("d.savas.yurtSavunmasi", yurtCarpani(durum, veri));
  carp("d.savas.kapikuluOcagi", siyasetCarpani(durum, veri, p, "muharebe"));
  carp("d.savas.etkenlerSureliOlayEtkileri", etkenCarpani(durum, veri, p, "muharebe"));
  let beyler = 0;
  for (const id of veri.aktorSirasi) {
    const k = durum.aktorler[id];
    const a = veri.aktor[id];
    if (!k.hayatta || k.taraf !== p || a.guc <= 0 || !aktorSahada(durum, veri, id, p, bolgeId)) continue;
    beyler += a.guc * (0.5 + k.sadakat[p] / 200);
  }
  if (kalemler && beyler > 0) kalemler.push({ ...kalemAdi(ileti("d.savas.beylerinVeMuttefiklerinKuvvetleri")), deger: yuvarla(beyler) });
  let sur = 0;
  const kale = durum.bolgeler[bolgeId].kale;
  if (rol === "savunan") sur = kale * SAVAS.surMeydan + cevreHalki(durum, veri, bolgeId) * SAVAS.halkMeydan + tazeGarnizon(durum, bolgeId) + kolGucu(durum, p, bolgeId);
  else if (rol === "yardim") sur = kale * 3;
  else if (rol === "huruc") sur = kale * 2;
  if (kalemler && sur > 0) kalemler.push({ ...kalemAdi(ileti(rol === "savunan" ? "d.savas.surVeYerliHalk" : "d.savas.kaleGarnizonuDestegi")), deger: yuvarla(sur) });
  return yuvarla(ordu + beyler + sur);
}

/**
 * Sahipsiz ilin savunması (oyun kuralı): sur başına hisar eri, taban nöbetçi ve yerli halk. `kayipTavan` ile
 * `kayipTaban`, böyle bir ili alan ordunun kaybını güç oranına bağlar (ezici üstünlük az, başa baş çok kayıp).
 */
export const SAHIPSIZ = { sur: 5, taban: 5, halk: 0.8, kayip: 0.22, kayipTaban: 0.08, kayipTavan: 0.2 };

/** İldeki muhafız kolunun savunma gücü: bölük sayısı, ordununkiyle aynı moralle. */
function kolGucu(durum, p, bolgeId) {
  const s = durum.sehzadeler[p];
  const n = kolAskeri(s, bolgeId);
  return n ? n * (0.8 + s.mesruiyet.gazi / 250 + s.mesruiyet.halk / 500) : 0;
}

/**
 * KALE HİMAYESİ (harita genişletmesi). Bölünmüş bir ilin surlu merkezi (kale 2+), aynı elde duran sursuz kasabalarını
 * (kale en çok 1) kendi hisar erleriyle korur: kasabanın garnizonuna merkezin suru başına `surBasina` güç eklenir.
 * Sahipsiz illerde himaye yoktur (başıboş hisar erleri kapısından çıkmaz). Merkezin kendi garnizonuna ise çevresinin halkı
 * katılır (`cevreHalki`).
 * Böylece büyük kalenin çevresi, harita inceldi diye kolay lokma olmaz: önce kale düşürülür, sonra çevre teslim olur
 * (teslimOlacaklar). Merkez sursuzsa ya da başka eldeyse himaye yoktur. Döner: himaye eden merkezin kimliği ya da null.
 */
export const HIMAYE = { surBasina: 3 };
export function himayeMerkezi(durum, veri, bolgeId) {
  const t = veri.bolge[bolgeId];
  if (!t || t.kok === bolgeId) return null;
  const b = durum.bolgeler[bolgeId];
  const k = durum.bolgeler[t.kok];
  if (b.asi || k.asi || b.kale > 1 || k.kale < 2 || !b.sahip || b.sahip !== k.sahip || !durum.sehzadeler[b.sahip] || durum.kusatmalar[t.kok]) return null;
  return t.kok;
}

/**
 * KALENİN ARDI. Surlu merkezi (kale 2+) aynı elde durdukça sursuz kasabaya KARADAN sefer açılmaz: ordu açık kasabayla
 * oyalanmaz, içinden geçip kaleye yürür (seferHedefleri); kale düşünce kasaba da teslim olur (teslimOlacaklar). Böylece
 * surlu bir ilin hiçbir parçası kuşatma göze alınmadan koparılamaz; kuşatan ordu yerine bağlanır ve sahibine yardıma
 * koşacak vakit kalır (eski haritanın "önce kale" düzeni). "Aynı el": aynı şehzade ya da ikisi de sahipsiz (komşu
 * devletin elindeki il sayılmaz). Sahibinin ordusu kasabanın içindeyse kasaba açıktır (ordu meydanda aranır); boğazdan
 * yapılan çıkarma da kasabaya iner. Döner: kapıyı tutan merkezin kimliği ya da null.
 */
export function kaleArdinda(durum, veri, bolgeId) {
  const t = veri.bolge[bolgeId];
  if (!t || t.kok === bolgeId) return null;
  const b = durum.bolgeler[bolgeId];
  const k = durum.bolgeler[t.kok];
  if (b.asi || k.asi || b.kale > 1 || k.kale < 2) return null;
  const sahip = b.sahip ?? null;
  if (sahip !== (k.sahip ?? null) || (sahip && !durum.sehzadeler[sahip])) return null;
  const s = sahip ? durum.sehzadeler[sahip] : null;
  if (s && s.hayatta && s.durum === "hukumdar" && s.konum === bolgeId) return null;
  return t.kok;
}

/**
 * Garnizona katılan yerli halkın sayısı (insan gücü). Kasabada yalnız kendi halkıdır; bölünmüş bir ilin merkezinde
 * aynı elde duran (asi olmayan) bütün ailenin halkıdır: tehlikede çevre halkı kaleye sığınır. Böylece merkezin
 * savunması, il bölünmeden önceki savunmasıyla aynı kalır.
 */
function cevreHalki(durum, veri, bolgeId) {
  const il = veri.bolge[bolgeId];
  if (il.kok !== bolgeId || il.konak >= 1) return il.insan;
  const sahip = durum.bolgeler[bolgeId].sahip ?? null;
  let n = 0;
  for (const id of veri.bolgeSirasi) {
    if (veri.bolge[id].kok !== bolgeId) continue;
    const b = durum.bolgeler[id];
    if (id === bolgeId || (!b.asi && (b.sahip ?? null) === sahip)) n += veri.bolge[id].insan;
  }
  return n;
}

/** Ordusu başka yerde olan (ya da içeride kapalı kalan) şehzadenin ilini savunan garnizonun gücü. */
export function garnizonGucu(durum, veri, bolgeId) {
  const kalemler = [];
  return { toplam: garnizonToplami(durum, veri, bolgeId, kalemler), kalemler };
}

export function garnizonToplami(durum, veri, bolgeId, kalemler = null) {
  const b = durum.bolgeler[bolgeId];
  const il = veri.bolge[bolgeId];
  const sahip = b.sahip && durum.sehzadeler[b.sahip] ? b.sahip : null;
  if (!sahip) {
    if (b.asi) {
      if (kalemler) kalemler.push({ ...kalemAdi(ileti("d.savas.asiKuvvetleri", { asi: ileti(`ad.asi.${b.asi.iddiaci ?? "ahali"}`) })), deger: yuvarla(b.asi.guc) });
      return yuvarla(b.asi.guc);
    }
    if (b.sahip && veri.aktor[b.sahip]) {
      const g = b.kale * 5 + veri.aktor[b.sahip].guc * 1.3 + 5;
      if (kalemler) kalemler.push({ ...kalemAdi(ileti("d.savas.garnizonu", { guc: veri.aktor[b.sahip].ad })), deger: yuvarla(g) });
      return yuvarla(g);
    }
    // Sahipsiz il boş değildir: hisar erleri kapıyı tutar, yerli halk surlara çıkar (oyun kuralı).
    const hisar = b.kale * SAHIPSIZ.sur + SAHIPSIZ.taban;
    const halk = cevreHalki(durum, veri, bolgeId) * SAHIPSIZ.halk * (1 - 0.08 * b.yikim);
    if (kalemler) {
      kalemler.push({ ...kalemAdi(ileti("d.savas.basibosHisarErleri")), deger: yuvarla(hisar) });
      kalemler.push({ ...kalemAdi(ileti("d.savas.yerliHalkVeHisar")), deger: yuvarla(halk) });
    }
    return yuvarla(hisar + halk);
  }
  const s = durum.sehzadeler[sahip];
  let g = b.kale * 6;
  if (kalemler) kalemler.push({ ...kalemAdi(ileti("d.savas.surlar")), deger: yuvarla(g) });
  const halk = cevreHalki(durum, veri, bolgeId) * 0.8 * (1 - 0.08 * b.yikim);
  g += halk;
  if (kalemler) kalemler.push({ ...kalemAdi(ileti("d.savas.yerliHalkVeHisar")), deger: yuvarla(halk) });
  const iceride = icerde(durum, sahip) === bolgeId;
  const mufreze = iceride ? s.asker * 0.8 * (0.8 + s.mesruiyet.gazi / 250 + s.mesruiyet.halk / 500) : (s.asker * 0.12) / (1 + 0.1 * Math.max(0, ulkeBuyuklugu(durum, veri, sahip) - 3));
  g += mufreze;
  if (kalemler) kalemler.push({ ...kalemAdi(iceride ? ileti("d.savas.kaleyeKapananOrdu") : ileti("d.savas.birakilanMufreze")), deger: yuvarla(mufreze) });
  const beyId = veri.beyBolgesi[bolgeId];
  if (beyId && durum.aktorler[beyId].hayatta && durum.aktorler[beyId].taraf === sahip) {
    const bey = veri.aktor[beyId].guc * (0.5 + durum.aktorler[beyId].sadakat[sahip] / 200) * 1.2;
    g += bey;
    if (kalemler) kalemler.push({ ...kalemAdi(ileti("d.savas.beyAdamlari", { aktor: veri.aktor[beyId].ad })), deger: yuvarla(bey) });
  }
  const taze = tazeGarnizon(durum, bolgeId);
  if (taze) {
    g += taze;
    if (kalemler) kalemler.push({ ...kalemAdi(ileti("d.savas.tazeGarnizon")), deger: taze });
  }
  const kol = kolGucu(durum, sahip, bolgeId);
  if (kol) {
    g += kol;
    if (kalemler) kalemler.push({ ...kalemAdi(ileti("d.savas.muhafizKolu")), deger: yuvarla(kol) });
  }
  const merkez = himayeMerkezi(durum, veri, bolgeId);
  if (merkez) {
    const himaye = durum.bolgeler[merkez].kale * HIMAYE.surBasina;
    g += himaye;
    if (kalemler) kalemler.push({ ...kalemAdi(ileti("d.savas.kaleHimayesi", { il: veri.bolge[merkez].kisa })), deger: yuvarla(himaye) });
  }
  let c = 1;
  if (veri.sehzade[sahip].yurt.includes(bolgeId)) c *= yurtCarpani(durum, veri);
  if (il.arazi === "dag") c *= veri.sabit.araziCarpani;
  if (kalemler && Math.abs(c - 1) > 0.005) kalemler.push({ ...kalemAdi(ileti("d.savas.yurtVeAraziUstunlugu")), carpan: Math.round(c * 100) / 100 });
  return yuvarla(g * c);
}

/** Seferin menzili (konak): komşu il her zaman menzildedir; kendi küçük ilinden geçilerek iki küçük il ötesine de yürünür. */
export const SEFER_MENZILI = 1;
const KONAK_PAYI = 1e-9;

/**
 * Ordunun bu mevsim yürüyebileceği sefer hedefleri.
 * Hükümdar ordusunun bulunduğu ilin komşularına yürür; sürgün şehzade sığındığı sarayın sınır illerine.
 * tur: "saldiri" (başkasının ili), "yardim" (kuşatılan kendi ili), "huruc" (kapalı kaldığı kaleden çıkış).
 */
export function seferHedefleri(durum, veri, p) {
  const s = durum.sehzadeler[p];
  if (!s.hayatta || s.durum === "tutsak") return [];
  const ice = icerde(durum, p);
  if (ice) return [{ bolge: ice, bogaz: null, tur: "huruc", ahit: false }];
  const hedefler = new Map();
  const ekle = (id, bogaz, konak = 1) => {
    if (bogaz && !bogazAcik(durum, veri, p, bogaz)) return;
    const b = durum.bolgeler[id];
    const kusatma = durum.kusatmalar[id];
    let tur = "saldiri";
    if (b.sahip === p) {
      if (!kusatma) return;
      tur = "yardim";
    } else if (kusatma) return; // başkasının (ya da kendi) kuşatması sürüyor: buraya yeni sefer açılmaz
    const ahit = Boolean(b.sahip && durum.sehzadeler[b.sahip] && b.sahip !== p && ahitBul(durum, p, b.sahip));
    const eski = hedefler.get(id);
    if (!eski || (eski.bogaz && !bogaz) || (Boolean(eski.bogaz) === Boolean(bogaz) && konak < eski.konak - KONAK_PAYI)) hedefler.set(id, { bolge: id, bogaz: bogaz?.ad ?? null, tur, ahit, konak });
  };
  // Kalenin ardındaki kasaba (kaleArdinda) kara seferine kapalıdır; ordu içinden geçip kalesine yürür.
  const kapali = (id) => (durum.bolgeler[id].sahip === p ? null : kaleArdinda(durum, veri, id));
  if (s.durum === "hukumdar" && s.konum) {
    for (const k of veri.komsu[s.konum]) {
      const kale = k.bogaz ? null : kapali(k.id);
      if (!kale) ekle(k.id, k.bogaz, veri.bolge[k.id].konak);
      else if (veri.komsu[k.id].some((x) => x.id === kale && !x.bogaz)) ekle(kale, null, veri.bolge[k.id].konak + veri.bolge[kale].konak);
    }
    // Bir konaklık sefer menzili: ordu kendi kuşatmasız küçük ilinden geçip onun ötesindeki küçük ile de yürür
    // (iki yarım konak = eski haritanın bir konağı). Boğaz yalnız doğrudan komşuya geçilir.
    for (const k of veri.komsu[s.konum]) {
      if (k.bogaz || durum.bolgeler[k.id].sahip !== p || durum.bolgeler[k.id].asi || durum.kusatmalar[k.id]) continue;
      for (const k2 of veri.komsu[k.id]) {
        if (k2.bogaz || k2.id === s.konum) continue;
        const konak = veri.bolge[k.id].konak + veri.bolge[k2.id].konak;
        if (konak <= SEFER_MENZILI + KONAK_PAYI && !kapali(k2.id)) ekle(k2.id, null, konak);
      }
    }
  } else if (s.durum === "surgun" && veri.saray[s.saray]) {
    // Sürgün, ev sahibinin gönlü varsa onun sınırından sefere çıkar; ev sahibinin kendi iline el uzatamaz.
    // Rehine (emanet) şehzade hiçbir yere yürüyemez.
    if (!s.emanet && durum.aktorler[s.saray].sadakat[p] >= 40) for (const id of veri.saray[s.saray].komsu) if (durum.bolgeler[id].sahip !== s.saray && !kapali(id)) ekle(id, null);
  }
  return [...hedefler.values()];
}

/** Bir mevsimde ordunun kendi illeri arasında yürüyebileceği yol (konak). Bölünmüş il yarım konaktır. */
export const INTIKAL_MENZILI = 2;

/**
 * Ordunun savaşmadan yürüyebileceği iller ve yolun uzunluğu: kendi illeri üzerinden en çok `INTIKAL_MENZILI` konak.
 * Her ilin yol payı `veri.bolge[il].konak`tır (bölünmemiş il 1, bölünmüş il 0,5): küçük illerde ordu bir emirle dört il
 * öteye kadar gider. Döner: Map(il → { konak, bogaz }), `bogaz` yolun bir boğazdan geçip geçmediğidir.
 */
export function intikalYollari(durum, veri, p) {
  const s = durum.sehzadeler[p];
  const yollar = new Map();
  if (!s.hayatta || s.durum !== "hukumdar" || !s.konum || icerde(durum, p)) return yollar;
  const benim = new Set(bolgeleri(durum, p).filter((b) => !durum.kusatmalar[b]));
  const uzaklik = new Map([[s.konum, { konak: 0, bogaz: false }]]);
  const bekleyen = [s.konum];
  // Küçük çizge: en kısa yol için sıradaki en yakın il seçilir (Dijkstra).
  while (bekleyen.length) {
    bekleyen.sort((a, b) => uzaklik.get(a).konak - uzaklik.get(b).konak);
    const simdi = bekleyen.shift();
    const d = uzaklik.get(simdi);
    if (d.konak >= INTIKAL_MENZILI - KONAK_PAYI) continue;
    for (const k of veri.komsu[simdi]) {
      if (!benim.has(k.id)) continue;
      if (k.bogaz && !bogazAcik(durum, veri, p, k.bogaz)) continue;
      const konak = d.konak + veri.bolge[k.id].konak;
      if (konak > INTIKAL_MENZILI + KONAK_PAYI) continue;
      const eski = uzaklik.get(k.id);
      if (eski && eski.konak <= konak + KONAK_PAYI) continue;
      uzaklik.set(k.id, { konak, bogaz: d.bogaz || Boolean(k.bogaz) });
      if (!eski) bekleyen.push(k.id);
    }
  }
  uzaklik.delete(s.konum);
  return uzaklik;
}

/** Ordunun savaşmadan yürüyebileceği iller (intikalYollari'nın il listesi). */
export function intikalHedefleri(durum, veri, p) {
  return [...intikalYollari(durum, veri, p).keys()];
}

/**
 * Bir ordu emrinin mevsimlik ordu hakkından harcadığı pay: bölünmüş bir ile sefer ya da yarım konaklık yürüyüş
 * yarım hak, ötekiler tam hak. Yarım hak harcayan ordu aynı mevsimde bir emir daha alabilir.
 */
export function orduEmriPayi(durum, veri, p, tip, hedef) {
  if (tip === "sefer") {
    const h = seferHedefleri(durum, veri, p).find((x) => x.bolge === hedef);
    // Boğaz geçişi ve kaleden çıkış her zaman tam emirdir. Bölünmüş ilin merkezine (kök il) sefer de tam emirdir:
    // merkez düşünce çevresi teslim olur, bu bir mevsimin işidir; yarım emir yalnız kasabalar (kesilen küçük iller) içindir.
    return h && h.tur !== "huruc" && !h.bogaz && durum.sehzadeler[p].durum === "hukumdar" && h.konak <= 0.5 + KONAK_PAYI ? 0.5 : 1;
  }
  if (tip === "intikal") {
    const y = intikalYollari(durum, veri, p).get(hedef);
    return y && !y.bogaz && y.konak <= 0.5 + KONAK_PAYI ? 0.5 : 1;
  }
  return 1;
}

/** Ordunun duruşu: saldırıya uğrayan komşu ile yardıma koşup koşmayacağını belirler. */
export const DURUSLAR = ["karsila", "temkinli", "bekle"];
export const DURUS_ADI = { karsila: "Karşıla (bir konak içindeki ile her saldırıda koş)", temkinli: "Temkinli (ezilmeyeceksen koş)", bekle: "Bekle (yerinden kıpırdama)" };

/**
 * KARŞILAMA: ordular birbirini görmezden gelemez. Saldırıya uğrayan ilin sahibi, ordusu komşu bir kendi ilindeyse
 * ve başka bir kuşatmaya bağlı değilse, saldıranı o ilde karşılar; çarpışma meydan muharebesine döner.
 * "Temkinli" duruşta ordu ancak ezilmeyecekse koşar (başkent ve yurt için daha çok göze alır).
 */
/**
 * İki il arasında en çok `menzil` konaklık yol var mı? Yol, girilen her ilin konağıyla ölçülür (bölünmüş il 0,5):
 * komşu il her zaman menzildedir; iki küçük il öteye de bir konakta varılır. Boğaz yalnız doğrudan komşuya geçilir
 * (açıksa). `yalnizKendi`: ara iller şehzadenin kuşatmasız kendi illeri olmalı (ordu kendi toprağından yürür).
 */
export function konakIcinde(durum, veri, p, nereden, nereye, { yalnizKendi = false, menzil = 1 } = {}) {
  if (nereden === nereye) return true;
  const dogrudan = veri.komsu[nereden].find((k) => k.id === nereye);
  if (dogrudan) return !dogrudan.bogaz || bogazAcik(durum, veri, p, dogrudan.bogaz);
  const uzaklik = new Map([[nereden, 0]]);
  const bekleyen = [nereden];
  while (bekleyen.length) {
    bekleyen.sort((a, b) => uzaklik.get(a) - uzaklik.get(b));
    const simdi = bekleyen.shift();
    const d = uzaklik.get(simdi);
    for (const k of veri.komsu[simdi]) {
      if (k.bogaz) continue;
      const konak = d + veri.bolge[k.id].konak;
      if (konak > menzil + KONAK_PAYI || (uzaklik.get(k.id) ?? Infinity) <= konak + KONAK_PAYI) continue;
      if (k.id === nereye) return true;
      if (yalnizKendi && (durum.bolgeler[k.id].sahip !== p || durum.kusatmalar[k.id])) continue;
      if (!uzaklik.has(k.id)) bekleyen.push(k.id);
      uzaklik.set(k.id, konak);
    }
  }
  return false;
}

/** Ordunun karşılamaya yetiştiği yol: kendi illeri üzerinden bir konak (komşu il ya da iki küçük il ötesi). */
export const KARSILAMA_MENZILI = 1;

export function karsilar(durum, veri, q, p, bolgeId) {
  const d = durum.sehzadeler[q];
  if (!d.hayatta || d.durum !== "hukumdar" || !d.konum || d.konum === bolgeId || d.asker < EN_AZ_SEFER_ASKERI) return false;
  if (d.durus === "bekle" || icerde(durum, q) || kusatmasi(durum, q) || durum.bolgeler[d.konum].sahip !== q) return false;
  if (!konakIcinde(durum, veri, q, d.konum, bolgeId, { yalnizKendi: true, menzil: KARSILAMA_MENZILI })) return false;
  if (d.durus === "karsila") return true;
  const S = muharebeToplami(durum, veri, p, bolgeId, "saldiran");
  const D = muharebeToplami(durum, veri, q, bolgeId, "savunan");
  // Başkent ve yurdun merkezi için daha çok göze alınır; yurdun kasabaları (kesilen küçük iller) öbür iller gibidir.
  const il = veri.bolge[bolgeId];
  const onemli = il.payitaht || (il.kok === bolgeId && veri.sehzade[q].yurt.includes(bolgeId));
  return D >= S * (onemli ? 0.65 : 0.85);
}

/** Sefer öncesi tahmin (zar yok): muharebenin türü, iki tarafın gücü ve dökümü. Yapay zekâ ve arayüz bunu kullanır. */
export function seferTahmini(durum, veri, p, bolgeId, hedefTuru = null, dokum = true) {
  const b = durum.bolgeler[bolgeId];
  const kusatma = durum.kusatmalar[bolgeId];
  const tur = hedefTuru ?? (b.sahip === p ? (icerde(durum, p) === bolgeId ? "huruc" : "yardim") : "saldiri");
  const saldiri = dokum ? [] : null;
  const savunma = dokum ? [] : null;
  let tip, benim, onlar;
  let akan = null;
  if (tur === "yardim" || tur === "huruc") {
    tip = tur;
    if (kusatma) {
      [benim, onlar, akan] = cozulmeyle(durum, veri, p, kusatma.kim, (c) => [muharebeToplami(durum, veri, p, bolgeId, tur, saldiri), muharebeToplami(durum, veri, kusatma.kim, bolgeId, "kusatan", savunma), c]);
    } else {
      benim = muharebeToplami(durum, veri, p, bolgeId, tur, saldiri);
      onlar = 1;
    }
  } else {
    const q = b.sahip && durum.sehzadeler[b.sahip] ? b.sahip : null;
    if (q && ((durum.sehzadeler[q].konum === bolgeId && !icerde(durum, q)) || karsilar(durum, veri, q, p, bolgeId))) {
      tip = "meydan";
      [benim, onlar, akan] = cozulmeyle(durum, veri, p, q, (c) => [muharebeToplami(durum, veri, p, bolgeId, "saldiran", saldiri), muharebeToplami(durum, veri, q, bolgeId, "savunan", savunma), c]);
    } else {
      tip = q ? "garnizon" : "yerel";
      benim = muharebeToplami(durum, veri, p, bolgeId, "saldiran", saldiri);
      onlar = garnizonToplami(durum, veri, bolgeId, savunma);
    }
  }
  return {
    tip,
    saldiri: benim,
    savunma: onlar,
    oran: benim / Math.max(1, onlar),
    kusatmaGerekir: tur === "saldiri" && Boolean(b.sahip && durum.sehzadeler[b.sahip]) && b.kale >= 2,
    cozulme: akan,
    kalemler: dokum ? { saldiri, savunma } : null,
  };
}

/** Muharebe öncesi ihanet: sadakati çürümüş bey, karşı taraf onu daha çok çekiyorsa saf değiştirir. */
function meydanIhaneti(durum, veri, a, b, bolgeId) {
  const donenler = [];
  for (const id of veri.aktorSirasi) {
    const k = durum.aktorler[id];
    const tanim = veri.aktor[id];
    if (!k.hayatta || tanim.guc <= 0) continue;
    if (k.taraf !== a && k.taraf !== b) continue;
    if (!aktorSahada(durum, veri, id, k.taraf, bolgeId)) continue;
    const benim = k.taraf;
    const karsi = benim === a ? b : a;
    if (k.sadakat[benim] >= 48 || k.sadakat[karsi] <= k.sadakat[benim]) continue;
    const olasilik = sinirla((k.sadakat[karsi] - k.sadakat[benim] + 8) / 50, 0.1, 0.8);
    if (sans(durum, olasilik)) {
      if (k.makam) {
        durum.sehzadeler[benim].makamlar[k.makam] = null;
        k.makam = null;
      }
      k.taraf = karsi;
      hafizaEkle(durum, id, karsi, 6);
      donenler.push({ aktor: id, eski: benim, yeni: karsi });
      durum.istatistik.saf += 1;
      gunlugeYaz(durum, {
        tip: "meydan_ihaneti",
        kim: id,
        hedef: karsi,
        veri: { bolge: bolgeId, eski: benim },
        ...ileti("g.meydanIhaneti", { aktor: tanim.ad, eski: veri.sehzade[benim].ad, yeni: veri.sehzade[karsi].ad }),
      });
    }
  }
  return donenler;
}

/** Bir şehzadenin taht şehri: kendi yurdunun merkezi (Edirne, Amasya, Bursa). Musa'nın doğuştan taht şehri yoktur. */
export function tahtSehri(veri, q) {
  return veri.sehzade[q].yurt[0] ?? null;
}

/**
 * Taht şehri ya da bir payitaht düşerse: hazinenin bir kısmı yağmalanır, hanedan itibarı sarsılır,
 * düşenin adamları efendilerinden kuşkuya düşer. Savaşın dönüm noktaları böyle doğar.
 */
function baskentDustu(durum, veri, bolgeId, eski, yeni) {
  const kendiTahti = tahtSehri(veri, eski) === bolgeId;
  if (!kendiTahti && !veri.bolge[bolgeId].payitaht) return;
  const k = durum.sehzadeler[eski];
  const yagma = Math.round(Math.max(0, k.akce) * (kendiTahti ? 0.35 : 0.2));
  k.akce -= yagma;
  mesruiyetEkle(durum, eski, "hanedan", kendiTahti ? -7 : -4, ileti(kendiTahti ? "n.tahtSehriDustu" : "n.payitahtGitti"));
  for (const id of taraftarlar(durum, eski)) lutufEkle(durum, id, eski, kendiTahti ? -8 : -4);
  if (yeni && durum.sehzadeler[yeni]) {
    durum.sehzadeler[yeni].akce += yagma;
    mesruiyetEkle(durum, yeni, "hanedan", veri.bolge[bolgeId].payitaht ? 4 : 2, ileti(veri.bolge[bolgeId].payitaht ? "n.payitahtAldi" : "n.tahtSehriAldi"));
  }
  gunlugeYaz(durum, {
    tip: "baskent",
    kim: yeni && durum.sehzadeler[yeni] ? yeni : null,
    hedef: eski,
    veri: { bolge: bolgeId, yagma, kendiTahti },
    ...ileti(`g.baskent.${kendiTahti ? "taht" : "payitaht"}${yagma ? "Yagma" : ""}`, { il: veri.bolge[bolgeId].kisa, kim: veri.sehzade[eski].ad, n: yagma || null }),
  });
}

/**
 * ÇEVRENİN TESLİMİ (harita genişletmesi). Bölünmüş bir ilin merkezi (ailenin kök ili: Edirne, Filibe, Üsküp…) düşünce,
 * aynı ailenin aynı elde duran SURSUZ illeri (kale en çok 1) direnmeden yeni sahibe geçer: sancak merkezini alan,
 * açık kasabalarını tek tek kovalamaz. Teslim olmayanlar: surlu kardeş iller (kale 2+: Dimetoka, Vidin), sahibinin
 * ordusunun ya da muhafız kolunun durduğu, kuşatılan ya da asilerin elindeki iller. Merkez dururken küçük il tek
 * başına alınabilir (yarım emir); merkez düşmeden öbürleri teslim olmaz.
 */
export function teslimOlacaklar(durum, veri, bolgeId, eskiSahip = durum.bolgeler[bolgeId].sahip) {
  const t = veri.bolge[bolgeId];
  if (!t || t.konak >= 1 || t.kok !== bolgeId) return [];
  const eski = eskiSahip ?? null;
  const s = eski ? durum.sehzadeler[eski] : null;
  return veri.bolgeSirasi.filter((id) => {
    if (id === bolgeId || veri.bolge[id].kok !== bolgeId) return false;
    const b = durum.bolgeler[id];
    if ((b.sahip ?? null) !== eski || b.asi || b.kale > 1 || durum.kusatmalar[id]) return false;
    return !(s && s.hayatta && ((s.konum === id && s.durum === "hukumdar") || kolAskeri(s, id) > 0));
  });
}

/** İl el değiştirir: yıkım ve huzursuzluk artar, varsa kuşatma kapanır. `cevre`: merkez düştüyse sursuz çevresi de teslim olur. */
export function ilDustu(durum, veri, bolgeId, yeniSahip, { cevre = true } = {}) {
  const b = durum.bolgeler[bolgeId];
  const onceki = b.asi ? undefined : (b.sahip ?? null);
  const eski = b.sahip && durum.sehzadeler[b.sahip] ? b.sahip : null;
  const teslim = cevre && onceki !== undefined && onceki !== yeniSahip && durum.sehzadeler[yeniSahip] ? teslimOlacaklar(durum, veri, bolgeId, onceki) : [];
  if (eski && eski !== yeniSahip && durum.sehzadeler[eski].hayatta) baskentDustu(durum, veri, bolgeId, eski, yeniSahip);
  b.sahip = yeniSahip;
  b.asi = null;
  b.sonEl = durum.tur;
  b.yikim = sinirla(b.yikim + 1, 0, 5);
  b.huzursuzluk = sinirla(b.huzursuzluk + 2, 0, 10);
  delete durum.kusatmalar[bolgeId];
  for (const id of teslim) {
    const c = durum.bolgeler[id];
    c.sahip = yeniSahip;
    c.sonEl = durum.tur;
    c.huzursuzluk = sinirla(c.huzursuzluk + 1, 0, 10); // kılıçsız geçti: yıkım yok, tedirginlik var
    gunlugeYaz(durum, { tip: "il_dustu", kim: yeniSahip, hedef: eski, veri: { bolge: id, teslim: bolgeId }, ...ileti("g.ilDustu.teslim", { il: veri.bolge[id].kisa, kim: veri.sehzade[yeniSahip].ad, merkez: veri.bolge[bolgeId].kisa }) });
  }
  kollariDuzelt(durum); // il el değiştirdi: eski sahibin oradaki muhafız kolu dağılır
}

function orduyuKondur(durum, p, bolgeId) {
  const s = durum.sehzadeler[p];
  if (s.durum === "surgun") {
    s.durum = "hukumdar";
    s.saray = null;
  }
  s.konum = bolgeId;
}

/**
 * Yenilen ordunun çekilebileceği il; yoksa null. Çekilme yeri şehzadenin kuşatmasız kendi ilidir, bir konak içindedir
 * (komşu il ya da kendi toprağından iki küçük il ötesi; boğaz yalnız doğrudan ve açıksa) ve bozgunun yaşandığı ilin
 * AİLESİNİN DIŞINDADIR: bozulan ordu aynı sancağın açık kasabasında tutunamaz, komşu sancağa çekilir (Vize'de bozulan
 * Çorlu'ya değil Filibe'ye ya da Gelibolu'ya). Bölünmemiş ilde kural eskisi gibidir. Böylece harita inceldi diye
 * bozulan kardeşi yakalamak zorlaşmaz: bütün toprağı tek sancak olan şehzade kaleye kapanır ya da ele düşer.
 */
function cekilmeYeri(durum, veri, q, bolgeId) {
  const kok = veri.bolge[bolgeId].kok;
  const adaylar = [];
  for (const id of veri.bolgeSirasi) {
    if (id === bolgeId || durum.bolgeler[id].sahip !== q || durum.kusatmalar[id] || veri.bolge[id].kok === kok) continue;
    if (!konakIcinde(durum, veri, q, bolgeId, id, { yalnizKendi: true })) continue;
    const il = veri.bolge[id];
    adaylar.push({ id, puan: (il.payitaht ? 20 : 0) + (veri.sehzade[q].yurt.includes(id) ? 10 : 0) + durum.bolgeler[id].kale * 3 + il.gelir });
  }
  adaylar.sort((x, y) => y.puan - x.puan || (x.id < y.id ? -1 : 1));
  return adaylar[0]?.id ?? null;
}

/** Şehzadenin ordusunu toplayabileceği en uygun ili: payitaht, yurt, sonra en gelirli il (kuşatma altındakiler son çare). */
export function enIyiIl(durum, veri, q) {
  const puan = (b) => (durum.kusatmalar[b] ? -100 : 0) + (veri.bolge[b].payitaht ? 20 : 0) + (veri.sehzade[q].yurt.includes(b) ? 10 : 0) + veri.bolge[b].gelir;
  const liste = bolgeleri(durum, q);
  liste.sort((x, y) => puan(y) - puan(x) || (x < y ? -1 : 1));
  return liste[0] ?? null;
}

/**
 * Ordu ancak kendi ilinde ya da kuşattığı kalenin önünde durabilir. Konum bunlara uymuyorsa
 * (il el değiştirdi, kuşatma kalktı) ordu komşu bir kendi iline, yoksa en uygun iline çekilir.
 */
export function konumuDuzelt(durum, veri, p) {
  const s = durum.sehzadeler[p];
  if (!s.hayatta || s.durum !== "hukumdar") return;
  const gecerli = s.konum && (durum.bolgeler[s.konum].sahip === p || durum.kusatmalar[s.konum]?.kim === p);
  if (gecerli) return;
  const yer = (s.konum ? cekilmeYeri(durum, veri, p, s.konum) : null) ?? enIyiIl(durum, veri, p);
  if (yer) s.konum = yer;
}

export function konumlariDuzelt(durum, veri) {
  kollariDuzelt(durum);
  for (const p of Object.keys(durum.sehzadeler)) konumuDuzelt(durum, veri, p);
}

/** Ordusu dağılan, çekilecek komşu ili kalmayan şehzadenin akıbeti: yakalanır, uzak iline kaçar ya da sürgüne gider. */
function bozgunAkibeti(durum, veri, galip, maglup, yakalanma, baglam) {
  if (sans(durum, yakalanma)) {
    esirDus(durum, veri, galip, maglup, baglam);
    return "esir";
  }
  const q = durum.sehzadeler[maglup];
  const baska = enIyiIl(durum, veri, maglup);
  if (baska) {
    q.konum = baska;
    return "kacti";
  }
  tutsaklariSal(durum, veri, maglup);
  if (surguneGit(durum, veri, maglup, galip)) {
    gunlugeYaz(durum, { tip: "surgun", kim: maglup, hedef: q.saray, ...ileti("g.topraksiz", { kim: veri.sehzade[maglup].ad, ev: veri.aktor[q.saray].ad }) });
    return "surgun";
  }
  esirDus(durum, veri, galip, maglup, "kacamadi");
  return "esir";
}

/** Kardeşle ahdi çiğneyip üzerine yürümek: hanedan ve ulema bunu affetmez, kimse sözüne bir daha kolay güvenmez. */
/** Kardeşle edilen ahdi çiğnemenin bedeli (arayüz uyarıda bunu gösterir). */
export const AHIT_BOZMA = { hanedan: -8, ulema: -5, hatir: -4, kin: 30 };

function ahdiCigne(durum, veri, p, q) {
  durum.ahitler = durum.ahitler.filter((x) => !((x.a === p && x.b === q) || (x.a === q && x.b === p)));
  mesruiyetEkle(durum, p, "hanedan", AHIT_BOZMA.hanedan, ileti("n.ahdiBozdu"));
  mesruiyetEkle(durum, p, "ulema", AHIT_BOZMA.ulema, ileti("n.ahdiBozdu"));
  for (const id of veri.aktorSirasi) hafizaEkle(durum, id, p, AHIT_BOZMA.hatir);
  kinTabanli(durum, q, p, AHIT_BOZMA.kin); // ahdin yumuşattığı kin sıfırdan sayılır: ihanet her zaman eşiği aşar
  durum.sehzadeler[p].ahitBozdu = true;
  gunlugeYaz(durum, { tip: "ahit_bozuldu", kim: p, hedef: q, ...ileti("g.ahitBozuldu", { kim: veri.sehzade[p].ad, kardes: veri.sehzade[q].ad }) });
}

/** İki ordunun çarpışması: zar, kayıplar, meşruiyet, kin, bezginlik ve zafer sayaçları. */
function carpis(durum, veri, saldiran, savunan, bolgeId, rolS, rolD) {
  const akan = cozulme(durum, saldiran, savunan, veri);
  if (akan) {
    durum.sehzadeler[akan.kimden].asker -= akan.giden;
    durum.sehzadeler[akan.kime].asker += akan.gecen;
    gunlugeYaz(durum, {
      tip: "cozulme",
      kim: akan.kime,
      hedef: akan.kimden,
      veri: { bolge: bolgeId, giden: akan.giden, gecen: akan.gecen },
      ...ileti("g.cozulme", { il: veri.bolge[bolgeId].kisa, kimden: veri.sehzade[akan.kimden].ad, n: akan.giden, gecen: akan.gecen, kime: veri.sehzade[akan.kime].ad }),
    });
  }
  const S = muharebeGucu(durum, veri, saldiran, bolgeId, rolS);
  const D = muharebeGucu(durum, veri, savunan, bolgeId, rolD);
  const oran = (S.toplam / Math.max(1, D.toplam)) * Math.exp(zarAralik(durum, -SAVAS.zar, SAVAS.zar));
  const kazandi = oran > 1;
  const yakinlik = sinirla(1.6 - Math.max(oran, 1 / oran), 0, 1);
  const galipKayip = SAVAS.galipKayip + 0.12 * yakinlik;
  const maglupKayip = SAVAS.maglupKayip;
  const a = durum.sehzadeler[saldiran];
  const d = durum.sehzadeler[savunan];
  a.asker = Math.max(0, Math.round(a.asker * (1 - (kazandi ? galipKayip : maglupKayip))));
  d.asker = Math.max(0, Math.round(d.asker * (1 - (kazandi ? maglupKayip : galipKayip))));
  const galip = kazandi ? saldiran : savunan;
  const maglup = kazandi ? savunan : saldiran;
  mesruiyetEkle(durum, galip, "gazi", 3, ileti("n.muharebeKazandi"));
  mesruiyetEkle(durum, galip, "hanedan", 1, ileti("n.muharebeKazandi"));
  mesruiyetEkle(durum, maglup, "hanedan", ozellikVar(veri, maglup, "sabirli") ? -2 : -3, ileti("n.muharebeKaybetti"));
  mesruiyetEkle(durum, maglup, "gazi", -2, ileti("n.muharebeKaybetti"));
  mesruiyetEkle(durum, saldiran, "halk", -1, ileti("n.kardesKavgasi"));
  kinEkle(durum, savunan, saldiran, 12);
  for (const x of [a, d]) x.bezginlik = sinirla(x.bezginlik + 1, 0, 20);
  const g = durum.sehzadeler[galip];
  g.zaferler.toplam += 1;
  g.zaferler[maglup] = (g.zaferler[maglup] ?? 0) + 1;
  // Meydanda yenilenin adamları efendilerinden kuşkuya düşer; galibin adamları bağlanır.
  for (const id of taraftarlar(durum, maglup)) hafizaEkle(durum, id, maglup, -3);
  for (const id of taraftarlar(durum, galip)) hafizaEkle(durum, id, galip, 2);
  durum.istatistik.muharebe += 1;
  return { oran, kazandi, saldiri: S, savunma: D, cozulme: akan };
}

function kusatmaBaslat(durum, veri, bolgeId, kim, icerdeKim) {
  durum.kusatmalar[bolgeId] = { kim, baslangic: durum.tur, ilerleme: 0, icerde: icerdeKim };
  durum.istatistik.kusatma += 1;
  const sahip = durum.bolgeler[bolgeId].sahip;
  gunlugeYaz(durum, {
    tip: "kusatma",
    kim,
    hedef: sahip,
    veri: { bolge: bolgeId, icerde: icerdeKim },
    ...(icerdeKim
      ? ileti("g.kusatma.kapandi", { icerde: veri.sehzade[icerdeKim].ad, il: veri.bolge[bolgeId].kisa, kim: veri.sehzade[kim].ad })
      : ileti("g.kusatma", { kim: veri.sehzade[kim].ad, il: veri.bolge[bolgeId].kisa })),
  });
}

/** Kuşatmanın kalkma nedeni (günlük kaydının `veri.neden`i Türkçe kalır; cümlesi sözlükten gelir). */
const KALKMA_NEDENI = { "kuşatan ordu eridi": "eridi", "ahit bağlandı": "ahit", "ordu başka sefere çıktı": "baskaSefer", "ordu çekildi": "cekildi" };

export function kusatmayiKaldir(durum, veri, bolgeId, neden) {
  const k = durum.kusatmalar[bolgeId];
  if (!k) return;
  delete durum.kusatmalar[bolgeId];
  gunlugeYaz(durum, { tip: "kusatma_kalkti", kim: k.kim, veri: { bolge: bolgeId, neden }, ...ileti("g.kusatmaKalkti", { il: veri.bolge[bolgeId].kisa, neden: ileti(`ad.kusatmaNedeni.${KALKMA_NEDENI[neden]}`) }) });
  konumuDuzelt(durum, veri, k.kim);
}

function oranYaz(oran) {
  return Number(oran.toFixed(2));
}

/** Sahipsiz, asi ya da dış güce ait ile sefer. */
function yerelSefer(durum, veri, p, bolgeId, sonuc) {
  const s = durum.sehzadeler[p];
  const b = durum.bolgeler[bolgeId];
  const disGuc = b.sahip && veri.aktor[b.sahip] ? b.sahip : null;
  const asi = b.asi;
  const S = muharebeGucu(durum, veri, p, bolgeId, "saldiran");
  const G = garnizonGucu(durum, veri, bolgeId);
  const surgun = s.durum === "surgun";
  let oran = (S.toplam / Math.max(1, G.toplam)) * Math.exp(zarAralik(durum, -0.18, 0.18));
  Object.assign(sonuc, { tip: "yerel", oran, saldiri: S, savunma: G, savunan: disGuc });
  // Sürgün şehzadenin kuşatma takımı yoktur: surlu yeri ancak ezici üstünlükle alır.
  const kazandi = surgun && b.kale >= 2 ? oran > 1.5 : oran > 1;
  sonuc.kazandi = kazandi;
  const ad = veri.sehzade[p].ad;
  const ilAdi = veri.bolge[bolgeId].kisa;
  if (kazandi) {
    // Sahipsiz ilde kayıp güç oranına bağlıdır; asi ve dış güç illerinde eski sabit oran sürer.
    const kayip = (!disGuc && !asi ? sinirla(SAHIPSIZ.kayip / oran, SAHIPSIZ.kayipTaban, SAHIPSIZ.kayipTavan) : 0.1) * veri.bolge[bolgeId].pay;
    s.asker = Math.max(0, Math.round(s.asker * (1 - kayip)));
    if (disGuc) {
      hafizaEkle(durum, disGuc, p, -30);
      mesruiyetEkle(durum, p, "gazi", ilOlcegi(veri, bolgeId, 5), ileti("n.fetih"));
      if (veri.aktor[disGuc].hristiyan) for (const id of veri.aktorSirasi) if (veri.aktor[id].hristiyan && id !== disGuc) lutufEkle(durum, id, p, -6);
      if (durum.aktorler[disGuc].taraf === p) durum.aktorler[disGuc].taraf = null;
      delete durum.ittifak[p][disGuc];
    }
    ilDustu(durum, veri, bolgeId, p);
    orduyuKondur(durum, p, bolgeId);
    if (asi?.iddiaci) {
      mesruiyetEkle(durum, p, "hanedan", 3, ileti("n.iddiaciBastirdi"));
      if (!Object.values(durum.bolgeler).some((x) => x.asi?.iddiaci === asi.iddiaci)) durum.bayraklar[`${asi.iddiaci}Bitti`] = true;
    }
    gunlugeYaz(durum, {
      tip: "sefer",
      kim: p,
      hedef: disGuc,
      veri: { bolge: bolgeId, kazandi: true, oran: oranYaz(oran), tip: "yerel" },
      ...(asi ? ileti("g.sefer.asi", { kim: ad, il: ilAdi, asi: ileti(`ad.asi.${asi.iddiaci ?? "ahali"}`) }) : disGuc ? ileti("g.sefer.disGuc", { kim: ad, il: ilAdi, guc: veri.aktor[disGuc].ad }) : ileti("g.sefer.il", { kim: ad, il: ilAdi })),
    });
  } else {
    s.asker = Math.max(0, Math.round(s.asker * 0.8));
    mesruiyetEkle(durum, p, "hanedan", -2, ileti("n.seferBasarisiz"));
    if (disGuc) hafizaEkle(durum, disGuc, p, -15);
    gunlugeYaz(durum, { tip: "sefer", kim: p, hedef: disGuc, veri: { bolge: bolgeId, kazandi: false, oran: oranYaz(oran), tip: "yerel" }, ...ileti("g.sefer.bos", { kim: ad, il: ilAdi }) });
  }
  return sonuc;
}

/** Kuşatılan kendi iline yardım ya da kapalı kaldığı kaleden huruç. */
function yardimSavasi(durum, veri, p, bolgeId, tur, sonuc) {
  const kusatma = durum.kusatmalar[bolgeId];
  const kusatan = kusatma.kim;
  const r = carpis(durum, veri, p, kusatan, bolgeId, tur, "kusatan");
  Object.assign(sonuc, { tip: tur, oran: r.oran, kazandi: r.kazandi, saldiri: r.saldiri, savunma: r.savunma, savunan: kusatan });
  const ad = veri.sehzade[p].ad;
  const ilAdi = veri.bolge[bolgeId].kisa;
  if (r.kazandi) {
    delete durum.kusatmalar[bolgeId];
    durum.sehzadeler[p].konum = bolgeId;
    gunlugeYaz(durum, {
      tip: "sefer",
      kim: p,
      hedef: kusatan,
      veri: { bolge: bolgeId, kazandi: true, oran: oranYaz(r.oran), tip: tur },
      ...(tur === "huruc" ? ileti("g.huruc.basarili", { kim: ad, il: ilAdi }) : ileti("g.yardim.basarili", { kim: ad, il: ilAdi, kusatan: veri.sehzade[kusatan].ad })),
    });
    const k = durum.sehzadeler[kusatan];
    const yer = cekilmeYeri(durum, veri, kusatan, bolgeId);
    const gecOyun = gecOyunPayi(durum, veri);
    if (yer && sans(durum, sinirla(0.06 + 0.25 * (r.oran - 1) + gecOyun, 0.05, 0.6))) {
      // Kuşatma hattı yarılınca çekilen ordu kovalanır; şehzade yakalanabilir.
      sonuc.esir = kusatan;
      esirDus(durum, veri, p, kusatan, "kusatma_bozuldu");
    } else if (yer) k.konum = yer;
    else sonuc.akibet = bozgunAkibeti(durum, veri, p, kusatan, sinirla(0.3 + 0.2 * (r.oran - 1) + gecOyun, 0.2, 0.7), "kusatma_bozuldu");
    if (sonuc.akibet === "esir") sonuc.esir = kusatan;
  } else {
    if (tur === "huruc") kusatma.ilerleme += 0.5;
    gunlugeYaz(durum, {
      tip: "sefer",
      kim: p,
      hedef: kusatan,
      veri: { bolge: bolgeId, kazandi: false, oran: oranYaz(r.oran), tip: tur },
      ...ileti(tur === "huruc" ? "g.huruc.basarisiz" : "g.yardim.basarisiz", { kim: ad, il: ilAdi }),
    });
    if (tur === "yardim" && r.oran < 0.6 && sans(durum, 0.12)) {
      sonuc.esir = p;
      esirDus(durum, veri, kusatan, p, "bozgun");
    }
  }
  return sonuc;
}

/** Rakip kardeşin iline sefer: ordusu oradaysa meydan muharebesi, değilse garnizona saldırı; surlu yer kuşatılır. */
function kardesSeferi(durum, veri, p, q, bolgeId, sonuc) {
  const s = durum.sehzadeler[p];
  const d = durum.sehzadeler[q];
  const b = durum.bolgeler[bolgeId];
  const ad = veri.sehzade[p].ad;
  const qAd = veri.sehzade[q].ad;
  const ilAdi = veri.bolge[bolgeId].kisa;
  const surgun = s.durum === "surgun";
  if (ahitBul(durum, p, q)) ahdiCigne(durum, veri, p, q);
  sonuc.ihanetler = meydanIhaneti(durum, veri, p, q, bolgeId);
  sonuc.savunan = q;
  const gecOyun = gecOyunPayi(durum, veri);

  if (d.konum !== bolgeId && karsilar(durum, veri, q, p, bolgeId)) {
    const nereden = d.konum;
    d.konum = bolgeId;
    sonuc.karsilama = true;
    gunlugeYaz(durum, { tip: "karsilama", kim: q, hedef: p, veri: { bolge: bolgeId, nereden }, ...ileti("g.karsilama", { kim: qAd, nereden: veri.bolge[nereden].kisa, il: ilAdi }) });
  }

  if (d.konum === bolgeId && !icerde(durum, q)) {
    const r = carpis(durum, veri, p, q, bolgeId, "saldiran", "savunan");
    Object.assign(sonuc, { tip: "meydan", oran: r.oran, kazandi: r.kazandi, saldiri: r.saldiri, savunma: r.savunma });
    if (!r.kazandi) {
      gunlugeYaz(durum, { tip: "sefer", kim: p, hedef: q, veri: { bolge: bolgeId, kazandi: false, oran: oranYaz(r.oran), tip: "meydan" }, ...ileti("g.meydan.yenildi", { kim: ad, il: ilAdi, hedef: qAd }) });
      if (r.oran < 0.6 && sans(durum, 0.12)) {
        sonuc.esir = p;
        esirDus(durum, veri, q, p, "bozgun");
      }
      return sonuc;
    }
    const akinci = taraftarlar(durum, p).some((id) => veri.aktor[id].tur === "ucbeyi" && aktorSahada(durum, veri, id, p, bolgeId));
    const kovalama = sinirla(0.12 + 0.3 * (r.oran - 1) + (akinci ? 0.08 : 0) + gecOyun, 0.08, 0.7);
    const yer = cekilmeYeri(durum, veri, q, bolgeId);
    const surlu = b.kale >= 2 && !(surgun && r.oran <= 1.5);
    const dustu = b.kale < 2 || (surgun && r.oran > 1.5);
    gunlugeYaz(durum, { tip: "sefer", kim: p, hedef: q, veri: { bolge: bolgeId, kazandi: true, oran: oranYaz(r.oran), tip: "meydan" }, ...ileti("g.meydan.bozdu", { kim: ad, il: ilAdi, hedef: qAd }) });
    if (sans(durum, kovalama)) {
      ilDustu(durum, veri, bolgeId, p);
      orduyuKondur(durum, p, bolgeId);
      sonuc.esir = q;
      esirDus(durum, veri, p, q, "muharebe");
      return sonuc;
    }
    if (yer) {
      d.konum = yer;
      if (dustu) {
        ilDustu(durum, veri, bolgeId, p);
        orduyuKondur(durum, p, bolgeId);
        gunlugeYaz(durum, { tip: "il_dustu", kim: p, hedef: q, veri: { bolge: bolgeId }, ...ileti("g.ilDustu.cekildi", { il: ilAdi, kim: ad, hedef: qAd, yer: veri.bolge[yer].kisa }) });
      } else if (surlu && !surgun) {
        s.konum = bolgeId;
        kusatmaBaslat(durum, veri, bolgeId, p, null);
      }
      return sonuc;
    }
    // Çekilecek komşu il yok.
    if (b.kale >= 2 && !surgun) {
      s.konum = bolgeId;
      kusatmaBaslat(durum, veri, bolgeId, p, q);
      return sonuc;
    }
    if (dustu) {
      ilDustu(durum, veri, bolgeId, p);
      orduyuKondur(durum, p, bolgeId);
      gunlugeYaz(durum, { tip: "il_dustu", kim: p, hedef: q, veri: { bolge: bolgeId }, ...ileti("g.ilDustu", { il: ilAdi, kim: ad }) });
      sonuc.akibet = bozgunAkibeti(durum, veri, p, q, sinirla(0.4 + gecOyun, 0, 0.7), "muharebe");
      if (sonuc.akibet === "esir") sonuc.esir = q;
    }
    return sonuc;
  }

  // Ordu başka yerde: garnizona saldırı.
  const S = muharebeGucu(durum, veri, p, bolgeId, "saldiran");
  const G = garnizonGucu(durum, veri, bolgeId);
  const oran = (S.toplam / Math.max(1, G.toplam)) * Math.exp(zarAralik(durum, -0.18, 0.18));
  const kazandi = surgun && b.kale >= 2 ? oran > 1.5 : oran > 1;
  Object.assign(sonuc, { tip: "garnizon", oran, kazandi, saldiri: S, savunma: G });
  kinEkle(durum, q, p, ilOlcegi(veri, bolgeId, 12));
  mesruiyetEkle(durum, p, "halk", ilOlcegi(veri, bolgeId, -1), ileti("n.kardesKavgasi"));
  if (!kazandi) {
    s.asker = Math.max(0, Math.round(s.asker * 0.82));
    mesruiyetEkle(durum, p, "hanedan", -2, ileti("n.seferBasarisiz"));
    gunlugeYaz(durum, { tip: "sefer", kim: p, hedef: q, veri: { bolge: bolgeId, kazandi: false, oran: oranYaz(oran), tip: "garnizon" }, ...ileti("g.garnizon.basarisiz", { kim: ad, il: ilAdi }) });
    return sonuc;
  }
  // Garnizonu ezmenin bedeli ilin payıyla ölçeklenir (küçük ilin hisarı küçüktür).
  s.asker = Math.max(0, Math.round(s.asker * (1 - 0.1 * veri.bolge[bolgeId].pay)));
  if (b.kale < 2 || surgun) {
    ilDustu(durum, veri, bolgeId, p);
    orduyuKondur(durum, p, bolgeId);
    mesruiyetEkle(durum, p, "gazi", ilOlcegi(veri, bolgeId, 2), ileti("n.ilAldi"));
    gunlugeYaz(durum, { tip: "sefer", kim: p, hedef: q, veri: { bolge: bolgeId, kazandi: true, oran: oranYaz(oran), tip: "garnizon" }, ...ileti("g.garnizon.basarili", { kim: ad, hedef: qAd, il: ilAdi }) });
  } else {
    s.konum = bolgeId;
    kusatmaBaslat(durum, veri, bolgeId, p, null);
  }
  return sonuc;
}

/**
 * Seferi yürütür ve durumu değiştirir. Sonuç nesnesi döndürür.
 * Kurallar düz koddur; tek rastgelelik tohumlu zardır (savaş şansı, ihanet, yakalanma).
 */
export function seferYap(durum, veri, p, bolgeId) {
  const hedef = seferHedefleri(durum, veri, p).find((h) => h.bolge === bolgeId);
  if (!hedef) return red("h.seferAcilamaz");
  const s = durum.sehzadeler[p];
  if (s.asker < EN_AZ_SEFER_ASKERI) return red("h.askerYetersiz");
  const iz = raporIzi(durum, p, bolgeId);
  s.sonSefer = durum.tur;
  const kendiKusatmasi = kusatmasi(durum, p);
  if (kendiKusatmasi && kendiKusatmasi !== bolgeId) kusatmayiKaldir(durum, veri, kendiKusatmasi, "ordu başka sefere çıktı");
  const sonuc = { tamam: true, bolge: bolgeId, hedefTuru: hedef.tur, bogaz: hedef.bogaz, esir: null, ihanetler: [] };
  const sahip = durum.bolgeler[bolgeId].sahip;
  const r =
    hedef.tur === "yardim" || hedef.tur === "huruc"
      ? yardimSavasi(durum, veri, p, bolgeId, hedef.tur, sonuc)
      : sahip && durum.sehzadeler[sahip]
        ? kardesSeferi(durum, veri, p, sahip, bolgeId, sonuc)
        : yerelSefer(durum, veri, p, bolgeId, sonuc);
  // Eli boş dönülen ilin kaydı: rakip aynı duvara üst üste yürümesin diye (rakip.js) tutulur.
  if (r.kazandi === false && s.hayatta) s.sonBozgun = { bolge: bolgeId, tur: durum.tur };
  // Yarım emir yalnız kavgasız alınan küçük il içindir: meydan muharebesine giren, kuşatılan ilini kurtarmaya yürüyen,
  // kuşatmaya oturan ya da eli boş dönen ordu o mevsimin hakkını tüketir (yorgun ordu kovalamaya çıkamaz).
  const yorgun = hedef.tur !== "saldiri" || r.kazandi === false || durum.kusatmalar[bolgeId]?.kim === p;
  if (yorgun && durum.turKaydi[p]) durum.turKaydi[p].ordu = Math.max(1, Number(durum.turKaydi[p].ordu) || 0);
  raporYaz(durum, veri, p, bolgeId, r, iz);
  return r;
}

/**
 * SAVAŞ RAPORU: oyuncunun taraf olduğu her çarpışmanın dökümü, o çarpışmanın günlük kaydına (`veri.rapor`) yazılır;
 * arayüz pencerede gösterir. Rakiplerin kendi aralarındaki çarpışmalara rapor yazılmaz (kayıt büyümesin).
 * Alanlar: tip (meydan, garnizon, yerel, yardim, huruc, hucum), bolge, arazi, kis, kale, kazandi, oran (zarlı),
 * zar (talihin çarpanı: 1'den büyükse saldırandan yana), iki taraf (kim, komutan, asker önce/sonra, güç ve kalemleri),
 * karşılama, ihanet edenler, esir düşen.
 */
function raporIzi(durum, p, bolgeId) {
  const b = durum.bolgeler[bolgeId];
  const kusatan = durum.kusatmalar[bolgeId]?.kim ?? null;
  const karsi = b.sahip === p ? kusatan : b.sahip && durum.sehzadeler[b.sahip] ? b.sahip : null;
  return { gunluk: durum.gunluk.length, karsi, sahip: b.sahip ?? null, kale: b.kale, asker: { [p]: durum.sehzadeler[p].asker, ...(karsi ? { [karsi]: durum.sehzadeler[karsi].asker } : {}) } };
}

function raporYaz(durum, veri, p, bolgeId, sonuc, iz) {
  if (!sonuc?.tamam || !sonuc.saldiri || !sonuc.savunma) return;
  const karsi = iz.karsi;
  if (p !== durum.oyuncu && karsi !== durum.oyuncu) return;
  // Çarpışmanın günlük satırı: sefer ya da hücum kaydı; il kuşatmaya döndüyse kuşatma kaydı.
  const yeni = durum.gunluk.slice(iz.gunluk);
  const satir = yeni.findLast((g) => (g.tip === "sefer" || g.tip === "hucum") && g.kim === p) ?? yeni.findLast((g) => g.tip === "kusatma" && g.kim === p);
  if (!satir) return;
  const il = veri.bolge[bolgeId];
  const hamOran = sonuc.saldiri.toplam / Math.max(1, sonuc.savunma.toplam * (sonuc.tip === "hucum" ? 1.35 : 1));
  const taraf = (kim, guc, ordulu) => ({
    kim,
    komutan: kim ? makamSahibi(durum, kim, "beylerbeyi") : null,
    once: kim && ordulu ? iz.asker[kim] : null,
    sonra: kim && ordulu ? durum.sehzadeler[kim].asker : null,
    guc: guc.toplam,
    kalemler: guc.kalemler,
  });
  // Savunan ordusuyla meydandaysa asker sayıları yazılır; garnizon ve yerel savunmada yalnız güç dökümü vardır.
  const orduluSavunma = ["meydan", "yardim", "huruc"].includes(sonuc.tip);
  (satir.veri ??= {}).rapor = {
    tip: sonuc.tip,
    bolge: bolgeId,
    arazi: il.arazi ?? null,
    kis: kisMi(durum),
    kale: iz.kale,
    kazandi: Boolean(sonuc.kazandi),
    oran: oranYaz(sonuc.oran),
    zar: Math.round((sonuc.oran / Math.max(0.01, hamOran)) * 100) / 100,
    saldiran: taraf(p, sonuc.saldiri, true),
    savunan: { ...taraf(karsi, sonuc.savunma, orduluSavunma), yerel: karsi ? null : (iz.sahip ?? null) },
    karsilama: Boolean(sonuc.karsilama),
    ihanetler: (sonuc.ihanetler ?? []).map((x) => ({ aktor: x.aktor, yeni: x.yeni })),
    esir: sonuc.esir ?? null,
  };
}

/** Kuşatılan kaleye hücum: sonuç hemen alınır ama kayıp ağırdır. */
export function hucumYap(durum, veri, p) {
  const bolgeId = kusatmasi(durum, p);
  if (!bolgeId) return red("h.kusatmaYok");
  const iz = raporIzi(durum, p, bolgeId);
  const sonuc = hucumIc(durum, veri, p, bolgeId);
  raporYaz(durum, veri, p, bolgeId, sonuc, iz);
  return sonuc;
}

function hucumIc(durum, veri, p, bolgeId) {
  const s = durum.sehzadeler[p];
  const kusatma = durum.kusatmalar[bolgeId];
  const q = durum.bolgeler[bolgeId].sahip;
  const S = muharebeGucu(durum, veri, p, bolgeId, "saldiran");
  const G = garnizonGucu(durum, veri, bolgeId);
  const oran = (S.toplam / Math.max(1, G.toplam * 1.35)) * Math.exp(zarAralik(durum, -0.18, 0.18));
  const kazandi = oran > 1;
  s.sonSefer = durum.tur;
  s.bezginlik = sinirla(s.bezginlik + 1, 0, 20);
  const sonuc = { tamam: true, bolge: bolgeId, tip: "hucum", oran, kazandi, saldiri: S, savunma: G, esir: null };
  const ad = veri.sehzade[p].ad;
  const ilAdi = veri.bolge[bolgeId].kisa;
  if (!kazandi) {
    s.asker = Math.max(0, Math.round(s.asker * 0.7));
    kusatma.ilerleme = Math.max(0, kusatma.ilerleme - 0.5);
    mesruiyetEkle(durum, p, "hanedan", -2, ileti("n.hucumKirildi"));
    gunlugeYaz(durum, { tip: "hucum", kim: p, hedef: q, veri: { bolge: bolgeId, kazandi: false, oran: oranYaz(oran) }, ...ileti("g.hucum.basarisiz", { kim: ad, il: ilAdi }) });
    return sonuc;
  }
  s.asker = Math.max(0, Math.round(s.asker * 0.8));
  const icerdeki = kusatma.icerde;
  ilDustu(durum, veri, bolgeId, p);
  mesruiyetEkle(durum, p, "gazi", 3, ileti("n.kaleAldi"));
  gunlugeYaz(durum, { tip: "hucum", kim: p, hedef: q, veri: { bolge: bolgeId, kazandi: true, oran: oranYaz(oran) }, ...ileti("g.hucum.basarili", { kim: ad, il: ilAdi }) });
  if (icerdeki && durum.sehzadeler[icerdeki].hayatta) {
    sonuc.akibet = bozgunAkibeti(durum, veri, p, icerdeki, 0.75, "kale_dustu");
    if (sonuc.akibet === "esir") sonuc.esir = icerdeki;
  }
  return sonuc;
}

export function intikalYap(durum, veri, p, bolgeId) {
  if (!intikalHedefleri(durum, veri, p).includes(bolgeId)) return red("h.yuruyemez");
  const s = durum.sehzadeler[p];
  const kendiKusatmasi = kusatmasi(durum, p);
  if (kendiKusatmasi) kusatmayiKaldir(durum, veri, kendiKusatmasi, "ordu çekildi");
  const nereden = s.konum;
  s.konum = bolgeId;
  gunlugeYaz(durum, { tip: "intikal", kim: p, veri: { nereden, nereye: bolgeId }, ...ileti("g.intikal", { kim: veri.sehzade[p].ad, il: veri.bolge[bolgeId].kisa }) });
  return { tamam: true, nereden, nereye: bolgeId };
}

/** Yürüyüş süreleri (gün): komşu il bir konak (bölünmüş il yarım konak); boğaz geçişi iki konak sayılır; kış yolu uzatır. */
export const YURUYUS = { konak: 10, bogaz: 20, huruc: 1, surgun: 15, kisCarpani: 1.5 };
/**
 * YIPRANMA. Sefere çıkan ordu yolda erir: kış seferinde `kis`, boğazı geçerken `bogaz` oranında (ikisi toplanır).
 * Kendi illeri arasındaki yürüyüşte (intikal) ve kaleden çıkışta (huruç) yıpranma yoktur. En az bir bölük gider.
 */
export const YIPRANMA = { kis: 0.05, bogaz: 0.03 };
export function yuruyusYipranmasi(durum, veri, p, y) {
  if (y.tip !== "sefer" || !y.nereden) return 0;
  const bogaz = veri.komsu[y.nereden]?.find((k) => k.id === y.hedef)?.bogaz;
  const oran = (kisMi(durum) ? YIPRANMA.kis : 0) + (bogaz ? YIPRANMA.bogaz : 0);
  return oran > 0 ? Math.max(1, Math.round(durum.sehzadeler[p].asker * oran)) : 0;
}

/**
 * Bir ordu emrinin (intikal ya da sefer) kaç gün sonra sonuçlanacağı. Emir geçerli değilse null döner.
 * Ordu varış gününe dek eski yerinde sayılır: orada savunur, orada kuşatılır.
 */
export function yuruyusSuresi(durum, veri, p, tip, hedef) {
  const s = durum.sehzadeler[p];
  let gun;
  if (tip === "sefer") {
    const h = seferHedefleri(durum, veri, p).find((x) => x.bolge === hedef);
    if (!h) return null;
    gun = h.tur === "huruc" ? YURUYUS.huruc : s.durum === "surgun" ? YURUYUS.surgun : h.bogaz ? YURUYUS.bogaz : YURUYUS.konak * (h.konak ?? veri.bolge[hedef].konak);
    if (h.tur === "huruc") return gun;
  } else {
    const yol = intikalYollari(durum, veri, p).get(hedef);
    if (!yol) return null;
    // Yol konak sayısı kadar sürer; boğazdan geçen yol en az boğaz geçişi kadar.
    gun = Math.max(YURUYUS.konak * yol.konak, yol.bogaz ? YURUYUS.bogaz : 0);
  }
  return Math.round(gun * (kisMi(durum) ? YURUYUS.kisCarpani : 1));
}

/** Ordu emrini verir: ordu `varis` günü hedefe ulaşır. Geçersiz emirde {tamam:false, hata} döner. */
export function yuruyusBaslat(durum, veri, p, tip, hedef) {
  const sure = yuruyusSuresi(durum, veri, p, tip, hedef);
  if (sure === null) return red(tip === "sefer" ? "h.seferAcilamaz" : "h.yuruyemez");
  const s = durum.sehzadeler[p];
  if (tip === "sefer" && s.asker < EN_AZ_SEFER_ASKERI) return red("h.askerYetersiz");
  s.yuruyus = { tip, hedef, nereden: s.konum, durum: s.durum, cikis: durum.gun, varis: durum.gun + sure };
  const sahip = durum.bolgeler[hedef].sahip;
  const ad = veri.sehzade[p].ad;
  const il = veri.bolge[hedef].kisa;
  gunlugeYaz(durum, {
    tip: "yuruyus",
    kim: p,
    hedef: tip === "sefer" && sahip !== p ? sahip : null,
    // Yürüyüş haberi yalnız yürüyene ve üstüne yüründüğü kişiye ulaşır.
    gizli: p !== durum.oyuncu && sahip !== durum.oyuncu,
    veri: { tip, bolge: hedef, gun: sure, varis: s.yuruyus.varis },
    ...ileti(tip === "sefer" ? "g.yuruyus.sefer" : "g.yuruyus.intikal", { kim: ad, il, n: sure }),
  });
  return { tamam: true, yuruyus: true, tip, bolge: hedef, gun: sure, varis: s.yuruyus.varis };
}

/** Verilmiş ordu emrinden vazgeçilir; ordu yerinde kalır. */
export function yuruyusIptal(durum, veri, p) {
  const s = durum.sehzadeler[p];
  if (!s.yuruyus) return red("h.yuruyusYok");
  const y = s.yuruyus;
  s.yuruyus = null;
  gunlugeYaz(durum, { tip: "yuruyus_iptal", kim: p, gizli: p !== durum.oyuncu, veri: { tip: y.tip, bolge: y.hedef }, ...ileti("g.yuruyus.iptal", { kim: veri.sehzade[p].ad, il: veri.bolge[y.hedef].kisa }) });
  return { tamam: true };
}

/**
 * Günü gelen yürüyüşleri sonuçlandırır: ordu hedefe varır, sefer ise muharebe o gün olur.
 * Yolda geçen sürede koşullar değiştiyse (ordu yerinden oldu, hedef artık geçerli değil) emir düşer.
 * Bir yürüyüş sonuçlandıysa true döner.
 */
export function yuruyusleriIsle(durum, veri) {
  let oldu = false;
  for (const p of veri.sehzadeSirasi) {
    const s = durum.sehzadeler[p];
    const y = s.yuruyus;
    if (!y || y.varis > durum.gun) continue;
    s.yuruyus = null;
    oldu = true;
    if (!s.hayatta) continue;
    const gecerli = s.durum === y.durum && s.konum === y.nereden;
    const eriyen = gecerli ? yuruyusYipranmasi(durum, veri, p, y) : 0;
    if (eriyen) {
      s.asker = Math.max(0, s.asker - eriyen);
      gunlugeYaz(durum, { tip: "yipranma", kim: p, gizli: p !== durum.oyuncu, veri: { bolge: y.hedef, n: eriyen }, ...ileti("g.yipranma", { kim: veri.sehzade[p].ad, il: veri.bolge[y.hedef].kisa, n: eriyen }) });
    }
    const r = !gecerli ? { tamam: false } : y.tip === "sefer" ? seferYap(durum, veri, p, y.hedef) : intikalYap(durum, veri, p, y.hedef);
    if (!r.tamam) {
      gunlugeYaz(durum, { tip: "yuruyus_iptal", kim: p, gizli: p !== durum.oyuncu, veri: { tip: y.tip, bolge: y.hedef }, ...ileti("g.yuruyus.yarida", { kim: veri.sehzade[p].ad, il: veri.bolge[y.hedef].kisa }) });
    }
  }
  return oldu;
}

/** Mevsim sonu: kuşatmalar ilerler, kuşatan ordu erir, vakti dolan kale düşer. */
/** Bir mevsimlik kuşatma ilerlemesi kaç günde birikir. En kısa mevsim (kış) 90 gündür. */
export const KUSATMA_MEVSIM_GUNU = 90;
const KUSATMA_PAYI = 1e-9;
/** Surun dayanma süresi, mevsim cinsinden: sur 2 yarım (45 gün), sur 3 bir buçuk, sur 4 iki buçuk mevsim. */
export function kusatmaSuresi(kale) {
  return Math.max(0.5, kale - 1.5);
}

/** Kuşatma sürdürülebiliyor mu? (Kuşatan hayatta, hükümdar, ordusu surların önünde, il hâlâ başkasının.) */
function kusatmaGecerli(durum, bolgeId, k) {
  const s = durum.sehzadeler[k.kim];
  const b = durum.bolgeler[bolgeId];
  return s.hayatta && s.durum === "hukumdar" && s.konum === bolgeId && b.sahip !== k.kim && Boolean(b.sahip) && Boolean(durum.sehzadeler[b.sahip]);
}

/** Bir mevsimde biriken ilerleme: üstün kuşatan hızlanır, kış yavaşlatır. */
function kusatmaHizi(durum, veri, bolgeId, k) {
  const S = muharebeToplami(durum, veri, k.kim, bolgeId, "saldiran");
  const G = garnizonToplami(durum, veri, bolgeId);
  return (S >= G * 1.5 ? 1.25 : 1) * (kisMi(durum) ? 0.5 : 1);
}

/** İlerleme surun dayanma süresine ulaştıysa kale düşer. Düştüyse true döner. */
function kaleDustuMu(durum, veri, bolgeId, k) {
  const b = durum.bolgeler[bolgeId];
  if (k.ilerleme < kusatmaSuresi(b.kale) - KUSATMA_PAYI) return false;
  const eskiSahip = b.sahip;
  const icerdeki = k.icerde;
  ilDustu(durum, veri, bolgeId, k.kim);
  mesruiyetEkle(durum, k.kim, "gazi", ilOlcegi(veri, bolgeId, 2), ileti("n.kaleAldi"));
  gunlugeYaz(durum, { tip: "il_dustu", kim: k.kim, hedef: eskiSahip, veri: { bolge: bolgeId, kusatma: true }, ...ileti("g.kaleDustu", { il: veri.bolge[bolgeId].kisa, kim: veri.sehzade[k.kim].ad }) });
  if (icerdeki && durum.sehzadeler[icerdeki].hayatta) bozgunAkibeti(durum, veri, k.kim, icerdeki, 0.65, "kale_dustu");
  return true;
}

/**
 * Günlük kuşatma: surlar her gün biraz daha yıpranır; dayanma süresi dolduğu gün kale düşer.
 * Yıpranma, bezginlik ve "kuşatan eridi" denetimi mevsim kapanışındadır (kusatmalariIsle).
 * Bir kuşatma bittiyse (kale düştü ya da kuşatma geçersizleşti) true döner.
 */
export function kusatmalariGunluk(durum, veri) {
  let degisti = false;
  for (const bolgeId of Object.keys(durum.kusatmalar)) {
    const k = durum.kusatmalar[bolgeId];
    if (!k) continue;
    if (!kusatmaGecerli(durum, bolgeId, k)) {
      delete durum.kusatmalar[bolgeId];
      konumuDuzelt(durum, veri, k.kim);
      degisti = true;
      continue;
    }
    k.ilerleme += kusatmaHizi(durum, veri, bolgeId, k) / KUSATMA_MEVSIM_GUNU;
    if (kaleDustuMu(durum, veri, bolgeId, k)) degisti = true;
  }
  return degisti;
}

/**
 * Mevsimlik kuşatma işleri: yıpranma, bezginlik, kuşatan eridiyse kuşatmanın kalkması.
 * `ilerleme: false` verilirse sur ilerlemesi eklenmez (günlük işleyişte ilerleme gün gün birikir).
 */
export function kusatmalariIsle(durum, veri, { ilerleme = true } = {}) {
  for (const bolgeId of Object.keys(durum.kusatmalar)) {
    const k = durum.kusatmalar[bolgeId];
    if (!k) continue;
    const s = durum.sehzadeler[k.kim];
    const b = durum.bolgeler[bolgeId];
    if (!kusatmaGecerli(durum, bolgeId, k)) {
      delete durum.kusatmalar[bolgeId];
      konumuDuzelt(durum, veri, k.kim);
      continue;
    }
    const kis = kisMi(durum);
    s.asker = Math.max(0, s.asker - Math.ceil(s.asker * (kis ? 0.06 : 0.03)));
    s.bezginlik = sinirla(s.bezginlik + 0.5, 0, 20);
    const sahip = durum.sehzadeler[b.sahip];
    sahip.bezginlik = sinirla(sahip.bezginlik + 0.5, 0, 20);
    const S = muharebeToplami(durum, veri, k.kim, bolgeId, "saldiran");
    const G = garnizonToplami(durum, veri, bolgeId);
    if (S < G * 0.6) {
      kusatmayiKaldir(durum, veri, bolgeId, "kuşatan ordu eridi");
      continue;
    }
    if (ilerleme) k.ilerleme += (S >= G * 1.5 ? 1.25 : 1) * (kis ? 0.5 : 1);
    if (k.icerde && durum.sehzadeler[k.icerde].hayatta) {
      const ic = durum.sehzadeler[k.icerde];
      ic.asker = Math.max(0, ic.asker - Math.ceil(ic.asker * 0.04));
      mesruiyetEkle(durum, k.icerde, "hanedan", -1, ileti("n.kusatiliyor"));
    }
    kaleDustuMu(durum, veri, bolgeId, k);
  }
}

/**
 * Oyuncuya yönelen açık tehditler (arayüz için). Yalnız herkesin görebildiği bilgiye bakar: orduların yeri,
 * sınırlar, güç oranı, ahitler ve süren kuşatmalar. Gizli tertipleri göstermez.
 */
export function tehditler(durum, veri) {
  const p = durum.oyuncu;
  const ben = durum.sehzadeler[p];
  if (!ben.hayatta || durum.sonuc) return [];
  const liste = [];
  for (const [bolge, k] of Object.entries(durum.kusatmalar)) {
    if (durum.bolgeler[bolge].sahip === p) liste.push({ tur: "kusatma", kim: k.kim, bolge, duzey: "yuksek", ilerleme: k.ilerleme, icerde: k.icerde === p, oran: null });
  }
  for (const q of Object.keys(durum.sehzadeler)) {
    const r = durum.sehzadeler[q];
    if (q === p || !r.hayatta || r.durum === "tutsak" || r.emanet || r.asker < EN_AZ_SEFER_ASKERI) continue;
    if (ahitBul(durum, p, q)) continue;
    for (const h of seferHedefleri(durum, veri, q)) {
      if (durum.bolgeler[h.bolge].sahip !== p || durum.kusatmalar[h.bolge]) continue;
      const t = seferTahmini(durum, veri, q, h.bolge, null, false);
      if (t.oran < 0.9) continue;
      liste.push({ tur: "sefer", kim: q, bolge: h.bolge, oran: t.oran, tip: t.tip, duzey: t.oran >= 1.3 ? "yuksek" : t.oran >= 1.05 ? "orta" : "dusuk", ordum: ben.konum === h.bolge });
    }
  }
  // Kırgın komşuların akın ve fetih tehdidi (dış güçlerin kendi kararları).
  if (ben.durum === "hukumdar") liste.push(...disGucTehditleri(durum, veri, p));
  const sira = { yuksek: 0, orta: 1, dusuk: 2 };
  return liste.sort((a, b) => sira[a.duzey] - sira[b.duzey] || (b.oran ?? 9) - (a.oran ?? 9));
}
