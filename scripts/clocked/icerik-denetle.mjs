// CLOCKED: checks the content files of the new quarters. node scripts/clocked/icerik-denetle.mjs [--tam]
// Without --tam a file may still be short; with it every quarter has to be complete, pictures included.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

const HERE = new URL("./icerik/", import.meta.url);
export const QUARTERS = ["rakkas", "zemberek", "kumsaati", "yelkovan"];
const HOURS = /^[+-](cokaz|az|orta|cok)$/;
const EFFECTS = { saat: (v) => HOURS.test(v), guven: (v) => Number.isInteger(v) && Math.abs(v) <= 2, itibar: (v) => Number.isInteger(v) && Math.abs(v) <= 1, aranma: (v) => v === 1, esya: (v) => /^[+-][a-z_]{3,24}$/.test(v), iz: (v) => /^[a-z_]{3,32}$/.test(v) };
const NEED = { yerler: 6, kisiler: 3, olaylar: 14, kalabalik: 24, mesajlar: 6 };
// Not allowed anywhere: dates and doses are for a reader to judge, these are not.
const NEVER = [/https?:/i, /\b(intihar|canına kıy)/i, /\b\d+\s*(mg|ml|gram|gr)\b/i, /—/, /lorem/i];

export function check(data, { whole = false, pictures = null } = {}) {
  const bad = [], say = (where, what) => bad.push(`${where}: ${what}`);
  const seen = new Set(), ids = new Set();
  const text = (where, value, most) => {
    if (typeof value !== "string" || !value.trim()) return say(where, "text missing");
    if ([...value].length > most) say(where, `${[...value].length} letters, at most ${most}`);
    for (const rule of NEVER) if (rule.test(value)) say(where, `not allowed: ${rule}`);
    const key = value.toLocaleLowerCase("tr").replace(/[^\p{L}]+/gu, " ").trim();
    if (key.length > 24 && seen.has(key)) say(where, "the same sentence twice"); else seen.add(key);
  };
  const id = (where, value) => {
    if (!/^[a-z][a-z_]{1,31}$/.test(value || "")) say(where, `id "${value}"`);
    if (ids.has(`${where.split(".")[0]}/${value}`)) say(where, `id "${value}" twice`);
    ids.add(`${where.split(".")[0]}/${value}`);
  };
  const choices = (where, list) => {
    if (!Array.isArray(list) || list.length < 2 || list.length > 4) return say(where, "two to four choices");
    if (new Set(list.map((c) => c.id)).size !== list.length) say(where, "two choices share an id");
    for (const c of list) {
      const at = `${where}.${c.id}`;
      text(`${at}.t`, c.t, 34); text(`${at}.cevap`, c.cevap, 170);
      if (c.alt !== undefined) text(`${at}.alt`, c.alt, 44);
      if (!c.etki || !Object.keys(c.etki).length) say(at, "a choice without any effect");
      for (const [k, v] of Object.entries(c.etki || {})) if (!EFFECTS[k]?.(v)) say(at, `effect ${k}: ${JSON.stringify(v)}`);
    }
    if (new Set(list.map((c) => JSON.stringify(c.etki))).size !== list.length) say(where, "two choices do the same");
  };
  const hours = (where, v) => { if (!Array.isArray(v) || v.length !== 2 || !v.every((n) => Number.isInteger(n) && n >= 0 && n <= 1800) || v[0] >= v[1]) say(where, "hours are two minutes of the day, first the earlier"); };

  if (!QUARTERS.includes(data.semt)) say("semt", String(data.semt));
  text("ad", data.ad, 24); text("tanitim", data.tanitim, 90);
  const people = new Set((data.kisiler || []).map((k) => k.id));
  for (const y of data.yerler || []) { const at = `yerler.${y.id}`; id(at, y.id); text(`${at}.ad`, y.ad, 22); text(`${at}.is`, y.is, 60); hours(at, y.acik); if (y.kim && !people.has(y.kim)) say(at, `nobody called ${y.kim}`); if (!(y.sozler?.length >= 2)) say(at, "two sentences at the door"); (y.sozler || []).forEach((s, i) => text(`${at}.sozler${i}`, s, 170)); }
  for (const k of data.kisiler || []) {
    const at = `kisiler.${k.id}`; id(at, k.id); text(`${at}.ad`, k.ad, 26); text(`${at}.is`, k.is, 90);
    if (!Number.isInteger(k.yas) || k.yas < 18) say(at, "everybody here is an adult");
    if (whole && !(k.adimlar?.length >= 5)) say(at, `${k.adimlar?.length || 0} steps, five needed`);
    let day = 0, trails = new Set();
    for (const a of k.adimlar || []) {
      const step = `${at}.${a.id}`;
      if (!Number.isInteger(a.gun) || a.gun < 2 || a.gun > 30 || a.gun < day) say(step, `day ${a.gun}`); day = a.gun;
      if (!Number.isInteger(a.guven) || a.guven < -3 || a.guven > 8) say(step, `trust ${a.guven}`);
      if (a.iz && !trails.has(a.iz)) say(step, `needs the trail "${a.iz}" that no earlier step leaves`);
      text(`${step}.soz`, a.soz, 170); choices(step, a.secenekler);
      for (const c of a.secenekler || []) if (c.etki?.iz) trails.add(c.etki.iz);
    }
    if (whole && !(k.adimlar || []).some((a) => a.iz)) say(at, "no step remembers an earlier one");
  }
  for (const o of data.olaylar || []) { const at = `olaylar.${o.id}`; id(at, o.id); hours(at, o.saat); text(`${at}.soz`, o.soz, 170); choices(at, o.secenekler); }
  (data.kalabalik || []).forEach((s, i) => { text(`kalabalik${i}.sert`, s.sert, 90); if (s.temiz !== s.sert) text(`kalabalik${i}.temiz`, s.temiz, 90); });
  (data.mesajlar || []).forEach((m, i) => { text(`mesajlar${i}`, m.soz, 170); if (!people.has(m.kim)) say(`mesajlar${i}`, `nobody called ${m.kim}`); });
  text("meslek.ad", data.meslek?.ad, 18);
  for (const k of ["iyi", "kotu", "terfi", "kovulma"]) { if (whole && !(data.meslek?.[k]?.length >= 2)) say(`meslek.${k}`, "two sentences"); (data.meslek?.[k] || []).forEach((s, i) => text(`meslek.${k}${i}`, s, 120)); }
  if (whole) {
    for (const [k, n] of Object.entries(NEED)) if (!((data[k]?.length || 0) >= n)) say(k, `${data[k]?.length || 0}, at least ${n}`);
    if (pictures) {
      const rooms = (data.yerler || []).filter((y) => pictures.has(`ic_${y.id}.webp`)).length;
      if (rooms < 3) say("pictures", `${rooms} rooms, three needed`);
      if (!pictures.has(`semt_${data.semt}.webp`)) say("pictures", `semt_${data.semt}.webp`);
      for (const k of people) { if (!pictures.has(`p_${k}.webp`)) say("pictures", `p_${k}.webp`); if (![...pictures.keys()].some((f) => f.startsWith(`p_${k}_`))) say("pictures", `a second face for ${k}`); }
    }
  }
  return bad;
}

