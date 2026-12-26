// Two people in one flat: what comes up between them, and what the other one has not said. What each answer leaves behind is
// written small: h the peace at home, m spirits, e energy, p lira, i the name one has in the street, g how much of what is
// kept quiet has come out (at three it is told), k the other's own purse, w1 that they go back to the work they left for a child.
import type { Attr } from "../../core/types.ts";
import type { Way } from "../work/moments.ts";

export type Between = {
  id: string;
  text: string;
  ways: Way[];
  /** Not again for so many days; 0: once in a marriage. */
  gap: number;
  if?: "cocuksuz" | "cocuklu" | "kirgin" | "iyi" | "yildonumu" | "issiz" | "gecekusu" | "kiraci" | "evde";
  w?: number;
};
const B = (id: string, gap: number, text: string, more: Partial<Between>, ...ways: Way[]): Between => ({ id, gap, text, ways, ...more });
const at = (a: Attr, n: number): [Attr, number] => [a, n];

/** {n}: the one one lives with. */
export const BETWEEN: Between[] = [
  B("fatura", 60, "Masada üç fatura, bir kalem. {n}: \"Bu ay ben öderim.\" Bu cümle geçen ay da kuruldu, sen kurmuştun.", { w: 1.5 },
    ["\"Yarı yarıya\"", null, "Kalemi ikiye bölmeye kalktı. Faturalar bölündü, kalem sağlam.", "h4 p-85 k-85"],
    ["\"Ben hallederim\"", null, "Hallettin. {n} teşekkür etmedi ama çayı senin bardağınla getirdi.", "h7 p-170"],
    ["Televizyonu aç", null, "Televizyonda da bir çift fatura konuşuyordu.", "h-5 k-170 m-1"]),
  B("donus", 200, "{n} eski işyerinden telefon almış. \"Masam duruyormuş,\" dedi. Masayı da özlemiş, maaşı da; hangisini daha çok, söylemedi.", { if: "evde", w: 9 },
    ["\"Dön. Gerisini çözeriz\"", null, "Ertesi pazartesi iki kişi birden ayakkabı aradı. Çocuğa kimin bakacağı da bulundu; bulan sen değildin.", "h8 m2 w1"],
    ["\"Sen ne istiyorsun?\" diye sor", at("zihin", 4), "Uzun sustu. Sonra bir cümlede hem istediğini hem korktuğunu söyledi. Pazartesi işe gitti, akşam geldi, yorgundu, iyiydi.", "h12 m3 w1", "\"Bilmiyorum,\" dedi. Sen de bilmiyordun. Masa duruyor.", "h2"],
    ["\"Biraz daha\" de", null, "Bir yıl daha, dediniz. Takvim bu cümleyi ikinci kez duyuyor.", "h-4 m-1"]),
  B("pencere", 45, "{n} pencereyi açıyor, sen kapatıyorsun. Üçüncü tur, ilk hakem yok.", {},
    ["Açık kalsın, çorap giy", null, "Sabah burnun soğuk, yanın sıcaktı.", "h5 e-3"],
    ["\"Yarım açık?\"", at("karizma", 3), "Yarım açık: ikinizin de memnun olmadığı tek nokta. Buna evlilik diyorlar.", "h6 m2", "Yarım açığın yarısı tartışıldı.", "h-2 e-3"],
    ["Bekle, uyusun, kapat", null, "Kapattın. \"Uyanığım,\" dedi karanlık.", "h-4 m1"]),
  B("terfi", 0, "{n} iş yerinden iyi haberle döndü: maaş artıyor, eve dönüş saati de.", {},
    ["Kutla", null, "Balıkçıya gittiniz. Hesabı ilk maaşından ödeyecekmiş; ilk maaş ay sonu.", "p-120 h10 m5 k300"],
    ["\"Akşam yemeği ne olacak?\"", null, "Sordun. Sorarken de duydun.", "h-10 m-3 k300"]),
  B("kayin", 200, "Kayınvaliden geliyor. Bir hafta. Valizde kendi tenceresi var.", { w: 1.2 },
    ["Tencereyi öv", at("maske", 4), "Tencereyi överken içindekini de övdün. İçindeki senin yemeğindi, tuzu düzeltilmiş.", "h9 i1", "\"Beğenmediysen söyle evladım,\" dedi. Beğenmediğin her hâlinden belliymiş.", "h-3 m-2"],
    ["Bir hafta fazla mesaiye kal", null, "İşte hiç bu kadar sevilmedin. Evde de bu kadar konuşulmadın.", "h-7 e-8 p140"],
    ["Mutfağı ona bırak", null, "Dolapları yeniden dizdi. Tuz iki aydır kayıp. {n} mutlu.", "h6 m-2"]),
  B("arkadas", 120, "{n}'in üniversiteden arkadaşı yemekte. İkisi yarım cümlelerle konuşup tam cümlelerle gülüyor.", {},
    ["Bir yarım cümle de sen kur", at("karizma", 4), "Kurdun. Sustular, düşündüler, kahkaha attılar. Artık sende de bir yarısı var.", "h7 m4", "Cümlen yarım kaldı. Gerçekten yarım.", "h1 m-2"],
    ["Bulaşığa kalk", null, "Mutfakta üç kere adın geçti. İkisi iyiydi.", "h4 e-3"]),
  B("kanepe", 90, "Kanepe hangi duvara? {n} bir haftadır üç yerde denedi. Kanepe yoruldu.", {},
    ["\"Bu duvara\"", null, "Oraya koydunuz. Ertesi gün öbür duvardaydı. Kimse bir şey demedi.", "h2 e-5"],
    ["Taşı, sus, taşı", null, "Dördüncü yerinde kaldı: ilk yerinde.", "h8 e-11"],
    ["\"Satalım, yere oturalım\"", null, "Şaka yapıyordun. {n} ilanı yazmıştı bile.", "h-2 m3"]),
  B("yildonumu", 340, "Bugün bir tarih. {n} kahvaltıda iki kere \"Bugün ayın kaçı?\" diye sordu.", { if: "yildonumu", w: 9 },
    ["Hatırlıyorsun: masa ayırttın", null, "İki kişilik masa, üç kişilik keman. {n} ağladı, garson da.", "p-190 h16 m8"],
    ["Hatırlamış gibi yap", at("maske", 5), "\"Akşam sürprizim var,\" dedin. Akşama kadar sürpriz aradın. Buldun: simit, mum.", "p-20 h9 m2", "\"Sürprizin ne?\" dedi. Sürprizin yüzünden okunuyordu.", "h-12 m-6"],
    ["\"Ayın kaçı?\"", null, "Söyledi. Bir daha da konuşmadı.", "h-15 m-6"]),
  B("telefon", 55, "Gece yarısı {n}'in telefonu titredi. Ters çevirdi. Sen de uyuyormuş gibi yaptın; ikiniz de iyi oyuncusunuz.", { w: 2 },
    ["Sabah sor", null, "\"Hiç,\" dedi. Hiçin bir adı varmış gibi söyledi.", "g1 h1"],
    ["Telefona bak", at("sokak", 5), "Üç satır okudun, gerisini tahmin ettin. Tahmin daha kötüydü.", "g2 h-3 m-3", "Ekran yüzünü istedi. Seninkini beğenmedi. {n} arkandaydı.", "h-14 m-5"],
    ["Uyumaya devam et", null, "Uyudun. O uyumadı.", "m-1"]),
  B("cuzdan", 65, "{n}'in ceketini askıya asarken cebinden katlanmış bir kâğıt düştü. Köşesinde bir rakam var.", { w: 2 },
    ["Kâğıdı masaya koy", null, "Akşam kâğıt masada yoktu. {n} normalden çok konuştu.", "g1"],
    ["\"Bu ne?\"", at("karizma", 5), "\"Önemli değil\" ile \"sonra anlatırım\" arasında bir ses çıkardı. Sonrası yaklaştı.", "g2 h1", "\"Cebimi mi karıştırdın?\" Karıştırmamıştın. Artık karıştırmış oldun.", "g1 h-8"],
    ["Yerine geri koy", null, "Bilmemek de bir karar. Ağır bir karar.", "m-2"]),
  B("sessizlik", 80, "Üç gündür evde yalnız buzdolabı konuşuyor.", { if: "kirgin", w: 4 },
    ["Özür dile", null, "Neden için olduğunu sordu. Bildin.", "h13 m2"],
    ["\"Bir şey mi oldu?\"", null, "\"Yok,\" dedi. Türkçenin en uzun kelimesi.", "h-3 m-2"],
    ["Birlikte yürüyüşe çık", null, "Kırk dakika konuşmadan yürüdünüz. Kırk birinci dakikada ikiniz birden konuştunuz.", "h10 e-6 m3"]),
  B("dizi", 70, "Dizinin son bölümünü sensiz izlemiş. İtiraf etmedi; kahramanın adını geçmiş zamanda söyledi.", {},
    ["İhaneti büyüt", null, "Yargılama iki gün sürdü. Ceza: bölüm yeniden, birlikte, şaşırarak.", "h6 m5"],
    ["Sen de son bölümü anlat", null, "Sen de izlemişsin. İki kişi, bir kanepe, iki ihanet.", "h9 m6"]),
  B("ortak", 0, "{n}: \"Paraları birleştirelim mi? Bir hesap, bir kart, iki şifre.\"", { w: 1.6 },
    ["\"Birleştirelim\"", null, "Bir hesap oldu. İlk hafta ikiniz de aynı günü seçip aynı ekmeği aldınız.", "h9 o1"],
    ["\"Herkesinki kendinde kalsın\"", null, "\"Olur,\" dedi. Olurun içinde bir taş vardı.", "h-3"]),
  B("tatil", 330, "{n}: \"Bir deniz görelim.\" Pencereden görünen deniz sayılmıyormuş.", { if: "iyi" },
    ["Üç günlük bir yer bul", null, "Üç gün. Birinde yağmur, birinde fırtına, birinde aynı kitabın iki yarısı.", "p-420 h15 m12"],
    ["\"Vapurla gidip gelelim\"", null, "Dört iskele, iki simit, bir martı. \"Tatil buydu,\" dedi. Ciddiydi.", "p-24 h9 m6"],
    ["\"Seneye\"", null, "Seneye kelimesi bu evde bir çekmece: her şey orada.", "h-5"]),
  B("issiz", 90, "{n} yeni bir özgeçmiş yazmış. Seninkini. \"Sadece bir göz at,\" dedi.", { if: "issiz" },
    ["Göz at", null, "Üçüncü maddede \"iletişim becerileri yüksek\" yazıyordu. Bunu okurken konuşmadın.", "h6 m1"],
    ["\"Ben bakıyorum zaten\"", null, "\"Nereye?\" dedi. Pencereye bakıyordun.", "h-6 m-2"]),
  B("uyku", 100, "{n} bütün gün bir şey taşımış, sofrada bıraktı: \"Horluyorsun.\" Kanıtı da varmış.", {},
    ["\"Ben mi?\"", null, "Kaydı dinletti. İçinde bir vapur vardı, bir de testere.", "h3 m4 e-3"],
    ["Yan dön", null, "Sessizlik. Sonra ondan bir ses. Kaydettin.", "h2 m5"]),
  B("kiraci", 0, "{n} salonda ölçü alıyor. \"Kendi evimiz olsa bu duvarı yıkardım,\" dedi. Duvar taşıyıcı.", { if: "kiraci" },
    ["Bir kumbara koy", null, "Kumbaranın üstüne \"DUVAR\" yazdınız.", "h7 m3 p-20"],
    ["\"Kiracılık özgürlüktür\"", null, "Özgür özgür kirayı yatırdın.", "h-2 m1"]),
  B("dugme", 130, "Gömleğinin düğmesi kopmuş. {n} dikiş kutusunu önüne koydu, iğneyi sana uzattı.", {},
    ["Dik", at("irade", 3), "Diktin. Düğme başka renk, gömlek aynı gömlek. Bakıp bakıp güldü.", "h7 m3", "Düğme kaldı, gömlek masa örtüsüne dikildi.", "h4 m4"],
    ["Terziye götür", null, "Arif düğmeye baktı, sana baktı, para almadı.", "h1 i-1"]),
];

