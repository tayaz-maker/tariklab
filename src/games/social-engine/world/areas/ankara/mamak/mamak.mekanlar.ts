import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "mam.lokma", tur: "ziyaret", ad: "Hüseyin Gazi Cemevi", x: 113.5, y: 9.5, yer: "mam.dag", gunler: 8, saat: [hm(19), hm(22)],
    karsila: [
      "Perşembe akşamı. Yokuşu beraber çıktığın iki kişi kapıda seni bekledi. “Gel can, beraber girelim.”",
      "Kapının önünde birbirine sarılanlar var. İçlerinden biri elindeki tepsiyi sana uzatıp seni de kucakladı.",
    ],
    isler: [
      { id: "semah", ad: "Cemde semahı izle", dk: 45, saat: [hm(19), hm(20, 30)], etki: "v4 m4",
        olur: ["Yanında açtıkları yere oturdun. Semah dönen canları sessizce izledin. Bağlamanın sesi bir süre daha kulağında kaldı.", "Deyişi yanındaki can da usulca söylüyordu. Semah bitinceye kadar ellerin dizlerinde, öylece dinledin."] },
      { id: "pay", ad: "Lokmayı paylaş", dk: 25, saat: [hm(20, 30), hm(22)], etki: "v3 m3 t15",
        olur: ["Lokma duasından sonra ekmeği böldünüz. İlk defa aynı sofraya oturduğun bir canla aynı kaptan yedin.", "Sana uzatılan lokmadan yanındakine de verdin. Evvelce kapıda selamlaştığın insanlarla şimdi diz dizesin."] },
      { id: "sofra", ad: "Sofraları kaldırmaya yardım et", dk: 15, saat: [hm(21), hm(22)], enerji: 3, etki: "m3 v2",
        olur: ["Biri tasları topladı, sen bezleri katladın. “Eline sağlık can,” deyip omzuna dokundu.", "Mutfağa son tepsiyi götürürken dışarıda bekleyenleri gördün. Yokuşu yine hep birlikte ineceksiniz."] },
    ],
  },
  {
    id: "mam.tezene", tur: "turkuevi", ad: "Üç Burgu Türkü Evi", x: 9.5, y: 9.5, yer: "mam.mektep", saat: [hm(18), hm(0, 30)],
    karsila: [
      "Musiki Muallim Mektebi’nin yan sokağında bir bodrum katı. Camın hizasından ayakkabılar geçiyor, bazısı durup dinliyor.",
      "Çayı getiren elinde bir de tezene tutuyor. “Senin mi? Minderin arasından çıktı.”",
    ],
    isler: [
      { id: "sira", ad: "Elden ele gezen sazı al", dk: 30, enerji: 5, zar: ["zihin", 5], etki: "m7 zi2 i2", olmazEtki: "m1 zi1",
        olur: ["Başladığın havayı biri ikinci vuruşta tanıdı. Sonra sesler çoğaldı, sonunu getiremem diye ettiğin telaşa güldün.", "Sazı yanındakine uzattın. Adam sapından tutup geri çevirdi. “Hele şu arayı bir daha geç de öğreneyim.”"],
        olmaz: ["Aradığın perdeyi bulana kadar sıra yanındakine geçti. Sazı ikinizin dizine birden yatırdı. “Gel, şuradan.”"] },
      { id: "pencere", ad: "Ece’yle cam dibine otur", dk: 35, tl: 5, saat: [hm(20, 30), hm(0)], biri: "mam.ece", etki: "m5 b4",
        olur: ["Dışarıda bir çift kundura usul tutuyor. Ece pencereyi araladı. “Abi, ineceksen yer var.”", "Ece gitarını kılıfından çıkarmadı. “İstasyonda hep ben çalıyorum ya. Ne güzelmiş oturup da sonunu dinlemek.”"] },
      { id: "dem", ad: "Çayları tazele", dk: 15, tl: 6, etki: "t4 m3 i1",
        olur: ["Tepside tek boş bardak kaldı. Sazı çalanın iki eli de dolu. Bir yudum alsın diye herkes sustu.", "Şekeri kime uzatsan başını salladı. En sondaki teyze ikisini de cebine koydu. “Yokuş uzun.”"] },
    ],
    dedikodu: ["Dün {ad} Üç Burgu’daymış. Mektebin önünden geçenler basamağa oturup sonuna kadar dinlemiş.", "{ad} için türkü evinde bir minder saklıyorlarmış. Ön sırada, kaloriferin dibinde."],
  },
  {
    id: "mam.mac", tur: "halisaha", ad: "İki Direk Halı Sahası", x: 67.5, y: 25.5, yer: "fileler", saat: [hm(10), hm(0)],
    karsila: [
      "Telin arkasından “Bir eksik var!” diye bağırdılar. Omzunun üstünden baktın. “Sana diyoruz, sana!”",
      "İki takım da aynı renkte gelmiş. Biri çantasından usulca bir deste turuncu yelek çıkardı.",
    ],
    isler: [
      { id: "yedek", ad: "Eksik takıma gir", dk: 60, tl: 10, enerji: 18, acik: true, zar: ["beden", 5], etki: "m8 be3 i2", olmazEtki: "m1 be2",
        olur: ["İlk pası aldığında sana “Arkadaş!” diyorlardı. Son dakika kornerinde tellerin dışından bile adını bağırdılar.", "Ceza alanına girdin. Herkes kaleye bakarken topu yana yuvarladın. Golü atan önce seni havaya kaldırdı."],
        olmaz: ["Bütün maç bir ileri bir geri koştun. Soyunma odasında biri topu uzattı. “Al, sen de değ.”", "Çok güzel vurdun. Kendi kalecin hâlâ o açıdan nasıl vurduğuna şaşıyor."] },
      { id: "camci", ad: "Vahdet’e penaltı at", dk: 20, enerji: 7, saat: [hm(18, 30), hm(22)], acik: true, biri: "mam.vahdet", zar: ["beden", 4], etki: "m5 b3 be2", olmazEtki: "b2 be1",
        olur: ["Top ağın köşesini buldu. Vahdet Usta arkadaki pencereye dönüp baktı. “Bu fileyi kim akıl ettiyse sağ olsun.”", "Camcı sağa yattı, sen sola bıraktın. “Bir daha,” dedi. Bu sefer de aynı köşeye attın."],
        olmaz: ["Vahdet topu havada tuttu. İki eliyle dikkatlice yere koydu. “Cam taşır gibi,” dedi."] },
      { id: "spiker", ad: "İhsan’la maçı anlat", dk: 25, saat: [hm(18, 30), hm(23)], biri: "mam.ihsan", acik: true, etki: "m4 b3 ka1",
        olur: ["İhsan dedesini aradı. Telefonu sana tutunca topun kimde olduğunu söyledin. “Onun babası da solda oynardı,” dedi.", "Maça öyle kaptırdınız ki bir ara ikiniz de sustunuz. Teldekiler dönüp “Sonra ne oldu?” diye sordu."] },
    ],
    dedikodu: ["İki Direk’te {ad} için haftaya da yer ayırmışlar. Bir çift de fazladan tekmelik bulmuşlar.", "Serçe Cam’ın önünde {ad} dün sahada mıydı diye soranlar var. Vahdet Usta eliyle kalenin köşesini göstermiş."],
  },
  {
    id: "mam.tandir", tur: "lezzet", ad: "Yamaç Bostanı ve Tandırı", x: 90.5, y: 9.5, yer: "mam.yamac", saat: [hm(7), hm(19)],
    karsila: [
      "Apartmanların arasında bir bahçe kalmış. Tandırdan çıkan ekmeği kim alsa önce iki eliyle havalandırıyor.",
      "Tenekeden saksılar merdiven boyunca dizili. Biri yoğurt, biri yağ, ikisi de biber kokuyor.",
    ],
    isler: [
      { id: "ekmek", ad: "Tandır ekmeğine peynir sar", dk: 20, tl: 5, kere: 2, etki: "t28 m4",
        olur: ["Ekmeğin ince yeri yırtıldı. Tam peyniri avcuna dökecekken alttan bir parça daha ekmek uzandı.", "İlk lokmada peynir eridi. İkincisinde yanındaki kadın elindeki taze soğanın yarısını sana verdi."] },
      { id: "ark", ad: "Şafak’la bostana su ver", dk: 35, enerji: 7, saat: [hm(10), hm(13)], acik: true, mevsim: "yaz", biri: "mam.safak", etki: "m5 b4 v1",
        olur: ["Şafak bir gazoz kapağını suya bıraktı. “Abimin evi neredeydi, bak şimdi.” Kapak bir kökte takıldı. “Tam orası.”", "Suyu sırayla fidelere çevirdiniz. En aşağıdaki cılız domatesin başında Şafak’la ikiniz birden çömeldiniz."] },
      { id: "tepsi", ad: "Seher Teyze’yle ekmek dağıt", dk: 30, enerji: 6, biri: "mam.seher", etki: "m4 b3 v2",
        olur: ["Seher Teyze hangi kapının kaç ekmek aldığını ezbere biliyor. Birinde iki fazla bıraktı. “Dün oğlan izne gelmiş.”", "Ekmekleri bitirdiniz. Dönerken sen bir kap pilav taşıyordun, Seher Teyze de üstüne örtülen tülbendi tutuyordu."] },
    ],
    dedikodu: ["{ad} yamaçtan aşağı elinde sıcacık bir bohçayla inmiş. Tandırın günü müydü dün?", "Tandır başında {ad} için kenarı en kızarmış ekmeği ayırmışlar. Kimin eli değse geri çekiyormuş."],
  },
  {
    id: "mam.hemseri", tur: "dernek", ad: "Kavakdibi Hemşeri Derneği", x: 74.5, y: 20.5, yer: "mam.dayi", saat: [hm(15), hm(22)],
    karsila: [
      "Badem Apartmanı’nın yan kapısında üst üste dizilmiş tabureler. “Çek bir tane, gel otur.”",
      "Duvarda kocaman bir köy fotoğrafı. Yalnız bir yeri parlıyor. Gelen, evinin yerini parmağıyla orada gösteriyor.",
    ],
    isler: [
      { id: "sira", ad: "Taşınacak eve el ver", dk: 55, enerji: 13, saat: [hm(15), hm(19)], etki: "m5 be2 i2 v1",
        olur: ["En son duvardaki boy çizgileri kaldı. Kapı pervazını söküp yeni eve götürdünüz.", "Kamyon dolunca önüne dizildiniz. Ev sahibi fotoğrafı çekip altına yeni adresi yazdı. “Hepinizi beklerim.”"] },
      { id: "tarif", ad: "Akif’le adres defterini yenile", dk: 30, saat: [hm(16, 30), hm(21)], biri: "mam.akif", etki: "m4 b4 so2",
        olur: ["Eski sokağın altına dört ayrı blok adı yazdınız. “Şu ikisini yan yana yaz,” dedi Akif. “Hâlâ komşular.”", "Akif defterde kendi adına geldi. Altındaki satırda kardeşinin adı kaldı. İkisinin yanına tek bir kapı numarası yazdın."] },
      { id: "yer", ad: "Köy gezisine yer ayarla", dk: 25, zar: ["karizma", 4], etki: "m5 ka2 i1", olmazEtki: "m1 ka1",
        olur: ["İki kişi de cam kenarı istiyordu. Birini gidişe, birini dönüşe razı ettin. Şoför sana en ön koltuğu gösterdi.", "Minibüsteki son yeri boş bıraktın. Tam listeyi asarken postacı “Bana kaldı mı?” diye seslendi."],
        olmaz: ["Herkes bir yakını için de yer istedi. Defterin öbür sayfasına geçtin, şoförün haberi olmadan ikinci minibüsü doldurdun."] },
    ],
    dedikodu: ["Badem’in altında {ad} için “Bizim köyden miydi?” diye sormuşlar. Üç kişi ayrı ayrı akraba çıkmış.", "Dernekten {ad} için çay istemişler. Eşik’ten kalkıp koca bir demlik getiren olmuş."],
  },
  {
    id: "mam.pazar", tur: "pazar", ad: "İstasyon yanı semt pazarı", x: 55.5, y: 25.5, yer: "tente", gunler: 2 + 64, saat: [hm(8), hm(19)],
    karsila: [
      "İstasyonun oradan bir satıcı “Son iki!” diye sesleniyor. Ne satıyorsa tezgâhın altından iki tane daha çıkıyor.",
      "İki tente arasına gerilmiş ipe çeşit çeşit önlük asmışlar. Rüzgâr estikçe boş cepler şişip iniyor.",
    ],
    isler: [
      { id: "yama", ad: "Parça kumaştan yama seç", dk: 20, tl: 2, etki: "m3 zi1",
        olur: ["Avuç içi kadar kareli kumaş aldın. Satıcı öteki dizini gösterip aynı kumaştan bir parça daha kesti.", "Koca sepette bir tek bu parçanın üstüne bir çiçeğin başı da sapı da sığmış. Makası eline alınca çiçeği kesmeye kıyamadın."] },
      { id: "pirasalar", ad: "Taner’le kayıp poşetleri dağıt", dk: 30, enerji: 4, saat: [hm(15, 30), hm(19)], biri: "mam.taner", etki: "m4 b3 v1",
        olur: ["Dolmuşta kalan bir tencere kapağını kaldırdın. Karşıdan bir kadın boş tencereyle el salladı.", "Taner pırasaları görünce güldü. “Hanımla da böyle tanıştık.” Birlikte dolmuşun son yolcusuna yetiştiniz."] },
      { id: "sele", ad: "Sepetin ağırlığını kestir", dk: 10, zar: ["sokak", 4], etki: "m4 so2", olmazEtki: "m1 so1",
        olur: ["Terazi bir ileri bir geri oynadı. Tam dediğin yerde durdu. Pazarcı yanındaki tartıyı alıp tabure diye altına çekti.", "Yarım kilo eksik söyledin sandın. “Sepeti düşmedik daha,” dedi pazarcı. Tam yarım kilo."],
        olmaz: ["Adam sepeti bir daha uzattı. İçinden bu kez koca bir lahana çıkarmış. Yine aynı ağırlığı söyledin."] },
    ],
  },
];
