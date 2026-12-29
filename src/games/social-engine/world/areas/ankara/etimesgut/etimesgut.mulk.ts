// An old beet wagon on the sugar works' siding, turned into a place for syrup and sponge.
import type { OzelMulk } from "../../mulk.ts";

export const MULK: OzelMulk = {
  id: "eti.mulk", ad: "Şeker Fabrikası’nın vagonu", kisa: "şeker vagonu", x: 58.5, y: 20.5, yer: "vagon", fiyat: 150000, gelir: 720, bakan: "eti.selman",
  satilik: [
    "Fabrikanın eski hattında bir vagon duruyor. Yıllardır kalkmamış. Yanındaki levhada hâlâ “Rötar” yazıyor.",
    "Vagonun yan tahtasına tebeşirle “Pancar” yazmışlar. Altına kurşun kalemle “Satılık”.",
    "Selman Amca vagonu eliyle tarttı. “Boşu dokuz ton,” dedi. “Kantara sormana gerek yok.”",
  ],
  tamir: [
    { ad: "Tabanı ve tekerleri onar", tl: 7000, gun: 6, oldu: "Vagon doğruldu. Yıllardır sola bakıyormuş, şimdi istasyonu görüyor." },
    { ad: "Ocağı ve camekânı kur", tl: 12000, gun: 8, oldu: "Ocak yandı. İlk revani yandı, ikincisi tuttu, üçüncüsü ben gelene kadar bitmiş." },
    { ad: "Peronu ve ışıkları yap", tl: 18000, gun: 9, oldu: "Peron bitti, ışıklar yandı. Bir yolcu geldi, vagonun kalkış saatini sordu. Akşama kadar bekledi, revani yedi." },
  ],
  hafta: [
    "Yirmi tepsi revani gitti. Tepsilerin on dokuzu döndü.",
    "Eski fabrika işçileri geldi. Şerbeti tattılar, “Bizim şeker,” dediler. Paket daha açılmamıştı.",
    "Başkentray’ı kaçıran burada bekledi. İki kişi bir sonrakini de bilerek kaçırdı.",
  ],
  dertler: [
    { id: "karinca", soz: "Karıncalar vagonu bulmuş. Rayın üstünden sıra sıra geliyorlar, tren gibi.", care: "Vagonun altını yalıttır", tl: 380, oldu: "Karıncalar peronda kaldı. Bir kısmı hâlâ anons bekliyor.", boyle: "Bir tepsi revani eksildi. Kırıntı izi makasa kadar gidiyor, oradan sola." },
    { id: "ocak", soz: "Ocak çekmiyor, şerbet koyulmuyor. Kaşık dik durmuyor.", care: "Ocağı yenilet", tl: 460, oldu: "Yeni ocak geldi. Kaşık dik duruyor, bir de selam verse tamam.", boyle: "Şerbet sulu gitti. Müşteri tatlıyı bardakla istedi." },
    { id: "hat", soz: "Demiryolundan yazı geldi: “Vagonunuz hattı işgal ediyor.” Hat söküleli yirmi yıl oldu.", care: "Planla birlikte dilekçe yolla", tl: 290, oldu: "Cevap geldi: “Haklısınız, hat yok.” Altında hattın nereye gittiğine dair üç soru var.", boyle: "Bir ekip geldi, olmayan makası kilitledi. Müşteri zincirin üstünden atlıyor." },
  ],
  isler: [
    { id: "basamak", ad: "Basamakta otur", dk: 15, etki: "m3 v1", olur: ["Gerçek bir banliyö geçti. Vagon bir an titredi, gidecekmiş gibi.", "Pancar kokusu yok artık. Selman Amca yine de alıyor. Bir süre sonra sen de aldın."] },
    { id: "serbet", ad: "Şerbeti ayarla", dk: 30, enerji: 5, zar: ["zihin", 4], etki: "m4 zi1 t8", olmazEtki: "m1 t4",
      olur: ["Kaşığı bıraktın, bir an dik durdu. Bütün vagon o bir ana baktı.", "Şerbet ılık, tatlı sıcak. Doğru sırayı buldun, dilim kendi kendine ıslandı."],
      olmaz: ["Şerbet taş gibi oldu. Tepsiyi ters çevirdin, revani düşmedi. Alkışladılar."] },
    { id: "tasi", ad: "Tepsileri istasyona taşı", dk: 30, enerji: 9, acik: true, etki: "m2 be1 i1", olur: ["Altı tepsi, üç basamak, bir banliyö. Beşini yetiştirdin, altıncıya el salladın.", "Peronda kapağı açtın. Tren gecikti, tepsi gecikmedi."] },
  ],
  veda: "Vagon yerinde kaldı, giden sen oldun. {tl} yattı. Yan tahtaya tebeşirle bir şey daha yazdılar: “Satıldı, kalkmadı.”",
};
