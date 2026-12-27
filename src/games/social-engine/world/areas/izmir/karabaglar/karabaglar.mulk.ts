// A workshop and a shop window among the furniture makers of Yeşillik Caddesi.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "kbl.mulk", ad: "Mobilya atölyesi ve vitrini", kisa: "mobilya atölyesi", x: 80.5, y: 9.5, yer: "kbl.mobilya", fiyat: 300000, gelir: 1330, bakan: "kbl.ceyda",
  satilik: [
    "Vitrinde bir koltuk takımı, üstünde “Satılık”. Sordun, takım değil dükkân satılıkmış. Takım da varmış.",
    "İçeride dört kişi bir gardırobu taşıyor. Gardırobun içinden bir ses “Biraz sola,” diyor.",
    "Talaşın üstünde ayak izleri var. Hepsi çay ocağına gidiyor, yarısı dönüyor.",
  ],
  tamir: [
    { ad: "Tezgâhları ve testereyi yenile", tl: 16000, gun: 7, oldu: "Testere geldi, düz kesiyor. Ustalar alışamadı, iki gün eğri tuttular." },
    { ad: "Cila odası kur", tl: 20000, gun: 9, oldu: "Cila odası bitti. Ayna gibi bir masa çıkardık. Herkes yemeğe değil saçına bakıyor." },
    { ad: "Vitrini ve kamyoneti düz", tl: 32000, gun: 11, oldu: "Vitrin açıldı, kamyonet geldi. İlk teslimat dördüncü kat. Asansör yok, koltuk köşe." },
  ],
  hafta: [
    "Üç yemek odası, bir beşik, bir de “hiçbir yere sığmayan” dolap satıldı. Dolap geri geldi.",
    "Bir gelinle kaynanası aynı koltuğa oturdu. İkisi de kalkmadı, iki koltuk satıldı.",
    "Sandalyenin biri sallanıyormuş. “Sallanan sandalye,” dediler, daha pahalıya gitti.",
  ],
  dertler: [
    { id: "kurt", soz: "Tahtakurdu çıktı. Geceleri çalışıyor, bizden düzenli.", care: "Keresteyi fırınlat", tl: 620, oldu: "Kereste fırınlandı. Atölye iki gün ekmek koktu, iki kişi pide sordu.", boyle: "Bir yatak müşterinin evinde çökmüş. Kurt memnun, müşteri değil." },
    { id: "olcu", soz: "Dolabı metreyle değil karışla ölçmüşler. Karış çırağınmış.", care: "Dolabı yeniden yap", tl: 780, oldu: "Yenisi oturdu. Eskisi başka bir eve denk geldi, orada da karışla ölçmüşler.", boyle: "Müşteri dolabı kapının önüne bıraktı. İçine kedi yerleşti, geri alamıyoruz." },
    { id: "talas", soz: "Talaş makinesi tıkandı. Atölyede kar yağıyor.", care: "Makineyi açtır", tl: 440, oldu: "Makine açıldı. İçinden üç kalem, bir gözlük, bir de sararmış izin kâğıdı çıktı.", boyle: "Göz gözü görmüyor. İki usta aynı masayı yapmış, ikişer ayaktan." },
  ],
  isler: [
    { id: "kokla", ad: "Taze kesilmiş tahtayı kokla", dk: 10, etki: "m3", olur: ["Çam reçine kokuyor, ceviz akşamüstü. Kontrplak bir şey demiyor.", "Talaş ayakkabına doldu. Akşam evde dökülünce atölyeyi hatırladın."] },
    { id: "zimpara", ad: "Bir masayı zımparala", dk: 40, enerji: 9, zar: ["irade", 4], etki: "m4 be1 ir1", olmazEtki: "m1 be1",
      olur: ["Elini gezdirdin, takılmadı. Usta da gezdirdi, üstüne altlıksız çay koydu. Yani beğendi.", "Damarlar tek tek çıktı ortaya. Ağacın kaç yaz gördüğünü saydın."],
      olmaz: ["Bir yeri çok zımparaladın. Masa hafif çukur. Çorbaya iyi gelir."] },
    { id: "sat", ad: "Müşteriye koltuk sat", dk: 30, enerji: 5, saat: [hm(9), hm(20)], zar: ["karizma", 5], etki: "m4 ka2 i1", olmazEtki: "m-1 ka1",
      olur: ["“Oturun,” dedin, oturdular. Bir daha kalkmadılar, adrese öyle gittiler.", "“Rengi solar mı?” “Sizinle birlikte,” dedin. Duygulandılar, aldılar."],
      olmaz: ["“Bakıp çıkacaktık,” dediler. Baktılar, çıktılar. Dürüst insanlar."] },
  ],
  veda: "Tezgâhın cilasında elinin izi kaldı. {tl} yattı. Yeni sahibi “Bunu çıkarır mıyız?” dedi. Ceyda “Hayır,” dedi.",
};
