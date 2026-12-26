// What is said about money once it begins to melt: the front page in January, what the street has to say in each of the years, the landlady
// when a year is up, the summer the lira fell. What each answer leaves behind is written small, as at work (world/work/moments.ts): r how the
// other one likes the player from now on, i the name one has in the street, m spirits, p lira out of the purse.
import type { Attr } from "../../core/types.ts";
import type { Way } from "../work/moments.ts";

/** The last line of the front page. */
export const PAPER = [
  "Çay {cay}. Burçlar arka sayfada; onlar da pek iyi görünmüyor.",
  "Dolar {dolar}. Bulmacanın cevabı yarın.",
  "Bir bardak çay {cay}. Bardak küçüldü mü küçülmedi mi, sayfa üç.",
  "Hava parçalı bulutlu, dolar {dolar}.",
  "Kayıp ilanı: 2017 fiyatları. Görenlerin insaniyet namına haber vermesi.",
  "Çay {cay}. Çaycı \"ben koymadım, elim koydu\" diyor.",
  "Dolar {dolar}. Uzmanlar şaşırmadı; uzmanlar hiç şaşırmıyor.",
];
/** What is on everybody's tongue, year by year. The last list serves from there on. */
export const ERAS: Record<number, string[]> = {
  2018: [
    "Dolar konuşuluyor yine. Cebimde hiç olmadı, ama her gün kaç olduğunu biliyorum.",
    "Oğlan yurt dışından geldi, hesabı o ödedi. Eskiden ben ödetmezdim; şimdi garson bile ona bakıyor.",
    "Telefonun ekranı kırıldı. Ekranı yaptırmak, telefonu aldığım para.",
    "Buzdolabını geçen yıl alacaktım. Geçen yıl ucuzmuş, bu yıl öğrendim.",
  ],
  2019: [
    "Soğanın kilosu elmayı geçti. Menemene soğan koyan zengin sayılıyor.",
    "Poşet paralı oldu ya; evde poşet dolu bir poşet vardı, meğer servetmiş.",
    "Biberi taneyle aldım. Tane dediğim, bir tane.",
    "Pazarda patatese sıra var. Patatese. Annem duysa gülerdi, sonra sıraya girerdi.",
  ],
  2020: [
    "Altın yine çıkmış. Düğünde taktığımı geri istesem ayıp olur mu?",
    "Kredi ucuzladı, herkes ev bakıyor. Ben de baktım; ev bana bakmadı.",
    "Çeyreği artık takmıyorlar, gösterip geri koyuyorlar.",
    "Kuyumcunun camına baktım, cam da bana baktı. İkimiz de alamadık.",
  ],
  2021: [
    "Çay {cay} olmuş. İçinde ne var dedim, çay var dedi.",
    "Etiket sabah başka, akşam başka. Etiketi yapıştıran çocuk yoruldu, etiket yorulmadı.",
    "Ekimde aldığım maaş aralıkta aynı maaş değildi. Rakam aynıydı.",
    "Fiyat sorunca \"şu an mı?\" diyorlar.",
  ],
  2022: [
    "Ev sahibi aradı. Eskiden insan aranınca sevinirdi.",
    "Elektrik faturası geldi. Işığı kapatıp öyle okudum.",
    "Kiralık ilanına baktım, bir sıfırı yanlış yazmışlar sandım. Aradım. Doğru yazmışlar.",
    "Simit de zamlandı. Ortasındaki deliği de büyütmüşler, haberin olsun.",
  ],
  2023: [
    "Kiracıyla ev sahibi aynı asansöre binmiyor artık; merdiven ondan kalabalık.",
    "Asgari ücret yılda iki kere artıyor, ay yine ayın on beşinde bitiyor.",
    "Arabayı aldığım paraya bugün lastiğini vermiyorlar. Lastik de kabak.",
    "Komşunun evi üç kat olmuş. Kat aynı kat, fiyat üç kat.",
  ],
  2024: [
    "Emekli maaşım yattı. Kalkmadı.",
    "Faiz çok yüksekmiş. Param olsa ben de üzülürdüm.",
    "Tostçuya \"içinde hisse mi var\" dedim. Güldü, para üstünü unuttu.",
    "Tatile gidenler fotoğraf atıyor. Fotoğrafa bakmak hâlâ bedava.",
  ],
  2025: [
    "Kartın asgarisini ödedim. Asgarisi benim azamim.",
    "Altın alan güldü. Ben gülmeyi beklettim, bekletmenin de faizi varmış.",
    "Çay {cay}. Yanındaki şekeri cebime koyuyorum, hakkım.",
    "Kasiyer \"poşet ister misiniz\" dedi. İçine ne koyacağımı sordum.",
  ],
  2026: [
    "Fiyatlar artık yavaş artıyormuş. Uçurumdan yavaş düşmek gibi, manzara var.",
    "Torun \"eskiden çay bir buçuk liraymış\" dedi. Masal sanıyor.",
    "Her şeye alıştık. Bir tek maaşa alışamadan bitiyor.",
    "Zam geldi mi diye sormuyorum artık. Gelen gelmiştir.",
  ],
};

