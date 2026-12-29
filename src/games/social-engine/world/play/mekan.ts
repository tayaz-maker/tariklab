// The words of what a kind of place does by itself wherever it stands (sim/play/mekan.ts); what is said in one of them alone is written with its quarter
// (world/areas/<il>/<ilçe>/<yer>.mekanlar.ts). `{s}` who sings, `{g}` who waits on one, `{k}` who stands at the door, `{p}` what is played, `{a}` a name.

/** A pavyon: a table that is opened, a bill nobody mentions, a singer who has sung the same song for twenty years as if it had happened to her today. */
export const PAVYON = {
  masa: [
    "{g} masayı sildi, çerezi koydu, iki kadeh getirdi. “Kimse gelmeyecek,” dedin. “Gelmezse ikisi de senin abi.”",
    "Kırmızı örtü, küçük lamba, büyük kül tablası. {g} seni sahneyi gören masaya aldı. O masaya bakan garson da oymuş.",
    "Sandalyeyi çektin. Saz bir an durdu, sonra senin için baştan aldı. Herkes için baştan alırmış.",
  ],
  sise: [
    "Şişe geldi, kovası bile var. Fiyatını sormadın. {g} de sormadığını not etti.",
    "“Aynısından mı abi?” “Aynısından.” Aynısı değildi, etiketi daha pahalıydı.",
    "Mantar tavana gitti. Yan masa alkışladı. Alkış da hesaba yazılıyor mu, düşünmedin.",
    "{g} kadehi doldururken yüzüne baktı. “Hayırdır abi, kim üzdü seni?” Üç kişi saydın.",
  ],
  istek: [
    "Peçeteye “{p}” yazdın. {s} okudu, sana baktı, gözünü kapatıp söyledi. Salonda bir tek sen vardın.",
    "{s} “bu da şu köşedeki yalnız beye” dedi. Dört köşede dört yalnız bey vardı, dördü de kalktı.",
    "“{p}” başlayınca {g} tepsiyi bıraktı. Yirmi yıldır her gece dinliyormuş, yine de bıraktı.",
    "{s} ikinci kıtada sustu, salon söyledi. Sen sözlerini bilmediğini üçüncü kıtada fark ettin, söylüyordun.",
  ],
  istekKadin: [
    "{s} “bu da şu köşedeki yalnız hanıma” dedi. Salon ayağa kalktı, sen oturdun.",
  ],
  oyunIyi: ["Oyun havası çalınca yer açıldı. Omuzların Ankaralı çıktı, kimse nereli olduğunu sormadı.", "Kaşıklar elinde susmadı. Bir amca ceketini çıkardı, önüne geçti. Karşılıklı bitirdiniz, sarıldı."],
  oyunOrta: ["Kollar iyiydi, ayaklar takip etti. Yarısında {g} de katıldı, tepsi elinde.", "Dönüşü kaçırdın, bir masa tuttu. “Olur öyle,” dediler, öyle devam ettin."],
  oyunKotu: ["Kaşığın biri orkestraya uçtu. Klarnetçi yakaladı, ritmi bozmadı.", "Oynadın denebilir. {s} mikrofona “hevesine kurban” dedi. İyi bir şey miydi, bilemedin."],
  // somebody who sits down at one's table: of age, at work, and nobody's fool. A little is told every time.
  konuk: [
    "“Adım Yonca,” dedi. “Gerçek adımı hesabı ödeyince de söylemem.” Meyve suyunu bitirdi, seni dinledi. Dinlemek de işmiş.",
    "Yonca bu gece kendi sandalyesini çekti. Açıköğretimde muhasebe okuyormuş. “Buranın hesabını bir ben anlıyorum.”",
    "Sınavı varmış. Masanın altında not kâğıdı duruyor. Amortismanı sen sordun, o anlattı, {g} ikinize de çay getirdi.",
    "Yonca bugün parfümsüz. “Son hafta,” dedi. “Yenimahalle’de büro buldum. Adım kapıda yazacak, gerçeği.”",
  ],
  konukSon: "Yonca’nın masası boş. {g} bir kartvizit bıraktı. Mali müşavir. Adını ilk kez okudun, güzel admış.",
  konukYeni: ["Yanına oturan bu gece başka biri. Yonca’yı sordun. “O artık fatura kesiyor abi,” dedi, gururla."],
  sor: ["{g} kulağına eğildi. “Şimdilik {tl}.” Şimdilik kelimesini iki kere söyledi.", "{g} adisyonu ters koydu. Çevirdin. {tl}. Tekrar ters çevirdin, değişmedi."],
  hesap: ["Hesap küçük bir tabakta geldi, yanında naneli şeker. Rakam şekerden büyüktü: {tl}.", "{g} hesabı bırakıp iki adım geri çekildi. Tecrübeli bir mesafe. {tl}."],
  ode: ["Ödedin. {g} ceketini tuttu, {k} kapıyı. Bir karanfil verdiler, onu saymamışlar.", "Parayı saydın, üstünü almadın. Yukarı çıkınca şehir çok sessizdi."],
  itirazIyi: "“Ben bu kuruyemişi yemedim,” dedin. {g} bir tabağa, bir sana baktı. “Yan masanınmış abi.” Yan masa boştu. Hesap düştü: {tl}.",
  itirazKotu: "“Bu ne?” dedin. {k} merdivenin başında bir basamak indi. Yalnız bir basamak. Rakam birden makul göründü.",
  tanidik: "Bir isim söyledin. {k} başını kaldırdı. “Baştan söylesene kardeşim.” Hesabı ortadan böldüler: {tl}.",
  tanidikYok: "Bir isim söyledin. {k} düşündü. “Tanımam. O da seni tanımaz,” dedi. Hesap yerinde.",
  yaz: "{g} defteri açtı, adını yazdı, altını iki kere çizdi. “Üç gün abi.” Üç, burada bir sayıdan fazlası.",
  kapandi: "Işıklar yandı. Herkes biraz daha yaşlı göründü. {g} hesabı deftere yazdı: {tl}. “Üç gün abi.”",
  kactin: "Merdiveni ikişer çıktın. Arkandan kimse koşmadı. {k} yalnızca adını söyledi, sakin sakin. Deftere yazmışlar: {tl}.",
  bekler: ["{k} karşı kaldırımda. Sigara içiyor. Başka hiçbir şey yapmıyor, üç saattir.", "Kapında bir karanfil. Kartında bir rakam yazıyor. Karanfil hâlâ taze."],
  borcOde: "{g} defterdeki adının üstünü çizdi. “Dert ettin mi abi?” Ettin. “Etmeseydin,” dedi, {tl} saydıktan sonra.",
};
/** What is played for the floor; as old as the hills, everybody's. */
export const OYUN_HAVASI = ["Misket", "Fidayda", "Hüdayda", "Yandım Şeker", "Mor Koyun"];

