// The dogs of the street, each with a number in its ear, and what it is to have one at home: somebody who has to be walked, who guards what need not be
// guarded, who knows one's step on the stairs. How it goes is in sim/people/kopek.ts. {k} the dog, {kedi} the cat, {sen} the player; ways as in world/crime/nizam.ts;
// letters of their own:   v how fond it is of one   g how it is   words of their own (!…). It comes after the first screen (core/late.ts).
import type { Tale } from "../crime/nizam.ts";

/** Who they are: [id, name, coat, where they lie of a morning]. */
export const KOPEKLER: [string, string, number, number, number][] = [["tarcin", "Tarçın", 0, 22.5, 14.5], ["komur", "Kömür", 1, 58.5, 13.5], ["boncuk", "Boncuk", 2, 97.5, 13.5]];
export const KUPE: Record<string, string> = { tarcin: "0417", komur: "1123", boncuk: "2020" };
/** Asked when the same one has been fed on enough days: it has followed one home. */
export const KAPIDA: Tale = { id: "kapida", text: "Kapının önünde {k}. Merdiveni çıkmamış; ilk basamakta oturuyor, davet bekler gibi. Kulağındaki küpede bir numara var. Kuyruğu yere bir kere vurdu.", ways: [
  ["\"Gel bakalım\"", null, "Girmeden önce ayaklarını paspasa sildi. Yemin edebilirsin; kimse inanmayacak.", "!girdi m9 y3"],
  ["Kapının önüne eski battaniyeyi ser", null, "Battaniyeyi üç kere çevirdi, yattı. O geceden beri apartmana sessizce giren olmadı; postacı dahil.", "!bekci m4 y3 i1"],
  ["\"Evde yer yok oğlum\"", null, "Anladı. Anlamasa daha kolaydı. Köşeyi dönerken bir kere baktı.", "m-4"]] };
