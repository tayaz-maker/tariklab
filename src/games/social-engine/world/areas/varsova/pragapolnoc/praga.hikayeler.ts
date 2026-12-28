import { hm } from "../../../../core/time.ts";
import type { Hikaye } from "../../hikaye.ts";

export const HIKAYELER: Hikaye[] = [
  {
    kim: "prg.jan", ad: "Dünkü gazete", nerede: "Pan Jan pazar dışında altıdan dörde kadar büfede poğaça ve gazete satar.",
    sonlar: {
      vardiya: "Sabah altıda kepenk yarıya kalkınca altından önce kalem uzanıyor. İki vardiya arasındaki o birkaç dakikada yedi harflik kelimeler bitmek bilmiyor.",
      pencere: "Büfenin camında artık tek bir boş kare kalmıyor. Jan akşamüstü silgiyi eline alıp en son kendi harfini siliyor.",
      ilan: "Jan’ın ilanına üçüncü gün cevap geldi. İki eski arkadaş, bir daha bulmacada takılırlarsa birbirini arayacaklarına söz vermiş. İkisi de sık sık takılıyor.",
    },
    sahneler: [
      { id: "prg.dun", ac: "En öndeki gazete dünün.",
        anlat: "“İyi ki söyledin.” Jan gazetenin ucundaki poğaça kırıklarını süpürdü. “Her sabah biri gelir, dününkünü alır. Bugün geç kaldı. Yeni sayıyı çıkarsam eski gider.”",
        yollar: [
          { id: "bak", soz: "En çok hangi sayfaya bakıyor?", olur: "“Bulmaca. Hep kurşunkalemle. Sonra getirir, kalanına benim kalem işler.”", etki: { bag: 8, iz: "kalem" }, sonra: "prg.yedi", gun: 1 },
          { id: "kim", soz: "Gece işten çıkanlardan mı?", zar: ["sokak", 4], olur: "Tezgâhın altındaki eski tiyatro afişini gösterdin. “Işıkçıydı. Dizleri artık o merdivenleri kaldırmıyor.”", etki: { bag: 10, iz: "isikci" }, olmaz: "“En son sorduğumda emekliydi. Hâlâ sabahın altısında ne işi var?”", olmazEtki: { bag: 5, iz: "goz" }, sonra: "prg.yedi", gun: 1 },
        ] },
      { id: "prg.yedi", ac: "Bulmacayı beraber bitirdiniz mi?",
        anlat: "“Telefon etti. Emekli olunca sabah altıda yola düşmek zor geldi, diyor. Bir harf kaldı.” Jan gazetenin kıvrılmış köşesini camdan uzattı. “İstersen sen tamamla.”",
        ek: { kalem: "Kalemin bir ucu dişlenmiş.", isikci: "Yukarıdan aşağıya ilk kelime SAHNE.", goz: "Gözlüğünün tek sapını bantlamış." },
        yollar: [
          { id: "sor", soz: "Ara, kelimenin başını ona oku.", olur: "Karşıdan uykulu bir ses geldi. “O kelime burada da çıkmadı.” Jan telefonu kapatamadı.", etki: { bag: 8, iz: "alo" }, sonra: "prg.sonharf", gun: 1 },
          { id: "as", soz: "Acele etme. Camekâna as.", olur: "Targowa’dan dönen ilk yolcu durdu. O da bulamadı.", etki: { bag: 9, iz: "cam" }, sonra: "prg.sonharf", gun: 1 },
        ] },
      { id: "prg.sonharf", ac: "Hangi harfti?",
        anlat: "“Bilmiyorum. O da bilmiyormuş.” Jan büfenin önünü süpürdü. “Biliyor musun, bana telefon ederken hâlâ ‘Gazeteci’ der. Ben de ona ‘Dünkü’.”",
        ek: { alo: "Defterinde bir telefon numarasının yanı boş.", cam: "Camda üç kişinin yazısını seçiyorsun." },
        yollar: [
          { id: "ad", soz: "Bugün gazeteye ilan ver. ‘Dünkü, beni ara. Jan.’", olur: "Adını kâğıda yazdı, bir de soyadını ekledi. “Soyadım fazla mı?”", etki: { bag: 13, moral: 5 }, son: "ilan" },
          { id: "tut", soz: "Gece vardiyasından çıkanlar var. Birine de sen sor.", olur: "Kasanın yanına iki kalem koydu. Bir de kalemtıraş.", etki: { bag: 12, itibar: 3 }, son: "vardiya" },
          { id: "orta", varsa: "cam", soz: "Yarın herkes bir harf yazsın.", olur: "Jan cama bir kare çizdi. “Bunu Dünkü’ye ayırayım.”", etki: { bag: 15, maneviyat: 4 }, son: "pencere" },
        ] },
    ],
  },
  {
    kim: "prg.anh", ad: "Avlunun bası", nerede: "Pazar dışında öğleden sonra birden akşam ona kadar Anh’ın gitarını dinle.",
    sonlar: {
      kapali: "Anh ilk defa Arka Oda’da kendi bestesini çaldı. Dans edenlerin içinde onu sokakta her akşam bir kıta dinleyip gidenler vardı. O gece sonunu duydular.",
      erken: "Akşamüstü Ząbkowska’ya yolu düşenler vitrinlerin önünde biraz oyalanıyor. Önce gitar duyuluyor. Sonra esnaf kepenkleri tek tek indiriyor. En son ses Anh’ın.",
      sessiz: "İki komşu yukarıdan birer yastık sarkıttı. Anh’ın en hafif çaldığı akşamda ilk kez avlunun dört katı birden onu dinledi.",
    },
    sahneler: [
      { id: "prg.ritim", ac: "Neden hep aynı yerde duruyorsun?",
        anlat: "“Bekle.” Anh tellere dokundu. Tam elini kaldırınca Ząbkowska tarafında bir kepenk indi. “Duydun mu? Parçanın basını o çalıyor. Dün dükkânı erken kapattılar, sonunu getiremedim.”",
        yollar: [
          { id: "say", soz: "Sen çal. Kepenkleri ben sayarım.", zar: ["irade", 4], olur: "İkincinin ardından bir bisiklet geçti. Zilini de hesaba katınca ölçü yerine oturdu.", etki: { bag: 10, iz: "zil" }, olmaz: "Bir kepenk yarıda takıldı. Anh seninle birlikte son sayıyı bekledi.", olmazEtki: { bag: 6, iz: "ara" }, sonra: "prg.kepenk", gun: 1 },
          { id: "vur", soz: "Kutunun kenarına vursam olur mu?", olur: "“Yumuşak vur.” Vurunca içindeki bozukluklar hopladı. “Bunu da tut.”", etki: { bag: 9, iz: "kutu" }, sonra: "prg.kepenk", gun: 1 },
        ] },
      { id: "prg.kepenk", ac: "Bugün kaçta kapatıyorlar?",
        anlat: "“Bugün onlardan önce ben kapatıyorum.” Anh gitarı kılıfına soktu. “Iga gece Arka Oda’da çalmaya çağırdı. Şu dükkânı aşağı nasıl indiririm onu düşünüyorum.”",
        ek: { zil: "Gidon zili ödünç almış.", ara: "Kepengini yarıya kadar açık tutan adam el salladı.", kutu: "Kutusunu bilerek boşaltmamış." },
        yollar: [
          { id: "kayit", soz: "İzinlerini alıp kaydedelim.", olur: "Dükkân sahibi kepengi iki kere indirip kaldırdı. “İlkini sil. Onu sabahki hâlimle indirdim.”", etki: { bag: 11, iz: "kaset" }, sonra: "prg.basnota", gun: 1 },
          { id: "yer", soz: "Önce avluda bir dene.", olur: "Duvarlar en küçük tıkırtıyı geri verdi. Üst katta bir ışık yandı. Anh gitarı hemen susturdu.", etki: { bag: 9, iz: "ust" }, sonra: "prg.basnota", gun: 1 },
        ] },
      { id: "prg.basnota", ac: "Yeni parçayı nerede dinleyeceğiz?",
        anlat: "“Barda gece yarısı boşluk var. Esnaf o saatte çoktan uyuyor. Benim de en çok onlara çalasım var.” Gitarın üstünde iki kâğıt duruyor. Birine saati, öbürüne sokağı yazmış.",
        ek: { kaset: "Kulaklıktan bir kepenk indi.", ust: "Dün ışığı yakan komşudan bir not gelmiş. “Devamı yok mu?”" },
        yollar: [
          { id: "dans", soz: "Geceye adını yazdır. Biz de geliriz.", olur: "“Benim adım kısa, hepiniz sığarsınız.” Kalemi sana uzattı.", etki: { bag: 13, itibar: 3 }, son: "kapali" },
          { id: "aksam", soz: "İlkini hep çaldığın yerde, paydosta çal.", olur: "Altı dükkânı dolaştı. Birinden elinde katlanır tabureyle çıktı.", etki: { bag: 12, moral: 4 }, son: "erken" },
          { id: "fisilti", varsa: "ust", soz: "Avluda devam et. Kutuyu ben tutarım.", olur: "“Bu duvarlar iyi çalıyor.” Parmaklarının ucuyla kutunun üstünü yokladı.", etki: { bag: 15, maneviyat: 5 }, son: "sessiz" },
        ] },
    ],
  },
  {
    kim: "prg.halyna", ad: "İkinci ses aranıyor", nerede: "Gündüz gezinirken Halyna’ya rastlarsan elindeki ilana bak.",
    sonlar: {
      cam: "Karşılıklı iki açık pencereden bir ezgi geçiyor. Halyna elini kaldırınca ikisi de kesiliyor. Elini indirmeden öylece gülüyor bir süre.",
      ogle: "Üç Çatal’da tabakların toplandığı o kısacık arada herkes bir cümle söylüyor. Halyna şefliği kasadan ödünç aldığı kurşunkalemle yapıyor.",
      solo: "İlk provaya altı kişi geldi. Halyna sandalyeyi çekip aralarına oturdu. Koro şefliğini yıllar sonra ilk kez bir başkasına bırakmak iyi gelmiş.",
    },
    sahneler: [
      { id: "prg.koroilan", ac: "İlanın köşesini koparmışsın.",
        anlat: "“Kendi numaramı ben aldım.” Halyna kâğıdı cebine soktu. “Ukrayna’da postanede bir korom vardı. Burada da olsun dedim. Herkese provaya kaçta gelirsin diye soruyorum. Aynı saati söyleyen iki kişi çıkmadı.”",
        yollar: [
          { id: "isim", soz: "İlk arayan ne zaman boş?", olur: "“Öğle yemeğinden sonra on dakika. Yalnız o sırada herkes bulaşık topluyormuş.”", etki: { bag: 8, iz: "on" }, sonra: "prg.perde", gun: 1 },
          { id: "kat", soz: "Belki aynı binada oturan iki kişi vardır.", zar: ["sokak", 4], olur: "İki aday yan yana avlularda. Pencereleri aynı ağaca bakıyor.", etki: { bag: 10, iz: "agac" }, olmaz: "Aynı numaralı iki bina çıktı. Sokağın adını ikiniz de atlamışsınız.", olmazEtki: { bag: 6, iz: "sayi" }, sonra: "prg.perde", gun: 1 },
        ] },
      { id: "prg.perde", ac: "Kaç kişi oldunuz?",
        anlat: "“Ben, bir aşçı, bir de Ząbkowska’da vestiyerde çalışan kadın. İkisinin de sesi kalın.” Halyna ellerini iki yana açtı. “Benim aradığım da şöyle incecik bir ses.”",
        ek: { on: "Aşçının öğle arası on iki dakikaya çıkmış.", agac: "Ağacın gövdesini iki kadın da kâğıda çizmiş.", sayi: "Bu defa sokakları da yazmış." },
        yollar: [
          { id: "deneme", soz: "Kalın seslerle başla. Nasıl duyuluyor dinle.", olur: "İki kadını evdeyken aradı. “Bir pencereyi açsanız birbirinizi duyacaksınız.”", etki: { bag: 9, iz: "pencere" }, sonra: "prg.sef", gun: 1 },
          { id: "sen", soz: "Sen hiç söylemez misin?", olur: "Bir nota verdi. Acelesi olan bir adam durup başını çevirdi. Halyna kızardı. “Unutmamışım.”", etki: { bag: 10, iz: "ince" }, sonra: "prg.sef", gun: 1 },
        ] },
      { id: "prg.sef", ac: "İlk provaya gelebilir miyim?",
        anlat: "“Dinleyeceksen olmaz. Bir sandalye taşırsın, bir şey yaparsın.” Halyna üç ismin altını çizmiş. “Öğlen buluşacağız. Bir de bana şef lazım.”",
        ek: { pencere: "“İki komşu dün akşam aynı anda evdeymiş.”", ince: "Kendi adının yanına kocaman bir yıldız koymuş." },
        yollar: [
          { id: "masa", soz: "İlkini sen yönet, ben lokantayı ayarlarım.", olur: "Pani Sabina iki masayı birleştirdi. “Önce çorbalar bitecek.”", etki: { bag: 13, moral: 5 }, son: "ogle" },
          { id: "avlu", varsa: "pencere", soz: "Şef avluya insin, komşular yerinde kalsın.", olur: "“O zaman ellerimi havaya kaldırınca yukarıdan görecekler.” Halyna iki kolunu kaldırdı.", etki: { bag: 15, itibar: 3 }, son: "cam" },
          { id: "otur", soz: "Şef aradığını da yaz. Sen de bize katıl.", olur: "İlanın altına yeni bir satır ekledi. Numarasını bu sefer koparmadı.", etki: { bag: 14, maneviyat: 5 }, son: "solo" },
        ] },
    ],
  },
  {
    kim: "prg.elwira", ad: "Sağlı sollu", nerede: "Elwira pazar dışında yediden üçe kadar Bazar Różyckiego’da çorap satar.",
    sonlar: {
      askida: "Tezgâhın bir ucunda tek çoraplar asılı. Elwira cumartesi akşamı mandalları topluyor. Bazısı eksik, ama ayağını sıcak tutan çok.",
      terzi: "İki komşu artık pazara inerken ellerinde birer poşet taşıyor. Birinin üstünde sağ yazıyor, ötekinin sol. Çorap parasıyla çay içiyorlar.",
      moda: "Elwira’nın en çok sattığı çiftin tekinde ay, ötekinde güneş var. Hava kapalı olunca ikisini birden görebildiğin tek yer pazar.",
    },
    sahneler: [
      { id: "prg.teki", ac: "Şu tekleri ne yapacaksın?",
        anlat: "“Bugün üçüncü kişi geldi. Bende bunun öteki teki var, diyor. Gidip getir desem bir daha yüzüme bakmaz.” Elwira mavi bir çorabı eline geçirdi. “Şunun eşi kimde acaba?”",
        yollar: [
          { id: "ip", soz: "İpe asalım. Üstüne de ‘Eş aranıyor’ yaz.", zar: ["karizma", 4], olur: "Komşu tezgâh bir avuç mandal gönderdi. “Aradığımı bulursam ben de asarım bir şey.”", etki: { iz: "ip", bag: 9 }, olmaz: "İlanı gören ilk adam saçını düzeltti. Elwira daha büyük kâğıda bir çorap çizdi.", olmazEtki: { bag: 6 }, sonra: "prg.topuk", gun: 1 },
          { id: "ara", soz: "Şuradaki hanımın elindekine baksana.", olur: "Kadın da eline giymiş. Uzaktan birbirlerine el salladılar. “Yarın evden öbürlerini de getiririm.”", etki: { iz: "el", bag: 8 }, sonra: "prg.topuk", gun: 1 },
        ] },
      { id: "prg.topuk", ac: "Mavinin eşi geldi mi?",
        anlat: "“Beş tane geldi. Mesele şu.” Elwira topukları yan yana koydu. Hepsi aynı yerden incelmiş. “Bir hanım da dikerim ama bende hiç sol tek kalmadı, diyor.”",
        ek: { ip: "Tezgâhın önünde bir adam mandalları sayıyor.", el: "Dünkü kadın sana da bir çift geçirdi. Parmaklarını oynatamıyorsun." },
        yollar: [
          { id: "ayir", soz: "Kim neyi eskitti, bir liste tutalım.", olur: "Biri kâğıda ufak bir kroki çizdi. “Sol ayağım böyle. Şu taraftan yer hep.”", etki: { bag: 10, iz: "ayak" }, sonra: "prg.mandal", gun: 1 },
          { id: "desen", soz: "Rengi tutturmasak ne olur?", olur: "Elwira paçasını kaldırdı. Bileğinin birinde kırmızı, öbüründe siyah kedi var.", etki: { bag: 8, iz: "renk" }, sonra: "prg.mandal", gun: 1 },
        ] },
      { id: "prg.mandal", ac: "Tezgâh niye ikiye bölündü?",
        anlat: "“Yeni gelenlere yer açtım. Ucuza tek satan yok, ben satayım diyorum.” Elwira durdu. “Ama eskileri getirenler parasını istemedi ki.”",
        ek: { ayak: "Listede bir tek solunu, bir tek sağını eskiten iki kapı komşusu var.", renk: "Kedileri bugün ters ayaklara giymiş." },
        yollar: [
          { id: "ucretsiz", soz: "Eskisine fiyat koyma. Alan da bir tek getirsin.", olur: "Elwira boş fiyat kartına bir mandal taktı. “Bunu anlayan çok çıkar.”", etki: { bag: 12, maneviyat: 5 }, son: "askida" },
          { id: "komsu", varsa: "ayak", soz: "Listedeki iki komşuyu tanıştırsak?", olur: "Kadınlar paçalarını kaldırıp birbirlerine baktılar. “Aynı numara. Sen hangi katta oturuyordun?”", etki: { bag: 14, itibar: 3 }, son: "terzi" },
          { id: "cift", soz: "Yenileri farklı eşleştir. Eskiler hediye.", olur: "“Olur. Birini gündüz, birini gece giyersin.” Kutunun üstüne yeni bir etiket yazdı.", etki: { bag: 11, moral: 4 }, son: "moda" },
        ] },
    ],
  },
  {
    kim: "prg.iga", ad: "İyi geceler demeden", nerede: "Arka Oda’yı açmadan önce Iga’yla konuş. On birden sonra kalkar, beşte işe girer.",
    sonlar: {
      avlu: "Avluda sabah iki sandalye dışarıda kalıyor. Iga barı kapatıp biraz uyuyor, komşu vardiyadan dönünce beraber kahve içiyorlar.",
      cep: "Arka Oda’dan çıkarken eline bir düğme tutuşturuyorlar. Ertesi akşam geri götürünce kime iyi geceler borcun olduğunu hatırlıyorsun.",
      kendi: "Iga komşularla masaya her ay kendi oturuyor. İlk toplantı üç saat sürdü. İkincisinde on dakika konuştular, iki saat kâğıt oynadılar.",
    },
    sahneler: [
      { id: "prg.esik", ac: "Bu kadar düğmeyi nereden buldun?",
        anlat: "“Avludan. Birinin paltosundan her akşam bir tane düşüyor sandım.” Iga bir avuç düğmeyi masaya saçtı. “Meğer üst kattaki kadın atıyormuş. Gece kim bağırsa bir tane.”",
        yollar: [
          { id: "mektup", soz: "Yukarı çıkalım. Düğmelerini verelim.", olur: "Kapıyı terzi önlüklü bir kadın açtı. “İki delikliler salıdan. Dört delikliler dün gece.”", etki: { bag: 9, iz: "terzi" }, sonra: "prg.avluses", gun: 1 },
          { id: "dinle", soz: "Önce kapanışta bir dinleyelim.", zar: ["irade", 4], olur: "Son müşteri usulca çıktı. Arkasından altı kişi birden bağırdı. “İyi geceler!”", etki: { bag: 10, iz: "veda" }, olmaz: "Kapanışa kalamadın. Cebinde bir düğme buldun. “Demek biz de gürültü ettik.”", olmazEtki: { bag: 6 }, sonra: "prg.avluses", gun: 1 },
        ] },
      { id: "prg.avluses", ac: "Yukarıdan haber var mı?", saat: [hm(12), hm(17)], bekle: "Iga’yı öğlenle beş arasında bul. Gece çalışıyor.",
        anlat: "“Haber çok. Köşeden iki kişi gelmiş. Biz konuşuruz, bundan böyle kimse ses etmez, diyorlar.” Iga’nın kaşı kalktı. “Kimin kiminle konuşacağına burada kim karar veriyor?”",
        ek: { terzi: "Üst kattan terzinin dikiş makinesi duyuluyor.", veda: "Iga eline bir kâğıt almış. Üstünde büyük harflerle DOBRANOC yazıyor. İyi geceler." },
        yollar: [
          { id: "komsu", soz: "Sen konuş. Avluya bir masa atalım.", olur: "“Tamam. Önce o iki kişiye yol verdim zaten.” Bir sürahi suyla boş bardakları getirdi.", etki: { bag: 11, iz: "masa" }, sonra: "prg.geceler", gun: 1 },
          { id: "misafir", soz: "Müşteriye elden bir hatırlatma versek?", olur: "Iga düğmeleri saydı. “Yirmi dört. Cuma gecesine yetmez.” Terziye çıktı.", etki: { bag: 9, iz: "dugme" }, sonra: "prg.geceler", gun: 1 },
        ] },
      { id: "prg.geceler", ac: "Dün gece uyuyabilmişler mi?",
        anlat: "“Evet. Bana da sabah vardiyasından çıkan adamın motosikleti uyku vermedi.” Iga esnedi. “Düğme atmak için elimi cebime attım. Yakaladım kendimi.”",
        yollar: [
          { id: "uyku", soz: "Adamla bir kahve içsen?", olur: "“İçerim. Sabah gelince motoru sokağın başında bırakmasını da söylerim.” Bir fincan daha çıkardı.", etki: { bag: 12, moral: 4 }, son: "avlu" },
          { id: "toplu", varsa: "masa", soz: "Masayı ayda bir kursanız?", olur: "“Aynı saatte uyanık olacağımız bir gün bulalım.” İlk daveti terziye götürdü.", etki: { bag: 14, itibar: 3 }, son: "kendi" },
          { id: "ses", soz: "Düğmeyi sakla. Vedalaşmak için elden ver.", olur: "Iga cebinden küçük bir düğme alıp avucuna bıraktı. El salladı. Başka ses çıkmadı.", etki: { bag: 11, maneviyat: 3 }, son: "cep" },
        ] },
    ],
  },
  {
    kim: "prg.jeremi", ad: "Boyanın altındaki el", nerede: "Gündüz Jeremi’nin ellerine bak. Tırnak dipleri mavi olan duvar ressamı.",
    sonlar: {
      harf: "Duvarda şimdi mavi bir el var. Parmağıyla aşağıdaki bodrum atölyesini gösteriyor. Tabeladaki tek harf eski yerinde kaldı.",
      cam: "Jeremi’nin evinde camın üstünde bir satır yazı var. Akşam ışığı yakınca karşı duvara dedesinin eliyle yazılmış gibi düşüyor.",
      sokak: "Açılışta boyacıların hepsi sıraya girdi. Jeremi duvarın altına beş fırça koydu. Altıncısı, sapında dedesinin baş harfleriyle, elinde kaldı.",
    },
    sahneler: [
      { id: "prg.lacivert", ac: "Bir harften nasıl tanıdın?",
        anlat: "“Bak R’nin bacağına. Sola kıvırmış yine.” Jeremi eski tabelanın açıkta kalan ucuna bakıyor. “Dedem her yere aynı bacağı yapardı. Benim yarın buraya koca bir el çizmem gerek.”",
        yollar: [
          { id: "sor", soz: "Atölyedekiler yazıyı hatırlar mı?", olur: "Bodrumdan yağlı bir takvim çıktı. Arkasında adresin üstüne kurşunkalemle yazılmış. NAPRAWA RADIA. Radyo tamiri.", etki: { bag: 9, iz: "radyo" }, sonra: "prg.golge", gun: 1 },
          { id: "kopya", soz: "Camı tutayım. Üstüne gördüğün kadarını çiz.", zar: ["zihin", 5], olur: "Jeremi fırçayı kaldırınca iki bacak birbirine tam oturdu.", etki: { bag: 10, iz: "cam" }, olmaz: "Camda Koneser’in şantiyesi yansıdı. Jeremi senin montunu arkasına gerdi.", olmazEtki: { bag: 6, iz: "cam" }, sonra: "prg.golge", gun: 1 },
        ] },
      { id: "prg.golge", ac: "Elin taslağı bitti mi?",
        anlat: "“Çizdim. Altına da dedemin adını yazacaktım.” Jeremi eldivenini çıkardı. “Biri geldi, o tabelada benim de elim var, dedi. Peşinden bir kişi daha geldi.”",
        ek: { radyo: "İkisinin de cebinde aynı takvimden var.", cam: "Biri cama elini dayamış. “Bacağın boyu tam, gölgesi kısa kalmış.”" },
        yollar: [
          { id: "topla", soz: "Hepsini burada toplayalım.", olur: "“Bodrumda beş sandalye varmış. Beşinin de kimin olduğunu biliyorlar.” Jeremi telefonunu çıkardı.", etki: { bag: 10, iz: "bes" }, sonra: "prg.isaret", gun: 1 },
          { id: "ayir", soz: "Harf onun, el senin. İmzalar ayrı dursun.", olur: "“Önce şu gölgeyi koyacağım.” Fırçayı dedesi gibi tuttu. Bileğini bir kere bile oynatmadı.", etki: { bag: 9, moral: 2 }, sonra: "prg.isaret", gun: 1 },
        ] },
      { id: "prg.isaret", ac: "R’nin bacağı hâlâ duruyor mu?",
        anlat: "Jeremi sana eski bir fotoğraf uzattı. Beş adam, beş fırça. Tabelanın başındaki adamın işaret parmağı masmavi. “Bu dedem. R’yi boyarken basmış üstüne. Elin niye mavi, diye soruyordun ya.”",
        yollar: [
          { id: "duvar", soz: "Parmağı atölyeye doğru uzatsın.", olur: "“Şöyle mi?” Karşıya geçip baktın. Tabelanın ucu iki parmak arasından görünüyor.", etki: { bag: 12, itibar: 2 }, son: "harf" },
          { id: "ev", soz: "Yazıyı da camda tamamla. Kendin için.", olur: "“Bacağı sola kıvırınca nasıl da benziyor.” Evine sığacak kadar küçük bir fırça seçti.", etki: { bag: 11, moral: 5 }, son: "cam" },
          { id: "imza", varsa: "bes", soz: "Şu beş el de duvarda iz bıraksın.", olur: "“Çağırdım bile. İki tanesi gömlekle geliyor. Önlük bulmama yardım eder misin?”", etki: { bag: 14, maneviyat: 5 }, son: "sokak" },
        ] },
    ],
  },
];
