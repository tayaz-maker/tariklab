// What one's own hands and eyes are for, a second shelf of it, in words: a story in five sentences and the magazine that sends it back, a scarf that takes three
// evenings, twelve photographs that wait for their hour and twelve birds that wait for theirs, a pantry in September, twelve boards with a mate on them, a
// television series that comes to the quarter for a week, and what the road sends by post. Nothing here is a real magazine, a real series, a real song or a real
// person. The small letters are those of world/nizam.ts. It comes after the first screen (core/late.ts).
import type { Sahne } from "./oyun.ts";
import type { Way } from "./nizam.ts";

const S = (id: string, need: string, t: string, ...ways: Way[]): Sahne => ({ id, ...(need ? { need } : {}), t, ways });

// ---- a story, a sentence an evening ------------------------------------------------------------------------------------------------------------------------------------
/** What a sentence sounds like: sad, funny, odd. */
export type Ton = "h" | "k" | "t";
export const TON_AD: Record<Ton, string> = { h: "hüzünlü", k: "komik", t: "tuhaf" };
/** What is before one, evening by evening; and what can be put down there. */
export const YAZI_BAS = [
  "Boş sayfa. Satırın başında bir çizgi yanıp sönüyor; sabırlı bir şey, seni bekliyor.",
  "İlk cümle orada duruyor. Yalnız. Yanına birini koymak lazım.",
  "Biri var artık. Oturuyor, bekliyor. Ona bir şey olması gerekiyor.",
  "Oldu bir şey. Buradan sonrası yokuş; yokuşun ne tarafa olduğuna sen karar vereceksin.",
  "Son cümle. Bütün cümleler ona doğru yürümüş; şimdi hepsi durup sana bakıyor.",
];
export const YAZI_SOR = ["Nasıl başlasın?", "Kim olsun?", "Ne olsun?", "Sonra?", "Nasıl bitsin?"];
export const YAZI: [Ton, string][][] = [
  [["h", "Vapur o sabah da kalktı, o yine binmedi."], ["h", "Işığı evde en son annem söndürürdü."], ["h", "Mektup geldiğinde adres artık orada değildi."], ["k", "Kapı çaldı. Kapı zaten açıktı."], ["k", "Kasap, hayatında ilk defa etsiz bir gün ilan etti."], ["k", "Apartman toplantısı on dört dakika sürdü; rekordu."], ["t", "O hafta salı iki kere oldu."], ["t", "Saat durdu, mahalle ona uydu."], ["t", "Çınarın altında bir sandalye vardı. Kimse getirmemişti."]],
  [["h", "Bir iskele memuru vardı: herkese el sallar, kimsenin adını bilmezdi."], ["h", "Yirmi yıldır aynı masada oturan bir adam; karşısı hep boş."], ["h", "Bir terzi: herkesin ölçüsünü bilir, kendininkini unutmuş."], ["k", "Emekli bir hakem: evde bile sarı kart gösteriyor."], ["k", "Bir müdür. Kedisine \"Müdür Bey\" diyor."], ["k", "Bir falcı: kendi anahtarını her sabah arıyor."], ["t", "Yalnız yağmurda görünen bir simitçi."], ["t", "Gölgesi kendinden önce yürüyen bir kadın."], ["t", "Adını her gün başka söyleyen, her seferinde doğru söyleyen biri."]],
  [["h", "Bir gün telefonu çaldı. Karşıdaki \"yanlış numara\" dedi, kapatmadı."], ["h", "Cebinde eski bir anahtar buldu. Kapısı yoktu artık; anahtarı yine de yağladı."], ["h", "Bir çocuk ona adıyla seslendi. Arkasına baktı; başkasına sanmıştı."], ["k", "Bir sabah herkes ona \"başkan\" dedi. Düzeltmedi; öğlene kadar iki karar aldı."], ["k", "Yanlış düğüne gitti. En çok o oynadı."], ["k", "Piyangodan büyük ikramiye çıktı: bir at."], ["t", "Aynaya baktı. Aynadaki biraz geç kaldı."], ["t", "Bir gece bütün sokak aynı rüyayı gördü; bir tek o görmedi, sabah herkes ona sordu."], ["t", "Kapısının önünde her sabah bir ayakkabı teki buldu. Hepsi kendi numarası."]],
  [["h", "Kış geldi. Sofraya bir tabak fazla koydu, kaldırmadı."], ["h", "Söyleyeceği cümleyi kırk yıl saklamıştı; söyleyince kısa geldi."], ["h", "Evin duvarında bir resim yeri kaldı, resimden daha temiz."], ["k", "Belediye olaya el koydu. Olay da belediyeye."], ["k", "Bir komşu bunu üç kişiye anlattı. Dördüncüsü gelip ona anlattı, heyecanla."], ["k", "İş büyüdü, dernek kuruldu. İlk toplantıda dernek ikiye bölündü."], ["t", "Deniz bir karış çekildi, altından bir sokak çıktı. Numaraları aynıydı."], ["t", "Ertesi gün dün geldi. Kimse şaşırmadı; bir tek fırıncı iki kere ekmek yaptı."], ["t", "Kendine bir mektup geldi, kendi el yazısıyla. İçinde \"haklıydın\" yazıyordu."]],
  [["h", "Kapıyı açık bıraktı. Belki rüzgâr girer."], ["h", "Vapur kalktı. Bu sefer biri ona el salladı."], ["h", "Sandalyeyi çekti, oturdu. Karşısı artık boş değildi; kendisi oradaydı."], ["k", "Ertesi gün her şey düzeldi. En çok bu dokundu ona."], ["k", "Kedi hiçbir şey demedi. Haklıydı."], ["k", "Herkes bir şey öğrendi. Ne olduğunu kimse hatırlamıyor."], ["t", "O gün bugündür salıları iki kere yaşarız; birini kimse fark etmez."], ["t", "Geriye sandalye kaldı. Ona da kimse oturmadı, saygıdan."], ["t", "Işık yandı. Yakan yoktu; teşekkür ettiler yine de."]],
];
/** What is heard once a sentence stands: when it goes with what is there already, and when it does not. */
export const YAZI_OLDU = { uydu: ["Cümle yerine oturdu, bacak bacak üstüne attı.", "Yazdın, bir daha okudun, dokunmadın. Dokunmamak da yazmaktır.", "Bir virgülü kırk dakika taşıdın. Sonunda eski yerine koydun; şimdi biliyordu."], uymadi: ["Bir öncekiyle göz göze gelmediler. Olsun; akraba da değiller.", "Yazdın. İki cümle aynı masada, ayrı hesap.", "Sildin, yazdın, sildin, aynısını yazdın. Kâğıt sana güveniyor artık."] };
export const YAZI_ADI: Record<Ton, string[]> = {
  h: ["Fazla Tabak", "Karşı Sandalye", "Kapısız Anahtar", "Kırk Yıllık Cümle", "Kalkan Vapur", "Resmin Yeri"],
  k: ["Müdür Bey", "Büyük İkramiye: At", "On Dört Dakika", "Sarı Kart", "Yanlış Düğün", "Etsiz Gün"],
  t: ["İki Salı", "Geç Kalan Ayna", "Ayakkabı Teki", "Aynı Numaralar", "Yağmurdaki Simitçi", "Dün Geldi"],
};
export const DERGI = {
  ad: "Kenar Dergisi", yolla: "“{ad}” zarfta. Kenar Dergisi: iki ayda bir çıkar, üç ayda bir okunur.",
  kabul: ["“{ad}” gelecek sayıda. Telif {tl}; bir de üç dergi. Üçüncüyü annenize verin, hep öyle olur.", "“{ad}” oybirliğiyle kabul edildi. Üç kişiyiz; biri ağladı, biri \"ben ağlamadım\" dedi. {tl} yatıyor."],
  ret: ["“{ad}” için teşekkürler. Üç cümlesini çok sevdik. Beş cümleydi.", "“{ad}” elimizde. Bir editör beğendi; o editör artık bizimle değil. Bağlantısı yok.", "“{ad}” bize göre değil. Bize göre olan ne, onu da arıyoruz.", "Hikâyenizi masanın kısa ayağının altına koymadık; bunu bilmenizi isteriz. Ama yayımlayamıyoruz."],
  gazete: "Kenar Dergisi'nin yeni sayısında mahalleden bir ad: {n}, “{ad}”. Bakkalda okuyan üç kişi var, üçü de kendini tanımış.",
  okudu: ["{n} dinledi, sonuna kadar. \"Bu ben miyim?\" dedi. Değildi. \"Benzedim,\" dedi, gülümsedi.", "{n} bir süre konuşmadı. \"Bir daha oku,\" dedi. Bir daha okudun; aynı yerde güldü, başka yerde sustu.", "{n} \"Sonunda ne oluyor?\" dedi. \"Bitti,\" dedin. \"Ha,\" dedi. Akşam aradı: anlamış."],
};
/** Four of them make a book, if somebody pays for the paper. {ad} its name, {k} how many people came. */
export const IMZA = S("imza", "", "Sahaf Pasajı'nda bir masa, bir kalem, yüz kitap. Kapakta adın var, bir harfi biraz büyük. {k} kişi geldi; ikisi yağmurdan kaçıyor.",
  ["Herkese ayrı bir cümle yaz", null, "Yirmi dakikada {k} cümle. Yağmurdan kaçanlardan biri iki tane aldı; biri kendine, biri de gelecek yağmura.", "m9 t3 l4 !kitap"],
  ["Bir bölüm oku, yüksek sesle", ["maske", 4], "Okudun. Üçüncü cümlede pasajın öbür ucundaki dükkâncı da geldi. Sonunda kimse kıpırdamadı; sonra herkes aynı anda.", "m12 t6 i2 !kitap !iyi", "Sesin iki kere kaydı. Biri su getirdi, biri \"devam\" dedi. Devam ettin; o su çok iyiydi.", "m5 t3 !kitap"],
  ["Masanın altına saklan", null, "Saklanmadın ama düşündün. Biri \"yazar nerede?\" diye sordu; \"burada\" demek ilk defa bu kadar uzun sürdü.", "m6 t2 !kitap"]);
