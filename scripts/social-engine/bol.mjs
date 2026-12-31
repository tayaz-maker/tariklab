// How the game's own test files are shared between three machines, so that one whole run of them is three short jobs instead of a long one: GitHub gives this
// repository twenty machines at a time, and what decides how long the checks take is how evenly those are kept busy to the end. The first of the three has the
// file that cannot be cut any shorter (three lives one after another) and what fits beside it, and is started first. parts.test.mjs puts them together again.

/** Seconds on one core, for the files that take more than ten. They only share the work out: a file that is not here is in one of the parts all the same. */
const UZUN = {
  heir: 280, school: 180, years: 165, family: 154, shop: 147, time: 142, askerlik: 137, fate: 134, career: 90, estate: 64, semtler: 47, el: 45, sim: 43, mekan: 40, crime: 34, buttons: 33, balance: 30, tasinma: 27, crew: 25,
  gossip: 24, hal: 18, mood: 17, story: 15, bills: 15, prices: 14, life: 13, donem: 11, bulas: 11,
};
const long = (f) => UZUN[f.replace(".test.ts", "")] ?? 3;
/** How much of the work each of the three takes: the first is as long as its longest file on four cores, the others share the rest. */
export const PAY = [1.6, 1, 1];
/** `which`: "0/3" is the first of three; nothing is all of them. */
export function testParcasi(all, which) {
  if (!which) return { files: [...all], long };
  const [, i, n] = /^(\d+)\/(\d+)$/.exec(which) ?? [];
  if (n === undefined || Number(n) < 1 || Number(i) >= Number(n)) throw new Error(`SE_PAY is "0/3", not "${which}"`);
  const parts = Array.from({ length: Number(n) }, (_, k) => ({ sn: 0, pay: Number(n) === PAY.length ? PAY[k] : 1, files: [] }));
  for (const f of [...all].sort((a, b) => long(b) - long(a) || (a < b ? -1 : 1))) {
    const to = parts.reduce((a, b) => ((b.sn + long(f)) / b.pay < (a.sn + long(f)) / a.pay ? b : a));
    to.sn += long(f);
    to.files.push(f);
  }
  return { files: parts[Number(i)].files, long };
}
