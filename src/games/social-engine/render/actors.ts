import { allHere } from "../core/late.ts";
import { extrasAt } from "../world/time/fairs.ts";
import { kosar } from "../sim/people/kopek.ts";
import { cekcek, olaydakiler } from "./olay.ts";
import { lantern, lanternInk } from "./feast.ts";
import type { Look, Npc, World } from "../core/types.ts";
import { hash, hashStr } from "../core/rng.ts";
import { maskeli } from "../core/genelge.ts";
import { stillAt } from "../core/season.ts";
import { SPOTS, isSheltered, venueAt, homeOfTier, homeSpots } from "../world/district.ts";
import { PEOPLE } from "../world/people.ts";
import { isGiysisi, yabanciUsta } from "./isgiysi.ts";
import { TOPS } from "./palette.ts";
import { CH } from "./buildings.ts";
import { bedroll, cot, sizeOf, type Dir, FEET, FH, FW, type Figure, type Pose, cat, dog, fallen, flare, halo, person, sleeper } from "./folk.ts";
import type { Fx } from "./fx.ts";
import { meetNow } from "../sim/street/garage.ts";
import { STANDERS } from "../world/street/garage.ts";
import { handOf, rivalLook, standers } from "../sim/crime/crew.ts";
import { inHours } from "../sim/work/shop.ts";
import { subeOf } from "../sim/work/sube.ts";
import { mudurOf } from "../world/money/mudur.ts";
import { L } from "../world/kisi.ts";
import { yerStanders } from "../sim/crime/yerkose.ts";
import { soulOf } from "../sim/family/household.ts";
import { BIT } from "../sim/body/wear.ts";
import { hex } from "./pix.ts";
import type { Cues, Scene } from "./frame.ts";
import { arrow, pennant, spark, umbrella } from "./sprites.ts";

/** The fight as the street last showed it: which round, when it changed, and who landed a blow. */
const brawl = { round: -1, at: 0, me: 0, them: 0, hp: 0, foe: 0, who: "", told: 0 };
/** A blow takes this long to arrive, and the answer to it this much longer. */
const WIND = 90,
  ANSWER = 470;
export type Brawl = { fx: number; fy: number; foe: [number, number]; strike: number; reel: number; fStrike: number; fReel: number; spark: number; me: boolean; flash: number; fFlash: number; mine: number; theirs: number; k: number };
/** Where a fight stands on the street: the player's feet, the foe's, and how each is moving now. */
export function brawlPose(w: World, x: number, y: number, t: number): Brawl | null {
  const f = w.fight;
  if (!f) {
    brawl.round = -1;
    return null;
  }
  const p = w.player;
  if (brawl.who !== f.foe + f.name) Object.assign(brawl, { who: f.foe + f.name, round: f.round, at: -1e9, hp: p.stats.saglik, foe: f.hp, me: 0, them: 0, told: 3 });
  // how heavy each blow was, 0 (none) to 1: a fifth of the foe's strength, or twenty points of the player's health, is a heavy one
  if (f.round !== brawl.round) Object.assign(brawl, { round: f.round, at: t, me: f.hp < brawl.foe - 0.5 ? Math.min(1, 0.25 + (brawl.foe - f.hp) / (f.max * 0.27)) : 0, them: p.stats.saglik < brawl.hp - 0.5 ? Math.min(1, 0.25 + (brawl.hp - p.stats.saglik) / 27) : 0, hp: p.stats.saglik, foe: f.hp, told: 0 });
  // the two square up side by side, so that both faces and every blow can be seen
  const fx = p.fx < -0.2 ? -1 : 1,
    fy = 0,
    k = t - brawl.at,
    // the player's blow first, then the answer: a quick throw, a moment's stop as it lands (longer the heavier it was, and
    // longest for the one that ends it), and a slower way back
    stop = (h: number, last: boolean) => 40 + h * 110 + (last ? 240 : 0),
    bell = (from: number, h: number, last: boolean) => (k < from ? 0 : k < from + WIND ? (k - from) / WIND : k < from + WIND + stop(h, last) ? 1 : Math.max(0, 1 - (k - from - WIND - stop(h, last)) / 260)),
    second = brawl.me ? ANSWER : 0,
    mine = brawl.me ? bell(0, brawl.me, f.done === "yendi") : 0,
    theirs = brawl.them ? bell(second, brawl.them, f.done === "yenildi") : 0,
    lit = (from: number, h: number) => (h && k >= from + WIND && k < from + WIND + 55 ? 1 : 0);
  return {
    fx, fy, foe: [x + fx * 1.3, y], strike: mine, reel: theirs, fStrike: theirs, fReel: mine, spark: Math.max(mine, theirs), me: !!brawl.me && k < ANSWER,
    flash: lit(second, brawl.them), fFlash: lit(0, brawl.me), mine: brawl.me, theirs: brawl.them, k,
  };
}

