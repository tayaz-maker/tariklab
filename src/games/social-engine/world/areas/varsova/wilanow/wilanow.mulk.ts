// The umbrella mender of Wilanów: thirty that were forgotten when the sun came out, a shower in the middle of the shop to try them under, and two stools by the
// door from which the rain is waited for.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "wil.mulk", ad: "Yağmur Payı", kisa: "şemsiyeci", x: 33.5, y: 20.5, yer: "wil.mulk", fiyat: 350000, gelir: 1620,
  aylar: [0.7, 0.7, 0.9, 1.2, 1.2, 1.2, 1.2, 1, 1.1, 1.2, 1, 0.7], bakan: "wil.gustaw",
  satilik: [
    "Kovada otuz sahipsiz şemsiye var. Pan Gustaw “Güneş açınca unutulurlar,” dedi, gökyüzüne kırgın baktı.",
    "Dükkânın ortasında bir duş başlığı asılı, deneme yeri. Yerdeki çizgide “yağmur buradan başlar” yazıyor.",
    "Duvarda saplar dizili: ördek, baston, bir de çatal. Pan Gustaw “Çatalınki uzun hikâye,” dedi. Anlatmadı.",
  ],
  tamir: [
    { ad: "Kumaş tezgâhı aç", tl: 25000, gun: 6, oldu: "İlk top kumaş sarı çıktı. Gri bir salı, altı sarı şemsiye sokağa karıştı. Tramvay yavaşladı." },
    { ad: "Yağmur odası kur", tl: 33000, gun: 9, oldu: "Duvardan duvara yağmur. İlk müşteri denemeye girdi, çıkmadı. İçeriden bir sandviç istedi." },
    { ad: "Saray kapısına kiralık sepet koy", tl: 27000, gun: 5, oldu: "Gidenler kuru döndü, şemsiyelerden biri dönmedi. Gdańsk’tan kart atmış, denizi anlatıyor." },
  ],
  hafta: [
    "On dört tel, üç sap, bir ayrılık. Ayrılan çift şemsiyeyi bölüşemedi, ikisine birer yeni sattık.",
    "Bir kadın güneşte şemsiye açtırdı. “Alışsın,” dedi. Şemsiye alıştı, sokak da.",
    "Sarayın bahçıvanı dört kocaman şemsiye bıraktı. Güller içinmiş. Birine gülün adı işlenecek.",
  ],
  dertler: [
    { id: "ruzgar", soz: "Göl tarafından ters bir rüzgâr esti. On iki şemsiye aynı anda tabağa döndü.", care: "Sağlam tel getirt", tl: 590, oldu: "Yeni teller geldi. Rüzgâr bir daha denedi, şemsiyeler selam verip doğruldu.", boyle: "Tabakları öylece bıraktınız. İçlerinde yağmur birikti, serçeler memnun." },
    { id: "dus", soz: "Deneme duşu kapanmıyor. Dükkânda iki gündür sonbahar var.", care: "Tesisatçı çağır", tl: 640, oldu: "Duş sustu. Pan Gustaw bir süre kuru dükkânda ne yapacağını bilemedi.", boyle: "Çizmeyle çalıştınız. Müşteri arttı, aralarında bir de ördek var." },
    { id: "kurak", mevsim: "yaz", soz: "Üç haftadır tek damla yok. Pan Gustaw bulutlara adlarıyla sesleniyor.", care: "Güneşlik kumaşı al", tl: 680, oldu: "Güneşlikler tuttu. Yeni evlerin balkonları bir günde renklendi, gölge kiraya çıktı.", boyle: "Yağmuru beklediniz. Geldiği gün pazardı, dükkân kapalıydı." },
    { id: "kar", mevsim: "kis", soz: "Islak kar yağdı. Şemsiyeler ağırlıktan diz çöktü, kapıda yirmi hasta var.", care: "Kışlık sağlam sap al", tl: 560, oldu: "Yirmisi de ayağa kalktı. Pan Gustaw her birinin sırtına hafifçe vurdu.", boyle: "Kartonla sardınız. Kardan adam gibi gittiler, ikisi tramvayda eridi." },
  ],
  isler: [
    { id: "ac", ad: "Sahipsiz bir şemsiye aç", dk: 15, etki: "m4", olur: ["İçinden bir alışveriş listesi düştü: süt, ekmek, cesaret. İlk ikisi kolaydı.", "Açtın, gökyüzü biraz küçüldü, sen biraz büyüdün. Kapatırken ikiniz de isteksizdiniz."] },
    { id: "tel", ad: "Bir tel değiştir", dk: 30, enerji: 4, zar: ["zihin", 5], etki: "m4 zi1", olmazEtki: "m-1", olur: ["Yedi teli sağlamdı, sekizinciyi sen yaptın. Şemsiye tek ağızdan açıldı.", "Pan Gustaw duşun altına soktu: kuru. El sıkıştınız, elleriniz ıslaktı."], olmaz: ["Tel fırladı, duştan bir damla düştü, tam ensene. Pan Gustaw “Deneme,” dedi."] },
    { id: "bekle", ad: "Pan Gustaw’la yağmuru bekle", dk: 35, biri: "wil.gustaw", saat: [hm(9), hm(18)], etki: "b3 m5", olur: ["Kapıda iki tabure. Bulut geldi, düşündü, gitti. “Utangaç,” dedi Pan Gustaw. Çayı tazelediniz.", "İlk damla kovanın tam ortasına düştü. Pan Gustaw saatine baktı, deftere yazdı: “Söz tutuldu.”"] },
  ],
  veda: "Pan Gustaw kovadan bir şemsiye seçti, sapına adını bağladı. {tl} yattı. Dışarısı güneşli, yine de açtın.",
};
