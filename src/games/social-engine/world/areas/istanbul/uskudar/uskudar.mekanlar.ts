import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "usk.caylik", tur: "caybahcesi", ad: "Mehtap Çay Bahçesi", x: 22.5, y: 20.5, yer: "usk.mulk", saat: [hm(7), hm(1)],
    karsila: ["İki çay arasına bir şehir sığmış. Ece tepsiyi dizine dayayıp sana yer gösterdi.", "Bir masa denize çapraz duruyor. İşin sırrı camdaki yansımadaymış."],
    isler: [
      { id: "ince", ad: "İnce bellide çay iste", dk: 20, tl: 2, etki: "m4",
        olur: ["Bardağı göz hizana kaldırdın. Kız Kulesi çayın içinden kocaman göründü.", "İlk yudumda gözlüğün buğulandı. Karşı kıyı bir dakikalığına kayboldu."] },
      { id: "tepsi", ad: "Ece’yle tepsiyi dengele", dk: 20, biri: "usk.ece", zar: ["zihin",4], etki: "b4 m4", olmazEtki: "m-1",
        olur: ["Dolu bardaklar ortada, boşlar kenarda. Merdiveni bir damla dökmeden indin.", "Bir tek kaşık oynadı. Ece sessizce başını salladı."],
        olmaz: ["Çay tabağa taştı. Ece önlüğün cebinden bir bez daha çıkardı."] },
    ],
  },
  {
    id: "usk.kule", tur: "manzara", ad: "Salacak basamakları", x: 31.5, y: 30.5, yer: "minder", saat: [hm(7), hm(1)],
    karsila: ["Minderlerin hepsi aynı yöne çevrilmiş. En alttakinin kenarı ıslak.", "Kulenin üstündeki bayrağın döndüğü yöne bakıp oturacak yer seçiyorlar."],
    isler: [
      { id: "mehtap", ad: "Mehtabı bekle", dk: 35, saat: [hm(20), hm(23)], acik: true, etki: "m7",
        olur: ["Suyun üstündeki ışığı önce küçük bir tekne, sonra bir martının ayağı kesti.", "Kulenin penceresi bir an ay kadar parlak göründü. Yanındaki çayını soğuttu."] },
      { id: "bos", ad: "Tamer’e boşları uzat", dk: 15, biri: "usk.tamer", etki: "b4 m3",
        olur: ["Bardaklar elden ele yukarı çıktı. En üste varınca bir alkış koptu.", "Tamer basamağa ilişti. “Şunu ilk kez oturarak gördüm.”"] },
    ],
  },
  {
    id: "usk.rota", tur: "vapurturu", ad: "İskeleden Boğaz turu", x: 71.5, y: 27.5, yer: "iskele", saat: [hm(7), hm(21)],
    karsila: ["Alttan gelen trenin uğultusu kesildi. Şimdi üstteki tahta iskele titriyor.", "“İki dakika var.” Selim bunu söylerken üç kişi daha koştu."],
    isler: [
      { id: "donus", ad: "Kuleyi denizden dolaş", dk: 45, tl: 8, acik: true, etki: "m5",
        olur: ["Hep baktığın taraf birden arkanıza geçti. Öteki yüzde küçük bir kapı gördün.", "Bir vapurluk mesafeden Salacak’taki minderler tek çizgi olmuştu."] },
      { id: "sira", ad: "Selim’le iki sıra kur", dk: 20, biri: "usk.selim", zar: ["karizma",4], etki: "b4 so1", olmazEtki: "m-1",
        olur: ["Bavullu yolcuları geniş geçide aldınız. Aradaki yaşlı çiftin eli hiç ayrılmadı.", "Son turnike de açıldı. Selim sıranın sonunu ilk kez gördü."],
        olmaz: ["Bir sonraki tren geldi. İki sıranın arasına bir üçüncüsü kuruldu."] },
    ],
  },
  {
    id: "usk.hayir", tur: "ziyaret", ad: "İmaretin avlusu", x: 62.5, y: 9.5, yer: "usk.vakif", saat: [hm(8), hm(18)],
    karsila: ["İçinin buğusu dağılsın diye tencerelerin kapağı bir parmak aralık.", "Bir hanım iki kabı üst üste koydu. “Alttaki karşı komşumun.”"],
    isler: [
      { id: "kap", ad: "Suzan’la sefer tası diz", dk: 25, biri: "usk.suzan", etki: "b3 m4",
        olur: ["Kulpundan tanıdığın kabın üstüne eski bir isim yazdın. Suzan aynı evi hatırladı.", "Kalan iki kapağı değiştirince bütün taslar kapandı."] },
      { id: "ekmek", ad: "Fazladan ekmek bırak", dk: 20, tl: 4, etki: "m4",
        olur: ["Fırından gelen ekmekleri keseye koydun. Köşesi hâlâ elini yakıyordu.", "Sabah boş duran sepette şimdi birbirine yaslanan sıcak somunlar var."] },
    ],
  },
  {
    id: "usk.renk", tur: "atolye", ad: "Çarşıda ebru", x: 69.5, y: 9.5, yer: "usk.han", saat: [hm(10), hm(19)],
    karsila: ["Dükkânın gerisinde sığ bir tekne. Bütün sesler eşikte kalıyor.", "Latif Usta’nın parmakları masmavi. Önündeki kâğıda henüz bir şey değmemiş."],
    isler: [
      { id: "tarak", ad: "Latif’le tarak çek", dk: 35, tl: 6, biri: "usk.latif", zar: ["zihin",4], etki: "b4 zi1", olmazEtki: "m-1",
        olur: ["Renkler dişlerin peşine takıldı. Usta bir köşeyi kendine ayırdı.", "Kâğıdı kaldırınca alttan bir lale çıktı. Latif Usta gözlerini kıstı."],
        olmaz: ["Tarak suya fazla girdi. İki renk aynı köşede toplandı."] },
      { id: "kurut", ad: "Kâğıtları ipe as", dk: 15, etki: "m3",
        olur: ["Dükkândan geçen rüzgâr bütün kâğıtları aynı anda çevirdi.", "Son mandal küçücük bir mavi iz bıraktı. Usta “imzan” dedi."] },
    ],
  },
  {
    id: "usk.sicak", tur: "hamam", ad: "Çinili Hamam", x: 36.5, y: 9.5, yer: "usk.hamam", saat: [hm(8), hm(21)],
    karsila: ["Kubbede yıldız gibi delikler. İçeri düşen ışık buharla yer değiştiriyor.", "Bir çift takunya eşikten döndü. Mesut “o senin numaran değil” dedi."],
    isler: [
      { id: "tas", ad: "Sıcak taşta dinlen", dk: 40, tl: 16, etki: "m5",
        olur: ["Başını çevirdikçe kubbenin bir ışığı eksiliyor, bir başkası çıkıyordu.", "Dışarıda vapur kalkmış, sen burada omuzlarının indiğini hissettin."] },
      { id: "ses", ad: "Mesut’a yankıyı sor", dk: 15, biri: "usk.mesut", etki: "b3 m3",
        olur: ["Mesut bir kere el çırptı. Duvar ikincisini tamamladı.", "İki ayrı kurnadan gelen su, ortada bir ses oluyormuş."] },
    ],
  },
  {
    id: "usk.tava", tur: "balik", ad: "Çinekop Tava", x: 94.5, y: 20.5, yer: "usk.balik", saat: [hm(10), hm(22)],
    karsila: ["Ömer Usta ekmeğin bir yüzünü tavaya dokundurdu. Sıranın başı bir adım yaklaştı.", "Kapının yanında bir tas su. Kediler sırayı insanlardan önce kurmuş."],
    isler: [
      { id: "yarim", ad: "Soğanlı yarım ekmek al", dk: 20, tl: 9, etki: "t28 m4",
        olur: ["İçinden bir limon çekirdeği çıktı. Peçeteyi açınca yanına bir tane daha düştü.", "Vapuru seyrederek yedin. Ekmeğin sonu martıya kaldı."] },
      { id: "limon", ad: "Ömer Usta’ya limon kes", dk: 15, biri: "usk.omer", etki: "b3 m3",
        olur: ["Sen birini bitirirken müşterinin biri iki dilim istedi.", "Ömer Usta avucundaki limonu tezgâha yuvarladı. Ellerine kokusu kaldı."] },
    ],
  },
  {
    id: "usk.tel", tur: "sahne", ad: "Kırk Tel dinletisi", x: 115.5, y: 20.5, yer: "usk.kurs", saat: [hm(12), hm(22)],
    karsila: ["Pencereyi kapatmışlar. Kapının altından bütün prova sokağa çıkıyor.", "Nejla Hanım bir sandalye daha buldu. Ön sırada tek boşluk var."],
    isler: [
      { id: "prova", ad: "Nejla Hanım’la usul tut", dk: 30, biri: "usk.nejla", etki: "b4 m3",
        olur: ["Dizine vurduğun son vuruşta odadakiler aynı anda sustu.", "Ayağının ucuyla tuttuğun ölçüyü arka sıra da duydu."] },
      { id: "kulak", ad: "Kapı dibinde dinle", dk: 25, etki: "m4",
        olur: ["Telden süzülen ses kapı kolunda bir an titredi.", "Dışarıdaki simitçi bile son notaya kadar bekledi."] },
    ],
  },
  {
    id: "usk.sise", tur: "gazoz", ad: "Bilyeli Gazoz", x: 109.5, y: 20.5, yer: "usk.gazoz", saat: [hm(10), hm(23)],
    karsila: ["Soğutucunun yanındaki kutu rengârenk kapaklarla dolu.", "Ekrem açacağı tezgâha bağlamış. İpi dışarıdaki masaya kadar uzanıyor."],
    isler: [
      { id: "sade", ad: "Buz gibi sade gazoz aç", dk: 15, tl: 2, etki: "m4",
        olur: ["Kapak masada üç tur döndü, bardağın altında durdu.", "İlk köpük burnuna kaçtı. İkinci yudumu beklettin."] },
      { id: "renk", ad: "Ekrem’le kapak diz", dk: 20, biri: "usk.ekrem", etki: "b4 m3",
        olur: ["Mavi kapaklar Boğaz oldu. Ortaya bir tek kırmızı kapak koydunuz.", "Ekrem eksik yeşili kasanın altından çıkardı. Sırayı sen tamamladın."] },
    ],
  },
];