export const KITAP = { bas: "Yüz adet basılacak: {tl}. Sahaf \"On tanesini ben alırım,\" dedi. \"Dokuzunu okumak için, birini saklamak için.\"", sat: "Sahaf'tan haber: bu hafta {n} kitap gitmiş. {tl} ayırmış; bozuk para, hepsi yirmi beşlik.", raf: "Halk Kütüphanesi kitabını rafa koydu. Fişinde bir boşluk var: ilk alanın adı yazılacak." };

// ---- two needles --------------------------------------------------------------------------------------------------------------------------------------------------------
export interface Orgu { id: string; ad: string; i: string; saat: number; yun: number; tl: number; /** Worn by oneself: how much of the cold it keeps out, in tenths. */ sicak: number; not: string; t: string }
export const ORGULER: Orgu[] = [
  { id: "patik", ad: "Bebek patiği", i: "bebek patiğini", saat: 2, yun: 4, tl: 14, sicak: 0, not: "İkisi aynı boy çıkarsa ustasın. Çıkmazsa ayaklar da aynı değil.", t: "Bir çift patik. İkisi de sol; kimse fark etmeyecek, ayaklar dâhil." },
  { id: "bere", ad: "Bere", i: "bereyi", saat: 2, yun: 6, tl: 20, sicak: 0.4, not: "Kafaya göre başlanır, sabra göre biter.", t: "Bere bitti. Denedin; kaşlarına kadar indi. Kış gelince \"bilerek\" dersin." },
  { id: "corap", ad: "Yün çorap", i: "yün çorabı", saat: 3, yun: 7, tl: 24, sicak: 0.5, not: "Topuğu dönebilen her yere döner.", t: "Çorap. Topuğu döndün; dünyada bunu yapabilen az, yapıp susabilen daha az." },
  { id: "atki", ad: "Atkı", i: "atkıyı", saat: 3, yun: 9, tl: 28, sicak: 0.7, not: "Nerede bırakacağını bilmek yeter. En zoru o.", t: "Atkı bitti. Biraz uzun oldu; iki kişilik kışlar için." },
  { id: "kazak", ad: "Kazak", i: "kazağı", saat: 7, yun: 28, tl: 95, sicak: 1.4, not: "Kolları sona bırakılır, sonra da kollar bırakılır. Bırakma.", t: "Kazak. İki kol, bir baş, hepsi yerinde. Aynanın önünde bir tur döndün; ayna da döndü." },
  { id: "battaniye", ad: "Kareli battaniye", i: "kareli battaniyeyi", saat: 9, yun: 36, tl: 130, sicak: 0, not: "Kırk iki kare. Her kare ayrı bir akşam; hangisi hangisi, sen bilirsin.", t: "Kırk iki kare. Biri ters. Onu bir akşam sinirliyken örmüştün; en sevdiğin o." },
];
export const ORGU = {
  sok: "{ad} · {n} saatlik iş. İlk sırayı ördün. İlk sıra hep dar olur; ipe güvenmek zaman ister.",
  devam: ["Bir sıra düz, bir sıra ters. Akıl dağıldı, eller kaldı; eller daha iyi biliyormuş.", "Bir ilmek kaçtı, üç sıra aşağıda yakaladın. İlmek de rahatladı, sen de.", "Televizyon konuştu, sen ördün. Dizide biri öldü; sen koltuk altını bitirdin.", "Yumak kanepenin altına yuvarlandı. Orada eski bir yumak varmış; tanıştılar."],
  verdi: ["{n} elledi, yüzüne sürdü, içine kokladı. \"Sen mi yaptın?\" Üç kere sordu; üçünde de aynı cevap hoşuna gitti.", "{n} hemen taktı, ağustostu. Terledi, çıkarmadı.", "\"Bana kimse örmemişti,\" dedi {n}. Sonra bir şey anlatacaktı, anlatmadı; atkı biliyordu."],
  kis: { bere: "Bereni taktım. Kulaklarım sana selam söylüyor; biri biraz geç duydu.", atki: "Atkını taktım bugün. Boynum seni sordu.", corap: "Çoraplar ayağımda. Eve gelene çıkarttırmıyorum, benimkileri gösteriyorum.", kazak: "Kazağınla çıktım, üç kişi sordu. \"Dikiş yok bunda,\" dedim, \"emek var.\"", battaniye: "Battaniyenin altındayız, dizi izliyoruz. Kare kare saydık: kırk iki.", patik: "Patikler oldu. İkisi de sol; uyurken fark etmiyor." } as Record<string, string>,
  giydi: "{ad} üstünde. Rüzgâr geldi, baktı, başkasına gitti.",
};

