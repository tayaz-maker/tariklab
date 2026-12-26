// Whoever saw it. A charge that somebody looked on at carries their name; they can be asked, helped, frightened or sent to their mother's for a
// month, and every one of those has its price and may come out after all. Somebody fond of the player has seen nothing by themselves. And the
// line to Komiser Kenan: a word now and then, an envelope by the month, a warning the day before; a line that is cut opens old drawers. What
// is said is in world/crime/witness.ts. It comes after the first screen (core/late.ts).
import type { ConvoOpt, Law, Msg, Npc, World } from "../../core/types.ts";
import { DAY, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { q25, tl } from "../../core/money.ts";
import { rnd2 } from "../../core/rng.ts";
import { ASK, FRIEND, HOW, LINE, SLIP } from "../../world/crime/witness.ts";
import { CRIMES, record } from "./crime.ts";
import { rumour } from "../people/gossip.ts";
import { remember } from "../people/memory.ts";
import { hasNumber, text } from "../phone.ts";
import { train } from "../rpg.ts";
import { hush } from "./shade.ts";
import { bump } from "../stats.ts";
import { chanceOf } from "../people/story.ts";
import { tanikPay, tarzYaz } from "./ad.ts";
import { kayitOptions, kayitTalk } from "./tani.ts";
import { armed } from "../body/vice.ts";

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const one = <T>(w: World, l: readonly T[]): T => l[Math.floor(rnd2(w) * l.length)];
type Charge = Law["charges"][number];
type How = keyof typeof ASK;
/** What this one saw, if it still stands: the worst of it first. */
export const sawOf = (w: World, id: string): Charge | undefined => w.player.law.charges.filter((c) => c.who === id && !c.sus).sort((a, b) => CRIMES[b.k].weight * b.proof - CRIMES[a.k].weight * a.proof)[0];
/** What it costs to be of help: by how bad a thing it was. */
export const price = (c: Charge): number => q25(110 + CRIMES[c.k].weight * 120);
export const FARE = 950;
export const GONE = 35 * DAY;
/** How each of them comes off. */
export function chance(w: World, n: Npc, how: How): number {
  const p = w.player,
    rel = n.rel.player ?? 0;
  if (how === "rica") return clamp(chanceOf(p, { attr: "karizma", diff: 6 }) + rel / 160 + tanikPay(p, how), 0.03, 0.92);
  if (how === "korku") return clamp(0.22 + p.law.racon / 130 + p.stats.guc / 260 + armed(p) * 0.06 - (n.age > 64 ? 0.08 : 0) + tanikPay(p, how), 0.08, 0.9);
  return 1;
}
export function witnessOptions(w: World, n: Npc): ConvoOpt[] {
  const c = sawOf(w, n.id),
    m = minuteOf(w);
  if (!c || (c.no ?? 0) > m) return kayitOptions(w, n);
  const pc = (how: How): string => `  🎲 %${Math.round(chance(w, n, how) * 100)}`;
  return [
    { id: "tanik:rica", label: `${ASK.rica.label}${pc("rica")}` },
    { id: "tanik:borc", label: `${ASK.borc.label} · ${tl(price(c))}` },
    { id: "tanik:korku", label: `${ASK.korku.label}${pc("korku")}` },
    ...(CRIMES[c.k].weight >= 3 ? [{ id: "tanik:yol", label: `${ASK.yol.label} · ${tl(FARE)}` }] : []),
    ...kayitOptions(w, n),
  ];
}
export function witnessTalk(w: World, n: Npc, what: string): string {
  if (what.startsWith("kayit-")) return kayitTalk(w, n, what.slice(6));
  const p = w.player,
    m = minuteOf(w),
    c = sawOf(w, n.id),
    how = what as How;
  if (!c || !ASK[how]) return "";
  const say = (l: string[]): string => one(w, l).replaceAll("{t}", n.title);
  if (how === "borc" || how === "yol") {
    const v = how === "yol" ? FARE : price(c);
    if (!hush(w, v, "tanık")) return `${tl(v)} yok. ${n.title} cebine baktı, sonra yüzüne.`;
    n.money += how === "borc" ? v : 0;
  }
  const ok = rnd2(w) < chance(w, n, how);
  if (how === "rica") train(w, "karizma", ok ? 6 : 3);
  if (how === "korku") tarzYaz(w, "sert", 1.4);
  if (!ok) {
    c.no = m + 14 * DAY;
    if (how === "korku") {
      n.rel.player = clamp((n.rel.player ?? 0) - 35, -100, 100);
      remember(w, n, "tehdit", -8);
      rumour(w, "tehdit", "sen", `${p.name}, ${n.title} konuşmasın diye üstüne yürümüş.`, -5);
      c.proof = Math.min(0.99, c.proof + 0.12); // never less than it was: a wrist may have said a word as well (sim/body/saat.ts)
      record(w, "harac", 0.6, 12);
    } else n.rel.player = clamp((n.rel.player ?? 0) - 6, -100, 100);
    return say(ASK[how].no);
  }
  c.sus = { how, m, was: c.proof };
  c.proof = r3(c.proof * { rica: 0.45, borc: 0.38, korku: 0.32, yol: 0.15 }[how]);
  if (how === "korku") {
    n.rel.player = clamp((n.rel.player ?? 0) - 28, -100, 100);
    remember(w, n, "tehdit", -6);
    bump(p, "maneviyat", -3);
    p.law.racon = clamp(p.law.racon + 1, 0, 100);
  } else if (how === "borc") {
    n.rel.player = clamp((n.rel.player ?? 0) + 3, -100, 100);
    bump(p, "maneviyat", -1);
  } else if (how === "yol") {
    n.hidden = "away";
    n.path = [];
    n.pi = 0;
    n.act = { type: "away", until: m + GONE } as Npc["act"];
    n.goal = null;
    w.convo = null;
  }
  return say(ASK[how].ok);
}
const r3 = (v: number): number => Math.round(v * 1000) / 1000;
/** Who saw what, for whoever keeps the list. */
export function witnessLines(w: World): [string, string][] {
  return w.player.law.charges.filter((c) => c.who).map((c): [string, string] => [w.npcs.find((n) => n.id === c.who)?.title ?? "Biri", `${CRIMES[c.k].label.toLocaleLowerCase("tr")} · ${c.sus ? HOW[c.sus.how] : c.proof >= 0.8 ? "çok iyi görmüş" : c.proof >= 0.5 ? "görmüş" : "gördüğünü sanıyor"}`]);
}
/** A charge has just been written down, and this one was looking. Somebody who is fond of the player saw it differently. */
export function lookedOn(w: World, c: Charge, n: Npc): void {
  const m = minuteOf(w);
  c.who = n.id;
  if ((n.rel.player ?? 0) < 60) return;
  c.sus = { how: "rica", m, was: c.proof };
  c.proof = r3(c.proof * 0.6);
  if (hasNumber(w, n.id)) w.player.phone.f[`gordu:${n.id}`] = m;
}

// ---- the commissioner ------------------------------------------------------------------------------------------------------------------------------------
export const ENVELOPE = 520;
const lineOf = (w: World): Law["hat"] => w.player.law.hat;
/** Whether he looks the other way just now. */
export const covered = (w: World, m = minuteOf(w)): boolean => (w.player.law.hat?.paid ?? 0) > m;
export function copOptions(w: World, n: Npc): ConvoOpt[] {
  if (n.id !== "kenan") return [];
  const p = w.player,
    m = minuteOf(w),
    h = lineOf(w);
  if (!h) return (p.law.racon >= 10 || p.stats.nufuz >= 18) && (p.phone.f.hatyok ?? 0) < m ? [{ id: "tanik:kur", label: `${LINE.kur.label}  🎲 %${Math.round(lineChance(w, n) * 100)}` }] : [];
  return [
    ...(h.said + 9 * DAY < m ? (["keten", "bulut"] as const).map((r) => ({ id: `tanik:bilgi-${r}`, label: r === "keten" ? "Keten Necmi için bir şey duydum" : "Bulut Ferdi için bir şey duydum" })) : []),
    ...(h.paid < m + 3 * DAY ? [{ id: "tanik:zarf", label: `${LINE.zarf.label} · ${tl(ENVELOPE)}` }] : []),
    { id: "tanik:mesafe", label: LINE.mesafe.label },
  ];
}
const lineChance = (w: World, n: Npc): number => clamp(chanceOf(w.player, { attr: "karizma", diff: 6 }) + (n.rel.player ?? 0) / 150 + w.player.stats.nufuz / 250 - w.player.law.sabika * 0.05, 0.05, 0.9);
export function copTalk(w: World, n: Npc, what: string): string {
  const p = w.player,
    l = p.law,
    m = minuteOf(w);
  if (what === "kur") {
    if (l.hat) return "";
    const ok = rnd2(w) < lineChance(w, n);
    train(w, "karizma", ok ? 8 : 3);
    if (!ok) {
      p.phone.f.hatyok = m + 20 * DAY;
      return LINE.kur.no;
    }
    l.hat = { since: m, paid: m + 10 * DAY, said: m - 10 * DAY, miss: 0 };
    n.rel.player = clamp((n.rel.player ?? 0) + 6, -100, 100);
    p.done.hat = 1;
    return LINE.kur.ok;
  }
  const h = l.hat;
  if (!h) return "";
  if (what.startsWith("bilgi-")) {
    const r = what.slice(6) as "keten" | "bulut";
    if (h.said + 9 * DAY > m || !w.rivals[r]) return "";
    h.said = m;
    l.heat = Math.max(0, l.heat - 16);
    n.rel.player = clamp((n.rel.player ?? 0) + 5, -100, 100);
    w.rivals[r].men = Math.max(2, w.rivals[r].men - 1);
    for (const t of Object.values(w.turf)) if (t.who === r) t.grip = clamp(t.grip - 8, 5, 100);
    if (rnd2(w) < 0.16) {
      l.racon = clamp(l.racon - 8, 0, 100);
      w.rivals[r].kin = clamp(w.rivals[r].kin + 26, 0, 100);
      for (const q of p.crew.hands) q.sadik = clamp(q.sadik - 7, 0, 100);
      return `${LINE.bilgi[r]} ${LINE.bilgi.sizdi}`;
    }
    return LINE.bilgi[r];
  }
  if (what === "zarf") return envelope(w, n);
  if (what === "mesafe") {
    cut(w, m);
    return LINE.mesafe.ok;
  }
  return "";
}
function envelope(w: World, n: Npc | undefined): string {
  const p = w.player,
    h = p.law.hat,
    m = minuteOf(w);
  if (!h) return "";
  if (!hush(w, ENVELOPE, "zarf")) return `${tl(ENVELOPE)} yok. Boş zarf da zarftır, ama anlaşılır.`;
  h.paid = Math.max(m, h.paid) + 30 * DAY;
  h.miss = 0;
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + 3, -100, 100);
  bump(p, "maneviyat", -1);
  return one(w, LINE.zarf.ok);
}
/** The line is cut: what lay in the drawer comes out of it. */
function cut(w: World, m: number, soon = 5): void {
  const l = w.player.law;
  delete l.hat;
  if (l.arsiv?.length) l.acil = m + soon * DAY;
}
/** The answer to what he writes. */
export function lineAnswer(w: World, _q: Msg, opt: string): string {
  const n = w.npcs.find((q) => q.id === "kenan");
  if (opt === "zarf") return envelope(w, n);
  const h = w.player.law.hat;
  if (h && ++h.miss >= 2) cut(w, minuteOf(w), 2);
  return LINE.zarf.yok;
}

