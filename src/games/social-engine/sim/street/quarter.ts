// The life of the quarter, put together: whoever else is at home (pet.ts, kopek.ts), rooms one belongs to (club.ts), the seal (vote.ts), Saturdays, the council and a pavement (meclis.ts), the building (bina.ts), a card, a parcel and a game (kart.ts), the shelf (shelf.ts), an
// evening at one's own place and the contest in the yard (party.ts). All of them ask on the page of an evening (`career.at.k === "mah"`), and that page
// is laid out here. What is said without a word is in wave.ts. It comes after the first screen (core/late.ts).
import type { Career, Quarter, World } from "../../core/types.ts";
import { dayOf } from "../../core/time.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { Face, View } from "../work/career.ts";
import { BINA, binaAct, binaDates, binaFace, binaFill, binaMinute, binaPress, binaSheet, binaTale } from "../family/bina.ts";
import { CLUBS, clubAct, clubCall, clubDates, clubDo, clubFace, clubFill, clubMinute, clubNow, clubPress, clubSheet, clubTale } from "../play/club.ts";
import { waysOf } from "./fame.ts";
import type { View as Sheet } from "../money/finance.ts";
import { PARTI, partyAct, partyCall, partyDates, partyDo, partyFace, partyFill, partyMinute, partyNow, partyPress, partySheet, partyTale } from "../family/party.ts";
import { kartlarMinute, tkmAct, tkmView } from "../play/kart.ts";
import { DOGS, afterDog, dogAct, dogDates, dogDo, dogFace, dogFill, dogSheet, dogTale, kopekMinute } from "../people/kopek.ts";
import { EMEK, emekAct, emekCall, emekDates, emekDo, emekFace, emekFill, emekNow, emekPress, emekSheet, emekTale, meclisMinute } from "./meclis.ts";
import { PETS, afterPet, petAct, petDates, petDo, petFace, petFill, petMinute, petSheet, petTale } from "../people/pet.ts";
import { shelfMinute } from "../play/shelf.ts";
import { VOTE, voteAct, voteDates, voteFace, voteFill, voteMinute, votePress, voteSheet, voteTale } from "./vote.ts";

export const emptyQuarter = (): Quarter => ({ okus: {}, kedi: null, kulup: {}, kur: null, secim: null, muhur: null, rozet: {}, parca: {}, harita: 0, kiyi: -99, parti: null, tarz: null, hal: {}, next: 0, f: {} });
export const mahOf = (w: World): Quarter => (w.player.mah ??= emptyQuarter());
export type At = NonNullable<Career["at"]>;
/** Which of them asks, and about whom. */
export const partsOf = (at: At): [string, string, string] => {
  const [k, a = "", b = ""] = at.id.split(":");
  return [k, a, b];
};
/** `own`: nobody else can answer for this one. */
export const ask = (w: World, id: string, what: string, m: number, own = false): void => void (w.player.career.at = { k: "mah", id, m, what, step: 0, ...(own ? { score: 1 } : {}) });
const PET = ["geldi", "hal", "veda"],
  DOG = ["kapida", "kopek", "kveda"],
  WORK = ["emek", "meclis", "ihale"],
  STAIRS = ["ust", "kavanoz"],
  CLUB = ["kulup", "kur"],
  SEAL = ["kampanya", "sandik", "muhur", "hesap", "sayim"];
type Part = { tale: (w: World, at: At) => Tale | undefined; face: (w: World, at: At) => Face; fill: (w: World, at: At, t: string) => string; act: (w: World, at: At, way: number, ok: boolean) => string };
const of = (k: string): Part =>
  PET.includes(k) ? { tale: petTale, face: petFace, fill: petFill, act: petAct } : DOG.includes(k) ? { tale: dogTale, face: dogFace, fill: dogFill, act: dogAct } : WORK.includes(k) ? { tale: emekTale, face: emekFace, fill: emekFill, act: emekAct } : STAIRS.includes(k) ? { tale: binaTale, face: binaFace, fill: binaFill, act: binaAct } : CLUB.includes(k) ? { tale: clubTale, face: clubFace, fill: clubFill, act: clubAct } : SEAL.includes(k) ? { tale: voteTale, face: voteFace, fill: voteFill, act: voteAct } : { tale: partyTale, face: partyFace, fill: partyFill, act: partyAct };
