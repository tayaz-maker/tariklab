// A lunch house between office towers: a hundred and forty trays from noon to half past one, and then the quietest room in the quarter.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "mcd.mulk", ad: "Öğlen Esnaf Lokantası", kisa: "esnaf lokantası", x: 73.5, y: 9.5, yer: "mcd.mulk", fiyat: 395000, gelir: 2050,
  aylar: [1.1, 1.1, 1.1, 1.05, 1, 0.9, 0.75, 0.7, 1, 1.1, 1.1, 1.1], bakan: "mcd.guler",
  satilik: [
    "Camda buğu, buğuda biri parmağıyla “devren” yazmış. Asıl levha üstte ama bu daha samimi.",
    "On iki buçukta kapı açıldı, sana yer kalmadı. Bir buçukta herkes gitti, sana lokantanın tamamı kaldı.",
    "Güler Usta kepçeyi uzattı: “Tadına bak, sonra pazarlık edersin.” Baktın. Pazarlık gücün azaldı.",
  ],
  tamir: [
    { ad: "Ocağı ve bacayı yenile", tl: 28000, gun: 7, oldu: "Baca çekmeye başladı. Kuru fasulyenin kokusu on ikinci kata çıktı, toplantı erken bitti." },
    { ad: "Tezgâhı ve benmariyi kur", tl: 32000, gun: 8, oldu: "On iki tencere yan yana. İlk gelen “Hepsinden biraz,” dedi, Güler Usta onu evlat edindi." },
    { ad: "Üst katı masaya aç", tl: 41000, gun: 12, oldu: "Üst kat açıldı. İlk gün müdürler yukarı, stajyerler aşağı oturdu. İkinci gün pilav aşağıda bitti, karıştılar." },
  ],
  hafta: [
    "Pazartesi mercimek, salı tartışma: “Pazartesiki daha iyiydi.” Aynı tencere, tarif de aynı.",
    "Bir şirket kırk kişilik veda yemeği verdi. Giden adam da ağladı, turşuyu kesen de. Biri soğandandı.",
    "Yan plazanın yemekhanesi bozuldu. Kuyruk köprüye dayandı, köprüdekiler metrobüs sandı.",
  ],
  dertler: [
    { id: "fatura", soz: "Doğal gaz faturası geldi. İlk iki rakamı okudum, gerisini katladım, cebime koydum.", care: "Sayacı kontrol ettir", tl: 640, oldu: "Sayaç bizim değilmiş, yan binanınkini ödüyormuşuz. Yan bina bize altı ay çorba borçlu.", boyle: "Ödedik. Aşure ayı gibi oldu, ne varsa kattık." },
    { id: "kedi", soz: "Mutfağa bir kedi dadandı. Köftenin en güzelini biliyor. Müfettiş gelse o da bunu yer.", care: "Kapıya tel, kediye kap al", tl: 380, oldu: "Kediye kapının dışında yer yaptık. Rezervasyonlu geliyor, tam on birde.", boyle: "Artık üç kedi var. Biri kasada oturuyor, müşteriler hesabı ona gösteriyor." },
    { id: "asci", soz: "Çırağı karşı plazaya kaptırdık. “Masam olacak,” dedi. Burada on dört masası vardı.", care: "Yeni çırak al, önlük diktir", tl: 1250, oldu: "Yeni çırak geldi. İlk gün pirinci saydı, ikinci gün anladı: pirinç sayılmaz, dinlenir.", boyle: "İki hafta tek başıma döndüm. Kepçe koluma yapıştı, uyurken bile dağıtıyorum." },
  ],
  isler: [
    { id: "cay", ad: "İki buçukta çay koy, otur", dk: 20, etki: "m4", olur: ["Yüz kırk kişinin sesi duvarda kalmış, yavaş yavaş iniyor. Çayın yanına düştü.", "Boş lokantada bir sen, bir Güler Usta. Tencereler de soğurken çıt çıt laf atıyor."] },
    { id: "servis", ad: "Öğlen servisine gir", dk: 60, enerji: 12, saat: [hm(11, 30), hm(13, 30)], zar: ["beden", 5], etki: "m4 be1 i1", olmazEtki: "m-1 be1", olur: ["Dört tabak bir kolda, iki tabak öbüründe. Yetmiş kişi doydu, biri adını sordu.", "“Az pilav, üstü kuru, yanına yoğurt!” Bağırdın, mutfak anladı. Sen de anladın, garipti."], olmaz: ["Cacık bir kravata kondu. Adam baktı: “Zaten toplantıya gitmek istemiyordum.”"] },
    { id: "tencere", ad: "Güler Usta’yla yarını ayıkla", dk: 35, enerji: 3, biri: "mcd.guler", etki: "b3 m3", olur: ["Fasulye ayıkladınız. İyiler bir yana, taşlar bir yana, dedikodu ortaya.", "Güler Usta bir pirinç tanesini ışığa tuttu: “Bu olmuş,” dedi. Hangisi olmamış, sormadın."] },
  ],
  veda: "Güler Usta kepçeyi duvara astı, sonra indirdi, sana verdi. {tl} yattı. Kepçe hâlâ mercimek kokuyor.",
};
