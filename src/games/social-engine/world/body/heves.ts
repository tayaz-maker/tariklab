// What one wants of a life, what one would like this week, and what one would rather not meet. One large thing, chosen on an evening out of what one has
// been doing anyway, four steps long; small ones that come by themselves and go again without a word; and fears, each of them born on a day that can be
// named, that are there when one comes near and that can be walked up to. It comes after the first screen (core/late.ts).
import type { Attr } from "../../core/types.ts";

// ---- one large thing ----------------------------------------------------------------------------------------------------------------------------------------
export interface Amac {
  id: string;
  ad: string;
  /** What one says of it in the evening it is chosen. */
  soz: string;
  /** Four steps: what is asked for, and what is said when it is there. */
  adim: [string, string][];
  /** Which attribute it is a school for; and what is left of it for good at the end. */
  attr: Attr;
  son: string;
}
export const AMACLAR: Amac[] = [
  { id: "kepenk", ad: "Kendi kepengim", soz: "Bir gün bir kepengi sen kaldıracaksın; pas tutmuşsa da senin pasın olacak.", attr: "zihin", son: "Anahtar cebinde değil, elinde duruyor. Alıştın.",
    adim: [["Bir ay boyunca bir işte çalış ya da on iki emanet götür", "Paranın nereden geldiğini öğrendin. Sırada nereye gittiği var."], ["Kenarda ₺5.000 olsun", "Para kenarda duruyor. Bakkal bunu duymadı; duyarsa veresiye defterini kapatır."], ["Kendi dükkânını aç", "Kepenk kalktı. Mahalle camdan baktı, sen içeriden."], ["Üç ayı kârla kapat", "Üç ay, üçü de artı. Hesap makinesine teşekkür ettin."]] },
  { id: "sofra", ad: "Kalabalık bir sofra", soz: "Masada tabak yetmesin; sandalye komşudan istensin.", attr: "karizma", son: "Ekmek hep eksik kalıyor. İyiye işaret.",
    adim: [["Beş komşuyla ahbap ol", "Beş kişi adını biliyor; ikisi soyadını da."], ["Hayatına biri girsin", "Diş fırçalığına ikinci bir renk geldi."], ["Evlen", "Artık \"biz\" diyorsun. İlk hafta yanlışlıkla, sonra hep."], ["Evde üç kere misafir ağırla ya da bir çocuğun olsun", "Tabak yetmedi. Komşudan istendi. Tam istediğin gibi."]] },
  { id: "agabey", ad: "Mahallenin büyüğü", soz: "Sokakta bir şey olsa \"ona soralım\" desinler.", attr: "karizma", son: "Kahvede sandalyen belli. Başkası oturunca çay soğuk geliyor.",
    adim: [["İtibarın 30 olsun", "Selam verince elini kaldıranlar çoğaldı; bazıları iki elini."], ["Üç komşunun derdine derman ol", "Üç kapı, üç dert, üç çay."], ["On iki komşuyla ahbap ol", "Kaldırımda on adımı yirmi dakikada yürüyorsun."], ["İtibarın 70 olsun", "\"Ona soralım\" dediler. Sordular. Bildin, yarısını."]] },
  { id: "alkis", ad: "Bir gece alkış", soz: "Bir kere olsun, ışık senin üstünde dursun; kimse ampulü değiştirmiyor olsun.", attr: "maske", son: "Alkış bitti, kulağında kaldı. Duşta hâlâ selam veriyorsun.",
    adim: [["Müzikte ikinci basamağa gel", "Üst kat artık vurmuyor; dinliyor ya da taşındı."], ["Sokakta on kere çal ya da şarkı söyle", "Kutuya atılan ilk kâğıt para. Adam bozukluğu yoktu, olsun."], ["Kendi şarkını yaz", "Şarkının adı var. İçinde de sen varsın, takma adla."], ["Elli kişinin önünde çal", "Elli kişi sustu. Bir tanesi öksürdü; en güzel öksürüktü."]] },
  { id: "sakin", ad: "Sakin bir ömür", soz: "Kapıyı çalan ya komşu olsun ya rüzgâr.", attr: "irade", son: "Bir gün bir şey olmadı; akşamına \"ne güzel gündü\" dedin.",
    adim: [["Otuz gün polisle işin olmasın", "Otuz gün. Karakolun rengini unutmuşsun."], ["Kimseye borcun olmasın, kenarda ₺2.000 dursun", "Kapı çaldı, kalbin atmadı. Kargoymuş."], ["Kırk akşam kendine bir saat ayır", "Bank seni tanıyor; hafif eskimiş yeri senin."], ["Doksan gün huzurlu ya da sakin uyan", "Doksan sabah. Hepsinde aynı kuş; ya da kuşlar anlaşmış."]] },
  { id: "deniz", ad: "Denize bakan ev", soz: "Perdeyi açınca karşı apartman değil, vapur görünsün.", attr: "zihin", son: "Vapur geçerken çay soğuyor. Şikâyetçi değilsin.",
    adim: [["Evine üç eşya koy", "Artık sesin geri gelmiyor. Halı susturdu."], ["Kenarda ₺15.000 olsun", "Nevzat seni kapıda karşıladı. Emlakçı milleti rakamın kokusunu alır."], ["Deniz gören bir eve taşın", "Perdeyi açtın. Vapur geçti. Sen de geçtin camın önüne."], ["Bir evin tapusu senin olsun", "Tapuda adın var. Soyadının altında deniz yok ama biliyorsun."]] },
  { id: "usta", ad: "Elimin hüneri", soz: "Bir şeyi öyle iyi yap ki kötü yapınca fark edilsin.", attr: "beden", son: "Ellerin düşünmeden yapıyor. Sen bakıyorsun, hayran.",
    adim: [["Bir hobide ikinci basamağa gel", "Artık başparmağına vurmuyorsun; arada vuruyorsun."], ["Kendi elinden beş şey çıksın", "Beş şey. Biri yamuk; en çok onu seviyorsun."], ["Bir hobide dördüncü basamağa gel", "Biri sana \"usta\" dedi. Arkana baktın; sendin."], ["Bir atölyeyi bitir ya da on parça onar", "Belge duvara asıldı. Çiviyi ilk vuruşta çaktın."]] },
  { id: "kitap", ad: "Okumuş insan", soz: "Bir şey sorulunca telefona değil, kafana bak.", attr: "zihin", son: "Bir cümlenin ortasında susuyorsun. Herkes düşündüğünü sanıyor; bazen düşünüyorsun.",
    adim: [["Üç kitap bitir", "Üç kitap. Birinin sonunu beğenmedin, yazara içinden mektup yazdın."], ["Bir okula yazıl", "Öğrenci oldun. Pasoya baktın; fotoğrafta umutlu çıkmışsın."], ["On kitap bitir", "Sahaf artık sana sormadan ayırıyor."], ["Bir diploma al", "Kep havaya gitti, birinin gözüne geldi. Klasik."]] },
  { id: "masabasi", ad: "Masanın başı", soz: "Bir masaya oturunca sandalyeler sana dönsün. Bunun faturası da sana gelir.", attr: "sokak", son: "Sandalyeler sana dönük. Sırtını duvara veriyorsun; buna da alıştın.",
    adim: [["Racon 28 olsun", "Çaycı bardağı önüne bırakırken iki eliyle bıraktı."], ["Yanında üç kişi olsun", "Üç kişi. Hesabı sen ödüyorsun, belli olsun."], ["İki bölge senin olsun", "İki köşede adın duruyor. Birinde yanlış yazılmış."], ["Racon 68 olsun", "Kimse bağırmıyor yanında. Sen de bağırmıyorsun; gerek kalmadı."]] },
  { id: "yanisici", ad: "Birinin yanında olmak", soz: "Büyük laf yok: biri düşünce elini uzat, yeter.", attr: "irade", son: "Adını sayan yok, yüzünü unutan yok.",
    adim: [["On kere birine çay ısmarla ya da birine kulak ver", "On bardak, on dert. Bardaklar ince belliydi, dertler değil."], ["Altı cumartesi gönüllü çalış", "Kepçeyi tutuşundan belli: altı hafta."], ["Beş komşunun derdine derman ol", "Beş kapının ardında adın güzel geçiyor."], ["Yirmi cumartesi gönüllü çalış", "Yirmi. Aşevinde kendi önlüğün var; adın yazmıyor, lekesi seni biliyor."]] },
];

