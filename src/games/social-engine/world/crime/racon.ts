// What is brought to the table in a quarter where the street settles its own affairs (sim/crime/racon.ts). Small things, mostly: a chair on the pavement,
// a pigeon that likes the other roof better. Nobody learns how anything is done from this; what one learns is what it costs.
import type { Attr, Look } from "../../core/types.ts";

/** The other side: the first is the quarter's own corner (areas/kose.ts). `taban`: how tense it is there on an ordinary day, out of a hundred. */
export type Rakip = { tayfa: string; reis: string; yer: string; taban: number };
export const RAKIP: Record<string, Rakip> = {
  karagumruk: { tayfa: "Saray Altı", reis: "Kasketli Sırrı", yer: "alttaki kahve", taban: 45 },
  gaziosmanpasa: { tayfa: "Son Durak", reis: "Akordeon Bahri", yer: "üstteki kahve", taban: 52 },
  ulus: { tayfa: "Kantarcılar", reis: "Dirhem Şaban", yer: "hanın kahvesi", taban: 24 },
  mamak: { tayfa: "Kırk Basamak", reis: "Soba Cevat", yer: "istasyonun kahvesi", taban: 28 },
  karabaglar: { tayfa: "Talaşlılar", reis: "Rende Osman", yer: "sanayinin kahvesi", taban: 26 },
  praga: { tayfa: "Alt Avlu", reis: "Uzun Maniek", yer: "kemerin altı", taban: 30 },
  // at home it is the two crews of the street (turf.ts), over a table in the coffee house instead of a corner
  daramcik: { tayfa: "Bulutlar", reis: "Bulut Ferdi", yer: "Selvili köşesi", taban: 34 },
};
/** The other side of that table, since Daramcık has no corner of the kind the others have. */
export const DARAMCIK_TARAF: { tayfa: string; reis: string; yer: string; kuvvet: number; look: [Look, Look] } = {
  tayfa: "Ketenciler", reis: "Keten Necmi", yer: "arka masa", kuvvet: 6,
  look: [{ skin: 2, hair: 0, style: 1, top: 13, bottom: 1, build: 2, extra: 2 }, { skin: 3, hair: 1, style: 0, top: 4, bottom: 5, build: 1, extra: 0 }],
};

