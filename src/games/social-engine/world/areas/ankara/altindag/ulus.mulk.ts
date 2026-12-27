// An old caravanserai in Ulus: fourteen rooms round a yard.
import type { OzelMulk } from "../../mulk.ts";

export const MULK: OzelMulk = {
  id: "uls.mulk", ad: "Yazma Han", kisa: "eski han", x: 98.5, y: 20.5, yer: "uls.han", fiyat: 390000, gelir: 1600, bakan: "uls.esat",
  satilik: [
    "Hanın kapısı dört metre, üstündeki “Satılık” kâğıdı bir karış. Kapıyı deve sığsın diye yapmışlar.",
    "Avluda bir çeşme var, suyu yok. Yanında bir kedi var, suyu bekliyor.",
    "Eskici Esat duvardaki halkayı gösterdi. “Kervanlar buraya bağlardı.” Şimdi bir motosiklet bağlı.",
  ],
  tamir: [
    { ad: "Çatıyı kiremitle", tl: 20000, gun: 10, oldu: "Çatı kapandı. Damdan giren on bir güvercin şimdi kapıdan giriyor. Kirayı konuşacağım." },
    { ad: "Odaları ustalara hazırla", tl: 30000, gun: 12, oldu: "On dört oda boyandı. Bakırcı, keçeci, yorgancı geldi. Yorgancı ilk gün kendi yorganında uyuyakaldı." },
    { ad: "Avluyu ve çeşmeyi dirilt", tl: 44000, gun: 15, oldu: "Çeşme aktı. Kedi suya baktı, içmedi, gitti. Meğer suyu değil sırasını bekliyormuş." },
  ],
  hafta: [
    "Üç usta kirasını verdi, dördüncüsü bakır tepsi verdi. Tepsi kiradan ağır.",
    "Avluda gün boyu çekiç sesi vardı. Öğle arası verilince sessizlikten iki kişi uyandı.",
    "Bir film ekibi geldi, üç gün deve bekledi. Deve gelmedi, sahne güzel oldu.",
  ],
  dertler: [
    { id: "kapi", soz: "Kapının menteşesi paslandı. Açılırken çıkardığı sesi Kale’den duyuyorlar.", care: "Menteşeleri yenilet", tl: 620, oldu: "Kapı artık sessiz açılıyor. Ustalar gelen müşteriyi duymaz oldu, çan astılar.", boyle: "Kapı kapanmaz oldu. Gece iki köpekle bir eşek içeride konakladı. Han görevini hatırladı." },
    { id: "kavga", soz: "Keçeciyle bakırcı kavgalı. Biri sessizlik istiyor, öbürü bakırcı.", care: "Odalarını ayır", tl: 450, oldu: "Keçeci arka odaya geçti. Sessizlikten çalışamıyormuş, öğleden sonra bakırcıya oturmaya geliyor.", boyle: "Keçeci taşındı. Giderken duvarın keçesini de götürdü, oda çınlıyor." },
    { id: "mahzen", soz: "Avlunun taşı çöktü, altından bir mahzen çıktı. Müzeden gelip bakacaklar.", care: "Taşı kaldır, mahzeni temizlet", tl: 780, oldu: "Mahzenden altı küp, bir de ayakkabı çıktı. Küpler müzede, ayakkabının eşi aranıyor.", boyle: "Şerit çekildi, avlu kapalı. Müşteri müzeyi bekliyor, müze müdürü bekliyor, müdür çay bekliyor." },
  ],
  isler: [
    { id: "cay", ad: "Avluda çay iç", dk: 20, etki: "m4 v1", olur: ["Dört duvar, bir gökyüzü. Gökyüzü kare kesilince daha mavi duruyor.", "Ustanın biri çekici bıraktı, öbürü aldı. Çayın iki şekeri o ritimde eridi."] },
    { id: "oda", ad: "Boş odayı süpür", dk: 30, enerji: 8, etki: "m2 be1 i1", olur: ["Süpürgenin altından bir nal çıktı. Kapının üstüne çaktın, oda o saat tutuldu.", "Kireç dökülünce duvarda bir yazı belirdi: “Yatak sert, hancı iyi.”"] },
    { id: "pazarlik", ad: "Bir ustayla kira konuş", dk: 25, zar: ["karizma", 5], etki: "m4 ka2 i1", olmazEtki: "m-1 ka1",
      olur: ["Adam “Son,” dedi, sen çay söyledin. Üçüncü çayda son biraz daha geriye gitti.", "“Dedem bu handa yatmış,” dedi. “Benimki de,” dedin. İkinizinki de yatmamıştı, oda tutuldu."],
      olmaz: ["İkiniz de sustunuz, önce konuşan kaybedecekti. Çaycı konuştu, o kazandı."] },
  ],
  veda: "Kapı ardından kapandı, sesi Ulus’a kadar gitti. {tl} yattı. Kervanlar da böyle giderdi, hesabı kapatıp.",
};
