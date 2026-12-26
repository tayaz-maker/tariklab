// A cat that comes home. It chooses, one opens the door; after that there is a bowl, a box, a chair that is no longer one's own, and somebody who is
// there when the key turns. How it goes is in sim/people/pet.ts. {k} the cat, {sen} the player; ways as in world/crime/nizam.ts; letters of their own:
//   v how fond it is of one   g how it is   words of their own (!…).
// It comes after the first screen (core/late.ts).
import type { Tale, Way } from "../crime/nizam.ts";

/** It sits on the mat. Asked when the same cat has been stroked on enough days. */
export const GELDI: Tale = { id: "geldi", text: "Kapının önünde {k}. Paspasın tam ortasında oturuyor; paspas onunmuş, kapı seninmiş gibi. İki gündür aynı yerde. İçeri bakıyor, sana değil: kalorifere.", ways: [
  ["Kapıyı arala", null, "Girdi. Odaları tek tek denetledi, koltuğa oturdu, gözünü kapattı. Karar verilmiş; sana da bildirildi.", "!girdi m8"],
  ["Bir kap mama koy, kapıyı kapat", null, "Yedi. Kapıya baktı. Kapı da ona baktı. Sabah yoktu; kap yıkanmış gibi temizdi.", "m1 p-4 y1"],
  ["\"Ben bakamam\"", null, "Dinledi. Kuyruğunu topladı, merdivenden indi, sahanlıkta bir kere durdu.", "m-3"]] };
