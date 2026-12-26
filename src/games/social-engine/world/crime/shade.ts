// Money that cannot be shown, and those who do not ask: the biscuit tin, a shop that sells more than anybody has bought, Emanetçi Münir, Faizci
// Sabri, and the store under the bridge. The sums are in sim/crime/shade.ts. It comes after the first screen (core/late.ts).

export const TIN = {
  title: "Bisküvi kutusu", sub: "Mutfak dolabının üstünde, dikiş kutusu yazan teneke. İçinde dikiş yok.",
  bos: "Kutuda iki düğme, bir makara, bir de umut var.",
  not: "Nereden geldiğini söyleyemediğin para bankaya yatmaz. Haftada biraz cebine alırsın, biraz dükkândan geçer, biraz da Münir keser.",
  cep: ["Birazını cebine koydun. Bakkalda bozduran çok, soran yok.", "Küçük küçük harcandıkça para da utanmıyor.", "Cebine attın. Kutunun kapağı eskisi gibi kapanmadı; çok açılıp kapanıyor."],
  ekip: "Onlar kâğıdına bakmaz, sayısına bakar.",
  ekipte: "Haftalıklar kutudan. Çocuklar para eskiymiş dedi; para eski değil, yolu uzun.",
  gitti: "; bisküvi kutusunda",
  yeter: "Bu haftalık yeter. Bir anda zenginleşen adama mahalle bir ay bakar.",
  arama: "Arama var. Dolabın üstünü de aradılar. \"Dikişle mi uğraşıyorsun?\" dedi memur. Uğraşmıyorsun.",
};
/** How much of a week goes through the till that nobody has bought. */
export const WASH: Record<number, { label: string; not: string }> = {
  0: { label: "Hiç", not: "Kasa ne sattıysa onu söyler." },
  20: { label: "Az", not: "Biraz fazla simit. Kimse simit saymaz." },
  40: { label: "Epey", not: "Bu mahalle bu kadar çay içmez ama içiyor görünebilir." },
  70: { label: "Çok", not: "Kâğıt üstünde İstanbul'un en işlek dükkânı. Müfettişler de işlek yerleri sever." },
};
export const TAX = {
  hafta: ["Dükkân bu hafta kâğıt üstünde epey iş yaptı. Rafta toz aynı, defterde bereket.", "Bu hafta üç yüz çay satılmış görünüyor. Demlik hatırlamıyor."],
  geldi: "Vergi dairesinden iki kişi dükkâna geldi. Biri defterlere, öbürü boş masalara baktı. \"Yoğunmuşsunuz,\" dedi.",
  kucult: { label: "\"Bayram haftasıydı\"", ok: "Takvime baktı, sana baktı, not aldı. \"Hangi bayram?\" demedi. Dosya kapandı; kapının arkasında bir süre öylece durdun.", no: "\"Hangi bayram?\" dedi. Aklına gelen ilk bayram gelecek aydı." },
  ode: { label: "Kabul et, öde", said: "Ödedin. Makbuzu dükkânın duvarına astın; en azından o gerçekti." },
  ceza: "Rakamlar tutmadı. {tl} ceza; dosya bir de savcılığa gidecek.",
};
export const PAWN = {
  title: "Emanetçi Münir", sub: "Sahaf Pasajı, merdiven altı. Vitrinde otuz saat, otuzu da başka saati gösteriyor. 10:00–19:00.",
  kapali: "Kepenk inik, saatler içeride tartışıyor.",
  not: "Bırakırsın, parayı alırsın; her otuz günde yüzde sekiz. Gelip almazsan Münir üzülür, sonra vitrine koyar.",
  aldi: ["Münir eline aldı, ışığa tuttu, kulağına götürdü. \"Bu bana seni anlatıyor,\" dedi, sonra fiyat verdi.", "Fişi yazdı, altına bir de çiçek çizdi. \"Geri gelenler çiçekliyi kaybetmiyor,\" dedi."],
  verdi: ["Fişi uzattın, Münir rafa gitti, eliyle koymuş gibi buldu. Eliyle koymuştu.", "\"Gelmeyeceksin sandım,\" dedi. Bunu herkese diyor; yarısında haklı çıkıyor."],
  uzadi: "Bir çentik daha attı fişe. \"Ben beklerim,\" dedi. \"Onlar da bekler; saatler zaten durmuş.\"",
  son: "Münir'den haber: {ne} için son günün. Üç gün daha bekler; dördüncü gün vitrin ister.",
  gitti: "Münir: {ne} vitrine çıktı. Öğlene kadar bir alıcısı oldu. Kusura bakma, saat kaç oldu haberin var mı?",
  boz: { label: "Bozdur", not: "Yüzde yirmi sekizini keser, sebebini sormaz.", said: "Münir desteyi tarttı, saymadı. \"Yaş para ağır gelir,\" dedi, üstünü kuru kuru verdi." },
};
export const SHARK = {
  title: "Faizci Sabri", sub: "Arka odanın arka odası. Bir masa, bir hesap makinesi, iki sandalye; ikincisi yok, sen ayaktasın.",
  not: "Bankanın hayır dediğine evet der. Haftada yüzde on; pazartesi ister, salı üzülür, çarşamba kendisi gelir.",
  aldi: ["Parayı iki kere saydı, birinde eksik saydı, yine de imzalattı.", "\"Allah utandırmasın,\" dedi Sabri. Utandıracak kişi zaten karşındaydı."],
  hafta: ["Pazartesi. Hesap makinesi seni sordu. {tl} faiz, {hepsi} hepsi. S.", "Sağlığın iyi mi? İyi olsun. {tl} haftalık, {hepsi} toplam. S."],
  ode: "Sabri fişi yırttı, yırttığı fişi cebine koydu. Alışkanlık.",
  faiz: "Haftalık gitti. Borç yerinde duruyor; borç zaten hareket etmeyi sevmez.",
  yok: ["\"Olur,\" yazdı Sabri. Bu kadar kısa yazınca kötü.", "Cevap gelmedi. Kapının önünde iki adam bir saat ayakkabı bağcığı bağladı."],
  geldiler: "Kapı çalındı. İki kişi. Biri konuşuyor, öbürü kapının ne kadar sağlam olduğuna bakıyor.",
  aldilar: "Sabri borcunu tahsil etti: {ne}. \"Ödeşmiş olduk,\" yazdı. Ödeşmemiş gibi hissettin.",
};
export type Goods = { name: string; cost: number; not: string };
export const CRATES: Record<string, Goods> = {
  cay: { name: "Kaçak çay", cost: 55, not: "Demliği siyah eder, dilini de." },
  ayakkabi: { name: "Spor ayakkabı", cost: 95, not: "Markası bir harf farklı; o harf de küçük." },
  parfum: { name: "Vergisiz parfüm", cost: 130, not: "İlk on dakika Paris, sonrası Aksaray." },
  telefon: { name: "Yurt dışı telefon", cost: 240, not: "Dört ay çalışır. Beşinci ay fotoğraf makinesi olur." },
};
export const STORE = {
  title: "Köprü altı deposu", sub: "Köprünün Rıhtım ayağında yeşil bir kapı. Üstünde \"yüksek gerilim\" yazıyor; doğru sayılır.",
  tut: "Anahtarı Kaptan'ın yeğeni verdi. \"İçeriden kilitleme,\" dedi. Neden olduğunu sormadın, içeriden kilit de yoktu.",
  kira: "Depo: bu ayın kirası çekildi, {tl}.",
  attilar: "Depo kapısına yeni bir kilit takılmış. Anahtarı sende değil. İçeridekiler de artık sende değil.",
  ismarla: ["Kâğıda yazdın, kâğıdı yedi. Kâğıdı yemesine gerek yoktu ama gelenekmiş.", "\"Perşembe gecesi, rıhtım, on bir,\" dedi. \"Işık yakma. Yakarsan da az yak.\""],
  geldi: "Motorun ışığı üç kere yandı söndü. Kasalar rıhtımda; deniz de sen de başka tarafa bakıyorsunuz.",
  gitti: "Sabaha karşı kimse gelmeyince kasalar geldikleri gibi gittiler. Yarısı.",
  yuk: ["{n} kasa yüklendi. Üstlerinde \"elma\" yazıyor. Elma kokmuyor.", "{n} kasa. En üsttekinin kapağı esniyor; içerdeki de esniyor gibi."],
  dolu: "Bundan fazlası sığmaz.",
  indi: ["{n} kasa rafa dizildi. Depo biraz daha dar, sen biraz daha geniş.", "{n} kasa. Kapıyı kapadın; yüksek gerilim şimdi içeride."],
  toptan: "Toptancı gece geldi, saydı, yükledi, parayı masaya koydu. Adını söylemedi; sen de sormayı unuttun.",
  satildi: "Bugün çarşıya {n} kasa indi. Kimse nereden geldiğini sormadı; ucuz olan şeyin sahibi olmaz.",
  bastilar: "Depoyu basmışlar. Yeşil kapı artık mühürlü; \"yüksek gerilim\" yazısını delil torbasına koymuşlar.",
  cevrildi: "Sokağın başında ışık. Kasalar şimdi elma kokmaya başlasa iyi olurdu.",
};
