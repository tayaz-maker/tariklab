// A studio under the roof, with the tower in its window.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "gal.mulk", ad: "Kuleye bakan çatı atölyesi", kisa: "çatı atölyesi", x: 44.5, y: 9.5, yer: "gal.mulk", fiyat: 410000, gelir: 1700,
  aylar: [0.8, 0.85, 1, 1.1, 1.15, 1.05, 0.95, 0.95, 1.1, 1.1, 0.95, 0.9], bakan: "gal.fulya",
  yatak: true,
  satilik: [
    "Yedi kat merdiven, asansör yok. Kâğıtta “Dinç alıcıya” yazıyor. Altıncı katta bir sandalye bırakmışlar.",
    "Pencereden kule görünüyor. O kadar yakın ki kuledekiler el salladı, sen de perde baktın.",
    "Eski kiracı ressammış. Kira yerine duvara bir deniz bırakmış, ev sahibi yıllarca balık beklemiş.",
  ],
  tamir: [
    { ad: "Çatıyı ve pencereyi yenile", tl: 20000, gun: 9, oldu: "Çatı bitti. Yağmurun sesi kaldı, kendisi gitti. İkisini ayrı sevdiğimi fark ettim." },
    { ad: "Işığı ve şövaleleri kur", tl: 26000, gun: 7, oldu: "Işıklar kuruldu. Fotoğrafçı geldi, ressam geldi, ikisi aynı pencereyi istedi. Pencereyi saate böldüm." },
    { ad: "Terası ve mutfağı aç", tl: 44000, gun: 12, oldu: "Teras açıldı. Kule komşumuz oldu. Akşam ışığı yanınca “iyi akşamlar” diyorum." },
  ],
  hafta: [
    "Bir klip çekildi. Şarkıcı terasta otuz iki kere aynı yere baktı. Otuz üçüncüde kule de baktı.",
    "Resim kursu doldu. Aynı kuleyi on iki kişi çizdi, on iki kule çıktı, üçü eğik.",
    "Bir çift nişan fotoğrafı çektirdi. Yedi kat çıktıkları için ikisi de çok ciddi çıktı.",
  ],
  dertler: [
    { id: "marti", soz: "Martı pencereden girip bir portrenin burnunu almış. Portre sahibi memnun, biz değil.", care: "Pencereye tel taktır", tl: 360, oldu: "Tel takıldı. Martı camın önünde oturuyor, model oldu, ücret istemiyor.", boyle: "İkinci portrenin de kulağı gitti. Sergiye “dönem eserleri” diye koyduk." },
    { id: "merdiven", soz: "Apartman yedinci kata çıkanlardan şikâyetçi. Hepsi beşincide oturup kapı çalıyormuş.", care: "Merdivene korkuluk ve ışık yaptır", tl: 720, oldu: "Korkuluk yapıldı. Beşinci kat alışmış, “Bugün kimse gelmedi,” diye yukarı çıkmış.", boyle: "Beşinci kat kapısına ücret tarifesi astı. Su iki lira, oturmak üç." },
    { id: "boya", soz: "Boya kovası terastan aşağı devrildi. Aşağıdaki araba artık mavi. Yarısı.", care: "Arabayı boyat, gönül al", tl: 950, oldu: "Araba boyandı. Sahibi iki gün düşündü, maviyi istedi, bir de imza.", boyle: "Araba sahibi terasın altına bir kâğıt astı. Okuyan yukarı bakıyor, müşteri aşağı." },
  ],
  isler: [
    { id: "bak", ad: "Pencereden kuleye bak", dk: 15, etki: "m4", olur: ["Kulenin balkonunda biri fotoğraf çekiyordu. Karede sen de varsın artık, pencerede, elinde çay.", "Bir bulut kulenin sivrisine takıldı. Ucundan tuttu sandın, sonra bıraktı."] },
    { id: "ciz", ad: "Bir şey çiz", dk: 40, enerji: 5, zar: ["zihin", 5], etki: "m5 zi1 ir1", olmazEtki: "m1 zi1",
      olur: ["Üç çizgi, bir gölge. Fulya baktı: “Bu kule değil,” dedi. “Ama eve benziyor.” Övgüydü.", "Elin senden önce bitirdi. Kâğıdın altına adını yazdın, küçük harfle."],
      olmaz: ["Kule çizdin, vazo çıktı. İçine de çiçek çizdin, olsun."] },
    { id: "ders", ad: "Kursta model ol", dk: 45, enerji: 4, etki: "m3 ir1 ka1", olur: ["Kırk beş dakika kıpırdamadın. On iki kişi seni çizdi. On birinde burnun aynı, demek ki öyle.", "“Doğal durun,” dediler. Doğal durmanın nasıl olduğunu unuttun, onu çizdiler."] },
  ],
  veda: "Yedi katı son kez indin, altıncıda oturdun. {tl} yattı. Kule arkandan bakıyordu, o zaten hep bakar.",
};
