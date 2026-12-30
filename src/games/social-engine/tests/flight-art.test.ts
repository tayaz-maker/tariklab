// A transfer takes place in the airport's city, even before the simulated passenger has left the old district.
import assert from "node:assert/strict";
import test from "node:test";
import { airportRide, cabinRow, flightFrame, type UcSahne } from "../render/yol/ucak.ts";
import { lineWidth } from "../render/font.ts";
import { airportBoard } from "../render/yol/metro.ts";
import { ALANLAR } from "../world/havalimani.ts";

test("the two ends of each flight show their own city and the correct vehicle above or below ground", () => {
  for (const a of ALANLAR) {
    const arriving = a.il === "istanbul" ? "WAW" : "IST";
    const tur = a.kod === "ESB" ? "otobus" : a.kod === "ADB" || a.kod === "WAW" ? "tramvay" : "metro";
    assert.equal(airportRide({ adim: "sehir", a: a.kod, b: arriving, geri: true }).il, a.il, "missed flight back home");
    for (const adim of ["sehir", "yol"] as const) {
      const [from, to] = adim === "sehir" ? [arriving, a.kod] : [a.kod, arriving];
      const r = airportRide({ adim, a: from, b: to, hat: a.hat });
      assert.equal(r.il, a.il, a.kod);
      assert.equal(r.tur, tur, a.kod);
      assert.equal(r.banliyo, tur === "tramvay", a.kod);
      assert.equal(r.renk, a.hat?.renk ?? "#e8eaf4");
    }
  }
});

test("reduced motion freezes the airport view without touching the traveller's progress", () => {
  const uc: UcSahne = { adim: "yol", a: "IST", b: "WAW", hava: "DA", renk: "#c05046", no: "DA 315", kalkis: "13.15",
    p: 0.19, cam: true, uyku: false, pl: false, sarsinti: false, yap: [] };
  for (const adim of ["yol", "ucus", "sehir"] as const) {
    uc.adim = adim;
    assert.equal(flightFrame({ uc, still: true })?.p, 0.5);
    assert.equal(flightFrame({ uc: { ...uc, p: 0.82 }, still: true })?.p, 0.5);
    assert.equal(flightFrame({ uc, still: false })?.p, 0.19);
    assert.equal(uc.p, 0.19);
  }
});

test("the seat arm stays below the shoulders and above the knees at every cabin height", () => {
  for (const floor of [160, 187, 231, 302]) {
    const { feet, scale, arm } = cabinRow(floor);
    // render/folk.ts puts a seated figure's shoulders at FEET - 14 and hips at FEET - 5.
    assert.ok(arm > feet - 14 * scale);
    assert.ok(arm + 5 < feet - 5 * scale);
    assert.ok(feet < floor);
  }
});

test("the shorter flight view can still display every airport station on the train", () => {
  for (const { hat } of ALANLAR) {
    if (!hat || !hat.ad.startsWith("M")) continue;
    for (const name of hat.duraklar) {
      const label = airportBoard(hat.ad, name, 160);
      assert.ok(label.endsWith(name));
      assert.ok(lineWidth(label) + 10 <= 160);
    }
  }
});
