/**
 * The country of Çete Savaşları: twelve cities, the quarters one can hold in them, and when a city opens.
 *
 * A boss starts in a quarter of any city. His own city is open from the first day; from level 3 on every level opens
 * one more, the nearest to home first, so the last one opens at level 13. Nothing of this is written into the save:
 * it follows from the home quarter and the level, so an old save knows it as well.
 *
 * Quarters and cities carry their real names; people, events and what a quarter is "good for" are invented.
 */
import type { CityId, Neighborhood, NeighborhoodId, Player, Rival } from "./types";

export interface City {
  id: CityId;
  name: string;
  /** Where it lies: longitude, latitude. */
  yer: readonly [number, number];
  semtler: readonly NeighborhoodId[];
  /** What the one who wins the season there is called. */
  unvan: string;
}

export const SEHIRLER: readonly City[] = [
  { id: "istanbul", name: "İstanbul", yer: [28.95, 41.02], semtler: ["eyup", "tarlabasi", "kadikoy", "sultangazi"], unvan: "İstanbul'un babası" },
  { id: "ankara", name: "Ankara", yer: [32.86, 39.94], semtler: ["cincin", "siteler", "mamak"], unvan: "Ankara'nın babası" },
  { id: "izmir", name: "İzmir", yer: [27.14, 38.42], semtler: ["tepecik", "kadifekale", "karabaglar"], unvan: "İzmir'in babası" },
  { id: "adana", name: "Adana", yer: [35.32, 37.0], semtler: ["daglioglu", "sakirpasa", "gulbahcesi"], unvan: "Adana'nın babası" },
  { id: "bursa", name: "Bursa", yer: [29.06, 40.19], semtler: ["arabayatagi", "duacinari"], unvan: "Bursa'nın babası" },
  { id: "kocaeli", name: "Kocaeli", yer: [29.75, 40.77], semtler: ["gebze", "derince"], unvan: "Kocaeli'nin babası" },
  { id: "antalya", name: "Antalya", yer: [30.71, 36.89], semtler: ["zeytinkoy", "kepez"], unvan: "Antalya'nın babası" },
  { id: "mersin", name: "Mersin", yer: [34.64, 36.8], semtler: ["demirtas", "sevketsumer"], unvan: "Mersin'in babası" },
  { id: "gaziantep", name: "Gaziantep", yer: [37.38, 37.07], semtler: ["duztepe", "unaldi"], unvan: "Antep'in babası" },
  { id: "samsun", name: "Samsun", yer: [36.33, 41.29], semtler: ["canik", "bafra"], unvan: "Samsun'un babası" },
  { id: "trabzon", name: "Trabzon", yer: [39.72, 41.0], semtler: ["comlekci", "moloz"], unvan: "Trabzon'un babası" },
  { id: "diyarbakir", name: "Diyarbakır", yer: [40.22, 37.92], semtler: ["baglar", "benusen"], unvan: "Diyarbakır'ın babası" },
];

const UNVANLAR: Record<CityId, readonly [en: string, pl: string]> = {
  istanbul: ["Father of Istanbul", "Ojciec Stambułu"],
  ankara: ["Father of Ankara", "Ojciec Ankary"],
  izmir: ["Father of İzmir", "Ojciec Izmiru"],
  adana: ["Father of Adana", "Ojciec Adany"],
  bursa: ["Father of Bursa", "Ojciec Bursy"],
  kocaeli: ["Father of Kocaeli", "Ojciec Kocaeli"],
  antalya: ["Father of Antalya", "Ojciec Antalyi"],
  mersin: ["Father of Mersin", "Ojciec Mersinu"],
  gaziantep: ["Father of Antep", "Ojciec Antepu"],
  samsun: ["Father of Samsun", "Ojciec Samsunu"],
  trabzon: ["Father of Trabzon", "Ojciec Trabzonu"],
  diyarbakir: ["Father of Diyarbakır", "Ojciec Diyarbakıru"],
};
/** The title of a season in the reader's language; the save keeps the Turkish words. */
export function unvanDili(title: string, lang: "tr" | "en" | "pl"): string {
  if (lang === "tr") return title;
  const i = lang === "en" ? 0 : 1;
  if (title === "Sezon bitti") return ["Season over", "Koniec sezonu"][i]!;
  const c = SEHIRLER.find((s) => s.unvan === title);
  return c ? UNVANLAR[c.id][i]! : title;
}

