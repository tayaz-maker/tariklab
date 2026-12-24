// Whole lifetimes, a year at a time ("Seneye geç"): what money, the body and a family come to over forty or fifty years. The first month of
// every year is lived step by step, the rest is told, exactly as on the page; whatever is asked is answered as a calm person would.
//
//   node --experimental-strip-types scripts/social-engine/lifetimes.mjs [seeds=4] [years=45] [paths=gunluk,maasli,esnaf,aile] [first=1] [out=lives.jsonl]
//
// One line a life: the path, the seed, and for every year [age, worth, health, spirits, names in the doctor's book, questions, days on a ward].
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = new URL("../..", import.meta.url).pathname,
  at = (f) => import(pathToFileURL(join(root, "src/games/social-engine", f)).href);
const { createWorld } = await at("sim/create.ts"),
  { DAY, TPM, dayOf, minuteOf } = await at("core/time.ts"),
  { step } = await at("sim/engine.ts"),
  { beginPass, endPass, passMinute, passTo, passWhy, resumePass, yearWhy } = await at("sim/pass.ts"),
  { ageOf, hire, momentAct, momentView, quietWay } = await at("sim/career.ts"),
  { openShop, takeOn } = await at("sim/shop.ts"),
  { newSpouse } = await at("sim/household.ts"),
  { netWorth } = await at("sim/finance.ts"),
  { handOver } = await at("sim/routine.ts"),
  { encodeSave } = await at("sim/save.ts"),
  { POSTS } = await at("world/jobs.ts");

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
    openShop(w, ["cinar", "selvi", "kosk"][seed % 3], ["bakkal", "kahve", "kirtasiye"][seed % 3]);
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
for (const path of paths.split(",")) for (let seed = Number(first); seed < Number(first) + Number(seeds); seed++) {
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
