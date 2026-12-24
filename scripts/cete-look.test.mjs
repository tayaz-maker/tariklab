// The look of Çete Savaşları as the owner asked for it: black without a hue, and four sizes of letters.
// The page was dark blue once and said things in thirteen sizes; this keeps either from coming back.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (p) => readFileSync(new URL(`../src/components/game/${p}`, import.meta.url), "utf8");
const css = read("cete.css").replace(/\/\*[\s\S]*?\*\//g, "");
const receipt = read("outcome-moment.css").replace(/\/\*[\s\S]*?\*\//g, "");
const map = read("sehir/harita-cizim.ts");

const rgb = (hex) => {
  const h = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join("") : hex.slice(1);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const spread = (c) => Math.max(...c) - Math.min(...c);
const light = (c) => {
  const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
const token = (name) => {
  const m = css.match(new RegExp(`${name}:\\s*([^;]+);`));
  assert.ok(m, `${name} is gone`);
  return m[1];
};
const hexes = (s) => s.match(/#[0-9a-f]{3,6}\b/gi) ?? [];

test("every surface is black or a small step from it, and has no hue", () => {
  for (const name of ["--kara-0", "--kara-1", "--kara-2", "--kara-3", "--celik", "--masa", "--metal"]) {
    const found = hexes(token(name));
    assert.ok(found.length, `${name} holds no colour`);
    for (const h of found) {
      const c = rgb(h);
      assert.ok(Math.max(...c) <= 32, `${name}: ${h} is not close to black`);
      assert.ok(spread(c) <= 4, `${name}: ${h} has a hue`);
    }
  }
  // the old steel and its light were blue: 217 226 242 and 205 220 250
  assert.doesNotMatch(css + receipt, /rgb\((217 226 242|205 220 250)/);
});

test("the ground and the water of the map are close to black", () => {
  const sea = [map.match(/DENIZ = "(#\w+)"/)[1], ...hexes(map.match(/const SIG[\s\S]*?\];\n/)[0])];
  assert.equal(sea.length, 6);
  for (const h of sea) assert.ok(Math.max(...rgb(h)) <= 56, `water ${h}`);
  const land = [...map.match(/const SAKIN[\s\S]*?\n\];/)[0].matchAll(/\[(\d+), (\d+), (\d+)\]/g)].map((m) => m.slice(1).map(Number));
  assert.equal(land.length, 6);
  for (const c of land) assert.ok(Math.max(...c) <= 40 && spread(c) <= 10, `land ${c}`);
  assert.equal(new Set(land.map(String)).size, 6, "neighbours still differ");
});

test("words stay readable on the lightest black they lie on", () => {
  const card = rgb(hexes(token("--metal"))[0]);
  for (const [name, least] of [["--color-fg", 12], ["--metin", 9], ["--color-muted", 7], ["--color-subtle", 5.5], ["--color-danger", 7], ["--para", 9]])
    assert.ok(contrast(rgb(token(name).trim()), card) >= least, `${name} on a card: ${contrast(rgb(token(name).trim()), card).toFixed(1)}`);
});

test("four sizes of letters, and the screen changes the scale, never a single word", () => {
  // what is a picture rather than a sentence: the title, the signature, the headline of a new file, the sum that flies up, the end of a season
  const pictures = [".cete-isim", ".cete-imza", ".cete-baslik h1", ".cete-sonuc", ".cete-sezon .buyuk"];
  const seen = new Set();
  for (const [sheet, text] of [["cete.css", css], ["outcome-moment.css", receipt]])
    for (const m of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const selector = m[1].trim();
      if (selector.startsWith("@font-face") || pictures.includes(selector)) continue;
      for (const d of m[2].matchAll(/(?:^|[;\s])(?:font-size:\s*([^;]+)|font:\s*[\d]+\s+([^;/]+))/g)) {
        const size = (d[1] ?? d[2]).trim();
        assert.match(size, /^var\(--y([1-4]|-girdi)\)$/, `${sheet} ${selector}: ${size}`);
        seen.add(size);
      }
    }
  assert.equal(seen.size, 5);
  const scales = [...css.matchAll(/--y1: ([\d.]+)rem;\s*--y2: ([\d.]+)rem;\s*--y3: ([\d.]+)rem;\s*--y4: ([\d.]+)rem;/g)].map((m) => m.slice(1).map(Number));
  assert.equal(scales.length, 3, "every screen, small telephones, big screens");
  for (const s of scales) {
    assert.ok(s[0] >= 0.75, "nothing under 12px");
    for (let i = 1; i < 4; i++) assert.ok(s[i] > s[i - 1]);
    assert.ok(s[3] / s[0] <= 1.6, "the largest is not much more than half again the smallest");
  }
  assert.match(token("--y-girdi"), /max\(16px/, "a field under 16px makes the phone zoom");
});
