// A body and what is done with it, in words: a gym in a cellar and whoever is in it, ink under the skin, a beard, a colour on ten nails, and what the
// others say of all that. Nobody is told here what to weigh or what to eat; what comes in a box without a name is always paid for. The small letters
// are those of world/crime/nizam.ts, and in sim/body/govde.ts: `g` strength, `k` wind, `!agri` sore, `!sakat` hurt. It comes after the first screen (core/late.ts).
import type { Way } from "../crime/nizam.ts";

export const SALON = {
  ad: "Değirmen Spor Salonu", alt: "Nalburun altı, on dört basamak. Her gün 07.00–23.00, pazar 10.00–18.00. Başında Pehlivan Remzi; kulakları karnabahar, kalbi değil.",
  ay: 70, gun: 9, hoca: 90,
  uye: "Remzi defteri açtı, adını yazdı. \"Aidat ayda bir, utanmak bir kere,\" dedi. \"İkisini de bugün hallettik.\"",
  hoca_: "Remzi dört ders yanında duracak. İlk düzelttiği şey nefesin oldu; nefes almayı bildiğini sanıyordun.",
};
export type ProgId = "kuvvet" | "kosu" | "esnek";
export const PROG: Record<ProgId, { ad: string; ne: string; sure: number; yor: number; is: string[]; az: string; iyi: string }> = {
  kuvvet: { ad: "Demir", ne: "Gücün artar; kolun, omzun belli olur. Ertesi gün merdiven konuşur.", sure: 60, yor: 24,
    is: ["Bar kalktı, bar indi, bar bir daha kalktı. Son tekrarda Remzi \"o say, o say\" diye bağırdı.", "Sekiz tekrar, dört set. Aynadaki de seninle beraber nefes nefese kaldı.", "Demiri bıraktın, yer hafifçe selam verdi."],
    az: "Bugün demir seni kaldırdı. Olur; her zaman aynı kişi kazanmaz.", iyi: "Remzi defterine bir şey yazdı, sana göstermedi. Gülümsüyordu." },
  kosu: { ad: "Bant ve ip", ne: "Nefesin açılır: koşarken daha geç yorulur, peşindekini daha kolay atlatırsın.", sure: 50, yor: 22,
    is: ["Bant yarım saat koştu, sen de. İkiniz de yerinizdesiniz.", "İp atladın. İp de seni atladı, üç kere.", "Son beş dakikada televizyondaki yemek programı işkenceye döndü."],
    az: "Bandın düğmesine bastın, bant seni istemedi. Yine de yürüdün; sayılır.", iyi: "Saat nabzını gösterdi, sonra yavaşça indirdi. Kalbin teşekkür etti sayılır." },
  esnek: { ad: "Esneme ve denge", ne: "Sakatlanmayı zorlaştırır, tutulan yeri açar, uykuyu derinleştirir. Kimse alkışlamaz; belin alkışlar.", sure: 45, yor: 8,
    is: ["Parmak ucuna uzandın. Parmak ucu da biraz geldi.", "Tek ayakta bir dakika. Yandaki teyze üç dakika; konuşarak.", "Sırtından bir ses çıktı. Remzi \"iyi ses o\" dedi."],
    az: "Uzandın, kaldın. Kalkman esneme sayıldı.", iyi: "Kalktığında boyun iki santim uzamıştı. Akşama geri aldı, olsun." },
};
type Sahne = { id: string; need?: string; t: string; ways: Way[] };
const S = (id: string, need: string, t: string, ...ways: Way[]): Sahne => ({ id, ...(need ? { need } : {}), t, ways });
/** What comes up between two sets. `need`: "yeni" in the first month, "guclu" when one is, "tekrar" for the box. */
export const ARADA: Sahne[] = [
  S("yirmi", "", "Yanındaki iki yana yirmişer taktı, sana baktı, bara baktı. Bir şey demedi; diyecek kadar baktı.",
    ["Otuzar tak", ["beden", 6], "Kalktı. Bir kere. Yandaki başını salladı, sonra kendi barına daha saygılı baktı.", "g1.2 r1 t1 m4", "Bar yarıda durdu, sonra senin üstünde durdu. Üç kişi kaldırdı. Üçü de kibardı.", "s-4 m-4 !agri"],
    ["Kendi ağırlığında kal", null, "Remzi uzaktan gördü, bir şey demedi, çay yolladı. Bu salonda çay madalyadır.", "m3 g0.4"],
    ["\"Kaç tekrar?\" de", null, "Beraber saydınız. Sayarken adını öğrendin: Yalçın. Yirmişer onun da son ağırlığıymış.", "a4 m3"]),
  S("ayna", "", "Biri aynada kendini çekiyor. Arkada, tam ortada, sen varsın; yüzün bir atın yüzü.",
    ["\"Beni sil\" de", null, "Sildi. Silmeden önce kendine yolladı. Sonra onu da sildi. Belki.", "m1"],
    ["Kadraja sığacak kadar yakışıklı dur", ["karizma", 4], "O fotoğraf Balkon'da dolaştı. Altındaki soru: \"Arkadaki kim?\"", "t3 m4", "Nefesini tuttun, göğsünü şişirdin, çekim bitmişti.", "m-1"],
    ["Eğil, bağcığını bağla", null, "Fotoğrafta bir sırt var. Sırtın iyi çıkmış.", "m1"]),
  S("yeni", "yeni", "Aletin üstünde bir çizim var: ok yukarı, ok aşağı, bir adam. Sen hangisisin, belli değil.",
    ["Birine sor", null, "Sorduğun da bilmiyormuş; altı aydır başka bir şey yapıyormuş. Beraber Remzi'ye gittiniz.", "a3 m2 g0.4"],
    ["Biliyormuş gibi başla", ["maske", 5], "Doğru yaptın. Tesadüf. Kimse sormadı.", "m2 g0.6", "Ters oturmuşsun. Alet itiraz etti, sesli.", "m-2 t0.6"],
    ["Uzaktan izle, öğren", null, "On dakika izledin. On dakikada iki kişi yanlış yaptı; ikisini de öğrendin.", "b1 g0.2"]),
  S("havlu", "", "Sıranı bekliyorsun. Aletin üstünde bir havlu var, sahibi yok. Yarım saattir.",
    ["Havluyu katla, otur", null, "Sahibi geldi, katlanmış havluya baktı, özür diledi. Katlamak her şeyi değiştiriyor.", "m3 i0.6"],
    ["Bekle", null, "Havlu senden uzun sürdü.", "m-1"],
    ["\"Bu havlu kaç kilo?\" diye bağır", ["karizma", 4], "Salon güldü. Havlunun sahibi de. Ağırlığı artık belli: yarım saat.", "m5 a3 t0.8", "Sessizlik oldu. Havlunun sahibi çok iri biriymiş.", "m-2"]),
  S("remzi", "", "Remzi duvardaki fotoğrafı düzeltiyor: genç, yağlı, omzunda bir adam. \"O adam ben değilim,\" dedi. \"Altındaki benim.\"",
    ["\"Sonra ne oldu?\"", null, "Anlattı. Yenildiği güreşi anlattı, yendiklerini değil. Dört set yerine bir saat geçti; hiçbiri boşa gitmedi.", "m4 y3 a2"],
    ["\"Kaldırabilir miyim?\" de, onu göster", ["beden", 7], "Kaldırdın. Otuz yıldır kimse kaldırmamış. Gözü doldu, \"indir\" dedi, sonra \"az daha\" dedi.", "m9 r1 g0.8", "Denedin. Remzi kıpırdamadı. Yer kıpırdadı sanki.", "m2 !agri"],
    ["Setine dön", null, "Döndün. Fotoğraf arkandan baktı.", "g0.4"]),
  S("acemi", "guclu", "Kapıda biri duruyor, bir ayağı içeride. Çantası yeni, etiketi üstünde. Sana bakıyor; en az korkutan senmişsin.",
    ["Yanına git, göster", null, "Bir saat gösterdin. Giderken \"yarın da gelir misiniz?\" dedi. İlk kez biri seni salon sandı.", "y3 a3 m5 i1"],
    ["Etiketi işaret et", null, "Etiketi kopardı, kızardı, güldü. İçeri girdi. Bazen bir etiket kadar yer lazım.", "m3 y1"],
    ["Kulaklığını tak", null, "Kapı kapandı. İçeride mi kaldı dışarıda mı, bakmadın.", "m-1 y-2"]),
  S("sarki", "", "Radyo ikiye bölündü: soldaki aletler arabesk, sağdaki aletler tempo istiyor. Remzi düğmeyi tutuyor, gözü sende.",
    ["Arabesk", null, "Setler ağırladı, tekrarlar derinleşti. Biri barın altında ağladı; omuz sandılar.", "m3 a2 g0.3"],
    ["Tempo", null, "Herkes hızlandı. Yavaşlayamadılar da. Remzi şalteri indirdi.", "k1 m3"],
    ["\"Haberler\"", null, "Kimse konuşmadı. En iyi antrenman buydu; öfke bedava enerji.", "g0.5 k0.5 m-2"]),
  S("su", "", "Su sebilinin önünde biri şişesini dolduruyor. Beş litrelik. Damla damla.",
    ["Bekle, sohbet et", null, "Beş litrede bir hayat hikâyesi dinledin. Kapağı kapatırken \"seni yordum\" dedi.", "a4 m1"],
    ["Musluktan iç", null, "Paslı, soğuk, senin. Sabırsızların suyu.", "m1"]),
];
/** A box with no name on it: three evenings of it, if one lets it. */
export const KUTU: Sahne[] = [
  S("kutu1", "", "Soyunma odası. Tanımadığın biri bankın üstüne etiketsiz bir kutu koydu. \"Bununla üç haftada şu olursun,\" dedi, kendini gösterdi. Gözleri sapsarıydı.",
    ["\"Remzi biliyor mu?\"", null, "Bilmiyordu. Kutu da adam da bir dakikada kayboldu. Remzi kapıya bir kilit taktı; anahtarın biri sende.", "!temiz m4 i1.5 y3"],
    ["\"Almayayım\"", null, "Omuz silkti. \"Herkes önce öyle der,\" dedi. Sen ikinci kez de öyle dedin.", "!temiz m2 y2"],
    ["Al, çantana koy", null, "Çantan bir anda ağırlaştı. Kutu hafifti.", "!kutu p-120 y-3"]),
  S("kutu2", "", "Üç hafta. Kolların büyüdü, kapıya sığman değişti. Gece uyanıyorsun; kalbin senden önce kalkmış.",
    ["Bırak, Köşe Han'a git, anlat", null, "Doktor dinledi, baktı, bir daha dinledi. \"İyi ki bugün geldin,\" dedi. Üç ay takip. Kollar küçüldü, sen küçülmedin.", "!birak m-3 s3"],
    ["\"Az kaldı\" de, sürdür", null, "Az kalmıştı. Neye, söylemedin.", "!surdur s-8 m-4"]),
  S("kutu3", "", "Remzi yanına oturdu. Yüksek sesle konuşmadı. \"Bu odada üç arkadaşımı bir kutuya koydular,\" dedi. \"Kutunun etiketi yoktu.\"",
    ["Kutuyu ona ver", null, "Aldı, çöpe atmadı; lavaboya döktü, suyu uzun uzun akıttı. \"Şimdi baştan başlarız,\" dedi. Başladınız.", "!birak m4 y5"],
    ["\"Ben kontrol ediyorum\"", null, "\"Onlar da ediyordu,\" dedi, kalktı. Üyelik defterinden adını sildi. Silerken eli titredi.", "!kov m-8 y-6 s-6"]),
];
/** Too much of it, and a joint that says so. */
export const FAZLA = { eve: "Remzi kapıda durdu: \"Bugün yok. Altı gündür buradasın. Kas burada yırtılır, evde büyür.\" Çay ısmarladı, eve yolladı.", sakat: ["Omzundan kuru bir ses geldi. Remzi buzu senden önce getirdi.", "Belin \"dur\" dedi. Bu sefer dinledin; mecburen."], bekle: "Sakatsın; {gun} gün daha demir yok. Esneme serbest." };
export const RUTBE: [number, string][] = [[0, "Yeni"], [12, "Kapıyı biliyor"], [40, "Müdavim"], [100, "Demirbaş"], [220, "Remzi'nin sağ kolu"]];
/** What a figure is called; never a number. */
export const YAPI = { ince: "ince", orta: "orta", iri: "iri", kasli: "kaslı", yorgun: "gözlerinin altı yazı yazılacak kadar mor" };

