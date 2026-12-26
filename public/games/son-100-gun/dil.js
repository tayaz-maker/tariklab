// Languages: Turkish and English live side by side in the content; Polish is looked up from the English (dil-pl.js), and falls back to it.
import { HAYATLAR } from "./icerik/hayatlar.js";

// The Polish texts weigh as much as the rest of the game: only a Polish reader fetches them.
let PL = {}, PL_ARAYUZ = {};
export async function dilHazirla() {
  if (dil() !== "pl" || Object.keys(PL).length) return;
  try { ({ PL, PL_ARAYUZ } = await import("./dil-pl.js")); } catch { /* English stands in */ }
}

export function dil() {
  let d = globalThis.window?.tlabI18n?.getLang?.();
  if (!d) {
    try { d = localStorage.getItem("tariklab.language"); } catch { d = "tr"; }
  }
  return d === "en" || d === "pl" ? d : "tr";
}

const UNLU = "aeıioöuü", SERT = "fstkçşhp";
const son = (a) => [...a.toLocaleLowerCase("tr")].reverse().find((c) => UNLU.includes(c)) || "e";
/** Turkish case endings for a proper name: Rıza'ya, Ferit'ten, Can'ın. */
export function ekle(ad, ek) {
  const v = son(ad), h = ad.toLocaleLowerCase("tr").at(-1);
  const acik = UNLU.includes(h), kalin = "aıou".includes(v);
  const a = kalin ? "a" : "e", i = { a: "ı", ı: "ı", e: "i", i: "i", o: "u", u: "u", ö: "ü", ü: "ü" }[v];
  const d = SERT.includes(h) ? "t" : "d";
  return `${ad}’${{ e: `${acik ? "y" : ""}${a}`, i: `${acik ? "y" : ""}${i}`, in: `${acik ? "n" : ""}${i}n`, de: d + a, den: `${d + a}n`, le: `${acik ? "y" : ""}l${a}` }[ek]}`;
}

/** The texts are typed with straight quotes; the page shows proper ones. */
const tirnak = (t, l) => t.replace(/"([^"]*)"/g, l === "pl" ? "„$1”" : "“$1”").replace(/(\p{L})'(?=\p{L}|\s|$)/gu, "$1’").replace(/(^|\s)'/g, "$1‘").replace(/'/g, "’");

/** Picks the language of a pair and fills in the names of this life. */
export function yaz(cift, s, who) {
  if (!cift) return "";
  const l = dil();
  let t = l === "tr" ? cift[0] : cift[1];
  if (l === "pl") t = PL[t] ?? t;
  t = tirnak(t, l);
  if (!t.includes("{")) return t;
  const kisi = HAYATLAR.find((h) => h.id === s?.hayat)?.kisi || {};
  return t.replace(/\{(kin|friend|young|who)(?::(\w+))?\}/g, (m, k, ek) => {
    const ad = kisi[k === "who" ? who : k]?.ad;
    if (!ad) return m;
    return ek && l === "tr" ? ekle(ad, ek) : ad;
  });
}