export const HALLER_K: Tale[] = [
  { id: "havlama", text: "Kapının altından bir not: \"Köpeğiniz 14.10 ile 14.55 arasında havladı. Dakikaları tuttum.\" {k} notu kokladı, yazanı tanıdı.", ways: [
    ["Kurabiye al, üst kata çık", ["karizma", 4], "Kapı açıldı, önce kurabiyeye bakıldı, sonra {k} için bir \"cık\" geldi. \"Kırk beş değil, kırktı,\" dedi. Barış imzalandı.", "p-12 i2 m3 !komsu", "Kurabiye alındı, kapı kapandı. İçeriden bir ses: \"Kırk beşti.\"", "p-12 m-1"],
    ["Radyoyu açık bırak", null, "Arkası yarın. {k} artık 14.10'da havlamıyor; yalnız finalde uluyor.", "m3 v2"],
    ["Notu cevapla: \"Ben de sizi tuttum\"", null, "Not savaşı bir hafta sürdü. Kâğıdın bitti, haklılığın bitmedi.", "m2 i-2"]] },
  { id: "incik", text: "Kasabın camında bir kâğıt: \"1 adet kuzu incik. Alan: köpek. Borç.\" {k} yanında, kâğıda bakıyor; imzalayacak gibi.", ways: [
    ["Öde, özür dile", null, "Ödedin. Kasap \"bu dükkânda alınan en mahcup para\" dedi, kemiği de sardı.", "p-24 i2 v2"],
    ["\"Onun gibi çok köpek var\"", ["maske", 5], "Kasap baktı. {k} tavana baktı. Kâğıt yırtıldı.", "m3 y-1 v1", "Tam o sırada {k} yalandı.", "p-24 i-2 m-1"]] },
  { id: "korkan", text: "Kaldırımda Feride Teyze durdu, elektrik direğine tutundu. Küçükken biri kovalamış. {k} de durdu. İkisi de ötekinin adım atmasını bekliyor.", ways: [
    ["Tasmayı kısalt, karşıya geç", null, "Geçtiniz. Feride Teyze direği bıraktı, uzaktan başını eğdi. Direk de rahatladı.", "y2 m2 !feride"],
    ["\"Isırmaz\"", ["karizma", 5], "\"Ağzı var ama,\" dedi. Sonra iki parmağıyla sırtına dokundu: \"Yumuşakmış hınzır.\" Altmış yıl sonra.", "m7 y4 !feride !feride", "\"Hepsi öyle der,\" dedi. Haklıydı; hepsi öyle diyor.", "m-1"]] },
  { id: "kacti", text: "Maç bitti, bütün mahalle havaya bir şey attı. Kapı aralıktı. Tasma askıda, {k} yok.", ways: [
    ["Bütün gece ara", ["sokak", 4], "Kangele'de, ters çevrilmiş bir kayığın altındaydı. Sen de altına girdin. Gürültü bitene kadar iki kişilikti.", "m9 v8 e-20", "Sabaha karşı eli boş döndün. Paspasta oturuyordu; \"neredeydin?\" der gibi.", "m6 v5 e-24"],
    ["Ozan'a haber ver", null, "Ozan adını meydanda bir şarkıya koydu. İkinci nakaratta bir havlama geldi; tempoda.", "m6 v3 !ozan"]] },
  { id: "yatak", text: "Yatağın tam ortasında {k}. Sen kenardasın; kenarın da kenarında. Saat yedi, ikiniz de uyanıksınız, biriniz rol yapıyor.", ways: [
    ["İt", ["beden", 4], "On santim kıpırdadı. Zafer bazen on santimdir.", "m3 e4 v-1", "İttikçe uzadı. Köpek uzayan bir hayvandır.", "m3 v2"],
    ["Kalkın, sahile inin", null, "Sahil boştu. O koştu, sen kovaladın; dışarıdan bakan kimin kimi gezdirdiğini anlamadı.", "s2 m5 v4 e-9"]] },
  { id: "hasta", text: "{k} su içmiyor. Burnu sıcak. Çöpten bir şey yemiş; sen sormadın, o söylemedi, ikiniz de biliyorsunuz.", ways: [
    ["Nazlı'yı çağır", null, "Nazlı geldi, serum taktı, bekledi. Çıkan şey yarım bir çoraptı. Senin.", "p-85 g30 m3 !nazli"],
    ["Bir gece bekle", ["zihin", 5], "Sabaha karşı kalktı, suyunu içti, çorabı getirdi. Eksik olanı.", "g12 m5 e-10", "Sabah ayağa kalkmadı. Nazlı \"dün arasaydın\" dedi; başka bir şey demedi, gerek de yoktu.", "p-160 g10 m-5 y-3"]] },
  { id: "cuzdan", text: "{k} ağzında bir şeyle geldi, ayağının dibine bıraktı, oturdu. Bir cüzdan. Islak ama dolu.", ways: [
    ["Sahibini bul", null, "Kimlikteki adam kapıyı açtı, cüzdana baktı, diş izine baktı. {k} bir dilim sucuk aldı, sen bir çay.", "y5 i2 m4"],
    ["Parayı al, kalanı posta kutusuna at", null, "Aldın. {k} seni bir süre izledi. Köpekler hesap bilmez; bakmayı bilir.", "p90 y-5 v-2"]] },
  { id: "ikisi", text: "Evde iki hükümet var. {kedi} dolabın üstünde, {k} dolabın önünde. Ateşkes hattı halının kenarı. Görüşmeler mamadan mamaya.", ways: [
    ["Kapları ayır, sırayla sev", null, "Defter tuttun: kim kaç dakika. Üçüncü hafta ikisini aynı minderde buldun. Seni görünce ayrıldılar; resmî görüş değişmedi.", "m7 v3 e-3 !kedi"],
    ["Kendi aralarında halletsinler", ["irade", 4], "Gece bir patırtı, sonra bir sessizlik. Sabah {k} minderde, {kedi} onun üstünde. Maddeler açıklanmadı.", "m8 v2 !kedi", "Patırtı bitti; vazo da. {k} burnunda bir çizikle duruyor, {kedi} hiçbir şey görmemiş.", "p-18 m-1 v-1"]] },
  { id: "basamak", text: "{k} merdivende durdu. İki basamak çıktı, sana baktı. Bacakları bir şey hatırlamış; ikinizden önce.", ways: [
    ["Kucağına al", ["beden", 4], "Otuz kilo, üç kat. Sahanlıkta dinlendiniz; o da dinlendi, taşınmak yorucu.", "m6 v6 e-12", "İkinci katta oturdunuz. Komşular sırayla geçti, sırayla sevdi. Kötü bir yer değildi.", "m5 v5 e-14 !komsu"],
    ["Yürüyüşü kısalt, molayı uzat", null, "Artık iki bank arasında geziyorsunuz. Dünya iki bankın arasına sığıyormuş.", "m4 v5 y3"]] },
];
/** The last evening. Nobody has done anything wrong. */
export const KVEDA: Tale = { id: "kveda", text: "{k} on üç yaşında. Bugün tasmasını kendi getirdi, kapıya kadar. Kapıdan ötesine bacakları yetmedi. Nazlı geldi, yanına, yere oturdu. \"Ağrısı yok,\" dedi. \"Sokağı görsün, yeter.\"", ways: [
  ["Pencerenin önüne taşı, yanında kal", null, "Sokağı seyrettiniz. Simitçi geçti; {k} kulağını kaldırdı, selamını verdi. Sabah Ozan kapıdaydı, bu sefer çalgısız.", "m-9 y8 !kveda !ozan"],
  ["Ozan'ı çağır", null, "Ozan o şarkıyı alçak sesle çaldı; içinde adı geçeni. Kuyruk iki kere vurdu, tempoda. Sonra şarkı bitti.", "m-7 y8 !kveda !ozan"]] };
