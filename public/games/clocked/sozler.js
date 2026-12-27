'use strict';
/* İlk diziler eski tek satırlık seçimlerle aynı sırada. Sade kipin tohumlu
   oyununda bir replik için yine yalnızca bir kez pick çağrılır. */
const KAHVE_GIRIS = [
  '"Çay mı, umut mu? İkisi de demli."',
  '"Otur. Oturmak bedava, kalkmak değil."',
  '"Masada yer var. Dün doluydu, dün."',
];
const KAHVE_CAY = [
  'Köprüde dün biri 119 saatle döndürülmüş. Bir saat için.',
  'Muhtar her şeyi bilir. Bildiğini de satar.',
  'Akşam sokakta saati biten olur. Kimi durur, kimi hızlanır.',
  "Kadir'in dükkânında bir saat tersine gidiyormuş. Kimin acaba?",
];
const TESLIM_LAF = [
  'İki dakka geciktin, ömrümden gitti.',
  'Bahşiş? Dört saniye al.',
  'Kapıya bıraksaydın, kapı da kira zaten.',
  'Bu ezik ama ben de öyleyim.',
  'Sipariş verdiğimde gençtim.',
];
const AMIR_LAF = [
  'Geldin mi? Paketler senden önce geldi.',
  'Koşan kazanır. Yürüyen de kazanır ama bana.',
  'Bugün hedef on paket. Dün de ondu. Yarın da.',
];
const MUHTAR_LAF = [
  'Söyle bakalım. Dinlemek bedava, cevap değil.',
  'Ben her şeyi bilirim. Tarifem duvarda.',
];
const HATICE_LAF = [
  'Kira pazar akşamı evladım. Acele etme, zaten yetişemezsin.',
  'Elif zayıflamış. Çorba yapacağım. Saati bana yazma.',
  'Ben 71 yaşındayım. Kolumda 9 saat var. Tecrübe diyorlar buna.',
];
const MOTOR_LAF = ['Yavaş be!', 'Kaldırım vardı kardeşim!', 'Plakanı aldım! Almadım.'];
const ELIF_ESKI = [
  ...ELIF_LAF.slice(0, 5),
  'Senin saatin benimkinden hızlı akıyor gibi. Ben hiç başlamadım gerçi.',
  'Büyüyünce saatçi olacağım. Durduranından.',
  'Hadi git. Bakışırken bile gidiyor.',
];
const ELIF_TAKIL = [
  'Bir gün kapıyı sen çal. Ben de içeriden “Evde yokuz.” diyeyim.',
  'İki çorap aldım. Çift satmaları ne incelik.',
  'Yarın erken kalkacağım. Bugünden uykum geldi.',
  'Köprüden geçersek ilk iş ne yapacağım biliyor musun? Ortasında duracağım.',
  'Seni rüyamda gördüm. Yine işteydin. Rüyada bile izin vermiyorlar.',
  'Yüzün gülünce babama benziyorsun. Bir daha yapsana.',
  'Nuri Amca bana hesap sordu. Bu defa matematikti.',
  'Bozuk saati atma. En azından o bizi bekliyor.',
  'Bakkalın kedisi beni görünce kaçıyor. Geçen gün fiyatını sordum.',
  'Biri bana nasılsın diye sorsa kollarımı arkama saklayacağım.',
  'Şu ceketin fermuarı benden yaşlı. Hem de benden iyi durumda.',
  'Davulcu saat istiyor. Sabah uyandırdığına saysın.',
  'Biraz da otur. Ayakta durunca boyun uzamıyor, denedim.',
  'Köprüden bedava geçmenin yolunu buldum. Martı oluyorsun.',
  'Dükkâna ayna koymuşlar. Müşteri kendine gelip çıkıyor.',
  'Çay ister misin? Demini dün içtik.',
  'Bil bakalım asansörü kim tamir etti. Ben de merak ediyorum.',
  'Kafamda bir plan var. Şimdilik sadece kafam var.',
  'Kendime bir gün ayıracağım. Ayırınca seni de çağırırım.',
  'Sokağın kedisine ad koydum. Kira. Her baktığımda kapıda.',
  'Saçını kim kesti? İyi, bir daha gitmezsin.',
  'Bir gün seninle bir yere yetişmeden yürüyelim mi?',
  'Gülme. Sana kızgınım. Nedenini hatırlayacağım şimdi.',
  'Bir dilek tut. Ben tuttum. Seninkini de bana dile.',
];

