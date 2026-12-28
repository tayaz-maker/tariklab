// What is done under the open sky, each where there is room for it: a sail in the gulf of İzmir, oars on a stream of the Bosporus, a night in a tent, a hill, a
// wing over the lakes south of Ankara, a carpet with a mill, a wreck, four rotors in an empty hall, a ramp, a lamp in the reeds, a basket in a Polish wood.
// Asked for by the owner (every option of the games it learns from); its rules are in sim/play/acikhava.ts. Its places are places of the quarters
// (world/areas/**/*.mekanlar.ts). It comes after the first screen.
import type { Attr } from "../../core/types.ts";
import type { OyunId } from "../../sim/play/el.ts";
import { hm } from "../../core/time.ts";

/** One step of learning it: its name, how hard, what is said when it goes well, and when it does not. */
export type Adim = [ad: string, zor: number, iyi: string, kotu: string];
export type Spor = {
  id: string; /** The places it is done at (mekan). */ yer: string[]; baslik: string; not: string;
  tl: number; dk: number; enerji: number; attr: Attr;
  /** With one's own hands, and what it is called there; without it, it is left to the dice. */
  oyun?: [OyunId, string];
  /** The months it is done in, the hours, and whether rain stops it. */
  ay?: number[]; saat?: [number, number][]; kuru?: true;
  /** What has to have been finished first. */
  once?: string;
  /** What it does to one, well done and badly (etki of sim/play/mekan.ts). */
  iyi: string; kotu: string;
  adim: Adim[];
  /** When the last of them has gone well; and from then on. */
  son: string; yine: [iyi: string, kotu: string];
  /** Paid for each step that goes well: a show, a race. */
  odul?: number[];
};
const YAZ = [4, 5, 6, 7, 8, 9, 10, 11];
export const SPORLAR: Spor[] = [
  {
    id: "yelken", yer: ["ksk.pupa"], baslik: "Yelken okulu", not: "Beş ders, sonunda körfez yarışı. Can yeleği okuldan, denge senden.",
    tl: 40, dk: 75, enerji: 14, attr: "zihin", oyun: ["yelken", "Yelken"], ay: YAZ, kuru: true, iyi: "m6 be2 zi1", kotu: "m1 be1",
    adim: [
      ["Kıyıda ilk düğüm", 2, "İzbarço tuttu. Hoca çekti, çözülmedi. O an denizci oldun, ayakların kupkuru.", "Düğüm açıldı, ip denize gitti. “İp yüzer,” dedi hoca. Sen de yüzdün, getirdin."],
      ["İlk çıkış", 3, "Yelken doldu, tekne yattı, sen öbür yana sarktın. Körfez bir anda büyüdü.", "Rüzgârın gözüne girdin, tekne durdu. Karşıdan vapur geçti, bütün yolcular el salladı. Uzun uzun."],
      ["Tramola", 4, "Bumba başının üstünden geçti, eğildin. Bu sporda eğilmeyi herkes bir kere öğrenir.", "Bumba geldi, sen de oradaydın. Şapkan şu an İnciraltı’na gidiyor."],
      ["Tek başına", 5, "Hoca kıyıda küçüldü, sonra kayboldu. Dönüşte onu buldun. İkiniz de sevindiniz.", "Şamandıraya çarptın. Şamandıra alışkındı, sen değildin."],
      ["Körfez yarışı", 6, "Üçüncü geldin. Dördüncü itiraz etti, beşinci çay ısmarladı. Kupa küçük, körfez büyük.", "Başlama düdüğünde kıyıya bakıyordun. Yarış öbür taraftaymış."],
    ],
    son: "Yelken okulunun duvarında adın var. Harfler küçük ama rüzgârda bile okunuyor.",
    yine: ["Rüzgâr arkadan geldi, hiç konuşmadınız. Akşam yüzün yandı, için serin.", "Rüzgâr bitti, körfezin ortasında kaldın. Bir motor çekti, karşılığında bir çay istedi."],
  },
  {
    id: "sorf", yer: ["ksk.pupa"], baslik: "Rüzgâr sörfü", not: "Tekne yok, bir tahta var. Tahta da seni taşımak zorunda değil.", once: "yelken",
    tl: 50, dk: 60, enerji: 20, attr: "beden", ay: [5, 6, 7, 8, 9, 10], kuru: true, iyi: "m7 be3", kotu: "m2 be1",
    adim: [
      ["Tahtada durmak", 4, "On saniye durdun. Kıyıdan biri saydı, on birde o da nefesini bıraktı.", "Durdun, düştün, durdun, düştün. Balıklar seni tanımaya başladı."],
      ["Yelkeni kaldırmak", 5, "İpi çektin, yelken sudan ağır ağır kalktı. Kapı açılır gibi rüzgâr girdi.", "Yelken kalktı, sen onunla birlikte öbür tarafa geçtin."],
      ["Uçarak dönmek", 6, "Tahta sudan bir karış kalktı. İndiğinde yüzün gülüyordu, sebebini sormadılar.", "Uçma kısmı iyiydi. Dönme kısmında tahta gitti, sen kaldın."],
    ],
    son: "Kıyıdakiler artık sana bakıp “rüzgâr çıkmış” diyor. Bayrağa bakmıyorlar.",
    yine: ["Bir saat su tepsi gibi titredi, sen üstünden geçtin.", "Rüzgâr seni İnciraltı’na bıraktı. Dönüş dolmuşla, tahta tavanda."],
  },
  {
    id: "kurek", yer: ["byk.cifte"], baslik: "Göksu’da kürek takımı", not: "Dört antrenman, sonunda dere ağzı yarışı. Tekne sekiz kişilik, bahane yer kaplamıyor.",
    tl: 25, dk: 70, enerji: 20, attr: "beden", oyun: ["kurek", "Kürek"], ay: [3, ...YAZ], kuru: true, iyi: "m5 be4", kotu: "m1 be2",
    adim: [
      ["Karada tempo", 2, "Kürek makinesinin sayacı durdu, sen durmadın. Antrenör sayaca vurdu, sana değil.", "Makine seni çekti. Fizikçiler gelip baksın."],
      ["Dümensiz ikili", 3, "İki kürek tek ses çıkardı. Kıyıdaki ördekler sıraya girdi.", "Sen sağa, ortağın sola. Tekne ikinizi de dinledi, olduğu yerde döndü."],
      ["Sekizli", 5, "Yedi kişinin sırtını gördün, hepsi aynı anda gitti geldi. Kimin yorulduğu belli olmadı.", "Bir kürek kaçtı, sekiz kişi ıslandı. Hangi kürek olduğunu yedisi biliyor."],
      ["Dere ağzı yarışı", 6, "Burun farkıyla. Hangi burun olduğu tartışıldı, senin burnunmuş.", "İkinci geldiniz. İki tekne vardı."],
    ],
    son: "Kayıkhanedeki küreklerden birine adını yazdılar. Artık o kürek kırılamaz, öyle dediler.",
    yine: ["Sabah sisi derenin üstündeydi. İçinden sekiz kişi, bir ses çıktı.", "Akıntı bugün karşı takımın yanındaydı."],
  },
  {
    id: "parasut", yer: ["gol.sogut"], baslik: "Yamaç paraşütü", not: "Eymir’in arkasındaki yamaç. Aşağısı her zaman orada, mesele yavaş inmek.",
    tl: 120, dk: 90, enerji: 14, attr: "irade", oyun: ["kanat", "Yamaç paraşütü"], ay: YAZ, kuru: true, iyi: "m9 ir3", kotu: "m1 s-5 ir1",
    adim: [
      ["Pilotla birlikte", 1, "Üç adım koştun, dördüncüde yer yoktu. Pilot arkadan “Koşmayı bırakabilirsin,” dedi.", "Koşmayı erken bıraktın. Yamaçtan ikiniz birden oturarak indiniz."],
      ["Yamaçta kanat açmak", 3, "Kanat başının üstünde durdu, çocuk uçurtması gibi. Bu sefer uçurtma seni tutuyor.", "Kanat açıldı, seni elli metre sürükledi. Diz kapaklarında Ankara’nın bütün otları var."],
      ["İlk tek uçuş", 4, "Telsiz sustu, rüzgâr konuştu. İki dakika kimsenin değildin.", "Kalkış güzeldi. İniş bir çiftçinin yoncasına oldu, çiftçi çay koydu."],
      ["Termik kovalamak", 5, "Leyleğin döndüğü yere girdin, seni de kaldırdı. Leylek bakmadı bile.", "Termik diye girdiğin yer değilmiş. Asansör aşağı indi."],
      ["Göllerin üstünden", 6, "Mogan solda, Eymir sağda, sen ortada. İkisi de aynı buluta bakıyordu.", "Rüzgâr döndü, yarı yolda indin. Yol kenarında kanat katlayan birine hiç kimse nereli olduğunu sormuyor."],
    ],
    son: "Kulüpte uçuş defterin var. İlk sayfasında tek kelime: “İndi.”",
    yine: ["Bir saat havada kaldın. Aşağıda herkes bir yere yetişiyordu.", "Hava döndü, erken indin. İnişin akıllıcası da uçuştan sayılır."],
  },
  {
    id: "minigolf", yer: ["kon.isik", "eti.kizak"], baslik: "Mini golf", not: "Üç delik, bir değirmen, kiralık sopa. Sopayı omzuna atan herkes profesyonel görünüyor.",
    tl: 12, dk: 30, enerji: 4, attr: "zihin", oyun: ["golf", "Mini golf"], kuru: true, iyi: "m5 zi1", kotu: "m2",
    adim: [
      ["Düz halı", 1, "Top deliğe girdi, girerken küçük bir ses çıkardı. O ses için yapılmış bir oyun bu.", "Top deliğin etrafında döndü, düşündü, vazgeçti."],
      ["Değirmenli delik", 3, "Kanat kalktı, top geçti. Değirmen elli yıldır dönüyor, ilk kez birine yenildi.", "Değirmen topu yuttu, geri verdi, yanında bir de yaprak."],
      ["Cumartesi turnuvası", 5, "Dokuz yaşındaki bir çocuğu son delikte geçtin. Annesi alkışladı, çocuk rövanş istedi.", "Dokuz yaşındaki bir çocuk seni eledi. Elini sıktı, “Olur öyle abi,” dedi."],
    ],
    son: "Kiralık sopaların arasında artık “seninki” var. Ucu eğik, sana göre.",
    yine: ["Üç delik, dört vuruş. Tezgâhtaki kız çetelene bir yıldız çizdi.", "Top çalıların arasına gitti. Orada altı top daha varmış."],
  },
  {
    id: "golf", yer: ["wil.sele"], baslik: "Golf: vuruş sahası", not: "Bisiklet yolunun sonunda çimen. Topu sen atıyorsun, bir traktör topluyor.",
    tl: 45, dk: 60, enerji: 8, attr: "irade", oyun: ["golf", "Golf"], ay: [4, 5, 6, 7, 8, 9, 10], kuru: true, iyi: "m5 ir2", kotu: "m1 ir1",
    adim: [
      ["Bir kova top", 3, "Kırkıncı top düz gitti. Otuz dokuzu onun içinmiş.", "Çimeni vurdun, top yerinde kaldı. Çimen elli metre gitti."],
      ["Kısa oyun", 4, "Top kuma düştü, kumdan çıktı, bayrağın dibinde durdu. Kum hiçbir şey hatırlamıyor.", "Kumdan çıkamadın. Üçüncü vuruştan sonra oraya bir kale yaptın."],
      ["Dokuz delik", 6, "Yanındaki emekli diş hekimi şapkasını çıkardı. “Dişli bir oyun,” dedi, buna yıllardır bekliyormuş.", "Dokuz delikte on dokuz top kaybettin. Göl sana teşekkür etti."],
    ],
    son: "Saha seni üye yazdı. Üyeliğin tek avantajı, traktöre binmek.",
    yine: ["Sabah çiyi, düz bir vuruş, uzakta bir kaz. Kaz da sesini çıkarmadı.", "Rüzgâr topu aldı, komşu sahaya verdi. Komşu sahada at var."],
  },
  {
    id: "dalis", yer: ["adl.kumsal"], baslik: "Batığa dalış", not: "Belgeli eğitmen, tüp ondan, ip ondan. Dipte bulunan şey denizin değil, müzenin.",
    tl: 90, dk: 80, enerji: 18, attr: "beden", ay: [6, 7, 8, 9, 10], kuru: true, iyi: "m8 be2 ir1", kotu: "m1 ir1",
    adim: [
      ["Kıyı kayaları", 3, "Beş metrede bir kaya, kayada bir orfoz. İkiniz de kim daha şaşırdı diye baktınız.", "Kulağın açılmadı. Eğitmen “Deniz yarın da burada,” dedi, yukarı çıktınız."],
      ["Halat boyu", 4, "Halatı bırakmadan indin. Yukarıdaki güneş bir madeni para kadar kaldı.", "Yarı yolda nefesin hızlandı. Eğitmen elini kaldırdı, birlikte çıktınız. Doğrusu buydu."],
      ["Batık sandal", 5, "Burnu kuma saplı, içinde bir midye mahallesi. Kürekleri hâlâ takılı, kimse yetişememiş.", "Kum kalktı, sandal gitti. Bir metre önündeymiş, eğitmen sonra söyledi."],
      ["Mavnanın ambarı", 6, "Ambarda testiler sıra sıra. Birinin mührü duruyor. Eğitmen çizdi, saydı, dokunmadı.", "Ambarın ağzına kadar geldin. Karanlık “Bugün olmaz,” dedi, sözünü dinledin."],
    ],
    son: "Dalış defterinin son satırında derinlik, saat ve tek kelime var: “Testiler.”",
    yine: ["Mavna yerinde, orfoz da. Seni artık müfettiş sanıyor.", "Su bulanıktı. Elini göremeyince batığa selam verip çıktın."],
  },
  {
    id: "drone", yer: ["gaz.stant"], baslik: "Drone yarışı", not: "Boş fuar salonu, ışıklı kapılar. Havaalanı yakın olduğu için dışarıda uçurmak yasak, içeride serbest.",
    tl: 30, dk: 45, enerji: 8, attr: "zihin", oyun: ["kanat", "Drone"], iyi: "m6 zi3", kotu: "m1 zi1", odul: [0, 0, 150, 900],
    adim: [
      ["Bilgisayarda deneme", 2, "Ekranda elli kere düştün, elli birincide düşmedin. Ekran şaşırdı.", "Ekrandaki ağaca çarptın. Haritada tek ağaç vardı."],
      ["Kapıların arasından", 4, "Yedi kapı, yedi ışık, arı gibi bir ses. Salonun bekçisi alkışladı.", "Üçüncü kapıya selam verdin, dördüncüyü götürdün."],
      ["Karanlık pist", 5, "Işıklar söndü, yalnız kapılar kaldı. Gözlük takınca sen de küçüldün, içeri sığdın.", "Karanlıkta duvarı buldun. Duvar hep oradaymış."],
      ["Salon finali", 6, "Bitiş çizgisini pervanenin yarısı eksik geçtin. Kupa verildi, pervane sorulmadı.", "Finalde pil bitti. Drone kibarca indi, seyirci ayağa kalktı."],
    ],
    son: "Kulüp sana numara verdi: on yedi. On altıya kadar kim var, bilmiyorsun ama hepsi arkanda.",
    yine: ["Üç tur, temiz geçiş. Bekçi süreyi duvara yazdı.", "Bir pervane tavanda kaldı. Tavanda altı tane daha var."],
  },
  {
    id: "rampa", yer: ["sin.masal"], baslik: "Motor gösterisi", not: "Gösteri ekibinin motoru, kaskı, sağlıkçısı. Üçü de tam olmadan kimse rampaya çıkmaz.",
    tl: 0, dk: 60, enerji: 18, attr: "irade", ay: YAZ, kuru: true, saat: [[hm(14), hm(21)]], iyi: "m8 ir2 be2 i1", kotu: "m-3 s-11 e-8", odul: [80, 180, 320, 520],
    adim: [
      ["Toprak rampa", 3, "Tekerler yerden kalktı, içinde bir şey sustu. Yere inince o şey bağırdı.", "Motor bir yana, sen bir yana. Kask işini yaptı, ekip de. Bileğin üç gün konuşacak."],
      ["Üç araba", 4, "Üç arabanın üstünden geçtin. Üçüncünün sahibi gözünü kapatmıştı, açınca sarıldı.", "Üçüncü arabanın tavanına indin. Sahibi oradaydı. Sağlıkçı ikinize de baktı."],
      ["Ateşten halka", 5, "Halkadan geçerken ses kesildi. Öbür tarafta alkış, montunda hafif bir barbekü kokusu.", "Halkaya çarptın, söndürdüler. Kaşının biri bir süre yok."],
      ["Göletin üstü", 6, "Göletin üstünde bir an durdun, öyle hissettin. Ördekler başını kaldırdı, not verdi.", "Göletin ortasına kadar iyiydi. Motoru dalgıç çıkardı, seni ördekler."],
    ],
    son: "Afişte adın var, küçük değil. Altında da küçük bir yazı: “Evde denemeyin.”",
    yine: ["Aynı gölet, aynı ördekler. Bu sefer kalabalık seni adınla çağırdı.", "Rampada ayağın kaydı. Sağlıkçı “Yine mi?” dedi, formu doldurulmuş geldi."],
  },
  {
    id: "nobet", yer: ["gol.durbunluk"], baslik: "Kaçak avcı nöbeti", not: "Göl koruma altında, sazlıkta av yasak. Kuşlar bunu bilmiyor, bazı insanlar biliyormuş gibi yapmıyor.",
    tl: 0, dk: 90, enerji: 10, attr: "irade", ay: [9, 10, 11, 12, 1, 2], saat: [[hm(6), hm(9)], [hm(16), hm(19)]], iyi: "m6 ir2 i1 v1", kotu: "m1 ir1",
    adim: [
      ["Sazlığı saymak", 2, "Yüz kırk iki sakarmeke, bir balaban. Balaban saz taklidi yapıyordu, sen de inanmış gibi yaptın.", "Saydın, uçtular, konunca karıştılar. Baştan."],
      ["Işığı yakalamak", 4, "Karşı kıyıda bir fener iki kere yandı. Yerini haritaya koydun, saatini yanına.", "Işık sandığın şey balıkçının sigarasıymış. O da sana “sus” işareti yaptı."],
      ["Plakayı okumak", 5, "Çamurun altından dört rakam okudun. Dördü de deftere geçti.", "Araba farını yaktı, bütün gördüğün bir ışık oldu."],
      ["Jandarmayla beklemek", 6, "Tüfekler torbadan çıkmadan yakalandılar. Biri “Kuşa mı bakıyorsun?” dedi. Evet.", "Ekip geldi, onlar gitmiş. Yerde dört boş fişek, biri hâlâ ılık."],
    ],
    son: "Gözlem evinin defterine bir satır yazıldı: “Bu kış silah sesi duyulmadı.” Altında senin adın.",
    yine: ["Sabaha kadar tek ses kanat sesiydi.", "Soğuk ayağına kadar indi, erken döndün. Kuşlar kaldı."],
  },
  {
    id: "mantar", yer: ["zol.kiyi"], baslik: "Mantar günü", not: "Banliyö treniyle kırk dakika orman. Burada sonbahar bir mevsim değil, bir randevu.",
    tl: 12, dk: 240, enerji: 16, attr: "zihin", ay: [9, 10, 11], saat: [[hm(6), hm(13)]], iyi: "m8 zi2 s1", kotu: "m3 zi1",
    adim: [
      ["Sepetle trene binmek", 2, "Vagonda herkesin dizinde sepet, kimse konuşmuyor. Herkes öbürünün hangi durakta ineceğine bakıyor.", "Sepet diye poşet getirdin. Vagon başını çevirdi."],
      ["Şapkanın altına bakmak", 4, "Altı süngerse başka, ince yapraklıysa başka. Yaşlı kadın “O kalsın,” dedi, bir tanesini yerinde bıraktınız.", "Sepetin dolu geldin. Yaşlı kadın hepsini tek tek yere koydu. “Bunların biri seni öldürür, öbürleri de ona yardım eder.”"],
      ["Kendi yerini bulmak", 5, "Devrik kayının arkasında sekiz tane, sıra sıra. Yerini kimseye söylemedin, bize de söyleme.", "Senden önce biri gelmiş. Ormanda bile erken kalkan var."],
      ["Kurutup ipe dizmek", 4, "Mutfakta bir ip, ipte bir orman. Noel çorbası hazır.", "İp koptu. Kedi yemedi, bu da bir bilgi."],
    ],
    son: "Trende yaşlı kadın sepetine baktı, başını eğdi. Bu ülkede bundan büyük madalya yok.",
    yine: ["Sis, yosun, bir sepet. Dönüşte vagonun yarısı kokuyu tanıdı.", "Yağmur yağmamış, orman boş. Sepette iki yaprak, bir kozalak."],
  },
];