/** What the other one has not said. Two hints, then it is told: by them, or by the way things go. */
export type Secret = {
  id: string;
  /** As they put it when it is told, and as the player answers it. */
  text: string;
  ways: Way[];
  /** What it does to their purse each month until it is out. */
  drain: number;
};
export const SECRETS: Secret[] = [
  { id: "borc", drain: 260, text: "{n} karşına oturdu, iki elini masaya koydu. Evlenmeden önceden kalma bir borcu varmış: ₺4.200. Taksit taksit ödüyormuş, gizli gizli.",
    ways: [["\"Birlikte öderiz\"", null, "Ağladı, güldü, hesap makinesini getirdi. Makine zaten hazırmış.", "h18 p-1400 m2"], ["\"Neden söylemedin?\"", null, "\"Söyleyecektim,\" dedi. Bu cümlenin üç yıllık bir geçmişi vardı.", "h5 m-3"], ["\"Senin borcun, senin\"", null, "\"Tabii,\" dedi. Ev o gece iki kişilikti ama iki ayrı kişilikti.", "h-14"]] },
  { id: "isten", drain: 420, text: "{n}: \"Altı haftadır işe gitmiyorum. Yani gidiyorum, çıkıyorum evden. Parkta oturuyorum.\" Çantasında kuş yemi var.",
    ways: [["Yanına otur", null, "Ertesi sabah parka ikiniz gittiniz. Kuşlar onu tanıyordu, seni süzdüler.", "h20 m3"], ["\"Altı hafta!\"", null, "Sesin apartmanın üçüncü katından duyuldu. Üçüncü katta oturmuyorsunuz.", "h-9 i-1 m-4"], ["İş bulmasına yardım et", at("karizma", 5), "İki telefon, bir rica. Pazartesi başlıyor. Kuş yemini komşuya verdi.", "h16 i1 k250", "İki telefon, iki ret. Ama aradığını gördü.", "h9"]] },
  { id: "kardes", drain: 200, text: "Dekontlar bir zarfın içinde. {n} iki yıldır her ay kardeşine para yolluyormuş. \"Sana söylesem az yollarım diye korktum.\"",
    ways: [["\"Az yollamayalım\"", null, "Kardeşi o hafta aradı, on dakika teşekkür etti. Sonra bir de araba sordu.", "h17 p-200 i1"], ["\"Söyleseydin\"", null, "\"Söylüyorum işte,\" dedi. İkiniz de haklıydınız; en uzun kavgalar öyle olur.", "h2 m-1"], ["\"Bitsin bu\"", null, "Bitti. Kardeşi bayramda size gelmedi.", "h-8 k200"]] },
  { id: "siir", drain: 0, text: "Kitapçının vitrininde ince bir kitap. Yazarın adı takma, kapaktaki pencere sizin pencereniz. {n} kızardı: \"Üç yüz tane basıldı. İkisi satıldı. Biri annem.\"",
    ways: [["Kalanını sen al", null, "İki yüz doksan sekiz kitap koridorda. Herkese aynı hediyeyi veriyorsunuz artık.", "h20 p-160 m7"], ["Bir şiir oku", null, "Okudun. İçinde horlayan bir vapur vardı.", "h14 m6"], ["\"Bunun için mi saklandın?\"", null, "\"Gülersin diye,\" dedi. Gülmüyordun ama geç kalmıştın.", "h-4 m-2"]] },
  { id: "eski", drain: 0, text: "{n}: \"Eskiden biri vardı. Yazıyor. Cevap vermiyorum ama silmiyorum da.\" Telefonu sana uzattı.",
    ways: [["Telefonu geri ver", null, "Almadı. İkinizin arasında bir süre bir telefon durdu. Sonra o sildi, sana bakmadan.", "h15 m3"], ["Oku", null, "Yarısı hava durumu. Öbür yarısını okuduğuna pişman oldun.", "h-3 m-5"], ["\"Sil\"", null, "Sildi. Silinen şey ekrandan gitti.", "h1 m-3"]] },
  { id: "bilet", drain: 90, text: "Ayakkabı kutusunda iki yüz on dört piyango bileti. {n}: \"Her hafta bir tane. Çıkınca söyleyecektim.\" Kutuda büyük ikramiyeyi bir rakamla kaçıran üç bilet var.",
    ways: [["Birlikte bir tane daha alın", null, "Çıkmadı. Ama o hafta evde herkes bir şey hayal etti.", "h12 m5 p-10"], ["\"Bu parayla neler alınırdı\"", null, "Hesapladı: bir çamaşır makinesi. Çamaşırları leğende yıkadınız, konuşmadan.", "h-6 m-2"], ["Kutuyu yak", null, "Sobaya attınız. Tuhaf ama ev o gece çok sıcaktı.", "h4 m2"]] },
];

