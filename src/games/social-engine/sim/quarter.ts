// The life of the quarter, put together: whoever else is at home (pet.ts), rooms one belongs to (club.ts), the seal (vote.ts), the shelf (shelf.ts), an
// evening at one's own place and the contest in the yard (party.ts). All of them ask on the page of an evening (`career.at.k === "mah"`), and that page
// is laid out here. What is said without a word is in wave.ts. It comes after the first screen (core/late.ts).
import type { Career, Quarter, World } from "../core/types.ts";
import type { Tale } from "../world/nizam.ts";
import type { Face, View } from "./career.ts";
import { clubAct, clubDates, clubFace, clubFill, clubMinute, clubTale } from "./club.ts";
import { waysOf } from "./fame.ts";
import { partyAct, partyDates, partyFace, partyFill, partyMinute, partyTale } from "./party.ts";
import { petAct, petDates, petFace, petFill, petMinute, petTale } from "./pet.ts";
import { shelfMinute } from "./shelf.ts";
import { voteAct, voteDates, voteFace, voteFill, voteMinute, voteTale } from "./vote.ts";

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
  CLUB = ["kulup", "kur"],
  VOTE = ["kampanya", "sandik", "muhur", "hesap", "sayim"];
type Part = { tale: (w: World, at: At) => Tale | undefined; face: (w: World, at: At) => Face; fill: (w: World, at: At, t: string) => string; act: (w: World, at: At, way: number, ok: boolean) => string };
const of = (k: string): Part =>
  PET.includes(k) ? { tale: petTale, face: petFace, fill: petFill, act: petAct } : CLUB.includes(k) ? { tale: clubTale, face: clubFace, fill: clubFill, act: clubAct } : VOTE.includes(k) ? { tale: voteTale, face: voteFace, fill: voteFill, act: voteAct } : { tale: partyTale, face: partyFace, fill: partyFill, act: partyAct };
const HEAD: Record<string, string> = { geldi: "Paspasta", hal: "Evde", veda: "Akşam", kulup: "Toplantı", kur: "Senin kulübün", kampanya: "Seçime giderken", sandik: "Sandık", sayim: "Sayım", muhur: "Mühür", hesap: "Bir yıl sonra", parti: "Evde misafir", tarz: "Sokağın şıkı" };
/** What has come up, laid out. */
export function mahView(w: World): View | null {
  const at = w.player.career.at!,
    [k] = partsOf(at),
    q = of(k),
    t = q.tale(w, at);
  if (!t) return null;
  const say = (x: string): string => q.fill(w, at, x);
  return { k: "mah", title: HEAD[k] ?? "", who: q.face(w, at), text: say(t.text), ways: waysOf(w.player, t.ways, say, /!(?:girdi|basi|borclu|veda)/) };
}
/** What the player alone can answer: who comes to live in one's house, whose seal it is, a last evening. */
export const mahOwn = (at: At): boolean => at.score === 1;
export function mahAct(w: World, id: string, ok: boolean): string {
  const at = w.player.career.at!,
    [k] = partsOf(at);
  w.player.done.mah = (w.player.done.mah ?? 0) + 1;
  return of(k).act(w, at, Number(id), ok);
}
export function quarterMinute(w: World, m: number): void {
  if (m % 5) return;
  const q = w.player.mah;
  voteMinute(w, m);
  shelfMinute(w, m);
  if (!q) return;
  petMinute(w, q, m);
  clubMinute(w, q, m);
  partyMinute(w, q, m);
}
/** For the agenda. */
export const quarterDates = (w: World): { id: string; m: number; title: string; note: string; heavy?: boolean }[] => (w.player.mah ? [...petDates(w), ...clubDates(w), ...voteDates(w), ...partyDates(w)] : []);
/** Why a year cannot be let go by just now. */
export function quarterYear(w: World): string {
  const q = w.player.mah;
  if (q?.parti) return "Eve misafir çağırdın; önce o akşam.";
  if (q?.secim && q.secim.st === 2 && q.secim.ben === "sen") return "Seçime adaysın; sandık senden önce açılmaz.";
  if (q?.muhur) return "Mühür sende; bir yıl kapalı kalan muhtarlık olmaz.";
  return "";
}
