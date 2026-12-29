// The last picture house with a balcony on the avenue.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "byg.mulk", ad: "Leylak Sineması’nın binası", kisa: "eski sinema", x: 34.5, y: 9.5, yer: "byg.mulk", fiyat: 720000, gelir: 3000,
  aylar: [1.25, 1.2, 1.05, 1, 0.9, 0.75, 0.65, 0.7, 0.95, 1.2, 1.15, 1.2], bakan: "byg.selim",
  satilik: [
    "Afiş camında film yok, “Satılık” kâğıdı var. Altında seans saatleri duruyor, hâlâ on dört, on altı, on sekiz.",
    "Gişenin camını sildin. İçeride bir tomar bilet, bir gözlük, yarım bir çikolata. Gözlük hâlâ sana bakıyor.",
    "Makinist Selim kapıyı araladı. “Burayı alan çok oldu,” dedi. “Hepsi balkonu görünce sustu.”",
  ],
  tamir: [
    { ad: "Koltukları yenile, balkonu sağlamlaştır", tl: 42000, gun: 13, oldu: "Üç yüz koltuk döşendi. Birinin altından 1974’ten bir mendil çıktı, çerçeveletip fuayeye astım." },
    { ad: "Perdeyi ve makineyi yenile", tl: 60000, gun: 10, oldu: "Yeni makine geldi. Eskisini satmadım, yanına bir sandalye koydum. O da seyrediyor." },
    { ad: "Fuayeyi ve ışıklı tabelayı yap", tl: 74000, gun: 14, oldu: "Tabela yandı. Caddeden geçenler durdu, saate baktı, içeri girdi. Bu işi özlemişler." },
  ],
  hafta: [
    "Pazar matinesi doldu. Balkondan aşağı mısır yağdı, aşağıdakiler yukarı baktı, film ikinci planda kaldı.",
    "Eski bir film oynadı. Salonun yarısı replikleri oyuncudan önce söyledi.",
    "Boş bir salı seansında tek kişi vardı. Film bitince alkışladı. Selim de perdeyi iki kere açtı.",
  ],
  dertler: [
    { id: "ses", soz: "Arka hoparlör cızırdıyor. Aşk sahnesinde birisi balık kızartıyor gibi.", care: "Ses düzenini baktır", tl: 1300, oldu: "Cızırtı gitti. İzleyicinin biri “Balığı kesmişler,” dedi, özlemiş.", boyle: "Bir hafta sessiz film oynattım. Bir piyanist buldum, o da aç, balık istiyor." },
    { id: "kopya", soz: "Yanlış film geldi. Afişte dram, makarada tavşan.", care: "Doğru kopyayı getirt", tl: 720, oldu: "Dram geldi. Salonda iki kişi tavşanın sonunu sordu.", boyle: "Tavşanı oynattım. Dram bekleyenler ağladı, gülmekten. İade isteyen oldu." },
    { id: "tavan", soz: "Tavandaki alçı güllerden biri düştü. Boş koltuğa. Boş koltuklar da şanslı değil.", care: "Alçıyı onart", tl: 1400, oldu: "Gül yerine kondu. Yenisi biraz büyük, ama gül büyür.", boyle: "Orta sırayı kapattım. En iyi yerdi. Biletçi her seferinde özür diliyor." },
  ],
  isler: [
    { id: "balkon", ad: "Balkonda boş salonu seyret", dk: 20, etki: "m4 v1", olur: ["Üç yüz boş koltuk aynı yere bakıyor. Sen de baktın. Perde beyazdı, yeterdi.", "Toz projektörün ışığında dans ediyordu. Bilet almamış tek seyirci onlar."] },
    { id: "makine", ad: "Selim’le makineye film tak", dk: 35, enerji: 5, biri: "byg.selim", zar: ["zihin", 5], etki: "m5 zi1 b3", olmazEtki: "m1 b1",
      olur: ["Şeridi üç makaradan geçirdin. Selim elini cebinden çıkarmadı, bu onun alkışıdır.", "Işık yandı, perdede bir at koştu. Senin elinle koştu."],
      olmaz: ["Film ters takıldı. Adam attan inmedi, at adama bindi. Selim: “Bu daha iyi.”"] },
    { id: "gise", ad: "Gişede bilet kes", dk: 40, enerji: 5, saat: [hm(12), hm(22)], etki: "m3 ka1 i1", olur: ["“İki kişi, arkadan,” dedi, sesi titredi. En arkadan verdin, bir şey demedin.", "Kuyrukta bir amca elli yıl önceki koltuğunu istedi. Numarası hâlâ duruyormuş, sen de verdin."] },
  ],
  veda: "Işıkları son kez sen kararttın. {tl} yattı. Selim afiş camına bir kâğıt astı: “Kısa bir ara.”",
};
