// What somebody inside says of an evening, and what can be said back. It never shouts. It has thirteen things to say and picks the one the day has
// made room for; and against each of them there is one answer that only holds if it is true tonight (sim/body/habit.ts: TRUE), one that has to be stood
// by, and always somebody who picks up a telephone. Three evenings of the calendar are its own: the seventh, the fourteenth and the twenty-first.
// {n} days clean, {es} whoever one lives with, {kim} somebody who waits.
export type Laf = {
  soz: string[];
  /** The strong answer: how it is said, what comes of it when it is true, and when it is not. */
  g: [string, string, string];
  /** The one that takes a will. */
  o: [string, string, string];
};
export const SES: Record<string, Laf> = {
  sadece: {
    soz: ["Yalnız bu akşam. Yarından tezi yok, yarın bırakırsın.", "Bir tane. Sayı bile değil, bir."],
    g: ["\"Bunu geçen sefer de söyledin\"", "Sustu. Geçen seferi hatırlayan sevilmez.", "\"Ne geçen seferi? Kaç gündür uslusun,\" dedi. Haklıydı; daha kötüsü, keyfi yerindeydi."],
    o: ["\"Yarın gelince yarına bakarız\"", "Yarını ona bıraktın, akşamı vermedin.", "\"Tamam, yarın,\" dedi. Saate baktınız: on ikiyi geçmişti."],
  },
  hakettin: {
    soz: ["Bütün gün çalıştın. Herkesin bir ödülü var, seninki neden çay?", "Sırtın ağrıyor. Bunu kim gördü? Ben gördüm."],
    g: ["\"Ödülüm cebimde: bugünün parası\"", "Cebine baktı. Para ses çıkarmadı ama oradaydı.", "\"Hangi para?\" Bugün çalışmamıştın. O bunu ajandadan takip ediyormuş."],
    o: ["\"Hak etmek başka, istemek başka\"", "İki kelimenin arasına bir gece sığdı.", "\"Kelime oyunu,\" dedi. Kelimelerde o da iyiymiş."],
  },
  berbat: {
    soz: ["Bugün berbattı. Gecesi de mi öyle olsun?", "Böyle bir günün üstüne başka ne iyi gelir?"],
    g: ["\"Birine anlattım, hafifledi\"", "\"Kime?\" dedi. Söyledin. Bir daha sormadı.", "\"Kime anlattın?\" Bugün kimseyle konuşmamıştın. Duvar da seni ele verdi."],
    o: ["\"Kötü gün geçer, sabah yenisi gelir\"", "Geldi. Sabah. Yenisi.", "\"Sabaha çok var,\" dedi, sandalye çekti."],
  },
  kontrol: {
    soz: ["{n} gündür dayanıyorsun. Bu, istediğin an durabildiğini göstermez mi? Göster.", "Bağımlı dediğin böyle mi olur? Baksana sana."],
    g: ["\"Tek başıma durmadım ki\"", "Onların adını saydın. Adları duyunca ufaldı.", "\"Kim var yanında?\" Kimseye söylememişsin. Soru evde dolaştı, açık kapı bulamadı."],
    o: ["\"Duruyorum işte. Gösterdim\"", "Durdun. Gösterdin.", "\"Kanıtla,\" dedi. Kanıtlamak uzun sürdü, o kısa kesti."],
  },
  anlamaz: {
    soz: ["Kimse seni anlamıyor. Bir ben varım; ben de buradayım.", "{es} uyuyor. Uyuyan anlamaz."],
    g: ["\"Anlattım. Dinledi\"", "\"Ne dedi?\" \"Bir şey demedi, dinledi.\" Bunu anlayamadı.", "Anlatmamıştın. \"Anlatsan da anlamaz,\" dedi. Denenmemiş şeyler böyle bilinir."],
    o: ["\"Anlamıyorsa yarın bir daha anlatırım\"", "Yarın diye bir şey olması onu yordu.", "\"Yarın,\" dedi. \"Hep yarın.\""],
  },
  cuma: {
    soz: ["Hafta sonu. Herkes dışarıda, herkes gülüyor. Sen perde kapatıyorsun.", "Cumartesi gecesi çay mı? Çayın bile canı sıkılıyor."],
    g: ["\"Ben de bir şey yaptım bugün\"", "Ne yaptığını anlattın. Uzun anlattın; gitti.", "\"Ne yaptın?\" Düşündün. Düşünmen uzun sürdü."],
    o: ["\"Kimse sabah benim yerime uyanmıyor\"", "Sabah kendi yerine uyandın.", "\"Sabah pazar,\" dedi. Takvim onun tarafındaydı."],
  },
  para: {
    soz: ["Cebinde para var. Cepte duran para küser.", "Para var, dert var. Birini öbürüne harca."],
    g: ["\"Var, çünkü {n} gündür sana vermiyorum\"", "Hesabı duyunca yüzü düştü. İyi hesaptı.", "\"Geçen gün kime verdin peki?\" Hesap şaştı, sen de."],
    o: ["\"Dursun. Duran paraya bakmak da bir şey\"", "Baktın. Sahiden bir şeymiş.", "Bakarken saydın, sayarken düşündün, düşünürken o konuştu."],
  },
  batti: {
    soz: ["Zaten dibe vurdun. Dipte bir tane daha ne fark eder?", "Bir kere kaydın. Kayanın temizi mi olur?"],
    g: ["\"Dipteki biri bugün işe gitmezdi\"", "Gitmiştin. Bunu o da biliyordu.", "Gitmemiştin. \"Dip dediğin böyle,\" dedi, yer gösterdi."],
    o: ["\"Fark eder. Bir eksik, bir eksiktir\"", "Bir eksik kaldı. Gece onu saydı.", "\"Bu saatte matematik yapılmaz,\" dedi."],
  },
  uyku: {
    soz: ["Böyle uyuyamazsın. Yalnızca uyumak için. İlaç niyetine.", "Tavana bakıyorsun. Tavan da sana. Kaç saat böyle?"],
    g: ["\"Bugün bedeni yordum, uyur\"", "Yorgunluk ondan ağır çıktı. Uyudun.", "\"Neyle yordun?\" Kapıdan bakkala gidip gelmiştin. Bacakların da güldü."],
    o: ["\"Uykusuzluktan ölen yok, sıkılan var\"", "Sıkıldın. Dörtte uyudun; sıkıntıdan.", "Saat iki. Saat üç. \"Ben demiştim,\" dedi üç buçukta."],
  },
  davet: {
    soz: ["{kim} bekliyor. Ayıp olur; ayıbı sen sevmezsin.", "Masada yerin boş. Boş sandalye konuşulur."],
    g: ["\"Bu akşam sözüm yok kimseye\"", "Yoktu. Masa sensiz de masaymış.", "Vardı. Telefon masada yüzüstü duruyordu; üç cevapsız."],
    o: ["\"Beklesinler. Beklemek öldürmez\"", "Beklediler. Öldürmedi.", "\"Uğra, çık,\" dedi. Uğrayan çıkmaz; bunu ikiniz de biliyorsunuz."],
  },
  kimse: {
    soz: ["Kimse bilmiyor. Bilinmeyen şey olmamış sayılır.", "Perde kapalı, kapı kilitli. Sen, ben, gece."],
    g: ["\"Bilen var. Yarın yüzüne bakacağım\"", "Yarınki yüzü düşündün. O yüzün önünde ne varsa küçüldü.", "\"Kim?\" Kimse bilmiyordu. Haklı olduğu akşamlar en uzunu."],
    o: ["\"Ben biliyorum. Kalabalık sayılır\"", "Sayıldı.", "\"Sen ağzı sıkısındır,\" dedi."],
  },
  hedef: {
    soz: ["Yılbaşında deftere bir şeyler yazmışsın. Yazdığını sen de okumadın.", "Bir hedefin vardı senin. Selam söyledi; taşınmış."],
    g: ["\"Defterde yazıyor. Vazgeçmedim\"", "Defteri açtın, gösterdin. Yazı senin yazındı.", "Defteri açtın. Boş sayfalar onu haklı çıkardı."],
    o: ["\"Defter benim, boşu da benim\"", "Boş sayfaya bugünün tarihini attın.", "\"Güzel defter,\" dedi. Kapattı."],
  },
  hissetme: {
    soz: ["Bunu hissetmek zorunda değilsin. Bir düğmesi var; yerini biliyorsun.", "İçin daralıyor. Pencere açarak olmuyor bu işler."],
    g: ["\"Hissediyorum ve ayaktayım\"", "Ayaktaydın. Bunun bir yüksekliği varmış.", "Oturuyordun. \"Ayakta mı?\" dedi, eğilip baktı."],
    o: ["\"Geçer. Sen de geçersin\"", "Geçtiniz. Önce o.", "\"Ben geçmem,\" dedi, \"ben buralıyım.\""],
  },
  // the three evenings it has been waiting for
  s7: {
    soz: ["Bir hafta oldu. Yedi gün! Bu kutlanmaz mı? Bir tane; pasta niyetine."],
    g: ["\"Kutladım. Bilenlerle\"", "Herkes aynı sayıyı söylemişti, hepsinin sesi başkaydı. Bir tek onun sesi aynı kaldı.", "\"Kiminle?\" Kimse bilmiyordu ki. Bir hafta, şahitsiz, odanın ortasında durdu."],
    o: ["\"Yedi günü bir akşama bozdurmam\"", "Bozdurmadın. Bütün para, cepte.", "\"Bozdurmak başka, harcamak başka,\" dedi. Onda laf çok, saat geç."],
  },
  s14: {
    soz: ["İki hafta tertemiz. Demek ki bir derdin yokmuş. Sağlam insan arada bir yapar; herkes yapar."],
    g: ["\"Tokum, dinlendim, kızgın değilim, yalnız değilim\"", "Dört kapıyı yokladı, dördü de kapalıydı.", "Dördünü de saydın. Biri açıkmış; oradan girdi."],
    o: ["\"Sağlamım. O yüzden hayır\"", "Kısa cümle, uzun gece. Cümle yetti.", "\"Sağlamsan korkma,\" dedi. Buna cevap ararken akşam bitti."],
  },
  s21: {
    soz: ["Üç hafta. Bitti bu iş, kurtuldun. Bana ihtiyacın yok. Vedalaşalım mı? Bir tane, veda niyetine."],
    g: ["\"Sana verecek üç cevabım birikti\"", "Sıraladın. Üçüncüde ceketini aldı.", "Hiçbirini hatırlayamadın. \"Not alsaydın,\" dedi."],
    o: ["\"Vedasız da gidilir\"", "Gitti. Kapıyı da çekti; ilk defa.", "\"Ayıp,\" dedi. Ayıp olmasın diye kalan çok olmuştur."],
  },
};
/** What a pair of hands can do instead. `anne`: only for whoever still has one to ring up. */
export const OYALA: { id: string; need?: "anne" | "ev"; label: string; ok: string; bad: string }[] = [
  { id: "bulasik", need: "ev", label: "Bulaşıkları yıka, kuruları da", ok: "Kuruları yıkarken geçti. Bardaklar bunu iki gün konuştu.", bad: "Son bardakta durdun. Bardak da durdu." },
  { id: "foto", label: "Eski fotoğrafları sıraya diz", ok: "Sekizinci fotoğrafta biri gülüyordu. Senmişsin.", bad: "Üçüncü fotoğrafta o masa vardı. Kapattın, kapanmadı." },
  { id: "tur", label: "Apartmanın etrafını üç kere dön", ok: "Üçüncü turda Bekçi Cemal selam verdi. Dördüncüyü dönmedin; bakıyordu.", bad: "İkinci turda köşenin ışığı yanıyordu. Köşeyi erken döndün." },
  { id: "cay", need: "ev", label: "Çay demle, biri gelecekmiş gibi", ok: "Gelen olmadı, çay iyiydi.", bad: "İki bardak koydun. İkincisine o oturdu." },
  { id: "dugme", label: "Ceketin düğmesini dik", ok: "Düğme sağlam oldu; öbürlerini de söküp diktin. Saat iki olmuş, geçmişti.", bad: "İplik iğneden üç kere kaçtı. Dördüncüde sen kaçtın." },
  { id: "radyo", label: "Radyoda çalışan bir istasyon ara", ok: "Biri başka bir denizin hava durumunu okuyordu. Sonuna kadar dinledin; dalga yarım metreymiş.", bad: "Bulduğun ilk şarkı oydu. Şarkıların huyu kötü." },
  { id: "raf", need: "ev", label: "Dolabın rafını söküp düz tak", ok: "Raf düz oldu. Akşam da düz oldu.", bad: "Bir vida eksik çıktı. Eksik olan başka bir şeyi hatırlattı." },
  { id: "dolma", need: "anne", label: "Annene telefon aç, dolma sor", ok: "Yarım saat anlattı. Yirminci dakikada ne istediğini unutmuştun.", bad: "Meşguldü. Rehberde aşağı inerken başka bir ismin üstünden geçtin." },
  { id: "kedi", label: "Kedilere mama götür", ok: "Tekir üç kere sürtündü, gitti. Üç yeterdi.", bad: "Kedi yoktu. Mama cebinde, sen sokakta kaldınız." },
  { id: "liste", label: "Yarının listesini yaz", ok: "On bir madde. Hiçbiri bu gece değildi.", bad: "İlk maddeyi karaladın, altından okunuyordu." },
];
/** It has not gone. */
export const HALA: string[] = ["Saat iki buçuk. Gitmemiş; mutfakta oturuyor, sandalyen ısınmış.", "Uyur gibi yaptın. O da uyur gibi yaptı.", "Işığı açtın, kapattın. İkisinde de oradaydı.", "Pencereyi açtın, soğuk girdi. O çıkmadı."];
export const GECE = {
  bir: ["\"Bir daha söylüyorum: hayır\"", "İkinci hayır birincisinden kısaydı. Kısa olan tuttu.", "Üçüncüsünü söyleyecek ses kalmamıştı."],
  bekle: ["Sabahı bekle, gözün açık", "Pencere ağardı. Kazanan belli değil; ama kullanan yok."],
  ver: "\"Tamam. Bir tane\"",
  /** Nobody chose it; the hand went by itself. */
  elin: ["Tuttuğun yer elinde kaldı.", "Elin, sen karar verirken gitti geldi.", "Hayır dedin. Kapı bunu evet diye duydu."],
  verdin: ["Tamam dedin. Sesi iyi geldi; bu kadar çabuk olmasına o da şaşırdı.", "Bir tane dedin. Bir, sıranın başındaki sayıymış."],
};
/** Whoever picks up. */
export const ACAN: Record<"hasan" | "es" | "anne" | "dost" | "yuzonbes" | "doktor", { label: string; said: string[] }> = {
  hasan: { label: "Hasan Abi'yi ara (gece de)", said: ["İkinci çalışta açtı. Arkada çaydanlık sesi vardı. \"Konuşma,\" dedi, \"dur.\" Durdunuz.", "\"Uyumuyordum,\" dedi. Uyuyordu. On dakika musluk contası anlattı; geçti.", "\"Neredesin?\" dedi. Söyledin. Yirmi dakika sonra kapının önünde, üstünde pijama, elinde simitle duruyordu."] },
  es: { label: "{esi} uyandır", said: ["Uyandırdın. Kızmadı; ışığı yakmadan elini buldu. Saat kaçtı, ikiniz de bakmadınız.", "\"Buradayım,\" dedi, gözü kapalı. Bir süre orada oldunuz."] },
  anne: { label: "Anneni ara", said: ["İlk çalışta açtı. Bir şey sormadı; mercimeğin neden taşa benzediğini anlattı. Bittiğinde geçmişti.", "\"Bu saatte?\" dedi, sonra \"İyi ettin,\" dedi. İkincisi birincisini sildi."] },
  dost: { label: "{dostu} ara", said: ["{dost} geldi. Elinde simit, koltuğunda okey takımı. İkiniz de kuralları bilmiyordunuz; sabaha kadar uydurdunuz.", "\"Geliyorum,\" dedi {dost}. Geldi. Kapıda ne diyeceğini bilemedi, terliklerini giydi."] },
  yuzonbes: { label: "115'i ara", said: ["Tanımadığın biri açtı, adını sormadı. \"Buradayım,\" dedi. Yirmi dakika boyunca da oradaydı. Kapatmadan bir yol söyledi: Köşe Han, hafta içi, sevk."] },
  doktor: { label: "Polikliniğin verdiği numarayı ara", said: ["Nöbetçi hemşire açtı. \"Su için, oturun, beni kapatmayın,\" dedi. Kapatmadın. Arkada biri daha arıyormuş; o da kapatmamış.", "\"Bu ikinci saat,\" dedi, \"üçüncüsü yok.\" Yoktu."] },
};