/** What a home quarter gives its boss. The words under it on the card are `perk`; the rules read this. */
export interface SemtGucu {
  /** Jobs that go better, by six in a hundred. */
  is?: readonly string[];
  /** Room for energy. */
  enerji?: number;
  /** Income of buildings. */
  gelir?: number;
  saldiri?: number;
  savunma?: number;
  /** The dealer's corner. */
  kose?: number;
  itibar?: number;
}
const KIRAN: SemtGucu = { saldiri: 5 };
const KACAN: SemtGucu = { enerji: 4, kose: 1.2 };
const MULK: SemtGucu = { gelir: 1.15 };
const DUVAR: SemtGucu = { savunma: 8 };
export const SEMT_GUCU: Record<NeighborhoodId, SemtGucu> = {
  eyup: { is: ["j101", "j102"], itibar: 5 },
  tarlabasi: KACAN,
  kadikoy: MULK,
  sultangazi: KIRAN,
  cincin: KACAN,
  siteler: { is: ["j109", "j110"], itibar: 5 },
  mamak: KIRAN,
  tepecik: { is: ["j103", "j102"], itibar: 5 },
  kadifekale: DUVAR,
  karabaglar: MULK,
  daglioglu: KIRAN,
  sakirpasa: { is: ["j110", "j103"], itibar: 5 },
  gulbahcesi: KACAN,
  arabayatagi: { is: ["j112", "j110"], itibar: 5 },
  duacinari: DUVAR,
  gebze: { is: ["j108", "j110"], itibar: 5 },
  derince: { is: ["j105", "j106"], itibar: 5 },
  zeytinkoy: KACAN,
  kepez: MULK,
  demirtas: { is: ["j105", "j103"], itibar: 5 },
  sevketsumer: KIRAN,
  duztepe: DUVAR,
  unaldi: { is: ["j106", "j109"], itibar: 5 },
  canik: KIRAN,
  bafra: { is: ["j105", "j102"], itibar: 5 },
  comlekci: { is: ["j101", "j105"], itibar: 5 },
  moloz: DUVAR,
  baglar: DUVAR,
  benusen: KACAN,
};

