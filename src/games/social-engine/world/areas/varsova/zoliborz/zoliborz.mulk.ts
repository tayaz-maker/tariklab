// The bookbinder of Żoliborz: forty volumes with gold on their backs and nothing in them yet, a press that lets out its breath, and a signboard drawn on the
// back of an old advertisement (world/areas/varsova/zoliborz/zoliborz.halk.ts knows which).
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "zol.mulk", ad: "Sırt Yazısı", kisa: "ciltçi", x: 29.5, y: 20.5, yer: "zol.mulk", fiyat: 330000, gelir: 1500,
  aylar: [1, 0.9, 1, 1, 1.2, 1.5, 0.7, 0.6, 1.1, 1.1, 1, 0.9], bakan: "zol.juliusz",
  satilik: [
    "Rafta kırk cilt, kırkının sırtı yaldızlı, kırkının içi boş. Pan Juliusz “Bekliyorlar,” dedi, sana bir kalem uzattı.",
    "Presin altında üç gündür bir aşk romanı duruyor. Pan Juliusz “Sonunu beğenmedim, bastırıyorum,” dedi.",
    "Tabelanın arkasında eski bir iş ilanı var: “Genç bir usta aranıyor.” Pan Juliusz “Hâlâ arıyorlar,” dedi.",
  ],
  tamir: [
    { ad: "Yaldız tezgâhı kur", tl: 24000, gun: 7, oldu: "İlk yaldız bir yemek defterine gitti. Sahibi artık turşu tarifini ayakta okuyor." },
    { ad: "Büyük presi elden geçir", tl: 31000, gun: 9, oldu: "Pres döndü, dükkân derin bir nefes verdi. Arasından 1978’den bir tramvay bileti çıktı, dümdüz." },
    { ad: "Bir okuma köşesi aç", tl: 22000, gun: 5, oldu: "Bir koltuk, bir lamba. İlk gelen, ciltletmeye getirdiği kitabı okumaya başladı. Henüz vermedi." },
  ],
  hafta: [
    "Bir yazar romanını getirdi, geri aldı, bir virgül sildi, yine getirdi. Virgülü bize bıraktı, belki lazım olurmuş.",
    "Bir tez ciltlendi: dört yüz sayfa, üç okuru var. Üçü birden almaya geldi.",
    "Köpeğin kapağını yediği bir ansiklopedi geldi. K harfi hiç yok. Köpek çok bilgili bakıyor.",
  ],
  dertler: [
    { id: "iplik", soz: "Keten iplik bitti. Eldeki tek makara turuncu, sıradaki iş bir hukuk kitabı.", care: "Keten iplik getirt", tl: 420, oldu: "Keten geldi, hukuk kitabı ciddiyetini buldu. Turuncuyu bir masal aldı.", boyle: "Turuncuyla diktiniz. Avukat duruşmada kitabı üç kere açtı, hâkim gülümsedi." },
    { id: "kapak", soz: "İki kitabın kapağı karıştı. İlahi kitabı “Kolay Balık Tutma” diye gitti.", care: "İki yeni kapak yap", tl: 580, oldu: "Kapaklar yerini buldu. Rahip eskisini de istedi, pazar için.", boyle: "Kimse geri getirmedi. Pazar ayininde iki oltalı adam görülmüş." },
    { id: "kuru", mevsim: "kis", soz: "Kaloriferden kâğıtlar kıvrıldı. Defterler çatı gibi duruyor, altlarına kedi girmiş.", care: "Nemlendirici al", tl: 510, oldu: "Kâğıtlar yattı, Pan Juliusz da koltukta, aynı anda. Kedi yer değiştirdi.", boyle: "Üstlerine ağırlık koydunuz. Dükkânın en ağır şeyi bir şiir kitabıymış." },
    { id: "tezler", mevsim: "yaz", soz: "Kapıda on dokuz öğrenci, on dokuz tez var. Hepsi “yarın sabah dokuz” diyor.", care: "Geceye kahve ve yardımcı al", tl: 760, oldu: "Sabah dokuzda on dokuz cilt dizildi. On biri alındı, sekizinin sahibi uyuyakalmış.", boyle: "On ikisi yetişti. Ötekiler telle girdi. Jüri her sayfada zil çalıyor sanmış." },
  ],
  isler: [
    { id: "hava", ad: "Eski kitapları havalandır", dk: 20, etki: "m4", olur: ["Birinden kurumuş bir menekşe düştü. Arasında durduğu cümle de bahardan söz ediyormuş.", "Bir sayfanın kenarına kurşun kalemle “burada güldüm” yazılmış. Okudun, sen de güldün."] },
    { id: "defter", ad: "Bir defter dik", dk: 35, enerji: 4, zar: ["zihin", 5], etki: "m4 zi1", olmazEtki: "m-1", olur: ["Kırk yaprak, beş düğüm. Pan Juliusz sırtını kulağına tuttu, çıtırdadı. “Konuşuyor,” dedi.", "Dikiş dümdüz gitti. İlk sayfaya tarih attın, ikinciye bir şey yazmaya çekindin."], olmaz: ["Defteri gömleğinin yenine diktin. Pan Juliusz makası uzattı: “Cep boy olmuş.”"] },
    { id: "sirt", ad: "Pan Juliusz’la sırt yazısı seç", dk: 30, biri: "zol.juliusz", saat: [hm(9), hm(18)], etki: "b3 m5", olur: ["Adsız bir günlüğün sırtına ne yazılacağını tartıştınız. “Sonra anlatırım” kazandı.", "Koyu yeşil üstüne sarı. Uzaktan okudun, yaklaştın, yine okudun. Pan Juliusz adımlarını saymış."] },
  ],
  veda: "Pan Juliusz boş ciltlerden birinin sırtına adını yaldızla bastı. {tl} yattı. İçi hâlâ boş. “Acele etme,” dedi.",
};