// ---- a small one, this week ---------------------------------------------------------------------------------------------------------------------------------
/** What is watched for is in sim/body/heves.ts, under the same name. `huy`: whose nature it suits. `hal`: what one has to feel for it to come up at all. */
export interface Istek {
  id: string;
  t: string;
  /** Days before it is forgotten. */
  gun: number;
  huy?: string[];
  hal?: string[];
}
export const ISTEKLER: Istek[] = [
  { id: "cay", t: "Birine çay ısmarla", gun: 3, huy: ["comert", "dilbaz"] },
  { id: "balik", t: "Rıhtımda bir balık tut", gun: 4, huy: ["sabirli"] },
  { id: "deniz", t: "Denize gir", gun: 5 },
  { id: "bank", t: "Bir bankta güneşin batışını izle", gun: 4, huy: ["sabirli", "okumus"] },
  { id: "sayfa", t: "Üç sayfa kitap oku", gun: 4, huy: ["okumus"] },
  { id: "tavla", t: "Kıraathanede bir el tavla at", gun: 4, huy: ["kurnaz", "mahalleli"] },
  { id: "saha", t: "Halı sahada bir maç yap", gun: 6, huy: ["kavgaci", "mahalleli"] },
  { id: "hamam", t: "Çifte Hamam'da bir kese", gun: 6 },
  { id: "kedi", t: "Bir kedi sana mırıldansın", gun: 3 },
  { id: "kopek", t: "Bir sokak köpeğini doyur", gun: 4, huy: ["comert"] },
  { id: "laf", t: "{ad} ile iki laf et", gun: 3, huy: ["dilbaz"] },
  { id: "anne", t: "Annenin sesini duy", gun: 4 },
  { id: "misafir", t: "Eve birini çağır", gun: 7, huy: ["comert", "dilbaz"] },
  { id: "pisir", t: "Evde bir tencere yemek pişir", gun: 4, huy: ["tutumlu"] },
  { id: "disari", t: "Lokantada otur, garson getirsin", gun: 4, huy: ["comert"] },
  { id: "giysi", t: "Üstüne yeni bir şey al", gun: 8 },
  { id: "esya", t: "Eve yeni bir eşya koy", gun: 9 },
  { id: "tramvay", t: "Tramvaya binip bir uçtan öbür uca git", gun: 4 },
  { id: "bolluk", t: "Kenara ₺{n} koy", gun: 9, huy: ["tutumlu"] },
  { id: "idman", t: "Bir idman yap, terle", gun: 4, huy: ["kavgaci"] },
  { id: "sinirli", t: "Bir kavgadan ayakta çık", gun: 4, huy: ["kavgaci"], hal: ["ofke"] },
  { id: "dua", t: "Camide bir çeyrek otur", gun: 4 },
  { id: "berber", t: "Saçını değiştir", gun: 8, hal: ["biktim", "keder", "ask"] },
  { id: "yagmur", t: "Yağmurda koşmadan yürü", gun: 9, huy: ["okumus"] },
  { id: "agac", t: "Amağacı'nın altında otur", gun: 4 },
  { id: "hediye", t: "Birine hediye yolla", gun: 6, huy: ["comert"], hal: ["nese", "ask"] },
  { id: "dans", t: "Dans et; nerede olursa", gun: 6, hal: ["nese", "ask", "biktim"] },
  { id: "hobi", t: "Bir saat kendi elinle bir şey yap", gun: 4, huy: ["sabirli", "okumus"], hal: ["ilham", "biktim"] },
  { id: "tabak", t: "{ad} için bir tabak yemek götür", gun: 6, huy: ["comert"] },
  { id: "derman", t: "Bir komşunun derdine derman ol", gun: 10 },
  { id: "bulus", t: "{ad} ile bir saat geçir", gun: 5, hal: ["ask", "nese", "keder"] },
  { id: "ozur", t: "{ad} ile aranı düzelt", gun: 8, hal: ["utanc", "keder", "huzur"] },
  { id: "uyku", t: "Bir gece erken yat, uykunu al", gun: 3, hal: ["gergin", "biktim"] },
  { id: "kule", t: "Sikkale'nin tepesinden bak", gun: 6 },
  { id: "motor", t: "Kangele Motoru'yla bir tur at", gun: 6 },
  { id: "sus", t: "Bir gün boyunca kimseye borçlu olma", gun: 6, huy: ["tutumlu"], hal: ["gergin"] },
  { id: "gece", t: "Köşk'te bir film, bir oyun ya da bir gece gör", gun: 9, huy: ["dilbaz"], hal: ["biktim", "nese", "ask"] },
  { id: "odunc", t: "Kütüphaneden bir kitap al", gun: 7, huy: ["okumus", "tutumlu"] },
  { id: "elden", t: "Birine kendi seçtiğin bir şeyi elinle ver", gun: 9, huy: ["comert"], hal: ["ask", "nese"] },
  { id: "bilek", t: "Kıraathanede birinin bileğini yatır", gun: 7, huy: ["kavgaci"], hal: ["ofke"] },
  { id: "masa", t: "Jeton'da bir el bilardo oyna", gun: 7, huy: ["kurnaz"], hal: ["biktim"] },
  { id: "kare", t: "Boynunda makineyle dolaş, bir kare yakala", gun: 8, huy: ["dilbaz", "okumus"], hal: ["ilham", "huzur"] },
  { id: "cumle", t: "Daktilonun başına geç, bir cümle yaz", gun: 5, huy: ["okumus", "sabirli"], hal: ["ilham", "keder"] },
  { id: "kus", t: "Dürbünü al, deftere yeni bir kuş yaz", gun: 9, huy: ["sabirli"], hal: ["huzur", "biktim"] },
  { id: "tenis", t: "Jeton'un avlusunda bir el masa tenisi oyna", gun: 6, huy: ["dilbaz"], hal: ["nese", "biktim"] },
  { id: "pota", t: "Selvili Potası'nda on şut at", gun: 5, huy: ["sabirli"] },
  { id: "kar", t: "Karda bir çocukluk yap", gun: 5, hal: ["biktim", "nese"] },
  { id: "luna", t: "Lunaparkta en tepeye çık", gun: 6, hal: ["ask", "nese", "biktim"] },
  { id: "cimen", t: "Biriyle çimende bir öğle geçir", gun: 9, huy: ["dilbaz", "comert"], hal: ["ask", "huzur"] },
  { id: "yol", t: "Mahalleden iki gün uzaklaş", gun: 14, huy: ["dilbaz"], hal: ["biktim", "gergin", "ask"] },
  { id: "deste", t: "Güneş doğmadan sekiz kapıya gazete bırak", gun: 5, huy: ["sabirli", "tutumlu"] },
  { id: "cekcek", t: "Bir akşam çöpten bir çuval kâğıt kurtar", gun: 6, huy: ["tutumlu"] },
  { id: "el", t: "Zor durumda birinin yanında dur", gun: 12, huy: ["comert"], hal: ["utanc", "keder"] },
];
/** What is said when it has come about. */
export const OLDU = ["Olmuş. Küçük bir şeydi; üstünde büyük durdu.", "İstedin, oldu. Sıraya bir yenisi girdi bile.", "Bunu haftalardır istiyormuşsun; yeni öğrendin.", "Oldu. Kimse alkışlamadı, gerek de yoktu.", "Bir tane eksildi listeden; liste buna alınmaz.", "Oldu işte. Beklerken daha büyüktü, olunca daha güzel.", "Tesadüf sayılır; sen yine de üstüne al.", "Bugün sen istedin, dünya da müsaitmiş."];

