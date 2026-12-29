import { hm } from "../../../../core/time.ts";
import { SIX } from "../../../kisi.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "wol.sepet", tur: "pazar", ad: "Hala Mirowska", x: 113.5, y: 9.5, yer: "wol.hala", saat: [hm(6), hm(18)], gunler: SIX,
    karsila: ["İki sıra tezgâhın arasında bir demet dereotu elden ele ilerliyor. Parasını ters yönden gönderdiler.", "Dışarıda çiçek kokusu, içeride turşu. Önündeki sepet sağa çekilince koca bir sıra elma çıktı."],
    isler: [
      { id: "tursu", ad: "Az tuzlu salatalıktan tat", dk: 10, tl: 2, etki: "t4 m2",
        olur: ["Salatalığı ısırınca çıtırtısına iki müşteri birden döndü. Satıcı kavanozu öne çekti.", "Bir parça çavdar ekmeğinin üstünde son dilimi de bitirdin. Dereotunun kokusu elinde kaldı."] },
      { id: "demet", ad: "Emilian’la otları ayır", dk: 20, saat: [hm(6), hm(14)], biri: "wol.emilian", zar: ["zihin", 3], etki: "b4 m3", olmazEtki: "m-1",
        olur: ["Kereviz yaprağını burnuna götürdün. Emilian iki kasanın yerini değiştirdi.", "Maydanozu görünce bir yana, kişnişi koklayınca öbür yana geçirdin. Sıra köklerde."],
        olmaz: ["Bir demeti iki kez kokladın. Emilian gülüp ipi açtı, içine iki çeşit karışmış."] },
    ],
  },
  {
    id: "wol.mola", tur: "lezzet", ad: "Öğle Zili", x: 93.5, y: 20.5, yer: "wol.lokanta", saat: [hm(8), hm(17)], gunler: SIX,
    karsila: ["Girişte tepsi sırası, kasada fiş sırası. İkisinin ortasında bir adam elinde çatalıyla masa kolluyor.", "Eliza tek boş sandalyeyi önüne çekti. “Çantan oturursa sen ayakta kalırsın.”"],
    isler: [
      { id: "tabak", ad: "Kotlet ve patates söyle", dk: 20, tl: 9, etki: "m4 t18",
        olur: ["Çıtır kaplamanın ucuyla patates püresini aldın. Eliza tabağına bir kaşık daha lahana koydu.", "İlk lokmayı alırken yanındaki masanın telefonları topluca çaldı. Bütün ekmek sepeti sana kaldı."] },
      { id: "yer", ad: "Eliza’yla uzun masa kur", dk: 15, biri: "wol.eliza", etki: "b3 m3",
        olur: ["Masaları çapraz çevirince bir şantiye ekibi yan yana sığdı. Eliza baştaki yeri sana ayırdı.", "Son sandalye asansör tamircisine kaldı. “Siz de mi inerken yürüyorsunuz?” diye sordu."] },
    ],
  },
  {
    id: "wol.paydos", tur: "bar", ad: "Son Vardiya", x: 34.5, y: 20.5, yer: "wol.bar", saat: [hm(17), hm(2)],
    karsila: ["İki taburede birer iş çantası var. Sahipleri ayakta, yarın kimin erken geleceğini tartışıyor.", "Bojan camın önüne bir sıra bardak dizmiş. Karşıdaki ışıklar her bardağın dibinde bir kat daha çıkıyor."],
    isler: [
      { id: "kart", ad: "Bojan’ın kart oyununa katıl", dk: 25, biri: "wol.bojan", zar: ["zihin", 4], etki: "m5 b4", olmazEtki: "b1",
        olur: ["Bir süredir ortada görünmeyen kızı en sona sakladın. Bojan kâğıtları sana dağıttırdı.", "Son iki eli de alınca taburedeki çantayı yere indirdiler. Artık oturacak yerin var."],
        olmaz: ["Son vale sende kaldı. Bojan bu defa kartları açık dizip kaçırdığın eli gösterdi."] },
      { id: "ekmek", ad: "Soğanlı ekmek paylaş", dk: 15, tl: 4, etki: "m3 t7",
        olur: ["Ekmeği ikiye böldün. Yan masadan küçük bir tabak turşu geldi.", "Karamel rengi soğanın dökülenlerini de sıyırdın. Son parçayı alan adam bir tabak daha ısmarladı."] },
    ],
  },
  {
    id: "wol.goz", tur: "sanayi", ad: "İki Rulman", x: 9.5, y: 20.5, yer: "wol.tamir", saat: [hm(7), hm(15)], gunler: SIX,
    karsila: ["Duvar boyu çekmece. Bir gözün üstüne kocaman bir soru işareti çizilmiş.", "Usta kulağını masaya yaklaştırdı. Dönen rulmanın sesi kesilene kadar kimse konuşmadı."],
    isler: [
      { id: "esle", ad: "Matylda’yla parçaları eşle", dk: 25, biri: "wol.matylda", zar: ["zihin", 4], etki: "m3 b4", olmazEtki: "m-1",
        olur: ["Eski kutudaki soluk numara çizimle tuttu. Matylda soru işaretinin altına yeni etiketi yapıştırdı.", "Hepsi aynı görünüyordu. İç çapları kâğıda geçirince çiftler ortaya çıktı."],
        olmaz: ["Son halkayı eşine yaklaştırdın. Aradan ışık sızıyor. Matylda cetveli yana çevirdi."] },
      { id: "iz", ad: "Ustaya tezgâhın yaşını sor", dk: 15, biri: "wol.brunon", etki: "m2 b3",
        olur: ["Pan Brunon ahşaptaki bir çukuru gösterdi. “Ben çırakken vardı, çırağım emekli oldu, hâlâ burada.”", "Mengenenin yanında bir isim okudun. Usta, o adamın ilk gününü anlattı."] },
    ],
  },
  {
    id: "wol.arsiv", tur: "muze", ad: "Muzeum Powstania Warszawskiego", x: 45.5, y: 9.5, yer: "wol.muze", saat: [hm(10), hm(18)], gunler: 125,
    karsila: ["Eski santralin kapısından içeri girdin. İlk salonda insanlar 1944’ün Varşova’sına sessizce bakıyor.", "Koridorun başında bir grup bekliyor. Sen de sesini alçaltıp yanlarından geçtin."],
    isler: [
      { id: "tanik", ad: "Tanıkların sesini dinle", dk: 30, etki: "v3",
        olur: ["Bir kadın sokağının adını söyledi, uzun bir ara verdi. Kulaklığı çıkarmadan anlatmaya devam etmesini bekledin.", "Bir evin avlusunda bekleyenleri anlattı tanık. Kayıt bittikten sonra bir süre daha oturdun."] },
      { id: "yazi", ad: "Mektupları sessizce oku", dk: 25, etki: "v2",
        olur: ["Bir mektubun son satırına küçük harflerle bir adres sığdırılmış. Dönüp ilk satırı yeniden okudun.", "Günleri tek tek izledin. Birbirine ulaşmaya çalışan insanların el yazıları aklında kaldı."] },
    ],
  },
  {
    id: "wol.parke", tur: "spor", ad: "Potanın Altı", x: 4.5, y: 9.5, yer: "wol.spor", saat: [hm(7), hm(23)],
    karsila: ["Banklardan birinde spor çantasına iliştirilmiş iki ofis kartı sallanıyor.", "Caddeye bakan camlar buğulu. İçeride her pası iki çift ayakkabı sesi izliyor."],
    isler: [
      { id: "duvar", ad: "Zeki’yle pas çalış", dk: 25, saat: [hm(12), hm(22)], enerji: 7, biri: "wol.zeki", zar: ["beden", 3], etki: "m5 b4", olmazEtki: "b1",
        olur: ["Zeki koşarken topu tam önüne bıraktın. Bir sonraki turda o sana aynısını yaptı.", "Gözünü kaldırmadan gelen pası yakaladın. Zeki ikinci topu kenara koydu, takıma birini daha çağırdı."],
        olmaz: ["Top senden hızlı gitti. Zeki çizgiden hemen önce yakalayıp daha yakına geldi."] },
      { id: "sira", ad: "Paydos maçının skorunu tut", dk: 20, etki: "m3",
        olur: ["Sayılardan birini iki kere yazmışsın. Söyleyince gerideki takım yedek formasını sana uzattı.", "Takımları şirket adına göre ayırmaktan vazgeçtin. Herkes akşamları başka bir renkte oynuyor."] },
    ],
  },
  {
    id: "wol.kopuk", tur: "gazoz", ad: "Yarım Mola", x: 83.5, y: 20.5, yer: "wol.kahve", saat: [hm(7), hm(23)],
    karsila: ["Pencere önündeki masada tek bir boş sandalye var. Üç ayrı bilgisayarın kablosu altından geçiyor.", "Bir müşteri oturur oturmaz saatini çıkardı. Yanına bıraktığı telefon hemen çalmaya başladı."],
    isler: [
      { id: "kupa", ad: "Kulplu fincanda kahve iç", dk: 15, tl: 5, etki: "m3 e3",
        olur: ["Kapak ararken elin boşluğa gitti. Kahveni acele etmeden, oturduğun yerde bitirdin.", "Fincanın kulpu parmağını ısıttı. Camdaki yansımada karşı kaldırıma yetişmeye çalışanları seyrettin."] },
      { id: "kagit", ad: "Servis arkadaşına not bırak", dk: 10, etki: "m2",
        olur: ["Kâğıda yarınki kalkış saatini yazarken altına bir imza daha geldi. Bu masada üç kişi aynı servise biniyor.", "Katlanmış kâğıdı bardağın yanına sıkıştırdın. Alan kişi camın ardından sana el salladı."] },
    ],
  },
  {
    id: "wol.tugla", tur: "manzara", ad: "Stara Gazownia’nın dışı", x: 23.5, y: 20.5, yer: "wol.gazownia", saat: [hm(7), hm(21)],
    karsila: ["Yolun öteki yanından iki koca tuğla silindire bakıyorsun. Kemerli pencereler kıvrılıp gözden kayboluyor.", "Demir çitin gerisinde gaz depolarının yuvarlak duvarları. Kaldırımdan görünen bölümü bile bir sokağı tutuyor."],
    isler: [
      { id: "ciz", ad: "Kaldırımdan kemerleri çiz", dk: 20, etki: "m3",
        olur: ["İlk sırayı düz çizmişsin. Üstteki kemerler daraldıkça sayfanın kenarında yuvarlak duvar belirdi.", "Kâğıdın en altına bir de yoldan geçen adamı çizdin. Şimdi yapının boyu belli oluyor."] },
      { id: "ara", ad: "İki depoyu yan yana gör", dk: 15, etki: "m2",
        olur: ["Yol boyunca biraz yürüyünce ikinci tuğla duvar ilkinin arkasından ayrıldı. Aralarında ince bir gök çizgisi kaldı.", "Karşı kaldırımda bir an durdun. Soldakinin pencerelerinden gökyüzü, sağdakilerden yalnızca tuğla görünüyor."] },
    ],
  },
];