export const KVEDA_SONRA = "Tasmayı askıdan indirmedin. Üstüne ceketini astın; ikisi de duruyor.";
/** Who had it while one was away. */
export const OZANDA = { iyi: "Ozan tasmayı geri verdi. {k} önce sana, sonra Ozan'a, sonra yine sana koştu; mesafe kısa, mutluluk uzun.", kaldi: "Ozan: \"Meydana alıştı,\" dedi. {k} sana geldi, kokladı, kuyruğunu salladı; sonra Ozan'ın yanına oturdu." };
export const KMAMA: [string, string, number, number, number][] = [["ucuz", "Kuru mama, on beş kilo", 55, 0.6, 25], ["iyi", "Nazlı'nın dediği mama", 110, 1, 25], ["kemik", "Kasaptan kemik", 6, 0.85, 3]];
export const KNAZLI: Record<"asi" | "bakim", string[]> = {
  asi: ["{k} iğneyi görmedi; Nazlı'nın cebindeki bisküviyi gördü. Her yıl aynı numara, her yıl aynı köpek.", "\"Aferin oğluma,\" dedi Nazlı. {k} sana baktı: \"Sen bana hiç öyle demiyorsun.\""],
  bakim: ["Yıkandı, kurulandı, silkelendi. Şimdi yıkanan sensin.", "Tırnak, kulak, diş. {k} bittiğinde tokalaştı; masadan inmek için iyi bir yol."],
};
/** Said when it is stroked, fed, taken out, brought back; and at the door of an evening, by how fond it is. */
export const SEV = ["{k} yan yattı, dört ayağı havada. Kaldırım bir süre ona ait.", "{k} başını dizine dayadı. Ağır bir baş; içinde çok şey yok, hepsi iyi.", "Kuyruğu bir çay bardağını devirdi. Bardak boştu; kuyruk da haklıydı."];
export const BESLE = ["{k} üç saniyede yedi, dördüncüde seni yeniden tanıdı. Şimdi peşinde.", "Yedi, kaldırımı da yaladı. Artık birlikte yürüyorsunuz; ona danışılmadı, sana da.", "Kulağındaki küpe sallandı. {k} yanına geçti: \"Nereye?\""];
export const CEP = "{k} cebini kokladı. Cebinde mama yok; bakkalda var.";
export const TASMA = ["Tasmayı aldın. {k} kapıda; sen ayakkabını ararken o iki kere çıkıp geldi.", "\"Gez\" dedin. Kelimenin tamamını bekleyen olmadı."];
export const DONUS = ["{k} eve senden önce girdi. {dk} dakika, dokuz ağaç, bir martı; tutanak tamam.", "Döndünüz. {k} suyunu içti, yerin yarısını da içirdi."];
export const KAPI_K = { az: ["{k} kapıda. Kuyruğu henüz karar vermemiş."], orta: ["{k} kapıda; terliğin de. İkisini de o bulmuş."], cok: ["{k} ayak sesini merdivende tanımış. Kapı açılmadan dans başlamış; alt kat avizeden biliyor."] };
export const EVDE_KALDI = "{k} seni beklemedi; eve dönmüş, kapıyı komşu açmış.";
/** At the door in the night; in a dark street; under a stove; and at somebody else's window. */
export const BEKCI = "Gece kapıda bir tıkırtı, bir havlama, sonra koşan ayak sesleri. {k} paspasın üstünde, göğsü kabarık.";
export const YANINDA = "Kapüşonlu biri önüne çıktı. Yanındakine baktı; {k} de ona baktı. Kapüşonlu saatini kurdu, yoluna gitti.";
export const SOBA = "Gece {k} yüzünü yaladı, kapıya koştu, geri geldi, yine yaladı. Başın ağrıyordu. Pencereyi açtın, sobaya baktın: baca çekmiyor. Seni uyandıran koku değil, oydu.";
export const PENCERE = { hav: "Köşede {k} havladı. Karşıda bir perde kıpırdadı.", kuyruk: "Köşede {k} seni tanıdı; havlamadı, kuyruğunu salladı. Suç ortağı sayılmaz, seyirci." };
/** What it says at night to somebody it does not know. */
export const HAV = ["Hav!", "Hav hav!", "Hrrr…", "Vuf."];
