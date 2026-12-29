// Keçiören, 2017. Round trips start at the lower station. The soup counter serves through
// the side window after the dining room closes. Tansel Street hosts the market on Fridays.
import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "kec.kabin", tur: "teleferik", ad: "Atatürk Bahçesi Teleferiği", x: 6.5, y: 8.5, yer: "kec.tele", saat: [hm(12), hm(20)],
    karsila: [
      "Bir kabin yanaştı. İçinden sekiz kişi indi, sekizi de dönüp aynı balkona baktı.",
      "Gişenin önünde bir çift, Tepebaşı’na kadar kim cam kenarında oturacak, onu tartışıyor. Kabinin dört tarafı cam.",
    ],
    isler: [
      { id: "tur", ad: "Tepebaşı’na çık, geri dön", dk: 20, tl: 4, acik: true, etki: "m6",
        olur: ["Ayaklarının altından önce bir çatı, sonra o çatıda top arayan bir adam geçti. Dönüşte topu koltuğuna sıkıştırmıştı.", "Çıkarken gözün hep ileride, Tepebaşı’ndaydı. Dönerken gözünü Atatürk Bahçesi’ndeki küçücük salıncaktan alamadın."] },
      { id: "sedef", ad: "Sedef’in balkonunu bul", dk: 20, tl: 4, acik: true, zar: ["sokak", 4], etki: "m6 so2", olmazEtki: "m2 so1",
        olur: ["Üçüncü kattaki fesleğenler! Sedef’i seçtin. Bir kat altta da bir sıra terlik var, birinde çiçek açmış.", "Sedef’in köşesini tanıdın. Arka balkon öndekinin iki katıymış. Ev ilanında ikisine de küçük demişler."],
        olmaz: ["İpinde mavi çarşaf asılı olanı aradın. Subayevleri’nde bugün herkes mavi yıkamış."] },
      { id: "taslak", ad: "Duru’yla kabinden çizim yap", dk: 25, tl: 8, acik: true, saat: [hm(17), hm(20)], biri: "kec.duru", etki: "m5 b3 zi1",
        olur: ["Duru çatılara yetişemeyince kâğıdı sana doğru kaydırdı. Dönüşte bacaları sen tamamladın.", "Tepeden bakınca boş sandığın aralığı Duru iki çizgiyle sokağa çevirdi. İçinden minibüs geçince ikiniz de sevindiniz."] },
    ],
    dedikodu: ["{ad} teleferikteymiş dün. Apartmanın dışına taktığımız anten hâlâ yamuk mu, soralım.", "Sedef’te bir pencere açılmış. “{ad} geçiyor, el salla!”"],
  },
  {
    id: "kec.etnografya", tur: "muze", ad: "Estergon Etnografya Müzesi", x: 70.5, y: 20.5, yer: "kec.kale", saat: [hm(9), hm(23)],
    karsila: [
      "Taç kapının mermerinden geçtin. Yukarıda kına gecesi var. Birinci kata çıkınca anladın, hepsi camekânda.",
      "Arastanın ortasında şadırvan, üstünde kafes kafes pencere. Bir el uzandı, çinili merdiveni gösterdi.",
    ],
    isler: [
      { id: "oda", ad: "Çeyiz odasını gez", dk: 25, etki: "m4 zi2",
        olur: ["Oymalı tavana bakarken arkandan bir ses geldi. “Benim de vardı.” Döndün. Bir çift işlemeli yastığı gösterdi.", "Camekândaki çeyiz sandığının tokmağı tanıdık geldi. Evdekini yıllar önce koparmıştın. Nasıl takıldığını şimdi gördün."] },
      { id: "desen", ad: "Çinideki deseni ezberden çiz", dk: 20, zar: ["zihin", 5], etki: "m5 zi3", olmazEtki: "m1 zi1",
        olur: ["Gözlerini kapayıp önce kıvrımı çizdin. Kâğıdı çiniye yaklaştırınca yaprak tam öteki dalın ucuna oturdu.", "Bir basamak çizdin, yanına tersini koydun. İki basamakta bir aynı çiçek yeniden açıldı."],
        olmaz: ["Yaprağın biri eksik kaldı. Hangi basamakta gördüm diye iki defa indin çıktın."] },
      { id: "kahve", ad: "Rasim Amca’yla fincanlara bak", dk: 20, saat: [hm(9), hm(20)], biri: "kec.rasim", etki: "m3 b3 v1",
        olur: ["“Bizde de vardı şu fincandan.” Rasim Amca camdaki aksini tuttu iki eliyle. “Benim elim ufaktı tabii.”", "Rasim Amca kahve takımına yaklaşınca sesini kıstı. “Annem misafir gelmeyince de çıkarırdı bunları. Babam için.”"] },
    ],
  },
  {
    id: "kec.serinlik", tur: "caybahcesi", ad: "Şelale Çay Bahçesi", x: 69.5, y: 8.5, yer: "kec.selale", saat: [hm(8), hm(23, 30)],
    karsila: [
      "Şelaleye en yakın masadakiler çayı parmakla söylüyor. Garson kaşını kaldırdı, kaç tane?",
      "Meydanın uğultusu burada kesildi. Bir tek suyun sesi, bir de sallanan masanın ayağı.",
    ],
    isler: [
      { id: "dem", ad: "Suya karşı çay iç", dk: 15, tl: 2, kere: 2, etki: "m3 e2",
        olur: ["Bardağı kaldırınca şelaleyi içinden seyrettin. Bir yudum daha aldın, tepede küçücük bir gök kaldı.", "Masaya bir damla düştü. Göğe baktın. “Burada yağmur yandan yağar,” dedi garson, peçeteyi uzattı."] },
      { id: "golge", ad: "Saliha Teyze’ye çay ısmarla", dk: 30, tl: 4, saat: [hm(9), hm(20)], biri: "kec.saliha", etki: "m5 b4",
        olur: ["Saliha Teyze tabağın arkasına eski bağı çizdi. Çizginin ucuna bardağını koydu. “Bak, bizim kuyu da tam buradaydı.”", "Çayını bitirene kadar Saliha Teyze’nin sandalyesini gölgeye doğru üç kere çektin. Dördüncüde o seninkini çekti."] },
      { id: "masa", ad: "Kalabalık aileye yer aç", dk: 10, zar: ["karizma", 4], etki: "m4 i2 ka1", olmazEtki: "m1",
        olur: ["İki masayı birleştirdin. Herkes oturdu. En uçtaki teyze kucağındaki börek tepsisini senin önüne kadar elden ele yolladı.", "Bir kişilik yer eksikti. En küçük tabureyi çekip yanlarına oturdun. Seni de saymışlar meğer."],
        olmaz: ["Kaç kişisiniz diye sordun. Saymaya başladılar. O arada iki dolmuş daha yanaştı."] },
    ],
    dedikodu: ["{ad} dün şelale dibinde çay içmiş. Şekeri nasıl istediğini meydandan duyduk.", "Çay bahçesinde {ad} için bir tabure ayırmışlar. Minderi hâlâ kurusun diye güneşte."],
  },
  {
    id: "kec.cuma", tur: "pazar", ad: "Kalaba Cuma Pazarı", x: 80.5, y: 9.5, yer: "kec.pazar", saat: [hm(7), hm(19)], gunler: 16,
    karsila: [
      "Tansel Sokak’ta giriş dar. İki pazar arabası burun buruna gelmiş, sürücüler birbirine tarif veriyor.",
      "Kasanın başında “Seç beğen!” diye bağıran adam, elini uzatınca kısık sesle ekledi. “Şu yandan seç.”",
    ],
    isler: [
      { id: "yaprak", ad: "Sarmalık yaprak seç", dk: 15, tl: 5, etki: "m3 so1",
        olur: ["İnce mi diye yaprağı ışığa tuttun. Arkanda iki kişi aynı şeyi yaptı. Satıcı elini uzatıp tenteyi kaldırdı.", "Bir yaprağa sığacak içi parmaklarınla ölçtün. Tezgâhtaki kadın başparmağını geri katladı. “Bu kadar.”"] },
      { id: "topla", ad: "Pakize’yle boş kasaları topla", dk: 20, enerji: 5, saat: [hm(17), hm(19)], biri: "kec.pakize", etki: "b3 i2 v2",
        olur: ["Pakize kasaları dizerken birinin altından eldiveni çıktı. Sabah beri sana tek elle selam vermesinin sebebi buymuş.", "Tezgâhın altına kaçanları topladınız. Pakize bir an durdu. “Bak, şu baştan şu başı görebildik nihayet.”"] },
      { id: "ses", ad: "Tezgâha müşteri çağır", dk: 15, enerji: 3, zar: ["karizma", 5], etki: "m5 ka2 i1", olmazEtki: "ka1 m-1",
        olur: ["“Maydanoza komşu lazım!” diye seslendin. Yan tezgâhın dereotu da tükendi.", "Tezgâhın önünden geçenlere birer yemek adı söyledin. Kısırı duyan üç kişi birden döndü."],
        olmaz: ["Derin bir nefes aldın. Yandaki çorapçı senin yerine bağırdı. İki kişi numaranı sordu."] },
    ],
    dedikodu: ["Tansel’de {ad} pazarı turlarken komşuların bütün siparişleri peşine takılmış.", "Pazarcılar {ad} için erkenden yer ayırtmış. Tezgâhın hangi tarafında, o belli değil."],
  },
  {
    id: "kec.yokusdibi", tur: "halisaha", ad: "Yokuş Dibi Halı Sahası", x: 63.5, y: 25.5, yer: "fileler", saat: [hm(10), hm(1)],
    karsila: [
      "Bir kale dolu, öbürü boş. Boş kalenin önünde sahaya kim gelirse ona uzatılacak bir çift eldiven var.",
      "Tel örgüye on üç ayrı mont asılmış. İçeriden biri sayıyor. “Tamam, eksik geldi!”",
    ],
    isler: [
      { id: "mac", ad: "Eksik takıma gir", dk: 60, tl: 10, enerji: 14, acik: true, zar: ["beden", 5], etki: "m8 be3 i2", olmazEtki: "m1 be2",
        olur: ["İlk pası veren adını bilmiyordu. Son düdüğe kadar en çok o seslendi sana. Sen onun adını çıkışta öğrendin.", "Köşeye kaçtın, topu geri çıkardın. Golü atan telin ardındaki annesine seni işaret etti. İkinize birden alkış geldi."],
        olmaz: ["Bir topu kurtardın ama öteki takımın kalesinde. Soyunma odasında yeleklerin rengiyle ilgili uzun bir toplantı oldu."] },
      { id: "direk", ad: "Bulut’la üst direği tuttur", dk: 20, tl: 4, enerji: 6, acik: true, saat: [hm(17), hm(23)], biri: "kec.bulut", etki: "b3 be2 m3",
        olur: ["Top direğe vurdu. Arkadan bir pencere açıldı. Bulut yukarı seslendi. “Tamam anne, son bir tane!”", "Bulut gözünü yumup vurdu, direği titretti. Sen de yumdun. İki kere çınladı. “O ikinci ses komşunun tepsisi.”"] },
      { id: "say", ad: "Telin ardından skoru tut", dk: 25, etki: "m3 so1",
        olur: ["Golleri peçeteye çizgi çizgi işledin. Maç bitince iki kaptan da gelip birer kopya istedi.", "Üç ikiyi gösterdin. Bir kişi itiraz etti. “İyi de altıncı golü ben attım.” Baştan saydınız, haklıymış."] },
    ],
    dedikodu: ["{ad} dün bizim halı sahadaymış. Gelecek haftanın kadrosunu şimdiden on beş kişi yazmışlar.", "Yokuş Dibi’nin dönüşünde {ad} topu koltuğuna almış. Bir kaçırsa ta meydana kadar yolu var."],
  },
  {
    id: "kec.lokal", tur: "dernek", ad: "Bağ Yolu Hemşeri Lokali", x: 21.5, y: 19.5, yer: "kec.turnike", saat: [hm(13), hm(22, 30)],
    karsila: [
      "Turnike’nin giriş katından sandalye sesi geliyor. Birini dışarı çekip “Nerelisin bakalım?” dediler.",
      "Duvardaki köy resminde bir evin damı aşınmış. Her gelen parmağını aynı yere koyuyormuş.",
    ],
    isler: [
      { id: "yol", ad: "Mesut’la gezi listesi yap", dk: 25, saat: [hm(17), hm(21)], biri: "kec.mesut", etki: "b3 m3 so1",
        olur: ["Mesut şoför koltuğunu gösterdi. “Bir tek burayı yazma.” Listenin en altına kendini de yolcu yazdı.", "Listeye iki kere yazılan bir isim buldun. “Biri sazına yer ayırdı,” dedi Mesut. Saz cam kenarında gidiyor."] },
      { id: "koy", ad: "Köyün eski hâlini dinle", dk: 20, etki: "m4 v2",
        olur: ["Çeşmenin başındakileri soldan sağa saydılar. En son sıra fotoğrafı çekene geldi. Onun sandalyesi bu akşam boş.", "Herkes köyün yolunu bir yerinden anlattı. Çıkınca bir an için o yola sapacak gibi oldun. Karşında Fatih Caddesi."] },
      { id: "sofra", ad: "Uzun sofrayı kur", dk: 30, enerji: 4, etki: "i2 v2 m3",
        olur: ["Bardakları dizerken boş bıraktığın uca bir tabak daha sürdüler. Kaşığına bakınca yerinin orası olduğunu anladın.", "İki örtünün ucu yetişmedi. Balkondan kareli bir örtü indi. Sahibi de peşinden merdivenle geldi."] },
    ],
  },
  {
    id: "kec.kepce", tur: "lezzet", ad: "Altı Tabak Gece Çorbacısı", x: 28.5, y: 20.5, yer: "kec.lokanta", saat: [hm(22), hm(6)],
    karsila: [
      "Altı Tabak’ın kepengi inmiş. Yandaki küçük pencere açık. İçeriden bir kepçe uzandı, ardından bir ses. “Neli olsun?”",
      "Minibüslerin levhaları ters çevrilmiş, şoförler pencerenin önünde. Sarımsağın kokusu bir durak öteden geliyor.",
    ],
    isler: [
      { id: "corba", ad: "Limonlu süzme mercimek iç", dk: 15, tl: 5, kere: 2, etki: "t28 m3",
        olur: ["Kâseyi avucuna aldın. Yarım limonu sıktın. Karşı kaldırımdaki adamın bile dişleri kamaştı.", "Son lokma ekmeği de kâsenin dibinde gezdirince mavi bir çiçek çıktı ortaya."] },
      { id: "askida", ad: "Askıya bir çorba bırak", dk: 10, tl: 5, etki: "m3 v3",
        olur: ["Usta cama bir çizgi çekti. Sen köşeyi dönmeden arkasından bir ses geldi. “Bir çizgiyi silelim usta.”", "“Adın?” dedi. Bir an durdun. Kalemi geri koydu. “Peki, komşudan olsun.”"] },
      { id: "ders", ad: "Tufan’la bir soru çöz", dk: 20, saat: [hm(22, 15), hm(0)], biri: "kec.tufan", zar: ["zihin", 4], etki: "m4 b4 zi2", olmazEtki: "b2 zi1",
        olur: ["İki otobüs karşılıklı yola çıktı. Tufan birini Fatih Caddesi’nden yürüttü, sen ötekini. Tam dükkânın önünde buluştular.", "Tufan bilinmeyeni yazmak için kalemi aradı. Sen buğulu cama çizdin. Sonucu bulunca içeriden de bir parmak işareti geldi."],
        olmaz: ["Bir havuzu üç muslukla dolduramadınız. Tufan içeri seslendi. “Bize birer su, susadık.”"] },
    ],
    dedikodu: ["{ad} dün gece çorbacıdaymış. Kepengin yanından öyle bir limon kokusu geldi ki!", "Gece yolunda {ad} ile karşılaşanlar yol tarifini artık çorbacıdan başlatıyormuş."],
  },
];
