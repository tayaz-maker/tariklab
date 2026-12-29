// Forty metres of neon at the top of the Salhane towers: the whole bay reads it.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "bay.mulk", ad: "Kulenin neon tabelası", kisa: "neon tabela", x: 67.5, y: 9.5, yer: "neon", fiyat: 270000, gelir: 1240, bakan: "bay.ogun",
  satilik: [
    "Kulenin tepesinde kırk metrelik bir tabela. Bir tek harfi yanıyor. “A”.",
    "Güvenlik “Tabela satılık,” dedi. Başını kaldırdın, kaldırdın. Kâğıt aşağıdaymış.",
    "Eski reklamdan yalnız “UCUZ” kalmış. Körfez üç yıldır neyin ucuz olduğunu merak ediyor.",
  ],
  tamir: [
    { ad: "Trafoyu ve kabloyu yenile", tl: 15000, gun: 6, oldu: "Kablo bitti. Düğmeye bastım, Karşıyaka’dan alkış geldi." },
    { ad: "Neon tüplerini değiştir", tl: 26000, gun: 9, oldu: "Tüpler takıldı. Pembe, mavi, bir de adı olmayan bir renk. Martılar yön değiştirdi." },
    { ad: "Yürüyen yazı düzeni kur", tl: 36000, gun: 12, oldu: "Yazı artık yürüyor. İlk yazdığım “DENEME”ydi. Altı kişi ne sattığımızı sordu." },
  ],
  hafta: [
    "Bir gazozcu, bir düğün salonu, bir de evlenme teklifi. Teklifin cevabı karşı kıyıdan fenerle geldi.",
    "Bir gece yalnız “İYİ GECELER” yazıldı. En çok o gün aradılar.",
    "Bir esnaf rakibinin reklamının yanına ok koydurdu. İkisi de para verdi.",
  ],
  dertler: [
    { id: "harf", soz: "“BALIK PİŞİRİCİSİ”nin B’si söndü. Müşteri gelmiyor, arayan çok.", care: "Tüpü değiştir", tl: 480, oldu: "B yandı. Balıkçı rahatladı. Gelmeye hazırlananlar üzüldü.", boyle: "İkinci harf de gitti. Tabela artık kimsenin bilmediği bir dilde." },
    { id: "leylek", soz: "Tabelanın “O”suna leylek yuva yaptı. Işıklı, sıcak, kirası yok.", care: "Yuvaya ayrı bir direk diktir", tl: 620, mevsim: "yaz", oldu: "Leylek taşındı. “O” boş kaldı. Leylek arada dönüp içinden bakıyor.", boyle: "Müşteri harf başına para veriyor. “O”yu saymıyor, dolu diye." },
    { id: "pembe", soz: "Karşı bloktan şikâyet: Yatak odaları pembe. İki kişi teşekkür etmiş.", care: "Gece kısan bir saat taktır", tl: 540, oldu: "On ikide ışık kısılıyor. Üç çift geri açılmasını istedi.", boyle: "Ceza kesildi. Memur tutanağı pembe ışıkta yazmış, güzel çıkmış." },
  ],
  isler: [
    { id: "bak", ad: "Işıklar yanınca aşağıdan bak", dk: 15, saat: [hm(17, 30), hm(23, 59)], etki: "m5", olur: ["Önce bir harf, sonra öbürü, sonra bütün körfez. Suyun üstünde tersten okudun.", "Pembe ışık yüzüne geldi. Yanındaki yabancı da pembeydi, gülüştünüz."] },
    { id: "yazdir", ad: "Bir gece kendi sözünü yazdır", dk: 20, tl: 40, etki: "m6 i1", olur: ["“YARIN DA BURADAYIZ” yazdırdın. Kim olduğunuzu kimse sormadı.", "“İYİ Kİ” yazdırdın, gerisini bıraktın. Bütün şehir kendi cümlesini tamamladı."] },
    { id: "bagla", ad: "Reklam vereni ikna et", dk: 30, enerji: 4, saat: [hm(9), hm(19)], zar: ["karizma", 5], etki: "m4 ka2 i1", olmazEtki: "m-1 ka1",
      olur: ["“Kaç kişi görür?” dedi. Pencereyi açtın, körfezi gösterdin. İmzaladı.", "Turşucuya “Sizi vapurdan okuyacaklar,” dedin. Adam ceketini ilikledi."],
      olmaz: ["Adam kendi adını kırk metre yazdırmak istedi. Adı Ali. Hesap tutmadı."] },
  ],
  veda: "Düğmeyi son kez indirdin, kule karardı. {tl} yattı. Ertesi gece bir harf yandı. “A”. Yine.",
};