/** Hills one goes up on foot; each once for the book. */
export const ZIRVE: Record<string, [ad: string, soz: string]> = {
  "ats.tur": ["Kayışdağı", "Tepede rüzgâr ve bir çeşme. Aşağıda Ataşehir’in kuleleri sana yetişmeye çalışıyor."],
  "adl.tepe": ["Yücetepe", "Yokuşun sonunda kilise, kilisenin arkasında bütün Marmara. İp bağlayanlar sessiz, sen de sustun."],
  "bal.ates": ["Balçova sırtı", "Teleferik üstünden geçti, içindekiler sana baktı. Yürüyerek çıkana hâlâ şaşırıyorlar."],
  "mam.tandir": ["Hüseyin Gazi", "Ankara ayağının altında, bozkır arkanda. İkisi arasındaki çizgide bir kaya, kayada sen."],
  "kbl.teras": ["Uzundere sırtı", "Körfezin bir ucu göründü, öbür ucu nazlandı. Otururken bir keçi yanına geldi, manzarayı o da biliyor."],
  "mok.kolo": ["Kopiec", "Bu tepe savaştan kalan molozdan. En üstte bir ışık ve bir işaret var. Kimse yüksek sesle konuşmuyor."],
};
export const ZIRVE_SOZ = {
  baslik: "Zirve defteri", dugme: "Tepeye yürü", not: "Altı tepe, altı satır. Yukarıda verilen şey hep aynı: biraz nefes, çok yer.",
  yine: "Bu tepeyi biliyorsun, o da seni. Çıktın, baktın, indin. Kalabalık aşağıda kaldı.",
  son: "Altı tepe tamam. Defterin son sayfasına bir şey yazmadın, rüzgâr çevirdi.",
};

