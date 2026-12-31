// From the title page to the last card in all three browsers. The bot (bot.mjs) plays in Chromium; this takes the same
// checks through WebKit, which is what every browser on an iPhone is, and through Firefox. Run it before a release:
//   node scripts/social-engine/tour.mjs [webkit,firefox,chromium] [slow,phone,firstDay,moments,road,gecit,arac,yazi,misafir,yolcu,bisiklet,akis,bakim,kaza,taksiyol,fren,flat,crew,elden,career,school,shop,estate,family,kids,years,heir,dues,bills,days,chase,caper,ward,nizam,habit,fame,quarter,sokak,kopek,meclis,bina,kart,hal,time,share,saves,worst]
// It serves the committed build itself, or uses SE_URL. A line for every check; the exit code is 1 if one of them failed.
import * as playwright from "playwright";
import { serve } from "./serve.mjs";
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { careerChecks } from "./career.mjs";
import { schoolChecks } from "./school.mjs";
import { estateChecks } from "./estate.mjs";
import { familyChecks } from "./family.mjs";
import { kidChecks } from "./kids.mjs";
import { yearChecks } from "./years.mjs";
import { duesChecks } from "./dues.mjs";
import { billChecks } from "./bills.mjs";
import { dayChecks } from "./days.mjs";
import { chaseChecks } from "./chase.mjs";
import { caperChecks } from "./caper.mjs";
import { wardChecks } from "./ward.mjs";
import { nizamChecks } from "./nizam.mjs";
import { habitChecks } from "./habit.mjs";
import { fateChecks } from "./fate.mjs";
import { taniChecks } from "./tani.mjs";
import { fameChecks } from "./fame.mjs";
import { damaChecks } from "./dama.mjs";
import { quarterChecks } from "./quarter.mjs";
import { binaChecks } from "./bina.mjs";
import { kartChecks } from "./kart.mjs";
import { kopekChecks } from "./kopek.mjs";
import { meclisChecks } from "./meclis.mjs";
import { sokakChecks } from "./sokak.mjs";
import { halChecks } from "./hal.mjs";
import { aksamChecks } from "./aksam.mjs";
import { disChecks } from "./dis.mjs";
import { yolChecks } from "./yol.mjs";
import { donemChecks } from "./donem.mjs";
import { cakisChecks, edebChecks } from "./edebiyat.mjs";
import { vefaChecks } from "./vefa.mjs";
import { zanaatChecks } from "./zanaat.mjs";
import { heirChecks } from "./heir.mjs";
import { shopChecks } from "./shop.mjs";
import { crewChecks } from "./crew.mjs";
import { eldenChecks } from "./elden.mjs";
import { eyesOnly } from "./eyes.mjs";
import { flatChecks } from "./flat.mjs";
import { momentChecks } from "./moments.mjs";
import { found, phoneChecks } from "./phone.mjs";
import { roadChecks } from "./road.mjs";
import { gecitChecks } from "./gecit.mjs";
import { taksiyolChecks } from "./taksiyol.mjs";
import { kazaChecks } from "./kaza.mjs";
import { bakimChecks } from "./bakim.mjs";
import { akisChecks } from "./akis.mjs";
import { yolcuChecks } from "./yolcu.mjs";
import { bisikletChecks } from "./bisiklet.mjs";
import { misafirChecks } from "./misafir.mjs";
import { aracChecks, yaziChecks } from "./arac.mjs";
import { frenChecks } from "./fren.mjs";
import { saveChecks } from "./saves.mjs";
import { shareChecks } from "./share.mjs";
import { slowChecks } from "./slow.mjs";
import { timeChecks } from "./time.mjs";
import { interruptionChecks } from "./interruptions.mjs";
import { vatandasChecks } from "./evatandas.mjs";
import { semtlerChecks } from "./semtler.mjs";
import { karakolChecks } from "./karakol.mjs";
import { karinChecks } from "./karin.mjs";
import { subeChecks } from "./sube.mjs";
import { tasinmaChecks } from "./tasinma.mjs";
import { kayipChecks } from "./kayip.mjs";
import { mekanChecks } from "./mekan.mjs";
import { metrobusChecks } from "./metrobus.mjs";
import { ozelChecks } from "./ozel.mjs";
import { acikhavaChecks } from "./acikhava.mjs";
import { bogaziciChecks } from "./bogazici.mjs";
import { havalimaniChecks } from "./havalimani.mjs";
import { durakChecks } from "./durak.mjs";
import { uzakChecks } from "./uzak.mjs";
import { worstMust } from "./worst.mjs";

