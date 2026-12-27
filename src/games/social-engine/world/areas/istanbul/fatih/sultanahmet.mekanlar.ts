// The square before the crowds, three visits setting out from the cistern and the workshops on either side of the tram.
import { hm } from "../../../../core/time.ts";
import { SIX } from "../../../kisi.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "sul.sipahi", tur: "carsi", ad: "Arasta Çarşısı", x: 10.5, y: 9.5, yer: "sul.arasta", saat: [hm(9), hm(19)],
    karsila: ["İki dükkân arasına bir yolluk serilmiş. Püsküllerin üstünden bir çift güvercin geçiyor.", "Çarşının bir ucunda bakır tıkırtısı, öbüründe üç dilde aynı pazarlık."],
    isler: [
      { id: "oyalar", ad: "İşlemeli kese için pazarlık et", dk: 20, tl: 8, zar: ["karizma", 5], etki: "m6 ka2", olmazEtki: "m1 ka1",
        olur: ["“Fiyatı indirmem, ikincisini ben hediye ederim.” Ufacık kesenin içinden bir küçüğü daha çıktı.", "Acemiliğini saklamadın. Usta ilk pazarlığın şerefine kenarına nazar boncuğu dikti."],
        olmaz: ["Masaya parayı erken bıraktın. Kese artık senin, satıcının keyfi de yerinde."] },
      { id: "komsu", ad: "Nihal Hanım’la vitrinleri gez", dk: 30, biri: "sul.nihal", etki: "b4 m4",
        olur: ["Her dükkândan bir ses geliyor. Sonuna vardığınızda Nihal Hanım seni en az yedi kişiyle tanıştırmıştı.", "Bir bohçanın bağını çözdü. İçinden kendi eliyle ördüğü yakanın eşi çıktı."] },
      { id: "kaz", ad: "Mozaiklerde kazları ara", dk: 35, tl: 15, etki: "zi2 m5",
        olur: ["Kaz güden çocukları ararken küçük taşlardan yapılmış bir ayının elindeki elmayı gördün.", "Yerdeki taşlarda bir sürü kaz peş peşe. Başlarında duran çocuklar kadar sen de onları gözledin."] },
    ],
    dedikodu: ["Arasta’da {ad} diye seslenen esnafın üçü birden aynı kapıdan başını uzatmış.", "Dün {ad} çarşıyı yavaş yavaş dolaşmış. Tezgâhtarlar birbirine çay göndermiş."],
  },
  {
    id: "sul.avlu", tur: "ziyaret", ad: "Sultanahmet Camii avlusu", x: 24.5, y: 9.5, yer: "sul.cami", saat: [hm(5), hm(22)],
    karsila: ["Revakların gölgesi bir tarafa düşmüş. Taşlar bir yanda serin, öte yanda ılık.", "Meydanda kalabalık dalga dalga geçiyor. Avluda ayak sesleri yavaşlıyor."],
    isler: [
      { id: "sabah", ad: "Sabah avluda sessizce otur", dk: 20, saat: [hm(5), hm(8)], etki: "m5 v3",
        olur: ["Bir kuş avluyu alçaktan geçti. Dışarıda bir simit arabasının tekeri takılana kadar kimse kıpırdamadı.", "Yanındaki amca iki elini dizlerine koymuştu. Bir süre sonra sen de öyle oturduğunu fark ettin."] },
      { id: "yol", ad: "Misafirlere giriş yolunu göster", dk: 15, biri: "sul.munise", etki: "v2 b3 i1",
        olur: ["Munise Teyze çocuk arabasını öteki yola yöneltti. Sen kapıda bekleyenlere yol açtın.", "İki kişi birbirini beklerken ayrı kapılarda kalmış. Munise Teyze’yle ikisini buluşturdunuz."] },
      { id: "kemer", ad: "Revak boyunca bir tur at", dk: 15, etki: "m3 zi1",
        olur: ["Her kemer bir sonrakini çerçeveliyor. Sonuna vardığında dönüp bir de öbür uçtan baktın.", "Çocukların el ele dizilip bir kemerin gölgesine sığmaya çalışmasına yer açtın."] },
    ],
  },
  {
    id: "sul.meydan", tur: "manzara", ad: "At Meydanı · Alman Çeşmesi", x: 48.5, y: 18.5, yer: "alman", saat: [hm(4), hm(1)],
    karsila: ["Çeşmenin kubbesi altın altın parlıyor. Öte yanda Dikilitaş’ın dibine çömelmiş bir fotoğrafçı var.", "Örme Dikilitaş’tan beri gelen ayak sesleri çeşmenin önünde birbirine karışıyor."],
    isler: [
      { id: "bos", ad: "Boş meydanın resmini çek", dk: 15, saat: [hm(4, 30), hm(7)], acik: true, etki: "m5 zi1",
        olur: ["Üç taş aynı karede. Bir köşede de simitçinin taştan uzun gölgesi.", "Çeşmenin kemerinden baktın, meydan baştan başa boş. Bir nefes sonra ilk temizlik arabası geçti."] },
      { id: "goz", ad: "Sütunları göz kararı hizala", dk: 20, zar: ["zihin", 4], etki: "m5 zi2", olmazEtki: "zi1",
        olur: ["İki adım sola, yarım adım geri. Yılanlı Sütun’un kıvrımı iki dikilitaşın arasına yerleşti.", "Telefonu indirip tek gözünü kapattın. Etrafında birden aynı şeyi yapan dört kişi daha vardı."],
        olmaz: ["Tam ortayı buldum derken bir rehber gözünün önünde şemsiyesini açtı."] },
      { id: "ay", ad: "Akşam Hande’yle meydanı dolaş", dk: 35, saat: [hm(17), hm(22)], biri: "sul.hande", etki: "m5 b4",
        olur: ["Hande çantasını yere bıraktı. “Bu akşam sen anlat.” İkiniz de aynı gölgede başka bir şey gördünüz.", "Yıllardır anlattığı meydanı kimse bir şey sormadan geçti Hande. Bir tur daha atmak istedi."] },
    ],
    dedikodu: ["Çeşmenin önünde {ad} durmuş, yanından geçen üç grup da yeni bir şey var diye durmuş.", "At Meydanı’nın ortasında {ad} o kadar uzun durmuş ki bir turist yolunu ona göre tarif etmiş."],
  },
  {
    id: "sul.boya", tur: "atolye", ad: "Ay Çanağı · Ebru ve minyatür", x: 50.5, y: 9.5, yer: "sul.ebru", saat: [hm(10), hm(18)], gunler: SIX,
    karsila: ["Teknenin dibindeki karanlıktan bir sarı halka açıldı. Kenarda İnce Dal’dan gelmiş üç fırça duruyor.", "Yanda bir tekne, masada bir sayfa. Aynı çiçeği iki ayrı ustanın elinden göreceksin."],
    isler: [
      { id: "tekne", ad: "Ebruyu kâğıda al", dk: 35, tl: 9, zar: ["irade", 4], etki: "m6 ir2", olmazEtki: "m2 ir1",
        olur: ["Kâğıdı köşesinden kaldırdın. Suyun yüzündeki mavi damarlar artık elinde.", "Gül dalını hafifçe silktin. Kâğıtta bir kıyı belirdi, kıyıya yanaşan minicik bir kayık da var."],
        olmaz: ["Köşeyi biraz erken çektin. Lale yana eğildi, yanına iki baloncuk düştü."] },
      { id: "tarak", ad: "Gülay Usta’yla tarak çek", dk: 25, biri: "sul.gulay", etki: "b4 zi1 m3",
        olur: ["İlk sırayı o çekti, dönüşü sen aldın. Her dişin ardında ince bir yol kaldı.", "Tarağın ucunda bir renk sana takıldı. Gülay Usta tek hamlede onu bir yaprağa çevirdi."] },
      { id: "nakis", ad: "Minyatüre bir servi ekle", dk: 40, tl: 7, zar: ["zihin", 5], etki: "m6 zi2", olmazEtki: "m1 zi1",
        olur: ["Koyu yeşil servi saray duvarından bir tırnak yükseldi. İnce Dal’ın kalfası yanına iki kuş kondurdu.", "Serviyi ikiye ayıran o ince çizgiyi çizerken sayfanın ucundaki kediyi de gördün."],
        olmaz: ["Bir damla boya fırçaya fazla geldi. Servinin altına gölge diye yaydın."] },
    ],
  },
  {
    id: "sul.gezi", tur: "muze", ad: "Yerebatan’dan müzelere", x: 56.5, y: 9.5, yer: "sul.sarnic", saat: [hm(9), hm(17)], gunler: 126,
    karsila: ["Yerebatan’a inen merdiven serin. Karşıda Ayasofya, meydanın ötesinde İbrahim Paşa Sarayı.", "Bir aile burada ikiye ayrıldı. Küçükler sarnıcı, büyükler sarayı seçti."],
    isler: [
      { id: "damla", ad: "Sarnıçta su damlalarını dinle", dk: 35, tl: 10, etki: "m5 ir1",
        olur: ["Önce ayak sesleri, sonra bir sütuna yakın tek tük damlalar. Çıkarken hâlâ aynı aralıkla adım atıyordun.", "Sütunların arasında durdun. Alnının ortasına bir damla su düştü, yankısından önce güldün."] },
      { id: "bas", ad: "Medusa başlarını bul", dk: 30, tl: 10, etki: "m4 zi2",
        olur: ["Yan duran yüzün gözüne bakmak için başını yana eğdin. Arkanda bir sıra insan aynı açıyla durdu.", "Ters duran başı suya vuran yansımada bir anlığına düz gördün."] },
      { id: "aya", ad: "Ayasofya Müzesi’ni gez", dk: 75, tl: 40, enerji: 4, saat: [hm(9), hm(16)], etki: "m8 zi3 v2",
        olur: ["Kubbeye bakarken ağzın açık kalmış. Yanındaki adam da boynunu ovuşturuyor.", "Bir mozaiğe vuran ışık adım attıkça yer değiştirdi. Aynı iki adımı bir daha attın."] },
      { id: "saray", ad: "İbrahim Paşa Sarayı’na geç", dk: 65, tl: 25, enerji: 3, saat: [hm(9), hm(16)], etki: "zi3 m6",
        olur: ["Müzenin halılarında bir deseni gözüne kestirdin. Bir sonraki odada aynı deseni bir kitapta buldun.", "Koca bir halıya eğildin. Sol alt köşede bir düğümün rengi ayrılıyordu, belli ki senin gibi biri atmış."] },
    ],
  },
  {
    id: "sul.birinci", tur: "koru", ad: "Topkapı Sarayı · Birinci avlu", x: 82.5, y: 9.5, yer: "sul.kapi", saat: [hm(9), hm(17)], gunler: 125,
    karsila: ["Bâb-ı Hümâyun’dan geçtin. Meydanın uğultusu geride kaldı, önünde geniş bir avlu var.", "Kapıdan iki kişi yan yana geçti. Çınarın altında onlara kalabalık bir aile katıldı."],
    isler: [
      { id: "agac", ad: "Talip’le ağaçları dolaş", dk: 25, biri: "sul.talip", etki: "b3 m4 zi1",
        olur: ["Talip gövdeye yaslanıp bir dalı gösterdi. Kuş yuvasını üçüncü bakışta gördün.", "Avucunda kurumuş bir yaprakla avluyu boydan boya geçtiniz. Aynı genişlikte bir tane daha bulamadınız."] },
      { id: "kapi", ad: "Sarayın iç avlularına geç", dk: 105, tl: 40, enerji: 6, saat: [hm(9), hm(15)], etki: "m8 zi3",
        olur: ["İki kulenin arasından içeri girdin. Mutfak bacalarını sayarken yanından geçen grubun en arkasında kaldın.", "Taş döşeli yollardan köşklere kadar yürüdün. Dönüşte kapının iki kanadını da defterine çizdin."] },
      { id: "otur", ad: "Gölgeye oturup ayak dinlendir", dk: 20, acik: true, etki: "m3 e4",
        olur: ["Ayakkabının içindeki küçücük taşı çıkardın. Avlunun kalanı gözüne kısacık göründü.", "İki çınar arasından bir rüzgâr döndü. Haritanın açıldığı yerde bir leke, sabahki susam."] },
    ],
  },
  {
    id: "sul.cinaralti", tur: "caybahcesi", ad: "Gülhane’de çay", x: 103.5, y: 9.5, yer: "sul.gulhane", saat: [hm(8), hm(21)],
    karsila: ["Kapının yanında koşan çocuklar, yol boyunca ağır ağır giden bebek arabaları. İleride bir tepsi parlıyor.", "Çınarların gölgesi masalara düşmüş. Bir serçe koca bir ekmek parçasını zapt etmeye çalışıyor."],
    isler: [
      { id: "demlik", ad: "Ağaç altında demlik söyle", dk: 40, tl: 8, etki: "m5 e3",
        olur: ["Bir bardak da karşıdaki boş sandalyeye koydun. Az sonra masayı paylaşmak isteyen biri çıktı.", "Yaprakların arasından sızan güneş elindeki çayın üstünde ağır ağır gezdi."] },
      { id: "guzin", ad: "Güzin Hanım’la renk ara", dk: 30, biri: "sul.guzin", acik: true, etki: "b4 m4 zi1",
        olur: ["Aynı daldan düşmüş iki yaprak, iki ayrı yeşil. Güzin Hanım birini defterine koydu, ötekini sana bıraktı.", "Çimenlere bakarken bir sokak kedisi gelip paletin üstüne oturdu. En güzel yeşil gözleriymiş."] },
      { id: "sicak", ad: "Soğukta salebi avuçla", dk: 15, tl: 5, mevsim: "kis", etki: "m3 e2 t5",
        olur: ["Parmakların kulpa sığmadı. Kupayı iki elinle tutunca iyice ısındın.", "Tarçın burnunun ucuna kondu. Garson kibarca peçeteyi yaklaştırdı."] },
    ],
    dedikodu: ["Gülhane’de {ad} için yer tutanlar çayı tazelemiş. Sonunda bütün masa birbirini tanımış.", "Kapıcı {ad} diye seslenince Gülhane’de üç kişi birden el etmiş."],
  },
  {
    id: "sul.mermerlik", tur: "hamam", ad: "Köpük Hamamı", x: 21.5, y: 20.5, yer: "sul.hamam", saat: [hm(7), hm(23)],
    karsila: ["Kubbenin ışık deliklerinden mermere yuvarlak yuvarlak aydınlık düşüyor.", "Arada bir düşen tasın sesi arkadaki odadan bile bir kere daha geliyor."],
    isler: [
      { id: "nalin", ad: "Cavit’le nalınları eşleştir", dk: 20, biri: "sul.cavit", etki: "i1 b3 m3",
        olur: ["Tam takım oldu derken arada koca bir sol tek kaldı. Cavit kahkahasını tutamadı, öbürü ayağındaymış.", "Sedef kakmaları yan yana getirdin. Başlarda karmakarışık gelen o desenler şimdi çift çift."] },
      { id: "serin", ad: "Soğuklukta limonata iç", dk: 20, tl: 4, etki: "m3 e3 t3",
        olur: ["Buz kırıkları bardağın dibinde eridi, elindeki yelpaze yavaşladı.", "Limonatanın içindeki nane yaprağı dudağına yapışınca öbür sedirdeki çocuk güldü."] },
    ],
  },
  {
    id: "sul.piyaz", tur: "lezzet", ad: "Kaşık Köfte’nin önü", x: 12.5, y: 20.5, yer: "sul.lokanta", saat: [hm(10), hm(22)],
    karsila: ["Önünden geçip gidecektin. Köfteler ızgarada bir yüzünü çevirince sen de döndün.", "Piyazı karıştıran usta bir elinde sirke, bir elinde yağ, seni dirseğiyle buyur etti."],
    isler: [
      { id: "tabak", ad: "Köfteyle piyaz söyle", dk: 30, tl: 16, etki: "m5 t39",
        olur: ["Ekmek ızgaraya bir değip geldi. Üstünde üç çizgi, yanında ince kıyılmış soğan.", "Fasulye tabağının dibine bir parça ekmek bandın. Sirkeyi de son lokmayı da buldun."] },
      { id: "garson", ad: "Elvan’a iki sandalye çıkar", dk: 10, biri: "sul.elvan", enerji: 2, etki: "b3 i1 m2",
        olur: ["Ayakları kaldırımın taşlarına denk getirdin. Elvan masayı da iki parmak kaydırınca tamam.", "Biri çocuk sandalyesiymiş. Gelen ufaklık daha oturmadan seni elinden tutup masaya çağırdı."] },
      { id: "boza", ad: "Üstüne tarçınlı boza iç", dk: 15, mevsim: "kis", tl: 5, etki: "t11 m4",
        olur: ["Kaşığı bardağın ortasına bıraktın, bir süre dimdik durdu.", "Leblebiler başta suyun üstünde gibi duruyordu. Sonuncusu kaşığınla birlikte çıktı."] },
    ],
  },
  {
    id: "sul.kafes", tur: "nargile", ad: "Kafes Oteli · Avlu kahvesi", x: 115.8, y: 20.5, yer: "sul.otel", saat: [hm(17), hm(2)],
    karsila: ["Dar avluda iki bavulun arasına bir tabure sığdırdılar. Üst kattan tavla sesi geliyor.", "Masada iki nargile şişesi, bir fincan kahve. Birisi eski bir haritayla herkese yol soruyor."],
    isler: [
      { id: "kelime", ad: "Konuklarla kelime oyunu oyna", dk: 25, zar: ["karizma", 4], etki: "m5 ka2", olmazEtki: "m1 ka1",
        olur: ["Ellerini açıp kapadın. Üç ayrı dilde yelpaze dediler, üçü de doğru.", "Tramvay zilini öyle bir taklit ettin ki karşı masadaki yolcu valizine uzandı."],
        olmaz: ["Dikilitaş’ı anlatırken herkes ayağa kalktı. Hesabı isteyeceksin sandılar."] },
      { id: "sat", ad: "Mehveş’le gece satrancı oyna", dk: 35, biri: "sul.mehves", saat: [hm(22), hm(1, 30)], etki: "b3 m3 zi1",
        olur: ["Mehveş oda anahtarını verirken tek bakışıyla vezirini kurtardı. Sen o kadarını ancak ikinci bakışta gördün.", "Gelen gidene arada bir sıra verdiniz. En sonunda oyunda dört ayrı kişinin planı vardı."] },
      { id: "lule", ad: "Avluda nargile söyle", dk: 45, tl: 22, etki: "m3 s-2",
        olur: ["Masadaki sohbet taş duvarlardan geri dönüyor. Gülüşmeler uzayınca hikâyenin yarısını kaçırdın.", "Avluya açılan kanatlardan biri kapandı. Sen de bir bardak su isteyip biraz dışarı çıktın."] },
    ],
  },
];
