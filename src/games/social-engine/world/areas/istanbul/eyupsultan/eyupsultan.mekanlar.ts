import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "eyp.kabin", tur: "teleferik", ad: "Eyüp’ten Pierre Loti’ye", x: 91.5, y: 17.5, yer: "teleferik", saat: [hm(8), hm(22)],
    karsila: ["Kabinin camı sabahın serinliğini tutmuş. İçeri dört kişi daha buyur ettiler.", "Sıradakiler yukarı bakınca sen de başını kaldırdın. İki kabin karşılaştı."],
    isler: [
      { id: "bin", ad: "Kabinle tepeye çık", dk: 20, tl: 3, acik: true, etki: "m6",
        olur: ["Çınarların üstünden yükseldin. İskele, vapur, Haliç aynı pencereye sığdı.", "Direği aşınca gölgen servilerin üzerine düştü. Altından bir tramvay geçti."] },
      { id: "saadet", ad: "Saadet’le sırayı toparla", dk: 15, biri: "eyp.saadet", etki: "m3 b4",
        olur: ["Ayrı kalan aileyi aynı kabinde buluşturdunuz. Camdan el salladılar.", "Saadet’le sekize kadar saydınız. En öndeki çift sırayı bir sonrakine bıraktı."] },
    ],
  },
  {
    id: "eyp.kabir", tur: "ziyaret", ad: "Eyüp Sultan Türbesi", x: 66.5, y: 8.5, yer: "eyp.turbe", saat: [hm(8), hm(18)],
    karsila: ["Sokağın kalabalığı avluda birden sessizleşti.", "Kapı önündeki sırada herkes öndekine biraz yer bırakmış."],
    isler: [
      { id: "ziyaret", ad: "Sıran gelince ziyaret et", dk: 25, etki: "v2 m4",
        olur: ["Eşikte bir an durdun. Çıkarken içeri girecek olana yol verdin.", "Ellerini açan bir ziyaretçinin yanında sessizce bekledin."] },
      { id: "bekle", ad: "Avluda dinlen", dk: 15, etki: "m4",
        olur: ["Çınar gölgesi ayaklarının ucuna kadar geldi.", "Uzakta bir güvercin havalandı. Taşların üstünde gölgesi kaldı."] },
    ],
  },
  {
    id: "eyp.topac", tur: "atolye", ad: "Topaç’ın talaş kokusu", x: 34.5, y: 9.5, yer: "eyp.mulk", saat: [hm(9), hm(18)],
    karsila: ["Usta avucuna iki parça tahta koydu. “Hangisi hafif?”", "Kırmızı, sarı, mavi. Raftaki her oyuncakta bu renklerden biri eksik."],
    isler: [
      { id: "dene", ad: "İpi dengeli sar", dk: 20, zar: ["zihin",4], etki: "m4 zi1", olmazEtki: "m-1",
        olur: ["Usta dükkânın eşiğine bıraktı. Topaç iki sokağın sesini bastırdı.", "İpin ucunu başparmağından kurtardın. Renkler bir çember oldu."],
        olmaz: ["İp bir karış kısa kaldı. Topaç yan yatıp kapı altına girdi."] },
      { id: "vedat", ad: "Vedat’la renk seç", dk: 25, biri: "eyp.vedat", etki: "m4 b4",
        olur: ["İkinizin seçtiği iki renk dönünce üçüncü bir renk verdi.", "“Maviyi de ben eklerim.” Vedat tahta kuşun kanadına bir çizgi çekti."] },
    ],
  },
  {
    id: "eyp.pay", tur: "dernek", ad: "İmaretin avlusu", x: 75.5, y: 8.5, yer: "eyp.imaret", saat: [hm(8), hm(17)],
    karsila: ["Hasan kapları üst üste dizerken kimin ne alacağını bir kâğıda yazmış.", "Bir tepsi daha çıktı. Avludaki boşluk hemen doldu."],
    isler: [
      { id: "tasi", ad: "Hasan’la kap taşı", dk: 25, enerji: 3, biri: "eyp.hasan", etki: "v2 b3",
        olur: ["Üst üste gelen kapakların sesi sokak sonuna kadar sizinle geldi.", "“Şunu da alalım.” Hasan son kabı kendi taşıdı, sen kapıyı tuttun."] },
      { id: "bez", ad: "Örtüleri katla", dk: 15, etki: "m3 v1",
        olur: ["Yıkanan bezler ipten indi. Güneş kokusu ellerine sindi.", "İki örtüden bir bohça yaptın. İçine kaşıkları dizdiler."] },
    ],
  },
  {
    id: "eyp.seyir", tur: "caybahcesi", ad: "Pierre Loti’de çay", x: 99.5, y: 7.5, yer: "eyp.tepe", saat: [hm(7), hm(23)],
    karsila: ["Taylan masaya iki bardak koydu. Manzarayı görünce sayı sormayı unutmuşsun.", "Karşı kıyıdaki ilk ışıklar henüz çaya vuruyor."],
    isler: [
      { id: "dem", ad: "Çayını alıp Haliç’e dön", dk: 25, tl: 3, etki: "m5",
        olur: ["Bir vapurun dönüşünü başından sonuna izledin. Çayın tam içilecek sıcaklığa geldi.", "Üstten bakınca köprülerin arasındaki su rengi bile değişiyor."] },
      { id: "tepsi", ad: "Taylan’a tepsiyi ver", dk: 15, biri: "eyp.taylan", etki: "m3 b3",
        olur: ["Boş bardakları topladın. Sonuncunun altında eve götürülecek alışveriş listesi vardı.", "Taylan tepsiyi aldı. Sonraki masaya eliyle seni gösterdi. “Sağ olsun.”"] },
    ],
  },
  {
    id: "eyp.tat", tur: "lezzet", ad: "Meydan lokması", x: 64.5, y: 19.5, yer: "lokma", saat: [hm(10), hm(21)],
    karsila: ["Kazanın başında kaşıklar çalışıyor. Herkesin elinde iki kat kâğıt.", "“Acele etme, ortası sıcak.” Şerbetin kokusu üstüne sindi."],
    isler: [
      { id: "ye", ad: "Sıraya gir", dk: 15, etki: "t8 m4",
        olur: ["İlk lokmayı üfledin. İkincisi çoktan avucunun içine şerbet bırakmıştı.", "Kâğıdını dürüp cebine koydun. Arkandakine peçete uzattın."] },
      { id: "dagit", ad: "Kâğıtları ikiye katla", dk: 25, enerji: 2, etki: "v2 m3",
        olur: ["Bir tepsi bittiğinde sen çoktan bir sonrakinin kâğıtlarını hazırlamıştın.", "Kafiledeki son iki kişi de yetişti. Kazanın başında rahat bir nefes aldılar."] },
    ],
  },
  {
    id: "eyp.kutu", tur: "pazar", ad: "Oyuncakçılar Çarşısı", x: 45.5, y: 20.5, yer: "eyp.han", saat: [hm(8), hm(19)],
    karsila: ["Tahta arabaların tekeri tezgâhın başından sonuna kadar dönüyor.", "Bir dükkânda tahta kuş, öbüründe incecik bir tef sesi var."],
    isler: [
      { id: "kus", ad: "Eş kanatları bul", dk: 25, zar: ["zihin",4], etki: "m4 zi1", olmazEtki: "m-1",
        olur: ["Usta aynı dalın iki yanını ayırmış. Halkaları üst üste getirince tam oturdu.", "Bir çift kanat buldun. Kuşun gövdesi ipte dengede kaldı."],
        olmaz: ["Bir kanat ağır bastı. Tahta kuş başını tezgâha dayadı."] },
      { id: "bak", ad: "Tezgâhları dolaş", dk: 15, etki: "m3",
        olur: ["Aynı oyuncağın üç ayrı ustadan çıktığını tekerleklerinden anladın.", "Eskiden yalnız ipi olan tahta atın artık püskülü de var."] },
    ],
  },
  {
    id: "eyp.su", tur: "koru", ad: "Haliç kıyı parkı", x: 57.5, y: 27.5, yer: "iskele", saat: [hm(8), hm(19)],
    karsila: ["İskelenin sağında iki boş sandal birbirine hafifçe vuruyor.", "Vapurun kapısı açılınca ilk sıradakiler çantalarını topladı."],
    isler: [
      { id: "gez", ad: "Kıyı parkında yürü", dk: 35, enerji: 3, acik: true, etki: "m6",
        olur: ["Vapur köprünün altına girince arkasında bıraktığı köpüğü izledin.", "Bankın bir ucuna oturdun. Başka bir yolcu gelip manzarayı seninle paylaştı."] },
      { id: "selim", ad: "Selim’le iskeleleri say", dk: 15, biri: "eyp.selim", etki: "m3 b3",
        olur: ["Selim mendilini açtı. Kalemi olmadığı için dönüşleri parmağıyla çizdi.", "Birini atladın. Selim sırf onun için kıyıdan bir daha başladı."] },
    ],
  },
  {
    id: "eyp.golge", tur: "manzara", ad: "Şadırvan gölgesi", x: 52.5, y: 17.5, yer: "sadirvan", saat: [hm(6), hm(23)],
    karsila: ["Taşların arasından bir avuç buğday yuvarlanıyor.", "Suyun sesi meydandaki bütün adımların arasında duyuluyor."],
    isler: [
      { id: "otur", ad: "Çınarın dibine otur", dk: 15, etki: "m3 e3",
        olur: ["İnce bir yaprak omzuna kondu. Bir süre kıpırdamadın.", "Yolunu arayan iki kişi yanına oturdu. Birlikte kalktınız."] },
      { id: "kanat", ad: "Güvercinleri seyret", dk: 15, acik: true, etki: "m3",
        olur: ["Meydan boş göründü, sonra aynı anda yüz kanat yere indi.", "Bir güvercin gölgeni takip etti. Sen durunca o da durdu."] },
    ],
  },
];