const A = {
  ustyazi: ["18+ · Tek kişilik bir hayat", "18+ · A life for one"],
  slogan: ["Yüz günün var. Üç işin. Bir de kapıyı çalanlar.", "You have a hundred days, three things to do, and a door that keeps being knocked on."],
  yeni: ["Yeni yüz gün", "A new hundred days"],
  devam: ["Devam et", "Continue"],
  bak: ["Bak", "Look"],
  sil: ["Sil", "Delete"],
  silSor: ["Bu kayıt silinsin mi?", "Delete this save?"],
  silEvet: ["Evet, sil", "Yes, delete"],
  silHata: ["Kayıt silinemedi. Kayıt yerinde duruyor; yeniden deneyebilirsin.", "Could not delete the save. It is still there; you can try again."],
  vazgec: ["Vazgeç", "Cancel"],
  bos: ["Boş", "Empty"],
  kayit: ["Kayıt", "Save"],
  kayitlar: ["Kayıtlar", "Saves"],
  okunmaz: ["Okunamayan kayıt. Dokunulmadı.", "This save cannot be read. It has not been touched."],
  uzerine: ["Bu kaydın üzerine yazılır", "This save will be overwritten"],
  gunSay: ["{n}. gün", "Day {n}"],
  kaldi: ["{n} gün kaldı", "{n} days left"],
  nasil: ["Nasıl oynanır", "How to play"],
  nasilL: [
    ["İlk akşam üç iş seçersin. Her iş üç adım. Amacın bu listeyi bitirmek.", "On the first evening you choose three things to do. Each takes three steps. Your aim is to finish the list."],
    ["Her hafta kapı bir kere çalar: karar verirsin. Sonra bir gün senindir: işlerin, yakınların, bedenin, para ya da gece.", "Every week there is one knock at the door, and you decide. Then one day is yours: your list, your people, your body, money or the night."],
    ["Verdiğin sözün günü vardır. Tutmazsan küserler ve bunu hatırlarlar.", "A promise has a date. Break it and they stop talking to you, and they remember."],
    ["Yaptıkların deftere yazılır. Terazi seni Cennet'e, Araf'a ya da Cehennem'e götürür.", "What you do goes into a book. The scale takes you to Heaven, to Limbo or to Hell."],
    ["Sonunda ölüm var. Oyun onun önünde ne yaptığınla ilgili.", "Death comes at the end. The game is about what you do before it."],
  ],
  sessiz: ["Ses ve titreşim yok. Kayıtlar yalnız bu cihazda durur.", "No sound and no vibration. Saves stay on this device."],
  eskiler: ["Çok eski sürümden {n} kayıt bu cihazda duruyor. Silinmedi; bu oyun onları açmaz.", "{n} saves of a much older edition are still on this device. They were not deleted; this game does not open them."],
  sonGoruldu: ["Gördüğün sonlar", "Endings you have seen"],
  yasAd: ["Önce bir şey", "One thing first"],
  yasM: ["Bu oyun yetişkinler için. Hastalık ve ölüm, cinsellik, küfür, içki, yasa dışı işler ve ev içi şiddetin izleri var. Sevişme kapıda biter; doz ve yöntem anlatılmaz. Hikâyedeki herkes kurgu, yetişkin olaylarda yer alan herkes yetişkindir.", "This game is for adults. It holds illness and death, sex, strong language, drink, crime and traces of violence at home. Love scenes end at the door; no doses or methods are described. Everybody is fictional, and everybody in adult situations is an adult."],
  yasD: ["Şu günlerde bu konular sana ağır geliyorsa başka bir akşam oyna.", "If these subjects weigh on you just now, play it some other evening."],
  yasE: ["18 yaşımı doldurdum", "I am 18 or over"],
  yasH: ["Geri dön", "Go back"],
  kim: ["Kimsin?", "Who are you?"],
  kimAlt: ["Üç hayat, dokuz yakın. Olayları ve işleri de farklı.", "Three lives, nine people. Their events and their tasks differ too."],
  basla: ["Hekimin kapısını çal", "Knock on the doctor's door"],
  geri: ["Geri", "Back"],
  hafta: ["{n}. hafta", "Week {n}"],
  liste: ["Son işler", "Last things"],
  listeAd: ["Listeyi yaz", "Write the list"],
  listeM: ["Gece. Mutfak masası, bir kalem. Yüz güne kaç iş sığar? Üç, dedin. Üçü sığar.", "Night. The kitchen table and a pen. How much fits into a hundred days? Three things, you said. Three will fit."],
  listeEski: ["Yarım kalan bir yüz günün ortasındasın. Listeni şimdi yazıyorsun; bugüne kadar biriktirdiğin emek ilk adımlardan sayıldı.", "You are in the middle of a hundred days begun earlier. You write the list now; the work you had put in counts towards its first steps."],
  sec3: ["{n} tane daha seç", "Choose {n} more"],
  listeTamam: ["Kalemi bırak", "Put down the pen"],
  gunAd: ["Bir gün senin", "One day is yours"],
  gunM: ["Beş günün dördü geçip gidiyor. Birini tutabilirsin.", "Four of the five days slip by. One you can hold on to."],
  gunSon: ["Son günün.", "Your last day."],
  soz: ["Söz", "Promise"],
  sozKalan: ["{n} hafta kaldı", "{n} weeks left"],
  sozBugun: ["bu hafta son", "last chance this week"],
  yakinlar: ["Yakınların", "Your people"],
  ben: ["Kendin", "Yourself"],
  dinlen: ["Dinlen", "Rest"],
  dinlenA: ["Beden toparlanır", "The body recovers"],
  calis: ["Çalış", "Work"],
  calisA: ["Para gelir, güç gider", "Money comes, strength goes"],
  gece: ["Geceye çık", "Go out at night"],
  geceA: ["Huzur gelir, para gider", "Calm comes, money goes"],
  bitti: ["bitti", "done"],
  adim: ["{n}/3", "{n}/3"],
  kus: ["küs", "not speaking to you"],
  kusA: ["Gönlünü al", "Make up"],
  bilmiyor: ["haberi yok", "does not know"],
  bag: [["çok yakın", "very close"], ["yakın", "close"], ["mesafeli", "distant"], ["uzak", "far away"]],
  baskaGun: ["Başka bir şey yap", "Do something else"],
  olcu: { b: ["Beden", "Body"], p: ["Para", "Money"], h: ["Huzur", "Calm"] },
  deftere: ["deftere geçer", "goes into the book"],
  sozTag: ["söz verirsin", "you give your word"],
  donusYok: ["dönüşü yok", "no way back"],
  sansTag: ["%{n} ihtimal", "{n}% chance"],
  sansI: ["tutarsa", "if it works"],
  sansK: ["tutmazsa", "if not"],
  donerTag: ["sonra döner", "will come back"],
  gucYok: ["Bedenin buna yetmiyor", "Your body is not up to it"],
  paraYok: ["Paran yetmiyor", "You cannot afford it"],
  surdur: ["Devam", "Go on"],
  haftaBit: ["Haftayı kapat", "Close the week"],
  haftaOzet: ["Geçen günler", "The days gone by"],
  tuttuS: ["Sözünü tuttun.", "You kept your word."],
  isAdim: ["{ad}: {n}/3", "{ad}: {n}/3"],
  isBitti: ["Listeden çizildi: {ad}", "Crossed off the list: {ad}"],
  satir: {
    borc: ["Hesap ekside. Gece daha zor uyudun.", "Your account is in the red. You slept worse for it."],
    ugradi: ["{who} çağırmadan uğradı, bir şey getirdi, bir şey sormadı.", "{who} dropped by uninvited, brought something and asked nothing."],
    sustu: ["{who} bu hafta aramadı. Sen de aramadın.", "{who} did not call this week. Nor did you."],
    bozuldu: ["{who:e} verdiğin sözün günü geçti: {ad}.", "The day you had promised {who} has passed: {ad}."],
  },
  defter: ["Defter", "The book"],
  defterBos: ["Henüz boş. İlk satırı sen yazdıracaksın.", "Still empty. The first line will be yours."],
  terazi: ["Terazi", "The scale"],
  teraziD: [["aşağı çekiyor", "pulling down"], ["aşağı kayıyor", "slipping down"], ["ortada", "in the middle"], ["yukarı kayıyor", "rising"], ["yukarı çekiyor", "pulling up"]],
  gunluk: ["Günlük", "Diary"],
  durum: ["Durum", "Where you stand"],
  kapat: ["Kapat", "Close"],
  menu: ["Kayıtlara dön", "Back to saves"],
  kaydedildi: ["{n}. güne kadar kaydedildi.", "Saved up to day {n}."],
  kayitHata: ["Kayıt başarısız. İlerlemen yalnız bu açık sayfada; ayrılmadan tekrar kaydet.", "Saving failed. Your progress is only on this open page; save again before you leave."],
  tekrarKaydet: ["Tekrar kaydet", "Save again"],
  okuma: ["Vakur okuyor", "Vakur reads"],
  okuGonder: ["Vakur'u uğurla", "See Vakur to the door"],
  merdivenM: ["Sonra bir fener ışığı. Vakur basamaklarda bekliyor. \"Arkamdan gel,\" diyor. \"Bakma, geç.\"", "Then the light of a lantern. Vakur is waiting on the steps. \"Follow me,\" he says. \"Don't look. Keep walking.\""],
  kapiAc: ["Merdivene çık", "Step onto the stairs"],
  yerAd: { cennet: ["Cennet", "Heaven"], araf: ["Araf", "Limbo"], cehennem: ["Cehennem", "Hell"] },
  geride: ["Geride kalanlar", "Those left behind"],
  isler: ["Liste", "The list"],
  agir: ["Defterin en ağır satırları", "The heaviest lines in the book"],
  yuzGun: ["Yüz günün", "Your hundred days"],
  tekrar: ["Bir yüz gün daha", "Another hundred days"],
  eskiSon: ["Eski sürümde biten bir yüz gün", "A hundred days finished in the earlier edition"],
  eskiGelen: ["Bu yüz gün eski sürümde başladı. Kaldığın gün, yakınların, paran ve bedenin aynen taşındı. Para artık 2026 değeriyle görünüyor. Eski kaydın kendisi de içinde saklı.", "These hundred days began in the earlier edition. The day, your people, your money and your body have been carried over. Money is now shown at 2026 values. The old save itself is kept inside."],
  tuttuD: ["{who:e} verdiğin sözü tuttun: {ad}.", "You kept your promise to {who}: {ad}."],
  bozduD: ["{who:e} verdiğin sözü tutmadın: {ad}.", "You broke your promise to {who}: {ad}."],
  kaldiD: ["{who:e} verdiğin sözün vakti yetmedi: {ad}.", "There was no time left for your promise to {who}: {ad}."],
  gizliD: ["{who} öleceğini senden duymadı.", "{who} did not hear from you that you were dying."],
  hareket: ["Hareket", "Motion"],
  hareketAc: ["açık", "on"],
  hareketKapa: ["kapalı", "off"],
  gordun: ["{n}/9 son", "{n}/9 endings"],
};
/** A text of the interface: u("kaldi", { n: 5 }) */
export function u(ad, deger) {
  const c = ad.split(".").reduce((o, k) => o?.[k], A);
  return doldur(c, deger);
}
export function doldur(c, deger) {
  if (!Array.isArray(c)) return "";
  const l = dil();
  let t = l === "tr" ? c[0] : l === "pl" ? (PL_ARAYUZ[c[1]] ?? c[1]) : c[1];
  t = tirnak(t, l);
  if (deger) t = t.replace(/\{(n|ad)\}/g, (m, k) => deger[k] ?? m);
  return t;
}
export const ARAYUZ = A;
/** One unit is 5,000 lira. */
export function lira(v, isaret) {
  const n = Math.abs(v * 5), t = (Number.isInteger(n) ? String(n) : n.toFixed(1)).replace(".", dil() === "en" ? "." : ",");
  const i = isaret ? (v > 0 ? "+" : "−") : v < 0 ? "−" : "";
  return { tr: `${i}${t} bin ₺`, en: `${i}₺${t}k`, pl: `${i}${t} tys. ₺` }[dil()];
}