/** The three ways to settle a thing: with one's head, with a glass of tea, with the flat of one's hand. */
export const YOL: { id: string; ad: string; zar: [Attr, number]; olmaz: string[] }[] = [
  { id: "akil", ad: "Haklıyı bul, söyle", zar: ["zihin", 5], olmaz: [
    "Uzun uzun anlattın. Bitirdiğinde ikisi de haklıydı, sen de yorgun.",
    "Haklıyı buldun ama yanlış masada söyledin. Haklı olan evdeymiş.",
    "Hesabı peçeteye yazdın. Peçeteyle burnunu sildiler.",
  ] },
  { id: "cay", ad: "Çay söyle, tatlıya bağla", zar: ["karizma", 5], olmaz: [
    "Çaylar geldi, içildi, bir daha geldi. Mesele de masada oturuyor, o da bir çay istedi.",
    "Fıkra anlattın. Biri güldü. Gülen, haksız olandı; işler karıştı.",
    "“Boş verin be,” dedin. Boş vermediler, boş bardağı sana verdiler.",
  ] },
  { id: "masa", ad: "Masaya vur, kes at", zar: ["sokak", 5], olmaz: [
    "Masaya vurdun, bardak devrildi. Çay senin üstüne geldi. Racon da.",
    "Sesin yükseldi, sonra tizleşti. Arkadan biri “Üşütmüş,” dedi.",
    "“Son sözüm bu,” dedin. Kahveci “İlki neydi?” diye sordu.",
  ] },
];
export type Mesele = { id: string; soz: string; olur: [string, string, string] };
export const MESELE: Mesele[] = [
  { id: "sandalye", soz: "Kasapla berber aynı kaldırıma birer sandalye koymuş. Sandalyeler üç gündür kaldırımda, ikisi ayakta.", olur: [
    "Kaldırımı ölçtün, ortasından bir karo saydın. Karonun biri çatlaktı, ikisi de çatlağı istemedi. Bitti.",
    "Sandalyeleri kahveye taşıttın. Kasapla berber şimdi burada oturuyor, yan yana.",
    "“Sandalye oturmak içindir,” dedin, birine oturdun. Üç gün sonra ikisi de oturdu.",
  ] },
  { id: "guvercin", soz: "Taklacı bir güvercin karşı dama konmuş, dönmemiş. Karşıdaki “Kuş beni seçti,” diyor. Öbürü “Kuş seçemez,” diyor.", olur: [
    "Kuşu iki damın ortasında bıraktınız. Üç takla attı, kahvenin damına kondu. Şimdi kahvenin.",
    "İkisini aynı dama çıkardın. Kuş geldi, ikisinin de başına kondu, sırayla.",
    "“Kuş yüzünden adam küstürmeyin,” dedin. Kuş da duydu, akşama dönmüş.",
  ] },
  { id: "dolap", soz: "Nişan atılmış. Bilezik geri isteniyor, tamam. Buzdolabı da isteniyor. Buzdolabının içi dolu.", olur: [
    "Buzdolabı gidiyor, içi kalıyor dedin. Kız tarafı düşündü. İçinde dolma varmış, razı oldular.",
    "İki anneyi yan yana oturttun. Yarım saat sonra buzdolabı değil tarif alışverişi yapıyorlardı.",
    "“Dolap kimin mutfağındaysa onundur.” Mutfaktakini kimse kaldıramamış zaten.",
  ] },
  { id: "gol", soz: "Halı sahada top çizgiyi geçti mi geçmedi mi. Maç iki hafta önceydi. Skor hâlâ açık.", olur: [
    "Çizgiyi görmeye gittiniz. Çizgi yok, silinmiş. Gol sayılmadı, çizgi de.",
    "Maçı yeniden oynattın. Yine tartışmalı bir gol oldu ama bu kez hepsi gülüyordu.",
    "“Goldü,” dedin. Kaleci derin bir nefes aldı: “Ben de biliyordum.”",
  ] },
  { id: "hakiki", soz: "İki tostçu karşılıklı. İkisi de tabelaya “Hakiki” yazmış. Üçüncüsü “En Hakiki” yazdırmaya gitmiş.", olur: [
    "İkisinin de tostunu yedin. “Hakikisi bu,” deyip ikisinin arasını gösterdin. Oraya bir masa koydular.",
    "Tabelaları değiştirttin. Biri şimdi “Hakiki”, öbürü “Sahiden Hakiki”. İkisi de kazandığını sanıyor.",
    "“Hakiki olan bağırmaz,” dedin. İkisi de ampulünü kıstı.",
  ] },
  { id: "saz", soz: "Babadan bir saz kalmış, iki kardeş var. Biri çalamıyor. Öbürü çaldıkça ağlıyor.", olur: [
    "Saz çalamayanda dursun, ağlayan ona öğretsin dedin. İlk ders üç mendil sürmüş.",
    "Sazı kahvenin duvarına astırdın. İkisi de her akşam geliyor, babaları da gelmiş sayılıyor.",
    "“Bölün o zaman,” dedin, eline aldın. İkisi birden “Dur!” dedi. İlk defa aynı şeyi söylediler.",
  ] },
  { id: "damla", soz: "Yukarıdakinin saksısından damlayan su, aşağıdakinin çorbasına düşüyor. Çorba soğuyor, komşuluk da.", olur: [
    "Sofrayı bir metre içeri aldırdın. Adam yıllardır balkonda yemek yediği için üşüyormuş zaten.",
    "Yukarıdaki kadın çorbayı tattı. “Tuzu az,” dedi. Şimdi üstten tarif veriyor.",
    "“Çiçek içeri, çorba içeri,” dedin. Balkon boş kaldı, ikisi oraya çıkıp konuşuyor.",
  ] },
  { id: "tas", soz: "Okeyde bir taş eksik. Dört kişi birbirine bakıyor. Beşinci kişi bir şey çiğniyor.", olur: [
    "Taşları saydırdın. Eksik olan sarı dörtlüymüş. Beşinci kişi leblebi çiğniyormuş, sarı dörtlü cebindeymiş.",
    "Herkese çay söyledin. Biri şeker diye taşı bardağa attı. Bulundu.",
    "“Cepler masaya,” dedin. Üç taş, iki anahtar, bir de başkasının gözlüğü çıktı.",
  ] },
  { id: "horoz", soz: "Birinin horozu, öbürünün gece vardiyası. Horoz tam adam yatınca başlıyor.", olur: [
    "Kümesin penceresine perde taktırdın. Horoz da vardiyaya uydu, öğleyin ötüyor.",
    "Horozun sahibi sabahları adama kahvaltı götürüyor. Adam kalkıyor mecbur, horoz da haklı çıkıyor.",
    "Horoza baktın, horoz sana. Kimse ne olduğunu anlamadı ama o sustu.",
  ] },
  { id: "arsa", soz: "Boş arsaya bir araba bırakılmış. Tekerleri yok, sahibi çok. Üç kişi “Benim,” diyor.", olur: [
    "“Üç yıllık vergisi varmış,” dedin. Üçü de arabayı ilk defa görüyormuş.",
    "Arabanın içine sedir koydurdun. Şimdi üçünün de, yağmurlu günlerde özellikle.",
    "“Akşama kalkmamışsa benim,” dedin. Akşama kalkmıştı. Tekersiz nasıl, soran olmadı.",
  ] },
  { id: "ses", soz: "Düğünde sesi sonuna kadar açmışlar. Yandaki evde imtihana çalışan varmış. İmtihan dün, düğün bitmemiş.", olur: [
    "Kitabı açtın, düğün sahibine bir soru sordun. Bilemedi. Sesi kendi eliyle kıstı.",
    "Çocuğu düğüne, düğünü mahallenin öbür ucuna taşıdın. İkisi de iyi geçmiş.",
    "Fişi çektin. Herkes sustu, davulcu fişsizdi, devam etti. Sonra o da anladı.",
  ] },
  { id: "peder", soz: "Berber adamın bıyığını yanlış kesmiş. Adam bıyığını değil itibarını istiyor.", olur: [
    "Öbür yanını da kestirdin. Denk geldi. İtibar bıyıkta değilmiş, denkteymiş.",
    "Berber bir ay bedava tıraş verdi. Adam her gün gidiyor, bıyık uzayamıyor.",
    "“Bıyık gelir, laf kalır,” dedin. Adam lafı aldı, bıyığı bekliyor.",
  ] },
];

