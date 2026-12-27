// A tea garden in tiers above the water, with the tower on its rock in front of every chair.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "usk.mulk", ad: "Salacak’ta Mehtap", kisa: "çay bahçesi", x: 26.4, y: 20.5, yer: "usk.mulk", fiyat: 460000, gelir: 1950,
  aylar: [0.5, 0.55, 0.75, 1, 1.25, 1.4, 1.45, 1.45, 1.25, 1, 0.75, 0.65], bakan: "usk.murat",
  satilik: [
    "Kırk masa, seksen minder, bir kule. Kule fiyata dâhil değilmiş, Murat Bey yine de eliyle gösterdi.",
    "Ocak sönük, minderler üst üste. En üsttekinin üstünde bir kedi oturuyor, o da satılık değil.",
    "Kâğıtta “Manzarası bakidir” yazıyor. Altına biri kurşun kalemle “sis hariç” diye eklemiş.",
  ],
  tamir: [
    { ad: "Basamakları ve korkuluğu onar", tl: 24000, gun: 9, oldu: "Basamaklar bitti. Artık herkes kuleye bakarken yürüyebiliyor. Eskiden ikisinden biri seçiliyordu." },
    { ad: "Ocağı ve semaverleri yenile", tl: 28000, gun: 7, oldu: "Üç semaver birden kaynadı. Sesine karşı kıyıdan vapur cevap verdi, tanıdık sandı herhâlde." },
    { ad: "Minderleri ve fenerleri döşe", tl: 46000, gun: 10, oldu: "Fenerler yandı, minderler doldu. Kırk masadan kırkı da kendini en iyi yerde sanıyor." },
  ],
  hafta: [
    "Dolunay vardı. Kimse kalkmadı. Son çaylar sabah ezanına yetişti.",
    "Kırk masanın kırkı kuleyi çekti. Kule bir ara gözünü kırptı, elektrik gitmiş.",
    "Bir çift barıştı, bir çift ayrıldı. İkisi de aynı masada, iki saat arayla. Masayı sildik.",
  ],
  dertler: [
    { id: "lodos", soz: "Lodos üç minderi aldı. Biri kuleye doğru gidiyor, belki geri getirirler.", care: "Minderleri bağlat, eksiği al", tl: 520, mevsim: "kis", oldu: "Minderler bağlandı. Kuledeki minder de duruyormuş, görevli oturuyor.", boyle: "Müşteri taşa oturdu, çayını ayakta içti. Çay da taşa oturdu." },
    { id: "cekirdek", soz: "Çekirdek kabuğu diz boyu. Süpürgeci dün kabukların içinde bir şemsiye buldu.", care: "Her masaya kabuk kutusu al", tl: 380, mevsim: "yaz", oldu: "Kutular kondu. Müşteri kabuğu kutuya, kutuyu denize atmak istedi. Konuştuk, vazgeçti.", boyle: "Basamaklar çıtır çıtır. Gelen “Ses düzeni mi bu?” diye sordu." },
    { id: "yer", soz: "En öndeki masaya beş kişi aynı anda “Ben geldim,” demiş. Masa dört kişilik.", care: "Sıra defteri tut, masaları numarala", tl: 260, oldu: "Defter tutuldu. Bir numara için üç yıl sonrasına isim yazdırdılar, nikâh varmış.", boyle: "İki aile küstü. İkisi de yandaki bahçeye gitti, orada yan yana oturmuşlar." },
    { id: "gozluk", soz: "Paralı dürbün bozuldu. Kule yerine altıncı kattaki mutfağı gösteriyor. Sıra yine uzun.", care: "Dürbünü onart", tl: 640, oldu: "Dürbün düzeldi, kule yerinde. Mutfaktaki kadın el salladı, perdeyi çekti.", boyle: "Altıncı kat aşağı indi. Çay ısmarladık, çayı mutfağından görmek istedi." },
  ],
  isler: [
    { id: "kule", ad: "Basamakta oturup kuleye bak", dk: 20, etki: "m5", olur: ["Kule yandı, söndü, yine yandı. Sana değil biliyorsun. Yine de başını salladın.", "Bir vapur kulenin önünden geçti. Bir an kule yoktu. Döndü, kimseye söylemedin."] },
    { id: "cay", ad: "Tepsiyi al, çay dağıt", dk: 40, enerji: 8, saat: [hm(14), hm(24)], zar: ["beden", 5], etki: "m4 be1 ka1 i1", olmazEtki: "m-1 be1",
      olur: ["On iki bardak, kırk basamak, sıfır damla. Yaşlı bir adam alkışladı, çayı da bitmemişti.", "“Kim söyledi bunu?” demedin hiç. Her bardak sahibine gitti, sahibi de şaşırdı."],
      olmaz: ["Bir basamak eksikmiş. Çay basamağı doldurdu. “Buyurun,” dedin, kedi buyurdu."] },
    { id: "mehtap", ad: "Mehtabı bekle", dk: 45, enerji: 3, saat: [hm(20), hm(24)], etki: "m5 zi1", olur: ["Ay denize bir yol serdi. Ucu kuleye çıkıyordu. Kimse yürümedi, herkes baktı.", "Bulut çekilmedi. Kırk masa birlikte bekledi. Ay gelmedi, kimse de gitmedi."] },
  ],
  veda: "Son bardağı yerine koydun, kuleye baktın. {tl} yattı. Murat Bey bir minder verdi: “Taş olmasın gittiğin yer.”",
};
