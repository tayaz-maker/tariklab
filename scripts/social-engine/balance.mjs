// How the eight ways of living in Daramcık pay, and beside them one that only lets time go by, two that drink on a clerk's wage and three with a saz, over many lives: plays src/games/social-engine/tests/lives.ts on every core
// and draws the table that docs/social-engine/BALANCE.md shows.
//
//   node scripts/social-engine/balance.mjs [paths=all] [seeds=200] [days=180] [out=/tmp/social-engine-lives.jsonl] [table.md]
//
// Under sixty days the table goes by the week and shows what was gained since the first morning: `balance.mjs all 60 35`
// shows where quick money and slow money part.
// SE_BALANCE_JOBS limits simultaneous lives on a busy computer. The same seeds, time limits and checks still apply.
// Lives already in the output file are not played again, so a long run can be stopped and taken up where it was left.
// SE_PART=2/10 plays only the third tenth and draws nothing: ten machines share the lives, their files are put one after
// another, and the same command without SE_PART finds nothing left to play and draws the table.
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ALL = ["durust", "ticaret", "suc", "kumar", "karisik", "kariyer", "diploma", "esnaf", "duzen", "bagimli", "birakan", "muzik", "calgici", "aksam"],
  NAMES = { durust: "Dürüst iş", ticaret: "Ticaret", suc: "Suç", kumar: "Kumar", karisik: "Karışık", kariyer: "Kadrolu iş", diploma: "Kurs, sonra iş", esnaf: "Esnaf", duzen: "Yalnız zaman geçirme", bagimli: "Kadrolu iş, her akşam içki", birakan: "Aynısı, iki ay sonra bırakan", muzik: "Müzik ve gündelik iş", calgici: "Yalnız müzik", aksam: "Düzenli iş, akşam müzik" },
  [which = "all", seeds = "200", days = "180", out = join(tmpdir(), "social-engine-lives.jsonl"), table] = process.argv.slice(2),
  paths = which === "all" ? ALL : which.split(","),
  lives = fileURLToPath(new URL("../../src/games/social-engine/tests/lives.ts", import.meta.url));
const read = () => (existsSync(out) ? readFileSync(out, "utf8").split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l)) : []).filter((r) => r.days === Number(days));

/** What is still to be played, a few seeds of one path at a time, every path in step with the others. */
const have = new Set(read().map((r) => `${r.path}:${r.seed}`)),
  todo = [];
for (let s = 1; s <= Number(seeds); s++) for (const p of paths) if (!have.has(`${p}:${s}`)) todo.push([p, s]);
const [part, parts] = (process.env.SE_PART ?? "0/1").split("/").map(Number);
if (parts > 1) todo.splice(0, todo.length, ...todo.filter((_, i) => i % parts === part));
let done = 0;
const started = Date.now();
async function hand() {
  for (let job = todo.shift(); job; job = todo.shift()) {
    const [path, seed] = job;
    await new Promise((ok, no) => {
      const child = spawn(process.execPath, ["--experimental-strip-types", "--no-warnings", lives, path, days, String(seed), "1"], { stdio: ["ignore", "pipe", "inherit"] });
      let said = "";
      // a life that stands still is a fault in it, and is said so instead of being waited for
      const late = setTimeout(() => child.kill(), Math.max(4, Number(days) / 15) * 60000);
      child.stdout.on("data", (d) => (said += d));
      child.on("close", (code) => {
        clearTimeout(late);
        const line = said.split("\n").find((l) => l.startsWith("{"));
        if (code || !line) return no(new Error(`${path} ${seed} ended with ${code}`));
        appendFileSync(out, `${line}\n`);
        done++;
        if (done % 25 === 0) console.error(`${done} lives, ${todo.length} to go, ${Math.round((Date.now() - started) / 60000)} min`);
        ok();
      });
    });
  }
}
const jobs = Number(process.env.SE_BALANCE_JOBS ?? availableParallelism());
if (!Number.isSafeInteger(jobs) || jobs < 1) throw new RangeError("SE_BALANCE_JOBS must be a positive integer");
await Promise.all(Array.from({ length: Math.min(jobs, availableParallelism(), todo.length || 1) }, hand));
if (parts > 1) process.exit(0);

const quantile = (v, q) => {
    const s = [...v].sort((a, b) => a - b),
      at = (s.length - 1) * q,
      i = Math.floor(at);
    return s[i] + ((s[i + 1] ?? s[i]) - s[i]) * (at - i);
  },
  mean = (v) => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length),
  lira = (v) => `${v < 0 ? "−" : ""}₺${Math.abs(Math.round(v)).toLocaleString("tr-TR")}`,
  share = (rows, f) => `%${Math.round((100 * rows.filter(f).length) / rows.length)}`;
const rows = read().filter((r) => paths.includes(r.path) && r.seed <= Number(seeds)),
  of = (p) => rows.filter((r) => r.path === p),
  span = Number(days) < 60 ? 7 : 30,
  at = (r, i) => (span === 7 ? r.weeks[i + 1] - r.weeks[0] : r.worth[i]),
  marks = Array.from({ length: Math.floor(Number(days) / span) }, (_, i) => i),
  lines = [
    `| Yol | Hayat | ${marks.map((i) => `${(i + 1) * span}. gün`).join(" | ")} | En kötü onda biri | En iyi onda biri | İlk kira ödendi | Vaktinde | İçeride geçen gün | Tutuklanma | Moral | Sağlık |`,
    `|---|---:|${marks.map(() => "---:").join("|")}|---:|---:|---:|---:|---:|---:|---:|---:|`,
  ];
