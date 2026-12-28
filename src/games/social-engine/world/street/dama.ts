// "Dama": a yellow car with a chequered line along it, called from the telephone. Eight people drive one; each has a number plate, a temper and three
// things to say on the way. In a district that is eight hundred paces long every ride is a short one, and the whole trade has an opinion about that.
// What the two quarrel over, or do not, are tales in the shape of world/crime/nizam.ts. And four chequered mopeds that Rasim leaves about and hires out by
// the minute. How it goes is in sim/street/dama.ts. It comes after the first screen (core/late.ts).
// The fares are those of the city's own tariff: the shortest ride 8,75 from January 2017, 10 from 7 September 2017, 13 from 28 August 2019
// (İTEO, by way of TRT Haber 7.9.2017 and NTV 27.8.2019); from there on it goes with all the other prices.
import type { Look } from "../../core/types.ts";
import type { Tale } from "../crime/nizam.ts";

/** What the shortest ride costs from which day on (days since 18 April 2017). */
export const TARIFE: [day: number, short: number][] = [[0, 8.75], [142, 10], [862, 13]];

const LADY = 1 << 20;
export type Sofor = { id: string; ad: string; plaka: string; look: Look; /** On the way: longer pauses, a radio, a school book. */ gel: string; yol: string[]; son: string };
export const SOFORLER: Sofor[] = [
  { id: "rahmi", ad: "Rahmi Abi", plaka: "34 DMA 14", look: { skin: 2, hair: 4, style: 1, top: 6, bottom: 1, build: 2, extra: 1 }, gel: "Kornayı iki kere çaldı: biri sana, biri alışkanlıktan.",
    yol: ["\"Kırk yıldır bu direksiyondayım,\" dedi. \"Otuz dokuzu kırmızıda geçti.\"", "\"Eskiden burası dutluktu,\" dedi. Deniz tarafını gösteriyordu.", "\"Oğlan mühendis oldu,\" dedi. \"Arabadan yine ben anlıyorum.\""], son: "\"Hayırlı işler,\" dedi. Hangi iş olduğunu sormadı, yine de dedi." },
  { id: "selami", ad: "Selami", plaka: "34 DMA 27", look: { skin: 3, hair: 0, style: 5, top: 2, bottom: 0, build: 1, extra: 2 }, gel: "Durdu, camı indirmedi. Kapıyı sen açtın.",
    yol: ["\"Uzun mu gidiyoruz?\" dedi. Beraberce mahalleye baktınız. Uzun değildi.", "Üç tümsekte üç kere iç çekti. Dördüncüde sen de çektin.", "Radyoyu açtı, haberi duydu, radyoyu kapattı. Araba biraz daha hızlandı."], son: "\"Kapıyı yavaş,\" dedi. Yavaş kapattın. \"O kadar da değil,\" dedi." },
  { id: "nurten", ad: "Nurten Hanım", plaka: "34 DMA 33", look: { skin: 1, hair: 2, style: 3, top: 11, bottom: 1, build: 1, extra: LADY }, gel: "Beş dakika dedi, beş dakikada geldi. Durakta buna hâlâ alışamadılar.",
    yol: ["\"Kemer,\" dedi. Taktın. Araba o zaman yürüdü.", "Torpido gözünde lavanta, aynada bir çocuk patiği. \"Kızınki,\" dedi. \"Otuz iki yaşında.\"", "Yol verdi, verdiği adam şaşırıp o da yol verdi. Bir süre kimse geçmedi."], son: "\"Merdivene dikkat,\" dedi. Merdiveni sana o gösterdi; altı yıldır oradaymış." },
  { id: "kerim", ad: "Kerim", plaka: "34 DMA 41", look: { skin: 1, hair: 1, style: 2, top: 9, bottom: 0, build: 0, extra: 0 }, gel: "Yan koltukta Borçlar Hukuku, arka koltukta battaniye. Sana yer açtı.",
    yol: ["Kırmızıda bir sayfa çevirdi. Yeşil yandı; paragraf bitmemişti, bekledi.", "\"Sözleşme iki tarafı da bağlar,\" dedi. \"Kemer gibi.\" Kemeri taktın.", "\"Sınav pazartesi,\" dedi. \"Hangi pazartesi olduğunu söylemiyorlar.\""], son: "\"Gerekçeli makbuz ister misin?\" dedi. Şakaydı. Kesti yine de." },
  { id: "durali", ad: "Durali", plaka: "34 DMA 58", look: { skin: 2, hair: 5, style: 1, top: 7, bottom: 1, build: 1, extra: 4 }, gel: "Durağa değil, tam önüne durdu. \"Durmak da bir varıştır,\" dedi.",
    yol: ["\"Yol dediğin, iki durak arası sabır,\" dedi. Yol dört dakikaydı.", "\"Hedef mi önemli, yol mu?\" diye sordu. Sayaç bu soruyu seninle birlikte düşündü.", "Uzun süre sustu. \"İşte bu,\" dedi sonra. Neyin bu olduğunu sormadın."], son: "\"Vardık,\" dedi. \"Gördün mü, o da oluyormuş.\"" },
  { id: "fikret", ad: "Fikret", plaka: "34 DMA 61", look: { skin: 2, hair: 1, style: 0, top: 3, bottom: 0, build: 2, extra: 0 }, gel: "Aynada iki takımın atkısı var: biri kendinin, biri kayınbabasının.",
    yol: ["\"Ofsayt mıydı?\" dedi. Hangi maç olduğunu söylemedi; bilmen gerekiyormuş.", "Doksan artı ikide yediği golü üç kere anlattı. Üçünde de girdi.", "Bir araba yol vermedi. \"Sarı kart,\" dedi, eliyle de gösterdi."], son: "Parayı aldı, \"üç puan üç puandır,\" dedi." },
  { id: "bahtiyar", ad: "Bahtiyar", plaka: "34 DMA 72", look: { skin: 1, hair: 3, style: 4, top: 12, bottom: 1, build: 1, extra: 0 }, gel: "Önünden geçti, durdu, geri geldi. Telefon \"hedefe ulaştınız\" deyip duruyordu.",
    yol: ["Telefon \"sola dönün\" dedi. Solda deniz vardı. Bahtiyar bir an ciddiye aldı.", "Mahallede doğmuş; yine de haritayı açmış. \"O daha iyi biliyor,\" dedi. İkisi de Çarşı'yı bulamadı.", "\"Rota yeniden hesaplanıyor,\" dedi telefon. \"Hayatım bu,\" dedi Bahtiyar."], son: "Telefon \"hedefinize vardınız\" dedi. İkiniz de ona teşekkür ettiniz." },
  { id: "cihan", ad: "Cihan", plaka: "34 DMA 90", look: { skin: 3, hair: 1, style: 6, top: 4, bottom: 0, build: 0, extra: 1 }, gel: "Önce bas geldi, sonra araba. Selvili'deki kediler ikisini de tanıyor.",
    yol: ["\"Bu şarkıda hızlanmıyorum, söz,\" dedi. Şarkı bitti, yavaşladı.", "Nakarata sen de girdin. Aynada göz göze geldiniz; ikiniz de bunu konuşmadınız.", "Tümseği ritme denk getirdi. İlk seferde olmamış, dedi; üç yıldır çalışıyormuş."], son: "Sen inince sesi açtı. Yarım sokak boyunca hâlâ yolcuydun." },
];

