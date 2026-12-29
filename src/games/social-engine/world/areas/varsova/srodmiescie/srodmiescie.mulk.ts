// The photographer in the yard off Aleje Jerozolimskie: a white stool, a grey cloth, everybody who needs a picture for the office across the street, and
// a wall of those who never came back for theirs.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "srd.mulk", ad: "Avlu Fotoğrafçısı", kisa: "fotoğrafçı", x: 86.5, y: 19.5, yer: "srd.mulk", fiyat: 360000, gelir: 1700,
  aylar: [0.8, 0.9, 1, 1.1, 1.4, 1.5, 0.8, 0.8, 1.3, 1.1, 0.8, 1.2], bakan: "srd.alesia",
  satilik: [
    "Vitrinde elli vesikalık, ellisi de ciddi. Alesia “Gülümsemek yasak,” dedi. “Çıkışta serbest.”",
    "Duvarda alınmamış fotoğraflar asılı, en eskisi 1974’ten. Alesia her sabah ona günaydın diyor.",
    "Beyaz taburenin altına bir çarpı çizilmiş. Alesia “Işık orada seni affediyor,” dedi. Oturdun, affetti.",
  ],
  tamir: [
    { ad: "Karanlık odayı aç", tl: 26000, gun: 7, oldu: "Kırmızı ışık yandı. İlk baskıda Alesia’nın babası çıktı, dişsiz, kahkahada. Onu kapıya astınız." },
    { ad: "Avluya camlı stüdyo yap", tl: 38000, gun: 9, oldu: "Cam tavandan gün ışığı iniyor. Yağmurda herkes biraz daha dalgın çıkıyor, daha çok satılıyor." },
    { ad: "Vesikalık kabini koy", tl: 21000, gun: 5, oldu: "Kabin dört kare çekiyor. Üçü resmî, dördüncüsünde kimse kendini tutamıyor. Dördüncüyü saklıyorlar." },
  ],
  hafta: [
    "Dairenin önündeki kuyruk bize taştı. Otuz bir vesikalık, otuz bir ayrı ülke, aynı yorgun bakış.",
    "Bir çift düğün fotoğrafına geldi, kırk yıl geç. Gelinlik terzideymiş, damat hâlâ heyecanlı.",
    "Bir adam köpeğine vesikalık çektirdi. Köpek hepsinden düzgün oturdu, parayı bahşişiyle verdi.",
  ],
  dertler: [
    { id: "olcu", soz: "Dairede fotoğraf ölçüsü değişmiş. Dün çektiğin yirmi vesikalık bugün iki milim büyük.", care: "Yeni şablonla hepsini bas", tl: 520, oldu: "Yirmisi de yeniden basıldı. Alesia eskilerini birleştirip duvara tek bir kalabalık yaptı.", boyle: "Dördü makasla kendisi kesmiş. Birinin kulağı gitmiş, memur yine de kabul etmiş." },
    { id: "ampul", soz: "Stüdyonun büyük ampulü patladı. Son kare yarı gölge, yarı flaş.", care: "Yeni ışık al", tl: 690, oldu: "Yeni ışık yumuşak. Alesia eski ampulü sakladı, “Kırk bin yüz gördü,” dedi.", boyle: "Pencere ışığıyla çektiniz. Üçten sonra gelen herkes gizemli çıktı." },
    { id: "karpalto", mevsim: "kis", soz: "Kasımda herkes atkıyla geliyor. Vesikalıkta boyun görünmek zorundaymış.", care: "Askı ve soba koy", tl: 460, oldu: "Soba yandı, atkılar askıya çıktı. İnsanlar fotoğraftan sonra da kalkmıyor, çay istiyor.", boyle: "Üşüyerek çektirdiler. Otuz vesikalıkta otuz mor burun var, dairede tanınmışlar." },
    { id: "mezun", mevsim: "yaz", soz: "Politechnika mezun veriyor. Kapıda altmış kep, sende tek tabure var.", care: "Gençlerden iki yardımcı tut", tl: 820, oldu: "Avluda merdivene dizdiniz. Kepler havaya, güvercinler ondan yukarı kalktı. Kare kusursuz.", boyle: "Sırayla çektiniz. Sonuncu geldiğinde kepini kiralık diye geri almışlardı." },
  ],
  isler: [
    { id: "duvar", ad: "Alınmayan fotoğraflara bak", dk: 15, etki: "m4", olur: ["Bir kadın aynı duvarda üç kere var, üç ayrı yaşta. Üçünü de almaya gelmemiş.", "Köşedeki çocuk sana benziyor. Alesia “Herkes bunu diyor,” dedi. Yine de bir daha baktın."] },
    { id: "netle", ad: "Bir portre çek", dk: 30, enerji: 4, zar: ["karizma", 5], etki: "m4 ka1", olmazEtki: "m-1", olur: ["“Çocukken nereye saklanırdın?” dedin. Müşterinin yüzü değişti, o anda bastın. Alesia başıyla onayladı.", "Üçe kadar sayacağını söyledin, ikide bastın. En iyi kare oydu."], olmaz: ["Objektifin kapağı takılıymış. Müşteri kibarlıktan on dakika kıpırdamadı.", "Gözler kapalı çıktı. İkincisinde de seninkiler."] },
    { id: "karanlik", ad: "Alesia’yla baskı yap", dk: 40, enerji: 5, biri: "srd.alesia", saat: [hm(10), hm(20)], etki: "b3 m5 zi1", olur: ["Kâğıt suda yavaş yavaş birini hatırladı. Alesia nefesini tuttu, sen de. İkinizin en sessiz sohbeti buydu.", "Yanlış kâğıt çıktı: babasının kahkahası. Onu da mandalla astı. “Bugün o denetliyor,” dedi."] },
  ],
  veda: "Alesia beyaz taburenin fotoğrafını çekip çerçevesiyle eline verdi. {tl} yattı. Karede tabure boş, ışık hâlâ seni bekliyor.",
};
