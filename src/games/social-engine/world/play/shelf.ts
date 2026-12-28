// A shelf in the notebook: what one has done for the first time and somebody ought to have noticed, four small collections, and what the sea brings
// up after a storm. Nothing on it gives strength or money worth speaking of; it is a shelf. How it goes is in sim/play/shelf.ts.
// It comes after the first screen (core/late.ts).

/** A badge: its name, what it was for, and the line under it. Whether it has been earned is asked of the life itself (sim/play/shelf.ts: KAZANDI). */
export const ROZETLER: [id: string, ad: string, nasil: string, soz: string][] = [
  ["balik", "İlk İstavrit", "bir balık tut", "Parmak kadardı. Anlatırken bilek oldu."],
  ["kova", "Kova Taştı", "kovayı ağzına kadar doldur", "Sekiz balık, bir kova, altı kedi. Kediler seni belediye sanıyor."],
  ["duraklar", "Son Durak", "tramvayın bütün duraklarında in", "Bir tur attın; tramvay da seni tanıdı."],
  ["birin", "Bir Yıl Aynı Masa", "bir işte bir yıl çalış", "Sandalye sana benzemeye başladı."],
  ["kilit", "Kendi Anahtarın", "bir eve sahip ol", "İlk gece uyumadın; tapu uyudu."],
  ["kepenk", "Kendi Kepengin", "bir dükkân aç", "Kepengin sesini rüyanda da tanıyorsun."],
  ["tanidik", "Otuz Selam", "otuz komşuyla tanış", "Ekmek almaya on dakikada gidiyordun; şimdi kırk."],
  ["dost", "Beş Dost", "beş kişiyle dost ol", "Taşınırsan beş el; taşınmazsan beş çay."],
  ["kediler", "Altı Kedi", "altı kedinin altısını da sev", "Altısı da başka biriyle görüşmediğini sanıyor."],
  ["namaz", "Sabahın İlki", "sabah yediden önce mabedine uğra", "Beş kişiydiniz; altıncısı serçe."],
  ["halay", "Halayın Başı", "bir düğün yap", "Mendil hâlâ cebinde."],
  ["besik", "Küçük Çoraplar", "bir çocuğun olsun", "Uykunun tek kişilik olduğu günler bitti."],
  ["diploma", "Mühürlü Kâğıt", "bir okul bitir", "Çerçevesi salonda, ezberi kafanda, borcu bitti."],
  ["terhis", "Terhis", "askerliğini yap ya da öde", "Sayılı gün çabuk geçermiş; saymayı bırakınca."],
  ["temiz30", "Otuz Gece", "bir alışkanlıktan otuz gece uzak dur", "Otuz gece. Hepsi tek tek."],
  ["temiz365", "Bir Yıl", "bir yıl uzak dur", "Kimse alkışlamadı; sen duydun."],
  ["kar", "İlk İz", "kar yağarken sokakta ol", "Arkana baktın: bir kişi geçmiş. Sen."],
  ["acik", "Açık Hava", "açık havada üç işi sonuna kadar öğren", "Rüzgâr, su, toprak. Üçü de seni bir kere düşürdü, üçü de kaldırdı."],
  ["gece", "Şafağı Gören", "bir geceyi sokakta bitir", "Fırının ışığı ilk yanan ışıkmış."],
  ["sir", "Ağzı Sıkı", "beş sır öğren", "Beşini de bilen yok; beşini de bilen sensin."],
  ["bakan", "Kabine", "Balkon'da iki yüz elli bakan", "Kabine kuruldu, bütçe yok."],
  ["kulup", "Bir Sandalye Daha", "bir kulübe on kere git", "Sandalyende adın yok; herkes biliyor."],
  ["miyav", "Paspasın Sahibi", "bir kedi evine gelsin", "Kira ödemiyor. Kimse sormuyor."],
  ["muhur", "Mühür", "muhtar seçil", "Cebin ağır, uykun hafif."],
  ["yanki", "Geri Gelen", "bir iyiliğin aylar sonra geri dönsün", "Unuttuğun şey seni unutmamış."],
  ["usta", "Usta", "bir mesleğin son basamağına çık", "Artık soruyu soran değil, sorulansın."],
  ["temizel", "Temiz Kâğıt", "sabıkasız iki yıl geçir", "Dosyan ince; memur esnedi."],
  ["seyyah", "Pencere Kenarı", "yirmi kere vapurla karşıya geç", "Cam kenarı artık seni bekliyor; cam da senden yana."],
  ["raf", "Dolu Raf", "bir koleksiyonu tamamla", "Sekizi yan yana; sekizi de bir şey anlatıyor."],
];
/** Four sets of eight: what they are, where they turn up, and what each of them says. */
export type Takim = { id: string; ad: string; yer: string; bitti: string; parca: [ad: string, soz: string][] };
export const TAKIMLAR: Takim[] = [
  { id: "plak", ad: "Kırk beşlikler", yer: "sahafın haftalık kutusunda", bitti: "Sekiz plak. Nurettin Bey bir pikap ödünç verdi; geri istemedi. O akşam sokakta pencereler açık kaldı.", parca: [
    ["\"Rıhtımda Akşam\"", "Bir yüzü çizik; şarkı orada iki kere söylüyor."], ["\"Gitme Vapur\"", "Kapağında bir vapur, vapurda kimse yok."], ["\"Martının Tangosu\"", "Tango değil. Martı da pek değil."], ["\"Üçüncü Mektup\"", "Birinciyle ikinciyi kimse bulamamış."],
    ["\"Selvi Yokuşu\"", "Söyleyen nefes nefese; stüdyo yokuştaymış."], ["\"Bana Bir Çay Söyle\"", "Nakaratında kaşık sesi var, gerçek."], ["\"Karabatak\"", "Ozan bunu duyunca uzun sustu: albümünün adı."], ["\"Sessiz Taraf\"", "Arka yüzü boş. Boş da satılmış; hüzünlüymüş."]] },
  { id: "kart", ad: "Eski kartpostallar", yer: "sahafın kutusunda, bir de kapının altından", bitti: "Sekiz kart. Hepsi aynı kişiye yazılmış; adres bizim sokak, numara artık yok. İsmet Bey haftaya yazacak.", parca: [
    ["İskele, 1961", "\"Hava güzel, sen yoksun, gene de güzel.\""], ["Rıhtım, 1964", "\"Balık tuttum. Büyüktü. Geri verdim.\""], ["Çarşı Sokağı, 1966", "\"Dükkânın yerini tuttuk; perdeyi sen seç.\""], ["Kışın meydan, 1968", "\"Kar diz boyu, soba küçük, biz iyiyiz.\""],
    ["Vapur, 1971", "\"Oğlan yürüdü. Vapurda. Kaptan durdurdu gemiyi.\""], ["Park, 1975", "\"Çınar boyumu geçti; beni de geçeceksin diyor.\""], ["Bayram, 1980", "\"Bu bayram da gelemedim. Telefon çekmiyor, içim çekiyor.\""], ["Arkası boş kart", "Yazmaya oturmuş. Kalemi bastırmış; bir nokta."]] },
  { id: "cam", ad: "Deniz camları", yer: "yağmurdan sonra kıyıda", bitti: "Sekiz renk. Pencereye dizdin; sabah güneşi odaya sekiz ayrı yerden giriyor.", parca: [
    ["Yeşil", "Gazoz şişesiymiş. Denizde otuz yıl yumuşamış."], ["Beyaz", "Cam değil tuz sandın; dilinle kontrol ettin."], ["Kahverengi", "Güneşe tutunca bal."], ["Mavi", "İlaç şişesinden. İyileşmiş."], ["Kırmızı", "Bir geminin iskele feneri. En nadiri."], ["Lacivert", "Karanlıkta kayboluyor; bulmak için kapatman lazım gözünü."], ["Pembe", "Kimse ne olduğunu bilmiyor. Deniz söylemiyor."], ["Desenli", "Üstünde yarım bir çiçek. Öbür yarısı denizde."]] },
  { id: "para", ad: "Eski paralar", yer: "yağmurdan sonra kıyıda, bir de sahafın kutusunda", bitti: "Sekiz para. Toplam değeri iki çay. Sarraf Agop saydı, güldü, ikinci çayı kendi ısmarladı.", parca: [
    ["Delikli kuruş", "Deliğinden bakınca meydan küçülüyor."], ["Beş kuruş, 1949", "Bir yüzü silinmiş; öbürü de az kalmış."], ["Bir lira, 1957", "Köylü kadın, başak, bir de diş izi."], ["İki buçuk lira", "İki buçuk. Kim düşünmüş, belli ki kararsız biri."], ["Elli bin lira", "Bir zamanlar simitti."], ["Yarım jeton", "Telefon jetonu; ortadan kırık. Yarısı arandı, yarısı cevap verdi."], ["Yabancı bir para", "Hangi ülkenin, Agop da bilemedi. \"Batmış olabilir,\" dedi."], ["Düğme", "Para sandın. Rafa koydun yine de; hak etti."]] },
];
/** After a storm, on the strip below the quay. */
export const KIYI = ["Bir terlik, sol. Yarın sağını da getirir belki.", "Yosun, bir ip, ipin ucunda hiçbir şey. İpi topladın, ucunu merak ettin.", "Bir şişe. İçinde mektup yok, su var. Deniz de bazen boş yazıyor.", "Martı tüyü. Martı arkandaydı; geri istemedi."];
/** Four scraps of an old map, in four of Nurettin Bey's books, and what each of them says. */
export const HARITA: { ipucu: string; yer: string; at: [number, number]; buldu: string }[] = [
  { ipucu: "\"Vapurun burnunu koyduğu taşta başla; on adım denize, sonra vazgeç.\"", yer: "İskele", at: [24, 25], buldu: "İskele babasının arkasında, muşambaya sarılı bir kâğıt. Üstünde bir ok; ok yokuşu gösteriyor." },
  { ipucu: "\"Kırk iki basamak say. Yirmi birincide dur, nefes al, eğil.\"", yer: "Selvi Yokuşu", at: [84, 5], buldu: "Yirmi birinci basamağın altında bir teneke kapak. Kapağın içine kazınmış: \"Suyun ısındığı yer.\"" },
  { ipucu: "\"Suyun ısındığı yerde, altı bacaklının uyuduğu köşede.\"", yer: "Çifte Hamam'ın yanı", at: [88, 9], buldu: "Hamamın yan duvarında gevşek bir tuğla; önünde Zeytin uyuyor. Tuğlanın arkasında bir anahtar, küçük." },
  { ipucu: "\"Anahtarın kapısı yok; ağacı var.\"", yer: "Değirmen Parkı", at: [60, 14], buldu: "Çınarın kovuğunda bir bisküvi kutusu. Kilidi anahtarına uydu." },
];
export const DEFINE = "Kutuda: bir topaç, on bir bilye, yarım sakız, iki çocuğun imzaladığı bir kâğıt. \"Bu hazine 1958'de gömüldü. Bulan bizimle arkadaş olur.\" İmzalar: Halil. İsmet. İkisine de götürdün. Kırk yıldır ilk defa zar istemediler.";
