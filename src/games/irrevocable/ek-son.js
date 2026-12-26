// İlk eşleşme gösterilir: nadir olan üstte. Eşikler 600 otomatik oyunun dağılımından. Diğer kayıtlarda main.js, Yolun sonu ile devam eder.
const bag=s=>Math.max(0,...Object.values(s.bag||{}));
const yakin=(s,esik)=>Object.values(s.insan||{}).filter(q=>q.dost>=esik).length;
export const SONLAR=[
 {id:'sabah',kosul:s=>s.ayar?.karanlik!==false&&s.zirve>45&&bag(s)<20&&s.istat?.nezaret>0,an:'a-destek',
  baslik:'İçeriden açılan kapı',metin:'Sabah demir sürgüyü çekince o dar odanın kokusu geldi burnuna. Sonra tuz koktu. Karavanın kapısını açık bıraktın. Çayın soğudu. Bir daha demledin.'},
 {id:'ikincibardak',kosul:s=>s.ayar?.karanlik!==false&&s.zirve>45&&bag(s)<30,
  baslik:'İkinci bardak',metin:'Son sayfaya iki tarih yazdın. Birinin yanında titrek bir çizgi vardı. Ötekinin üstüne çay döktün. Defteri açık bıraktın, güneş alıyor.'},
 {id:'sira',kosul:s=>s.ayar?.karanlik!==false&&bag(s)>=55,an:'a-destek',
  baslik:'Bir sandalye daha',metin:'Telefonun ekranında dün kaydettiğin numara açık. Önce denize baktın. Sonra aradın. Karşıdaki ses adını sorunca kıyıda boş bir sandalye bulup oturdun.'},
 {id:'ceza',kosul:s=>s.ayar?.karanlik!==false&&s.istat?.nezaret>=2,
  baslik:'Emanet',metin:'Cüzdandan iki emanet fişi düştü. İkisinde de aynı liste. Bir kemer, bir saat, bir anahtar. Saati çekmeceye attın. Anahtarla kendine kapıyı açtın.'},
 {id:'uzun',kosul:s=>s.gun>=349,
  baslik:'İkinci nisan',metin:'Yola çıkarken aldığın küçük takvimde aylar tükendi. Kapağın arkasında hâlâ boş bir yer var. Oraya bugünün tarihini ve denizin rengini yazdın.'},
 {id:'veresiye',kosul:s=>s.borc>=1500&&s.borc>s.para,
  baslik:'Pazartesi sabahı',metin:'Bankanın mektubunu ikiye katladın. Arka yüzüne limandaki ustanın tarifini yazdın. Pazartesi sekizde başlayabilirmişsin. İlk kez bir adresi dönüş yolunda lazım olur diye sakladın.'},
 {id:'sessizfilm',kosul:s=>s.takipci>=30000,
  baslik:'Yayından sonra',metin:'Son görüntüde yalnızca iskelenin ıslak tahtaları var. Binlerce kişi bakıyor. Yayını kapatınca telefonda yüzün belirdi. Bir süredir seni böyle yakından görmemiştin.'},
 {id:'kalabalik',kosul:s=>yakin(s,4)>=10&&yakin(s,5)>=5,
  baslik:'Kalabalık bir yalnızlık',metin:'Fenerin dibinde telefonun titredi. Sonra bir daha. Dokuz ayrı yerden dokuz kişi aynı şeyi soruyordu: “Vardın mı?”'},
 {id:'usta',kosul:s=>s.istat?.ariza>=24,
  baslik:'Tırnak arası',metin:'Limandaki tamirci motorun sesini dinledi, sana baktı. “Bunu kim topladı?” dedi. Ellerini gösterdin. Siyahı hâlâ çıkmamıştı. Adam çayı iki bardağa böldü.'},
 {id:'kare',kosul:s=>s.istat?.foto>=66,
  baslik:'Dolu kart',metin:'Feneri çekecektin. Ekranda “Hafıza kartı dolu” yazdı. Silecek bir kare aradın. İlk benzinciyi bile silemedin. Telefonu cebine koydun. Feneri yalnız sen gördün.'},
 {id:'anahtar',kosul:s=>s.para>=200000&&!s.borc,
  baslik:'Deniz gören oda',metin:'Emlakçının camında deniz gören bir oda buldun. Fiyatı cebine sığıyor. Sonra karavanı iki metre geri aldın. Şimdi seninki de görüyor.'},
 {id:'mama',kosul:s=>s.kopek?.bag>=90,
  baslik:'Aynı kaldırım',metin:'Tasmayı kancadan alırken göz göze geldiniz. Bu defa sola döndünüz. Yarın da aynı sokaktan geçerseniz köşedeki fırıncı belki ikinizin de adını öğrenir.'}
];
