// The coach house behind the mansion: long tables, forty sockets and a swallow.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "bor.mulk", ad: "Köşkün eski arabalığı", kisa: "eski arabalık", x: 16.5, y: 9.5, yer: "bor.paterson", fiyat: 250000, gelir: 1100,
  aylar: [1.3, 0.9, 1.1, 1.15, 1.2, 1.3, 0.5, 0.4, 0.8, 1.2, 1.25, 1.2], bakan: "bor.tulin",
  satilik: [
    "Köşkün arkasında atlı arabaların durduğu bir yapı. İçinde araba yok, bir tekerleği var, bir de “Satılık” kâğıdı.",
    "Kapıdaki öğrenciler “Burası açılsa hep geliriz,” dedi. Sordun, paraları yokmuş.",
    "Tavandan bir kırlangıç çıktı. Emlakçı “O kiracı,” dedi, “güzün gidiyor.”",
  ],
  tamir: [
    { ad: "Çatıyı ve camları yenile", tl: 14000, gun: 9, oldu: "Çatı bitti, camlar takıldı. Kırlangıç kendi camını istedi, üstte küçük bir delik bıraktırdım." },
    { ad: "Uzun masaları ve prizleri koy", tl: 18000, gun: 7, oldu: "Dört uzun masa, kırk priz. Öğrenciler önce prizi seçiyor, sonra arkadaşını." },
    { ad: "Yanına kış bahçesi ekle", tl: 30000, gun: 13, oldu: "Kış bahçesi açıldı. Final haftası üç kişi içeride sabahladı. Kahvaltıyı onlar hazırlamış." },
  ],
  hafta: [
    "Vize haftasıydı. Kahve suyu üç kere yetmedi, sessizlik bir kere.",
    "Bir çay, altı saat. Rekor kırıldı, adını duvara yazdılar.",
    "Bir tez bitti. Bütün masa alkışladı, yazan uyuyordu.",
  ],
  dertler: [
    { id: "hat", soz: "İnternet gitti. Kırk kişi başını kaldırdı, ilk defa birbirini gördü.", care: "Hattı yenilet", tl: 460, oldu: "İnternet geldi. İki kişi hâlâ konuşuyor, dokunulmadı.", boyle: "İnternetsiz bir hafta geçti. Kalanlar satranç öğrendi, gidenler karşı kafede." },
    { id: "sandalye", soz: "Sandalyeler eksiliyor. Yurtta aynı sandalyeden görmüşler.", care: "Sandalyeleri numaralat, eksiği al", tl: 520, oldu: "Numaralar çakıldı. On yedi numara hâlâ yurtta. Notları düzelmiş, kalsın dediler.", boyle: "Altı sandalye daha gitti. Müşteri ayakta içiyor, kalkması kolay oluyor." },
    { id: "makine", soz: "Kahve makinesi ağlar gibi ses çıkarıyor. Final haftası kimse yadırgamadı.", care: "Makineyi tamire yolla", tl: 640, oldu: "Makine döndü. Onun sesi kesildi, öğrencilerinki sürüyor.", boyle: "Makine durdu, cezveye döndük. Sıra fakülteye kadar." },
  ],
  isler: [
    { id: "otur", ad: "Uzun masada otur", dk: 25, etki: "m3 zi1", olur: ["Solunda hukuk, sağında ziraat. Ortada sen. İkisinden de bir cümle öğrendin.", "Biri silgi istedi, verdin. Dostluklar böyle başlar, silgi dönmez."] },
    { id: "calistir", ad: "Bir öğrenciyi sınava çalıştır", dk: 40, enerji: 6, zar: ["zihin", 5], etki: "m5 zi2 i1", olmazEtki: "m1 zi1",
      olur: ["Üçüncü anlatışta gözü parladı. Sonra o sana anlattı, sen de o zaman anladın.", "“Hocam,” dedi. Değilsin. Düzeltmedin."],
      olmaz: ["İkiniz de yanlış formülü ezberlediniz. Hiç olmazsa aynısını."] },
    { id: "tezgah", ad: "Tezgâhın arkasına geç", dk: 35, enerji: 7, saat: [hm(8), hm(23)], etki: "m3 ka1 be1", olur: ["On iki kahve, dokuz isim. Üç bardağa yalnız gülen yüz çizdin, sahipleri buldu.", "“Her zamankinden,” dedi biri. İlk defa geliyordu. İkiniz de bozmadınız."] },
  ],
  veda: "Arabalığın kapısını son kez çektin. {tl} yattı. Kırlangıç da o gün yola çıkmış, aynı kapıdan.",
};