/** The quarters outside İstanbul, in the order of the cities above; İstanbul's four stand in data.ts. */
export const ULKE_SEMTLERI: readonly (Neighborhood & { harac: number })[] = [
  { id: "cincin", harac: 620, name: "Çinçin", blurb: "Yokuş, gecekondu, yıkım tabelası. Taksi bile kapısını kilitler.", perk: "Mermi & Takat tavanı +4. Torbacı köşesi +20%" },
  { id: "siteler", harac: 760, name: "Siteler", blurb: "Mobilyacılar çarşısı. Gündüz talaş, gece tahsilat.", perk: "Yazar kasa ve hurda işlerinde başarı +6%" },
  { id: "mamak", harac: 640, name: "Mamak", blurb: "Tepeden şehre bakarsın. Kavga uzun, hafıza daha uzun.", perk: "Saldırı +5" },
  { id: "tepecik", harac: 620, name: "Tepecik", blurb: "Hal, minibüs, gece pazarı. Herkes bir şey taşır, kimse sormaz.", perk: "Dağıtım ve tombala işlerinde başarı +6%" },
  { id: "kadifekale", harac: 560, name: "Kadifekale", blurb: "Merdiven, sur, dar geçit. Yukarı çıkan önce görülür.", perk: "Savunma +8" },
  { id: "karabaglar", harac: 720, name: "Karabağlar", blurb: "Atölye, ayakkabıcı, kiralık dükkân. Para esnafın çekmecesinde.", perk: "Emlak geliri +15%" },
  { id: "daglioglu", harac: 600, name: "Dağlıoğlu", blurb: "Sıcakta herkes kapı önünde. Bir bakış bir hafta sürer.", perk: "Saldırı +5" },
  { id: "sakirpasa", harac: 640, name: "Şakirpaşa", blurb: "Eski havalimanı yolu, hurdacı, depo. Tel örgü delik deşik.", perk: "Hurda ve dağıtım işlerinde başarı +6%" },
  { id: "gulbahcesi", harac: 580, name: "Gülbahçesi", blurb: "Adı gül, sokağı diken. Damdan dama kaçılır.", perk: "Mermi & Takat tavanı +4. Torbacı köşesi +20%" },
  { id: "arabayatagi", harac: 660, name: "Arabayatağı", blurb: "Yan sanayi, kaporta, gece vardiyası. Her parçanın iki sahibi var.", perk: "Galeri ve hurda işlerinde başarı +6%" },
  { id: "duacinari", harac: 600, name: "Duaçınarı", blurb: "Kahve, berber, çınar altı. Yabancıyı üç kişi sorar.", perk: "Savunma +8" },
  { id: "gebze", harac: 780, name: "Gebze", blurb: "Fabrika, şantiye, tır kuyruğu. Vardiya bitince sokak başlar.", perk: "Şantiye ve hurda işlerinde başarı +6%" },
  { id: "derince", harac: 740, name: "Derince", blurb: "Liman, vinç, sis. Konteynerin numarası bir gecede değişir.", perk: "Gümrük ve kutu telefon işlerinde başarı +6%" },
  { id: "zeytinkoy", harac: 640, name: "Zeytinköy", blurb: "Otellere beş dakika, kartpostala bir ömür uzak.", perk: "Mermi & Takat tavanı +4. Torbacı köşesi +20%" },
  { id: "kepez", harac: 740, name: "Kepez", blurb: "Yazlıkçı aşağıda, kira yukarıda. Betonu kim döküyorsa söz onda.", perk: "Emlak geliri +15%" },
  { id: "demirtas", harac: 680, name: "Demirtaş", blurb: "Limandan çıkan ilk burada soluklanır. Kamyon farları sönük.", perk: "Gümrük ve dağıtım işlerinde başarı +6%" },
  { id: "sevketsumer", harac: 580, name: "Şevket Sümer", blurb: "Portakal bahçesi bitince sokak başlar. Burada geri adım yok.", perk: "Saldırı +5" },
  { id: "duztepe", harac: 620, name: "Düztepe", blurb: "Fırın kuyruğu, dar sokak, demir kapı. Kapıyı içeriden açarlar.", perk: "Savunma +8" },
  { id: "unaldi", harac: 760, name: "Ünaldı", blurb: "Küçük sanayi, dokuma tezgâhı, sahte etiket. Gürültü her şeyi örter.", perk: "Kutu telefon ve yazar kasa işlerinde başarı +6%" },
  { id: "canik", harac: 640, name: "Canik", blurb: "Demirci sesi, tepe, sahil yolu. Belindekini soran olmaz.", perk: "Saldırı +5" },
  { id: "bafra", harac: 620, name: "Bafra", blurb: "Tütün, ova, gece sevkiyatı. Çuvalın içine bakılmaz.", perk: "Gümrük ve tombala işlerinde başarı +6%" },
  { id: "comlekci", harac: 660, name: "Çömlekçi", blurb: "Liman arkası, eski otel, yıkık merdiven. Deniz görür, polis görmez.", perk: "Pavyon ve gümrük işlerinde başarı +6%" },
  { id: "moloz", harac: 600, name: "Moloz", blurb: "Balıkçı, minibüs, dolgu. Dalga gibi gelir, kaya gibi durur.", perk: "Savunma +8" },
  { id: "baglar", harac: 640, name: "Bağlar", blurb: "Kalabalık cadde, yüksek apartman, bir sürü göz. Balkon haber ajansıdır.", perk: "Savunma +8" },
  { id: "benusen", harac: 560, name: "Benusen", blurb: "Yamaç, dam, merdiven. Yol bitince kestirme başlar.", perk: "Mermi & Takat tavanı +4. Torbacı köşesi +20%" },
];

const SEHRI = Object.fromEntries(SEHIRLER.flatMap((c) => c.semtler.map((s) => [s, c]))) as Record<NeighborhoodId, City>;
export const sehirOf = (semt: NeighborhoodId): City => SEHRI[semt];
export const istanbulda = (semt: NeighborhoodId) => SEHRI[semt].id === "istanbul";

