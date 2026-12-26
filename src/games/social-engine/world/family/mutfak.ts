// A kitchen and what comes out of it: twenty-four dishes, whoever knows how each of them is made, what is said when it has come out and when it has not;
// a plate that is carried to somebody's door and never comes back empty; a stove one is no longer sure of having turned off; and a pan on fire. Every
// dish is an ordinary one of the country, told in general. It comes after the first screen (core/late.ts).
import type { Way } from "../crime/nizam.ts";

export interface Tarif {
  id: string;
  ad: string;
  /** Who tells it: a neighbour, one's mother on the telephone ("anne"), a book ("kitap"), or nobody ("" known from the start). */
  kim: string;
  /** How close one has to be to be told. */
  yakin?: number;
  /** One to five. */
  zor: number;
  dk: number;
  /** Meals of groceries it takes, and how many plates come out. */
  erzak: number;
  tabak: number;
  /** Fish it takes, and what of one's own balcony makes it better. */
  balik?: number;
  saksi?: string;
  /** Months it is a dish of. */
  ay?: number[];
  tok: number;
  moral: number;
  /** How good it is for one, a plate. */
  iyi: number;
  /** What the one who knows says as they tell it. */
  sir: string;
  oldu: string;
  olmadi: string;
}
export const TARIFLER: Tarif[] = [
  { id: "makarna", ad: "Salçalı makarna", kim: "", zor: 1, dk: 18, erzak: 1, tabak: 2, tok: 44, moral: 1, iyi: 0, sir: "", oldu: "Makarna. Duvara bir tane attın, yapıştı; atalarımızdan kalma bir ölçü.", olmadi: "Makarna hamur oldu. Kaşık dik duruyor." },
  { id: "menemen", ad: "Menemen", kim: "", zor: 1, dk: 15, erzak: 1, tabak: 1, saksi: "domates", tok: 40, moral: 2, iyi: 1, sir: "", oldu: "Menemen oldu. Soğanlı mı soğansız mı sorusunu kimse sormadı; tek başınaydın, haklıydın.", olmadi: "Menemen değil bu, sahanda bir anlaşmazlık." },
  { id: "corba", ad: "Mercimek çorbası", kim: "", zor: 1, dk: 35, erzak: 1, tabak: 3, tok: 34, moral: 2, iyi: 2, sir: "", oldu: "Çorba kıvamında. Limon sıktın; limon da memnun.", olmadi: "Çorbanın dibi tuttu. Üstü çorba, altı ders." },
  { id: "kisir", ad: "Kısır", kim: "hatice", yakin: 14, zor: 2, dk: 30, erzak: 1, tabak: 4, saksi: "biber", tok: 34, moral: 3, iyi: 1, sir: "\"Bulguru haşlama, küser. Sıcak suyu dök, kapat, unut. Nar ekşisini de bakkaldan al, benden yani.\"", oldu: "Kısır tane tane. Gün yapsan yarısı seninkini konuşur, öbür yarısı da seni.", olmadi: "Bulgur küsmüş. Hatice Abla demişti." },
  { id: "pogaca", ad: "Poğaça", kim: "kadir", yakin: 18, zor: 2, dk: 55, erzak: 1, tabak: 6, tok: 26, moral: 3, iyi: 0, sir: "\"Hamura kızma, hisseder. Ben otuz yıldır kızmıyorum; bir kere kızdım, taş oldu.\"", oldu: "Altı poğaça. Dışı parlak, içi peynir; apartman boşluğu mis.", olmadi: "Poğaçalar taş gibi. Kadir Usta \"kızmışsın\" derdi." },
  { id: "dolma", ad: "Zeytinyağlı dolma", kim: "sukran", yakin: 24, zor: 4, dk: 100, erzak: 2, tabak: 8, saksi: "biber", tok: 34, moral: 5, iyi: 2, sir: "\"Parmak kadar olacak. Benim parmağım, seninki değil. Kirayı da günü gününe verirsen kuşüzümünü söylerim.\"", oldu: "Dolmalar parmak gibi. Şükran Hanım'ın parmağı gibi.", olmadi: "Dolmalar açıldı. Pirinç özgür kaldı." },
  { id: "borek", ad: "Su böreği", kim: "gulsum", yakin: 30, zor: 5, dk: 120, erzak: 2, tabak: 8, tok: 46, moral: 7, iyi: 0, sir: "\"Yufkayı haşlarsın, soğuk suya atarsın, dua edersin. Üçüncüsü tarifte yazmaz.\"", oldu: "Su böreği. Kendi kendine \"ben yaptım\" dedin, üç kere, üç ayrı tonda.", olmadi: "Su böreği, su ve börek olarak ayrıldı." },
  { id: "yahni", ad: "Papaz yahnisi", kim: "zeki", yakin: 30, zor: 4, dk: 95, erzak: 2, tabak: 4, tok: 58, moral: 6, iyi: 1, sir: "\"Sirkeyi sona saklama, ortada koy. Yarışmada ikinci oldum bununla. Birinciyi söylemem.\"", oldu: "Yahni ağır ağır oldu. Ekmek yetmedi; yahninin suçu değil.", olmadi: "Et hâlâ direniyor. Zeki Usta duymasın." },
  { id: "fasulye", ad: "Kuru fasulye", kim: "zeki", yakin: 45, zor: 4, dk: 125, erzak: 2, tabak: 6, tok: 60, moral: 5, iyi: 2, sir: "\"Akşamdan ıslatacaksın. Islatmayı unutan pilavı düşünsün.\"", oldu: "Fasulye helmelendi. Bu kelimeyi ilk kez hak ederek kullandın.", olmadi: "Fasulyeler tek tek sayılıyor. Saydın: hepsi çiğ." },
  { id: "pilaki", ad: "Balık pilaki", kim: "sami", yakin: 18, zor: 3, dk: 45, erzak: 1, balik: 2, tabak: 3, tok: 48, moral: 4, iyi: 3, sir: "\"Balığa kapak kapatma, nefes alsın. Öldü ama belli etme.\"", oldu: "Pilaki oldu. Denizden tabağa iki sokak; tadında ikisi de var.", olmadi: "Balık dağıldı. Kılçık sana kaldı." },
  { id: "hamsi", ad: "Hamsi tava", kim: "sami", yakin: 10, zor: 2, dk: 25, erzak: 1, balik: 3, tabak: 2, ay: [11, 12, 1, 2], tok: 52, moral: 5, iyi: 2, sir: "\"Mısır unu. Buğday diyeni tekneye almam.\"", oldu: "Hamsiler sıra sıra. Yerken sayan kaybeder.", olmadi: "Hamsi tavaya yapıştı; tava artık hamsili." },
  { id: "asure", ad: "Aşure", kim: "muzeyyen", yakin: 20, zor: 3, dk: 95, erzak: 2, tabak: 10, tok: 36, moral: 5, iyi: 1, sir: "\"Ne varsa koyacaksın. Komşu sayısı kadar kâse. Bir kâse de fazladan; geleni olur.\"", oldu: "Aşure. On kâse, on kapı; tarif zaten bunu ister.", olmadi: "Aşure koyuldu. Kaşığı geri istiyor." },
  { id: "tursu", ad: "Karışık turşu", kim: "hikmet", yakin: 14, zor: 2, dk: 30, erzak: 1, tabak: 6, saksi: "biber", ay: [8, 9, 10, 11], tok: 12, moral: 3, iyi: 1, sir: "\"Limon mu sirke mi diye sorma, dostluğumuz bitmesin. Sirke.\"", oldu: "Kavanoz kapandı. İki hafta bakılmayacak; bir günde yedi kere baktın.", olmadi: "Turşu yumuşadı. Hikmet Usta bir dakika saygı duruşunda." },
  { id: "nohut", ad: "Etli nohut", kim: "songul", yakin: 18, zor: 3, dk: 80, erzak: 2, tabak: 5, tok: 58, moral: 4, iyi: 2, sir: "\"Eti az koy, kemiği çok. Nohut kemiği görünce kendini et sanıyor.\"", oldu: "Nohut yumuşacık. Yanına pilav; pilavın yanına sessizlik.", olmadi: "Nohutlar tabakta sekiyor." },
  { id: "turlu", ad: "Türlü", kim: "bayram", yakin: 12, zor: 2, dk: 55, erzak: 1, tabak: 4, saksi: "domates", ay: [6, 7, 8, 9, 10], tok: 40, moral: 3, iyi: 3, sir: "\"Tezgâhta ne kaldıysa. Adı üstünde. Akşamüstü gel, yarı fiyat; o da türlünün sırrı.\"", oldu: "Türlü. Beş sebze birbirini tanıdı, anlaştı.", olmadi: "Sebzeler birbirine karıştı, kimse kendini bulamıyor." },
  { id: "karniyarik", ad: "Karnıyarık", kim: "anne", zor: 3, dk: 75, erzak: 2, tabak: 4, saksi: "domates", ay: [6, 7, 8, 9, 10], tok: 54, moral: 6, iyi: 1, sir: "\"Patlıcanı tuzlu suda beklet, acısı çıksın. Senin acın? Ye, geçer.\"", oldu: "Karnıyarık annen gibi oldu. Neredeyse. O \"neredeyse\"yi hiç kapatamayacaksın.", olmadi: "Annen telefonda \"yağı çok mu koydun\" dedi. Görmeden bildi." },
  { id: "tarhana", ad: "Tarhana çorbası", kim: "anne", zor: 2, dk: 30, erzak: 1, tabak: 3, ay: [10, 11, 12, 1, 2, 3, 4], tok: 38, moral: 5, iyi: 3, sir: "\"Akşamdan ıslat. Sabah karıştır. Karıştırırken beni ara, konuşa konuşa topak olmaz.\"", oldu: "Tarhana. İlk kaşıkta altı yaşındaydın.", olmadi: "Topak topak. Annene \"güzel oldu\" dedin." },
  { id: "helva", ad: "İrmik helvası", kim: "muzeyyen", yakin: 10, zor: 2, dk: 35, erzak: 1, tabak: 6, tok: 28, moral: 3, iyi: 0, sir: "\"Kavururken konuşma. Helva dua ister. Bilmiyorsan sus, o da olur.\"", oldu: "Helva kavruldu; koku merdivenden aşağı indi. Herkes neden yapıldığını sordu, sesini alçaltarak.", olmadi: "İrmik yandı. Kapıyı açtın, yine de kokusu iyi niyetliydi." },
  { id: "sutlac", ad: "Fırın sütlaç", kim: "feride", yakin: 16, zor: 2, dk: 50, erzak: 1, tabak: 5, tok: 24, moral: 5, iyi: 1, sir: "\"Üstü yanacak. İnsanlar yandı sanacak. Bırak sansınlar.\"", oldu: "Üstü yanık, altı süt. Tam ortasında bir kaşık izi; hemen oldu o.", olmadi: "Sütlaç pilav oldu, tatlı pilav. Bir yerde severler." },
  { id: "mucver", ad: "Mücver", kim: "sukran", yakin: 12, zor: 2, dk: 30, erzak: 1, tabak: 4, ay: [5, 6, 7, 8, 9], tok: 34, moral: 3, iyi: 1, sir: "\"Kabağın suyunu sık. Bir daha sık. Kabağın suyu biter mi? Bitmez. Sık.\"", oldu: "Mücver çıtır. Tabağa varmadan üçü gitti; ocağın başında vergi kesilir.", olmadi: "Kabak suyunu bıraktı, tavada havuz var." },
  { id: "gozleme", ad: "Ispanaklı gözleme", kim: "songul", yakin: 34, zor: 3, dk: 50, erzak: 1, tabak: 4, tok: 44, moral: 4, iyi: 2, sir: "\"Oklava dediğin bileğin uzantısı. Bileğin uzamıyorsa bardakla aç, kimseye söyleme.\"", oldu: "Gözleme oldu. Harita gibi; Songül Hanım \"Bolu burası\" der, gösterir.", olmadi: "Hamur yırtıldı. Ispanak kaçtı, iki tanesi yerde yakalandı." },
  { id: "kek", ad: "Üzümlü kek", kim: "kitap", zor: 2, dk: 55, erzak: 1, tabak: 8, tok: 24, moral: 4, iyi: 0, sir: "Kitabın 41. sayfası yağlanmış. En iyi sayfa hep yağlanmış olandır.", oldu: "Kek kabardı. Fırının camına yapışıp izledin; reklamlardan daha iyiydi.", olmadi: "Kek kabarmadı. Yassı kek diye bir şey yok, artık var." },
  { id: "pizza", ad: "Ev pizzası", kim: "kitap", zor: 3, dk: 70, erzak: 2, tabak: 4, saksi: "feslegen", tok: 50, moral: 6, iyi: -1, sir: "73. sayfa: \"Hamuru bir bezle örtün ve başka şey düşünün.\" Zor kısmı bu.", oldu: "Pizza oldu. Yuvarlak değil; hangi pizza dürüst ki?", olmadi: "Altı çiğ, üstü kömür. Ortası makul." },
  { id: "manti", ad: "Mantı", kim: "kitap", zor: 5, dk: 150, erzak: 2, tabak: 5, tok: 56, moral: 9, iyi: 1, sir: "112. sayfa. Kenarına kurşun kalemle yazılmış: \"Bir kaşığa kırk tane. Vazgeçme, Nermin.\"", oldu: "Mantı. Kaşıkta yirmi iki tane saydın. Nermin gurur duyardı.", olmadi: "Mantılar suda açıldı. Artık kıymalı makarna; adını değiştirince mesele kalmadı." },
];
/** How it has come out, in a word, from the worst up. */
export const KIVAM: [number, string][] = [[0.16, "yandı"], [0.36, "olmadı"], [0.6, "yenir"], [0.82, "güzel"], [9, "leziz"]];
/** What whoever is given a plate says at the door. `{ad}` them, `{yemek}` what it is. */
export const KAPIDA = {
  leziz: ["{ad} kapağı kaldırdı, kapattı, yeniden kaldırdı. \"Sen mi yaptın?\" Üç kere sordu.", "\"Bunun tarifini isterim\" dedi {ad}. Bir aşçıya verilen en büyük madalya budur.", "{ad} daha kapıdayken bir lokma aldı. Ev içeride bekledi."],
  guzel: ["{ad} tabağı iki eliyle aldı. \"Zahmet etmişsin.\" Etmiştin.", "\"Kokusu merdivenden belliydi\" dedi {ad}. \"Bana mı diye geçirdim içimden.\" Onaymış."],
  yenir: ["{ad} teşekkür etti. Kapı kapandı. İçeriden \"kim o?\" sesi geldi, sonra tuzluk sesi.", "\"Eline sağlık\" dedi {ad}, kapağı kaldırmadan. Kaldırınca da aynı yüzle durdu; kibar insan."],
};
/** A plate never goes home empty. What is on it when it comes back; the letters are those of world/crime/nizam.ts. */
export const GERI: [string, string][] = [
  ["{ad} tabağını geri getirdi. Üstünde altı tane zeytinyağlı sarma; ikisi yamuk, hepsi güzel.", "f1 m3"], ["Tabağın kapıda, {ad} getirmiş. İçinde bir avuç kuru üzüm, altında \"boş gelmesin\" yazan bir kâğıt.", "m3 y1"],
  ["{ad} tabağı uzattı. İçinde üç dilim kek. \"Bir dilim eksik\" dedi, \"yolda tattım.\"", "f1 m4"], ["Tabak geri geldi; içinde bir baş sarımsak, iki limon. {ad} pratik insan.", "f1 m2"], ["{ad} tabağı yıkamış, kurulamış, üstüne de bir kavanoz reçel koymuş. İncir. Büyük olay.", "f1 m5 i1"],
  ["{ad} kapıda. Tabak boş değil: bir tane çiçek. \"Yemek yapamıyorum\" dedi. \"Bunu da ben açtırmadım zaten.\"", "m4 y2"], ["Tabağın içinde bir film bileti yarısı ve dört ceviz. {ad} \"cebimde bunlar vardı\" dedi.", "m3"],
];
/** The one before: whoever has just cooked and walks out of the door may not be sure any more. */
export const OCAK = {
  text: ["Köşeyi döndün. Birden: ocağı kapattın mı? Kapattın. Elini hatırlıyorsun. Eli hatırlıyorsun da, düğmeyi hatırlamıyorsun.", "Yolun yarısında durdun. Ocak. Kapattın. Kapattın mı? Bu soru icat edildiğinden beri kimse yoluna rahat devam edememiştir."],
  ways: [
    ["Dön, bak", null, "Döndün, baktın.", "e-3 !bak"],
    ["Komşuyu ara: \"Bir koklar mısın?\"", null, "Telefonda bekledin. Koridorda terlik sesi, bir nefes, bir nefes daha.", "a1 !kokla"],
    ["Kapattın. Yürü", null, "Yürüdün. On adımda bir, omzunun üstünden baktın.", "m-1 !yuru"],
  ] as Way[],
  kapali: "Kapalıymış. Kapalı olduğunu biliyordun; şimdi bir de gördün.",
  acik: "Açıkmış. Altı kısık, tencerenin dibi kapkara, mutfak duman. Beş dakika daha geç gelsen itfaiye seninle tanışırdı.",
  komsuKapali: "\"Bir şey yok\" dedi komşu. \"Ama menemen yapmışsın.\"",
  komsuAcik: "\"Var bir koku!\" dedi komşu. Yedek anahtarla girmiş, kapatmış. \"Anahtarı iyi ki vermişsin\" dedi; vermemiştin, paspasın altından almış.",
};
/** A pan on fire. `sebep`: why; the ways are the same, and one of them is a mistake everybody makes once. */
export const YANGIN = {
  sebep: {
    yorgun: "Bir an gözün kapandı. Bir an dediğin kaç dakikaysa. Açtığında tavadaki yağ alev almıştı, yarım metre.",
    icki: "Ocağın başında sallanıyordun; havlunun ucu da sallanıyordu. Havlu önce davrandı. Tava onu izledi.",
    acik: "Kapıyı açtın, duman seni karşıladı. Ocağı açık bırakmışsın; tencere bitmiş, perde başlamış.",
    acemi: "Yağ çok kızdı. \"Kızdı\" kelimesinin nereden geldiğini o an anladın: tava alev aldı.",
  },
  ways: [
    ["Ocağı kapat, tencerenin kapağını tavanın üstüne ört", ["irade", 2], "Kapağı yandan kaydırdın. Alev bir an düşündü, sonra vazgeçti. Beş dakika kapağa baktın, kaldırmadın; doğrusu da buydu.", "m-3 !sondu", "Elin titredi, kapak yarım oturdu. İkinci denemede kapandı. Duvarda bir kuyruklu yıldız izi var artık.", "s-4 m-5 !is"],
    ["Üstüne su dök!", null, "Yağa su dökülmez. Bunu artık ömür boyu biliyorsun. Alev tavana değdi, geri indi, kaşlarını da aldı.", "s-14 m-8 !buyudu"],
    ["Islak bezi ört, ocağı kıs", ["zihin", 3], "Bezi sıktın, üstüne örttün; tısladı ve söndü. Bezin üstünde balık resmi vardı. Balık pişti.", "m-3 !sondu", "Bez ıslaktı ama az ıslaktı. Bir köşesi tutuştu; sonunda söndü, eline de bir hatıra bıraktı.", "s-7 m-5 !is"],
    ["Çık, kapıyı kapat, 110'u ara", null, "Çıktın, kapıyı kapattın, 110'u aradın, apartmanı uyandırdın. Yedi dakikada geldiler. Mutfak gitti, sen buradasın; doğru sıralama bu.", "m-6 i1 !itfaiye"],
  ] as Way[],
};
/** For whoever cooks with the voice of an evening in the ear, or with a child on a chair: things that are said while something is on the stove. */
export const TENCERE = ["Tencerenin kapağı bir şey anlatıyor; hep aynı şeyi.", "Buhar camı kapattı. Parmağınla bir kalp çizdin, sonra bir tencere.", "Karıştırırken dalmışsın. Tahta kaşık da dalmış.", "Üst kattan \"ne pişiyor?\" diye seslendiler. Bağırarak tarif verdin.", "Tuz attın. \"Göz kararı\" dedin; gözün karardı biraz."];
