// A notebook that opens upwards, for sentences that are somebody else's: fifteen of them, each found in its own place, at its own hour, by whoever carries the
// notebook; whoever sits down to copy one out does not do something else meanwhile. All of them were printed before 1929 and stand here in the language and at
// the length in which they were printed; what they come to is said underneath by somebody of this street, in this street's words, and is nobody's translation.
// (Out of the pack of ideas on the branch grok/icerik-paketleri, 01-09, 22, 60-64, in its wording; "orgastic" and "any one" as they were printed in 1925,
// and Stendhal's road from the beginning of its sentence.) How they are found is in sim/people/conk.ts. It comes after the first screen (core/late.ts).

export interface Dize {
  id: string;
  /** Who shows it, or says what it comes to; "" is the page itself. */
  kim: string;
  /** Where one is when it comes up. */
  t: string;
  soz: string;
  /** The language it was written in. */
  dil: "tr" | "en" | "fr";
  eser: string;
  /** What it comes to, as they would say it. */
  ozet: string;
  /** Minutes it takes, and what it leaves. */
  dk: number;
  fx: string;
}
const D = (id: string, kim: string, dk: number, fx: string, t: string, soz: string, eser: string, ozet: string): Dize => ({ id, kim, dk, fx, t, soz, dil: /Haşim/.test(eser) ? "tr" : /Proust|Stendhal/.test(eser) && id !== "azinlik" ? "fr" : "en", eser, ozet });
export const CONK: Dize[] = [
  D("merdiven", "nurettin", 45, "m6 e-3", "Basamağın ortasında oturdun. Nurettin Bey'in kitabı açık, hava kararıyor. Sonuna kadar okursan tepeye bugün varamazsın.",
    "Ağır, ağır çıkacaksın bu merdivenlerden,\nEteklerinde güneş rengi bir yığın yaprak,\nVe bir zaman bakacaksın semâya ağlayarak…\n\nSular sarardı… yüzün perde perde solmakta,\nKızıl havâları seyret ki akşam olmakta…\n\nEğilmiş arza, kanar, muttasıl kanar güller;\nDurur alev gibi dallarda kanlı bülbüller,\nSular mı yandı? Neden tunca benziyor mermer?\n\nBu bir lisân-ı hafîdir ki rûha dolmakta,\nKızıl havâları seyret ki akşam olmakta…",
    "Ahmet Haşim, Merdiven (Piyale, 1926)", "Acele edene akşam olmaz evladım. Olur da, görmez."),
  D("akinti", "nurettin", 30, "m5", "Son sayfa. Son cümlenin altı kurşun kalemle çizilmiş, iki kere.",
    "So we beat on, boats against the current, borne back ceaselessly into the past.", "F. Scott Fitzgerald, The Great Gatsby (1925)", "Kürek çekiyoruz, akıntı bizi çocukluğumuzun iskelesine bırakıyor. Yine de çekiyoruz."),
  D("icerde", "nurettin", 40, "m4", "Sahaf kapanmak üzere. Nurettin Bey bir kitabı kapatmadan uzattı. \"Bunu okuyan bu akşam bir yere yetişmez,\" dedi.",
    "I was within and without, simultaneously enchanted and repelled by the inexhaustible variety of life.", "F. Scott Fitzgerald, The Great Gatsby (1925)", "Hem salondasın hem pencerenin dışında. Dükkâncılık da budur."),
  D("yesil", "celil", 25, "m4", "Celil Bey'in elinde İngilizce bir kitap, gözü suda. \"Şunu bir okur musun aziz dostum,\" dedi. \"Ben ışığa bakıyorum.\"",
    "Gatsby believed in the green light, the orgastic future that year by year recedes before us.", "F. Scott Fitzgerald, The Great Gatsby (1925)", "Işık yerinde duruyor aziz dostum. Geri çekilen biziz; vapur tarifesi gibi."),
  D("elestir", "kihano", 20, "y3 m2", "Bankta iki kişi, üçüncüsünün arkasından konuşuyor. Kihano Bey kitabından başını kaldırdı, sayfayı sana çevirdi.",
    "“Whenever you feel like criticizing any one,” he told me, “just remember that all the people in this world haven’t had the advantages that you’ve had.”", "F. Scott Fitzgerald, The Great Gatsby (1925)", "Zırhı olmayanla alay edilmez. Belki satmıştır, belki hiç verilmemiştir."),
  D("cimen", "yusuf", 25, "m4", "Kayıkçı Yusuf küpeşteye yaslanmış, elinde birinin kayıkta unuttuğu kitap. \"Mavi çimen diyor,\" dedi. \"Denizi diyor herhâlde.\"",
    "He had come a long way to this blue lawn, and his dream must have seemed so close that he could hardly fail to grasp it.", "F. Scott Fitzgerald, The Great Gatsby (1925)", "Karşı kıyı hep yakın görünür. Kürek çeken bilir."),
  D("saltanat", "", 15, "r1 m3", "Salonun alt katına inen merdivende bir kapı. Üstüne tebeşirle, düzgün bir el yazısıyla yazılmış.",
    "Better to reign in Hell, than serve in Heav’n.", "John Milton, Paradise Lost (1667)", "Altına başka biri eklemiş: \"Burada ikisi de var, havlu getirin.\""),
  D("yer", "nurettin", 30, "m5 y2", "Oda soğuk, lamba tek, gece uzun. Nurettin Bey'in verdiği kitabın arasından bir kâğıt düştü: \"Bu sayfa için.\"",
    "The mind is its own place, and in itself\nCan make a Heav’n of Hell, a Hell of Heav’n.", "John Milton, Paradise Lost (1667)", "Oda aynı oda. Bakan değişince metrekaresi değişiyor."),
  D("ucus", "rasit", 20, "y2 m-1", "Raşit duvarın dibinde, avucunda katlanmış bir sayfa. Açtı, okudu, yine katladı; katı yerleri yırtılmış. \"Bunu ben yazmadım,\" dedi. \"Ama ben yazmış gibiyim.\"",
    "Which way I fly is Hell; myself am Hell;", "John Milton, Paradise Lost (1667)", "Nereye gitsem yanımda ben varım. Kira da ikimize yazılıyor."),
  D("gok", "kihano", 20, "m4", "Kihano Bey göğe baktı, Sadık köfteye. \"Oku bunu Sadık'a,\" dedi Kihano Bey, \"bana inanmıyor.\"",
    "There are more things in heaven and earth, Horatio,\nThan are dreamt of in your philosophy.", "William Shakespeare, Hamlet (1603)", "Sadık'ın defterinde olmayan şeyler de vardır. Defter küçük, Sadık haklı, gök büyük."),
  D("erken", "", 25, "m4 e5", "Akşam dokuz. Yatak hazır, kitap açık. İlk cümle o kadar kısa ki uykun gelmeden bitiyor; gerisi yedi cilt.",
    "Longtemps, je me suis couché de bonne heure.", "Marcel Proust, Du côté de chez Swann (1913)", "Kenara biri yazmış: \"Ben de. Sonra taşındım, üst katta çocuk var.\""),
  D("ani", "muzeyyen", 20, "m6", "Müzeyyen Teyze çayına bir kurabiye batırdı, durdu, uzağa baktı. Uzak, bardağın içindeydi. Kucağındaki kitap Fransızca.",
    "Et tout d’un coup le souvenir m’est apparu.", "Marcel Proust, Du côté de chez Swann (1913)", "Kurabiye değil evladım o. Annemin mutfağı. Batırınca açılıyor."),
  D("ayna", "celasun", 20, "m3", "Celâsun cebinden bir kitap çıkardı, bir bölümün başını gösterdi. \"Bunu ezberledim,\" dedi. \"Aynaya bakmadan.\"",
    "Un roman : c’est un miroir qu’on promène le long d’un chemin.", "Stendhal, Le Rouge et le Noir (1830)", "Aynayı ben taşısam yalnız ayakkabılar görünürdü. Boyum yetmiyor diye değil; oradan başladım diye."),
  D("camur", "celasun", 30, "m4", "Celâsun aynı kitabı bir daha açtı. \"Uzununu da bul,\" demiştin. Bulmuş.",
    "Eh, monsieur, un roman est un miroir qui se promène sur une grande route. Tantôt il reflète à vos yeux l’azur des cieux, tantôt la fange des bourbiers de la route.", "Stendhal, Le Rouge et le Noir (1830)", "Çamuru gösterdi diye aynaya kızıyorlar. Yolu yapan rahat."),
  D("azinlik", "nurettin", 15, "m8", "Nurettin Bey defterini gördü, saydı: on dört. Bir kitabın son sayfasını açtı. \"Bunu herkese okuma,\" dedi.",
    "TO THE HAPPY FEW", "Stendhal, La Chartreuse de Parme (1839)", "Az değiliz aslında. Dağınığız."),
];
export const CONK_SOZ = {
  ad: "Cönk", alt: "Dar, uzun, yukarı açılan bir defter. İçine başkasının cümlesi yazılır; kendi cümlen için yeterince kâğıt var.", tl: 12,
  sor: "Boş bir defter var mı?",
  aldi: "Nurettin Bey tezgâhın altından dar, uzun bir defter çıkardı. \"Buna cönk derler,\" dedi. \"Yukarı açılır. İçine kendi lafını yazma; başkasınınki yetecek.\"",
  para: "\"Bekler,\" dedi Nurettin Bey, defteri yerine koydu. \"Bu defter bir buçuk yüz yıldır bekliyor.\"",
  bos: "Daha boş. Cümleler yerlerinde bekliyor: bir merdivende, bir sırada, bir duvarın dibinde, birinin elinde.",
  yaz: "Deftere geç", kapa: "Sayfayı kapat", kapadi: "Kapattın. Cümle orada kaldı; gelen olursa bekliyor.",
  yazdi: "Yazdın. Kalem ses çıkardı, sayfa çıkarmadı.", gecti: "Deftere geçti.",
  bes: "Defterde beş cümle oldu. Nurettin Bey saydı, bir şey demedi; o günden sonra çayını o koyuyor.",
  on: "Defterde on cümle oldu. Şehrazat bu gece birini okuyacak; senin adını söylemeyecek: \"Bir defterden.\"",
  hepsi: "Defter doldu. Ciltçi İhsan Bey sırtına ince bir ip geçirdi, kapağına bir şey yazmadı. \"İçi biliyor,\" dedi.",
  ac: "Bir sayfa aç", acildi: "Rastgele açtın:", acma: "bugün açtın", ayakta: "otururken okunur",
  oku: "Cönkten bir cümle oku", radyo: "Bu gece bir defterden: ",
};
/** What somebody says when a line is read to them: whoever reads, whoever does not, whoever is one of the twelve. */
export const DINLER: Record<"okur" | "okumaz" | "edeb", string[]> = {
  okur: ["\"Bir daha oku,\" dedi. Okudun. İkincisi daha kısaydı.", "Bir süre sustu, sonra yazarını sordu. Bilmesine rağmen sordu.", "\"Bunu bir yere yaz,\" dedi. Yazılıydı zaten."],
  okumaz: ["\"Güzel,\" dedi. \"Ne demek?\" Anlattın. Anlatınca uzadı, güzelliği kısaldı.", "Başını salladı. \"Bizim rahmetli de böyle konuşurdu,\" dedi. \"Biz de anlamazdık.\"", "\"Bunu söyleyen aç kalmamış,\" dedi. Sonra: \"Yok, kalmış.\""],
  edeb: ["Cümlenin sonunu senden önce söyledi. İkiniz de şaşırdınız.", "\"Bunu bana yazmışlar,\" dedi. Yazılalı çok olmuş; o yine de üstüne alındı.", "Ayağa kalktı, oturdu, bir daha kalktı. Cümle oturulacak gibi değildi."],
};
