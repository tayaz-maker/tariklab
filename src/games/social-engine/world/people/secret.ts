// What people do not say, and what is owed without being written down. A secret has an owner, somebody who knows it and something that comes of
// it: it is kept, said to the owner's face, turned into something, or it slips out. None is anybody's body, one of them is a crime (and it is paid for: see
// world/people/edebgorev.ts); most are small, and weigh what the one who carries them thinks they weigh. How it goes is in sim/people/secret.ts. Ways as in world/crime/nizam.ts.
// It comes after the first screen (core/late.ts).
import type { Tale } from "../crime/nizam.ts";

/** `soz`: the secret, so that "… biliyorsun" can follow. `yarim`: the half that is heard first. `yuz`: what the owner says to somebody who knows. `duyul`: how the street says it. `agir` 1–3: how much it costs them. */
export type Sir = { id: string; soz: string; yarim: string; yuz: string; duyul: string; agir: 1 | 2 | 3; iyi?: true };
const S = (id: string, agir: 1 | 2 | 3, soz: string, yarim: string, yuz: string, duyul: string, iyi?: true): Sir => ({ id, agir, soz, yarim, yuz, duyul, ...(iyi ? { iyi } : {}) });
export const SIRLAR: Sir[] = [
  S("riza", 2, "Rıza Usta'nın tavşan kanı çayına bir gün önceki demden kattığını", "\"…dünkü demi dökme, dedim sana…\"", "\"Otuz yıllık sır bu,\" dedi, demliğe baktı. \"Babam da öyle yapardı. Kimse kötü demedi.\"", "Rıza Usta'nın çayı dünden kalmaymış; üstelik güzelliği de ordan geliyormuş."),
  S("hatice", 3, "Hatice Abla'nın veresiye defterinden üç ailenin sayfasını yırttığını", "\"…o sayfa yok artık, sormasınlar…\"", "\"Kimse borçlu ölmesin istedim,\" dedi. Defteri kapattı, üstüne ekmek koydu.", "Hatice Abla üç ailenin borcunu silmiş; şimdi defteri olan herkes kendi sayfasını soruyormuş.", true),
  S("emre", 2, "Emre'nin geceleri soğuk hava deposunda opera çalıştığını", "\"…dolapta sesim iyi çıkıyor abi…\"", "\"Annem duymasın,\" dedi Emre. \"Plağa razı oldu, operaya olmaz.\"", "Emre dolapta aryalar söylüyormuş; peynirler ondan sertleşiyormuş."),
  S("zeki", 3, "Zeki Usta'nın meşhur mercimeğinin paketten çıktığını", "\"…kuşluktan önce paketleri kaldır…\"", "\"Paketin üstüne ne koyduğumu paket bilmez,\" dedi Zeki Usta. Sesi, tencere kapağı gibiydi.", "Zeki Usta'nın mercimeği paketmiş. Üç kişi inanmamış, iki kişi paketin markasını sormuş."),
  S("songul", 2, "Songül'ün gece okuluna üçüncü kez yazıldığını", "\"…bu sefer bitireceğim, kimseye söyleme…\"", "\"İki kere bıraktım,\" dedi. \"Üçüncüyü bırakırsam kimse bilmesin istedim.\"", "Songül okula gidiyormuş. İki masa tebrik etmiş, bir masa \"gene mi\" demiş."),
  S("ferhat", 1, "Ferhat'ın mahallenin değil, karşı yakanın takımını tuttuğunu", "\"…gol atınca sevinmedim sanıyorlar…\"", "\"Çocukluktan,\" dedi Ferhat. \"İçimden seviniyorum, yüzüm üzülüyor. Yoruluyorum.\"", "Ferhat karşı yakanın takımını tutuyormuş; çorbalar o gün soğuk gitmiş."),
  S("sami", 3, "Kaptan Sami'nin yüzme bilmediğini", "\"…kırk yıl denizde, bir kere girmedim…\"", "\"Deniz bilmiyor mu sanıyorsun,\" dedi Kaptan. \"O biliyor. O yüzden bana dokunmadı.\"", "Kaptan Sami yüzme bilmiyormuş. Kediler bile bir an durmuş."),
  S("tolga", 1, "Tolga'nın balıktan iğrendiğini", "\"…eldivenin altına ikinci eldiven…\"", "\"Kaptan üzülür,\" dedi Tolga. \"Zaten sınavı kazanınca gideceğim. Kokusu kalırsa kalsın.\"", "Tolga balık yemiyormuş; Kaptan bir hafta ona kalkan ayıklatmış."),
  S("ilyas", 2, "İlyas'ın simitlerin susamını yarıya indirdiğini", "\"…susam ateş pahası, az az serp…\"", "\"Üç çocuk okuyor,\" dedi İlyas. \"Susam okumuyor.\"", "İlyas susamı kısmış. Artık herkes simidi sayarak yiyormuş."),
  S("nurettin", 2, "Nurettin Bey'in nadir kitabın eksik sayfasını kendi yazdığını", "\"…o sayfa bende yoktu, ben de yazdım…\"", "\"On iki yıl oldu,\" dedi. \"En çok o sayfanın altını çiziyorlar. İtiraf edemiyorum; gurur da duyuyorum.\"", "Nurettin Bey kitaba sayfa eklemiş; o sayfayı arayanlar sahafa kuyruk olmuş."),
  S("gulay", 2, "Gülay'ın her ay birinin vapur parasını cebinden ödediğini", "\"…kasadan değil, benden; yaz oraya…\"", "\"On beş yıldır yüzlerini görüyorum,\" dedi Gülay. \"Kimin cebi boş, elinden belli.\"", "Gülay birilerinin biletini kendi ödüyormuş. Ertesi sabah turnikede üç kişi cebini yoklamış.", true),
  S("cemal", 2, "Bekçi Cemal'in karanlıktan korktuğunu", "\"…düdüğü kendim için çalıyorum…\"", "\"Yirmi yıl oldu alışamadım,\" dedi Cemal. \"Düdük sesi iyi geliyor. Size de geliyorsa ne âlâ.\"", "Cemal karanlıktan korkuyormuş. O geceden beri pencereler düdüğe cevap veriyormuş."),
  S("selin", 2, "Selin Hanım'ın eczaneyi satmak için ilan verdiğini", "\"…ilanı mahalle adı vermeden verdim…\"", "\"Yoruldum,\" dedi Selin Hanım. \"Kimsenin tansiyonunu düşürmeden söylemenin yolunu arıyorum.\"", "Selin Hanım eczaneyi satıyormuş; o gün on yedi kişinin tansiyonu çıkmış."),
  S("hikmet", 1, "Hikmet Usta'nın turşu suyunun dedesinden değil, eski gelininden öğrendiği tarif olduğunu", "\"…dedemin tarifi mi, dedem turşu yemezdi…\"", "\"Tabelaya 'eski gelinimden' yazamadım,\" dedi. \"O da bir gün sorarsa söyleyeceğim.\"", "Turşunun tarifi eski gelininmiş. Eski gelin bir kavanoz istetmiş."),
  S("ozan", 2, "Ozan'ın babasının her cuma vapurdan onu dinleyip el sallamadan geçtiğini", "\"…gelmiş yine, arka sırada, şapkayla…\"", "\"Biliyorum,\" dedi Ozan. \"O geçerken hep aynı şarkıyı çalıyorum. O da biliyor.\"", "Ozan'ın babası her cuma onu dinliyormuş. O cuma meydan sessizdi, sonra değildi."),
  S("meltem", 2, "Meltem Hoca'nın 'Derbeder' adıyla arabesk yarışmasına katıldığını", "\"…sahne adım Derbeder, okula demeyin…\"", "\"Dilbilgisi de acı da kurallıdır,\" dedi Meltem Hoca. \"Birini okulda anlatıyorum.\"", "Meltem Hoca'nın sahne adı Derbeder'miş; öğrenciler ayağa kalkmış, bu sefer sahiden."),
  S("burak", 3, "Burak'ın iki aydır işsiz olduğunu, her sabah yine vapura bindiğini", "\"…karşıda bir bankta oturuyorum, altıya kadar…\"", "\"Çantanın içi boş,\" dedi Burak. \"Yalnızca bir elma var. Akşama kadar yetiyor.\"", "Burak işten çıkmış, iki aydır vapurla gezmeye gidiyormuş. Vapurda ona yer verenler olmuş; yer vermek yakışmamış."),
  S("elif", 2, "Elif'in tezini bir yıldır hiç açmadığını", "\"…dosyanın adı 'son', içi boş…\"", "\"Herkes 'ne zaman bitiyor' diyor,\" dedi Elif. \"Başlamadığını kimse sormuyor.\"", "Elif'in tezi boşmuş. Üç kişi bir cümle bağışlamış."),
  S("nazli", 1, "Nazlı'nın kedilere alerjisi olduğunu", "\"…her sabah bir hap, sonra Tekir…\"", "\"Yıllardır burnum akıyor,\" dedi Nazlı. \"Onlar ağlıyorum sanıyor. Bazen haklılar.\"", "Nazlı kedilere alerjikmiş. Tekir bir gün uzak durmuş, sonra unutmuş."),
  S("muzeyyen", 2, "Müzeyyen Teyze'nin yarışmayı kazanan baklavasının hazır olduğunu", "\"…kutusunu yaktım, kimse bulamaz…\"", "\"Kırk yıl elimle açtım, bir kere kazanamadım,\" dedi. \"O sene hazır aldım; birinci oldum. Ben de küstüm baklavaya.\"", "Müzeyyen Teyze'nin baklavası hazırmış. Jüri ağzını yoklamış; tadı hâlâ güzelmiş."),
  S("halil", 1, "Halil Amca'nın anlattığı fırtınanın bir filmden olduğunu", "\"…o dalga filmdeydi Halil, ben de seyrettim…\"", "\"Çımacıydım,\" dedi Halil Amca. \"Fırtınada halatı bağlar, eve giderdim. Bunu kim dinler?\"", "Halil Amca'nın fırtınası filmdenmiş. Filmi bulup bakmışlar; Halil Amca'nınki daha iyiymiş."),
  S("ismet", 2, "İsmet Bey'in Posta'ya gelen okur mektuplarını kendisinin yazdığını", "\"…'bir okurumuz' yaz geç, okur benim…\"", "\"Birinin yazması lazım,\" dedi İsmet Bey. \"Kendime üç kere hak verdim, iki kere çıkıştım. Adil davrandım.\"", "Okur mektuplarını İsmet Bey yazıyormuş. O hafta ilk kez sahici bir mektup gelmiş; şikâyet mektubu."),
  S("sukran", 2, "Şükran Hanım'ın gruptaki isimsiz şikâyetlerin sahibi olduğunu", "\"…'bir komşunuz' diye imzala, anlamazlar…\"", "\"Yirmi yıl hemşireydim,\" dedi. \"Söylemezsem içimde kalıyor. İçimde kalınca tansiyonum çıkıyor.\"", "\"Bir komşunuz\" Şükran Hanım'mış. Grup iki gün susmuş, sonra şikâyetsiz kaldığı için şikâyet etmiş."),
  S("kenan", 3, "Komiser Kenan'ın şiir yazdığını ve bütün dergilerden ret aldığını", "\"…'emekli bir okur' diye yollamışsınız komiserim…\"", "Uzun baktı. \"İfadenizi almak zorunda bırakmayın beni,\" dedi. Sonra: \"Hangisini okudunuz?\"", "Komiser şiir yazıyormuş. Karakola iki dize asılmış, altında imza yok; el yazısı var."),
  S("cemil", 1, "Berber Cemil'in saçının peruk olduğunu", "\"…rüzgârda kapıya çıkmam ben…\"", "\"Aşçı da evde yumurta yer,\" dedi Cemil. Elini başına götürdü, düzeltti, düzelttiğini gördün.", "Cemil'in saçı perukmuş. O hafta üç müşteri kendi saçına daha iyi davranmış."),
  S("kadir", 2, "Fırıncı Kadir'in kendi ekmeğini yiyemediğini", "\"…un bana dokunuyor doktor, bana…\"", "\"Kırk yıldır kokusuyla doyuyorum,\" dedi Kadir. \"Dedem duysa fırını kapatır, beni açardı.\"", "Fırıncı Kadir ekmek yiyemiyormuş. Ertesi sabah kuyruk uzamış; herkes ekmeğini kapının önünde yemiş."),
  S("gulsum", 1, "Gülsüm Abla'nın kahve falı sözlerini bir kâğıttan okuduğunu", "\"…üç vakte kadar bitti, kâğıtta yol var…\"", "\"On iki cümle,\" dedi Gülsüm Abla, kâğıdı gösterdi. \"Hepsi de çıkar. İnsan aynı on iki şeyi bekliyor.\"", "Gülsüm Abla'nın falı kâğıttanmış. Kâğıdın fotokopisi pazarda üç liraya satılmış."),
  S("necdet", 3, "Muhtar Necdet'in bir daha aday olmak istemediğini", "\"…bu dönem son, evdekiler bilmiyor…\"", "\"Mühür ağır değil,\" dedi Necdet. \"Kapı ağır. Gece on birde çalınan kapı.\"", "Muhtar bırakacakmış. O akşam kapısını çalan beş kişi olmuş, beşi de \"bırakma\" diye."),
  S("feride", 2, "Feride Teyze'nin acı diye şurubunu sardunyaya döktüğünü", "\"…sardunyaya iyi geldi, bir kaşık daha…\"", "\"Acı,\" dedi Feride Teyze. \"Sardunya şikâyet etmiyor. Bak ne güzel açtı.\"", "Feride Teyze şurubunu sardunyaya veriyormuş. Selin Hanım ertesi sabah kapıdaymış; elinde aynı ilacın hapı, bir de boş saksı.", true),
  S("nuri", 3, "Nuri Amca'nın her pazar denize bir mektup bıraktığını", "\"…bu hafta fiyatları yazdım ona…\"", "\"Karıma,\" dedi Nuri Amca. \"Defteri o tutardı. Hesabı hâlâ ona veriyorum.\"", "Nuri Amca denize mektup bırakıyormuş. O pazar rıhtım boştu; kimse yanlışlıkla okumasın diye.", true),
  // the twelve of world/people/edebiyat.ts: whoever is a confidant of theirs is told by themselves
  S("kihano", 1, "Kihano Bey'in maaşının yarısını kitaba verip geceleri aç yattığını", "\"…ses kesilsin diye bir sayfa daha…\"", "\"Dolabım boş, rafım dolu. Karnım guruldayınca bir sayfa çeviriyorum; ses kesiliyor.\"", "Kihano Bey'in dolabında bir limon varmış, o da resim. Ertesi sabah kapısında üç tencere vardı.", true),
  S("sadik", 1, "Sadık'ın her sabah Kihano Bey'in dolabını gizlice doldurduğunu", "\"…peyniri arkaya koy, bulunca ganimet sanıyor…\"", "\"Dolabını ben dolduruyorum, bilmiyor. Bilirse bozulur; aç şövalye kitapta güzel, merdivende değil.\"", "Sadık her sabah pasajın üst katına torbayla çıkıp torbasız iniyormuş. Torba gülümsüyormuş.", true),
  S("bodrumlu", 1, "Bodrumlu'nun iki yıldır her akşam bir adama yol vermemek için sokağa çıktığını", "\"…altıyı beş geçe, yine çekildim…\"", "\"İki yıldır aynı kaldırıma çıkıyorum. Bu sefer kenara çekilmeyeceğim, diyorum. Çekiliyorum.\"", "Bodrumdaki adam iki yıldır aynı saatte aynı kaldırımda yürüyormuş. Neden, bir tek kaldırım biliyor."),
  S("naile", 3, "Naile Hanım'ın örgü sepetinde beş yıllık, kapalı bir mektup sakladığını", "\"…yünü hep onun üstüne sarıyorum…\"", "\"Bir mektup var evladım, beş yıldır sepetimin dibinde. Her yün alışımda elime değiyor.\"", "Naile Hanım'ın sepetinde bir zarf varmış; yün hep onun üstüne sarılıyormuş."),
  S("sehrazat", 1, "Şehrazat'ın her gece yalnızca uyuyamayan bir kişi için anlattığını", "\"…telefon susarsa uyudu demektir…\"", "\"Her gece bir kişi için anlatıyorum. Kim olduğunu bilmem. Sabah telefon susuyorsa uyumuş demektir; sevinirim.\"", "Radyodaki kız her gece bir kişiye anlatıyormuş. O kişi kim, sormuşlar. \"Uyuyunca söylerim,\" demiş.", true),
  S("rasit", 3, "Raşit'in Emanetçi Münir'in kesesini parkta bir taşın altına koyduğunu", "\"…dokuzuncu taş, saydım, dokuz…\"", "\"Münir'in kasasını ben açtım. Koluma yapıştı, düştü. Yaşıyor, sordum. Para taşın altında; bir kuruşuna dokunamadım.\"", "Münir düştüğü gece Raşit kıraathanenin merdivenini iki kere çıkmış. İnişini gören yok."),
  S("sahin", 2, "Şahin Bey'in karakola üç dosyayı isimsiz çözüp yolladığını", "\"…zarfa ad yazma, yazıdan tanısınlar…\"", "\"Komiserliğe üç dosya yolladım, çözülmüş, imzasız. Yazımı tanıdılar; inanmak istemediler.\"", "Karakola üç zarf gelmiş, isimsiz. Üçünde de suçlunun adı varmış, bir de imla hatası düzeltilmiş."),
  S("vedat", 1, "Dr. Vedat'ın Şahin'in dosyalarını isimsiz bir blogda anlattığını", "\"…onu biraz daha uzun boylu yazdım…\"", "\"Şahin'i isimsiz bir blogda yazıyorum. Okumuş. 'Yazan çok sıradan biri,' dedi. Üç gün neşelendim.\"", "Bir blog varmış, bir dedektifi anlatıyormuş. Yazanın doktor olduğu belliymiş: her bölümde biri üşütüyor."),
  S("pertan", 2, "Amir Pertan'ın kalın dosyasının içinin boş kâğıt olduğunu", "\"…yüz elli sayfa, bir çay lekesi…\"", "\"Elimde hiç delil yok. Size söylüyorum, çünkü inanmayacaksınız. Kih kih.\"", "Amir Pertan'ın dosyasında yüz elli boş kâğıt varmış. Bir de çay lekesi; en önemli delil o."),
  S("celasun", 2, "Celâsun'un yastığının altında bir general portresi sakladığını", "\"…yatağımı ben yaparım, zahmet etmeyin…\"", "\"Yastığımın altında bir portre var. Kim olduğunu sorma; bana bakınca dik oturuyorum.\"", "Hocanın yastığının altında bir resim varmış. Kimin, bilen yok; yastık biliyor."),
  S("merve", 3, "Merve Hanım'ın bütün mahallenin ekran görüntülerini sakladığını", "\"…saatini yaz, adını yazma…\"", "\"Bu şehirde herkesin bir ekran görüntüsü bende. Kullanmam. Kullanabilirim; aradaki farkla geçiniyorum.\"", "Merve Hanım'ın çekmecesinde mühürlü zarflar varmış, üstlerinde ad yok, saat varmış."),
  S("celil", 2, "Celil Bey'in asıl adının Celal Katık olduğunu", "\"…babam hâlâ 'bizim Celal' diyor…\"", "\"Adım Celal'di. Celal Katık. Katık, ekmeğin yanına ne varsa odur; bizde yoktu. Parayı şişeden yaptım, vergisi ödenmemiş şişeden.\"", "Asıl adı Celil değilmiş. Köyünde babası hâlâ \"bizim Celal\" diyormuş, yanındaki boş sandalyeye."),
];
/** What is felt on having kept one: once in a while, from the owner. */
export const SAKLADI = ["{ad} bugün çayını kendi ödetmedi. \"Neyin karşılığı\" dedin. \"Hiçbir şeyin,\" dedi, gözünü kaçırmadan.", "{ad} selamı biraz uzun tuttu. İçinde bir teşekkür vardı; ikiniz de adını koymadınız.", "{ad} başkasının yanında sana \"o bizdendir\" dedi. Bizden olmanın ne demek olduğunu bir sen bildin."];
/** Saying it to the owner's face: what is offered, and what comes of it. */
export const YUZ: Record<"sakla" | "iste" | "yardim", { label: string; ok: string[]; bad: string[] }> = {
  sakla: { label: "Kimseye söylemem. Bil istedim.", ok: ["Omuzları bir parmak indi. \"Sağ ol,\" dedi. O kelimeyi ucuz kullanmaz."], bad: ["\"Kim söyledi sana?\" dedi. Söylemedin. Cevabı yüzünde aradı, bulamadı, aramayı bırakmadı."] },
  yardim: { label: "Yapabileceğim bir şey var mı?", ok: ["Bir süre düşündü. \"Dinlemen yeter,\" dedi, sonra yarım saat anlattı. Dinlemek de yoruyormuş; iyi bir yorgunluk."], bad: ["\"Var,\" dedi. \"Unut.\" Unutmaya söz verdin; o da inanmaya."] },
  iste: { label: "Susmanın bir karşılığı olmalı.", ok: ["Parayı saydı, masaya koydu, eli masada kaldı. \"Bu ilk ve son,\" dedi. Selamı da o masada kaldı."], bad: ["\"Söyle,\" dedi. \"Söyle de kim olduğun da duyulsun.\" Söyleyemedin; duyulan da o oldu."] },
};
/** Handing one on: to whom it can be told, and what is had for it. */
export const ANLAT: { who: string; verir: "sir" | "para" | "iyilik"; soz: string }[] = [
  { who: "muzeyyen", verir: "sir", soz: "\"Aaa,\" dedi Müzeyyen Teyze, bir sandalye çekti. \"Dur, ben de sana bir şey söyleyeyim.\"" },
  { who: "sukran", verir: "sir", soz: "\"Bunu gruba yazmam,\" dedi Şükran Hanım. Yazmadı. Aradı; tek tek." },
  { who: "cemil", verir: "sir", soz: "Cemil makası bıraktı. \"Bu koltuktan çıkmaz,\" dedi. Koltuktan çıkmadı; kapıdan çıktı." },
  { who: "ismet", verir: "para", soz: "\"Kaynağım güvenilir diyebilir miyim?\" dedi İsmet Bey. Bir zarf uzattı; Posta'nın bütçesi, bozuk para." },
  { who: "sedat", verir: "iyilik", soz: "\"Bunu bana söylediğini unuturum,\" dedi Sedat Reis. \"Söylediğini unutmam.\"" },
];
/** It gets out by itself: a glass too many, a bad face for lying, an evening too long. */
export const AGIZ: Tale = { id: "agiz", text: "Masada laf lafı açtı. {kim} \"sen bir şey biliyorsun\" dedi. Biliyordun: {soz}. Dilinin ucuna geldi, ucunda oturdu, bacak bacak üstüne attı.", ways: [
  ["Lafı değiştir", ["maske", 5], "\"Hava da ne garip,\" dedin. Hava garip değildi ama kimse itiraz etmedi. Sır yerine döndü.", "m2 y1", "\"Hava garip\" derken sesin garipti. {kim} gülümsedi; yarısını anladı, öbür yarısını tamamladı.", "!kacti"],
  ["\"Ben söyleyemem\"", null, "\"Söyleyemem\" dedin. Söylenmeyen şey masanın ortasında durdu. Kimse almadı.", "m-1 y2 i1"],
  ["Söyle gitsin", null, "Söyledin. Bir an hafifledin. Sonra {kim} \"kimseye söylemem\" dedi ve sen o cümleyi tanıdın.", "!kacti m2 y-4"]] };