for (const p of paths) {
  const q = of(p);
  if (!q.length) continue;
  lines.push(
    `| ${NAMES[p]} | ${q.length} | ${marks.map((i) => lira(quantile(q.map((r) => at(r, i)), 0.5))).join(" | ")} | ${lira(quantile(q.map((r) => at(r, marks.length - 1)), 0.1))} | ${lira(quantile(q.map((r) => at(r, marks.length - 1)), 0.9))} | ${share(q, (r) => r.first)} | ${share(q, (r) => r.onTime)} | ${mean(q.map((r) => r.inside)).toFixed(0)} | ${mean(q.map((r) => r.arrests)).toFixed(1).replace(".", ",")} | ${quantile(q.map((r) => r.moral), 0.5).toFixed(0)} | ${quantile(q.map((r) => r.health), 0.5).toFixed(0)} |`,
  );
}
// what has to hold, and whether it does
const last = paths.filter((p) => p !== "duzen" && of(p).length).map((p) => ({ p, v: quantile(of(p).map((r) => at(r, marks.length - 1)), 0.5) })).sort((a, b) => b.v - a.v),
  honest = of("durust"),
  verdict = [];
if (honest.length && span === 30) verdict.push(`Dürüst oyuncunun ilk kirasını ödediği hayatlar: ${share(honest, (r) => r.first)} (istenen en az %80).`);
if (of("duzen").length && last.length && span === 30) {
  const v = quantile(of("duzen").map((r) => at(r, marks.length - 1)), 0.5);
  verdict.push(`Yalnız zaman geçiren hayat ${days}. günde ${lira(v)}: elle oynanan dürüst işin ${(v / Math.max(1, last.find((q) => q.p === "durust")?.v ?? last[0].v)).toFixed(2).replace(".", ",")} katı (istenen: en kârlı yol olmasın).`);
}
if (of("kariyer").length && of("durust").length && span === 30) {
  const q = of("kariyer"),
    v = quantile(q.map((r) => at(r, marks.length - 1)), 0.5) / Math.max(1, quantile(of("durust").map((r) => at(r, marks.length - 1)), 0.5));
  verdict.push(`Kadrolu işi olan ${days}. günde gündelik dürüst işin ${v.toFixed(2).replace(".", ",")} katında (istenen 0,8–1,3)${days >= 360 ? `; ilk yılda bir basamak çıkanların payı ${share(q, (r) => r.rose && r.rose <= 365)} (istenen en az %70)` : ""}.`);
}
if (of("kariyer").length && of("diploma").length && span === 30) {
  const at30 = (p, d) => quantile(of(p).map((r) => at(r, d / 30 - 1)), 0.5),
    ratio = (d) => (at30("diploma", d) / Math.max(1, at30("kariyer", d))).toFixed(2).replace(".", ",");
  verdict.push(`Muhasebe kursuna gidip işe giren, gitmeyenin ${days >= 360 ? `360. günde ${ratio(360)}, ` : ""}${marks.length * 30}. günde ${ratio(marks.length * 30)} katında (istenen: ilk yıl geride, iki yılda önde).`);
}
if (of("bagimli").length && of("kariyer").length && span === 30) {
  const end = (p) => quantile(of(p).map((r) => at(r, marks.length - 1)), 0.5) / Math.max(1, quantile(of("kariyer").map((r) => at(r, marks.length - 1)), 0.5)),
    mood = (p) => Math.round(mean(of(p).map((r) => r.moral)));
  verdict.push(`Aynı işte çalışıp her akşam içen ${days}. günde içmeyenin ${end("bagimli").toFixed(2).replace(".", ",")} katında, morali ${mood("bagimli")}${of("birakan").length ? `; iki ay sonra bırakan ${end("birakan").toFixed(2).replace(".", ",")} katında, morali ${mood("birakan")}` : ""} (içmeyenin morali ${mood("kariyer")}; istenen: içen ikisinden de geride).`);
}
if (of("muzik").length && of("durust").length && span === 30) {
  const end = (p) => quantile(of(p).map((r) => at(r, marks.length - 1)), 0.5);
  verdict.push(`Gündelik işin arasına sokak müziği koyan ${days}. günde yalnız gündelik iş yapanın ${(end("muzik") / Math.max(1, end("durust"))).toFixed(2).replace(".", ",")} katında (istenen 0,8–1,3)${of("calgici").length ? `; yalnız çalan ${lira(end("calgici"))}, kirasını ödeyen ${share(of("calgici"), (r) => r.first)}` : ""}.`);
}
if (last.length > 1 && span === 30) verdict.push(`${days}. günde en çok kazandıran yol ${NAMES[last[0].p]}, ikinci ${NAMES[last[1].p]}: ${(last[0].v / Math.max(1, last[1].v)).toFixed(2).replace(".", ",")} kat (istenen en çok 2).`);
if (span === 7 && honest.length && of("suc").length) {
  const gain = (p, i) => quantile(of(p).map((r) => at(r, i)), 0.5);
  verdict.push(`Suçun kazandırdığı, dürüst işin kaç katı: ${marks.map((i) => `${i + 1}. hafta ${(gain("suc", i) / Math.max(1, gain("durust", i))).toFixed(1).replace(".", ",")}`).join(", ")}.`);
}
const text = `${lines.join("\n")}\n\n${verdict.map((v) => `- ${v}`).join("\n")}\n`;
console.log(text);
if (table) writeFileSync(table, text);
