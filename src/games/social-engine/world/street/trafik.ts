// What the road sends to whoever drives, in words: two grey boxes on poles, one of which is empty and nobody knows which; a yard where a car is looked at for
// twenty minutes once in two years; and a hatchback that is somebody else's until this time tomorrow. The amounts are those of 2017 (sources: docs/social-engine/
// BALANCE.md). It comes after the first screen (core/late.ts).
export type CezaId = "hiz" | "cok";
export const CEZA: Record<CezaId, { ad: string; tl: number }> = { hiz: { ad: "çarşı içinde hız", tl: 206 }, cok: { ad: "çarşı içinde çok hız", tl: 427 } };
export const KUTULAR = [
  { yer: "Değirmen Caddesi", x: 74, y: 11.4 },
  { yer: "Pazar Meydanı'nın önü", x: 100, y: 11.4 },
];
/** {gun} which day, {yer} where, {ne} what for, {tl} how much, {arac} the vehicle. */
export const KUTU = {
  gel: "Trafik: {gun}, {yer}, {arac}. {ne}: {tl}. On beş gün içinde ödersen dörtte biri silinir. {foto}",
  foto: ["Fotoğraf ekte: hızlısın ama düşüncelisin.", "Fotoğraf ekte: gözün kapalı. Ehliyettekiyle tutuyor.", "Fotoğraf ekte: arkada Bekçi Cemal. O da sana bakıyor.", "Fotoğraf ekte: önünden bir martı geçiyor. Onun plakası yok."],
  bos: "Kutunun önünden bastın geçtin. Işık yanmadı. İçinde bir serçe oturuyormuş; o da yazmadı.",
  emanet: "Fotoğraf bana geldi. Plaka benim, surat senin. {ne}: {tl}. Telefonundan yatır, ben de seni sevmeye devam edeyim.",
  gec: "{ne} cezasının on beş günü doldu. İndirim gitti; fotoğraf duruyor.",
  haciz: "Vergi dairesi: ödenmeyen trafik cezası faiziyle hesabınızdan alındı: {tl}. İyi günler dileriz.",
  yok: "Vergi dairesi: hesabınızda ceza kadar para yok. Beklemeyi biliyoruz.",
  ode: ["{tl} yatırdın. Makbuz duygusuz, sen de.", "{tl}. Telefon \"işleminiz başarılı\" dedi. Başarı böyle bir şeymiş.", "{tl} gitti. Fotoğrafı saklıyorsun; iyi çıkmışsın aslında."],
  noter: "Üstünde ceza var; noter devretmez.",
};
export const MUAYENE = {
  baslik: "Araç muayenesi",
  not: "İstasyon yokuşun arkasında. Tahsin sırayı telefonla alıyor, telefonu omzuyla tutuyor.",
  yaklas: "{arac}, muayenesi on gün sonra doluyor. Sıra Yokuş Oto Galeri'den alınıyor.",
  bitti: "{arac} muayenesiz artık. Bir memur bunu camdan okur; okumayı severler.",
  gecti: ["{tl}. Fren, far, egzoz, bir de uzun bir bakış. Geçti. Pulu cama görevli yapıştırdı, hafif eğri.", "{tl}. \"Kornaya basın,\" dedi. Bastın. \"Bu kadar mı?\" Bu kadarmış. Geçti.", "{tl}. Arabanın altına girdi, çıktı, sana baktı. \"Siz de bir baktırın,\" dedi. Araba geçti."],
  kaldi: ["{tl}. Kaldı. \"Bu araba bize bir şey anlatmaya çalışıyor,\" dedi görevli. Tamir ettir, bir ay içinde yine gel.", "{tl}. Kaldı. Kâğıtta on bir madde var; on ikincisi \"diğer\". Bir ay içinde yine gel."],
};
export const GUNLUK = {
  baslik: "Günlük araba", not: "Arka sırada bir hatchback. Tahsin'in elinde bir liste: her çizik işaretli, bir de bir tanesinin yanında soru işareti.",
  al: "Listeyi imzaladın: yirmi iki çizik, bir göçük, bir de \"koku\". Yarın bu saate kadar senin; {dep} depozito Tahsin'de.",
  ehliyet: "Tahsin ehliyeti görmek istedi. \"Rasim sormaz, ben sorarım,\" dedi. \"Benimki dört tekerlek.\"",
  uzat: "Süre doldu, bir gün daha yazdım: {tl}. Araba seni sevdi galiba.",
  tam: ["Listeyle arabayı yan yana koydu. Yeni bir şey yok. Depozito tam: {tl}.", "Etrafında iki tur attı, liste elinde. \"Bir çizik eksik,\" dedi. Silmişsin farkında olmadan. Depozito tam: {tl}."],
  eksik: "Yeni bir çizik buldu, listede yoktu; adını yazdı yanına. Depozitodan {ek} gitti, {tl} döndü.",
  hic: "Listeye baktı, arabaya baktı, listeyi katladı. Depozito orada kaldı, {ek} daha istedi.",
};
