// The crooked bell of Mokotów: a workshop where one mends one's own bicycle with somebody else's spanner, fourteen of them that nobody has come for, and in
// the evening soup on the stove (world/areas/varsova/mokotow/mokotow.halk.ts knows about the fourteen).
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "mok.mulk", ad: "Bisiklet Atölyesi", kisa: "atölye", x: 40.5, y: 20.5, yer: "mok.mulk", fiyat: 310000, gelir: 1480,
  aylar: [0.4, 0.5, 1.1, 1.5, 1.6, 1.4, 0.9, 0.9, 1.4, 1.2, 0.6, 0.4], bakan: "mok.michal",
  satilik: [
    "Kapının üstünde eğri bir zil var, adı ondan: Krzywy Dzwonek. Michał “Doğrulttuk, kimse gelmedi,” dedi.",
    "Duvarda anahtar başına bir gölge çizili. On üçün gölgesi boş. Michał ona “seyahatte” diyor.",
    "Arkada on dört bisiklet yatıyor. Michał’ın Jant’ına sığmamışlar. Her bahar parka çıkıyorlar, sırayla, birer tur.",
  ],
  tamir: [
    { ad: "Kendin tamir et masası kur", tl: 22000, gun: 6, oldu: "İki sehpa, bir takım anahtar, bir de kural: soran öğretir. İlk akşam on dört kişi birbirinin frenini söktü." },
    { ad: "Avluya çatı çek", tl: 27000, gun: 7, oldu: "Yağmur çatıda, siz altındasınız. Tamire gelen kalıyor, kalan bir sandalye daha getiriyor." },
    { ad: "Kargo bisikleti yap", tl: 31000, gun: 8, oldu: "Önünde koca bir sandık. İlk gün bir koltuk taşıdı, ikinci gün bir gelin, üçüncü gün çorba kazanını." },
  ],
  hafta: [
    "Rektör yardımcısının lastiğini ikinci sınıf bir öğrenci yamadı. Çıkışta ikisi de bir şey öğrenmiş gibiydi.",
    "Biri tek pedal sattı, biri tek pedal aldı. Aralarında hiç konuşmadılar, yan yana bindiler.",
    "Yedi bisiklet girdi, yedi bisiklet çıktı. Michał saydı, biri fazladan mutluydu.",
  ],
  dertler: [
    { id: "zincir", soz: "Gece sokağı tuzlamışlar. Sabah kapıda on bir bisiklet, on biri de aynı gıcırtıda.", care: "Bir kova yağ ve bez al", tl: 440, oldu: "On biri sustu. Michał sessizliği dinledi, “En iyi işimiz,” dedi.", boyle: "Gıcırtıyla gittiler. Üç sokak öteden kimin geldiği anlaşılıyor, mahalle buna alıştı." },
    { id: "anahtar", soz: "On beşlik anahtar kayıp. Herkes ötekinin cebine bakıyor.", care: "Yeni takım al", tl: 570, oldu: "Yeni takım geldi, akşam eskisi de çıktı. Çorba kazanının altındaymış, kepçe sanmışlar.", boyle: "On beşlik işleri penseyle gördünüz. Somunlar artık on beş sayılmaz." },
    { id: "ayaz", mevsim: "kis", soz: "Eksi on iki. Pompa dondu, Michał dondu, bir tek zil çalıyor.", care: "Döküm soba kur", tl: 850, oldu: "Soba yandı, çorba kaynadı. Tamire gelen azaldı, çorbaya gelen çoğaldı, kasa ikisini ayırmıyor.", boyle: "Eldivenle vida sıktınız. Biri eldiveni de sıkmış, bisikletle beraber gitti." },
    { id: "haziran", mevsim: "yaz", soz: "Okul kapanıyor. Kampüsten kırk öğrenci, kırk paslı bisiklet, bir de “yarına lazım.”", care: "İki gün geceye kal, yardımcı tut", tl: 780, oldu: "Kırkı da ertesi sabah kapıdaydı. Bir tanesi yanlış gitmiş, yeni sahibi geri vermek istemiyor.", boyle: "Yirmisi yetişti. Öteki yirmi eve yürüdü, yolda herkes herkesle tanıştı." },
  ],
  isler: [
    { id: "ondort", ad: "Sahipsiz on dörtten birini dolaştır", dk: 25, enerji: 4, etki: "m5", olur: ["Mavi olanı seçtin. Parkta biri durdu, baktı, bir şey söyleyecekti, söylemedi. El salladı.", "Selesi alçak, gidonu yüksek. Son sahibi kısaydı ya da umutluydu. Bir tur attınız, yerine koydun."] },
    { id: "yama", ad: "Bir lastik yama", dk: 30, enerji: 5, zar: ["beden", 5], etki: "m4 be1", olmazEtki: "m-1", olur: ["Leğende kabarcığı buldun, işaretledin, yamadın. Michał lastiği kulağına tuttu, deniz sesi yokmuş.", "On dakikada bitti. Öğrenci “Kaç yıldır yapıyorsun?” dedi. “On dakikadır,” dedin."], olmaz: ["Yamayı iki kere yaptın, ikisi de yanlış deliğe. Lastikte üç delik varmış, bunu öğrendiniz.", "Yama tuttu, parmağın da. Michał ikinizi ayırdı."] },
    { id: "tur", ad: "Michał’la deneme turu at", dk: 40, enerji: 8, biri: "mok.michal", saat: [hm(10), hm(19)], etki: "b3 m5 be1", olur: ["Parkın etrafını döndünüz. Michał her ağaçta bir vida sesi duydu. Hiçbiri sizin değildi.", "Yokuşta geçti seni, düzlükte bekledi. “Fren iyi,” dedi. Fren hiç kullanılmamıştı."] },
  ],
  veda: "Michał duvardaki boş on üç gölgesini gösterdi, cebinden anahtarı çıkarıp sana verdi. {tl} yattı. Artık o gerçekten seyahatte.",
};