/** Who would share a flat, and what comes with them. */
export type Mate = { id: string; name: string; sex: "k" | "e"; age: number; job: string; look: number; pay: number; clean: number; quiet: number; say: string; clue: string };
const mate = (id: string, name: string, sex: "k" | "e", age: number, job: string, look: number, pay: number, clean: number, quiet: number, say: string, clue: string): Mate => ({ id, name, sex, age, job, look, pay, clean, quiet, say, clue });
export const MATES: Mate[] = [
  mate("tarkan", "Doruk", "e", 24, "kontrbas bölümü", 2, 0.86, 0.5, 0.2, "Enstrüman küçük. Yani benden küçük.", "Taşınırken kapıyı söktüler."),
  mate("irem", "İrem", "k", 26, "laborant", 5, 0.98, 0.94, 0.9, "Buzdolabında bir rafım olur mu? Etiketliyim.", "Eski evinde tuzluğun da etiketi varmış."),
  mate("koray", "Koray", "e", 29, "barmen", 8, 0.8, 0.45, 0.35, "Ben gece çalışırım. Gündüz yokum, gece de yokum.", "Sabah altıda omlet yapan birinin sesini merak ediyorsan."),
  mate("sude", "Sude", "k", 22, "psikoloji ikinci sınıf", 11, 0.72, 0.6, 0.6, "Sen iyi misin? Yok, alışkanlık.", "Üç ev arkadaşını barıştırmış. İkisi evlenmiş."),
  mate("vedat", "Vedat", "e", 41, "yeni boşanmış mimar", 14, 0.95, 0.82, 0.8, "Bir oda, bir masa, bir de konuşulmayan konu.", "Konuyu her akşam kendisi açıyormuş."),
  mate("pelinsu", "Tuana", "k", 25, "restoratör", 17, 0.9, 0.7, 0.85, "Mutfağa tiner sokmam. Söz.", "Tinere söz vermiş; vernikten bahsetmemiş."),
  mate("ege", "Alperen", "e", 23, "kurye, akşamları bölüm sonu canavarı", 20, 0.74, 0.3, 0.3, "Kulaklığım var. Mikrofonum da var.", "Kulaklıkla bağırmak diye bir şey var."),
  mate("hazal", "Hazal", "k", 31, "sayım memuru", 23, 1, 0.9, 0.95, "Kira ayın kaçında? Kaç kişi kullanıyor suyu? Kaç metrekare?", "Rakamlar doğru çıkmazsa uyuyamıyormuş."),
  mate("mazlum", "Mazlum", "e", 34, "gece bekçisi, gündüz ney", 26, 0.92, 0.8, 0.7, "Ney sesi rahatsız eder mi? Etmez, dinlendirir. Mecburen.", "Alt kattakiler onu özlüyormuş, bu sefer gerçekten."),
  mate("ceyda", "Ceyda", "k", 28, "çevirmen", 29, 0.94, 0.55, 0.92, "Sessizimdir. Dipnot düşerim yalnız.", "Buzdolabının kapağı not kâğıdından kapanmıyormuş."),
];
export type MateMoment = { id: string; text: string; ways: Way[]; gap: number; if?: "borclu" | "pis" | "iyi" | "kirgin"; w?: number };
const E = (id: string, gap: number, text: string, more: Partial<MateMoment>, ...ways: Way[]): MateMoment => ({ id, gap, text, ways, ...more });
/** {n}: the flatmate. g how they get on with the player, d the state of the floor, f food in the larder. */
export const SHARED: MateMoment[] = [
  E("bulasik", 45, "Lavaboda dört günlük bir kule var. {n} kuleyi görüyor, sen kuleyi görüyorsun. Kule ikinizi de görüyor.", { w: 1.6 },
    ["Yıka", null, "Yıkadın. {n} \"Ben de yıkayacaktım,\" dedi. Bardağı uzattı.", "g3 e-6 d-12"],
    ["Çizelge as", at("irade", 3), "Çizelge üç hafta tuttu. Dünya rekoru.", "g2 d-18", "Çizelgenin üstüne çay döküldü. Yanlışlıkla.", "g-2 d6"],
    ["Kuleye bir tabak daha koy", null, "Denge mükemmel. İkiniz de bir süre hayran kaldınız.", "g1 m3 d14"]),
  E("peynir", 40, "Peynirin yok. Kabı duruyor, içinde bir not: \"Borcum.\" İmza yok; evde iki kişisiniz.", { w: 1.4 },
    ["Kaba \"faiz\" yaz", null, "Ertesi gün iki peynir. Biri çok iyi bir peynir.", "g4 f1 m3"],
    ["\"Peynirimi sen mi yedin?\"", null, "\"Hangi peynir?\" dedi. Ağzında peynir vardı.", "g-4 m1"],
    ["Dolaba kilit bak", null, "Baktın. Kilit peynirden pahalı.", "g-1 m1"]),
  E("prova", 60, "Geceleri ikide {n}'in odasından ses geliyor. Üç gecedir. Ses kötü değil; saat kötü.", { w: 1.2 },
    ["Kapıyı çal", null, "Durdu. Yarım saat sonra fısıltıyla devam etti. Fısıltı daha kötüydü.", "g-1 e-6"],
    ["Yastığı başına geçir", null, "Yastık ritmi tuttu.", "e-10 m-2"],
    ["Git, dinle", null, "Oturup dinledin. Bitince ikiniz de alkışladınız; alt kat da vurarak katıldı.", "g7 m5 e-8"]),
  E("kira", 32, "Ayın üçü. {n}: \"Benim yarım yarın.\" Dünkü yarın bugündü.", { if: "borclu", w: 7 },
    ["Bekle", null, "Yatırdı. Açıklamaya \"yarın\" yazmış.", "g3 q1"],
    ["\"Bugün\"", at("karizma", 4), "Bugün oldu. Telefonundan utanarak yatırdı.", "g-1 q1", "Kapısını kapattı. Kapının arkasından bozukluk sayıldığı duyuldu.", "g-6"],
    ["Şaka yap", null, "Güldü. Yarısının yarısını verdi.", "g2 q2 m2"]),
  E("misafir", 70, "{n}'in \"bir gece\" kalacak arkadaşı beşinci kahvaltısını yapıyor. Terliği de var artık.", {},
    ["Kahvaltıyı say", null, "Beş deyince arkadaş valizini aradı. Valiz yokmuş; poşet varmış.", "g-2 f-1"],
    ["Bir hafta daha ver", null, "Gitti. Giderken musluğu tamir etmiş, tuzluğu almış.", "g6 f-2 m1"],
    ["Terliğini geri iste", null, "Senin terliğindi.", "g1 m4"]),
  E("kedi", 0, "{n} eve bir kutuyla geldi. Kutu miyavlıyor. \"Bir gün kalacak.\"", {},
    ["\"Bir gün\"", null, "O gün hâlâ sürüyor. Kutuyu da o seçti, içinde yatmıyor.", "g9 m9 d4"],
    ["\"Müzeyyen Teyze'ye götür\"", null, "Müzeyyen Teyze kediyi tanıdı: onunmuş. Üç gündür arıyormuş.", "g2 i1 m2"]),
  E("dert", 80, "{n} mutfakta karanlıkta oturuyor. Işığı yakma, dedi. Yakmadın.", {},
    ["Yanına otur", null, "İki saat. Bir cümle söyledi, sen de bir cümle. Sabah ikiniz de daha iyiydiniz.", "g12 e-8 m2"],
    ["Çay koy", null, "Çay koyma sesi bazen yetiyor.", "g8 m1"],
    ["Yavaşça geri çık", null, "Kapı gıcırdadı. İkiniz de duydunuz.", "g-3 m-2"]),
  E("temizlik", 60, "Halının altından bir şey çıktı. İkiniz de ne olduğunu biliyormuş gibi yapıyorsunuz.", { if: "pis", w: 3 },
    ["Pazar sabahı birlikte temizleyin", null, "Dört saat, iki tur çay, bir de kayıp kumanda. Kumanda televizyondan eskiymiş.", "g6 d-60 e-14 m4"],
    ["Halıyı geri ört", null, "Halı artık biraz yüksek.", "d8 m1"],
    ["\"Senin tarafın orası\"", null, "Eve bant çektiniz. Bant banyoda takıldı.", "g-5 d2"]),
  E("dizi", 90, "Birlikte başladığınız dizinin üç bölümünü sensiz izlemiş. \"Uyuyordun,\" dedi.", {},
    ["\"Anlat bari\"", null, "Yanlış anlattı. Diziden güzeldi.", "g5 m4"],
    ["Şifreyi değiştir", null, "Şifre peynirin adıydı, buldu.", "g-2 m2"]),
  E("ortak", 120, "{n} bir şey önerdi: haftada bir ortak yemek. \"Kim ne bulursa koyar.\"", { if: "iyi" },
    ["Olur", null, "İlk hafta: kuskus, turşu, bir tane de limon. Üçüncü hafta tarif defteri açıldı.", "g8 f1 m6"],
    ["\"Ben dışarıda yiyorum\"", null, "Yalnız yedi. Yarısını sana sakladı; üstünde tabak vardı.", "g-1 f1 m-1"]),
  E("cikis", 0, "{n}: \"Ben galiba çıkıyorum. Senlik değil. Biraz senlik.\"", { if: "kirgin", w: 6 },
    ["\"Kal, düzeltiriz\"", at("karizma", 5), "Kaldı. İki madde yazdı; biri çorap.", "g22 m2", "Kutuları toplamıştı zaten. Kutular ikna olmadı.", "c1 m-3"],
    ["\"Yolun açık olsun\"", null, "Çıktı. Ev ilk gece çok büyüktü, ikinci gece tam boyundaydı.", "c1 m-1"]),
];
