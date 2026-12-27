import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "kgm.masa", tur: "racon", ad: "Pas Kahvesi", x: 51.5, y: 9.5, yer: "kgm.mulk", saat: [hm(10), hm(24)],
    karsila: ["Masaya bir bardak eksik geldi. Fikri kimin kalktığını sormadı.", "Penceredeki üç kişi yana çekildi. Önünde yalnız boş sandalye var."],
    isler: [
      { id: "hesap", ad: "Fikri’yle açık hesabı topla", dk: 30, biri: "kgm.fikri", etki: "m3 b3",
        olur: ["Son sayfada geçen ayın çayı duruyor. Fikri çizgiyi çekti. “Söz başka, geçim başka.”", "Tutarı iki kez topladın. Aynı çıktı. Fikri yeni ocağı yine erteledi."] },
      { id: "dinle", ad: "Söz bitene kadar bekle", dk: 25, zar: ["irade",5], etki: "m3 ir1", olmazEtki: "m-1",
        olur: ["Konuşan sustu. Senin ekleyecek bir şeyin kalmadı. Masadan ilk defa herkes birlikte kalktı.", "Bardaktaki çay soğudu. Karşıdaki adam “Haklısın” diyebildi sonunda."],
        olmaz: ["Araya girdin. Hesap kaldı, adam gitti. Fikri sandalyeyi ters çevirdi."] },
    ],
  },
  {
    id: "kgm.mac", tur: "tribun", ad: "Çukurda maç günü", x: 78.5, y: 9.5, yer: "kgm.stat", saat: [hm(9), hm(22)],
    karsila: ["Üst sıradan bakanlar karşı apartmandaki perdelerin de açıldığını gördü.", "Kırmızı siyah atkı bir sıra yukarıdan uzatıldı. “Şu uç sende dursun.”"],
    isler: [
      { id: "ses", ad: "Tempoyu tut", dk: 35, enerji: 3, etki: "m5",
        olur: ["Ayakların betona vuruşu oyun durunca da sürdü. Bir anda sustunuz, düdük duyuldu.", "İlk sesi arka sıra aldı. Dönüp bakana kadar bütün çukur ayağa kalktı."] },
      { id: "yer", ad: "Emir’le sırayı aç", dk: 20, biri: "kgm.emir", etki: "m4 b3",
        olur: ["Geçitte duranları boş basamaklara aldınız. Maçı sonunda Emir de gördü.", "Bastonu olan komşu ön sıraya geçti. İkiniz de başıyla verdiği selamı aldınız."] },
    ],
  },
  {
    id: "kgm.defter", tur: "dernek", ad: "Çınaraltı Lokali", x: 61.5, y: 9.5, yer: "kgm.lokal", saat: [hm(11), hm(22)],
    karsila: ["Duvara asılan kâğıtta on bir isim var. On ikincinin yeri boş.", "Feray pencereyi kapattı. “Herkesin borcu kendine kalsın.”"],
    isler: [
      { id: "isim", ad: "Feray’la yardım sırası yaz", dk: 25, biri: "kgm.feray", etki: "b4 v1",
        olur: ["Kimin ne verdiğini yazmadınız. Kimin ne zaman uğrayacağı iki sayfa tuttu.", "İlk boşluğa kendi adını yazdın. Feray bir sonraki satıra geçti."] },
      { id: "tamir", ad: "Kırılan sandalyeyi onar", dk: 30, enerji: 3, etki: "m3",
        olur: ["Yapıştırıcı kuruyana kadar karşılıklı beklediniz. Sandalye gıcırdamadan ilk defa seni taşıdı.", "Ayağına bir parça keçe buldun. Alt kattakiler artık her oturana uyanmayacak."] },
    ],
  },
  {
    id: "kgm.file", tur: "halisaha", ad: "Seki’de son adam", x: 101.5, y: 9.5, yer: "kgm.saha", saat: [hm(10), hm(23)],
    karsila: ["Eksik bir kişi arıyorlardı, sen girince mevkini bile sormadılar.", "Çizgide iki su şişesi, kenarda yama bekleyen bir file."],
    isler: [
      { id: "kaleci", ad: "Kaleye geç", dk: 35, enerji: 7, zar: ["beden",5], etki: "m5 be1", olmazEtki: "m-1",
        olur: ["Dizinin ucundan kalkan top üst tele takıldı. Rakip gelip elini sıktı.", "Top avcuna oturdu. Sesini ilk kez duyduğun biri sana “bizimki” dedi."],
        olmaz: ["Avucunun içinden kaydı. Eğilip topu kaleden sen aldın."] },
      { id: "yelek", ad: "Barış’la yelekleri topla", dk: 15, biri: "kgm.baris", etki: "m3 b3",
        olur: ["Ters yüz edilmiş bir yelekten bozukluk düştü. Barış seslendi, son çıkan geri döndü.", "İki renk birbirine girmiş. Sayınca iki takımın da birer kişi fazla oynadığı anlaşıldı."] },
    ],
  },
  {
    id: "kgm.tas", tur: "lezzet", ad: "Ağaran’da gece çorbası", x: 74.5, y: 20.5, yer: "kgm.corba", saat: [hm(17), hm(4)],
    karsila: ["“Az mı tam mı?” Şoför gözünü açmadan eliyle tam işareti yaptı.", "Ocakta tek tencere kaldı. Buhar camdaki yazıyı iki kere sildi."],
    isler: [
      { id: "kase", ad: "Bir tas iste", dk: 20, tl: 6, etki: "t22 m3",
        olur: ["Çorbanın yanında kızarmış ekmek geldi. İlk lokmada omuzların indi.", "Limon elinden kaydı. Öteki masadan yarım limon uzattılar."] },
      { id: "aski", ad: "Bir tas da askıya bırak", dk: 15, tl: 6, etki: "v2 m3",
        olur: ["Şükrü duvara küçük bir çentik attı. Kimin ödediğini yazmadı.", "Kapıda duran adam çorbasını içerken sen çoktan köşeyi dönmüştün."] },
    ],
  },
];
