// Twelve neighbours who have read themselves somewhere: what they say, what they keep quiet about, whom they are bound to, where they are at which hour. Their
// likes are in books that were printed before 1929; the sentences are this game's own, and so are the names, the faces and the streets (owner's design:
// docs/npc/TarikLab_NPC_kadrosu.md on the branch icerik/npc-ve-paketler). Everybody here is an adult. It comes after the first screen (core/late.ts).

import type { Zevk } from "./gezi.ts";

/** What somebody keeps of the player: a hand lent, a present, an appointment nobody came to, a lie, a no. */
export type Ani = "yardim" | "hediye" | "tutmadi" | "yalan" | "hayir";
export interface Kart {
  /** Out of which book, for whoever turns the card over. */
  esin: string;
  /** The day of their arrival in a new life, and by what. */
  gun: number;
  /** The first sentence; three about oneself; what is said over a fence; what is said to a friend, in anger, and late. */
  tanis: string;
  bio: [string, string, string];
  own: string[];
  guven: string[];
  kizgin: string[];
  gece: string;
  /** What nobody is to know, in the words in which it is told in the end, and in those in which others tell it. */
  sir: [string, string];
  /** Whom what happens to them reaches first. */
  bag: string[];
  /** Where they are besides at home and at work: on which days (bits, Monday first), from when to when, where, and what they are doing there. */
  yer: [number, number, number, number, number, string][];
  ani: Record<Ani, string>;
  /** What others say of them. */
  hakkinda: [string, string][];
  /** What kind of present is right for them (world/gezi.ts: ARMAGAN). */
  sever: Zevk;
}
const HER = 127,
  HI = 31,
  h = (a: number, b = 0): number => a * 60 + b;

