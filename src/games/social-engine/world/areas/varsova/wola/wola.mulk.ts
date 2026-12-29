// The cobbler under the towers of Wola: a hundred and forty lasts with a name under each, one left shoe in the window, and a loose stone on the threshold that
// has been bringing people in for years.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "wol.mulk", ad: "Bir Çift", kisa: "kunduracı", x: 15.5, y: 20.5, yer: "wol.mulk", fiyat: 280000, gelir: 1330,
  aylar: [1.2, 1.1, 1.1, 1, 0.9, 0.8, 0.7, 0.8, 1.1, 1.2, 1.2, 1], bakan: "wol.franek",
  satilik: [
    "Rafta yüz kırk kalıp var, her birinin altında bir ad. Franek “Mahalleyi ayaklarından tanırım,” dedi, seninkilere baktı.",
    "Camda tek bir ayakkabı duruyor, sol. Yanında “Sağını bekliyoruz” yazıyor. Yazı solmuş, ayakkabı cilalı.",
    "Eşikteki taş gevşek. Franek “Eski dükkândan getirdim,” dedi. “Takılan içeri giriyor, hesabını yaptım.”",
  ],
  tamir: [
    { ad: "Taban makinesini yenile", tl: 23000, gun: 6, oldu: "Yeni makine çalışırken tramvay gibi ses çıkarıyor. Kapıda iki yolcu sıraya girmiş." },
    { ad: "Ismarlama tezgâhı aç", tl: 27000, gun: 9, oldu: "İlk ısmarlama bir postacıya yapıldı. Adam o gün iki sokağı fazladan yürüdü, mektup da yokmuş." },
    { ad: "Bekleyene terlik dolabı koy", tl: 19000, gun: 5, oldu: "Kırk çift terlik geldi. Kuleden inen üç kişi toplantıya terlikle dönmüş. Toplantı uzamış." },
  ],
  hafta: [
    "On iki topuk, üç fermuar, bir de uzun yol hikâyesi. Hikâyeyi anlatan tabanı bedavaya getirdi.",
    "Bir gelin tabanın içine bir tutam kum koydurdu, sahilde tanışmışlar. Franek dikti, kumu dökmedi.",
    "Aynı çifti iki kişi almaya geldi, ikisi de haklıydı. Birer tekini alıp konuşmaya gittiler.",
  ],
  dertler: [
    { id: "kosele", soz: "Kösele diye gelen koliden kontrplak çıktı. Franek büktü, kontrplak itiraz etti.", care: "Radom’dan kösele getirt", tl: 650, oldu: "Radom’un köselesi geldi. Franek kokladı, gözünü kapattı. Dükkân bir dakika kapalı sayıldı.", boyle: "Kontrplakla idare ettiniz. Üç kişi daha uzun, biri daha gürültülü geziyor." },
    { id: "essiz", soz: "Rafta on bir ayakkabı eşsiz kalmış. Sahipleri telefona da tek tek çıkıyor.", care: "Mahalleye ilan as", tl: 260, oldu: "Sekizi eşine, ikisi sahibine kavuştu. Sonuncusu sağmış, camdakinin yanına koydunuz. Uymadı ama konuşuyorlar.", boyle: "Raf tek ayak üstünde duruyor. Franek onlara numara yerine ad verdi." },
    { id: "tuz", mevsim: "kis", soz: "Kaldırıma tuz döktüler. Bütün Wola’nın botları beyaz bir haritayla geliyor.", care: "Tuz çözücü ve bot yağı al", tl: 480, oldu: "Haritalar silindi. Franek birine kıyamadı, Norveç’e çok benziyordu.", boyle: "Fırçayla uğraştınız. Botlar temizlendi, fırça emekliliğini istedi." },
    { id: "kosu", mevsim: "yaz", soz: "Yarın şehir koşusu var. Kırk kişi aynı anda “tabanı açıldı” dedi.", care: "Bu gecelik bir yardımcı al", tl: 770, oldu: "Kırkı da koştu. Sonuncu gelen aradı: “Ayakkabıdan değil,” dedi. Sağ olsun.", boyle: "On dokuzu yetişti. Ötekiler terlikle koştu, gazete onları yazdı." },
  ],
  isler: [
    { id: "boya", ad: "Kendi ayakkabını boya", dk: 15, etki: "m4", olur: ["Parladı. Burnunda kendini gördün: biraz geniş, hâlinden memnun.", "Fırça sağdan sola, bez soldan sağa. Sokağa çıkınca üç kişi ayağına baktı, biri yüzüne."] },
    { id: "topuk", ad: "Bir topuk çak", dk: 30, enerji: 5, zar: ["beden", 5], etki: "m4 be1", olmazEtki: "m-1", olur: ["Altı çivi, altı vuruş. Franek saymış. Çayı bu sefer o koydu.", "Topuk oturdu. Sahibi yere üç kere vurdu, sanki aşağıdan biri açacakmış gibi bekledi."], olmaz: ["Beşinci çivi başparmağınla tanıştı. Franek’in buzu hazırdı, dördüncüden beri tutuyormuş."] },
    { id: "esik", ad: "Franek’le eşikte otur", dk: 35, biri: "wol.franek", saat: [hm(8), hm(17)], etki: "b3 m5", olur: ["Geçenlerin işini ayakkabısından bilmeye çalıştınız. Garsonu bildin. Hâkimi de garson sandın.", "Taşa ilk takılan içeri girdi, iki çift bıraktı. Franek sana baktı. Hesap doğruymuş."] },
  ],
  veda: "Franek eşikteki taşı söküp eline verdi. Tabureye sarıldı, onu vermedi. {tl} yattı. Taşın yerini şimdiden biliyorsun.",
};
