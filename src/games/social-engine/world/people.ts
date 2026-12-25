import type { Job, Look } from "../core/types.ts";
import { hm } from "../core/time.ts";

// The thirty residents of the İskele Meydanı slice. Everyone is an adult and fictional.
// look = [skin, hair, style, top, bottom, build, extra]; extra bits: 1 moustache, 2 beard,
// 4 glasses, 8 apron, 16 bag, 32 hi-vis vest, 64 cardigan, 128 peaked cap, 256 guitar, 512 long skirt.
export type PersonDef = {
  id: string;
  name: string;
  title: string;
  age: number;
  home: string;
  look: Look;
  wake: number;
  bed: number;
  social: number;
  hobbies: string[];
  job: Job | null;
};

const ALL = 127,
  WEEK = 31,
  SIX = 63,
  /** Tuesday only: market day in Selvili. */
  TUE = 2;
const L = (a: number[]): Look => ({ skin: a[0], hair: a[1], style: a[2], top: a[3], bottom: a[4], build: a[5], extra: a[6] });
const vendor = (label: string, spot: string, s: number, e: number, days = ALL, sells?: string[], alt?: [number, number]): Job => ({
  kind: "vendor", label, spot, start: s, end: e, days, sells, alt,
});
const hiddenJob = (label: string, door: [number, number], place: string, s: number, e: number, days = SIX): Job => ({
  kind: "hidden", label, door, place, start: s, end: e, days,
});
const commute = (label: string, ferry: number, end: number): Job => ({ kind: "commute", label, start: ferry, end, days: WEEK });

function P(
  id: string, name: string, title: string, age: number, home: string, look: number[],
  wake: number, bed: number, social: number, hobbies: string, job: Job | null,
): PersonDef {
  return { id, name, title, age, home, look: L(look), wake, bed, social, hobbies: hobbies.split(" "), job };
}

/** The women of Daramcık, for their portraits and their voices. */
export const WOMEN: ReadonlySet<string> = new Set("hatice songul gulay selin aylin meltem elif nazli muzeyyen sukran cansu derya yildiz gulsum zeliha feride deniz naile sehrazat merve".split(" ").concat("Gülten Hanım|Aysun ile Kerem|Nermin|Mualla Hanım|Rana|Handan|Çiçekçi Dilek|Diş Teknisyeni Berna".split("|")));

/** The people of the RPG's stories. They live only in Social Engine: the neighbourhood pack other games share keeps the 43 neighbours. */
export const STORY_CAST = ["nuri", "kaan", "deniz", "cemo", "hasan", "sedat"];
/** Twelve who have read themselves somewhere (world/edebiyat.ts, owner's design of December 2026). They are neighbours like everybody else, in this game and,
 *  through the shared pack (scripts/daramcik-lines-build.mjs), in the owner's other two that tell the same life; only what they ask for and what becomes of it is
 *  told here alone. In a new life they come one after the other in the first weeks. */
export const EDEBIYAT = ["kihano", "sadik", "bodrumlu", "naile", "sehrazat", "rasit", "sahin", "vedat", "pertan", "celasun", "merve", "celil"];
/** What somebody without a post is, in a word: for a list, and for whoever is told who they are (the shared pack reads it too). */
export const NE: Record<string, string> = { kihano: "emekli kütüphaneci", bodrumlu: "erken emekli memur", rasit: "okulu bırakmış hukukçu", celil: "ithalatçı" };
/** What somebody does, or is, in a word. */
export const isi = (n: { id: string; job?: { label: string } | null; gen?: number }): string => n.job?.label ?? (n.gen ? undefined : NE[n.id]) ?? "mahalleli";

