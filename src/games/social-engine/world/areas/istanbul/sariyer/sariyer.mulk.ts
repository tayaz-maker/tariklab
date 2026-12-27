// The copy shop between the two campuses: quiet in summer, and before the examinations the only place in Hisarüstü with a queue at two in the morning.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "sar.mulk", ad: "Çift Yüz Fotokopi", kisa: "fotokopici", x: 55.5, y: 9.5, yer: "sar.mulk", fiyat: 310000, gelir: 1600,
  aylar: [1.7, 0.7, 1, 1.2, 1.7, 1.4, 0.3, 0.2, 0.8, 1, 1.3, 0.8], bakan: "sar.zeliha",
  satilik: [
    "Üç makine, bir zımba, kırk yıllık ders notu. Zeliha Abla “Hocalar değişti, sorular değişmedi,” dedi.",
    "Kapıda “Devren” yazıyor, altına öğrenciler “ama finalden sonra” diye eklemiş.",
    "Rafta kutu kutu not: “Termodinamik, güzel yazılı”, “Tarih, ağlamalı”. Arşivi devralan ilmi devralır.",
  ],
  tamir: [
    { ad: "Makineleri yenile", tl: 31000, gun: 5, oldu: "Yeni makine dakikada seksen sayfa. Kâğıt daha soğumadan sınava giriyor." },
    { ad: "Ciltleme tezgâhı kur", tl: 18000, gun: 6, oldu: "Tezler artık burada ciltleniyor. Kapağı sıcak alanlar kapıda iki dakika sarılıyor, teze." },
    { ad: "Arkaya masa, priz, çay koy", tl: 24000, gun: 8, oldu: "Altı masa, on sekiz priz. Prizler doldu, masalar da. Çay bitince üç ayrı bölüm ortak sıra kurdu." },
  ],
  hafta: [
    "Vize haftası. Aynı notu yüz doksan kişi çektirdi, on ikinci sayfadaki yanlış yüz doksan kere doğru oldu.",
    "Bir hoca kendi notunun fotokopisini aldı. “Bu benden iyi anlatmış,” dedi, kaynak sordu.",
    "Bir çift aynı sayfaya aynı anda uzandı. İki nüsha çektik. İkinci hafta tek nüsha istediler.",
  ],
  dertler: [
    { id: "sikisti", soz: "Kâğıt sıkıştı, makine açıldı, içinden 2009’dan bir aşk mektubu çıktı. Cevabı da var mı diye bakıyoruz.", care: "Teknisyen çağır", tl: 620, oldu: "Teknisyen geldi, makine düzeldi. Mektubu panoya astık. Biri gelip aldı, kırk yaşlarında, gülüyordu.", boyle: "Makine sayfaları katlayarak veriyor. Öğrenciler bunu ek hizmet sandı, ses çıkarmadık." },
    { id: "toner", mevsim: "kis", soz: "Final haftası toner bitti. Kapıda otuz kişi var, hepsi sakin görünüyor. Bu iyi değil.", care: "Acil toner getirt", tl: 940, oldu: "Toner motosikletle geldi. Kurye alkışlandı, imza istediler, fişe attı.", boyle: "Yarısını kurşun kalemle yazdık. Birinin notu bizden iyi çıktı, kadroya alalım diyorum." },
    { id: "yaz", mevsim: "yaz", soz: "Temmuz. Kapıdan üç gündür kimse girmedi. Makineyi boşa çalıştırıyorum, arkadaş oluyor.", care: "Tez ve pansiyon ilanı dağıt", tl: 450, oldu: "İlan tuttu. Yazın tez yazan yedi kişi varmış, birbirlerini burada buldular.", boyle: "Bir tek ben geldim, bir de kedi. Kedinin fotokopisini çektik, benziyor." },
    { id: "not", soz: "Biri rafa yanlış yıllık not koymuş. Kırk kişi ekonomiye tarih çalışmış.", care: "Rafı baştan düzenle", tl: 380, oldu: "Raf düzeldi. Kırk kişiden ikisi bölüm değiştirdi, tarihi sevmişler.", boyle: "Sınavda biri “arz ve talep” yerine “Fetret” yazmış. Hoca yarım puan vermiş, haklısın demiş." },
  ],
  isler: [
    { id: "raf", ad: "Not raflarını karıştır", dk: 20, etki: "m3 zi1", olur: ["Bir notun kenarında: “Hoca burada güldü.” Yirmi yıl geçmiş, sen de orada güldün.", "“Kesin çıkar” yazan sayfayı buldun. Altına başka bir kalem: “çıkmadı.” Bir üçüncüsü: “bize çıktı.”"] },
    { id: "gece", ad: "Final gecesi makineye geç", dk: 60, enerji: 10, saat: [hm(20), hm(2)], zar: ["irade", 5], etki: "m4 ir1 i1", olmazEtki: "m-1", olur: ["Gece bir. Kuyruk bitti, ısınan kâğıt kokusu kaldı. Biri kapıdan dönüp “Geçersem size çikolata,” dedi.", "Üç yüz sayfa, çift yüz, zımbalı. Kimse adını bilmiyor ama bu gece seni herkes tanıyor."], olmaz: ["Tek yüz çektin, orman ağladı. Öğrenci boş yüzlere kendi notunu yazdı, daha iyi oldu dedi."] },
    { id: "cilt", ad: "Zeliha Abla’yla tez ciltle", dk: 35, enerji: 4, biri: "sar.zeliha", saat: [hm(8), hm(17)], etki: "b3 m3", olur: ["“Teşekkür” sayfasını okudunuz. Kedisine teşekkür etmiş, danışmanına etmemiş. Ciltlediniz.", "Zeliha Abla kapağı bastırdı, on saydı: “Dört yıl, on saniye.” Tezi iki eliyle verdi."] },
  ],
  veda: "Zeliha Abla sana bir sayfa çekti: dükkânın kapısı, siyah beyaz, çift yüz. {tl} yattı. Arka yüzünde sen vardın.",
};
