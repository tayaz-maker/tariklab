import { hm } from "../../../../core/time.ts";
import type { Hikaye } from "../../hikaye.ts";

export const HIKAYELER: Hikaye[] = [
  {
    kim: "stm.marta", ad: "Bir kare fazla", nerede: "Gündüz, avluda komşularının fotoğraflarını çeken Marta’yla konuş.",
    sonlar: {
      ayna: "Marta’nın aynadaki omzunun üstünde objektif, objektifin içinde yine Marta var. Kapıya gelenlerin çoğu artık önce fotoğrafçının adını soruyor.",
      sira: "O akşam avluda herkes bir kere tabureye, bir kere makinenin başına geçti. Marta kendine en son çekilen, gözünün biri kapalı kareyi seçti.",
      ev: "Marta albümün ilk boş yerine ikinizin fotoğrafını koydu. Üstüne tarih düşeceğine bir not yazdı. “Bugün de buradaydım.”",
    },
    sahneler: [
      { id: "stm.tabure", ac: "Beyaz tabure satılık mı?",
        anlat: "“Herkes otururken bir karış öne çekiyor. Akşam bakmışım, ben duvara yapışmışım.” Marta ayağının ucuyla tabureyi geriye itti. “Rynek’te fotoğrafını çekmediğim bir ben kaldım.”",
        yollar: [
          { id: "otur", soz: "Geç otur. Deklanşör hangisi?", olur: "Marta tabureyi bir karış öne çekti. İkiniz de gülmekten çekemediniz.", etki: { bag: 9, iz: "tabure" }, sonra: "stm.cerceve", gun: 1 },
          { id: "ayna", soz: "Aynaya baksana, iyi çıkmışsın.", zar: ["zihin", 4], olur: "Aynayı yana çevirdin. Kapıdaki ışık yüzüne vurdu. “Bunu bir daha yapabilir misin?”", etki: { bag: 10, iz: "isik" }, olmaz: "Karede yalnız bir çift el var. “En çok çalışan yerim bunlar zaten.”", olmazEtki: { bag: 6, iz: "el" }, sonra: "stm.cerceve", gun: 1 },
        ] },
      { id: "stm.cerceve", ac: "Pencerenin ortasını niye boş bıraktın?",
        anlat: "“Bir fotoğraf asacağım. Poz vermeyi hiç beceremem. Çenemi bir parmak kaldırayım derken burnum tavana değiyor.” Marta ilk defa makineyi sana doğru çevirmedi.",
        ek: { tabure: "Taburenin ayaklarını yere tebeşirle işaretlemiş.", isik: "Ayna dün bıraktığın açıda.", el: "İki elinin baskısını pervaza iliştirmiş." },
        yollar: [
          { id: "degis", soz: "Avludakiler çeksin. Sen onlara öğret.", olur: "“Konuya en uzak kişi kim?” Karşıdan bir el kalktı. “Benim yakın gözlüğüm de yok.”", etki: { bag: 10, iz: "avlu" }, sonra: "stm.baski", gun: 1 },
          { id: "kur", soz: "Makineyi kur. Yanına ben de oturayım.", olur: "İlk denemede yetişemedin. İkincide Marta senin dizinden destek alıp tabureyi çekti.", etki: { bag: 8, iz: "iki" }, sonra: "stm.baski", gun: 1 },
        ] },
      { id: "stm.baski", ac: "Hangisini bastırıyorsun?",
        anlat: "“Yüzüme ne oldu anlamadım. Niye müşterinin arkasında durunca kendime daha çok benziyorum?” Marta makineyi göğsüne yasladı. Yan taraftaki ayna tam sizi görüyor.",
        ek: { avlu: "Kapıdaki komşu, makineyi boynuna nasıl asacağını soruyor.", iki: "Ekranda iki omuz, bir tabure var." },
        yollar: [
          { id: "is", soz: "Öylece kal. Aynadan çekelim.", olur: "Marta camı koluyla sildi. Yüzünde minicik bir leke kaldı, düzelttirmedi.", etki: { bag: 12, itibar: 3 }, son: "ayna" },
          { id: "toplu", varsa: "avlu", soz: "Çekmek isteyen sıraya girsin.", olur: "Marta gitti, sıranın en arkasına geçti. “Ben de birinizi çekerim.”", etki: { bag: 15, moral: 6 }, son: "sira" },
          { id: "alb", soz: "Seninle bir tane de kendimize çekelim.", olur: "“Beyaz fon istemem.” Avluda oturduğunuz basamağın arkasından sarmaşıklar sarktı.", etki: { bag: 13, moral: 4 }, son: "ev" },
        ] },
    ],
  },
  {
    kim: "stm.selin", ad: "Saray hangi tarafta?", nerede: "Varşova’ya yeni taşınan mimar Selin’le gündüz konuş.",
    sonlar: {
      mahalle: "Selin bir avludan öbürüne geçmenin üç yolunu buldu. Çizdiği küçük plan her yeni kiracının eline geçiyor. En altta tek kelimelik bir sözlük var. Brama, kapı.",
      telefon: "Evdekiler artık telefonda Selin’e ne yediğini sormuyor. “Balkonun altındaki adam çiçekleri bugün de içeri aldı mı?” diye soruyorlar. Selin her akşam kontrol ediyor.",
      meslek: "Selin’in çantasından ilk kez kendi binasından başka bir binanın planı çıktı. Ofisin merdivenlerini iki defa saymış. İkinci seferinde heyecanı biraz geçmiş.",
    },
    sahneler: [
      { id: "stm.kuzey", ac: "Haritayı niye dört kere çevirdin?",
        anlat: "Selin katlanmış bir kâğıdı dizine yaydı. “İzmir’den çıkarken ev sahibi yazdı, sarayı arkana al, soldan ikinci sokak. Garın orada bir saray var ya, ben o soldan ikinci sokağı üç kere yürüdüm. Meğer buradaki kırmızı saraymış.”",
        yollar: [
          { id: "iz", soz: "İlk gününü baştan yürüyelim.", olur: "Kraliyet Sarayı’nın önünden geçip Świętojańska’da çiçekçinin yanında durdunuz. “Tam şurada ikinci bavulun tekeri koptu.”", etki: { bag: 9, iz: "cicek" }, sonra: "stm.kroki", gun: 1 },
          { id: "ciz", soz: "Mimarsın. Camından gördüğünü çizsene.", zar: ["zihin", 4], olur: "Çatının kıvrımını tanıdın. Aynı avluyu siz iki ayrı sokaktan görüyorsunuz.", etki: { bag: 11, iz: "cati" }, olmaz: "İlk çizdiğini ters tuttun. Selin kalemi elinden aldı. “Tamam, kuzey oku da koyacağım.”", olmazEtki: { bag: 6, iz: "ok" }, sonra: "stm.kroki", gun: 1 },
        ] },
      { id: "stm.kroki", ac: "Evin yerini işaretledin mi?",
        anlat: "“Evi buldum. Şimdi de anneme nasıl göstereyim diye düşünüyorum. Varşova deyince televizyonda gördüğü bir kuleyi tarif ediyor.” Selin iki balkon çizmiş. Birinde saksılarla uğraşan bir adam var.",
        ek: { cicek: "“Bavuldan tanıdı beni.”", cati: "Çatının eğimi bile kâğıda geçmiş.", ok: "Kuzey oku ev kadar." },
        yollar: [
          { id: "ev", soz: "Bir akşam görüntülü gezdir.", olur: "“Annem karşı komşuyu da görmek ister.” Çiçekçiye sormaya gitti.", etki: { bag: 9, iz: "balkon" }, sonra: "stm.avluplani", gun: 1 },
          { id: "buro", soz: "Şu çizimlerini iş görüşmesine de götür.", olur: "“Dosyada hep bitmiş binalar var. Araya şu yamuk balkonları mı koysam?” İki yeni sayfa açtı.", etki: { bag: 10, iz: "cizim" }, sonra: "stm.avluplani", gun: 1 },
        ] },
      { id: "stm.avluplani", ac: "Bu defa kim yol sordu?",
        anlat: "“Yukarıya yeni taşınanlar. Türkçe sorsalar iki saniyede anlatırım. Lehçe bir tek brama’yı biliyorum. Kapı. Onu da zaten bulmuşlar.” Selin çizimini dört kopya çıkarmış.",
        ek: { balkon: "“Annem daha geniş bir balkon çizmemi istedi.”", cizim: "“Görüşmeyi yarına verdiler. Bu da ofisin adresi.”" },
        yollar: [
          { id: "cogalt", soz: "Birini girişe asalım.", olur: "“Sarayın hangi tarafındasınız diye arayan olursa?” Kâğıdın kenarına bir sütun çizip sarayı kırmızıya boyadı.", etki: { bag: 13, itibar: 4 }, son: "mahalle" },
          { id: "anne", soz: "İlk kopyayı annene yolla.", olur: "Çizimin üstüne tarih atıp fotoğrafını çekti. Daha telefonu indirmeden cevap geldi.", etki: { bag: 12, moral: 5 }, son: "telefon" },
          { id: "is", varsa: "cizim", soz: "Birini yarın yanına al. Birlikte adresi bulalım.", olur: "“Dzień dobry. Günaydın. Gerisini de yolda prova ederiz.”", etki: { bag: 15, moral: 5 }, son: "meslek" },
        ] },
    ],
  },
  {
    kim: "stm.bogna", ad: "Sağa bakan kadın", nerede: "Rynek’te sabah ondan akşam altıya kadar portre yapan Bogna’ya git.",
    sonlar: {
      perde: "İpin ucuna iki taburelik bir çizim daha asıldı. Biri sağa, biri sola bakıyor. Meydanı beraber seyrederken öyle oturuyorlar.",
      kalsin: "Resmin köşesinde hâlâ satıldı yazıyor. Bogna tezgâhı toplarken önce onu indiriyor, sabah ilk onu asıyor.",
      cift: "Meydanda iki ressam var şimdi. Biri parasını alıyor, öteki öğleden sonra gelirken ikisine birer çörek getiriyor.",
    },
    sahneler: [
      { id: "stm.profil", ac: "Satıldıysa niye hâlâ burada?",
        anlat: "“Hanım parasını peşin ödedi. Bir baktım, karşı köşeye el sallıyor. On dakika sonra kalktı gitti.” Bogna resmin sağını gösterdi. “Buraya da birini sığdır, demişti. İki hafta oldu.”",
        yollar: [
          { id: "sor", soz: "Karşıdaki masalara soralım.", zar: ["karizma", 4], olur: "Garson kadını tanıdı. “Her gün burada çizer. Siz bir de şu peçeteye bakın.”", etki: { iz: "pecete", bag: 9 }, olmaz: "“Sağa bakan mı? Buradan bakınca sola bakıyor.” Boş döndün.", olmazEtki: { bag: 5 }, sonra: "stm.ikincisi", gun: 1 },
          { id: "bak", soz: "Çizdiğin yerden bakayım.", olur: "Syrenka’nın kalkanıyla şemsiyenin ucu arasından tek bir masa görünüyor.", etki: { iz: "masa", bag: 7 }, sonra: "stm.ikincisi", gun: 1 },
        ] },
      { id: "stm.ikincisi", ac: "Kimi görmüş o tarafta?",
        anlat: "Bogna masadan bir zarf almış. İçinde kendi resmi var. Gözler kısık, saçında bir kalem. “Öteki yarıya beni istiyormuş. Bir daha gelirsen ders veririm, diye de not bırakmış.”",
        ek: { pecete: "Peçetede de o kalem, hem de aynı diş izleriyle.", masa: "“O masadan yüzümün tamamı görünür mü sence?”" },
        yollar: [
          { id: "otur", soz: "Sen de ona bir ders verirsin.", olur: "“Saç gölgesi için ne kullandığını bir öğreneyim hele.” Bogna kâğıtlarını ikiye pay etti.", etki: { bag: 9, iz: "ders" }, sonra: "stm.karakalem", gun: 1 },
          { id: "siparis", soz: "Müşteri ne istediyse çizmiş zaten.", olur: "“Şuraya otursun da söylesin onu.” Boş tabureye bir minder koydu.", etki: { bag: 7 }, sonra: "stm.karakalem", gun: 1 },
        ] },
      { id: "stm.karakalem", ac: "Geldi mi?",
        anlat: "“Sabahtan beri buradayım.” Sesi arkandan geldi. Bogna’yla yan yana oturmuşlar. Birbirlerinin resmini beğeniyorlar. Kendilerininkine ikisi de bakamıyor.",
        yollar: [
          { id: "as", soz: "İki resmi sırt sırta asalım.", olur: "Kadın incecik bir ip buldu. Rüzgâr döndükçe sırayla meydana bakıyorlar.", etki: { moral: 4, bag: 11 }, son: "perde" },
          { id: "hediye", soz: "Değiş tokuş edin. Birer de imza.", olur: "Müşteri kendi çizdiğini Bogna’ya uzattı. “Buna da satıldı yazalım mı?”", etki: { bag: 12, maneviyat: 3 }, son: "kalsin" },
          { id: "ders", varsa: "ders", soz: "Ders ne zaman? Ben model olurum.", olur: "İki kalem birden kalktı. “Şimdi. Başını azıcık sağa çevir.”", etki: { bag: 14, itibar: 2 }, son: "cift" },
        ] },
    ],
  },
  {
    kim: "stm.zenek", ad: "Sekiz basamak", nerede: "Zenek her gün öğleden sonra ikiden akşam dokuza kadar akordeon çalar.",
    sonlar: {
      nehir: "Güneş çekilince Kamienne Schodki’den iki kişi iniyor. Bulvarda her akşam başka bir çift ayak onlara katılıyor.",
      ev: "Zenek artık son parçayı çalarken yukarı bakıyor. Perde bir kere kıpırdadı mı toparlanıp eve gidiyor.",
      solo: "Kadın dansa tek başına yazıldı. Zenek meydanda onun öğrettiği dönüşü yapınca körüğün iki ucu da açılıyor.",
    },
    sahneler: [
      { id: "stm.adim", ac: "Her parçanın ortasında niye duruyorsun?",
        anlat: "Zenek körüğü kapattı. “Şimdi dinle.” Kamienne Schodki’den sekiz topuk sesi geldi. Sonra çıt yok. “Bir aydır böyle. Ben durunca bir sekiz daha gidip susuyor.”",
        yollar: [
          { id: "vur", soz: "Ayağımla cevap vereyim.", zar: ["irade", 4], olur: "Sekizinci vuruşun üstüne biri güldü. Basamakta kırmızı bir ayakkabı göründü.", etki: { iz: "ritim", bag: 10 }, olmaz: "Sen yedide kaldın. Bir ses “Osiem! Sekiz olacak!” diye seslendi.", olmazEtki: { bag: 7 }, sonra: "stm.topuk", gun: 1 },
          { id: "tamam", soz: "Bugün sonuna kadar çal.", olur: "Bittiğinde aşağıdan tek kişilik bir alkış geldi. Zenek eğildi.", etki: { bag: 8, iz: "alkis" }, sonra: "stm.topuk", gun: 1 },
        ] },
      { id: "stm.topuk", ac: "Buldun mu dansçını?",
        anlat: "“Evet. Burada oturuyor. Eşiyle Vistül kıyısında dans ederlermiş. Adamın dizleri artık merdivene gelmiyormuş.” Zenek cebinden bir kâğıt çıkardı. “Bana adımları çizdi.”",
        ek: { ritim: "Son sekizi senin ayaklarına ayırmış.", alkis: "Son satırın yanına iki el çizmiş." },
        yollar: [
          { id: "asagi", soz: "Birlikte bulvara inelim.", olur: "“Akordeonu ben taşırım. Sen şu kâğıdı düz tut.” Yokuşta adımları denediniz.", etki: { bag: 8, enerji: -3, iz: "kiyi" }, sonra: "stm.pencere", gun: 1 },
          { id: "yukari", soz: "O da bize dans etmeyi göstersin.", olur: "“Önce ayaklarınıza bakmayı bırakacaksınız.” Zenek başını kaldırınca senin ayağına bastı.", etki: { bag: 10, moral: 3 }, sonra: "stm.pencere", gun: 1 },
        ] },
      { id: "stm.pencere", ac: "Eşinin penceresi hangisi?", saat: [hm(17), hm(21)], bekle: "Zenek’i beşten sonra dinlemeye git.",
        anlat: "Perde aralandı. Penceredeki adam eliyle tempo tutuyor. Kadın bir yukarı baktı, bir aşağı. “Dansa gideyim diyorum. Tek başıma gitsem olur mu?”",
        yollar: [
          { id: "pist", soz: "Olur. Dönüşü bir de bize göster.", olur: "Eşi de eliyle dön işareti yaptı. Zenek bu kez senin ayağını ıskaladı.", etki: { bag: 12, moral: 5 }, son: "solo" },
          { id: "pencere", soz: "İstersen bu akşam burada başlayalım.", olur: "Pencere ardına kadar açıldı. Adam iki elinin parmaklarıyla pervazda dans etti.", etki: { bag: 10, maneviyat: 5 }, son: "ev" },
          { id: "yuru", varsa: "kiyi", soz: "Biz aşağıdayız. İstersen gel.", olur: "Son basamakta arkandan bir çift topuk sesi geldi. Bu defa saymadın.", etki: { bag: 14, moral: 4 }, son: "nehir" },
        ] },
    ],
  },
  {
    kim: "stm.tosia", ad: "Bir pencere eksik", nerede: "Pazar dışında dokuzla altı arasında Tarçın Kutusu’nda Tosia’yı bul.",
    sonlar: {
      sokak: "Vitrinde bir sıra küçük ev var. Pencerelerin biri açıksa o gün o evden biri aşağı inip kahveye bekliyor.",
      pazar: "Aralıkta Noel pazarına yeni bir kalıp geldi. Adı Arka Cephe. İlk tepsiyi sokağın ön yüzünde oturanlar aldı.",
      ev: "Son kurabiyeyi Tosia ikiye böldü. Yarısını annesi aldı. Diğer yarısı artık ikisi de orada yaşamayan iki komşunun çayına gitti.",
    },
    sahneler: [
      { id: "stm.kalip", ac: "Şu kırık evlerden bir tane kaldı mı?",
        anlat: "“Kırık mı? Bak, bizim avlu.” Tosia zencefilli kurabiyeyi çevirdi. “Aralıkta Barbakan’ın dibinde hep süslü cepheyi satarız. Anneme arkasını yaptım. Bizim pencereyi bulamadı.”",
        yollar: [
          { id: "say", soz: "Kapıdan başlayıp birlikte sayalım.", zar: ["zihin", 4], olur: "Kiler penceresinden sonra bir boşluk var. “Annem oraya çamaşır asardı.”", etki: { iz: "ip", bag: 9 }, olmaz: "Kendi pencereni de saydın. Tosia eline bir kurabiye daha tutuşturdu. “Bir de bundan bak.”", olmazEtki: { bag: 6 }, sonra: "stm.sir", gun: 1 },
          { id: "sor", soz: "Annene çizdirsen?", olur: "Akşam bir peçeteye çizmiş. İki pencere arasında şekerle gösteremeyecek kadar ince bir çizgi var.", etki: { iz: "cizgi", bag: 8 }, sonra: "stm.sir", gun: 1 },
        ] },
      { id: "stm.sir", ac: "Pencerede ne eksikmiş?",
        anlat: "“Karşıdan bize uzanan ip. Komşu bir mandal takardı, kahve hazır demek. İki takarsa fincanını da getir.” Tosia elini önlüğüne sildi. “İki mandalı nasıl sığdıracağım?”",
        ek: { ip: "“Senin saydığın yer, bak.”", cizgi: "Peçeteyi tezgâhın camına yapıştırmış." },
        yollar: [
          { id: "iki", soz: "İki ev yap, arasına ip çek.", olur: "İki kurabiyeyi kutunun ayrı uçlarına yasladı. “Ortaya da kahve sığar.”", etki: { bag: 10, iz: "kutu" }, sonra: "stm.mandal", gun: 2 },
          { id: "sus", soz: "İki parça badem koysak?", olur: "Tosia iki badem kırığı yerleştirdi. “Elini çek, düşüyor.” Nefesini tuttun.", etki: { bag: 8, moral: 2 }, sonra: "stm.mandal", gun: 2 },
        ] },
      { id: "stm.mandal", ac: "Annen bu kez buldu mu?",
        anlat: "“Bir fincanla geldi.” Tosia gülümsedi. “Eski komşu da gelmiş. Bunu nereden alırız diye altı kişi sordu. Annem de bir tek bana sandıydım, diyor.”",
        yollar: [
          { id: "bir", soz: "Bu annende kalsın. Çayı ben koyayım.", olur: "Küçük tabaklar çıktı. İki mandal önce paylaşıldı.", etki: { bag: 11, moral: 4 }, son: "ev" },
          { id: "diger", soz: "Pazara öbür evlerin arkasını yap.", olur: "Tosia kutudan temiz bir kâğıt çıkardı. “Birinci soru, mutfağınız nereye bakıyor?”", etki: { bag: 12, itibar: 2 }, son: "pazar" },
          { id: "komsu", varsa: "kutu", soz: "Kutuları yan yana koyup sokağı kuralım.", olur: "İlk evi annesi yerleştirdi. “Kahveyi ben yaparım. Fincan çok artık.”", etki: { bag: 14, maneviyat: 4 }, son: "sokak" },
        ] },
    ],
  },
  {
    kim: "stm.wincenty", ad: "Dönüş boş", nerede: "Gündüz emekli faytoncu Pan Wincenty’ye eski güzergâhını sor.",
    sonlar: {
      tek: "Wincenty evine dönerken artık her köşede bir kere duruyor. Bir köşeyi sana ayırmış. Oradan geçince kimseyle konuşmuyor.",
      defter: "Yeni faytoncu deftere akşam dönerken gördüklerini yazıyor. En son satırda bir adam var. Şapkasını uzaktan çıkarmış, bekliyor.",
      gezi: "Her hafta bir akşam mahalleli yürüyüşe çıkıyor. Wincenty onları en son kendi kapısına getiriyor. “İnecek var mı?”",
    },
    sahneler: [
      { id: "stm.donus", ac: "Defterde niye her akşam aynı satır var?",
        anlat: "“Dönüş boş. Arabayı yerine çekerken kimseyi almazdım.” Wincenty defteri kapattı. “Şimdi evde oturup o yolu gözümde canlandırıyorum. Bir yerinde sola dönemiyorum.”",
        yollar: [
          { id: "tur", soz: "Bu akşam yürüyerek dönelim.", olur: "“Yürüyerek mi? Olur. Faytonun üstünden görmediğim neler varmış, bakarız.”", etki: { bag: 8, iz: "yuru" }, sonra: "stm.kosebasi", gun: 1 },
          { id: "tarif", soz: "Sen söyle, ben yolu çizeyim.", zar: ["zihin", 4], olur: "Barbakan’a kadar her taşı tarif etti. Kâğıdın ortasında bir küçük daire kaldı.", etki: { bag: 10, iz: "daire" }, olmaz: "Sokağı üçüncü defa çizdiğini fark edince kalemi bıraktın. “Orada takılıyorum işte.”", olmazEtki: { bag: 6 }, sonra: "stm.kosebasi", gun: 1 },
        ] },
      { id: "stm.kosebasi", ac: "Şu köşede duruyor muydun?",
        anlat: "“At dururdu. Üst katta bir hanım vardı. Benim karım. Camı açar, daha kaç turun var diye sorardı.” Wincenty şapkasını çıkardı. “Onu kaybedeli üç sene oldu. O camı geçmeye elim varmıyor.”",
        ek: { yuru: "Yaya kaldırımından pencerenin içi görünmüyor.", daire: "Kâğıttaki küçük daireye şapkasının ucu değdi." },
        yollar: [
          { id: "bekle", soz: "İstersen biraz duralım.", olur: "Bir süre yan yana durdunuz. “Ona da bir tane derdim. Üç de olsa.”", etki: { bag: 12, maneviyat: 3 }, sonra: "stm.sontur", gun: 1 },
          { id: "yaz", soz: "O satırı birlikte dolduralım mı?", olur: "Defteri açtı. Dönüş boş yazısının yanına küçük harflerle ekledi. “Evde bekleyen var.”", etki: { bag: 10, iz: "not" }, sonra: "stm.sontur", gun: 1 },
        ] },
      { id: "stm.sontur", ac: "Bugün sola dönebildin mi?",
        anlat: "“Döndüm. Dün akşamki kadar uzun değilmiş o yol.” Wincenty yanından geçen faytoncuya el etti. “Bana eski sokakları anlatır mısın, diyor. Nereden başlayayım?”",
        yollar: [
          { id: "kendin", soz: "Bugün yol senin olsun.", olur: "“Bir daha isterse kendi turunu anlatır bana.” Şapkasını takıp ağır ağır yürüdü.", etki: { bag: 10, maneviyat: 5 }, son: "tek" },
          { id: "durak", soz: "Hep beraber yürüyelim. Sen önden git.", olur: "İlk köşede durdu. “Bir tur dedik. Bak, sen çarşıya da sokma bizi.”", etki: { bag: 13, moral: 4 }, son: "gezi" },
          { id: "miras", varsa: "not", soz: "Defteri göster. Kendi yolunu da yazsın.", olur: "“Dönüş boş, diye kestirip atmasın o da.” Wincenty ilk boş sayfanın ucunu kıvırdı.", etki: { bag: 14, itibar: 2 }, son: "defter" },
        ] },
    ],
  },
];