export const PEOPLE: PersonDef[] = [
  P("riza", "Rıza Demirkol", "Rıza Usta", 58, "cay", [2, 5, 0, 12, 1, 2, 9], hm(6), hm(22, 30), 0.9, "bench stroll home fish",
    vendor("çaycı", "w.cay", hm(7), hm(16), ALL, ["cay", "tost", "salep"])),
  P("tuncay", "Tuncay Demirkol", "Tuncay", 24, "cay", [2, 0, 0, 3, 0, 0, 8], hm(9), hm(0, 30), 0.8, "stroll bench watch meet",
    vendor("çaycı", "w.cay", hm(15), hm(23, 30), ALL, ["cay", "tost", "salep"])),
  P("hatice", "Hatice Yalın", "Hatice Abla", 52, "bakkal", [1, 1, 3, 6, 5, 1, 8], hm(6, 15), hm(22, 30), 0.8, "tea bench stroll home cats",
    vendor("bakkal", "w.bakkal", hm(7, 30), hm(15, 30), ALL, ["su", "sandvic", "meyve"])),
  P("emre", "Emre Yalın", "Emre", 19, "bakkal", [1, 1, 5, 9, 0, 0, 8], hm(9, 30), hm(0, 45), 0.7, "watch meet stroll tea",
    vendor("bakkal çırağı", "w.bakkal", hm(15), hm(23), ALL, ["su", "sandvic", "meyve"])),
  P("zeki", "Zeki Aksoylu", "Zeki Usta", 47, "lokanta", [3, 0, 4, 13, 1, 2, 9], hm(8), hm(23, 30), 0.6, "tea bench home stroll",
    vendor("aşçı", "w.lokanta", hm(10, 30), hm(22), ALL, ["yemek", "corba"])),
  P("songul", "Songül Aksoylu", "Songül", 33, "lokanta", [2, 1, 8, 13, 0, 0, 8], hm(8, 30), hm(23, 15), 0.8, "bench stroll shop tea cats",
    { kind: "waiter", label: "garson", start: hm(11), end: hm(19), days: ALL, place: "lokanta" }),
  P("ferhat", "Ferhat Güneri", "Ferhat", 27, "lokanta", [3, 0, 0, 13, 0, 0, 8], hm(10), hm(0, 30), 0.7, "watch stroll meet fish",
    { kind: "waiter", label: "garson", start: hm(15), end: hm(22, 30), days: ALL, place: "lokanta" }),
  P("sami", "Sami Karayel", "Kaptan Sami", 61, "poyraz", [3, 5, 7, 2, 1, 2, 11], hm(5, 45), hm(22), 0.7, "tea fish bench home",
    vendor("balıkçı", "w.balik", hm(8), hm(18, 30), ALL, ["balik"])),
  P("tolga", "Tolga Erbil", "Tolga", 19, "eczane", [1, 2, 5, 10, 0, 0, 8], hm(9), hm(0, 15), 0.7, "watch halisaha meet stroll bench",
    vendor("balıkçı çırağı", "w.balik2", hm(13), hm(18, 30), WEEK)),
  P("ilyas", "İlyas Bozat", "İlyas", 38, "sahaf", [2, 0, 7, 11, 1, 1, 9], hm(5, 30), hm(21, 45), 0.9, "tea bench home stroll",
    vendor("simitçi", "w.simit", hm(6, 30), hm(11), ALL, ["simit", "kestane"], [hm(15, 30), hm(19, 30)])),
  P("nurettin", "Nurettin Sarper", "Nurettin Bey", 66, "sahaf", [1, 6, 1, 5, 1, 0, 70], hm(7, 30), hm(23), 0.6, "tea bench home stroll",
    vendor("sahaf", "w.sahaf", hm(10), hm(19), SIX)),
  P("gulay", "Gülay Tanrıöver", "Gülay", 41, "fener", [2, 1, 8, 1, 0, 1, 128], hm(5, 45), hm(22, 15), 0.7, "tea shop bench home cats",
    vendor("iskele görevlisi", "w.iskele", hm(6, 45), hm(15), ALL)),
  P("mahmut", "Mahmut Çakır", "Mahmut", 45, "bakkal", [3, 0, 0, 8, 1, 1, 33], hm(5, 15), hm(21, 30), 0.6, "tea bench fish home",
    { kind: "route", label: "temizlik işçisi", start: hm(6), end: hm(12, 30), days: SIX, route: "sweep" }),
  P("cemal", "Cemal Uzunoğlu", "Bekçi Cemal", 50, "eczane", [2, 0, 0, 1, 0, 2, 129], hm(14), hm(7), 0.5, "tea bench stroll home",
    { kind: "route", label: "bekçi", start: hm(22), end: hm(6), days: ALL, route: "patrol" }),
  P("selin", "Selin Derman", "Selin Hanım", 36, "fener", [1, 3, 2, 0, 0, 0, 4], hm(7, 15), hm(23, 30), 0.6, "tea stroll bench shop cats",
    hiddenJob("eczacı", [8, 11], "eczane", hm(9), hm(19))),
  P("arif", "Arif Dikmen", "Arif Usta", 63, "fener", [1, 5, 1, 5, 1, 1, 69], hm(7), hm(22, 45), 0.7, "tea bench stroll home",
    hiddenJob("terzi", [40, 9], "fener", hm(9, 30), hm(18, 30))),
  P("hikmet", "Hikmet Tuzcu", "Hikmet Usta", 55, "poyraz", [2, 0, 4, 4, 1, 2, 9], hm(7, 30), hm(23), 0.7, "tea bench fish home",
    hiddenJob("turşucu", [8, 22], "poyraz", hm(10), hm(20), ALL)),
  P("ozan", "Ozan Kıvılcım", "Ozan", 26, "marti", [2, 1, 2, 7, 0, 0, 258], hm(10, 30), hm(1, 30), 0.9, "tea meet stroll bench cats",
    { kind: "busk", label: "sokak müzisyeni", start: hm(17), end: hm(21, 30), days: ALL, spot: "w.busk" }),
  P("aylin", "Aylin Serter", "Aylin", 31, "marti", [1, 2, 2, 4, 0, 0, 16], hm(6, 45), hm(23, 30), 0.7, "tea stroll bench watch shop",
    commute("mimar", hm(8, 15), hm(18))),
  P("burak", "Burak Öngören", "Burak", 29, "marti", [2, 1, 0, 9, 0, 1, 20], hm(7), hm(0, 15), 0.6, "halisaha watch tea stroll meet",
    commute("yazılımcı", hm(8, 15), hm(18))),
  P("meltem", "Meltem Aras", "Meltem Hoca", 44, "sahaf", [1, 3, 3, 6, 5, 0, 20], hm(6), hm(22, 30), 0.8, "tea bench shop stroll cats",
    commute("öğretmen", hm(7, 30), hm(15, 30))),
  P("okan", "Okan Bilgiç", "Okan Bey", 38, "sahaf", [2, 0, 1, 1, 1, 1, 16], hm(6, 50), hm(23, 15), 0.5, "tea halisaha bench watch home",
    commute("bankacı", hm(8, 15), hm(18))),
  P("elif", "Elif Sayar", "Elif", 22, "marti", [1, 1, 8, 10, 0, 0, 16], hm(7, 40), hm(0, 30), 0.9, "watch meet tea stroll cats",
    commute("öğrenci", hm(9), hm(17))),
  P("nazli", "Nazlı Ekinci", "Nazlı", 34, "marti", [2, 2, 3, 3, 0, 0, 16], hm(7, 30), hm(23, 30), 0.7, "cats tea bench stroll shop",
    commute("veteriner", hm(9), hm(18, 30))),
  P("yusuf", "Yusuf Dalgıç", "Yusuf Reis", 48, "fener", [4, 0, 7, 2, 1, 1, 3], hm(7), hm(22, 30), 0.8, "tea fish bench home",
    vendor("kayıkçı", "w.kayik", hm(9), hm(17, 30), ALL)),
  P("muzeyyen", "Müzeyyen Baysal", "Müzeyyen Teyze", 71, "bakkal", [1, 6, 6, 6, 5, 1, 576], hm(6, 30), hm(21, 45), 0.9, "cats bench shop tea home",
    null),
  P("halil", "Halil İnan", "Halil Amca", 74, "sahaf", [2, 6, 7, 5, 1, 1, 65], hm(5, 45), hm(21, 30), 0.8, "fish tea fish bench home",
    null),
  P("ismet", "İsmet Varol", "İsmet Bey", 68, "fener", [1, 5, 4, 1, 1, 2, 69], hm(7), hm(22, 30), 0.9, "tea tea bench stroll home",
    null),
  P("sukran", "Şükran Polater", "Şükran Hanım", 64, "marti", [2, 3, 3, 7, 5, 1, 580], hm(6, 45), hm(22), 0.8, "shop bench tea stroll cats home",
    null),
  P("cansu", "Cansu Mirza", "Cansu", 27, "marti", [1, 3, 5, 12, 0, 0, 20], hm(9), hm(1), 0.6, "tea home tea stroll watch cats",
    null),
  // Değirmenaltı, across the canal
  P("kenan", "Kenan Aydoğmuş", "Komiser Kenan", 46, "ruzgar", [2, 0, 0, 1, 0, 2, 129], hm(6, 30), hm(23), 0.5, "tea bench stroll home",
    { kind: "route", label: "polis memuru", start: hm(8), end: hm(16), days: ALL, route: "devriye" }),
  P("derya", "Derya Koçak", "Memur Derya", 29, "tepe", [1, 1, 3, 1, 0, 0, 128], hm(11), hm(2), 0.6, "tea stroll bench watch",
    { kind: "route", label: "polis memuru", start: hm(15, 30), end: hm(23, 30), days: ALL, route: "devriye" }),
  P("cemil", "Cemil Atabey", "Berber Cemil", 55, "berber", [2, 5, 4, 0, 1, 1, 1], hm(7), hm(22, 30), 0.9, "tea bench stroll home",
    hiddenJob("berber", [63, 9], "berber", hm(9), hm(19, 30))),
  P("yildiz", "Yıldız Sönmezer", "Yıldız Hanım", 49, "kahve", [1, 2, 2, 4, 5, 0, 512], hm(12), hm(3), 0.8, "tea stroll bench shop cats",
    hiddenJob("assolist", [54, 9], "pavyon", hm(20, 30), hm(2, 30), ALL)),
  // Selvili, past the mosque
  P("kadir", "Kadir Bozkurt", "Fırıncı Kadir", 52, "firin", [2, 5, 0, 0, 1, 2, 9], hm(4), hm(21), 0.6, "tea bench home stroll",
    vendor("fırıncı", "w.firin", hm(5, 30), hm(13, 30), ALL, ["pogaca", "corek"])),
  P("gulsum", "Gülsüm Kocabaş", "Gülsüm Abla", 61, "lale", [2, 6, 6, 10, 5, 1, 520], hm(6, 30), hm(22, 30), 0.9, "pazar tea bench cats home",
    hiddenJob("natır", [90, 9], "hamam", hm(8), hm(21), ALL)),
  P("necdet", "Necdet Yalçın", "Muhtar Necdet", 63, "selvi", [1, 6, 1, 9, 1, 1, 69], hm(6, 45), hm(22, 30), 0.8, "tea bench stroll home",
    hiddenJob("muhtar", [98, 9], "muhtar", hm(9), hm(17), WEEK)),
  P("bayram", "Bayram Erdem", "Pazarcı Bayram", 44, "cinar", [3, 0, 0, 5, 1, 2, 17], hm(5, 30), hm(22), 0.8, "tea halisaha bench home",
    vendor("pazarcı", "w.pazar1", hm(7, 30), hm(18), TUE, ["pmeyve"])),
  P("zeliha", "Zeliha Tunç", "Zeliha Abla", 50, "lale", [2, 1, 6, 7, 5, 1, 520], hm(5, 45), hm(22), 0.9, "tea pazar bench home cats",
    vendor("gözlemeci", "w.pazar2", hm(8), hm(17, 30), TUE, ["gozleme", "ayran"])),
  P("kamil", "Kâmil Sezer", "Kâmil", 35, "selvi", [3, 1, 0, 2, 0, 1, 1], hm(6), hm(23, 30), 0.7, "halisaha tea stroll watch",
    vendor("pazarcı", "w.pazar3", hm(7, 30), hm(18), TUE, ["pmeyve"])),
  P("erkan", "Erkan Polat", "Erkan", 38, "cinar", [2, 0, 0, 7, 0, 1, 0], hm(9), hm(1), 0.8, "halisaha tea stroll bench",
    vendor("halı saha işletmecisi", "w.saha", hm(17), hm(23, 30), ALL, ["cay", "su"])),
  P("feride", "Feride Akın", "Feride Teyze", 71, "lale", [1, 6, 6, 6, 5, 0, 580], hm(6, 15), hm(21, 30), 0.9, "pazar cats bench tea home",
    null),
  P("baris", "Barış Kaya", "Kurye Barış", 23, "cinar", [2, 0, 5, 3, 0, 0, 16], hm(8), hm(0, 30), 0.7, "halisaha watch stroll tea",
    { kind: "route", label: "kurye", start: hm(10), end: hm(19), days: SIX, route: "kurye" }),
  // ADDICTED's people, moved into Daramcık (owner's decision, December 2026), and one of Daramcık's own
  P("nuri", "Nuri Yalın", "Nuri Amca", 69, "bakkal", [1, 6, 1, 5, 1, 1, 73], hm(6), hm(22), 0.9, "tea bench home stroll",
    null),
  P("kaan", "Kaan Erdil", "Kaan", 27, "ruzgar", [2, 0, 5, 9, 0, 0, 16], hm(11), hm(1, 45), 0.9, "meet watch stroll halisaha",
    { kind: "route", label: "motokurye", start: hm(12), end: hm(19), days: SIX, route: "kurye" }),
  P("deniz", "Deniz Alkan", "Deniz", 30, "marti", [1, 3, 2, 4, 0, 0, 16], hm(7, 15), hm(0, 15), 0.8, "tea stroll bench watch cats",
    commute("illüstratör", hm(8, 15), hm(18))),
  P("cemo", "Cem Toprak", "Cemo", 31, "tepe", [3, 0, 0, 3, 0, 1, 0], hm(13), hm(2, 30), 0.6, "meet stroll watch bench",
    null),
  P("hasan", "Hasan Gürel", "Hasan Abi", 57, "selvi", [2, 5, 4, 8, 1, 1, 9], hm(6, 30), hm(22, 30), 0.8, "tea bench stroll home",
    hiddenJob("nalbur", [70, 9], "nalbur", hm(9), hm(18))),
  P("sedat", "Sedat Karaca", "Sedat Reis", 63, "kahve", [2, 5, 7, 1, 1, 2, 1], hm(8), hm(23, 30), 0.7, "tea tea bench home",
    null),
  // twelve neighbours out of books printed before 1929, with names, faces and trades of their own
  P("kihano", "Ali Kihano", "Kihano Bey", 52, "sahaf", [1, 5, 7, 6, 1, 0, 67], hm(7), hm(23, 30), 0.8, "bench stroll tea home",
    null),
  P("sadik", "Sadık Göbekli", "Sadık", 48, "poyraz", [2, 1, 4, 3, 1, 2, 9], hm(7, 30), hm(23, 45), 0.9, "tea bench stroll home",
    vendor("köfteci", "w.kofte", hm(11, 30), hm(14, 30), SIX, ["kofte", "ayran"], [hm(17, 30), hm(21, 30)])),
  P("bodrumlu", "Bodrumlu", "Bodrumlu", 40, "marti", [0, 1, 4, 8, 0, 1, 66], hm(10), hm(1, 30), 0.3, "home bench home stroll",
    null),
  P("naile", "Naile Dere", "Naile Hanım", 58, "firin", [1, 5, 6, 10, 5, 1, 584], hm(6, 15), hm(22, 15), 0.9, "tea bench pazar home",
    hiddenJob("ev yardımcısı", [40, 9], "fener", hm(8, 30), hm(12, 30))),
  P("sehrazat", "Şehrazat Anlatır", "Şehrazat", 26, "lale", [2, 0, 8, 12, 5, 0, 512], hm(11), hm(3), 0.7, "tea bench stroll cats",
    hiddenJob("radyocu", [8, 9], "kose", hm(22, 30), hm(1, 30), ALL)),
  P("rasit", "Raşit Kolçak", "Raşit", 23, "kahve", [0, 1, 7, 9, 0, 0, 18], hm(10, 30), hm(2, 30), 0.4, "stroll bench home stroll",
    null),
  P("sahin", "Şahin Hazar", "Şahin Bey", 42, "ruzgar", [1, 0, 1, 5, 1, 0, 0], hm(8), hm(1), 0.5, "stroll bench tea watch",
    hiddenJob("hasar uzmanı", [8, 9], "kose", hm(9, 30), hm(13), WEEK)),
  P("vedat", "Vedat Ongun", "Dr. Vedat", 44, "ruzgar", [2, 1, 0, 1, 1, 1, 17], hm(7), hm(23), 0.8, "tea bench stroll home",
    hiddenJob("aile hekimi", [8, 9], "kose", hm(8, 30), hm(17), WEEK)),
  P("pertan", "Pertan Porsuk", "Amir Pertan", 35, "berber", [1, 4, 0, 6, 1, 2, 0], hm(8, 30), hm(0, 15), 0.8, "tea bench tea home",
    hiddenJob("sorgu amiri", [55, 19], "karakol", hm(10), hm(18, 30))),
  P("celasun", "Celâsun Soral", "Celâsun", 22, "cinar", [1, 0, 5, 5, 2, 0, 16], hm(6, 45), hm(23, 15), 0.5, "bench stroll home watch",
    hiddenJob("özel öğretmen", [40, 9], "fener", hm(15, 30), hm(18, 30), WEEK)),
  P("merve", "Merve Tilmen", "Merve Hanım", 41, "fener", [0, 0, 2, 11, 3, 0, 512], hm(8), hm(0, 30), 0.7, "tea stroll bench shop",
    hiddenJob("halkla ilişkiler", [8, 9], "kose", hm(10), hm(12, 45), WEEK)),
  P("celil", "Celil Yeşilışık", "Celil Bey", 32, "tepe", [2, 2, 1, 13, 3, 0, 0], hm(10), hm(1, 30), 0.7, "bench stroll home watch",
    null),
];

