/**
 * FETRET çekirdek motoru: genel arayüz.
 *
 * Katman 1 (deterministik motor) budur. Kurallar düz koddur; rastgelelik tohumludur ve sayacı oyun
 * durumunun içindedir; oyun durumu düz JSON'dur. Bu katmanda hiçbir dil modeli karar vermez.
 *
 * Dışa açılan işlevler SAFTIR: verilen durumu değiştirmez, yeni durumu döndürür.
 *   yeniOyun(veri, {sehzade, mod, zorluk, tohum}) -> durum
 *   eylemler(durum, veri)                         -> oyuncunun o an yapabileceği eylemler
 *   oyna(durum, veri, eylem)                      -> { durum, sonuc }
 *   kararVer(durum, veri, secim)                  -> { durum, sonuc }   (kart, esir, ahit kararı)
 *   turuBitir(durum, veri)                        -> { durum, sonuc }
 *   botAdimi / botOyunu                           -> oyuncuyu da kurallarla oynatır (denge testi, terminal)
 */
import { red } from "./ileti.js";
import * as D from "./durum.js";
import { turAdi, turBilgisi } from "./takvim.js";
import { sadakatBaslat } from "./sadakat.js";
import { sonucKontrol } from "./kardes.js";
import { konumlariDuzelt, kusatmaSuresi } from "./savas.js";
import { DIVAN, divanArtisi, kararBedeli, eylemAyni, eylemMetni, eylemUygulaIc, gecerliEylemler, kalanEp, orduHakki, orduTavani } from "./eylemler.js";
import { bekleyenleriAyikla, dunyaTakvimi, gunIsleIc, kararUygulaIc, turBasi, turSonu, yzOyna } from "./tur.js";
import { acilisOlaylari } from "./kartlar.js";
import { gelirDokumu, giderDokumu, ucretliSayisi } from "./ekonomi.js";
import { tertipIletisi, casusRaporu as casusOzeti } from "./tertip.js";
import { sozTutIc, sozVerIc } from "./soz.js";
import { anlatiSayIc, anlatiYazIc } from "./anlati.js";