/** What it gets up to: one at a time, now and then, and every one of them has happened to somebody. */
export const HALLER: Tale[] = [
  { id: "bardak", text: "{k} masanın kenarında. Patisi bardağın yanında. Sana bakıyor. Bardağa bakıyor. Sana bakıyor.", ways: [
    ["\"Yapma\"", ["irade", 4], "Göz göze kaldınız. Patisini çekti. İkiniz de bir şey öğrendiniz; hangisi kazandı, konuşulmadı.", "m3 v2", "Yaptı. Yere bakmadı bile; sana baktı.", "p-9 m1 v1"], ["Bardağı kaldır", null, "Kaldırdın. Kalemi itti. Hedef bardak değilmiş, masaymış.", "m2"], ["Bırak itsin", null, "İtti. Düştü. İkiniz de aşağı baktınız; bir süre bilim adına sustunuz.", "p-9 m3 v3"]] },
  { id: "kus", text: "Halının ortasında bir serçe; canlı, şaşkın. {k} yanında oturuyor, göğsü kabarık. Hediye sana.", ways: [
    ["Serçeyi pencereden uçur", ["zihin", 4], "Avucunda bir kalp gibi attı, sonra pencere, sonra gökyüzü. {k} uzun baktı: nankör.", "m6 y4 v-1", "Serçe perdeye, avizeye, dolabın üstüne. Yarım saat üçünüz de uçtunuz. Sonunda pencereyi kendi buldu.", "m2 e-8"], ["{k} için bir aferin, serçe için bir pencere", null, "Önce aferin. Sonra pencere. İki taraf da onuruyla ayrıldı.", "m5 y2 v3"]] },
  { id: "beste", text: "Gece dört. {k} koridorda bir şey söylüyor. Şarkı değil, ağıt değil; bir konuşma. Konusu mama olabilir, ölüm de olabilir.", ways: [
    ["Kalk, bak", null, "Kap yarı doluydu. Yarısının boş olduğunu görmüş. Doldurdun; sustu. Demek mama.", "e-8 v3 m1"], ["Yastığı başına çek", ["irade", 4], "Sustu. Yarım saat sonra yastığın üstündeydi.", "m2 v2", "İkinci perde daha uzundu. Alt kattan süpürge sapı katıldı; üç sesli.", "e-12 m-2"]] },
  { id: "kayip", text: "{k} iki gündür yok. Kap dolu, kum temiz, koltuk boş. Boş koltuk hiç bu kadar yer kaplamamıştı.", ways: [
    ["Bütün gece ara", ["sokak", 4], "Hamamın kazan dairesinde buldun; sıcakta, altı arkadaşla. \"Burada mıydın?\" dedin. Buradaymış.", "m9 v6 e-18", "Bulamadın. Eve döndün, kapıda oturuyordu; aç, haklı, hiçbir şey anlatmadan.", "m6 v4 e-22"], ["Kedi evine ilan as, bekle", null, "Üçüncü gün geldi. Boynunda bir kurdele: birinin daha evi varmış. Kurdeleyi çıkarmadın.", "m3 v1"]] },
  { id: "misafir", text: "Misafir geldi. {k} kucak seçti: kediye alerjisi olanı. Mutlu. Misafir ağlıyor; mutluluktan değil.", ways: [
    ["Kediyi al, özür dile", null, "Aldın. Kucağından atladı, geri gitti. Üç kere. Misafir \"seçilmiş hissediyorum\" dedi, burnunu sildi.", "m3 i1"], ["\"Seni sevdi\"", ["karizma", 4], "Misafir hapşırdı, güldü, hapşırdı. \"Alerjim de onu sevdi\" dedi.", "m5 i2 v2", "Misafir erken kalktı. {k} kapıya kadar geçirdi; ev sahibi o ya.", "i-1 m-1"]] },
  { id: "tarti", text: "{k} artık merdiveni ikişer çıkmıyor. Tartı bir şey söyledi; {k} tartının üstünden bakıp başka bir şey söyledi.", ways: [
    ["Mamayı ölç, oyunu artır", ["irade", 5], "Üç hafta boyunca seni suçlayan bir çift gözle yaşadın. Sonra bir sabah dolabın üstündeydi.", "m4 g14 v-1", "İkinci gün acıklı baktı. Ölçü kabının üstüne oturdu. Ölçü o oldu.", "g-5 v3"], ["\"Kemiği iri\"", null, "\"Kemiği iri\" dedin. Nazlı telefonda sustu, uzun.", "g-8 v2 m2"]] },
  { id: "koltuk", text: "Koltuğun kolu artık bir koltuk kolu değil. İplik iplik; içinden sünger, süngerin içinden {k}.", ways: [
    ["Tırmalama direği al", null, "Direği aldın, kurdun, gösterdin. Kutusunu tırmaladı. Direk iyi duruyor, misafir soruyor.", "p-28 m2 v1"], ["Koltuğu ona ver", null, "Verdin. Resmi bir törenle. O günden beri yalnız öbür kolu tırmalıyor.", "m4 v4"]] },
  { id: "klavye", text: "İşin bitmek üzere. {k} klavyenin üstüne oturdu. Ekranda: \"ppppppppppppğğ\". Kaydedildi.", ways: [
    ["Bekle", null, "On dakika sonra kendi kalktı. \"ppppp\" kısmını sildin, \"ğğ\"yi bıraktın; hak etmiş.", "m4 v3 e4"], ["Kucağına al, tek elle çalış", ["zihin", 4], "Tek elle bitirdin. En iyi işin değil ama en sıcağı.", "m6 v4 i1", "Yanlış dosyayı, yanlış kişiye, tek elle yolladın. Kişi \"ğğ?\" diye sordu.", "m-1 i-1 v3"]] },
  { id: "pencere", text: "{k} her sabah aynı pencerede, aynı saatte. Karşı pencerede de bir kedi. Üç aydır bakışıyorlar; ikisi de önce davranmıyor.", ways: [
    ["Karşı pencereye el salla", null, "Karşı pencerenin sahibi de salladı. Kediler sizi izledi; belli ki onlar tanıştırmış.", "m6 i2 !komsu"], ["Karışma", null, "Karışmadın. Bazı şeyler camın arkasında güzeldir. {k} de öyle düşünüyor.", "m4 v2"]] },
  { id: "hasta", text: "{k} koltuğun altında. Mama duruyor, su duruyor, {k} duruyor. Çağırdın; kulağı oynadı, kendisi oynamadı.", ways: [
    ["Nazlı'yı ara", null, "Nazlı geldi, hapşırdı, baktı. \"İyi ki bekletmedin,\" dedi. İğne vurdu; {k} ona da küstü, sana da.", "p-55 g30 m3 !nazli"], ["Bir gece bekle", ["zihin", 5], "Gece üçte mama sesini duydun. Hayatında duyduğun en güzel çıtırtı.", "g10 m5 e-10", "Sabah daha kötüydü. Nazlı \"dün arasaydın\" demedi; o yüzden duydun.", "p-110 g8 m-8 !nazli"], ["\"Param yok\" de, yine de ara", null, "\"Kedinin cebi yok,\" dedi Nazlı, geldi, hapşırdı, iğneyi vurdu. Borç yazmadı; bir gün bir yere bir çay götürürsün.", "g22 m1 i-1 !nazli"]] },
  { id: "bayram", text: "Davul sesiyle birlikte {k} dolabın arkasına girdi. Dolap duvara dayalı. {k} aradaki dört santimde yaşıyor artık.", ways: [
    ["Yanına yere uzan, konuş", null, "Yarım saat dolaba doğru konuştun. Önce bıyık çıktı, sonra karar, sonra {k}.", "m5 v6 e-4"], ["Dolabı çek", ["beden", 5], "Çektin. {k}, toz, bir çorap, bir kalem, geçen yılki anahtar. Hepsi sağ.", "m4 v2", "Dolap çekildi, belin de. {k} çıktı, belin çıkmadı.", "s-4 v1"]] },
  { id: "yas", text: "{k} bugün pencereye çıkmadı; sandalyeye çıktı, oradan baktı. Bıyığının biri beyazlamış. Ne zaman, ikiniz de fark etmemişsiniz.", ways: [
    ["Pencerenin önüne bir basamak koy", null, "Ayakkabı kutusundan bir basamak. Çıktı, baktı, seni gördü. Üçü de iyiydi.", "m5 v6 y3"], ["Sırtını okşa", null, "Okşadın. Mırıltısı eskisi gibi; biraz daha uzun sürüyor sadece.", "m4 v5"]] },
];
/** Somebody has to look after it while one is away: what is said when one comes back. */
export const DONDU = { iyi: "Müzeyyen Teyze anahtarı geri verdi. \"Seni sormadı,\" dedi. {k} arkasından çıktı, ayağına dolandı. Sormuş.", kustu: "{k} seni gördü, duvara döndü. Akşama kadar duvarı izledi. Gece ayağının ucuna yattı; barış, ama yazılı değil.", kaldi: "Müzeyyen Teyze: \"Alıştı burada,\" dedi, bakmadan. {k} onun penceresinden sana baktı. El salladın. O bir kere göz kırptı; kediler için bu uzun bir mektuptur." };
/** The last evening. Said gently; nobody has done anything wrong. */
export const VEDA: Tale = { id: "veda", text: "{k} on beş yaşında. Bugün kucağına kendi çıkamadı; sen aldın. Nazlı geldi, baktı, çantasını açmadı. \"Ağrısı yok,\" dedi. \"Yanında ol, yeter.\" Pencerede akşam oluyor.", ways: [
  ["Kal", null, "Kaldın. Bir ara mırladı, bir ara sen konuştun, bir ara ikiniz de sustunuz. Sabah Müzeyyen Teyze geldi; hiçbir şey sormadan sana sarıldı.", "m-9 y8 !veda"],
  ["Müzeyyen Teyze'yi çağır, birlikte kalın", null, "Üçünüz pencerenin önünde. Müzeyyen Teyze ilk adını anlattı: sokaktayken ne derlermiş. Bilmiyordun. O ad da güzelmiş.", "m-7 y8 !veda !muzeyyen"]] };