/** Every eighth of them: something small one does for oneself, for good. */
export interface Huy {
  id: string;
  ad: string;
  t: string;
}
export const HUYLAR: Huy[] = [
  { id: "erkenci", ad: "Erkenci", t: "Sabahları biraz daha dinç kalkarsın." },
  { id: "tokgoz", ad: "Tok gözlü", t: "Karnın biraz daha geç acıkır." },
  { id: "pratik", ad: "Eli çabuk", t: "Onarmak, pişirmek, sulamak dörtte bir daha kısa sürer." },
  { id: "iyimser", ad: "İyimser", t: "Kötü günlerin acısı üçte bir daha çabuk geçer." },
  { id: "kulak", ad: "İyi dinleyen", t: "Komşular sana biraz daha çabuk ısınır." },
  { id: "hafiza", ad: "Unutmayan", t: "İstekler iki gün daha uzun bekler." },
  { id: "gozupek", ad: "Gözü pek", t: "Korkular yarı yarıya hafif bastırır." },
  { id: "keyif", ad: "Keyfine düşkün", t: "Güzel bir şey üçte bir daha uzun sürer." },
  { id: "merakli", ad: "Meraklı", t: "Yaptığın her şeyden biraz daha çok şey öğrenirsin." },
];

// ---- what one would rather not meet ---------------------------------------------------------------------------------------------------------------------------
/** What a bad day leaves behind, once in a while: of which reason (world/body/duygu.ts) which fear, and how large it begins. */
export const BIRAKIR: Record<string, [string, number]> = {
  saldirdilar: ["karanlik", 58], kovaladi: ["karanlik", 38], yaralandin: ["bicak", 56], kaza: ["direksiyon", 58], bogulma: ["deniz", 64], belirti: ["doktor", 40], ayrildin: ["yalniz", 46], oldu: ["yalniz", 42], rezil: ["kalabalik", 50],
};
export interface Korku {
  id: string;
  ad: string;
  /** How it is spoken of: "yine o şey: …". */
  ne: string;
  /** On which day it began. */
  dogdu: string;
  /** What walking up to it is. */
  ustune: string;
  /** The third time: what is said, and the three ways. */
  soru: string;
  yol: [string, Attr, number][];
  /** When it has gone, and when it has not. */
  gitti: string;
  kaldi: string;
}
export const KORKULAR: Korku[] = [
  { id: "karanlik", ad: "Karanlık sokak", ne: "ışığı olmayan bir sokak", dogdu: "Yolunu kestikleri gece doğdu.", ustune: "Gece sokakta yürümek.", soru: "Keten Sokak'ın ağzındasın. Lamba yanmıyor; içeride biri olabilir de olmayabilir de. Olmayabilir de.",
    yol: [["Yürü. Koşmadan", "irade", 5], ["Islık çalarak yürü", "maske", 4], ["Birine telefon aç, konuşa konuşa geç", "karizma", 4]], gitti: "Yürüdün. Bir kedi vardı; o senden korktu. Eşitlendiniz.", kaldi: "Üçüncü adımda döndün. Sokak orada; sen de buradasın. Kimse kazanmadı, kimse kaybetmedi." },
  { id: "bicak", ad: "Bıçak", ne: "parlayan bir şey", dogdu: "Yaralandığın gün doğdu.", ustune: "Kavga çıkan bir yerde durmak, mutfakta doğramak.", soru: "Tezgâhta domates, elinde bıçak. Aynı bıçak değil. Elin aynı el olduğunu iddia ediyor.",
    yol: [["Doğra. İncecik", "irade", 5], ["Yüksek sesle say", "zihin", 4], ["Bıçağı değiştir, sonra yine dene", "irade", 4]], gitti: "Salata oldu. Domatesler eşit değil; umurunda değil.", kaldi: "Domatesi elinle böldün. Tadı aynı." },
  { id: "deniz", ad: "Deniz", ne: "ayağının değmediği su", dogdu: "Suyun seni bırakmadığı gün doğdu.", ustune: "Denize girmek.", soru: "Merdivenin son basamağı suyun altında. Ayağın onu biliyor. Su da ayağını.",
    yol: [["Bırak kendini", "irade", 5], ["Merdiveni tutarak üç kulaç at", "beden", 4], ["Birinin yanında gir", "karizma", 4]], gitti: "Üç kulaç, sonra beş. Su seni taşıdı; istese bırakırdı, bırakmadı.", kaldi: "Dizine kadar girdin. Diz de bir yerdir." },
  { id: "direksiyon", ad: "Direksiyon", ne: "elindeki direksiyon", dogdu: "Kaza yaptığın gün doğdu.", ustune: "Araç sürmek.", soru: "Kontağı çevirdin, motor çalıştı. Araba hazır. Araba hep hazırdı.",
    yol: [["Bir tur at, yavaş", "irade", 5], ["Kemeri iki kere kontrol et, sonra kalk", "zihin", 4], ["Radyoyu aç, konuşarak sür", "karizma", 4]], gitti: "Bir tur attın, yerine park ettin. Yamuk. Hayatının en güzel yamuğu.", kaldi: "Kontağı kapattın. Yürüdün. Yürümek de bir taşıttır." },
  { id: "ates", ad: "Alev", ne: "ocaktaki alev", dogdu: "Mutfak tutuştuğu gün doğdu.", ustune: "Ocağın başında durmak.", soru: "Çakmağı çaktın, ocak \"puf\" dedi. Bu \"puf\"u her mutfak der. Senin mutfağın bir kere daha uzun demişti.",
    yol: [["Kısık ateşte bir yumurta kır", "irade", 5], ["Kapağı elinde tut, öyle pişir", "zihin", 4], ["Birini yanına çağır, birlikte pişirin", "karizma", 4]], gitti: "Yumurta oldu. Kapak elinde kaldı, kullanmadın. Çekmeceye geri koydun.", kaldi: "Bugün de tost. Tost makinesi de ısınıyor ama o başka." },
  { id: "elektrik", ad: "Priz", ne: "duvardaki priz", dogdu: "Çarpıldığın gün doğdu.", ustune: "Elektrikli bir şeyi kendin onarmak.", soru: "Sigortayı indirdin. İki kere indirdin. Kontrol kalemi \"yok\" diyor. Elin \"emin misin\" diyor.",
    yol: [["Kapağı aç", "irade", 5], ["Önce kalemle bir daha bak", "zihin", 4], ["Hasan Abi telefonda beklesin", "karizma", 4]], gitti: "İki vida, bir kablo. Işık yandı; bu sefer yalnızca ışık.", kaldi: "Usta geldi, dört dakikada yaptı. Dört dakikanın parasını ödedin; huzurunki dahil." },
  { id: "doktor", ad: "Beyaz koridor", ne: "o koridorun kokusu", dogdu: "Hastanede yattığın hafta doğdu.", ustune: "Hastaneye kendi ayağınla gitmek.", soru: "Sıra numaran 41, ekranda 38. Üç kişi. Üç kişide bir insan üç kere kaçabilir.",
    yol: [["Otur, bekle", "irade", 5], ["Yanındakiyle konuş", "karizma", 4], ["Duvardaki afişi ezberle", "zihin", 4]], gitti: "Sıran geldi, girdin, çıktın. Koku aynı kokuydu; sen başkaydın.", kaldi: "39'da kalktın. 40 sana baktı; o da kalkmak istiyordu." },
  { id: "kalabalik", ad: "Kalabalık", ne: "sana bakan kalabalık", dogdu: "Herkesin önünde rezil olduğun gün doğdu.", ustune: "Kalabalık bir yerde bir şey yapmak.", soru: "Meydanda on iki kişi var. On ikisi de başka yere bakıyor. Bu iyi mi kötü mü, bilmiyorsun.",
    yol: [["Ortadan yürü, selam ver", "karizma", 5], ["Bir şarkı mırıldan, duysunlar", "maske", 4], ["Düş. Bilerek. Bir daha ne olabilir", "irade", 4]], gitti: "On iki kişinin üçü baktı, biri gülümsedi. Dünya döndü.", kaldi: "Kenardan geçtin. Kenarda da bir hayat var; biraz dar." },
  { id: "yalniz", ad: "Boş ev", ne: "boş evin sesi", dogdu: "Ayrıldığınız gün doğdu.", ustune: "Bir akşamı evde tek başına geçirmek.", soru: "Anahtar kilitte. İçeriden ses gelmiyor. Gelmeyen ses gelenden yüksek.",
    yol: [["Gir, ışığı aç, çay koy", "irade", 5], ["Girerken \"ben geldim\" de", "maske", 4], ["Müziği aç, bulaşığı yıka", "zihin", 4]], gitti: "\"Hoş geldin\" dedin kendine. Kabul ettin.", kaldi: "Bir tur daha attın sokakta. Ev bekledi; evler bekler." },
];