export const KARTLAR: Record<string, Kart> = {
  kihano: {
    esin: "Don Quijote, Cervantes (1605)", gun: 3, bag: ["sadik", "nurettin", "naile"], sever: "kitap",
    tanis: "Ey yolcu! Seni inciten kimdir, adını söyle, atımı hazırlayayım.",
    bio: ["Otuz yıl kütüphanede durdum. Ben kitapların tozunu aldım, onlar benim aklımı; ödeştik.", "Bu mahalleyi bana kimse emanet etmedi. Emanet edilmeyen şeye daha iyi bakılır.", "Kılıcım yok, şemsiyem var. Yağmurda kılıçtan üstündür."],
    own: ["Dün gece üç ejderha saydım. İkisi çöp kamyonuydu. Üçüncüsünü hâlâ takip ediyorum.", "Bir dul, bir yetim, bir de vapuru kaçıran varsa beni çağırsınlar.", "Şövalye dediğin geç kalır evladım, ama mutlaka gelir. Bu yönüyle belediyeden ayrılır.", "Kitap yakılınca kül olur, okununca ben.", "Sadık bana \"delirdin\" der, sonra sofrayı iki kişilik kurar. Hangimiz deli, kararı sana bırakıyorum.", "Haksızlık büyük değildir; kapı aralığından girer. Ben o yüzden kapı önünde dururum."],
    guven: ["Bana deli diyorlar. Peki bu dünyayı böyle bırakana ne diyorlar?", "Bir gün aklım başıma gelir diye korkuyorum. O gün bu sokak çok sıradan olacak."],
    kizgin: ["Geri çekil gafil! Karşında otobüs değil, bir dev duruyor!", "Sana mızrağımı çevirmem. Sırtımı çeviririm; benim sırtım daha ağırdır."],
    gece: "Bakkalın vitrininde bir ekmek var, beni tanıyor. Ben onu tanımazlıktan geliyorum.",
    sir: ["Dolabım boş, rafım dolu. Karnım guruldayınca bir sayfa çeviriyorum; ses kesiliyor.", "Emekli maaşının yarısı kitaba gidiyormuş. Dolabında bir limon varmış, o da resim."],
    yer: [[HER, h(10, 15), h(11, 45), 99.8, 11.4, "kütüphanenin kapısını bekliyor"], [HER, h(17), h(18, 40), 32.5, 25.6, "karşı kıyıyı gözlüyor"], [HER, h(21, 40), h(22, 25), 24.6, 10.6, "bakkalın vitrinine bakmıyor"]],
    ani: { yardim: "Sen o gün yanımda duran elsin. Destanda adın geçecek; vezin tutarsa.", hediye: "Verdiğini başköşeye koydum. Köşe tekti, artık baş.", tutmadi: "Sözleştik, gelmedin. Şövalyelikte buna \"at hastalandı\" denir. Atın hastaydı, değil mi?", yalan: "Bana yalan söyledin. Kızmadım; seni büyülemişler. Büyücüyü arıyorum.", hayir: "Yardım istedim, \"olmaz\" dedin. Doğru söz. Yine de o gece mumu iki kişilik yaktım." },
    hakkinda: [["sadik", "Kihano Bey bu sabah tramvaya yol verdi. Tramvay teşekkür etmedi; not aldı."], ["nurettin", "Ali Bey bir kitabı üç kere alır. İlkini okur, ikincisini saklar, üçüncüsünü bana geri hediye eder."], ["cemal", "Gece devriyesinde Kihano Bey'le karşılaşıyorum. İkimiz de rapor veriyoruz; onunki daha uzun."]],
  },
  sadik: {
    esin: "Don Quijote, Cervantes (1605)", gun: 3, bag: ["kihano", "ilyas", "riza"], sever: "mutfak",
    tanis: "Aç ayı oynamaz, ben de oynamam. Önce köfte.",
    bio: ["Köfteciyim. Ayağını yorganına göre uzat derler; ben tezgâhımı tekerleğe göre uzattım.", "Kihano Bey bana bir büfe söz verdi. Söz ağızdan çıkar, ruhsat belediyeden; ikisini de bekliyorum.", "Karım der ki herkes köfteyi kıymadan yapar, sen laftan. Laf lafı açar, ben iştahı."],
    own: ["Aç tavuk kendini buğday ambarında görür, Kihano Bey kitapta. Ben ikisine de ekmek arası veriyorum.", "Sakla samanı, gelir zamanı. Sakladım; gelen inek çıktı.", "Dost acı söyler. Acıyı ben ayrıca koyuyorum, isteyene.", "Üzüm üzüme baka baka kararır. Ben de o adama baka baka rüzgâra selam verir oldum.", "Köfteyi sıkarsan darılır. İnsanı da.", "Bir elin nesi var, iki elin köftesi var."],
    guven: ["Deli diyorlar ya, benim gördüğüm en temiz adam o.", "Karım sorarsa ben bugün köfte yemedim. Duvarın kulağı var, onun burnu."],
    kizgin: ["Damlaya damlaya göl olur ama bu göl beni boğdu abi!", "Sütten ağzım yandı, sana yoğurt bile vermem."],
    gece: "Bu saatte merdivende ne işim var? Hiç. Torbada ne var? O da hiç. Hiçi yukarı bırakıp geliyorum.",
    sir: ["Dolabını ben dolduruyorum, bilmiyor. Bilirse bozulur; aç şövalye kitapta güzel, merdivende değil.", "Her sabah pasajın üst katına torbayla çıkıp torbasız iniyormuş."],
    yer: [[HER, h(8, 20), h(9), 17.8, 10.8, "bir torbayla merdivene bakıyor"], [64, h(12), h(15), 33.5, 24.9, "tezgâhı kapalı, gözü tezgâhta"]],
    ani: { yardim: "İyilik yap denize at derler. Sen bana yaptın; ben de sana köfte ayırdım, denizi karıştırma.", hediye: "Getirdiğini yedik. \"Yedik\" diyorum: ben yedim, o baktı.", tutmadi: "Gelmedin. Bekleyen derviş muradına ermiş; ben derviş değilim, köfte soğudu.", yalan: "Yalancının mumu yatsıya kadar yanarmış. Yatsıyı bekledim, söndü, seni gördüm.", hayir: "\"Olmaz\" dedin. Olmaz olmaz deme derler, ben derim: olmazmış." },
    hakkinda: [["riza", "Köfteci Sadık çayı üç şekerli içer, dördüncüyü cebine koyar. \"Lazım olur,\" der; olur."], ["kihano", "Silah arkadaşım Sadık. Silahımız yok ama arkadaşlığımız dolu."], ["erkan", "Maç sonu köfte Sadık'tan. Kaybeden iki yiyor, teselli niyetine."]],
  },
  sahin: {
    esin: "Baskervillerin Köpeği, Arthur Conan Doyle (1902)", gun: 12, bag: ["vedat", "pertan", "kenan"], sever: "oyun",
    tanis: "Sol cebinde vapur bileti var, ayakkabın kuru. Demek dün geldin.",
    bio: ["Sigorta hasarına bakarım. Herkes yanan eve bakar, ben yanmayan perdeye.", "Vedat'la oturuyorum. O nabza bakar, ben ayakkabıya; ikimiz de aynı şeyi öğreniriz, ben önce.", "Kimsenin çözemediği bir dosya verin bana. Çözülmüşleri zaten herkes çözüyor."],
    own: ["Yalan söyleyen adam saatine bakar. Doğru söyleyen de bakar ama saati görür.", "Bu sokakta bu hafta iki suç işlendi. Biri hamsiydi.", "Simitçi İlyas bu sabah tepsiyi sol omzunda taşıdı. Demek fırın değişti. Değişmediyse de değişecek.", "Sıradan bir hafta. Televizyonun kumandasını söktüm; suçlu pilmiş.", "Kapının önünde üç ayak izi var. İkisi senin. Üçüncüsü de senin, ama o sefer acele etmişsin.", "\"Nasıl bildin?\" diye sorma. \"Nasıl görmedim?\" diye kendine sor."],
    guven: ["Dünya apaçık şeylerle dolu. Kimsenin bakmaması benim suçum değil.", "Vedat'a planı önceden söylemiyorum, çünkü yüzü herkese söylüyor."],
    kizgin: ["Tahmin etmem. Tahmin tembellerin işi.", "Gidebilirsin. Zaten üç dakika önce gitmeye karar vermiştin."],
    gece: "Gece izler konuşur. Gündüz üstlerine basıyorlar, susuyorlar.",
    sir: ["Komiserliğe üç dosya yolladım, çözülmüş, imzasız. Yazımı tanıdılar; inanmak istemediler.", "Karakola üç zarf gelmiş, isimsiz. Üçünde de suçlunun adı varmış, bir de imla hatası düzeltilmiş."],
    yer: [[HER, h(14, 10), h(15, 30), 62.6, 11.2, "kaldırıma eğilmiş, bir şeye bakıyor"], [HER, h(23), h(23, 55), 113.2, 30.6, "elinde fener, yerde iz arıyor"]],
    ani: { yardim: "O gün bir şeyi doğru gördün. Bir kere. Alışkanlık yapar, devam et.", hediye: "Verdiğin şeyin fiyatını, dükkânını, saatini çıkardım. Niyetini çıkaramadım; onu sevdim.", tutmadi: "Gelmedin. Nerede olduğunu biliyorum, söylemeyeyim; sen de utanma.", yalan: "Yalan söyledin. Sol kaşın benden özür diledi; sen dilemedin.", hayir: "\"İlgilenmiyorum\" demiştin. İlgilenmeyen insan ayakkabısına bakmaz; sen baktın." },
    hakkinda: [["vedat", "Şahin dün gece uyumadı. Sabah masada bir ayakkabı buldum; bizim değil."], ["kenan", "Şahin Bey haklı çıkıyor, onda sorun yok. Önceden haklı çıkıyor; onda var."], ["hatice", "Şahin Bey ekmeğe bakar, fırıncının gece kaçta uyandığını söyler. Kadir'e sordum, tutuyor."]],
  },
  vedat: {
    esin: "Baskervillerin Köpeği, Arthur Conan Doyle (1902)", gun: 12, bag: ["sahin", "selin", "sukran"], sever: "kitap",
    tanis: "Omzunu tutarak yürüyorsun. Otur, bakayım.",
    bio: ["Aile hekimiyim. Öncesinde askerî doktordum; orada da burada da herkes en çok ağrıyan yeri en son söyler.", "Köşe Han'dayım, sekiz buçuktan beşe. Beşten sonra da hekimim ama kapı kilitli.", "Şahin'le aynı evdeyiz. Kira yarı yarıya, merak tamamen onda."],
    own: ["Bugün önce bir öksürük geldi, sonra bir yalan, sonra bir tansiyon. Üçü de aynı hastaydı.", "Olayı baştan anlatayım: sabah yedide uyandım. Şahin hiç uyumamıştı. Gerisini tahmin edersin.", "Reçete yazarken elim bozuluyor. Selin Hanım okuyor; ben okuyamıyorum.", "Geç kalmaktan korkarım, erken giderim. Hasta bazen daha hastalanmamış oluyor; ayıp oluyor.", "Az tuz, bol su, her gün yürüyüş. Bunu duyan herkes önce saatine bakıyor.", "Şahin bir şey buldu, ne olduğunu söylemedi. Montunu ters giymiş; demek ki büyük."],
    guven: ["Hep son öğrenen benim. Yine de ilk koşan ben olurum.", "Askerde öğrendim: korkmayan adam yok, sayan adam var. Ben hâlâ sayıyorum."],
    kizgin: ["Ben doktorum, falcı değilim. Doğruyu söyle.", "Seni muayene ederim. Sohbet etmem."],
    gece: "Yazı yazıyorum. Reçete değil. Okuma; daha başlığı var.",
    sir: ["Şahin'in dosyalarını isimsiz bir blogda yazıyorum. Şahin okumuş. \"Yazan çok sıradan biri,\" dedi. Üç gün neşelendim.", "Bir blog varmış, bir dedektifi anlatıyormuş. Yazanın doktor olduğu belliymiş: her bölümde biri üşütüyor."],
    yer: [[HER, h(20, 30), h(22, 10), 5.4, 16.6, "çay ocağında bir deftere yazıyor"], [96, h(10), h(11, 30), 27.2, 25.3, "rıhtımda yürüyüp nabız sayıyor"]],
    ani: { yardim: "O gece kapıyı sen açtın. Rapora da öyle yazdım: \"biri geldi\". O birisi sensin.", hediye: "Verdiğini çantama koydum. Muayenede çıkarınca herkes biraz iyileşiyor.", tutmadi: "Bekledim, gelmedin. Önce kaza sandım, hastaneleri aradım. Kaza değilmiş; sevindim, sonra kızdım.", yalan: "Bana doğruyu söylemedin. Tansiyonun söylemişti.", hayir: "Yalnız gittim o gece. Oldu. Bir kişiyle de oluyor, iki kişiyle insan oluyor." },
    hakkinda: [["selin", "Dr. Vedat'ın yazısını bir ben okuyorum, bir de o; o şüpheli."], ["sahin", "Vedat iyi hekim. Gözünün önündekini görür. Ben de kalanını."], ["muzeyyen", "Doktor bana \"az tuz\" dedi. Ben de ona \"az konuş\" dedim. Anlaştık; ikimiz de uymuyoruz."]],
  },
  celasun: {
    esin: "Kırmızı ve Siyah, Stendhal (1830)", gun: 18, bag: ["merve", "naile", "meltem"], sever: "kitap",
    tanis: "Bana hizmetçi gibi davranırsanız giderim. Bavulum küçük, hazır.",
    bio: ["Babam marangoz. Ben masayı yapmayı değil, başına oturmayı seçtim.", "Ders veriyorum: matematik, tarih, bir de oturup kalkma. Sonuncusunu ben de yeni öğrendim.", "Kendime emir veririm: dik dur, az gülümse, saate bakma. Saate baktım."],
    own: ["İçimden \"elini cebinden çıkar\" dedim. Çıkardım. Şimdi elimi nereye koyacağımı bilmiyorum.", "Öğrencim kesirleri anladı. Ben hâlâ bütünü arıyorum.", "Servis girişi diye bir kapı gösterdiler. Görmedim. Gördüm ama görmedim.", "Acımayın bana. Ücretimi vaktinde verin, yeter; acımak taksitle oluyor.", "Kitabımı kâğıtla kaplıyorum, ne okuduğumu sormasınlar diye. Şimdi de kâğıdı soruyorlar.", "Babam testereyle düz keser. Ben cümleyle kesiyorum; o kadar düz olmuyor."],
    guven: ["Hep rol yaptım. Bir tek o bahçede yapmadım.", "Yükseleceğim. Yüksekten ne göründüğünü merak ediyorum; bir de aşağıdan nasıl göründüğümü."],
    kizgin: ["Beni yargılayanların arasında bir tek marangoz bile yok.", "Bavulum küçük demiştim. Hazır da demiştim."],
    gece: "Ezberliyorum. Yarın sofrada bir şey soracaklar. Soracaklarını da ben ezberliyorum.",
    sir: ["Yastığımın altında bir portre var. Kim olduğunu sorma; bana bakınca dik oturuyorum.", "Hocanın yastığının altında bir resim varmış. Kimin, bilen yok; yastık biliyor."],
    yer: [[HER, h(8), h(9, 15), 114.6, 21.4, "yürüyerek bir şey ezberliyor"], [HER, h(21, 45), h(22, 40), 40.6, 11.6, "bir pencereye bakıp yakasını düzeltiyor"]],
    ani: { yardim: "Bana acımadan yardım ettiniz. Nasıl yaptığınızı düşünüyorum; öğrenmek istiyorum.", hediye: "Verdiğinizi sakladım. Karşılığını vereceğim. Borç sevmem; sizi sevdim.", tutmadi: "Gelmediniz. Kendime \"bekleme\" emri verdim. Emre uymadım.", yalan: "Yalanınızı fark ettim. Sizinki de iyiydi; meslektaş sayılırız.", hayir: "Reddettiniz. Saygı duyuyorum; kendime iki gün söyledim bunu." },
    hakkinda: [["meltem", "Celâsun iyi hoca. Öğrenciler ondan korkuyor, o da onlardan; denge kurulmuş."], ["merve", "Celâsun çok gururlu. Ne güzel, yoksulluğa yakışan tek takı."], ["erkan", "Hoca maça gelmiyor. \"Topa vurmak bana yakışmaz,\" dedi. Geçerken bir vurdu; doksana."]],
  },
  celil: {
    esin: "Muhteşem Gatsby, F. Scott Fitzgerald (1925)", gun: 23, bag: ["naile", "merve", "yildiz"], sever: "sus",
    tanis: "Hoş geldin aziz dostum. Beni tanımıyorsun, zararı yok, burada kimse tanımıyor.",
    bio: ["Buyur aziz dostum, ev senin. Benim olduğundan ben de çok emin değilim.", "Ne iş yaptığımı soruyorlar. \"İthalat,\" diyorum. Neyin, nereden, diye sormuyorlar; sormasınlar aziz dostum.", "Her cumartesi kapım açık. Gelenleri tanımam. Bir kişiyi tanırım, o da gelmedi."],
    own: ["Karşı kıyıda yeşil bir ışık var, gördün mü? İskelenin feneri diyorlar. Desinler aziz dostum.", "Beş yıl önce bir şey yarım kaldı. Ben yarım bırakmam; o yüzden salonu bu kadar geniş tuttum.", "Gömleklerim renk sırasında durur. Bir gün biri dolabı açar da şaşarsa, sırayla şaşsın diye.", "Havuz istediler, \"Daramcık'ta havuz olmaz,\" dedim. Deniz var, aziz dostum; onu da ben kiralamadım, söylenti.", "Hakkımda üç söylenti var. Dördüncüsünü ben çıkardım, en sıkıcısı o: doğruyu söylüyor.", "Çalgı, ışık, buz, her şey hazır. Hazır olmayan tek şey benim, aziz dostum."],
    guven: ["Geçmiş geri gelmez mi? Gelir elbette. Yeter ki ev hazır olsun.", "Sen partiye gelip beni soran ilk kişisin. Öbürleri buzu sordu."],
    kizgin: ["O gömleklerin hepsi ipek. Bakma öyle, bir şey söyle.", "Kapım açık diye herkes içeride sanma, aziz dostum."],
    gece: "Bak: yanıyor. Bir dakika karanlık, bir dakika yeşil. Karanlık olan dakikalarda sayıyorum.",
    sir: ["Adım Celal'di. Celal Katık. Katık, ekmeğin yanına ne varsa odur; bizde yoktu. Parayı şişeden yaptım, vergisi ödenmemiş şişeden.", "Asıl adı Celil değilmiş. Köyünde babası hâlâ \"bizim Celal\" diyormuş, yanındaki sandalyeye."],
    yer: [[HER, h(22, 30), h(23, 45), 36.4, 25.7, "karşı kıyıdaki yeşil ışığa bakıyor"], [HER, h(12), h(13, 15), 41.6, 20.6, "takım elbiseyle martılara bakıyor"]],
    ani: { yardim: "Unutmam aziz dostum. Unutmayı denedim bir kere, beş yıl sürdü, olmadı.", hediye: "Bana ilk defa biri bir şey getirdi. Hep ben veririm; nereye koyacağımı bilemedim, kalbime koydum. Sonra konsola.", tutmadi: "Bekledim aziz dostum. Beklemekte iyiyimdir; yine de saati üç kere kurdum.", yalan: "Bana yalan söyledin. Kızamam aziz dostum; ben sana adımı bile yalan söyledim.", hayir: "\"Olmaz\" dedin. O kelimeyi en son bir kapıda duymuştum. Kapı da güzeldi." },
    hakkinda: [["naile", "Celil Bey'in evinde otuz iki yastık var. Kafası tek. Kırk demiştim, saydım, otuz iki."], ["yildiz", "Celil Bey sahneme çiçek yolluyor, kartı boş. Boş kart en uzun mektuptur."], ["sahin", "Takımı Londra kesimi, dikişi Laleli. Adam iki kişi; ikisi de iyi giyiniyor."]],
  },
  merve: {
    esin: "Tehlikeli İlişkiler, Choderlos de Laclos (1782)", gun: 20, bag: ["naile", "celasun", "okan"], sever: "giyim",
    tanis: "Çok doğalsınız. Bunu herkes taşıyamaz.",
    bio: ["Halkla ilişkiler. Halk kısmı kolay; ilişkiler bende.", "Kocam rahmetli oldu, ben saygın oldum. İkisi aynı haftaya denk geldi.", "İnsanların adını parlatırım. Bezi de ben satarım, çamuru da; ikisi ayrı fatura."],
    own: ["Ne hoş bir ceket. Cesaretiniz var.", "Sizi hep aynı görüyorum. Ne güzel; bazı insanlar hiç gelişmek zorunda kalmıyor.", "Fikriniz çok içten. Fikir diyelim.", "Burada herkes birbirini tanıyor. Ben de herkesi tanıyorum; arada küçük bir fark var.", "Telefonunuzu masaya ters koydunuz. Akıllıca. Geç ama akıllıca.", "\"Gülümseyin, çekiyorum,\" demem. Çekmişimdir."],
    guven: ["Kendimi ben yaptım. Modeli yoktu.", "Gençken aynanın karşısında üzülmeyi, sonra üzülmemeyi çalıştım. İkincisi çok daha fazla prova istedi."],
    kizgin: ["Kızmadım. Ben kızdığımda siz bir ay sonra anlarsınız.", "Sizi affettim. Listeden de sildim. Hangi liste, onu sormayın."],
    gece: "Bu saatte herkes en dürüst mesajını yazar. Ben de okurum.",
    sir: ["Şehirde herkesin bir ekran görüntüsü bende. Kullanmam. Kullanabilirim; aradaki farkla geçiniyorum.", "Merve Hanım'ın çekmecesinde mühürlü zarflar varmış, üstlerinde ad yok, saat varmış."],
    yer: [[HI, h(13), h(14), 36.2, 12.2, "bir masadan herkesi görüyor"], [HER, h(20, 30), h(21, 45), 38.2, 23.4, "telefonuna bakıp gülümsüyor"]],
    ani: { yardim: "Bana bir iyilik yapmıştınız. Unutmam. Bunu tehdit sanan çok oldu; siz sanmayın.", hediye: "Hediyeniz çok… içtendi. Atmadım. Bu bende nadirdir.", tutmadi: "Gelmediniz. Yazmadım bile. Yazmadığımı not ettim.", yalan: "Yalanınız sevimliydi. Ekran görüntüsünü çerçeveleteceğim.", hayir: "Bana hayır dediniz. Son diyen bir belediyede çalışıyor; hangi ilçede olduğunu o da bilmiyor." },
    hakkinda: [["okan", "Merve Hanım bankaya gelince müdür ayağa kalkıyor. Nedenini soran müdür olamıyor."], ["naile", "Merve Hanım'ın perdeleri hep kapalı. Dışarı bakmak istemez; dışarıyı telefondan görür."], ["cansu", "Merve Hanım çizimime \"cesur\" dedi. Üç gündür çizemiyorum."]],
  },
  bodrumlu: {
    esin: "Yeraltından Notlar, Fyodor Dostoyevski (1864)", gun: 5, bag: ["okan", "rasit", "sukran"], sever: "kitap",
    tanis: "Hasta bir adamım. Kötü bir adamım. Çay koymuyorum, kaldı ki var.",
    bio: ["Memurdum. Erken emekli oldum; sebebini soracaksınız, sormayın, sordunuz.", "Bodrumda otururum. \"Rutubet var,\" diyeceksiniz. Var. Ben ona alıştım, o bana alışamadı.", "Adımı söylemem. \"Niye?\" diyeceksiniz; işte onun için."],
    own: ["Şimdi bana selam vereceksiniz, ben de almayacağım. Verdiniz bile.", "Bir adam var, her akşam bana çarpar. Görmez. Çarpmasına değil, görmemesine kırıldım.", "Güldünüz. Gülmediniz mi? Güleceksiniz; akşam, evde.", "Benim kadar akıllı bir adam hiçbir şey olamaz. Bakın, oldum: hiçbir şey.", "Size iki yıl önce bir mektup yazdım. O zaman tanışmıyorduk. Olsun, haklıydım.", "İyilik edeceksiniz, biliyorum. Ben de nankörlük edeceğim. Programımız belli, buyurun."],
    guven: ["Şimdi beni acınacak bulacaksınız. Bulun. Notunu da alıyorum.", "Beni dinlediniz. \"Bunu neden yaptı?\" diye üç gün düşüneceğim; dördüncü gün kapınızı çalarım, kaçarım."],
    kizgin: ["Gidin! Gitmeyin! Bakın, tam bunu yapacağınızı söylemiştim.", "Küstüm. Bunu bekliyordunuz. O yüzden barıştım, sizi şaşırtmak için. Şimdi yine küstüm."],
    gece: "Gece sokak daha geniş. Kimse çarpmıyor. Kimse çarpmayınca da insan yok gibi.",
    sir: ["Her akşam altıyı beş geçe aynı kaldırıma çıkıyorum. İki yıldır. Bu sefer kenara çekilmeyeceğim. Çekiliyorum.", "Bodrumdaki adam iki yıldır aynı saatte aynı kaldırımda yürüyormuş. Neden, bir tek kaldırım biliyor."],
    yer: [[HI, h(17, 55), h(18, 40), 19.5, 11.4, "kaldırımın tam ortasında yürümeye çalışıyor"], [HER, h(23, 40), h(0, 20) + 1440, 30.6, 11.8, "boş sokağın ortasında duruyor"]],
    ani: { yardim: "Bana yardım ettiniz. Sizi üç gün affetmedim. Dördüncü gün sustum; bu bende teşekkür demek.", hediye: "Verdiğinizi geri yollayacaktım. Pulunu da aldım. Sonra pulu sakladım, sizinkini de.", tutmadi: "Gelmediniz. Biliyordum. Yine de sandalyeyi silmiştim.", yalan: "Yalan söylediniz. Rahatladım; bir an dürüst sandım sizi, ne yapacağımı bilemedim.", hayir: "\"Hayır\" dediniz. Ben de olsam öyle derdim. Bu yüzden kendime de kızdım." },
    hakkinda: [["sukran", "Bodrumdaki kiracım vaktinde öder. Zarfın üstüne her ay \"teşekkür beklemiyorum\" yazar; ben de etmiyorum."], ["elif", "Bodrumdaki amca kapıyı açtı, \"hayır\" dedi, kapattı. Ben bir şey sormamıştım."], ["okan", "Akşam yolda birine çarpıyorum galiba. Kim olduğuna bakmadım. Bakmam mı lazımdı?"]],
  },
  rasit: {
    esin: "Suç ve Ceza, Fyodor Dostoyevski (1866)", gun: 9, bag: ["pertan", "bodrumlu", "sedat"], sever: "giyim",
    tanis: "Tefeci mi? Sadece saate bakmaya çıkmıştım.",
    bio: ["Hukuktaydım, bıraktım. Kanunu okudukça kimin için yazıldığını anladım, kitabı kapattım.", "Tavan arasındayım. Tavan alçak; düşünceler eğilerek giriyor.", "Bir yazım çıkmıştı dergide. Okuyan bir kişi olmuş. O da polismiş."],
    own: ["Ne dedin? Yok. Dalmışım. Devam et, dinliyorum. Galiba.", "Bazılarına her şey serbest, öbürlerine hiçbir şey. Hangisiyim diye bir gece baktım. Bakmasaydım keşke.", "Cebimdeki son parayı birine verdim. Verdikten sonra acıktım. Önce değil, bak: sonra.", "Merdivende bir ayak sesi var sanıyorum. Benimmiş; arkadan geliyor.", "Bu şehir insanı ateşlendiriyor. Hasta değilim. Sadece içerisi çok kalabalık.", "Sana bir şey sormuş muydum? Sormamışım. İyi."],
    guven: ["Ona değil, kendime yaptım. Bir anda, sonsuza kadar.", "Doğru dürüst uyuduğum son gece temmuzdu. Pencere açıktı, içerisi değildi."],
    kizgin: ["Ne biliyorsunuz? Hayır, bir şey bilmiyorsunuz. Biliyor musunuz?", "Bana öyle bakma. Bakışın bir soru; bende cevap yok. Varsa da söylemem."],
    gece: "Taşları sayıyordum. Bu bahçede on dört taş var. Biri… Hayır, on dört. Git yat.",
    sir: ["Emanetçi Münir'in kasasını ben açtım. Koluma yapıştı, düştü. Yaşıyor, sordum. Para taşın altında; bir kuruşuna dokunamadım.", "Münir düştüğü gece, Raşit kıraathanenin merdivenini iki kere çıkmış. İnişini gören yok."],
    yer: [[HER, h(14, 30), h(15, 40), 46.6, 10.7, "köprüde suya bakmadan duruyor"], [HER, h(0, 40) + 1440, h(1, 25) + 1440, 53.4, 21.4, "parkta taşları sayıyor"]],
    ani: { yardim: "Sen olmasan ben o kapıyı açmazdım. Hangi kapı, sorma; ikimiz de biliyoruz.", hediye: "Bana bir şey vermiştin. Birine verdim, daha çok üşüyordu. Kızma; sende kalsa sen verirdin.", tutmadi: "Bekledim. Sonra bekleyip beklemediğimi unuttum. Gelmemişsin.", yalan: "Yalan söyledin. Tanırım; ben de aynı yerden alıyorum.", hayir: "Yardım etmedin. İyi yaptın belki. İçim rahat etti diyemem; içim zaten etmiyor." },
    hakkinda: [["pertan", "Raşit Bey'in makalesini okudum. Çok zekice. Bir yerini anlamadım: neden yazmış? Kih."], ["sedat", "Tavan arasındaki çocuk gece yürüyor. Yürüyen adam ya bir şey arar ya bir şeyden kaçar. O ikisini aynı yolda yapıyor."], ["zeki", "Raşit bir çorba içiyor, iki çorbalık bakıyor. Üçüncüyü ben koyuyorum, saymıyor."]],
  },
  pertan: {
    esin: "Suç ve Ceza, Fyodor Dostoyevski (1866)", gun: 16, bag: ["rasit", "kenan", "sahin"], sever: "oyun",
    tanis: "Sigara içer misiniz? Kötü alışkanlık. Yazınızı okudum, bu arada.",
    bio: ["Sorgu amiriyim. Kih kih. \"Amir\" dediğime bakmayın, en çok ben dinlerim.", "Evimde iki sandalye var. İkincisi hep bir şey itiraf edecekmiş gibi duruyor.", "Acele etmem. Acele eden çayını da yakar, dosyasını da."],
    own: ["Havalar nasıl? Güzel. Dün gece on birde neredeydiniz? Şaka. Havalar güzel.", "Satrançta en çok beklemeyi severim. Beklerken taşlar susar, karşınızdaki konuşur.", "Bir dosyam var, kalın. İçi boş. Kih. Kimseye söylemeyin; kalınlığı yetiyor.", "Yalan söyleyen çok ayrıntı verir. Siz kısa kestiniz. Aferin. Ya da değil.", "Raşit Bey'i görürseniz selam söyleyin. \"Acelesi yok,\" deyin. Acelesi yok, ama deyin.", "Şahin Bey izin peşinden gider. Ben beklerim, iz kendisi gelir; şapkasını da unutur."],
    guven: ["Pervane mumu görünce ne yapar? Döner, döner. Beklerim.", "En korktuğum şey yanlış adamın itiraf etmesi. Doğru adam bir gün eder; yanlış adam hemen."],
    kizgin: ["Kim mi yaptı? Siz yaptınız efendim. Çay da soğudu.", "Gidebilirsiniz. Nasıl olsa dönersiniz; şemsiyeniz bende kaldı."],
    gece: "Bu pencerede hep ışık var. Okuyor. Ben de okuyorum: pencereyi.",
    sir: ["Elimde hiç delil yok. Size söylüyorum, çünkü inanmayacaksınız. Kih kih.", "Amir Pertan'ın o kalın dosyasında yüz elli boş kâğıt varmış. Bir de çay lekesi; en önemli delil o."],
    yer: [[HER, h(19, 30), h(20, 50), 60.6, 11.2, "kıraathanenin önünde tek başına satranç oynuyor"], [HER, h(23, 5), h(23, 50), 58.9, 11.9, "bir tavan arası penceresine bakıyor"]],
    ani: { yardim: "Siz bana doğruyu söylemiştiniz. Kih. Bir hafta gülmedim; şaşkınlıktan.", hediye: "Verdiğinizi yedim. Delildi, yedim. Yok hükmünde artık; içiniz rahat olsun.", tutmadi: "Randevumuz vardı. Gelmediniz. Gelmeyen de bir şey söyler; sizinki uzundu.", yalan: "Yalanınız dosyada, ilk sayfada. Tek dolu sayfa o.", hayir: "\"Bilmiyorum\" demiştiniz. En sevdiğim cevap. İçinde yer çok." },
    hakkinda: [["kenan", "Pertan'la aynı odadayız. Ben soru sorarım, o çay. Onunki daha çok konuşturuyor."], ["rasit", "O adam beni bekliyor. Kapıda değil, kafamda. Kafamda çay da içiyor."], ["halil", "Pertan Bey tavlada zar atmaz, bekler. \"Zar kendi gelsin,\" der. İsmet'i çıldırttı."]],
  },
  sehrazat: {
    esin: "Binbir Gece Masalları", gun: 7, bag: ["kihano", "naile", "rasit"], sever: "ses",
    tanis: "Tam o sırada kapı açıldı ve… Vaktimiz doldu. Yarın.",
    bio: ["Gece yarısı radyodayım. Masal anlatırım; sonunu yarına bırakırım, yarını da öbür güne.", "Defterim bin sayfa. Sekiz yüzü dolu; kalanı dolmasın diye yavaş yazıyorum.", "Kız kardeşim stüdyoda oturur, her gece aynı şeyi sorar: \"Sonra?\" O olmasa ben de bilmezdim."],
    own: ["Dün gece bir taksici aradı, sonunu sordu. \"Eve git, yat, yarın söylerim,\" dedim. Gitti, yattı.", "Herkesi bir cümleye bağlarım. İple değil, merakla. Daha sağlam.", "Sesimi duyup yüzümü arıyorlar. Yüzüm gündüz uyuyor.", "Sana da bir yer ayırdım hikâyede. Kapının arkasındasın, elinde bir… Yarın.", "En iyi yerinde keserim. Kızarlar. Kızan insan yarına kalır.", "Bir hikâyenin sonunu bilmek kolay. Zor olan, bilip susmak."],
    guven: ["Beni sevdiği için değil, merak ettiği için arıyor. O da yeter.", "Mikrofon açılınca korkmam. Kapanınca korkarım; o kırmızı ışık sönünce oda büyüyor."],
    kizgin: ["Sus istersen susarım. Ama sonunu öğrenemezsin.", "Sana üç gece üst üste aynı bölümü anlatırım. Anladın sen."],
    gece: "Yayın var birazdan. Bu gece bir kapı açılacak. Hangi kapı, onu mikrofon da bilmiyor.",
    sir: ["Her gece bir kişi için anlatıyorum. Kim olduğunu bilmem. Sabah telefon susuyorsa uyumuş demektir; sevinirim.", "Radyodaki kız her gece bir kişiye anlatıyormuş. O kişi kim, sormuşlar. \"Uyuyunca söylerim,\" demiş."],
    yer: [[HER, h(16), h(17, 30), 109.4, 22.4, "kalın bir deftere yazıp siliyor"], [HER, h(21, 15), h(22), 104.2, 11.2, "vitrin camında ağzını çalıştırıyor"]],
    ani: { yardim: "O gece aradın, sonunu sordun. Senin için bir gece uzattım; kimse fark etmedi.", hediye: "Verdiğin şeyi hikâyeye koydum. Artık bir padişahın masasında; kendi masamda da duruyor.", tutmadi: "Gelmedin. Dert değil; hikâyede de geç kalıyorsun, tutarlı.", yalan: "Yalan söyledin. Güzel de kurmuşsun. Üçüncü cümlede bozuldu; hep üçüncüde bozulur.", hayir: "\"Dinlemem\" demiştin. Dün gece on ikide odanın ışığı yanıyordu." },
    hakkinda: [["cemal", "Nöbette radyoyu açıyorum. Kız en güzel yerde kesiyor. Düdüğü sinirden çalıyorum."], ["muzeyyen", "Radyodaki kız dün gece beni anlattı. Adımı değiştirmiş, kedilerin adını değiştirmemiş."], ["ferhat", "Gece masalını dinleyip uyuyamıyorum. Uyutmak için anlatıyormuş; bende ters çalışıyor."]],
  },
  naile: {
    esin: "Uğultulu Tepeler, Emily Brontë (1847)", gun: 6, bag: ["merve", "celil", "gulsum"], sever: "ev",
    tanis: "Otur, anlatayım. Ama baştan anlatırım, acelen varsa gelme.",
    bio: ["İki eve bakarım: birinin tozu çok, öbürünün lafı. Ben demiştim, tozu tercih edin diye.", "Kırk yıldır başkalarının mutfağındayım. Kim neyi saklıyor, un kavanozundan bilirim.", "Ben karışmam evladım. Yalnız söylerim. Karışmak başka."],
    own: ["Sabah Merve Hanım'ın perdeleri, öğleden sonra Celil Bey'in camları. Birinden dışarı bakılmaz, öbüründen hep dışarı bakılır.", "Ben demiştim o ikisi küser diye. Küstüler. \"Barışırlar\" da demiştim; onu unutuyorlar.", "Örgü örerken kulağım boş kalıyor. Boş kalınca da doluyor.", "Dün üç tabak çatladı. İkisi yalandan, biri bulaşıktan.", "Gençler \"mesaj attım\" diyor. Mesajın zarfı yok; saklayamazsın, yırtamazsın. Kolaymış.", "Sana bir şey söyleyeceğim ama benden duymadın. Ben de kimseden duymadım; gördüm."],
    guven: ["Ben tarafsızım. Yalnızca kimin haksız olduğunu bilirim.", "Herkes bana \"sen olsan ne yapardın\" diye soruyor. Yaptım zaten; bir kere. Keşke sorsalardı."],
    kizgin: ["Bu evde kırk tabak kırıldı. Hepsini ben süpürdüm.", "Ben demiştim sana güvenilmez diye. Kendime demiştim; dinlemedim."],
    gece: "Uyku tutmadı. Bir ilmek kaçmış; hangi yılda kaçtığını arıyorum.",
    sir: ["Bir mektup var evladım, beş yıldır örgü sepetimin dibinde. Her yün alışımda elime değiyor.", "Naile Hanım'ın sepetinde bir zarf varmış; yün hep onun üstüne sarılıyormuş."],
    yer: [[HI, h(14), h(16, 30), 11.6, 17.4, "çay bahçesinde örgü örüp dinliyor"], [HER, h(19), h(20, 15), 86.4, 11.4, "fırının önünde haber bekliyor"]],
    ani: { yardim: "Sen bana kızmadan dinledin. Ben demiştim, bu çocukta iş var diye. Demedim de, diyecektim.", hediye: "Verdiğini bütün apartmana gösterdim. Kimden, diye sordular; söylemedim, üç kere.", tutmadi: "Geleceğim dedin, gelmedin. Ben demiştim gelmez diye. Yine de çayı iki bardak koydum.", yalan: "Yalan söylediğini un kavanozundan bile anlardım evladım.", hayir: "\"Olmaz\" dedin. Herkes öyle diyor, sonra \"keşke\" diyor. \"Keşke\"yi ben yıkıyorum." },
    hakkinda: [["gulsum", "Naile hamama gelince buhar bile susar, dinler. Yarısı doğrudur; hangi yarısı, onu söylemez."], ["feride", "Naile bana bir haber getirdi, ertesi gün aynısını ben ona götürdüm; büyümüştü."], ["celil", "Naile Hanım evimi benden iyi biliyor, aziz dostum. Benim bilmediğim bir çekmeceyi bile o buldu."]],
  },
};

