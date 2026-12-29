// The upholsterer of Praga: an armchair whose other arm is on its way, a jar with everything that ever fell behind a cushion, and two chairs that are said to
// be engaged (world/areas/varsova/pragapolnoc/praga.halk.ts).
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "prg.mulk", ad: "Koltuk Kabuğu", kisa: "döşemeci", x: 107.5, y: 20.5, yer: "prg.mulk", fiyat: 240000, gelir: 1150,
  aylar: [0.8, 0.8, 1, 1.1, 1.2, 1.3, 1, 0.9, 1.2, 1.1, 0.9, 0.7], bakan: "prg.arkadiusz",
  satilik: [
    "Vitrinde tek kollu bir berjer oturuyor. Arek “Öteki kolu yolda,” dedi. Altı yıldır yoldaymış.",
    "En üst raftaki çiçekli kumaşı kimse istememiş. Dükkânın perdesi, önlüğü ve Arek’in terliği ondan.",
    "Tezgâhta bir kavanoz bozuk para var, koltukların içinden çıkanlar. Üstünde “dükkânın asıl sahibi” yazıyor.",
  ],
  tamir: [
    { ad: "Yay ve sünger bölümü kur", tl: 18000, gun: 5, oldu: "Yaylar dizildi. Arek ilkini denerken biraz yükseldi. İndiğinde fiyatı da yükseltmişti." },
    { ad: "Avluya boyahane yap", tl: 26000, gun: 8, oldu: "İlk boya koyu yeşil çıktı. Avludaki kedi de öyle. İkisi de sonuçtan memnun." },
    { ad: "Kapalı kasa bir kamyonet al", tl: 21000, gun: 6, oldu: "Koltuklar artık ıslanmadan geziyor. Arek arkada oturup yolu tarif ediyor, en rahatından." },
  ],
  hafta: [
    "Bir kanepeden iki kaşık, bir evlilik teklifi, yedi zloty çıktı. Hepsi sahibine gitti. Teklif on yıl geç, cevap evet.",
    "İki sandalye aynı gün girdi. Komşular tebrik etti, sandalyeler aynı kumaşı seçti.",
    "Bir tiyatro tahtını getirdi, kral yayından şikâyetçiymiş. Arek oturdu, “Kral haklı,” dedi.",
  ],
  dertler: [
    { id: "guve", soz: "Kumaş rafında bir güve görüldü. Arek onu takip etti, akşama doğru o Arek’i.", care: "Rafı lavantayla havalandır", tl: 430, oldu: "Dükkân artık anneanne kokuyor. Güve yandaki şapkacıya geçti, orada da mutluymuş.", boyle: "Üç rulo dantele döndü. Arek birini “desenli” diye sattı, müşteri ikincisini sordu." },
    { id: "makine", soz: "Dikiş makinesi düz gitmiyor. Arek’e göre makine yorgun, makineye göre Arek.", care: "Makineye bakım yaptır", tl: 610, oldu: "Makine dümdüz gidiyor. Arek iki gün alışamadı, düz dikişe eğri baktı.", boyle: "Bütün hafta hafif sola diktiniz. Mahallede herkes koltuğunda hafif sola oturuyor." },
    { id: "tutkal", mevsim: "kis", soz: "Tutkal soğukta tutmuyor. Dün bir iskemle, müşteriyle beraber karar değiştirdi.", care: "Tutkal için ocak al", tl: 560, oldu: "Tutkal tuttu, iskemle de. Müşteri geri geldi, bu sefer yavaş yavaş oturdu.", boyle: "Her şeyi çiviyle yaptınız. Sağlam oldu ama oturan önce bir düşünüyor." },
    { id: "tasinma", mevsim: "yaz", soz: "Bütün Praga aynı hafta taşınıyor. Kapıda on altı kanepe, hepsi “bir yeri sökük, o kadar.”", care: "Yevmiyeli bir usta tut", tl: 790, oldu: "On altısı da bitti. Sonuncunun sahibi yeni adresini unutmuş, kanepe şimdilik bekleme salonu.", boyle: "Sekizi yetişti. Öteki sekizi örtüyle gitti. Örtüler çok beğenildi." },
  ],
  isler: [
    { id: "otur", ad: "Koltukları tek tek dene", dk: 20, etki: "m4", olur: ["Üçüncüde kalkamadın. Arek üstüne bir örtü attı, etiketine “denenmekte” yazdı.", "Kadife soğuk başlıyor, sonra ısınıyor. “İnsan gibi,” dedin. Arek “Koltuk gibi,” diye düzeltti."] },
    { id: "sok", ad: "Eski bir koltuğu sök", dk: 35, enerji: 6, zar: ["beden", 5], etki: "m4 be1", olmazEtki: "m-1", olur: ["Altından bir not çıktı: “Buraya kadar geldiysen selam.” 1961. Bugünün tarihini ekleyip geri koydunuz.", "Zımbalar sırayla geldi. Sonuncusu fırladı, kavanoza girdi. Arek not verdi: on üzerinden dokuz."], olmaz: ["Yay boşandı, şapkan gitti. Koltuk sağlam, şapka lambada. Arek merdiveni getirdi, hazırmış."] },
    { id: "dugum", ad: "Arek’ten düğüm öğren", dk: 30, enerji: 3, biri: "prg.arkadiusz", saat: [hm(8), hm(17)], etki: "b3 m5", olur: ["Babasının düğümünü gösterdi, üçüncüde oldu. Ucunu uzun bıraktınız, bir sonraki usta da görsün diye.", "Kadifenin tüyüne parmağıyla adını yazdı. Sen elinin tersiyle sildin. Sıra sendeydi, sen de yazdın."] },
  ],
  veda: "Arek kavanozu da uzattı. “Asıl sahibiyle konuştum, razı,” dedi. {tl} yattı. Kavanozu rafına geri koydun, üçünüz de rahatladınız.",
};
