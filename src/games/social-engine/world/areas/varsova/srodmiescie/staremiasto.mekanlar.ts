import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "stm.galeri", tur: "muze", ad: "Muzeum Warszawy", x: 69.5, y: 20.5, yer: "stm.muze", saat: [hm(10), hm(17)],
    karsila: ["Eski bir anahtar, karşısında o evin fotoğrafı. Kimse vitrinin önünden hemen ayrılmıyor.", "Michalina kapının ağır kanadını tuttu. “Önce şehrin eşyalarıyla tanışın.”"],
    isler: [
      { id: "plan", ad: "Rehberle eski plana bak", dk: 30, biri: "stm.michalina", etki: "m4 b3",
        olur: ["Savaştan önce aynı avluda kaç kapı varmış. Michalina her birinin yerini gösterdi.", "Harita yıpranmış. Rehber, artık yerinde olmayan sokağın adını yavaşça okudu."] },
      { id: "pencere", ad: "Üst kattaki pencereye çık", dk: 25, etki: "m3",
        olur: ["Aşağıda evlerin cepheleri. İçeride o evlerden kurtarılmış küçük eşyalar.", "Meydanı yukarıdan bir süre sessizce seyrettin."] },
    ],
  },
  {
    id: "stm.gotik", tur: "ziyaret", ad: "Archikatedra św. Jana", x: 48.5, y: 20.5, yer: "stm.katedra", saat: [hm(9), hm(17)],
    karsila: ["Taş zeminde tek bir adım bile duyuluyor. Eşikte durup içeri baktın.", "Arka sırada oturan kadın, geçmen için paltosunu topladı."],
    isler: [
      { id: "sira", ad: "Arkada bir sıraya otur", dk: 15, etki: "m3",
        olur: ["Vitrayın renkleri sıranın kenarında buluştu. Bir süre orada kaldın.", "Kapı her açılışında sokağın sesi içeri dolup yavaşça söndü."] },
      { id: "tugla", ad: "Yeniden örülen duvarı incele", dk: 20, etki: "m3",
        olur: ["Yıkımdan sonraki ilk fotoğrafa, sonra karşındaki duvara baktın.", "İki tuğla arasındaki ince çizgiden başlayıp başını kaldırdın. Tonozlar çok yukarıda."] },
    ],
  },
  {
    id: "stm.resim", tur: "pazar", ad: "Rynek ressamları", x: 57.5, y: 14.5, yer: "palet", saat: [hm(10), hm(18)],
    karsila: ["“Tek kişi bu kadar.” Köpeğe baktın. “O da oturacaksa iki.”", "Kâğıdı kıskaca taktı. “Gülüşü sonra ekleriz. Sen kıpırdama.”"],
    isler: [
      { id: "poz", ad: "Bogna’ya portre çizdir", dk: 30, tl: 12, biri: "stm.bogna", etki: "m5 b3",
        olur: ["Yüzündeki ben yerli yerinde. Sağ omzunda bir de güvercin var.", "Bogna, “Saçını rüzgâr yaptı,” dedi. Çizimde daha iyi durmuş."] },
      { id: "fiyat", ad: "İkinci baskıyı pazarlık et", dk: 15, biri: "stm.bogna", zar: ["zihin",4], etki: "m3 b2", olmazEtki: "m-1",
        olur: ["“Çerçevesiz.” Bogna iki baskıyı birden sardı. Bu sefer hesabı sen yaptın.", "İlk defa turist tarifesinin arkasındaki küçük harfleri okudun."],
        olmaz: ["İki kopya istemiştin. İki ayrı poz için tabureyi çevirdi."] },
    ],
  },
  {
    id: "stm.nehir", tur: "manzara", ad: "Kamienne Schodki", x: 63.5, y: 20.5, yer: "stm.schodki", saat: [hm(0), hm(24)],
    karsila: ["Sokağın iki duvarı arasına karşı kıyıdan bir avuç ışık sığıyor.", "Taşlara oturan çift sana da bir basamak açtı."],
    isler: [
      { id: "in", ad: "Wisła kıyısına kadar in", dk: 25, etki: "m4",
        olur: ["Merdiven bittiğinde cebinde taşıdığın ekmeğin kokusu rüzgâra karıştı.", "Son basamağın ardından nehir birden genişledi. Karşıda Praga."] },
      { id: "aksam", ad: "Bulvarda günü uğurla", dk: 20, saat: [hm(17), hm(22)], etki: "m4",
        olur: ["Suyun üstünde önce pencereler yandı. Başını kaldırınca evleri gördün.", "Yanında termosun kapağını bardak yapan adam bir kapak da sana uzattı."] },
    ],
  },
  {
    id: "stm.gezinti", tur: "fayton", ad: "Plac Zamkowy faytonları", x: 19.5, y: 12.5, yer: "fayton", saat: [hm(10), hm(19)],
    karsila: ["Miłosz battaniyeyi silkeledi. “Bir turda iki meydan. İkincisinde üşürsen dizine ört.”", "Atın kulağı kıpırdadı. Arabacı önce ona sordu. “İyi miyiz?”"],
    isler: [
      { id: "tur", ad: "Sur boyunca bir tur at", dk: 30, tl: 20, biri: "stm.milosz", etki: "m6 b3",
        olur: ["Miłosz virajda dizgini gevşetti. Pencerelerde seninle aynı hızda bulutlar geçti.", "Geldiğin sokağı nal sesinden tanıdın. Miłosz daha başını çevirmemişti."] },
      { id: "su", ad: "Mola yerinde kovayı doldur", dk: 15, biri: "stm.milosz", etki: "m2 b4",
        olur: ["At suyu bitirince burnuyla kovayı sana doğru itti. Sıra yine sende.", "Miłosz kovayı devraldı. Islanan koluna kendi havlusunu uzattı."] },
    ],
  },
  {
    id: "stm.bodrum", tur: "bar", ad: "Son Fayton", x: 82.5, y: 9.5, yer: "stm.bar", saat: [hm(17), hm(2)],
    karsila: ["Kornel bir bardak daha kuruladı. “Masa yok. Yer var.”", "Bir grup adresi ezberlemiş. Tabelayı görünce hep bir ağızdan okudular."],
    isler: [
      { id: "salamura", ad: "Turşu tabağı söyle", dk: 20, tl: 5, etki: "m4",
        olur: ["Salatalık kıtırdadı. Kornel başını çevirip mutfağa seslendi. “Bu fıçı kalsın.”", "Yanına bir dilim kara ekmek geldi. Altında bir dilim daha saklı."] },
      { id: "siparis", ad: "Kornel’e hesabı bölmede yardım et", dk: 20, biri: "stm.kornel", zar: ["zihin",3], etki: "m3 b4", olmazEtki: "m-1",
        olur: ["Dört masa, üç cüzdan, bir mont cebinde unutulmuş bahşiş. Tamamı tuttu.", "Boş bardakları ikişer ikişer dizince kim ne içmiş belli oldu."],
        olmaz: ["Kornel kâğıdı çevirdi. Arka yüzde bir masa daha varmış."] },
    ],
  },
  {
    id: "stm.koruk", tur: "sahne", ad: "Denizkızı’nın akordeoncusu", x: 62.5, y: 13.5, yer: "syrenka", saat: [hm(14), hm(21)],
    karsila: ["Zenek körüğü usulca açıyor. Boş kılıfın içinde ilk bozukluk kendisinden.", "Kalabalığın arkasından biri ıslıkla bir ezgi istedi. Zenek başını salladı."],
    isler: [
      { id: "eslik", ad: "Ritmi topuğunla tut", dk: 15, biri: "stm.zenek", etki: "m4 b3",
        olur: ["Karşı sıranın ayakları sana uydu. Zenek gözünü kırpıp hızlandı.", "İki kişi dansa kalktı. Taşların üzerinde topuğun biraz daha cesur şimdi."] },
      { id: "kutu", ad: "Kılıfa bozukluk bırak", dk: 15, tl: 2, etki: "m2",
        olur: ["Para kılıfa düşerken akor değişti. İkiniz de gülümsediniz.", "Yanındaki adam da cebini yokladı. Uzun zamandır ilk defa nakit arıyormuş."] },
    ],
  },
  {
    id: "stm.bahar", tur: "lezzet", ad: "Tarçın Kutusu tezgâhı", x: 96.5, y: 13.5, yer: "evcik", saat: [hm(9), hm(18)],
    karsila: ["Tosia bir kalp, iki yıldız dizdi. “Kırık olanlar çayın yanında benim.”", "Tepsinin kapağı her açıldığında sokak karanfil kokuyor."],
    isler: [
      { id: "tat", ad: "Sıcak piernik al", dk: 15, tl: 4, etki: "m4",
        olur: ["Üstündeki ince şeker çatırdadı. Paket eve varamayacak.", "Ballı kurabiyenin içi hâlâ sıcak. Avucunu ısıttı."] },
      { id: "kurdele", ad: "Tosia’yla paket bağla", dk: 15, biri: "stm.tosia", etki: "m2 b3",
        olur: ["Kurdeleyi bir kez çekince açılan düğümü öğrendin. Tosia sıradaki kutuyu uzattı.", "Yıldızlar kutuya köşegen sığdı. Bir tane de tadımlık kaldı."] },
    ],
  },
  {
    id: "stm.wisla", tur: "vapurturu", ad: "Wisła gemisi", x: 62.5, y: 26.5, yer: "statek", saat: [hm(10), hm(21)],
    karsila: ["Gemi bağlı, halat gergin, kaptan ikisinden de rahat.", "Suyun üstünde köprünün ışıkları uzuyor. Gemi onları ezmeden geçmeye çalışıyor."],
    isler: [
      { id: "guverte", ad: "Bağlı gemide otur", dk: 25, etki: "m4", olur: ["Gemi bir yere gitmedi. Sen biraz gittin. Kıyıdaki nehrin seninle geldiğini sandı.", "Bir ördek geldi, geminin gölgesine park etti. Kaptan ondan ücret almıyormuş."] },
      { id: "akinti", ad: "Akıntıyı tahmin et", dk: 20, zar: ["zihin", 4], etki: "m4 zi1", olmazEtki: "m-1", olur: ["Yaprağı bıraktın, kırka kadar saydın, tam dediğin yerden geçti. Kaptan şapkasına dokundu.", "“Kuzeye,” dedin. Nehir hep kuzeye akarmış ama kaptan yine de tebrik etti."], olmaz: ["Yaprak döndü, durdu, geri geldi. Kaptan “O da kararsız,” dedi."] },
    ],
  },
];