export { MESRUIYET, MESRUIYET_ADI, SEHZADELER, ETIKETLER, BECERILER, BECERI_ADI, AKTOR_TURLERI, AKTOR_TUR_ADI, TEMALAR, KOSUL_ANAHTARLARI, ETKI_ANAHTARLARI, KARAR_SINIFLARI, KURGU_KAYNAK, veriHazirla, veriDenetle } from "./veri.js";
export { TUR_SAYISI, MEVSIMLER, BASLANGIC_YILI, turBilgisi, turAdi, tarihtenTura } from "./takvim.js";
export { OYUN_KIMLIGI, DURUM_SURUMU, MODLAR, AKIS, klon, yasayanlar, serbestler, bolgeleri, beyPayi, hamGelir, insanGucu, gucPuani, gucPayi, servetPayi, mesruiyetOrtalamasi, taraftarlar, makamSahibi, makamBecerisi, ahitBul, kusatmasi, icerde, ittifakli, siyasetCarpani, musaYolda, ilGeliri, ilVerimi } from "./durum.js";
export { ESIK, sadakatDokumu, sadakatHedefi, erisir, bogazAcik, gemiDostu } from "./sadakat.js";
export { ILK_YIL_AMANI, KAN_BEDELI, FETVA_ESIGI, MERHAMET, TARIHI_FAIL, TARIHI_OLAY, VARIS, varisAdayi, sehzadeAdi, fetvaEsigi, olumEtiketi, iddiaciSuruyor, esirOngorusu } from "./kardes.js";
export { EN_AZ_SEFER_ASKERI, DURUSLAR, DURUS_ADI, AHIT_BOZMA, muharebeGucu, garnizonGucu, seferHedefleri, intikalHedefleri, intikalYollari, orduEmriPayi, INTIKAL_MENZILI, seferTahmini, yurtCarpani, tehditler, teslimOlacaklar, himayeMerkezi, kaleArdinda, HIMAYE, SEFER_MENZILI } from "./savas.js";
export { tertipTanimi, tertipBeklemesi, casusVar, casusRaporu, tertipHizi, kesifOlasiligi, tertipBasariOlasiligi, tertipSecenekleri, tertipMetni, tertipIletisi, sucOrtaklari } from "./tertip.js";
export { NIYET, SEFER_ONGORU, kardesNiyeti, seferOngorusu } from "./ongoru.js";
export { AHIT_SURESI, AHIT_ADI, AHIT_KURALI, ahitDegerlendir, ahitleri, ittifakOrtagi, ahitCikariBitti } from "./ahit.js";
export { DIVAN, divanArtisi, KACIS, MALIYET, SALMA_CARPANI, kararBedeli, beklemeKalan, divanYeter, eylemMetni, eylemAyni, eylemBedeli, kalanEp, orduHakki, orduHarcanan, orduTavani, askerKotasi, REHINE_TARAFTARI, TARAFTAR_BOLUGU, CAGRI, cagriBeyleri } from "./eylemler.js";
export { EKONOMI, UCRETLI, gelirDokumu, giderDokumu, dengeDestegi, ucretliSayisi, ucretliBedeli } from "./ekonomi.js";
export { KART_OLASILIGI, TEKRAR_ARASI, uygunKartlar, kartSecenekleri, olayUygun } from "./kartlar.js";
export { ETKEN_ALANLARI, OLAY, etkenCarpani, etkenEkle, etkenleri, etkenToplami, gunlukOlasilik, toplamOlasilik, olayOlasiligi, olayTavani, olayTohumu } from "./olay.js";
import { etkenleri as etkenListesi } from "./olay.js";
export { HEDEF, etkinHedef, hedefDurumu, hedefIlerlemesi } from "./hedef.js";
export { ROZETLER, rozetHesapla } from "./veri.js";
export { ilDurumu } from "./il.js";
export { OYUN_SONU, anaHedefDurumu, cokusDurumu, sabitOlumTakvimi } from "./oyunsonu.js";
export { donemSonu } from "./donem.js";
export { AILE, YAS_SIRASI, BAG_ADI, haneUyeleri, rehineleri, rehineAdaylari, rehineGeriVerir, uyeTanimi, verasetDurumu, evli, DOGUM, COCUK_ADLARI, dogumlar, dogumAraligi, sehzadeYasi } from "./aile.js";
import { verasetDurumu as verasetOzeti } from "./aile.js";
import { MESRUIYET as D_MESRUIYET } from "./veri.js";
export { HARAC, ELCI_KISA, haracVerebilir, haracTutari, haracAlan, haracIstenebilir, haracGeliri, haraclariDenetle } from "./diplomasi.js";
export { HIZIP, TAVIR_ADI, hizipTavri, hizipDurumu, acikTalepler, talepOlasiligi, talepKarsilar } from "./hizip.js";
import { hizipDurumu as hizipOzeti } from "./hizip.js";
export { DUNYA_OLAYLARI, AHIT_RET_KINI, AY_PAYI } from "./tur.js";
export { KUSATMA_MEVSIM_GUNU, YURUYUS, YIPRANMA, kusatmaSuresi, yuruyusSuresi, yuruyusYipranmasi } from "./savas.js";
export { KOL, kolAskeri, kolToplami, tumAsker, ulkeBuyuklugu, ilOlcegi } from "./durum.js";
export { kosulSaglar, enGucluRakip } from "./kosul.js";
export { KIN_ESIGI, divanPuani, siyasetPuanlari } from "./rakip.js";
export { DIS_GUC, disGucOrdusu, disGucHamleleri, disGucTehditleri, ilFetihTehdidi, ilinEskiSahibi } from "./disguc.js";
export { tarihiAn, tarihtenSapma, tarihiSonuc, tarihNotu, kisiNotu } from "./tarih.js";
export { KAYIT_ANAHTARI, YUVA_SAYISI, durumSorunlari, kayitMetni, kayittanYukle, yuvayaKaydet, yuvadanYukle, yuvaBilgileri, yuvayiSil } from "./kayit.js";
export { iHali, eHali, inHali } from "./dil.js";
export { SOZ, SOZ_TURLERI, sozGuveni, sozEngeli, sozEngeliIletisi, sozSecenekleri, sozMetni, sozIletisi, sozDefteri, acikSozler } from "./soz.js";
export {
  ANLATI, ANLATI_DILLERI, ANLATI_TURLERI, SEMALAR, SES_KODLARI, anlatiHakki, sesIstegi, yilIstegi, kapanisIstegi, sapmaIstegi, sozIstegi, anlatiDogrula, anlatiSablonu, metinSorunlari,
  sozEsle, sozCoz, istemKur, istekSorunlari, jsonAyikla, oyuncuMetniTemizle, bitenYillar, vakayiname, vakayinameMetni,
  ucuncuKisi, metniDuzle, semaSorunlari,
} from "./anlati.js";

