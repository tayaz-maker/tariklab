// Infections that go from one to another: caught on a night out, silent more often than not, found only by whoever looks. Each keeps its own time
// (world/body/bulas.ts); a condom takes most of the chance away and never all of it; a week's treatment ends three of the four, and the fourth comes
// back when it likes, less often every year. Whoever lives with somebody shares it with them, and has to decide whether to say so. `body.ill`,
// which older lives have, is what it always was: that one can feel something. New chances are drawn from the second dice.
import type { World } from "../../core/types.ts";
import { DAY, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, rnd2 } from "../../core/rng.ts";
import { tl } from "../../core/money.ts";
import { dative } from "../../core/suffix.ts";
import { BULAS, HABER, SIRA, SOZ, TAHLIL, type Bulas } from "../../world/body/bulas.ts";
import type { Action, Group } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { bump } from "../stats.ts";
import { text } from "../phone.ts";

type Tasi = NonNullable<World["player"]["bulas"]>[number];
const listOf = (w: World): Tasi[] => (w.player.bulas ??= []);
export const tasir = (w: World, k: string): Tasi | undefined => w.player.bulas?.find((q) => q.k === k);
/** Somebody one shares a bed with. */
const es = (w: World) => (w.player.love.stage >= 2 && w.player.love.who ? w.npcs.find((n) => n.id === w.player.love.who) : undefined);