export const CATS: [string, string, number][] = [
  ["tekir", "Tekir", 0], ["duman", "Duman", 1], ["sarman", "Sarman", 2], ["zeytin", "Zeytin", 3], ["pamuk", "Pamuk", 4], ["komur", "Kömür", 5],
];

/** Goods a vendor can sell to the player: label, price, hunger change, energy change. */
/** `warm`: how much a hot plate or glass takes off the chill. `cold`: sold only in the heating season. */
export const ITEMS: Record<string, { label: string; price: number; hunger: number; energy: number; done: string; warm?: number; cold?: boolean }> = {
  // İstanbul, spring 2017: a glass of tea in a tea garden ₺1,50, a street simit ₺1,25
  cay: { label: "Bir çay", price: 1.5, hunger: -2, energy: 8, done: "tea", warm: 22 },
  salep: { label: "Tarçınlı salep", price: 5, hunger: -10, energy: 5, done: "tea", warm: 45, cold: true },
  tost: { label: "Kaşarlı tost", price: 5, hunger: -34, energy: 2, done: "ate", warm: 8 },
  simit: { label: "Simit", price: 1.25, hunger: -22, energy: 1, done: "ate" },
  su: { label: "Su", price: 1, hunger: -1, energy: 3, done: "shop" },
  sandvic: { label: "Peynirli sandviç", price: 4.5, hunger: -32, energy: 2, done: "ate" },
  meyve: { label: "Mevsim meyvesi", price: 3, hunger: -14, energy: 4, done: "shop" },
  yemek: { label: "Günün yemeği", price: 14, hunger: -70, energy: 6, done: "ate", warm: 30 },
  corba: { label: "Mercimek çorbası", price: 6, hunger: -38, energy: 4, done: "ate", warm: 50 },
  balik: { label: "Balık ekmek", price: 8, hunger: -52, energy: 4, done: "ate", warm: 15 },
  // Selvili: the bakery, the Tuesday market and the pitch-side tea
  // in the cold months the simit seller sets a brazier on his cart: chestnuts roasted in a paper cone
  kestane: { label: "Közde kestane (külah)", price: 7.5, hunger: -14, energy: 2, done: "ate", warm: 25, cold: true },
  pogaca: { label: "Peynirli poğaça", price: 1.5, hunger: -20, energy: 2, done: "ate", warm: 6 },
  corek: { label: "Tahinli çörek", price: 2.5, hunger: -26, energy: 3, done: "ate" },
  gozleme: { label: "Pazar gözlemesi", price: 5, hunger: -40, energy: 3, done: "ate", warm: 20 },
  ayran: { label: "Ayran", price: 1.5, hunger: -4, energy: 3, done: "shop" },
  pmeyve: { label: "Bir torba mevsim meyvesi", price: 4, hunger: -18, energy: 5, done: "shop" },
  // out of Sadık's cart: a proverb comes with it
  kofte: { label: "Ekmek arası köfte", price: 9, hunger: -56, energy: 5, done: "ate", warm: 18 },
};

