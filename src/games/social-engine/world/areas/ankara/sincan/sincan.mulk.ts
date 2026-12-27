// The little train that goes round the park and comes back to where it was.
import type { OzelMulk } from "../../mulk.ts";

export const MULK: OzelMulk = {
  id: "sin.mulk", ad: "Harikalar’ın küçük treni", kisa: "küçük tren", x: 116.2, y: 9.5, yer: "tren", fiyat: 120000, gelir: 620,
  aylar: [0.4, 0.5, 0.8, 1.1, 1.3, 1.4, 1.5, 1.45, 1.2, 0.9, 0.6, 0.45], bakan: "sin.ilter",
  satilik: [
    "Tren küçük, “Satılık” yazısı büyük. Lokomotifin burnundan taşmış.",
    "İlter şapkasını çıkardı. “Üç vagon, bir düdük, sıfır gecikme,” dedi. Düdük çalışmıyormuş.",
    "Ray parkın çevresini dolanıp aynı yere geliyor. Satıcıya göre en iyi yanı bu: Kaybolmuyor.",
  ],
  tamir: [
    { ad: "Motoru ve düdüğü onar", tl: 6000, gun: 5, oldu: "Motor çalıştı, düdük öttü. Parktaki bütün büyükler sıraya girdi, küçükler şaşkın." },
    { ad: "Rayları düzelt", tl: 10000, gun: 8, oldu: "Raylar düzeldi. Virajda artık kimse yanındakinin omzuna düşmüyor. İki çift şikâyetçi." },
    { ad: "Vagonları boya, ışıkla", tl: 14000, gun: 9, oldu: "Vagonlar boyandı, ışıklar yandı. Karşı bloktan aradılar, parkta yıldız kaymış." },
  ],
  hafta: [
    "Bir dede sekiz tur attı. Torunu ikinci turda inip onu bekledi.",
    "Pazar günü kuyruk göle kadar uzadı. Kuyruktakiler de tren gibi yürüdü.",
    "Bir okul geldi. Öğretmen sonda sayınca bir fazla çıktı. Fazla olan müdürdü.",
  ],
  dertler: [
    { id: "duduk", soz: "Düdük takılı kaldı. Yirmi dakikadır kalkıyoruz, kalkamadık.", care: "Düdüğü onart", tl: 340, oldu: "Düdük sustu. Park o kadar sessizleşti ki ördekler kalktı.", boyle: "Düdük büsbütün gitti. Ağzımla yapıyorum, öğleden sonra sesim kısılıyor." },
    { id: "kaz", soz: "Rayın ortasına bir kaz yuva yaptı. Kalkmıyor, yumurtası var.", care: "Rayı yuvanın yanından döndür", tl: 420, mevsim: "yaz", oldu: "Ray döndü. Tren yuvanın önünde yavaşlıyor. Yavaşlamayınca kaz bağırıyor.", boyle: "Kaz seferi durdurdu. Önünde kuyruk var. Kazı görmeye gelmişler, bilet almıyorlar." },
    { id: "teker", soz: "Son vagonun tekeri yalpalıyor. Arkada oturan göbek atıyor.", care: "Tekeri değiştir", tl: 380, oldu: "Teker değişti. Arka vagon artık en sakini, kimse binmek istemiyor.", boyle: "Son vagonu çıkardım. İki vagonla tren olmuyor, minibüs diyorlar." },
  ],
  isler: [
    { id: "tur", ad: "Trenle bir tur at", dk: 15, etki: "m4", olur: ["Dizlerin kulağına değdi. Yandan yürüyen bir teyze seni geçti, el salladı.", "Tünele girdiniz. Herkes “Uuu!” dedi. En çok sen."] },
    { id: "makinist", ad: "Makinist şapkasını tak", dk: 30, enerji: 5, zar: ["karizma", 4], etki: "m6 ka1 i1", olmazEtki: "m1",
      olur: ["“Sonraki durak, buradan önceki durak!” Bütün vagonlar güldü, biri inmek istedi.", "Düdüğü iki kısa bir uzun çaldın. Uzaktan gerçek tren cevap verdi."],
      olmaz: ["Şapka gözüne indi. Tren yine de yolunu buldu, ray sağ olsun."] },
    { id: "yag", ad: "Rayları yağla", dk: 30, enerji: 9, acik: true, etki: "m2 be2", olur: ["Bütün parkı diz üstünde dolaştın. Ördekler teftiş etti.", "Son raya geldin, baktın ilk ray. Trenin derdini anladın."] },
  ],
  veda: "Son turu tek başına attın. {tl} yattı. İlter şapkayı geri almadı: “Bana büyük geliyordu zaten.”",
};
