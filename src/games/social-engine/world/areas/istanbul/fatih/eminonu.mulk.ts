// A dolap in the covered bazaar: a shop as wide as two arms, with a door inlaid in mother-of-pearl.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "emn.mulk", ad: "Kapalıçarşı’da Sedefli Dolap", kisa: "çarşı dolabı", x: 2.5, y: 19.5, yer: "emn.mulk", fiyat: 520000, gelir: 2150,
  aylar: [0.8, 0.85, 0.95, 1.05, 1.1, 1.05, 1.05, 1.15, 1.1, 1.05, 0.9, 0.95], bakan: "emn.saim",
  satilik: [
    "Çarşının dar bir dükkânı. İki kolunu açınca iki duvarına değiyorsun. Satıcı “Geniş,” dedi, kollarını biraz indirdi.",
    "Kapağı sedefli, içi boş. Saim Amca kapağı okşadı: “Dedemin zamanında buna dolap denirdi. Kira da dolap kadardı.”",
    "Kâğıtta metrekare yazmıyor. Sordun, komşu esnaf hep birlikte tavana baktı.",
  ],
  tamir: [
    { ad: "Sedef kapağı ve rafları onar", tl: 26000, gun: 9, oldu: "Kapak onarıldı. Usta eksik üç sedefi buldu, ikisi dükkândan, biri komşunun tavlasından çıktı." },
    { ad: "Işığı ve kasayı düz", tl: 32000, gun: 7, oldu: "Işık bağlandı. Dükkân iki kat büyük görünüyor. Vergi dairesi görmeden biraz kısalım." },
    { ad: "Malı doldur, tabelayı as", tl: 58000, gun: 10, oldu: "Raflar doldu. Adım atacak yer yok. Çarşıda buna “tamam” denir." },
  ],
  hafta: [
    "Bir yüzük için üç gün pazarlık edildi. Dördüncü gün alan da satan da birbirine hediye getirdi.",
    "Turist bir kafile girdi. Dükkâna üçü sığdı, kalanı kapıdan alkışladı.",
    "Komşu dükkân müşterisini sana yolladı, sen de onunkini ona. İkisi de aynı müşteriymiş.",
  ],
  dertler: [
    { id: "dam", soz: "Çarşının damından su sızıyor. Altı yüz yıllık damla, tam terazinin üstüne.", care: "Kurşun ustası çağır", tl: 1100, oldu: "Kurşuncu dama çıktı, bir saat kaldı. Manzara güzelmiş, faturaya onu da yazmış.", boyle: "Rafın birini kaldırdık. Müşteri damlayı süs sanıp fiyatını soruyor." },
    { id: "komsu", soz: "Karşı dükkân tezgâhını iki karış çıkardı. Müşteri bize yan yan giriyor.", care: "Çarşı ağasına danış", tl: 420, oldu: "Çay içildi, tezgâh bir karış geri gitti. Öbür karış hatır için orada kaldı.", boyle: "O iki karış dört oldu. Biz de çıkardık. Sokak kapandı, herkes damdan geçiyor." },
    { id: "sahte", soz: "Bir müşteri geri geldi. “Antika,” demişim, altında dünün gazetesi varmış.", care: "Malını geri al, gönlünü al", tl: 560, oldu: "Malı geri aldın, yanına bir nazarlık koydun. Adam giderken bir şey daha satın aldı.", boyle: "Adam üç kapıya da anlatmış. Bu hafta kapağı açtım, kapattım." },
  ],
  isler: [
    { id: "otur", ad: "Taburede otur, geçeni seyret", dk: 20, etki: "m4 zi1", olur: ["Aynı aile dördüncü kez geçti. Baba artık yolu bildiğini söylemiyor.", "Bir çırak tepsiyle kalabalığın içinden aktı. Tek damla dökmedi. Alkışlayacaktın, alışkın."] },
    { id: "sat", ad: "Tezgâhın arkasına geç", dk: 40, enerji: 6, saat: [hm(9), hm(19)], zar: ["karizma", 5], etki: "m4 ka2 i1", olmazEtki: "m-1 ka1",
      olur: ["“Son fiyatın ne?” dedi. “Sizin için mi, sizin gibi biri için mi?” Güldü, aldı.", "Üç dilde “buyurun” dedin. Dördüncüsünde bir öksürük çıktı, onu da anladılar."],
      olmaz: ["Pazarlığa sen başladın, sen bitirdin. Adam yalnız izledi, teşekkür etti, gitti."] },
    { id: "ovala", ad: "Sedefi parlat", dk: 25, enerji: 5, etki: "m3 v1 be1", olur: ["Bezi gezdirdikçe kapakta bir bahçe çıktı ortaya. Yüz yıldır oradaymış, tozun arkasında.", "Kapağa kendini gördün. Sedefler yüzünü on iki parçaya böldü, hepsi memnundu."] },
  ],
  veda: "Kapağı son kez kapattın, sesi üç kemer öteden duyuldu. {tl} yattı. Saim Amca tabureyi sana verdi, dükkândan büyüktü.",
};
