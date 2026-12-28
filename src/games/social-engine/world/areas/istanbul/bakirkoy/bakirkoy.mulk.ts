// The bicycle shop of Bakırköy: hired out by the hour along the shore, mended by the evening, and one in the window that is not for sale.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "bkr.mulk", ad: "Rüzgârgülü Bisiklet", kisa: "bisikletçi", x: 41.5, y: 20.5, yer: "bkr.mulk", fiyat: 340000, gelir: 1650,
  aylar: [0.4, 0.5, 0.9, 1.3, 1.6, 1.6, 1.4, 1.3, 1.2, 0.9, 0.5, 0.4], bakan: "bkr.meliha",
  satilik: [
    "Tavanda on dokuz bisiklet asılı. Meliha Usta “Yarısı müşterinin, yarısı hatıra,” dedi. Hangisi hangisi, söylemedi.",
    "Vitrindeki kırmızı bisiklette bir kâğıt: “Satılık değil.” Altında başka bir el: “Yine de sorabilirsin.”",
    "Kapıdaki rüzgârgülü dönüyor. Rüzgâr yok. Meliha Usta parmağıyla vuruyor, uğur diye.",
  ],
  tamir: [
    { ad: "Kiralık filoyu yenile", tl: 28000, gun: 6, oldu: "On iki kiralık bisiklet, hepsi ayrı renk. İnsanlar renge göre seçiyor, vitesi inince soruyor." },
    { ad: "Tamir tezgâhını büyüt", tl: 24000, gun: 7, oldu: "Artık aynı anda üç bisiklet yatıyor. Erol “Hastane gibi,” dedi, ziyaret saati koydu." },
    { ad: "Sahile kilitli park koy", tl: 18000, gun: 5, oldu: "Parka ilk gün on sekiz bisiklet, bir çocuk arabası, bir de tekerlekli bavul bağlandı." },
  ],
  hafta: [
    "Pazar sahili doluydu. On iki bisiklet çıktı, on üç döndü. On üçüncünün sahibi bizden kiraladığını sanıyormuş.",
    "Bir dede torununa bisiklet öğretmek için iki tane kiraladı. Torun biliyormuş, dede bilmiyormuş.",
    "Üç zil sattık, dört zil çalındı. Aradaki zil bizim kapınınmış.",
  ],
  dertler: [
    { id: "patlak", soz: "Sahil yoluna raptiye dökülmüş. Bir saatte dokuz lastik geldi, sekizi aynı sesi çıkardı.", care: "Yama takımı ve kompresör al", tl: 560, oldu: "Dokuzu da şişti. Erol raptiyeleri topladı, panoya fiyat listesini onlarla astı.", boyle: "Lastikler sırada bekledi, sahipleri yürüdü. Üçü yürümeyi sevdi, kötü oldu." },
    { id: "kayip", soz: "Yeşil bisiklet üç gündür dönmedi. Kiralayanın adı kâğıtta “Ben” yazıyor.", care: "Bisikletlere numara taktır", tl: 480, oldu: "Numaraları taktık. Yeşil o akşam döndü, sepetinde bir özür notu, bir de Yeşilköy dondurması.", boyle: "Yeşilin yerine tavandakilerden biri indi. Sahibi tanıdı, iki gün misafir etti, geri astı." },
    { id: "kis", mevsim: "kis", soz: "Ocakta tek bisiklet çıkmadı. Zincirler sıkıntıdan paslanıyor.", care: "Kış bakımı ilanı ver", tl: 420, oldu: "Kış bakımına otuz bisiklet geldi. Dükkânda adım atacak yer yok, kapıdan tekerlek üstünden geçiyoruz.", boyle: "Meliha Usta dükkânda bisiklete bindi, durduğu yerde. On beş kilometre yapmış, tezgâhın önünden ayrılmadan." },
    { id: "festival", mevsim: "yaz", soz: "Sahilde yaz şenliği var. Yüz kişi bisiklet istiyor, bizde on iki var. İnsanlar bölüşmeyi öneriyor.", care: "Yan dükkânlardan ödünç topla", tl: 900, oldu: "Kırk iki bisiklet topladık, biri pastanenin servisiydi. Süren kişi yolda üç pasta teslim etmiş.", boyle: "Onar dakikadan sıra yaptık. Sıra bekleyenler tanıştı, iki kişi sırayı bırakıp yürümeye gitti. Birlikte." },
  ],
  isler: [
    { id: "zil", ad: "Zilleri tek tek dene", dk: 15, etki: "m4", olur: ["Yirmi dört zil, yirmi dört ayrı ses. Birini iki kere çaldın, dışarıdaki çocuk kenara çekildi.", "Paslı olan en tatlısı çıktı. Meliha Usta “O benim ilk zilim,” dedi. Vitrindeki kırmızıya baktı."] },
    { id: "akort", ad: "Jant telini ayarla", dk: 35, enerji: 5, zar: ["zihin", 5], etki: "m4 zi1", olmazEtki: "m-1", olur: ["Tekerleği çevirdin, düz döndü. Tellere vurdun, hepsi aynı notayı verdi. Yunus Emre’ye konser verirsin.", "Bir milim sola, yarım milim sağa. Meliha Usta gözünü kapatıp dinledi, başını salladı."], olmaz: ["Tekerlek sekiz oldu. Erol onu duvara astı, saat yapacakmış."] },
    { id: "gezi", ad: "Meliha Usta’yla sahili dön", dk: 45, enerji: 8, biri: "bkr.meliha", saat: [hm(9), hm(18)], etki: "b3 m5 be1", olur: ["Fenere kadar gittiniz. Dönüşte rüzgâr karşıdan esti, “Bedava bakım,” dedi, güldü.", "Kırmızı bisikleti o gün çıkardı. Kimin olduğunu sormadın. Anlatmadı, zili çaldı."] },
  ],
  veda: "Meliha Usta kırmızı bisikletin zilini söküp sana verdi. {tl} yattı. Vitrindeki kâğıdı da değiştirmiş: “Zili sahibinde.”",
};