/** Those who drive one in Warsaw: a white car with a yellow and a red band, and the city's number on the door. In a cab `who` counts them from PL on. */
export const PL = 100;
export const SOFORLER_PL: Sofor[] = [
  { id: "zdzichu", ad: "Pan Zdzichu", plaka: "WA 27M4", look: { skin: 0, hair: 4, style: 1, top: 6, bottom: 1, build: 2, extra: 1 }, gel: "Kornaya basmadı, saatine baktı. İki dakika erkendi; o iki dakikayı sana yazmadı.",
    yol: ["\"Bu köprü eskiden yoktu,\" dedi. Köprüde değildiniz. Köprüyü yine de anlattı.", "\"Metro iyi de,\" dedi, \"metroda kim konuşacak seninle?\" Yol boyunca o konuştu.", "Radyoda bir polka çaldı. İkiniz de sevmediniz, ikiniz de kapatmadınız."], son: "\"Do widzenia,\" dedi. Paranın üstünü üç kere saydı, üçü de aynı çıktı." },
  { id: "bozena", ad: "Pani Bożena", plaka: "WA 61K8", look: { skin: 0, hair: 2, style: 3, top: 11, bottom: 1, build: 1, extra: LADY }, gel: "Tam kapının önünde durdu, su birikintisinin öte yanında. Onu da düşünmüş.",
    yol: ["\"Şemsiye arkada,\" dedi. Arkada dört şemsiye vardı; hiçbiri onun değildi.", "Kırmızıda termosunu açtı. Araba bir anda zencefil koktu, trafik biraz iyileşti.", "\"Yirmi iki yıl anaokulunda çalıştım,\" dedi. Önünüze kıran adama bakışından belliydi."], son: "\"Şapkanı tak,\" dedi. Şapkan yoktu. Arkadaki kutudan birini uzattı, geri aldı: \"Bu Marek'inmiş.\"" },
  { id: "olek", ad: "Olek", plaka: "WA 90P3", look: { skin: 1, hair: 1, style: 2, top: 9, bottom: 0, build: 0, extra: 0 }, gel: "Yan koltukta bir çello, emniyet kemeri takılı. Sana arkayı gösterdi.",
    yol: ["\"Gündüz konservatuvar, gece bu,\" dedi. \"İkisinde de sayaç var.\"", "Kasislerde yavaşladı. Senin için değil, çello için; ama sen de yararlandın.", "Bir ara direksiyonda parmaklarıyla bir şey çaldı. Sağa sinyal, ölçünün içindeydi."], son: "\"Perşembe konser var,\" dedi. Bilet uzattı. Üstünde \"şoför indirimi\" yazıyordu." },
  { id: "rysiek", ad: "Rysiek", plaka: "WA 08T6", look: { skin: 0, hair: 5, style: 0, top: 3, bottom: 0, build: 2, extra: 4 }, gel: "Aynada bir atkı, camda bir atkı, boynunda bir atkı. Üçü de aynı takım.",
    yol: ["\"Bu yıl olacak,\" dedi. Neyin olacağını sormadın; atkılar anlatıyordu.", "Önünüzdeki tramvayı geçmedi. \"Tramvay geçilmez,\" dedi. \"Tramvaya yer verilir.\"", "Bir çukura girdiniz. \"Bu eski dostum,\" dedi. Çukurun adı Wiesiek'miş."], son: "Parayı aldı, \"berabere,\" dedi. İkiniz de ne oynadığınızı bilmiyordunuz." },
];
/** What can come up: before the ride, on the way, or with a hand on the purse. `when` says which of them, `need` what must be so (sim/street/dama.ts). */
export type Yolluk = Tale & { when: "once" | "yolda" | "son" };
const T = (when: Yolluk["when"], id: string, need: string, text: string, ...ways: Tale["ways"]): Yolluk => ({ when, id, ...(need ? { need } : {}), text, ways });
export const YOLLUK: Yolluk[] = [
  T("once", "kisa", "", "{ad} adresi duydu, el frenine baktı. \"Kısa mesafe,\" dedi. Cümle değildi, teşhisti.",
    ["Beş lira fazlasını söyle", null, "El freni kendiliğinden indi. Yol aynı uzunluktaydı, daha neşeliydi.", "p-5 !yildiz"],
    ["\"Plakayı yazıyorum\"", ["sokak", 4], "\"Şakaydı,\" dedi. Bütün yol şakaya devam etti; konuşmadan.", "i1", "\"Yaz,\" dedi, kalemi de uzattı. Kalem iyi yazıyordu; araba gitti.", "m-3 !indir"],
    ["Eyvallah de, in", null, "Kapıyı açtın, kapattın. İkiniz de bir şey kazanmadınız ama o daha çok kazanmadı.", "m-1 !indir"]),
  T("yolda", "cuzdan", "", "Arka koltukta, minderin arasında bir cüzdan. İçinde üç yüz lira, vesikalık bir çocuk, bir de market fişi: iki ekmek, bir süt.",
    ["{ada} ver", null, "Kimliğe baktı, aynaya baktı. \"Bugün iki kişi rahat uyuyacak,\" dedi. Üçtü: sen de uyudun.", "y4 m4 !yildiz"],
    ["Karakola bırak", null, "Masadaki memur parayı saydı, seni saydı. İkisi de tam çıktı.", "y4 i2 e-4 h3"],
    ["Cebine koy", null, "Fiş avucunda kaldı: iki ekmek, bir süt. Üç yüz lirayı saydın, fişi daha çok okudun.", "p300 y-7 m-4 !gordu"]),
  T("yolda", "dolan", "", "Telefon \"sağ\" diyor, {ad} \"sol\" diyor; ikisi de emin. Sayacın kendi fikri var, o düz gitmek istiyor.",
    ["\"Sağdan\"", ["zihin", 3], "Sağdan gittiniz. {ad} bir şey demedi; bu mahallede bu bir ödüldür.", "m2 !yildiz", "Sağda pazar kurulmuş. Domateslerle birlikte beklediniz.", "m-2 e-2"],
    ["Bir şey deme", null, "Rıhtımı gördün, çarşıyı gördün, rıhtımı bir daha gördün. Güzel rıhtım.", "p-4 m1"]),
  T("yolda", "uyku", "gece", "{ad} üç kere esnedi. Üçüncüsünde gözü biraz geç açıldı. On altı saattir direksiyondaymış; \"son yolcu\" dediği dördüncü sensin.",
    ["\"Çek kenara, çay benden\"", null, "Bir çay, iki simit, on dakika. \"Herkes sür diyor,\" dedi. \"Dur diyen olmuyor.\"", "p-3 m4 y3 !yildiz"],
    ["Eve kadar konuştur", ["karizma", 3], "Kızının diş telinden girdin, kaynanadan çıktın. Uyumadı. Sen de uyuyamadın bir süre.", "m2 e-2", "Cevap gecikti. Kaldırımın taşı gecikmedi.", "s-4 m-4 !carpti"],
    ["\"Ben burada ineyim\"", null, "\"İyi ettin,\" dedi, koltuğu yatırdı. Lambanın altında bir horultuyla vedalaştınız.", "y1 !indir"]),
  T("yolda", "mac", "", "\"Penaltı mıydı?\" dedi {ad}. Hangi maç olduğunu söylemedi. Işık kırmızıydı ve süresi belli değildi.",
    ["\"Penaltıydı\"", ["karizma", 3], "\"Eyvallah,\" dedi. Yeşil yandı. Bence hakem de duydu.", "m2 !yildiz", "Aynadan uzun uzun baktı. Kalan yolu iki yabancı olarak gittiniz.", "m-1 !eksi"],
    ["\"Değildi\"", ["karizma", 4], "\"Değildi tabii!\" dedi, direksiyona vurdu. Korna çaldı; üç kişi balkona çıktı.", "m3 !yildiz", "\"Sen de mi,\" dedi. Bu cümlenin öncesi vardı, sana anlatmadı.", "m-2 !eksi"],
    ["\"Ben daha çok basketçiyim\"", null, "\"O da zor,\" dedi. Yolun kalanını birbirinize saygı duyarak gittiniz.", "m1"]),
  T("yolda", "konvoy", "gunduz", "Önünüzde bir gelin arabası, arkanızda on iki araba. Korna çalmayan bir siz varsınız; {ad} bunu içine sindiremiyor.",
    ["\"Çal!\"", null, "Üç sokak boyunca akrabaydınız. Pencereden bir zarf uzattılar: içinde beş lira, bir de badem şekeri.", "p5 m5 h-3"],
    ["Ara sokaktan kaç", null, "Ara sokakta öbür düğünün konvoyu vardı. Orada davul da vardı.", "m2 e-3"]),
  T("son", "kart", "nakitsiz", "\"Kart geçiyor mu?\" dedin. {ad} güldü, sonra gülmeyi bıraktı. \"Cihaz var da,\" dedi, \"küsüz.\"",
    ["ATM'de durun", null, "Sayaç ATM'nin önünde de yürüdü. ATM iki soru sordu, sayaç hiç sormadı.", "!banka e-1"],
    ["\"Numaranı yolla, atayım\"", ["karizma", 2], "Yolladı. Hesabın adı \"Taksi Asıl Hesap\". Öbürünü merak ettin.", "!banka !yildiz", "\"Internet çekmiyor,\" dedi. Çekiyordu. Telefonunu ona uzattın, birlikte attınız.", "!banka m-1"]),
  T("son", "aranan", "aranan", "{ad} aynadan sana baktı, radyoya baktı, yine sana baktı. \"Birini arıyorlarmış,\" dedi. \"Tarif ettiler. Uzun uzun ettiler.\"",
    ["\"Bana herkesi benzetirler\"", ["maske", 4], "\"Doğru,\" dedi. \"Bana da benzetirler.\" Kimseye benzemiyordu.", "m1", "Seni bıraktı. Köşeyi dönerken telefonu kulağındaydı.", "H9 !gordu"],
    ["Yüz lira bırak", null, "\"Ben kimseyi görmedim,\" dedi. Parayı da görmedi; parayı görmeden cebine koydu.", "p-100 r1 y-2"],
    ["Olduğun yerde in", null, "Kapıyı açık bıraktın. Arkandan o kapattı, yavaşça.", "H3 m-2"]),
];
/** The same in Warsaw. */
export const YOLLUK_PL: Yolluk[] = [
  T("once", "pl.kopek", "", "Ön koltukta bir köpek oturuyor. Kalkmaya niyeti yok. {ad}: \"O da çalışıyor.\"",
    ["Arkaya geç", null, "Köpek yol boyunca aynadan sana baktı. İnerken patisini uzattı; sayaçtan sonraki en dürüst selamdı.", "m4 !yildiz"],
    ["\"Alerjim var\"", ["karizma", 3], "Köpeği arkaya aldı, seni öne. Yerler değişti, bakışlar değişmedi.", "m1", "\"Onun da sana var,\" dedi. Bir sonraki arabayı bekledin.", "m-2 !indir"]),
  T("yolda", "pl.eldiven", "", "Koltuğun kenarında tek bir eldiven. Yün, kırmızı, içinde bir tramvay kartı.",
    ["{ada} uzat", null, "Torpido gözünü açtı. İçeride on dokuz eldiven vardı, on dokuzu da tek. \"Yirmi oldu,\" dedi, sesi titredi.", "y3 m5 !yildiz"],
    ["Kartın sahibini ara", ["zihin", 3], "Kartın üstünden numarayı buldun. Karşıdaki ses önce ağladı, sonra öteki elini sordu.", "y5 m4", "Kart 2009'dan kalmaymış. Eldiven hâlâ sıcaktı.", "m1"]),
  T("yolda", "pl.radyo", "", "Radyoda bir dinleyici soruyor: pierogi kızartılır mı, haşlanır mı? {ad} sesi açtı. Aynadan sana bakıyor.",
    ["\"Haşlanır\"", ["karizma", 3], "\"İnsan evladı,\" dedi. Kırmızı ışık bile sizi bekletmeden döndü.", "m3 !yildiz", "Sustu. Anneannesi kızartırmış. Bunu üç sokak sonra söyledi.", "m-2 !eksi"],
    ["\"Önce haşlanır, ertesi gün kızartılır\"", null, "Arabayı kenara çekti. \"Bunu yazacağım,\" dedi. Yazdı.", "m4 !yildiz"]),
  T("yolda", "pl.kontrol", "gece", "Yolda bir üfleme kontrolü. {ad} camı indirdi, üfledi; memur cihaza baktı, sonra sana: \"Siz de ister misiniz?\"",
    ["Üfle", null, "Cihaz sıfır yazdı ya da yazmadı; memur sadece \"iyi geceler\" dedi. Yolcuya ceza yokmuş, merak varmış.", "m2"],
    ["\"Ben almayayım\"", null, "\"Doğru cevap,\" dedi memur. Sınav olduğunu bilmiyordun.", "m1"]),
  T("son", "pl.kart", "nakitsiz", "\"Kart?\" dedin. {ad} terminali çıkardı, camdan dışarı uzattı, gökyüzüne doğru tuttu. \"Burada çekiyor,\" dedi. Çekti.",
    ["Kartı uzat", null, "Yeşil yandı. İkiniz de şaşırmamış gibi yaptınız.", "!banka m1 !yildiz"],
    ["\"Bankamatikte duralım\"", null, "Durdunuz. Bankamatik dört dilde özür diledi, sonra parayı verdi.", "!banka e-1"]),
];
/** Said when nobody is on that tale and it is only a ride. */
export const DAMA = {
  slogan: "Sarı, kareli, beş dakikaya orada. (Beş dakika bir temennidir.)",
  sloganPl: "Beyaz, sarı kırmızı kuşaklı, beş dakikaya orada. (Beş dakika burada da bir temennidir.)",
  yokPl: ["Yakınında araç yok. Haritada altı tane görünüyor; altısı da vardiya değiştiriyor.", "Kimse kalmamış. Yağmurda bütün şehir aynı anda aynı arabayı çağırıyor."],
  geliyorPl: ["{ad} geliyor, {plaka}. {n} dakika, ışıklar izin verirse.", "{plaka}, {ad}. {n} dakikaya orada; yalnız önündeki tramvayı geçmiyor."],
  yok: ["Yakınında araç yok. Haritada altı tane görünüyor; altısı da çay içiyor.", "Durakta kimse kalmamış. Yağmur bir taksiciyi iki şeye dönüştürür: zengin ya da görünmez."],
  geliyor: ["{ad} yola çıktı, {plaka}. {n} dakika.", "{plaka}, {ad}. {n} dakikaya orada; dükkânların önünden geliyor, hepsine selam veriyor."],
  gitti: "{ad} altı dakika bekledi, iki kere kornaya bastı, gitti. Yıldızın bir eksildi.",
  vazgec: "Vazgeçtin. {ad} \"anladım\" yazdı; anlamadığı belliydi.",
  bin: "Bindin. Sayaç senden önce oturmuş.",
};
/** The chequered mopeds. */
export const KARELI = {
  ad: "Kareli moped", acilis: 2, dakika: 0.6, ceza: 15,
  al: ["Anahtar selenin altında, kask gidonda. Rasim'e \"aldım\" yazdın; \"gördüm\" yazdı.", "Bastın, titredi, çalıştı. Üstünde \"lütfen yokuşta teşvik ediniz\" yazıyor."],
  birak: ["Kilidi kapattın. {n} dakika, {tl}. Rasim bir başparmak yolladı.", "Bıraktın. {n} dakika sürmüşsün, {tl}. Moped bunu daha uzun hatırlayacak."],
  unuttun: "Rasim mopedi yolda bulmuş, kilitlemiş, fotoğrafını yollamış. {n} dakika, {tl}. Fotoğrafta moped biraz kırgın.",
  uzak: "Burası yol değil. Mopedi yol kenarına bırak.",
};
