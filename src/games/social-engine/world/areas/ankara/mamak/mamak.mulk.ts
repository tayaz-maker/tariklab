// The last house with a garden on the slope: a mulberry, a cock and forty-nine steps.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "mam.mulk", ad: "Yamaçtaki son bahçe", kisa: "yamaç bahçesi", x: 94.5, y: 9.5, yer: "mam.yamac", fiyat: 230000, gelir: 1020,
  aylar: [0.5, 0.5, 0.8, 1.1, 1.35, 1.4, 1.35, 1.35, 1.2, 1, 0.7, 0.5], bakan: "mam.fikri",
  satilik: [
    "Üst üste yeni bloklar, ortada bir dut ağacı, altında bir ev. Kâğıtta “Satılık, dut hariç” yazıyor. Sonra “hariç” çizilmiş.",
    "Alıcıyı horoz karşıladı, bahçeyi gezdirdi, kapıya kadar geçirdi. Satıcıdan daha ciddi.",
    "Merdiven kırk dokuz basamak. Ellinciyi müteahhit istemiş, vermemişler.",
  ],
  tamir: [
    { ad: "Evin damını aktar", tl: 11000, gun: 7, oldu: "Dam bitti. Yağmurda içerisi kuru, dışarısı ıslak. Yıllardır tersiydi." },
    { ad: "Bahçeyi ve kümesi kur", tl: 15000, gun: 9, oldu: "On iki tavuk geldi. Horoz hepsini kapıda tek tek karşıladı, sonra bana baktı. Ben de selam verdim." },
    { ad: "Dutun altına sofra kur", tl: 22000, gun: 10, oldu: "On iki sofra dizildi. İlk pazar bütün bloklar aşağı indi, asansörler boş kaldı." },
  ],
  hafta: [
    "Kahvaltıya gelenlerin yarısı eskiden buralıymış. Evlerinin yerini gösterdiler: asansörün yanı.",
    "Dut döküldü. Herkes altına çarşaf tuttu. Çarşafa iki kilo dutla bir kedi düştü.",
    "Yumurta tükendi. Bir hanım tavuktan sıra numarası istedi.",
  ],
  dertler: [
    { id: "horoz", soz: "Bloktan şikâyet var: Horoz sabah dörtte ötüyor. Horoz da bloktan şikâyetçi.", care: "Kümesi arka tarafa taşıt", tl: 390, oldu: "Kümes taşındı. Horoz artık arka bloğu uyandırıyor. Onlar memnun, servise yetişiyorlar.", boyle: "Şikâyet kâğıdı geldi. Kâğıdı horoz yedi, cezası duruyor." },
    { id: "sinir", soz: "Müteahhit geldi, iki daire önerdi. Dut ağacına da ayrıca bir tane.", care: "Sınırı ölçtür, tapuyu göster", tl: 560, oldu: "Ölçüldü. Duvar doğruymuş, blok on santim bizim tarafta. Artık daha kibar konuşuyorlar.", boyle: "Kapının önüne kum döktüler. Misafir sofraya tırmanarak geliyor." },
    { id: "su", soz: "Yamacın suyu kesildi. Basınç yukarı çıkmıyor, o da benim gibi dizinden şikâyetçi.", care: "Hidrofor taktır", tl: 640, oldu: "Su geldi. Basamak hâlâ kırk dokuz.", boyle: "Bahçe sarardı. Dut direniyor, biz de ona bakıyoruz." },
  ],
  isler: [
    { id: "dut", ad: "Dutun altında otur", dk: 20, etki: "m4 v1", olur: ["Ankara’nın ışıkları ayağının altında yandı. Yamacın manzarası var, asansörü yok.", "Dal rüzgârda omzuna değdi. Ağaç seni tanıdı."] },
    { id: "kumes", ad: "Kümesi temizle", dk: 30, enerji: 8, etki: "m2 be1 i1", olur: ["On iki tavuk iş boyunca arkanda durdu. Ustabaşı gibi, hepsi.", "Folluktan on bir yumurta topladın. On ikinci tavukla bakıştınız. Yarına anlaştınız."] },
    { id: "turku", ad: "Akşam sofrada türkü söyle", dk: 35, saat: [hm(19), hm(23)], acik: true, zar: ["karizma", 5], etki: "m6 ka1 i1", olmazEtki: "m1",
      olur: ["Blokların pencereleri tek tek açıldı. Dokuzuncu kattan ikinci ses geldi.", "Türkü bitti, yamaç sustu. Sonra bir balkon “Bir daha,” dedi."],
      olmaz: ["Sözünü unuttun. Dokuzuncu kat hatırlattı, üçüncü kat düzeltti."] },
  ],
  veda: "Horoz kapıya kadar geçirdi. {tl} yattı. Duttan bir dal kesip sana verdiler, dikersin diye.",
};