// ---- twelve photographs -------------------------------------------------------------------------------------------------------------------------------------------------------
export interface Kare { id: string; ad: string; /** How one hears of it. */ ipucu: string; /** What is said of it when it is taken. */ t: string }
export const KARELER: Kare[] = [
  { id: "sabah", ad: "Kulenin ilk ışığı", ipucu: "Sikkale'nin dibinde, güneş daha yeni kalkarken.", t: "Işık kulenin sol yanına değdi, bir dakika kaldı. Bir dakikayı aldın." },
  { id: "sis", ad: "Siste bir düdük", ipucu: "Sisli bir sabah, denizin kıyısında.", t: "Vapur görünmüyor ama karede. Bakan herkes düdüğü duyuyor." },
  { id: "kar", ad: "İlk iz", ipucu: "Kar yağarken ya da yerde dururken, sabah erken.", t: "Boş kar, bir sıra iz. İzler senin; bunu kimseye söyleme." },
  { id: "yagmur", ad: "Islak ray", ipucu: "Yağmurda, tramvay yolunun yanında.", t: "Rayda iki tramvay var: biri geçiyor, biri suda ters." },
  { id: "marti", ad: "Havadaki simit", ipucu: "Güpegündüz, vapur iskelesinin orada.", t: "Simit havada, martı havada, atan el karenin dışında. En çok o el soruluyor." },
  { id: "pazar", ad: "Salı", ipucu: "Selvili'de pazar kurulunca, öğleye doğru.", t: "Yedi el, bir domates. Domates kime gitti, belli değil." },
  { id: "neon", ad: "Yerdeki tabela", ipucu: "Akşam, yağmur yağarken, çarşının ışıklarında.", t: "Tabela su birikintisinde daha doğru okunuyor." },
  { id: "kedi", ad: "Umursamayan", ipucu: "Meydandaki hayvanlardan birinin yanında; onun izniyle.", t: "On bir kare çektin, on birinde de başka yere bakıyor. Bu, en güzel başka yer." },
  { id: "cinar", ad: "Sarı", ipucu: "Güzün, Amağacı'nda, yapraklar inerken.", t: "Bir yaprak tam ortada, havada. Yere düşmedi; bu karede düşmeyecek." },
  { id: "balik", ad: "Sırtı dönük adam", ipucu: "Sabahın köründe, rıhtımda olta atılan yerde.", t: "Yüzü yok. Yine de kim olduğunu herkes bildi; sırt da bir imzaymış." },
  { id: "ay", ad: "Dolunay, kule", ipucu: "Dolunay gecesi, Sikkale'nin orada.", t: "Ay kulenin omzuna oturdu. İkisi de yaşını söylemiyor." },
  { id: "bos", ad: "Saat üç", ipucu: "Gece üçe doğru, kimsenin olmadığı bir sokakta.", t: "Kimse yok. Bir pencerede ışık; o kişi de bu kareyi görse seni arar." },
];
export const FOTO = {
  bos: ["Bir kapı çektin. Kapı ciddiydi.", "On iki kare: on biri parmağın. On ikinci fena değil.", "Kadrajı kurdun, kadrajdan biri geçti. Teşekkür etti, niyeyse.", "Işık güzeldi, kapağı açmayı unuttun. Karanlığın da bir fotoğrafı oldu."],
  oldu: "Kare defterde: “{ad}”.", daha: "“{ad}” için bir daha denedin; bu daha iyi.", ayni: "“{ad}” zaten var; bu seferki o kadar olmadı. Eskisi kaldı.",
};
/** Eight of them, and there is an evening for it. {n} how many hang there. */
export const SERGI: Sahne[] = [
  S("davet", "", "Cansu kareleri masaya dizdi, dört adım geri gitti, bir daha baktı. \"Meydan Köşkü cuma boş,\" dedi. \"Boş kalmasın.\"",
    ["\"Daha hazır değilim\"", null, "\"Hiçbirimiz,\" dedi. Kareleri aynı sırayla geri verdi; sırayı aklında tut.", "m1"],
    ["\"Asalım\"", null, "Cuma, yedi buçuk. Cansu çiviyi kendi getirecek. \"Sen sadece gel,\" dedi, \"ve kaçma.\"", "m8 !sergi"],
    ["\"Kim gelir ki?\"", ["zihin", 3], "\"Karelerdekiler,\" dedi. Saydın: epeyce kişi.", "m6 y2 !sergi", "\"Ben gelirim,\" dedi. Bir kişi, sıfırdan çok fazladır.", "m4 !sergi"]),
  S("aksam", "", "Meydan Köşkü, duvarda {n} kare. İçeride çay, dışarıda biri: girsem mi girmesem mi. İçeridekiler kendilerini arıyor.",
    ["Köşede dur, dinle", null, "\"Bu benim sırtım,\" dedi biri. Yarım saat karenin önünden ayrılmadı. Sırtını ilk defa görmüş.", "m9 t2 i1 !satis"],
    ["Her kareyi anlat", ["maske", 4], "Anlattın. Üçüncü karede sustun; o kare kendi anlattı. İki kişi sarıldı; birini tanıyordun.", "m12 t5 i3 !satis !iyi", "Çok anlattın. Biri \"bakabilir miyim?\" dedi. Baktı. Haklıydı.", "m4 t2 !satis"],
    ["Birini duvardan al, ona ver", null, "Sırtı dönük adamı sırtı dönük adama verdin. Yüzünü döndü; gülüyordu.", "m10 y7 i2 !satis"]),
];
export const SERGI_SOZ = { gazete: "Meydan Köşkü'nde {n} kare asıldı. Fotoğrafları çeken köşede durdu; karelerdekiler onu da çekti.", satildi: " {k} baskı gitti: {tl}." };