/** Twelve things that can be had under the skin: name, price, hours, what it means to whoever wears it, how it is drawn (a handful of points on 9×9). */
export type Motif = { id: string; ad: string; tl: number; saat: number; anlam: string; ciz: string };
export const MOTIF: Motif[] = [
  { id: "capa", ad: "Çapa", tl: 160, saat: 2, anlam: "Bir yerde durmayı seçtin. Ya da demir almayı unuttun.", ciz: "4,0 3,1 5,1 4,1 4,2 2,3 3,3 4,3 5,3 6,3 4,4 4,5 4,6 0,5 0,6 1,7 8,5 8,6 7,7 2,8 3,8 4,8 5,8 6,8 4,7" },
  { id: "karga", ad: "Karga", tl: 210, saat: 3, anlam: "Karga unutmaz. Sen de unutmayacaksın ki bu biraz da ceza.", ciz: "1,2 2,1 3,1 4,2 0,2 4,3 5,3 5,4 6,4 4,4 3,4 3,3 6,5 7,5 7,6 8,6 5,5 4,5 4,6 5,6 4,7 5,7 4,8 6,8" },
  { id: "kedi", ad: "Uyuyan kedi", tl: 180, saat: 2, anlam: "Uyandırma. Kolda bile.", ciz: "1,3 3,3 1,4 2,4 3,4 4,4 5,4 6,4 1,5 2,5 3,5 4,5 5,5 6,5 7,5 1,6 2,6 3,6 4,6 5,6 6,6 7,6 8,5 8,4 2,7 3,7 4,7 5,7 6,7" },
  { id: "lale", ad: "Tek lale", tl: 150, saat: 2, anlam: "Bir bahar için. Hangisi, sormadılar.", ciz: "3,0 5,0 3,1 4,1 5,1 2,1 6,1 2,2 3,2 4,2 5,2 6,2 3,3 4,3 5,3 4,4 4,5 4,6 4,7 4,8 2,5 3,6 6,4 5,5" },
  { id: "bardak", ad: "İnce belli", tl: 140, saat: 1, anlam: "Boş çizdirmediler. \"Dolu olsun,\" dedin.", ciz: "2,0 3,0 4,0 5,0 6,0 2,1 6,1 2,2 6,2 3,3 5,3 3,4 5,4 2,5 6,5 2,6 3,6 4,6 5,6 6,6 1,8 2,8 3,8 4,8 5,8 6,8 7,8" },
  { id: "balik", ad: "Balık iskeleti", tl: 170, saat: 2, anlam: "Kaptan görünce \"yazık olmuş\" dedi. Balığa mı, kola mı?", ciz: "0,3 0,4 0,5 1,3 1,5 2,4 3,4 4,4 5,4 6,4 7,4 3,2 3,3 3,5 3,6 5,2 5,3 5,5 5,6 8,2 8,6 7,3 7,5" },
  { id: "pusula", ad: "Pusula", tl: 260, saat: 4, anlam: "Kuzeyi hep aynı yerde. Bir tek o öyle.", ciz: "4,0 4,1 3,2 4,2 5,2 0,4 1,4 2,4 3,4 4,4 5,4 6,4 7,4 8,4 3,6 4,6 5,6 4,7 4,8 2,2 6,2 2,6 6,6 4,3 4,5 3,3 5,3 3,5 5,5" },
  { id: "dalga", ad: "Üç dalga", tl: 130, saat: 1, anlam: "Biri geldi, biri gitti, biri geliyor.", ciz: "0,2 1,1 2,1 3,2 4,2 5,1 6,1 7,2 8,2 0,5 1,4 2,4 3,5 4,5 5,4 6,4 7,5 8,5 0,8 1,7 2,7 3,8 4,8 5,7 6,7 7,8 8,8" },
  { id: "isim", ad: "Bir isim", tl: 190, saat: 2, anlam: "Kuzgun iki kere sordu: \"Emin misin?\" Üçüncüyü sormadı.", ciz: "0,4 1,3 2,3 2,4 1,5 2,5 3,4 4,3 4,4 5,4 6,3 6,4 6,5 7,4 8,3 0,7 1,7 2,7 3,7 4,7 5,7 6,7 7,7 8,7" },
  { id: "soz", ad: "Bir söz", tl: 220, saat: 3, anlam: "Yazıldığı gibi okunuyor. Neredeyse.", ciz: "0,2 1,2 2,2 4,2 5,2 7,2 0,4 2,4 3,4 5,4 6,4 7,4 0,6 1,6 3,6 4,6 6,6 7,6 8,6" },
  { id: "cizgi", ad: "Tek çizgi", tl: 110, saat: 1, anlam: "\"Bu ne?\" diyen çok. Bir tek sen biliyorsun, o da emin değil.", ciz: "0,5 1,4 2,3 3,3 4,4 5,5 6,5 7,4 8,3" },
  { id: "marti", ad: "Martı", tl: 160, saat: 2, anlam: "Uzaktan bir işaret, yakından bir hırsız.", ciz: "0,2 1,1 2,1 3,2 4,3 5,2 6,1 7,1 8,2 4,4 3,3 5,3 4,5" },
];
export const YER: Record<"kol" | "bilek" | "sirt" | "boyun", [string, number, string]> = {
  kol: ["Kolun üstü", 1, "Kısa kolluda görünür; ceket kapatır."], bilek: ["Bileğin içi", 0.8, "Saat kapatır. Saat yoksa herkes okur."], sirt: ["Kürek kemiği", 1.4, "Hamamda görünür, bir de sevene."], boyun: ["Boyun", 1.3, "Her yerde görünür. İş görüşmesinde de, tutanakta da."],
};
export const KUZGUN = {
  ad: "Mürekkep", alt: "Sahaf Pasajı'nın en üst katı; merdiven kokuyor: kâğıt, sonra alkol. Dövmeci Kuzgun, asıl adı Perihan. Salıdan cumartesiye 12.00–20.00. On sekizinden küçüğe kapı kapalı.",
  acik: "Kapıda bir not: \"Pazar, pazartesi iğneler uyur.\"",
  icki: "Kuzgun nefesini kokladı. \"Yarın ayık gel,\" dedi. \"Bu, ayık verilecek karar.\"",
  basla: ["İğne sinek gibi başladı, arı gibi sürdü. Kuzgun hiç konuşmadı; konuşan adamı sevmez, konuşmayan deriyi sever.", "İlk yarım saat saydın. Sonra saymayı bıraktın. Tavanda bir çatlak var, haritaya benziyor."],
  hata: ["Eve geldin, aynada okudun: \"SABIR ACIDIR\" olacaktı. \"SABIR ARICIDIR\" olmuş. Kuzgun aradı, ağlıyordu. Parayı geri verdi.", "Sözün ortasında bir harf fazla. Kimse fark etmiyor; sen her sabah fark ediyorsun."],
  bakim: "İki hafta su, güneş, hamam, ter yok. Kaşınırsa da kaşıma: \"O benim, sen misafirsin.\"",
  iltihap: "Dövmenin çevresi kızardı, sızlıyor. Denizde, hamamda ya da salonda terledin; Kuzgun \"söylemiştim\" demedi, derinin kendisi dedi.",
  iyi: "Kabuk düştü. Altından sen çıktın, bir de çizgi.",
  sil: "Köşe Han'da üç seans, her biri bir ay arayla. Işık yakıyor. Sonunda bir gölge kaldı; gölgeler silinmiyor.",
  sormali: ["\"Kimin adı?\" dedi Kuzgun.", "Hangi söz?"],
};
/** What those around one say when they see it for the first time. */
export const GORDULER = {
  anne: ["Annen gördü. Sustu. Bir bez ıslattı, sildi. Bir daha sildi. \"Çıkmıyor,\" dedi. Çıkmayacaktı.", "Annen \"kim yaptı bunu sana?\" dedi. \"Ben istedim,\" dedin. \"Onu sormadım,\" dedi. Akşam yemeğinde en sevdiğin yemek vardı; affetmedi, besledi."],
  patron: ["Şef boynuna baktı, takvime baktı. \"Yakalı bir şey giyer misin?\" dedi. Giydin. Yaz geldi.", "Müşteri boynundakini sordu. Anlattın. Şef uzaktan dinledi, bir şey demedi; not aldı."],
  sokak: ["Köşedekiler boynuna baktı, sonra yer açtı. Bir çizginin yaptığı işe bak.", "Biri kolunu gösterdi: aynı motif. Başınızı salladınız. Tanışmadınız."],
  sevgili: ["{o} parmağıyla üstünden geçti. \"Acıdı mı?\" dedi. Bir saat boyunca ilk ağrımayan andı.", "{o} güldü: \"Bunu benden önce mi yaptırdın, benden sonra mı?\" Tarihe baktınız."],
  isim: ["Ayrıldınız. Kolundaki isim ayrılmadı. Sabah tıraş olurken göz göze geldiniz."],
  cocuk: ["Mahallenin çocuğu \"yıkanınca çıkıyor mu?\" dedi. \"Hayır.\" \"Annem beni öldürür o zaman,\" dedi, kendi koluna tükenmezle bir balık çizdi. Yıkanınca çıktı."],
};

