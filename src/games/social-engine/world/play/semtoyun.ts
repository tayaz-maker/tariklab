// What is told in the places that only a few quarters have (sim/play/semtoyun.ts): over a counter in a covered bazaar, on the deck of the boat up the
// Bosporus, on the steps of a stand, at the rail of the paddock.

// ---- the covered bazaar ----------------------------------------------------------------------------------------------------------------------------------
/** What the man says of each thing (their names and what may be the matter with them: world/money/goods.ts). */
export const ESYA: Record<string, string> = {
  cezve: "“Bu cezvede üç sadrazam kahve içti.” Cezve ikinizden de genç.",
  kilim: "“Düğüm düğüm göz nuru.” Arkasını çevirdi. Çok çabuk çevirdi.",
  semaver: "“Dedemin semaveri.” Etiketini dedesinden sonra yapıştırmışlar.",
  seker: "“Gümüş, has gümüş.” Parmağıyla ovdu, parmağı da parladı.",
  hali: "“Bu halıya basılmaz, bakılır.” Üstünde duruyordu.",
  tablo: "“İmzası var.” İmza tablonun kendisinden büyük.",
  saat: "“Günde iki kere doğru gösterir, garantili.” Saat gülmedi.",
  tavla: "“Ceviz.” Kapağını kokladın. O da senin elini kokladı.",
  fener: "“Denizden çıktı.” Kurusun diye güneşe koymuş. Yosunu yeni.",
  baglama: "“Bu saz kendi çalar.” Bekledin, çalmadı. “Utandı,” dedi.",
  plak: "“Hepsi çizik değil.” Bu da bir cümle.",
  daktilo: "“Bununla bir roman yazıldı.” Hangisi diye sordun. “Bitmedi,” dedi.",
};
export const CARSI = {
  iyi: ["Işığa tuttun, tersine baktın, kulağına götürdün. Kusuru yok. Bildiğini belli etmedin.", "Tırnağınla yokladın, tartar gibi avucunda çevirdin. Sağlam. Adam yüzünü okumaya çalışıyor.", "Her yerine baktın. Eski, ama yalan söylemiyor."],
  kotu: ["Çevirince gördün: {kusur}. Adam tam o sırada tavana baktı.", "Parmağın takıldı: {kusur}. “O mu? O orijinali,” dedi.", "{kusur}. Sen gösterdin, o ilk defa görmüş gibi yaptı. İyi yaptı."],
  gormedin: ["Evirdin, çevirdin, bir bilen gibi başını salladın. Bir şey anlamadın. O da bunu anladı.", "Uzun uzun baktın. Eşya da sana. Önce sen gözünü kaçırdın."],
  indi: ["“Yarısı,” dedin. Elini kalbine koydu, sandalyeye oturdu, su istedi. Sonra indi.", "Rakamı söyledin, sustun. O da sustu. Önce o konuştu, konuşan indirir.", "“Komşun daha aza veriyor,” dedin. “Komşum ağlıyor,” dedi. Biraz da o ağladı, fiyat düştü."],
  inmedi: ["“Yarısı,” dedin. “Hangi yarısı?” diye sordu. Karşıdaki dükkân da güldü.", "Söylediğin rakamı tekrar etti, yüksek sesle. Çarşının yarısı duydu.", "“Ağam, bu fiyata ben sana resmini veririm.”"],
  kustu: "Örtüyü üstüne çekti. “Bugün satılık değil.” Yarın olur mu diye sordun. “Yarın başka bir şey olur.”",
  kusur: ["Kusuru gösterdin, bir daha gösterdin. “Tamam tamam, el âleme duyurma,” dedi.", "Parmağını kusurun üstünde tuttun. Fiyat parmağının altından indi."],
  cagirdi: ["Döndün, on adım attın. On birincide kolundan tuttu. “Gel abicim gel, kahve de içmedin.”", "Üçüncü kemere kadar yürüdün. Çırak koşarak geldi, soluk soluğa bir rakam söyledi.", "Arkana bakmadın. O da bağırmadı, ıslık çaldı. Islık indirim demekmiş."],
  gitti: ["Yürüdün. Köşeyi döndün, bir daha döndün. Arkandan gelen yok. Çarşı büyük, gururun da.", "On adım, yirmi adım. Dönüp baktın: Aynı şeyi başkasına anlatıyor, daha pahalıya."],
  aldin: ["Gazeteye sardı, bir daha sardı. Paketin yarısı gazete, yarısı pişmanlık. Onunki mi seninki mi belli değil.", "“Güle güle kullan.” Kutuyu verirken bir an tuttu. Âdettenmiş."],
  yer: "Evde bunu koyacak yer kalmadı. “Önce evden bir şey sat,” dedi, haklı.",
  not: "Çarşıda ilk söylenen fiyat selamdır. Karşılığını vermeden alan, selamı da satın alır.",
};