const HEAD: Record<string, string> = { geldi: "Paspasta", hal: "Evde", veda: "Akşam", kapida: "Kapıda", kopek: "Köpek", kveda: "Akşam", emek: "Cumartesi", meclis: "Mahalle meclisi", ihale: "Klasör", ust: "Apartman", kavanoz: "Kavanoz", kulup: "Toplantı", kur: "Senin kulübün", kampanya: "Seçime giderken", sandik: "Sandık", sayim: "Sayım", muhur: "Mühür", hesap: "Bir yıl sonra", parti: "Evde misafir", tarz: "Sokağın şıkı" };
/** What has come up, laid out. */
export function mahView(w: World): View | null {
  const at = w.player.career.at!,
    [k] = partsOf(at),
    q = of(k);
  if (k === "tkm") return tkmView(w, at);
  const t = q.tale(w, at);
  if (!t) return null;
  const say = (x: string): string => q.fill(w, at, x);
  return { k: "mah", title: HEAD[k] ?? "", who: q.face(w, at), text: say(t.text), ways: waysOf(w.player, t.ways, say, /!(?:girdi|basi|borclu|k?veda)/) };
}
/** What the player alone can answer: who comes to live in one's house, whose seal it is, a last evening. */
export const mahOwn = (at: At): boolean => at.score === 1 || at.what === "tkm";
export function mahAct(w: World, id: string, ok: boolean): string {
  const at = w.player.career.at!,
    [k] = partsOf(at);
  w.player.done.mah = (w.player.done.mah ?? 0) + 1;
  if (k === "tkm") return tkmAct(w, at, Number(id));
  return of(k).act(w, at, Number(id), ok);
}
export function quarterMinute(w: World, m: number): void {
  if (m % 5) return;
  const q = w.player.mah;
  voteMinute(w, m);
  shelfMinute(w, m);
  meclisMinute(w, q, m);
  binaMinute(w, q, m);
  // from the second morning on there is a card in every pocket (sim/play/kart.ts)
  if (!q) return void (dayOf(m) >= 1 && !w.paper && mahOf(w));
  kartlarMinute(w, q, m);
  petMinute(w, q, m);
  kopekMinute(w, q, m);
  if (!w.paper) {
    afterPet(w, m);
    afterDog(w, m);
  }
  clubMinute(w, q, m);
  partyMinute(w, q, m);
}
/** For the agenda. */
export const quarterDates = (w: World): { id: string; m: number; title: string; note: string; heavy?: boolean }[] => (w.player.mah ? [...petDates(w), ...dogDates(w), ...emekDates(w), ...binaDates(w), ...clubDates(w), ...voteDates(w), ...partyDates(w)] : []);
/** Why a year cannot be let go by just now. */
export function quarterYear(w: World): string {
  const q = w.player.mah;
  if (q?.parti) return "Eve misafir çağırdın; önce o akşam.";
  if (q?.secim && q.secim.st === 2 && q.secim.ben === "sen") return "Seçime adaysın; sandık senden önce açılmaz.";
  if (q?.muhur) return "Mühür sende; bir yıl kapalı kalan muhtarlık olmaz.";
  return "";
}

// ---- the next agreed hour of any of them (sim/work/career.ts), and their pages (sim/services.ts) -----------------------------------------------------------------
export type Hour = { m: number; x: number; y: number; name: string; label: string };
export function quarterCall(w: World): Hour | null {
  const l = [clubCall(w), partyCall(w), emekCall(w)].filter((x): x is NonNullable<typeof x> => !!x);
  return l.sort((a, b) => a.m - b.m)[0] ?? null;
}
/** The one that is on just now. */
export const quarterStop = (w: World): Hour | null => (partyNow(w) ? partyCall(w) : (clubNow(w) ?? emekNow(w)));
export const quarterDo = (w: World): string => (partyNow(w) ? partyDo(w) : clubNow(w) ? clubDo(w) : emekDo(w));
export const QUARTER = new Set(["kedi", "kopek", "emek", "bina", "kulup", "secim", "parti"]);
export const quarterSheet = (w: World, id: string): Sheet => (PETS.has(id) ? petSheet(w) : DOGS.has(id) ? dogSheet(w) : EMEK.has(id) ? emekSheet(w) : BINA.has(id) ? binaSheet(w) : CLUBS.has(id) ? clubSheet(w) : VOTE.has(id) ? voteSheet(w) : PARTI.has(id) ? partySheet(w) : petSheet(w));
export const quarterPress = (w: World, id: string, action: string): string => (PETS.has(id) ? petDo(w, action) : DOGS.has(id) ? dogDo(w, action) : EMEK.has(id) ? emekPress(w, action) : BINA.has(id) ? binaPress(w, action) : CLUBS.has(id) ? clubPress(w, action) : VOTE.has(id) ? votePress(w, action) : partyPress(w, action));
/** What a room says when the light goes out. */
const OUT = ["Işık söndü, kapı kilitlendi; konuşma kaldırımda bir çeyrek daha sürdü.", "Sandalyeler üst üste kondu. Seninki en üstte.", "Dağıldınız. Biri \"haftaya\" dedi; herkes haftayı kabul etti.", "Kapıda ayakkabı bağlarken en önemli şey söylendi; hep öyle olur."];
/** And what is said when the sacks are at the kerb, the pot is washed, the pencils are counted. */
const DONE = ["Eldivenler yıkandı, ipe dizildi. On parmak, on iki eldiven; kimse saymayı istemedi.", "Dağıldınız. Teşekkür eden olmadı; edilseydi garip kaçardı.", "Biri kapıyı kilitledi, biri çayı ısmarladı. Hangisi daha çok yoruldu, konuşulmadı.", "Bitti. Belin bir şey söylüyor, için başka bir şey; içini dinle."];
export function roomOver(w: World): string {
  const q = w.player.mah;
  if (!q?.f.cumartesi) return OUT[(w.player.done.kulup ?? 0) % OUT.length];
  delete q.f.cumartesi;
  return DONE[(q.f.emek ?? 0) % DONE.length];
}
