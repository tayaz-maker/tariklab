// What is said to somebody who saw it, and between the player and Komiser Kenan. Who saw what, and what it is worth to them, is reckoned in
// sim/crime/witness.ts. {t} is the one who saw it, {suc} what they saw. It comes after the first screen (core/late.ts).

/** The four ways to talk about it: what the player says, and what comes of it either way. */
export const ASK: Record<"rica" | "borc" | "korku" | "yol", { label: string; ok: string[]; no: string[] }> = {
  rica: {
    label: "O gün gördüğünü… görmemiş ol",
    ok: ["{t} uzun uzun baktı. \"Gözlüğüm yoktu,\" dedi. Gözlük takmıyor zaten.", "\"Ben o gün evdeydim,\" dedi {t}. İkiniz de sokakta olduğunu biliyorsunuz; artık değildi.", "{t} iç geçirdi: \"Bir kere. Ömrümde bir kere.\" Sesinden sayısını tuttuğu belli."],
    no: ["\"Gördüm ama,\" dedi {t}. \"Görmesem iyiydi, ama gördüm.\"", "{t} başını salladı. İki yana."],
  },
  borc: {
    label: "Bir derdin var mı? Ben çözerim",
    ok: ["{t} zarfı almadı; masada unuttu, sonra geri gelip unuttuğunu aldı.", "\"Çocuğun dershanesi vardı,\" dedi {t}. Çocuğu yok. Sormadın.", "{t} parayı saydı, gördüğünü saymadı."],
    no: [],
  },
  korku: {
    label: "Gördüğünü unut",
    ok: ["{t} bir şey demedi. Eve öbür yoldan gitti. O yol daha uzun.", "\"Neyi?\" dedi {t}. Unutmuştu bile. Elleri unutmamıştı.", "{t} yutkundu: \"Ben kimseye bir şey…\" Cümle orada kaldı."],
    no: ["{t} sana dimdik baktı: \"Şimdi iki şey gördüm.\"", "\"Korkmam ben,\" dedi {t}, sesi titreyerek, karakola doğru yürürken."],
  },
  yol: {
    label: "Bir süre memlekete git, yolun benden",
    ok: ["{t} bilete baktı: tek gidiş. \"Dönüşü sonra konuşuruz,\" dedin. Akşam vapurunda el salladı.", "\"Annemi görmeyeli üç yıl oldu,\" dedi {t}. Bavulu zaten hazırmış; herkesin bir bavulu hazırdır."],
    no: [],
  },
};
/** Somebody fond of one has seen it. */
export const FRIEND = ["Dün bir şey gördüm sandım. Sonra düşündüm, görmemişim. Bana bir çay borcun var.", "Sana benzeyen birini gördüm dün. Benzemiyordu aslında. Öyle dedim soranlara.", "Karakoldan geldiler, \"gördün mü\" dediler. Gözlerim zayıftır dedim. Bir daha zayıflatma."];
/** It comes out after all. */
export const SLIP = ["{t} berberde \"kimseye söyleme\" diye başlayan bir cümle kurmuş. Berberde altı kişi varmış.", "{t} rüyasında konuşmuş, karısı uyanıkmış, karısının ablası karakolda çay veriyormuş.", "{t} dayanamamış. \"İçimde kaldı,\" demiş. Artık dosyada."];
/** After the paper: what stands beside a name on the list. */
export const HOW: Record<string, string> = { rica: "görmedi", borc: "unuttu, unutmanın bir bedeli vardı", korku: "sustu, kapısını kilitliyor", yol: "memlekette" };

/** The commissioner. */
export const LINE = {
  title: "Komiserle hat",
  kur: { label: "Komiserim, arada bir laflasak?", ok: "Kenan çayını karıştırdı, şeker atmamıştı. \"Laflarız,\" dedi. \"Ben dinlemeyi severim. Konuşana da kolaylık olur.\"", no: "Kenan sana baktı, defterine baktı. \"Senin adın burada zaten geçiyor,\" dedi. \"Hatta fazlasını istemem.\"" },
  selam: ["Kenan başıyla selam verdi. Bu mahallede bundan az şeyle de dükkân açılmıştır.", "\"Ayakkabın yeni,\" dedi Kenan. Her şeyi görüyor. Çoğunu söylemiyor.", "Kenan bir tesbih tanesi çekti: \"Bu hafta Rıhtım'a fazla çıkma.\" Neden olduğunu söylemedi; sen de sormadın."],
  bilgi: {
    keten: "\"Keten Necmi'nin çocukları gece ikide arka kapıdan yük alıyor.\" Kenan yazmadı, sadece göz kırptı. Ertesi gece orada iki ekip otosu vardı.",
    bulut: "\"Ferdi'nin deposuna perşembeleri mal geliyor.\" Kenan çayını bitirdi. \"Perşembe benim izin günümdü,\" dedi. \"Değilmiş.\"",
    sizdi: "Biri seni Kenan'la aynı bankta görmüş. Sokak bunu iki saatte duydu; iki saat uzun bile.",
  },
  zarf: { label: "Zarf", ok: ["Zarf masada kaldı. Kenan üstüne gazeteyi koydu; gazete bir ay orada durdu.", "\"Ne bu?\" dedi. \"Doğum günün,\" dedin. Doğum günü değildi. Bu ay ikinci kez değildi."], yok: "Kenan bir şey demedi. Bir şey demeyişi uzun sürdü." },
  sor: ["Bu ay görüşemedik. Ben de seni çok sevdiğimden soruyorum. K.", "Hava güzel, bir bankta oturulur. Eli boş da oturulur ama rahat edilmez. K."],
  uyari: ["Yarın sabah erken kalkma. Kapına misafir gelirse evde olma. K.", "Akşam Çarşı kalabalık olacak; bizden kalabalık. K."],
  mesafe: { label: "Bir süre görüşmeyelim", ok: "\"Olur,\" dedi Kenan. Kalemini cebine koydu, sonra çıkardı. O kalem o cepte uzun durmaz." },
  acildi: "Karakolda bir çekmece açılmış. İçinden eski bir dosya çıkmış, üstünde senin adın; tozunu Kenan almış.",
  mufettis: "Ankara'dan müfettiş gelmiş. Kenan iki gündür kravat takıyor. Hat o gün sustu; zarfların da bir listesi varmış.",
};
