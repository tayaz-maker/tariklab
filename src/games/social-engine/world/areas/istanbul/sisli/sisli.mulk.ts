// A fashion workshop in Osmanbey, given over with its dummies: eleven of them, one without a head, and a pattern book older than the building.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "sis.mulk", ad: "Kalıp Moda atölyesi", kisa: "moda atölyesi", x: 32.5, y: 20.5, yer: "sis.mulk", fiyat: 430000, gelir: 2150,
  aylar: [0.7, 0.9, 1.2, 1.3, 1.3, 1.1, 0.7, 0.8, 1.2, 1.2, 0.9, 0.8], bakan: "sis.lerzan",
  satilik: [
    "On bir manken vitrinde sıraya girmiş, biri başsız. Lerzan Hanım “En iyi dinleyen o,” dedi.",
    "Kalıp defteri 1968’den başlıyor. İlk sayfada bir gelinlik, son sayfada “devren” yazıyor.",
    "Devir bedeline mankenler dâhil. Kumaş tozu da dâhil, o zaten hiçbir yere gitmiyor.",
  ],
  tamir: [
    { ad: "Makineleri elden geçir", tl: 26000, gun: 8, oldu: "On makine aynı anda çalıştı. Üst kattaki komşu yağmur başladı sanıp çamaşırı topladı." },
    { ad: "Kesim masasını ve ışığı yenile", tl: 34000, gun: 10, oldu: "Masa yedi metre oldu. İlk kesimde makas bir uçtan öbürüne üç mola verdi." },
    { ad: "Vitrini ve prova odasını kur", tl: 48000, gun: 12, oldu: "Prova odası açıldı, üç aynalı. Müşteriler üç kişiymiş gibi karar veremiyor." },
  ],
  hafta: [
    "Bir düğün sahibi geldi, on bir nedime, on bir ayrı “ben kısayım.” Mankenler saygıyla sustu.",
    "Bir toptancı “Aynısından iki yüz,” dedi. Lerzan Hanım iki yüzünü de ayrı ayrı ütületti.",
    "Tiyatrodan aradılar, bir pelerin istediler. Denemek için bütün atölye sırayla kral oldu.",
  ],
  dertler: [
    { id: "kumas", soz: "Gelen top yanlış renk. Fişte “gece mavisi” yazıyor, ama bu düpedüz öğlen.", care: "Topu değiştirt, kargoyu öde", tl: 980, oldu: "Doğru top geldi. Gece gibi maviydi, herkes açtı baktı, biri esnedi.", boyle: "Öğlen mavisiyle diktik. Müşteri aldı, ama yalnız öğlenleri giyecekmiş." },
    { id: "igne", soz: "Baş makinenin iğnesi her üç dakikada kırılıyor. Makine küstü galiba, geçen hafta azarlamıştım.", care: "Servisi çağır", tl: 760, oldu: "Servis bir vidayı sıktı. Ben de özür diledim, hangisi işe yaradı bilmiyoruz.", boyle: "İki hafta elde diktik. Parmaklarımızda yüksük izi var, tokalaşırken belli oluyor." },
    { id: "kopya", soz: "Karşı vitrinde bizim ceketin aynısı var. Düğmesi bile aynı, yalnız ilikleri ters.", care: "Kalıbı tescil ettir", tl: 1400, oldu: "Tescil belgesi duvarda. Karşı vitrin ceketi çevirdi, astarını satıyor.", boyle: "Artık bizimkine “onunkinin aynısı” diyorlar. Lerzan Hanım iki gün düğme dikti, sinirden." },
  ],
  isler: [
    { id: "defter", ad: "Kalıp defterini karıştır", dk: 20, etki: "m4", olur: ["Bir sayfanın kenarına “bu olmaz” yazılmış, altına “oldu” yazılmış. Arada on beş yıl var.", "Bir palto kalıbının içinden bir sinema bileti çıktı. Palto da filmden kalmaymış."] },
    { id: "manken", ad: "Vitrini giydir", dk: 35, enerji: 4, zar: ["karizma", 5], etki: "m4 ka1 i1", olmazEtki: "m1", olur: ["Başsız mankene şapka astın. Üç kişi durdu, biri şapkayı sordu.", "Vitrin bitti, geri çekildin, bir kadın camda kendini o ceketle gördü ve içeri girdi."], olmaz: ["Mankenin kolu elinde kaldı. Caddeden geçen bir çocuk annesine “Bak, el sallıyor,” dedi."] },
    { id: "utu", ad: "Ütünün başına geç", dk: 40, enerji: 7, saat: [hm(9), hm(20)], etki: "m2 ir1", olur: ["Buhar yükseldi, pantolon çizgisini buldu. Sen de bir an kendi çizgini bulmuş gibi oldun.", "Yirmi gömlek. On dokuzuncuda yakalara isim takmıştın, yirminciye isim kalmadı."] },
  ],
  veda: "Lerzan Hanım kalıp defterinden bir sayfa kopardı, sana verdi: ilk ceketin kalıbı. {tl} yattı, sayfa cebinde kaldı.",
};