/** From here on every level opens a city. */
export const ILK_KILIT = 3;
/** Kilometres as the crow flies. */
export function uzaklik(a: City, b: City) {
  const r = Math.PI / 180;
  const [x1, y1, x2, y2] = [a.yer[0] * r, a.yer[1] * r, b.yer[0] * r, b.yer[1] * r];
  return 12742 * Math.asin(Math.sqrt(Math.sin((y2 - y1) / 2) ** 2 + Math.cos(y1) * Math.cos(y2) * Math.sin((x2 - x1) / 2) ** 2));
}
const siralar = new Map<CityId, readonly City[]>();
/** The cities in the order in which they open for whoever lives in this quarter: his own first, then by distance. */
export function acilisSirasi(ev: NeighborhoodId): readonly City[] {
  const c = SEHRI[ev];
  let l = siralar.get(c.id);
  if (!l) siralar.set(c.id, (l = [...SEHIRLER].sort((a, b) => uzaklik(c, a) - uzaklik(c, b))));
  return l;
}
/** The level at which a city opens. */
export function acilisKidemi(ev: NeighborhoodId, city: CityId) {
  const i = acilisSirasi(ev).findIndex((c) => c.id === city);
  return i <= 0 ? 1 : ILK_KILIT + i - 1;
}
type Kisi = Pick<Player, "neighborhood" | "level">;
export const sehirAcik = (p: Kisi, city: CityId) => p.level >= acilisKidemi(p.neighborhood, city);
export const semtAcik = (p: Kisi, semt: NeighborhoodId) => sehirAcik(p, SEHRI[semt].id);
export const acikSehirler = (p: Kisi) => acilisSirasi(p.neighborhood).filter((c) => sehirAcik(p, c.id));
/** The city the next level opens, if any is left. */
export const siradakiSehir = (p: Kisi) => acilisSirasi(p.neighborhood).find((c) => !sehirAcik(p, c.id));
/** The cities that opened on the way from one level to another. */
export const yeniAcilan = (ev: NeighborhoodId, once: number, simdi: number) =>
  acilisSirasi(ev).filter((c) => acilisKidemi(ev, c.id) > once && acilisKidemi(ev, c.id) <= simdi);
/** Cities in which the player has a foot in a door. */
export const tutulanSehir = (turf: Partial<Record<NeighborhoodId, number>>) => SEHIRLER.filter((c) => c.semtler.some((s) => (turf[s] ?? 0) > 0)).length;

// ------------------------------------------------------------------ who holds them now

/** One for every quarter outside İstanbul. How strong he is depends on when his city opens. */
const REISLER: Record<Exclude<NeighborhoodId, "eyup" | "tarlabasi" | "kadikoy" | "sultangazi">, readonly [name: string, title: string]> = {
  cincin: ["Yokuş Kemal", "Yokuşun bekçisi"],
  siteler: ["Talaş Nihat", "Mobilyacı tahsildarı"],
  mamak: ["Demir Yılmaz", "Tepe kabadayısı"],
  tepecik: ["Kasa Orhan", "Hal kâhyası"],
  kadifekale: ["Merdiven Suat", "Sur dibi gözcüsü"],
  karabaglar: ["Köseleci Ferit", "Atölye ortağı"],
  daglioglu: ["Şalgam Hakkı", "Kapı önü kabadayısı"],
  sakirpasa: ["Pist Cengiz", "Hurda depocusu"],
  gulbahcesi: ["Diken Selma", "Damların hanımı"],
  arabayatagi: ["Şasi Murat", "Çift ruhsatlı kaportacı"],
  duacinari: ["Çınar Ekrem", "Kahve ağası"],
  gebze: ["Vardiya Turan", "Şantiye haraççısı"],
  derince: ["Vinç Rahmi", "Konteyner simsarı"],
  zeytinkoy: ["Şezlong Bora", "Sahil torbacısı"],
  kepez: ["Beton Necdet", "Arsa çantacısı"],
  demirtas: ["Fener Salih", "Tır parkı reisi"],
  sevketsumer: ["Turunç İdris", "Bahçe arkası kabadayısı"],
  duztepe: ["Tepsi Mustafa", "Demir kapı bekçisi"],
  unaldi: ["Etiket Zeki", "Sahte marka ustası"],
  canik: ["Örs Kadir", "Merdiven altı demirci"],
  bafra: ["Tütün Nafiz", "Gece sevkiyatçısı"],
  comlekci: ["Halat Turgay", "Liman arkası kabadayısı"],
  moloz: ["Dalga Osman", "İskele ağası"],
  baglar: ["Balkon Yusuf", "Cadde tahsildarı"],
  benusen: ["Kestirme Ferhat", "Yamaç kuryesi"],
};
export const REIS_ADLARI = Object.values(REISLER).map(([name]) => name);

