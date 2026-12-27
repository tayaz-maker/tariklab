import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "sar.orta", tur: "okulbahcesi", ad: "Orta Saha", x: 76.5, y: 18.5, yer: "cim", saat: [hm(8), hm(22)],
    karsila: ["Biri hırkasını kale direği yapmış. Öbür direk bir çift bot.", "Çimin en güneşli yerinde bir kediyle üç ders notu yatıyor."],
    isler: [
      { id: "frizbi", ad: "Diski havada yakala", dk: 25, enerji: 3, zar: ["beden",4], etki: "m4 be1", olmazEtki: "m-1",
        olur: ["Avucuna oturdu. Önce sen şaşırdın, sonra öbür takım.", "Bir adım kala tuttun. Hırkayı geri alıp kaleyi iki adım daralttılar."],
        olmaz: ["Islak çimde kaydın. Dizinin yeşili yıkamakla çıkmaz."] },
      { id: "ser", ad: "Hırkanı serip uzan", dk: 20, etki: "m3 e3",
        olur: ["Yastık yaptığın çantanın içinde bir mandalina varmış.", "Gözlerini açtın. Gölgedeki tek kişi sensin."] },
    ],
  },
  {
    id: "sar.koru", tur: "koru", ad: "Aşiyan yamacında yürüyüş", x: 112.5, y: 18.5, yer: "yokus", saat: [hm(7), hm(21)],
    karsila: ["Kestirmeyi sorunca herkes başka bir basamak gösterdi.", "Serinlik ağaçların bittiği yere kadar sürüyor."],
    isler: [
      { id: "in", ad: "Ağaçların altından in", dk: 30, enerji: 4, etki: "m4 be1",
        olur: ["Kıyı görünmeden vapurun düdüğünü duydun.", "Bir kedi iki basamakta bir seni bekledi. Meğer aşağıda kabı var."] },
      { id: "say", ad: "Basamakları say", dk: 15, etki: "m3",
        olur: ["İlk sahanlıkta biri saati sordu. Baştan saydın.", "Senin sayınla bankta oturanınki bir tutmadı."] },
    ],
  },
  {
    id: "sar.seyir", tur: "manzara", ad: "Güney’den Boğaz", x: 70.5, y: 25.5, yer: "seyir", saat: [hm(6), hm(24)],
    karsila: ["Geminin burnu çoktan geçti. Kuyruğu hâlâ ağacın arkasında.", "Aşağıda beyaz bir çizgi açılıyor. Ardından ikinci bir vapur."],
    isler: [
      { id: "defter", ad: "Yamacı deftere çiz", dk: 20, etki: "m4 zi1",
        olur: ["Korkuluk eğri oldu. Yanına oturan kendi cetvelini uzattı.", "Suyu boyamaya kalemin yetmedi. Kâğıdın mavisini bıraktın."] },
      { id: "dinle", ad: "Gözünü kapatıp dinle", dk: 15, etki: "m3 e2",
        olur: ["Önce motor, sonra rüzgâr. En son arkandan gelen tost siparişi.", "Gemi görünmez oldu. Sesi bir kıvrım daha kaldı."] },
    ],
  },
  {
    id: "sar.arsiv", tur: "muze", ad: "Üniversite Kültürel Miras Müzesi", x: 98.5, y: 20.5, yer: "sar.muze", saat: [hm(10), hm(17)],
    karsila: ["Camın altında köşeleri kıvrılmış bir kampüs fotoğrafı var.", "Fotoğraftaki merdivenin aşınmış basamağını tanıdın."],
    isler: [
      { id: "album", ad: "Aslı’yla eski albümü aç", dk: 25, biri: "sar.asli", etki: "m4 b3",
        olur: ["“Şu fidanı gördün mü?” Camın dışında koca bir ağaç.", "İki fotoğrafta da aynı pencere açık. Üst kat hâlâ havadar."] },
      { id: "bul", ad: "Eski planda yolu bul", dk: 20, zar: ["zihin",4], etki: "m3 zi1", olmazEtki: "m-1",
        olur: ["Saat kulesini tutunca geri kalan her şey yerine oturdu.", "İki yapının arasındaki çizgi, sabah yürüdüğün yolmuş."],
        olmaz: ["Planı ters tutmuşsun. Deniz bir türlü doğru tarafa gelmedi."] },
    ],
  },
  {
    id: "sar.tostcu", tur: "lezzet", ad: "Ders arası tost", x: 35.5, y: 20.5, yer: "sar.tost", saat: [hm(7), hm(24)],
    karsila: ["Ekmekler üst üste. Her birinin kâğıdında ayrı bir harf var.", "Makineyi açtılar. Sıradaki üç kişi aynı anda uzandı."],
    isler: [
      { id: "ye", ad: "Çift kaşarlı söyle", dk: 15, tl: 4, etki: "m3 t12",
        olur: ["İlk ısırıkta peynir dışarı uzadı. İkincide hizaya geldi.", "Öbür yarıyı saklayacaktın. Bir sonraki derse kırıntı kaldı."] },
      { id: "sira", ad: "Ercan’a kâğıt yetiştir", dk: 15, biri: "sar.ercan", etki: "m3 b3",
        olur: ["“En güzel el yazısı sende.” Tostları isimleriyle çağırdın.", "Bir kâğıt eksik çıktı. Ercan kendi tostunu tabakta yedi."] },
    ],
  },
  {
    id: "sar.salon", tur: "sahne", ad: "Albert Long Hall", x: 67.5, y: 20.5, yer: "sar.saat", saat: [hm(10), hm(23)],
    karsila: ["Prova arasında bir koltuk kendi kendine kapandı. Sesi en arkaya gitti.", "Kapının önünde biletler, pencerenin altında çalgı kutuları."],
    isler: [
      { id: "prova", ad: "Açık provaya otur", dk: 40, etki: "m5",
        olur: ["Aynı yere üç kere döndüler. Dördüncüde nefesini tuttun.", "En arkadaki koltuktan sahnedeki sayfa çevrilirken çıkan sesi duydun."] },
      { id: "liste", ad: "Emre’yle sıra numaralarını bul", dk: 20, biri: "sar.emre", etki: "m3 b3",
        olur: ["İlk sıra boş bırakılmış. Birazdan oraya koro oturacakmış.", "Çift numaraların solda olduğunu en sona kalınca çözdünüz."] },
    ],
  },
  {
    id: "sar.fincan", tur: "gazoz", ad: "Kenar’da grup ödevi", x: 63.5, y: 9.5, yer: "sar.kafe", saat: [hm(9), hm(24)],
    karsila: ["Dört masa birleşti. Tek priz hâlâ cam kenarında.", "Cam buğulu. Birisi parmağıyla teslim tarihini yazmış."],
    isler: [
      { id: "yer", ad: "Ediz’le masaları ayır", dk: 25, biri: "sar.ediz", saat: [hm(12), hm(20)], etki: "m4 b3",
        olur: ["Bir masayı çeker çekmez peçetenin altından bir kaynakça düştü.", "“Bu kadarını ben de okudum.” Ediz giriş sayfasını işaret etti."] },
      { id: "cay", ad: "Çayı tazele", dk: 15, tl: 2, etki: "m3 e2",
        olur: ["İki çay arasında yazdığın tek satır dosyanın adı oldu.", "Altlıktaki halkaya bakılırsa bu masa bugün altıncı bardakta."] },
    ],
  },
  {
    id: "sar.baski", tur: "atolye", ad: "Çift Yüz’de baskı", x: 53.5, y: 9.5, yer: "sar.mulk", saat: [hm(8), hm(19)],
    karsila: ["Makinenin bir gözü kapalı. Üzerine el yazısıyla “bana dokunma” yazmışlar.", "Spiral kutusunun dibinde her renkten bir tane kalmış."],
    isler: [
      { id: "cilt", ad: "Zeliha’yla spirali geçir", dk: 25, biri: "sar.zeliha", saat: [hm(8), hm(17)], etki: "m4 b4",
        olur: ["Bir diş boş kaldı. “Son sayfayı yarın ekleriz.”", "Son kıvrımı beraber kapattınız. Kapak ilk kez düz durdu."] },
      { id: "sirala", ad: "Çift sayfaları sırala", dk: 20, zar: ["zihin",4], etki: "m4 zi1", olmazEtki: "m-1",
        olur: ["Araya kaçan boş sayfayı buldun. Sayılar yine karşı karşıya.", "İçindekilerle son bölüm bu sefer aynı şeyi söylüyor."],
        olmaz: ["Arka kapak içeride kaldı. Bir tur daha çevirdin."] },
    ],
  },
  {
    id: "sar.kulup", tur: "dernek", ad: "Güney Kapı’da kulüp masası", x: 50.5, y: 20.5, yer: "sar.kapi", saat: [hm(10), hm(21)],
    karsila: ["Bir yanda satranç tahtası, öbüründe kostüm sandığı.", "İsim listesi kâğıdın arkasına taşmış. Son kişi kendi kalemini vermiş."],
    isler: [
      { id: "katil", ad: "İlk toplantıyı sor", dk: 20, etki: "m3 so1",
        olur: ["Yer belli, saat belli. Hangi binada olduğunu kimse bilmiyor.", "Üç masa aynı saati önermiş. Akşam üçüne birden uğrayacaksın."] },
      { id: "ilan", ad: "İlanın kopan köşesini tut", dk: 15, etki: "m3",
        olur: ["Tarih yeniden göründü. Daha iki gün varmış.", "Bant rüzgârı dinlemedi. Sonunda sen de ilanda kaldın."] },
    ],
  },
];
