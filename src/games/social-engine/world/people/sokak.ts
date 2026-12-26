// A word thrown across the pavement: a greeting, a jab, two hands held out between two people who have begun to shout; and what is shouted when somebody
// has seen what is in a belt. Everything here is said over a head, so it is short. How it goes is in sim/people/sokak.ts. It comes after the first screen.

/** What the player says, by the hour, and what comes back: from somebody fond of one, from anybody, from somebody who is not. */
export const SELAM = {
  sabah: ["Günaydın!", "Hayırlı sabahlar!", "Kolay gelsin!"], gun: ["Selam!", "Kolay gelsin!", "Merhaba!"], aksam: ["İyi akşamlar!", "Hayırlı akşamlar!"], gece: ["İyi geceler!"],
  dost: ["Ooo, buyur çaya!", "Selam aslanım!", "Seni gördüm, gün açıldı!", "Nerelerdesin ya?", "Annene selam!", "Akşama bekleriz!"],
  orta: ["Selam.", "Eyvallah.", "Sağ olasın.", "Sana da.", "Hayırlı işler."],
  soguk: ["…", "Hı.", "Acelem var.", "Tanıyamadım."],
};
/** Thrown at somebody who had done nothing. */
export const SATAS = {
  ben: ["O ceket seni mi giymiş?", "Yavaş, kaldırım kaçmıyor!", "Ne bakıyorsun, vapur muyum?", "Şapkanı kedi mi seçti?", "Sen hâlâ burada mısın?", "Bu yürüyüş kiralık mı?"],
  dost: ["Senden aldım, geri verme!", "Aynayı kırmışsın, belli!", "Sen konuş, ben gülerim!", "Bunu düşünmüşsün, terlemişsin!"],
  kirgin: ["Ayıp oluyor.", "Bunu yazdım.", "Sana ne yaptım ben?", "Annen duymasın."],
  dik: ["Bir daha söyle!", "Gel şöyle bakalım!", "Kime dedin onu?"],
  yasli: ["Evladım, terbiye de satılıyor.", "Ben senin dedeni tanırım.", "Kulağım iyi duyar, evladım."],
  polis: ["Kimliğini göreyim.", "Bir gel hele."],
};
/** Hands held out between two; and to somebody one has hurt oneself. */
export const YATISTIR = {
  ben: ["Tamam, uzatmayın!", "Abi bir çay koysunlar!", "Komşusunuz ya!", "Bağırınca haklı olunmuyor!"],
  tuttu: ["Eyvallah, kapandı.", "Sıcaktan oldu.", "Haklısın, ayıp ettik."],
  tutmadi: ["Sen karışma!", "Sana soran oldu mu?", "Avukatı mısın?"],
  ozur: ["Şakaydı, ağır oldu.", "Haksızdım, kusura bakma."],
  kabul: ["Tamam, unuttum.", "Çayı sen ısmarlarsın.", "Olur öyle."],
  ret: ["Yok, o kadar kolay değil.", "Bunu yarın söyle."],
};
/** A jacket held open for a moment. */
export const GOSTER = {
  ben: ["Rüzgâr çıktı da…", "Bir daha düşün."],
  sindi: ["Tamam, tamam.", "Ben yokum abi.", "Yanlış anladın."],
  dik: ["Onu herkes takıyor!", "Göster, göster!"],
};
/** Out of everybody's mouth at once. */
export const KACIS = ["Kaçın!", "Silah var!", "Herkes içeri!", "Polis yok mu!", "Aman Allah'ım!", "Kepengi indir!", "İçeri, içeri!"];
/** What the street makes of it afterwards. */
export const SOKAK_HABER = {
  panik: ["{yer} iki dakikada boşalmış; çaylar masada kalmış, biri hâlâ sıcakmış.", "{yer} tarafında herkes koşmuş; neden koştuğunu bilen üç kişi varmış."],
  barisma: ["{a} ile {b} barışmış; araya {ad} girmiş, çayı da o ödememiş.", "{a}, {b} ile el sıkışmış. İkisi de {adi} göstermiş: \"O dedi diye.\""],
  laf: "{ad} sokakta {a} hakkında bir laf etmiş; laf iyi değilmiş, yerinde de değilmiş.",
};
/** The three or four that stand on the button. */
export const SOZLER: Record<"selam" | "satas" | "yatistir" | "goster", string> = { selam: "Selam ver", satas: "Laf at", yatistir: "Yatıştır", goster: "Belini göster" };