export const PIST = {
  iyi: ["Pistte yer yoktu, senin için oldu. İki şarkı boyunca kimse telefona bakmadı.", "Ritim değişti, sen değişmedin, ritim sana döndü. Kabindeki parmağını kaldırdı.", "Işık her vurduğunda başka bir yerdeydin. Hepsinde iyi görünüyordun."],
  orta: ["Fena değildi. Bir ara ritim seni aradı, bulunca ikiniz de sevindiniz.", "Yanındakinin ayağına bastın, o da sana. Yanlışlıkla bir dans çıktı ortaya."],
  kotu: ["Kolun başkasının içkisine çarptı. Üçünüz de özür dilediniz, içki dahil.", "Şarkı bitti, sen devam ettin. Sonra yine başladı, bu sefer sen durdun."],
};
export const ICKI = {
  bira: ["Bardak buğulu geldi, masada bir halka bıraktı. Halkayı parmağınla bozdun.", "İlk yudum hepsini anlattı, ikincisi tekrardı.", "Barmen köpüğü bıçakla aldı. Gereği yoktu, güzeldi."],
  raki: ["Suyu ekledin, beyazladı. Masa da biraz yumuşadı.", "Kadeh kalktı, göz göze gelindi, sonra içildi. Sırası böyleymiş.", "Bir lokma kavun, bir yudum. Garson acele etmediğini görünce sevindi."],
  su: ["Buzlu bir su. Gecenin en akıllı bardağı.", "Suyu dikip içtin. Yarınki sen teşekkür etti."],
};
export const YIKAN = {
  hamam: ["Göbek taşı sıcak, kubbe damlıyor. Kese bir tur döndü, geçen aydan kalan sen aktı gitti.", "Tellak omzuna vurdu. “Sen epeydir gelmiyordun.” İlk gelişindi, haklıydı.", "Köpük bir bulut gibi geldi, altında kayboldun. Çıktığında adını bir an düşündün."],
  kaplica: ["Su kırk derece. Dizlerin bir şey söyledi, uzun zamandır ilk kez teşekkürdü.", "Yanındaki amca gözünü açmadan “kaçıncı gün?” dedi. İlk. “Yirmi bire tamamla.”", "Buharın içinde herkes aynı yaşta. Çıkınca herkes kendi yaşını geri aldı."],
};
export const KUREK_ = { iyi: ["Kürekler aynı anda girdi, aynı anda çıktı. Bir ördek yarıştı, bıraktı.", "Kıyıdakiler küçüldü. Sesleri geldi, dertleri gelmedi."], orta: ["Bir daire çizdin. İsteyerek çizdiğini söyledin, kayık da sustu.", "Ortada durup kürekleri bıraktın. En iyi yeri orasıymış."], kotu: ["Kürek boşa gitti, sırtına su geldi. Sahibi kıyıdan “ters oturdun” diye seslendi."] };
export const PEDAL = ["Rüzgâr önce karşıdan geldi, sonra arkana geçti. Dönüşte hiç pedal çevirmedin.", "Zincir ses çıkardı, sen de bir şarkı. Uydu.", "Önünden bir çocuk geçti, dört tekerle. Dönüp güldü."];
export const PAZAR = {
  gunduz: ["Domatesi sen seçecektin, o seçti, daha iyisini seçti. Filenin dibine ezik bir tane de koymuş, dürüstçe.", "“Tadına bak abi.” Üç tezgâhta baktın, açlığın yatıştı, yine de aldın."],
  aksam: ["Akşam pazarı. Tartıya koymadan poşete doldurdu. “Gözümle ölçtüm, senin lehine.”", "“Batan geminin malları!” Gemi batmamış, tezgâh toplanıyor. File yarı fiyatına doldu."],
};
export const HAL_ = { kasa: ["Kasalar kamyondan omzuna, omzundan tezgâha. Gün doğarken elin portakal kokuyordu.", "Sabaha karşı şehir burada uyanıyor. Yüz kırkıncı kasada sen de uyandın.", "Usta çayı uzattı. “Belin yarın konuşur.” Belin o gün konuştu."] };
export const SANAYI_ = ["Usta kaputu açtı, başını salladı, kapattı. Bir daha açtığında gülüyordu. “Bu kolay.”", "Üç dükkândan üç usta geldi, üç ayrı teşhis koydu, bir çay içti. Motor çalıştı."];
export const BALON = { iyi: ["Üç balon, üç patlama. Tezgâhtar pelüşü verirken içi yandı.", "Tüfeğin namlusu eğriymiş. Sen de öyle nişan aldın, tuttu."], kotu: ["Balonlar yerinde. Bir tanesi rüzgârdan patladı, onu sana saydı, acıdı.", "Tezgâhtar “az kaldı” dedi. Yirmi yıldır herkese az kalıyor."] };
export const POTA_ = { iyi: ["Top fileyi öptü, sesi bütün sahaya yetti. Kenardaki çocuklar saymaya başladı."], orta: ["Biri girdi, biri çemberi dolaştı, girmedi. O dolaşan akşama kadar aklında kalır."], kotu: ["Pota yüksek, sen değil. Bir çocuk topu getirdi, “dizlerinden at abi,” dedi."] };
/** Somebody one had only seen before. */
export const TANIS = ["{a} da oradaymış. Bir laf attı, sen tuttun. Artık adını biliyorsun.", "{a} el salladı. Arkana baktın. Sana el sallıyormuş. Tanıştınız."];
export const SESSIZ_TANIS = ["{a} da oradaymış. Çıkışta tanıştınız.", "Çıkışta {a} ile selamlaştınız. Birbirinize adınızı söylediniz."];
export const MUDAVIM = "Artık seni soruyorlar. Müdavime hesap biraz eksik yazılır.";
export const DEDIKODU = ["{ad} dün akşam {yer} tarafında görülmüş. Keyfi yerindeymiş.", "{ad} için “oranın müdavimi olacak” demişler. {yer} için iyi mi kötü mü, bilinmez."];
