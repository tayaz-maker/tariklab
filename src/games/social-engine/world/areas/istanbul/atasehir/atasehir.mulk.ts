// The model-maker's floor above the copy shop of Ataşehir: every tower of the new centre stood here first, forty centimetres high, with trees of sponge.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "ats.mulk", ad: "Pencere’nin üst katı", kisa: "maket atölyesi", x: 41.5, y: 20.5, yer: "ats.mulk", fiyat: 380000, gelir: 1850,
  aylar: [0.8, 1, 1.3, 1.3, 1.2, 0.9, 0.6, 0.7, 1.2, 1.2, 1, 0.8], bakan: "ats.banu",
  satilik: [
    "Üst kat maket atölyesiymiş. Köşede kırk santimlik bir gökdelen duruyor, asansörü çalışıyor, gerçeğininki bozuk.",
    "Bir kavanoz sünger ağaç, bir kavanoz insan. İnsanların hepsi yürüyor, hiçbirinin yüzü yok.",
    "Banu merdivenden seslendi: “Usta gitti, şehir kaldı.” Masada daha yapılmamış üç blok yatıyor.",
  ],
  tamir: [
    { ad: "Kesim masası ve ışık", tl: 34000, gun: 7, oldu: "Işık geldi. Masadaki mahallede sabah oldu, sokağa henüz olmadı." },
    { ad: "Lazer kesici al", tl: 30000, gun: 6, oldu: "Lazer bir apartmanı dört dakikada kesiyor. Karşı şantiye üç yıldır beşinci katta, gelip seyrediyorlar." },
    { ad: "Cam vitrin, sergi rafı", tl: 20000, gun: 5, oldu: "Rafa on iki kule dizdik. Banu en küçüğüne perde taktı, orada birisi oturuyormuş artık." },
  ],
  hafta: [
    "Satış ofisi maket istedi, gölü olsun dediler. Arsada göl yok. “Maketin gölü olur,” dedik, olduğu yazıldı.",
    "Bir müşteri maketteki dairesini buldu, balkonuna minik bir sandalye koydurdu. Tapudan önce taşındı.",
    "Belediye parkı küçük bulmuş. Süngerden dört ağaç ekledik, geçti. Gerçeğine de aynı kavanozdan istediler.",
  ],
  dertler: [
    { id: "kedi", soz: "Kedi gece makete girmiş. Üç blok yıkık, meydanda yatıyor. Ölçeği bozdu ama huzurlu.", care: "Camlı dolap yaptır", tl: 760, oldu: "Dolap geldi. Kedi camın dışından şehre bakıyor, bütün belediye başkanları gibi.", boyle: "Müşteri kediyi heykel sandı, projeye ekletti. Meydanın ortasında artık resmen bir kedi var." },
    { id: "kat", soz: "Projeye altı kat daha eklenmiş, biz maketi bitirmiştik. Kule tavana değiyor.", care: "Maketi baştan ölçekle", tl: 1200, oldu: "Ölçeği küçülttük. İnsanlar toz kadar kaldı. Mimar “Gerçekçi olmuş,” dedi.", boyle: "Son altı katı yatay koyduk, yanına “temsilî” yazdık. Kimse sormadı, iki daire satıldı." },
    { id: "yapistirici", mevsim: "yaz", soz: "Sıcaktan yapıştırıcı gevşedi. On ikinci kattaki daireler dokuzuncu kata indi.", care: "Klima taktır", tl: 1500, oldu: "Klima çalıştı, katlar yerine döndü. Dokuzuncu kattakiler misafirleri özledi.", boyle: "Sabahları katları yerine iterek açıyoruz. İşe asansörle değil parmakla çıkıyorlar." },
    { id: "elektrik", mevsim: "kis", soz: "Maketin ışıkları yanınca fotokopinin ışığı sönüyor. Banu karanlıkta arkalı önlü çekiyor.", care: "Ayrı sigorta çektir", tl: 690, oldu: "Ayrıldı. Akşam makette iki yüz pencere yandı, sokakta on dört.", boyle: "Banu’yla nöbet kurduk: o çekerken şehir uyuyor. Şehir pek itiraz etmedi." },
  ],
  isler: [
    { id: "agac", ad: "Sünger ağaç dik", dk: 20, etki: "m4", olur: ["Cımbızla otuz ağaç. Sonuncusunu bir çatıya koydun, projede yok, kimse çıkarmadı.", "Bir bank, bir ağaç, bir insan. İnsanı bankın önünde bıraktın, birazdan oturur."] },
    { id: "kule", ad: "Son katı oturt", dk: 40, enerji: 5, zar: ["irade", 5], etki: "m5 ir1", olmazEtki: "m-1", olur: ["Nefesini tuttun, kat oturdu. Kırk santim yukarıda, elin titremeden. Şehir seni alkışlayamadı, elleri yok.", "Son katı koydun, ışığı yaktın. Masanın üstünde akşam oldu."], olmaz: ["Nefesin kuleyi devirdi. Yıkım kararı yoktu, tutanağı Banu tuttu, iki nüsha."] },
    { id: "banu", ad: "Banu’yla pencereleri say", dk: 25, biri: "ats.banu", saat: [hm(8), hm(19)], etki: "b3 m3", olur: ["İki yüz on altı pencere. Banu birini işaretledi: “Burada ben oturuyorum, güneye bakıyor.”", "Banu’nun saydığıyla seninki tutmadı. Aradaki pencereyi bulana kadar çay soğudu, buldunuz, tuvaletmiş."] },
  ],
  veda: "Banu maketten bir sokak lambası söküp avucuna koydu. Pilli, hâlâ yanıyor. {tl} yattı. Lamba cebinde bir kere yandı söndü.",
};