// ---- twelve birds -----------------------------------------------------------------------------------------------------------------------------------------------------------------
export interface Kus { id: string; ad: string; ipucu: string; t: string }
export const KUSLAR: Kus[] = [
  { id: "marti", ad: "Gümüş martı", ipucu: "Kıyıda, her zaman. O seni bulur.", t: "Direğin tepesinde. Seni inceledi, elini inceledi, simit yok; not aldı." },
  { id: "serce", ad: "Serçe", ipucu: "Gündüz, masaların altında.", t: "Dört serçe, bir kırıntı, üç görüş." },
  { id: "kumru", ad: "Kumru", ipucu: "Baharda ve yazın, gündüz.", t: "İki kumru, bir tel, aynı cümle: guguk, guguk. Cevabı da aynı." },
  { id: "karga", ad: "Leş kargası", ipucu: "Gün doğarken ya da batarken.", t: "Bir ceviz attı yola, tramvayın geçmesini bekledi. Tramvay geçti. Ceviz açıldı. Karga saatine baktı, yemin edebilirsin." },
  { id: "saksagan", ad: "Saksağan", ipucu: "Gündüz, parkta ya da çınarların orada.", t: "Parlak bir kapak buldu, bir daha buldu, bir daha. Aynı kapaktı; sevinci her seferinde yeni." },
  { id: "karabatak", ad: "Karabatak", ipucu: "Sabah, denizin kıyısında.", t: "Kanatlarını iki yana açmış, kuruyor. Bütün iskele ona yol veriyor; konuşma yapacak sanılıyor." },
  { id: "kirlangic", ad: "Kırlangıç", ipucu: "Nisandan eylüle, akşamüstü.", t: "Saçağın altında geçen yılki yuva. Çatlağını sıvadı; kira sormadı, haklıydı." },
  { id: "ebabil", ad: "Ebabil", ipucu: "Mayıstan ağustosa, güneş inerken.", t: "Çığlık çığlığa damların arasından geçtiler. Yere hiç konmazlarmış; yere bakıp \"niye konsun ki\" dedin." },
  { id: "leylek", ad: "Leylek katarı", ipucu: "Mart sonunda ve ağustosta, öğle vakti, açık havada.", t: "Boğaz'ın üstünde dönerek yükseliyorlar; önce on, sonra yüz, sonra saymayı bırakıyorsun. Gölgeleri meydandan geçti; bir çocuk gölgelerden atladı." },
  { id: "yalicapkini", ad: "Yalıçapkını", ipucu: "Kışın, sabah, rıhtımın sakin köşesinde.", t: "Mavi bir çizgi. Gördün mü, görmedin mi; ikisi de doğru." },
  { id: "sigircik", ad: "Sığırcık bulutu", ipucu: "Güzden kış sonuna, akşam olurken.", t: "Bin kuş tek bir fikir oldu gökyüzünde; fikir değişti, bin kuş değişti." },
  { id: "baykus", ad: "Alaca baykuş", ipucu: "Gece yarısından sonra, ağaçların orada.", t: "Başını çevirdi, gövdesini çevirmedi. Sana mı baktı, senden sonrakine mi, orası belli olmadı." },
];
export const KUS = {
  yok: ["Dinledin. Rüzgâr, bir tramvay, uzak bir radyo. Kuş yok; sen varsın.", "Yirmi dakika. Hiçbir şey geçmedi; geçmeyişini gördün.", "Bir ses geldi, kuş sandın: gıcırdayan bir tabela. Onu da saydın."],
  eski: "Bildiğin bir ses: {ad}. O da seni bildi, sanki.",
  hepsi: "On iki kuş, on iki satır. Nuri Amca deftere baktı: \"Flamingo yok,\" dedi. \"Ben gördüm.\" Altına onun için boş bir satır bıraktın.",
};

