// Hands against hands, in words: a ladder of six in a cellar two Saturdays a month, eight elbows on the table of a coffee house, a sheet of paper
// twenty-five paces away; and the cellar where one dances. Everybody in here is of age and has come of their own accord; there is a towel, a bell and
// somebody who says stop. The small letters are those of world/crime/nizam.ts and world/body/govde.ts, with `!yara` for something that wants a plaster and
// `f` for how many look at one's balcony. It comes after the first screen (core/late.ts).
import type { Look } from "../../core/types.ts";
import type { Way } from "../crime/nizam.ts";

type Sahne = { id: string; need?: string; t: string; ways: Way[] };
const S = (id: string, need: string, t: string, ...ways: Way[]): Sahne => ({ id, ...(need ? { need } : {}), t, ways });

// ---- a cellar with ropes -----------------------------------------------------------------------------------------------------------------------------------
export type Rakip = { id: string; ad: string; lakap: string; guc: number; can: number; odul: number; look: Look; soz: string; yenildi: string; yendi: string };
export const RAKIPLER: Rakip[] = [
  { id: "nail", ad: "Nail", lakap: "Mendil", guc: 3, can: 52, odul: 60, look: { skin: 1, hair: 2, style: 1, top: 3, bottom: 1, build: 0, extra: 0 }, soz: "\"Ben burnum akarken dövüşürüm,\" dedi. Doğru söylüyordu.", yenildi: "Mendilini sana verdi. Kullanılmamıştı; saygı işareti.", yendi: "Yere uzanıp tavana baktın. Tavanda bir mendil asılı; altında onu yenenler yazıyor. Liste uzun değil." },
  { id: "demli", ad: "Çaycı", lakap: "Demli", guc: 4, can: 62, odul: 90, look: { skin: 2, hair: 1, style: 0, top: 7, bottom: 2, build: 1, extra: 1 }, soz: "\"On yıldır tepsi taşıyorum,\" dedi. \"Kolum hiç titremez.\"", yenildi: "Köşesinde sana bir çay koydu. Demli. Kendi eliyle.", yendi: "Üç dakika sürdü. Çay gibi: ilk yudum yaktı, sonra bir şey hissetmedin." },
  { id: "tornaci", ad: "Tornacı", lakap: "Milimetre", guc: 5, can: 70, odul: 130, look: { skin: 2, hair: 0, style: 4, top: 1, bottom: 0, build: 1, extra: 2 }, soz: "Seni süzdü. \"İki milim solda duruyorsun,\" dedi. İki milim sağa kaydın.", yenildi: "\"Bu hesapta yoktu,\" dedi. Kâğıdını çıkardı, bir satır ekledi.", yendi: "Her yumruğu aynı yere geldi. Aynı yer artık başka bir yer." },
  { id: "ikizler", ad: "Küçük İkiz", lakap: "Öbürü Değil", guc: 6, can: 76, odul: 190, look: { skin: 1, hair: 3, style: 5, top: 9, bottom: 2, build: 1, extra: 0 }, soz: "Köşede ondan bir tane daha var. \"Yorulursa değişmiyoruz,\" dediler. Aynı anda.", yenildi: "İkisi de elini uzattı. Hangisini yendiğini hâlâ bilmiyorsun.", yendi: "Raunt arasında biraz dinlenmiş gibiydi. Çok dinlenmiş gibiydi." },
  { id: "mezura", ad: "Mezura Sinan", lakap: "Uzun Kol", guc: 7, can: 84, odul: 270, look: { skin: 3, hair: 0, style: 0, top: 6, bottom: 0, build: 0, extra: 0 }, soz: "Kolları senden uzun, sabrı kollarından.", yenildi: "\"İçeri girmeyi buldun,\" dedi. \"Kimse bulmasın, söyleme.\"", yendi: "Ona yaklaşamadın. O da yaklaşmadı. Bir tek sen yoruldun." },
  { id: "remzi", ad: "Pehlivan Remzi", lakap: "Otuz Yıl Önce", guc: 8, can: 92, odul: 400, look: { skin: 2, hair: 6, style: 4, top: 5, bottom: 3, build: 2, extra: 1 }, soz: "Havluyu omzundan indirdi. \"Bir kere,\" dedi. \"Bir daha da sorma.\" Salon sustu.", yenildi: "Kolunu kendisi kaldırdı. Duvardaki fotoğrafın yanına bir çivi çaktı. Boş. Senin için.", yendi: "Yere yatırdı, sonra elini uzattı, kaldırdı. \"Kötü değildin,\" dedi. Yirmi yıldır kimseye dememiş." },
];
export const GECE = {
  ad: "Dövüş gecesi", yer: "salonun alt katı", kural: "Ayda iki cumartesi, 22.00. Eldiven, zil, havlu. Yerdekine vurulmaz, \"tamam\" diyen bırakılır. Remzi'nin sözü kanundur; bu salonda tek kanun.",
  gir: "Merdiven, ter, ampul. Kırk kişi, dört ip. Remzi seni gördü: \"Bu gece mi, seyir mi?\"",
  seyir: ["Kenarda durdun. İki kişi dövüştü, kırk kişi yoruldu.", "Zil çaldı, herkes ayağa kalktı, sen de. Kimi tuttuğunu sonradan öğrendin."],
  bahisTuttu: "Tuttu. Parayı sayan adam sana iki kere baktı.", bahisYatti: "Yattı. Parayı sayan adam sana hiç bakmadı.",
  baskin: "Kapı açıldı: \"Polis! Kıpırdama!\" Kırk kişi aynı anda kıpırdadı.",
  yok: "Bu gece ip yok. Ayın ikinci ve dördüncü cumartesisi.",
};
/** Whatever comes up before the bell and between two of them. */
export const KOSE: Sahne[] = [
  S("bandaj", "", "Remzi elini sarıyor. Ağır ağır. \"Korkuyor musun?\" dedi, bandaja bakarak.",
    ["\"Evet\"", null, "\"İyi,\" dedi. \"Korkmayan elini düşük tutar.\" Bir tur daha sardı.", "m2 !savun"],
    ["\"Hayır\"", ["maske", 5], "Yüzüne baktı, inandı. Karşı köşe de inandı.", "r1 !sert", "\"Elin titriyor,\" dedi. \"Söylesen daha az titrerdi.\"", "m-1"]),
  S("koseden", "", "Karşı köşeden biri eğildi: \"İkinci rauntta düşersen iki yüz.\" Parayı havlunun içinde gösterdi.",
    ["Havluyu yüzüne at", null, "Salon gördü. Remzi gördü. İkisi de unutmayacak.", "r3 i2 y3 !sert"],
    ["\"Düşersem kendim düşerim\"", null, "Çekildi. Rakibin bunu duydu; ilk rauntta sana daha saygılı vurdu.", "r2 y2 m2"],
    ["Başını salla", null, "Salladın. Kimse görmedi sandın. Remzi her şeyi görür; otuz yıldır.", "!sike"]),
  S("doktor", "yarali", "Köşedeki yaşlı adam kaşına baktı. Eskiden veterinermiş. \"Açılmış,\" dedi. \"Atlarda olsa devam derdim.\"",
    ["\"Bu gecelik tamam\"", null, "Havluyu kendin attın. Alkışladılar; dövüştüğün için değil, durduğun için.", "y2 i1 m2 !birak"],
    ["\"Bantla\"", null, "Bantladı. \"At sensin,\" dedi.", "s-3 !sert"]),
];

