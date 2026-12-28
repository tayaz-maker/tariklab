// The tulip nursery behind the grove of Emirgan: eleven months under the ground, one month over it, and the whole city comes to look.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "emg.mulk", ad: "Lale Fidanlığı", kisa: "fidanlık", x: 105.5, y: 9.5, yer: "emg.mulk", fiyat: 520000, gelir: 2450,
  aylar: [0.4, 0.7, 1.6, 2, 1.5, 0.8, 0.5, 0.4, 0.9, 1.4, 1.2, 0.5], bakan: "emg.remzi",
  satilik: [
    "Raflarda bin soğan, hepsi aynı. Remzi Usta “Kırmızılar şunlar,” dedi. Nereden bildiğini sordun, “Söylüyorlar,” dedi.",
    "Yıldız bir kasaya “sarı” yazmış, üstünü çizmiş, “galiba” diye düzeltmiş.",
    "Kapıda bir çizme sırası var, küçükten büyüğe. En küçüğünün içinden lale çıkmış.",
  ],
  tamir: [
    { ad: "Serayı camlat", tl: 44000, gun: 9, oldu: "Seranın camı takıldı. İçeride mart, dışarıda ocak. Remzi Usta öğle uykusunu marta aldı." },
    { ad: "Damla sulama çek", tl: 30000, gun: 7, oldu: "Her soğana bir damla, her damlaya bir saat. Yıldız hortumu özlemiş, duvara astı." },
    { ad: "Soğuk soğan deposu kur", tl: 26000, gun: 6, oldu: "Soğanlar artık serinde uyuyor. Kapıya “Sessiz” yazdık, girerken biz de fısıldıyoruz." },
  ],
  hafta: [
    "Korudan bir gelin geldi, buketini bizde unuttu. Suya koyduk, dört gün sonra kök verdi.",
    "Bir hanım siyah lale istedi. Remzi Usta gece gelmesini söyledi, hepsi siyah görünüyormuş.",
    "Otuz kasa soğan gitti, hiçbirinde renk yazmıyor. Nisanda telefonların susmayacağı belli.",
  ],
  dertler: [
    { id: "kostebek", soz: "Köstebek iki sıra soğanı yer değiştirmiş. Kırmızının içinde sarı çıkacak, desen bozuk.", care: "Yatakları tel ile döşet", tl: 880, oldu: "Tel döşendi. Köstebek yan bahçeye taşındı, orada desen daha iyiymiş.", boyle: "Desen bozuk açtı. Fotoğraf çekenler “Modern olmuş,” dedi, köstebeğe teşekkür kartı yazdık." },
    { id: "sicak", mevsim: "yaz", soz: "Ağustos sıcağı depoya girdi. Soğanlar erken uyanıyor, daha beş ay var, ikna edemiyoruz.", care: "Depoya soğutucu kirala", tl: 1250, oldu: "Serinledi, geri uyudular. Remzi Usta da kapının önünde uyudu, yanlarında.", boyle: "Elli tanesi eylülde açtı. Koruya bir hafta sahte bahar geldi, iki kişi evlenme teklif etti." },
    { id: "don", mevsim: "kis", soz: "Gece don var. Seranın kapısı kapanmıyor, bir çizme sıkışmış, çizme de donmuş.", care: "Kapıyı ve menteşeyi yenile", tl: 640, oldu: "Kapı kapandı, sera nefes aldı. Çizmenin öbür teki de bulundu, içinde bir fare ailesi.", boyle: "Yatakları gazete ile örttük. Soğanlar artık gündemi bizden iyi biliyor." },
    { id: "festival", soz: "Belediye yirmi bin lale istiyor, cumaya. Bizde on iki bin var, gerisi niyet.", care: "Komşu fidanlıktan tamamla", tl: 1600, oldu: "Yirmi bin tamam. Üç tanesi karanfil çıktı, araya karıştılar, kimseye bakmıyorlar.", boyle: "On iki bini seyrek diktik, aralarına tabela koyduk: “Gelecek yıl.” Bekleyen çıktı." },
  ],
  isler: [
    { id: "ayikla", ad: "Soğanları ayıkla", dk: 25, etki: "m4", olur: ["Kuru kabuk avucunda hışırdadı. Altından beyaz, sert, sabırlı bir şey çıktı.", "Yüz soğan, üç kasa. Birini cebine koydun, Remzi Usta gördü, bir tane daha verdi, yalnız kalmasın diye."] },
    { id: "dik", ad: "Yatağı ipe göre dik", dk: 45, enerji: 9, saat: [hm(6), hm(16)], zar: ["irade", 5], etki: "m5 ir1 v1", olmazEtki: "m-1", olur: ["İp düz, sıra düz, sırtın değil. Altı ay sonra bunu kimin diktiğini yalnız sen bileceksin.", "Her çukura bir soğan, ucu yukarı. Sonuncusunu örttün, üstüne elini koydun, sanki sıcaktı."], olmaz: ["On beş tanesini ters dikmişsin. Remzi Usta “Olsun,” dedi, “onlar yolu uzatır, yine çıkar.”"] },
    { id: "remzi", ad: "Remzi Usta’yla koruya in", dk: 35, enerji: 4, biri: "emg.remzi", saat: [hm(6), hm(15)], etki: "b3 m4", olur: ["Boş bir yatağın önünde durdu. “Burası nisanda çok güzel,” dedi. Ekimdi, sen de gördün.", "Üç köşkün arasından yürüdünüz. Her ağacın dikildiği yılı söyledi, birinde sustu, o yıl kızı doğmuş."] },
  ],
  veda: "Remzi Usta avucuna tek bir soğan koydu, rengini söylemedi. {tl} yattı. Nisana kadar bilmeyeceksin, sonra bileceksin.",
};
