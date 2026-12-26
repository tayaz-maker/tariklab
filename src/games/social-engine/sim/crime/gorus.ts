// One of one's own is inside, and somebody waits for them at home. The first evening the telephone rings; after that there is a door on the map
// that can be knocked at: an envelope of a Friday, something that has run out, a glass of tea and news. On Sundays a minibus goes from the square
// to where there is a pane of glass. Whoever is looked after says nothing in there and comes back the closer; whoever is not has long nights to
// think in, and the rest of the crew counts who knocked. It goes the other way round as well: while the player is inside, their own door is
// somebody's errand. What is said is in world/crime/tani.ts. It comes after the first screen (core/late.ts).
import type { Hand, World } from "../../core/types.ts";
import { DAY, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { q25, r2, tl } from "../../core/money.ts";
import { genitive } from "../../core/suffix.ts";
import { buildingById } from "../../world/district.ts";
import { CAM, EVE, HANE } from "../../world/crime/tani.ts";
import { record } from "./crime.ts";
import type { Action, View } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { text } from "../phone.ts";

import { bump } from "../stats.ts";
import { hold } from "../body/vice.ts";

const clamp = (v: number, a = 0, b = 100): number => Math.max(a, Math.min(b, v));
const title = (w: World, id: string): string => w.npcs.find((n) => n.id === id)?.title ?? "Biri";
const fill = (w: World, id: string, s: string): string => s.replaceAll("{ad}", title(w, id)).replaceAll("{adin}", genitive(title(w, id)));
const one = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(w.seed, minuteOf(w), k) * l.length)];
export const iceride = (w: World): Hand[] => w.player.crew.hands.filter((h) => h.why === "icerde" && h.out > minuteOf(w));
const kitap = (h: Hand): NonNullable<Hand["aile"]> => (h.aile ??= {});
/** What an envelope for a week comes to: most of what he would have brought home himself. */
export const zarfTutar = (h: Hand): number => q25(h.ucret * 0.7);
/** The street door of the house he lives in. */
export function kapi(w: World, id: string): [number, number] | null {
  const n = w.npcs.find((q) => q.id === id),
    at = n && buildingById(n.home)?.res;
  return at ? [at[0] + 0.5, at[1] + 0.4] : null;
}
/** The door one is standing at, if somebody waits behind it. */
export function haneNear(w: World): { id: string; label: string; x: number; y: number } | null {
  const p = w.player,
    tod = todOf(minuteOf(w));
  if (tod < hm(9) || tod >= hm(21, 30)) return null;
  for (const h of iceride(w)) {
    const at = kapi(w, h.id);
    if (at && Math.hypot(at[0] - p.x, at[1] - p.y) < 1.3) return { id: `hane:${h.id}`, label: `${genitive(title(w, h.id))} kapısı`, x: at[0], y: at[1] };
  }
  return null;
}
const days = (h: Hand, m: number): number => Math.max(1, Math.ceil((h.out - m) / DAY));
/** What has run out there this week, always the same thing until the week is over. */
const eksik = (w: World, h: Hand): (typeof HANE.ihtiyac)[number] => HANE.ihtiyac[Math.floor(hash(hashStr(h.id), Math.floor(dayOf(minuteOf(w)) / 7), w.seed) * HANE.ihtiyac.length)];
export function haneView(w: World, id: string): View {
  const p = w.player,
    m = minuteOf(w),
    h = iceride(w).find((q) => q.id === id),
    all = p.money + p.fin.bank;
  if (!h) return { title: genitive(title(w, id)) + " kapısı", sub: "Kimse açmadı.", lines: [], groups: [] };
  const a = kitap(h),
    v = zarfTutar(h),
    [ne, tutar] = eksik(w, h),
    acts: Action[] = [
      { id: "zarf", label: `Haftalık zarfı bırak · ${tl(v)}`, ...((a.son ?? -1e9) > m - 6 * DAY ? { off: "bu hafta aldılar" } : all < v ? { off: "yetmiyor" } : {}) },
      { id: "eksik", label: `${ne} · ${tl(tutar)}`, ...(a.iht === Math.floor(dayOf(m) / 7) ? { off: "hallettin" } : all < tutar ? { off: "yetmiyor" } : {}) },
      { id: "cay", label: "İçeri gir, haber ver · yarım saat", ...((a.gor ?? -1e9) < m - 8 * DAY ? { off: "verecek haberin yok; pazar görüş var" } : a.cay === dayOf(m) ? { off: "bugün içtin" } : {}) },
    ];
  return {
    title: `${genitive(title(w, id))} evi`, sub: `${buildingById(w.npcs.find((n) => n.id === id)!.home).name}. Kapıyı annesi açtı, terlikleri gösterdi.`,
    lines: [["Çıkmasına", `${days(h, m)} gün`], ["Zarf", a.son === undefined ? "hiç gelmedi" : `${dayOf(m) - dayOf(a.son)} gün önce`], ["Cebinde", tl(p.money)]],
    groups: [{ title: "Kapıda", note: a.soz ? "Cuma günleri kasadan bir zarf çıkıyor; elden götürülen başka türlü sayılır." : "", actions: acts }, { title: "Söz", actions: [{ id: "soz", label: a.soz ? "Cuma zarfını kes" : `Her cuma kasadan gelsin · ${tl(v)}` }] }],
  };
}
export function haneAct(w: World, id: string, act: string): string {
  const p = w.player,
    m = minuteOf(w),
    h = iceride(w).find((q) => q.id === id);
  if (!h) return "Kapı kapalı.";
  const a = kitap(h);
  if (act === "soz") {
    if (a.soz) delete a.soz;
    else a.soz = 1;
    return a.soz ? "\"Allah razı olsun\" dedi, sonra sesini alçalttı: \"Oğlum çıkınca bunu bilsin mi?\" Bilir." : "Başını salladı. Kapı bu sefer daha yavaş kapandı.";
  }
  if (act === "zarf") {
    const v = zarfTutar(h);
    if ((a.son ?? -1e9) > m - 6 * DAY || !fromPurse(w, v, "tayfa")) return "Yetmiyor.";
    geldi(w, h, 7);
    const n = w.npcs.find((q) => q.id === id);
    if (n) n.rel.player = clamp((n.rel.player ?? 0) + 4, -100);
    bump(p, "maneviyat", 1.5);
    return one(w, HANE.zarf, 7701);
  }
  if (act === "eksik") {
    const [, tutar, said] = eksik(w, h);
    if (a.iht === Math.floor(dayOf(m) / 7) || !fromPurse(w, tutar, "tayfa")) return "Yetmiyor.";
    a.iht = Math.floor(dayOf(m) / 7);
    h.sadik = clamp(h.sadik + 5);
    bump(p, "maneviyat", 2);
    bump(p, "itibar", 1);
    return said;
  }
  if (act === "cay") {
    if ((a.gor ?? -1e9) < m - 8 * DAY || a.cay === dayOf(m)) return "";
    a.cay = dayOf(m);
    h.sadik = clamp(h.sadik + 4);
    p.hunger = Math.max(0, p.hunger - 6);
    bump(p, "moral", 3);
    hold(w, "gorus", 30);
    return one(w, HANE.cay, 7703);
  }
  return "";
}
/** An envelope has reached that door. The one inside hears of it, and so does everybody who might be next. */
function geldi(w: World, h: Hand, by: number): void {
  const c = w.player.crew,
    m = minuteOf(w);
  kitap(h).son = m;
  h.sadik = clamp(h.sadik + by);
  for (const q of c.hands) if (q !== h) q.sadik = clamp(q.sadik + 1.5);
  if ((c.f.haneSoz ?? -1e9) < m - 20 * DAY) {
    c.f.haneSoz = m;
    c.log.push({ m, text: fill(w, h.id, HANE.yayildi) });
  }
}

