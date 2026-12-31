/**
 * Gün tabanlı oyun takvimi (motor sürüm 3 çekirdeği).
 *
 * Oyun günü, 1 Ağustos 1402'den itibaren sayılan tam sayıdır (0 = 1 Ağustos 1402).
 * Takvim, kaynakların kullandığı Jülyen takvimidir: dört yılda bir artık yıl, istisnasız.
 * Oyun 31 Aralık 1413'te biter: 4.171 gün. Çamurlu (5 Temmuz 1413) 3.991 numaralı gündür.
 *
 * Bu dosya saftır: durum tutmaz, rastgelelik ve saat kullanmaz.
 */

export const BASLANGIC = Object.freeze({ yil: 1402, ay: 8, gun: 1 });
export const BITIS = Object.freeze({ yil: 1413, ay: 12, gun: 31 });

export const AY_ADLARI = Object.freeze([
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
]);
export const HAFTA_GUNLERI = Object.freeze([
  "Pazar",
  "Pazartesi",
  "Salı",
  "Çarşamba",
  "Perşembe",
  "Cuma",
  "Cumartesi",
]);
/** Mevsim sırası oyunun açılışına göredir: oyun yazın son ayında başlar. */
export const MEVSIMLER = Object.freeze(["kis", "ilkbahar", "yaz", "guz"]);
export const MEVSIM_ADLARI = Object.freeze({
  kis: "Kış",
  ilkbahar: "İlkbahar",
  yaz: "Yaz",
  guz: "Güz",
});

const AY_GUNLERI = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function artikYil(yil) {
  return yil % 4 === 0;
}

export function aydakiGunSayisi(yil, ay) {
  return ay === 2 && artikYil(yil) ? 29 : AY_GUNLERI[ay - 1];
}

/** Jülyen takvimindeki bir tarihin Jülyen gün numarası (tam sayı). */
function julyenGunNo(yil, ay, gun) {
  const a = Math.floor((14 - ay) / 12);
  const y = yil + 4800 - a;
  const m = ay + 12 * a - 3;
  return gun + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;
}

const BASLANGIC_JGN = julyenGunNo(BASLANGIC.yil, BASLANGIC.ay, BASLANGIC.gun);

function gecerliTarih(yil, ay, gun) {
  return (
    Number.isInteger(yil) &&
    Number.isInteger(ay) &&
    Number.isInteger(gun) &&
    ay >= 1 &&
    ay <= 12 &&
    gun >= 1 &&
    gun <= aydakiGunSayisi(yil, ay)
  );
}

/** Tarihten oyun gününe. Geçersiz tarih hata fırlatır; oyun aralığının dışı da hesaplanır. */
export function tarihtenGune(yil, ay, gun) {
  if (!gecerliTarih(yil, ay, gun)) throw new RangeError(`Geçersiz tarih: ${yil}-${ay}-${gun}`);
  return julyenGunNo(yil, ay, gun) - BASLANGIC_JGN;
}

export const SON_GUN = tarihtenGune(BITIS.yil, BITIS.ay, BITIS.gun);
export const GUN_SAYISI = SON_GUN + 1;

/** Oyun gününden tarihe: { yil, ay, gun }. */
export function gundenTarihe(gunNo) {
  if (!Number.isInteger(gunNo)) throw new RangeError(`Gün tam sayı olmalı: ${gunNo}`);
  const j = gunNo + BASLANGIC_JGN;
  const c = j + 32082;
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    yil: d - 4800 + Math.floor(m / 10),
    ay: m + 3 - 12 * Math.floor(m / 10),
    gun: e - Math.floor((153 * m + 2) / 5) + 1,
  };
}

// A small bounded cache for the same historical date windows tested each day.
// Start and end dates use different defaults for omitted months and days.
const tarihOnbellegi = [new Map(), new Map()];

/**
 * "1403-03-09", "1403-03" ya da "1403" biçimindeki metni oyun gününe çevirir.
 * Eksik parça için dönemin ilk günü alınır; `son: true` ise son günü.
 */
