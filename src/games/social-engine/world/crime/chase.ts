// What is said while somebody in uniform is behind one, and afterwards. It comes after the first screen (core/late.ts).

/** How it begins. */
export const WHY: Record<string, string> = {
  gaz: "Aynada mavi bir ışık. Siren \"dur\" demiyor, \"buradayım\" diyor.",
  carpti: "Birisi plakanın yarısını almış, ekip otosu öbür yarısını almaya geliyor.",
  soygun: "Alarm sokağın sesini bastırdı. Siren de alarmın.",
  is: "Telsizde senin tarifin okunuyor. Boyunu iki santim uzun söylediler.",
  silah: "Memur belindekini gördü. Çayını bıraktı; bu ilk defa oluyor.",
};
/** Somebody looks in at the door one has gone through; and what one's own nose finds, or does not. */
export const LOOK = {
  tuttu: "🎲 Maske: tuttu. {yer}: memur kapıdan baktı, sen raflara baktın. Raflar daha ilginçti.",
  tutmadi: "🎲 Maske: tutmadı. Nefes nefese yoğurt inceleyen tek kişi sendin.",
  dal: "🎲 Sokak: tuttu. Bir çamaşır ipi, bir avlu, bir kedi. Kedi de seni görmemiş gibi yaptı.",
  kopek: "🎲 Sokak: tutmadı. Bir köpek seni çok sevdi, bütün mahalleye anlatıyor.",
};
export const CAUGHT = {
  kapi: ["Kapın açıldı. \"Akşam gezmesi mi?\" dedi Komiser Kenan. Nefesi düzgün; seninki değil.", "Önünde bir ekip otosu, arkanda bir ekip otosu. Yan taraf duvar. Duvar da onlardan yana.", "\"Bitti mi?\" dedi Kenan. Bitmişti. Bir süredir bitmişti."],
  yol: "{yol} bitmeden ışıklar iki yandan kapandı. Kenan camına vurdu: \"Buradan öteye benzin yetmezdi zaten.\"",
  durdu: "Kendin durdun; bunu tutanağa ayrıca yazdılar.",
  goz: "Kaçarken üç kişi seni izledi, dördüncüsü yazdı.",
  inandi: "Anlattığına biri inandı, öbürü not aldı.",
  efendi: "Sağa çektin, camı indirdin. \"Aferin,\" dedi, sesi biraz şaşkın. Ceza {tl}, bir de uzun bir bakış.",
  yuttu: "🎲 Maske: tuttu. Kenan sana baktı, gökyüzüne baktı. \"Bu kadar kötü bir yalan ancak doğru olur.\" Ceza {tl}.",
  ceza: "Ceza {tl}. {arac} çekildi. \"Yürüyüş iyi gelir,\" dedi Kenan.",
};
/** One is no longer being looked for: on wheels, on foot, behind somebody's door. */
export const GONE: Record<string, string[]> = {
  tekerlek: ["Siren uzaklaştı, sonra başka bir sokağın derdi oldu.", "Motoru susturdun. Kalbin sonradan sustu.", "Aynaya baktın: bir kedi, bir çöp kutusu. İkisi de sivil."],
  yaya: ["Yürümeye başladın. Koşmayan biri kadar masum görünmek zor iş.", "Ellerini cebine koydun, bir de ıslık. Islık biraz fazlaydı ama yuttular.", "Köşeyi döndün, bir daha döndün. Peşindeki ses üçüncü köşeyi bulamadı."],
  kapi: ["On dakika içeride durdun. Çıkarken esnaf \"yine gel\" dedi.", "Siren kapının önünden geçti, durmadı. Bir şey almak zorunda hissettin."],
};
export const AFTER = {
  kacti: ["Ekip otosu çarşıyı üç kere turlamış, üçünde de simit almış.", "Dün gece siren vardı; kimi aradıklarını soran çok, bilen yok.", "\"Birisi kaçmış,\" diyorlar. Kaçanın adı her anlatışta değişiyor."],
  cikti: "{yol} seni aldı götürdü. Bir buçuk saat sonra, ışıkları kısık, geri döndün.",
  rasim: "Scooter'ımı bana karakoldan sordular. Bir süre sana verecek bir şeyim yok. Rasim.",
  mektup: "Plaka tespitiyle: dur ihtarına uymamak. {tl} hesabınızdan tahsil edilmiştir; dosya açılmıştır.",
};
