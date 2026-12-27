// From the upper gates down to the ferries. The museum keeps its lunch break. The tomb is visited from outside.
import { hm } from "../../../../core/time.ts";
import { SIX } from "../../../kisi.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "emn.nuruosmaniye", tur: "carsi", ad: "Kapalıçarşı", x: 5.5, y: 9.5, yer: "emn.kapali", saat: [hm(9), hm(19)], gunler: SIX,
    karsila: ["Nuruosmaniye Kapısı’nda biri eline bir parça kumaş tutuşturdu. “Ablasını içeride bulursun.”", "Kapıdan birlikte girdiğin çift iki ayrı vitrinin önünde kaldı. İkisi de sana sesleniyor."],
    isler: [
      { id: "pazarlik", ad: "Bir mendil için pazarlık et", dk: 20, tl: 7, zar: ["sokak", 4], etki: "m5 so2 i1", olmazEtki: "m1 so1",
        olur: ["Tek mendil parasına iki tane aldın. İkincisini daha sen istemeden cebine yerleştirdi.", "“Üstüne adımı da işler misin?” dedin. Karşı dükkândan iğne geldi, beklerken çay içtin."],
        olmaz: ["Peşin son fiyatı söyledin. Tezgâhtar gülerek kabul etti. Camda daha ucuzu yazıyordu."] },
      { id: "kupon", ad: "Hüsam’la bir topu aç", dk: 25, biri: "emn.husam", etki: "b3 zi1 m3",
        olur: ["Dükkân yetmedi, iki ucundan tutup sokağa çıktınız. Geçenler birer çiçeği beğendi.", "Hüsam Efendi kumaşın kenarını birden salıverdi. İpek omuzlarına su gibi aktı."] },
      { id: "yol", ad: "Aynı kapıya geri dönmeyi dene", dk: 30, enerji: 3, zar: ["zihin", 5], etki: "m5 zi2", olmazEtki: "e-2 zi1",
        olur: ["İki kemer, bir köşede duran kırmızı terlik. Hepsini doğru hatırladın.", "Kokuları izledin, kahveye varınca sola döndün. Kapıda aynı çırak, elinde aynı tepsi."],
        olmaz: ["Aynı vitrine üçüncü gelişinde dükkân sahibi sana bir tabure verdi."] },
    ],
    dedikodu: ["{ad} pazarlık ederken karşı dükkân kepengi indirmeyi unutmuş.", "Çarşıda {ad} için birer karış açılan kumaşlar akşama zor toplanmış."],
  },
  {
    id: "emn.kalip", tur: "atolye", ad: "Büyük Valide Han · Baskı odası", x: 19.5, y: 9.5, yer: "emn.han", saat: [hm(8), hm(17)], gunler: SIX,
    karsila: ["Avludan bakınca üç ip dolusu yazma. Yukarıdan bir ses, “Mavilere değme, daha yaş.”", "Merdivenin başından bir işaret geldi. İkinci kattaki dar odanın kapısı açık."],
    isler: [
      { id: "iz", ad: "Yazmaya tahta kalıp bas", dk: 35, tl: 8, enerji: 3, zar: ["zihin", 4], etki: "m6 zi2", olmazEtki: "m1 zi1",
        olur: ["Son karanfil ilkinin yanına tam oturdu. Eli boyalı usta alkış niyetine dirseğiyle masaya vurdu.", "İki kenarı birleştirince ortada bir çift yaprak çıktı. Kalıbın neresinde saklıydı bunlar?"],
        olmaz: ["Kalıbı ters çevirdin. Bir dal çiçek öbürlerinin üstüne doğru büyüdü."] },
      { id: "avlu", ad: "Avluda yazmaları topla", dk: 25, enerji: 4, acik: true, etki: "i2 m3 be1",
        olur: ["Üç ipi sırayla boşalttın. Avlunun taşına birden güneş düştü.", "Rüzgârla havalanan yazmayı aşağıda bir hamal omzuyla yakaladı. Katlarken hikâyesini de anlattı."] },
      { id: "defter", ad: "Sinem’le desen çıkar", dk: 20, biri: "emn.sinem", etki: "b3 m3 zi1",
        olur: ["Sinem çinide gördüğü yaprağı çizdi. Sen diğer yarısını tamamladın.", "Avludaki kediyi desenin içine sakladınız. Bir tek çırak buldu."] },
    ],
  },
  {
    id: "emn.tahmis", tur: "pazar", ad: "Mısır Çarşısı ve çevresi", x: 52.5, y: 9.5, yer: "emn.misir", saat: [hm(9), hm(19)],
    karsila: ["Tahmis’ten kahve kokusuyla giriyorsun. İlk dönemeçte portakal kabuğu, arkasından karabiber.", "Tezgâhın öbür ucundaki kaşık bir kayboluyor, bir tepeleme sumakla çıkıyor."],
    isler: [
      { id: "koku", ad: "Sait Usta’yla koku seç", dk: 25, biri: "emn.sait", etki: "b3 m4 zi1",
        olur: ["Üç kâğıda üç damla. Birinden çocukken bayramda öptüğün ellerin kokusu geldi.", "Usta şişenin adını başparmağıyla kapattı. “Şimdi sen koy adını.” Bir sokağın adını söyledin."] },
      { id: "kese", ad: "Baharatları kokusundan ayır", dk: 15, zar: ["zihin", 5], etki: "m5 zi2 i1", olmazEtki: "zi1",
        olur: ["Gözünü açtığında kimyonla kişniş doğru ellerindeydi. Bu defa tezgâhtar gözlerini kapattı.", "Mahlebi hemen bildin. “Paskalya çöreğini nerede yersin?” diye sordu esnaf."],
        olmaz: ["Daha ilk kesede hapşırdın. Cevabı arkandaki üç müşteri birden verdi."] },
      { id: "lokum", ad: "Vesile’yle lokum tarttır", dk: 15, tl: 5, biri: "emn.vesile", etki: "m4 b3 t8",
        olur: ["Vesile Teyze gül yapraklarını tek tek saydı. Sonuncusunu da senin avucuna bıraktı.", "Kâğıda sarılana kadar iki tane daha yediniz. Kefe hafifledi, terazinin başındaki güldü."] },
    ],
  },
  {
    id: "emn.turbe", tur: "ziyaret", ad: "Hatice Turhan Sultan Türbesi önü", x: 63.5, y: 9.5, yer: "emn.cami", saat: [hm(7), hm(20)],
    karsila: ["Yeni Cami ile Mısır Çarşısı arasında bir an durdun. Güvercinlerin kanat sesini seçebiliyorsun.", "Meydanı geçen bir kadın türbeye doğru döndü. Elindeki ağır torbaları usulca bıraktı."],
    isler: [
      { id: "dua", ad: "Dışarıdan bir Fatiha oku", dk: 10, etki: "v4 m2",
        olur: ["Bildiğin isimleri içinden bir bir geçirdin. Bir tanesini epeydir anmamıştın.", "Yanında duran da ellerini yüzüne sürdü. Göz göze geldiniz, başıyla selam verdi."] },
      { id: "adim", ad: "Nurdan’la avlu duvarını dolaş", dk: 20, biri: "emn.nurdan", etki: "v2 b4 m3",
        olur: ["Nurdan adımlarını saydı. Annesinin ilk dinlendiği yere gelince koluna girdi.", "Köşede birinin torbası yırtıldı. Nurdan yedek bez çantasını çıkardı, sen elmaları topladın."] },
    ],
  },
  {
    id: "emn.demiryolu", tur: "muze", ad: "Sirkeci Garı · Demiryolu Müzesi", x: 107.5, y: 9.5, yer: "emn.gar", saat: [hm(9), hm(17)], gunler: 62,
    karsila: ["Garın eski bekleme salonu. Bir odanın içine bunca istasyon sığmış.", "Kapıda saate baktın. İçeride bir avuç insan, gözleri eski bir makinist kabininde."],
    isler: [
      { id: "kabin", ad: "Makinist bölümüne yakından bak", dk: 20, saat: [hm(9), hm(12, 30)], etki: "m4 zi1",
        olur: ["Ön camdan bakınca kendini bir an Halkalı yolunda buldun. Arkandaki çocuk usulca düdük çaldı.", "Yanındaki ziyaretçi camın sol köşesini gösterdi. “Direğin geçtiğini ilk oradan görürdük.”"] },
      { id: "plan", ad: "Eski planda istasyonu ara", dk: 25, saat: [hm(13), hm(17)], zar: ["zihin", 4], etki: "m5 zi2", olmazEtki: "zi1",
        olur: ["Kıyının kıvrımı ele verdi. Önündeki solgun çizginin hemen üstünde duruyorsun.", "Makasları takip edince peronu buldun. Sonra yanına gelip bakan birine de gösterdin."],
        olmaz: ["Yanlış hattı izledin, kendini başka bir şehirde buldun. Bu kez camın sağından başladın."] },
      { id: "kare", ad: "Garda eski bir kareyi canlandır", dk: 15, etki: "m4 ka1",
        olur: ["Elinde valiz yerine bir kese kâğıdı, eski fotoğraftaki gibi başını hafif yana eğdin.", "Yolcu rolüne gönüllü bir çift çıktı. Fotoğrafı çeken de kadraja girince bir başkası geldi."] },
    ],
  },
  {
    id: "emn.sogukluk", tur: "hamam", ad: "Nalın Hamamı", x: 27.5, y: 20.5, yer: "emn.hamam", saat: [hm(7), hm(22)],
    karsila: ["Kapı açılınca kaldırıma bir sabun kokusu yayıldı. İçeride nalınlar takırdıyor.", "Soğuklukta bir çay kaşığı döndü, içeriden üç ayrı tas sesi geldi."],
    isler: [
      { id: "havlu", ad: "Nermin’le havlulara saçak ör", dk: 25, biri: "emn.nermin", etki: "m4 b3 zi1",
        olur: ["Senin ucundan bir düğüm fazla çıktı. Nermin Abla onu da kendi tarafına ekledi.", "İki havlunun ucuna aynı dalı işlediniz. Bir gelin çeyizine takım istedi."] },
      { id: "serbet", ad: "Soğuklukta şerbet iç", dk: 20, tl: 4, etki: "m3 e4 t3",
        olur: ["Karanfil kokusu havlunun ucuna sindi. İçip bitirdikten sonra da başını yastığa bıraktın.", "Bardağın teri mermere halka çıkardı. Parmak ucunla halkaya iki kulak çizdin."] },
    ],
  },
  {
    id: "emn.lule", tur: "nargile", ad: "Lüle Bahçesi", x: 39.5, y: 20.5, yer: "emn.nargile", saat: [hm(16), hm(1)], gunler: SIX,
    karsila: ["Bahçedeki her masada ayrı bir oyun. Birinin başında iki kişi, arkasında on iki akıl hocası.", "İçeriden kahkaha taşıyor, tentenin altında iki inatçı hâlâ ilk hamlede."],
    isler: [
      { id: "satranc", ad: "Galip’le bir el satranç oyna", dk: 40, biri: "emn.galip", zar: ["zihin", 5], etki: "b4 m5 zi2", olmazEtki: "b2 zi1",
        olur: ["Şahı köşeye kıstırdın. Galip elini uzattı, öteki eliyle taşları yeniden dizmeye başladı.", "Bir atı iki defa gözden çıkardın. Galip bu defa maçı değil, oyunu anlatmanı istedi."],
        olmaz: ["Öndeki piyonu kurtardın. O sırada Galip arkadan bütün oyunu aldı."] },
      { id: "cay", ad: "Közde demlenen çayı söyle", dk: 25, tl: 3, etki: "e3 m3",
        olur: ["Küçük demlikten üçüncü bardak da çıktı. Masanın boş tarafı doldu.", "Bardağın dibindeki şekeri karıştırmaya üşendin. Son yudum bir akşamlık tatlı çıktı."] },
      { id: "nargile", ad: "Bahçede nargile iç", dk: 50, tl: 24, etki: "m4 s-2",
        olur: ["Masadakiler bir ara aynı anda sustu. Az öteden taşların tıkırtısı geliyor.", "Gömleğine koku sinmiş. Hava almak için bahçe kapısına çıktın."] },
    ],
    dedikodu: ["{ad} dün Lüle’de oturmuş, seyircilerin hepsini tek masaya toplamış.", "Lüle’de dün gece {ad} kalkınca tahta boş kalmış. Oyun dağılmış."],
  },
  {
    id: "emn.capa", tur: "balik", ad: "Galata Köprüsü · Oltacılar", x: 52.5, y: 33.5, yer: "kopru", saat: [hm(5), hm(23)],
    karsila: ["Önünde bir kova genişliğinde yer açıldı. Sağındaki de solundaki de sana “Biraz öte” dedi.", "Dört kişi omuz omuza durmuş suya bakıyor. Biri kıpırdadı mı hepsinin bileği oynuyor."],
    isler: [
      { id: "capari", ad: "Ödünç oltayla çapari at", dk: 40, enerji: 4, acik: true, zar: ["irade", 4], etki: "m6 ir2", olmazEtki: "m-1 ir1",
        olur: ["Sağındaki “şimdi” dedi. Çekerken ucunda parlayan iki istavrit, olta sahibinin kovasına düştü.", "Su çekiliyor sandın, öyle ağır. Üç misinayı birden kaldırdın, balık seninkinde."],
        olmaz: ["Kovayı gören martı, içini de görünce kalkıp yan kovaya geçti.", "Yemi kaptırdın. Yanındaki balıkçı senin kadar balığın da acemiliğine verdi."] },
      { id: "dugum", ad: "Semiha’yla misinayı çöz", dk: 20, biri: "emn.semiha", acik: true, etki: "m4 b4 zi1",
        olur: ["İkiniz de aynı düğümün ucuna geldiniz. Semiha Hanım “Mesain bitti” deyip termosu açtı.", "Sen makarayı tuttun, Semiha Hanım çözerek köprünün ortasına kadar yürüdü."] },
      { id: "termos", ad: "Oltacılara sıcak çay dağıt", dk: 15, tl: 6, mevsim: "kis", etki: "m4 i2 v1",
        olur: ["Bir el bardağı tutunca oltayı öteki aldı. Bir sıra adam usul usul yana kaydı.", "Çay bitti, cebine iki mandalina sıkıştırdılar. Biri hâlâ sıcacık."] },
    ],
    dedikodu: ["{ad} köprüden koca bir şey çekmiş. İki olta boyuymuş diyorlar.", "Köprünün bu ucunda {ad} için yarım kova yer ayırmışlar."],
  },
  {
    id: "emn.uskumru", tur: "lezzet", ad: "Balık ekmek tekneleri", x: 45.5, y: 26.5, yer: "tekne", saat: [hm(11), hm(22)],
    karsila: ["Kuyruğun bir ucu sende, bir ucu dalganın üstünde. Izgaraya sığmayan soğanlar sıçrıyor.", "Tekne inip kalktıkça uzanan ekmek de inip kalkıyor. Önündeki ikinci denemede tuttu."],
    isler: [
      { id: "yarim", ad: "Sıraya gir, yarım ekmek al", dk: 25, tl: 10, kere: 2, etki: "m4 t29",
        olur: ["Sıra sana gelince uskumruyu ekmeğe öyle bir kapattılar ki kâğıdı açınca deniz koktu.", "Izgaradan çıkan ilk balık seninki. Soğanı az dedin, balığı örtecek kadar az koydular."] },
      { id: "bardak", ad: "Bir bardak turşu suyu iç", dk: 10, tl: 3, etki: "m3 t4",
        olur: ["Altta kalan lahanayı çıkarmak için bardağı iyice eğdin. Burnunun ucu da pembe.", "Vapur düdüğü acının tam üstüne yetişti, öksürdüğünü kimse duymadı."] },
      { id: "usta", ad: "Ömer Reis’e limon yetiştir", dk: 15, enerji: 2, etki: "m3 i1 b3", biri: "emn.omer",
        olur: ["Ömer Reis elini uzattı, dalga çekti. Dönüşte limonu da gülerek aldı.", "İki kasa limonu elden ele geçirdiniz. Kuyruğun sonundan biri “Bana da!” dedi."] },
      { id: "helva", ad: "Üstüne sıcak helva ye", dk: 15, tl: 6, mevsim: "kis", etki: "m4 t12",
        olur: ["Kenarları biraz yanmış, ortası kaynıyor. İlk kaşığı soğutana kadar parmakların ısındı.", "Elindeki kabın dibini sıyırırken aynı sesi yanındaki masadan da duydun."] },
    ],
  },
  {
    id: "emn.bogaz", tur: "vapurturu", ad: "Eminönü · Boğaz turu", x: 81.3, y: 26.5, yer: "iskele", saat: [hm(10), hm(22)],
    karsila: ["“Gidiş dönüş!” diye sesleniyorlar. Camın önünde iki boş koltuk göründü.", "İskelede bir aile, herkesin aynı anda sığacağı bir fotoğraf için vapurun kalkmasını bekliyor."],
    isler: [
      { id: "kiyi", ad: "Kısa Boğaz turuna çık", dk: 100, tl: 12, saat: [hm(10), hm(17)], etki: "m7 e3",
        olur: ["Gidişte Dolmabahçe’yi seyrettiğin yerde dönüşte Üsküdar kayıyor. Eminönü’ne yine aynı koltukta vardın.", "Bir çocuğa kıyıdaki sarayları göstereyim dedin. Dönüş yolunda sana iskeleleri o saydı."] },
      { id: "mehtap", ad: "Akşam üst güverteden tur at", dk: 90, tl: 16, mevsim: "yaz", saat: [hm(18, 30), hm(20, 30)], acik: true, etki: "m8 v2",
        olur: ["Köprünün altına girince konuşmalar bir an kesildi. Dönüşte her pencerenin ışığı suda uzundu.", "Çayını soğuttun. İki yakanın ışıklarından hangisine daha yakınsın derken Yeni Cami karşıya çıktı."] },
      { id: "palamar", ad: "Davut’la yanaşanları izle", dk: 15, biri: "emn.davut", etki: "m3 b3 so1",
        olur: ["Davut iskeleye gelişinden yolcusu kalabalık vapuru tanıdı. İnenleri saymaya ellide son verdin.", "İp gerildi, iskele bir parmak oynadı. Davut daha ilk yolcu inmeden ilerideki tanıdığına el salladı."] },
    ],
    dedikodu: ["{ad} iskeleye ilk gelenmiş, vapurdan son inen de oymuş.", "Dün {ad} Boğaz turu için öyle bir yer seçmiş ki martı bile omzunun üstünden bakmış."],
  },
];