export function metindenGune(metin, { son = false } = {}) {
  const tablo = tarihOnbellegi[son ? 1 : 0];
  const anahtar = String(metin).trim();
  const eski = tablo.get(anahtar);
  if (eski !== undefined) return eski;
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(anahtar);
  if (!m) throw new RangeError(`Tarih metni okunamadı: ${metin}`);
  const yil = Number(m[1]);
  const ay = m[2] ? Number(m[2]) : son ? 12 : 1;
  const gun = m[3] ? Number(m[3]) : son ? aydakiGunSayisi(yil, ay) : 1;
  const sonuc = tarihtenGune(yil, ay, gun);
  if (tablo.size >= 512) tablo.clear();
  tablo.set(anahtar, sonuc);
  return sonuc;
}

/** Haftanın günü: 0 = Pazar ... 6 = Cumartesi. */
export function haftaninGunu(gunNo) {
  return (((gunNo + BASLANGIC_JGN + 1) % 7) + 7) % 7;
}

/** Ayın mevsimi. Kış Aralık'ta başlar. */
export function ayinMevsimi(ay) {
  if (ay === 12 || ay <= 2) return "kis";
  if (ay <= 5) return "ilkbahar";
  if (ay <= 8) return "yaz";
  return "guz";
}

export function gununMevsimi(gunNo) {
  return ayinMevsimi(gundenTarihe(gunNo).ay);
}

/**
 * Günün takvim ritmi. Motor bunu, o gün hangi kapanışların çalışacağına karar vermek için kullanır.
 * Oyunun ilk günü (ayın 1'i) kapanış sayılmaz: geride kapanacak bir ay yoktur.
 */
export function gunRitmi(gunNo) {
  const t = gundenTarihe(gunNo);
  const ayBasi = t.gun === 1 && gunNo > 0;
  return {
    ayBasi,
    mevsimBasi: ayBasi && (t.ay === 3 || t.ay === 6 || t.ay === 9 || t.ay === 12),
    yilBasi: ayBasi && t.ay === 1,
  };
}

/** İçinde bulunulan ayın son günü (oyun günü olarak). */
export function aySonu(gunNo) {
  const t = gundenTarihe(gunNo);
  return gunNo + (aydakiGunSayisi(t.yil, t.ay) - t.gun);
}

/** İçinde bulunulan mevsimin son günü (Şubat, Mayıs, Ağustos ya da Kasım'ın son günü). */
export function mevsimSonu(gunNo) {
  let g = aySonu(gunNo);
  while (g < SON_GUN + 400) {
    const ay = gundenTarihe(g).ay;
    if (ay === 2 || ay === 5 || ay === 8 || ay === 11) return g;
    g = aySonu(g + 1);
  }
  return g;
}

/** Oyunun kaçıncı saltanat yılı (1 Ağustos'tan 31 Temmuz'a), 1 tabanlı. */
export function saltanatYili(gunNo) {
  const t = gundenTarihe(gunNo);
  return t.yil - BASLANGIC.yil + (t.ay >= BASLANGIC.ay ? 1 : 0);
}

/** Arayüz için hazır bilgi. Metin üretimi dil katmanına aittir; buradaki adlar Türkçe varsayılandır. */
export function gunBilgisi(gunNo) {
  const t = gundenTarihe(gunNo);
  const mevsim = ayinMevsimi(t.ay);
  return {
    gunNo,
    ...t,
    haftaGunu: haftaninGunu(gunNo),
    mevsim,
    saltanatYili: saltanatYili(gunNo),
    kalanGun: Math.max(0, SON_GUN - gunNo),
    oyunIcinde: gunNo >= 0 && gunNo <= SON_GUN,
    ad: `${t.gun} ${AY_ADLARI[t.ay - 1]} ${t.yil}`,
    mevsimAdi: MEVSIM_ADLARI[mevsim],
  };
}
