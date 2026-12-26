// Rooms with a day of the week on the door. One belongs to at most three; the hour stands in the agenda, one is walked there like to work, sits down, and
// something happens; the bond with a room grows by being there and goes by staying away. One can open one's own with three people who are fond of one.
// The words are in world/play/club.ts. It comes after the first screen (core/late.ts).
import type { Quarter, World } from "../../core/types.ts";
import { DAY, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { kapaliMi } from "../../core/genelge.ts";
import { DAY_NAMES } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { hash, rnd2 } from "../../core/rng.ts";
import { KENDI, KULUPLER, KUR, type Kulup } from "../../world/play/club.ts";
import { ERTELE } from "../../world/time/donem.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { Face } from "../work/career.ts";
import type { View as Sheet } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { say } from "../people/npc.ts";
import { text } from "../phone.ts";
import { ask, mahOf, partsOf, type At } from "../street/quarter.ts";
import { train } from "../rpg.ts";
import { bump } from "../stats.ts";
import { clamp, leave, who } from "../people/told.ts";
import { hold } from "../body/vice.ts";

export const clubOf = (id: string): Kulup | undefined => KULUPLER.find((k) => k.id === id);
/** Where each of them meets: a step from the door. */
export const PLACE: Record<string, [number, number]> = { pasaj: [17.5, 10.5], cay: [9.5, 16.5], rihtim: [30.5, 25.5], meydan: [24.5, 20.5], hamam: [90.5, 10.5], muhtar: [98.5, 10.5] };
/** One's own club meets in the tea garden, at eight. */
const OWN_AT = hm(20);
const ownOf = (q: Quarter): (typeof KUR)[number] | undefined => KUR.find((k) => k.id === q.kur?.id);
export const MOST = 3;
type Call = { m: number; x: number; y: number; name: string; label: string; id: string };
/** The next hour of any of them that one has not been at yet. */
export function clubCall(w: World): Call | null {
  const q = w.player.mah,
    m = minuteOf(w);
  if (!q || kapaliMi(m)) return null; // a chair at home, a square on a screen (clubMinute)
  const out: Call[] = [],
    put = (id: string, gun: number, saat: number, son: number, at: [number, number], name: string): void => {
      for (let d = dayOf(m); d < dayOf(m) + 9; d++)
        if (dowOf(d * DAY) === gun && son !== d && d * DAY + saat > m - 30) return void out.push({ m: d * DAY + saat, x: at[0], y: at[1], name, label: "Toplantıya gir", id });
    };
  for (const id in q.kulup) {
    const k = clubOf(id);
    if (k) put(id, k.gun, k.saat, q.kulup[id].son, PLACE[k.yer], k.ad);
  }
  const own = ownOf(q);
  if (own && q.kur) put("kur", own.gun, OWN_AT, q.kur.son, PLACE.cay, own.ad);
  return out.sort((a, b) => a.m - b.m)[0] ?? null;
}
/** The one whose door is open just now. */
export function clubNow(w: World): Call | null {
  const c = clubCall(w),
    m = minuteOf(w);
  return c && m >= c.m - 20 && m <= c.m + 30 ? c : null;
}
/** In through the door: something of the evening is asked, and then it goes by. */
export function clubDo(w: World): string {
  const c = clubNow(w),
    q = mahOf(w),
    m = minuteOf(w);
  if (!c) return "";
  const had = c.id === "kur" ? q.kur!.had : q.kulup[c.id].had,
    n = c.id === "kur" ? q.kur!.n : q.kulup[c.id].n,
    all = c.id === "kur" ? KENDI : clubOf(c.id)!.sahne,
    fits = all.filter((t) => !(t.id === "baskan" && (n < 12 || q.kulup[c.id]?.basi)) && !(t.id === "yil" && n < 14)),
    left = fits.filter((t) => !had.includes(t.id)),
    t = (left.length ? left : fits)[Math.floor(rnd2(w) * (left.length || fits.length))];
  if (!left.length) had.splice(0);
  had.push(t.id);
  ask(w, c.id === "kur" ? "kur:" : `kulup:${c.id}`, t.id, m);
  return "";
}

// ---- the evening ---------------------------------------------------------------------------------------------------------------------------------------------
export const clubTale = (_w: World, at: At): Tale | undefined => {
  const [k, a] = partsOf(at);
  return (k === "kur" ? KENDI : clubOf(a)?.sahne)?.find((t) => t.id === at.what);
};
const members = (w: World, at: At): string[] => {
  const [k, a] = partsOf(at);
  return k === "kur" ? (w.player.mah?.kur?.uye ?? []) : (clubOf(a)?.uyeler ?? []);
};
const uyeOf = (w: World, at: At): string => {
  const l = members(w, at).filter((id) => who(w, id));
  return l[Math.floor(hash(w.seed, at.m, 9601) * l.length)] ?? "";
};
export function clubFace(w: World, at: At): Face {
  const [k, a] = partsOf(at),
    n = who(w, k === "kur" ? uyeOf(w, at) : (clubOf(a)?.bas ?? "")),
    p = w.player;
  return n ? { name: n.title, look: n.look } : { name: p.name, look: p.look };
}
export const clubFill = (w: World, at: At, t: string): string => {
  const [k, a] = partsOf(at),
    q = w.player.mah;
  return t.replaceAll("{uye}", who(w, uyeOf(w, at))?.title ?? "Biri").replaceAll("{kulup}", k === "kur" && q ? (ownOf(q)?.ad ?? "Kulüp") : (clubOf(a)?.ad ?? "Kulüp")).replaceAll("{sen}", w.player.name);
};
export function clubAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    q = mahOf(w),
    m = minuteOf(w),
    [k, a] = partsOf(at),
    x = clubTale(w, at)?.ways[way],
    b = k === "kur" ? q.kur : q.kulup[a],
    c = clubOf(a);
  if (!x || !b) return "";
  const said = clubFill(w, at, ok ? x[2] : (x[4] ?? x[2])),
    guests = members(w, at);
  p.career.at = null;
  const out = leave(w, (ok ? x[3] : x[5]) ?? "", undefined, (word) => {
    if (word === "basi" && k === "kulup") q.kulup[a].basi = 1;
    else if (word === "sokak") {
      q.f.guzel = (q.f.guzel ?? 0) + 1;
      say(w, m, `${c?.ad ?? "Dernek"} sokakta bir şey güzelleştirmiş; yanından geçen yavaşlıyormuş.`);
    } else {
      const n = who(w, word === "uye" ? uyeOf(w, at) : word);
      if (n) n.rel.player = clamp((n.rel.player ?? 0) + 8, -100, 100);
    }
  }, (letter, v) => {
    if (letter === "b") b.bag = clamp(b.bag + v, 0, 100);
    else if (letter === "u") train(w, "beden", 4 * v);
  });
  b.n++;
  b.son = dayOf(m);
  b.bag = clamp(b.bag + 3, 0, 100);
  if ("kaci" in b) b.kaci = 0;
  for (const id of c ? [c.bas, ...guests] : guests) {
    const n = who(w, id);
    if (n) n.rel.player = clamp((n.rel.player ?? 0) + ("basi" in b && b.basi ? 1.8 : 1.2), -100, 100);
  }
  train(w, c?.attr ?? ownOf(q)?.attr ?? "karizma", 5);
  bump(p, "sosyallik", 0.7);
  if (a === "dernek") bump(p, "nufuz", 0.5);
  p.done.kulup = (p.done.kulup ?? 0) + 1;
  p.done.kulupDay = dayOf(m);
  if (!w.over) hold(w, "kulup", Math.max(20, (c?.sure ?? 75) - 10));
  return [said, out].filter(Boolean).join(" ");
}

