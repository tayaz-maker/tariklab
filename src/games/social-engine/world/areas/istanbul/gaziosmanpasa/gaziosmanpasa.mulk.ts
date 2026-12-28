// The sewing room in the basement of Gaziosmanpaşa: other people's labels upstairs in the shop windows, the hands that sew them down here.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "gop.mulk", ad: "Dikiş Yeri", kisa: "konfeksiyon atölyesi", x: 83.5, y: 20.5, yer: "gop.mulk", fiyat: 420000, gelir: 1980,
  aylar: [0.7, 0.9, 1.2, 1.2, 1.1, 0.9, 0.6, 1.4, 1.4, 1.2, 1, 0.7], bakan: "gop.zeliha",
  satilik: [
    "On dört makine, on üç sandalye. Zeliha Usta “Biri hep ayakta düşünür,” dedi, kendini gösterdi.",
    "Duvarda takvim, takvimde teslim günleri. Hepsi kırmızı, bir tanesi yeşil. Yeşil geçen yılmış.",
    "Radyo açık, makineler onu bastırıyor. Şarkının yalnız nakaratı duyuluyor, herkes nakaratı biliyor.",
  ],
  tamir: [
    { ad: "Havalandırma ve pencere", tl: 38000, gun: 9, oldu: "Bodruma pencere açtık. Yalnız ayakkabı görünüyor ama ışık geliyor. Kızlar geçenlere numara veriyor." },
    { ad: "Makineleri elden geçir", tl: 26000, gun: 6, oldu: "On dördü de aynı anda susup aynı anda başladı. Üst kat deprem sandı, inip çay içti." },
    { ad: "Kendi etiketini bastır", tl: 22000, gun: 7, oldu: "Artık yakada kendi adımız var. İlk gömleği vitrine astık, Rıza Bey üç gün selam verdi." },
  ],
  hafta: [
    "Üç yüz elli gömlek, bir tane iki sağ kollu. Onu ayırdık, belki çıkar bir solak.",
    "Teslim cumaydı, cuma öğlen dediler. Öğlende dokuz makine, dokuz kişi, bir tek nefes.",
    "Zeliha Usta ilikleri saydı, bir fazla çıktı. Fazlayı cebine koydu, nazar diye.",
  ],
  dertler: [
    { id: "siparis", soz: "Toptancı aradı: üç yüz gömleğin yakası “biraz daha yaka gibi” olsun istiyormuş.", care: "Yakaları söktürüp baştan diktir", tl: 1150, oldu: "Söktük, diktik, ütüledik. Toptancı baktı, “Eskisi gibi olmuş,” dedi. Parayı verdi.", boyle: "Olduğu gibi yolladık. Fark etmedi, hatta teşekkür etti. İndirim de istedi." },
    { id: "sigorta", soz: "Üst katın çamaşır makinesi çalışınca bizim bodrum kararıyor. İki kat bir elektriği paylaşıyoruz.", care: "Hattı ayırt", tl: 980, oldu: "Hat ayrıldı. Üst kat artık bizi haberlerden takip ediyor, biz onları su sesinden.", boyle: "Üst katla saat anlaşması yaptık: onlar beyazları gece yıkıyor, biz gündüz dikiyoruz." },
    { id: "soguk", mevsim: "kis", soz: "Bodrum buz gibi. Kızlar eldivenle dikiyor, parmak ucu kesik eldiven modası bizden çıktı.", care: "Soba ve boru taktır", tl: 720, oldu: "Soba yandı, üstüne çaydanlık kondu. Dikiş adımı küçüldü, sohbet uzadı.", boyle: "Herkes kendi diktiği montla çalıştı. Kalite kontrol hiç bu kadar sıkı olmamıştı." },
    { id: "bayram", mevsim: "yaz", soz: "Bayram siparişi geldi: dört yüz çocuk pantolonu. Bir haftamız, on beş metre fazla lastiğimiz var.", care: "Mesaiye yevmiye yaz", tl: 1400, oldu: "Dört yüzü de yetişti. Arife akşamı sokaktaki bütün çocuklar bizim lastikle koşuyordu.", boyle: "Üç yüz ellisi yetişti. Elli çocuk bayramda şort giydi, serin geçti dediler." },
  ],
  isler: [
    { id: "ilik", ad: "İplikleri temizle", dk: 20, etki: "m3 zi1", olur: ["Küçük makas, uzun ipler. Yirmi gömlek sonra elin senden önce buluyor.", "Yerden topladığın ipler avucunda gökkuşağı oldu. Nevin onu ampule bağladı."] },
    { id: "yetistir", ad: "Teslim gecesi makineye otur", dk: 70, enerji: 12, saat: [hm(17), hm(23)], zar: ["beden", 5], etki: "m4 be1 i1", olmazEtki: "m-1", olur: ["Elli iki paça, düz. Zeliha Usta birini ışığa tuttu, geri koydu. Bu onun alkışı.", "Kamyon geldiğinde son düğme de yerindeydi. Şoför korna çalmadı, bekledi."], olmaz: ["Bir kolu cebe diktin. Çok kullanışlı oldu ama sipariş öyle değildi."] },
    { id: "usta", ad: "Zeliha Usta’yla kalıp kes", dk: 35, enerji: 4, biri: "gop.zeliha", saat: [hm(8), hm(17)], etki: "b3 m3", olur: ["Tebeşir bir kere çizer, makas bir kere keser. “İnsan da öyle,” dedi, sonra düzeltti: “Kumaş affetmez.”", "Artan parçadan bir kalemlik çıktı. Sana verdi, içinde kısa bir tebeşir var."] },
  ],
  veda: "Zeliha Usta ceketinin astarını dikti, içine küçük bir etiket koydu: Dikiş Yeri. {tl} yattı. Etiket dışarıdan görünmüyor.",
};
