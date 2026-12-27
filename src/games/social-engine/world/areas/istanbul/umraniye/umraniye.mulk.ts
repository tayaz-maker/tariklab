// A workshop that makes nothing but chairs, by hand, in a quarter where everything else is made by the thousand.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "umr.mulk", ad: "Kavela sandalye atölyesi", kisa: "sandalye atölyesi", x: 94.5, y: 20.5, yer: "umr.mulk", fiyat: 340000, gelir: 1720,
  aylar: [0.8, 0.8, 0.9, 1.1, 1.3, 1.4, 1.2, 1, 1.1, 0.9, 0.8, 0.8], bakan: "umr.vedat",
  satilik: [
    "İçeride otuz sandalye var, oturacak yer yok. Hepsi müşterinin. Vedat Usta kasada oturuyor, tersine çevrilmiş kasada.",
    "Duvarda tek bir çivi yok, usta çiviye karşı. “Devren” levhası bile geçmeyle tutturulmuş.",
    "Talaş dizine kadar. Bir kedi içinde yüzüyor. Kediyi de devrediyorlar mı, sormaya çekindin.",
  ],
  tamir: [
    { ad: "Tezgâhları ve testereyi yenile", tl: 24000, gun: 7, oldu: "Yeni testere öyle sessiz ki usta çalıştığını talaştan anlıyor. Alışana kadar iki kere kapattı." },
    { ad: "Kurutma odası yap", tl: 27000, gun: 9, oldu: "Ağaçlar kurutma odasında dizili, sıcak, sessiz. Filiz öğle arası orada. Kimse sesini çıkarmıyor." },
    { ad: "Teşhir için kaldırıma yer aç", tl: 21000, gun: 6, oldu: "Kaldırıma altı sandalye koyduk. Beşine emekliler oturdu, altıncıyı satabildik. Beşi de iyi reklam." },
  ],
  hafta: [
    "Bir düğün salonu iki yüz sandalye istedi. Usta “Bir düşüneyim,” dedi. İki yüzüyle de tek tek görüşecekmiş.",
    "Biri dedesinin sandalyesini getirdi, bir ayağı kısaydı. Usta öbür üçünü kesmedi, birini uzattı. Fark buymuş.",
    "Bir kahvehane aynı sandalyeden kırk tane aldı. İlk gün hepsi aynı köşeye çekilmiş, köşe güzelmiş.",
  ],
  dertler: [
    { id: "gurultu", soz: "Üst komşu şikâyet etti: planya bebeği uyutmuyormuş. Bebeğe sordum, bir şey demedi.", care: "Tezgâhın altına lastik koydur", tl: 560, oldu: "Lastik kondu. Bebek şimdi planya durunca uyanıyormuş, mola saatini ona göre ayarladık.", boyle: "İki hafta yalnız zımpara yaptık. Bütün sandalyeler ipek gibi, hepsi de ayaksız." },
    { id: "kurt", soz: "Gelen kayından kıtır kıtır ses geliyor. İçinde biri bizden önce işe başlamış.", care: "Keresteyi fırınlat", tl: 830, oldu: "Fırınlandı, ses kesildi. Bir tahtada güzel bir yol açmışlar, ondan sırtlık yaptık, oyma diye sattık.", boyle: "Kurt bir sandalyeyi bitirdi. İşçiliği de fena değildi, yalnız ayağı incecik bırakmış." },
    { id: "taklit", soz: "Sanayide bizimkinin fotoğrafını asmışlar, yarı fiyatına. Fotoğraf bizim, sandalye onların.", care: "Altına mühür yaptır", tl: 480, oldu: "Her sandalyenin altına mühür bastık. Şimdi müşteriler gittikleri evlerde sandalyeyi ters çeviriyor.", boyle: "Onlarınki üç günde dağılmış, bize tamire getiriyorlar. İki kere kazandık, bir kere üzüldük." },
  ],
  isler: [
    { id: "otur", ad: "Bitmiş sandalyeye otur", dk: 15, etki: "m3 e2", olur: ["Oturdun, kalkmadın. Usta başını salladı: “Bu olmuş.” Kontrol böyle yapılıyormuş.", "Sırtın sandalyeyi tanıdı. Evdekine nasıl anlatacaksın, bilmiyorsun."] },
    { id: "zimpara", ad: "Zımparaya geç", dk: 45, enerji: 8, zar: ["irade", 5], etki: "m3 ir1 be1", olmazEtki: "m-1 be1", olur: ["Yüz elli sayı, iki yüz sayı, üç yüz sayı. Tahta artık sayılara değil sana cevap veriyor.", "Parmağını gezdirdin, takılacak yer kalmadı. Bir tek kendi düşüncene takıldın."], olmaz: ["Aynı yeri çok zımparaladın, tahta inceldi. Usta “Buna ancak kedi oturur,” dedi, kedi de oturdu."] },
    { id: "gecme", ad: "Vedat Usta’yla geçme çak", dk: 35, enerji: 5, biri: "umr.vedat", saat: [hm(8), hm(18)], etki: "b3 m3", olur: ["Tokmak üç kere vurdu, iki parça bir oldu. “Çivi zorlar,” dedi usta, “geçme ikna eder.”", "Kavelayı ters tuttun. Usta düzeltmedi, bekledi. Sen buldun. O da çay söyledi."] },
  ],
  veda: "Vedat Usta sana ilk zımparaladığın sandalyeyi verdi. {tl} yattı. Sandalye ağırdı, yolda iki kere oturup dinlendin.",
};
