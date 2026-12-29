// The vineyard house of Kalaba, with twelve storeys leaning over it on every side.
import type { OzelMulk } from "../../mulk.ts";

export const MULK: OzelMulk = {
  id: "kec.mulk", ad: "Kalaba’daki bağ evi", kisa: "bağ evi", x: 23.5, y: 8.5, yer: "kec.bag", fiyat: 330000, gelir: 1350,
  aylar: [0.6, 0.6, 0.8, 1, 1.2, 1.15, 1, 1.05, 1.5, 1.45, 0.9, 0.7], bakan: "kec.rasim",
  yatak: true,
  satilik: [
    "Ahşap kapının üstünde bir asma, asmada bir “Satılık” kâğıdı. Kâğıt da filizlenecek gibi duruyor.",
    "Etrafı on iki katlı apartman, ortası bağ evi. Apartmanlar eğilmiş, bahçeye bakıyor gibi.",
    "Rasim Amca duvarın dibindeydi. “Eskiden buradan Ankara görünürdü. Şimdi Ankara’nın mutfakları görünüyor.”",
  ],
  tamir: [
    { ad: "Ahşabı ve saçağı onar", tl: 18000, gun: 10, oldu: "Ahşap onarıldı. Merdiven hâlâ gıcırdıyor. Usta “O evin sesi, dokunmadım,” dedi." },
    { ad: "Bağı yeniden dik", tl: 26000, gun: 12, oldu: "Yüz elli asma dikildi. Komşular balkondan saydı, yüz kırk dokuz çıktı. Aşağı inip bir daha sayacaklar." },
    { ad: "Taş fırını ve sofayı kur", tl: 36000, gun: 14, oldu: "Fırın yandı. İlk tepsiye ev halkı geldi, ikincisine komşular, üçüncüsüne hiç tanımadığımız bir düğün." },
  ],
  hafta: [
    "Kahvaltıya kırk kişi geldi. Otuz dokuzu reçelin tarifini sordu, biri kavanozu aldı.",
    "Bir okul gezdi. Öğretmen de üzümün kutuda yetişmediğini böylece görmüş oldu.",
    "Pekmez kaynadı. Kokusu altıncı kata çıktı, altıncı kat aşağı indi.",
  ],
  dertler: [
    { id: "kus", soz: "Sığırcıklar bağa indi. İki bin tane. Salkımı seçiyorlar.", care: "Bağa ağ gerdir", tl: 560, mevsim: "yaz", oldu: "Ağ gerildi. Sığırcıklar balkonlara geçti. Komşular ağı açmanı rica ediyor.", boyle: "Salkım kalmadı. Kuşlar gidemiyor, ağırlaştılar." },
    { id: "maket", soz: "Müteahhit yine geldi. Bu kez maketle.", care: "Avukattan bir yazı yolla", tl: 500, oldu: "Yazı gitti. Müteahhit maketini bıraktı, fırının yanında duruyor. Kedi üçüncü katta yatıyor.", boyle: "Bahçe duvarını ölçmüşler, yanlışlıkla yarım metre içeri çekmişler. Misafir şeritten geçemiyor." },
    { id: "dam", soz: "Çatıdan su giriyor. Sofada dört leğen, dördü ayrı nota.", care: "Kiremitleri aktart", tl: 690, oldu: "Çatı aktarıldı, leğenler kalktı. Misafirin biri müziği sordu.", boyle: "Sofanın tavanı kabardı. Leğen on bir oldu, artık orkestra." },
  ],
  isler: [
    { id: "otur", ad: "Asmanın altında otur", dk: 25, etki: "m4 v1", olur: ["Güneş yaprakların arasından düştü, çaya girdi. Çıkarmadın.", "Bir yaprak indi, tam bardağın ağzına. Asmanın ikramı sayıldı."] },
    { id: "buda", ad: "Bağı buda", dk: 40, enerji: 10, mevsim: "kis", acik: true, biri: "kec.rasim", zar: ["zihin", 4], etki: "m3 be1 zi1 b2", olmazEtki: "m-1 b1",
      olur: ["Rasim Amca arkandan yürüdü, hiç konuşmadı. Sonunda bir dal uzattı: “Bunu da ben unutmuşum.”", "İki göz bıraktın, gerisini kestin. Asma bir an çıplak kaldı, sonra rahatladı gibi."],
      olmaz: ["Yanlış dalı kestin. Amca dala baktı, sana baktı, dalı cebine koydu."] },
    { id: "pekmez", ad: "Pekmez kazanını karıştır", dk: 35, enerji: 8, mevsim: "yaz", etki: "m4 be1 t8", olur: ["Kürek kazandan büyük, kazan senden büyük. Köpüğü sen aldın, tadını herkes.", "Kaşığın sırtına bir damla damlattın, dağılmadı. “Olmuş,” dediler, bir saat daha karıştırdın."] },
  ],
  veda: "Anahtarla birlikte bir salkım da istediler. {tl} yattı. Asmanın bir çeliği sende kaldı, saksıya koyarsın.",
};