// ---- an elbow on a table ---------------------------------------------------------------------------------------------------------------------------------
/** Whoever sits at that table, in the order of the ladder: a neighbour's id or a face of its own, how hard, what is said. */
export const BILEKCI: { id: string; ad: string; zor: number; bahis: number; soz: string; oldu: string; olmadi: string }[] = [
  { id: "nuri", ad: "Nuri Amca", zor: 0, bahis: 2, soz: "\"Yetmişime az kaldı,\" dedi. \"Ama bu kol altmış dokuz.\"", oldu: "Elini indirdin. \"Bıraktım,\" dedi. Bırakmamıştı; \"bıraktım\" de dedin.", olmadi: "Nuri Amca elini yavaşça masaya yatırdı, üstüne de bir şeker koydu." },
  { id: "tuncay", ad: "Tuncay", zor: 1, bahis: 5, soz: "Önlüğünü çıkarmadı. \"Çay soğumadan,\" dedi.", oldu: "Kolu düştü, tepsi düşmedi. Çaycılık başka bir şey.", olmadi: "Bir yandan da müşteriye \"geliyorum abi\" dedi." },
  { id: "kamil", ad: "Kâmil", zor: 1, bahis: 5, soz: "Karpuz sapı tutar gibi tuttu.", oldu: "\"Karpuz olsa taşırdım,\" dedi.", olmadi: "Bileğine şöyle bir vurdu, dinledi: \"Olmamış.\"" },
  { id: "tolga", ad: "Tolga", zor: 2, bahis: 10, soz: "Eli balık kokuyor. Belki taktik.", oldu: "Elini kokladın. Hâlâ taktik.", olmadi: "Kaydı mı, yenildin mi? Tolga \"ikisi de\" dedi." },
  { id: "hasan", ad: "Hasan Abi", zor: 3, bahis: 10, soz: "Nalburun eli mengene. \"Sıkıysa söyle, gevşetirim.\"", oldu: "\"Sende iş var,\" dedi. Ertesi gün üç kutu fayans taşıttı.", olmadi: "Bir çeyrek tur çevirdi. Mengene." },
  { id: "kadir", ad: "Fırıncı Kadir", zor: 3, bahis: 15, soz: "\"Her gece iki yüz kilo hamur,\" dedi. \"Hamur da direniyor.\"", oldu: "Hamur yoğurur gibi baktı sana: \"Kabarmışsın.\"", olmadi: "Seni yoğurdu, ikiye böldü, dinlenmeye bıraktı." },
  { id: "bayram", ad: "Pazarcı Bayram", zor: 4, bahis: 20, soz: "Bağırarak güreşiyor: \"Gel gel gel gel!\" Bütün kıraathane geldi.", oldu: "Bağırması masaya çarpınca kesildi. Sessizlik bir an sürdü, sonra o da senin için bağırdı.", olmadi: "\"Batan geminin malları bunlar!\" Kolun masadaydı." },
  { id: "yusuf", ad: "Yusuf Reis", zor: 5, bahis: 30, soz: "Kırk yıl kürek. Avucu tahta. \"Aceleye gelmez,\" dedi.", oldu: "Bir şey demedi. Kasketini çıkardı, geri taktı. Kıraathane ayağa kalktı.", olmadi: "Deniz gibiydi: önce çekildi, sen kazandım sandın." },
];
export const BILEK_YER = { ad: "Bilek masası", not: "Sobanın yanındaki masa; ortasında iki dirsek çukuru var, yılların işi. Bahis çayına, en çok bir pideye.", sampiyon: "Sekiz dirsek, sekiz masa. Kahveci duvardaki çerçeveyi değiştirdi. Çerçevede bir kol var; seninki." };