// ---- once a day ------------------------------------------------------------------------------------------------------------------------------------------
/** What nobody can prove is put away, and not thrown away. */
export function shelve(w: World, list: Charge[]): void {
  const l = w.player.law;
  l.arsiv = [...(l.arsiv ?? []), ...list.filter((c) => CRIMES[c.k].weight >= 2).map((c) => ({ k: c.k, m: c.m, proof: Math.max(0.35, c.sus?.was ?? c.proof) }))].slice(-4);
}
export function witnessMinute(w: World, m: number): void {
  const p = w.player,
    l = p.law,
    tod = todOf(m);
  if (tod === hm(9, 40)) for (const id of Object.keys(p.phone.f).filter((q) => q.startsWith("gordu:"))) {
    delete p.phone.f[id];
    text(w, id.slice(6), one(w, FRIEND), { kind: "bilgi" });
  }
  if (tod === hm(12, 10)) {
    // sooner or later somebody says it aloud: the frightened first, the one who was only asked last
    for (const c of l.charges) if (c.sus && c.who && m - c.sus.m > 3 * DAY && rnd2(w) < { rica: 0.002, borc: 0.006, korku: 0.013, yol: 0.001 }[c.sus.how]!) {
      const n = w.npcs.find((q) => q.id === c.who);
      c.proof = r3(Math.min(0.95, c.sus.was + 0.08));
      delete c.sus;
      c.no = m + 30 * DAY;
      l.heat = clamp(l.heat + 9, 0, 100);
      w.feed.push({ m, text: one(w, SLIP).replaceAll("{t}", n?.title ?? "Biri") });
    }
    if (l.acil && m >= l.acil) {
      const c = l.arsiv?.pop();
      delete l.acil;
      if (c) {
        l.charges.push({ ...c, m });
        l.heat = clamp(l.heat + 14, 0, 100);
        w.feed.push({ m, text: LINE.acildi });
        if (!w.convo && !p.held) w.toast = { text: LINE.acildi, tick: w.tick };
      }
    }
  }
  const h = l.hat;
  if (!h || p.held) return;
  if (h.hi !== dayOf(m) && !w.convo && !w.chase) {
    const n = w.npcs.find((q) => q.id === "kenan");
    if (n && !n.hidden && Math.hypot(n.x - p.x, n.y - p.y) < 2.4) {
      h.hi = dayOf(m);
      if (rnd2(w) < 0.4) w.toast = { text: one(w, LINE.selam), tick: w.tick };
    }
  }
  if (tod === hm(10, 50)) {
    if (h.paid > m) {
      // a word the day before, whenever there is one to be had
      if (l.heat >= 30 && (h.warn ?? 0) + 6 * DAY < m) {
        h.warn = m;
        text(w, "kenan", one(w, LINE.uyari), { kind: "bilgi" });
      }
      if (dayOf(m) - dayOf(h.since) > 40 && rnd2(w) < 0.0022) {
        cut(w, m, 3);
        l.charges.push({ k: "rusvet", m, proof: 0.55 });
        l.heat = clamp(l.heat + 18, 0, 100);
        w.feed.push({ m, text: LINE.mufettis });
        if (!w.convo) w.toast = { text: LINE.mufettis, tick: w.tick };
      }
    } else if ((h.ask ?? 0) + 12 * DAY < m) {
      h.ask = m;
      text(w, "kenan", one(w, LINE.sor), { kind: "hat", until: m + 3 * DAY, opts: [{ id: "zarf", label: `Zarfı yolla · ${tl(ENVELOPE)}` }, { id: "yok", label: "Bu ay yok" }] });
    }
  }
}
