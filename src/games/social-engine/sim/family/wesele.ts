// Two days of a wedding in Warsaw, after the twelve minutes at the registry (sim/family/wedding.ts: nikahGrup): a room is taken, a Saturday set; at five four
// things are asked one after another, on the Sunday at two one more; the envelopes pay for about as much as it has cost. Whoever is not there has not been
// there. Its words are in world/family/wesele.ts. It comes after the first screen. New chance: rnd2.
import type { Career, World } from "../../core/types.ts";
import { DAY, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { rnd2 } from "../../core/rng.ts";
import { tl } from "../../core/money.ts";
import { zlotyde } from "../../core/para.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import { SAHNE, SALON, WESELE } from "../../world/family/wesele.ts";
import { hold } from "../body/vice.ts";
import type { Group } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { clamp, leave, who } from "../people/told.ts";
import { bump, unwind } from "../stats.ts";
import { burasi, evSemti, ulkesi } from "../yer.ts";

type At = NonNullable<Career["at"]>;
type Ask = (id: string, what: string, own?: boolean) => void;
/** How long after the registry it can still be thought of. */
export const SURE = 90;
const lira = (zl: number, m: number): number => Math.round(zl / zlotyde(m));
const salonu = (w: World): (typeof SALON)[number] => SALON[w.player.wesele!.s];
export function weseleGrup(w: World): Group[] {
  const p = w.player, m = minuteOf(w), l = p.love;
  if (l.stage !== 4 || p.wesele || ulkesi(evSemti(w)) !== "pl" || dayOf(m) - dayOf(l.since) > SURE) return [];
  return [{ title: WESELE.baslik, note: WESELE.not, actions: SALON.map((s, i) => ({
    id: `nk:w${i}`, label: `${s.ad} · ${tl(lira(s.zl, m))}`, not: `${s.kisi} kişi`, ...(p.money + p.fin.bank < lira(s.zl, m) ? { off: "yetmiyor" } : {}),
  })) }];
}
export function weseleTut(w: World, i: number): string {
  const p = w.player, m = minuteOf(w), s = SALON[i];
  if (!s || p.wesele || !fromPurse(w, lira(s.zl, m), "aile")) return "Yetmiyor.";
  let g = dayOf(m) + 9;
  while (dowOf(g * DAY) !== 5) g++;
  p.wesele = { s: i, g, adim: 0 };
  return WESELE.kuruldu.replace("{salon}", s.ad).replace("{t}", dateText(g * DAY, false)).replace("{soz}", s.soz);
}
export const weseleTale = (at: At): Tale | undefined => SAHNE[Number(at.id.split(":")[1])];
export const weseleKim = (w: World) => who(w, w.player.love.who ?? "");
export function weseleAct(w: World, at: At, way: number, ok: boolean, ask: Ask): string {
  const p = w.player, q = p.wesele, i = Number(at.id.split(":")[1]), m = minuteOf(w), n = weseleKim(w), [, , iyi, fx, kotu, fxKotu] = SAHNE[i].ways[way];
  if (!q) return "";
  q.adim = i + 1;
  const tuttu = ok || !kotu, got = leave(w, tuttu ? fx : fxKotu!, n, () => undefined);
  if (n) p.love.huzur = clamp(p.love.huzur + 3, 0, 100);
  const soz = [tuttu ? iyi : kotu, got].filter(Boolean).join(" ");
  if (i < 3) {
    // the next of them comes at once: what has just been said is said on the way
    p.house.laf = soz;
    ask(`wesele:${i + 1}`, "wesele", true);
    return soz;
  }
  unwind(p, dayOf(m));
  if (i === 3) {
    const s = salonu(w), v = Math.round(lira(s.zl, m) * (0.72 + rnd2(w) * 0.5));
    p.money = Math.round((p.money + v) * 100) / 100;
    hold(w, "dugun", Math.max(60, (q.g + 1) * DAY + hm(2) - m));
    return `${soz} ${WESELE.zarf.replace("{tl}", tl(v))} ${WESELE.gece}`;
  }
  const s = salonu(w);
  q.bitti = 1;
  bump(p, "itibar", 1 + q.s);
  bump(p, "taninirlik", 1 + q.s);
  for (const k of p.family?.kin ?? []) if (k.alive) k.rel = clamp(k.rel + 5, 0, 100);
  w.feed.push({ m, text: WESELE.haber.replace("{p}", p.name).replace("{n}", n?.title ?? "eşi").replace("{kisi}", String(s.kisi)) });
  hold(w, "dugun", 240);
  return `${soz} ${WESELE.son}`;
}
/** The Friday says it once; the Saturday waits from five to eight, the Sunday from two to five. */
export function weseleMinute(w: World, m: number, ask: Ask): void {
  const p = w.player, q = p.wesele, gun = q ? dayOf(m) - q.g : 0, tod = todOf(m);
  if (!q || q.bitti || p.love.stage !== 4) return;
  if (gun === -1 && tod === hm(18)) w.toast = { text: WESELE.hatirlat, tick: w.tick };
  const vakti = (q.adim < 4 && gun === 0 && tod >= hm(17)) || (q.adim === 4 && gun === 1 && tod >= hm(14));
  if (vakti && !p.held && !p.sleepUntil && !p.career.at && !w.convo && !w.fight && ulkesi(burasi(w)) === "pl" && tod < (gun ? hm(17) : hm(20))) return ask(`wesele:${q.adim}`, "wesele", true);
  if ((q.adim < 4 && (gun > 0 || (gun === 0 && tod >= hm(20) && !p.career.at))) || gun > 1) {
    q.bitti = 1;
    if (q.adim >= 4) return; // the Saturday was enough for them
    p.love.huzur = clamp(p.love.huzur - 28, 0, 100);
    bump(p, "moral", -8);
    bump(p, "itibar", -2);
    w.toast = { text: WESELE.kacti.replace("{n}", String(salonu(w).kisi)), tick: w.tick };
  }
}
export const weseleDates = (w: World): { id: string; m: number; title: string; note: string }[] => {
  const q = w.player.wesele;
  return !q || q.bitti ? [] : [{ id: "wesele", m: q.adim < 4 ? q.g * DAY + hm(17) : (q.g + 1) * DAY + hm(14), title: q.adim < 4 ? "Düğünün" : "Düğünün ikinci günü", note: salonu(w).ad }];
};
