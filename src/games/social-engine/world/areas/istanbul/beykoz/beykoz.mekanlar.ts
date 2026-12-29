import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "byk.koru", tur: "koru", ad: "Hidiv Korusu", x: 78.5, y: 18.5, yer: "bahce", saat: [hm(7), hm(20)],
    karsila: ["Bahçıvan hortumu gömlek koluna doladı. “Üç adım dur, şu yayı geçireyim.”", "Tepede çam iğneleri birikmiş. Yokuş aşağı her adım iki kişilik."],
    isler: [
      { id: "yol", ad: "Manolyanın altına otur", dk: 30, acik: true, etki: "e4 m5",
        olur: ["Tam ayağa kalkarken bir çiçek düştü. Oturup bir tane daha bekledin.", "Koruya ilk kez bir banka kadar çıktın. Dönüşte basamakları saymadın."] },
      { id: "filiz", ad: "Kerem’e bir tohum ayır", dk: 25, biri: "byk.kerem", etki: "i3 b3",
        olur: ["Kerem tohumu iş gömleğinin kalem cebine koydu. “Eve de bir şey dikelim.”", "“Villa sahibi gördü mü?” Güldü. Sana kendi fidesinden iki yaprak verdi."] },
    ],
  },
  {
    id: "byk.kadeh", tur: "meyhane", ad: "Orsa’da akşam", x: 105.5, y: 20.5, yer: "byk.koy", saat: [hm(17), hm(1)],
    karsila: ["Sami menüyü tebeşirle yazmış. Her tabak çıktıkça bir satır siliyor.", "Son vapuru bekleyenin sandalyesi dışarı bakıyor."],
    isler: [
      { id: "izgara", ad: "Kömürde istavrit ye", dk: 40, tl: 15, etki: "t20 m4",
        olur: ["Bir tabaktan on iki balık çıktı. On üçüncü masanın altında bekliyor.", "Ortaya bir soğan indi. Yan masadan iki kişi tanıdık çıktı."] },
      { id: "tek", ad: "Masaya bir tek söyle", dk: 30, tl: 9, etki: "a1 m4",
        olur: ["Kıyıdaki kayıkların ışığı suya düştü. Elinle kapattın da masayı görebildin.", "Kadehin yarısına varmadan meze bitti. Sami turp getirdi."] },
    ],
  },
  {
    id: "byk.kule", tur: "manzara", ad: "Hisar dibinde seyir", x: 37.5, y: 20.5, yer: "byk.hisar", saat: [hm(8), hm(21)],
    karsila: ["Taşın serinliği sırtından gömleğine çıkıyor.", "Surun kıyısında dürbünlü bir adam, geçen gemilerin boyunu tahmin ediyor."],
    isler: [
      { id: "iz", ad: "Akıntıya bir yaprak bırak", dk: 20, etki: "m4 zi1",
        olur: ["Yaprak durdu, ters döndü. Bildiğin bütün yönleri yeniden düşündün.", "Derenin taşıdığı çınar yaprağını boğazdan ilk geçen tekne geri getirdi."] },
      { id: "say", ad: "Geçişleri say", dk: 20, zar: ["zihin",4], etki: "m5 zi1", olmazEtki: "m-1",
        olur: ["Güneşe tuttuğun elinin altında önce altı, sonra yedi tekne saydın.", "Aynı gemiyi ikinci defa saymadın. Dürbünlü adam usulca notunu sildi."],
        olmaz: ["Martı direğin üstüne oturdu. İki yelkenliyi birden gözden kaçırdın."] },
    ],
  },
  {
    id: "byk.cifte", tur: "spor", ad: "Göksu’da çifte", x: 25.5, y: 18.5, yer: "dere", saat: [hm(7), hm(18)],
    karsila: ["Ayla iki küreği tartıp ağır olanı kendine aldı.", "Kayıkların gölgesi köprünün altında. Kürekler kuru."],
    isler: [
      { id: "akinti", ad: "Köprüye kadar kürek çek", dk: 35, zar: ["beden",4], enerji: 5, acik: true, etki: "be1 m5", olmazEtki: "m-1",
        olur: ["Kayık gölgeden çıkınca yüzüne serin bir rüzgâr vurdu. Dönüşü ağırdan aldın.", "Kıyıdan bir el kalktı. Kayık doğrulunca iki başparmak birden havaya çıktı."],
        olmaz: ["Bir kürek önden gidince pruvası başa döndü. Köprüyü arkanda aradın."] },
      { id: "sunger", ad: "Ayla’yla kayığı kurula", dk: 20, biri: "byk.ayla", etki: "b3 v2",
        olur: ["Ayla süngeri sıktı. “Bu kadar suyu ben her sabah nereden buluyorum?”", "En dipte bir metal para buldun. Ayla çekmecedeki diğer onunu gösterdi."] },
    ],
  },
  {
    id: "byk.tat", tur: "lezzet", ad: "Eylül’de Kanlıca yoğurdu", x: 63.5, y: 20.5, yer: "byk.yogurthane", saat: [hm(8), hm(22)],
    karsila: ["Cam kâse masaya geldi. Pudra şekeri bakır kapta.", "Ercan kâseyi tezgâha ters koydu. Tek damla düşmedi."],
    isler: [
      { id: "seker", ad: "Pudra şekeri ele", dk: 15, tl: 3, etki: "t8 m4",
        olur: ["İlk kaşıkta burnun bembeyaz. Ercan peçete yerine ayna uzattı.", "Yarım kâseyi sade bıraktın. Son kaşıkta hangi tarafı sevdiğini unuttun."] },
      { id: "kase", ad: "Boş kâseleri diz", dk: 15, biri: "byk.ercan", etki: "i2 b3",
        olur: ["Ercan vurup sesine baktı. İnce sesli olanı eve götürmeni istedi.", "Onuncu camı dizdin. Tepsi doldu, vapurdan yirmi kişi daha indi."] },
    ],
  },
  {
    id: "byk.ag", tur: "balik", ad: "Kavak’ta kıyı oltası", x: 108.5, y: 20.5, yer: "byk.koy", saat: [hm(5), hm(19)],
    karsila: ["Bir sandal kadar yer buldun. Kovanın sahibi kediye hesap veriyor.", "Sami kovayı taşın üstüne koymuş. Dalga her geldiğinde bir karış yukarı alıyor."],
    isler: [
      { id: "yem", ad: "Sami’nin yanına çömel", dk: 30, zar: ["sokak",4], acik: true, etki: "m5 so1", olmazEtki: "m-1",
        olur: ["Misina parlayınca gölgeni çektin. “Sen bu işi biliyorsun.”", "Sami saati gösterdi. Deniz aynı anda iki oltaya birden cevap verdi."],
        olmaz: ["Kıyıdan çektiğin ilk şey Sami’nin geçen hafta kaybettiği şapkaydı."] },
      { id: "kova", ad: "Bırakılan ipleri topla", dk: 15, etki: "v3 i2",
        olur: ["Eline doladığın misina bir yumak tuttu. Martı o taşı hemen geri aldı.", "Kovanın dibi göründü. Paslı halkayı da kaldırınca yer açıldı."] },
    ],
  },
  {
    id: "byk.bogaz", tur: "vapurturu", ad: "Kanlıca’dan Boğaz turu", x: 51.5, y: 28.5, yer: "iskele", saat: [hm(10), hm(21)],
    karsila: ["Kaptan çaydanlığın altını kıstı. “Karşıya geçene kadar taşmasın.”", "İlk sıraya su geliyor. İkinci sırayı bilenler çoktan kapmış."],
    isler: [
      { id: "tur", ad: "Köprünün altından dön", dk: 45, tl: 7, acik: true, etki: "m8 e3",
        olur: ["Hisarın hangi burcu denize daha yakın, şimdi anladın. Dönüşte kendi gölgenizi yakaladınız.", "Vapurun izi yalının taşına değene kadar iki kez çay içtin."] },
      { id: "ses", ad: "Yalıları pencereden say", dk: 20, etki: "zi1 m2",
        olur: ["Sarı evin denize açılan kapısı varmış. Kara tarafında duvar görmüştün.", "Karşı kıyıdan saydığın on bir pencerenin biri ayna çıktı."] },
    ],
  },
  {
    id: "byk.kasir", tur: "muze", ad: "Küçüksu Kasrı", x: 6.5, y: 20.5, yer: "byk.kucuksu", saat: [hm(9), hm(17)],
    karsila: ["İçeri girenler tavana bakacağım diye eşiğe takılıyor.", "Görevli bir çift galoş uzattı. Parkeler ayağının altında ince ince konuşuyor."],
    isler: [
      { id: "oyma", ad: "Taş süsleri deftere al", dk: 35, tl: 5, etki: "zi1 m4",
        olur: ["Bir kıvrımı bitirdin, sayfa doldu. Cephede aynı kıvrım bir sıra daha gidiyor.", "Merdivenin iki yanını çizerken ilk kez aralarındaki farkı gördün."] },
      { id: "esik", ad: "Denize bakan odaya gir", dk: 15, etki: "m3",
        olur: ["Pencereyi açan olmadı. İçerisi yine de kayık sesi dolu.", "Herkes tavana baktı. Sen aynada bir baştan bir başa geçen vapuru gördün."] },
    ],
  },
  {
    id: "byk.bahar", tur: "caybahcesi", ad: "Kanlıca çınarının dibi", x: 48.5, y: 17.5, yer: "cinar", saat: [hm(7), hm(23)],
    karsila: ["Bir garson iki parmağıyla bardak sayıyor. Eli hiç aşağı inmiyor.", "Vapurdan inenlerin biri çay söylüyor, öbürü “daha yeni oturduk” diyor."],
    isler: [
      { id: "dem", ad: "Kıyıya dönüp çay iç", dk: 20, tl: 1, etki: "m4 e3",
        olur: ["Vapur iner inmez masadaki şekerlik karşı tarafa yürüdü. Kimse yadırgamadı.", "Kaşık sesine iki vapur düdüğü karıştı. Garson hesabı rüzgârdan önce getirdi."] },
      { id: "izin", ad: "Boş sandalyeyi uzat", dk: 15, etki: "i3 v2",
        olur: ["Garson sandalyenin eskiden kimin olduğunu anlatırken sahibi gelip oturdu.", "Duvar dibindeki adam yanına oturdu. Kucağındaki saksıyı üçüncü sandalyeye koydunuz."] },
    ],
  },
];
