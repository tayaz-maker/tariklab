// A glasshouse by the garden: the one flower that grows round this lake and nowhere else, from seed.
import type { OzelMulk } from "../../mulk.ts";

export const MULK: OzelMulk = {
  id: "gol.mulk", ad: "Yanardöner serası", kisa: "çiçek serası", x: 21.5, y: 9.5, yer: "sera", fiyat: 210000, gelir: 900,
  aylar: [0.5, 0.6, 1.2, 1.7, 1.8, 1.4, 0.8, 0.7, 0.8, 0.9, 0.6, 0.6], bakan: "gol.korhan",
  satilik: [
    "Camın yarısı kırık, içeride ayakta bir tek saksı var. İçindeki çiçek alıcıya doğru eğilmiş.",
    "Kâğıtta “Satılık sera, içi sıcak, camı soğuk” yazıyor.",
    "Korhan tezgâhın ucundan bir avuç toprak aldı. “Yanardöner burada tutar. Başka yere götürsen küser.”",
  ],
  tamir: [
    { ad: "Camları tak", tl: 12000, gun: 7, oldu: "Camlar takıldı. İçerisi mayıs, dışarısı ne olursa olsun." },
    { ad: "Damla sulama kur", tl: 14000, gun: 6, oldu: "Sulama kuruldu. Damlalar öyle düzenli ki sesine iki kere uyuyakaldım." },
    { ad: "Tohum odasını ve izinleri tamamla", tl: 24000, gun: 14, oldu: "İzin çıktı, tohum odası açıldı. Yanardöner artık kâğıt üstünde de açıyor." },
  ],
  hafta: [
    "Üç düğün yanardöner istedi. Koparmak yasak, saksıyla vermek serbest. Gelin saksıyla yürüdü.",
    "Bir hoca geldi, bir çiçeğe kırk dakika baktı. Çiçek de ona baktı.",
    "Fidelerin yarısı Ankara’ya gitti, öbür yarısı uğurladı.",
  ],
  dertler: [
    { id: "dolu", soz: "Dolu yağdı. Kırk cam gitti. Her biri ceviz kadardı, birini sakladım.", care: "Kırık camları değiştir", tl: 760, mevsim: "yaz", oldu: "Camlar değişti. Dolunun en büyüğü buzlukta, misafire gösteriliyor.", boyle: "Gece ayazı girdi. Bir sıra fide boynunu büktü, ben de." },
    { id: "ayaz", soz: "Soba söndü. İçerisi mayıstı, marta döndük.", care: "Sobayı yenilet", tl: 620, mevsim: "kis", oldu: "Yeni soba yandı. Camlar buğulandı, biri parmağıyla “hoş geldin” yazdı.", boyle: "Bir tepsi tohum küstü. Öbür tepsiler de ona bakıp düşünüyor." },
    { id: "tavsan", soz: "Seraya bir tavşan girmiş. Yalnız pahalı tepsiyi yemiş, zevki var.", care: "Kapı eşiğini tellet", tl: 320, oldu: "Tel çekildi. Tavşan dışarıda, camdan bakıyor. İçeriden de ona bakılıyor.", boyle: "Tavşan akrabalarını çağırmış. İkinci tepsi de gitti." },
    { id: "koparan", soz: "Biri geceleyin bir demet yanardöner koparmış. Cezası ağır, gönlü belli.", care: "Tabela as, saksıyı ucuzlat", tl: 350, oldu: "Tabelada “Koparma, gel saksıyla al,” yazıyor. Ertesi gün bir delikanlı geldi, saksıyla aldı.", boyle: "Koparan üç kişi oldu. Tarla seyreldi, bize uyarı yazısı geldi." },
  ],
  isler: [
    { id: "bak", ad: "Renk değiştiren çiçeğe bak", dk: 15, etki: "m4 v1", olur: ["Bulut geçti, çiçek pembeden mora döndü. Bulut gitti, geri döndü. Sen bekledin.", "Yaprağın ucunda bir ışık durdu. Gözünü kırpınca başka uca geçti."] },
    { id: "tohum", ad: "Tohum ek", dk: 35, enerji: 6, zar: ["irade", 4], etki: "m4 ir1 v1", olmazEtki: "m1",
      olur: ["Yüz yirmi göz, yüz yirmi tohum. Yetmişinciye kadar hepsine “kolay gelsin” dedin.", "On gün önce ektiğin sıradan bir filiz çıkmış. Korhan seni kapıda bekliyordu, söylemek için."],
      olmaz: ["Hapşırdın. Tohumların hepsi aynı göze gitti. Kalabalık bir aile olacak."] },
    { id: "sat", ad: "Göl yolunda fide sat", dk: 45, enerji: 8, mevsim: "yaz", acik: true, etki: "m3 ka2 i1", olur: ["“Kaç yıl yaşar?” dediler. “Siz bakarsanız,” dedin. Üç tane aldılar, yüzleri ciddileşti.", "Bir hanım fideyi seçti, adını sordu, bir ad da kendi koydu. Çiçeğin adı artık Nermin."] },
  ],
  veda: "Kapıyı çektin, içerisi hâlâ mayıs. {tl} yattı. Son saksıyı sana verdiler, camın önünde açar.",
};