// ---- a pantry in September ---------------------------------------------------------------------------------------------------------------------------------------------------------
export interface Kislik { id: string; ad: string; i: string; ay: number[]; tl: number; dk: number; n: number; /** What a jar gives when it is opened. */ tok: number; m: number; not: string; t: string; ac: string }
export const KISLIKLAR: Kislik[] = [
  { id: "salca", ad: "Domates salçası", i: "salçayı", ay: [8, 9], tl: 24, dk: 170, n: 5, tok: 0, m: 3, not: "On beş kilo domates, bir balkon, üç gün güneş.", t: "Balkon kırmızı, ellerin kırmızı, komşunun çarşafı da biraz kırmızı. Beş kavanoz; ağustosu kapattın, kapağını sıktın.", ac: "Ocakta bir kaşık döndü, bütün apartman burnunu kaldırdı." },
  { id: "tursu", ad: "Karışık turşu", i: "turşuyu", ay: [9, 10], tl: 11, dk: 90, n: 4, tok: 8, m: 5, not: "Tuzu suyundan, suyu sabrından.", t: "Biber, lahana, bir de meraktan bir ayva. Dört kavanoz dolaba dizildi; şimdiden fısıldaşıyorlar.", ac: "Kapak açılırken bir ses çıkardı: \"nihayet\" gibi." },
  { id: "recel", ad: "Vişne reçeli", i: "reçeli", ay: [6, 7], tl: 16, dk: 110, n: 4, tok: 14, m: 6, not: "Çekirdeğini tek tek çıkarırsın; kaç tane olduğunu sorma.", t: "Mutfak olay yeri gibi. Dört kavanoz, bir önlük; önlük kurtulamadı.", ac: "Kasımda bir kaşık haziran." },
  { id: "eriste", ad: "Erişte", i: "erişteyi", ay: [8, 9, 10], tl: 9, dk: 130, n: 4, tok: 30, m: 4, not: "Bütün ev un olur; kedi hayalet gibi gezer.", t: "Çarşafların üstünde kurudu, bir gece boyunca. Rüyanda hamur gördün.", ac: "Beş dakikada pişti. Yapması beş saatti; bunu yiyene söyledin, iki kere." },
  { id: "menemenlik", ad: "Menemenlik", i: "menemenliği", ay: [7, 8, 9], tl: 13, dk: 120, n: 5, tok: 34, m: 4, not: "Domatesle biber bir kavanozda anlaşır; dışarıda da böyle olsa.", t: "Beş kavanoz, ters çevrilip bekletildi. Hiçbiri sızmadı; sabaha kadar tek tek baktın.", ac: "Dışarısı kar, tavada temmuz." },
];
export const KISLIK = {
  imece: "Kapı çaldı: {a}, elinde bıçağı. Arkasında {b}, elinde dedikodusu. Dört el daha hızlı, iki ağız daha uzun; kavanoz da fazla çıktı.",
  bozuldu: "Bir kavanoz {ad} kabarmış, kapağı şapka gibi kaldırmış. Onu sessizce uğurladın.",
  verdi: ["{n} kavanozu ışığa tuttu, salladı, başını salladı. Boş kavanoz geri gelecek; içinde başka bir şeyle.", "\"Bu evde yapılmış,\" dedi {n}. Bunu parfüm över gibi söyledi."],
};