/** What grows on a chin and what is left of it: how it is called, in how many days it looks like nothing. */
export const SAKAL: { ad: string; gun: number; soz: string }[] = [
  { ad: "Sinekkaydı", gun: 3, soz: "Cemil havluyu bastırdı, geri çekildi: \"On yıl aldım.\"" },
  { ad: "Kirli", gun: 16, soz: "\"Tıraş olmamış gibi olması için iki kat uğraştım,\" dedi Cemil." },
  { ad: "Bıyık", gun: 21, soz: "Aynada bir an deden durdu. Sonra o da güldü." },
  { ad: "Top sakal", gun: 18, soz: "\"Bu, bir karar,\" dedi Cemil. Ne kararı, demedi." },
  { ad: "Tam sakal", gun: 30, soz: "Cemil fön tuttu, taradı, geri çekildi: \"Artık bir fikrin varmış gibi duruyorsun.\"" },
];
export const SAKAL_LAF = { uzadi: ["Aynaya baktın; aynadaki seni tanımadı. Sakal kendi kararını vermiş.", "Cemil kapıdan bağırdı: \"O sakal bana dava açar!\""], kirli: "Sakal bakım istiyor; fikrin varmış gibi değil, işin yokmuş gibi duruyor." };
export const TIRNAK: [string, string][] = [["Bordo", "#8a1f3a"], ["Turkuaz", "#2fb8b0"], ["Hardal", "#d8a02a"], ["Lacivert", "#22306a"], ["Pembe", "#ff6fae"], ["Siyah", "#1a1424"]];
export const TIRNAK_YER = { ad: "Pencere koltuğu", not: "Berberin pencere yanındaki küçük masası; Cemil'in yeğeni İdil. On iki gün gider.", tl: 25, soz: ["İdil on parmağın onunu da ayrı ayrı sevdi. \"Kurumadan anahtar arama,\" dedi. Kapıda anahtar aradın.", "Rengi seçmek yirmi dakika, sürmek on. Dünyanın bütün işleri böyle."], laf: ["{n} ellerine baktı. \"Yakışmış,\" dedi, sonra kendi ellerine baktı.", "{n} \"bu renk benim gençliğimde yoktu,\" dedi. \"Gençliğim de yoktu ya.\""] };
