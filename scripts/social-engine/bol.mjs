// How the game's own test files are shared between two machines, so that one whole run of them is two short jobs instead of a long one: GitHub gives this
// repository twenty machines at a time, and forty short jobs fill them better than twenty long ones. parts.test.mjs puts the halves together again.

/** Seconds on one core, for the files that take more than ten. They only share the work out: a file that is not here is in one of the halves all the same. */
const UZUN = { school: 265, heir: 232, years: 154, family: 139, shop: 126, time: 124, fate: 117, career: 74, estate: 58, semtler: 46, sim: 41, el: 41, mekan: 38, crime: 34, buttons: 30, balance: 28, tasinma: 27, crew: 23, gossip: 21, hal: 18, mood: 13, story: 12, lives: 12 };
const long = (f) => UZUN[f.replace(".test.ts", "")] ?? 2;
/** `which`: "0/2" is the first of two; nothing is all of them. */
export function testParcasi(all, which) {
  if (!which) return { files: [...all], long };
  const [, i, n] = /^(\d+)\/(\d+)$/.exec(which) ?? [];
  if (n === undefined || Number(n) < 1 || Number(i) >= Number(n)) throw new Error(`SE_YARI is "0/2", not "${which}"`);
  const parts = Array.from({ length: Number(n) }, () => ({ sn: 0, files: [] }));
  for (const f of [...all].sort((a, b) => long(b) - long(a) || (a < b ? -1 : 1))) {
    const to = parts.reduce((a, b) => (b.sn < a.sn ? b : a));
    to.sn += long(f);
    to.files.push(f);
  }
  return { files: parts[Number(i)].files, long };
}