/** A year is up. {n} is the landlady, {eski} the rent as it was, {yeni} what she asks, {kanun} what the law allows, {tavan} in per cent. */
export const RENT_TALK: { id: string; /** She asks for more than the law allows. */ over?: 1; /** She is fond of the player. */ near?: 1; text: string }[] = [
  { id: "cay", text: "{n} çayını karıştırdı; şekeri çoktan erimişti. \"Yılın doldu evladım. Kanun yüzde {tavan} diyor, ben de kanuna uyan kadınım.\" Kira {eski} idi, artık {yeni} diyor." },
  { id: "merdiven", text: "Merdivende denk geldiniz. Denk gelmek için yarım saat beklemiş. \"Bir yıl ne çabuk geçti,\" dedi {n}. Çabuk geçen {eski} idi, gelen {yeni}." },
  { id: "saksi", near: 1, text: "{n} saksına su döktü, senin saksına. \"Sana zam demeye dilim varmıyor,\" dedi. Dili sonra vardı: {yeni}." },
  { id: "domates", over: 1, text: "\"Yüzde {tavan} diyorlar,\" dedi {n}, \"ama pazardaki domates bunu bilmiyor.\" {yeni} istiyor. Kanunun dediği {kanun}." },
  { id: "karsi", over: 1, text: "\"Karşı dairenin kirasını duydun mu?\" Duymuştun; bütün sokak duymuştu. \"Ben o kadar istemiyorum,\" dedi {n}, az eksiğini söyledi: {yeni}. Kanunun dediği {kanun}." },
  { id: "hesap", over: 1, near: 1, text: "{n} bir kâğıt çıkardı, üstünde toplama var. \"Sen evladım sayılırsın, o yüzden en alttakini söylüyorum.\" En alttaki {yeni}. Kanunun dediği {kanun}." },
];
/** What came of it: said yes, held to the law, talked down or not. {son} is where it ended. */
export const RENT_SAID = {
  tamam: ["\"Allah razı olsun,\" dedi {n}. Razı olan tek kişi değildi.", "Tokalaştınız. {n} elini bir saniye uzun tuttu; o saniye de {son}."],
  kanun: ["\"Peki,\" dedi {n}. O peki'nin altında bir bodrum kat vardı.", "\"Kanun,\" dedi {n}, kelimeyi ilk kez görüyormuş gibi. {son} oldu; selam da biraz kısaldı."],
  indi: ["Çöpü kim indiriyor, ampulü kim değiştiriyor, hepsini saydın. {n} {son} dedi, içeri girerken bir daha söyledi, kendine.", "\"Senin gibi kiracı bulamam,\" dedi {n}. Sen de bunu fiyata çevirdin: {son}."],
  inmedi: ["Rakam yerinden oynamadı. Oynayan senin kaşındı. {son}.", "\"Pazarlık pazarda olur evladım,\" dedi {n}. {son} dedi, kapıyı da nazikçe kapadı."],
};
/** She needs the place herself, she says. */
export const NEED_IT = {
  text: ["\"Oğlan evleniyor,\" dedi {n}. \"Ev lazım.\" Oğlanı ilk kez duyuyorsun. Kâğıdı da uzattı; noterin mührü senden heyecanlı.", "\"Yeğenim geliyor memleketten, burada oturacak.\" {n} bunu söylerken yere baktı. Yeğen dediği, zam."],
  anlas: "Masaya bir çay daha geldi, rakam {son} oldu. Yeğen memlekette kalıyor; orayı seviyormuş zaten.",
  para: "{para} saydı {n}, kutu da buldu. Kırk beş gün içinde çıkıyorsun; anahtarlığı sende kalsın dedi.",
  dava: "\"Mahkemeye gideriz,\" dedin. Gitmek uzun sürer: dosya sırası, bilirkişi sırası, çay sırası. O zamana kadar evdesin.",
};
/** The court has spoken, or a quarter of a year was not enough to find a roof. */
export const COURT_SAID = {
  cik: "Mahkeme bitti: ev boşalacak. Otuz günün var, kutuları şimdiden say.",
  kal: "Hâkim düğünün gününü sordu; gün yokmuş, gelin de. Dava reddedildi, evinde oturuyorsun.",
  tespit: "Mahkeme kirayı belirledi: ayda {son}. Bilirkişi balkonu da saymış. Balkon yok.",
  dolu: "Gün doldu. Eşyaların kutularla {ev} indi; orası ayda {son}. {n} saksını geri verdi, suyunu dökmeden.",
};

/** The summer of 2018, for whoever owes in dollars. {a} is the neighbour. */
export const FALLING = {
  text: ["{a} dükkânın makinesini dolarla almış; taksiti üç ayda bir. \"Üç bin diye konuştuğumuz taksit,\" dedi, \"beş bin diye konuşuyor.\" Hesap makinesini sana çevirdi, sanki sende düğmesi var.", "{a} telefonuna bakıyor, indiriyor, tekrar bakıyor. \"Yedi oldu,\" dedi. Yaşı değil. Borcu dolarla; dükkânı lirayla."],
  ways: [
    ["\"Bir çay içelim\" de", null, "Çayı içtiniz. Dolar çayda da vardı ama kimse söylemedi.", "p-3 r5 m1"],
    ["Sözleşmeyi birlikte oku", ["zihin", 5] as [Attr, number], "Bankayı aradınız, borcu liraya çevirdiler; taksit uzadı, {a} biraz kısaldı. Yine de kepengi kaldırdı.", "r14 i2 m2", "Yedinci maddeyi üç kere okudunuz. Üçünde de aynı şeyi diyordu.", "r4"],
    ["Farkın bir ucundan sen tut", null, "Parayı eline koydun. Saymadı. Akşam saydığını bakkal söyledi; iki kere, ikisinde de ağlamış.", "p-600 r24 i4 m3"],
    ["\"Dolarla ne alacaktın\" de", null, "\"Makineyi lirayla satmıyorlardı,\" dedi. Haklıydı. Haklı olduğunu duymak ona yaramadı.", "r-7 m-1"],
  ] as Way[],
};
