import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "byg.leylak", tur: "sinema", ad: "Leylak Sineması", x: 31.5, y: 9.5, yer: "byg.mulk", saat: [hm(12), hm(24)],
    karsila: ["Perdenin yamasını ancak ışıklar sönünce fark ediyorsun. Üçüncü sırada bir koltuk gıcırdıyor.", "Gişeci elindeki bileti ikiye yırttı. “Sen sağdan gir, rüzgâr yapmasın.”"],
    isler: [
      { id: "matine", ad: "Matinede balkona çık", dk: 95, tl: 9, saat: [hm(12), hm(17)], etki: "m7",
        olur: ["İçeride topu topu dört kişi. Aynı yerde güldünüz, çıkışta birbirinizi buldunuz.", "Aşağıda bir şemsiye unutmuşlar. Perdeye düşen yağmur sesinde bir an açılacak sandın."] },
      { id: "makara", ad: "Selim’le boş makarayı sar", dk: 25, biri: "byg.selim", etki: "m3 zi1 b4",
        olur: ["Selim iki parmağını kenara koydu. Şerit sonuna yaklaşınca kolun nasıl hafiflediğini hissettin.", "Bir karede durmuşsunuz. Arkadaki vitrinde yıllar önce kapanan tuhafiyeyi gördün."] },
      { id: "gece", ad: "Son gösterime kal", dk: 110, tl: 14, saat: [hm(19), hm(23)], etki: "m8",
        olur: ["Kırmızı perde ağır ağır kapandı. Sokağa çıktığında afişin üstüne yenisini geçirmişler.", "İki saat önce boş bıraktığın cadde şimdi salondan daha kalabalık."] },
    ],
  },
  {
    id: "byg.esik", tur: "sahne", ad: "Eşik Sahne", x: 100.5, y: 7.5, yer: "byg.sahne", saat: [hm(16), hm(24)],
    karsila: ["Sahneye giden merdiven bir daire kapısında bitiyor. Zilde “Gişe” yazıyor.", "Otuz sandalye saydın. Oyuncular kendi sandalyelerini yanlarında getirdiler."],
    isler: [
      { id: "sufle", ad: "Eda’ya karşıdan replik ver", dk: 30, biri: "byg.eda", zar: ["karizma",4], etki: "m4 b3 ka1", olmazEtki: "m-1",
        olur: ["Eda ağzını açmadan sıra sana geldi. Son cümle bitince yukarıdaki ışıkçı da alkışladı.", "Pencerenin dışından geçen tramvayı oyuna kattınız. Eda gülmemek için sırtını döndü."],
        olmaz: ["Soruyu iki defa okudun. Eda sabırla üçüncü kez cevapladı."] },
      { id: "oyun", ad: "Ön sıradan oyunu izle", dk: 80, tl: 18, saat: [hm(19), hm(23)], etki: "m7",
        olur: ["Sofra kurdular. Birden fazladan konan tabağın senin önünde olduğunu anladın.", "Son perdede karanlığın içinden bir el uzandı. Bütün salon seninle birlikte ayağa kalktı."] },
    ],
  },
  {
    id: "byg.pus", tur: "kulup", ad: "Pus", x: 35.5, y: 18.5, yer: "byg.gece", saat: [hm(21), hm(4)],
    karsila: ["Vestiyerde herkesin ceketi siyah. Fişi cebine iki kere baktıktan sonra koydun.", "Merdivenin son basamağında bas sesi ayakkabının altına vuruyor."],
    isler: [
      { id: "gecis", ad: "Lale’ye sıradaki devri say", dk: 20, biri: "byg.lale", zar: ["zihin",5], etki: "m4 b3", olmazEtki: "m-1",
        olur: ["Dördü parmağınla gösterdin. Lale eliyle iki kere masaya vurdu, kalabalık hep birden döndü.", "Tam vaktinde başınla işaret verdin. Lale ilk kez kulaklığını indirdi."],
        olmaz: ["Bir ölçü erken girdin. Lale işareti saçını düzelterek karşıladı."] },
      { id: "teras", ad: "Hava almaya çık", dk: 15, etki: "m3 e2",
        olur: ["Aşağıda iki taksici satranç oynuyor. Birinin sırası gelene kadar içeride üç parça değişti.", "Çatıdaki güvercinler senin kadar uyanık. Biri havalandırmanın üstüne tünedi."] },
    ],
  },
  {
    id: "byg.nar", tur: "meyhane", ad: "Kırık Nar", x: 44.5, y: 20.5, yer: "byg.meyhane", saat: [hm(17), hm(1)],
    karsila: ["Sandalyeyi çekince bütün sokak yana kayıyor. Ortadaki boşluk tam bir tepsi genişliğinde.", "Sokağın başında kurulan masanın sonuna yürüyene kadar üç kere selam verdin."],
    isler: [
      { id: "meze", ad: "Melih’in seçtiği mezeyi dene", dk: 35, tl: 12, biri: "byg.melih", etki: "m4 t20 b3",
        olur: ["“Şundan bir al.” Melih başında bekledi. Sen ikinciyi alana kadar adını söylemedi.", "Nar taneleri tabakta bir köşede toplanmış. Melih tabağın altına bir peçete sıkıştırdı."] },
      { id: "fasil", ad: "Yan masanın faslına katıl", dk: 30, etki: "m5",
        olur: ["Tempo tutmaya başladın. Karşılıklı bardaklarda kaşıklar seninle birlikte sallandı.", "Bir masadan başlıyor, öbür masada bitiyor. Kimse bütün sözleri tek başına bilmiyor."] },
    ],
  },
  {
    id: "byg.yanki", tur: "bar", ad: "Yankı", x: 40.5, y: 18.5, yer: "byg.bar", saat: [hm(17), hm(3)],
    karsila: ["Duvarda eski konserlerin biletleri çerçeveli. Birinin arkasında hâlâ bir telefon numarası var.", "Sahne o kadar yakın ki davulcu suyu senden istedi."],
    isler: [
      { id: "ses", ad: "Cem’le ses kontrolü yap", dk: 20, biri: "byg.cem", saat: [hm(17), hm(20)], etki: "m4 b3",
        olur: ["Bir masanın altına peçete sıkıştırdınız. Üç gündür aradıkları cızırtı kesildi.", "“Bir iki” diye başladın. Cem gülerek hesabı on yediye kadar götürdü."] },
      { id: "arka", ad: "Arka odadaki grubu dinle", dk: 50, tl: 8, etki: "m6",
        olur: ["Ön taraf boşalmış. Arka odada ayakta bile yer yok, kapı eşiğinde dinledin.", "Son parçada gitarın bir teli koptu. Davulcu kalan boşluğa kaşığıyla yetişti."] },
    ],
  },
  {
    id: "byg.tel", tur: "atolye", ad: "Galatasaray’da açık kutu", x: 60.5, y: 18.5, yer: "muzik", saat: [hm(14), hm(22)],
    karsila: ["Nil’in gitar kutusuna üç bozukluk, bir de köşesi kopmuş tramvay bileti düşmüş.", "Önce tek kişi duruyor. Arkasından duranlar neye baktığını anlamaya çalışıyor."],
    isler: [
      { id: "tempo", ad: "Nil’in ritmine el çırp", dk: 25, biri: "byg.nil", zar: ["karizma",4], acik: true, etki: "m5 b4 ka1", olmazEtki: "m-1",
        olur: ["Önünden yürüyüp geçen adam durağa kadar alkışı sürdürdü.", "Zil iki kere vurdu. Nil ölçüyü kaçırmadan tramvaya başıyla selam verdi."],
        olmaz: ["Caddeyle aynı hızda gittin. Nil seni gözleriyle yavaşlattı."] },
      { id: "kutu", ad: "Kutuyu birlikte topla", dk: 15, biri: "byg.nil", etki: "m3 b3",
        olur: ["İki biletin arasından eski bir düğme çıktı. Nil paltonun koluna tuttu. “Benimmiş.”", "Kadife kaplığın cebinde akort aleti bulundu. Tam bir haftadır herkes arıyormuş."] },
    ],
  },
  {
    id: "byg.cicek", tur: "lezzet", ad: "Pasajın içi", x: 55.5, y: 20.5, yer: "byg.pasaj", saat: [hm(10), hm(23)],
    karsila: ["Taşın üstünde bir tepsi sesi, başını kaldırınca tavanda bir yüz daha.", "Yağmuru cam tavandan saymak kolay. Hangi masaya kaç damla düştüğünü de garson biliyor."],
    isler: [
      { id: "dolma", ad: "Bir tabak midye söyle", dk: 20, tl: 6, etki: "m3 t14",
        olur: ["Limonu sıkar sıkmaz karşı masadan da bir el uzandı. Kalan yarısını paylaştınız.", "Son kabuğu kapatınca garson hesabı getirdi. O da seninle birlikte saymış."] },
      { id: "detay", ad: "Kabartmalardaki yüzleri say", dk: 15, zar: ["zihin",4], etki: "m3 zi1", olmazEtki: "m-1",
        olur: ["Birinin gözü sokağa bakıyor, birinin masaya. Eksik olanı lambanın arkasında buldun.", "Herkesin fotoğrafını çektiği yüzün hemen yanında küçücük bir baş daha var."],
        olmaz: ["Garson sayıyı duyunca güldü. Son iki tanesi camdaki yansıman."] },
    ],
  },
  {
    id: "byg.gezipark", tur: "koru", ad: "Gezi merdivenleri", x: 5.5, y: 18.5, yer: "gezi", saat: [hm(6), hm(23)],
    karsila: ["Basamaklarda henüz kimse yok. İlk çaycı iki bardakla çıkıyor.", "Yukarıda ağaçların sesi var. Bir basamak aşağıda bütün meydan."],
    isler: [
      { id: "otur", ad: "Üst basamakta soluklan", dk: 20, etki: "m3 e4",
        olur: ["Ayakkabının bağını çözdün. Hemen yanında bir kedi aynısını öbürüne yaptı.", "Tam karşında birisi yeni bir gazete açtı. Rüzgâr sayfaları sana çevirdi."] },
      { id: "sabah", ad: "Sabah yürüyüşüne katıl", dk: 30, saat: [hm(6), hm(10)], etki: "m4 e-2",
        olur: ["Aynı iki kişi parkın her dönüşünde sana yeniden günaydın dedi.", "Süpürge izinin bir yanından gidip öbür yanından geri döndün."] },
    ],
  },
  {
    id: "byg.avlu", tur: "ziyaret", ad: "Sent Antuan avlusu", x: 74.5, y: 6.5, yer: "byg.kilise", saat: [hm(9), hm(18)],
    karsila: ["Kemerin altında adımlarını yavaşlattın. Caddenin uğultusu arkada kaldı.", "Kırmızı tuğlanın arasındaki pencerelerden renkli ışıklar düşüyor."],
    isler: [
      { id: "sessiz", ad: "Arka sırada sessizce otur", dk: 15, etki: "m3 v3",
        olur: ["Kapı her açıldığında bir parça sokak sesi içeri doldu, sonra yeniden sessizlik.", "Sıranın ucundan geçen görevli başıyla selam verdi. Bir süre daha oturdun."] },
      { id: "cam", ad: "Avludan vitraylara bak", dk: 10, etki: "m2 v2",
        olur: ["Gölgede kalan camlar güneş yer değiştirince birer birer renklendi.", "Kapı eşiğindeki ince mavi çizgi sen çıkana kadar taşın öbür ucuna vardı."] },
    ],
  },
  {
    id: "byg.tunel", tur: "manzara", ad: "Galip Dede’nin başı", x: 115.5, y: 10.5, yer: "galata", saat: [hm(7), hm(24)],
    karsila: ["Yokuş iki apartmanın arasından bir şerit gökyüzüne açılıyor.", "Kuleye kadar kaç çatı olduğunu sayarken tramvay arkanda yön değiştiriyor."],
    isler: [
      { id: "bos", ad: "Dükkânlar açılmadan bak", dk: 15, saat: [hm(7), hm(10)], etki: "m4",
        olur: ["Bir kapı açıldı. Yokuş boyunca ilk ses bir kemanın boş telinden geldi.", "Sabah gazeteleri koltuk altında. Kaldırımın tamamı seninle gazete dağıtıcısına kalmış."] },
      { id: "isik", ad: "Çatılarda ışıkları bekle", dk: 20, saat: [hm(18), hm(24)], etki: "m4",
        olur: ["Kulenin çevresindeki ilk pencere yandı. Birinin eli perdeyi yavaşça çekti.", "Gökyüzü bir ton koyulaştı. Bacaların arasındaki ışıklı çizgiyi şimdi seçebiliyorsun."] },
    ],
  },
];
