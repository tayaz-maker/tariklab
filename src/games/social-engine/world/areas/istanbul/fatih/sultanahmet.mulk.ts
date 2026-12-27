// A small guest house with a terrace that looks at six minarets on one side and the sea on the other.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "sul.mulk", ad: "Teraslı Pansiyon", kisa: "teraslı pansiyon", x: 3.5, y: 9.5, yer: "sul.mulk", fiyat: 540000, gelir: 2250,
  aylar: [0.55, 0.6, 0.85, 1.15, 1.3, 1.25, 1.2, 1.2, 1.25, 1.15, 0.75, 0.75], bakan: "sul.mine",
  yatak: true,
  satilik: [
    "Beş oda, bir teras. Kâğıtta “Deniz manzaralı” yazıyor. Altına biri “Sandalyeye çıkınca” diye eklemiş.",
    "Resepsiyonda bir zil var. Bastın, yukarıdan bir martı cevap verdi. Kâtip o çıktı.",
    "Merdiven o kadar dar ki bavullar önce çıkıyor, sahipleri haber bekliyor.",
  ],
  tamir: [
    { ad: "Merdiveni ve odaları onar", tl: 28000, gun: 11, oldu: "Merdiven bitti. İlk bavul çıktı, dönmedi. Üç numarada takılmış, oda ona verildi." },
    { ad: "Banyoları yenile", tl: 38000, gun: 12, oldu: "Banyolar bitti. Sıcak su artık önce bize geliyor, karşı otel ikinci." },
    { ad: "Terası kur", tl: 56000, gun: 14, oldu: "Teras açıldı. Bir yanında altı minare, bir yanında deniz. Misafir hangisine bakacağını bilemedi, dönüp durdu." },
  ],
  hafta: [
    "Beş odada altı dil konuşuldu. Kahvaltıda hepsi aynı kelimeyi öğrendi: “Peynir.”",
    "Bir çift sabah ezanına uyandı, terasa çıktı, bir daha yatmadı. Fatura yarım gece yazılsın istediler.",
    "Bir ressam geldi, üç gün aynı minareyi çizdi. Giderken minareyi bıraktı, çizimi aldı.",
  ],
  dertler: [
    { id: "marti", soz: "Martılar kahvaltı tabaklarını biliyor. Dokuzda geliyorlar, sucuk varsa sekiz buçukta.", care: "Terasa gölgelik gerdir", tl: 620, mevsim: "yaz", oldu: "Gölgelik gerildi. Martılar artık üstünde yürüyor. Misafir ayak sesinden kaç tane olduklarını sayıyor.", boyle: "Bir misafirin omletini uçarken gördük. Tabağını da istedi." },
    { id: "teras", soz: "Teras akıtıyor. Altındaki odada kalan yağmuru iki kere dinliyor.", care: "Terası yalıttır", tl: 1150, mevsim: "kis", oldu: "Yalıtım bitti. Misafir ilk gece uyuyamamış, ses kesilince.", boyle: "Alt oda kapandı. Kapısına “duşlu” yazdım, kimse inanmadı." },
    { id: "harita", soz: "Haritada bizi iki sokak yana koymuşlar. Bütün misafir halıcıya gidiyor, halıyla dönüyor.", care: "Köşeye tabela koydur", tl: 380, oldu: "Tabela kondu. Halıcı üzüldü, tabelaya bir halı asmış, bozmadık.", boyle: "Üç rezervasyon halıcıda kaldı. İkisi orada mutluymuş." },
    { id: "sobe", soz: "Kombi gece ikide duruyor. Sebebi yok, huyu bu.", care: "Kombiyi değiştir", tl: 980, mevsim: "kis", oldu: "Yeni kombi hiç durmuyor. Misafir kışın terasta gömlekle oturmak istedi, durdurdular.", boyle: "Misafire battaniye verdim, ona da verdiler, birbirlerine de. Yorumda “sıcak insanlar” yazmışlar, tek yıldız." },
  ],
  isler: [
    { id: "teras", ad: "Terasta otur", dk: 20, etki: "m5 v1", olur: ["Güneş kubbenin arkasına indi. Altı minare gölgesini denize uzattı, deniz almadı.", "Bir yandan ezan, bir yandan vapur düdüğü. Ortada senin çayın soğudu, iyi soğudu."] },
    { id: "kahvalti", ad: "Kahvaltı masasını kur", dk: 40, enerji: 7, saat: [hm(6), hm(11)], zar: ["zihin", 4], etki: "m4 ka1 i1 t4", olmazEtki: "m1",
      olur: ["Dört peynir, üç zeytin, bir de “bu ne?” diye sorulan reçel. Gülmüş, incirmiş.", "On iki tabak, on iki yumurta, ikisi rafadan. Rafadanlar doğru masaya gitti."],
      olmaz: ["Balı tuzluğun yanına koymuşsun. Misafir ikisini karıştırdı, tarifini istedi."] },
    { id: "karsila", ad: "Misafiri kapıda karşıla", dk: 20, enerji: 4, etki: "m3 ka1 so1", olur: ["Bavulu elinden aldın. İçinde ne var diye sormadın, omzun sordu.", "“Yolculuk nasıldı?” dedin. Kırk dakika sürdü anlatması. Odası hazır oldu bu arada."] },
  ],
  veda: "Terasa son kez çıktın, martı yerini tutuyordu. {tl} yattı. Zile bastın, yukarıdan cevap geldi.",
};
