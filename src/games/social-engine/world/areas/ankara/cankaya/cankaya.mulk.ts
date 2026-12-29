// The top floor of the tall house in Kızılay, where the managers once had their soup with a view.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "cnk.mulk", ad: "Gökdelen’in son katı", kisa: "son kat", x: 61.5, y: 20.5, yer: "cnk.gokdelen", fiyat: 420000, gelir: 1720, bakan: "cnk.cihan",
  satilik: [
    "Asansörün en üst düğmesi sökülmüş. Yerine “Satılık” yazan bir bant yapıştırmışlar.",
    "Kapıcı anahtarı gösterdi. “Eskiden yukarıda lokanta vardı. Müdürler çorbayı Kızılay’a bakarak içerdi.”",
    "Kâğıtta “Manzaralı” yazıyor. Biri altına “Memura taksit olur mu?” diye eklemiş. Cevap yok.",
  ],
  tamir: [
    { ad: "Asansörü son kata çıkar", tl: 22000, gun: 10, oldu: "Asansör son kata çıkıyor. Kapı açıldı, içindeki sekiz kişi inmedi, manzaraya baktılar." },
    { ad: "Mutfağı kur", tl: 34000, gun: 12, oldu: "Mutfak bitti. İlk yemek kuru fasulye oldu. Kokuya alt dokuz kattan gelen var." },
    { ad: "Terasın camlarını yenile", tl: 52000, gun: 15, oldu: "Camlar takıldı. İlk gün iki memur aşağıda kendi dairesine el salladı. Oradan da el sallandı." },
  ],
  hafta: [
    "Öğle arası on iki buçukta başladı. Üçte iki kişi hâlâ “Birazdan kalkıyoruz,” diyordu.",
    "Bir emeklilik yemeği, iki tayin yemeği. Aynı pasta, üç ayrı yazı.",
    "Bir masada hesabı altı kişi birden istedi. Garson beklesin diye ona sandalye verdiler.",
  ],
  dertler: [
    { id: "asansor", soz: "Asansör on yedinci katta durup düşünüyor. İnenler merdivende tanışıyor.", care: "Asansörcüyü çağır", tl: 980, oldu: "Asansör artık düşünmüyor. Merdivende tanışanlar yine de merdivenden iniyor.", boyle: "Asansör büsbütün durdu. Öğle arası çıkan memur mesai bitiminde varıyor." },
    { id: "ruzgar", soz: "Rüzgâr terasın şemsiyesini aldı. Güvenpark’tan aradılar, onlardaymış.", care: "Şemsiyeleri sabitlet", tl: 620, oldu: "Şemsiyeler zincirlendi. Güvenpark’takini de getirdiler. Altında iki kişi oturuyordu, onları da.", boyle: "Rüzgâr ikinciyi de aldı. Terasta herkes menüyü başına tutuyor, sipariş veremiyor." },
    { id: "evrak", soz: "Yangın merdiveni için evrak istediler. Evrak dokuz imza.", care: "Evrakı tamamlat", tl: 850, oldu: "Dokuz imza tamamlandı. Onuncusu, evrakın tamamlandığına dair.", boyle: "Evrak eksik kaldı, teras mühürlendi. Mührü vuran memur çıkarken manzaraya on dakika baktı." },
  ],
  isler: [
    { id: "bak", ad: "Kızılay’a yukarıdan bak", dk: 15, etki: "m4 zi1", olur: ["Dört yandan gelen dolmuşlar aynı anda korna çaldı. Yukarıdan bakınca dans gibi.", "Atakule’nin ışığı yandı. İki uzun bina bir an birbirine göz kırpar gibi durdu."] },
    { id: "servis", ad: "Öğle servisine gir", dk: 45, enerji: 9, saat: [hm(11, 30), hm(15)], zar: ["karizma", 5], etki: "m3 ka2 i1", olmazEtki: "m-1 ka1",
      olur: ["Yirmi dört tabak, sıfır yanlış. Son masadaki müdür not aldı, sonra notu çorbanın yanında unuttu.", "“Az pilav, çok pilav, pilavsız,” dediler. Üçünü de doğru adama verdin. Biri alışkanlıktan imza istedi."],
      olmaz: ["Müdürün çorbasını şoförüne verdin. Şoför içti, müdür bekledi, ikisi de bir şey öğrendi."] },
    { id: "eski", ad: "Eski bir müdavimi dinle", dk: 25, etki: "m3 zi1 v1", olur: ["Yaşlı bir bey cam kenarını gösterdi. “Burada evlenme teklif ettim. Önce garson evet dedi, sonra hanım.”", "Emekli bir santralci hanım şehri parmağıyla gösterdi. “Şurada o vardı, şurada öbürü. Hattı ben bağladım.”"] },
  ],
  veda: "Son kez çıktın, son kez indin. {tl} yattı. Asansörde elin en üst düğmeye gitti. Orası başkasının katı artık.",
};
