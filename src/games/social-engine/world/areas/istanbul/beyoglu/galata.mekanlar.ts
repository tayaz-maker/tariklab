import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "gal.seyir", tur: "manzara", ad: "Kulenin seyir balkonu", x: 34.5, y: 9.5, yer: "gal.kule", saat: [hm(9), hm(20)],
    karsila: ["Kuyruğun sonunu ararken bir tur attın. Yanında yürüyen adam da sonunu arıyormuş.", "Başı yukarıda birine çarptın. İkiniz de külahın ucuna bakıyormuşsunuz."],
    isler: [
      { id: "balkon", ad: "Sıraya gir, balkona çık", dk: 55, tl: 10, acik: true, etki: "m7",
        olur: ["Evinin olduğu yönü bulana kadar üç vapur yer değiştirdi. Biri oyuncak gibi köprünün altına girdi.", "Kırmızı çatıların arasında tek mavi bir sandalye gördün. Oraya çıkan yol neresi acaba?"] },
      { id: "say", ad: "Tan’la iskeleleri say", dk: 15, biri: "gal.tan", zar: ["zihin",4], etki: "zi1 b3 m3", olmazEtki: "m-1",
        olur: ["Tan uzaktan bir duman gösterdi. “Bak şimdi, şuraya yanaşacak.” Dediğin gibi oldu.", "Karaköy iskelesini seçtin. Tan’ın dürbünüyle balıkçı tezgâhının tentası bile görünüyor."],
        olmaz: ["Şamandırayı iskele sandın. Tan, dürbünü ters tuttuğunu söyledi."] },
      { id: "gunes", ad: "Akşam gölgesini izle", dk: 35, tl: 10, saat: [hm(17), hm(20)], etki: "m5",
        olur: ["Kule kendi gölgesiyle önce komşu damı, sonra bütün yokuşu örttü.", "En son ışık senin gözlüğüne vurdu. Herkes sana döndü."] },
    ],
  },
  {
    id: "gal.dis", tur: "atolye", ad: "Perşembe Pazarı", x: 11.5, y: 19.5, yer: "gal.pazar", saat: [hm(7), hm(18)],
    karsila: ["Aradığın vidayı gösterdin. Üç dükkândan aynı anda aynı soru geldi. “Nereden söktün?”", "Tahta gözlerin hepsinin üstünde başka bir sayı. En küçüğünde çay parası duruyor."],
    isler: [
      { id: "vida", ad: "Vidanın dişini eşle", dk: 30, tl: 2, zar: ["zihin",5], etki: "zi1 m4", olmazEtki: "m-1",
        olur: ["Dişler birbirine tarak gibi geçti. Usta “Bundan elimizde tam bir tane var” dedi.", "Kumpasın ucunda aradığın o yarım milimi buldun. Usta gözlüğünü çıkardı."],
        olmaz: ["İki diş tuttu, üçüncüde durdu. “Yüzünü ezme, bırak.”"] },
      { id: "cekmece", ad: "En alttaki çekmeceyi iste", dk: 15, etki: "m3 so1",
        olur: ["Usta dizlerini tuttu, beraber çömeldiniz. Aradığın parçanın bir boy küçüğü hâlâ gazete kâğıdında.", "Çekmece açıldı, içinden çekmecenin kulpu çıktı. Adam bugün onu arıyormuş."] },
    ],
  },
  {
    id: "gal.aksam", tur: "sahne", ad: "Merdivende akşam", x: 50.5, y: 18.5, yer: "canta", saat: [hm(16), hm(22)],
    karsila: ["İki yandan insanlar iniyor. Asya ortadaki sahanlığa kemanını dayamış.", "Basamakta yalnızca bir palto var. Cebinden uzanan yay, yerin tutulduğunu anlatıyor."],
    isler: [
      { id: "dinle", ad: "Kıvrıma oturup dinle", dk: 20, acik: true, etki: "m4",
        olur: ["Alt basamakta şehrin uğultusu vardı. İki basamak yukarıda yalnızca kemanın sesi kaldı.", "Bir kişi daha yer açtı, sen de yanındakine açtın. En üstte yol hâlâ boş."] },
      { id: "akort", ad: "Asya’ya notayı tut", dk: 20, biri: "gal.asya", zar: ["zihin",4], etki: "b4 m4", olmazEtki: "m-1",
        olur: ["Sen sustuğunda da telin titreşimi devam etti. Asya başını kaldırıp gülümsedi.", "Vapur düdüğü araya girdi. Aynı sesi bulunca ikiniz de güldünüz."],
        olmaz: ["Kaydıkça Asya’nın kaşı yukarı gitti. Sonunda ikiniz de bıraktınız."] },
    ],
  },
  {
    id: "gal.tezgah", tur: "balik", ad: "Karaköy Balık Pazarı", x: 51.5, y: 26.5, yer: "balik", saat: [hm(7), hm(19)],
    karsila: ["Kasaların üstünde buz, altlarında hızla büyüyen bir gölcük var.", "Kırmızı tentenin altında pullar pembe. Bir adım dışarı çıkınca gümüş rengine dönüyorlar."],
    isler: [
      { id: "tava", ad: "Kâğıtta tava ye", dk: 30, tl: 12, etki: "t24 m4",
        olur: ["Bir yandan da vapura baktın. Son dilim ekmeğin üstünde limonun çekirdeği kalmış.", "Sıcak kâğıdı parmaklarının ucundan tutup kıyıya indin. Peşindeki kedi de oturdu."] },
      { id: "kasa", ad: "Rana’ya etiket kes", dk: 20, enerji: 3, biri: "gal.rana", etki: "m3 b4",
        olur: ["Harfleri kocaman yazdın. Rana ta dükkânın arkasından fiyatı okuyup başını salladı.", "Buzun içine batırdığın karton devrildi. Rana kıskacı uzatırken “Ben de öyle öğrendim” dedi."] },
    ],
  },
  {
    id: "gal.ag", tur: "meyhane", ad: "Ağ Meyhanesi", x: 44.5, y: 20.5, yer: "gal.meyhane", saat: [hm(17), hm(1)],
    karsila: ["Masanın ayağını iskambil kâğıdıyla dengelemişler. Çekersen bütün sokak duyacak.", "Beyaz örtünün kenarında kurşunkalemle çizilmiş minicik bir kayık var."],
    isler: [
      { id: "soguk", ad: "Günün soğuk tabağını iste", dk: 25, tl: 11, etki: "m4 t19",
        olur: ["Köz patlıcanın son kaşığını da ekmekle sıyırdın. Karşıdaki aynı tabağı işaret etti.", "Ortaya büyük bir tabak geldi. Yanındaki, tabağın yerini değiştirmeden zeytine uzanmayı öğretti."] },
      { id: "hesap", ad: "Suat’a eski masayı sor", dk: 15, biri: "gal.suat", etki: "b3 m3",
        olur: ["Suat örtüyü kaldırdı. O minicik kayık yıllardır her yeni örtünün altından çıkıyormuş.", "Masanın uç tarafını çevirdi. “Bu yana otur. Eskiden köprüyü buradan görürdük.”"] },
    ],
  },
  {
    id: "gal.civi", tur: "bar", ad: "Çivi", x: 27.5, y: 20.5, yer: "gal.bar", saat: [hm(18), hm(3)],
    karsila: ["Kasaların üstüne oturmuş iki kişi plak kapaklarına bakıyor. Kapının kolu bir İngiliz anahtarı.", "Duvar boydan boya eski aletler. Çekicin yeri boş, üst kattaki komşuya gitmiş."],
    isler: [
      { id: "sec", ad: "Buket’e bir kapak seç", dk: 25, biri: "gal.buket", etki: "b3 m4",
        olur: ["Üstündeki resim solmuş. Buket plağı eline alır almaz hangi yüzü istediğini bildi.", "İlk iki vuruşta kasalardan biri boşaldı. Adam gidip davulun başına oturdu."] },
      { id: "soru", ad: "Mikrofonda bilmece sor", dk: 20, zar: ["karizma",5], etki: "m4 ka1", olmazEtki: "m-1",
        olur: ["Hırdavatçılar sustu. Cevabı arka masadaki kemancı ilk tahminde buldu.", "Buket cevabı tebeşirle tahtanın arkasına yazdı. Herkes aynı anda ayağa kalktı."],
        olmaz: ["Sorunun sonunu getirmeden cevabı söyledin. Bir alkış da buna geldi."] },
    ],
  },
  {
    id: "gal.mermer", tur: "muze", ad: "Bankalar Caddesi’nde eski kasa", x: 59.5, y: 9.5, yer: "gal.banka", saat: [hm(10), hm(18)],
    karsila: ["Demir kapının çapı neredeyse boyun kadar. İçeride kâğıt ve serin taş kokusu var.", "Bir masada dolmakalem, arkasındaki duvarda dünya saatleri. Hiçbiri aynı dakikayı göstermiyor."],
    isler: [
      { id: "defter", ad: "Eski yevmiye defterine bak", dk: 25, etki: "m3 zi1",
        olur: ["Her satırda aynı el. Bir günlüğüne yuvarlak rakamlar gelmiş, ertesi gün yine ince uzun.", "Kırmızı mürekkeple bir kuruşun izi üç sayfa sürmüş. Sonunda iki çizgiyle kapanıyor."] },
      { id: "yanki", ad: "Kasanın içinde fısılda", dk: 15, etki: "m3",
        olur: ["Dışarıdaki görevli gülümsedi. İçeride yankılanan sesin dışarıya kadarı buymuş.", "Boş kasayı bir öksürük doldurdu. Adımlarını yavaşlatarak çıktın."] },
    ],
  },
  {
    id: "gal.kirim", tur: "ziyaret", ad: "Kırım Kilisesi bahçesi", x: 90.5, y: 8.5, yer: "gal.kilise", saat: [hm(10), hm(17)],
    karsila: ["Yokuşta taş duvar birden aralanıyor. Arkasında dar bir bahçe var.", "Sivri kemerlerin gölgesi basamaklardan aşağı inmiş. Girişte sessiz olmanı rica ettiler."],
    isler: [
      { id: "giris", ad: "Taş avluda dinlen", dk: 20, etki: "m3 v3",
        olur: ["Kuş sesleriyle karşı evin penceresinden gelen kaşık sesi birbirine karıştı.", "Arka sıraya oturdun. Bütün o merdiveni çıkarken ne kadar hızlı soluduğunu yeni fark ettin."] },
      { id: "bahce", ad: "Bahçe yolunda yürü", dk: 15, etki: "v2 m2",
        olur: ["Bahçe kapısına geldiğinde caddenin gürültüsü yeniden duyuldu.", "Görevlinin gösterdiği dar yoldan döndün. Ağaçların arasından yalnızca çan kulesi görünüyordu."] },
    ],
  },
  {
    id: "gal.pogaca", tur: "lezzet", ad: "İskelede poğaça", x: 83.5, y: 27.5, yer: "iskele", saat: [hm(6), hm(16)],
    karsila: ["Tepsinin camı buğu içinde. İlk vapur yanaşmadan peynirliyle patatesliyi ayırmak zor.", "Kesenin dibi ılık, üstü kıtır. Usta iki kişilik bozukluğu daha sormadan hazırladı."],
    isler: [
      { id: "sade", ad: "Sıcak Karaköy poğaçası al", dk: 10, tl: 2, etki: "t13 m3",
        olur: ["Üstündeki çatal izinden ikiye böldün. İkinci yarıyı sakladığın peçete yağdan şeffaf oldu.", "Bir elinle poğaçayı, öbürüyle çayı tuttun. Vapuru da böyle selamladın."] },
      { id: "paket", ad: "Son iki peynirliyi bölüş", dk: 15, tl: 5, etki: "m4 t14",
        olur: ["Sıradaki adam uzattığın poğaçayı aldı. Dönüp iki çay ısmarladı.", "Kâğıdı ikiye ayırınca bütün kırıntı sana kaldı. Karşındaki de son zeytini sana uzattı."] },
    ],
  },
];
