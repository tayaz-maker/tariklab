// The counters that every quarter has: a barber, a chemist, a clinic, a bath. The rules behind them are one and the same (sim/services.ts); whose they are is
// not. Whoever keeps the one in Daramcık is not met behind the one in Konak: the page takes the name of the house it is in and of whoever works there, and
// `sozler` is how one is received, a different one in each place. Player text is Turkish.
export interface Tezgahta {
  /** What the one behind the counter is called where nobody of the quarter is known to stand there. */
  is: string;
  /** Who and what the page of Daramcık speaks of: the name as a pattern, and the plain word for it, where whoever keeps this one is not the one who answers. */
  adlar: [string, string?][];
  sozler: string[];
  saat?: string;
}
export const TEZGAHTA: Record<string, Tezgahta> = {
  berber: {
    is: "berber", adlar: [["Berber Cemil|Cemil"]], saat: "09:00–19:30.",
    sozler: [
      "{kim} makası havada şıklattı: “Nasıl alalım?”", "İki koltuk, bir radyo. {kim} havluyu silkeledi, sıra sende.", "Aynanın kenarında eski bir takım fotoğrafı. {kim} önlüğü açtı, bekliyor.",
      "{kim} öncekinin saçını süpürüyor. Koltuk hâlâ sıcak.", "Duvarda on iki saç modeli var. {kim} hepsinin modası geçti diyor, resimleri indirmiyor.", "{kim} aynadan selam verdi. Burada herkes önce aynaya konuşuyor.",
      "Bekleyen iki kişi var, ikisi de sohbet için gelmiş. {kim} başıyla boş koltuğu gösterdi.",
    ],
  },
  eczane: {
    is: "eczacı", adlar: [["Derman Eczanesi", "eczane"], ["Köşe Han, giriş kat", "sağlık ocağı"], ["Köşe Han", "sağlık ocağı"]], saat: "Pazartesiden cumartesiye 09:00–19:00.",
    sozler: [
      "{kim} gözlüğünü indirdi, reçeteyi ışığa tuttu.", "Terazi köşede. {kim} çıkan sayıyı kimseye söylemiyor.", "Vitrinde üç çeşit vitamin, tezgâhta {kim}.", "{kim} kutunun üstüne kalemle yazıyor: sabah, akşam.",
      "Rafta her şeyin bir yeri var. {kim} bakmadan uzanıyor.", "Camda nöbet listesi asılı. {kim} her sabah düzeltiyor, bant her akşam düşüyor.",
    ],
  },
  saglik: {
    is: "görevli", adlar: [["Dr\\. Sibel", "doktor"], ["Dişçi Orhan|Diş hekimi Orhan", "diş hekimi"], ["Köşe Han, giriş kat", "giriş kat"], ["Köşe Han", "sağlık ocağı"], ["Üçüncü kat · Nilgün Hanım", "Görüşme odası · Nilgün Hanım ekranda"]], saat: "Pazar hariç 09:00–19:30.",
    sozler: [
      "{kim} kapıda sıra kâğıdı veriyor. Girişte aile hekimi, yukarıda dişçi.", "Koridorda altı sandalye, beşi boş. {kim} adını sordu.", "Duvardaki resim parmağı dudağında “sus” diyor. {kim} isimleri bağırarak okuyor.",
      "{kim} dosyanı bir bakışta buldu.", "Pencerede bir saksı, masada {kim}. İkisi de sabahtan beri orada.", "{kim} ateşini sormadan elini alnına koydu. Alışkanlık.",
    ],
  },
  hamam: {
    is: "tellak", adlar: [["Selvili Çifte Hamamı", "hamam"], ["Natır Gülsüm Abla|Gülsüm Abla"]], saat: "Her gün 08:00–21:00.",
    sozler: [
      "Takunyalar kapıda. {kim} peştamalı uzattı.", "Kubbeden ışık iniyor, su sesi hep aynı yerden geliyor. {kim} kurnayı gösterdi.", "{kim} göbek taşını sildi: “Sıcağı yeni geldi.”", "Kapıdan girince gözlük buğulanıyor. {kim} buna her seferinde gülüyor.",
    ],
  },
  giyim: {
    is: "tezgâhtar", adlar: [["Tezgâhtar Sevda|Sevda"], ["Değirmen Giyim", "dükkân"]], saat: "10:00–21:00.",
    sozler: ["{kim} askıyı çevirdi: “Bu sana yazılmış.”", "Ayna dar, kararlar geniş. {kim} bir beden küçüğünü getirdi.", "Deneme kabininin perdesi kısa. {kim} sırtını döndü.", "{kim} etiketi içeri kıvırdı: “Önce bir giy.”"],
  },
  kahve: {
    is: "ocakçı", adlar: [["Değirmen Kıraathanesi", "kahve"], ["Sedat Reis", "bir reis"]], saat: "Her gün 09:00–23:30.",
    sozler: [
      "Cam kenarında okey, dipte tavla. {kim} çayı sormadan getiriyor.", "Taş sesi kapıdan duyuluyor. {kim} boş sandalyeyi ayağıyla itti.", "Ocakta iki demlik. {kim} hangisinin taze olduğunu yüzünden belli ediyor.", "{kim} camı silmiş. İçerisi dışarıyı, dışarısı içeriyi seyrediyor.",
      "Duvardaki saat on dakika ileri. {kim} geç kalanı böyle yakalıyor.",
    ],
  },
  kutup: {
    is: "kütüphaneci", adlar: [["Mürüvvet Hanım"], ["Daramcık Halk Kütüphanesi", "kütüphane"]], saat: "Pazartesi hariç 09:00–19:00.",
    sozler: ["{kim} parmağını dudağına götürdü. Kimse konuşmuyordu.", "Cam kenarındaki masa dolu, ortadakiler boş. {kim} fişleri diziyor.", "{kim} geri gelen kitapların arasından bir kuru yaprak çıkardı, yerine koydu.", "Kaloriferin yanı en gözde yer. {kim} orayı kimseye söylemiyor."],
  },
  muhtar: {
    is: "muhtar", adlar: [["Muhtar Necdet Yalçın|Muhtar Necdet"], ["Selvili Muhtarlığı", "muhtarlık"]], saat: "Hafta içi 09:00–17:00. Perşembe akşamları alt katta toplantı var.",
    sozler: ["Masada mühür, camda üç ilan. {kim} ikisine de göz kulak oluyor.", "{kim} seni kapıda gördü, iki çay söyledi.", "Duvarda mahallenin haritası asılı. {kim} senin sokağını parmağıyla buldu.", "{kim} ikametgâhı bastı, mührü iki kere üfledi."],
  },
  nalbur: {
    is: "nalbur", adlar: [["Hasan Abi"], ["Değirmen Nalburiye", "nalbur"]],
    sozler: ["{kim} vidayı görmeden numarasını söyledi.", "Çekmecelerin üstünde birer örnek asılı: çivi, vida, menteşe. {kim} aradığını sesinden buluyor.", "Kantarda iki kilo çivi, tezgâhta {kim}.", "{kim} musluğun fotoğrafına baktı: “Conta. Hep conta.”"],
  },
  salon: {
    is: "hoca", adlar: [["Pehlivan Remzi|Remzi"], ["Değirmen Spor Salonu", "salon"]], saat: "Her gün 07:00–23:00, pazar 10:00–18:00.",
    sozler: ["Ağırlıklar duvarda, {kim} kapıda: “Havlusuz girilmez.”", "Ayna buğulu, radyo açık. {kim} sayıyı senden önce bitiriyor.", "{kim} halteri yerine koydu: “Bunu da kimse kaldırmıyor.” Kaldırıp koymayı kastediyor."],
  },
  terzi: {
    is: "terzi", adlar: [["Terzi Arif Usta|Arif Usta"]], saat: "09:30–18:30.",
    sozler: [
      "{kim} iğneyi dudağından çıkarmadan konuşuyor. Anlaşılıyor.", "Mankenin üstünde yarım bir ceket. {kim} ona “beyefendi” diyor.", "{kim} mezurayı boynundan çekti: “Dik dur, nefes alma.”", "Ütünün buharı cama vuruyor. {kim} paçayı iki parmağıyla ölçtü.",
      "Kesilmiş iplikler yerde, {kim} makinenin başında. Pedal hiç durmuyor.", "{kim} düğme kutusunu salladı. Eşini sesinden bulacak.",
    ],
  },
  // the arcade and whoever has a shop in it
  pasaj: { is: "bekçi", adlar: [["Sahaf Nurettin", "Sahaf"], ["Sarraf Agop", "Sarraf"], ["Emanetçi Münir", "Emanetçi"], ["Saatçi Nubar", "Saatçi"], ["Avcı Kemal", "Avcı"], ["Emlakçı Nevzat", "Emlakçı"]], sozler: ["Üç kat, dar bir merdiven, her kapıda başka bir iş.", "Zemin katta sahaf ve kuyumcu, yukarıda bürolar. Merdivenin ışığı sesle yanıyor.", "Girişteki tabelada on dört isim var, dördü taşınmış."] },
  sahaf: { is: "sahaf", adlar: [["Sahaf Nurettin|Nurettin Bey|Nurettin", "sahaf"]], sozler: [] },
  kuyumcu: { is: "sarraf", adlar: [["Sarraf Agop|Agop Bey|Agop", "sarraf"]], sozler: [] },
  rehin: { is: "emanetçi", adlar: [["Emanetçi Münir|Münir Bey|Münir", "emanetçi"]], sozler: [] },
  saatci: { is: "saatçi", adlar: [["Saatçi Nubar|Nubar Usta|Nubar Bey|Nubar", "saatçi"]], sozler: [] },
  av: { is: "bayi", adlar: [["Avcı Kemal|Kemal", "avcı"]], sozler: [] },
  emlak: { is: "emlakçı", adlar: [["Emlakçı Nevzat|Nevzat Bey|Nevzat", "emlakçı"]], sozler: [] },
  armagan: { is: "hediyelikçi", adlar: [["Zarafet Hanım", "hediyelikçi"], ["Sahaf Pasajı", "pasaj"], ["Değirmen Nalburiye", "nalbur"]], sozler: [] },
};
/** Houses whose own name is not what the counter in them is called. */
export const TABELA: Record<string, string> = {
  "kadikoy:saglik": "Leylak Sağlık Ocağı", "ulus:hamam": "Hamamönü Hamamı", "mokotow:berber": "Yeni Site Berberi", "mokotow:terzi": "Puławska Terzisi", "etimesgut:salon": "Çiğdem Spor Salonu", "yenimahalle:salon": "Yedek Anahtar Spor Salonu",
};