// ---- a sheet of paper -----------------------------------------------------------------------------------------------------------------------------------------
export const POLIGON = {
  ad: "Kapalı poligon", alt: "Av dükkânının arka bahçesinde, toprak setin önünde kapalı bir koridor. Kulaklık, gözlük, sarı çizgi; çizgiyi geçen eve gider. Ruhsat ya da görevli yanında durur.",
  tl: 28, dersTl: 45, kural: "Namlu her zaman ileri. Çizginin gerisinde şaka yok. Burada kimseye değil, kâğıda ateş edilir.",
  laf: [[52, "Kâğıdın ortası yok artık. Görevli kâğıdı katladı, cebine koydu: \"Bu kalsın bende.\""], [42, "Görevli kâğıdı ışığa tuttu. \"Nefesin iyi,\" dedi."], [28, "Kâğıtta delikler var, hepsi aynı kâğıtta. \"Bu da bir şey,\" dedi görevli."], [10, "Yandaki hedef de delinmiş. Yandaki adam \"o benimdi\" dedi."], [0, "Kâğıt tertemiz. Görevli \"çerçeveletin\" dedi."]] as [number, string][],
  kupa: "Ayın ilk pazarı on kişi, altı atış. Kâğıtları okudular: birinci sensin. Kupanın üstünde geçen yılki adın çizilmiş; altına seninki.",
};

/** The one at the door of Sokhane, with the caterpillar on his arms; an old man with a needle and thread; and somebody one had better not know. */
export const METIN: Look = { skin: 2, hair: 1, style: 4, top: 6, bottom: 0, build: 2, extra: 1 };
export const DIKISCI: Look = { skin: 1, hair: 6, style: 1, top: 0, bottom: 1, build: 0, extra: 3 };
export const TANIMSIZ: Look = { skin: 1, hair: 3, style: 5, top: 1, bottom: 3, build: 2, extra: 0 };

