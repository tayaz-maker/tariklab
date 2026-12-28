// Under the open sky (sim/play/acikhava.ts), on the real page: what each place offers, the three games of the hand it brought (a carpet with a mill, a wing, a
// sail) on a small screen, a tall one and one laid down, each played to its end by itself; a hill, and a night in a tent that ends at seven.
import assert from "node:assert/strict";
import { SIZES, audit } from "./phone.mjs";
import { life } from "./road.mjs";

/** quarter, place, day of the first year, minute of that day, what is done there, whether it is played by hand */
const YERLER = [
  ["karsiyaka", "ksk.pupa", 47, 720, "ah_yelken", true], ["golbasi", "gol.sogut", 47, 720, "ah_parasut", true], ["gaziemir", "gaz.stant", 47, 720, "ah_drone", true], ["konak", "kon.isik", 47, 1000, "ah_minigolf", true],
  ["beykoz", "byk.cifte", 47, 720, "ah_kurek", true], ["golbasi", "gol.durbunluk", 170, 420, "ah_nobet", false], ["sincan", "sin.masal", 47, 900, "ah_rampa", false], ["adalar", "adl.kumsal", 80, 720, "ah_dalis", false],
  ["wilanow", "wil.sele", 47, 720, "ah_golf", true], ["zoliborz", "zol.kiyi", 170, 480, "ah_mantar", false], ["atasehir", "ats.tur", 47, 600, "ah_zirve", false], ["balcova", "bal.ates", 47, 1060, "ah_kamp", false],
];
export async function acikhavaChecks(browser, base, out) {
  const problems = [], elde = new Set();
  let looked = 0;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 632 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }),
    { page, errs, se } = await life(ctx, base, true),
    look = async (label, picture, sizes = [[390, 632], [320, 568]]) => {
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(80);
        looked++;
        for (const b of await se(audit)) problems.push(`${label} at ${width}×${height}: ${b}`);
        if (picture && width === 390) await page.screenshot({ path: `${out}/acik-${picture}.png` });
      }
      await page.setViewportSize({ width: 390, height: 632 });
      await page.waitForTimeout(60);
    },
    sayfa = async (yer, m) => {
      await se(([yer, m]) => {
        const s = window.__se, w = s.world(), p = w.player;
        window.__sus?.();
        w.fight = w.convo = null;
        w.tick = (m - 300) * 20;
        Object.assign(p, { seat: null, held: null, sleepUntil: 0, hunger: 20, energy: 95, money: 9000 });
        p.stats.saglik = 90;
        s.open(`svc:mekan:${yer}`);
      }, [yer, m]);
      await page.waitForTimeout(150);
    };
  for (const [semt, yer, gun, dk, id, elle] of YERLER) {
    await se((y) => window.__se.git(y), semt);
    const dugme = page.locator(`#panel [data-svc="${id}"]`);
    // the first day on which the place is open and the sky is dry
    let bulundu = false;
    for (let g = gun; g < gun + 16 && !bulundu; g++) {
      await sayfa(yer, g * 1440 + dk);
      bulundu = (await dugme.count()) > 0 && (await dugme.isEnabled());
    }
    if (!bulundu) {
      problems.push(`${yer}: ${id} on altı gün boyunca kapalı`);
      continue;
    }
    await dugme.scrollIntoViewIfNeeded();
    await look(`${yer} sayfası`, yer);
    await dugme.scrollIntoViewIfNeeded();
    await dugme.tap();
    await page.waitForTimeout(250);
    if (elle) {
      const oyun = await se(() => [...document.querySelector("#panel .el")?.classList ?? []].find((c) => c.startsWith("el-")));
      assert.ok(oyun, `${yer}: el oyunu açılmadı`);
      const ilk = !elde.has(oyun);
      elde.add(oyun);
      if (ilk) await look(`${oyun}, başlamadan`, `${yer}-0`, [[390, 632], ...SIZES]);
      await page.locator('#panel [data-el="basla"]').tap();
      await se(() => window.__se.elKendi());
      if (ilk) {
        await page.waitForTimeout(1600);
        await look(`${oyun}, oynanırken`, `${yer}-1`, [[390, 632], [844, 390]]);
      }
      // it ends by itself, and the page behind it has gone
      await page.waitForFunction(() => !document.querySelector("#panel .el"), null, { timeout: 60000 }).catch(() => problems.push(`${yer}: ${oyun} bitmedi`));
    }
    await page.waitForTimeout(250);
    const [tuttu, basamak] = await se((id) => {
      const w = window.__se.world(), a = w.player.acik ?? { d: {}, zirve: [], kamp: 0 };
      return [w.player.held, a.d[id.slice(3)]?.n ?? a.zirve.length];
    }, id);
    if (!tuttu) problems.push(`${yer}: ${id} zaman almadı`);
    if (elle && !basamak) problems.push(`${yer}: ${id} iyi oynandı, basamak ilerlemedi`);
    if (id === "ah_kamp") {
      await page.waitForFunction(() => !window.__se.world().player.held, null, { timeout: 90000 }).catch(() => problems.push("çadırda sabah olmadı"));
      const sabah = await se(() => { const w = window.__se.world(); return [(w.tick / 20 + 300) % 1440, w.player.acik?.kamp]; });
      if (Math.abs(sabah[0] - 420) > 15 || sabah[1] !== 1) problems.push(`çadır: ${sabah}`);
    }
  }
  await ctx.close();
  assert.deepEqual([...elde].sort(), ["el-golf", "el-kanat", "el-kurek", "el-yelken"]);
  return { looked, oyun: elde.size, problems: [...new Set([...problems, ...errs])] };
}
