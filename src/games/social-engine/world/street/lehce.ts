// Polish, as somebody from Kadıköy learns it on the telephone: a word, what it says, and here and there what one ought to know about it.
/** [the word, what it says]. No two of them say the same. */
export const KELIMELER: [string, string][] = [
  ["dzień dobry", "günaydın, iyi günler"], ["dziękuję", "teşekkür ederim"], ["proszę", "lütfen, buyurun"], ["przepraszam", "özür dilerim"], ["tak", "evet"], ["nie", "hayır"], ["cześć", "selam"], ["dobranoc", "iyi geceler"], ["na zdrowie", "şerefe"], ["do widzenia", "hoşça kalın"],
  ["chleb", "ekmek"], ["woda", "su"], ["mleko", "süt"], ["ser", "peynir"], ["jajko", "yumurta"], ["masło", "tereyağı"], ["ziemniak", "patates"], ["kapusta", "lahana"], ["jabłko", "elma"], ["zupa", "çorba"],
  ["herbata", "çay"], ["sól", "tuz"], ["cukier", "şeker"], ["ryba", "balık"], ["cebula", "soğan"], ["grzyb", "mantar"], ["dom", "ev"], ["pokój", "oda"], ["kuchnia", "mutfak"], ["okno", "pencere"],
  ["drzwi", "kapı"], ["klucz", "anahtar"], ["łóżko", "yatak"], ["krzesło", "sandalye"], ["stół", "masa"], ["schody", "merdiven"], ["winda", "asansör"], ["piętro", "kat"], ["czynsz", "kira"], ["umowa", "sözleşme"],
  ["ulica", "sokak"], ["most", "köprü"], ["rzeka", "nehir"], ["dworzec", "gar"], ["przystanek", "durak"], ["pociąg", "tren"], ["rower", "bisiklet"], ["kolejka", "kuyruk"], ["wejście", "giriş"], ["wyjście", "çıkış"],
  ["sklep", "dükkân"], ["pieniądze", "para"], ["reszta", "para üstü"], ["otwarte", "açık"], ["zamknięte", "kapalı"], ["urząd", "devlet dairesi"], ["podpis", "imza"], ["pieczątka", "kaşe"], ["wniosek", "başvuru"], ["zdjęcie", "fotoğraf"],
  ["okienko", "gişe"], ["dziś", "bugün"], ["jutro", "yarın"], ["wczoraj", "dün"], ["poniedziałek", "pazartesi"], ["rano", "sabahleyin"], ["wieczór", "akşam"], ["godzina", "saat"], ["tydzień", "hafta"], ["miesiąc", "ay, takvimdeki"],
  ["rok", "yıl"], ["zima", "kış"], ["lato", "yaz"], ["śnieg", "kar"], ["deszcz", "yağmur"], ["słońce", "güneş"], ["brat", "erkek kardeş"], ["siostra", "kız kardeş"], ["mąż", "koca"], ["żona", "eş, kadın olanı"],
  ["przyjaciel", "yakın arkadaş"], ["sąsiad", "komşu"], ["dziecko", "çocuk"], ["pies", "köpek"], ["kot", "kedi"], ["gołąb", "güvercin"], ["praca", "iş"], ["pensja", "maaş"], ["zebranie", "toplantı"], ["lekarz", "doktor"],
  ["apteka", "eczane"], ["ból", "ağrı"], ["głowa", "baş"], ["ręka", "el"], ["serce", "kalp"], ["duży", "büyük"], ["mały", "küçük"], ["nowy", "yeni"], ["drogi", "pahalı"], ["tani", "ucuz"],
  ["zimny", "soğuk"], ["gorący", "sıcak"], ["ładny", "güzel"], ["szybko", "çabuk"], ["wolno", "yavaşça"], ["zawsze", "her zaman"], ["nigdy", "asla"], ["może", "belki"], ["ile", "kaç, ne kadar"], ["gdzie", "nerede"],
  ["kiedy", "ne zaman"], ["dlaczego", "neden"], ["rozumiem", "anlıyorum"], ["nie wiem", "bilmiyorum"], ["kocham cię", "seni seviyorum"], ["pomocy", "imdat"],
];
/** Said once the word has been answered, right or wrong. */
export const NOT: Record<string, string> = {
  proszę: "Lütfen, buyurun, rica ederim, efendim. Bir kelimeyle bir gün geçer.", "na zdrowie": "Hapşırana da denir. Kadehle hapşıranı karıştırma.", drogi: "Sevgili demek de aynı kelime. Lehçe dürüst dil.",
  wolno: "Serbesttir demek de bu. Yavaş yavaş serbest.", kolejka: "Küçük tren de demek. İkisi de bir türlü ilerlemez.", gołąb: "Yavrularının adı lahana sarması demek. Kuş kısmını sorma.", może: "Memur söylerse hayır, ev sahibi söylerse yarın.",
  reszta: "Kalan, artan. Bahşişle arasında bir bakış var.", dworzec: "Tren kaçtıysa anlamı değişmez, kendisi büyür.", urząd: "Söylemesi kolay, girmesi randevulu.", grzyb: "Yerini soran olursa bu kelimeyi hiç duymadın.",
  przepraszam: "Kalabalıkta yol açar, evde kapı.", dlaczego: "Dilbilgisi kitabı açıkken en çok söylenen kelime.", "kocham cię": "Söylemesi iki kelime. Telaffuzu bir ömür.", schody: "Zorluk başladı demek için de bunu derler.", pies: "Çoğulu psy. Neden diye sorma, o da listede.",
  rok: "Çoğulu lata. Yazın çoğulu da lata. Yıllar yaz yaz sayılıyor.", pensja: "Söylenişi ferah, kendisi değil.",
};
export const DERS = {
  sub: "Günde altı kelime. Üç kere doğru bilinen kelime senin olur.",
  basla: ["Ses kaydındaki kadın çok sabırlı. Sen de ona benzemeye çalış.", "Kulaklığını taktın. Otobüstekiler dudaklarına bakıyor.", "Bugünün dersi. Dünkü kelimeler arkada bekliyor."],
  dogru: ["Doğru.", "Tamam.", "Bildin.", "Evet, tak."],
  yanlis: ["Değil.", "Olmadı.", "Yok, nie."],
  bitti: ["{n}/6. Ağzın yoruldu, daha önce hiç gitmediği yerlere gitti.", "{n}/6. Ayna karşısında bir kez daha söyledin, ayna anladı.", "{n}/6. Alt komşu yukarıda yılan mı besliyorsun diye sordu."],
  tam: "6/6. Kadın “świetnie” dedi. Herkese diyor ama bu sefer sana dedi.",
  seviye: { A1: "A1 oldun. Ekmek, su, özür. Bir insana yeter.", A2: "A2 oldun. Artık gişede kavga edebilirsin, kazanamazsın.", B1: "B1’e hazırsın. Rüyanda biri Lehçe konuştu ve sen cevap verdin." } as Record<string, string>,
};
export const SINAV = {
  yaz: "Kaydın yapıldı: {t}, sabah sekiz ile akşam sekiz arası. Yanında kimlik ve üç kalem getir diyorlar. Üçü de bitermiş.",
  basla: "On iki soru. Gözetmen kadın kürsüde örgü örüyor, her şişte sana bakıyor.",
  gecti: "{n}/12. Belge geldi: B1. Üstünde adın var, altında dört imza. Artık anlamadığın şeyi Lehçe anlamıyorsun.",
  kaldi: "{n}/12. En az sekiz istiyorlardı. Gözetmen örgüyü kapattı. “Do zobaczenia,” dedi. Görüşürüz demek, tehdit değil.",
  kacti: "Lehçe sınavını kaçırdın. Üç kalem çantada kaldı.",
};
