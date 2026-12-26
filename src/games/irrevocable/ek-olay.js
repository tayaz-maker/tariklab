// Ek karşılaşmalar. tek ile işaretli olanlar yolculuk başına bir kez seçilir.
export const OLAY2=[
 {"id":"o_tuzayna","yer":"durak","w":4,"biyom":["tuz"],"tek":1,"an":"d-uyuni","baslik":"Ayna","metin":"Tuzun üstünde iki parmak su. Gökyüzü altında, sen ortada, hangisi yukarı belli değil.","c":[
  {"t":"Ayakkabıları çıkar, yürü","r":"On adım sonra yönünü kaybettin. Yirmi adım sonra umursamadın.","e":{"moral":10,"din":-4}},
  {"t":"Karavandan seyret","r":"Bazı şeylere basmamak gerekir. Baktın, yetti.","e":{"moral":6}}
 ]},
 {"id":"o_y_fil","an":"a-fil","yer":"yol","w":4,"biyom":["col","mesa","kiyicol"],"tek":1,"baslik":"Koca kulak","metin":"Yol kenarında koskoca bir fil. Gözünü kırpınca kulağı söndü. Bir dükkânın şişme filiymiş.","c":[
  {"t":"Dikişi bulmaya yardım et","r":"Yırtığı buldun. Sahibi eline yol parası sıkıştırdı.","e":{"para":21,"din":-5},"p":0.7,"r2":"Filin altında kalıp bir süre turuncu bir dünya gördün.","e2":{"din":-6,"moral":3}},
  {"t":"Gölgesinde sandviç molası ver","r":"Öğle paydosunun sonuna doğru fil kucağına oturdu.","e":{"din":6,"yemek":-1}}
 ]},
 {"id":"o_y_yelken","yer":"yol","w":4,"biyom":["pampa","patagonya","bozkir"],"baslik":"Yelkenli ev","metin":"Yan rüzgâr aynaları katlıyor. Önünde ağır ağır giden bir yük arabası, sağda kuytu bir cep var.","c":[
  {"t":"Cebe gir, biraz kestir","r":"Uyandığında çitlerdeki otlar artık dik duruyordu.","e":{"din":10,"dilim":1}},
  {"t":"Mesafeni koruyup yavaşla","r":"Kalan yolu düşük viteste aldın. İbreyi izlemek de yorucuymuş.","e":{"yakit":-2,"din":-3}}
 ]},
 {"id":"o_y_koyun","an":"a-koyun","yer":"yol","w":4,"biyom":["patagonya","pampa","and"],"tek":1,"baslik":"Sağdan say","metin":"Sürü yolu kaplamış. Çoban arka tarafa geçti, sana açık duran kapıyı gösterdi.","c":[
  {"t":"Kapıyı tut","r":"Sürü bitti, bir kuzu geri döndü. Çobanla ikinci turda ahbap oldunuz.","e":{"din":-5,"sosyal":13}},
  {"t":"Motoru sustur, sıra bekle","r":"Sayıyı kaybedince gözlerini kapadın. Yol açılınca çoban cama vurdu.","e":{"din":4}},
  {"t":"Köpekle camdan izle","r":"İkiniz de aynı koyunu seçtiniz. Sol kulağı kara olanı.","e":{"bag":6,"moral":4},"s":{"kopek":1}}
 ]},
 {"id":"o_y_buz","yer":"yol","w":4,"biyom":["kiyisoguk","tundra","tayga"],"baslik":"Buz kasası","metin":"Bir kamyonetin arkasından mavi bir kasa yuvarlandı. Şoför kenara çekmiş. Dağılmış balıkların üstünde kırık buz parlıyor.","c":[
  {"t":"Boş kasaları topla","r":"Islak eldivenlerle döndün. Bir paket tütsülenmiş balık da seninle geldi.","e":{"din":-6,"yemek":3}},
  {"t":"Yoldan gelenleri uyar","r":"Virajdan gelen şoförler el kaldırdı. Biri durup kasalara koştu.","e":{"sosyal":6,"moral":3}}
 ]},
 {"id":"o_y_tel","an":"a-tel","yer":"yol","w":4,"biyom":["tayga","tundra","dag"],"tek":1,"baslik":"Bobin","metin":"Bir yol ekibi çamların arasında kablo çekiyor. Şef, “Ucu bırakma yeter” dedi. İş bu kadar basitse niye üç kişi var?","c":[
  {"t":"Yevmiyeyi al, ucu tut","r":"Dördüncü kişiyi görünce diğer üçü yemeğe gitmiş.","e":{"para":42,"din":-10}},
  {"t":"Termostan çay ver","r":"Bir avuç orman meyvesiyle uğurladılar. Bardağın onlarda kaldı.","e":{"su":-1,"sosyal":9,"moral":3}}
 ]},
 {"id":"o_y_kosu","yer":"yol","w":4,"biyom":["orman","sekoya","dag"],"baslik":"Turuncu kurdele","metin":"Yolu kesen patikadan tek tek koşucular çıkıyor. Su masasındaki gönüllü elleri dolu olduğu için dirseğiyle selam verdi.","c":[
  {"t":"Bardakları sıraya diz","r":"Sonuncu koşucu sana sarıldı. Ter ikinizinmiş gibi oldu.","e":{"sosyal":12,"din":-5,"moral":5}},
  {"t":"Park edip alkışla","r":"En çok da yürüyenlere. Yokuşun sonunu sen gördün.","e":{"moral":4}}
 ]},
 {"id":"o_y_goz","an":"a-goz","yer":"yol","w":4,"biyom":["dag","and","mesa"],"baslik":"Tek göz","metin":"Geçitte biri üçayak kurmuş. Dürbünün önünde bir kuyruk, kuyruğun sonunda boş bir tabure.","c":[
  {"t":"Sıraya gir","r":"Gökyüzünde çizgiden ibaret bir kuş, mercekte birden bütün heybetiyle döndü.","e":{"moral":10,"din":-3},"p":0.65,"r2":"Sana sıra gelince bulut indi. Merceğin içinde kendi kirpiğini saydın.","e2":{"din":-3,"moral":-1}},
  {"t":"Tabureye otur","r":"Dizlerini dinlendirdin. Kuşun gölgesi cebine kadar geldi.","e":{"din":5}}
 ]},
 {"id":"o_y_limon","an":"a-limon","yer":"yol","w":4,"biyom":["tropik","kiyitropik","kolonyal"],"baslik":"Sarı yağmur","metin":"Yokuşta bir çuval patlamış. Limonlar oluklardan aşağıya yarışıyor. Bir adam elinde sepet, hangi birine koşacağını şaşırdı.","c":[
  {"t":"Sepeti aşağıya koy","r":"Kendi kendine doldu. Adam gülerek iki avuç limonu sana ayırdı.","e":{"yemek":2,"sosyal":6,"din":-3}},
  {"t":"Buzlu limonata al","r":"Cam bardağın teri avuçlarına iyi geldi.","e":{"para":-4,"din":6,"moral":3}}
 ]},
 {"id":"o_y_asfalt","yer":"yol","w":4,"biyom":["col","mesa","tuz","kiyicol"],"baslik":"Dalga","metin":"Asfaltta kocaman bir göl varmış gibi. Her yaklaştığında biraz daha ileri gidiyor.","c":[
  {"t":"Gölgeliğe çek, su iç","r":"Gölü göremedin ama gözlerin dinlendi.","e":{"su":-2,"din":7}},
  {"t":"Isıyı yola bırak, camı kapat","r":"İçerisi sessizleşti. Gömleğin koltuktan ayrılmak istemiyor.","e":{"din":-4,"moral":-2}}
 ]},
 {"id":"o_y_puskul","yer":"yol","w":4,"biyom":["and","kolonyal"],"baslik":"Püskül","metin":"Yol çalışmasında beklerken yan minibüsün aynasındaki püsküllere daldın. Şoför bir çift daha çıkarıp salladı.","c":[
  {"t":"Bir çift al","r":"Yatağın başına astın. Yokuşun eğimini artık yatarken de biliyorsun.","e":{"para":-7,"moral":8}},
  {"t":"Renklerin adlarını sor","r":"Kırmızıyla başladınız, sıra gülkurusuna gelince yol açıldı.","e":{"isp":1,"sosyal":4}}
 ]},
 {"id":"o_y_saz","yer":"yol","w":4,"biyom":["tropik","balmumu","kiyitropik"],"baslik":"Yeşil tünel","metin":"Dallar yolu örtmüş. Yapraklar yüksek tavana birer birer fırça çekiyor. İleride daha alçak bir dal var.","c":[
  {"t":"Durup görevliyi bekle","r":"Makasla geldi. İki hamlede karavana bir kapı açtı.","e":{"dilim":1,"din":6}},
  {"t":"Açık olan yan yola dön","r":"Geniş bir tur attın. Tepeden bakınca yolun neden görünmediğini anladın.","e":{"yakit":-3,"moral":5}}
 ]},
 {"id":"o_y_kayik","an":"a-kayik","yer":"yol","w":4,"biyom":["kiyi","kiyisoguk","kiyitropik"],"baslik":"Turuncu şamandıra","metin":"Rıhtımdaki vinç yolun üzerinden bir tekne geçiriyor. Tekne daha havadayken kaptan sana iskeleye bağlı halatı gösterdi.","c":[
  {"t":"Rıhtımda yardıma kal","r":"Halatın ucundan başladın, günün sonunda düğüm atmayı öğrendin.","e":{"para":29,"din":-8,"sosyal":5}},
  {"t":"Banktan suya inişini seyret","r":"Boyundan büyük bir dalga değilmiş. Yine de çoraplarına yetti.","e":{"din":4,"moral":3}}
 ]},
 {"id":"o_y_sis","yer":"yol","w":4,"biyom":["orman","sekoya","tayga"],"baslik":"Beyaz bisiklet","metin":"Sis aralanınca bankette bisikletini ters çevirmiş birini gördün. Elinde minik bir pompa var. Umudu da o kadar.","c":[
  {"t":"Yama tutana kadar bekle","r":"Tamir tuttu. Yol arkadaşın yokuş aşağı seni geçti.","e":{"sosyal":8,"moral":7},"p":0.78,"r2":"Hava yine kaçtı. Birlikte oturup yol ekibini beklediniz.","e2":{"sosyal":9,"dilim":1}},
  {"t":"Servise haber ver","r":"Yeri tarif ederken ağaçları saymaktan başka çaren kalmadı.","e":{"sosyal":4}}
 ]},
 {"id":"o_y_yaris","yer":"yol","w":4,"biyom":["metropol","kolonyal"],"tek":1,"baslik":"Son teslim","metin":"Dur kalk trafikte yanına bir kurye yanaştı. Kırmızıda her buluşmanızda çantasından başka bir paket çıkıyor.","c":[
  {"t":"Kaç teslimat kaldığını sor","r":"Parmakları yetmedi. Bir sonraki ışıkta ayağını gösterdi.","e":{"sosyal":8,"moral":4}},
  {"t":"Çevre yoluna çık","r":"Uzun yoldan gittin. Kapıya senden önce onun vardığına eminsin.","e":{"yakit":-2,"din":4}}
 ]},
 {"id":"o_y_diken","yer":"yol","w":4,"biyom":["col","mesa","pampa"],"baslik":"Çalı geçidi","metin":"Bir kuru çalı telden kurtulup önündeki arabanın tamponuna yerleşti. Sürücü güvenli bir yere çekti.","c":[
  {"t":"Eldivenleri tak, yardım et","r":"Bir dalı çekince gerisi iplik gibi çözüldü. Sürücü de senin lastiklere hava bastı.","e":{"din":-5,"lastik":5,"sosyal":5}},
  {"t":"Kenarından yavaşça geç","r":"Aynada adamın elinden kaçırdığı çalı gerisin geri geldiği yere koştu.","e":{"moral":3}}
 ]},
 {"id":"o_y_atlas","yer":"yol","w":3,"tek":1,"baslik":"Bir karış eksik","metin":"Eski bir atlas koltuğun altından çıktı. Haritanın birleştiği yerde tam bir karışlık boşluk var. İçinde olduğun kasaba o karışta.","c":[
  {"t":"Durup boşluğu doldur","r":"Üç sokak, bir saatçi, bir de sana yol çizen bakkal. Kasabanın tamamı sığdı.","e":{"zihin":0.2,"din":-5,"sosyal":7}},
  {"t":"Kendi atlasını bakkala ver","r":"Dükkânın duvarına astı. Karşılığında bir torba erzak aldın.","e":{"yemek":2,"moral":3}}
 ]},
 {"id":"o_y_takoz","yer":"yol","w":3,"baslik":"Yer çekimi","metin":"Her frende arkadan küçük bir alkış geliyor. Durup bakıyorsun. Üç tava bir rafta prova yapıyor.","c":[
  {"t":"Aralarına havlu ser","r":"Sonraki virajdan sonra gelen sessizliği çok beğendin.","e":{"din":-3,"moral":5}},
  {"t":"Rafa lastikli bağ al","r":"Bağ üçlü satılıyormuş. Kalan ikisiyle de bütün dolapları susturdun.","e":{"para":-13,"moral":8,"din":3}}
 ]},
 {"id":"o_y_yikama","yer":"yol","w":3,"baslik":"Çift taraflı","metin":"Bir okulun önünde süngerli bir ekip yolculuk için para topluyor. Karavanı görünce fiyat listesini ters çevirdiler.","c":[
  {"t":"Yıkat","r":"Kir gidince altındaki boya ortaya çıktı. Yıkayanlar da rengine şaşırdı.","e":{"para":-18,"moral":8,"sosyal":6}},
  {"t":"Hortumu tut","r":"Sen de ekibe katıldın. Sırada üç minibüs vardı.","e":{"din":-7,"sosyal":11,"moral":4}}
 ]},
 {"id":"o_y_tek","yer":"yol","w":3,"tek":1,"baslik":"Tek koltuk","metin":"Kırmızı bir berber koltuğu, önünde bir şövale. Gezici karikatürcü “Kıpırdama yeter” dedi. Burnunu iki kez ölçtü.","c":[
  {"t":"Portreye otur","r":"Kâğıtta karavan senin yarı boyunda. Senin de karavan kadar bir burnun.","e":{"para":-6,"moral":10,"din":4}},
  {"t":"Resmini sen çizmeyi teklif et","r":"Sakalı hariç pek benzemedi. Tarih atıp çantasına koydu.","e":{"karizma":0.2,"sosyal":6}}
 ]},
 {"id":"o_y_topac","yer":"yol","w":3,"baslik":"Dönüş","metin":"Teneke bir ok rüzgârla iki yol arasında gidip geliyor. Bir yol kısa ve bozuk. Öbürüne yeni asfalt dökülmüş.","c":[
  {"t":"Kısa yolu dene","r":"Taşlı kısım iki yüz metreymiş. Düzlüğe inince kenardaki ustaya yolu tarif ettin. Biraz yakıt verdi.","e":{"yakit":2,"din":-3},"p":0.56,"r2":"Yolun ortasında tekerlek kadar bir taş vardı. Etrafında daha küçük akrabaları.","e2":{"lastik":-7,"din":-5}},
  {"t":"Yeni asfalttan dolan","r":"Bardaktaki çayı dökmeden bitirdin. Çevre yoluna da bir miktar yakıt bıraktın.","e":{"yakit":-2,"moral":5}}
 ]},
 {"id":"o_y_kutu","yer":"yol","w":3,"baslik":"İnce işler","metin":"Dinlenme cebindeki usta, avuç içi kadar gezici bir atölye kurmuş. Sızdıran vanalara bakıyor.","c":[
  {"t":"Vanayı kontrol ettir","r":"Contayı avucuna bıraktı. Yenisi takılana kadar suyun kıymetini düşündün.","e":{"para":-22,"vana":12}},
  {"t":"Takımını toplamasına yardım et","r":"Son lokma anahtarını iki kere aradınız. Meğer senin cebine düşmüş.","e":{"din":-3,"sosyal":8,"zihin":0.1}}
 ]},
 {"id":"o_y_orkestra","yer":"yol","w":3,"baslik":"Sıra numarası","metin":"Şantiye ışığında bekleyen otobüsün arka camında bir el belirdi. Önce bir parmak, sonra iki. Sıra sende galiba.","c":[
  {"t":"Üçü göster","r":"Dörde geldiniz. Beşte herkes iki elini kaldırdı. Kuralları sonradan öğrendin.","e":{"sosyal":7,"moral":4}},
  {"t":"Koltuğu yatırıp dinlen","r":"Işık açıldığında kolların ilk kez omuzlarından aşağıdaydı.","e":{"din":5}},
  {"t":"Köpeğin patisini göster","r":"Oy birliğiyle kazandınız. Ödül bir otobüs dolusu öpücük.","e":{"bag":5,"moral":7},"s":{"kopek":1}}
 ]},
 {"id":"o_k_perde","an":"a-sinema","yer":"kamp","w":4,"tek":1,"baslik":"Açık hava sineması","metin":"Yan çadırda eski bir film makinesi var. Perdeyi unutmuşlar. Senin karavanın bir yüzü bomboş, bir penceresi hariç.","c":[
  {"t":"Pencereye beyaz çarşaf ger","r":"Başrol tam yastığının üstünde ağladı. Bütün kamp sonuna kadar kaldı.","e":{"sosyal":14,"moral":7,"din":-5}},
  {"t":"Kısa filmi seç, ön sıraya kurul","r":"Duvarda on dakika boyunca tren geçti. İkinci vagondan sonrasını kaçırmışsın.","e":{"din":8,"moral":2}},
  {"t":"Köpeğinle gölge oyunu yap","s":{"kopek":1},"r":"Kocaman bir burun filmin ortasında ayı kokladı. İkinizi de alkışladılar.","e":{"bag":8,"sosyal":7,"moral":5}}
 ]},
 {"id":"o_k_tente","an":"a-tente","yer":"kamp","w":3,"biyom":["col","mesa","kiyicol","bozkir"],"baslik":"Bir karış gölge","metin":"İki karavan arasına tente gerdiniz. Güneş döndü, gölge boş park yerine kaydı. Siz hâlâ güneşin altında altı kişi, altı tabure.","c":[
  {"t":"İpleri baştan ayarla","r":"Masanın tamamı gölgede. Biri soğuk bir dilim karpuz uzattı. Tam senin payına güneş düştü.","e":{"din":-5,"yemek":1,"sosyal":9}},
  {"t":"Tabureni alıp gölgenin peşine düş","r":"Her on dakikada bir iki karış ilerledin. Bugünkü yakıt tüketiminle övünebilirsin.","e":{"din":5,"moral":4}}
 ]},
 {"id":"o_k_iskarmoz","an":"a-iskarmoz","yer":"kamp","w":3,"biyom":["kiyi","kiyisoguk","kiyitropik","kiyicol"],"tek":1,"baslik":"Kayıp kürek","metin":"Kampın aşağısında kıyıya bir kürek vurmuş. Sapına mavi bir balina çizilmiş. Koyda on kadar tekne var.","c":[
  {"t":"Kürekle koyu dolaş","p":0.65,"r":"Bir teknedeki öteki kürekte aynı balinanın kuyruğu vardı. Sahibi sana o günkü kazancından pay verdi.","e":{"para":32,"din":-7,"sosyal":6},"r2":"En sondaki adam balinayı tanıdı. Tekne dün gitmiş. Küreği ona bıraktın.","e2":{"din":-7,"sosyal":3}},
  {"t":"Kamp girişinde göze çarpan yere koy","r":"Bir kâğıda da nerede bulduğunu çizdin. Martıyı eklemesen de olurdu.","e":{"moral":5,"zihin":0.2}}
 ]},
 {"id":"o_k_recine","yer":"kamp","w":2,"biyom":["orman","sekoya","tayga","dag"],"baslik":"Yapışık düzen","metin":"Kamp masasının üstü reçine. Dirseğini kaldırınca iki peçete, bozuk para ve geçen haftanın yemek listesi de kalktı.","c":[
  {"t":"Masayı kazı, yeniden ört","r":"Yarım saat sonra herkes tabağını masaya koyabildi. Biri sana da bir tabak ayırmış.","e":{"din":-5,"sosyal":7,"yemek":1}},
  {"t":"Kendi basamağında ye","r":"Ağaçların arasından ince bir ışık geliyor. Tabağı dizinde tutmayı ne zaman bu kadar iyi öğrendin?","e":{"din":4,"moral":3}}
 ]},
 {"id":"o_k_yun","yer":"kamp","w":4,"biyom":["and","patagonya","pampa"],"tek":1,"baslik":"Çitin öbür yanı","metin":"Kampın yanındaki ağılda koyunlar iki kapıdan birden geçiyor. Elinde küçük bir defter olan kadın sayıyı üçüncü kez şaşırdı.","c":[
  {"t":"Bir kapıyı sen say","p":0.7,"r":"Senin taraf otuz bir. İki kere saydınız, yine otuz bir. Kadın ücretini defterin arasından çıkardı.","e":{"para":24,"sosyal":6,"din":-5},"r2":"Defterdeki çiziklerden biri saman çöpüymüş. Baştan aldınız.","e2":{"moral":-2,"din":-6}},
  {"t":"Defteri tut, o saysın","r":"Sayıları tane tane söyledi. Son sayfada İspanyolca yüze kadar sayabiliyordun.","e":{"isp":1,"sosyal":4,"din":-2}}
 ]},
 {"id":"o_k_orumcek","an":"a-orumcek","yer":"kamp","w":3,"biyom":["tropik","balmumu","orman","kiyitropik"],"baslik":"Gümüş dantel","metin":"Bir örümcek ağını aynayla sandalye arasına germiş. Minicik su damlaları her bir ipi belli ediyor. Sandalyenin üstünde de anahtarın var.","c":[
  {"t":"Anahtarı alttan çekmeyi dene","p":0.6,"r":"Bir parmakla halkayı yakaladın. Örümcek işine, sen kendini tebrik etmeye devam ettin.","e":{"moral":8,"din":-2},"r2":"Anahtar çime düştü. Bulmak için karavanın altına kadar süründün.","e2":{"din":-5,"moral":-1}},
  {"t":"Beklerken defterine ağın resmini çiz","r":"Ortadan başlaman gerekiyormuş. İkinci sayfada öğrendin.","e":{"zihin":0.3,"din":3}}
 ]},
 {"id":"o_k_posta","yer":"kamp","w":3,"tek":1,"biyom":["metropol","kolonyal"],"baslik":"Haneye teslim","metin":"Kampın girişine bir bisikletli yanaştı. Kucağında üç kâğıt torba. Siparişin adresinde “beyaz karavan” yazıyor. Sırada sekiz tane var.","c":[
  {"t":"Sırayla kapıları çal","r":"Altıncı kapıda buldunuz. Siparişi veren çocuk, sabaha ayırdığı sandviçi sana verdi.","e":{"yemek":1,"sosyal":10,"din":-4}},
  {"t":"Basamağa otur, poşetleri tut","r":"Bisikletli iki dakikada dönüp yükünü aldı. Elin hâlâ sıcak ekmek kokuyor.","e":{"din":6,"moral":3}}
 ]},
 {"id":"o_k_buz","yer":"kamp","w":3,"biyom":["tundra","tayga","kiyisoguk","patagonya"],"baslik":"Çorap borsası","metin":"Komşu bir çift kalın çorap örmüş. Numaranı sordu. Sonra da kimin bulaşık yıkayacağını.","c":[
  {"t":"Bulaşıkları üstlen","s":{"su":4},"r":"Dört litre suyla iki tencereyi çıkardın. Çorapların burnunda birer küçük geyik var.","e":{"su":-4,"moral":8,"sosyal":7,"din":-3}},
  {"t":"Ücretini öde, 14 $","r":"Üstüne bir de yama ipliği aldın. Ayaklarını uzatıp yeni çoraplarını seyrettin.","e":{"para":-14,"din":7,"moral":5}},
  {"t":"Kendi çorabını yamamayı öğren","r":"Topuktaki deliği kapattın. Parmağını da içeride bıraktın. İlk ders burada bitti.","e":{"zihin":0.2,"sosyal":6}}
 ]},
 {"id":"o_k_tuz","yer":"kamp","w":4,"biyom":["tuz","kiyicol","kiyi","kiyisoguk"],"baslik":"Beyaz kabuk","metin":"Dış musluğun ağzında tuz birikmiş. Kolu çevirince su ince bir yay çizip tam ayakkabının içine giriyor.","c":[
  {"t":"Süzgeci söküp durula","s":{"su":2},"r":"İki litre gitti. Musluk sonunda altındaki kovayı buldu.","e":{"su":-2,"pompa":6,"din":-3}},
  {"t":"Komşudan ince fırça iste","r":"Fırça geldi, yanında sahibi. Bir saat boyunca çocuklarının mezuniyet fotoğraflarına baktınız.","e":{"sosyal":8,"din":-6,"moral":3}},
  {"t":"Kovayı suyun düştüğü yere koy","r":"Birazı kovaya, birazı öteki ayakkabıya. İki ayağın da artık aynı sıcaklıkta.","e":{"su":-1,"din":3}}
 ]},
 {"id":"o_k_kahve","yer":"kamp","w":3,"biyom":["and","kolonyal","balmumu","kiyitropik"],"tek":1,"baslik":"Fincanın dibi","metin":"Sabahın kahvesinden kalan telveyi gören komşun fincanını kapatıp sana uzattı. Ortada yamuk bir leke var. Biraz da merak.","c":[
  {"t":"İspanyolca fal bak","s":{"isp":2},"r":"Uzun bir yol, kısa bir aşk dedin. Kelimeler yer değiştirince masada bir sevinç koptu.","e":{"isp":2,"karizma":0.3,"sosyal":9}},
  {"t":"Lekeyi parmağınla tamamla","r":"Kuyruk ekleyince balığa benzedi. Komşun öğlen için balık çorbasına davet etti.","e":{"yemek":1,"sosyal":5}},
  {"t":"Fincanı ona ver, kendi falını dinle","r":"“Bir kapı kapanacak,” dedi. Gidip karavanın kapısını kapattın. Gerisini de dinledin.","e":{"moral":7,"din":4}}
 ]},
 {"id":"o_k_ucurtma","an":"a-ucurtma","yer":"kamp","w":4,"tek":1,"biyom":["bozkir","pampa","patagonya","kiyi","kiyitropik"],"baslik":"Kuyruksuz","metin":"Bir baba kız, turuncu bir uçurtmayı dördüncü kez yerden kaldırıyor. İpin ucu sende kaldı. Nasıl olduysa.","c":[
  {"t":"Eski tişörtünden kuyruk kes","r":"Uçurtma yükseldi. Çocuk kuyruğa bakıp “Şu delik ne işe yarıyor?” diye sordu.","e":{"moral":8,"sosyal":7,"din":-2}},
  {"t":"Koşarak havalandır","p":0.55,"r":"Arkandan bir çığlık geldi. Başını kaldırdın, turuncu bir nokta bulutlara değiyordu.","e":{"moral":11,"beden":0.4,"din":-6},"r2":"Bir tur attınız. Son düzlükte uçurtmayı geçtin.","e2":{"beden":0.2,"din":-7}},
  {"t":"İpi tut, onlar koşsun","r":"Katlanır sandalyeden bütün öğleden sonrayı yönettin.","e":{"din":5,"sosyal":4}}
 ]},
 {"id":"o_k_yanki","yer":"kamp","w":3,"biyom":["dag","and","mesa"],"baslik":"Karşı yamaç","metin":"Bir çocuk vadiye adını söylüyor. Karşı yamaç iki defa geri veriyor. Çocuk ellerini ağzından çekip sırasını sana bıraktı.","c":[
  {"t":"Evdeki lakabını haykır","r":"İlkini sen söyledin. İkincisi annene benzedi. Üçüncüde güldün.","e":{"moral":9}},
  {"t":"Çocukla yankının süresini ölç","r":"Kronometreyi o tuttu. Sen on iki kez “patates” dedin. Sonuçları defterine ciddi ciddi yazdı.","e":{"sosyal":10,"zihin":0.2,"din":-2}}
 ]},
 {"id":"o_k_tekne","yer":"kamp","w":2,"biyom":["tropik","orman","sekoya","balmumu","tayga"],"baslik":"Dere yarışı","metin":"Suyun öbür kıyısına ip germişler. Bitiş çizgisiymiş. Herkes kendine bir yaprak seçiyor. Ödül bir kavanoz böğürtlen reçeli.","c":[
  {"t":"Ucu kıvrık yaprağa güven","p":0.45,"r":"Son taşın orada akıntıyı buldun. Reçelin kapağını açarken tezahürat hâlâ sürüyordu.","e":{"moral":7,"yemek":2},"r2":"Seninki ilk girdapta üç tur attı. Yarış bitince hâlâ aynı yerdeydi.","e2":{"moral":2,"sosyal":4}},
  {"t":"Bitiş çizgisini tut","r":"Birinciyi seçmek kolaydı. İkincilik için karavanın basamağında yarım saat tartıştınız.","e":{"sosyal":12,"moral":3}}
 ]},
 {"id":"o_k_cizme","yer":"kamp","w":3,"tek":1,"baslik":"İki sağ","metin":"Biri senin sağ botunu giymiş, kendi sağ botunu bırakmış. Aynı numara, aynı renk. Bağcıklarını da senden iyi bağlıyor.","c":[
  {"t":"Elinde botla kampı dolaş","r":"Karşıdan seke seke gelen adamın elindekini uzaktan tanıdın. Çaylar ondan.","e":{"sosyal":12,"din":-3,"moral":5}},
  {"t":"Botları kapıya dizip kestir","r":"Uyandığında ikisi de yerli yerindeydi. Birinin bağcığına özür notu iliştirilmiş.","e":{"din":9}},
  {"t":"Köpeğine botu koklat","s":{"kopek":1},"r":"Doğru çadıra gitti. Adam senin botu iki parmağının ucunda tutuyordu. İkiniz de botları bir havalandırdınız.","e":{"bag":9,"moral":6}}
 ]},
 {"id":"o_k_yapboz","an":"a-yapboz","yer":"kamp","w":3,"tek":1,"baslik":"Son parça","metin":"Katlanır masada bin parçalık bir deniz feneri. Göğün ortasında tek bir delik. Masayı toplayıp gidecekler ama kimsenin eli varmıyor.","c":[
  {"t":"Fenerle masanın altını tara","p":0.6,"r":"Parça masanın menteşesine sıkışmış. Yerine koyma işini sana bıraktılar.","e":{"moral":10,"sosyal":7,"din":-4},"r2":"Bir düğme, iki bozuk para. Gök hâlâ delik.","e2":{"para":2,"din":-4}},
  {"t":"Mavi kartondan bir parça kes","r":"Tonunu tutturamadın. Arkasına adını yazdın. Artık göğün bir köşesi senin.","e":{"zihin":0.3,"moral":5}}
 ]},
 {"id":"o_k_mektup","yer":"kamp","w":2,"tek":1,"baslik":"Eski bir ses","metin":"Telefonun ses kayıtlarında yanlışlıkla alınmış iki dakika buldun. Evde sofra kuruluyor. Bir çekmece açılıyor, biri kaşıkları sayıyor.","c":[
  {"t":"Başından bir daha dinle","r":"Sonlara doğru arkadan senin sesin geldi. “Ben yetişirim, siz başlayın.”","e":{"moral":8,"din":4}},
  {"t":"Evdekilere bugünün sesini kaydet","r":"Kapıyı iki defa kapatman gerekti. Bir de çay doldurdun. Kaydı dinleyince masada yerin hazır gibi geldi.","e":{"sosyal":10,"moral":5}},
  {"t":"Yan masaya fazladan tabak koy","r":"Biri geldi. Tabağına sıcak ekmek bıraktı, sonra gidip kendi sandalyesini getirdi.","e":{"yemek":1,"sosyal":12,"din":-3}}
 ]},
 {"id":"o_d_semsiye","an":"a-semsiye","yer":"durak","w":4,"durak":["neworleans"],"tek":1,"baslik":"Mor şemsiye","metin":"Köşeyi dönünce trombonun ucuyla burun buruna geldin. Arkadaki kadın eline mor, püsküllü bir şemsiye tutuşturdu.","c":[
  {"t":"Şemsiyeyi çevir, alaya katıl","r":"Üç sokak boyunca herkes peşinden geldi. Meğer sola dönmeni bekliyorlarmış.","e":{"din":-7,"sosyal":14,"moral":6}},
  {"t":"Şemsiyeyi aç, gölgesine otur","r":"Kadın da yanına ilişti. Oğlu son sırada davul çalıyormuş. Geçerken ikinize de göz kırptı.","e":{"din":6,"moral":4}}
 ]},
 {"id":"o_d_golge","an":"a-golge","yer":"durak","w":4,"durak":["monument"],"tek":1,"baslik":"Çayın suyu","metin":"Yol kenarında bir ressam düz tepeli kayayı çizerken sana seslendi. Çaydanlığı gösterip “Suyu sen koyarsan çay benden” diyor.","c":[
  {"t":"İki litre su ver","r":"İkinci bardakta kayanın gölgesi ikinizin de ayaklarına yetişti. Ressam o kısmı da çizdi.","e":{"su":-2,"din":6,"sosyal":10},"s":{"su":2}},
  {"t":"Resmi bitirene kadar güneşliği tut","r":"Tuvale güneş vurmasın diye koca kartonu havada tuttun. O da defterinin köşesine küçük bir karavan çizdi.","e":{"din":-4,"moral":8}},
  {"t":"Küçük bir baskı al, 12 $","r":"Kayaların gün batımındaki hâli. Ressam parasını alıp yandaki karavandan su istemeye gitti.","e":{"para":-12,"moral":7}}
 ]},
 {"id":"o_d_fren","yer":"durak","w":4,"durak":["sanfrancisco"],"tek":1,"baslik":"Yokuş aşağı","metin":"Bir ekibin yokuşta çekim yapacağını son anda öğrendin. Karavan kadrajın ortasında. Yönetmen, “Kalsın da bir şey yapsın” diyor.","c":[
  {"t":"Perdeleri tam zamanında aç","r":"Başrol oyuncusu dönüp baktı, sen göz kırptın. Yevmiyeni bir zarfta getirdiler.","e":{"para":65,"karizma":0.3,"din":-4},"p":0.6,"r2":"İlkinde perdeyi raydan çıkardın. İkinci çekimde sahnede yalnızca bir pencere vardı.","e2":{"moral":-3,"din":-5}},
  {"t":"Sokağı boşalt, seti izle","r":"Bir üst sokakta yer buldun. Sekiz kez aynı yokuştan inen adamı seyrederken dinlendin.","e":{"yakit":-1,"din":7}},
  {"t":"Kahvaltıya katılmayı iste","r":"Çekim bitince sandviçleri paylaştılar. Sanat yönetmeni eksik peyniri nereye koyacağını gösterdi.","e":{"yemek":2,"sosyal":6}}
 ]},
 {"id":"o_d_egrelti","an":"a-egrelti","yer":"durak","w":4,"durak":["redwood"],"tek":1,"baslik":"Yaprak sayımı","metin":"Dev gövdenin dibinde biri dört köşesine ip gerdiği küçücük bir alanı inceliyor. Eğrelti otlarını saymak için ikinci bir çift göz lazım.","c":[
  {"t":"Çömel, saymaya başla","r":"On sekiz dedin. O da on sekiz buldu. Bunca ağacın arasında bir metrekareyi iyi biliyorsun artık.","e":{"zihin":0.4,"din":-5,"moral":5}},
  {"t":"Kütüğe otur, söylediklerini yaz","r":"Her sayının yanına yaprağın şeklini çizdin. En sonuncusu çatalı andırıyor.","e":{"din":4,"sosyal":8}}
 ]},
 {"id":"o_d_teneke","yer":"durak","w":4,"durak":["dawsoncity"],"tek":1,"baslik":"Elek","metin":"Tahta kaldırımda önüne bir leğen kondu. Çakılların içindeki boyalı pulu en hızlı bulan, dükkânın vitrinindeki termosu kazanacak.","c":[
  {"t":"Süreyi başlat","r":"Pulu on saniyede buldun. İkinci gelen adam termosu senden satın aldı.","e":{"para":32,"moral":7},"p":0.45,"r2":"Yarım saattir elindeki parlak şeye bakıyorsun. Leğenin boyasıymış.","e2":{"din":-5,"moral":-2}},
  {"t":"Süreyi sen tut","r":"Rekoru kıran kadın emekli dişçiymiş. “Küçük şeyleri görürüm” dedi.","e":{"sosyal":10,"din":3}}
 ]},
 {"id":"o_d_kanat","an":"a-kanat","yer":"durak","w":4,"durak":["haines"],"tek":1,"baslik":"Bekleyenler","metin":"Bir kadın dürbününü uzattı. “Şu daldaki kartal birazdan uçacak.” Yanındaki termosun üstüne bugünün tarihini yazmış.","c":[
  {"t":"Dürbünü al, bekle","r":"Kolun uyuştuğu anda kanatlarını açtı. Daldan havalanırken düşen incecik tüyü bile gördün.","e":{"moral":11,"din":-5},"p":0.65,"r2":"Kadın termosun dibini gösterdi. Sizden önce kartalın uykusu geldi.","e2":{"din":4,"moral":-1}},
  {"t":"Yanındaki tabureyi iste","r":"Dürbün onda kaldı. Sen suyun üstünde gezinen koca gölgeyi gördün.","e":{"din":6,"moral":3}}
 ]},
 {"id":"o_d_jant","yer":"durak","w":4,"durak":["moab"],"tek":1,"baslik":"Sekiz çizen teker","metin":"Dağ bisikletinden inen adamın arka tekeri her dönüşte frene sürtüyor. Dükkân tepenin üstünde. Senin de önünde koca bir harita var.","c":[
  {"t":"Bisikleti yükle, adamı bırak","r":"Usta bisikleti indirirken arka lastiğindeki vidayı gördü. Yamayı da o yaptı.","e":{"lastik":10,"yakit":-2,"din":-3}},
  {"t":"Haritada kısa bir yol ara","r":"Kuru dere yatağını izleyen patikayı gösterdin. Adam da sana gölgeli piknik yerini işaretledi.","e":{"zihin":0.3,"din":4}}
 ]},
 {"id":"o_d_iplik","an":"a-iplik","yer":"durak","w":4,"durak":["sancristobal"],"tek":1,"baslik":"Sökük","metin":"Pazarın çatısı altında renk renk iplikler var. Terzi sana bakmadan montunun sökük cebini gösteriyor.","c":[
  {"t":"Cebi yenilet, 14 $","r":"Astarla kumaş arasından bir fotoğrafın çıktı. Aramayı bırakalı çok olmuştu.","e":{"para":-14,"moral":10}},
  {"t":"Nasıl dikildiğini sor","r":"“Aguja” dedi, iğneyi uzattı. Hem yeni bir kelimen hem de biraz dar bir cebin var.","e":{"isp":2,"din":-4,"sosyal":5}},
  {"t":"Ellerini ceplerinden çıkar","r":"Yürürken kollarını salladın. Ne zamandır böyle gezmediğini fark ettin.","e":{"din":3}}
 ]},
 {"id":"o_d_kopuk","yer":"durak","w":4,"durak":["eltunco"],"tek":1,"baslik":"Tahtada iki kişi","metin":"Sörf hocası kıyıda kuma iki ayak çizdi. “Yerleri ezberle” dedi. Bir de şu ayaklara bak, bir de kendininkilere.","c":[
  {"t":"Bir ders al, 25 $","r":"İki saniye ayakta kaldın. Kıyıdaki adamın çektiği videoda dört saniye. Ağır çekim sağ olsun.","e":{"para":-25,"beden":0.6,"din":-8,"moral":10}},
  {"t":"Tahtaları toplamasına yardım et","r":"Üç kez gidip geldin. Hoca dönüşte bir paket sandviçle seni bekliyordu.","e":{"din":-6,"yemek":2,"sosyal":8}},
  {"t":"Kumda dene","r":"Topuğunu izlere yerleştirdin. Karada yeteneklisin.","e":{"moral":4}}
 ]},
 {"id":"o_d_kurek","an":"a-kurek","yer":"durak","w":4,"durak":["granada"],"tek":1,"baslik":"Çift taraflı bilet","metin":"Adacıklar arasında gezen bir kayığa son bir yolcu arıyorlar. Kürek çeken bedava. Oturan 18 $.","c":[
  {"t":"Küreğe geç","r":"Aynı palmiyenin yanından üçüncü geçişinde sağ kolunun biraz daha güçlü olduğunu anladın.","e":{"beden":0.5,"din":-9,"sosyal":9}},
  {"t":"Yolcu ol, 18 $","r":"Kıyıya uzanan ağaçtan bir yaprak omzuna düştü. Yol boyu kıpırdamadın.","e":{"para":-18,"din":9,"moral":7}},
  {"t":"Kıyıda kal","r":"Kayığın ardında kalan küçük dalgalar iskeleye sırayla vurdu. Ayaklarını suya soktun.","e":{"din":4}}
 ]},
 {"id":"o_d_bagcik","yer":"durak","w":4,"durak":["huaraz"],"tek":1,"baslik":"Çift düğüm","metin":"Bir dağcı otobüsü kaçırmak üzere. Eldivenleriyle bot bağlayamıyor. Çantasındaki tencere her denemede kafana biraz daha yaklaşıyor.","c":[
  {"t":"Diz çök, bağla","r":"Otobüs kalkarken camı açıp sana bir paket kuru meyve attı. Havada tuttun.","e":{"yemek":2,"din":-3,"moral":4}},
  {"t":"Çantasını tut, kendisi bağlasın","r":"Çantayı kaldırmak için iki kişi daha gerekti. Üçünüz de onunla aynı dağa çıkmaktan vazgeçtiniz.","e":{"sosyal":11,"beden":0.2,"din":-5}}
 ]},
 {"id":"o_d_hamur","yer":"durak","w":4,"durak":["salta"],"tek":1,"baslik":"Kenar payı","metin":"Hamur açan kadın tezgâhta sana yer açtı. İçini koymak kolay. Kenarını tek elle kıvıranlar ayrı masada oturuyor.","c":[
  {"t":"Bir tepsiyi tek başına doldur","r":"Fırından çıktıkları gibi satıldılar. Usta önlüğün cebine payını koydu.","e":{"para":38,"din":-7,"moral":6},"p":0.55,"r2":"Altı tanesi fırında açıldı. Kalan ikisi senin yol azığın oldu.","e2":{"din":-8,"yemek":2}},
  {"t":"Masalara servis yap","r":"Siparişleri tekrarlaya tekrarlaya sayıları öğrendin. Özellikle on ikiyi.","e":{"isp":2,"sosyal":6,"din":-4}},
  {"t":"Pakete koydur, 12 $","r":"Fırından çıktıkları gibi aldın. Burnuna güvenip iki sokak sonra paketi açtın.","e":{"para":-12,"yemek":4,"moral":3}}
 ]},
 {"id":"o_d_kagit","yer":"durak","w":2,"tek":1,"baslik":"Kat izi","metin":"Torpidodan eski bir yol haritası çıktı. Üzerinde kurşun kalemle çizilmiş bir rota var. Önceki sahibi bir noktayı defalarca daire içine almış.","c":[
  {"t":"Dairedeki yere git","r":"Küçük bir fırın buldun. Tezgâhtaki kadın karavanı tanıdı, sıcak ekmekleri kucağına bıraktı.","e":{"yakit":-3,"yemek":3,"sosyal":8},"p":0.6,"r2":"Bir otoparka çıktın. Yer numarası bile haritada yazıyor. Adam arabayı hep burada unutuyormuş.","e2":{"yakit":-3,"din":-3}},
  {"t":"Kendi rotanı da çiz","r":"İki kurşun kalem çizgisi bir ara üst üste geldi. Hiç tanışmadığın birine el salladın.","e":{"moral":7,"zihin":0.2}}
 ]},
 {"id":"o_d_kabin","yer":"durak","w":2,"tek":1,"baslik":"Dört kare","metin":"Eski bir fotoğraf kabininin perdesi açık. İçerideki aynaya biri kurşun kalemle bıyık çizmiş. Boyun tam tutuyor.","c":[
  {"t":"Fotoğraf çektir, 11 $","r":"İlk üçünde kıpırdamadın. Sonuncuda kendine gülüyorsun. Onu sakladın.","e":{"para":-11,"moral":8}},
  {"t":"Köpekle gir, 13 $","r":"Karelerin birinde iki burun, birinde iki kulak var. İkinizin de çıktığı tek karede bıyık köpekte.","e":{"para":-13,"bag":7,"moral":5},"s":{"kopek":1}},
  {"t":"Perdeyi kapat, biraz soluklan","r":"Sonraki müşteri gelene kadar aynadaki bıyığa dert anlattın. Sözünü kesmedi.","e":{"din":5}}
 ]},
 {"id":"o_d_cetvel","yer":"durak","w":2,"tek":1,"baslik":"Boy ölçüsü","metin":"Otoparkın girişinde bir yükseklik sınırı var. Karavanın kitapçığındaki ölçüye çatıdaki çıkıntılar dâhil mi, belli değil.","c":[
  {"t":"Görevliden metre iste","r":"Çatıyı ölçtünüz. İki santimle kurtardın. Ölçüyü artık direksiyonun yanında taşıyorsun.","e":{"din":-4,"zihin":0.4,"sosyal":6}},
  {"t":"Açık otoparka geç, 15 $","r":"Gölgede iki boş yer vardı. Birine park ettin, ötekinde bacaklarını uzattın.","e":{"para":-15,"din":9}},
  {"t":"Uzağa park et, yürü","r":"Yürürken bir ayakkabıcı, iki çeşme ve daha yakın bir açık otopark gördün.","e":{"beden":0.3,"din":-5,"moral":4}}
 ]},
 {"id":"o_d_kutu","yer":"durak","w":2,"tek":1,"baslik":"İade kutusu","metin":"Kütüphanenin önünde tekerlekli bir kutu kaldırıma takıldı. İçinde kitaplar, arkasında iki büklüm bir görevli var.","c":[
  {"t":"Kutuyu içeri kadar götür","r":"Kitapları da dizdin. Rafların arasında evinin sokağını gösteren eski bir atlas buldun.","e":{"din":-5,"moral":8,"zihin":0.2}},
  {"t":"Önünü kaldırıp tekerleği kurtar","r":"Görevli boşalan banka oturdu. Yanını eliyle iki kere tıklattı. Biraz da sen oturdun.","e":{"sosyal":7,"din":4}}
 ]},
 {"id":"o_g_mavikopuk","an":"a-mavikopuk","yer":"gece","w":4,"risk":1,"tek":1,"biyom":["kiyitropik","kiyicol","kiyi"],"baslik":"Mavi köpük","metin":"Perdenin arasından kıyıyı görüyorsun. Her dalga kırılırken karanlıkta ince bir mavi çizgi yanıp sönüyor.","c":[
  {"t":"Battaniyeyi kıyıya götür","r":"Şafak sökene kadar deniz ışıldadı. Yatağında bu gece de kum var.","e":{"din":-13,"moral":11}},
  {"t":"Yastığı pencereye taşı","r":"Dalgaları saydın. Üçten sonrasını sabah tahmin ettin.","e":{"din":-2,"moral":3}},
  {"t":"Kısa bir video çekip paylaş","r":"Karanlığın içinden mavi bir dalga geldi. Herkes görüntüyü başa sarıyor.","e":{"din":-7,"takip":125},"p":0.55,"r2":"Görüntü kapkara. Kendi sesin gayet net. “Şimdi, şimdi, şimdi.”","e2":{"din":-7,"moral":-2}}
 ]},
 {"id":"o_g_golge","an":"a-kurbaga","yer":"gece","w":3,"risk":1,"tek":1,"biyom":["tropik","balmumu"],"baslik":"Perdedeki dev","metin":"Dışarıdaki lamba, cama yapışmış bir kurbağanın gölgesini perdeye düşürmüş. Senin kadar büyük. Aranızda bir de sinek var.","c":[
  {"t":"Avın sonunu bekle","r":"Perdede bir dil açılıp kapandı. Film bitti. Başrol biraz daha oturdu.","e":{"din":-8,"moral":8}},
  {"t":"Cama havlu as","r":"Oda karardı. Havluyu aradığın o beş dakikayı uykundan düştün.","e":{"din":-3}}
 ]},
 {"id":"o_g_kragi","yer":"gece","w":3,"risk":1,"biyom":["and","dag","tundra"],"baslik":"Camın iç yüzü","metin":"Yastığa yaslanınca saçının ucu cama değdi. Buz gibi. Camın içindeki buğu, ince derecikler hâlinde yatağa iniyor.","c":[
  {"t":"Havluyla kurula, yatağı kaydır","r":"Yatakla duvar arasına iki karış mesafe koydun. Koridoru da bu vesileyle kaldırdın.","e":{"din":-9,"moral":3}},
  {"t":"Ayak ucuna kıvrıl","r":"Kuru tarafta biraz daha uyudun. Sabah ilk iş yorganı asacaksın.","e":{"din":-4,"moral":-3}}
 ]},
 {"id":"o_g_firin","yer":"gece","w":4,"risk":1,"tek":1,"biyom":["metropol","kolonyal"],"baslik":"İlk tepsi","metin":"Daha hava karanlık. Köşedeki fırının kepengi yarıya kadar açıldı. Ekmek kokusu içeri girdi, uyku çıktı.","c":[
  {"t":"Sıcak ekmek al","r":"Birini kahvaltıya ayırdın. Öbüründen geriye, yastığa batan küçük bir kabuk kaldı.","e":{"para":-5,"yemek":2,"moral":5,"din":-6}},
  {"t":"Kasaları taşımayı teklif et","r":"Kamyon boşalınca fırıncı önlüğünü silkeledi. Yevmiyeyi unlu bir zarfa koydu.","e":{"para":26,"sosyal":6,"din":-14},"p":0.65,"r2":"Kasalar boşmuş. Yine de fırıncıyla çay içtin. O işe başladı, sen esnemeye.","e2":{"sosyal":5,"din":-8}},
  {"t":"Pencereyi kapat","r":"Son bir nefes aldın. Rüyanda evin altına bir fırın açılmış.","e":{"din":-3}}
 ]},
 {"id":"o_g_bilye","yer":"gece","w":2,"risk":1,"tek":1,"baslik":"Gece maçı","metin":"Yatakta her döndüğünde bir şey yuvarlanıp dolabın ayağına çarpıyor. Öbür kalede buzdolabı var.","c":[
  {"t":"Lambayı açıp ara","r":"Bir ceviz. Çekmeceyi çıkarınca arkasından bozuk para da döküldü. Maç hasılatı.","e":{"din":-8,"aku":-35,"para":6}},
  {"t":"Dolabın altına çorap tıka","r":"Ses kesildi. Tek ayağın biraz üşüdü ama uyudun.","e":{"din":-3,"moral":-1}}
 ]},
 {"id":"o_g_uzakmasa","yer":"gece","w":3,"risk":1,"tek":1,"baslik":"Boş sandalye","metin":"İstanbul’dan görüntülü arama. Sofrayı kurmuşlar. Telefonu senin eski yerine, ters çevrilmiş bir bardağa dayadılar.","c":[
  {"t":"Çay koy, sofraya katıl","r":"Bir ara ekmeği senden istediler. Elin gerçekten masanın öbür ucuna gitti.","e":{"din":-12,"su":-1,"sosyal":18,"moral":6},"s":{"su":1}},
  {"t":"Herkese tek tek iyi geceler de","r":"Her vedada bir başkası telefonu eline aldı. Kapatınca yastık hâlâ sıcaktı.","e":{"din":-3,"sosyal":5}},
  {"t":"Köpeği kameraya çağır","r":"Adını altı ayrı ağızdan duyunca başını altı kere eğdi. Bütün sorular ona geldi.","e":{"din":-6,"bag":7,"moral":4},"s":{"kopek":1}}
 ]},
 {"id":"o_g_pompa","yer":"gece","w":2,"risk":1,"baslik":"Boş yere mesai","metin":"Pompa uyandırdı. Lavabonun altını yokladın. Bir bağlantı gevşemiş, leğen ağır ağır doluyor.","c":[
  {"t":"Işığı açıp bağlantıyı sık","r":"Kaçak durdu. Leğeni boşaltırken son damlayı kolunun içinden dirseğine kadar izledin.","e":{"din":-11,"aku":-45,"su":-2,"pompa":4}},
  {"t":"Pompayı kapat, sabaha bırak","r":"Sabah leğeni unuttun. Çorapların mutfağa senden önce girdi.","e":{"din":-4,"su":-4,"moral":-3}}
 ]},
];
