// Everything the village itself says: signs on buildings, the plate at the entrance,
// month names, what happened in a month. Turkish, English, Polish, side by side.
import { EVENTS, INVESTORS, NPCS } from "../data.js";
import { calendarMonth, seasonOf } from "./light.js";

/** "tr", "en" or "pl": the language the player reads. */
export const reader = () => {
  const lang = globalThis.window?.tlabI18n?.getLang?.();
  return lang === "en" || lang === "pl" ? lang : "tr";
};
const SLOT = { tr: 0, en: 1, pl: 2 };
/** Picks from [Turkish, English, Polish] and fills {holes}. */
export function say(row, holes = {}, lang = reader()) {
  const text = row[SLOT[lang]] ?? row[1] ?? row[0];
  return text.replace(/\{(\w+)\}/g, (_, key) => holes[key] ?? "");
}
const locale = (lang) => ({ tr: "tr-TR", en: "en-GB", pl: "pl-PL" })[lang];
export const count = (n, lang = reader()) => Math.round(n).toLocaleString(locale(lang));
/** The form a word takes after a number: two in English, three in Polish. */
export function counted(n, words, lang = reader()) {
  const last = n % 10,
    tens = n % 100,
    few = lang === "pl" && last > 1 && last < 5 && (tens < 12 || tens > 14);
  return words[n === 1 ? 0 : few ? 1 : words.length - 1];
}
export const upper = (text, lang = reader()) => text.toLocaleUpperCase(lang === "pl" ? "pl" : lang === "en" ? "en" : "tr");

const MONTHS = [
  ["Ocak", "January", "styczeń"],
  ["Şubat", "February", "luty"],
  ["Mart", "March", "marzec"],
  ["Nisan", "April", "kwiecień"],
  ["Mayıs", "May", "maj"],
  ["Haziran", "June", "czerwiec"],
  ["Temmuz", "July", "lipiec"],
  ["Ağustos", "August", "sierpień"],
  ["Eylül", "September", "wrzesień"],
  ["Ekim", "October", "październik"],
  ["Kasım", "November", "listopad"],
  ["Aralık", "December", "grudzień"],
];
const SEASONS = {
  winter: ["kış", "winter", "zima"],
  spring: ["ilkbahar", "spring", "wiosna"],
  summer: ["yaz", "summer", "lato"],
  autumn: ["sonbahar", "autumn", "jesień"],
};
export const monthName = (month, lang = reader()) => say(MONTHS[calendarMonth(month)], {}, lang);
export const seasonName = (month, lang = reader()) => say(SEASONS[seasonOf(month)], {}, lang);

const MONTH_WORDS = { tr: ["ay"], en: ["month", "months"], pl: ["miesiąc", "miesiące", "miesięcy"] };
/** What the film of so many months is called. */
export const filmTitle = (months, lang = reader()) =>
  say(["{n} ayda köyüm", "My village in {n} {months}", "Moja wieś w {n} {months}"], { n: count(months, lang), months: counted(months, MONTH_WORDS[lang], lang) }, lang);

/* ---- signs ---- */
const BOARDS = {
  hall: ["MUHTARLIK", "VILLAGE OFFICE", "SOŁECTWO"],
  market: ["MARKET", "GROCERY", "SKLEP"],
  fuel: ["AKARYAKIT", "FUEL", "PALIWO"],
  pharmacy: ["ECZANE", "PHARMACY", "APTEKA"],
  clinic: ["SAĞLIK OCAĞI", "CLINIC", "PRZYCHODNIA"],
  school: ["{name} OKULU", "{name} SCHOOL", "SZKOŁA {name}"],
  bus: ["OTOGAR", "BUS STATION", "DWORZEC"],
  hotel: ["OTEL", "HOTEL", "HOTEL"],
  workshop: ["ATÖLYE", "WORKSHOP", "WARSZTAT"],
  cafe: ["KAHVEHANE", "COFFEEHOUSE", "KAWIARNIA"],
  factory: ["FABRİKA", "FACTORY", "FABRYKA"],
  resort: ["GRAND {name}", "GRAND {name}", "GRAND {name}"],
  partner: ["ORTAK SANAYİ", "JOINT INDUSTRY", "WSPÓLNY PRZEMYSŁ"],
  logistics: ["LOJİSTİK", "LOGISTICS", "LOGISTYKA"],
  hospital: ["ÖZEL HASTANE", "PRIVATE HOSPITAL", "SZPITAL PRYWATNY"],
  forSale: ["SATILIK", "FOR SALE", "SPRZEDAM"],
};
const COMPANY = [
  ["ŞİRKET ARAZİSİ", "COMPANY LAND", "TEREN FIRMY"],
  ["YENİ HAYAT", "NEW LIFE", "NOWE ŻYCIE"],
  ["GİRİLMEZ", "NO ENTRY", "ZAKAZ WSTĘPU"],
];
/** What the boards in the picture say, for a village with this name. */
export function boardsFor(name, lang = reader()) {
  const holes = { name: upper(name, lang) };
  return {
    // The name as it lies on the hill.
    letters: holes.name,
    ...Object.fromEntries(Object.entries(BOARDS).map(([id, row]) => [id, say(row, holes, lang)])),
    company: COMPANY.map((row) => say(row, {}, lang)),
  };
}
/** The road sign says it as road signs do; the film has room for the whole word. */
export const PLATE = {
  people: ["Nüfus", "Pop.", "Ludność"],
  high: ["Rakım", "Elev.", "Wys."],
};
export const PEOPLE = ["Nüfus", "Population", "Ludność"];
/** The village lies this high, in metres. */
export const ALTITUDE = 1040;