/** What two of them say when they stand together and nobody asks: line by line, one and then the other. The first of each pair begins. */
export const IKILI: Record<string, string[][]> = {
  "kihano|sadik": [["Gördün mü Sadık? Kolunu salladı.", "Rüzgâr esti beyim.", "Rüzgâr da onun adamı!", "Önce bir şey yiyelim beyim."], ["Büfen hazır sayılır Sadık.", "Saymayı ben öğrettim size, beyim.", "Ruhsat yolda.", "Yol da kazılmış beyim."]],
  "sahin|vedat": [["Üç kişi geçti. Biri topallıyor.", "Topallamıyor, taş girmiş.", "Taş siyah.", "Bunu nasıl bildin?", "Ayakkabısını çıkardı."], ["Planım hazır Vedat.", "Nedir?", "Hazır, dedim."]],
  "pertan|sahin": [["İz sürmüşsünüz Şahin Bey.", "Siz de beklemişsiniz.", "Kih. İkimiz de aynı yerdeyiz.", "Ben yürüyerek geldim."]],
  "pertan|rasit": [["Uyuyabiliyor musunuz Raşit Bey?", "Uyuyorum.", "Kaçta?", "…", "Kih. Acelesi yok."], ["Makalenizi bir daha okudum.", "Neden?", "Sonu eksik."]],
  "celil|naile": [["Buyur Naile Hanım, aziz dostum.", "Camları sildim. O pencereyi de sildim.", "Hangisini?", "Hep baktığınızı."]],
  "merve|naile": [["Naile Hanım, çok sadesiniz.", "Tozunuz da sade değil Merve Hanım.", "Çok şakacısınız.", "Ben demiştim."]],
  "celasun|merve": [["Hocam, yine aynı ceket. Ne istikrar.", "Siz de aynı iltifat, hanımefendi.", "Dersiniz bitti mi?", "Benimki bitti. Sizinki sürüyor."]],
  "bodrumlu|rasit": [["Siz de mi uyumuyorsunuz?", "Hayır.", "Hayır, uyumuyorum mu, hayır mı?", "Hayır."]],
  "kihano|sehrazat": [["Dün gece ejderhayı anlattın kızım.", "Taksiydi Kihano Bey.", "Biliyorum. Ben de onu diyorum."]],
};

/** Naile's news: twice as quick, and a little off. What is said, and what has become of it. */
export const BOZUK: [RegExp, string][] = [[/bir /g, "üç "], [/dün/g, "bu sabah"], [/akşam/g, "gece yarısı"], [/güldü/g, "ağladı"], [/iki /g, "beş "], [/dedi/g, "bağırdı"]];
export const NAILE = "Ben demiştim: ";
