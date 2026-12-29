import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "kzg.parsel", tur: "dernek", ad: "Bostan nöbeti", x: 54.5, y: 18.5, yer: "bostan", saat: [hm(7), hm(20)],
    karsila: ["Figen çizelgeyi taşla bastırdı. Kalan tek boşluk pazar sabahı.", "Çitin bu yanında üç kişi, öbür yanında bir karış gölge var."],
    isler: [
      { id: "kura", ad: "Figen’le kura kâğıdı katla", dk: 25, biri: "kzg.figen", etki: "m4 b4",
        olur: ["Kâğıdın köşesinden numara görünmesin diye hepsini bir kez daha katladınız.", "Figen ilk kâğıdı sana açtırdı. Yıllardır bekleyen komşunun adı çıktı."] },
      { id: "sula", ad: "Fidelerin dibini sula", dk: 35, enerji: 4, acik: true, etki: "m5",
        olur: ["Damağında sabahtan beri bekleyen toz kokusu yerini ıslak toprağa bıraktı.", "İlk kovayı zor taşıdın. İkincisine yandaki parsel de el attı."] },
    ],
  },
  {
    id: "kzg.sokak", tur: "sahne", ad: "Üryanizade’de çekim", x: 37.5, y: 17.5, yer: "set", saat: [hm(8), hm(21)],
    karsila: ["“Ses!” denince karşı balkonun mandalları bile sustu.", "Sokağın iki ucunda da aynı adam bekliyor sandın. Biri dün çekilmiş afişmiş."],
    isler: [
      { id: "gec", ad: "Kadraja girmeden eve geç", dk: 25, zar: ["karizma",4], etki: "m4 ka1", olmazEtki: "m-1",
        olur: ["Çamaşır sepetinin arkasından yürüdün. Yönetmen bir baş hareketiyle teşekkür etti.", "Gölgen duvarın öteki tarafında kaldı. Çekim ilk seferde bitti."],
        olmaz: ["Bütün mahalle ekranda senin kolu tanıdı."] },
      { id: "klaket", ad: "Klaket tut", dk: 20, etki: "m3",
        olur: ["Tahtayı kapatınca bir pencere açıldı. İçeriden “çay kaç tane” diye sordular.", "Kırk dakikadır ilk kez sette herkesin elinde bir iş vardı."] },
    ],
  },
  {
    id: "kzg.dal", tur: "lezzet", ad: "Çınarın altında kahvaltı", x: 104.5, y: 17.5, yer: "cinar", saat: [hm(6), hm(16)],
    karsila: ["Bir dal iki masanın arasına girmiş. Hakan gelenleri boy sırasına göre oturtuyor.", "Simit kuşlara, susam sofraya, gölge arka masaya düştü."],
    isler: [
      { id: "sepet", ad: "Salatalığı soydurmadan iste", dk: 35, tl: 12, etki: "t34 m4",
        olur: ["Bıçağın sırtıyla ikiye ayırdın. Çıt sesi yan masanın siparişini değiştirdi.", "Bir dilim beyaz peynirle ekmeğin arasına koydun. Çayını unuttun."] },
      { id: "golge", ad: "Hakan’la masayı gölgeye çek", dk: 20, biri: "kzg.hakan", etki: "b3 m4",
        olur: ["Herkes bardağını kaldırdı. Masa bir karış ilerledi.", "Ağaçla pazarlık ettiniz. Bir bacağı güneşte bıraktınız."] },
    ],
  },
  {
    id: "kzg.koru", tur: "koru", ad: "Fethi Paşa Korusu", x: 5.5, y: 9.5, yer: "kzg.konak", saat: [hm(7), hm(22)],
    karsila: ["Köşkün önünde yüzü denize dönük tek bir bank boş.", "İlk yokuşta sokak sesi bitti. Sonrasında ayağının altındaki dalları duyuyorsun."],
    isler: [
      { id: "iz", ad: "Cemal’le yaprakları ayır", dk: 25, biri: "kzg.cemal", etki: "b3 zi1",
        olur: ["Cemal ikisini üst üste koydu. Benzer sandığın iki yaprağın dişleri başka başka.", "“Adını bilmek şart değil, gölgesini tanısan yeter.” Çınarı o gün öğrendin."] },
      { id: "seyir", ad: "Köşkün önünde dinlen", dk: 30, acik: true, etki: "m5",
        olur: ["İki ağacın arasından bir vapur geçene kadar oturdun.", "Yokuşta ısınan yüzünü tepede bekleyen rüzgâr serinletti."] },
    ],
  },
  {
    id: "kzg.camci", tur: "atolye", ad: "Üfle Cam", x: 63.5, y: 20.5, yer: "kzg.cam", saat: [hm(10), hm(19)],
    karsila: ["Günün ışığı raftaki on iki küçük kâseden geçip duvarda bir gökkuşağı yapmış.", "Cavit Usta en son yaptığı kuşu diğerlerine sırtı dönük koymuş."],
    isler: [
      { id: "diz", ad: "Cavit’le camları tona göre diz", dk: 25, biri: "kzg.cavit", zar: ["zihin",4], etki: "b4 zi1", olmazEtki: "m-1",
        olur: ["Birbirine en yakın iki maviyi camın önünde ayırdın. Usta yerlerini işaretledi.", "Son iki parça sarının arasına girince rafın gölgesi yeşil oldu."],
        olmaz: ["Morun arasına bir lacivert karışmış. Güneş vurunca ortaya çıktı."] },
      { id: "kus", ad: "Camdan kuş seç", dk: 15, tl: 5, etki: "m4",
        olur: ["Başını yana eğmiş küçük kuşu iki kat kâğıda sardılar.", "Bir tanesinin kuyruğu kıvrık kaldı. Sen de onu aldın."] },
    ],
  },
  {
    id: "kzg.gezi", tur: "vapurturu", ad: "İskeleden kıyı gezisi", x: 21.5, y: 27.5, yer: "iskele", saat: [hm(9), hm(20)],
    karsila: ["İbrahim bir eliyle çantaları, öbür eliyle sandalı işaret ediyor.", "Kıyıya dizilen ahşap evlerin arasında vapur bekleyenleri seçebiliyorsun."],
    isler: [
      { id: "kapi", ad: "Saray kapısına kadar git", dk: 45, tl: 9, acik: true, etki: "m5",
        olur: ["Dert ettiğin yokuşlar suyun üzerinden görünmüyor. Sarayın kapısıysa tam karşında.", "Köprünün gölgesine girince yüzüne vuran güneş bir nefesliğine kesildi."] },
      { id: "isim", ad: "İbrahim’e yalıları sor", dk: 20, biri: "kzg.ibrahim", etki: "b3 m4",
        olur: ["İbrahim isim yerine renk saydı. “Sarıdan sonra iki beyaz.”", "Bir zamanlar penceresinden ekmek uzatan yalıyı ilk bakışta buldu."] },
    ],
  },
  {
    id: "kzg.duvar", tur: "manzara", ad: "Beylerbeyi deniz kapısı", x: 82.5, y: 20.5, yer: "kzg.saray", saat: [hm(7), hm(23)],
    karsila: ["Kapının iki yanında aynı taş çiçek. Güneş bir tanesinin yapraklarını açmış.", "Gölgedeki oymaları seçmek için birkaç adım geriye gittin."],
    isler: [
      { id: "ciz", ad: "Kapının desenini deftere al", dk: 25, acik: true, etki: "zi1 m3",
        olur: ["Çizgilerin ucu bir yaprağa çıkıyor. İlkini bitirince ikincisini bakmadan çizdin.", "İki kanadı aynı sandın. Defterdeki küçük farkı dönüp yerinde buldun."] },
      { id: "bekle", ad: "Köprünün ışıklarını say", dk: 15, saat: [hm(19), hm(23)], etki: "m3",
        olur: ["Bir gemi bacası araya girdi. Sayı koptu, baştan başladın.", "Kırmızı ışığın suda uzadığı yere ince bir çizgi çekti geçen tekne."] },
    ],
  },
  {
    id: "kzg.kiyi", tur: "balik", ad: "Kürek Balık", x: 97.5, y: 20.5, yer: "kzg.balik", saat: [hm(11), hm(22)],
    karsila: ["Masadaki kâğıt örtüye birisi koyun şeklini çizmiş.", "Irmak tezgâhtan “limonu kim unuttu” diye seslendi. Üç el birden kalktı."],
    isler: [
      { id: "ekmek", ad: "Kılçıksız bir dürüm söyle", dk: 20, tl: 8, etki: "t23 m3",
        olur: ["Roka o kadar bol ki ilk iki lokmada sadece bahçeyi tattın.", "Yürüyerek yersin sandın. İlk bankta ekmeğin iki ucunu topladın."] },
      { id: "kagit", ad: "Irmak’la külah katla", dk: 15, biri: "kzg.irmak", etki: "b3 m3",
        olur: ["Sen katladıkça Irmak birini alıp tezgâha dizdi. Sıradakiler patates bekliyor.", "Son kâğıttan bir tekne çıktı. Irmak bahşiş kutusuna koydu."] },
    ],
  },
  {
    id: "kzg.cesme", tur: "ziyaret", ad: "Ayazma avlusu", x: 54.5, y: 9.5, yer: "kzg.rum", saat: [hm(9), hm(17)],
    karsila: ["Taş duvarın gölgesinde küçük bir avlu açıldı. Trafiğin sesi dışarıda kaldı.", "Kapının yanındaki yazıyı okumak için bir an durdun."],
    isler: [
      { id: "gez", ad: "Avluda sessizce dolaş", dk: 15, etki: "m3",
        olur: ["Duvar dibindeki sardunyalara taze toprak konmuş. Bir yaprak taşın üstüne düşmüş.", "Pencereden renkli bir ışık çizgisi geçti. Bir süre aynı yerde durdun."] },
      { id: "su", ad: "Suyun sesini dinle", dk: 20, etki: "m4",
        olur: ["Bir damlanın taşı bulmasını bekledin. Omuzların gevşedi.", "Yola döndüğünde içerideki serinlik ellerinde kalmıştı."] },
    ],
  },
];