type RakipTaslagi = Omit<Rival, "id" | "alive" | "bounty" | "hospitalTicks" | "revengeTicks">;
/** A rival as strong as his level says; İstanbul's thirteen follow the same line, written by hand. */
export function reisGucu(level: number) {
  return {
    attack: Math.round(5 + 6.2 * level + 0.3 * level * level),
    defense: Math.round(2 + 4 * level + 0.4 * level * level),
    cash: Math.round(Math.min(24e5, 2600 * 1.85 ** (level - 1)) / 100) * 100,
  };
}
/** The bosses of the other cities, for a player who starts in `ev`: those at home are beginners' work, the last ones are not. */
export function ulkeRakipleri(ev: NeighborhoodId): RakipTaslagi[] {
  return ULKE_SEMTLERI.map(({ id }) => {
    const city = SEHRI[id];
    const level = Math.max(2, acilisKidemi(ev, city.id)) + city.semtler.indexOf(id) * (city.semtler.length > 2 ? 1 : 2);
    const [name, title] = REISLER[id as keyof typeof REISLER];
    return { name, title, level, health: 100, hood: id, ...reisGucu(level) };
  });
}

// ------------------------------------------------------------------ the words of a job, away from İstanbul

/**
 * Some jobs name a corner of İstanbul. Where the boss lives elsewhere the same job is done around his own corner: the
 * words are exchanged when they are shown, in the language they are shown in; the ledger keeps what was written.
 */
const YERINE: readonly (readonly [RegExp, string])[] = [
  // Turkish
  [/ \((?:Merter|Ambarlı)\)/g, ""],
  [/Merter'den çıkış/g, "çarşıdan çıkış"],
  [/Merter çıkışı/g, "Çarşı çıkışı"],
  [/Merter'de/g, "Çarşıda"],
  [/Ambarlı çıkışı/g, "Gümrük çıkışı"],
  [/Ambarlı gece/g, "Gümrük sahası, gece"],
  [/Sarıyer yamaç/g, "Şehir dışı, yamaç"],
  [/Sarıyer'de kasa/g, "Yamaçtaki villada kasa"],
  [/Kapalıçarşı Kuyum/g, "Çarşıda Kuyum"],
  [/kaçış Eminönü altı/g, "kaçış arka sokak"],
  [/Eminönü altı, BMW/g, "Arka sokakta BMW"],
  [/Karaköy'ün arka sokağı/g, "Pavyonun arka sokağı"],
  // English
  [/exit through Merter/g, "exit through the market"],
  [/Out of Merter/g, "Out of the market"],
  [/in Merter/g, "in the market"],
  [/Ambarlı exit/g, "Customs exit"],
  [/Ambarlı at night/g, "The customs yard at night"],
  [/Ambarlı, midnight/g, "The customs yard, midnight"],
  [/Sarıyer slope/g, "A slope outside town"],
  [/A safe in Sarıyer/g, "A safe in a villa on the slope"],
  [/Grand Bazaar jeweler/g, "Market jeweler"],
  [/Exit under Eminönü/g, "Exit by the back street"],
  [/Below Eminönü the BMW/g, "In the back street the BMW"],
  [/A back street in Karaköy/g, "The street behind the pavilion"],
  [/looks over the Bosphorus/g, "looks over the whole city"],
  // Polish
  [/odbiór w Merter/g, "odbiór na bazarze"],
  [/Wyjazd z Merter/g, "Wyjazd z bazaru"],
  [/w Merter/g, "na bazarze"],
  [/Wyjazd z Ambarlı/g, "Wyjazd z urzędu celnego"],
  [/Noc w Ambarlı/g, "Noc na placu celnym"],
  [/Ambarlı o północy/g, "Plac celny o północy"],
  [/Zbocze w Sarıyer/g, "Zbocze za miastem"],
  [/Sejf w Sarıyer/g, "Sejf w willi na zboczu"],
  [/na Wielkim Bazarze/g, "na bazarze"],
  [/ucieczka przez Eminönü/g, "ucieczka boczną uliczką"],
  [/Pod Eminönü BMW/g, "W bocznej uliczce BMW"],
  [/Tylna uliczka Karaköy/g, "Uliczka za lokalem"],
  [/widać Bosfor/g, "widać całe miasto"],
];
export function yerel(text: string, ev: NeighborhoodId | undefined): string {
  if (!text || !ev || !SEHRI[ev] || istanbulda(ev)) return text;
  let s = text;
  for (const [ne, yerine] of YERINE) s = s.replace(ne, yerine);
  return s;
}