/** Yeni oyun. Aynı (şehzade, mod, zorluk, tohum) her zaman aynı oyunu başlatır. */
export function yeniOyun(veri, ayar = {}) {
  const durum = D.yeniOyun(veri, ayar);
  sadakatBaslat(durum, veri);
  dunyaTakvimi(durum, veri);
  turBasi(durum, veri);
  acilisOlaylari(durum, veri);
  return durum;
}

/** Oyuncunun o an yapabileceği eylemler; her biri okunur metni ve sınıfıyla (ordu / divan / serbest). */
export function eylemler(durum, veri) {
  if (durum.sonuc || durum.bekleyen.length) return [];
  return gecerliEylemler(durum, veri, durum.oyuncu).map((e) => ({ ...e, sinif: veri.karar[e.tip].sinif, ad: veri.karar[e.tip].ad, divanGucu: kararBedeli(veri, e.tip, e, durum, durum.oyuncu), metin: eylemMetni(durum, veri, e) }));
}

// Journal entries are historical snapshots. The engine only appends records,
// as in the day worker. Keep the array and every mutable field independent.
// The placeholder preserves the position of gunluk in serialized saves.
function adimKopyasi(durum) {
  const yeni = D.klon({ ...durum, gunluk: null });
  yeni.gunluk = durum.gunluk.slice();
  return yeni;
}

function eylemiAyikla(eylem) {
  const { sinif: _s, ad: _a, metin: _m, divanGucu: _d, ...cekirdek } = eylem ?? {};
  return cekirdek;
}

/** Oyuncunun eylemini uygular. Geçersiz eylemde durum aynen döner ve sonuc.tamam false olur. */
export function oyna(durum, veri, eylem) {
  if (durum.sonuc) return { durum, sonuc: red("h.oyunBitti") };
  if (durum.bekleyen.length) return { durum, sonuc: red("h.bekleyenKarar") };
  const yeni = adimKopyasi(durum);
  const sonuc = eylemUygulaIc(yeni, veri, yeni.oyuncu, eylemiAyikla(eylem));
  if (!sonuc.tamam) return { durum, sonuc };
  konumlariDuzelt(yeni, veri);
  sonucKontrol(yeni, veri);
  bekleyenleriAyikla(yeni, veri);
  return { durum: yeni, sonuc };
}

/** Bekleyen karara (olay kartı, esir kardeş, ahit teklifi) yanıt verir. */
export function kararVer(durum, veri, secim) {
  if (durum.sonuc) return { durum, sonuc: red("h.oyunBitti") };
  const yeni = adimKopyasi(durum);
  const sonuc = kararUygulaIc(yeni, veri, secim);
  return sonuc.tamam ? { durum: yeni, sonuc } : { durum, sonuc };
}

/** Oyuncu bir kişiye yapılandırılmış söz verir (tür, hedef, değer). Yalnız `sozSecenekleri` listesindeki sözler geçerlidir. */
export function sozVer(durum, veri, aktorId, soz) {
  const yeni = adimKopyasi(durum);
  const sonuc = sozVerIc(yeni, veri, aktorId, soz);
  return sonuc.tamam ? { durum: yeni, sonuc } : { durum, sonuc };
}

/** Yapay zekâya bir çağrı yapılacağını sayaca işler. Hak yoksa durum aynen döner ve `tamam` false olur. */
export function anlatiSay(durum) {
  const yeni = adimKopyasi(durum);
  return anlatiSayIc(yeni) ? { durum: yeni, tamam: true } : { durum, tamam: false };
}

/** Denetimden geçmiş anlatı metnini (yıl bölümü, kapanış, sapma) oyun durumuna yazar. Oyun kurallarına dokunmaz. */
export function anlatiYaz(durum, alan, deger, kaynak) {
  const yeni = adimKopyasi(durum);
  anlatiYazIc(yeni, alan, deger, kaynak);
  return yeni;
}

/** Oyuncu verdiği akçe sözünü yerine getirir. */
export function sozTut(durum, veri, id) {
  const yeni = adimKopyasi(durum);
  const sonuc = sozTutIc(yeni, veri, id);
  return sonuc.tamam ? { durum: yeni, sonuc } : { durum, sonuc };
}