// ---- Sundays -------------------------------------------------------------------------------------------------------------------------------------------------------
/** From where, and when, the minibus leaves. */
export const gorusNow = (w: World, m = minuteOf(w)): boolean => dowOf(m) === 6 && todOf(m) >= hm(7, 30) && todOf(m) < hm(10, 30) && !!iceride(w).length;
export function gorusView(w: World): View {
  const p = w.player,
    m = minuteOf(w),
    at = p.crew.cam && iceride(w).find((h) => h.id === p.crew.cam!.id);
  if (at)
    return { title: "Görüş camı", sub: fill(w, at.id, CAM.yuz), lines: [["Çıkmasına", `${days(at, m)} gün`]], groups: [{ title: "Ahize", actions: CAM.yollar.map(([label], i) => ({ id: `cam:${i}`, label })) }] };
  return {
    title: "Görüş minibüsü", sub: "Pazar sabahı 07:30–10:30, İskele Meydanı. Gidiş dönüş dört saat; camın önünde yirmi dakika.",
    lines: [["Cebinde", tl(p.money)]],
    groups: [{ title: "Kime?", actions: iceride(w).map((h) => ({ id: `git:${h.id}`, label: `${title(w, h.id)} · ${days(h, m)} günü var`, ...((h.aile?.gor ?? -1e9) > m - 6 * DAY ? { off: "bu hafta gittin" } : p.energy < 16 ? { off: "yorgunsun" } : {}) })) }],
  };
}
export function gorusAct(w: World, act: string): string {
  const p = w.player,
    c = p.crew,
    m = minuteOf(w),
    [verb, id] = act.split(":");
  if (verb === "git") {
    const h = iceride(w).find((q) => q.id === id);
    if (!h || !gorusNow(w) || p.energy < 16 || (h.aile?.gor ?? -1e9) > m - 6 * DAY) return "";
    c.cam = { id, m };
    kitap(h).gor = m;
    p.energy -= 12;
    return CAM.yol;
  }
  const h = c.cam && iceride(w).find((q) => q.id === c.cam!.id),
    i = Number(id);
  if (verb !== "cam" || !h || !CAM.yollar[i]) return "";
  delete c.cam;
  const talks = h.sadik < 48 && !h.aile?.son;
  if (i === 0) h.sadik = clamp(h.sadik + 11);
  else if (i === 1) {
    kitap(h).bil = 1;
    h.sadik = clamp(h.sadik + 4);
  } else {
    kitap(h).sus = 1;
    h.sadik = clamp(h.sadik - 7);
    p.law.racon = clamp(p.law.racon + 0.5);
  }
  for (const q of c.hands) if (q !== h) q.sadik = clamp(q.sadik + 1);
  hold(w, "gorus", 220);
  return fill(w, h.id, CAM.yollar[i][1]).replace("{ne}", talks ? CAM.soylemis : CAM.temiz);
}

