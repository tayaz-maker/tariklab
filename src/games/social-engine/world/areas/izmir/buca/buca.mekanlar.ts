import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "buc.tribun", tur: "hipodrom", ad: "Şirinyer Hipodromu", x: 13.5, y: 20.5, yer: "buc.hipodrom", saat: [hm(13), hm(22)],
    karsila: ["Son virajı en iyi gören basamakta iki kişi bir dürbünü paylaşıyor.", "Anons kesildi. Çim kokusu geldi, herkes birden ayağa kalktı."],
    isler: [
      { id: "izle", ad: "Ferdi’yle tribüne çık", dk: 35, biri: "buc.ferdi", etki: "m5 b3",
        olur: ["Ferdi atları renklerinden tanıyormuş. Sen bir tek en arkadakinin kuyruğunu seçtin.", "Nal sesleri önce aşağıdan geldi. Geçip gittiler, göğsünde bir süre daha koştu."] },
      { id: "tahmin", ad: "Kâğıda sıralama tahmini yaz", dk: 20, zar: ["zihin",5], etki: "zi1 m3", olmazEtki: "m1",
        olur: ["İlk iki tuttu. Cebinden bir kalem daha çıktı, yanındakine uzattın.", "İç kulvardaki son anda öne çıktı. Çizdiğin okun üstüne küçük bir yıldız koydun."],
        olmaz: ["Üçünü de tersten tutturmuşsun. Kâğıdı çevirip bir kez daha baktın."] },
    ],
  },
  {
    id: "buc.sahil", tur: "koru", ad: "Buca Gölet", x: 106.5, y: 19.5, yer: "pedalbot", saat: [hm(8), hm(23)],
    karsila: ["Rüzgâr dönünce bütün teknelerin burnu birden sana döndü.", "Masanın ayağında çamur kurumuş. Biri gazetenin ucunu sıkıştırmış."],
    isler: [
      { id: "tur", ad: "Kıyıyı Füsun’la dolaş", dk: 35, biri: "buc.fusun", acik: true, etki: "b4 m4",
        olur: ["Bir ağaçtan öbürüne yürürken fark etmedin. Su şimdi sağında kalmış.", "“Bu sefer şu çıkıntıya kadar.” Füsun’un çıkıntı dediği yer karşı kıyı."] },
      { id: "pedal", ad: "Pedallı tekneye bin", dk: 25, tl: 6, acik: true, enerji: 4, etki: "m6 be1",
        olur: ["İkide bir sola kırdın. İskeledeki adam “Öbür ayağın da var” diye seslendi.", "Suya düşen anahtarlığın köpüktenmiş. Yanından iki kez geçip üçüncüde aldın."] },
    ],
  },
  {
    id: "buc.bahce", tur: "okulbahcesi", ad: "Buca Eğitim Fakültesi", x: 98.5, y: 9.5, yer: "buc.egitim", saat: [hm(8), hm(20)],
    karsila: ["Köşkün önünde biri tahtaya bakmadan tebeşirle daire çizmeye çalışıyor.", "Taş merdivenlere üç çanta serilmiş. Arada bir dilim börek duruyor."],
    isler: [
      { id: "ders", ad: "Tuba’nın ders provasını dinle", dk: 25, biri: "buc.tuba", etki: "m3 b3 zi1",
        olur: ["Tuba “Soru var mı?” dedi. Parmağın kalkınca heyecandan kendi defterini kapattı.", "Son cümleyi iki kere okuttu. Sen de en arkadaki sıra kadar uzaktan dinledin."] },
      { id: "iz", ad: "Rüzgârgülünü çiz", dk: 15, etki: "zi1 m3",
        olur: ["Kalemden iki çizgi çıktı. Horoz sana döndüğünde kuyruğunu tamamladın.", "Kâğıdın altında unutulmuş bir şiir çıktı. Horozun ayakları mısraya bastı."] },
    ],
  },
  {
    id: "buc.kosk", tur: "muze", ad: "Forbes Köşkü’nde mimari gezi", x: 48.5, y: 9.5, yer: "buc.forbes", saat: [hm(10), hm(17)],
    karsila: ["Bahçe yolu kıvrılınca kulenin köşeleri tek tek göründü.", "Kapıda eski bir fotoğraf uzattılar. Altına tek kelime yazmışlar. “Bul.”"],
    isler: [
      { id: "cephe", ad: "Fotoğrafın çekildiği yeri bul", dk: 20, zar: ["zihin",4], etki: "m4 zi1", olmazEtki: "m1",
        olur: ["Kemerin içinden görünen pencereyi tutturunca kalan her şey yerine oturdu.", "Aynı saçak, aynı merdiven. Bir tek ortasına yeni bir ağaç girmiş."],
        olmaz: ["Üç pencereyi de saydın. Fotoğrafı ters tutmuşsun."] },
      { id: "sokak", ad: "Eski evlere kadar yürü", dk: 25, acik: true, etki: "m4",
        olur: ["Bir sokağın öbür ucunda aynı demir işçiliği. Bu kez boya deniz mavisi.", "Yerdeki karonun eşi kırk adım sonra çıktı. İlkini görmesen basıp geçerdin."] },
    ],
  },
  {
    id: "buc.tas", tur: "ziyaret", ad: "Buca Protestan Baptist Kilisesi", x: 75.5, y: 9.5, yer: "buc.kilise", saat: [hm(10), hm(17)],
    karsila: ["Bahçede yapraklar toplanıyor. Ziyaret saati kapının yanında yazılı.", "Girişte bir görevli selam verdi, ahşap sıraları gösterdi."],
    isler: [
      { id: "gezi", ad: "İzin alıp yapıyı gez", dk: 15, etki: "m3 zi1",
        olur: ["Yüksek kemerlerin altında birkaç adım yürüdün. Vitrayın rengi taş zeminde kaldı.", "Görevli kemerli pencerenin taş sırasını gösterdi. Dışarıdan yalnız üstü görünüyormuş."] },
      { id: "yaprak", ad: "Bahçedeki yaprakları topla", dk: 20, etki: "v3 i1",
        olur: ["Çit dibinde kurumuş yaprak kalmadı. Görevli eldivenlerini almana yardım etti.", "Bahçeyi iki kişi temizlediniz. Çıkarken süpürgeyi yerine astın."] },
    ],
  },
  {
    id: "buc.pazar", tur: "pazar", ad: "Şirinyer Pazarı", x: 34.5, y: 15.5, yer: "pazar", saat: [hm(7), hm(19)],
    karsila: ["“Yarım kilo demiştin değil mi?” Elindeki kese çoktan kabarmış.", "Tezgâhın bir ucunda otlar, öbür ucunda kırk çeşit mandal."],
    isler: [
      { id: "ot", ad: "Otların adını öğren", dk: 15, etki: "zi1 m3",
        olur: ["Birinin sapını çıt diye kırdı. “Kokusundan çıkar şimdi.” Çıkardın.", "Ebegümeciyle radikayı ayırdın. Pazarcı ikisini de aynı torbaya doldurdu."] },
      { id: "kasa", ad: "Neriman’ın pazarını taşı", dk: 25, biri: "buc.neriman", enerji: 3, etki: "b4 v2",
        olur: ["“Çantanın altını tut.” Kasanın içindeki son şeftaliyi de ezmeden çıkardınız.", "Neriman merdivenin başında durdu. “Geldik. Hadi çay.”"] },
    ],
  },
  {
    id: "buc.sogus", tur: "lezzet", ad: "Keskin Söğüş", x: 27.5, y: 20.5, yer: "buc.sogus", saat: [hm(11), hm(1)],
    karsila: ["Nihat bıçağı tezgâha bıraktı. “Kimyon bol mu?”", "Soğanı ayrı isteyenler sıranın sağında birikmiş."],
    isler: [
      { id: "ekmek", ad: "Yarım ekmek söyle", dk: 15, tl: 6, etki: "m4 t18",
        olur: ["Kâğıdın köşesini içe kıvırdın. Son domates tam oraya düştü.", "Lokmayı aldığın an Nihat başını salladı. “Acıyı sonra da ekleriz.”"] },
      { id: "lava", ad: "Nihat’la kepenk önü molası ver", dk: 20, biri: "buc.nihat", tl: 5, etki: "m3 t11 b2",
        olur: ["Nihat bir dürümü kesti. “Yarım saat kaldı, bir de bizim karnımız doysun.”", "Kaldırıma iki tabure attınız. Sıradakiler de oturunca masayı dışarı aldınız."] },
    ],
  },
  {
    id: "buc.paten", tur: "spor", ad: "Hasanağa Bahçesi", x: 75.5, y: 19.5, yer: "hasanaga", saat: [hm(7), hm(22)],
    karsila: ["Paten tekeri taş aralarında bir an duraksıyor. Tolun arkandan yetişti.", "Çınarların altında düz bir çizgi var. Tekerlerin parlatmış olduğu yol."],
    isler: [
      { id: "don", ad: "Tolun’la pistte dön", dk: 30, biri: "buc.tolun", acik: true, enerji: 4, etki: "m5 b3 be1",
        olur: ["Tolun’un izinden gittin. O kenara çekilince bir tur da sen önden götürdün.", "Korkuluğu bırakınca hızın azaldı. Tolun bakışını yola çevirdi."] },
      { id: "say", ad: "Koşu yolunda tur say", dk: 20, acik: true, enerji: 3, etki: "m3 s1",
        olur: ["İlk turda yerdeki kozalağı işaret koydun. Dönüşte bir sincap almış.", "Her dönüşte çeşmeden bir avuç su. Üçüncüde yüzüne de çarptın."] },
    ],
  },
];