/**
 * Mevsimi bitirir: kalan günler tek tek işlenir, mevsim kapanır (rakipler oynar, dünya döner), yeni mevsim başlar.
 * Mevsimin ortasında oyuncunun kararını isteyen bir olay çıkarsa (ör. kuşattığı kale düştü, kardeşi esir alındı)
 * o gün durur: `sonuc.mevsimBitti` false döner, karar verilince yeniden çağrılır.
 */
export function turuBitir(durum, veri) {
  if (durum.sonuc) return { durum, sonuc: red("h.oyunBitti") };
  if (durum.bekleyen.length) return { durum, sonuc: red("h.bekleyenKarar") };
  const yeni = adimKopyasi(durum);
  turSonu(yeni, veri, { kararBekle: true });
  return { durum: yeni, sonuc: { tamam: true, mevsimBitti: yeni.tur !== durum.tur || Boolean(yeni.sonuc) } };
}

/** Tek bir gün ilerletir (Zaman Çarkı bunu çağırır). Günün ritmine göre kuşatma, ay başı ya da mevsim kapanışı işlenir. */
export function gunuIlerlet(durum, veri) {
  if (durum.sonuc) return { durum, sonuc: red("h.oyunBitti") };
  if (durum.bekleyen.length) return { durum, sonuc: red("h.bekleyenKarar") };
  const yeni = adimKopyasi(durum);
  gunIsleIc(yeni, veri);
  return { durum: yeni, sonuc: { tamam: true, mevsimBitti: yeni.tur !== durum.tur || Boolean(yeni.sonuc) } };
}

/** Oyuncunun şehzadesini de kurallarla oynatıp bir mevsim ilerletir (durumu DEĞİŞTİRİR; iç kullanım ve hız için). */
export function botAdimiIc(durum, veri) {
  if (durum.sonuc) return durum;
  yzOyna(durum, veri, durum.oyuncu, { oyuncuBotu: true });
  konumlariDuzelt(durum, veri);
  // `botOyuncu`: oyuncunun şehzadesini oynatan botun ardıl ordu emirleri (tur.js: RAKIP_ARDIL) için ayarı.
  if (!sonucKontrol(durum, veri)) turSonu(durum, veri, { botOyuncu: { oyuncuBotu: true } });
  return durum;
}

/** Saf sürüm: bir mevsimi bot oynar, yeni durumu döndürür. */
export function botAdimi(durum, veri) {
  return botAdimiIc(adimKopyasi(durum), veri);
}

/** Baştan sona bot oyunu: denge testleri ve terminaldeki --bot kipi bunu kullanır. */
export function botOyunu(veri, ayar = {}) {
  const durum = yeniOyun(veri, ayar);
  let guvenlik = 0;
  while (!durum.sonuc && guvenlik++ < veri.sabit.turSayisi + 2) botAdimiIc(durum, veri);
  return durum;
}

/**
 * GÖZLEMCİ KİPİ: dört şehzadeyi de rakip yapay zekâsı oynatır; oyun tek kardeş kalınca ya da süre dolunca biter.
 * `sehzade` yalnız koltuğu belirler (kartlar ve dünya olaylarındaki oyuncu kuralları o koltuğa işler); zorluk hep olağandır.
 * Koltuk etkisini ortalamak için ölçüm betiği koltuğu dört şehzade arasında döndürür.
 */
export function gozlemciOyunu(veri, ayar = {}) {
  const durum = yeniOyun(veri, { sehzade: veri.sehzadeSirasi[0], ...ayar, zorluk: "sehzade", gozlemci: true });
  let guvenlik = 0;
  while (!durum.sonuc && guvenlik++ < veri.sabit.turSayisi + 2) {
    yzOyna(durum, veri, durum.oyuncu, {});
    konumlariDuzelt(durum, veri);
    if (!sonucKontrol(durum, veri)) turSonu(durum, veri, { botOyuncu: {} });
  }
  return durum;
}