export function run({ whole = false } = {}) {
  const pictures = new Map(), folder = new URL("gorsel/", HERE), bad = [];
  if (existsSync(folder)) for (const f of readdirSync(folder)) if (f.endsWith(".webp")) { pictures.set(f, statSync(new URL(f, folder)).size); if (pictures.get(f) > (f.startsWith("p_") ? 40 : 90) * 1024) bad.push(`gorsel/${f}: ${Math.round(pictures.get(f) / 1024)} KB`); }
  const files = readdirSync(HERE).filter((f) => f.endsWith(".json")), lines = [];
  for (const f of files) {
    const data = JSON.parse(readFileSync(new URL(f, HERE), "utf8")), sample = f === "ornek.json";
    if (!sample && f !== `${data.semt}.json`) bad.push(`${f}: holds "${data.semt}"`);
    bad.push(...check(data, { whole: whole && !sample, pictures }).map((line) => `${f} ${line}`));
    lines.push(`${f}: ${["yerler", "kisiler", "olaylar", "kalabalik", "mesajlar"].map((k) => `${data[k]?.length || 0} ${k}`).join(", ")}`);
  }
  if (whole) for (const q of QUARTERS) if (!files.includes(`${q}.json`)) bad.push(`${q}.json is missing`);
  return { bad, lines };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { bad, lines } = run({ whole: process.argv.includes("--tam") });
  console.log(lines.join("\n"));
  for (const line of bad) console.log("✗ " + line);
  console.log(bad.length ? `${bad.length} problems` : "all clean");
  process.exit(bad.length ? 1 : 0);
}
