// An antique shop with an auction room in its cellar: everything in it has belonged to somebody, and most of them live round the corner.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "blt.mulk", ad: "Telve Antika ve mezat odası", kisa: "antikacı", x: 46.8, y: 9.5, yer: "blt.mulk", fiyat: 420000, gelir: 1750,
  aylar: [0.8, 0.85, 1, 1.1, 1.15, 1, 0.9, 0.9, 1.1, 1.15, 1.05, 1], bakan: "blt.cemil",
  satilik: [
    "Vitrinde bir saat, bir çeyiz sandığı, bir “Devren” kâğıdı. Üçünün de fiyatı aynı deftere yazılmış.",
    "Cemil Bey tokmağı masaya vurdu: “Dükkân! Yok mu artıran?” Kimse yoktu. Kendi artırdı, sonra vazgeçti.",
    "İçerisi o kadar dolu ki dükkânı görmek için iki dolabı ve bir geyiği kaldırıma çıkardılar.",
  ],
  tamir: [
    { ad: "Vitrini ve rafları onar", tl: 21000, gun: 7, oldu: "Raflar düzeldi. Toz alınınca üç tabak daha çıktı, birinin altında bizim fiyatımız yazıyor, 1987’den." },
    { ad: "Cila atölyesini kur", tl: 27000, gun: 8, oldu: "Atölye kuruldu. İlk sandalyeyi parlattık. Sahibi vitrinden tanıdı, geri almak istedi." },
    { ad: "Mezat odasını aç", tl: 48000, gun: 12, oldu: "Mezat odası açıldı. Kırk sandalye, kırkı da birbirinden farklı. Akşam sonunda otuz sekizi kaldı." },
  ],
  hafta: [
    "Bir gramofon üç el değiştirdi. Üçüncü alan, ilk satanın yeğeniymiş. Eve döndü.",
    "Bir kutu düğme için iki terzi kapıştı. Tokmak indi, ikisi de aynı masada kahve içti.",
    "Turist kırık bir çaydanlığa bakıp “Osmanlı mı?” dedi. “Benden,” dedi Cemil Bey. Yine de aldı.",
  ],
  dertler: [
    { id: "guve", soz: "Güve, iki kilimi dantel yapmış. Müşteri modeli beğendi ama tutunca gitti.", care: "Dükkânı ilaçlat, lavanta as", tl: 460, oldu: "Güveler gitti. Dükkân lavanta kokuyor, sandıklar kendini çeyiz sanıyor.", boyle: "Geyiğin bir kulağı da gitti. Artık her fiyata tek kulakla bakıyor." },
    { id: "sahip", soz: "Bir hanım vitrindeki aynada babaannesinin çatlağını tanıdı. “Bu bizim,” dedi, ağlamaklı.", care: "Aynayı geri ver, satanla konuş", tl: 580, oldu: "Ayna eve gitti. Ertesi gün bir tepsi börek, bir de iki sandık dolusu mal geldi.", boyle: "Hanım her gün gelip aynada saçını düzeltiyor. Müşteri sıra sanıyor." },
    { id: "nem", soz: "Alt kat nemlendi. Mezattaki sandalyelerin yarısı şişti, öbür yarısı küstü.", care: "Nem alma makinesi koydur", tl: 890, mevsim: "kis", oldu: "Makine kuruldu. Bir gecede bir kova su çıkardı, Haliç’e geri döktük.", boyle: "Kapaklar açılmıyor. Müşteri dolabı kapalı aldı, içindekini merak ederek." },
    { id: "kalabalik", soz: "Fotoğrafçılar kapıyı tuttu. Renkli dükkânın önünde herkes var, içinde kimse yok.", care: "Kapıya bir bank ve tarife koydur", tl: 320, mevsim: "yaz", oldu: "Fotoğraf bir kahve parası oldu. Kahveyi de içtiler, fincanı da sordular.", boyle: "Bir gelin vitrine oturdu, çekim sürdü. İki kişi geline fiyat sordu." },
  ],
  isler: [
    { id: "karistir", ad: "Bir kutunun dibine bak", dk: 20, etki: "m4 zi1", olur: ["Dipten bir vapur bileti çıktı. Tarihi geçmiş, yeri duruyor. Kenarda biri “bekle” yazmış.", "Kırk düğme, bir zar, bir süt dişi. Zarı attın, altı geldi. Kutu seni sevdi."] },
    { id: "tokmak", ad: "Tokmağı sen vur", dk: 40, enerji: 6, saat: [hm(12), hm(21)], zar: ["karizma", 6], etki: "m5 ka2 i2", olmazEtki: "m-1 ka1",
      olur: ["“Satıyorum, satıyorum…” Üçüncüde iki el kalktı. Tokmağı havada tuttun, fiyat da havada kaldı.", "Bir abajuru öyle anlattın ki kendin alacaktın. Nevra ayağına bastı."],
      olmaz: ["Tokmak elinden fırladı, geyiğe çarptı. Geyik satıldı, sen sustun."] },
    { id: "cila", ad: "Eski bir kutuyu parlat", dk: 30, enerji: 5, etki: "m4 be1 v1", olur: ["Kararmış kapağın altından küçük bir ay çıktı. Kim koyduysa parlayacağını biliyormuş.", "Bezi çektin, kutu yüzünü verdi. İçi boştu, sesi doluydu."] },
  ],
  veda: "Tokmak son kez indi: “Sattım.” {tl} yattı. Cemil Bey tokmağı sana uzattı, sapı avucunun izini almıştı.",
};