/** Arayüz ve terminal için özet: takvim, oyuncunun eli, şehzadelerin görünen hâli. Rakiplerin tertipleri gizlidir. */
export function ozet(durum, veri) {
  const sira = Math.min(durum.tur, veri.sabit.turSayisi - 1);
  const b = turBilgisi(sira);
  const sehzadeler = {};
  for (const p of veri.sehzadeSirasi) {
    const s = durum.sehzadeler[p];
    const tanim = veri.sehzade[p];
    sehzadeler[p] = {
      id: p,
      // Koltuğu varis devraldıysa (kardes.js) ad onundur; babanın adı `varis.baba`da durur.
      ad: s.varis?.ad ?? tanim.ad,
      ...(s.varis ? { varis: { ad: s.varis.ad, baba: s.varis.baba, tur: s.varis.tur } } : {}),
      renk: tanim.renk,
      hayatta: s.hayatta,
      durum: s.durum,
      konum: s.konum,
      saray: s.saray,
      tutan: s.tutan,
      emanet: s.emanet,
      akce: Math.floor(s.akce),
      asker: Math.round(s.asker),
      ucretli: ucretliSayisi(s),
      ucretliBitis: ucretliSayisi(s) ? s.ucretliBitis : null,
      orduTavani: s.hayatta ? orduTavani(durum, veri, p) : 0,
      mesruiyet: { ...s.mesruiyet },
      kan: s.kan,
      ilan: s.ilan,
      tabi: s.tabi,
      bezginlik: s.bezginlik,
      iller: D.bolgeleri(durum, p),
      gelir: gelirDokumu(durum, veri, p).toplam,
      gider: giderDokumu(durum, veri, p).toplam,
      gucPayi: Math.round(D.gucPayi(durum, veri, p) * 100),
      siyasetler: [...s.siyasetler],
      makamlar: { ...s.makamlar },
      taraftar: D.taraftarlar(durum, p),
      olum: s.olum,
    };
  }
  const oyuncu = durum.oyuncu;
  return {
    tur: durum.tur,
    gun: durum.gun,
    turNo: sira + 1,
    turSayisi: veri.sabit.turSayisi,
    zaman: turAdi(sira),
    yil: b.yil,
    mevsim: b.mevsim,
    mod: durum.mod,
    zorluk: durum.zorluk,
    oyuncu,
    ep: durum.sonuc ? 0 : kalanEp(durum, veri, oyuncu),
    epToplam: DIVAN.tavan,
    divan: durum.sehzadeler[oyuncu].divan,
    divanArtisi: divanArtisi(durum, veri, oyuncu),
    orduHakki: !durum.sonuc && orduHakki(durum, oyuncu),
    bekleyen: durum.bekleyen.length,
    sonuc: durum.sonuc,
    sehzadeler,
    kusatmalar: Object.entries(durum.kusatmalar).map(([bolge, k]) => ({ bolge, kim: k.kim, ilerleme: k.ilerleme, gereken: kusatmaSuresi(durum.bolgeler[bolge].kale), icerde: k.icerde })),
    ahitler: durum.ahitler.map((x) => ({ ...x })),
    tertipler: durum.tertipler.filter((t) => t.kim === oyuncu).map((t) => ({ ...t, ...tertipIletisi(veri, t), hazir: t.guc >= 100 })),
    bayraklar: { ...durum.bayraklar },
    // Oyuncunun yürürlükteki etkenleri: ad, açıklama, etki alanları ve kalan gün (null: kalıcı).
    hizipler: hizipOzeti(durum, veri, oyuncu),
    aile: verasetOzeti(durum, veri, oyuncu),
    casusRaporu: casusOzeti(durum, veri, oyuncu),
    // Meşruiyet dökümü: her çubuk için kayıtlı değişimler (en yenisi başta), neden ve mevsimiyle.
    mesruiyetDokumu: Object.fromEntries(
      D_MESRUIYET.map((m) => [
        m,
        durum.sehzadeler[oyuncu].degisim
          .filter((x) => x.m === m)
          .toReversed()
          .map((x) => ({ neden: x.neden, nm: x.nm ?? null, n: x.n, zaman: turAdi(Math.min(43, x.t)) })),
      ]),
    ),
    etkenler: etkenListesi(durum, oyuncu).map((e) => ({ id: e.id, ad: veri.etken[e.id].ad, aciklama: veri.etken[e.id].aciklama, etki: { ...veri.etken[e.id].etki }, kaynak: e.kaynak, kalan: e.bitis === null ? null : Math.max(0, e.bitis - durum.gun) })),
  };
}

/** Oyuncunun eylem listesinde verilen eylemin tam karşılığını bulur (arayüz düğmeleri için). */
export function eylemBul(durum, veri, eylem) {
  const cekirdek = eylemiAyikla(eylem);
  return eylemler(durum, veri).find((e) => eylemAyni(eylemiAyikla(e), cekirdek)) ?? null;
}
