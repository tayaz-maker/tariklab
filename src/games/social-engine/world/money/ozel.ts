// What is said round the one property of a quarter, wherever it is (sim/money/ozel.ts); what is said of this one or that stands with its quarter.
// Daramcık's own is here too: the half of the double bath-house that has been locked for thirty years.
import type { OzelMulk } from "../areas/mulk.ts";

export const OZEL = {
  bosKasa: "Kasada bir düğmeyle bir lastik var. İkisi de senden önceki sahibin.",
  suruyor: "{ad}. İş sürüyor, {gun} gün daha.",
  eminMi: "Satacak mısın sahiden? Bir daha basarsan tapu gider.",
  dertli: "Kapıda bir kâğıt: “Sahibi gelirse beni arasın.”",
  ustali: "Üç kişiden biri çalışıyor, ikisi ona anlatıyor. İş böyle de yürüyor.",
  kapali: "Senin artık. Ama daha hazır değil.",
  isler: ["Kapıda adın yazmıyor ama soran olursa seni söylüyorlar.", "Sen gelince herkes bir an işini daha düzgün yaptı.", "Bakan seni görünce defteri açtı. Sormadan."],
  aldin: [
    "İmzayı attın, elini sıktılar. {ad} artık senin. {kim} başını salladı: “Hayırlı olsun. Ben burada olurum.”",
    "Eski sahibi bir an vazgeçer gibi oldu, sonra kalemi uzattı. {ad} senin. {kim} arkanda bekliyordu: “Nereden başlıyoruz?”",
  ],
  topladin: ["{tl}. {kim} parayı iki kere saydı, bir kere de sana saydırdı.", "Kasadan {tl} çıktı. En alttaki kâğıt paranın köşesine biri telefon numarası yazmış."],
  yollar: "{kim} başını salladı. “Her hafta yatırırım. Yoluna yüzde beş gider.”",
  bekler: "{kim}: “Kasada dursun, gelince alırsın.”",
  basladi: "El sıkışıldı. {ad}: {gun} gün. Herkes bunun kaç gün süreceğini biliyormuş gibi baktı.",
  bakim: ["Baştan aşağı elden geçti. İnsan bir an yanlış yere geldim sanıyor.", "Pırıl pırıl oldu. İki gün boyunca gelen herkes “Yeni mi?” diye soracak."],
  bitti: "{ad}: son taksit de ödendi. Kâğıdın üstünde artık yalnız senin adın var.",
  gecikti: "{ad}: taksit ödenmedi ({tl}). {gun} gün içinde yatmazsa eski sahibi geri alacak.",
  gitti: "{ad} eski sahibine döndü. Verdiğinin yarısıyla kasadakini hesabına yatırdı: {tl}. Zarfın içinden bir de eski bir resmi çıktı.",
};

export const DARAMCIK: OzelMulk = {
  id: "dar.mulk", ad: "Çifte Hamam’ın kapalı yarısı", kisa: "kapalı hamam", x: 92.5, y: 9.5, yer: "hamam", fiyat: 260000, gelir: 1100,
  aylar: [1.4, 1.35, 1.2, 1, 0.85, 0.7, 0.6, 0.6, 0.8, 1, 1.2, 1.35], bakan: "gulsum",
  satilik: [
    "Çifte hamamın iki kapısı var, biri otuz yıldır kilitli. Kâğıtta “Satılıktır” yazıyor. Altına biri “Suyu ayrı” diye eklemiş.",
    "Kilidin üstünde örümcek, örümceğin üstünde toz. Gülsüm Abla öbür kapıdan seslendi: “Anahtarı bende, sahibi mektupta.”",
    "Kapı aralığından baktın. Kubbenin delikleri yerde on iki ışık yapmış. Kimse basmadığı için hepsi yuvarlak.",
  ],
  tamir: [
    { ad: "Külhanı yak, suyu aç", tl: 14000, gun: 9, oldu: "Külhan yandı. Kurnadan önce pas geldi, sonra çamur, sonra bir toka, en son su. Tokayı duvara astım." },
    { ad: "Kubbenin camlarını tak", tl: 24000, gun: 12, oldu: "Kubbenin yüz dört camı takıldı. Öğleyin içeride güneş yağıyor, şemsiye açan oldu." },
    { ad: "Göbek taşını yeniden döşe", tl: 36000, gun: 16, oldu: "Göbek taşı bitti. Usta üstüne uzanıp denedi, uyudu. Faturada “deneme, iki saat” yazıyor." },
  ],
  hafta: [
    "İki gelin hamamı, bir kırk çıkarma, bir de yanlış kapıdan giren damat.",
    "Salı kadınlar günüydü. Kapıda yarım saat terlik arandı, sonunda herkes birinin terliğiyle döndü.",
    "Bir otobüs yolcu geldi. Keseden sonra birbirlerini tanımadılar.",
  ],
  dertler: [
    { id: "kazan", soz: "Kazan ötüyor. İçeridekiler şarkı sandı, eşlik ediyor.", care: "Kazancıyı çağır", tl: 650, oldu: "Kazancı bir vidayı sıktı, şarkı bitti. İçeriden “Devamı yok mu?” diye sordular.", boyle: "Kazan sustu, sıcak su da. Kapıya “Serin hamam” yazdım, iki kişi geldi." },
    { id: "marti", soz: "Kubbeye martılar yuva yaptı. Göbek taşında yatan, tepesinde birini görüyor.", care: "Kubbeye tel gerdir", tl: 480, oldu: "Tel gerildi. Martılar telin üstüne kondu, şimdi daha iyi görüyorlar.", boyle: "Martılar üç camı yerinden etti. Yağmurda içeride de yağmur var." },
    { id: "nalin", soz: "Nalınların sol tekleri kayıp. Müşteri seke seke yıkanıyor.", care: "Kırk çift nalın al", tl: 560, oldu: "Nalınlar geldi. Eski sol tekler de bulundu: külhanda, sıra sıra.", boyle: "Sekerken çarpışan iki kişi arkadaş olmuş. Öbürleri öbür hamama gidiyor." },
  ],
  isler: [
    { id: "isik", ad: "Kubbenin altında otur", dk: 20, etki: "m4 v2", olur: ["Taşa sırtını verdin. On iki ışık üstünden sırayla geçti. Birinde biraz fazla durdun.", "Hamamda fısıldayan bağırmış olur. Adını söyledin, kubbe üç kere geri verdi. Sonuncusu daha genç bir sesti."] },
    { id: "kulhan", ad: "Külhana odun at", dk: 40, enerji: 10, etki: "m2 be2 i1", olur: ["Ateşin karşısında yüzün kızardı, sırtın üşüdü. İkiye bölünmüş bir insan olarak çıktın.", "Son kütüğü attın. Yukarıdan biri “Oh,” dedi, kime dediğini bilmeden."] },
    { id: "kese", ad: "Gülsüm Abla’dan kese dersi al", dk: 30, enerji: 5, biri: "gulsum", zar: ["beden", 5], etki: "m4 be1 b3", olmazEtki: "m-1 b1",
      olur: ["Gülsüm Abla kolunu uzattı. “Bastırma, ikna et.” Üçüncü denemede ikna oldu.", "Kese elinde kendi yolunu buldu. Abla gözünü kapattı: “Kırk yıl sonra ilk ben yattım.”"],
      olmaz: ["Keseyi ters takmışsın. Abla yarım saat sonra söyledi, sabretmiş."] },
  ],
  veda: "Kapıyı yeni sahibine açtın, kubbenin ışıkları yerde duruyordu. {tl} yattı. Gülsüm Abla anahtarı verdi, tokayı sana bıraktı.",
};
