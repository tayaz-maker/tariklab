// The days Warsaw keeps, for whoever is there on them: the plate for somebody who has not come, the Thursday of the doughnuts, the Monday of the water, the
// candles on the first of November, wax poured through a key, wreaths on the river. And the last night of the year for whoever is not in Daramcık on it. What
// is written small is said in world/time/days.ts. Easter and what hangs on it is reckoned in world/work/sgh.ts. It comes after the first screen.
import { dateOfDay } from "../../core/time.ts";
import { paskalya } from "../work/sgh.ts";
import type { Way } from "../work/moments.ts";
import type { Day } from "./days.ts";

const D = (id: string, title: string, text: string, more: Partial<Day>, ...ways: Way[]): Day => ({ id, title, text, ways, ...more });

/** Which of them a day is; nothing: an ordinary one. */
export function plGunu(g: number): string {
  const { y, mo, d } = dateOfDay(g), p = paskalya(y);
  if (g === p - 52) return "paczek";
  if (g === p + 1) return "dyngus";
  return TARIH[`${mo}.${d}`] ?? "";
}
const TARIH: Record<string, string> = { "12.24": "wigilia", "11.1": "mumlar", "11.11": "bagimsizlik", "11.29": "balmumu", "6.23": "celenk" };
/** When it comes up: from, to; and what it is called in the agenda. */
export const PL_SAAT: Record<string, [from: number, to: number, ad: string, not: string]> = {
  paczek: [540, 840, "Yağlı Perşembe", "bugün çörek sayılmaz, yenir"], dyngus: [570, 780, "Islak Pazartesi", "resmî tatil · su bidonu olana dikkat"], wigilia: [990, 1260, "Noel arifesi", "sofrada bir boş tabak"],
  mumlar: [960, 1200, "1 Kasım", "resmî tatil · mezarlıklarda mumlar"], bagimsizlik: [600, 840, "11 Kasım", "resmî tatil"], balmumu: [1080, 1320, "Andrzejki", "anahtar deliğinden fal"], celenk: [1140, 1350, "Wianki", "nehirde çelenkler"],
};
export const PL_GUN: Record<string, Day[]> = {
  wigilia: [
    D("w1", "Noel arifesi", "İlk yıldız çıkmadan kimse sofraya oturmuyor. Hava bulutlu; merdivende üç komşu gökyüzüne kefil arıyor. {a} seni gördü: \"Bizde fazladan bir tabak var. Her yıl var, her yıl boş.\"", {},
      ["Tabağın sahibi ol", null, "On iki çeşit yemek, hepsinden bir kaşık. Boş tabak bu yıl doldu; {a} karşısına geçip uzun uzun baktı.", "m10 a12 s2 f-60 t150"],
      ["Bir kavanoz bir şey götür, kapıda kutla", null, "Kapıda bir parça ince ekmek kırdınız, birbirinize iyi bir şey dilediniz. O sana sağlık diledi, sen ona kısa kuyruk.", "m6 a7 p-20"],
      ["Evde kal, kendi sofranı kur", null, "Sen de bir boş tabak koydun. Gece yarısı ona da teşekkür ettin.", "m3 e6"]),
    D("w2", "Noel arifesi", "Küvetten ses geliyor: üst komşu sazanı orada bekletiyormuş. Çocuklar adını Marek koymuş, yemek listesi değişti.", {},
      ["Marek için imza ver", null, "On bir imza toplandı. Akşam sofraya peynirli börek çıktı. Marek küvette iki tur attı.", "m8 n2 s2"],
      ["Bir tabağa yanaş", null, "Pancar çorbası, lahana, haşhaşlı kek. Üçüncü tabakta sana adınla seslendiler, doğru söylediler.", "m8 n2 f-55 t120 p-25"],
      ["Işıkları izlemeye çık", null, "Cadde boydan boya ışık. Eldivenin tekini kaybettin, birisi parka asmış; bu şehirde kaybolan kendi kendine bulunmayı bekler.", "m6 e-6 t60"]),
  ],
  paczek: [
    D("p1", "Yağlı Perşembe", "Fırının önündeki kuyruk iki köşe dönüyor. Bugün reçelli çörek yemeyenin yılı ters gidermiş. Kuyruktaki herkes bunu duymuş, kimse kimden duyduğunu bilmiyor.", {},
      ["Kuyruğa gir, altı tane al", null, "Kırk beş dakika. Altısından dördü yolda dağıtıldı, biri kayboldu, biri dudağında pudra şekeri olarak duruyor.", "m8 n1 f-35 p-20 t45"],
      ["Bir tane iste, kapıdan", at("karizma", 4), "\"Bir tane için kuyruk olmaz,\" dedi tezgâhtaki, eline tutuşturdu. Kuyruktan kırk kişi gördü.", "m6 f-15", "Kırk kişi aynı anda \"kuyruk\" dedi. Bir dil dersi daha.", "m-2"],
      ["Geçen yılınki hâlâ duruyor de", null, "Karnını gösterdin. Kuyruk güldü, bir adım ilerledi.", "m3 s1"]),
  ],
  dyngus: [
    D("d1", "Islak Pazartesi", "Kapıyı açtın, bir kova su seni bekliyordu; ucunda da on yaşında biri. \"Śmigus-dyngus!\" Gelenekmiş. Ayakkabın geleneği tanımıyor.", {},
      ["Sürahiyi kap, peşinden koş", at("beden", 4), "İki avlu, bir merdiven, bir süt barı. Yakaladın. Tarih seni haklı yazacak, komşular çocuğu.", "m9 n2 e-8", "O kazandı. Üstünde iki litre, içinde büyük bir saygı.", "m5 e-10 n1"],
      ["Şemsiye aç, vakur geç", null, "Üçüncü katın balkonundan geldi. Şemsiye yukarıyı düşünmemişti.", "m3 n1"],
      ["Bugün çıkma", null, "Akşama kadar camdan izledin. Postacı üç kere ıslandı, üçünde de selam verdi.", "m3 e8"]),
  ],
  mumlar: [
    D("m1", "1 Kasım", "Akşamüstü şehir tek yöne yürüyor: çiçek, kibrit, cam fener. Mezarlığın duvarının üstünden kızıl bir ışık taşıyor. Kimse yüksek sesle konuşmuyor.", {},
      ["Bir mum al, adı okunmayan bir taşa yak", null, "Rüzgâr iki kere denedi, üçüncüde vazgeçti. Yanındaki kadın başını eğdi; tanıyormuş gibi, belki de tanıyarak.", "m7 v3 p-6 t60"],
      ["Kendi ölülerini düşün, yürü", null, "Uzun yürüdün. Kimin adını andıysan, dudağından buhar çıktı.", "m5 v2 e-5"],
      ["Bu akşamı onlara bırak", null, "Pencereden baktın. Ufukta küçük, inatçı bir ışık.", "m2"]),
  ],
  bagimsizlik: [
    D("b1", "11 Kasım", "Bütün pencerelerde iki renk. Kasada tombul bir at nalı çörek satılıyor: içi haşhaş, tarihi iki yüz sayfa. {a} ikisini de anlatmaya hazır.", {},
      ["Dinle", null, "Yüz yirmi üç yıl haritada olmayan bir ülke. {a} anlattı, sen çörek yedin; ikisi de ağırdı.", "m4 a6 f-20 p-10 t40"],
      ["Kendi ülkeni anlat", at("karizma", 3), "Sıra sende. Yarım saat sonra masada iki tarih, dört çay, bir de ortak düşman vardı: haritacılar.", "m7 a8 t40", "Tarihleri karıştırdın. {a} nazikçe düzeltti, seninkini de.", "m1 a2 t30"],
      ["Çöreği paket yaptır", null, "Paketin üstünde gramı yazıyor. Vicdanın terazisi evde kalmış.", "m3 f-20 p-10"]),
  ],
  balmumu: [
    D("a1", "Andrzejki", "Bir anahtar, bir kâse soğuk su, eriyen balmumu. Mum anahtarın deliğinden suya akıyor, donan şeklin gölgesi duvara vuruyor. Gelecek o gölgeymiş. {a} sıraya seni de yazdı.", {},
      ["Dök", null, "Duvarda bir gemi belirdi. Biri \"vapur,\" dedi, biri \"terlik.\" Oy birliğiyle: vapurda bir terlik.", "m7 a5 s2 t60"],
      ["Başkalarınınkini yorumla", at("maske", 4), "\"Uzun bir yol görüyorum. Bir de kısa bir bacak.\" Herkes kendine göre bir bacak buldu. Akşamın yıldızı sendin.", "m8 n2 t60", "\"Lamba,\" dedin. Lambaydı. Gölge falan değil, düpedüz lamba.", "m3 n1 t40"],
      ["Geleceği sabah öğren", null, "Sabah öğrendin: çöp günüymüş.", "e8 m1"]),
  ],
  celenk: [
    D("c1", "Wianki", "Yılın en kısa gecesi. Vistül'ün kıyısında çiçekten çelenkler, her birinin ortasında bir mum. Suya bırakılan çelenk karşıya varırsa dilek tutuyormuş; akıntı bu işten habersiz.", {},
      ["Bir çelenk ör, bırak", null, "Seninki iki köprü gitti. Üçüncüde mumunu bir ördeğe kaptırdı, ördek de dilek sayılır.", "m9 e-5 p-12 t90"],
      ["Köprüden izle", null, "Yüzlerce küçük ışık altından geçti. Nehir bir an gökyüzü taklidi yaptı, tuttu.", "m7 t60"],
      ["Bu gece uyu", null, "En kısa gece bile seni yakalamaya yetti.", "e10"]),
  ],
};
/** The last night of the year away from Daramcık: in Turkey, and in Warsaw. */
export const YILBASI: Record<"tr" | "pl", Day[]> = {
  tr: [
    D("u1", "Yılın son akşamı", "Meydanda bir ağaç, altında bir plastik geyik, geyiğin üstünde bir çocuk. Fırının camında \"son ekmek\" yazıyor, yarın da ekmek var.", {},
      ["Meydana in, say", null, "On, dokuz… Herkes kendi saatine göre saydı; yıl on dakikada, dört ayrı seferde geldi.", "m8 s2 e-6 t120"],
      ["Bir kahveye otur, tombalaya katıl", at("karizma", 3), "\"Çinko!\" dedin, kimse inanmadı, sayıldı, inanıldı. Ödül bir paket çekirdek. Paylaşıldı.", "m8 s2 n1 p-20 t120", "Bir numara kaldı. O numara hep kalır.", "m4 s2 p-20 t120"],
      ["Erken yat", null, "Yeni yıl sensiz geldi, seni uyandırmadı.", "e14 m1"]),
  ],
  pl: [
    D("u2", "Sylwester", "Buzdolabı kapağında bir liste: patates salatası, ringa, köpüklü şarap. Aşağıdan biri zile bastı: \"Dördüncü katta parti var, buz eksik, sen de eksiksin.\"", {},
      ["Buz götür", null, "Buz yarım saatte eridi, sen iki saatte. On ikide herkes Vistül yönüne döndü, gökyüzü orada daha çok harcıyor.", "m9 n2 s2 e-8 t180"],
      ["Köprüye çık, oradan izle", null, "Köprüde yüz kişi, eksi altı derece, tek termos. Termosun sahibi yılın insanı seçildi.", "m8 e-8 t90"],
      ["Erken yat", null, "Havai fişekleri rüyana fırtına diye aldın. Kuru uyandın, yıl yeni.", "e14 m1"]),
  ],
};
/** What is told in the street that morning. */
export const PL_HABER: Record<string, string> = {
  paczek: "Fırınların önünde kuyruk var. Kimse kaç tane yediğini söylemiyor, herkesin yakası beyaz.", dyngus: "Bugün su atmak serbest. Balkon altından geçen kabul etmiş sayılır.",
  wigilia: "Dükkânlar öğlende kapandı. Çam ağacı taşıyan son kişi de metroya sığdı.", mumlar: "Tramvaylar mezarlıklara ek sefer koydu. Ellerde krizantem, ceplerde kibrit.",
  bagimsizlik: "Pencerelere bayrak asıldı. Çörek sırası, tören sırasından uzun.", balmumu: "Bakkalda mum kalmamış; anahtarı olan falcı bu akşam.", celenk: "Bu akşam nehirde çelenkler yüzecek. Ördekler hazırlıklı.",
};
function at(a: "karizma" | "beden" | "maske", d: number): [typeof a, number] {
  return [a, d];
}
