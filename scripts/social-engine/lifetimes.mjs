// Whole lifetimes, a year at a time ("Seneye geç"): what money, the body and a family come to over forty or fifty years. The first month of
// every year is lived step by step, the rest is told, exactly as on the page; whatever is asked is answered as a calm person would.
//
//   node --experimental-strip-types scripts/social-engine/lifetimes.mjs [seeds=4] [years=45] [paths=gunluk,maasli,esnaf,aile] [first=1] [out=lives.jsonl]
//
// One line a life: the path, the seed, and for every year [age, worth, health, spirits, names in the doctor's book, questions, days on a ward].
//
// The path "kusak" is three lives one after another in one street: the first hands the keys over at sixty-two, the second dies in their own
// time, the third goes on to theirs; every estate is added up, and a month is lived once in ten years. One line a street: for each life the
// age it ended at and how, what there was, and what became of it; at the end how many live there, how old they are, and how long the save is.
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = new URL("../..", import.meta.url).pathname,
  at = (f) => import(pathToFileURL(join(root, "src/games/social-engine", f)).href);
const { createWorld } = await at("sim/create.ts"),
  { DAY, TPM, dayOf, minuteOf } = await at("core/time.ts"),
  { step } = await at("sim/engine.ts"),
  { beginPass, endPass, passMinute, passTo, passWhy, resumePass, yearWhy } = await at("sim/time/pass.ts"),
  { ageOf, hire, momentAct, momentView, quietWay } = await at("sim/work/career.ts"),
  { openShop, takeOn } = await at("sim/work/shop.ts"),
  { newSpouse } = await at("sim/family/household.ts"),
  { netWorth } = await at("sim/money/finance.ts"),
  { handOver } = await at("sim/time/routine.ts"),
  { encodeSave } = await at("sim/save.ts"),
  { POSTS } = await at("world/work/jobs.ts"),
  { WOMEN } = await at("world/people.ts"),
  { makeKid } = await at("sim/family/child.ts"),
  { estateOf, handWhy, inherit, shareOf } = await at("sim/family/heir.ts"),
  { decodeSave } = await at("sim/save.ts");

const [seeds = 4, years = 45, paths = "gunluk,maasli,esnaf,aile", first = 1, out = "lives.jsonl"] = process.argv.slice(2);

