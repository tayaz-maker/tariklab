import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "emg.gezi", tur: "koru", ad: "Emirgan Korusu’nda lale yolu", x: 73.5, y: 16.5, yer: "lale", saat: [hm(6), hm(20)],
    karsila: ["Eldivenini arayan bir bahçıvan eğilip her sapın altına bakıyor.", "Kapıda iki harita var. Birinde yollar, öbüründe çiçek açan yerler."],
    isler: [
      { id: "gec", ad: "Üç köşkü dolaş", dk: 35, acik: true, etki: "m6 e3",
        olur: ["En kestirme yol en uzun sürdü. Her dönemecinde bir bank var.", "Sarı Köşk’ün arkasında gözden kaybettiğin sincabı Beyaz’da buldun."] },
      { id: "dik", ad: "Remzi’yle tabelaları oku", dk: 25, biri: "emg.remzi", saat: [hm(15), hm(19)], etki: "i3 b3",
        olur: ["“En zoru bu” dedi Remzi. Son hecede güldünüz, ikiniz de yanlış söylediniz.", "Bahçıvan tabelayı çevirdi. Arkasında o sabah esen rüzgârın yönü yazılı."] },
    ],
  },
  {
    id: "emg.masa", tur: "caybahcesi", ad: "Çınaraltı’nda ilk dem", x: 36.5, y: 20.5, yer: "emg.cay", saat: [hm(6), hm(23)],
    karsila: ["Ali ilk bardağı çınarın köküne boşalttı. “Onun yeri sabit.”", "Dalların arasında bir boşluk var. Güneş tam senin masaya tutuyor."],
    isler: [
      { id: "ince", ad: "Kıyıya bir açık çay iste", dk: 20, tl: 1, etki: "m4 e2",
        olur: ["Şekeri dilinin üstünde tuttun. Karşıda Kanlıca iskelesi bir görünüp bir kayboldu.", "Kaşık gelmedi. Bardağını azar azar sallarken önünden üç vapur geçti."] },
      { id: "dem", ad: "Ali’nin tepsisine yer aç", dk: 20, biri: "emg.ali", saat: [hm(7), hm(15)], etki: "b3 i2",
        olur: ["Boşalan ilk tabak pencere önüne gitti. Ali oraya hep serçeler için su koyarmış.", "Masada küçücük bir yer açtın. Ali o yere tam yedi bardak sığdırdı."] },
    ],
  },
  {
    id: "emg.olta", tur: "balik", ad: "Baltalimanı’nda kıyı avı", x: 21.5, y: 20.5, yer: "emg.balik", saat: [hm(5), hm(18)],
    karsila: ["Kıyıdaki üç oltanın sahipleri tek gazetenin arkasına sığınmış.", "Rüzgâr misinada uğulduyor. Balıkçı kepinin kulaklarını indirdi."],
    isler: [
      { id: "bekle", ad: "Akıntının kırılmasını bekle", dk: 40, zar: ["sokak",4], acik: true, etki: "m5 so1", olmazEtki: "m-1",
        olur: ["İp birden gevşedi. Komşun kepçeyle yanaştı, kovada ilk defa ses var.", "Yemliğini toplarken kamış eğildi. Eve dönenler kovana bakıp geri geldi."],
        olmaz: ["Suyun yüzü duruldu. İki saat önceki ekmek parçası aynen geri geldi."] },
      { id: "pay", ad: "Yedek tabureyi uzat", dk: 20, etki: "i2 v3",
        olur: ["Bastonunu telin kenarına koyan adam sana çay söyledi. Dizleri de dinlendi.", "Tabureyi alan kova uzattı. Dirseklerin ilk defa bir yere dayandı."] },
    ],
  },
  {
    id: "emg.rakim", tur: "manzara", ad: "Pembe Köşk’ten Boğaz", x: 75.5, y: 9.5, yer: "emg.pembe", saat: [hm(9), hm(19)],
    karsila: ["Rüzgâr önce köşkün köşesini dönüyor, sonra eteğini yakalıyor.", "İki kişi İstanbul’u arkalarına almış, karşıdaki sincaba bakıyor."],
    isler: [
      { id: "dur", ad: "Saçağın altından kıyıya bak", dk: 25, etki: "m5 e3",
        olur: ["Bir vapurun bacası ağaçların arasından yavaşça geçti. Denizi görmeden rotayı çizdin.", "İlk yağmur damlası aşağıda iskeleye düştü. Sen hâlâ kuru bir yerdesin."] },
      { id: "bul", ad: "Kıyıda kendi yolunu bul", dk: 20, zar: ["zihin",4], etki: "zi1 m3", olmazEtki: "m-1",
        olur: ["İki çınarın arasına düşen küçük beyaz kare, sabah çay içtiğin masa.", "Sarı kepenkli binayı seçtin. Dönüşte kapıdaki adam sana el salladı."],
        olmaz: ["Kıyı yolunu sandığın şey köşkün camına vuran merdivenmiş."] },
    ],
  },
  {
    id: "emg.sofra", tur: "meyhane", ad: "İstinye’de Koyda Balık", x: 109.5, y: 20.5, yer: "emg.koy", saat: [hm(17), hm(1)],
    karsila: ["Şevki masaya bir tabak buz bıraktı. “İki dakika idare edin, balığı seçiyorum.”", "Koyun en sessiz köşesi burası. Bir de servis kapısı kapanabilse."],
    isler: [
      { id: "tava", ad: "Mevsim balığı iste", dk: 40, tl: 16, etki: "t21 m4",
        olur: ["Şevki kuyruğu tabağın dışına taşan bir dil balığı getirdi. “Çatalı değiştir, yetmez.”", "Limonu doğrudan denize düşürdün. İkinci dilimi Şevki kendisi sıktı."] },
      { id: "gece", ad: "Koyun ışıklarına bir tek iç", dk: 25, tl: 9, etki: "a1 m4",
        olur: ["Masadaki ince çizgi bir balıkçı teknesinin direğiymiş. Camdan yansıması bardağına kadar uzadı.", "Kadehin yanında bir dilim turp geldi. Arkasında kürdanla çizilmiş bir yelkenli."] },
    ],
  },
  {
    id: "emg.salon", tur: "muze", ad: "Beyaz Köşk’ün eski fotoğrafları", x: 84.5, y: 9.5, yer: "emg.beyaz", saat: [hm(10), hm(17)],
    karsila: ["Çerçevedeki patika hâlâ orada. İki yanındaki fidanlar artık birer duvar.", "Bir fotoğrafta kimse gülmüyor. Bahçıvanın elindeki kürek bile ciddi."],
    isler: [
      { id: "bak", ad: "Pencereyi fotoğrafla eşle", dk: 25, etki: "zi1 m4",
        olur: ["Aynı camın önündesin. Aşağıdaki yokuş eskiden üç virajmış.", "Kıyının ilk fotoğrafında bugünkü iskelenin yerinde ince bir sandal buldun."] },
      { id: "iz", ad: "Eski deftere not düş", dk: 15, etki: "m3",
        olur: ["Üst satırda annenin el yazısına benzeyen bir şey buldun. Bir daha okudun.", "“Bugün rüzgârsız.” Kalemi bırakınca sayfa çevrildi."] },
    ],
  },
  {
    id: "emg.su", tur: "vapurturu", ad: "Emirgan’dan kısa Boğaz turu", x: 49.5, y: 29.5, yer: "iskele", saat: [hm(10), hm(20)],
    karsila: ["Güverteye kırmızı bir yün örtü konmuş. En öne oturanın dizine veriliyor.", "İskeleden bir selam yükseldi. Kaptan iki parmağını şapkasına götürdü."],
    isler: [
      { id: "tur", ad: "Kanlıca açıklarından dön", dk: 50, tl: 8, acik: true, etki: "m7 e4",
        olur: ["Az önce üzerinde durduğun kıyı ince bir kurdele. Çınarın gölgesi bile suya kadar uzanmış.", "Kaptan dönüşü geniş aldı. İstinye’deki tekneler birer birer sıralandı."] },
      { id: "marti", ad: "Pervane suyuna bak", dk: 15, etki: "m4 zi1",
        olur: ["Bir martı köpüğün içinden küçük bir dal aldı. Kıyıya kadar hiç kanat çırpmadı.", "Su çizgisinin en son hangi yalının önünde dağıldığını öğrendin."] },
    ],
  },
  {
    id: "emg.tat", tur: "lezzet", ad: "Çınar dibinde badem ezmesi", x: 42.5, y: 20.5, yer: "emg.tat", saat: [hm(8), hm(21)],
    karsila: ["Bir kâğıda iki dilim koydular. Üçüncüsü bıçağa yapışmış, onu da sıyırdılar.", "Kutuların üstünde köşklerin rengine göre üç ayrı kurdele var."],
    isler: [
      { id: "paket", ad: "İki dilim kestir", dk: 15, tl: 4, etki: "t8 m4",
        olur: ["Ağzında erirken çay istemeyi unuttun. Ali sen söylemeden getirmiş.", "Usta “Tartı biraz geçti” dedi. Fazladan kalan parça avucunda."] },
      { id: "kat", ad: "Küçük kutuyu katla", dk: 20, etki: "zi1 i2",
        olur: ["Kapağı geçirdin. İki dilimlik kutunun üstüne dört satır iyi dilek sığdı.", "Kutuyu açınca içinden önceki çıraktan kalma bir gül yaprağı çıktı."] },
    ],
  },
];
