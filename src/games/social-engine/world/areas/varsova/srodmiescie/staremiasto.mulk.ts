// The watchmaker of the old town: forty clocks in the window that have never agreed, a cuckoo that has been half way out since 1987, and a bell across the
// square that is two minutes slow.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "stm.mulk", ad: "Akrep Yelkovan", kisa: "saatçi", x: 38.5, y: 20.5, yer: "stm.mulk", fiyat: 420000, gelir: 1950,
  aylar: [0.7, 0.7, 0.8, 1, 1.3, 1.4, 1.4, 1.3, 1, 0.9, 0.7, 1.1], bakan: "stm.ludwik",
  satilik: [
    "Vitrinde kırk saat var, kırkı da başka bir vakti gösteriyor. Pan Ludwik “Biri doğru,” dedi. Hangisi olduğunu söylemedi.",
    "Duvardaki guguk yarım çıkmış, 1987’den beri içeri girmeye çekiniyor. Pan Ludwik önünden parmak ucunda geçiyor.",
    "Büyüteç yukarıda, vida aşağıda. Pan Ludwik nefesini tuttu, sen de tuttun. Vida düştü.",
  ],
  tamir: [
    { ad: "Vitrindeki kırk saati ayarla", tl: 24000, gun: 6, oldu: "Kırkı birden on ikiyi vurdu. Meydanda üç kişi yemeğe çıktı, saat daha on bir buçuktu." },
    { ad: "Arkada kule saati atölyesi aç", tl: 36000, gun: 9, oldu: "İlk kule saati kamyonla geldi. Yelkovanı kapıdan sığmadı, iki gün sokakta durdu. Mahalle ona göre yaşadı." },
    { ad: "Kurma kollarını duvara as", tl: 30000, gun: 7, oldu: "Eşinin çerçevelediği kollar girişte. Boş yerin altında “lazım oldu” yazıyor, onun altında “gördüm.”" },
  ],
  hafta: [
    "Bir turist saatini getirdi, durmuş diye. Pan Ludwik kurdu, çalıştı. Turist yarım dakika teşekkür aradı.",
    "İki kardeş babalarının saatini bölüşmeye geldi. Biri kapağını aldı, biri sesini. Haftaya yine beraber geldiler.",
    "On dört pil değişti, bir kayış dikildi. Bir saatin arkasından da bir nişan yüzüğü çıktı, içinde bugünün tarihi.",
  ],
  dertler: [
    { id: "yay", soz: "Zemberek teli gelmedi. Kargo “bugün” yazıyor, üç gündür aynı bugün.", care: "Teli trenle getirt", tl: 620, oldu: "Tel trenle geldi, pencere kenarında. On bir saat aynı akşam yürümeye başladı.", boyle: "On bir saat bekledi. Sahipleri her yere geç kaldı, ilk defa sebepleri de vardı." },
    { id: "can", soz: "Zangoç geldi: çan iki dakika geri kalıyormuş. “Sizin saatler beklesin,” diyor.", care: "Çanın saatini ayarla", tl: 700, oldu: "Çan artık tam vaktinde. Zangoç iki dakika erken kalkıyor, sana biraz kırgın.", boyle: "Meydan iki dakika geç yaşadı. Kimse şikâyet etmedi, pazar uzadı." },
    { id: "guguk", mevsim: "yaz", soz: "Gezi grupları saat başında dükkâna doluyor, guguk için. Kapının kolu yoruldu.", care: "Kapıya ip ve üç tabure koy", tl: 480, oldu: "Sıra düzgün, guguk ünlü. Yine yarım çıkıyor ama artık alkış alıyor.", boyle: "Guguk bir gün hiç çıkmadı. Grup da çıkmadı. Akşam yemeğini beraber yediniz." },
    { id: "sis", mevsim: "kis", soz: "Nehirden gelen sis vitrine oturdu. Kırk kadranın kırkı da hava durumunu gösteriyor.", care: "Vitrine ısıtıcı koy", tl: 540, oldu: "Camlar açıldı. Saatler yine anlaşamıyor ama artık birbirini görerek.", boyle: "Silip silip okudunuz. Bir müşteri buğuya kendi saatini çizip gitti." },
  ],
  isler: [
    { id: "kur", ad: "Duvar saatini kur", dk: 15, etki: "m4", olur: ["On iki tur. Yedincide parmağın anladı, on ikide saat. Odada bir kişi daha var gibi oldu.", "Kurdun, kulağını dayadın. İçeride küçük bir şey düzenli düzenli seninle aynı fikirdeydi."] },
    { id: "vida", ad: "Kaybolan vidayı ara", dk: 25, enerji: 3, zar: ["zihin", 5], etki: "m4 zi1", olmazEtki: "m-1", olur: ["Paspasın tüyünde parladı. Pan Ludwik cımbızla aldı, “Evine hoş geldin,” dedi, vidaya.", "Aradığını değil, 1994’te kaybolanı buldun. O da lazımmış, hem daha çok."], olmaz: ["Yarım saat dizlerinin üstündeydin. Vida ayakkabının altındaymış, dükkânı seninle gezmiş."] },
    { id: "vurus", ad: "Pan Ludwik’le saat başını bekle", dk: 30, biri: "stm.ludwik", saat: [hm(9), hm(17)], etki: "b3 m5", olur: ["Kırk saat kırk ayrı on iki çaldı, dört dakika sürdü. “Konser bu,” dedi Pan Ludwik. Alkışladın, reverans yaptı.", "Beklerken hiç konuşmadınız. Vurunca ikiniz birden “Erken,” dediniz. Dostluk galiba böyle başlıyor."] },
  ],
  veda: "Pan Ludwik guguğu kutusuna koyup sana verdi. {tl} yattı. Yolda bir kere öttü, yarım. Saat kaçtı bilmiyorsun.",
};