/** Word that one side sends the other. */
export const HABER: string[] = [
  "“Pazarın üst başı bizim. Selam da söyle.”",
  "“Duvara yazdığı yazıda bir harf eksik. Tamamlasın.”",
  "“Yeğeni bizim çırağa bakmış. Bakmış olarak kalsın.”",
  "“Dün gece kapımızın önünde bir çift ayakkabı duruyordu. Kimin olduğunu biliyoruz. Kırk üç numara.”",
  "“Aynı berbere gidiyoruz. Ya günü değişsin ya modeli.”",
  "“Düğünde bizim masaya pasta gelmedi. Bunu unutmadık.”",
  "“Onun köpeği bizim köşede uyuyor. Köpeğe lafımız yok.”",
  "“Bayramda elini sıktım, elim hâlâ sıkılıyor.”",
];
export const HABER_YOL: Record<"aynen" | "yumusak" | "sert", { ad: string; soz: string[] }> = {
  aynen: { ad: "Aynen söyle", soz: [
    "Kelimesi kelimesine söyledin. Bir an sessizlik oldu. “Sesi böyle miydi?” diye sordu. Öyleydi.",
    "Söyledin, çıktın. Elçiye zeval yokmuş. Kapıya kadar gözleri sırtındaydı yine de.",
    "“Başka?” dedi. Başka yoktu. Olsa da söylemezdin.",
  ] },
  yumusak: { ad: "Yolda yumuşat", soz: [
    "Lafın köşelerini yolda törpüledin. Adam dinledi, başını salladı. “Bunu o söylememiştir,” dedi. “Olsun.”",
    "“Selamı var,” dedin, gerisini yuttun. Yutulan laf midende bir süre oturdu.",
    "Söylerken gülümsedin. O da gülümsedi. Laf ikinizin arasında kayboldu, iyi oldu.",
  ] },
  sert: { ad: "Üstüne bir şey kat", soz: [
    "Ağzından bir kelime fazla çıktı. O kelime odada döndü, kapıyı çarpıp çıktı.",
    "Anlattın, biraz da oynadın. Seyirci tuttu, oyun tuttu, ortalık tutuştu.",
    "“Aynen böyle mi dedi?” “Aynen.” Değildi. İkiniz de bildiniz.",
  ] },
};

