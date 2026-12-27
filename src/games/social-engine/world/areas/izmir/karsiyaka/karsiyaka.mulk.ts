// Twelve metres of boat at the sailing school's landing, by the name of its luck.
import type { OzelMulk } from "../../mulk.ts";

export const MULK: OzelMulk = {
  id: "ksk.mulk", ad: "“Kör Talih” yelkenlisi", kisa: "yelkenli", x: 103.5, y: 20.5, yer: "ksk.yelken", fiyat: 340000, gelir: 1500,
  aylar: [0.3, 0.3, 0.6, 0.9, 1.3, 1.6, 1.7, 1.7, 1.4, 0.9, 0.5, 0.3], bakan: "ksk.onur",
  yatak: true,
  satilik: [
    "On iki metre tekne, adı “Kör Talih”. “Adı eski sahibinden,” dediler. “Eski sahibi nerede?” “Karada.”",
    "Direğe “Satılık” flaması çekmişler. Rüzgâr yalnız “Sat” kısmını gösteriyor.",
    "Teknenin altında midye, üstünde martı var. Satıcıya göre ikisi de satışa dâhil.",
  ],
  tamir: [
    { ad: "Karinayı temizlet, boyat", tl: 16000, gun: 8, oldu: "Karina temizlendi, tekne bir karış yükseldi. İki kova midye çıktı. Dolması olmaz, sordum." },
    { ad: "Yelkenleri ve halatları yenile", tl: 28000, gun: 10, oldu: "Yelkenler geldi. Açtık, rüzgâr yoktu. Dört saat bekledik, çok güzel durdu." },
    { ad: "Kamarayı ve mutfağı yap", tl: 38000, gun: 14, oldu: "Kamara bitti. Altı kişi yatıyor. Birbirini tanıyorlarsa sekiz." },
  ],
  hafta: [
    "Üç gün tur, bir evlenme teklifi. Teklif kabul edildi, yüzük denizde, dalgıç arandı, bulundu.",
    "Bir şirket gezisi çıktı. Dümene müdür geçti, körfezi üç kere aynı yerden gördüler.",
    "Gün batımı turu doldu. Güneş tam zamanında battı, alkış aldı.",
  ],
  dertler: [
    { id: "motor", soz: "Motor öksürüyor. Foça’ya yelkenle gittik, imbatla döndük, eve sabaha vardık.", care: "Motorcuya baktır", tl: 1100, oldu: "Motorcu motorun içinden bir anahtar çıkardı. Bir önceki motorcununmuş.", boyle: "Motor sustu. Yolcuya kürek veriyorum. Memnun olanı da var." },
    { id: "demir", soz: "Demir dipte bir şeye takıldı. Dört gündür aynı yerdeyiz, adres verdik.", care: "Dalgıç çağır", tl: 680, oldu: "Dalgıç çıktı. Demir bir bisiklete takılmış. Bisiklet iyi durumda.", boyle: "Zinciri kestik. Demir dipte kaldı, tekne biraz serseri oldu." },
    { id: "yelken", soz: "Yelkende bir yırtık var. Martı yaptı diyemem ama martı ortada yok.", care: "Yelkeni diktir", tl: 540, oldu: "Yelken dikildi. Yama baklava biçiminde, limanda moda oldu.", boyle: "Yırtık büyüdü. Rüzgâr bir yandan giriyor, öbür yandan çıkıyor, biz duruyoruz." },
  ],
  isler: [
    { id: "otur", ad: "Güvertede otur", dk: 20, etki: "m4", olur: ["Halatlar direğe vurdu, yandaki direk cevap verdi. Körfezin zilleri.", "Karşı kıyının ışıkları suya indi. Tekne bir sağa bir sola, hepsini saydı."] },
    { id: "dumen", ad: "Körfezde dümene geç", dk: 60, enerji: 9, acik: true, zar: ["zihin", 5], etki: "m7 zi1 ir1", olmazEtki: "m1 zi1",
      olur: ["Yelken doldu, dümen elinde hafifledi. Vapur düdük çaldı, sana.", "Rüzgârı ensende bulup yüzüne aldın. Dönüş tuttu, çaylar tutmadı."],
      olmaz: ["Yelken boşaldı, tekne düşündü. Bir kürekçi yanından geçti, selam verdi."] },
    { id: "halat", ad: "Halatları topla", dk: 25, enerji: 5, etki: "m2 be1", olur: ["Halatları tek tek sardın. Sonuncusu alışmış, kendi kendine sarıldı.", "On iki halat, on iki gevrek gibi dizildi. Martılar da öyle sandı."] },
  ],
  veda: "“Kör Talih” yeni sahibiyle iskeleden ayrıldı. {tl} yattı. Rüzgâr döndü, flama bir kere sana doğru sallandı.",
};