// ---- day by day -----------------------------------------------------------------------------------------------------------------------------------------------------
export function gorusAnswer(w: World, id: string, opt: string): string {
  const h = iceride(w).find((q) => q.id === id);
  if (!h) return "";
  if (opt === "soz") {
    kitap(h).soz = 1;
    h.sadik = clamp(h.sadik + 3);
    return HANE.soz;
  }
  h.sadik = clamp(h.sadik - 6);
  return HANE.sus;
}
export function gorusMinute(w: World, m: number): void {
  const p = w.player,
    c = p.crew,
    tod = todOf(m);
  if (c.cam && m - c.cam.m > 60) delete c.cam;
  // whoever came out since goes to one door first, and then perhaps to the other
  for (const h of c.hands) if (h.aile && h.why !== "icerde") {
    const good = h.aile.son !== undefined || h.aile.gor !== undefined || h.aile.iht !== undefined;
    delete h.aile;
    if (tod % 10 === 0 || good) text(w, h.id, fill(w, h.id, good ? HANE.dondu : HANE.kirgin), { kind: "tayfa" });
    h.sadik = clamp(h.sadik + (good ? 8 : -8));
  }
  if (tod === hm(18, 30) && dowOf(m) === 4) {
    for (const h of iceride(w)) if (h.aile?.soz && (h.aile.son ?? -1e9) < m - 5 * DAY) {
      if (c.kasa < zarfTutar(h)) {
        text(w, "anne", fill(w, h.id, HANE.bos), { kind: "tayfa" }); // promised, and the box was empty: she says so, he will hear of it
        continue;
      }
      c.kasa = r2(c.kasa - zarfTutar(h));
      geldi(w, h, 4);
    }
    // the other way round: one's own door, while one is away
    const good = c.hands.filter((h) => !h.out);
    if (p.held === "cezaevi" && good.length && c.kasa >= 90 && good.reduce((s, h) => s + h.sadik, 0) / good.length >= 55) {
      c.kasa = r2(c.kasa - 90);
      c.f.eve = (c.f.eve ?? 0) + 1;
      if (p.love.stage >= 3) p.love.huzur = clamp(p.love.huzur + 4);
      if (p.rent.owed) p.rent.owed = r2(Math.max(0, p.rent.owed - 90));
      else p.money = r2(p.money + 90);
    }
  }
  if (tod !== hm(12, 30)) return;
  for (const h of iceride(w)) {
    const a = kitap(h);
    if (!a.yaz && h.out - m < 1000 * DAY) {
      a.yaz = m;
      text(w, "anne", fill(w, h.id, one(w, HANE.ilk, 7711 + hashStr(h.id) % 7)), { kind: "tayfa", ref: `hane:${h.id}`, until: m + 2 * DAY, opts: [{ id: "soz", label: `Cuma zarfı gelir · ${tl(zarfTutar(h))}` }, { id: "yok", label: "Yanlış numara" }] });
      continue;
    }
    const inside = m - a.yaz!;
    if (inside < 5 * DAY || (a.son ?? -1e9) > m - 9 * DAY || a.dedi) continue;
    // nobody has knocked: it is counted, and it is thought about at night
    if (inside > 6 * DAY && !a.say) {
      a.say = 1;
      for (const q of c.hands) if (q !== h) q.sadik = clamp(q.sadik - 3);
      w.feed.push({ m, text: fill(w, h.id, one(w, HANE.dedi, 7717)) });
    }
    if (rnd2(w) < ((78 - h.sadik) / 260) * (a.sus ? 0.45 : 1)) {
      a.dedi = 1;
      record(w, "harac", 0.5, 12);
      w.feed.push({ m, text: fill(w, h.id, HANE.konustu) });
      if (!w.convo && !p.held) w.toast = { text: fill(w, h.id, HANE.konustu), tick: w.tick };
    }
  }
}
/** What is said at the gate when one comes out oneself. */
export function eveGelen(w: World): string {
  const c = w.player.crew;
  if (!c.f.eve) return "";
  delete c.f.eve;
  const who = w.player.love.stage >= 3 ? w.npcs.find((n) => n.id === w.player.love.who)?.title : undefined;
  return who ? EVE[1].replace("{kim}", who) : EVE[0];
}
export const gorusDates = (w: World): { m: number; title: string }[] => {
  const m = minuteOf(w),
    d = dayOf(m) + ((6 - dowOf(m) + 7) % 7);
  return iceride(w).filter((h) => h.out > d * DAY && (h.aile?.gor ?? -1e9) < m - 6 * DAY).slice(0, 2).map((h) => ({ m: d * DAY + hm(8), title: `${title(w, h.id)}: görüş günü` }));
};