// ---- twelve boards --------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** A board, by ranks from the far side, whoever is to move being below in light; three moves on offer, the first of which is mate. Each is proved in the tests. */
export interface Mat { fen: string; hamle: [string, string, string]; /** What Nuri Amca says when he puts it down. */ t: string }
export const SATRANC = {
  otur: "Nuri Amca tahtayı çevirdi. \"Beyaz oynar, bir hamlede biter,\" dedi. \"Ben kırk yıl önce göremedim.\"",
  bildi: ["\"Hah,\" dedi. Şahı parmağıyla devirdi, yavaşça, ona haber vere vere.", "\"Ben de onu diyecektim,\" dedi. Kırk yıldır diyecekmiş.", "Başını kaldırmadan çayını sana itti. Bu tahtada ödül odur."],
  bilmedi: ["\"Kaçtı,\" dedi. Şah bir kare yana çekildi, rahatladı.", "\"Güzel hamle,\" dedi, \"başka bir tahtada.\"", "\"Bir daha bak,\" dedi. \"Tahta kaçmaz; şah kaçar.\""],
  son: "On ikisi de bitti. Nuri Amca tahtayı katladı, taşları içine koydu, kutuyu sana verdi. \"Bende eksik taş var,\" dedi. Yoktu; saydın.",
};