// ---- joining, leaving, staying away ---------------------------------------------------------------------------------------------------------------------------------
export function joinWhy(w: World, id: string): string {
  const q = w.player.mah,
    k = clubOf(id);
  if (!k) return "yok";
  if (q?.kulup[id]) return "üyesin";
  if (Object.keys(q?.kulup ?? {}).length >= MOST) return "haftada üç kapı yeter";
  if (dayOf(minuteOf(w)) - (q?.f[`cik:${id}`] ?? -99) < 30) return "yeni ayrıldın";
  return "";
}
export function join(w: World, id: string): string {
  const k = clubOf(id),
    q = mahOf(w),
    m = minuteOf(w);
  if (!k || joinWhy(w, id)) return "";
  if (k.aidat && !fromPurse(w, k.aidat, "aidat")) return `Aidat ${tl(k.aidat)}. "İlk ayı veresiye olmuyor," dedi ${who(w, k.bas)?.title ?? "başkan"}.`;
  q.kulup[id] = { m, n: 0, kaci: 0, bag: 10, son: -1, had: [] };
  return `${k.gir} Her ${DAY_NAMES[k.gun].toLocaleLowerCase("tr")} ajandanda durur.`;
}
export function quit(w: World, id: string): string {
  const q = mahOf(w);
  if (id === "kur") {
    q.kur = null;
    return "Kulübü kapattın. Sandalyeler bir hafta daha aynı saatte geldi.";
  }
  if (!q.kulup[id]) return "";
  delete q.kulup[id];
  q.f[`cik:${id}`] = dayOf(minuteOf(w));
  return clubOf(id)!.cik;
}
/** Three who would come, and a name of one's own among the houses. */
export function founders(w: World): string[] {
  return w.npcs.filter((n) => (n.rel.player ?? 0) >= 25 && n.job?.route !== "devriye").sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0)).slice(0, 3).map((n) => n.id);
}
export const foundWhy = (w: World): string => (w.player.mah?.kur ? "bir tane açtın" : founders(w).length < 3 ? `üç dostun olsun (${founders(w).length})` : w.player.stats.itibar < 15 ? "itibar 15 ister" : "");
export function found(w: World, id: string): string {
  const k = KUR.find((x) => x.id === id),
    q = mahOf(w);
  if (!k || foundWhy(w)) return "";
  q.kur = { id, m: minuteOf(w), uye: founders(w), n: 0, bag: 12, son: -1, had: [] };
  return `${k.said} Kurucular: sen, ${q.kur.uye.map((x) => who(w, x)?.title).join(", ")}. Her ${DAY_NAMES[k.gun].toLocaleLowerCase("tr")}, sekizde, çay bahçesinde.`;
}
export function clubMinute(w: World, q: Quarter, m: number): void {
  if (todOf(m) !== hm(23, 30)) return;
  const p = w.player,
    d = dayOf(m),
    gone = ["cezaevi", "tutuklu", "asker", "memleket", "hastane"].includes(p.held ?? "");
  for (const id in q.kulup) {
    const k = clubOf(id),
      b = q.kulup[id];
    if (!k || dowOf(m) !== k.gun || b.son === d || b.m > m - DAY / 2) continue;
    if (kapaliMi(m) && !w.paper) {
      // on a screen: everybody is there, nobody can be heard
      if (!b.ekran) text(w, k.bas, ERTELE.kulup.replace("{ad}", k.ad), { kind: "bilgi" });
      b.ekran = 1;
      b.son = d;
      b.kaci = 0;
      b.bag = clamp(b.bag + 0.5, 0, 90);
      continue;
    }
    delete b.ekran;
    if (w.paper) {
      // in a year that is only told of one goes most of the time
      if (hash(w.seed, d, 9602) < 0.8) {
        b.n++;
        b.son = d;
        b.bag = clamp(b.bag + 1.2, 0, 90);
      }
      continue;
    }
    if (gone) continue; // the chair is kept
    b.kaci++;
    b.bag = clamp(b.bag - (b.kaci > 1 ? 7 : 3), 0, 100);
    if (b.kaci === 2) text(w, k.bas, `${k.ad} dün akşam bir sandalye eksikti. Sandalye soruyor, ben sormuyorum.`, { kind: "bilgi" });
    if (b.kaci >= 5) {
      delete q.kulup[id];
      q.f[`cik:${id}`] = d;
      text(w, k.bas, "Sandalyeni birine verdik. Gelirsen ayakta dur; bir sonraki hafta oturursun.", { kind: "bilgi" });
    }
  }
  const own = ownOf(q);
  if (own && q.kur && dowOf(m) === own.gun && !kapaliMi(m) && q.kur.son !== d && q.kur.m < m - DAY / 2 && !gone && !w.paper) {
    q.kur.bag = clamp(q.kur.bag - 9, 0, 100);
    if (q.kur.bag <= 0) {
      q.kur = null;
      text(w, "not", "Kulübün dağıldı. Son toplantıya kimse gelmedi; sen dahil.", { kind: "bilgi" });
    }
  }
  if (dayOf(m) % 30 === 5 && q.kulup.dernek) fromPurse(w, clubOf("dernek")!.aidat, "aidat");
}
export const clubDates = (w: World): { id: string; m: number; title: string; note: string }[] => {
  const q = w.player.mah!,
    m = minuteOf(w),
    out: { id: string; m: number; title: string; note: string }[] = [],
    next = (gun: number, saat: number, son: number): number => {
      let d = dayOf(m) + (todOf(m) > saat + 30 ? 1 : 0);
      while (dowOf(d * DAY) !== gun || d === son) d++;
      return d * DAY + saat;
    };
  for (const id in q.kulup) {
    const k = clubOf(id);
    if (k) out.push({ id: `kulup:${id}`, m: next(k.gun, k.saat, q.kulup[id].son), title: k.ad, note: k.yerde });
  }
  const own = ownOf(q);
  if (own && q.kur) out.push({ id: "kulup:kur", m: next(own.gun, OWN_AT, q.kur.son), title: own.ad, note: "çay bahçesinde; kapıyı sen açıyorsun" });
  return out;
};
const bond = (v: number): string => (v < 20 ? "yeni" : v < 45 ? "yerin belli" : v < 75 ? "sensiz başlanmıyor" : "bu oda biraz senin");
export const CLUBS = new Set(["kulup"]);
export function clubSheet(w: World): Sheet {
  const q = mahOf(w),
    why = foundWhy(w),
    own = ownOf(q);
  return {
    title: "Kulüpler", sub: "Kapısında bir gün yazan odalar. Saati gelince ajandana düşer; düzen açıksa ayakların bilir.", lines: [],
    groups: [
      ...(own && q.kur ? [{ title: own.ad, note: `Senin kulübün · her ${DAY_NAMES[own.gun].toLocaleLowerCase("tr")} 20.00 · ${q.kur.n ? `${q.kur.n} toplantı · ${bond(q.kur.bag)}` : "ilk toplantı bekliyor"}`, actions: [{ id: "kapat:kur", label: "Kulübü kapat" }] }] : []),
      ...KULUPLER.map((k) => {
        const b = q.kulup[k.id];
        return { title: k.ad, note: `${k.not}${b ? (b.n ? ` ${b.n} kere gittin; ${bond(b.bag)}${b.basi ? ", defter sende" : ""}.` : " Daha hiç gitmedin; sandalyen hazır.") : ""}`, actions: [b ? { id: `cik:${k.id}`, label: "Ayrıl" } : { id: `gir:${k.id}`, label: k.aidat ? `Katıl · ayda ${tl(k.aidat)}` : "Katıl", off: joinWhy(w, k.id) || undefined }] };
      }),
      ...(own ? [] : [{ title: "Kendi kulübünü aç", note: "Üç dostun kurucu olur. Haftada bir akşam; gelmezsen dağılır.", actions: KUR.map((k) => ({ id: `kur:${k.id}`, label: `${k.ad} · ${DAY_NAMES[k.gun].toLocaleLowerCase("tr")}`, off: why || undefined })) }]),
    ],
  };
}
export function clubPress(w: World, id: string): string {
  const [verb, a] = id.split(":");
  return verb === "gir" ? join(w, a) : verb === "cik" || verb === "kapat" ? quit(w, a) : verb === "kur" ? found(w, a) : "";
}
