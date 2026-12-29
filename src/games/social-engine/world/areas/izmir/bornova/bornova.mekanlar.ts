import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "bor.ses", tur: "bar", ad: "Dip Ses", x: 32.5, y: 9.5, yer: "barKapi", saat: [hm(17), hm(2)],
    karsila: ["Amfi sandalye niyetine kullanılıyor. Sesçi bir oturana bakıyor, bir kabloya.", "“Sınavlar bitmiş, şimdi şarkı istekleri başlar.”"],
    isler: [
      { id: "soda", ad: "Limonlu soda söyle", dk: 20, tl: 4, biri: "bor.sinem", etki: "m4",
        olur: ["Sinem kabuğunu kıvırıp bardağa iliştirdi. Kapıdaki listeden adını okudun.", "Köpük ağzına kadar geldi. Sinem bu kez iki pipet getirdi."] },
      { id: "kadeh", ad: "Bir kadeh söyle", dk: 30, tl: 13, etki: "a1 m4",
        olur: ["Bardak altlığına yazdığın isteği solist cebine koydu. İkinci yarıya saklıyor.", "Tabureden sahne görünmüyor. Aynada bütün grup karşında."] },
      { id: "ses", ad: "Yeliz’le geri vokal yap", dk: 20, biri: "bor.yeliz", zar: ["karizma",5], etki: "m7 b3 ka1", olmazEtki: "m-1 b1",
        olur: ["Sahne ışığı gözünü aldı. Yeliz dirseğiyle işaret edince tam yerinde girdin.", "Ön masadakiler de katıldı. İki kişilik vokal yirmi kişi oldu."],
        olmaz: ["Bir kıta önden gittin. Yeliz sahneden inene kadar gülmedi."] },
    ],
    dedikodu: ["{ad} dün Dip Ses’teymiş. Kapıdan bir türlü ayrılamadı diyorlar.", "{ad} sahnenin önünde yer bulmuş. Bir de bizim için baksın."],
  },
  {
    id: "bor.cim", tur: "okulbahcesi", ad: "Ege kampüs çimleri", x: 85.5, y: 20.5, yer: "bor.kampus", saat: [hm(7), hm(23)],
    karsila: ["İki mont serilmiş. Çimenin geri kalanı çantalara ayrılmış.", "Fakülteden biri koşarak geldi. “Hoca salı mı demiş, salonda mı demiş?”"],
    isler: [
      { id: "not", ad: "Kıvanç’la not karşılaştır", dk: 30, biri: "bor.kivanc", etki: "b4 zi1",
        olur: ["İkinizin de boş bıraktığı yerin üstünde kocaman bir yıldız var.", "Sende konu başlığı var, Kıvanç’ta altındaki şekil. Sayfaları yan yana koydunuz."] },
      { id: "senlik", ad: "Şenlik için afiş boya", dk: 40, acik: true, etki: "m5 i1",
        olur: ["Boyayı kâğıdın ucundan çime taşırdın. Şimdi yerde de bir ok var.", "Afişi iki ağaç arasına astınız. Rüzgâr esince tarih bir görünüp bir kayboluyor."] },
    ],
  },
  {
    id: "bor.bank", tur: "koru", ad: "Büyükpark", x: 58.5, y: 9.5, yer: "bor.park", saat: [hm(6), hm(23)],
    karsila: ["Bir masada üç kişi oturuyor. Dördüncünün yerine bir torba erik konmuş.", "Kilimin köşesini tutan taş kalkmış, bir köpek sırtüstü yatmış."],
    isler: [
      { id: "tur", ad: "Tomris’le bir tur at", dk: 25, biri: "bor.tomris", acik: true, etki: "b3 m4",
        olur: ["“Bir tur” dediği her bankta bir selam. Üçüne oturdunuz.", "Tomris en kestirme yolu gösterdi. En uzununu zaten biliyordun."] },
      { id: "dal", ad: "Çınarın altında soluklan", dk: 20, etki: "m3 e5",
        olur: ["Sırtını bir gövdeye verdin. Otobüsün uğultusu bir sokak uzaklaştı.", "Dalın arasından iki güvercin seni izledi. Yem çıkmayınca uyudular."] },
    ],
  },
  {
    id: "bor.nakis", tur: "muze", ad: "Köşk bahçesinde öğrenci sergisi", x: 75.5, y: 9.5, yer: "bor.kosk", saat: [hm(10), hm(18)],
    karsila: ["Bahçe kapısının ardında bir halı tezgâhı. Sandalyesi senin boyunda.", "Duvarın bir ucundan öbürüne uzanan kilimin bir köşesi yarım."],
    isler: [
      { id: "desen", ad: "Bordürdeki motifi bul", dk: 20, zar: ["zihin",4], etki: "m4 zi1", olmazEtki: "m1",
        olur: ["Bir kıvrım daha sayınca kuşun başı belirdi. Görevli eliyle gagasını gösterdi.", "Gözün alışınca küçük yaprakları seçtin. Bir tanesi ters, imza gibi."],
        olmaz: ["Üç sırada bir başa döndün. Çıkışta kartın üstünde gördün aradığın motifi."] },
      { id: "pencere", ad: "Sergiyi dolaş", dk: 25, etki: "m4",
        olur: ["Basamakları gören iki sandalye var. Birine oturunca asma yapraklarının gölgesi desenin üstüne düştü.", "Öğrenciler bahçenin başından sonuna aynı renk ipi germiş. Bir ucuna çizimini astın."] },
    ],
  },
  {
    id: "bor.perde", tur: "sahne", ad: "Çamdibi öğrenci sahnesi", x: 4.5, y: 9.5, yer: "bor.sanat", saat: [hm(15), hm(23)],
    karsila: ["İki sandalye bir mutfak olmuş. Arka sırada oyuncuların ev arkadaşları var.", "Gişeden bir mandal verdiler. “Biletler karışıyor, onu yakana tak.”"],
    isler: [
      { id: "seyret", ad: "Tek perdelik oyuna gir", dk: 60, tl: 5, etki: "m7",
        olur: ["Buzdolabı rolündeki arkadaş hiç kımıldamadı. En çok alkışı o aldı.", "Oyuncunun sesi titreyince arka sıradaki seyirci de ayağa kalktı."] },
      { id: "dekor", ad: "Barbaros’la dekoru çevir", dk: 20, biri: "bor.barbaros", zar: ["beden",4], etki: "b3 i1 be1", olmazEtki: "e-2",
        olur: ["Aynı kapı öbür yüzünde vapur iskelesiymiş. İkiniz de kolundan tuttunuz.", "Sahne karardı, sessizce döndürdünüz. Kalkınca herkes başka bir evdeydi."],
        olmaz: ["Kapı, kasayla birlikte açıldı. Barbaros ikisini sahne arkasına taşıdı."] },
    ],
  },
  {
    id: "bor.isit", tur: "lezzet", ad: "Isırık Kumru", x: 39.5, y: 20.5, yer: "bor.kumru", saat: [hm(10), hm(1)],
    karsila: ["Tezgâhın arkasında tek makas. Kâğıda da yetişiyor, peynire de.", "“Sıra sende. Domatesi söyle, gerisini ben biliyorum.”"],
    isler: [
      { id: "kumru", ad: "Kaşarlı kumru al", dk: 15, tl: 7, etki: "t21 m3",
        olur: ["Kabuğu çıtırdadı. İlk lokmadan sonra peynir için geri dönmen gerekti.", "Usta ekmeğin içini bile kızarttı. Isırınca susamlar kucağına döküldü."] },
      { id: "bol", ad: "Bir kumruyu Ege’yle böl", dk: 20, tl: 7, biri: "bor.ege", etki: "t12 b3",
        olur: ["Usta iki yarımı tartar gibi elinde çevirdi. “Siz arkadaş kalın diye.”", "Ege salatalıkları senin yarına taşıdı. Karşılığında peçeteyi aldı."] },
    ],
  },
  {
    id: "bor.sirke", tur: "atolye", ad: "Sirkehane’de desen masası", x: 52.5, y: 20.5, yer: "bor.sirke", saat: [hm(10), hm(17)],
    karsila: ["Vitrinin yanına bir demet kâğıt bıraktılar. Öndeki sayfada boyasız bir kaftan.", "İşlemenin altına cetvel koydular. İki parmak araya bir bahçe sığmış."],
    isler: [
      { id: "ciz", ad: "Deseni kâğıda geçir", dk: 25, etki: "m3 zi1",
        olur: ["Bir çizgi çekip geri döndün. Kâğıdın üstündeki dal diğerine kavuştu.", "İncecik çizgileri sayarken okul zilinin ne zaman çaldığını duymadın."] },
      { id: "anlat", ad: "Didem’le müzeyi dolaş", dk: 25, biri: "bor.didem", etki: "m4 b3",
        olur: ["Didem vitrindeki oyayı işaret etti. “Aynısını bana yapıyor teyzem.”", "Üst kattaki küçük oda ikinize de tanıdık geldi. Sandık kokusundan."] },
    ],
  },
];