if (!SADE) {
  LAF.push(
    'Otobüsü kaçırdım. İki durak ömrüm gitti.',
    'Yağmurun sayacı yok, şimdilik.',
    'Kolunu kapat, göze gelirsin.',
    'Kırmızı ışığı ben mi ödeyeceğim?',
    'Bu sokağın eskiden sabahı vardı.',
    'Dikiş tutmuyor. Hep aynı cep yırtık.',
    'Vardiyadan çıktım, sıraya girdim.',
    'Kuyruğun sonu neresi? Ben dün geldim.',
    'Durakta yazıyor. Bekleme süresi size ait.',
    'Çayımı açık içiyorum. Borcum koyu.',
    'Ev güneş alıyor. Hatice kira.',
    'Bizim bina aidata dayanamadı.',
    'Vadeci bugün kravat takmış. Hayra değil.',
    'Ebediye’de kaldırım genişmiş. Ne gerekse.',
    'Dün aşçıya saat verdik. Çorba uzadı.',
    'Yine kepenk indi. İçerideki kaldı.',
    'Yeni ayakkabı aldım. Koşunca sesim kesildi.',
    'Sadece bakıyorum, Nuri Abi.',
    'Bizden önce zam gelmiş.',
    'Kedi kapıda. İçeri girse doyacak.',
    'Biraz oturayım dedim. Bankı sökmüşler.',
    'Haber doğruymuş. Yalanlayan zamlanmış.',
    'Teyzem uyumuyor, saati duyuyor.',
    'Bu ay da ayı ödüyoruz.',
    'Vakit İdaresi beklemede müzik çalıyor.',
    'Çocuğa saat öğretmeyin. Uykusu kaçar.',
    'Köprünün buradan da güzel bir tarafı var.',
    'Umudum var. Vadesi bugün.',
    'Hani yağmur durunca çıkacaktık?',
    'Güvercinler bile tek sıra.',
    'İzin kâğıdımı çerçevelettim.',
    'Zil sesi değişmiş. Borç aynı.',
    'Bodrum katı daha sıcak. Borular geçiyor.',
    'Baba mesleği işte. Geçinmeye çalışıyoruz.',
    'Kadir’e uğradım. Uğramasam daha gençtim.',
    'Bozuk saat alıyorum. Çalışanı korkutuyor.',
    'Tuttuğum takım son dakikada gol yemiş. Yine.',
    'Komşu çay koymuş. Bardak kap da gel.',
    'Şu martıya bak. Tek vardiya uçuyor.',
    'Asansör yine dördüncü katta emekli oldu.',
    'Ekmek sırası kısaldı. Ekmek kalmamış.',
    'Düğüne kaç saat takılır şimdi?',
    'Hava açmış. Kapat, cereyan yapar.',
    'Ay başı dediler. Hangi ay demediler.',
    'Geçen gün bayıldım. Ayılınca işteydim.',
    'Sokak lambasını ortak ödüyormuşuz.',
    'Bu yokuşu inerken de yoruluyorum.',
    'Yarın boşum. Bir iş çıkmazsa doluyum.',
    'Mahallede evi olanın da kirası var.',
    'Annem kapıda bekler. İki kişilik koşuyorum.',
    'İdareye saatimi sordum. Mesai dışıymış.',
    'Aman, gömleğin kolunu kısa kesme.',
    'Boş vakit buldum, sahibini arıyorum.',
    'Her akşam aynı camda bir ışık eksik.',
    'Kira günü kapı da gıcırdamıyor.',
    'Misafir saati bitti. Misafir çoktan gitti.',
    'Eskici çanı duyunca içim hopluyor.',
    'Kargoyla izin günüm gelecekmiş.',
    'Sıradaki benim. Nerede bu sıra?',
    'Kahvede okey taşları eksik. Dördüncü de.',
    'Kim yaptı bu kadar uzun caddeyi?',
    'El âlem saat kurar. Biz saklıyoruz.',
    'Şu sokakta bir tek berber vaktinde kapatır.',
    'Yağmurdan kaçtık, saçak kiralık çıktı.',
    'Muhtar yine bir şey biliyormuş. Parası var mı ki?',
    'Dünkü gazeteyi alayım. Bugün pahalıdır.',
    'İki simit aldım. Eve kadar biri dayanır.',
    'Evin yolunu kısaltsalar zam istemem.',
    'Evde iş konuşmuyoruz. Eve gitmiyoruz.',
    'Geçen yılın takvimini asmışım. Daha iyiymiş.',
    // Daramcık'ın öteki oyunlarından gelen komşular.
    'Karşı apartmanda toplantı varmış. Yönetici tek başına karar almış.',
    'Çeşmeden su aldım. Saatim durdu sandım, su durmuş.',
    'Eski kaleye indim. Doksan altı basamak. Çıkışı hiç sorma.',
    'Köprü yolunda şapkalı biri selam verdi. Almadım. Faizi vardır.',
    'Akrep Postası’nda çıkmışım. Zayi ilanında.',
    'Hatice Teyze gece fenerle dolaşıyor. Hırsız mı korksun, biz mi?',
    'Nabzıma baktım. O da bana baktı.',
    'Yapacaklar listesi yaptım. Birinci madde, liste.',
  );
  LAF_KOSAN.push(
    'Kapıyı tut, maaş yatıyor!',
    'Kusura yarın bakarım!',
    'Çekil, yeşil yanmış!',
    'Biri şu asansörü tutsun!',
    'Vardiya beni beklemiyor!',
    'Kaçta gelirim? Gelirsem!',
    'Bırak da yetişeyim!',
    'Arkamdan anlat, duyarım!',
    'Önümden koş, yolu aç!',
    'Kestirme nerede kaldı?',
    'Kornayı bırak, al beni!',
    'İnecek var, dur!',
    'Çayımı soğutun, geliyorum!',
    'O imzayı atmadan gitme!',
    'Kapıyı kapatma, buradayım!',
    'Merdivende konuşuruz!',
  );

  // Günlük satırlar bir kez okunur. Takılma havuzu bunları erkenden tüketmez.
  ELIF_LAF.push(
    'Sabah kolumun üstüne yatmışım. Bir an durdu sandım. Şu sevindiğim şeye bak.',
    'İlk yevmiyemi ne yapacağımı buldum. Biraz geç kalkacağım.',
    'Babamın ceketinde bir çay fişi buldum. İki kişilik. Biri hâlâ alacaklı.',
    'İnsan kolunu masaya koyunca kendi sesini duyamıyor. Tik, tik, tik.',
    'Cuma olduğunu takvimden önce Kadir’in ayakkabılarından anladım.',
    'Sokak lambasının altında kitap okunuyor. Sayfayı dönmek için araba bekliyorsun.',
    'Hatice Teyze bugün kapıyı iki kere çaldı. İlkinde komşu olarak gelmiş.',
    'İkinci pazartesim. İlkinden kısa sürmesini bekliyordum.',
    'Muhtar doğum tarihimi sordu. Saatimi gösterdim. O da “Doğru.” dedi.',
    'Dün okulun önünden geçtim. Zil çalınca hâlâ seviniyorum.',
    'Kadir’in vitrini hep aynı saatte. Şehrin en ucuz manzarası.',
    'Babam cuma akşamları gömleğinin kollarını indirirdi. Ben ütüsü bozulmasın sanırdım.',
    'Şu an ikimiz de buradayız. Bunu da yaz bir yere. Hep eksikleri yazıyorsun.',
    'Herkesin pazar günü var. Bizim pazar akşamımız var.',
    'Bir martı peşime takıldı. Önce ekmeğe baktı, sonra bana. Ekmeği almadı.',
    'Bugün birine saati sordum. Bana sarıldı. Meğer ağlıyormuşum.',
    'Babanın adını yazmak ne kolaydı okulda. Şimdi altına üç imza istiyorlar.',
    'Vadeci’nin sol kolunda saat yok. Dikkat ettin mi hiç?',
    'Bir gün cuma gelecek, kapı çalmayacak. O gün ben dışarı çıkıp çalarım.',
    'Köprünün ışıkları buradan küçük. Yanına gidince insan küçük kalıyor.',
    'Dört pazar oldu. Hâlâ babama bir bardak fazla çay koyuyorum.',
    'Yarın için iki planım var. İkisi de yarına çıkmakla başlıyor.',
    'Bugün ayın sonu. Babam hep bu kadarını göreyim derdi. Sonra bir ay daha isterdi.',
  );
  HABER.push(
    'İdare, on sekizini dolduranlara bir gün verdi. Gençlerden günü iyi kullanmaları istendi.',
    'Vakit Bankası bekleme salonunu büyüttü. Gişe sayısı değişmedi.',
    'Merkez, hayat pahalılığını araştırmak için ek süre istedi.',
    'İş arayanlar kuyruğunda açık bir yer bulundu. Sıranın en sonunda.',
    'Tahsilatçılar bugün de kapı kapı dolaşacak. Hizmet artık evlere kadar geliyor.',
    'Mahalleye yeni bir saat takıldı. İki yüzü var. İkisi de ileri gidiyor.',
    'Kiracılara müjde. Pazar akşamı kapı zili ücretsiz çalacak.',
    'Yelkovan Caddesi’nde trafik açıldı. Yayaların yetişemediği bildirildi.',
    'Mola süreleri gözden geçirildi. İnceleme öğle arasına kadar sürdü.',
    'Köprünün iki yakasında saatler eşitlendi. Ömür farkı korunuyor.',
    'İdare, fiyat artışlarını yakından izliyor. Son gelen zammı gören olmadı.',
    'Taksitini vaktinde ödeyenlere teşekkür edildi. Teşekkür borca sayılmıyor.',
    'Yeni tramvay hattı açıldı. Akrep Sokağı’ndan bakınca görünüyor.',
    'Merkez bugün kapalı. Alacaklılar için yan giriş açık.',
    'Ebediye’de banklar yenilendi. Eski bankların önüne sıra kondu.',
    'Kurye ölümleri azaldı. Son teslimattan sonra ölenler listeden çıkarıldı.',
    'İdarenin yıllık raporu çıktı. Son sayfasında gelecek yıl da var.',
    'Saat Kulesi bakıma alındı. Mahallede tek bir saniye bile aksamayacak.',
    'Baba borçları için yeni kolaylık. Aile ağacı artık gişeden alınabiliyor.',
    'Pazarda etiketler yağmurdan ıslandı. Esnaf kuruyana kadar iki kez değiştirdi.',
    'Kiralık ev ilanlarına ömür şartı geldi. Uzun vadeli kiracı aranıyor.',
    'Akrep Sokağı’nın bir aylık tüketimi hesaplandı. En çok sabır harcanmış.',
    'İdare ayı kapattı. Açık kalan hesaplar için yeni bir ay açıldı.',
  );
  NURI_LAF.push(
    '"Domatesin fiyatını sorma. Daha onu ben de almadım."',
    '"Ekmeği ters koyma evlat. Düzü de pahalı zaten."',
    '"Etikete iki yerden bant vurdum. Yine durmuyor."',
    '"Kasayı duydun mu? Dükkânda bir tek o gülüyor."',
    '"Tartıyı boşa aldım. Hâlâ borç gösteriyor."',
    '"Veresiye defterine ayraç koydum. Geçen ay buradaydık."',
    '"Poşeti sağlam seç. Bu kadarcık şeyin bedeli ağır."',
    '"Bir dakka, şu zammı rafa kaldırayım."',
    '"Nohudu ıslat da yat. Sabah en azından o şişmiş olur."',
    '"Kibrit kaldı mı diyorsun? Ocağı neyle yakacağız diye ben de düşünüyorum."',
    '"Alttaki ekmeği al. Sıcağı yukarıdakine geçmiş."',
    '"Etiketteki eski fiyat mı? El yazımı özledim de silmedim."',
    '"Elif’e selam söyle. O geçen gün bana para üstü verdi."',
    '"Süt bugün taze. Müjde bu kadar."',
    '"Müşteri velinimetimizdir. Toptancı da onun velisi."',
    '"İki kâse çıkar bundan. Biraz su katarsan üç. Ben karışmam."',
    '"Baban ekmeğin topuğunu yolda yerdi. Sana kaldı."',
    '"Dükkânı çocuklara bırakacaktım. Çocuklar benden önce bıraktı."',
    '"Nakit mi? Sahi, biz ona ne diyorduk eskiden?"',
    '"Sana küçük poşet verdim. Dolu görünsün."',
    '"Un geldi. Gözümle gördüm. Fırıncı alıp gitti."',
    '"Hesap şaşmıyor. Ben şaşıyorum."',
    '"Raftaki boş kavanozlar satılık değil. Onlar vitrin."',
    '"Pirinçte taş çıkarsa getir. Tartıdan düşeriz."',
    '"Şeker bitti. Çayı karıştırırken kaşığı biraz uzun tut."',
    '"Bir şeye bakmıştın. Ne kadar oldu diye mi, kaldı mı diye mi?"',
    '"Terazinin kefesi boş. Sen elini çek, bileğin tartılıyor."',
    '"Yarın gelir diye ayırdığım ekmeğe bugün geldin. İyi ettin."',
    '"Bende bir defter, Kadir’de bir kasa. Aynı mahallede esnafız."',
    '"Ucuzluk var. Dün pahalı dediğin ne varsa bugün ucuz kaldı."',
    '"Mal saydım. Geçen haftadan bir ben kalmışım."',
  );
  KADIR_LAF.push(
    '"Bir saat rica ettiniz. Ben bir gün veriyorum. Rica etmenize değsin."',
    '"Duvar saatini beğendiniz mi? İçinde kimse yok."',
    '"Benim saatlerim hiç şaşmaz. Müşterilerim sık sık."',
    '"Kapı açık. Burada kilit içeride."',
    '"Şu çıtırtı mı? Faiz değil, ahşap. Faiz sessiz işler."',
    '"Hatırınızı soracaktım. Deftere bakmış bulundum."',
    '"Bir fincan kahvenin kırk yıl hatırı var. Su alır mıydınız?"',
    '"İmzanıza ne gerek var? Nabzınız gayet okunaklı."',
    '"İsimlerde biraz zayıfım. Bileğinizi görsem çıkarırım."',
    '"Ben de gençliğimde borç aldım. Zamanla karşı tarafa geçtim."',
    '"Sizi kapıda beklettik. Hemen hesaba geçelim."',
    '"Yüzünüzü ekşitmeyin. Rakamlar bundan etkilenmiyor."',
    '"Çırak almadım. Birine vakit ayırmak gerekiyor."',
    '"Mercek küçük yazı için. Büyük rakamlar çıplak gözle de seçiliyor."',
    '"Her şeyin bir sırası var. Önce ben."',
    '"Güven esastır. Kasayı şu nedenle kilitledim, alışkanlık."',
  );
  KAHVE_GIRIS.push(
    '"Sana cam kenarı vereyim. İçerideki oyunu dışarıdan anlarsın."',
    '"Burada herkes eşit. Masaya oturana kadar."',
    '"Yine mi işten çıktın? Geçen de çıkmıştın."',
    '"Bozuk var mı? Benim moralden başka."',
    '"Yolun açık olsun. Kapıda durma, cereyan yapıyor."',
    '"O sandalyenin ayağı kısa. Hesabı ben dengeliyorum."',
    '"İçerisi kalabalık. Yarısı öbür yarının eline bakıyor."',
    '"Bir bardak söyle. İki kişi dinleyelim."',
    '"Masanın lekesi çay. Keşke hepsi öyle olsa."',
    '"Recep az önce bileğini ısıttı. Demlik soğudu."',
    '"Soframız dar, hesabımız geniş."',
    '"Otur da bir nefes al. Çay sonra gelir."',
  );
  KAHVE_CAY.push(
    'Demin biri çayı veresiye istedi. Defteri Nuri’den ödünç aldım.',
    'Recep eskiden bardak yıkardı. Bir akşam bütün bardakları sıktı.',
    'Köprüdeki gişe memuru eve vapurla dönermiş.',
    'Hatice Teyze her gün iki çay alır. Birini soğuyana kadar bekletir.',
    'Sokağa saat asacaklarmış. Kime yazacaklarını bulamamışlar.',
    'Dün biri burada yarın görüşürüz dedi. Herkes sustu.',
    'Kule’de çayı kim karıştırıyorsa kaşık burada şıngırdıyor.',
    'Babanın bardağı yukarıda. İnce belli, dudağı çatlak.',
    'Öte yakada çay soğuyunca döküyorlarmış. Düşün.',
    'Zabıta geçen gün saati sordu. Masalar boşaldı.',
    'Bizim çırağı bankaya aldılar. Hâlâ çay taşıyor, artık randevuyla.',
    'Bardağın dibinde bir şey yok. İnsan yine de bakıyor.',
  );
  KAHVECI_KAZ.push(
    '"Kaybettim. Hesabı sana yazıyordum az daha."',
    '"Sekiz saat senin. Çayı ayrı alayım."',
    '"Parayı ters çevireyim. Yüzü sana alıştı."',
    '"Al. Sayma, eksilir."',
    '"Bugün şansın açık. Kapı da açık, haberin olsun."',
    '"Kasa şaşırdı. Kapağı kapanmıyor."',
    '"Kazanmanın en zor yanı şimdi başlıyor. Masadan kalkmak."',
    '"Duyur da müşteri gelsin. Bu da benim kazancım."',
  );
  KAHVECI_KAY.push(
    '"Yüzüme bakma. Ben de yere düşen paraya baktım."',
    '"Sekiz saat. Dükkânın kirasını birlikte çıkaracağız."',
    '"Paranın iki yüzü var. İkisiyle de tanıştık."',
    '"Bu eli kasa aldı. Çay istersen onu da alır."',
    '"Yarın yine gel derdim de hesabı bilmiyorum."',
    '"Masayı senin adına ayırdım. Adın sağ olsun."',
    '"Sekiz saati bir anda harcadın. Çayı yavaş iç."',
    '"Kasa kazandı. Ustaya söyleyeyim, şu sandalyeyi düzeltsin."',
  );
  TESLIM_LAF.push(
    'Zile basma, çocuk uyudu.',
    'İmzayı nereye atıyoruz?',
    'Yukarı çıkma, ben indim.',
    'Annem evde yok deseydin keşke.',
    'Tam zamanında. Çay da bitti.',
    'Hava almış kutu. İyi etmiş.',
    'Bu kadar merdiveni sen mi çıktın?',
    'İçinde saat var. Duvar için.',
    'İade süresi senden uzun.',
    'İki kişi mi geldiniz? Nefesin de var.',
    'Boş kutuyu bırak. Taşınacağız.',
    'Bu bana fazla. Komşuyla böleceğiz.',
    'Benim değil ama bizim kapı.',
    'Adres zor muydu? Biz de bulamadık.',
    'Hemen açayım. Sonra vaktim olmaz.',
    'Bugün gelen ilk iyi haber.',
    'Islanmışsın. İçeri gel.',
    'Bir bardak su al bari.',
    'Köpek havlar. Saat görürse susar.',
    'İçinde ayakkabı var. Koşmak için.',
    'Acele etme. Ben ederim.',
    'Paketi aldım. Selamı da.',
    'Yemeğe yetişti. Sağ ol evlat.',
    'Çorabı tek yollamışlar yine.',
    'Ses etme. Vadeci alt katta.',
    'Kaç kat çıktın? Ben de unuttum.',
    'Aşağı inerken ışığı söndür.',
    'Kapının kolunu bırakma, düşer.',
    'Bir kutu da bana ayır.',
    'Geçen sefer daha küçüktün.',
    'Şu paketi de bir yere yetiştirdik.',
    'Adımı hatırladın mı bari?',
    'Kargo bedavaydı. Senin hâline bak.',
    'Sana yine bahşiş borcum olsun.',
    'Koşma diyecektim. Sen gittin.',
    'Eşikte durma, rüzgâr giriyor.',
    'Koli bandını ziyan etme.',
    'Bakkala bıraksan alacaktı. Taksitle.',
    'Ben bunu gece rüyamda açtım.',
    'İçinde zil var. Geç kaldı biraz.',
    'Parça geldi. Usta gitti.',
    'Alt kata da selam söyle.',
    'Kimlik mi? Yüzüm değişti o kadar.',
    'Alıcı benim. Zaten veren yok.',
    'Paketin yolu bitti. Seninki?',
    'Yarın da bu saatte gel. Çorba var.',
    'Bunu beklerken ötekini unuttum.',
    'Bizim saat de kapı gibi. Tutuk.',
    'Hep böyle nefes nefese misin?',
    'Şu yağmurda bari bir çay iç.',
    'Adını okuyamadım. Yazı ıslak.',
    'Bizimkiler de kurye. Sana selam.',
    'Sokağın başında motor var, dikkat.',
    'Merdiven karanlık. Duvarı takip et.',
    'Yarın gelme. Taşınıyoruz.',
  );
  AMIR_LAF.push(
    'Mesaiye kalana çay var. İçmeye vakit bulana bir çay daha.',
    'Sen nefeslenirken ben de sayayım. Aynı yerde kalmayalım.',
    'Kutuyu yere koyma. Sen oturabilirsin.',
    'Kırılanı yazıyoruz. Paketleri soruyorum.',
    'İmza mı? Kapı açıldıysa yeter.',
    'Mesaiye başlarken adını yaz. Çıkınca üstünü çizersin.',
    'Adresi kâğıda yazdık. Sokağı yerinde bulursan haber et.',
    'Dün kalan paketler bugün acil oldu.',
    'Depoda herkesin bir rafı var. Benimki kapının önü.',
    'Yine zam istedim. Saati gösterdiler.',
    'Yükü iki kola böl. Ömrü hangi kola böleceğini ben bilmem.',
    'Kutuları düz tut. Biz eğiliriz.',
    'Karton kıymetli. Islanırsan önce paketi kurula.',
    'Sabah geleni akşam tanıyamıyorum artık.',
    'Bugün kimse geç kalmasın diye saati söktüm. Ben de geç kaldım.',
  );
  MUHTAR_LAF.push(
    'Mührü evde unutmuşum. Bugün ağzımdan çıkan geçerli.',
    'Sokağı dinliyorum. Duvar ince, masrafı az.',
    'Haberin kaynağını sorma. Kendisi üst katta oturuyor.',
    'Sandığı iki kişiyle açıyoruz. Kapamaya bir kişi yetiyor.',
    'Dilekçeye yaz. Dileğini de ekle.',
    'İçeri gel. Sokağa söylesem senden ne alırım?',
  );
  HATICE_LAF.push(
    'Kiranı ben de bekliyorum, şu çorbayı da. İkisi birden soğumasın.',
    'Koluna bakma evladım. İyiyim de geç.',
    'Merdivenleri yeni sildim. Acele edersen bir kat erken inersin.',
    'Sahanı boş getirmeyin derler. Siz getirin. Ben doldururum.',
    'Şu düğmeyi dikeyim. Baban da hep oradan koparırdı.',
    'Pencereyi kapat. Şu şehir içeriyi görmesin.',
  );
  MOTOR_LAF.push('Kolum var orada!', 'Motoru da mı taşıyayım?', 'Korna sonra çalınır zaten!', 'Freni mi sattın?', 'Ben de yola bakıyordum!', 'İki teker, bir akıl!');
}

