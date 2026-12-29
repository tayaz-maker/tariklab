// Small things that are done together: a card with three errands a day and a stamp for each, a parcel for somebody who does not expect one, and stone,
// paper, scissors on a pavement. How it goes is in sim/play/kart.ts. {n} the other one, {sen} the player. It comes after the first screen (core/late.ts).

/** An errand of a day: its name, what it asks, how many, and which number of the life it is read from (sim/play/kart.ts: sayac). */
export const ISLER_K: [string, string, number][] = [
  ["selam", "Üç kişiye selam ver", 3], ["kedi", "Bir kediyi sev", 1], ["kopek", "Bir köpeğin başını okşa", 1], ["cay", "Birine çay ısmarla", 1], ["balik", "Rıhtımdan iki balık çek", 2],
  ["ara", "Birini telefonla ara, hâlini sor", 1], ["erzak", "Eve erzak al", 1], ["pisir", "Evde bir tencere kaynat", 1], ["bank", "Bir banka otur, on dakika hiçbir şey yapma", 2], ["hareket", "Birine el salla ya da alkış tut", 1],
  ["laf", "İki komşuyla konuş", 2], ["uc", "Mahallenin iki ucunu da gör: İskele ve Selvili", 1], ["hediye", "Birine küçük bir şey yolla", 1], ["tkm", "Biriyle taş kâğıt makas oyna", 1], ["idman", "Biraz idman yap", 1], ["tramvay", "Tramvaya bin", 1],
];
export const KART_AD = "Mahalle kartı";
/** How many stamps fill it, and what is handed over the counter for a full one: one after the other, and then from the beginning. */
export const DOLU = 12;
export const ODUL: [string, string][] = [
  ["file", "Kart doldu. Muhtarlık bir file yolladı: bulgur, mercimek, bir kavanoz reçel. Reçelin üstünde isim yok; tadından Zeliha Abla."],
  ["saksi", "Kart doldu. Kapında bir saksı: içinde küçük, dışında \"su iste\" yazan bir çiçek. Eve kutuyla girer."],
  ["zarf", "Kart doldu. Zarftan ₺60 çıktı, bir de not: \"Muhtarlık kasasından değil, muhtarın cebinden. Söyleme.\""],
  ["mama", "Kart doldu. Bir poşet köpek maması. Kuyruğu olmayan herkese de teşekkür ederiz."],
  ["parca", "Kart doldu. Ödül küçük: avucuna bir şey bırakıldı. Raftaki boşluklardan birine tıpatıp uyuyor."],
];
export const TAMAM = ["Mahalle kartı: üç iş, üç mühür. Mührü basan \"yarın da gel,\" dedi; tehdit gibi, ama iyi.", "Üçü de bitti. Kartın köşesi kıvrıldı; mahalle işi böyle anlaşılır.", "Bugünün kartı dolu. Hiçbiri zor değildi; hiçbirini dün yapmamıştın."];
export const MUHUR_SES = ["Mühür", "Tık, mühür", "Bir mühür daha"];

/** What can be sent: its name, its price, and who it comes from. */
export const PAKET: [string, string, number, string][] = [
  ["cicek", "Bir demet çiçek", 18, "Amgülü"], ["lokum", "Bir kutu lokum", 14, "Yokuş'taki şekerci"], ["kitap", "Yarım okunmuş bir roman", 22, "Sahaf"], ["fincan", "Kulpu yamuk bir fincan", 26, "Rıhtımdaki çömlekçi"], ["vapur", "Kurmalı teneke vapur", 20, "Pasaj"], ["corap", "Martılı çorap", 9, "Salı pazarı"],
];
/** The courier buys near the recipient. Gift ids, preferences and prices are shared. */
export const PAKET_PL: Record<string, string> = {
  cicek: "Mor Zambak", lokum: "Tarçın Kutusu", kitap: "Sahaf Sayfa Kırk", fincan: "Sarı Fincan", vapur: "Bazar Różyckiego", corap: "İlik",
};
/** What they write back, by how well it was chosen; and what the courier says. */
export const CEVAP = {
  bayildi: ["Bunu nereden bildin? Kimseye söylememiştim. Teşekkür ederim, gerçekten.", "Kapı çaldı, bir şey bekliyordum ama bunu değil. Bundan iyisini de değil.", "Masaya koydum, karşısına oturdum. Bir saattir bakıyoruz."],
  iyi: ["Geldi, aldım, sevdim. Çayın bende.", "Durup dururken mi? Durup dururken olanlar güzel.", "Paketi açarken komşu da baktı. İkimiz de memnunuz."],
  anlamadi: ["Paketi açtım. Bunu… ben mi istemiştim? Neyse, sağ ol.", "Geldi. Nereye koyacağımı düşünüyorum; üç gündür.", "Çok naziksin. Teyzeme verdim, o çok sevdi."],
};
export const KURYE = "Kurye yolda. {n} birazdan kapıya bakacak; kapı da ona.";
export const KARSILIK = ["Kapında bir paket. Gönderen: {n}. Not: \"Senin yolladığın kadar güzel değil ama ben seçtim.\" İçinden {ne} çıktı.", "Postacı bir kutu bıraktı: {n}. Kutuda {ne}, altında bir kâğıt: \"Ödeştik sanma.\""];

/** Stone, paper, scissors: what one plays, what stands in a face that has already made up its mind, and what is said of a round. */
export const EL = ["Taş", "Kâğıt", "Makas"];
export const YUZ = ["Kaşı kalktı", "Dudağını ısırıyor", "Gülmemeye çalışıyor"];
export const ACILIS = ["{n} elini arkasına sakladı. {yuz}. \"Üç deyince,\" dedi. İkiye bile gelmedi.", "\"Ben bu oyunda hiç yenilmedim,\" dedi {n}. Hiç oynamamış da olabilir. {yuz}.", "{n} parmaklarını kütletti; ciddi. {yuz}."];
export const ARA = ["{yuz}. Yumruk havada.", "\"Bu saymaz,\" dedi ama saydı. {yuz}.", "Yoldan geçen biri durdu, izliyor. {yuz}.", "{yuz}. Nefesini tuttu; sen de."];
export const TUR = { aldin: "{ben}, {o}. Bu el senin.", verdin: "{ben}, {o}. Bu el onun.", ayni: "İkiniz de {ben_}. Göz göze geldiniz; bir daha." };
export const SON = {
  aldin: ["Kazandın. {n} eline baktı: \"Sen de mi?\" dedi eline.", "Kazandın. \"Üçte ikiydi, beşte üç olsun,\" dedi {n}. Olmadı.", "Kazandın. Seyreden alkışladı; kime, belli değil."],
  verdin: ["Kaybettin. {n} kolunu kaldırdı, tur attı. Bir direğin etrafında, bir kere.", "Kaybettin. {n} \"tecrübe,\" dedi. Bir de çayını sana ısmarlattı.", "Kaybettin. Elini cebine soktun; el suçlu, cep karanlık."],
};