/** A night with somebody: how likely they had something, whether there was a condom in between. Returns what was caught, or "". */
export function gece(w: World, odds: number, kondom: boolean): Bulas | "" {
  // the dice are thrown for every such night, whatever comes of it
  const a = rnd2(w),
    b = rnd2(w),
    c = rnd2(w);
  let left = b;
  const k = SIRA.find((q) => (left -= BULAS[q].pay) <= 0) ?? "klamidya";
  if (a >= odds * (kondom ? 1 - BULAS[k].koruma : 1) || tasir(w, k)) return "";
  kap(w, k, c);
  return k;
}
/** It is in one now. `r` decides when it shows, and whether it ever does. */
export function kap(w: World, k: Bulas, r: number): void {
  const p = w.player,
    d = BULAS[k],
    day = dayOf(minuteOf(w)),
    quiet = d.sessiz[p.bio.sex === "k" ? "k" : "e"],
    // the rest of the number says how soon: near the usual day, seldom far from it
    u = r < quiet ? 0 : (r - quiet) / (1 - quiet),
    [lo, mid, hi] = d.kulucka;
  listOf(w).push({ k, gun: day, bas: r < quiet ? 0 : day + Math.round(u < 0.6 ? lo + (mid - lo) * (u / 0.6) : mid + (hi - mid) * ((u - 0.6) / 0.4) ** 2) });
}
/** Once a day, before breakfast. */
export function bulasMinute(w: World, m: number): void {
  const p = w.player;
  // from before there were four of them: whoever felt something had caught something
  if (p.body.ill && !p.bulas?.length) p.bulas = [{ k: "belso", gun: dayOf(m) - 6, bas: dayOf(m) - 1, hal: 1, sus: dayOf(m) + 400 }];
  if (!p.bulas || todOf(m) !== hm(6, 20)) return;
  const day = dayOf(m),
    home = es(w);
  for (const q of [...p.bulas]) {
    const d = BULAS[q.k as Bulas],
      past = day - q.gun;
    if (q.ted) {
      // treated: a week, and it is over; the fourth only lies down
      if (day - dayOf(q.ted) >= 7 && q.k !== "ucuk") {
        p.bulas = p.bulas.filter((x) => x !== q);
        w.toast = { text: SOZ.bitti, tick: w.tick };
        // whoever was not told still has it, and gives it back
        if (home && q.es && !q.soyledi) kap(w, q.k as Bulas, 0.985);
        continue;
      }
      if (q.k !== "ucuk") continue;
    }
    if (q.bas && day === q.bas) {
      const again = (q.hal ?? 0) > 0;
      q.hal = (q.hal ?? 0) + 1;
      q.sus = day + (q.k === "frengi" ? 24 + Math.floor(hash(w.seed, day, 7411) * 18) : q.k === "ucuk" ? (again ? 4 : 11) : 400);
      w.toast = { text: again ? d.sonra : d.belirti, tick: w.tick };
      bump(p, "moral", again ? -3 : -6);
    }
    if (q.sus && day === q.sus) {
      delete q.sus;
      if (q.k === "frengi" && !q.ted) {
        // the sore closes by itself; what was in it does not go away
        if (q.hal === 1) w.toast = { text: SOZ.kapandi, tick: w.tick };
        if (q.hal === 1) q.bas = day + 20 + Math.floor(hash(w.seed, day, 7413) * 60);
      }
      // four or five times in the first year, and then less and less; seldom for whoever keeps the box
      if (q.k === "ucuk") q.bas = day + Math.round((34 + hash(w.seed, day, 7415) * 46) * (1 + (past / 365) * 0.7) * (q.ted ? 2.2 : 1));
    }
    // to the one at home, in so many nights
    if (home && !q.es && !q.ted && past > 3 && rnd2(w) < (d.gecer / 30) * (p.love.wantKids ? 1 : 0.6)) q.es = m;
    if (home && q.es && !q.soyledi && !q.ted && day - dayOf(q.es) === 24 && hash(w.seed, dayOf(q.es), 7417) < 0.5) {
      // they have been to the doctor themselves
      q.soyledi = 1;
      p.love.huzur = Math.max(0, p.love.huzur - 24);
      p.love.caught = p.love.caught || p.love.stage === 4;
      bump(p, "moral", -8);
      w.toast = { text: SOZ.eszaman.replace("{a}", home.title), tick: w.tick };
    }
  }
  // left alone for half a year two of them leave something behind that nobody sees
  if (p.bulas.some((q) => (q.k === "belso" || q.k === "klamidya") && !q.ted && day - q.gun === 180)) p.done.bulasIz = 1;
  p.body.ill = p.bulas.some((q) => !!q.sus && !q.ted);
  if (p.done.tahlil && day - dayOf(p.done.tahlil) === 2) text(w, "kosehan", SOZ.mesaj, { until: m + 30 * DAY });
}
/** Something that is felt, or known and not over: whoever has it is sent to the doctor first at a door that keeps its rules. */
export const onceDoktor = (w: World): boolean => (w.player.bulas ?? []).some((q) => !!q.sus || (!!q.ad && !q.ted) || (!!q.ted && dayOf(minuteOf(w)) - dayOf(q.ted) < 7));
/** Whether there is an answer waiting at the desk. */
export const sonucVar = (w: World): boolean => !!w.player.done.tahlil && dayOf(minuteOf(w)) - dayOf(w.player.done.tahlil) >= 2;
/** What the desk on the ground floor offers about it. */
export function tahlilGrup(w: World): Group {
  const p = w.player,
    home = es(w),
    all = p.money + p.fin.bank,
    waits = !!p.done.tahlil,
    known = (p.bulas ?? []).filter((q) => q.ad && !q.ted),
    tell = (p.bulas ?? []).filter((q) => q.ad && !q.soyledi && !q.sustu),
    a: Action[] = [];
  if (sonucVar(w)) a.push({ id: "sonuc", label: "Tahlil sonucunu öğren" });
  else a.push({ id: "tahlil", label: `Bulaşıcı hastalık tahlili · ${tl(TAHLIL)}`, ...(waits ? { off: "Sonucu bekliyorsun." } : all < TAHLIL ? { off: "Yetmiyor." } : {}) });
  for (const q of known) a.push({ id: `sag:${q.k}`, label: `Tedavi: ${BULAS[q.k as Bulas].ad.toLocaleLowerCase("tr")} · ${tl(BULAS[q.k as Bulas].bedel)}`, ...(all < BULAS[q.k as Bulas].bedel ? { off: "Yetmiyor." } : {}) });
  if (home && tell.length) a.push({ id: "soyle", label: HABER.soyle[0].replace("{d}", dative(home.title)) }, { id: "sus", label: HABER.sus[0] });
  return { title: "Kapalı zarf", note: "Çoğu belirti vermez; tek yolu bakmak. İsim sorulmaz, yüz de ezberlenmez.", actions: a };
}
/** What a yearly check brings to light of what never said a word. */
export function yillikTahlil(w: World): string {
  const day = dayOf(minuteOf(w)),
    seen = (w.player.bulas ?? []).filter((q) => !q.ted && !q.ad && day - q.gun >= BULAS[q.k as Bulas].kulucka[1]);
  for (const q of seen) q.ad = 1;
  return seen.map((q) => BULAS[q.k as Bulas].soz).join(" ");
}
export function tahlilAct(w: World, id: string): string {
  const p = w.player,
    [verb, k] = id.split(":"),
    list = listOf(w);
  if (verb === "tahlil") {
    if (p.done.tahlil || !fromPurse(w, TAHLIL, "sağlık")) return "Yetmiyor.";
    p.done.tahlil = minuteOf(w);
    return SOZ.verdin;
  }
  if (verb === "sonuc") {
    if (!sonucVar(w)) return "Daha çıkmadı.";
    const from = dayOf(p.done.tahlil);
    delete p.done.tahlil;
    // what was in its first weeks on that day does not show in the blood yet
    const seen = list.filter((q) => !q.ted && from - q.gun >= (q.k === "frengi" ? BULAS.frengi.kulucka[1] : 1)),
      early = list.some((q) => !q.ted && !seen.includes(q));
    if (!seen.length) return `${SOZ.temiz}${early ? SOZ.erken : ""}`;
    for (const q of seen) q.ad = 1;
    return `${seen.map((q) => BULAS[q.k as Bulas].soz).join(" ")}${early ? SOZ.erken : ""}`;
  }
  if (verb === "sag") {
    const q = list.find((x) => x.k === k && x.ad && !x.ted),
      d = BULAS[k as Bulas];
    if (!q || !fromPurse(w, d.bedel, "sağlık")) return "Yetmiyor.";
    q.ted = minuteOf(w);
    if (q.k !== "ucuk") delete q.sus;
    p.body.ill = list.some((x) => !!x.sus && !x.ted);
    p.done.tedavi = (p.done.tedavi ?? 0) + 1;
    return `${d.tedavi}${es(w) && q.es && !q.soyledi ? ` ${SOZ.geri}` : ""}`;
  }
  const home = es(w);
  if (!home) return "";
  if (verb === "soyle") {
    for (const q of list) if (q.ad) q.soyledi = 1;
    p.love.huzur = Math.max(0, p.love.huzur - 14);
    bump(p, "moral", -3);
    home.rel.player = Math.max(-100, (home.rel.player ?? 0) - 6);
    return HABER.soyle[1];
  }
  if (verb === "sus") {
    for (const q of list) if (q.ad) q.sustu = 1;
    p.love.huzur = Math.max(0, p.love.huzur - 2);
    return HABER.sus[1];
  }
  return "";
}
/** What the routine would go to the ground floor for (sim/body/clinic.ts: errandThere). */
export function tahlilErrand(w: World): string {
  const p = w.player,
    all = p.money + p.fin.bank;
  if (sonucVar(w)) return "sonuc";
  const q = (p.bulas ?? []).find((x) => x.ad && !x.ted);
  if (q) return all >= BULAS[q.k as Bulas].bedel + 20 ? `sag:${q.k}` : "";
  return p.body.ill && !p.done.tahlil && all >= TAHLIL + 40 && (p.bulas ?? []).some((x) => x.sus && !x.ad) ? "tahlil" : "";
}
/** A line for the page on one's own body. */
export const bulasSatir = (w: World): [string, string][] => (w.player.bulas ?? []).filter((q) => q.ad).map((q) => [BULAS[q.k as Bulas].ad, q.ted ? (q.k === "ucuk" ? "susuyor, kutusu dolapta" : "tedavi sürüyor") : "tedavi bekliyor"]);
