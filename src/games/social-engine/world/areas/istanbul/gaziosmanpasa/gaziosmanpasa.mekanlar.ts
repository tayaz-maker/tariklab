import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "gop.masa", tur: "racon", ad: "Eşik Kahvesi", x: 87.5, y: 9.5, yer: "gop.kahve", saat: [hm(10), hm(24)],
    karsila: ["Eşref saati gösterdi. “İçeride ne kadar kaldın, işin başında o kadar eksiksin.”", "Bahri’nin önündeki çayda bir parmak kaymak. Son sözü söyleyen yok."],
    isler: [
      { id: "saat", ad: "Eşref’le kepengi indir", dk: 25, biri: "gop.esref", etki: "ir1 b3",
        olur: ["Kepengin sesiyle dağıldılar. Eşref kasayı uzattı. “Bugünkü zarar iki günlük.”", "Masalar kalktı. Kapının arkasında işe geç kaldığı için kesilen bir yevmiyenin kâğıdı."] },
      { id: "don", ad: "Hatır işini geri çevir", dk: 20, zar: ["irade",4], etki: "v3 ir1", olmazEtki: "e-4 m-2",
        olur: ["“Benim yarın işim var.” Arkandan sandalye çekildi. Dönüp bakmadın.", "Ceketini aldın. Merdivende başkası da sana yetişti. “İyi ki kalktın.”"],
        olmaz: ["Lafı dolandırdın. Sözü bitirene kadar akşam vardiyası çoktan başladı."] },
    ],
  },
  {
    id: "gop.mac", tur: "halisaha", ad: "Kafes Halı Saha", x: 26.5, y: 20.5, yer: "gop.saha", saat: [hm(9), hm(1)],
    karsila: ["Salim formaları saydı. “Bir kaleciye iki forma. Birinde yatıyor.”", "Telin ardında bekleyenler dakikaları senden iyi sayıyor."],
    isler: [
      { id: "file", ad: "Salim’le fileyi yamala", dk: 35, biri: "gop.salim", enerji: 4, etki: "be1 b3",
        olur: ["Yama öyle sıkı oldu ki ilk golde top geri döndü. Kaleci de sevindi.", "Sökük gözün içinden geçen son topun hangi eve gittiğini öğrendin."] },
      { id: "kale", ad: "Son maça kaleye geç", dk: 55, zar: ["beden",5], tl: 4, enerji: 8, etki: "be1 m7", olmazEtki: "m-1",
        olur: ["Dizinle çıkardığın topu ellerinle anlata anlata eve döndün.", "Bir penaltıyı çeldin. Arkadan geçen minibüs korna çaldı."],
        olmaz: ["Top direkten geri geldi. Senin sırtına vurup usulca içeri girdi."] },
    ],
  },
  {
    id: "gop.tezgah", tur: "pazar", ad: "Çarşıda kırpıntı pazarı", x: 43.5, y: 9.5, yer: "gop.carsi", saat: [hm(7), hm(18)],
    karsila: ["Bir masa dolusu fermuar. Her biri başka boy, hepsinin fiyatı aynı.", "Çuvalın dibinde küçük küçük kumaşlar. Tezgâhtar “Topla, yorgan olur” diyor."],
    isler: [
      { id: "renk", ad: "İki parça desen tuttur", dk: 20, tl: 2, etki: "m4 zi1",
        olur: ["İki ayrı topun ucunda aynı lale. Sapını da sen işleyince oldu.", "Annenin odasındaki perdeyi buldun. Avucun kadar kalmış."] },
      { id: "pay", ad: "Arta kalanı paylaştır", dk: 30, etki: "i3 v2",
        olur: ["Yamalıkları ayırdın. Kışlıkları dikenler metreyi bırakıp geldi.", "Kalan ipleri aynı poşete koydun. Boş masada koca bir gökkuşağı."] },
    ],
  },
  {
    id: "gop.cati", tur: "dernek", ad: "Yamaç Derneği", x: 46.5, y: 20.5, yer: "gop.dernek", saat: [hm(12), hm(22)],
    karsila: ["Sonbahar Apartmanı’nın sakinleri pazar filesiyle evrak getirmiş.", "Kat planı eski. En üst katta oturan, evi kâğıtta yok diye ayakta."],
    isler: [
      { id: "plan", ad: "Evlerin sırasını çiz", dk: 40, zar: ["zihin",4], etki: "zi1 i3", olmazEtki: "m-1",
        olur: ["Kapı numarası değişen üç daireyi erik ağacına göre yerleştirdin.", "Herkes penceresini tarif etti. Yokuşun iki tarafı deftere sığdı."],
        olmaz: ["Sağla solu karıştırdın. Alt komşu pencereyi sokağın karşısında buldu."] },
      { id: "kilit", ad: "Yedek anahtarları dağıt", dk: 20, etki: "v3 m3",
        olur: ["Anahtarını alan cebine koymak yerine avucunda sıktı. Son kışmış.", "Bir anahtar kaldı. Kime ait olduğunu kapıcı ilk bakışta bildi."] },
    ],
  },
  {
    id: "gop.mil", tur: "sanayi", ad: "Çark Tamir", x: 16.5, y: 9.5, yer: "gop.tamir", saat: [hm(9), hm(18)],
    karsila: ["Orhan tezgâha yer açtı. “Şu saati buradan kaldır, bekleyen bakıp duruyor.”", "Bir ayağı kısa makinenin altındaki gazete dünden kalma."],
    isler: [
      { id: "dinle", ad: "Orhan’la motoru dinle", dk: 25, biri: "gop.orhan", etki: "zi1 b3",
        olur: ["Orhan anahtarı çevirdi. “Şu tıkırtı var ya, iki haftalık uykumu aldı.”", "Bütün tezgâh sustu. İçeriden saatin tıkırtısı geldi. Orhan güldü."] },
      { id: "sira", ad: "Tamir fişlerini sırala", dk: 20, etki: "i3 v2",
        olur: ["Gelip alacakların üstüne mavi çizgi çektin. Sırada ilk kez tartışma çıkmadı.", "Fişi silinen ütünün sahibi kablodaki düğümü tarif etti. Ütü evine gitti."] },
    ],
  },
  {
    id: "gop.nikah", tur: "dugun", ad: "Sedef Düğün", x: 103.5, y: 20.5, yer: "gop.dugun", saat: [hm(16), hm(24)],
    karsila: ["Güler’in çantasında iğne, iplik, bir de sokaktaki her evin telefonu var.", "Köşeye ayrılan altı sandalye yine müziğin dibine konmuş."],
    isler: [
      { id: "masa", ad: "Güler’le yer ayır", dk: 25, biri: "gop.guler", etki: "b3 i3",
        olur: ["Yokuşu çıkamayanlara kapının önüne masa kurdunuz. İlk oyun orada başladı.", "İki masayı birleştirince küs kardeşlere ayrı ayrı servis gerekmedi."] },
      { id: "oyun", ad: "Mendili devral", dk: 30, enerji: 3, etki: "m6 ka1",
        olur: ["Sıranın sonundakiler seni başa geçirdi. Mendil zaten elindeydi.", "Müzik kesilince topukların sesi kaldı. Salon bu kez ona ayak uydurdu."] },
    ],
  },
  {
    id: "gop.cam", tur: "caybahcesi", ad: "Pul’un katlanır masaları", x: 10.5, y: 20.5, yer: "gop.cay", saat: [hm(8), hm(22)],
    karsila: ["Sabah tek masa. Memurlar öğleye çıkınca iki kişi daha iskemle taşıyor.", "Bardağın altındaki kâğıtta yarına verilecek siparişin ölçüsü var."],
    isler: [
      { id: "golge", ad: "Gölgeyi takip et", dk: 20, tl: 1, etki: "m4 e3",
        olur: ["Çayı bitirene kadar masayı üç kez taşıdın. Sonunda ağacın dibindesin.", "İkinci bardağa kalmadın. İlkini bile yarım saatlik gölgeyle içtin."] },
      { id: "cay", ad: "Boş bardakları içeri götür", dk: 15, etki: "i3 v2",
        olur: ["Tepsiye sığmayanı yan masadan biri kaptı. Merdiveni birlikte çıktınız.", "Tezgâha bıraktığın ince bellilerin içinden bir tane yüzük çıktı."] },
    ],
  },
  {
    id: "gop.sabah", tur: "lezzet", ad: "Kulp Gece Çorbası", x: 40.5, y: 20.5, yer: "gop.corba", saat: [hm(21), hm(8)],
    karsila: ["İşçiler servis bekliyor. Salim’in takımı maçın son golünü hâlâ saydırmaya çalışıyor.", "“Limonu kendin sık. Benim başparmak bu gece paydos etti.”"],
    isler: [
      { id: "tas", ad: "Yarım çorba söyle", dk: 20, tl: 4, etki: "t15 e4",
        olur: ["Yarım dediğin tası iki kulpla getirdiler. Uykun ilk kaşıkta açıldı.", "Pencere buğulandı. Son ekmekle tası sıyırırken sabahçı içeri girdi."] },
      { id: "aski", ad: "Vardiyaya bir tas bırak", dk: 10, tl: 4, etki: "v3 i2",
        olur: ["Usta kaşığı ters çevirdi. “Bunu çevirene kadar kime gittiğini sormayacaksın.”", "İlk servisin şoförü kapıyı araladı. Usta elini cebinden çıkarttı."] },
    ],
  },
];
