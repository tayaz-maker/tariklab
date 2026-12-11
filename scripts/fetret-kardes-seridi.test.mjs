// FETRET: kardeş şeridi. Motorun zarsız niyet tahmini (kardesNiyeti) durumu ve zarı değiştirmez, rakip YZ'nin gerçek
// hamlesiyle uyuşur; bağdaştırıcı (A.kardesSeridi) her kardeş için il, asker, kin, ahit ve niyeti verir.
import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { M, veri } from "./fetret-veri.mjs";
import { hazirOyun } from "./fetret-test-yardimci.mjs";

const OYUN = join(fileURLToPath(new URL("..", import.meta.url)), "public/games/fetret");
const { yukle } = await import(pathToFileURL(join(OYUN, "arayuz/v2/durum-adaptoru.js")).href);
const { yzOrduHamlesi } = await import(pathToFileURL(join(OYUN, "motor/rakip.js")).href);
const oku = async (yol) => JSON.parse(readFileSync(join(OYUN, yol), "utf8"));
const NIYETLER = ["olu", "tutsak", "rehine", "surgun", "yuruyus", "kusatma", "kapali", "sefer", "toplaniyor", "bekliyor"];

function oyun(degistir) {
  const d = M.klon(hazirOyun({ sehzade: "mehmed", mod: "tarihi", tohum: "serit" }));
  d.bekleyen = [];
  d.bayraklar.timurAnadoluda = false;
  for (const p of veri.sehzadeSirasi) d.sehzadeler[p].emanet = false;
  degistir?.(d);
  return d;
}

test("niyet: durumu ve zarı değiştirmez, bilinen bir tür döner", () => {
  const d = oyun();
  const once = JSON.stringify(d);
  for (const p of veri.sehzadeSirasi) {
    const n = M.kardesNiyeti(d, veri, p);
    assert.ok(NIYETLER.includes(n.tur), `${p}: ${n.tur}`);
    if (n.hedef) assert.ok(d.bolgeler[n.hedef], `${p}: hedef bir il`);
  }
  assert.equal(JSON.stringify(d), once);
});

test("niyet: ölü, tutsak ve rehine kardeşin hamlesi yoktur", () => {
  const d = oyun((x) => {
    x.sehzadeler.isa.hayatta = false;
    x.sehzadeler.musa.durum = "tutsak";
    x.sehzadeler.suleyman.emanet = true;
  });
  assert.equal(M.kardesNiyeti(d, veri, "isa").tur, "olu");
  assert.equal(M.kardesNiyeti(d, veri, "musa").tur, "tutsak");
  assert.equal(M.kardesNiyeti(d, veri, "suleyman").tur, "rehine");
});

test("niyet: yoldaki ordu ve kuşatma olduğu gibi okunur; hedef oyuncunun iliyse `sana`", () => {
  const benim = Object.keys(oyun().bolgeler).find((b) => oyun().bolgeler[b].sahip === "mehmed");
  const d = oyun((x) => {
    x.sehzadeler.suleyman.yuruyus = { tip: "sefer", hedef: benim, nereden: x.sehzadeler.suleyman.konum, durum: "hukumdar", cikis: x.gun, varis: x.gun + 7 };
  });
  assert.deepEqual(M.kardesNiyeti(d, veri, "suleyman"), { tur: "yuruyus", hedef: benim, gun: 7, sana: true });
  const k = oyun((x) => {
    x.kusatmalar[benim] = { kim: "isa", baslangic: x.tur, ilerleme: 0, icerde: null };
  });
  assert.deepEqual(M.kardesNiyeti(k, veri, "isa"), { tur: "kusatma", hedef: benim, sana: true });
});

test("niyet: askeri sefere yetmeyen kardeş asker toplar; ezici güçteki kardeşin gözü bir ildedir", () => {
  const zayif = oyun((x) => (x.sehzadeler.isa.asker = M.EN_AZ_SEFER_ASKERI - 1));
  assert.equal(M.kardesNiyeti(zayif, veri, "isa").tur, "toplaniyor");
  const guclu = oyun((x) => (x.sehzadeler.isa.asker = 400));
  const n = M.kardesNiyeti(guclu, veri, "isa");
  assert.equal(n.tur, "sefer");
  assert.ok(M.seferHedefleri(guclu, veri, "isa").some((h) => h.bolge === n.hedef && h.tur === "saldiri"));
});

test("niyet: 'sefer' dediği yerde rakip YZ de sefere çıkar (zar yalnız eşit puanlıları ayırır)", () => {
  let sefer = 0;
  let uyusan = 0;
  for (const tohum of ["a", "b", "c", "d", "e", "f"]) {
    const d = M.klon(hazirOyun({ sehzade: "mehmed", mod: "esnek", tohum: `serit-${tohum}` }));
    for (const p of veri.sehzadeSirasi) if (p !== d.oyuncu) d.sehzadeler[p].asker += 60;
    for (const p of veri.sehzadeSirasi) {
      if (p === d.oyuncu || !d.sehzadeler[p].hayatta) continue;
      const n = M.kardesNiyeti(d, veri, p);
      if (n.tur !== "sefer") continue;
      sefer += 1;
      const h = yzOrduHamlesi(M.klon(d), veri, p);
      if (h?.tip === "sefer") uyusan += 1;
    }
  }
  assert.ok(sefer >= 6, `ölçülecek sefer niyeti var (${sefer})`);
  assert.equal(uyusan, sefer, "niyet 'sefer' ise YZ'nin ordu hamlesi de seferdir");
});

test("şerit: her kardeş için il, asker, kin, ahit ve niyet; oyuncu şeritte yok", async () => {
  const A = await yukle({ oku, sorgu: "?dil=tr" });
  const d = oyun((x) => {
    x.sehzadeler.isa.kin.mehmed = 42;
    x.ahitler.push({ a: "mehmed", b: "suleyman", tur: "saldirmazlik", baslangic: x.tur, bitis: x.tur + 3 });
  });
  A.durumYaz(M.kayittanYukle(M.kayitMetni(d), veri));
  const s = A.kardesSeridi();
  assert.deepEqual(s.map((k) => k.id), veri.sehzadeSirasi.filter((p) => p !== "mehmed"));
  for (const k of s) {
    assert.equal(typeof k.ilSayisi, "number");
    assert.equal(typeof k.asker, "number");
    assert.ok(NIYETLER.includes(k.niyet.tur));
  }
  assert.equal(s.find((k) => k.id === "isa").kin, 42);
  const ahit = s.find((k) => k.id === "suleyman").ahit;
  assert.equal(ahit.kalan, 3);
  assert.ok(ahit.turAd);
  assert.equal(s.find((k) => k.id === "isa").ahit, null);
});