/* ---- what a month is remembered for ---- */
const PLACE_NAMES = {
  hall: ["Muhtarlık", "Village office", "Sołectwo"],
  market: ["Market", "Grocery", "Sklep"],
  fuel: ["Benzinlik", "Petrol station", "Stacja paliw"],
  pharmacy: ["Eczane", "Pharmacy", "Apteka"],
  clinic: ["Sağlık ocağı", "Clinic", "Przychodnia"],
  school: ["Okul", "School", "Szkoła"],
  bus: ["Otogar", "Bus station", "Dworzec"],
  hotel: ["Otel", "Hotel", "Hotel"],
  workshop: ["Atölye", "Workshop", "Warsztat"],
  cafe: ["Kahvehane", "Coffeehouse", "Kawiarnia"],
  factory: ["Fabrika", "Factory", "Fabryka"],
  farms: ["Tarlalar", "Farmland", "Pola"],
  heritage: ["Tarihi han", "Historic inn", "Zabytkowy zajazd"],
};
export const placeName = (id, lang = reader()) => say(PLACE_NAMES[id], {}, lang);
const NEWS = {
  signed: ["{what}: imza atıldı", "{what}: signed", "{what}: podpisano"],
  "teacher:left": ["Öğretmen Elif ayrıldı", "Teacher Elif left", "Nauczycielka Elif wyjechała"],
  "teacher:back": ["Öğretmen Elif geri döndü", "Teacher Elif came back", "Nauczycielka Elif wróciła"],
  gone: ["{what} köyden ayrıldı", "{what} left the village", "{what}: wyjazd ze wsi"],
  back: ["{what} geri döndü", "{what} came back", "{what}: powrót do wsi"],
  "stage:municipal": ["Köy idaresi işlemeye başladı", "The village office is working again", "Urząd znów działa"],
  "stage:planning": ["Köyün artık bir planı var", "The village has a plan now", "Wieś ma już plan"],
  "stage:regional": ["Köy çevrenin merkezi oldu", "The village leads its region", "Wieś stała się centrum okolicy"],
  "stage:emergency": ["Yönetim yeniden acil durumda", "Back to emergency rule", "Znów zarządzanie kryzysowe"],
  opened: ["{what} yeniden açıldı", "{what} reopened", "{what}: znów otwarte"],
  closed: ["{what} kapandı", "{what} closed", "{what}: zamknięte"],
  repaired: ["{what} onarıldı", "{what} repaired", "{what}: naprawione"],
  breakdown: ["Bakım borcu arıza çıkardı", "The backlog caused a breakdown", "Zaległości skończyły się awarią"],
  festival: ["Meydanda şenlik vardı", "A feast on the square", "Festyn na placu"],
  road: ["Köy yolu onarıldı", "The road was repaired", "Naprawiono drogę"],
  unanswered: ["Yanıtsız kaldı: {what}", "Went unanswered: {what}", "Bez odpowiedzi: {what}"],
  start: ["Yönetimi devraldın", "You took office", "Obejmujesz urząd"],
  grew: ["{n} kişi köye geldi", "{n} {people} came", "Przybyło osób: {n}"],
  shrank: ["{n} kişi köyden gitti", "{n} {people} left", "Wyjechało osób: {n}"],
  same: ["Gelen de giden de olmadı", "Nobody came, nobody left", "Nikt nie przyjechał, nikt nie wyjechał"],
};
/** Names kept as [Turkish, English] elsewhere; Polish comes from the site's dictionary. */
export function nameOf(pair, lang = reader()) {
  if (!pair) return "";
  if (lang === "tr") return pair[0];
  if (lang === "en") return pair[1];
  return globalThis.window?.tlabPlBody?.translate?.(pair[1]) || pair[1];
}
/** Turns a page's news id into a sentence; without news the change in people is told. */
export function newsText(id, change = 0, lang = reader()) {
  const [kind, what] = (id || "").split(":"),
    row = NEWS[id] || NEWS[kind];
  if (!id || !row) {
    const n = Math.abs(change);
    return say(change > 0 ? NEWS.grew : change < 0 ? NEWS.shrank : NEWS.same, { n: count(n, lang), people: counted(n, ["person", "people"], lang) }, lang);
  }
  const find = (list) => nameOf(list.find((x) => x.id === what)?.name || list.find((x) => x.id === what)?.title, lang);
  const name =
    kind === "signed" ? find(INVESTORS) : kind === "gone" || kind === "back" ? find(NPCS) : kind === "unanswered" ? find(EVENTS) : PLACE_NAMES[what] ? placeName(what, lang) : "";
  return say(row, { what: name }, lang);
}
export const newsKnown = (id) => {
  const [kind, what] = (id || "").split(":");
  if (kind === "event") return EVENTS.some((e) => e.id === what);
  return Boolean(NEWS[id] || NEWS[kind]);
};
/** The answer to a request is told with the request's own title. */
export function pageNews(id, change, lang = reader()) {
  const [kind, what] = (id || "").split(":");
  if (kind === "event") {
    const title = nameOf(EVENTS.find((e) => e.id === what)?.title, lang);
    return title ? say(["Halledildi: {what}", "Handled: {what}", "Załatwione: {what}"], { what: title }, lang) : newsText("", change, lang);
  }
  return newsText(id, change, lang);
}