// ---- a series that is made in the quarter -----------------------------------------------------------------------------------------------------------------------------------------------------
/** {dizi} its name, {yildiz} who is on the poster, {tl} what a day of standing about pays. */
export const DIZI = { adlar: ["Kapı Komşusu", "Yarın Yine Gel", "İki Kıyı", "Annem Duymasın"], yildiz: ["Alin Sarper", "Kutay Ener", "Mina Doruk", "Baran Tekgül"] };
export const SET: Record<"ilan" | "sabah" | "bekle" | "sahne" | "cumle" | "yayin", Sahne> = {
  ilan: S("ilan", "", "Direkte yeni bir kâğıt: \"{dizi} dizisi mahallenizde. Figüran aranıyor. Günlüğü {tl}, yemek dâhil, ünlü hariç.\" Altında telefon numaraları; yarısı koparılmış.",
    ["Geç git", null, "Geçtin. Arkanda Rıfat numarayı koparıyordu, üç tane; ikisi yedek.", ""],
    ["Bir numara kopar", null, "Aradın. \"Boyunuz?\" dediler. Söyledin. \"Olur,\" dediler. Bütün sınav buydu. Yarın sabah altı buçuk.", "m4 !yazil"],
    ["Direğin altında dur, poz ver", ["maske", 4], "Kamyondan biri seni gördü: \"Sen! Yürüyüşün güzel.\" Hayatında ilk defa yürüyüşün övüldü.", "m7 !yazil !goz", "Yarım saat durdun. Bir köpek beğendi. Sonunda numarayı kopardın.", "m2 !yazil"]),
  sabah: S("sabah", "", "Altı buçuk. Meydanda üç kamyon, kırk kablo, bir çorba kazanı. Bir kadın üstüne baktı: \"Bu mont fazla sen,\" dedi, başka bir mont verdi.",
    ["Montu giy, sıraya geç", null, "Montun cebinde bir not vardı: \"Sakın kameraya bakma.\" Senden önceki figüran bırakmış.", "e-4 m3"],
    ["\"Benimki kalsın\"", ["karizma", 4], "\"Kalsın,\" dedi. \"Ama düğmeyi ilikle.\" Mont artık bir dizide oynuyor; menajer isteyecek.", "m6 t1", "Kalmadı. Kendi montun bir kamyonda, seninle konuşmuyor.", "m1"],
    ["Önce çorba", null, "Kazanın başında ışıkçılar, kablocular, bir tane de saray muhafızı. Dizi günümüzde geçiyor; muhafız yanlış sete gelmiş.", "h-28 m4 e2"]),
  bekle: S("bekle", "", "Üç saattir bekliyorsun. İşin adı bu: beklemek. Yanındaki figüran on bir yıldır bekliyormuş; bir kere camdan geçmiş.",
    ["Onu dinle", null, "Camdan geçişini anlattı. İki saniye. Anlatması kırk dakika sürdü, hiç sıkılmadın.", "m5 y3"],
    ["Uyu, sandalyede", null, "Uyudun. Uyandığında üstünde bir battaniye, elinde bir replik kâğıdı: başkasının.", "e14 m1 !kagit"],
    ["{yildiz}'e doğru yürü", ["maske", 5], "\"Merhaba,\" dedin. \"Merhaba,\" dedi. \"Siz hangi roldesiniz?\" \"Arkadan geçen,\" dedin. \"En zoru,\" dedi. Ciddiydi.", "m9 t2 !yildiz", "Bir kablo ayağına dolandı. Üç kişi seni kaldırdı; {yildiz} dördüncüydü, el salladı.", "m2 t1"]),
  sahne: S("sahne", "", "\"Kayıt!\" Senin işin: soldan gir, vitrine bak, sağdan çık. Dokuzuncu tekrar. Vitrin artık senden sıkıldı.",
    ["Söyleneni yap", null, "Soldan girdin, baktın, çıktın. \"Oldu!\" dediler. Sana değil ama sen de aldın üstüne.", "m4"],
    ["Vitrine biraz üzül", ["maske", 5], "Üzüldün. Yönetmen monitöre eğildi: \"Bu kim?\" Kimse bilmiyordu. Bu, iyi bir başlangıç.", "m9 t2 !goz", "Fazla üzüldün. \"Dizi o değil,\" dediler. Onuncu tekrar.", "m-1 e-4"],
    ["Rıfat'a el salla", null, "Rıfat da figüranmış; o da sana salladı. \"Kestik!\" İkinizi ayrı kaldırımlara verdiler.", "m6 a0 !kestik"]),
  cumle: S("cumle", "", "Yönetmen yanına geldi. \"Bir cümlen olsun,\" dedi. \"Saat kaç, de. Ama saati bilmek istemiyormuş gibi.\"",
    ["\"Saat kaç?\"", null, "Dedin. Olağan bir saat kaçtı. \"Güzel,\" dediler, \"güzel\" onların en ortanca sözü.", "m6 !cumle"],
    ["Bir an dur, sonra sor", ["maske", 6], "Durdun. O duruşta yirmi yıl vardı; kimsenin değil, uydurdun. \"Kestik,\" dedi yönetmen, fısıldayarak.", "m14 t3 !cumle !iyi", "Durdun, biraz daha durdun. \"Unuttu,\" dediler. Unutmamıştın; o da rolün parçasıydı, anlatamadın.", "m1 !cumle"],
    ["\"Dörde çeyrek var\" de", null, "Yanlış cümleyi söyledin: cevabı. Yönetmen düşündü. \"Bu daha iyi,\" dedi. Senaryoyu değiştirdiler; bir virgül kadar.", "m9 t1 !cumle"]),
  yayin: S("yayin", "", "Akşam. {dizi} başladı. Kahvede sandalyeler televizyona döndü. On yedinci dakikada bir mont geçti; montun içinde sen.",
    ["\"Ben değilim o\"", null, "\"Sensin!\" dediler, on bir kişi. Yürüyüşünden tanımışlar. Hesabı ödetmediler.", "m9 t3 i1"],
    ["Herkese bir çay · ₺18", null, "On dört çay, bir alkış. Tekrarını izlediniz, sonra tekrarının tekrarını. Garson replikleri ezberledi: \"Saat kaç?\"", "p-18 m12 i3 t3 l0"],
    ["Sessizce izle", null, "İki saniyeydi. İki saniye boyunca kimse çay karıştırmadı. Daha uzun alkış olmaz.", "m10 y3 t2"]),
};
export const SET_SOZ = { para: "Kasaya adını söyledin: {tl}, zarfla. Zarfın üstünde \"montlu\" yazıyordu.", gazete: "{dizi} ekibi mahalleden ayrıldı. Geride üç kablo, bir replik kâğıdı ve kendini ekranda arayan kırk kişi kaldı.", tani: "Televizyonda sen miydin? Durdurdum, baktım, sendin. Annem de baktı; \"zayıf,\" dedi." };