/** Whoever it was finds out who said it. */
export const DUYDU: Tale = { id: "duydu", text: "{ad} yolunu kesti. Bağırmadı. \"Bunu bir tek sen biliyordun,\" dedi. Sokaktan bir araba geçti; ikiniz de geçmesini beklediniz.", ways: [
  ["\"Ben söyledim. Özür dilerim\"", null, "Uzun baktı. \"Söylemen, söylemenden iyi,\" dedi. Hangisinin hangisi olduğunu ikiniz de bildiniz.", "l8 y5 m-2"],
  ["\"Ben değildim\"", ["maske", 6], "\"Değildin demek,\" dedi. İnandı mı, yorgun muydu, belli değil. Gitti.", "m-2 y-3", "\"Yalan söylerken kulağın kızarıyor,\" dedi. Kulağın o an kızardı.", "l-18 i-3 m-4"],
  ["\"Haklarında konuşulsun istemiyorsan yapmasaydın\"", null, "Bir şey demedi. Ertesi sabah selamını almadı, sonraki sabah da.", "l-26 y-5"]] };

/** What can be asked of somebody who owes one a kindness: whom, what, and what is done about it (sim/people/secret.ts: ISTE). */
export const ISTE: { id: string; who: string[]; label: string; said: string }[] = [
  { id: "indirim", who: ["hatice", "emre", "nuri", "zeki", "songul", "sami", "ilyas", "kadir", "hikmet", "riza", "tuncay", "zeliha", "bayram", "kamil"], label: "Bu hafta bana bir güzellik yapsan?", said: "\"Bir hafta,\" dedi. \"Sonra yine müşterisin.\" Fiyat bir hafta kuşluk vakti gibi." },
  { id: "bilet", who: ["gulay"], label: "Cebim boş, karşıya geçmem lazım.", said: "\"On geçişlik yazdım,\" dedi Gülay. \"Kime, sorma. Sen de sorma.\"" },
  { id: "kira", who: ["halil", "necdet", "ismet", "nurettin", "muzeyyen", "feride"], label: "Ev sahibiyle benim için konuşur musun?", said: "Konuştu. Yarım saat sürmüş, yirmi dakikası torunlarmış. Kiranın günü on gün ileri gitti." },
  { id: "referans", who: ["meltem", "aylin", "burak", "okan", "selin", "nurettin"], label: "Bir işe gireceğim; adını verebilir miyim?", said: "\"Ver,\" dedi. \"Arayana senden iyi bahsederim. Zor olmayacak.\"" },
  { id: "omuz", who: ["ferhat", "erkan", "baris", "mahmut", "kaan", "yusuf"], label: "Ağır bir işim var, omuz verir misin?", said: "Geldi, taşıdı, çayı ayakta içti. Senin belin düz kaldı; onunki de alışkın." },
  { id: "goz", who: ["cemal", "derya"], label: "Şu ara adım çok geçiyor. Bir iyi söz?", said: "\"Yalan yazmam,\" dedi. \"Ama iyi bir şey de gördüm, onu da yazarım.\" Bir satır yazdı; satır işe yaradı." },
  { id: "sofra", who: ["gulsum", "zeliha", "sukran", "muzeyyen", "hatice", "feride", "gulay"], label: "Bu akşam yalnız yemek istemiyorum.", said: "\"Beş dakikaya sofra kurulur,\" dedi. Kırk dakika sürdü; kırk dakikanın kendisi iyi geldi." },
  { id: "ders", who: ["meltem", "nurettin", "hasan", "arif", "hikmet"], label: "Bana bildiğin bir şeyi öğretsen?", said: "Bir saat gösterdi, yarım saat azarladı. İkisi de öğretti." },
];
/** And what is asked back, by somebody to whom one is owed. */
export const RICASI: Tale[] = [
  { id: "tasin", text: "{ad} aradı. \"Bir ricam olacak.\" Sonra sustu; susuşunun içinde geçen aydan bir gün vardı. Bir dolap taşınacakmış, üçüncü kata, asansör kısa boylu.", ways: [
    ["Git, taşı", ["beden", 4], "Dolap döndü, merdiven dönmedi, ikiniz döndünüz. Sonunda dolap odada, sen sahanlıkta oturdun.", "l10 m2 e-20 !odendi", "Dolabın kapağı elinde kaldı, belin merdivende. \"Olsun,\" dedi, kapağa bakarak.", "l5 s-6 e-24 !odendi"],
    ["Hamal tut", null, "İki kişi geldi, yirmi dakika sürdü. Rica paraya dönünce biraz küçülüyor; yine de dolap yerinde.", "l4 p-45 !odendi"],
    ["\"Bu ara olmaz\"", null, "\"Olsun,\" dedi. Olmadı aslında; ikiniz de duydunuz.", "l-12 y-3"]] },
  { id: "kefil", text: "{ad} bir kâğıtla geldi. \"İmza değil, isim,\" dedi. Yeğenine bir oda bulunmuş, ev sahibi \"tanıyan biri var mı\" demiş. Kâğıtta senin için bir boşluk bırakmış.", ways: [
    ["Adını yaz", null, "Yazdın. Yeğen iki yıl kalmış o odada, bir gün bile geciktirmemiş; bunu iki yıl sonra öğreneceksin.", "l12 y3 !odendi"],
    ["\"Önce yeğenle konuşayım\"", ["zihin", 4], "Konuştun. Oda için değil, odadan sonrası için bir plan yaptınız. {ad} dinledi, ikinize de çay koydu.", "l14 m3 !odendi", "Sorduğun sorular uzun sürdü; oda başkasına gitmiş. \"İyi niyetle,\" dedi {ad}. Kötü bitti demenin kibarı.", "l-5 m-2"]] },
  { id: "bekle", text: "{ad}: \"Yarın doğalgazcı gelecek, ben hastanedeyim. Evde biri olsa.\" On ile on yedi arası. Yani bütün gün; yani bir gün.", ways: [
    ["Bekle", null, "Doğalgazcı on yedide geldi, on yedi çeyrekte gitti. Bütün gün bir evin sessizliğini dinledin; saat yanlış çalışıyormuş, onu da kurdun.", "l12 m1 e-12 y3 !odendi"],
    ["Bir komşuya sor", ["karizma", 5], "Üst kat bekledi, sen teşekkürü topladın, yarısını yukarı çıkardın.", "l8 i1 !odendi", "Kimse yoktu. Gazcı kapıya bir kâğıt yapıştırdı: \"Geldik, yoktunuz.\"", "l-8 m-2"]] },
  { id: "yalan", text: "{ad}: \"Dün akşam bendeydin. Sorarlarsa.\" Kim soracak, söylemedi. Söylemeyişi uzun sürdü.", ways: [
    ["\"Kimse sorarsa ne diyeceğimi bilmem lazım\"", ["zihin", 5], "Anlattı. Kardeşinin doğum gününü unutmuş, sana sığınmış. Kardeşini aradınız, birlikte. Yalan boşta kaldı.", "l12 y4 m3 !odendi", "\"Boş ver,\" dedi. Boş verilen şeyin sesi bir süre geldi.", "l-3"],
    ["\"Tamam\"", null, "Kimse sormadı. Bir hafta boyunca sorulmasını bekledin.", "l7 y-3 m-1 !odendi"],
    ["\"Olmaz\"", null, "\"Haklısın,\" dedi. Haklı olmak o akşam pek ısıtmadı.", "l-8 y3"]] },
  { id: "bebek", text: "{ad} kapıda, elinde bir saksı. Saksıda, onun demesiyle, \"en huysuz menekşe\". Üç hafta yok; menekşenin haberi yok.", ways: [
    ["Al, bak", ["irade", 4], "Üç hafta her sabah konuştun. Menekşe açtı. Sahibi gelince ikisi birden sana baktı.", "l12 m4 !odendi", "Fazla su verdin; sevgi de fazla gelirmiş. Döndüğünde yaprağı üçtü. \"Alışık,\" dedi.", "l3 m-2 !odendi"],
    ["\"Bende kaktüs ölür\"", null, "Güldü. Menekşeyi üst kata bıraktı. Üst kat hâlâ anlatıyor.", "l-4"]] },
  { id: "soyle", text: "{ad}: \"Kocaman bir laf ettim, geri alamıyorum. Sen gitsen, sen söylesen?\" Lafı kime ettiğini söyledi. İkisini de tanıyorsun; ikisinin de kapısı var.", ways: [
    ["Git, söyle", ["karizma", 5], "Söyledin. Karşı taraf \"kendi gelsin\" dedi. Geldi. Kapının arkasını kimse duymadı ama çay iki kere tazelendi.", "l14 i4 y3 !odendi", "Söylerken kelimenin birini değiştirdin; değişen kelime büyüdü. Şimdi iki kişi sana küs.", "l-10 i-2 m-3"],
    ["\"Laf senin, yol da senin. Kapıya kadar gelirim\"", null, "Kapıya kadar gittin. Zili o çaldı. Sen merdivende bekledin; bazen iş o kadar.", "l12 y5 m2 !odendi"]] },
];
/** Somebody knows something of the player. */
export const BENIM: { id: string; soz: string }[] = [
  { id: "sabika", soz: "dosyandaki satırı" }, { id: "huy", soz: "akşamları neyle uğraştığını" }, { id: "kutu", soz: "yatağın altındaki kutuyu" }, { id: "kibrit", soz: "Kibrit'te bir adın olduğunu" }, { id: "borc", soz: "Keten Sokak'taki borcu" }, { id: "is", soz: "gece işlerini" },
];
export const BILIYOR: Tale = { id: "biliyor", text: "{ad} çayını bitirdi, bardağı ters çevirdi. \"Biliyorum,\" dedi. Sustun. {benim} biliyormuş; sesinde ne tehdit vardı ne müjde. \"Kimseye söylemedim. Söylemem de herhalde.\" O \"herhalde\" masada kaldı.", ways: [
  ["\"Sağ ol. Borcum olsun\"", null, "\"Borç yazma,\" dedi. Yazmadı. İkiniz de ezberlediniz.", "l6 m-1 !borclu"],
  ["Anlat, baştan", ["irade", 5], "Anlattın. Yarısında o da bir şey anlattı. Kalkarken ikinizin de ceketi hafifti.", "l14 m5 y4", "Anlatırken sesin gitti. \"Sonra,\" dedi. Sonrası gelmedi; ama gelecek gibi durdu.", "l5 m-1"],
  ["Bir şey koy masaya", null, "Zarfı itti. \"Beni yanlış anlamışsın,\" dedi. Doğru anlamış olmayı dilerdin.", "l-12 m-3 p-60 y-3"]] };
