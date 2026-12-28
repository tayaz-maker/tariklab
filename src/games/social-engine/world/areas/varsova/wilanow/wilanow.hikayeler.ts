import type { Hikaye } from "../../hikaye.ts";

export const HIKAYELER: Hikaye[] = [
  {
    kim: "wil.minh", ad: "On beşlik", nerede: "Minh pazar dışında beşe kadar İki Pedal’da çalışır. İş çıkışı onunla konuş.",
    sonlar: {
      yaris: "Masanın üzerinde beş anahtar. Ustasını üçüncü denemede geçen Minh dördüncüde kendi isteğiyle gözünü açtı. Sergiusz’un yüzünü kaçırmak istemedi.",
      civi: "Kırık anahtarın iki parçası atölyenin duvarında yan yana. Önünden geçenler sorunca Minh babasının bisikletini başka yerinden anlatmaya başlıyor.",
      yol: "Miasteczko Wilanów’da iki bisiklet, bütün yol boyunca iki ayrı tıkırtı. Minh ilk defa bir sesin nereden geldiğini bulmaya uğraşmadı.",
    },
    sahneler: [
      { id: "wil.anahtar", ac: "Gözünü kapatıp ne dinliyorsun?",
        anlat: "“Şunlardan birini masaya bırak.” Minh beş somun anahtarını önüne dizdi. “Babam hangisinin kaçlık olduğunu yere düşerken söylerdi. Benim on dörtle on beş hâlâ karışıyor.”",
        yollar: [
          { id: "tak", soz: "İkisini de sırayla bırakayım.", zar: ["irade", 4], olur: "Aradaki farkı sen de duydun. On beşliğin sesi bir türlü bitmedi.", etki: { bag: 10, iz: "uzun" }, olmaz: "İkisi elinden birlikte kaydı. Minh tereddüt etmedi. “Yirmi dokuz.”", olmazEtki: { bag: 7, iz: "ikisi" }, sonra: "wil.kirik", gun: 1 },
          { id: "iz", soz: "Şu eskisini hep ayrı tutuyorsun.", olur: "“O babamın. İlk tezgâhımı açtığımda bana vermişti.”", etki: { bag: 9, iz: "baba" }, sonra: "wil.kirik", gun: 1 },
        ] },
      { id: "wil.kirik", ac: "On beşliği bulabildin mi?",
        anlat: "Minh avucunu açtı. En eski anahtarın sapı iki parça. “Dün akşam en son çekmeceyi açtım, böyle duruyordu. Meğer uğultu içindeki çatlaktanmış.”",
        ek: { uzun: "İki parçadan artık kısacık bir ses çıkıyor.", ikisi: "“Yirmi dokuzdan geriye on dört kaldı.”", baba: "“Babam daha dün telefonda onu sordu.”" },
        yollar: [
          { id: "sor", soz: "Babanın hiç anahtarı kırılmamış mı?", olur: "Arayıp sordunuz. “Her sene iki tane. Eskileri niye biriktiriyorsun?”", etki: { bag: 11, iz: "rahat" }, sonra: "wil.kulak", gun: 1 },
          { id: "usta", soz: "Sergiusz şu yeni takımdan birini seçsin.", olur: "Sergiusz hepsini getirip altlarına bir örtü serdi. “Bana da sıra var mı?”", etki: { bag: 9, iz: "usta" }, sonra: "wil.kulak", gun: 1 },
        ] },
      { id: "wil.kulak", ac: "Bugün ses sınavı var mı?",
        anlat: "“Dükkân kapandı. Yarım saatim var. Bir türlü şu iki parçayı nereye koyacağımı bilemedim.” Minh taburesinden kalktı. Kapının yanında iki bisiklet hazır.",
        ek: { rahat: "“Ufacık metal için aradığıma babam bayağı gülmüş.”", usta: "Sergiusz ellerini arkasında saklıyor. Birinden şıkırtı geliyor." },
        yollar: [
          { id: "as", soz: "Duvara as. Altına da on beş yaz.", olur: "“Tek başına o kadar etmez artık.” Minh tebeşirle iki parçanın arasına artı koydu.", etki: { bag: 13, maneviyat: 5 }, son: "civi" },
          { id: "tur", soz: "Çekmeceye bırak. Şu bisikletler boş mu?", olur: "“Biri sana.” İki kaskı önüne uzattı.", etki: { bag: 12, moral: 5 }, son: "yol" },
          { id: "yaristir", varsa: "usta", soz: "Bu kez ben hakemim. Sergiusz başlasın.", olur: "“Usta, eller masada.” İkisi birden gözlerini yumdu.", etki: { bag: 15, moral: 6 }, son: "yaris" },
        ] },
    ],
  },
  {
    kim: "wil.cemre", ad: "İlk cümle", nerede: "Wilanów’da oturan Cemre’yle gündüz konuş. SGH’de ilk sunumuna hazırlanıyor.",
    sonlar: {
      kagit: "Cemre masaya bir kâğıt bıraktı. Ön sıradakiler açıp okuyunca güldüler. “İlk cümlemi unuttum. İkinciye geçeceğim.” Sunumdan aklında kalan ilk şey o kahkaha.",
      soru: "Cemre sorusunu sordu. Üç el birden kalktı. O kadar uzun cevap verdiler ki son iki sayfayı anlatmaya vakit kalmadı. O sayfalar zaten boştu.",
      cay: "Sunum bitince birisi Cemre’den Türkçe teşekkür etmeyi öğrendi. Koridora çıktığınızda bir kez daha denedi. Cemre, “Rica ederim,” dedi. Bu sefer o not aldı.",
    },
    sahneler: [
      { id: "wil.giris", ac: "Şu kâğıdı tersinden okuyabiliyor musun?",
        anlat: "Cemre notlarını göğsüne bastırdı. “Sunum İngilizce. Girişte bir Lehçe selam vereyim dedim. Dün aynada çok iyiydim. Bugün sınıfa girip ‘İyi geceler’ dedim. Sabah dokuz.”",
        yollar: [
          { id: "selam", soz: "Dzień dobry. Karşılık ver bakalım.", olur: "“Günaydın.” Cemre elini alnına koydu. “Bir de ana dilim çıktı şimdi.”", etki: { bag: 9, iz: "uc" }, sonra: "wil.camlik", gun: 1 },
          { id: "soru", soz: "İlk cümleyi bana söylet. Sen soruyla başla.", zar: ["karizma", 4], olur: "“Sabah kahvenizi kaça aldınız?” Bir anda defterini açıp cevap bekledi.", etki: { bag: 11, iz: "fiyat" }, olmaz: "İkiniz aynı anda konuşmaya başlayıp aynı anda sustunuz.", olmazEtki: { bag: 6, iz: "bir" }, sonra: "wil.camlik", gun: 1 },
        ] },
      { id: "wil.camlik", ac: "Bugün provayı nereye aldık?",
        anlat: "“Okulun salonunda sesim geri geliyor. Bugün burada, gölün kenarında deneyeceğim.” Cemre’nin elinde tek bir not kaldı. “Asıl konum evle okul arasında bir kahveye ne kadar verdiğimiz. Onu bile anlatamadım.”",
        ek: { uc: "Kâğıdın köşesinde üç dilde günaydın yazıyor.", fiyat: "Cevabını ilk satıra koymuş.", bir: "Başlayacağı an elinle işaret vereceksin." },
        yollar: [
          { id: "kalabalik", soz: "Şurada oturanlara soralım.", olur: "Beş kahve, beş farklı fiyat çıktı. Cemre ilk kez konuşurken saate bakmadı.", etki: { bag: 10, iz: "bes" }, sonra: "wil.sinif", gun: 1 },
          { id: "bitir", soz: "Sonundan başla. Bizi nasıl uğurlayacaksın?", olur: "“Dziękuję. Teşekkür ederim.” Cemre başını kaldırdı. “Bunu söylemek ne kolay.”", etki: { bag: 9, iz: "son" }, sonra: "wil.sinif", gun: 1 },
        ] },
      { id: "wil.sinif", ac: "Heyecan kaldı mı?",
        anlat: "“Ellerim çok soğuk. Onun dışında gayet iyiyiz.” Cemre avucundaki kâğıdı sana açtı. İlk cümlesinin üstüne kocaman bir kahve damlamış.",
        ek: { bes: "Beş fiyatı da ezbere sayabiliyor.", son: "“Sonunu yazmamışım. O bende zaten.”" },
        yollar: [
          { id: "espri", soz: "Kâğıdı göster. İlk cümleyi kahve içmiş.", olur: "“Bunu yazıp masaya bırakıyorum.” Giderken kalemini de senden aldı.", etki: { bag: 13, moral: 5 }, son: "kagit" },
          { id: "anket", varsa: "bes", soz: "Sınıfta da fiyatları sor. Altıncısı oradan çıkar.", olur: "Boş kâğıtları kaldırıp cebine koydu. “Bir de kimin ısmarladığını soracağım.”", etki: { bag: 15, itibar: 4 }, son: "soru" },
          { id: "tesekkur", soz: "Seni dinlemeye geldikleri için önce teşekkür et.", olur: "Cemre ağzını oynatmadan bir prova daha yaptı. “Hangi dilde olursa olsun.”", etki: { bag: 12, maneviyat: 5 }, son: "cay" },
        ] },
    ],
  },
  {
    kim: "wil.konstancja", ad: "Armut ağacından sola", nerede: "Eski Ev’in sahibesi Pani Konstancja’yı gündüz bul. Eski yolları avucunun içi gibi bilir.",
    sonlar: {
      tat: "Pazar sofrasına bir kavanoz armut reçeli geldi. Etiketine sokak adını yazmış. Pani Konstancja her kaşıkta başka bir komşu anlatıyor.",
      tarif: "Yeni blokların girişinde iki harita yan yana duruyor. Birinde kapı numaraları, ötekinde hangi meyvenin ne zaman olgunlaştığı yazılı.",
      kayip: "Konstancja bir akşam defteri kapatıp ilk kez senin tarifinle eve döndü. Kapıyı açmadan bir kere daha arkaya baktı. “Bu yol da güzelmiş.”",
    },
    sahneler: [
      { id: "wil.armut", ac: "Kime yol çiziyorsun Pani Konstancja?",
        anlat: "“Bana. Sabah kendimi yeni blokların arasında buldum. Eskiden armut ağacından sola sapardım. Yirmi senedir ağaç yok. Ben hâlâ tam orada sola sapıyorum.” Defterinde sıra sıra ağaçlar var.",
        yollar: [
          { id: "yol", soz: "Eski yolunu bana bir yürüt.", olur: "Elma, iki erik, sonra armut. Pani Konstancja bir yerde durdu. “Burada benden uzun bir çit vardı.”", etki: { bag: 9, iz: "cit" }, sonra: "wil.cekirdek", gun: 1 },
          { id: "plan", soz: "Bugünkü sokakları üstüne çizsek?", zar: ["zihin", 4], olur: "Armut ağacının üstüne küçük bir kare geldi. Sitenin girişinde şimdi camlı bir kulübe var.", etki: { bag: 11, iz: "kare" }, olmaz: "İki yolu aynı yere bağladın. “Oradan geçemezsin. Çit var.”", olmazEtki: { bag: 7, iz: "cit" }, sonra: "wil.cekirdek", gun: 1 },
        ] },
      { id: "wil.cekirdek", ac: "Ağacın yerini buldun mu?",
        anlat: "“Ağacı buldum!” Bir fotoğraf uzattı. “Komşu taşınırken dal almış. Onun bahçesinde hâlâ meyve veriyormuş. Bir kasa da göndermiş.” Sepetin üstündeki armudu ortadan ikiye böldü.",
        ek: { kare: "“Kulübedeki görevli gösterdi fotoğrafı. Komşunun oğlu çıktı.”", cit: "Fotoğrafın sağında o çitin önünde boylu boyunca duran iki genç kadın var." },
        yollar: [
          { id: "getir", soz: "Hadi, komşunu kahvaltıya çağıralım.", olur: "“Reçeli ben yapayım. O da artık bana evi nasıl bulacağını anlatır.”", etki: { bag: 9, iz: "kavanoz" }, sonra: "wil.evyolu", gun: 2 },
          { id: "anlat", soz: "Öteki ağaçları da hatırlıyor mu?", olur: "“Benden iyi. Bir elma daha varmış.” Defterin ortasına kırmızı bir nokta koydu.", etki: { bag: 10 }, sonra: "wil.evyolu", gun: 2 },
        ] },
      { id: "wil.evyolu", ac: "Yeni yolu öğrenebildin mi?",
        anlat: "“Evet. Şimdi şu defteri ne yapacağım, onu bilmiyorum.” Konstancja sayfaları havalandırdı. “Eskiden buralarda ne vardı diye soruyor yeniler. Bazen de hiç sormalarını istemiyorum.”",
        yollar: [
          { id: "kendin", soz: "Sen istemeden kimse açmasın. Gel, eve kadar gidelim.", olur: "“Bugün bir de başka yerden götür beni.” Koluna girdi.", etki: { bag: 13, moral: 4 }, son: "kayip" },
          { id: "paylas", soz: "Yalnız ağaçlı sayfayı göstersek?", olur: "“Altına da bugünkü yolu çizelim. Kimse kaybolmasın.” Kalemi sana bıraktı.", etki: { bag: 12, itibar: 2 }, son: "tarif" },
          { id: "kahvalti", varsa: "kavanoz", soz: "Önce kahvaltıda bir iki sayfa okuruz.", olur: "Komşunun ekmeğini ortadan böldü. “Bu sayfanın tadına bak.”", etki: { bag: 14, maneviyat: 5 }, son: "tat" },
        ] },
    ],
  },
  {
    kim: "wil.nela", ad: "Kütür diye", nerede: "Nela pazar dışında yediden dörde kadar elma tezgâhında.",
    sonlar: {
      kulak: "Tezgâhta ilk müşteri bir elma ısırdı mı üç kişi dönüp bakıyor. Nela tok bir sesle “Onunkinden isteyen?” diye soruyor.",
      tat: "Nela her kasanın üstüne artık birer cümle yazıyor. Bir müşteri özellikle yüzünü buruşturan elmaları soruyor. “Kız kardeşim bütün kasayı alır.”",
      eve: "En küçük elmalar sarı bir keseye giriyor. Nela akşam eve giderken keseyi elinde evirip çeviriyor. Hangisini önce ısıracağını artık biliyor.",
    },
    sahneler: [
      { id: "wil.kutur", ac: "Şu yeşiller ekşi mi?",
        anlat: "“Biraz. Galiba.” Nela önüne dört elma koydu. “Sorunca bir tane kesip müşteriye veriyorum. Ben de tadayım diyorum, o arada bir başkası geliyor.”",
        yollar: [
          { id: "ayir", soz: "Bu dördünden biri şimdiden senin olsun.", olur: "En küçüğüne doğru uzandı. “Bunu aldığımı kimse fark etmez.”", etki: { bag: 8, iz: "ufak" }, sonra: "wil.dilim", gun: 1 },
          { id: "anlat", soz: "Dördünü de birer kelimeyle tarif et.", zar: ["karizma", 4], olur: "“Parlak. Ağır. Soluk. Meraklı.” Dördüncüyü sana uzattı. “Sana bakıyor.”", etki: { bag: 10, iz: "kelime" }, olmaz: "“Dördü de elma.” İlkini tartıya bıraktı. “Sıra sende.”", olmazEtki: { bag: 6 }, sonra: "wil.dilim", gun: 1 },
        ] },
      { id: "wil.dilim", ac: "Kendine elma ayırdın mı?",
        anlat: "“Birini ayırdım. Bir ısırık aldım. Müşteri ‘O sesten bana da bir kilo’ dedi. Sonra da ben ne yedim, yine anlayamadım.” Nela sana yarım elmayı gösterdi. “Sence sesiyle mi satarım, adıyla mı?”",
        ek: { ufak: "Avucuna tam oturdu o küçük elma.", kelime: "Dördüncü elmanın altında hâlâ meraklı yazıyor." },
        yollar: [
          { id: "dinle", soz: "Bir ısırık daha al. Ben dinleyeyim.", olur: "Kütür diye bir ses geldi. Arkandan geçen iki kişi durdu. Nela hemen tartıya döndü.", etki: { bag: 10, iz: "ses" }, sonra: "wil.kasa", gun: 1 },
          { id: "yaz", soz: "Isırınca aklına geleni buraya yaz.", olur: "Kâğıtta bir cümle belirdi. “Annem bunu yerken bir gözünü kapatır.”", etki: { bag: 9 }, sonra: "wil.kasa", gun: 1 },
        ] },
      { id: "wil.kasa", ac: "Bugün yeşiller nasıl?",
        anlat: "“Yanağı içeri çeken cinsten. Ben dün akşam kapıda durup üç tane yedim.” Nela birini parlatıp sana verdi. “Yine soracaklar. Şimdi ne diyeceğim?”",
        yollar: [
          { id: "tarif", soz: "Bana dediğini söyle. Hatta şöyle yaz.", olur: "Tezgâhın ucundaki tahtaya iki yanak çizdi. Birini ortadan içeri büktü.", etki: { bag: 12, itibar: 3 }, son: "tat" },
          { id: "sakla", soz: "Bu kasayı sakla. Önce sen beğendiğini seç.", olur: "Nela sarı bir kese çıkardı. “Bu sefer daha eve girmeden bitirmeyeceğim.”", etki: { bag: 11, moral: 4 }, son: "eve" },
          { id: "dene", varsa: "ses", soz: "İlk ısırık benden. Gerisini sana bıraktım.", olur: "Sen ısırınca arkandan bir ses geldi. “O sesten yarım kilo da ben alabilir miyim?”", etki: { bag: 14, moral: 5 }, son: "kulak" },
        ] },
    ],
  },
  {
    kim: "wil.romuald", ad: "Işıklar yandı mı?", nerede: "Romek her gün öğleden sonra birden akşam dokuza kadar kestane satar.",
    sonlar: {
      takvim: "Romek tezgâhına bir takvim astı. Birkaç akşamın üstünde kendi adı yazıyor. O günler en önde yürüyen adamın kim olduğunu artık biliyorsun.",
      davet: "O kış bahçenin ışıkları yanınca bütün sıra dönüp arkaya baktı. Romek iki elinde iki küçük külahla sana sırada yer ayırmış.",
      yansima: "İlk kar yağınca teneke kutunun içi bir anlığına pespembe oldu. Romek fotoğrafı çekip tezgâhın kenarına astı. Altında tek kelime var. “Buradan.”",
    },
    sahneler: [
      { id: "wil.kulah", ac: "Şu külahın arkasına ne çizdin?",
        anlat: "“Kışın sarayın bahçesinde ışıklar yanar. Kapıdan çıkanlar gelip bana tarif eder. Benim gördüğüm bir tek şu.” Romek tezgâhın teneke kapağını kaldırdı. Gökyüzü ters duruyor.",
        yollar: [
          { id: "sor", soz: "Sen hiç içeriden bakmadın mı?", olur: "“Bir keresinde bilet aldım. Sıranın sonu buraya geldi. Kestane istediler. Ne yapayım?”", etki: { bag: 9, iz: "bilet" }, sonra: "wil.teneke", gun: 1 },
          { id: "bak", soz: "Kapağı biraz göz hizama kaldırsana.", zar: ["zihin", 4], olur: "Baktığın yerde saray kapısının tepesi göründü. Romek tam o açıyı işaretledi.", etki: { bag: 10, iz: "kapak" }, olmaz: "Kendi burnunun ucunu gördün. Romek külahın arkasına bir de burnunu ekledi.", olmazEtki: { bag: 7 }, sonra: "wil.teneke", gun: 1 },
        ] },
      { id: "wil.teneke", ac: "Bugün ışıkları kim anlattı?",
        anlat: "“Bugün biri bir şey sordu. Sen içerideyken tezgâha kim bakıyor, dedi.” Romek dirseğiyle arkasını gösterdi. “Meğer yan dükkândaki adam kışın erkenden kapatıyormuş.”",
        ek: { bilet: "Kullanmadığı bileti cebinden çıkardı.", kapak: "İşaretli yerin üstüne ince bir çizgi daha çekmiş." },
        yollar: [
          { id: "komsu", soz: "İkiniz birer akşam birbirinizi idare edin.", olur: "Adamın da aklı meydandaki konsere takılmış. İki takvimi yan yana açtılar.", etki: { bag: 10, iz: "sira" }, sonra: "wil.isik", gun: 1 },
          { id: "bana", soz: "Bir akşam birlikte gidelim. Kapatırsın.", olur: "“Dükkânın kapısı yok ki.” Romek güldü. “İlk defa bir yere kapalı yazacağım.”", etki: { bag: 9 }, sonra: "wil.isik", gun: 1 },
        ] },
      { id: "wil.isik", ac: "Kış için kararın ne?",
        anlat: "“Bir düşün. İçerisi çok güzelse bu defa da her akşam canım çekecek.” Romek boş külahı düzeltti. “Bir yandan da hazır bu kadarını çizmişken devamını göresim var.”",
        yollar: [
          { id: "gel", soz: "Bir akşamı bana ayır. Bileti sıradan alırız.", olur: "Romek iki tane külah ayırdı. “İçeri girene kadar biter.”", etki: { bag: 12, moral: 5 }, son: "davet" },
          { id: "ciz", soz: "Bir akşam da buradan gördüğünü göster herkese.", olur: "“Aynadaki gibi ters çıkacak. Onu da ben bilirim.” Tenekeyi kolunun ucuyla parlattı.", etki: { bag: 11, itibar: 2 }, son: "yansima" },
          { id: "sirasi", varsa: "sira", soz: "Komşunun konserlerini de yaz. Sırayla gidin.", olur: "İki satış tezgâhının ortasına bir çivi çaktılar. Takvim ikisinden de okunuyor.", etki: { bag: 14, maneviyat: 4 }, son: "takvim" },
        ] },
    ],
  },
  {
    kim: "wil.maks", ad: "Bir tur daha", nerede: "Gündüz bebek arabasıyla uzun bir tura çıkan editör Maks’la konuş.",
    sonlar: {
      donus: "Maks dönüşünü sokağın başından yapıyor. Bir eliyle bebek arabasını sürüp ötekiyle havaya kocaman bir virgül çiziyor.",
      tur: "Cumartesi sabahı üç bebek arabası yan yana yola çıktı. Bir kavşağı geçene dek üç ayrı yazının girişi bitti.",
      bos: "Maks’ın öğleden sonra ajandasında bir saat boşluk var. Birisi o saati isteyince gözünü bile kaldırmıyor. “Randevum var.”",
    },
    sahneler: [
      { id: "wil.virgul", ac: "Bu sabah üçüncü kez karşılaşıyoruz.",
        anlat: "“Dördüncü. Birinde sen beni görmedin.” Maks bebek arabasının sapına takılı not defterini gösterdi. “Evde yazıyı okuyorum. Dışarı çıkınca neresi fazla, aklıma geliyor. Bir turda bir paragraf.”",
        yollar: [
          { id: "dinle", soz: "Bir paragraf da ben dinleyebilir miyim?", olur: "“Miasteczko Wilanów’da sakin bir gün...” Arkanızda tam o sırada bir bisiklet zili, üç korna duyuldu.", etki: { bag: 9, iz: "sakin" }, sonra: "wil.duzelt", gun: 1 },
          { id: "say", soz: "Bu yolu başka kim ezbere biliyor?", zar: ["sokak", 4], olur: "İki sokak ötede bir baba, “Maks, bu kez saat yönünde mi?” diye seslendi.", etki: { bag: 10, iz: "baba" }, olmaz: "Selam verdiğin adam sabah buraya ilk defa geliyormuş. Maks ona en düz yolu tarif etti.", olmazEtki: { bag: 6 }, sonra: "wil.duzelt", gun: 1 },
        ] },
      { id: "wil.duzelt", ac: "Bugün kaç paragraf var?",
        anlat: "“Bir tane kaldı. Bir de sonuna evden çalışanların kendine ayırdığı zamandan söz etmemi istediler.” Maks defteri kapattı. “Ben bu sabah ne yaptım kendim için?”",
        ek: { sakin: "İlk cümleden sakin kelimesini çıkarmış.", baba: "Dünkü adam tam ters istikametten geliyor." },
        yollar: [
          { id: "sor", soz: "Öbürlerine de soralım, ne yapıyorlar?", olur: "Bir kadın kulaklığını çıkardı. “Pazarları deniz sesi açıyorum. Gölün önünden geçerken iyi geliyor.”", etki: { bag: 10, iz: "ekip" }, sonra: "wil.sonparagraf", gun: 1 },
          { id: "ara", soz: "Bugünkü turun birini boş geç.", olur: "“Bir şey yazmak yok mu yani?” Maks kalemi cebine koydu. “Peki ya çok iyi bir fikir gelirse?”", etki: { bag: 8 }, sonra: "wil.sonparagraf", gun: 1 },
        ] },
      { id: "wil.sonparagraf", ac: "Sonunda kendine ne ayırdın?",
        anlat: "“Bir tur. Boş boş yürüdüm. Aklıma gelen en güzel cümleyi de unuttum.” Maks’ın yüzü gülüyor. “Yarın gene yapayım mı bunu?”",
        yollar: [
          { id: "evet", soz: "Evet. O saati kimseye verme.", olur: "Telefonunu açıp bütün haftaya aynı randevuyu koydu.", etki: { bag: 12, moral: 5 }, son: "bos" },
          { id: "yaz", soz: "Unuttuğun cümleyi bir tur daha arayalım.", olur: "“Şu virajdan geçerken gelmişti. Aynı yerden dönersem...” Cümlesini yine bitirmedi.", etki: { bag: 12, ogret: ["zihin", 3] }, son: "donus" },
          { id: "pay", varsa: "ekip", soz: "Bir de hepiniz beraber yürüyün.", olur: "Maks durup iki kişiyi aradı. “Defter getirmek yok. Ben de almam.”", etki: { bag: 14, itibar: 3 }, son: "tur" },
        ] },
    ],
  },
];
