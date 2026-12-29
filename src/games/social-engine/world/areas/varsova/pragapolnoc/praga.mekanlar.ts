import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "prg.tezgah", tur: "pazar", ad: "Bazar Różyckiego", x: 61.5, y: 15.5, yer: "stragan", saat: [hm(7), hm(15)],
    karsila: ["Elwira elinin üstüne bir çorap geçirdi. “Bak, kışlık olunca parmaklar görünmüyor.”", "Kazimierz sabahın ilk parasını önlükte ayrı bir göze koydu. “Uğur.”"],
    isler: [
      { id: "tek", ad: "Teklerin eşini ara", dk: 20, biri: "prg.elwira", zar: ["zihin",3], etki: "m3 b4", olmazEtki: "m-1",
        olur: ["Griyle fümenin farkını tezgâhtan iki adım uzaklaşınca gördün. Elwira çifti katladı.", "İki asimetrik çorabı bir araya getirdin. Desen köprü oldu."],
        olmaz: ["Biri dizine, biri bileğine geldi. Elwira ikisini ayrı mandallara astı."] },
      { id: "sicak", ad: "Kavanozda pyzy al", dk: 15, tl: 5, etki: "m4",
        olur: ["Kapağı açınca üstündeki soğanın kokusu komşu tezgâha kadar gitti.", "Son patates topağını kaşıkla aldın. Boş kavanozu geri getirene selam varmış."] },
    ],
  },
  {
    id: "prg.bobin", tur: "atolye", ad: "Çın Çın radyo tamiri", x: 86.5, y: 9.5, yer: "prg.tamir", saat: [hm(9), hm(17)],
    karsila: ["Bodruma iki basamak indin. Bir raftan cızırtı, bir raftan haberler geliyor.", "Borys kulağını kasaya dayadı. “Adamın sesi var ama kendisi yok.”"],
    isler: [
      { id: "ses", ad: "İstasyonları Iza’yla ayır", dk: 25, biri: "prg.iza", zar: ["zihin",4], etki: "m4 b4", olmazEtki: "m-1",
        olur: ["İki spikerden biri sustu. Iza kadranın üstüne kalemle minicik bir çizgi çekti.", "Anteni bırakınca da ses kesilmedi. Iza ilk kez iki eliyle kahve içti."],
        olmaz: ["Sağdan maç, soldan hava durumu geliyor. Iza düğmeyi sana geri verdi."] },
      { id: "kutu", ad: "Radyonun kasasını parlat", dk: 20, etki: "m3",
        olur: ["Ahşabın içinden iki renk çıktı. Borys toz bezine bir daha baktı.", "Düğmenin altındaki eski kalem izi duruyor. Biri hep aynı kanalı dinlemiş."] },
    ],
  },
  {
    id: "prg.bardak", tur: "bar", ad: "Arka Oda", x: 61.5, y: 9.5, yer: "prg.bar", saat: [hm(17), hm(2)],
    karsila: ["Iga boş çerçevenin tozunu alıyor. “Aynaydı. Herkes arkasını görecek diye yamuk oturuyordu.”", "Kapının önünde iki bisiklet. İçeride tek müşteri. “Biri yarından kalma.”"],
    isler: [
      { id: "masa", ad: "Iga’yla masa ayağını düzelt", dk: 20, biri: "prg.iga", etki: "m3 b3",
        olur: ["Hesap pusulasını dört kere katladın. O gece kimsenin bardağı oynamadı.", "Iga dirseklerini masaya dayadı. İlk defa ikisi de aynı hizada."] },
      { id: "sirke", ad: "Soğanlı ringa söyle", dk: 15, tl: 6, etki: "m4",
        olur: ["Önündeki ince soğan halkaları bitince Iga bir tabak daha getirdi.", "Ekşi sosu ekmekle sıyırdın. Ağzındaki soğanla eve yürümeyi seçtin."] },
    ],
  },
  {
    id: "prg.bodrum", tur: "kulup", ad: "Teneke Sahne alt katı", x: 65.5, y: 9.5, yer: "prg.sahne", saat: [hm(20), hm(2)],
    karsila: ["Kapıda montuna ip bağladılar. Numarası metal bir şişe kapağına kazınmış.", "Bas vurdukça tavandan eski bir boyanın tozu dökülüyor. Dans edenlerin haberi yok."],
    isler: [
      { id: "adim", ad: "Bülent’le ilk sıraya geç", dk: 30, biri: "prg.bulent", etki: "m5 b3",
        olur: ["Bülent iki adım geri gel dedi. Arkandaki sıra da aynı şeyi öğrenmiş.", "Aynalı duvarın önünde koca salon bir an tam zamanında döndü."] },
      { id: "soluk", ad: "Taş basamakta soluklan", dk: 15, etki: "m2",
        olur: ["Avlunun serinliğinde kulakların açıldı. Çatıdaki yağmuru şimdi duyuyorsun.", "Yanına oturan kız da montunu kırmızı kapakla arıyor. Seninki maviymiş."] },
    ],
  },
  {
    id: "prg.avlu", tur: "sahne", ad: "Boyalı Ev’in duvar önü", x: 93.5, y: 9.5, yer: "prg.mural", saat: [hm(13), hm(22)],
    karsila: ["Anh bir kasa çevirdi. “Bilet yok, arka sıraya uzunsan geç.”", "Jeremi bir pencerenin altını boş bırakmış. “Oraya akşamları ev sahibi çıkıyor.”"],
    isler: [
      { id: "otur", ad: "Anh’ın provasını dinle", dk: 25, biri: "prg.anh", etki: "m3 b3",
        olur: ["Anh durunca üçüncü kattan son notayı ıslıkla çaldılar. İkiniz de yukarı baktınız.", "Bir radyonun sesi kısıldı. Avlu ilk kez sonuna kadar dinledi."] },
      { id: "tebesir", ad: "Kaldırıma çerçeve çiz", dk: 15, biri: "prg.jeremi", etki: "m3 b2",
        olur: ["Jeremi güneşli kısmı gösterdi. Tam gölgenin düştüğü yerde çerçeveyi kapattın.", "İçinden geçen ilk kişi döndü. Çerçevenin ortasında poz verdi."] },
    ],
  },
  {
    id: "prg.tanik", tur: "muze", ad: "Muzeum Warszawskiej Pragi", x: 44.5, y: 20.5, yer: "prg.muze", saat: [hm(10), hm(17)],
    karsila: ["Kulaklığı takınca içeride birinin kendi sokağını tarif ettiğini duydun.", "Milena bir çekmece açtı. Sokak sokak ayrılmış fotoğraflar var."],
    isler: [
      { id: "kayit", ad: "Gracja’yla ses arşivine otur", dk: 25, biri: "prg.gracja", etki: "m4 b3",
        olur: ["Yaşlı bir kadın eskiden pazara nasıl yürüdüğünü anlattı. Gracja yolu haritada izledi.", "Sokak adını ikinci kez duyunca tanıdın. Kapının karşısında başlıyor."] },
      { id: "maket", ad: "Maketin etrafını dolaş", dk: 20, etki: "m3",
        olur: ["Bir zamanlar evlerin arasında kalan dar geçitlere yukarıdan baktın.", "Vistül’e göre yerini buldun. Sonra çarşının eğri kenarını."] },
    ],
  },
  {
    id: "prg.kubbe", tur: "ziyaret", ad: "Katedra św. Floriana", x: 9.5, y: 20.5, yer: "prg.florian", saat: [hm(9), hm(17)],
    karsila: ["İki kulenin arasındaki kapı açıktı. İçeri girenlerin ardından bir süre bekledin.", "İçeride taş sütunlar boyunca gün ışığı ilerliyor."],
    isler: [
      { id: "dur", ad: "Arka sırada sessizce otur", dk: 20, etki: "m3",
        olur: ["Vitrayın renkleri taşın üzerinde yer değiştirdi. Oturduğun yerde kaldın.", "İçerideki sessizliğe alışınca sayfa çeviren birinin sesini duydun."] },
      { id: "cephe", ad: "Tuğla örgüsüne bak", dk: 15, etki: "m2",
        olur: ["Kapıdan geri çıkıp kulelerin ince taş işçiliğini izledin.", "Yeniden yapılan duvarların önünde durup eski fotoğrafa baktın."] },
    ],
  },
  {
    id: "prg.kase", tur: "lezzet", ad: "Üç Çatal", x: 100.5, y: 20.5, yer: "prg.lokanta", saat: [hm(10), hm(20)],
    karsila: ["Pani Sabina camın arkasından seslendi. “Komposto bugün erik. Kimin itirazı varsa yarın gelsin.”", "Tepsiler bitmiş. Önündeki adam kendininkini ortadan ikiye pay etti."],
    isler: [
      { id: "yemek", ad: "Kıymalı krep al", dk: 20, tl: 7, etki: "m5",
        olur: ["Krebin kenarı tavada kıtır olmuş. Bıçağı bırakıp doğrudan oradan başladın.", "Pani Sabina tepsine bakıp yanına bir kaşık daha pancar koydu."] },
      { id: "bardak", ad: "Ivan’a boşları uzat", dk: 15, biri: "prg.ivan", etki: "m2 b3",
        olur: ["Bardakların sapını aynı yana çevirdin. Ivan tek hamlede hepsini topladı.", "“Şu birini bırak.” Ivan dibinde iki erik kalanı sana geri verdi."] },
    ],
  },
  {
    id: "prg.masa", tur: "racon", ad: "Pani Bożena’nın arka masası", x: 95.5, y: 20.5, yer: "prg.konak", saat: [hm(10), hm(24)],
    karsila: ["Avlunun dibinde bir masa, dört tabure, bir limon. Limon kesilmişse mesele var demek.", "Pani Bożena bezi omzuna attı, seni baştan aşağı okudu, çayı yine de koydu."],
    isler: [
      { id: "dama", ad: "Pan Zenek’le dama oyna", dk: 40, zar: ["zihin", 5], etki: "m4 zi2", olmazEtki: "m1 zi1",
        olur: ["Son taşını dama yaptın. Pan Zenek kırk yıldır ilk kez tahtayı kendi topladı.", "Bir taş feda ettin, üçünü aldın. “Kimden öğrendin?” dedi. Ondan."],
        olmaz: ["Pan Zenek konuşarak oynadı, sen dinleyerek kaybettin. Hikâye de yarım kaldı.", "Taşların bitti, onunkiler sıraya girdi. “Çay da benden,” dedi, teselli olsun diye."] },
      { id: "limon", ad: "Limonu kes, bardakları diz", dk: 20, etki: "m3 i0.4",
        olur: ["On iki dilim, on iki bardak. Pani Bożena dilimleri tek tek ışığa tuttu, birini geri verdi.", "Tepsiyi avluya sen çıkardın. Herkes çayına baktı, sonra sana, sonra yine çayına."] },
    ],
  },
];