// ---- up the Bosporus --------------------------------------------------------------------------------------------------------------------------------------
/** What there is to see from either rail; one new thing on every trip. */
export const BOGAZ: Record<"avrupa" | "anadolu", [ad: string, soz: string][]> = {
  avrupa: [
    ["Dolmabahçe Sarayı", "Saray geçiyor sandın. Geçen sensin. Beş dakika sonra hâlâ sarayın aynı duvarı."],
    ["Çırağan", "Rıhtımında bir gelin duruyordu, duvağı denize doğru. Vapur düdük çaldı, gelin el salladı."],
    ["Ortaköy Camii", "Suyun kıyısına konmuş gibi. Bir dalga gelse kalkıp gidecek. Yüz altmış yıldır gitmemiş."],
    ["Birinci köprü", "Altından geçerken herkes yukarı baktı. Yukarıdakiler de aşağı bakıyordur, kimse kimseyi görmedi."],
    ["Arnavutköy’ün evleri", "Yan yana ince uzun ahşap evler. Hepsi yandakini dürtüp “Bak vapur,” diyor gibi."],
    ["Bebek koyu", "Tekneler demirde sallanıyor. Hiçbiri bir yere gitmiyor. Pahalı bir bekleme salonu."],
    ["Rumeli Hisarı", "Dört ayda yapmışlar. Yanındaki amca bizim apartmanın dış cephesini hatırladı, on bir aydır sürüyormuş."],
    ["Emirgan Korusu", "Yamaç yeşilin on çeşidi. Vapurdaki herkes bir ağaç seçti, kimse söylemedi."],
    ["Yeniköy yalıları", "Bir yalının penceresinde perde kımıldadı. İçerideki de vapura bakıp “Ne kalabalık,” demiştir."],
    ["Tarabya koyu", "Rüzgâr burada dönüyor. Şapkan da döndü. Karşı sıradan bir hanım yakaladı, ölçtü, geri verdi."],
  ],
  anadolu: [
    ["Kız Kulesi", "Küçük, beyaz, tek başına. Vapurdaki herkes telefonunu kaldırdı. O alışık, hep aynı pozu veriyor."],
    ["Kuzguncuk", "Bir yokuşun ucu denize değiyor. Yokuşun başında bir çocuk değil, bir top duruyor. Biri düşünüyor belli ki."],
    ["Beylerbeyi Sarayı", "Köprü tam omzunun üstünden geçiyor. Saray fark etmemiş gibi yapıyor, nezaketinden."],
    ["Çengelköy", "Çınarın altındaki masalar dolu. Sekiz yüz yıllık ağaç, yedi dakikalık çay."],
    ["Kandilli", "Akıntı burada vapuru yana itiyor. Kaptan itiraz etmedi. Eski tanışlar, belli."],
    ["Küçüksu Kasrı", "Taştan bir dantel. Yanındaki teyze gözlüğünü taktı: “Bunun tığ numarası kaç acaba?”"],
    ["Anadolu Hisarı", "Karşıdakinden elli yıl büyük, üç kat küçük. Ağabey olan o, belli etmiyor."],
    ["Kanlıca", "İskeleye bir tepsi yoğurt geldi. Üstü pudra şekerli. Vapur üç dakika durdu, tepsi iki dakikada bitti."],
    ["Kırmızı yalı", "Üç yüz yıllık, aşı boyası. Bir yanı suya eğilmiş. Düşmüyor, dinliyor."],
    ["Beykoz çayırı", "Şehir bitti sandın. Ağaçların arkasından bir minibüs geçti. Bitmemiş."],
  ],
};
/** The other boats: up the Golden Horn, and round the islands. One side of them is enough. */
export type Hat = { /** The months it runs in; all of them if left out. */ aylar?: number[]; ad: string; dugme: string; tl: number; dk: number; not: string; bitti: string; defter: string; yer: [ad: string, soz: string][] };
export const HATLAR: Record<"halic" | "ada", Hat> = {
  halic: {
    ad: "Haliç turu", dugme: "Kıyıdan kıyıya git gel", tl: 9, dk: 50,
    not: "Haliç dar, vapur da öyle. İki kıyıyı aynı anda görürsün. Boynun hangisini seçerse.",
    bitti: "Haliç’te bakmadığın taş kalmadı. Bu sefer sular baktı sana.",
    defter: "Haliç defterin doldu. Kaptan “Bir de geri geri gidelim,” dedi, gitti. Hepsi ters sırayla güzelmiş.",
    yer: [
      ["Köprünün altı", "Üstte oltalar, altta lokantalar, ortada sen. Bir zoka şapkanın üstünden geçti, özür dilemedi."],
      ["Metro köprüsü", "Tren tam üstünden geçti. Yolcular denize, sen trene baktın. Kimin yolculuğu daha iyiydi, belli değil."],
      ["Eski tütün deposu", "Şimdi üniversite. Pencerede bir öğrenci uyuyakalmış. Bina tütüne alışkın, uykuya da alışmış."],
      ["Kırmızı mektep", "Tepede kocaman, kıpkırmızı. Yokuşu çıkan her öğrenci sınıfa zaten terli giriyor."],
      ["Demir Kilise", "Parça parça gemiyle gelmiş, burada birleşmiş. Mobilya kuran herkes ona saygıyla bakıyor."],
      ["Balat’ın çamaşırları", "Yokuşun iki yanı ip. Bir pijama rüzgârla dolmuş, vapura el sallıyor."],
      ["Eski tersane", "Vinçler başını suya eğmiş. Beş yüz yıl gemi yapmışlar, biraz dinlensinler."],
      ["Karabataklar", "Bir dubanın üstünde yedi karabatak kurunuyor. Yedisi de kanatlarını açmış, itiraz ediyor gibi."],
      ["Kürekçiler", "Sekiz kişi tek tekne, tek ses. Vapuru geçtiler. Kaptan görmezden geldi."],
      ["Tepedeki kahve", "Teleferik yukarı bir kabin çay içecek insan taşıyor. Boş kabin iniyor, o çoktan içmiş."],
    ],
  },
  ada: {
    ad: "Ada vapuru", dugme: "Adaları dolaş, dön", tl: 12, dk: 95,
    not: "Vapur dört adaya uğruyor, her birinde biri iniyor, bir kedi bakıyor.",
    bitti: "Dört adanın iskelecisi de seni tanıdı. Biri halatı sana attı.",
    defter: "Ada defterin doldu. Çımacı şapkasını bir durak boyunca sana verdi. Büyük geldi, yakıştı.",
    yer: [
      ["Kınalıada", "Ağacı az, taşı kırmızı. İlk ada olduğu için herkes burada ayağa kalkıyor, sonra yeniden oturuyor."],
      ["Burgazada", "İskelede bir adam vapuru karşılıyor, kimseyi beklemiyor. Her sefere geliyormuş."],
      ["Heybeliada", "Tepedeki çamlar denize doğru taranmış gibi. Rüzgâr berberliği burada öğrenmiş."],
      ["Kaşık Adası", "Kaşığa benziyor, çayı yok. Yanındaki amca yıllardır aynı şakayı yapıyormuş, vapur gülüyor."],
      ["Sivriada", "Uzakta, sivri, susuyor. Orada kimse oturmuyor. Vapurdan üç kişi iç geçirdi."],
      ["Yassıada", "Düz, uzun, inşaat vinçleri dolu. Yaşlı bir yolcu başını öbür yana çevirdi."],
      ["Martı servisi", "Simidin yarısı senin, yarısı havanın. Bir martı susamını ayıkladı, yemin edersin."],
      ["Yunuslar", "Biri “Yunus!” dedi, vapur sağa yattı. Üç sırt, bir kuyruk. Kaptan düdükle selam verdi."],
      ["Arka güverte", "İstanbul küçüldü, sesi kesildi. Köpük uzadıkça insanın içindeki saat yavaşlıyor."],
      ["Dönüş", "Akşam vapuru. Herkes güneşten kızarmış, elinde aynı mimoza dalı. Kimse konuşmuyor, kimse küs değil."],
    ],
  },
};
export const TUR = {
  not: "Biletçi iki ucu olan bir yolculuk satıyor. Hangi kıyıya oturursan ötekini dönüşte görürsün diyorlar, kimse dönüşte yer değiştirmiyor.",
  bitti: "O kıyıda görmediğin bir şey kalmadı. Yine de baktın. Bu kez bir pencerede ışık yandı.",
  defter: "Boğaz defterin doldu: yirmi yer, iki yaka. Kaptan köprü üstünden seni gösterdi, çırağına bir şey dedi. Çırak sana çay getirdi, para almadı.",
  lodos: "Lodos var. Vapurlar iskelede, burunları birbirine değiyor.",
};