/** Queue neighbours, the player and animals in the room or on the street, and return the player's feet for the light and the iris. */
export function queueActors(scene: Scene, fx: Fx, on: Cues, sealed: boolean): [number, number] {
  const { w, f, t, m, tod, season, day, openRoom, dark, raining, X, Y, seen, c, within, nodes, late, bright, glows } = scene;
  const mine = (x: number, y: number): boolean => !!openRoom && venueAt(x, y) === openRoom;
  const fight = w.fight,
    [ppx, ppy] = f.at("player", w.player.x, w.player.y),
    bp = fight ? brawlPose(w, ppx, ppy, t) : null,
    facing = (fx: number, fy: number): [Dir, boolean] => (Math.abs(fx) > Math.abs(fy) * 0.85 ? [2, fx < 0] : [fy < 0 ? 1 : 0, false]);
  // a blow is told to whoever listens the moment it arrives, and the body the moment it falls
  if (bp && fight) {
    if (bp.mine && brawl.told < 1 && bp.k >= WIND) {
      brawl.told = 1;
      fx.blow(bp.foe[0] - bp.fx * 0.25, bp.foe[1], bp.fx, bp.mine);
      on.blow?.(true, bp.mine);
    }
    if (bp.theirs && brawl.told < 2 && bp.k >= (bp.mine ? ANSWER : 0) + WIND) {
      brawl.told = 2;
      fx.blow(ppx + bp.fx * 0.25, ppy, -bp.fx, bp.theirs);
      on.blow?.(false, bp.theirs);
    }
    if ((fight.done === "yendi" || fight.done === "yenildi") && brawl.told < 3 && bp.k >= (fight.done === "yenildi" && bp.mine ? ANSWER : 0) + WIND + 420) {
      brawl.told = 3;
      const [dx, dy] = fight.done === "yendi" ? bp.foe : [ppx, ppy];
      fx.fall(dx, dy);
      on.fall?.();
    }
  }
  const half = maskeli(m);
  const stand = (id: string, look: Look, x: number, y: number, fx: number, fy: number, o: { pose: Pose; step: number; elder?: boolean; me?: boolean; mark?: string; umb?: boolean; blink?: boolean; low?: number; flare?: boolean }): void => {
    if (!seen(X(x) - FW, Y(y) - FEET - 12, FW * 2, FH + 24)) return;
    if (half && !mine(x, y) && !(look.extra & BIT.maske)) look = { ...look, extra: look.extra | BIT.agiz };
    const [dir, flip] = facing(fx, fy),
      fig: Figure = { dir, pose: o.pose, elder: o.elder || (o.me && w.player.bio.age >= 62), step: o.pose === "walk" ? scene.stride(id, x, y, t) : scene.still ? 0 : o.step, winter: season[3] > 0.5 && !venueAt(x, y) && !(o.me && w.player.closet.on.dis), blink: o.blink },
      sx = X(x) - (FW >> 1),
      sy = Y(y) - FEET + (o.low ?? 0);
    if (!seen(sx - 6, sy - 10, FW + 12, FH + 12)) return;
    const cv = o.flare && !scene.still ? flare(look, fig, flip) : person(look, fig, flip);
    (mine(x, y) ? within : nodes).push({ d: y * CH + (o.low ? 3 : 0.4), draw: () => {
      c.drawImage(cv, sx, sy);
      if (o.umb) c.drawImage(umbrella(TOPS[(look.top + 2) % TOPS.length]), sx - 1, sy - 10);
    } });
    if (o.me) late.push(() => {
      // the player is never lost: lit a little at night, a bright line round them, and an arrow overhead
      if (dark > 0.05 && !mine(x, y)) {
        c.globalAlpha = 0.6 * dark;
        c.drawImage(cv, sx, sy);
        c.globalAlpha = 1;
      }
      if (f.plain) return;
      c.drawImage(halo(look, { ...fig, blink: false }, flip, hex("#ffffff")), sx - 1, sy - 1);
      const a = arrow("#ff4fa3");
      c.drawImage(a, X(x) - 6, sy - (o.umb ? 20 : 11) + (scene.still ? 0 : Math.floor(t / 320) % 2));
    });
    else if (f.posed?.who === id) late.push(() => c.drawImage(halo(look, { ...fig, blink: false }, flip, hex("#ffffff")), sx - 1, sy - 1));
    else if (o.mark) late.push(() => c.drawImage(pennant(o.mark!), X(x) - 6, sy - 13 + (scene.still ? 0 : Math.floor(t / 260) % 2)));
  };
  const hush = stillAt(m);
  const poseOf = (n: Npc | null, moving: boolean, sit: boolean, talk: boolean, ph: number): [Pose, number] => {
    const act = n ? n.act.type : w.player.seat && SPOTS[w.player.seat].t === "fish" ? "fish" : w.player.errand ? "carry" : "idle",
      slow = Math.floor(t / 520 + ph * 9) % 2;
    if (hush) return [sit ? "sit" : "idle", 0]; // nobody takes a step just now
    if (moving) return ["walk", 0];
    if (act === "fish") return ["fish", slow];
    if (sit) return ["sit", Math.floor(t / 1060 + ph * 9) % 2];
    if (talk) return ["talk", slow];
    if (act === "sweep" || act === "busk" || act === "feed" || act === "tea") return [act, act === "busk" ? Math.floor(t / 160) % 2 : slow];
    if (act === "carry") return ["carry", 0];
    if (act === "work") return ["work", [0, 2, 1, 2, 0, 0][Math.floor(t / 245 + ph * 6) % 6]];
    return ["idle", Math.floor(t / 900 + ph * 7) % 2];
  };
  /** A paper lantern on a stick, held up beside whoever carries it. */
  const carried = (x: number, y: number, i: number): void => {
    const up = scene.still ? 0 : Math.round(Math.sin(t / 420 + i) * 0.8);
    nodes.push({ d: y * CH + 1, draw: () => c.drawImage(lantern(i), X(x) + 5, Y(y) - 27 + up) });
    bright.push([X(x) + 6, Y(y) - 24 + up, 7, 7]);
    if (dark > 0.05) glows.push([X(x) + 9, Y(y) - 20 + up, 30, lanternInk(i), dark]);
  };
  if (day && !openRoom) (allHere() && meetNow(m) ? STANDERS : extrasAt(m)).forEach((q, i) => {
    if (q.fener) carried(q.x, q.y, i);
    stand(q.id, q.look, q.x, q.y, q.fx, q.fy, { pose: q.fener ? "talk" : hash(i, Math.floor(t / 1700), 9) > 0.6 ? "talk" : "idle", step: Math.floor(t / 480 + i) % 2, blink: (t / 3300 + q.x) % 1 < 0.045, umb: raining, low: 0 });
  });
  if (!f.posed) w.chase?.units.forEach((u, i) => {
    if (u.k !== "yaya") return;
    const look = (w.npcs.find((n) => n.id === (i % 2 ? "kenan" : "derya")) ?? w.npcs[0]).look;
    stand(`memur:${i}`, look, u.x, u.y, Math.cos(u.a), Math.sin(u.a), { pose: u.v > 0.3 ? "walk" : "talk", step: u.v > 0.3 ? Math.floor(t / 85) % 4 : Math.floor(t / 300) % 2, blink: false, umb: raining, low: 0 });
  });
  for (const n of w.npcs) {
    // whoever has opened their door to the player stands in it, though they are still at home
    if ((n.hidden && !(w.convo?.door && w.convo.npc === n.id)) || n.rides || (bp && n.id === fight!.foe)) continue;
    if (!seen(X(n.x) - 55, Y(n.y) - 70, 110, 110)) continue;
    const room = venueAt(n.x, n.y);
    if (room && room !== openRoom) continue;
    const [ax, ay] = f.at(n.id, n.x, n.y),
      ph = (hashStr(n.id) % 997) / 997,
      moving = n.pi < n.path.length && w.convo?.npc !== n.id,
      spot = n.act.spot ? SPOTS[n.act.spot] : null,
      sit = !!spot?.sit && !moving,
      talk = w.convo?.npc === n.id || w.chats.some((q) => q.a === n.id || q.b === n.id),
      [pose, step] = poseOf(n, moving, sit, talk, ph);
    // whoever stands at a corner for the player wears a red scarf, so that they are known from across the square
    const look = n.act.type === "nobet" && handOf(w.player, n.id) ? { ...n.look, extra: n.look.extra | BIT.atki } : n.act.type === "work" && allHere() ? isGiysisi(n) : n.look;
    if (day?.walk && spot?.t === "alay" && !moving) carried(ax, ay, Math.round(ph * 40));
    stand(n.id, look, ax, ay, n.fx, n.fy, { pose, step, elder: n.age >= 62, mark: f.marks?.[n.id], umb: raining && !isSheltered(ax, ay) && !sit && pose !== "fish", blink: (t / 3300 + ph * 9) % 1 < 0.045, low: sit ? 8 : 0 });
  }
  const usta = openRoom && allHere() && !f.posed ? yabanciUsta(w, openRoom, tod) : null;
  if (usta) stand(usta.id, usta.look, usta.x, usta.y, usta.fx, usta.fy, { pose: "work", step: [0, 2, 1, 2, 0, 0][Math.floor(t / 260) % 6], blink: (t / 3300) % 1 < 0.045 });
  // whoever shares the flat, or has come to stay in it
  if (openRoom?.id === homeOfTier(w.player.home.tier)) for (const q of w.player.house.folk ?? []) {
    const who = soulOf(w, q.id);
    if (!who || venueAt(q.x, q.y) !== openRoom) continue;
    const [ax, ay] = f.at(`ev:${q.id}`, q.x, q.y),
      ph = (hashStr(q.id) % 997) / 997,
      moving = q.pi < q.path.length,
      slow = Math.floor(t / 520 + ph * 9) % 2;
    if (q.pose === "uyku" && !moving) {
      // the small ones have a cot, and it rocks a little
      const small = sizeOf(who.look) >= 5,
        cv = (small ? cot : bedroll)(who.look, ["#c04a6a", "#3a7ac0", "#3f9a6a"][["anne", "baba", "ortak"].indexOf(q.id)] ?? ["#8d63ea", "#ff9a5a", "#3fd6d6"][Number(q.id.slice(-1)) % 3] ?? "#8d63ea"),
        rock = small && !f.plain && !scene.still ? Math.round(Math.sin(t / 620 + ph * 6) * 0.8) : 0;
      within.push({ d: ay * CH - (small ? 0 : 6), draw: () => c.drawImage(cv, X(ax) - 13 + rock, Y(ay) - (small ? 24 : 22)) });
    } else stand(`ev:${q.id}`, who.look, ax, ay, q.fx, q.fy, { pose: moving ? "walk" : q.pose === "sit" ? "sit" : q.pose === "work" ? "work" : q.pose === "tea" ? "tea" : "idle", step: moving ? Math.floor(t / 135 + ph * 4) % 4 : q.pose === "sit" ? 0 : slow, blink: (t / 3300 + ph * 9) % 1 < 0.045, low: q.pose === "sit" && !moving ? 8 : 0 });
  }
  // children out of doors, and the one held by the hand
  for (const q of [...(w.player.house.sokak ?? []), ...(w.player.house.yan ? [w.player.house.yan] : [])]) {
    const who = soulOf(w, q.id),
      room = venueAt(q.x, q.y);
    if (!who || (room && room !== openRoom) || (q === w.player.house.yan && !f.showPlayer)) continue;
    const [ax, ay] = f.at(`ev:${q.id}`, q.x, q.y),
      ph = (hashStr(q.id) % 997) / 997,
      moving = q.pi < q.path.length && (q !== w.player.house.yan || w.player.moving);
    stand(`ev:${q.id}`, who.look, ax, ay, q.fx, q.fy, { pose: moving ? "walk" : "idle", step: moving ? Math.floor(t / 118 + ph * 4) % 4 : Math.floor(t / 700 + ph * 7) % 2, umb: raining && !isSheltered(ax, ay), blink: (t / 3000 + ph * 9) % 1 < 0.05 });
  }
  if (!f.posed && allHere() && w.olay && !openRoom) {
    const { ayakta, yatan } = olaydakiler(w, t);
    for (const q of ayakta) stand(q.id, q.look, q.x, q.y, q.fx, q.fy, { pose: q.pose, step: q.step, blink: (t / 3300 + q.x) % 1 < 0.045, low: q.low, umb: raining && q.pose !== "sit" && q.pose !== "hurt" && q.pose !== "walk" });
    if (yatan) nodes.push({ d: yatan.y * CH, draw: () => c.drawImage(fallen(yatan.look, season[3] > 0.5), X(yatan.x) - 21, Y(yatan.y) - 20) });
  }
  if (openRoom && w.place && w.player.shop?.subeler?.length && allHere()) {
    const q = subeOf(w, w.place), at = SPOTS["w.sube"];
    if (q && at && venueAt(at.x, at.y)?.id === openRoom.id && m >= q.ready && q.kasa > 0 && inHours(w.player.shop, m))
      stand("sube." + q.mudur, L(mudurOf(q.mudur).look), at.x, at.y, 0, 1, { pose: "idle", step: Math.floor(t / 930) % 2, blink: t % 3750 < 125 });
  }
  if (!openRoom && allHere()) for (const q of yerStanders(w)) if (!(bp && fight!.why === "yer" && q.id.endsWith(":0"))) stand(q.id, q.look, q.x, q.y, q.fx, q.fy, { pose: "idle", step: Math.floor(t / 900 + q.x) % 2, blink: (t / 3300 + q.x) % 1 < 0.045, umb: raining, low: 0 });
  if (!openRoom && allHere()) for (const q of standers(w)) if (!(bp && q.id.startsWith(fight!.why === "kose" ? "kose" : "baskin") && q.id.endsWith(":0") && Math.hypot(q.x - w.player.x, q.y - w.player.y) < 6)) stand(q.id, q.look, q.x, q.y, q.fx, q.fy, { pose: "idle", step: 0, blink: (t / 3300 + q.x) % 1 < 0.045, umb: raining, low: 0 });
  if (f.showPlayer) {
    const p = w.player;
    if (p.sleepUntil > 0 && p.held !== "dukkan") {
      const spot = SPOTS[homeSpots(homeOfTier(p.home.tier)).bed],
        sx = X(Math.floor(spot.x)) - 1,
        sy = Y(Math.floor(spot.y)) - 9;
      if (!p.held) within.push({ d: spot.y * CH + 9, draw: () => c.drawImage(sleeper(p.look), sx, sy) });
    } else if (bp) {
      const down = fight!.done === "yenildi" && brawl.told > 2;
      if (down) nodes.push({ d: ppy * CH, draw: () => c.drawImage(fallen(p.look, season[3] > 0.5), X(ppx) - 21, Y(ppy) - 20) });
      else stand("player", p.look, ppx + bp.fx * (bp.strike * 0.22 - bp.reel * (0.12 + bp.theirs * 0.3)), ppy, bp.fx, 0, { pose: bp.reel > 0.3 ? "hurt" : bp.strike > 0.3 ? "punch" : "guard", step: Math.floor(t / 260) % 2, me: true, flare: bp.flash > 0 });
    } else if (w.over) (mine(ppx, ppy) ? within : nodes).push({ d: ppy * CH, draw: () => c.drawImage(fallen(p.look, season[3] > 0.5), X(ppx) - 21, Y(ppy) - 20) });
    else if (p.on === null) {
      const sit = !!(p.seat && SPOTS[p.seat].sit),
        [pose, step] = poseOf(null, p.moving, sit, !!w.convo, 0.3);
      stand("player", p.look, ppx, ppy, p.fx, p.fy, { pose, step, me: true, umb: raining && !isSheltered(ppx, ppy) && !sit && pose !== "fish", blink: (t / 3300) % 1 < 0.045, low: sit ? 8 : 0 });
      const pulled = !openRoom && allHere() && !p.held ? cekcek(w, ppx, ppy) : null;
      if (pulled) nodes.push({ d: pulled.d * CH, draw: () => c.drawImage(pulled.th.cv, X(pulled.x) + pulled.th.ox, Y(pulled.y) + pulled.th.oy) });
      // no light in the flat: a candle in the hand, held away from the sleeve
      if (sealed && dark > 0.25 && !p.held) late.push(() => {
        const u = X(ppx) + 9,
          v = Y(ppy) - 14 + (sit ? 5 : 0),
          up = Math.floor(t / 130) % 3;
        c.fillStyle = "#140a18";
        c.fillRect(u - 1, v - 1, 4, 7);
        c.fillRect(u - 2, v + 5, 6, 3);
        c.fillStyle = "#f8edd2";
        c.fillRect(u, v, 2, 5);
        c.fillStyle = "#c98f45";
        c.fillRect(u - 1, v + 5, 4, 1);
        c.fillStyle = "#ff8a2a";
        c.fillRect(u, v - 4 - (up === 1 ? 1 : 0), 2, 4);
        c.fillStyle = "#fff6b8";
        c.fillRect(u + (up === 2 ? 1 : 0), v - 2, 1, 2);
      });
    }
  }
  if (bp && f.showPlayer) {
    const fg = fight!,
      nb = w.npcs.find((q) => q.id === fg.foe),
      h = hashStr(fg.foe + fg.name),
      look: Look = nb ? nb.look : fg.look ? fg.look : fg.by ? rivalLook(fg.by) : /^(Maskeli|Kapüşonlu)/.test(fg.name) ? { skin: 2, hair: 0, style: 0, top: 1, bottom: 0, build: 1, extra: BIT.kapuson } : { ...PEOPLE[h % PEOPLE.length].look, build: 2, top: 3 + (h % 3) },
      [ex, ey] = bp.foe;
    if (fg.done === "yendi" && brawl.told > 2) nodes.push({ d: ey * CH, draw: () => c.drawImage(fallen(look, season[3] > 0.5), X(ex) - 21, Y(ey) - 20) });
    else if (fg.done !== "kacti" && fg.done !== "korkuttu" && fg.done !== "verdi") {
      stand("foe", look, ex - bp.fx * (bp.fStrike * 0.22 - bp.fReel * (0.12 + bp.mine * 0.3)), ey, -bp.fx, 0, { pose: bp.fReel > 0.3 ? "hurt" : bp.fStrike > 0.3 ? "punch" : "guard", step: Math.floor(t / 240) % 2, flare: bp.fFlash > 0 });
      if (fg.armed) nodes.push({ d: ey * CH + 1, draw: () => {
        c.fillStyle = fg.armed >= 2 ? "#eef4ff" : "#a8693c";
        c.fillRect(X(ex) - bp.fx * 12 - 3, Y(ey) - 22 - Math.round(bp.fStrike * 4), 6, 2);
      } });
      // whoever else has come with him, and whoever stands with the player, each a step behind their own
      if (fg.by) for (let i = 1; i < Math.min(3, fg.men ?? 1); i++) stand(`foe${i}`, rivalLook(fg.by, i), ex + bp.fx * (0.7 + i * 0.35), ey + (i % 2 ? -0.7 : 0.7), -bp.fx, 0, { pose: "guard", step: Math.floor(t / 260 + i * 7) % 2 });
      if (/iki adamı/.test(fg.name))
        for (const [u, q] of [[-0.7, 7], [0.7, 13]]) stand(`foe${q}`, { ...PEOPLE[(h + q) % PEOPLE.length].look, build: 2 }, ex + bp.fx * 0.8, ey + u, -bp.fx, 0, { pose: "guard", step: Math.floor(t / 260 + q) % 2 });
      if (!scene.still && bp.spark > 0.55) late.push(() => {
        // the star of a blow: the heavier, the bigger
        const big = (bp.me ? bp.mine : bp.theirs) > 0.6 ? 2 : 1,
          cv = spark();
        c.drawImage(cv, X((ppx + ex) / 2) - 11 * big + (bp.me ? 5 : -5) * bp.fx, Y(ey) - 23 - 11 * big, cv.width * big, cv.height * big);
      });
    }
  }
  for (const q of w.cats) {
    const [ax, ay] = f.at(q.id, q.x, q.y),
      moving = q.pi < q.path.length,
      act = moving ? "walk" : q.act === "nap" ? "nap" : q.act === "eat" ? "eat" : "sit",
      cv = cat(q.coat, act, Math.floor(t / (moving ? 150 : 700)) % 2, q.fx < 0),
      room = venueAt(q.x, q.y);
    if (room && room !== openRoom) continue;
    if (seen(X(ax) - 10, Y(ay) - 15, 20, 16)) (room ? within : nodes).push({ d: ay * CH, draw: () => c.drawImage(cv, X(ax) - 10, Y(ay) - 14) });
  }
  // the dogs of the street, and the one of the house; none of them gets on a scooter
  if (w.dogs && allHere()) for (const q of w.dogs) {
    const [ax, ay] = f.at(q.id, q.x, q.y),
      moving = kosar(q),
      cv = dog(q.coat, moving ? "walk" : q.act === "nap" ? "nap" : "sit", Math.floor(t / (moving ? 130 : 420)) % 2, q.fx < 0, w.player.mah?.kopek?.id === q.id),
      room = venueAt(q.x, q.y);
    if (room && room !== openRoom) continue;
    if (seen(X(ax) - 16, Y(ay) - 22, 32, 24)) (room ? within : nodes).push({ d: ay * CH, draw: () => c.drawImage(cv, X(ax) - 16, Y(ay) - 21) });
  }
  return [ppx, ppy];
}
