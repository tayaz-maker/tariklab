import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "umr.pres", tur: "sanayi", ad: "Sac Metal’de vardiya", x: 111.5, y: 9.5, yer: "umr.sanayi", saat: [hm(6), hm(24)],
    karsila: ["Pres sustu. Usta önlüğünü çıkarıp askıya astı.", "Çaycı iki bardakla geldi. Üçüncüyü usta kendi söyledi."],
    isler: [
      { id: "say", ad: "Teslim fişlerini sırala", dk: 25, zar: ["zihin",4], etki: "m4 zi1", olmazEtki: "m-1",
        olur: ["Aynı numaralı iki kasa çıktı. Birinin tarihi dünmüş.", "İlk kamyonun yükü en altta kalmış. Fişleri öne çektin."],
        olmaz: ["Bir nüsha cebinden çıktı. Sayım uzadı."] },
      { id: "devir", ad: "Rıdvan’dan vardiyayı dinle", dk: 20, biri: "umr.ridvan", etki: "m4 b3",
        olur: ["Son siparişin iki satırını işaretledi. “Benim uykum bu kadarcık.”", "Kahvaltı diye uzattığın simidi akşam yemeği diye aldı."] },
    ],
  },
  {
    id: "umr.oyma", tur: "atolye", ad: "Kavela’nın arka tezgâhı", x: 96.5, y: 20.5, yer: "umr.mulk", saat: [hm(8), hm(18)],
    karsila: ["Tahtanın damarını takip edince ucunda minicik bir göz çıktı.", "Vedat bütün çekmeceleri aynı anda açmış."],
    isler: [
      { id: "es", ad: "Vedat’la kulpları eşle", dk: 25, biri: "umr.vedat", etki: "m4 b4",
        olur: ["Eski kulplardan biri yine kendi çekmecesini buldu.", "Kalan iki kulpu usta cebine koydu. “Bunlardan askı yaparız.”"] },
      { id: "tabure", ad: "Taburenin dengesine bak", dk: 25, zar: ["zihin",4], etki: "m4 zi1", olmazEtki: "m-1",
        olur: ["Tabure sağlammış. Altındaki döşemeyi değiştirince kaldı öylece.", "İki ayağın altına birer ince keçe koydun. Usta oturdu."],
        olmaz: ["Üç ayağı tuttu, dördüncüsü bir türlü yere inmedi."] },
    ],
  },
  {
    id: "umr.tezgah", tur: "pazar", ad: "Çarşıda ev eşyası pazarı", x: 35.5, y: 25.5, yer: "pazar", saat: [hm(7), hm(19)],
    karsila: ["Tezgâhın bir ucunda tencereler, öbüründe dağ gibi kapaklar.", "Her kaseden üç renk var. Beyaz isteyen yine en sona bırakmış."],
    isler: [
      { id: "kapak", ad: "Tencereye kapak seç", dk: 15, etki: "m4",
        olur: ["İki kapak arasında kaldın. Sessiz kapananı sardılar.", "En diptekini çekince tencere kendi kapağını buldu."] },
      { id: "kasa", ad: "Boş kasaları diz", dk: 20, enerji: 2, etki: "m3 v1",
        olur: ["İç içe geçince bütün tezgâh iki kasaya sığdı.", "Son kasadan bir tahta kaşık çıktı. Satıcı dükkâna götürdü."] },
    ],
  },
  {
    id: "umr.golge", tur: "caybahcesi", ad: "Çayır Sokak parkı", x: 72.5, y: 18.5, yer: "salincak", saat: [hm(8), hm(22)],
    karsila: ["Bardaklar tabakta bir sağa bir sola kayıyor. Masa yine eğri.", "Salıncak boş kaldı. Zinciri hâlâ gıcırdıyor."],
    isler: [
      { id: "cay", ad: "İki demli söyle", dk: 20, tl: 3, etki: "m4",
        olur: ["Gölgeye masa çekerken ikinci bardak da sahibini buldu.", "Önce ince belli geldi. İkincisi çiçekli bir fincanda."] },
      { id: "altlik", ad: "Masayı dengele", dk: 15, etki: "m3",
        olur: ["Katlı karton tuttu. Çay tabağının içi bu sefer kuru.", "Ayağın altına gazoz kapağı koydun. Garson şimdi sana soruyor öbürlerini."] },
    ],
  },
  {
    id: "umr.tas", tur: "lezzet", ad: "Çömçe’de gece çorbası", x: 106.5, y: 20.5, yer: "umr.corba", saat: [hm(20), hm(6)],
    karsila: ["Servis kalkacak diye masaya oturmadan limon sıkıyorlar.", "Bir masada hâlâ iş önlükleri var. Öbür masa yeni giymiş."],
    isler: [
      { id: "mercimek", ad: "Süzme mercimek iste", dk: 15, tl: 4, etki: "t12 m3",
        olur: ["Kızarmış ekmeği batırdın. Dibindeki son damla da onunla gitti.", "Usta acıyı yanına koydu. Bir kaşık sonra alnında ter."] },
      { id: "pay", ad: "Zekeriya’ya ekmek doğra", dk: 20, biri: "umr.zekeriya", etki: "m4 b4",
        olur: ["“Oturup yediğimi en son ne zaman gördün?” İkinize de birer tas koydu.", "Ekmekleri ikiye bölüp yarısını sabahçıların masasına götürdü."] },
    ],
  },
  {
    id: "umr.lokal", tur: "dernek", ad: "Dönüş Lokali", x: 101.5, y: 20.5, yer: "umr.lokal", saat: [hm(10), hm(23)],
    karsila: ["Panoda üç hat çizili. Her hattın sonu bir çay bardağına çıkıyor.", "Bir sandalye boş, üzerinde ütülü bir iş gömleği var."],
    isler: [
      { id: "liste", ad: "Semra’yla servis listesi yap", dk: 20, biri: "umr.semra", etki: "b3 m3",
        olur: ["İki sokak aynı adı taşıyor. Fırının rengini de not düştünüz.", "Bir isim iki kez yazılmış. Son koltuk için bekleyen adam sevindi."] },
      { id: "tavla", ad: "Bir el tavla oyna", dk: 30, etki: "m4",
        olur: ["Seyredenler taşları senden önce toplamaya kalktı.", "Çay soğudu, oyun uzadı. Son zarı kapıdaki komşu attı."] },
    ],
  },
  {
    id: "umr.perde", tur: "sahne", ad: "Bahar Pasajı küçük sahnesi", x: 66.5, y: 9.5, yer: "umr.pasaj", saat: [hm(12), hm(22)],
    karsila: ["Kapı açıldı. Fuayeden gelen kalabalık en öne oturmaya çekiniyor.", "Bir prova sesi duydun. Ardından iki koltuk devrildi."],
    isler: [
      { id: "oyun", ad: "Mahalle oyununa kal", dk: 70, tl: 8, etki: "m6",
        olur: ["Sahnede servis bekleyenler var. Arka sıradakiler kendi şoförlerini tanıdı.", "Son perdede ışıklar açıldı. Alkışı başlatan adam oyunun yazarıymış."] },
      { id: "program", ad: "Aylık programa bak", dk: 15, etki: "m3",
        olur: ["İki ayrı akşamı işaretledin. Birini eve götürmek için ikinci bir kâğıt aldın.", "Gece vardiyasına denk gelmeyen bir temsil buldun."] },
    ],
  },
  {
    id: "umr.tat", tur: "gazoz", ad: "Kıvrım Pastanesi", x: 89.5, y: 9.5, yer: "umr.pastane", saat: [hm(8), hm(23)],
    karsila: ["Vitrinin önünde duran herkes biraz öne eğiliyor.", "Tepside tek bir kruvasan, önünde iki maşayla üç kişi."],
    isler: [
      { id: "kat", ad: "Tereyağlı kruvasan al", dk: 15, tl: 4, etki: "m3 t9",
        olur: ["Poşeti açtığın gibi bir katı parmağına yapıştı.", "Paket mi diye sordu. İlk lokmayı yutunca cevap verebildin."] },
      { id: "pay", ad: "Taner’den iki çatal iste", dk: 20, biri: "umr.taner", saat: [hm(14), hm(22)], etki: "m3 b3",
        olur: ["Taner çileği de ikiye böldü. Büyük yarısını sana itiyor.", "İkinci tabakla gelmiş. İlkine dokunmadan iki dakikada bitirdiniz."] },
    ],
  },
  {
    id: "umr.sandik", tur: "manzara", ad: "Alemdağ Çarşısı terası", x: 59.5, y: 9.5, yer: "umr.carsi", saat: [hm(8), hm(23)],
    karsila: ["Dört kat merdiven. Son basamakta geçidin iki ucunu da gördün.", "Aşağıdan bir uğultu yükseldi. Metro yine yolcu boşalttı."],
    isler: [
      { id: "say", ad: "Servisleri say", dk: 15, etki: "m3",
        olur: ["Üçüncü de beyaz. Beşincinin tepesindeki sarı topu tanıdın.", "Aynı aracı ikinci kez saydın. Adam park yeri arıyormuş."] },
      { id: "bul", ad: "Parkı yukarıdan bul", dk: 15, etki: "m3",
        olur: ["İki ağacın arasında bir kırmızı gidip geliyor. Salıncak.", "Yukarıdan bakınca park avucuna sığıyor. Çay masasını bile seçtin."] },
    ],
  },
];
