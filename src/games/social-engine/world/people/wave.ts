// What one says without a word: a hand, two hands, both feet, both arms. Whoever it is said to answers, stares, or does it back better. How it goes is
// in sim/people/wave.ts. {ad} whoever it is. It comes after the first screen (core/late.ts).

export type Hareket = { id: "salla" | "alkis" | "dans" | "saril"; ad: string; /** from how fond of one somebody is it is welcome */ yakin: number; donus: string[]; bakti: string[]; olmaz: string[] };
export const HAREKETLER: Hareket[] = [
  { id: "salla", ad: "El salla", yakin: -20, donus: ["{ad} de salladı. İki el bir an havada kaldı; hangisi önce inecek, belli olmadı.", "{ad} elindekini bıraktı, salladı. Elindeki de yere düştü."], bakti: ["{ad} arkasına baktı. Arkasında kimse yok. Yine de emin olamadı."], olmaz: ["{ad} gördü, görmedi. İkisini aynı anda yaptı."] },
  { id: "alkis", ad: "Alkışla", yakin: -5, donus: ["{ad} eğildi, selam verdi. Ne için, sormadı; hak ettiğini biliyordu zaten.", "{ad} de alkışladı. Bir süre birbirinizi alkışladınız; ikiniz de çok iyiydiniz."], bakti: ["{ad} durdu: \"Ne yaptım?\" \"Hiç,\" dedin. Daha çok hoşuna gitti."], olmaz: ["{ad} alayı tanır. Alkış sustu, sen susmadın, sonra sen de."] },
  { id: "dans", ad: "Oyna", yakin: 18, donus: ["{ad} omzunu oynattı, sonra ayağını. Müzik yoktu; kimse eksikliğini duymadı.", "{ad} \"dizim\" dedi. Sonra dizini de oynattı."], bakti: ["{ad} bir adım geri çekildi, yer açtı. Yalnız oynadın; güzel oynadın galiba."], olmaz: ["{ad} saatine baktı. Saati yok."] },
  { id: "saril", ad: "Sarıl", yakin: 38, donus: ["{ad} önce şaşırdı, sonra sıktı. Bir kemik ses çıkardı; hangisinin, söylenmedi.", "{ad} sırtına iki kere vurdu. İki, bu mahallede \"seni seviyorum\" demek."], bakti: ["{ad} elini uzattı, sen kollarını. Ortada bir yerde buluştunuz: yarım, garip, sıcak."], olmaz: ["{ad} bir adım geri. Kollarını indirdin; hava sarıldı sana."] },
];
/** Things of the street one can say it to: what is on the button, what comes back. */
export const SOKAKTA = {
  ozan: { ad: "Ozan'ı alkışla", soz: ["Ozan şarkıyı bitirmedi, uzattı. Şapkaya bir bozukluk düştü; seninki değildi, alkışından cesaret almış biri.", "Alkışladın; yanındaki de alkışladı, sonra onun yanındaki. Ozan gözünü kapattı; şarkı oradan sonra daha iyiydi."] },
  oyna: { ad: "Ozan çalarken oyna", soz: ["İki adım, bir dönüş. Bir çocuk katıldı, sonra annesi, sonra bir memur, çantasıyla. Ozan aynı nakaratı altı kere çaldı.", "Yalnız başladın, yalnız bitirdin. Tekir izledi. Yıldız vermedi, ama gitmedi de."] },
  vapur: { ad: "Vapura el salla", soz: ["Vapur bir kere düdük çaldı. Kaptan sana mı çaldı, sise mi? Bugün sis yok.", "Üst güverteden sekiz kişi salladı. Tanımıyorsun; iki dakikalığına hepsi akrabandı."] },
};
