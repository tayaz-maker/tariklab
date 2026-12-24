// What is said when the player rings home, what a few days with them there or here are like, and what whoever lives in the flat
// says when spoken to. The small writing after each answer is that of world/kin.ts.
import type { Attr } from "../core/types.ts";
import type { Way } from "./moments.ts";

/** Rung up for no reason: one of these, and everybody is a little better for it. */
export const CALLED: Record<"anne" | "baba" | "kardes", string[]> = {
  anne: [
    "\"Tam seni düşünüyordum,\" dedi. Her aradığında seni düşünüyor oluyor; rakamlar yalan söylemez.",
    "Telefonu hoparlöre aldı. Ev halkı, iki komşu ve bir tüpçü selam söyledi.",
    "Hava durumunu verdi, sonra seninkini sordu. İkisi de parçalı bulutlu çıktı.",
    "\"Zayıfladın mı?\" Sesten belli oluyormuş.",
    "Dizinin özetini geçti. Kötü adam aslında iyiymiş, iyi adam da amcasıymış.",
    "Kapatmak on dört dakika sürdü. \"Hadi kapat.\" \"Sen kapat.\" \"Kapattım.\" Kapatmadı.",
    "\"Rüyamda gördüm seni,\" dedi. Rüyada da hırkasızmışsın.",
    "Bir tarif istedin, dört tarif aldın. Üçünün ölçüsü \"göz kararı\", biri \"sen bilirsin\".",
  ],
  baba: [
    "\"Bir şey mi lazım?\" \"Yok baba.\" \"Para?\" \"Yok.\" \"Annen burada.\" Telefon el değiştirdi.",
    "Üç cümle kurdu. İkisi lastik basıncı hakkındaydı.",
    "\"İyiyiz,\" dedi. \"Sen iyi ol.\" Kırk saniyede bütün konular kapandı.",
    "Senin oradaki nöbetçi eczaneyi sordu. \"Bilmek lazım,\" dedi. Kimin bilmesi lazım olduğunu söylemedi.",
    "Haberleri anlattı. Haberler böyle anlatıldığını bilse başka türlü olurdu.",
    "Bir süre ikiniz de televizyonun sesini dinlediniz. Aynı kanalmış. Güldünüz.",
    "\"Vidayı neyle sıktın?\" diye sordu. Hiçbir şey sıkmamıştın. Yine de içi rahat etmedi.",
  ],
  kardes: [
    "\"Efendim? Oyundayım.\" Yedi dakika tuş sesi dinledin.",
    "Fısıldayarak konuştu. Sebebi yok, öyle alışmış.",
    "Sana bir video yolladı. Yarım saat sonra aynısını baban da yolladı.",
    "\"Annem duymasın,\" diye başladı. Arkadan annen: \"Duydum.\"",
    "Yeni bir iş fikri var. Geçen haftakinden tek farkı adı.",
    "Eski bir kavganızı anlattı, sen haklı çıktın. Demek büyümüş. Ya da bir şey isteyecek.",
  ],
};

/** `if`: "ilk", "son" on the first and the last evening with the two of them, "ilk1", "son1" with one; the others in between. `who`: whose it is ("konuk":
 *  whichever of them has come alone, {konuk} in the text). */
