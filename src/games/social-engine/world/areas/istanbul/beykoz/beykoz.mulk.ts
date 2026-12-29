// The boathouse on the Göksu: twelve rowing boats, a slipway, and a room above it that hears the stream all night.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "byk.mulk", ad: "Göksu Kayıkhanesi", kisa: "kayıkhane", x: 16.5, y: 20.5, yer: "byk.mulk", fiyat: 760000, gelir: 3400, yatak: true,
  aylar: [0.3, 0.4, 0.8, 1.2, 1.6, 1.7, 1.6, 1.5, 1.2, 0.9, 0.5, 0.3], bakan: "byk.ayla",
  satilik: [
    "On iki kayık, on bir çift kürek. Ayla Kaptan “On ikincisi hep suda bir yerde,” dedi.",
    "Kızakta bir kayık yatıyor, adı yarım yazılmış: “Gülüz…”. Boyacı âşık olmuş, harf ona kalmış.",
    "Üst katta bir oda, altında dere. Ev sahibi kirayı değil, sesi övüyor.",
  ],
  tamir: [
    { ad: "Kızağı ve iskeleyi onar", tl: 60000, gun: 12, oldu: "Kızak yağlandı. İlk kayık kendi kendine indi, biz selamladık. Yukarıdaki odaya da yatak koyduk." },
    { ad: "Kayıkları kalafatla", tl: 42000, gun: 10, oldu: "On ikisi de zift koktu, sonra boya, sonra yaz. Biri hâlâ su alıyor, onu ayrılmak isteyen çiftlere veriyoruz." },
    { ad: "Fener ve çay köşesi kur", tl: 36000, gun: 8, oldu: "Akşamları on iki fener. Dere iki kat aydınlık, biri yukarıda biri suda. Çay üstüne sıra oldu." },
  ],
  hafta: [
    "Pazar günü kayıkların hepsi çıktı, on ikisi de döndü. Birinden üç kişi inmişti, iki binmişlerdi. Yolda birini almışlar.",
    "Bir adam bir saat kiraladı, kıyıdan ayrılmadı. “Düşünüyorum,” dedi. Kayık da onunla düşündü.",
    "Bir düğün fotoğrafçısı gelini kayığa oturttu, damadı kürekte unuttu. Fotoğraf çok güzel çıkmış.",
  ],
  dertler: [
    { id: "kurek", soz: "Bir çift kürek akıntıya kapılmış. Hisarın önünde görülmüş, selam vermeden geçmiş.", care: "Yeni kürek yontturt", tl: 640, oldu: "Yeni kürekler geldi, eskisinden ağır. Kol yapıyor diye sporcular istemeye başladı.", boyle: "Tek kürekle çıkanlar daire çizdi. Kimse şikâyet etmedi, manzara aynıydı, dört kere." },
    { id: "ordek", soz: "Üç numaralı kayığa ördek yuva yapmış. Beş yumurta, bir kötü bakış.", care: "Yuvaya ayrı bir sal yaptır", tl: 380, oldu: "Ördek sala taşındı, sonra beş çocuğuyla teftişe geldi. Her sabah on iki kayığı sayıyor.", boyle: "Üç numarayı kiralamadık. Kapıya “Doğum izninde” yazdık, en çok onu sordular." },
    { id: "lodos", mevsim: "kis", soz: "Lodos iskelenin iki tahtasını götürmüş. Birini Kanlıca’da bulduk, öbürü tatilde.", care: "Tahtaları değiştir", tl: 1250, oldu: "Tahtalar değişti. Yenileri sarı duruyor, eskiler onlara daha alışamadı.", boyle: "Oradan uzun adımla geçiyoruz. Ayla Kaptan buna “nöbet” diyor." },
    { id: "yosun", mevsim: "yaz", soz: "Dere sıcaktan yosun tuttu. Kürek çeken saç tarıyor gibi.", care: "Dereyi taratıp temizlet", tl: 1100, oldu: "Temizlendi. Dipten bir yüzük, iki gözlük, bir de 1974’ten gazoz şişesi çıktı. Şişe dolu.", boyle: "Yeşil dere fotoğrafta çıkıyormuş. Gelenler “Filtre mi?” diye soruyor." },
  ],
  isler: [
    { id: "ip", ad: "Kayıkları bağla", dk: 20, etki: "m4 be1", olur: ["On iki düğüm, on iki isim. Sonuncusunu bağlarken ilkini unutmuyorsun artık.", "Su kayıkları birbirine vurdurdu, tahta sesi. Kapıyı kapattın, ses içeride kaldı."] },
    { id: "akinti", ad: "Derenin ağzına kürek çek", dk: 45, enerji: 11, zar: ["beden", 5], etki: "m6 be2", olmazEtki: "m1", olur: ["Dere bitti, Boğaz başladı. Kürek bir anda ağırlaştı, sen de bir anda büyüdün.", "Akıntıyı yandan aldın. Hisarın taşları yavaş yavaş geçti, sen onlara değil onlar sana baktı."], olmaz: ["Akıntı seni nazikçe geri getirdi. Ayla Kaptan zaten iskelede bekliyordu, elinde çay."] },
    { id: "kaptan", ad: "Ayla Kaptan’la kayık boya", dk: 40, enerji: 5, biri: "byk.ayla", saat: [hm(8), hm(19)], etki: "b3 m4", olur: ["Yarım kalan adı tamamladınız. “Gülüzar” değilmiş, “Gülüzgün”müş. Olduğu gibi yazdınız.", "Ayla Kaptan fırçayı sana verdi, kendi ağa oturdu. Boya kurudu, balık gelmedi, iki tarafa da iyi geldi."] },
  ],
  veda: "Ayla Kaptan on ikinci küreği sana verdi, duvara asarsın diye. {tl} yattı. Dere arkandan aynı sesi çıkardı, küsmemiş.",
};