// ---- a cellar with lights ----------------------------------------------------------------------------------------------------------------------------------
/** At the door: Metin looks at one, and at whoever is with one. */
export const KAPIDA: Sahne[] = [
  S("esofman", "spor", "Metin eşofmanına baktı. Uzun uzun. Eşofman da ona baktı.",
    ["\"Antrenmandan geliyorum\"", ["karizma", 5], "\"Ne antrenmanı?\" \"Dans.\" Güldü. Kapı açıldı; tırtılı bile güldü.", "m4 !gir", "\"Kapanış antrenmanı da burada,\" dedi, kapıyı gösterdi. Kapalı tarafını.", "m-3 !yok"],
    ["\"Eve gidip değişeyim\"", null, "\"Yarım saate kapı yine burada,\" dedi. Saygılı bir reddediliş.", "m-1 !yok"]),
  S("liste", "", "\"Listede misin?\" dedi Metin. Elinde kâğıt yok. Hiç olmadı.",
    ["Bilet al, gir", null, "Aldın. \"Liste sendin zaten,\" dedi.", "!gir"],
    ["\"En üstte\" de", ["maske", 5], "Olmayan listeye baktı, olmayan adını buldu. Bedava girdin. Saygı.", "m5 !bedava", "\"En üstte ben varım,\" dedi. Bileti aldın.", "m-1 !gir"]),
  S("kavga", "", "Kapının önünde iki kişi birbirini göğsüyle itiyor. Metin sana baktı: \"Sen bir sakinleştir, giriş benden.\"",
    ["Araya gir, konuş", ["karizma", 5], "Meğer ikisi de aynı takımı tutuyormuş; yanlış anlamışlar. Beraber girdiler. Sen önden.", "m5 i1 y2 !bedava", "Konuştun. İkisi birleşip sana döndü. Metin seni içeri çekti; giriş yine bedava, yüzün değil.", "s-3 m-2 !bedava"],
    ["\"Ben dans etmeye geldim\"", null, "\"Haklısın,\" dedi. Bileti kesti. İkisi hâlâ itişiyor; dans sayılır.", "!gir"]),
];
/** Between two songs. `need`: "iki" with somebody, "tek" alone, "sevgili" with the one one loves, "iyi" after a good turn on the floor. */
export const PISTTE: Sahne[] = [
  S("daire", "iyi", "Etrafında bir daire açıldı. Kimse girmiyor. Daire seni bekliyor.",
    ["Ortaya gir", ["beden", 5], "Bir şarkı boyunca senin. Işıkçı ışığı sana çevirdi. Yarın mahallede yürürken biri o hareketi yapacak.", "m9 t4 f6 a3", "Bir ayağın dans etti, öbürü başka bir şey yaptı. Daire kapandı, sevgiyle.", "m2 t2 f2"],
    ["Birini içeri çek", null, "Çektin. Meğer yıllarca folklor oynamış. Daire onun oldu; sen alkışladın.", "m5 a4 y1"]),
  S("bardak", "", "Barda bir kadın bardağını bırakıp telefonu açtı. Yanındaki adam bardağa eğildi, sonra sana baktı, gülümsedi.",
    ["Kadına söyle", null, "Söyledin. Bardak döküldü, Metin geldi, adam çıktı. Kadın bir şey demedi; elini omzuna koydu, bir saniye.", "y6 i2 r1 m3"],
    ["Metin'i çağır", null, "Metin bardağı aldı, kokladı, adamı da aldı. Dönüşte sana su getirdi. \"Buranın iki kapısı var,\" dedi. \"Biri ben, biri sensin.\"", "y5 i2 m3"],
    ["Bakma", null, "Bakmadın. Müzik yüksekti. Eve giderken müzik yoktu, düşüncen yüksekti.", "y-8 m-5"]),
  S("kotu", "", "Tuvalet koridorunda biri yere oturmuş, rengi yok. Arkadaşları \"bir şey olmaz\" diyor. Bir şey oluyor.",
    ["112'yi ara, yan çevir, yanında dur", null, "Sekiz dakika yanında durdun. Uzun sekiz dakikaydı. Ekip \"iyi ki,\" dedi, cümlenin gerisini söylemedi.", "y8 i2 m2"],
    ["Arkadaşlarına \"taksi değil, ambulans\" de", null, "İtiraz ettiler, sonra aradılar. Ambulansın ışığı buranınkine karıştı. Yaşıyor.", "y6 i1"]),
  S("sarkisi", "sevgili", "Şarkınız çaldı. Sizin bir şarkınız olduğunu o an öğrendin; {o} biliyormuş.",
    ["Dans et", null, "Yavaş. Çevredekiler hızlı. İki ayrı şarkı gibi.", "m8 u8"],
    ["\"Bu bizim mi?\"", null, "\"Geçen kış,\" dedi {o}. \"Asansörde.\" Asansörü hatırladın. Şarkıyı da.", "m5 u5"]),
  S("cember", "iki", "{o} ayakkabılarını çıkardı, eline aldı, dans ediyor. \"Sen de,\" dedi.",
    ["Çıkar", null, "Yer yapışkandı. Gece güzeldi. Çorabın yok artık.", "m7 u5"],
    ["\"Ben tutarım\"", null, "Bir gece boyunca iki ayakkabı taşıdın. Bu da bir görev; {o} bunu herkese anlattı.", "m4 u4"]),
  S("istek", "", "İki şarkının arasında kabinin camı açıldı. Çalan kişi seni işaret etti: \"Sen! Bir şarkı söyle.\"",
    ["Bir oyun havası", null, "Kabindeki bir an durdu. Sonra çaldı. Sokhane'de elli kişi omuz omuza; Metin bile bir omuz verdi.", "m8 a4 t2 f3"],
    ["\"Sen ne istersen\"", null, "\"İlk kez biri bunu dedi,\" dedi. Kendi şarkısını çaldı. Sonra camı kapattı, gözünü sildi.", "m4 y2 a2"],
    ["Uzun bir şarkı adı uydur", ["maske", 4], "\"Aa, evet\" dedi, başka bir şey çaldı. O da uydurdu. İkiniz de çok iyi bildiniz.", "m5 f1", "\"O benim eski grubumdu,\" dedi. Gerçekten öyleymiş.", "m2 a2"]),
  S("yalniz", "tek", "Duvarın dibinde tek başına duruyorsun. Duvar da müziğe hafif hafif eşlik ediyor.",
    ["Piste çık, gözünü kapat", null, "Kimse bakmadı. Baktıysa da görmedin. İkisi de aynı kapıya çıktı.", "m6"],
    ["Yanındaki yalnıza \"bana müsaade\" gibi bak", null, "O da öyle baktı. Aynı anda piste yürüdünüz, iki ayrı köşede dans ettiniz. Eşlik diye buna derler.", "m5 a3"],
    ["Eve git", null, "Çıkışta hava soğuk, kulağın çınlıyor. Yatak bugün sana çok güzel davrandı.", "m2 !ev"]),
];
/** An hour in the box with the lamps, for whoever is well in with the one who plays. */
export const KABIN = { ad: "Işık kabini", not: "Kabindeki Volta sana ışık masasını bıraktı: dört düğme, dört renk. \"Müziği duy, gerisini ışık yapar.\"", iyi: "Kalabalık senin ışığında bir an durdu, sonra aynı anda zıpladı. Volta kulaklığını çıkardı: \"Haftaya da gel.\" Cebine ₺{tl} koydu.", orta: "Bir iki yerde karanlık fazla uzadı. Karanlıkta iki kişi tanışmış; şikâyet eden yok.", kotu: "Herkes bir an tavana baktı. Tavanda bir şey yoktu, ışık yanlış yere gitmişti. Volta \"olur\" dedi, düğmeleri geri aldı." };
export const DANS_SOZ = { iyi: ["Ayakların senden önce karar verdi. Pist yer açtı, sonra yaklaştı.", "Bir kişi seni taklit etti, sonra iki, sonra bir köşe. O köşe senin."], orta: ["Fena değildi. Bir ara ritim seni aradı, buldu.", "Yanındakinin ayağına bir kere bastın. O da sana. Ödeştiniz."], kotu: ["Dans ettin denebilir. \"Denebilir\" kelimesi çok yoruldu.", "Ritim sağdaydı, sen soldaydın. İkiniz de mutluydunuz."] };
export const ERTESI = ["Sabah: kulağın hâlâ bir ritim tutuyor, bacağın itiraz ediyor.", "Uyandın. Elinin üstünde bir damga: bir tırtıl. Yıkanınca çıkıyor, hemen değil."];
