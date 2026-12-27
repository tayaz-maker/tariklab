import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "bay.kazi", tur: "muze", ad: "Tepekule · Eski Smyrna", x: 49.5, y: 9.5, yer: "bay.tepe", saat: [hm(9), hm(17)],
    karsila: ["Ayaklarının dibinde avlu, ocak, duvar. Biraz yükselince sokak çıkıyor ortaya.", "İlk bakışta taş. Ne tarafa uzandığına bakınca komşunun kapısı belli oluyor."],
    isler: [
      { id: "plan", ad: "Selen’le bir evin planını çıkar", dk: 35, biri: "bay.selen", zar: ["zihin",4], etki: "m4 b3 zi1", olmazEtki: "b1",
        olur: ["Köşeleri birleştirdiniz. Selen kalemin ucuyla eşiği gösterdi. “Buradan giriyoruz.”", "Yukarıdan bakan çizimde gördüğünüz boşluk bir avluymuş. Şimdi avlunun başındasın."],
        olmaz: ["Çıkışı bulamadınız. Birkaç evin sınırını tek çatı altında toplamışsın."] },
      { id: "sokak", ad: "Sokak boyunca yürü", dk: 20, acik: true, etki: "m4",
        olur: ["Duvarların arasındaki yol bir an daralıyor. Sırtındaki çantayı öne aldın.", "Birden aşağıda geçen tren göründü. Dönüp eski yolun kaldırımına bir daha baktın."] },
    ],
  },
  {
    id: "bay.pedal", tur: "bisiklet", ad: "Altınyol kıyı bisikletleri", x: 9.5, y: 25.5, yer: "bisiklet", saat: [hm(7), hm(22)],
    karsila: ["Hayat bisikletin selesine bir mandal takmış. “Bu ayarı bir daha bulamam.”", "Gidişte rüzgâr arkanda. Dönüşü düşünüp bir vites indirdin."],
    isler: [
      { id: "sur", ad: "Hayat’la Turan’a kadar sür", dk: 35, biri: "bay.hayat", tl: 3, enerji: 5, acik: true, etki: "m6 b3 be1",
        olur: ["Kulelerin camı kırmızıya dönene kadar sürdünüz. Dönüşte konuşacak nefes kalmış.", "Hayat kornayı çalınca önünüzdeki güvercin yaya yoluna geçti."] },
      { id: "tamir", ad: "Zinciri yerine tak", dk: 15, zar: ["sokak",4], etki: "i1 m4", olmazEtki: "m-1",
        olur: ["Bir tur geriye çevirdin. Elindeki yağ lekesi tam bir dişli gibi.", "Arka teker boşta döndü, ses kesildi. Bisikletin sahibi sana bir peçete uzattı."],
        olmaz: ["Zinciri değil pantolon paçanı taktın. Yamacı çağırdılar."] },
    ],
  },
  {
    id: "bay.pota", tur: "spor", ad: "Sahil Parkı potası", x: 40.5, y: 25.5, yer: "pota", saat: [hm(7), hm(23)],
    karsila: ["Biri parmağını ıslatıp havaya kaldırdı. Potanın önünde rüzgâr hesabı yapıyor.", "Top bankın altından yuvarlanıp sana geldi. Üç el birden kalktı."],
    isler: [
      { id: "at", ad: "Özkan’la serbest atış çalış", dk: 25, biri: "bay.ozkan", enerji: 4, acik: true, etki: "be1 m5 b3",
        olur: ["Özkan çizginin kenarına ayakkabısını koydu. Üçüncü atışta çember bile kıpırdamadı.", "Önce topa baktın. Sonra çembere. Özkan arkadan “Şimdi!” diye bağırdı. Girdi."] },
      { id: "tut", ad: "Pota altında top topla", dk: 20, enerji: 3, etki: "m3 i1",
        olur: ["Ayakkabın iki kere toza girdi. Tek bir top yola kaçmadı.", "Fileyi düzeltmeye biri geldi. Sen de topu kolunda beklettin."] },
    ],
  },
  {
    id: "bay.pazar", tur: "pazar", ad: "Bayraklı Pazarı", x: 36.5, y: 15.5, yer: "pazar", saat: [hm(7), hm(19)],
    karsila: ["Şeftali kasaları ince bezle örtülü. Altından yalnız kokusu geçiyor.", "Gülden bir omzuna kumaş, öbürüne pazar çantası asmış."],
    isler: [
      { id: "alin", ad: "Gülden’le astar bak", dk: 20, biri: "bay.gulden", etki: "m4 b3",
        olur: ["Beyazın dört çeşidi çıktı. Güneşe tutup ikisini elediniz.", "Gülden kumaşı ceketine dayadı. “Sen hareket etme, boyuna bakacağım.”"] },
      { id: "meyve", ad: "Bir şeftali al", dk: 10, tl: 1, etki: "t7 m2",
        olur: ["Omzunda taşıdığın çantadan peçete aradın. Suyu bileğine kadar indi.", "Pazarcı en yumuşağını seçti. “Yarın yiyeceksen geri bırak.”"] },
    ],
  },
  {
    id: "bay.sira", tur: "caybahcesi", ad: "Adliye önü çay bahçesi", x: 75.5, y: 17.5, yer: "bahce", saat: [hm(7), hm(20)],
    karsila: ["Saati soran adam önündeki çayı unutmuş. Telefonunu iki eliyle tutuyor.", "Bardakların altında numaralı kâğıtlar var. Rüzgâr çıkınca hepsi aynı anda kalkıyor."],
    isler: [
      { id: "otur", ad: "Bir çayla bekle", dk: 20, tl: 2, etki: "m4 e3",
        olur: ["Masaya oturanlar önce kat numarası sordu. Sonra usulca isimlerini söylediler.", "Üçüncü kez kapıya bakan kadının yüzü güldü. Gelen ona da sana da selam verdi."] },
      { id: "ses", ad: "Fikri’yle sahibini bul", dk: 15, biri: "bay.fikri", etki: "b3 v2",
        olur: ["Fikri’nin elindeki zarfı tanıyan elini kaldırdı. Koşmaktan konuşamıyor.", "Kırmızı dosyayı görünce avlunun öbür ucundan döndü. “İyi ki çay içmişiz.”"] },
    ],
  },
  {
    id: "bay.limon", tur: "lezzet", ad: "Limon Dilimi Midye", x: 11.5, y: 20.5, yer: "bay.midye", saat: [hm(14), hm(1)],
    karsila: ["Asu boş kabukları tezgâhın soluna dizmiş. Sağ tarafta küçük bir limon dağı.", "“Kaç tane?” Daha cevap vermeden peçeteyi uzattı."],
    isler: [
      { id: "midye", ad: "Üç midye söyle", dk: 10, tl: 3, etki: "t10 m4",
        olur: ["Son limonu sıkınca koluna sıçradı. Tam o sırada Asu bir peçete daha verdi.", "Kabuğun biri açılmadan geri gitti. Asu üçüncüye kendi eliyle limon sıktı."] },
      { id: "mola", ad: "Asu’yla kasa üstünde soluklan", dk: 15, biri: "bay.asu", etki: "b3 m4",
        olur: ["Sahilin ışıkları yanınca Asu uzaktaki evini gösterdi. En üst pencerede çamaşır var.", "Bir müşteri peçete istedi. Asu cebini aradı, bütün paket sende kalmış."] },
    ],
  },
];