// ---- what the road sends by post -----------------------------------------------------------------------------------------------------------------------------------------------------------------
/** What a camera on a pole and a camera at a light write, in the lira of 2017 (sources: docs/social-engine/BALANCE.md). */
export const YOL_CEZA = { hiz: { ad: "Hız sınırını aşmak", tl: 206 }, cok: { ad: "Hız sınırını çok aşmak", tl: 427 }, isik: { ad: "Kırmızı ışıkta geçmek", tl: 206 }, muayene: { ad: "Muayenesiz araç", tl: 92 } };
export const YOL = {
  geldi: "Trafik: {tarih}, {yer}. {ne}. {tl}. On beş gün içinde ödersen dörtte biri silinir.",
  odedi: "{tl} yatırdın. Makbuzda fotoğrafın da var; hızlı ama düşünceli çıkmışsın.",
  gecikti: "{ne} cezasının on beş günü doldu; indirim gitti.",
  muayene: "Araç muayenesi: {tl}. Fren, far, egzoz, bir de bakış. Geçti; camına iki yıllık bir pul yapıştırdılar.",
  kaldi: "Muayene: kaldı. \"Bu araba bize bir şey anlatmaya çalışıyor,\" dedi görevli. Bakıma götür, bir ay içinde yine gel.",
  kirala: "Anahtarı verdiler, bir de liste: her çizik işaretli. {t} saat {s} gelmeden getir; depozito {dep}.",
  geri: "Listeyle arabayı yan yana koydular. {ne}",
  tam: "Yeni çizik yok. Depozito tam: {tl}.", eksik: "Yeni bir çizik var, listede yoktu. Depozitodan {ek} gitti, {tl} döndü.", gec: "Gecikme bir gün sayıldı. {tl} döndü.",
};

// ---- a wheel that turns --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export const KASELER = ["Kulpu içe bakan fincan", "Hafif sola yatan vazo", "Balık tabağı (balıksız)", "Üç ayaklı kâse, dördüncüsü düştü", "Kapağı büyük şekerlik", "Kendi hâlinde bir çanak"];
/** On the last evening everybody sings; which one is up to them. */
export const KARAOKE = {
  ad: "Karaoke gecesi", parca: [["damar", "Damardan bir şey", "Salon sustu, sonra hep birlikte yandı. Son nakaratta garson da vardı."], ["oynak", "Oynak bir şey", "Masalar kenara çekildi, sen çekmedin. Üçüncü nakaratta herkes ayakta."], ["mars", "Herkesin bildiği", "Sen başladın, salon bitirdi. Senin sesin arada bir yerdeydi, iyi yerdeydi."]] as [string, string, string][],
  kotu: "Ses çatladı, sonra ikiye bölündü; iki sesli söyledin. Alkışladılar: cesarete, bir de bitmesine.",
};