export const VEDA_SONRA = "Kabı kaldırmadın. Bir hafta sonra yıkadın, dolaba koydun; en arkaya değil.";
/** At the vet's: Nazlı Hanım has a word for each. */
export const NAZLI: Record<"asi" | "bakim" | "iyi", string[]> = {
  asi: ["\"Aferin sana,\" dedi Nazlı. Sana mı, {k} için mi, belli olmadı. {k} bir yıl küs.", "İğne iki saniye sürdü, {k} bunu bir roman yapacak."],
  bakim: ["Tırnak, kulak, diş. Nazlı üç kere hapşırdı, {k} üç kere baktı.", "\"Dişi çok temiz,\" dedi Nazlı. {k} göstermek istemişti zaten."],
  iyi: ["\"Bir şeyi yok,\" dedi Nazlı. \"Dikkat çekmek istemiş.\" Çekmiş.", "\"Turp gibi,\" dedi Nazlı. {k} benzetmeyi sevmedi."],
};
/** Said of it when one comes home of an evening; by how fond it is. */
export const KAPI = { az: ["{k} başını kaldırdı, seni gördü, indirdi."], orta: ["{k} kapıya geldi. Tesadüfmüş gibi yaptı.", "Anahtarı duymuş. Kuyruk havada; soru işareti gibi."], cok: ["{k} kapının arkasındaydı. Kaç saattir, paspas biliyor.", "Ayağına dolandı, sekiz çizdi. Sekiz, sonsuzun ayaktaki hâli."] };
/** What a cat brings and takes, for the page. */
export const MAMA: [string, string, number, number][] = [["ucuz", "Kuru mama, büyük paket", 9, 0.6], ["iyi", "Nazlı'nın dediği mama", 19, 1], ["ciger", "Kasaptan ciğer, cuma", 7, 0.9]];
export const OYUN = ["İpin ucunu gösterdin, ipin ucu gitti. On dakika sonra ipin öbür ucu da.", "Kâğıt top. Üç kere getirdi, dördüncüde \"sıra sende\" dedi; yüzüyle.", "Perdenin arkasından çıktı. Görünmüyordu; kuyruğu hariç, gövdesi hariç."];
export const WAYS_OF = (t: Tale): Way[] => t.ways;
