import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "bal.kabin", tur: "teleferik", ad: "Balçova Teleferiği", x: 37.5, y: 9.5, yer: "bal.teleferik", saat: [hm(10), hm(20)],
    karsila: ["Kırmızı kabinin kapısı açıldı. Esra içeride unutulmuş bir tek eldiveni havaya kaldırdı.", "Sıradan biri “Yeşiline binelim,” dedi. İçinden bakınca hepsi mavi."],
    isler: [
      { id: "cik", ad: "Körfezi tepeden gör", dk: 25, tl: 6, acik: true, etki: "m7",
        olur: ["Önce çatılar alçaldı. Vapur, üstünde bıraktığı köpükten küçüktü.", "Gidişte gözün aşağıdaydı. Dönerken karşı kabinden bir çift el salladı."] },
      { id: "bul", ad: "Esra’yla kendi sokaklarını bul", dk: 15, biri: "bal.esra", zar: ["zihin",4], acik: true, etki: "m4 b3 zi1", olmazEtki: "b1",
        olur: ["Esra hastanenin çatısını gösterdi. Sen oradan üç sokak saydın. Balkonunda çamaşır unutmuşsun.", "Sizin evin sarı duvarı göründü. Esra “Bizim perdeyle aynı,” dedi."],
        olmaz: ["Sokağı bulana kadar kabin ormanın içine girdi. Esra inişte yeri kaptı."] },
    ],
  },
  {
    id: "bal.su", tur: "kaplica", ad: "Agamemnon Kaplıcaları", x: 21.5, y: 9.5, yer: "bal.termal", saat: [hm(8), hm(22)],
    karsila: ["Taşların arasından ılık bir buğu geçiyor. Terlikleri birbirinden ayırmak zor.", "Kilitlerin üstünde numara yerine çiçek resmi var. Seninki sümbül."],
    isler: [
      { id: "dinlen", ad: "Havuz kenarında soluklan", dk: 30, tl: 8, etki: "m6 e4",
        olur: ["Duvarda terleyen bir damla, kurnaya kadar seninle yarıştı. Bugün acelen yok.", "Sıcak taşta iki dirsek izi bıraktın. Üstlerinden ince bir su geçti."] },
      { id: "havlu", ad: "Şeniz’le havlu katla", dk: 15, biri: "bal.seniz", etki: "m3 b3",
        olur: ["Şeniz iki ucunu birden kıvırdı. Tezgâhın üstünde beyaz bir kuğu oturuyor.", "İlkini seriyorsun, Şeniz katlıyor. İkincide onun eli uzanmadan ucunu tuttun."] },
    ],
  },
  {
    id: "bal.ates", tur: "koru", ad: "Teleferik tepesi piknik alanı", x: 36.5, y: 16.5, yer: "piknik", saat: [hm(10), hm(20)],
    karsila: ["Çamların altına bir masa kurmuşlar. Rüzgâr esince bütün peçetelerin üstünde birer tuzluk.", "Duman denize doğru dönmüş. Aşağıdan gelen kabindekiler sofradakileri sayıyor."],
    isler: [
      { id: "izgara", ad: "Mangalda biber çevir", dk: 35, tl: 5, acik: true, etki: "m5 t8",
        olur: ["Biberler kabardı, ekmekler çıtırdadı. Yan masadan uzanan bir el bir avuç da kekik bıraktı.", "Şişlerin sonu gelmedi. Kendi payını iki dilim ekmeğin arasında buldun."] },
      { id: "sofra", ad: "Ayla’yla sofra kur", dk: 20, biri: "bal.ayla", acik: true, etki: "m4 b4",
        olur: ["Masa ayaklarının altını taşlarla beslediniz. Ayran artık hep senin tarafına gelmiyor.", "Ayla bir kişilik daha yer açtı. Şu kabinden inen elinde koca bir karpuzla geliyor."] },
    ],
  },
  {
    id: "bal.pedal", tur: "bisiklet", ad: "İnciraltı bisikletleri", x: 9.5, y: 25.5, yer: "bisiklet", saat: [hm(7), hm(21)],
    karsila: ["File sepette bir mandalina yuvarlanıyor. Her dönüşte zili o çalıyor.", "Sıra sıra gidonlar. Birinin aynasında koca körfez var."],
    isler: [
      { id: "orman", ad: "Kent Ormanı’nda bir tur at", dk: 25, tl: 3, enerji: 4, acik: true, etki: "m5 be1",
        olur: ["Patikadan bir tavşan geçti. Durdun. O da durdu. Yolu ilk sen verdin.", "Kıyıya varmadan tuz kokusunu aldın. Yolun kalanı ayaklarını dinlendirdi."] },
      { id: "yaris", ad: "Umut’la çizgiyi tuttur", dk: 15, zar: ["beden",4], biri: "bal.umut", enerji: 3, acik: true, etki: "m5 b3 be1", olmazEtki: "b2",
        olur: ["Ön tekerin çizgiye dokundu. Umut gülüp ayağını yere koydu. “Bu el sende.”", "Virajda dizini topladın. Umut geride kaldı, gülüşü önden geldi."],
        olmaz: ["Lastiğin çizgiden çıktı. Umut kendi çizgisini de aynı yerden eğri çekti."] },
    ],
  },
  {
    id: "bal.dem", tur: "caybahcesi", ad: "İnciraltı çay bahçesi", x: 33.5, y: 26.5, yer: "bahce", saat: [hm(7), hm(24)],
    karsila: ["Masanın gölgesi yer değiştirdikçe sandalyen denize biraz daha yaklaşıyor.", "Bir kaşık sesi, iki vapur düdüğü. Pembe ne içeceğini uzaktan sordu."],
    isler: [
      { id: "ince", ad: "Pembe’yle çay iç", dk: 20, tl: 2, biri: "bal.pembe", etki: "m4 b3",
        olur: ["Pembe şekeri tabağa koydu. “Erirse bitiyor, böyle bütün gün benimle.”", "Masadaki gazeteyi ikiye ayırdınız. Senin payına dünkü bulmaca düştü."] },
      { id: "cam", ad: "Kıyıda bir masa bekle", dk: 15, etki: "m3",
        olur: ["İki kişilik masa kalktı. Tabağına gevreğin susamı dökülmüş. Masayı martıyla paylaştın.", "Ön sıraya oturana kadar güneş battı. Koyu laciverdin de hatırı varmış."] },
    ],
  },
  {
    id: "bal.tabldot", tur: "lezzet", ad: "Dolu Kepçe öğrenci sırası", x: 49.5, y: 20.5, yer: "bal.lokanta", saat: [hm(11), hm(22)],
    karsila: ["Sıranın başında üç çeşit yemek, sonunda elli çeşit ders notu var.", "Bugün pilavın altında nohut saklı. Aşçı son kepçeyi senin için ters çevirdi."],
    isler: [
      { id: "ye", ad: "Tabldot al", dk: 20, tl: 5, etki: "t20 m3",
        olur: ["Yoğurt kabına kadar sıyırdın. Arkadan bir ses geldi. “Geçtin mi bari?”", "Pilav dağının arkasında küçük bir irmik helvası çıktı. Birden sofranın havası değişti."] },
      { id: "yer", ad: "Masada bir kişilik yer aç", dk: 10, etki: "m4",
        olur: ["Çantanı dizine aldın. Az sonra aynı masada üç ayrı bölümün sınav takvimi açıktı.", "Çorbasıyla ayakta kalanın tepsisini tuttun. “Seneye de buradayız,” dedi."] },
    ],
  },
  {
    id: "bal.rampa", tur: "manzara", ad: "Üçkuyular feribot seyri", x: 102.5, y: 29.5, yer: "iskele", saat: [hm(6), hm(23)],
    karsila: ["Rampanın sacı her tekerlekte ayrı ses veriyor. Cüneyt kulübenin camını açtı.", "Arabalı yanaşıyor. En öndeki bisikletli iki eliyle şapkasını tutuyor."],
    isler: [
      { id: "say", ad: "Cüneyt’le son arabayı kestir", dk: 15, biri: "bal.cuneyt", etki: "m4 b2",
        olur: ["Beyaz kamyonetin arkasından küçücük bir otomobil de sığdı. Tahminin tuttu.", "Sıradaki minibüs durdu. Cüneyt “Ben o aynayı saymamıştım,” dedi."] },
      { id: "seyir", ad: "Karşı kıyıyı seyret", dk: 15, etki: "m4",
        olur: ["Kıyıda aynı anda iki sarı ışık yandı. Birisi yola çıktı, öbürü iskeleymiş.", "İki vapur ortada buluştu. Deniz bir anlığına kareli defter gibi oldu."] },
    ],
  },
];