/** Nobody is asked twice, nobody fights, and whoever has been taken out of their routine is put back into it. */
const go = (w, to, year) => {
  const pass = beginPass(w, to, year),
    p = w.player;
  let asked = 0,
    ward = 0,
    last = -1;
  while (minuteOf(w) < to && !w.over) {
    const stops = passMinute(w, pass),
      d = dayOf(minuteOf(w));
    if (p.held === "hastane" && d !== last) {
      ward++;
      last = d;
    }
    if (!stops.length) continue;
    if (p.career.at) {
      asked++;
      momentView(w);
      momentAct(w, quietWay(w));
    }
    w.fight = null;
    resumePass(w, pass);
  }
  endPass(w);
  return { asked, ward };
};
function born(path, seed) {
  const w = createWorld(seed, "Deniz", undefined, true, { origin: "ogrenci", sex: seed % 2 ? "k" : "e", age: 26, ev: "isci", town: "van" }),
    p = w.player;
  p.service.st = "yapti";
  p.fin.bank = 6000;
  Object.assign(p.routine, { invite: "git", quiet: ["selam", "mesaj", "para", "saglik", "is"] });
  if (path === "maasli" || path === "aile") {
    hire(w, POSTS[seed % 6], 0, false);
    p.routine.work.k = "isim";
  }
  if (path === "aile") {
    const who = seed % 2 ? "tolga" : "elif";
    Object.assign(p.love, { who, stage: 4, since: minuteOf(w), huzur: 74, wantKids: true });
    p.love.es = newSpouse(w, w.npcs.find((n) => n.id === who), minuteOf(w));
  }
  if (path === "esnaf") {
    p.fin.bank = 30000;
    for (let i = 0; i < 180 * TPM; i++) step(w);
    openShop(w, ["cinar", "selvi", "kosk"][seed % 3], ["bakkal", "kafe", "kirtasiye"][seed % 3]);
    handOver(w, true);
    for (let i = 0; i < 2 * DAY * TPM; i++) {
      step(w);
      w.fight = null;
      if (p.career.at) momentAct(w, quietWay(w));
      if (!p.routine.on && !p.held) handOver(w, true);
    }
    takeOn(w, "elif", true);
  }
  return w;
}
/** Three lives in one street, and what they leave each other. */
function dynasty(seed) {
  const t0 = Date.now(),
    YEAR = 365 * DAY,
    lives = [];
  let w = born("aile", seed),
    worst = 0;
  for (let g = 0; g < 3; g++) {
    const p = w.player,
      she = p.bio.sex === "k";
    if (g) {
      // a post, somebody of about their age, and a child in the third year of it
      p.routine.quiet = ["selam", "mesaj", "para", "saglik", "is", "aile"];
      p.routine.invite = "git";
      hire(w, POSTS[(seed + g) % 6], 0, false);
      p.routine.work.k = "isim";
      const mate = [...w.npcs].filter((n) => WOMEN.has(n.id) !== she).sort((a, b) => Math.abs(a.age - ageOf(w)) - Math.abs(b.age - ageOf(w)))[0];
      Object.assign(p.love, { who: mate.id, stage: 4, since: minuteOf(w), huzur: 74, wantKids: false });
      p.love.es = newSpouse(w, mate, minuteOf(w));
    }
    p.love.kids = [0, 1].slice(0, 1 + ((seed + g) % 2)).map((i) => Object.assign(makeKid(w, minuteOf(w) - Math.round((0.4 + i * 3) * YEAR), p.love.who, `${["Defne", "Ege", "Nehir", "Poyraz"][(g * 2 + i) % 4]}`), { care: "nine", next: minuteOf(w) + DAY }));
    const from = ageOf(w);
    let stuck = 0,
      y = 0,
      by = "";
    while (!w.over && stuck < 80) {
      if (g === 0 && ageOf(w) >= 62 && !handWhy(w, 0)) {
        by = "devir";
        break;
      }
      const no = passWhy(w) ?? yearWhy(w),
        to = passTo(w, no ? "ay" : "yil"),
        pass = beginPass(w, to, !no);
      if (no) stuck++;
      else if (y++ % 10) {
        pass.paper.from = minuteOf(w);
        pass.from = minuteOf(w) - 30 * DAY;
        pass.purse = { emanet: 1500, paket: 700, yemek: -170, kahve: -160, ikram: -80 };
      }
      while (minuteOf(w) < to && !w.over) if (passMinute(w, pass).length) {
        if (w.player.career.at) {
          momentView(w);
          momentAct(w, quietWay(w));
        }
        w.fight = null;
        resumePass(w, pass);
      }
      endPass(w);
    }
    const e = estateOf(w),
      how = by || (e.net > 0 ? "kalsin" : "ret"),
      s = shareOf(w, how, e),
      things = s.take.reduce((v, id) => v + e.goods.find((q) => q.id === id).v, 0);
    if (how !== "ret") worst = Math.max(worst, Math.abs(s.share * e.kids + (e.mate ? e.net * 0.25 : 0) - e.net), Math.abs(things + s.cash + s.tax - s.share));
    lives.push({ name: w.player.name, from, to: ageOf(w), how: w.over ? "öldü" : by || `kaldı: ${passWhy(w) ?? yearWhy(w)}`, net: Math.round(e.net), share: Math.round(s.share), tax: Math.round(s.tax), kids: e.kids });
    if (!w.over && !by) break;
    if (g === 2) break;
    inherit(w, 0, how);
    w = decodeSave(encodeSave(w));
    for (let i = 0; i < DAY * TPM; i++) step(w);
  }
  const ages = w.npcs.map((n) => n.age);
  return { path: "kusak", seed, secs: Math.round((Date.now() - t0) / 1000), lives, off: worst, people: w.npcs.length, oldest: Math.max(...ages), mean: Math.round(ages.reduce((a, b) => a + b, 0) / ages.length), changed: w.npcs.filter((n) => n.gen).length, wed: Object.keys(w.folk?.pairs ?? {}).length / 2, size: encodeSave(w).length, year: 2017 + Math.floor(minuteOf(w) / YEAR) };
}
if (paths.split(",").includes("kusak")) for (let seed = Number(first); seed < Number(first) + Number(seeds); seed++) {
  const line = dynasty(seed);
  appendFileSync(out, `${JSON.stringify(line)}\n`);
  console.log(`kusak ${seed}: ${line.lives.map((q) => `${q.name} ${q.from}→${q.to} ${q.how} ₺${q.net}`).join(" · ")} · ${line.year}, ${line.people} kişi, ${line.changed} kapı değişti, ${line.secs} s`);
}
for (const path of paths.split(",").filter((q) => q !== "kusak")) for (let seed = Number(first); seed < Number(first) + Number(seeds); seed++) {
  const t0 = Date.now(),
    w = born(path, seed),
    p = w.player,
    log = [],
    why = {};
  let end = "";
  while (!w.over && log.length < Number(years)) {
    const no = passWhy(w) ?? yearWhy(w);
    if (no) why[no] = (why[no] ?? 0) + 1;
    if ((why[no] ?? 0) > 40) {
      end = no;
      break;
    }
    // what stands in the way of a year is seen to in the months before it
    const { asked, ward } = go(w, passTo(w, no ? "ay" : "yil"), !no);
    if (p.rent.owed && p.fin.bank > p.rent.owed + 100) {
      p.fin.bank -= p.rent.owed;
      p.rent.owed = 0;
    }
    if (!no) log.push([ageOf(w), Math.round(netWorth(w)), Math.round(p.stats.saglik), Math.round(p.stats.moral), (p.care?.ills ?? []).filter((q) => q.known).length, asked, ward]);
  }
  const line = { path, seed, end: w.over ? w.over.why ?? "bitti" : end, secs: Math.round((Date.now() - t0) / 1000), size: encodeSave(w).length, kids: p.love.kids.length, ills: (p.care?.ills ?? []).map((q) => `${q.k}:${q.st.toFixed(1)}${q.known ? "" : "?"}`), why, years: log };
  appendFileSync(out, `${JSON.stringify(line)}\n`);
  console.log(`${path} ${seed}: ${log.length} yıl, ${line.secs} s, varlık ${log.at(-1)?.[1]}, ${line.ills.join(" ")}${line.end ? ` (${line.end})` : ""}`);
}