// ---- match day --------------------------------------------------------------------------------------------------------------------------------------------
export type Takim = { ad: string; renk: string; stat: string };
/** Nobody's real name: the colours say enough. */
export const TAKIM: Record<string, Takim> = {
  besiktas: { ad: "Siyah beyazlılar", renk: "siyah beyaz", stat: "Dolmabahçe" },
  kadikoy: { ad: "Sarı lacivertliler", renk: "sarı lacivert", stat: "Kurbağalıdere’nin yanı" },
  karagumruk: { ad: "Kırmızı siyahlılar", renk: "kırmızı siyah", stat: "Karagümrük" },
  daramcik: { ad: "Daramcık Gençlik", renk: "mor turuncu", stat: "Selvili halı saha" },
};
export const RAKIPLER: [ad: string, guc: number][] = [
  ["Karadeniz’in bordo mavisi", 0.68], ["Yeşil beyazlılar", 0.52], ["Başkentin sarıları", 0.4], ["Güneyin turuncusu", 0.46], ["Ege’nin sarı kırmızısı", 0.38], ["Doğunun kırmızıları", 0.5], ["Bozkırın yeşili", 0.56], ["Karşı yakanın ezelî rakibi", 0.74], ["Trakya’nın mavileri", 0.34],
];
/** Whom Daramcık's own eleven plays: other quarters, on artificial turf. */
export const MAHALLELER: [ad: string, guc: number][] = [["Yokuşbaşı Spor", 0.5], ["Tersane Gücü", 0.62], ["Bostan Yıldızı", 0.36], ["Otogar İdman Yurdu", 0.55], ["Fırıncılar Karması", 0.44], ["Emekli Öğretmenler", 0.3], ["Lise Mezunları 98", 0.58]];
export const MAC = {
  yendi: [
    "Son düdükte yanındaki adam sana sarıldı. Adını sormadın. O da kazağını sende unuttu.",
    "Golü görmedin, önündeki ayağa kalkmıştı. Sesinden anladın, güzeldi.",
    "Doksanda bir kafa. Bütün tribün aynı basamağa indi. Basamak dayandı.",
    "Kaleci bile koştu. Dönerken boş kaleye baktı, içi rahat etmedi, bir daha koştu.",
  ],
  berabere: [
    "Bir puan. Herkes çıkarken hesap yaptı, kimsenin hesabı ötekininkini tutmadı.",
    "Top direkten döndü, tribün de döndü, arkasındakine baktı. O da gördüyse direktir.",
    "İki takım da geri çekildi. Orta sahada bir güvercin vardı, en çok o koştu.",
  ],
  yenildi: [
    "Yediğiniz golden sonra bir sessizlik oldu. Sonra arkadan tek bir ses başladı, sonra hepsi. Skor değişmedi, omuzlar değişti.",
    "Hakeme bağırdın, yan hakeme bağırdın, topa bağırdın. Top haklıydı.",
    "Son beş dakika kimse oturmadı. Son beş dakika kimse yetişemedi de.",
    "Kapıdan çıkarken biri “Haftaya,” dedi. Bu kelimeyi kaç yıldır söylüyor belli, ağzına oturmuş.",
  ],
  sesli: ["Besteyi sen başlattın, karşı tribün bitirdi. Sesin yok artık, işaretle konuşuyorsun.", "Üç kısa, bir uzun. On bin kişi seninle aynı anda nefes aldı."],
  sessiz: ["Bir ara herkes sustu, sen bir hece geç kaldın. O heceyi bütün stat duydu.", "Oturup seyrettin. Çekirdeğin kabuğu ayakkabının içinde."],
  kofte: "Yarım ekmek, bol soğan. Atkıyı boynuna doladın, ucu köfteye değdi. Uğur dediler, yıkamadın.",
  yokus: ["Kalabalık seni taşıdı, ayakların yalnız yön verdi. Durağa geldiğinde durak dolmuştu, yürümeye devam ettin.", "Kaldırımda her üç kişiden biri maçı yeniden oynatıyor. Bu kez hepsi gol."],
  bekle: ["Tribün boşaldı. Bir adam koltukları tek tek kaldırıp kapatıyor. “Benim işim şimdi başlıyor,” dedi.", "Işıklar sönene kadar oturdun. Çimin üstünde unutulmuş bir top vardı, kimse dokunmadı."],
  laf: "Rakip otobüsüne iki elinle el salladın. Camın arkasından biri de sana. İkiniz de gülmemek için kendinizi tuttunuz.",
  lafOlmaz: "El salladın, yanlış anlaşıldı. Bir şişe su geldi, dolu. Polis de ıslananla değil sallayanla ilgilendi.",
  ugurlu: "Turnikedeki seni tanıdı. “Sen gel, sen gel,” dedi. Uğurlu geliyormuşsun, önündekini de bekletti.",
  ugursuz: "“Abi sen bu hafta gelme,” dediler. Üç maçtır geliyorsun, üç maçtır yeniliyorlar. Bağlantı kurmuşlar.",
  yok: "Bugün maç yok. Çim biçiliyor, sesi tribünden daha düzenli.",
  kombine: "Adın bir koltuğun arkasına yazıldı. Koltuk ıslak, sıra dar, önünde uzun bir adam. Senin.",
};

// ---- the paddock ------------------------------------------------------------------------------------------------------------------------------------------
export const PADOK = {
  tuttu: ["{at}. Kulakları önde, adımı yaylı, seyisi terlememiş. Bakmayı bilen buna bakar.", "{at} ringde üç tur döndü, üçünde de aynı yere bastı. Kafan ona gitti."],
  tutmadi: ["{at} sana göz kırptı. Atlar herkese göz kırpar, sinek var.", "{at} çok güzel. Güzellik yarışı değil diye uyardılar, sen notunu aldın."],
  gec: "Programda bir isim: Geç Kalan. Kalbin hızlandı. Ferdi ringin ucundan başparmağını kaldırdı. At da seni gördü, şeker aradı.",
  not: "Oynanan her liranın yirmi sekiz kuruşu kesilir. Uzun koşuda kazanan hep kasadır, at değil.",
};