export type Stay = { id: string; who: "anne" | "baba" | "konuk"; text: string; ways: Way[]; if?: "cekmece" | "pis" | "ilk" | "son" | "ilk1" | "son1" | "ikisi" };
const S = (id: string, who: Stay["who"], text: string, more: Partial<Stay>, ...ways: Way[]): Stay => ({ id, who, text, ways, ...more });
const at = (a: Attr, n: number): [Attr, number] => [a, n];
/** They are here for a few days. */
export const STAY: Stay[] = [
  S("yatak", "anne", "İlk gece. Bir yatak, üç kişi. Annen \"Biz yerde yatarız,\" diyor. Bunu söylerken yastığı yatağa koydu.", { if: "ilk" },
    ["Sen koltukta yat", null, "Koltuk boyundan kısa, gece ondan uzun. Sabah annen üstünü örtmüştü; üç kere.", "r6 a3 e-10"],
    ["Şişme yatak al · ₺60", null, "Sabaha havası indi. Üçünüz de aynı yükseklikte uyandınız.", "p-60 r5 a5 m3"],
    ["\"Yer iyi, bel açar\"", null, "Baban üç gün doğrulamadı. Beli açılmıştı, kapanmadı.", "r-9 a-9"]),
  S("yatak1", "konuk", "İlk gece. Bir yatak, iki kişi. {konuk} \"Ben yerde yatarım,\" diyor. Bunu yastığın kenarını düzeltirken söylüyor.", { if: "ilk1" },
    ["Sen koltukta yat", null, "Koltuk boyundan kısa, gece ondan uzun. Sabah üstün örtülüydü; üç kat.", "r7 e-10"],
    ["Şişme yatak al · ₺60", null, "Sabaha havası indi. İkiniz de aynı yükseklikte uyandınız, ikiniz de bir şey demediniz.", "p-60 r6 m3"],
    ["\"Yer iyi, bel açar\"", null, "Üç gün doğrulamadı. Beli açılmıştı, kapanmadı.", "r-9"]),
  S("dolap", "anne", "Annen mutfak dolaplarını \"yalnız sildi\". Tabaklar yukarı çıktı, tencereler aşağı indi. Sen ortada kaldın.", {},
    ["Bırak kalsın", null, "Üç gün tuzu aradın. Tuz, tuzun olması gereken yerdeymiş.", "r7 m1"],
    ["Yerlerini ezberle", at("zihin", 3), "Kapağın içine bir kroki çizdi. Ölçekli.", "r9 m3", "Çatal diye maşayı çıkardın. \"Öğrenirsin,\" dedi.", "r4 m1"],
    ["Eski hâline getir", null, "Geceleyin geri dizdin. Sabah yine onun dizdiği gibiydi. Kimse konuyu açmadı.", "r-4 e-5 m2"]),
  S("musluk", "baba", "Baban musluğu tamir ediyor. Musluk bozuk değildi. Artık bozuk.", {},
    ["Feneri tut", null, "Feneri yanlış tuttun. Sizin evde fener hiç doğru tutulmadı. Musluk düzeldi, sesi değişti.", "a9 m4 e-5"],
    ["Vanayı kapat", at("zihin", 4), "Doğru vanaydı. \"Aferin,\" dedi. Bu kelimeyi en son sekizinci sınıfta duymuştun.", "a13 m6", "Yanlış vanaydı. Apartman iki saat susuz kaldı; herkes babanla tanıştı.", "a4 i-1 m2"],
    ["\"Usta çağıralım baba\"", null, "\"Usta burada,\" dedi. Su da buradaydı. Her yerde.", "a-7 p-40"]),
  S("muzeyyen", "anne", "Annen Müzeyyen Teyze'yle tanışmış. İki saat oturmuşlar. İki saatte seni bitirmişler.", {},
    ["\"Ne anlattı?\"", null, "\"Hiç,\" dedi. Sonra tek tek saydı. Kirayı bir kere üç gün geciktirdiğin de vardı.", "r3 m-1"],
    ["İkisine çay koy", null, "Çaydanlık üç kere doldu. Kalkarken Müzeyyen Teyze annene senin yanında \"Efendi evlat,\" dedi. Sana hiç dememişti.", "r8 i2 m4"],
    ["Konuyu çocukluğuna getir", at("karizma", 4), "İkisi de senin leğendeki fotoğrafına baktı. Mahallede artık bir leğen hikâyen var.", "r9 i1 m1", "Getiremedin. Konu zaten çocukluğundu.", "r5 m-1"]),
  S("cekmece", "anne", "Annen çekmeceni düzeltirken bir şey bulmuş. Masaya koymuş, altına da dantel. \"Bu ne?\"", { if: "cekmece" },
    ["\"Arkadaşın\"", at("maske", 5), "\"Arkadaşına söyle, çekmecesi yok mu onun?\" dedi. İnanmadı; inanmış gibi yaptı. Aynı şey değil.", "r-2 m-3", "\"Hangi arkadaşın?\" Adını bulana kadar baban da geldi.", "r-10 a-10 m-6"],
    ["Doğruyu söyle", null, "Oturdu. Dantelin kenarını düzeltti, uzun uzun. \"Kendine bir şey olursa bize de olur,\" dedi.", "r-5 a-3 m-5"],
    ["\"Anne, çekmecem!\"", null, "\"Ben açmadım, açıktı,\" dedi. Bütün çekmecelerin anneler için hep açıktır.", "r-6 m-2"]),
  S("domates", "baba", "Baban pazardan döndü. On iki kilo domates. \"Ucuzdu,\" dedi. Sen bir kişisin.", {},
    ["Salça yapalım", null, "Mutfak iki gün kırmızıydı, sen de. Dolapta altı kavanoz, üstlerinde tarih ve senin adın.", "f3 r6 a6 e-12 m4"],
    ["Komşulara dağıt", null, "Dört kapı. Üçü domates aldı, biri babanı da içeri aldı; iki saat çıkmadı.", "b3 i2 a5 m2"],
    ["\"Baba ben tek kişiyim\"", null, "\"Bugün teksin,\" dedi. Bir hafta her şey domatesliydi. Çay hariç. Çay da biraz.", "f1 a1 m1"]),
  S("tavla", "baba", "Baban çay ocağına inmiş. Rıza Usta'yla tavla: üç günde yirmi iki el. İkisi de öne geçtiğini söylüyor.", {},
    ["Babanı tut", null, "Beşinci elde zar masadan düştü. Dört kişi aradı, bulan altı dedi.", "a10 m4"],
    ["\"Berabere sayalım\"", null, "İkisi de sana döndü. Tavlada berabere yoktur; o bakışı da ikisi ortak yaptı.", "a3 i1 m3"],
    ["Çayları öde", null, "Yirmi iki el, elli çay. Rıza Usta babana \"Bir daha gel,\" dedi. Bunu para için demedi. Biraz para için dedi.", "p-38 a8 i2"]),
  S("gece", "baba", "Uyku tutmamış. Baban mutfakta, karanlıkta bardak arıyor; elinde bardak var.", {},
    ["Yanına otur", null, "Yirmi dakika. Dedeni ilk defa anlattı, yarısını duvara anlattı. Sonra \"Geç oldu,\" dedi, geç olmamıştı.", "a14 m5 e-7"],
    ["Suyunu ver", null, "İçti. \"Buranın suyu sert,\" dedi. Sudan bahsetmiyordu.", "a6 m-1"],
    ["Görmemiş gibi yap", null, "Bir saat daha oturdu orada. Sen de oturdun, kapının bu yanında.", "m-3"]),
  S("toz", "anne", "Annen beyaz bir bezle kapının üstünü sildi. Bezi sana gösterdi, bir şey demedi. Bez her şeyi dedi.", { if: "pis" },
    ["Birlikte temizleyin", null, "Dört saat. Kanepenin altından bir çorap, bir vida, bir de sen yedi yaşındayken kaybolduğunu sandığın sabır çıktı.", "r11 e-14 c-70 m2"],
    ["\"Vaktim olmuyor\"", null, "\"Benim oldu,\" dedi. Sen işten dönene kadar ev parlıyordu. Vicdanın da.", "r-2 c-70 m-3"]),
  S("fotograf", "anne", "Annen senin on yaşındaki hâlini çerçeveletip getirmiş. Kulakların var. O yıllarda çok kulağın varmış.", { if: "ikisi" },
    ["Duvara as", null, "Salona astın. Gelen herkes önce kulaklara bakıyor, sonra sana. Sonra yine kulaklara.", "r10 a4 m4"],
    ["Yatak odasına koy", null, "\"Saklama,\" dedi. Saklamıyordun, uygun bir yere koyuyordun. Dolabın arkasına.", "r1 m1"]),
  S("veda1", "konuk", "Son gün. Valiz geldiğinden ağır. \"Boşluk kalmasın,\" diyor {konuk}. İçinde bir yastık var; senin.", { if: "son1" },
    ["Otogara kadar götür", null, "Otobüs kalktı. Camdan bir şey söyledi, duyulmadı. Ne dediğini ikiniz de biliyorsunuz.", "p-28 r10 e-8 m-2"],
    ["Kapıdan uğurla", null, "Merdivende üç kere geri döndü: anahtar, gözlük, sen.", "r4 m-1"],
    ["\"Biraz daha kal\"", null, "Kalmadı. Ama sorulmuştu. Valizi iki kat hafifmiş gibi indirdi.", "r11 m1"]),
  S("sus", "konuk", "Sofrada iki tabak var. {konuk} üçüncü tabağa bakıyor; üçüncü tabak yok. \"Alışkanlık,\" diyor.", { if: "ilk1" },
    ["Konuş", null, "Eski evden konuştunuz. Aynı evi anlatıyordunuz, iki ayrı ev çıktı.", "r9 m1"],
    ["Sessizce ye", null, "Yemek güzeldi. İkiniz de tuzluğu aynı anda uzattınız.", "r5"]),
  S("veda", "anne", "Son gün. Valiz geldiğinden ağır. \"Boşluk kalmasın,\" diyor annen. İçinde iki yastık var; senin.", { if: "son" },
    ["Otogara kadar götür", null, "Otobüs kalktı. Annen camdan bir şey söyledi, duyulmadı. Ne dediğini ikiniz de biliyorsunuz.", "p-28 r9 a8 e-8 m-2"],
    ["Kapıdan uğurla", null, "Merdivende üç kere geri döndü: anahtar, gözlük, sen.", "r4 a3 m-1"],
    ["\"Biraz daha kalın\"", null, "Kalmadılar. Ama sorulmuştu. Baban valizi iki kat hafifmiş gibi indirdi.", "r10 a9 m1"]),
];
/** Back from a few days there: by what kind of a house it is, or for anybody. */
export const BACK: Record<string, string[]> = {
  hep: [
    "Öğün saydın, sonra bıraktın. Kemerin bir delik geri gitti, sen beş yıl.",
    "Odan duruyordu. İçinde ütü masası, onun üstünde diploman, onun üstünde çamaşır.",
    "Üç kişi sana \"büyümüşsün\" dedi. Yaşın belli; yine de iyi geldi.",
    "Dönüşte annen otobüse bir poşet verdi. Muavin poşete ayrı bilet kesecekti.",
    "Sokağın köşesinde durup baktın: her şey küçülmüş. Kapıdan girince büyüdü.",
  ],
  memur: ["Akşam sekizde sofra, dokuzda haber, onda ışık. Tayin yok ama valizler hâlâ kapının yanında."],
  esnaf: ["İkinci gün dükkânda tezgâhın arkasındaydın. Kimse istemedi; kimse şaşırmadı da."],
  ciftci: ["Sabah altıda \"Uyanmışken bir el atıver\" dediler. Uyanmamıştın. Ellerin üç gün toprak koktu, güzel koktu."],
  isci: ["Pazar kahvaltısında herkes aynı anda uyanıktı. Bunu bir daha kimse bozmasın diye alçak sesle konuştunuz."],
  dagilmis: ["Bir gün birinde, bir gün öbüründe. İkisi de öbürünün nasıl olduğunu sormadı; ikisi de sorduğunu sandı."],
};
/** Said by whoever is in the flat, when spoken to and nothing is the matter. */
export const HERE: Record<"anne" | "baba" | "ortak" | "es", string[]> = {
  anne: ["\"Çorabın var mı?\" Bir çorap uzattı. Çorabın vardı.", "\"Bu perde böyle mi duracak?\" dedi. Durmadı.", "Bir tabak uzattı. Meyve soyulmuş. Direnmek yok.", "\"Sen işine bak,\" dedi. İşine baktın, o da işine baktı: sana.", "Camdan sokağı izliyor. Üç günde herkesin saatini öğrenmiş.", "\"Bir şey demiyorum,\" dedi. Uzun uzun demedi."],
  baba: ["Televizyonun kumandasını buldu. Kumanda artık onun.", "\"Bu kapı sıkışıyor,\" dedi. Bir haftalık işi çıktı, yüzü güldü.", "Pencerenin önünde, eller arkada. Denetim sürüyor.", "\"Bu apartmanı kaça yapmışlardır?\" diye sordu. Kendi cevapladı, kendi beğenmedi.", "\"Annen seni sordu,\" dedi. Annen yan odada.", "Gözlüğünü arıyor. Gözlük alnında. Söyleyip söylememek sana kalmış."],
  ortak: ["\"Sen mi yedin?\" dedi. Ne olduğunu söylemedi; sen de yememiş gibi bakmadın.", "\"Kapıyı kilitledin mi?\" \"Sen kilitledin sandım.\" Birbirinize baktınız.", "Yarım bir sandviçi uzattı. Yarısı ısırık.", "\"Bugün nasıldı?\" dedi. İkiniz de \"iyi\" dediniz. Doğru değildi ama nazikti.", "Anahtarını arıyor. Elinde. Şimdi sana teşekkür ediyor.", "\"Modemi kapatıp açtım,\" dedi. Bu evde herkes bir şeyi onarıyor."],
  es: [],
};
/** Asking home for money, and what they say to it. */
export const LENT = {
  olur: ["\"Ne kadar?\" demedi. \"Ne zamana?\" dedi. {p} aynı akşam yattı.", "\"Babana söyleme,\" dedi annen. Baban ertesi gün \"Yetti mi?\" diye sordu. {p}.", "Sustu, saydı, gönderdi: {p}. Açıklamaya \"harçlık\" yazmış; yaşın önemli değilmiş."],
  olmaz: ["\"Bu ay olmaz yavrum,\" dedi annen. Sesi, parası olmayan birinin sesi değildi; oğlunu düşünen birinin sesiydi.", "Baban sustu. Bu susmanın içinde bir banka defteri vardı, sayfası boştu."],
  var: "Eskisi duruyor: {p}. \"Acelesi yok,\" demişlerdi; acelesi olmayan şey ikincisidir.",
  kuskun: "Aranız limoni. İki aydır aramadığın eve para için telefon açılmıyor.",
};
/** An aunt who tells whoever has forgotten it where they come from. */
export const AUNT = "Bilinmeyen numara: teyzen. \"Sen bizi unuttun mu? Annen {anne}, baban {baba}, evimiz {yer}. {ev} çocuğusun sen. Hatırladın mı?\" Hatırladın. Zaten unutmamıştın, yalnız kimse sormamıştı.";