const CHECKS = { acikhava: acikhavaChecks, durak: durakChecks, havalimani: havalimaniChecks, bogazici: bogaziciChecks, gecit: gecitChecks, yazi: yaziChecks, misafir: misafirChecks, yolcu: yolcuChecks, bisiklet: bisikletChecks, akis: akisChecks, bakim: bakimChecks, kaza: kazaChecks, taksiyol: taksiyolChecks, arac: aracChecks, fren: frenChecks, vatandas: vatandasChecks, semtler: semtlerChecks, tasinma: tasinmaChecks, kayip: kayipChecks, mekan: mekanChecks, metrobus: metrobusChecks, ozel: ozelChecks, uzak: uzakChecks, sube: subeChecks, karakol: karakolChecks, karin: karinChecks, slow: slowChecks, phone: phoneChecks, firstDay: eyesOnly, moments: momentChecks, road: roadChecks, flat: flatChecks, crew: crewChecks, elden: eldenChecks, career: careerChecks, school: schoolChecks, shop: shopChecks, estate: estateChecks, family: familyChecks, kids: kidChecks, years: yearChecks, heir: heirChecks, dues: duesChecks, bills: billChecks, days: dayChecks, chase: chaseChecks, caper: caperChecks, ward: wardChecks, fate: fateChecks, tani: taniChecks, nizam: nizamChecks, habit: habitChecks, fame: fameChecks, dama: damaChecks, quarter: quarterChecks, sokak: sokakChecks, kopek: kopekChecks, meclis: meclisChecks, bina: binaChecks, kart: kartChecks, hal: halChecks, aksam: aksamChecks, dis: disChecks, yol: yolChecks, donem: donemChecks, vefa: vefaChecks, zanaat: zanaatChecks, edeb: edebChecks, cakis: cakisChecks, time: timeChecks, share: shareChecks, saves: saveChecks, interruptions: interruptionChecks, worst: worstMust },
  [engines = "webkit,firefox,chromium", names = Object.keys(CHECKS).join()] = process.argv.slice(2),
  server = process.env.SE_URL ? null : await serve(),
  base = process.env.SE_URL || `http://127.0.0.1:${server.address().port}/games/social-engine/index.html`;
for (let i = 0; i < 40 && !(await fetch(base).then((r) => r.ok, () => false)); i++) await new Promise((ok) => setTimeout(ok, 250));

let failed = 0;
for (const engine of engines.split(",")) {
  const exe = engine === "chromium" && process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    browser = await playwright[engine].launch({ headless: true, ...(exe ? { executablePath: exe } : {}) }),
    out = join(process.env.SE_OUT || join(tmpdir(), "social-engine-tour"), engine);
  mkdirSync(out, { recursive: true });
  if (engine === "firefox") {
    // Firefox plays a small touch screen, but has no "mobile" switch
    const plain = browser.newContext.bind(browser);
    browser.newContext = (o = {}) => plain(Object.fromEntries(Object.entries(o).filter(([k]) => k !== "isMobile")));
  }
  for (const name of names.split(",")) {
    const from = Date.now();
    let line;
    try {
      const said = await CHECKS[name](browser, base, out),
        bad = found({ [name]: said });
      if (bad.length) failed++;
      line = `${bad.length ? `FAILED  ${bad.slice(0, 12).join("\n    ")}` : "ok"}      ${JSON.stringify(said).slice(0, 160)}`;
    } catch (err) {
      failed++;
      line = `FAILED  ${stripVTControlCharacters(String(err.stack || err)).replace(/data:[^"\s]{200,}/g, "data:…").slice(0, 1800)}`;
    }
    for (const left of browser.contexts()) await left.close(); // a check that failed leaves its page running
    console.log(`${engine.padEnd(8)} ${name.padEnd(9)} ${String(Math.round((Date.now() - from) / 1000)).padStart(4)} s  ${line}`);
  }
  await browser.close();
}
server?.close();
process.exit(failed ? 1 : 0);
