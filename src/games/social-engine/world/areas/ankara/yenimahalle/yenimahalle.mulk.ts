// A cold store at the wholesale market, with a door as thick as a mattress.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "yen.mulk", ad: "Hal’deki soğuk depo", kisa: "soğuk depo", x: 101.5, y: 20.5, yer: "yen.hal", fiyat: 290000, gelir: 1250,
  aylar: [0.8, 0.8, 0.85, 0.95, 1.1, 1.3, 1.4, 1.4, 1.15, 0.9, 0.8, 0.85], bakan: "yen.ekber",
  satilik: [
    "Kapı bir karış kalınlığında. Üstünde “Satılık, üşüyen almasın” yazıyor.",
    "Kabzımalın biri anlattı: “İçeride eski sahibinden kalma bir karpuz var.” Görmek için alıcı olman lazımmış.",
    "Kapının önünde yatan köpek yazın burada, kışın fırının önünde. Satıcı onu da fiyata koymuş.",
  ],
  tamir: [
    { ad: "Kompresörü yenile", tl: 24000, gun: 6, oldu: "Kompresör çalıştı, depo eksi ikiye indi. İçeri giren işçiler birbirine selam söyletiyor." },
    { ad: "Rampayı ve kapıyı onar", tl: 18000, gun: 8, oldu: "Rampa bitti. İlk kamyon yanaştı. Şoför frene değil türküye bastı, yine de tam oturdu." },
    { ad: "Rafları ve kantarı kur", tl: 30000, gun: 10, oldu: "Raflar doldu. Kantar gelen herkesi tartıyor, Musa Abi iki gündür uğramıyor." },
  ],
  hafta: [
    "Gece üçte domates indi, beşte domates kalktı. Aradaki iki saatin parası bu.",
    "Bir lokantacı limonlarını emanet etti. Limonlar şimdi ondan daha dinç.",
    "Domatesin arasına iki kasa dondurma karışmış. Hal günün siftahını külahla yaptı.",
  ],
  dertler: [
    { id: "elektrik", soz: "Elektrik gitti. Depo ısınıyor, marullar huzursuz.", care: "Jeneratör kirala", tl: 880, oldu: "Jeneratör geldi. Marullar sakinleşti, sesinden mahalle huzursuz.", boyle: "Marulları kaybettik. Kalanı turşuya verdik, turşucu bayram etti." },
    { id: "fare", soz: "Rafta bir fare gezmiş. Peynirin yalnız pahalısını yemiş.", care: "Depoya bir kedi al, delikleri kapat", tl: 420, oldu: "Kedi işe başladı. Eksi ikide kazak giyiyor, hal ona ördü.", boyle: "Fare arkadaş getirmiş. Denetime takıldık, bir hafta kapalıyız. Onlar içeride." },
    { id: "muz", soz: "Bir parti muz fazla olgun geldi. Bütün depo muz kokuyor, soğanlar bile.", care: "Muzu pastanelere dağıttır", tl: 380, oldu: "Muzlar gitti. Ertesi gün bütün mahalle muzlu pasta yedi, kimse nedenini bilmiyor.", boyle: "Muzlar gitti, kokusu kaldı. Elmacı elmasını geri istedi." },
  ],
  isler: [
    { id: "serin", ad: "Kapıda serinle", dk: 10, etki: "m2 e3", olur: ["Kapıyı açtın, nefesin buharlaştı. Dışarıdaki hamallar sıraya girdi, bilet kesmedin.", "Soğuk yüzüne vurdu, uykun açıldı. Halin yarısı böyle uyanıyor."] },
    { id: "kasa", ad: "Kasaları sen indir", dk: 40, enerji: 12, etki: "m2 be2 i1", olur: ["Elli kasa indirdin. Hamallardan biri belini tuttu. Seninkini.", "Son kasayı rafa koydun. Kantar seni de tarttı, bir kilo eksik çıktın."] },
    { id: "mezat", ad: "Mezatta fiyat bağır", dk: 20, saat: [hm(4), hm(9)], zar: ["karizma", 5], etki: "m5 ka2", olmazEtki: "m-1 ka1",
      olur: ["“Domates!” dedin, üç kişi döndü. “Güzel domates!” dedin, hal döndü.", "Sesin kemerden dönüp geldi, fiyat bir lira artmıştı."],
      olmaz: ["Fiyatı yanlış bağırdın. Herkes almak istedi, sen hariç."] },
  ],
  veda: "Kapıyı son kez kapattın, içeride bir lamba söndü. {tl} yattı. Köpek yerinden kalkmadı, depoyla birlikte devroldu.",
};
