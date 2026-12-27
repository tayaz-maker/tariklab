// A wooden motor boat of the old kind, moored at Bebek: suppers, proposals, quarrels that end by Kanlıca.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "beb.mulk", ad: "Sedef gezi teknesi", kisa: "gezi teknesi", x: 77.8, y: 20.5, yer: "beb.mulk", fiyat: 690000, gelir: 3050,
  aylar: [0.35, 0.4, 0.65, 0.95, 1.25, 1.5, 1.6, 1.6, 1.4, 1, 0.7, 0.6], bakan: "beb.temel",
  yatak: true,
  satilik: [
    "Maun bir tekne, adı Sedef. Kaptan Temel “Kız değil, hanım,” diye düzeltti. “Altmış bir yaşında.”",
    "Kıçında “Satılık” yazıyor, burnunda “Belki”. İki yazıyı aynı kişi yazmamış.",
    "Tekneye bir adım attın, tekne sana yarım adım geldi. Kaptan “Kimseye yapmaz,” dedi. Herkese diyordur.",
  ],
  tamir: [
    { ad: "Maunu zımparala, vernikle", tl: 34000, gun: 12, oldu: "Yedi kat vernik. Martı kondu, kendini gördü, saçını düzeltti." },
    { ad: "Makineyi elden geçirt", tl: 46000, gun: 10, oldu: "Makine çalıştı. Eskiden öksürürdü, şimdi mırıldanıyor. Ne söylediğini ben biliyorum." },
    { ad: "Güverteye sofra ve ışık kur", tl: 68000, gun: 11, oldu: "Yirmi kişilik sofra kuruldu, ışıklar yandı. Karşı yalıdan dürbünle baktılar. El salladım, dürbün indi." },
  ],
  hafta: [
    "Bir evlenme teklifi, bir evlilik yıl dönümü, bir de “konuşmamız lazım.” Üçü de Kanlıca’da döndü.",
    "Bir şirket bütün tekneyi tuttu. Patron dümene geçmek istedi. Kaptan ona bir can simidi verdi, sustu.",
    "Yağmur yağdı, kimse inmedi. Herkes aynı masanın altına girdi, en iyi akşam o akşammış.",
  ],
  dertler: [
    { id: "halat", soz: "Yandaki yat bizim yerimize bağlamış. Halatı bizim halata sarılmış, samimi olmuşlar.", care: "Liman yerini yazıya döktür", tl: 1250, oldu: "Yazı geldi. Yat bir boy öteye geçti, giderken halatın biri bizde kaldı.", boyle: "Bir hafta açıkta demirledik. Misafiri kayıkla taşıdım, ikisi kayığı daha çok beğendi." },
    { id: "makine", soz: "Makine Arnavutköy akıntısında sustu. Sessizlik güzeldi, on dakika. Sonra akıntı konuştu.", care: "Yakıt hattını yenilet", tl: 1650, oldu: "Hat yenilendi. Kaptan artık akıntıya “Buyur,” diyor.", boyle: "Bizi iki kere çektiler. İkincisinde fotoğrafımızı da çektiler." },
    { id: "muzik", soz: "Yalıdan telefon: “Ya sesi kısın ya şarkıyı değiştirin.” İkincisini daha çok istediler.", care: "Ses düzenini yenilet", tl: 880, oldu: "Ses artık yalnız güvertede. Yalıdan yine aradılar, duyamıyorlarmış.", boyle: "Ceza yazıldı. Memur tutanağı güvertede doldurdu, nakarata kadar kaldı." },
  ],
  isler: [
    { id: "burun", ad: "Burunda otur", dk: 20, etki: "m5", olur: ["Dalga geldi, tekne başını salladı, sen de. Üçünüz bir konuda anlaştınız.", "Karşı kıyının ışıkları suya uzun uzun yazılmış. Okumaya çalıştın, bir balık bozdu."] },
    { id: "dumen", ad: "Boğaz’da dümene geç", dk: 60, enerji: 9, acik: true, zar: ["irade", 5], etki: "m7 ir1 zi1", olmazEtki: "m1 ir1",
      olur: ["Akıntı itti, sen bırakmadın. Kaptan Temel pipoyu öbür yana aldı. Bu bir diplomadır.", "Hisarın önünde bir tanker geçti. Yol verdin, o da düdük çaldı, apartman boyunda bir teşekkür."],
      olmaz: ["Tekne sağa, sen sola. Ortada anlaştınız, biraz Kandilli’ye doğru."] },
    { id: "sofra", ad: "Misafir sofrasını kur", dk: 35, enerji: 6, etki: "m3 ka1 i1", olur: ["Yirmi tabak, yirmi bardak, tek dalga. On dokuz bardak. Kimse saymadı.", "Mumları yaktın, rüzgâr söndürdü. Bir daha yaktın, bu kez ay geldi, rüzgâra gerek kalmadı."] },
  ],
  veda: "Sedef iskeleden ayrıldı, başını iki kere salladı. {tl} yattı. Kaptan Temel de onunla gitti, “Hanım yalnız gitmez,” dedi.",
};
