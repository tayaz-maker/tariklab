// Wooden toys of Eyüp: tops, rattles, little carts, painted as they were painted three hundred years ago. Two people left who know how.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "eyp.mulk", ad: "Topaç Oyuncak atölyesi", kisa: "oyuncak atölyesi", x: 32.5, y: 9.5, yer: "eyp.mulk", fiyat: 285000, gelir: 1420,
  aylar: [0.8, 0.8, 0.9, 1.2, 1, 1, 0.9, 0.9, 0.9, 0.9, 1, 1.7], bakan: "eyp.vedat",
  satilik: [
    "Vitrinde yüz elli topaç, hepsi duruyor. Vedat Usta birine dokundu, öbürleri kıskandı.",
    "Eyüp’te bu işi bilen iki kişi kalmış. İkisi de bu dükkânda, biri diğerine çay getiriyor.",
    "Kapıyı açınca bir kaynana zırıltısı ses verdi. Zil bozukmuş, bunu takmışlar, daha iyi olmuş.",
  ],
  tamir: [
    { ad: "Torna tezgâhını onart", tl: 17000, gun: 6, oldu: "Torna döndü, ilk topaç çıktı. Vedat Usta onu satmadı, cebine koydu, akşama kadar yokladı." },
    { ad: "Kök boyaları ve rafları yenile", tl: 14000, gun: 7, oldu: "Kırmızı kırmızı oldu. Eskisi de kırmızıydı ama bunu görünce eskisi pembeymiş dediler." },
    { ad: "Arka odayı atölye dersine aç", tl: 23000, gun: 10, oldu: "On iki kişilik masa kuruldu. İlk derse on iki dede geldi, torunlar kapıda bekledi." },
  ],
  hafta: [
    "Bir adam kırk yıl önce kaybettiği topacı tarif etti. Usta yaptı. Adam çevirdi, durana kadar konuşmadı.",
    "Bir müze yirmi parça istedi. Birini fazla yaptık, onunla biz oynadık, kontrol amaçlı.",
    "Bir turist tahta düdüğü öttürdü, meydandaki bütün güvercinler kalktı. İki tane daha aldı.",
  ],
  dertler: [
    { id: "agac", soz: "Ihlamur gelmedi, yerine çam yollamışlar. Çamdan topaç olur ama dönerken söylenir.", care: "Kuru ıhlamur getirt", tl: 720, oldu: "Ihlamur geldi, iki yıl beklemiş. Bizden sabırlı. İlk topaç on dakika döndü.", boyle: "Çamdan yaptık. Gerçekten söyleniyorlar. Çocuklar buna bayıldı, büyükler bir şey anlamadı." },
    { id: "plastik", soz: "Karşıya bir tezgâh açıldı, plastik topaç satıyor. Işığı var, müziği var, ömrü yok.", care: "Kapıya eski usul bir gösteri kur", tl: 540, oldu: "Kapıda topaç yarışı yaptık. Bizimki plastiği geçti, plastiğin pili bitti.", boyle: "Bir hafta bakıştık. Sonunda onların satıcısı gelip bizden bir topaç aldı, kendine." },
    { id: "nem", soz: "Haliç’ten nem vurdu, davulların derisi gevşedi. Hepsi alçak sesle konuşuyor.", care: "Depoya nem alıcı koy", tl: 890, oldu: "Davullar gerildi. Biri kendiliğinden bir kere vurdu, hepimiz ona baktık.", boyle: "Yüz davulu elden kuruttuk. Kulaklarımız bir hafta mahalle düğünündeydi." },
  ],
  isler: [
    { id: "cevir", ad: "Bir topaç çevir", dk: 15, etki: "m4", olur: ["Topaç döndü, döndü, dururken bile dönüyormuş gibi yaptı. Sen de arada öyle yapıyorsun.", "İp boşandı, topaç kaldırıma düştü, üç çocukla bir memur başına toplandı."] },
    { id: "boya", ad: "Beşiklere lale çiz", dk: 40, enerji: 4, zar: ["zihin", 5], etki: "m4 zi1 v1", olmazEtki: "m1", olur: ["Lale oldu. Serap baktı, “Bunu üç yüz yıl önce de böyle çizmişler,” dedi. Övdü sandın, doğru sandın.", "Fırça bir kere titredi, bir yaprak eğildi. Usta “Rüzgâr almış,” dedi, sattı."], olmaz: ["Lale lahanaya benzedi. Bir aile özellikle onu istedi, bebeğin adı Kerem’miş, lahana severmiş."] },
    { id: "torna", ad: "Vedat Usta’yla tornaya geç", dk: 45, enerji: 6, biri: "eyp.vedat", saat: [hm(9), hm(18)], etki: "b3 m2 be1", olur: ["Talaş kolundan aşağı bukle bukle aktı. Usta talaşı da attırmadı: “Onun da bir oyuncağı çıkar.”", "“Ağaç sana ne olacağını söyler,” dedi. Dinledin. Çıngırak olacakmış."] },
  ],
  veda: "Vedat Usta kapıdaki kaynana zırıltısını söktü, sana verdi: “Zil lazım olur.” {tl} yattı, eve kadar ses çıkardın.",
};
