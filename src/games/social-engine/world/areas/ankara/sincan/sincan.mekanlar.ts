import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "sin.masal", tur: "koru", ad: "Harikalar Diyarı", x: 111.5, y: 9.5, yer: "sin.harika", saat: [hm(8), hm(22)],
    karsila: [
      "Girişteki krokide iki parmak arası bir yol. Başını kaldırdın, ta göletin ötesindeki kulelere kadar uzanıyor.",
      "Önünde yürüyen adam telefonda yerini tarif ediyor. “Büyük ayakkabının oradayım. Yok, sol teki.”",
    ],
    isler: [
      { id: "heykel", ad: "Dev masal heykellerini gez", dk: 45, enerji: 6, acik: true, etki: "m6 be1",
        olur: ["Her heykelin önünde masalın sonunu hatırlamaya çalıştın. Birini hiç çıkaramadın, ona da bir son yakıştırdın.", "Heykelin kolunun gölgesi yolun karşısına kadar uzandı. Yürüdün, dönüp baktın. Koca avucuna sığmışsın."] },
      { id: "resim", ad: "Berna’yla gölgeleri çiz", dk: 35, saat: [hm(16, 30), hm(19)], acik: true, biri: "sin.berna", zar: ["zihin", 4], etki: "m5 b4 zi2", olmazEtki: "m2 b2 zi1",
        olur: ["Kalemini kaldırdığında Berna defterleri uç uca getirdi. Senin çizdiğin kulenin gölgesi onun göletine düştü.", "Bir tek şapkasından tanıdı Berna hangi heykeli çizdiğini. Sen de onun sayfasında kendi başını buldun."],
        olmaz: ["Sen silip baştan alıncaya kadar güneş yer değiştirdi. Berna bir ok çekti. “Az evvel buradaydı.”"] },
      { id: "demlik", ad: "Zeynep’e göl kıyısında çay koy", dk: 25, tl: 4, saat: [hm(10), hm(13)], biri: "sin.zeynep", acik: true, etki: "m5 b4 v1",
        olur: ["Zeynep her gelene bir bardak koymak için doğruldu. Sonunda demliği göremeyeceği bir yere aldın. Çayı sıcakken bitti.", "“İki tane de bana koy.” İkinciyi ne yapacaksın dedin. “İlkini içerken biri çağırır diye.” Kimse çağırmadı."] },
    ],
    dedikodu: ["{ad} Harikalar Diyarı’nda bütün heykellerle boy ölçüşmüş. Bir tek oturanları geçmiş.", "Parka gidenler {ad} için “Kulenin orada beklesin,” demişler. Hangi kule, onu da bilen yok."],
  },
  {
    id: "sin.vardiya", tur: "sanayi", ad: "Organize Sanayi Yemekhanesi", x: 6.5, y: 9.5, yer: "sin.osb", saat: [hm(5, 30), hm(23, 30)],
    karsila: [
      "Kapıda bir çizelge. Günün yemeğinin yanına üstüne basa basa yazmışlar. “Gececilere de aynı tatlı.”",
      "Dışarıda bir servis kapısı kapanıyor. İçeride çelik tepsiler birbiri üstüne kayıyor. Paydosu saatten önce duydun.",
    ],
    isler: [
      { id: "yemek", ad: "Vardiya yemeğine otur", dk: 30, tl: 7, kere: 2, etki: "t36 m3",
        olur: ["Tepsinin dört gözünden birini herkes boş bıraktı. Tatlı arabası çıkageldi. Sen pilavı nereye koyacağını şaşırdın.", "Yemeğin ortasında uzun bir düdük. Karşındaki kalktı, yerine tıpatıp aynı tulumla biri oturdu. “Abim gitti mi?”"] },
      { id: "devir", ad: "Eylem’le sabah çayı iç", dk: 20, tl: 3, saat: [hm(6), hm(7, 30)], biri: "sin.eylem", etki: "m4 b4 e3",
        olur: ["Eylem’in gözleri kapanıyor. İsmail kapıda el sallayınca birden açıldı. “Şu son yudumu sen iç.”", "Yan masaya yumurta geldi. Eylem çantasından küçük bir paket çıkardı. “Benim için akşam oldu. Tatlı ister misin?”"] },
      { id: "yol", ad: "Servislerin sırasını öğren", dk: 20, saat: [hm(15, 30), hm(18)], zar: ["sokak", 4], etki: "m4 so2 i1", olmazEtki: "so1",
        olur: ["İlk gününü bitiren üç kişiye doğru arabayı gösterdin. En son binen camın buğusuna bir gülen yüz çizdi.", "Şoför tabelayı koymadan Törekent’i bildin. “Nereden anladın?” dedi. Ön koltuktaki örgü çantasını gösterdin."],
        olmaz: ["Birinci sırada gündüzcüler, ikinci sırada geceye gelenler. Tam ezberledin, ikisinin arasına bir vardiya daha yanaştı."] },
    ],
    dedikodu: ["Organize’de {ad} için bir kaşık daha koymuşlar. Akşamcılar da duymuş, sabahçılar da.", "{ad} yemekhaneye girmiş. Servisler üç kere dönmüş, masada hâlâ aynı konu konuşuluyormuş."],
  },
  {
    id: "sin.dugun", tur: "dugun", ad: "Üçgen Düğün Salonu", x: 112.5, y: 20.5, yer: "dugun", gunler: 16 + 32 + 64, saat: [hm(19), hm(23, 30)],
    karsila: [
      "Üçgen Apartmanı’nın altından davul sesi geliyor. Balkondaki adam kravatını bağlıyor. “Bir dakika tutun, ben de iniyorum!”",
      "Girişte “Kız tarafı mı, oğlan tarafı mı?” diye sordular. Arkandan bir el omzuna kondu. “Bizden, bizden.”",
    ],
    isler: [
      { id: "halay", ad: "Tanımadığın düğünde halaya gir", dk: 30, enerji: 9, zar: ["beden", 5], etki: "m8 be2 i2", olmazEtki: "m2 be1",
        olur: ["İki yabancının serçe parmağına tutundun. Üç tur sonra gelinin dayısı mendili sana verip ceketini çıkarmaya gitti.", "Halay kapıdan ta sokağa uzadı. İçeri dönerken adını sormadan bir sonraki düğüne çağırdılar."],
        olmaz: ["Ayaklara bakayım derken ters tarafa döndün. Karşında damat. O da ayaklara bakıyormuş."] },
      { id: "yaka", ad: "İsmail’le damadın yakasını düzelt", dk: 15, saat: [hm(19, 30), hm(22)], biri: "sin.ismail", etki: "m4 b4",
        olur: ["İsmail bir bakışta yakanın içe kıvrıldığını gördü. Sen aynayı tuttun. Damat ikinize de “Sağ ol, kuzen,” dedi.", "Fotoğrafçı beklerken İsmail yakayı düzeltti. Sonra kendi boynuna dokundu. “Benimkinde de bir bakarsın, olur mu?”"] },
      { id: "sandalye", ad: "Boş sandalye bul", dk: 10, etki: "m3 v1",
        olur: ["Çantasını dizine alan bir teyze yanını açtı. Ayakkabılarını çoktan çıkarmış. “Basmazsın ya?”", "Bir sandalye bulup kapıda bekleyen amcaya verdin. O da seni görünce ayağa kalktı. Bir süre tek sandalyenin başında dikildiniz."] },
    ],
    dedikodu: ["Üçgen’de dün gece {ad} kimin nesiydi diye iki aile de albüm karıştırmış.", "Düğün dönüşü {ad} için apartmanın ışığını açık bırakmışlar. İlter Bey hâlâ hangi katta oturduğunu soruyormuş."],
  },
  {
    id: "sin.lalezamani", tur: "caybahcesi", ad: "Lale Zamanı Çay Bahçesi", x: 60.5, y: 15.5, yer: "lale", saat: [hm(8), hm(23)],
    karsila: [
      "Lale Meydanı’nda üç koca çiçeğin dibine masa atmışlar. Kaşıklara kadar her şeyin üstünde aynı lale.",
      "Karşıdan bir kadın meydandaki kırmızı laleyi göstererek geliyor. “Dibindeyim dedin, buranın her yanı masa.”",
    ],
    isler: [
      { id: "defter", ad: "Mehpare’yle lale defterine bak", dk: 25, biri: "sin.mehpare", saat: [hm(9), hm(20)], etki: "m5 b4 zi1",
        olur: ["Mehpare Hanım her bahar ilk açan laleyi tarih atıp çizmiş. Bir yıl sayfa bembeyaz. “O sene de beyaz açtı.”", "Aynı soğanın kaç kapı dolaştığını çizgilerle göstermiş. Son çizgi yine Ekin’in penceresine çıkıyor."] },
      { id: "bardak", ad: "Laleye karşı demli çay iç", dk: 20, tl: 2, kere: 2, etki: "m3 e3",
        olur: ["Bardağı göz hizana kaldırdın. Bir anlığına meydanın koca lalesi çayın içinde, tek sap.", "Bardaktaki son yudumu ışığa tuttun. Karşı masadan bir adam parmağıyla kendi çayını gösterdi. Onunki daha koyu."] },
      { id: "boya", ad: "Saksıya lale deseni boya", dk: 40, tl: 6, zar: ["zihin", 4], etki: "m6 zi2", olmazEtki: "m2 zi1",
        olur: ["Bir sapla başladın. Saksıyı çevirip ilk çizgiye vardığında etrafı bir sıra lale dolanmıştı.", "Sarıyı tam tutturunca yandaki çiçekçi eline fırçayı aldı. “Şu bizim vitrine de bir dal çizer misin?”"],
        olmaz: ["Saksıyı ters tuttuğunu boyalar kuruyunca fark ettin. Şimdi biraz uzaktan bakınca üç kırmızı biber görünüyor."] },
    ],
    dedikodu: ["Meydanda {ad} için masayı lalenin gölgesine çekmişler. Güneş döndükçe masayı da döndürüyorlarmış.", "Mehpare Hanım Lale Zamanı’nda {ad} için bir çay bırakmış. Soğudukça tazelenecekmiş."],
  },
  {
    id: "sin.pazar", tur: "pazar", ad: "Çarşı Sokak Pazarı", x: 75.5, y: 20.5, yer: "sin.cadde", gunler: 4 + 64, saat: [hm(8), hm(19)],
    karsila: [
      "Çarşı Sokak’ta bir esnaf kepengini yarıya kadar kaldırmış. Geri kalanına askı askı pazen pijama asmışlar.",
      "Koca bir örtünün üstünde bin türlü düğme. Satıcı avcuyla karıştırdıkça şıkır şıkır bir ses yayılıyor.",
    ],
    isler: [
      { id: "dugme", ad: "Yedek düğme ara", dk: 15, tl: 1, etki: "m3 zi1",
        olur: ["Satıcı gömleğine bir kere baktı. Koca yığından aynısını çekip çıkardı. Sen hâlâ hangisi eksik diye bakıyorsun.", "Aynı düğmenin biraz solgununu seçtin. Satıcı avucunda öbürünü evirip çevirdi. “Seninki iki yıkamaya buna döner.”"] },
      { id: "radyo", ad: "Gülce’yle eski radyolara bak", dk: 25, saat: [hm(18), hm(19)], biri: "sin.gulce", etki: "m4 b4 zi2",
        olur: ["Gülce iki radyoyu yan yana açtı. Aynı maçı birinden bir an önce duyunca öbürünün başındakilere golü söylemediniz.", "“Şu düğmeyi tek satar mısın?” Pazarcı elini kutuya daldırdı. Gülce’nin aradığı düğmeden bir avuç çıktı."] },
      { id: "teslim", ad: "Pazar arabasıyla yük götür", dk: 25, enerji: 7, etki: "m3 i1 v1",
        olur: ["Arabanın bir tekeri her turda ötüyor. Beşdal’ın önüne geldiğinde yukarıdan birileri pencereleri açtı. “Geldi bizimki.”", "Pazar arabasını kapıya kadar götürdün. Boş dönerken içinden bir file çıktı. İçinde sana ayrılmış iki elma."] },
    ],
  },
  {
    id: "sin.gececorba", tur: "lezzet", ad: "Paydos’un Gece Çorbacısı", x: 9.5, y: 20.5, yer: "sin.lokanta", saat: [hm(22), hm(8)],
    karsila: [
      "Paydos Sofrası’nın ön kapısı kilitli. Yan tarafta küçücük bir cam açıldı. “Limonlu mu olsun?”",
      "Gece tezgâhının önünde tulumla gelen de var, ütülü gömlekle gelen de. Hepsinin yakasında aynı peçete.",
    ],
    isler: [
      { id: "mercimek", ad: "Sıcak mercimek çorbası iç", dk: 20, tl: 5, kere: 2, etki: "t24 m4 e3",
        olur: ["Kıtır ekmekleri en sona sakladın. Usta kâsenin dibine baktı, sıcak kalsınlar diye üstüne bir kepçe daha gezdirdi.", "Çorbanın buğusu yüzüne vurdu. Karşındaki gözlüğünü çıkarıp sildi. “Servis gelirse dürt de bugün bari kaçırmayayım.”"] },
      { id: "askida", ad: "Gececiye bir kâse bırak", dk: 10, tl: 5, etki: "m3 v2",
        olur: ["Camın kenarına bir mandal daha taktılar. “Kimin?” diye sorana usta kapının önündeki servisi gösterdi.", "Senden sonra gelen, çorbasının ödendiğini öğrenince parasını geri almadı. “Öyleyse bir sonrakine.”"] },
      { id: "tuz", ad: "Tolun’la tuzuna bak", dk: 20, tl: 6, biri: "sin.tolun", saat: [hm(7), hm(8)], etki: "t24 m4 b4",
        olur: ["Tolun daha oturmadan cebinden bir tuzluk çıkardı. Kapağının altından küçücük bir kâğıt düştü. “Önce bir tat, kardeşim.”", "“Bu sefer tam.” Tolun abisini arayıp haberi verdi. Telefonu sana uzattı, bir de şahit istiyormuş."] },
    ],
    dedikodu: ["Gece çorbacısında {ad} için ekmeğin iki topuğunu da ayırıyorlarmış. Celalettin Usta’ya söylemeyin, biri onundu.", "{ad} Paydos’un yan camında görülmüş. Bir masadakiler iyi geceler demiş, öbürleri günaydın."],
  },
];
