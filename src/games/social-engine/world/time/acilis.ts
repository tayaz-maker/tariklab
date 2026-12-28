// The first morning of whoever is born in Poland: a knock, a jar to carry, a plate on the house, and somebody whose trouble is worth asking about. Two streets
// have one of their own: the yard in Śródmieście and the hostel in Mokotów. The rules are in sim/time/acilis.ts. It comes after the first screen.
export type Acilis = {
  /** Who knocks, who the jar is for, and whose story one is sent to. */
  kapi: string; bar: string; dert: string;
  ne: string;
  /** {kira} the rent, {para} what is in the pocket. */
  selam: string; al: string; sure: [ok: string, no: string]; ters: string;
  bekler: string; tabak: string; kim: string; sagol: string;
};
export const ACILIS: Record<string, Acilis> = {
  srodmiescie: {
    kapi: "srd.zofia", bar: "srd.halina", dert: "srd.zygmunt", ne: "kavanozu",
    selam: "\"Dzień dobry. Odanın sahibi benim. Pani Zofia dersen kapıyı açarım, Zofia dersen kapalıdır.\" Elinde bir kavanoz salatalık turşusu var. \"Kira ayın biri akşamı, {kira}. Cebinde {para} var; bu avluda duvarlar ince. Elin iş tutar mı?\"",
    al: "\"Dobrze.\" Kavanozu eline tutuşturdu. \"Süt Barı Papatya'ya, Halina'ya. Kapağını açma; üç yıldır kapalı, ikimizin de hatırı var. Şu da yol paran.\"",
    sure: ["Gözlüğünü indirdi, seni bir daha okudu. \"Bir hafta geç ver. Karşılığında merdiveni sen süpürürsün, ben de görmemiş gibi yaparım.\" Kavanozu uzattı. \"Bunu Halina'ya bırak, ödeşelim.\"", "\"Ben de yetmişte ev sahibimden süre istemiştim,\" dedi. \"O da vermemişti. Gelenek.\" Kavanozu uzattı. \"Halina'ya bırak bari. Süt barında, kasada.\""],
    ters: "Kaşı kalktı. \"Selam parayla değil.\" Kavanozu geri çekti. \"Git bir süt barında karnını doyur. Aç insan ters olur, tok insan da ama ona katlanılır.\"",
    bekler: "\"Zofia'nın turşusu mu o?\" Halina kavanoza bir selam verdi. \"Üç yıldır gider gelir. Bırak şöyle.\"",
    tabak: "\"İlk tabak bizden.\" Halina bir tabak pierogi itti. \"Burada kasada ödenir, pencereden alınır, masada susulur. Pan Zygmunt'u gördün mü? Yaşlı, şapkalı, hep aynı yere bakan. Bir hâlini sor. İş arıyorsan camlardaki kâğıtlara bak, sonra telefonuna.\"",
    kim: "\"Kime mi güveneceksin? Kapıcı Hubert'e. Çöp gününü bilen adam yalan söylemez.\" Halina sıradakine döndü. \"Bir de bilet kontrolüne. O da yalan söylemez ama güvenme.\"",
    sagol: "\"Smacznego,\" dedi Halina. \"Çatal orada, zincirli değil artık. Güvendiğimizden değil, zincir pahalı.\"",
  },
  mokotow: {
    kapi: "mok.teresa", bar: "mok.wiesia", dert: "mok.helena", ne: "anahtarı",
    selam: "\"Yeni misin? Belli, kapıyı itiyorsun; o çekilir.\" Pani Teresa yurdun kapısında otuz yıldır oturuyor, bir gözüyle seni, bir gözüyle anahtarları sayıyor. \"Oda ayda {kira}, ayın biri akşamı. Cebinde {para} var; sormadım, bozukluğundan duydum. Boş musun?\"",
    al: "\"Güzel.\" Eline bir anahtar bıraktı. \"Süt Barı Kepçe'nin arka kapısı. Wiesia yine burada unuttu, çorbası da kapıda kaldı. Koş, sana da bir şey düşer.\"",
    sure: ["\"Bir hafta,\" dedi Teresa. \"Deftere yazmıyorum, aklıma yazıyorum. Orası daha dolu.\" Bir anahtar uzattı. \"Bunu da Kepçe'ye, Wiesia'ya götür, ödeşelim.\"", "\"Süre mi?\" Duvardaki tüzüğü gösterdi. On dördüncü madde, altı çizili, senin için değil ama uyuyor. \"Şu anahtarı Kepçe'ye, Wiesia'ya götür de gözüme gir.\""],
    ters: "\"Öğrenci,\" dedi Teresa kendi kendine, teşhis gibi. Anahtarı cebine koydu. \"Kepçe'ye git, bir şey ye. Yurtta aç dolaşan, gece mutfakta yakalanır.\"",
    bekler: "\"Anahtarım!\" Wiesia ellerini önlüğüne sildi. \"Çorba bir saattir kapıda, komşu da başında nöbette. Ver bakayım.\"",
    tabak: "\"Otur, bu müesseseden.\" Domates çorbası, içinde pirinç, yanında ekmek. \"Dersler ekimde demişsin; ekime kadar da yemek yenir. Villadaki Pani Helena bu ara bir şey arıyor, bir hâlini sor. İş dersen camlarda kâğıt çok.\"",
    kim: "\"Kerem'e sor; çay demler, laf dinler. Teresa'ya da güven ama ona bir şey söyleme. Teresa'ya söylenen, tüzük olur.\"",
    sagol: "\"Tabağı geri getir,\" dedi Wiesia. \"Getirmeyenin adını biliyorum. Sekiz kişiler, ikisi profesör.\"",
  },
};
export const ACILIS_SOZ = { sure: "Kira için biraz süre versen?", kapi: "Kapıda biri var", gotur: "{ne} {kime} götür", ugra: "Süt barına uğra", zil: "Tak tak. Kapında biri var.", verdi: "Teslim et", alirim: "Tutar. Ne lazım?", ters: "Bu saatte kapı mı çalınır?", sagol: "Eline sağlık. İş olursa haberim olsun.", kim: "Burada kime güveneyim?" };