/** Monthly rent for the ground-floor flat in Martı Apartmanı (2017), paid to the landlady on the 1st. */
export const RENT = 1100;

/** Who the player was before arriving. `stats` are starting values; unlisted ones start at their defaults. */
export type Origin = { id: string; label: string; text: string; money: number; stats: Partial<Record<string, number>> };
export const ORIGINS: Origin[] = [
  { id: "tasra", label: "Taşradan yeni gelen", text: "Memleketten otobüsle geldin; cebinde harçlık, aklında büyük şehir.", money: 850, stats: { moral: 62, guc: 52 } },
  { id: "asker", label: "Askerden yeni dönen", text: "Tezkereyi aldın, döner dönmez iş aramaya çıktın.", money: 600, stats: { guc: 66, saglik: 86, nufuz: 4, moral: 55 } },
  { id: "ogrenci", label: "Üniversiteyi bırakan", text: "Dördüncü yılda bıraktın; diploma yok ama çevren geniş.", money: 450, stats: { sosyallik: 28, taninirlik: 4, guc: 42, moral: 48 } },
  { id: "gurbetci", label: "Almanya'dan dönen", text: "Yıllar sonra kesin dönüş yaptın; birikimin var, tanıdığın yok.", money: 4200, stats: { itibar: 14, sosyallik: 8, moral: 52 } },
  { id: "esnaf", label: "Dükkânı batmış esnaf", text: "Dükkân gitti, isim kaldı. Sıfırdan başlıyorsun.", money: 300, stats: { itibar: 18, nufuz: 6, sosyallik: 20, moral: 38 } },
  { id: "memur", label: "İstifa etmiş memur", text: "Masa başını bıraktın; daireleri, evrakı, kimin kime gittiğini bilirsin.", money: 1400, stats: { nufuz: 16, itibar: 12, guc: 40, moral: 50 } },
];
export const FAITHS: [string, string][] = [
  ["sunni", "Müslüman (Sünni)"], ["alevi", "Alevi"], ["hristiyan", "Hristiyan"], ["yahudi", "Yahudi"], ["inancsiz", "İnançsız"],
];
