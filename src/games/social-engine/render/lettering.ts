import { MOTION } from "./motion.ts";
import { calledBy } from "../core/name.ts";
import { allHere } from "../core/late.ts";
import { havlar } from "../sim/people/kopek.ts";
import { bagirir } from "../sim/people/sokak.ts";
import { dueScene } from "../sim/people/story.ts";
import { edebVar, ikiliLines } from "../sim/people/edebiyat.ts";
import type { Npc, World } from "../core/types.ts";
import { hash, hashStr } from "../core/rng.ts";
import { TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { selam } from "../sim/people/ses.ts";
import { SPOTS, venueAt, homeOfTier, homeSpots } from "../world/district.ts";
import { AMBIENT, BICKER } from "../world/lines.ts";
import { SOHBETLER } from "../world/areas/index.ts";
import { daramciktan } from "../sim/people/yerel.ts";
import { CH, CW } from "./buildings.ts";
import { SAYS, kindOf } from "../world/work/shops.ts";
import { type Frame, goalSpot } from "./frame.ts";
import { arrow, badge } from "./sprites.ts";

/** What two on the pavement talk about: each quarter has its own matters, and one that has none borrows those that are not about Daramcık. */
let ortak: string[][] | undefined;
const sohbet = (n: Npc, topic: number): string[] => {
  const l = !n.area ? AMBIENT : (SOHBETLER[n.area] ?? (ortak ??= AMBIENT.filter((q) => !q.some((t) => daramciktan(t)))));
  return l[topic % l.length];
};
const CRIES: Record<string, string[]> = {
  "w.kofte": ["Köfte! Dumanı üstünde!", "Damlaya damlaya köfte olur!", "Sabreden derviş doymuş!"],
  "w.simit": ["Simiiit! Taze simit!", "Sıcak simit, çıtır simit!", "Simitçi geldi!"],
  "w.balik": ["Balık taze, balık!", "İstavrit geldi, istavrit!", "Denizden yeni çıktı!"],
  "w.balik2": ["Buyur abla, taze balık!"],
  "w.bakkal": ["Domates geldi, domates!"],
  "w.kayik": ["Koya kayık var, kayık!"],
};

type Screen = { dpr: number; K: number; pickX: number; pickY: number; Wp: number; Hp: number; still: boolean };

export function createLettering(mc: CanvasRenderingContext2D, cut: Record<string, number>) {
  const greeted = new Map<string, number>(),
    heard: { word: unknown; at: number } = { word: null, at: -1e9 };

  /** Speech, names, prices: lettered at the screen's own resolution, never dimmed by the night. */
  return function letters(w: World, t: number, f: Frame, tod: number, screen: Screen): void {
    const { dpr, K, pickX, pickY, Wp, Hp, still } = screen;
    const u = dpr, // one CSS pixel
      sx = (x: number): number => Math.round(x * CW * K + pickX),
      sy = (y: number, up = 0): number => Math.round((y * CH - up) * K + pickY),
      shown = (x: number, y: number): boolean => {
        const r = venueAt(x, y);
        return !r || (cut[r.id] ?? 0) > 0.5;
      },
      off = (x: number, y: number): boolean => x < -80 * u || y < -20 * u || x > Wp + 80 * u || y > Hp + 40 * u;
    mc.textAlign = "center";
    mc.textBaseline = "middle";
    const taken: [number, number, number, number][] = [];
    const bubble = (x: number, y: number, text: string, a: number): void => {
      if (f.quiet) return;
      mc.font = `600 ${12.5 * u}px system-ui, "Segoe UI", sans-serif`;
      const tw = Math.ceil(mc.measureText(text).width) + 16 * u,
        th = 22 * u,
        bx = sx(x);
      let by = sy(y, 40) - th;
      if (off(bx, by)) return;
      // a second speaker's words go above the first's, never over them
      for (let i = 0; i < 4; i++) if (taken.some(([a0, b0, a1, b1]) => bx - tw / 2 < a1 && bx + tw / 2 > a0 && by < b1 && by + th > b0)) by -= th + 4 * u;
      taken.push([bx - tw / 2, by, bx + tw / 2, by + th]);
      const e = Math.max(1, Math.round(1.5 * u));
      mc.globalAlpha = a;
      mc.fillStyle = "#130b1b";
      mc.fillRect(bx - tw / 2 - e, by, tw + e * 2, th);
      mc.fillRect(bx - tw / 2, by - e, tw, th + e * 2);
      mc.fillStyle = "#fff6e2";
      mc.fillRect(bx - tw / 2, by, tw, th);
      mc.fillStyle = "#130b1b";
      mc.fillRect(bx - 4 * e, by + th, 8 * e, e * 2);
      mc.fillStyle = "#fff6e2";
      mc.fillRect(bx - 3 * e, by + th - e, 6 * e, e * 2);
      mc.fillStyle = "#2a1640";
      mc.fillText(text, bx, by + th / 2 + u * 0.5);
      mc.globalAlpha = 1;
    };
    const named: [number, number, number][] = [];
    /** A name under somebody's feet; when two stand close together the second goes a line lower, and a fourth goes without. */
    const tag = (x: number, y: number, up: number, text: string, ink: string): void => {
      mc.font = `800 ${11.5 * u}px system-ui, "Segoe UI", sans-serif`;
      const half = mc.measureText(text).width / 2 + 3 * u,
        line = 13 * u,
        X = sx(x);
      let Y = sy(y, up),
        k = 0;
      while (named.some(([a, b, h]) => Math.abs(a - X) < h + half && Math.abs(b - Y) < line - 1)) {
        if (++k > 2) return;
        Y += line;
      }
      named.push([X, Y, half]);
      mc.lineJoin = "round";
      mc.lineWidth = 3.5 * u;
      mc.strokeStyle = "#130b1b";
      mc.strokeText(text, X, Y);
      mc.fillStyle = ink;
      mc.fillText(text, X, Y);
    };
    // whoever you could speak to now, and whoever you are looking for, by name
    if (f.showPlayer && !f.quiet) {
      // whoever matters now is named first, so that nobody takes their line
      for (const first of [true, false])
        for (const n of w.npcs) {
          if (n.hidden || !shown(n.x, n.y)) continue;
          const [ax, ay] = f.at(n.id, n.x, n.y);
          if (off(sx(ax), sy(ay))) continue;
          const aim = (f.target?.kind === "npc" && f.target.id === n.id) || f.goal?.id === n.id;
          if ((aim || !!f.marks?.[n.id]) !== first) continue;
          if (f.marks?.[n.id]) tag(ax, ay, -8, n.title, "#ffc93f");
          else if (w.convo?.npc !== n.id && (aim || w.player.met[n.id])) tag(ax, ay, -8, w.player.met[n.id] ? n.title : "?", aim ? "#ffc93f" : "#f6efff");
        }
      const due = badge();
      for (const n of w.npcs) {
        if (n.hidden || w.convo?.npc === n.id || !shown(n.x, n.y) || !allHere() || !(dueScene(w, n) || edebVar(w, n))) continue;
        const [ax, ay] = f.at(n.id, n.x, n.y);
        if (n.id !== f.goal?.id) mc.drawImage(due, Math.round(sx(ax) - (due.width / 2) * K), sy(ay, 56 - (still ? 0 : Math.floor(t / 280) % 2)), due.width * K, due.height * K);
      }
      // the next thing to do has an arrow over it that nothing hides, day or night
      const goalAt = f.goal ? goalSpot(f) : null;
      if (goalAt && (!f.goal!.id || w.convo?.npc !== f.goal!.id) && shown(goalAt[0], goalAt[1])) {
        const a = arrow("#ffc93f"),
          up = (f.goal!.id ? 62 : 34) + [0, 1, 2, 2, 1, 0][still ? 0 : Math.floor(t / 110) % 6];
        mc.imageSmoothingEnabled = false;
        mc.drawImage(a, Math.round(sx(goalAt[0]) - 13 * 0.75 * K), sy(goalAt[1], up), 13 * 1.5 * K, 11 * 1.5 * K);
      }
    }
    // what they say to each other comes a moment after the first screen (core/late.ts)
    for (const ch of allHere() ? w.chats : []) {
      const slot = (w.tick - (ch.start - 300) * TPM) / (3.4 * TPM),
        idx = Math.floor(slot),
        frac = slot - idx;
      if (idx < 0 || frac > 0.82) continue;
      // two of the twelve have something to say to each other, in this order and once (world/people/edebiyat.ts)
      if (ch.iki !== undefined) {
        const own = ikiliLines(ch)[idx],
          by = w.npcs.find((n) => n.id === (idx % 2 ? ch.b : ch.a));
        if (own && by && !by.hidden && shown(by.x, by.y)) bubble(by.x, by.y, own, Math.min(1, frac * 8, (0.82 - frac) * 8));
        continue;
      }
      const who = w.npcs.find((n) => n.id === (idx % 2 ? ch.b : ch.a));
      if (!who || who.hidden || !shown(who.x, who.y)) continue;
      const lines = (who.rel[who.id === ch.a ? ch.b : ch.a] ?? 0) <= -20 ? BICKER : sohbet(who, ch.topic);
      bubble(who.x, who.y, lines[Math.floor(hash(ch.seed, idx) * lines.length)], Math.min(1, frac * 8, (0.82 - frac) * 8));
    }
    // street cries, and neighbours who know the player saying hello as they pass
    const busy = new Set<string>(),
      word = w.player.shop?.said;
    // what was just said at the player's counter, for as long as it takes to read it, however fast the day goes by
    if (word && word !== heard.word) Object.assign(heard, { word, at: minuteOf(w) - word.m < 90 ? t : -1e9 });
    if (word && t - heard.at < 2600) {
      const n = w.npcs.find((q) => q.id === word.who),
        list = SAYS[word.k] ?? SAYS.iyi,
        what = word.ware ? (kindOf(w.player.shop!.kind).wares.find((q) => q.id === word.ware)?.name ?? "") : "",
        age = t - heard.at;
      if (n && !n.hidden && shown(n.x, n.y)) {
        busy.add(n.id);
        bubble(n.x, n.y, list[Math.floor(hash(word.m, hashStr(n.id), 3) * list.length)].replace("{w}", what.replace(/ \(.*/, "")), Math.min(1, age / 200, (2600 - age) / 400));
      }
    }
    // a word thrown across the pavement: first one's own, then what comes back; and what is shouted by whoever runs
    const soz = w.soz;
    if (soz && allHere()) {
      const age = (w.tick - soz.t) / TPM,
        n = w.npcs.find((q) => q.id === soz.kim);
      if (soz.ben && age < 2.3 && f.showPlayer) bubble(...f.at("player", w.player.x, w.player.y), soz.ben, Math.min(1, age * 6, (2.3 - age) * 4));
      if (n && !n.hidden && age > 0.9 && age < 3.6) {
        busy.add(n.id);
        bubble(n.x, n.y, soz.o, Math.min(1, (age - 0.9) * 6, (3.6 - age) * 4));
      }
    }
    if (w.kacis && allHere() && w.tick - w.kacis.t < 3.4 * TPM) for (const n of w.npcs) {
      const cry = n.hidden ? "" : bagirir(w, n);
      if (cry && shown(n.x, n.y)) {
        busy.add(n.id);
        bubble(n.x, n.y, cry, Math.min(1, (3.4 - (w.tick - w.kacis.t) / TPM) * 3));
      }
    }
    for (const ch of w.chats) busy.add(ch.a).add(ch.b);
    if (w.convo) busy.add(w.convo.npc);
    const hello = tod < hm(11) ? "sabah" : tod < hm(18) ? "gun" : "aksam",
      today = dayOf(minuteOf(w));
    for (const n of w.npcs) {
      if (n.hidden || busy.has(n.id) || !shown(n.x, n.y)) continue;
      const cry = n.act.type === "work" && n.pi >= n.path.length ? CRIES[n.act.spot ?? ""] : undefined;
      if (cry) {
        const slot = t / 1000 / 19 + (hashStr(n.id) % 13),
          idx = Math.floor(slot),
          frac = (slot - idx) * 19;
        if (frac < 3.2 && hash(idx, hashStr(n.id)) > 0.45) bubble(n.x, n.y, cry[idx % cry.length], Math.min(1, frac * 4, (3.2 - frac) * 4));
        continue;
      }
      if (!f.showPlayer || !w.player.met[n.id] || (n.rel.player ?? 0) < 8) continue;
      const d = (n.x - w.player.x) ** 2 + (n.y - w.player.y) ** 2,
        last = greeted.get(n.id) ?? -1e9;
      if (d < 5.5 && t - last > 100000) greeted.set(n.id, t);
      const age = t - (greeted.get(n.id) ?? -1e9);
      if (age < 2600) bubble(n.x, n.y, selam(n, today, hello, calledBy(w.player.name)), Math.min(1, age / 250, (2600 - age) / 400));
    }
    if (w.dogs && allHere()) for (const q of w.dogs) {
      const cry = havlar(w, q);
      if (cry && shown(q.x, q.y)) bubble(q.x, q.y + 0.4, cry, 1);
    }
    for (const fl of f.floats) {
      const k = (t - fl.born) / MOTION.number;
      if (k < 0 || k > 1) continue;
      mc.globalAlpha = k < 0.1 ? k / 0.1 : k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
      mc.font = `900 ${Math.round((fl.size ?? 18) * u)}px system-ui, "Segoe UI", sans-serif`;
      mc.lineJoin = "round";
      mc.lineWidth = 5 * u;
      mc.strokeStyle = "#130b1b";
      const X = sx(fl.x),
        Y = sy(fl.y, 44) - (still ? 22 : (1 - (1 - k) ** 3) * 34) * u;
      mc.strokeText(fl.text, X, Y);
      mc.fillStyle = fl.col;
      mc.fillText(fl.text, X, Y);
      mc.globalAlpha = 1;
    }
    const ozan = w.npcs.find((n) => n.id === "ozan");
    if (ozan && ozan.act.type === "busk" && !ozan.hidden && !f.quiet)
      for (let i = 0; i < 3; i++) {
        const k = (((t / 2200 + i / 3) % 1) + 1) % 1;
        mc.globalAlpha = 1 - k;
        mc.fillStyle = ["#ff4fa3", "#ffc93f", "#4fe3e0"][i];
        mc.font = `900 ${17 * u}px system-ui, sans-serif`;
        mc.fillText(i % 2 ? "♪" : "♫", sx(ozan.x) + (16 + Math.sin(k * 5 + i) * 10) * u, sy(ozan.y, 36) - k * 34 * u);
        mc.globalAlpha = 1;
      }
    if (f.showPlayer && w.player.sleepUntil && !w.player.held) {
      const b = SPOTS[homeSpots(homeOfTier(w.player.home.tier)).bed];
      for (let i = 0; i < 3; i++) {
        const k = (((t / 2400 + i / 3) % 1) + 1) % 1;
        mc.globalAlpha = 1 - k;
        mc.fillStyle = "#fff2d0";
        mc.font = `900 ${(12 + k * 10) * u}px system-ui, sans-serif`;
        mc.fillText("z", sx(b.x - 0.3) + k * 20 * u, sy(b.y, 20) - k * 40 * u);
        mc.globalAlpha = 1;
      }
    }
  };
}
