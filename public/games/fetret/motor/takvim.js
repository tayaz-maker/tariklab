/**
 * Oyun takvimi. Oyun Ankara Savaşı'nın (Temmuz 1402) ertesinde, Güz 1402'de başlar ve
 * Çamurlu'nun yaşandığı Yaz 1413'te biter: 11 yıl x 4 mevsim = 44 tur.
 * Kış, Aralık'ta başlar ve ertesi yılın adıyla anılır (Aralık 1406 -> Kış 1407).
 */
export const TUR_SAYISI = 44;
export const MEVSIMLER = ["Güz", "Kış", "İlkbahar", "Yaz"];
export const BASLANGIC_YILI = 1402;

/** i: 0 tabanlı tur sırası (0..43). */
export function turBilgisi(i) {
  const mevsimNo = ((i % 4) + 4) % 4;
  return {
    sira: i,
    tur: i + 1,
    mevsimNo,
    mevsim: MEVSIMLER[mevsimNo],
    yil: BASLANGIC_YILI + Math.floor((i + 3) / 4),
    saltanatYili: Math.floor(i / 4) + 1,
    yilSonu: mevsimNo === 3,
  };
}

export function turAdi(i) {
  const b = turBilgisi(i);
  return `${b.mevsim} ${b.yil}`;
}

/**
 * {yil, ay} tarihini tur sırasına çevirir. Oyun başlangıcından önceki tarihler eksi değer verir.
 * Ay yoksa null döner: mevsimi bilinmeyen bir olay bir tura zorla yerleştirilmez.
 */
export function tarihtenTura(tarih) {
  if (!tarih || !Number.isInteger(tarih.yil) || !Number.isInteger(tarih.ay)) return null;
  const { yil, ay } = tarih;
  if (ay < 1 || ay > 12) return null;
  if (ay >= 9 && ay <= 11) return 4 * (yil - BASLANGIC_YILI);
  if (ay === 12) return 4 * (yil - BASLANGIC_YILI) + 1;
  if (ay <= 2) return 4 * (yil - BASLANGIC_YILI - 1) + 1;
  if (ay <= 5) return 4 * (yil - BASLANGIC_YILI - 1) + 2;
  return 4 * (yil - BASLANGIC_YILI - 1) + 3;
}