/** Whoever owes, and what is found at their door. `var`: whether they have it. */
export type Borclu = { ad: string; tl: number; soz: string; var: boolean };
export const BORCLU: Borclu[] = [
  { ad: "Terzi Necla", tl: 420, var: false, soz: "Dikiş makinesinin yeri boş. Masada makinenin izi var, izin üstünde bir dilim ekmek." },
  { ad: "Balıkçı Hamza", tl: 380, var: true, soz: "Seni görünce tezgâhın altına eğildi. Tezgâhın altı yok, bacakları görünüyor." },
  { ad: "Lastikçi Doğan", tl: 610, var: true, soz: "“Bu hafta işler kesat,” dedi. Arkasında yeni bir motosiklet, üstünde kurdelesi." },
  { ad: "Seyyar Ramazan", tl: 240, var: false, soz: "Arabanın yarısı satılmamış. Yağmur yağmış, kâğıt külahlar birbirine yapışmış." },
  { ad: "Kuruyemişçi Selahattin", tl: 520, var: true, soz: "Avucuna bir avuç fıstık koydu. “Buyur ye, konuşuruz.” Fıstık tuzlu, laf uzun." },
  { ad: "Bakkal Müberra", tl: 460, var: false, soz: "Veresiye defterini açtı, sana çevirdi. Ona borcu olan kırk kişi var. Ona soran bir tek sen." },
  { ad: "Oto yıkamacı Fuat", tl: 350, var: true, soz: "Kovayı yere koydu, köpük ayakkabına geldi. “Cuma,” dedi. Bugün cuma." },
  { ad: "Emekli Nurettin", tl: 300, var: false, soz: "Kapıyı açtı, içeriden ilaç kokusu geldi. “Maaş on ikisinde,” dedi. Bugünün kaçı olduğunu ikiniz de biliyorsunuz." },
];
export const ALACAK = {
  sure: { ad: "Bir hafta süre ver", soz: ["“Bir hafta,” dedin. Omuzları indi. Dönüp anlattın, masada kimse bir şey demedi. Demediklerini duydun.", "Süreyi verdin. Arkandan “Allah razı olsun,” dedi. Bunu hesaba yazan yok."] },
  iste: { ad: "Açık açık iste", tuttu: ["Gözünün içine baktın, rakamı bir kere söyledin. İkinci kere söylemen gerekmedi.", "Kapıda durdun, konuşmadın. Sessizlik uzadıkça çekmece açıldı."], olmadi: ["“Yok,” dedi. Ceplerini çıkardı. Bir düğme, bir fiş, bir de torununun resmi.", "Sesini yükselttin, karşı pencere açıldı. Şimdi yarım sokak seni biliyor."] },
  ode: { ad: "Kendi cebinden kapat", soz: ["Parayı masaya sen koydun. “Kimden?” dediler. “Ondan,” dedin. İkisi de yalan değildi pek.", "Borcu kapattın, söylemedin. Ertesi gün kapında bir tabak börek vardı, notsuz."] },
  don: { ad: "“Evde yoktu” de", soz: ["“Evde yoktu,” dedin. Kahveci çayını koydu. “Kapıyı da mı açmadı?” Bardağa baktın.", "Yalan küçüktü, masa büyüktü. Bu kez sığdı."] },
};

export const RACON = {
  hal: [[20, "sakin"], [40, "kıpırtılı"], [62, "gergin"], [101, "kepenkler erken iniyor"]] as [number, string][],
  dinle: [
    "Masada dört kişi var, beşi konuşuyor. Beşincisi televizyon.",
    "Kimse kimsenin adını söylemiyor. “O” diyorlar. Kimin kim olduğunu kaş belirliyor.",
    "Kahveci senin yanından geçerken bezi iki kere silkeledi. Biri konuşma demekti, öbürü çay iste.",
    "Kapı açıldı, içerisi sustu. Gelen postacıymış. Herkes nefesini aynı anda verdi.",
    "Biri tespihi hızlandırdı. Masada tespihten başka bir şey konuşmadı.",
  ],
  tanimaz: "Yanında yer var ama çekilen sandalye yok. Önce biraz tanısınlar.",
  masa: "Mesele ortaya kondu. Kahveci televizyonun sesini kıstı.",
  bitti: "Bugünlük mesele kalmadı. Çay var.",
  yorgun: "Aynı masada iki gün üst üste racon kesilmez. Yarın değil, öbür gün.",
  gece: "İki tarafın da ışığı yanıyor. Sokakta kimse yok, pencerelerde herkes var.",
  araya: [
    "Ortada durdun. Bir adım sen attın, bir adım onlar. Üçüncü adımda biri “Çay soğudu,” dedi. Dağıldılar.",
    "İkisinin de annesini adıyla sordun. Kavga etmeye gelen adam annesinin tansiyonunu anlattı.",
  ],
  arayaOlmaz: [
    "Ortada kaldın, sahiden ortada. Kimin eli olduğu belli değil, kaşın açıldı.",
    "Laf bitmeden el kalktı. Ayıran da vuran da birbirine karıştı, sen ikisine de.",
  ],
  uzak: "Sabah iki cam yoktu, üç kepenk eğriydi. “Gece ne oldu?” diye sorana herkes havadan söz etti.",
  kazandin: "Onlar geri çekildi. Yanında durduğun taraf omzuna vurdu. O omuz üç gün ağrıdı.",
  kaybettin: "Yerden kalktın, ayakkabının tekini buldun. Yanında durduğun taraf bunu unutmaz. Öbür taraf da.",
  cik: "Kahveciye söyledin: “Beni bundan sonra çaya çağırın, masaya değil.” Bezi omzuna attı. “En zoru bunu demek,” dedi. “Çayın benden.”",
  cikti: "Seni görünce masadakiler sesini alçalttı. Ayıp olmasın diye. Kahveci çayını cam kenarına koydu.",
  mesaj: {
    gergin: "{semt} tarafı gerildi. Akşam dokuzdan sonra oralarda işin yoksa olmasın, varsa ortada dur. (Kahveci)",
    cam: "{semt}: Gece iki cam indi. Kimse görmemiş, herkes anlatıyor. (Kahveci)",
  },
};
