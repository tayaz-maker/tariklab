import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "bes.turnike", tur: "tribun", ad: "Dolmabahçe’de maç günü", x: 5.5, y: 9.5, yer: "bes.stat", saat: [hm(11), hm(23)], gunler: 96,
    karsila: ["Yokuşun başında tek tük atkı vardı. Stat görünür görünmez kaldırım siyah beyaz oldu.", "Kâğıt bileti öyle sıkmışsın ki koltuk numarası avucuna geçmiş."],
    isler: [
      { id: "karsila", ad: "İlyas’la gelenleri karşıla", dk: 25, biri: "bes.ilyas", etki: "b4 m4",
        olur: ["İlyas bir kapıyı gösterdi, sen bir sonrakini. Gülerek geçip giden adam üst sıradan el salladı.", "Eski biletini soran adam aynı sıraya yıllar sonra ilk defa gelmiş. İlyas yerini hatırladı."] },
      { id: "mac", ad: "Siyah beyaz tribüne gir", dk: 115, tl: 35, saat: [hm(17), hm(22)], etki: "m8",
        olur: ["Top direği sıyırınca sıra birden öne eğildi. Top dönüp ağlara gidince bütün basamak titredi.", "Sesin son on dakikada kısıldı. Çıkışta golü işaretle anlattın, yanındaki tam da öyle görmüş."] },
      { id: "alkis", ad: "Alkışı sıradan sıraya taşı", dk: 15, zar: ["karizma",4], etki: "m4 ka1", olmazEtki: "m-1",
        olur: ["Sen sustun, karşı sıra devraldı. Üç tribün dolaşan sesi yokuşun başından geri aldın.", "İki kısa bir uzun. Önce omzunun arkasından, sonra sahanın öbür ucundan karşılık geldi."],
        olmaz: ["Tam o anda köşe vuruşu oldu. Bütün eller birden havada kaldı."] },
    ],
  },
  {
    id: "bes.sofra", tur: "lezzet", ad: "İki Yumurta", x: 45.5, y: 9.5, yer: "bes.mulk", saat: [hm(6), hm(15)],
    karsila: ["Kapıda adını yazan adamın defteri yağ kokuyor. Az önce kırılan yumurtanın sesi buraya geldi.", "Menemenin soğanı konuşulurken ekmek sepeti iki kere boşaldı."],
    isler: [
      { id: "tek", ad: "Sahanda iki yumurta iste", dk: 25, tl: 7, etki: "t25 m3",
        olur: ["Tavanın altına ahşap bir tahta geldi. Son lokmayı sarının etrafında dolaştırdın.", "Tuzu yukarıdan serperken masanın yarısına dağıttın. Yanındaki domatesi yaklaştırdı."] },
      { id: "serp", ad: "Sokakta kahvaltıya otur", dk: 55, tl: 17, etki: "t38 m6",
        olur: ["Tabaklar sığmayınca peçeteliği kucağına aldın. Artık çayını koyacak yer var.", "Tatlıyla tuzluyu bitirdin. Tam kalkacakken mutfaktan sıcacık pişi geldi."] },
      { id: "pisir", ad: "Nazlı’ya pişi saydır", dk: 25, biri: "bes.nazli", zar: ["zihin",4], etki: "b3 m3", olmazEtki: "m-1",
        olur: ["Son tabağı son masaya koydun. Nazlı önlüğün cebinden sana da bir tane çıkardı.", "“Altı masa, ikişer tane.” Nazlı tabağa bakıp başını salladı. Bir tane fazla, senin."],
        olmaz: ["Her defasında birini kendine ayırınca son masayı unuttun. Nazlı eliyle işaret ediyor."] },
    ],
  },
  {
    id: "bes.kartal", tur: "sahne", ad: "Kartalın altında", x: 58.5, y: 17.5, yer: "kartal", saat: [hm(15), hm(22)],
    karsila: ["Heykelin kaidesinde bir trompet kutusu duruyor. Fatih biraz önceki kalabalıktan birini bekliyor.", "Burada herkes birini bekliyor. Her gelen öbür tarafı bir de dönüp kontrol ediyor."],
    isler: [
      { id: "dinle", ad: "Fatih’le ritim tut", dk: 15, biri: "bes.fatih", acik: true, etki: "m3 b3",
        olur: ["Yoldan geçen üç kişi ekmek poşetleriyle tempo tuttu. Fatih bir nefes daha aldı.", "Sokak bir an boşaldı. Son sesin karşıdaki cumbanın altından döndüğünü duydun."] },
      { id: "koro", ad: "Bekleyenleri koroya çağır", dk: 20, zar: ["karizma",4], etki: "m4 so1", olmazEtki: "m-1",
        olur: ["Beklenenler gelip durmuş. Kimse şarkı bitmeden arkadaşının koluna girmemiş.", "Herkesin ayrı yerden girdiği nakaratın sonuna birlikte vardınız."],
        olmaz: ["Bir adam elini kaldırdı. Meğer arkadaki arkadaşına sesleniyormuş."] },
    ],
  },
  {
    id: "bes.deniz", tur: "muze", ad: "Deniz Müzesi", x: 89.5, y: 9.5, yer: "bes.muze", saat: [hm(9), hm(17)],
    karsila: ["Duvar kadar uzun bir kayığın burnunda çiçek kadar ince yaldızlar var.", "Kıyıdaki iskele bile içerideki kayıklardan kısa göründü."],
    isler: [
      { id: "kayik", ad: "Saltanat kayıklarını gez", dk: 45, tl: 8, etki: "m5 zi1",
        olur: ["Kaç kürekçi gerektiğini hesaplarken salonun sonuna vardın. Dönüşte baştan saydın.", "Altın gibi parlayan kıç süslemesinin ardında ufacık bir oturma yeri buldun."] },
      { id: "durbun", ad: "Seher’e eski rotaları sor", dk: 30, biri: "bes.seher", etki: "m3 b4",
        olur: ["Seher Hanım parmağını haritanın bir ucuna koydu. “Buraya kadar dümdüz, sonra akıntı karar verir.”", "Gözlüğünü çıkarıp çizgileri birleştirdi. En kısa yol kıyıyı bırakmayanmış."] },
    ],
  },
  {
    id: "bes.kapi", tur: "ziyaret", ad: "Saray kapısı", x: 16.5, y: 9.5, yer: "bes.saray", saat: [hm(9), hm(17)],
    karsila: ["Süsler iki yanda aynı sanmıştın. Birinde öğle güneşi gölgesinden küçük bir oda yapmış.", "Saatin sesiyle herkesin başı aynı anda sola döndü."],
    isler: [
      { id: "tas", ad: "Oymalardaki çiçekleri ara", dk: 20, etki: "m3 zi1",
        olur: ["Önce iki tane buldun. Biraz geri çekilince bütün bir dal göründü.", "Kapının üstünden aşağıya kadar aynı yaprağın yedi ayrı kıvrımını saydın."] },
      { id: "foto", ad: "Bir çiftin fotoğrafını çek", dk: 15, acik: true, etki: "m3",
        olur: ["Kapının iki kanadını da sığdırmak için üç adım geri gittin. Çift de peşinden geldi.", "Fotoğraf makinesini geri uzattın. Ekranda bir martı daha var, tam ortada."] },
    ],
  },
  {
    id: "bes.vapur", tur: "vapurturu", ad: "İskeleden Boğaz turu", x: 89.5, y: 27.5, yer: "iskele", saat: [hm(9), hm(21)],
    karsila: ["Biletçi kıyı tarafını gösterdi. “Dönüşte de manzara sana kalır.”", "Vapur yanaşana kadar denizin üstünde yavaşça dönen bir simit parçası izledin."],
    isler: [
      { id: "sahil", ad: "Sarayları sudan seyret", dk: 65, tl: 12, etki: "m6",
        olur: ["Karadan bitmeyen duvar denizden bir anda açıldı. Sırayla bütün pencerelerden güneş geçti.", "Kıyıda fotoğrafını çektiğin kapıyı aradın. Bu tarafta bambaşka bir kapı vardı."] },
      { id: "donus", ad: "İş çıkışında güverteye geç", dk: 40, tl: 8, saat: [hm(17), hm(21)], etki: "m5",
        olur: ["Mesai dönüşü kimse konuşmuyor. Bir tek çaycının kaşığı, her sıraya vardığında iki defa çınlıyor.", "İskeleye yaklaşırken kıyıdan bir ses dalgası geldi. Statta ikinci yarı başlamış."] },
    ],
  },
  {
    id: "bes.uzatma", tur: "bar", ad: "Uzatma", x: 68.5, y: 20.5, yer: "bes.bar", saat: [hm(17), hm(3)],
    karsila: ["Duvardaki tahta son maçın tahminleriyle dolu. Kimse gerçeğini yazmaya kıyamamış.", "Sandalyeler ekrana dönmüş. Barış tabureyi çevirip sana yer açtı."],
    isler: [
      { id: "skor", ad: "Barış’a eski bir skoru sor", dk: 20, biri: "bes.baris", etki: "b3 m3",
        olur: ["Fikstürün altından eski bir fotoğraf çıktı. Herkes arkasına başka sonuç yazmış.", "Barış hesabı bırakıp kalemi eline aldı. “O maçta ben daha şurada oturuyordum.”"] },
      { id: "don", ad: "Sessiz tekrarda topu bul", dk: 25, zar: ["zihin",4], etki: "m4 zi1", olmazEtki: "m-1",
        olur: ["Kalabalık saha kenarına bakarken sen filedeki kıpırtıyı gördün. Barış görüntüyü durdurdu.", "Top tabeladan geri sekmiş. Ekranın önüne uzanan beş elden önce söyledin."],
        olmaz: ["Top diye gösterdiğin çizgi hakemin çorabıymış. Tekrarı bir daha istedin."] },
    ],
  },
  {
    id: "bes.dem", tur: "meyhane", ad: "Son Dem", x: 73.5, y: 20.5, yer: "bes.meyhane", saat: [hm(17), hm(1)],
    karsila: ["Son vapuru soran masaya garson küçük bir çalar saat getirdi.", "Kapıdaki tebeşir tahtasında yalnızca iki çeşit kalmış. Tunç ikisini de eliyle gösterdi."],
    isler: [
      { id: "ot", ad: "Ot tabağını paylaş", dk: 35, tl: 10, etki: "m4 t18",
        olur: ["Pazının sapına kadar yediniz. Sonra da zeytinyağını ekmekle ikiye böldünüz.", "Bir dilim limon bütün masayı dolaştı. Sana geri geldiğinde hâlâ kimse sıkmamıştı."] },
      { id: "saat", ad: "Tunç’la saati kur", dk: 15, biri: "bes.tunc", etki: "b4 m3",
        olur: ["Alarm çaldığında masadakiler çoktan paltolarını giymiş. Tunç son peçeteyi cebine koydu.", "İki dakika ileri aldınız. Son vapurun en iyi masası böyle tutuluyormuş."] },
    ],
  },
  {
    id: "bes.yokus", tur: "manzara", ad: "Akaretler yokuşu", x: 33.5, y: 9.5, yer: "bes.akaret", saat: [hm(6), hm(23)],
    karsila: ["Kaldırım her adımda biraz yükseliyor, kapıların eşiği sıra sıra aşağıda kalıyor.", "Aynı renk cephelerin birinde küçük bir açık pencere var. İçeriden kahve kokusu geliyor."],
    isler: [
      { id: "yuru", ad: "Sıraevleri baştan sona yürü", dk: 25, acik: true, etki: "e-3 m4",
        olur: ["Çıktığın yolu aşağı bakınca tanıyamadın. Pencere yerine bütün saçakları gördün.", "Bir balkonun gölgesinden öbürüne basarak çıktın. Manzara sonuncuda açıldı."] },
      { id: "aksam", ad: "Işıklar yanarken bekle", dk: 20, saat: [hm(17), hm(23)], etki: "m4",
        olur: ["Tepeden başlayıp aşağı inen sarı ışıkların arasından bir bisikletli geçti.", "Aynı anda yanan iki pencere birbirinden farklı renkte. Perdeler çekilene kadar kaldın."] },
    ],
  },
];
