// The same table in a yard of Praga, across the river from the palaces: the words of world/crime/racon.ts said otherwise. Tea comes in a glass there as well.
// Nobody learns how anything is done from this, and nobody is laughed at for where they live.
import type { ALACAK, Borclu, HABER_YOL, Mesele, RACON, YOL } from "./racon.ts";

export const YOL_PL: typeof YOL = [
  { id: "akil", ad: "Haklıyı bul, söyle", zar: ["zihin", 5], olmaz: [
    "Uzun uzun anlattın. Pan Zenek başını salladı. Uyuyormuş, başı kendi sallanıyormuş.",
    "Haklıyı buldun. Haklı olan “Ben de öyle düşünmüştüm” dedi, haksız olan da.",
    "Kâğıda çizerek anlattın. Kâğıt fatura çıktı, arkasını çevirip onu tartıştılar.",
  ] },
  { id: "cay", ad: "Çay söyle, tatlıya bağla", zar: ["karizma", 5], olmaz: [
    "Çay limonlu geldi, yanında üç kurabiye. Dört kişisiniz. Artık iki mesele var.",
    "Bir fıkra anlattın, çevirince uzadı. Sonunda yalnız sen güldün, o da kısa.",
    "“Boş verin,” dedin. “Neyi?” dediler. Baştan anlattılar.",
  ] },
  { id: "masa", ad: "Masaya vur, kes at", zar: ["sokak", 5], olmaz: [
    "Masaya vurdun. Masa üç ayaklıymış, dördüncüsü bir ansiklopedi. Çay da ansiklopediye.",
    "Sesin avluda yankılandı, dördüncü kattan biri “Saat kaç?” diye bağırdı.",
    "“Bu iş burada bitti,” dedin. Pani Bożena bezi uzattı: “Bitmişse sil o zaman.”",
  ] },
];
export const MESELE_PL: Mesele[] = [
  { id: "hali", soz: "Avludaki halı demiri. Çocuklar takla atıyor, teyzeler halı dövüyor. Demir bir tane, cumartesi de bir tane.", olur: [
    "Sabah halı, öğleden sonra takla dedin. İlk cumartesi teyzelerden biri de takla attı.",
    "İki tarafa da kurabiye götürdün. Şimdi çocuklar halıyı dövüyor, teyzeler sayıyor.",
    "“Demir demirdir,” dedin. Kimse ne demek istediğini sormadı, sıraya girdiler.",
  ] },
  { id: "guvercin", soz: "Posta güvercini yarışı bitmiş, kuş eve gitmemiş. İki sokak ötede bir çatıda oturuyor. Çatının sahibi kupayı da istiyor.", olur: [
    "Kuşun halkasını okudun. Numara birinin, yemek öbürünün. Kupa ortada, vitrinde.",
    "İkisini aynı çatıya çıkardın. Kuş inmedi, onlar da. Akşama kadar üçü oturmuş.",
    "“Kuş kimin yanında susuyorsa onundur,” dedin. İkisi de sustu. Kuş eve gitti.",
  ] },
  { id: "tursu", soz: "Merdivende bir fıçı turşu. Sahibi “Olgunlaşıyor,” diyor. Üçüncü kat “Biz de,” diyor.", olur: [
    "Fıçıyı bodruma indirttin, her kata bir kavanoz. Koku gitti, şikâyet edenler kavanozu sordu.",
    "Üçüncü katla birlikte tattınız. Artık koku değil, hatıra.",
    "“Cumaya kadar yenecek,” dedin. Çarşamba bitti.",
  ] },
  { id: "bodrum", soz: "On iki daire, on bir bodrum kapısı. On ikincinin sahibi elli yıldır soruyor, bugün sıra sana geldi.", olur: [
    "Planı çıkardın. On ikinci kapı duvarın arkasındaymış, içinde 1958’den bir kayak.",
    "On birine tek tek sordun, on biri birer raf verdi. Şimdi en büyük bodrum onun.",
    "“Yarın herkes anahtarını masaya koyacak,” dedin. On üç anahtar geldi.",
  ] },
  { id: "akordeon", soz: "Aynı avluda iki sokak orkestrası. İkisi de pazar öğlen çalıyor, ikisi de aynı şarkıyı, ayrı yerinden.", olur: [
    "Biri başlasın, öbürü bitirsin dedin. Şarkı ilk defa uzun geldi, kimse kalkmadı.",
    "İki akordeonu aynı banka oturttun. Klarnet kendiliğinden geldi.",
    "“Aynı anda bir daha duyarsam ikiniz de davul çalarsınız.” Birleştiler, adları Davul.",
  ] },
  { id: "cicek", soz: "Avludaki dua köşesinin çiçekleri. Biri plastik koyuyor, solmuyor. Biri taze koyuyor, soluyor. Köşe küçük.", olur: [
    "Yazın taze, kışın plastik dedin. İlkbaharı ikisi birden sahiplendi.",
    "İki kadını aynı saatte çiçekçiye götürdün. Dönüşte kol kolaydılar, çiçek de saksıda.",
    "“Çiçek çiçektir,” dedin. Pani Bożena seni ilk defa düzeltmedi.",
  ] },
  { id: "park", soz: "Park yerine sandalye konmuş. Sandalye kırk yıllık, araba üç günlük. Sandalyenin sahibinin arabası yok.", olur: [
    "Sandalyenin sahibini arabaya bindirdin. Bir tur attılar. Yer artık ikisinin.",
    "Sandalyeye bir minder koydurdun. Araba yan sokakta duruyor, minder için.",
    "“Sandalyenin tekerleği var mı?” dedin. Yok. Kalktı. Ertesi gün tekerlekli bir sandalye kondu.",
  ] },
  { id: "kar", soz: "Kaldırımın karı. Birinci kapı “Bizim taraf kürendi,” diyor. İkinci kapının önünde birinci kapının karı var.", olur: [
    "Karı ortaya topladın, sınır belli oldu. Akşama kardan adam olmuş, iki kapıya da bakıyor.",
    "Bir kürek, iki kişi, bir termos. Karşı kaldırımı da küremişler, alışkanlıktan.",
    "Küreği aldın, sessizce başladın. Üçüncü kürekte altı kişi vardı.",
  ] },
  { id: "tramvay", soz: "Tramvayda biri yerini vermiş, yer verilen genç çıkmış. Genç otuz dokuz yaşında. Bir haftadır avluda aynaya bakıyor.", olur: [
    "Yer veren çocuğu getirdin. “Yorgun gördüm,” dedi. Adam bir haftadır ilk kez uyumuş.",
    "Sen de ona yer verdin. Sonra o sana. Çay soğudu, mesele kalmadı.",
    "“Oturdun mu?” dedin. “Oturdum.” “Rahat mıydı?” “Rahattı.” Bitti.",
  ] },
  { id: "corba", soz: "Pazar çorbasının kokusu bir kapıdan çıkıp öbür kapıya giriyor. Öbür kapıdaki rejimdeymiş, dava açacakmış.", olur: [
    "Pencerenin yönünü çevirdin. Koku şimdi avluya gidiyor, avlu şikâyetçi değil.",
    "Bir tabak götürdün. Rejim pazartesiye kaldı, her pazar.",
    "“Çorbaya dava açılmaz,” dedin. Avukat da öyle demiş, iki tabak içmiş.",
  ] },
];
export const HABER_PL: string[] = [
  "“Duvardaki resmin gözü bizim masaya bakıyor. Yarın öbür tarafa baksın.”",
  "“Pazarda tezgâhının ucu bizim taşa değiyor. Taş eski, o yeni.”",
  "“Çaldığı parça güzelmiş. Bizim pencerenin altında çalmasın.”",
  "“Köpeğinin adı benim adımmış. Birimiz değişecek.”",
  "“Geçen kış ödünç aldığı kızak. Kar yağdı.”",
  "“İsim günümde aramadı. Defterde duruyor.”",
  "“Bizim kapıcı artık onun kapıcısıymış. Süpürge bizim.”",
  "“Tramvayda selam verdim, camdan dışarı baktı. Camda ben vardım.”",
];
export const HABER_YOL_PL: typeof HABER_YOL = {
  aynen: { ad: "Aynen söyle", soz: [
    "Kelimesi kelimesine söyledin. “Lehçen iyileşmiş,” dedi. Cevap vermedi, yalnız bunu dedi.",
    "Söyledin, sustun. Radyo bir reklam okudu, ikiniz de sonuna kadar dinlediniz.",
    "“Hepsi bu mu?” Hepsi buydu. Kapıya kadar geçirdi, kapıyı ağır ağır kapattı.",
  ] },
  yumusak: { ad: "Yolda yumuşat", soz: [
    "Köprüde lafın sivri yerlerini suya bıraktın. Kalanı uysaldı.",
    "“Selamı var,” dedin. Adam uzun uzun baktı: “O selam göndermez.” Sonra güldü.",
    "Lafı bir kurabiyeyle birlikte verdin. Önce kurabiyeyi aldı.",
  ] },
  sert: { ad: "Üstüne bir şey kat", soz: [
    "Bir kelime ekledin, Lehçede o kelime tahmin ettiğinden ağırmış.",
    "Anlatırken elini de kullandın. El, laftan önce ulaştı.",
    "“Sahiden böyle mi dedi?” “Böyle.” Avluda bir pencere kapandı.",
  ] },
};
export const BORCLU_PL: Borclu[] = [
  { ad: "Terzi Krystyna", tl: 430, var: false, soz: "Vitrindeki manken senin montunu giymiş gibi durdu. Kasada iki düğme, bir iğne." },
  { ad: "Kasap Tadeusz", tl: 520, var: true, soz: "“Bu hafta sosis gitmedi,” dedi. Askılar boş, sosisler gitmiş." },
  { ad: "Hurdacı Mietek", tl: 380, var: true, soz: "Terazinin üstüne çıktı. “Bak, eridim,” dedi. Terazi bozukmuş, sergiliyor." },
  { ad: "Çiçekçi Jadwiga", tl: 260, var: false, soz: "Krizantemler bu yıl da elinde kalmış. Birini sana uzattı, para istemedi." },
  { ad: "Bisikletçi Zbyszek", tl: 340, var: true, soz: "“Kasada para yok.” Kasanın üstünde oturuyor." },
  { ad: "Plakçı Irena", tl: 300, var: false, soz: "En sevdiği plağı kılıfından çıkardı, sana baktı. “Bunu alırsan ödeşmiş oluruz.” Alamadın." },
  { ad: "Taksici Heniek", tl: 460, var: true, soz: "Taksimetreyi açtı: “Konuşurken yazsın, alışkanlık.”" },
  { ad: "Emekli Zdzisława", tl: 240, var: false, soz: "Kapıyı zincirle araladı, seni tanıdı, zinciri çıkardı. Bu daha ağırdı." },
];
export const ALACAK_PL: typeof ALACAK = {
  sure: { ad: "Bir hafta süre ver", soz: ["“Bir hafta,” dedin. Elini iki eliyle tuttu. Masaya dönünce kimse sormadı, demek ki biliyorlardı.", "Süreyi verdin. Arkandan bir kavanoz reçel yetişti. Reçel hesaba geçmedi."] },
  iste: { ad: "Açık açık iste", tuttu: ["Rakamı bir kere söyledin. Çekmece bir kere açıldı.", "Kapıda durdun, şapkanı çıkardın, sustun. Sessizlik parayı buldu."], olmadi: ["Cebini ters çevirdi. Bir tramvay bileti çıktı, o da basılmış.", "Sesin yükseldi. Avluda on iki pencere vardı, on ikisi de açıktı."] },
  ode: { ad: "Kendi cebinden kapat", soz: ["Masaya parayı koydun. Pani Bożena zarfı aldı, sana baktı, hiçbir şey söylemedi, bir kurabiye koydu.", "Borcu kapattın, adını vermedin. Ertesi gün kapında bir kavanoz mantar turşusu."] },
  don: { ad: "“Evde yoktu” de", soz: ["“Evde yoktu,” dedin. “Perdesi kıpırdıyormuş,” dediler. Perdeyi de sen anlattın sandılar.", "Yalan küçüktü, avlu büyüktü. Bu kez içinde kayboldu."] },
};
export const RACON_PL: typeof RACON = {
  hal: [[20, "sakin"], [40, "kıpırtılı"], [62, "gergin"], [101, "avlu kapıları erken kilitleniyor"]],
  dinle: [
    "Dört kişi oturuyor, biri konuşuyor, öbür üçü ona bakmıyor. Bu saygıymış.",
    "“Şu bizim adam” dediler. Yarım saat sonra hangi adam olduğunu senden başka herkes biliyordu.",
    "Pani Bożena çayı koyarken kaşığı iki kere vurdu. Biri “sus” demekti, öbürü “şeker orada”.",
    "Kapı açıldı, herkes sustu. Kedi girdi. Kedi de sustu.",
    "Radyoda dama turnuvası anlatılıyor. Masadakiler maç dinler gibi yumruğunu sıktı.",
  ],
  tanimaz: "Tabure var ama kimse çekmedi. Önce biraz tanısınlar.",
  masa: "Mesele ortaya kondu. Pani Bożena radyoyu kıstı.",
  bitti: "Bugünlük mesele kalmadı. Çay var, limon da.",
  yorgun: "Aynı masada iki gün üst üste söz kesilmez. Yarın değil, öbür gün.",
  gece: "İki avlunun da ışığı yanıyor. Kemerin altında kimse yok, bütün perdelerin arkasında biri var.",
  araya: [
    "Kemerin tam altında durdun. İki taraf da kemerden geçemedi. Biri “Üşüdük,” dedi, dağıldılar.",
    "İkisine de ismiyle, küçük adıyla seslendin. Kavgaya gelen adam küçük adını duyunca durdu.",
  ],
  arayaOlmaz: [
    "Ortada kaldın, Lehçen de. Laf bitmeden bir dirsek geldi, kimin olduğu hâlâ konuşuluyor.",
    "“Durun!” dedin. Durdular, bir an. Sonra durmadılar.",
  ],
  uzak: "Sabah iki cam karton, bir kapı menteşesizdi. “Rüzgâr,” dediler. O gece rüzgâr yoktu.",
  kazandin: "Onlar köşeyi döndü, dönmedi. Yanında durduğun taraf sana bir tabure çekti. Oturması uzun sürdü.",
  kaybettin: "Kalktın, şapkanı aradın. Şapkan yoktu, hiç olmamıştı. Yanında durduğun taraf bunu unutmaz. Öbür taraf da.",
  cik: "Pani Bożena’ya söyledin: “Bundan sonra yalnız çaya gelirim.” Limonu kesmeyi bırakmadı. “Buraya söz almaya gelen çok,” dedi, “sözünü almaya gelen az.”",
  cikti: "Seni görünce sesler alçaldı, ayıp olmasın diye. Çayın cam kenarında, limonu içinde.",
  mesaj: {
    gergin: "{semt} tarafı gerildi. Akşam dokuzdan sonra kemerin altında işin yoksa olmasın, varsa ortada dur. (Pani Bożena)",
    cam: "{semt}: Gece iki cam indi. Kimse görmemiş, on iki pencere anlatıyor. (Pani Bożena)",
  },
};