/* Metin yerine indis saklanır. Boş havuzda da bir sayı tüketilir ki bir
   repliğin tükenmesi sonraki yazı turayı veya adresleri değiştirmesin. */
const SOZ_HAVUZLARI = {
  LAF, LAF_KOSAN, TESLIM_LAF, MOTOR_LAF, AMIR_LAF, MUHTAR_LAF, HATICE_LAF,
  NURI_LAF, KADIR_LAF, KAHVE_GIRIS, KAHVE_CAY, KAHVECI_KAZ, KAHVECI_KAY, ELIF_TAKIL,
};
const SOZ_ADI = new Map(Object.entries(SOZ_HAVUZLARI).map(([ad, dizi]) => [dizi, ad]));
function sozSec(havuz) {
  if (SADE) return pick(havuz);
  const ad = SOZ_ADI.get(havuz);
  const defter = G.sozler ??= {};
  const kalan = defter[ad] ??= havuz.map((_, i) => i);
  const sira = R();
  if (kalan.length) {
    const indis = Math.floor(sira * kalan.length);
    const secilen = kalan[indis];
    kalan[indis] = kalan[kalan.length - 1];
    kalan.pop();
    return havuz[secilen];
  }
  // Sözler bittiyse balon çizme. Panellerde güncel hesap bilgisi kalsın.
  switch (havuz) {
    case KAHVECI_KAY:
    case KAHVECI_KAZ:
      return 'El ' + G.ist.kumarEl + ' · Masada toplam ' +
        fmt(Math.abs(G.ist.kumarNet)) + (G.ist.kumarNet < 0 ? ' kayıp' : ' kazanç');
    case KAHVE_CAY: return 'Çay · ' + saatYaz(G.dk);
    case AMIR_LAF: return 'Bugüne kadar teslim edilen paket sayısı ' + G.ist.paket;
    case NURI_LAF: return 'Veresiye ' + fmt(G.veresiye) + ' · Günün erzağı ' + fmt(enf(DENGE.FOOD));
    case KADIR_LAF: return (G.baba?'Baba borcu ' + fmt(G.baba):'Taksit kalmadı') + ' · Açık kredi sayısı ' + G.borclar.length;
    case HATICE_LAF: return 'Haftalık kira ' + fmt(enf(DENGE.RENT));
    case KAHVE_GIRIS:
    case MUHTAR_LAF:
    case ELIF_TAKIL: return G.gun + '. gün · ' + saatYaz(G.dk) + ' · Kolunda ' + fmt(G.t);
    default: return '';
  }
}
function elifSozu(takil = false) {
  if (SADE) return takil ? pick(ELIF_ESKI) : ELIF_LAF[G.gun - 1];
  const defter = G.sozler ??= {};
  if (!takil && defter.elifGun !== G.gun && ELIF_LAF[G.gun - 1]) {
    defter.elifGun = G.gun;
    return ELIF_LAF[G.gun - 1];
  }
  return sozSec(ELIF_TAKIL);
}