/** A night in a tent; whatever happens in it happens once. */
export const KAMP = {
  yer: ["bal.ates", "ats.cimen"], baslik: "Çadır", dugme: "Çadırı kur, geceyi burada geçir", kirala: 35, saat: [hm(17), hm(20)] as [number, number], ay: [5, 6, 7, 8, 9, 10],
  not: "Çadır kiralık, bekçiden izin alındı, ateş yalnız ocakta. Sabah yedide kuşlar uyandırır.",
  defter: "Kamp defteri doldu. Çadırı kiralayan adam artık para üstüyle birlikte bir de düğüm veriyor.",
  gece: [
    ["Yıldızlar", "Şehrin ışığı tepenin arkasında kaldı. Birini saymaya başladın, iki yüzde uyudun.", "m9 v1"],
    ["Kirpi", "Gece yarısı çadırın kapısında bir hışırtı. Kirpi ekmeğin kabuğunu aldı, içini sana bıraktı.", "m7"],
    ["Yağmur", "Yağmur çadırın üstünde konuştu, bir köşeden de içeri girdi. O köşeye çorabını koydun, sorumluluk aldı.", "m3 e-22 s-1"],
    ["Komşu çadır", "Yan çadırda bir gitar, üç akor. Dördüncüyü arıyordu, sen söyledin. Ekmeği bölüştünüz.", "m8 e-6"],
    ["Rüzgâr", "Rüzgâr kazıkları tek tek yokladı. Üçü dayandı. Dördüncüyü sen tuttun, sabaha kadar.", "m2 e-30 ir3"],
    ["Ocak başı", "Közde patates, elinde is, dilinde hiçbir şey. En uzun konuşman ateşleydi.", "m8 t25"],
    ["Tilki", "Ateş böceği sandığın iki ışık göz kırptı. Tilki baktı, seni ilginç bulmadı.", "m6"],
    ["Sabah sisi", "Uyandığında tepe bir adaydı. Aşağıdaki şehir yarım saat boyunca yoktu.", "m10 v1"],
  ] as [ad: string, soz: string, fx: string][],
};

/** What stood in the hold of the barge, under a seal. */
export const TESTI = {
  baslik: "Mühürlü testi", not: "Eğitmen fotoğrafını çekti. Yasa açık: bulan, üç gün içinde müzeye haber verir. Kıyıda bekleyen biri de kendi yasasını anlatıyor.",
  muze: "Müzeye haber ver", eskici: "Kıyıdaki adama yerini sat", eskiciTl: 1400,
  haber: "İki uzman, bir tutanak, bir teşekkür. Testi vitrine girecek, altında bulanın adıyla. Adın iki bin yıllık bir şeyin yanında duruyor.",
  feed: "{ad}, Maden açığındaki batıkta bulunan mühürlü testiyi müzeye bildirdi.",
  sattin: "Adam parayı saydı, denize baktı, bir daha hiç gülmedi. Eğitmen o günden beri selam vermiyor. Tutanak da sende değil artık.",
  gecti: "Üç gün doldu. Eğitmen müzeye kendi haber verdi, tutanakta onun adı yazıyor. Testi kurtuldu, sıra sende değildi.",
  duyuldu: "Boş ambarın fotoğrafı çıkmış. Sahil Güvenlik dalış listesini istiyor. Listede dört isim var.",
};
