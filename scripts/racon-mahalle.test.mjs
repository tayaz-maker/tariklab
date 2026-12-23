// The rules, screens and drawings added with the living neighbourhood: crew fit,
// street prices, ranks and their ceremony, the newspaper, faces and icons, and
// saves written by the version before it.
import assert from "node:assert/strict";
import test from "node:test";
import { gunzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadGame } from "./racon-harness.mjs";

const root = new URL("../", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");
const DIR = "public/games/racon";
process.chdir(root);

function oyun(ek = "") {
  const g = loadGame();
  g.win.__raconSeedSabit = 77;
  g.ev(`blank("Deneme");S.origin="koy";enterPlay();${ek}`);
  g.json = (x) => JSON.parse(g.ev(`JSON.stringify(${x})`));
  return g;
}
function cizim() {
  const w = {};
  for (const f of ["portre.js", "cizim.js"]) new Function("window", read(`${DIR}/${f}`))(w);
  return w;
}

test("crew fit: better skill never pays less or fails more, and both stay inside their bounds", () => {
  const g = oyun();
  for (const kind of g.json("Object.keys(IS_BECERI)")) {
    let once = null;
    for (let v = 1; v <= 20; v += 1) {
      const u = g.json(`isUyumu("${kind}",[{id:"x",form:55,yorgunluk:0,stats:STATS.reduce(function(a,s){a[s[0]]=${v};return a;},{})}])`);
      assert.ok(u.para >= 0.75 && u.para <= 1.3 && u.aksama >= 0.02 && u.aksama <= 0.4, `${kind} ${v}`);
      if (once) assert.ok(u.para >= once.para && u.aksama <= once.aksama, `${kind} ${v}`);
      once = u;
    }
  }
  assert.equal(g.json(`isUyumu("kuyum",[]).bant`), "riskli");
});

test("crew fit: every job the planner offers has a skill pair, and tired or sulking men count for less", () => {
  const g = oyun();
  assert.deepEqual(g.json("Object.keys(IS_BECERI)").sort(), g.json("IS_TUR").sort());
  const stat = g.json("STATS.map(function(s){return s[0]})");
  for (const [k, v] of Object.entries(g.json("IS_BECERI"))) for (const s of v[0]) assert.ok(stat.includes(s), `${k}: ${s}`);
  const b = (o) => g.json(`adamBeceri(Object.assign({stats:{agiz:10},form:55,yorgunluk:0},${JSON.stringify(o)}),"agiz")`);
  assert.equal(b({}), 10);
  assert.ok(b({ yorgunluk: 75 }) < b({ yorgunluk: 50 }) && b({ yorgunluk: 50 }) < b({}));
  assert.ok(b({ kus: true }) < b({}));
});

test("crew fit: reopening the same job cannot change whether it goes wrong", () => {
  const g = oyun();
  const j = `{id:"j9",kind:"kuyum",assigned:S.men.map(function(m){return m.id})}`;
  const ilk = g.json(`isAksadiMi(${j})`);
  for (let i = 0; i < 5; i += 1) assert.equal(g.json(`(rng(),isAksadiMi(${j}))`), ilk);
});

test("streets: the price and the jobs needed grow with every street, one street a week", () => {
  const g = oyun("S.kasa=400000;S.cleanKasa=400000;S.dirtyKasa=0;S.week=5;S.streets.forEach(function(s){if(s.sahip!=='sen')s.sahip='bos'});");
  const bedel = [];
  for (const id of ["st_aksem", "st_draman", "st_fener"]) {
    const [once, sart] = [g.json("S.kasa"), g.json("sokakSarti()")];
    g.ev(`S.flags.touchJobs["${id}"]=${sart.is - 1}`);
    assert.ok(g.json(`actionReason("tut",{id:"${id}"})`), "one job short");
    g.ev(`S.flags.touchJobs["${id}"]=${sart.is};act("tut",{id:"${id}"})`);
    assert.equal(g.json(`streetBy("${id}").sahip`), "sen");
    bedel.push(once - g.json("S.kasa"));
    const sonraki = g.json(`S.streets.filter(function(s){return s.sahip!=="sen"})[0].id`);
    g.ev(`S.flags.touchJobs["${sonraki}"]=9`);
    assert.ok(g.json(`actionReason("tut",{id:"${sonraki}"})`), "a second street in the same week");
    g.ev("S.week+=1");
  }
  assert.deepEqual(bedel, [...bedel].sort((a, b) => a - b));
  assert.ok(bedel[2] > bedel[0]);
});

test("ranks: the table walks the whole ladder and the screen reads the same thresholds", () => {
  const g = oyun();
  const sira = g.json("STAGE_ORDER");
  const yol = g.json("KADEME_YOLU");
  sira.slice(0, -1).forEach((s, i) => assert.equal(yol[s].next, sira[i + 1]));
  assert.equal(yol[sira.at(-1)], undefined);
  for (const s of sira.slice(0, -1)) {
    g.ev(`S.stage="${s}"`);
    assert.deepEqual(g.json("kademeYolu().liste.map(function(k){return [k.tip,k.hedef]})"), yol[s].kos);
    assert.ok(!/undefined|NaN/.test(g.ev("yolHtml(false)")));
  }
  for (const s of sira.slice(1)) assert.equal(g.json(`(TOREN_SOZ["${s}"]||[]).length`), 3, `${s} has no line in three languages`);
});

test("ceremony: a new rank opens it once, any next step closes it, a running scene comes first", () => {
  const g = oyun("S.week=6;S.stage='serseri';S.flags.completedJobs=9;S.streets[0].heat=10;");
  g.ev("stageGate()");
  assert.equal(g.ev("S.stage"), "delikanli");
  assert.equal(g.ev("kipBul()"), "toren");
  const html = g.ev("torenKart()");
  assert.match(html, /<h1 class="ttl">delikanlı<\/h1>/);
  assert.match(html, /data-act="toren-tamam"/);
  g.ev("UI.sahne=true");
  assert.notEqual(g.ev("kipBul()"), "toren");
  g.ev("UI.sahne=false");
  assert.equal(g.ev("kipBul()"), "toren");
  g.ev('act("toren-tamam",{})');
  assert.equal(g.ev("kipBul()"), "bant");
  g.ev("UI.toren={kademe:S.stage,geldi:[],gelmedi:[]};act('nav',{id:'kasa'})");
  assert.equal(g.ev("kipBul()"), "bant");
  assert.ok(!g.localStorage.getItem("tariklab::racon:1").includes('"toren"'), "the ceremony is never saved");
});

test("ceremony: a rank won inside a job waits until the player leaves the job's last page", () => {
  const g = oyun("S.week=6;S.stage='serseri';S.flags.completedJobs=2;S.streets[0].heat=10;");
  g.ev(
    'S.jobs=[{id:"son-is",kind:"tahsilat",streetId:S.streetHome,prepLeft:0,assigned:[S.men[0].id],tags:[],phase:"running",tickIndex:0}];UI.sahne=true;UI.jobId="son-is";UI.jobOrders=[];finishJob();UI.jobDone=true;',
  );
  assert.equal(g.ev("S.stage"), "delikanli", "the third job brings the first rank");
  assert.notEqual(g.ev("kipBul()"), "toren", "the job's own page is still open");
  g.ev('act("job-tamam",{})');
  assert.equal(g.ev("kipBul()"), "toren");
  g.ev('act("toren-tamam",{})');
  assert.notEqual(g.ev("kipBul()"), "toren");
  g.ev("UI.toren={kademe:S.stage,geldi:[],gelmedi:[]};enterPlay()");
  assert.notEqual(g.ev("kipBul()"), "toren", "another life starts without it");
});

test("last page: victory and both defeats say what happened, with no raw ids", () => {
  const g = oyun("S.stage='hanedan';S.men[0].durum='olu';depthRecordDecision('kuyum','ates',[],'para 1 · baskı 2 · tanık 0');");
  for (const [son, bas] of [["zafer", "Hanedan kuruldu"], ["hanedan", "Halef seçilmedi"], ["amca", "Amca desteğini çekti"]]) {
    g.ev(`S.flags.oyunSonu="${son}"`);
    const html = g.ev("sonKart()");
    assert.ok(html.includes(bas), son);
    assert.match(html, /kuyum tırnak · ateş ettin/);
    assert.match(html, /data-act="menu" data-go="home"/);
    assert.doesNotMatch(html, /undefined|NaN|kontrollu|paraOdakli/);
    assert.equal(g.ev("kipBul()"), "son");
  }
  const { win } = g;
  const aile = [...read(`${DIR}/content.js`).matchAll(/family: "([a-z]+)"/g)].map((m) => m[1]);
  assert.ok(win.RaconContent && aile.length > 30);
  for (const a of new Set(aile)) assert.equal(g.json(`(AILE_AD["${a}"]||[]).length`), 3, a);
  for (const k of g.json("Object.keys(S.depth.identityScores)")) assert.equal(g.json(`(KIMLIK_AD["${k}"]||[]).length`), 3, k);
});

test("newspaper: more than three plain papers fold into it, decisions never do", () => {
  const g = oyun("S.inbox=[];");
  for (let i = 0; i < 3; i += 1) g.ev(`pushInbox("Haber ${i}","Kahvede konuşuldu.")`);
  assert.equal(g.json("masa().gazete"), false);
  g.ev(`pushInbox("Haber 3","Kahvede konuşuldu.");pushInbox("Rıza zam istiyor.","Az buluyor.",{kind:"zam",manId:"m_riza",tutar:700})`);
  assert.equal(g.json("masa().gazete"), true);
  assert.deepEqual(g.json("masa().karar.map(function(x){return x.kind})"), ["zam"]);
  const html = g.ev("gazeteHtml(masa().haber)");
  for (let i = 0; i < 4; i += 1) assert.ok(html.includes(`Haber ${i}`));
  assert.ok(!html.includes("zam istiyor"));
});

test("suffix helper follows Turkish vowel and consonant harmony", () => {
  const g = oyun();
  for (const [ad, tur, son] of [
    ["Hasan", "e", "Hasan'a"], ["Rıza", "e", "Rıza'ya"], ["Nuri", "i", "Nuri'yi"], ["Muharrem", "in", "Muharrem'in"], ["Cevdet", "de", "Cevdet'te"],
    ["Fikret", "den", "Fikret'ten"], ["Bakır Eşik", "de", "Bakır Eşik'te"], ["Dilsiz Çatı", "in", "Dilsiz Çatı'nın"], ["Çift Kandil", "de", "Çift Kandil'de"], ["Turgut", "i", "Turgut'u"],
  ]) assert.equal(g.json(`ek(${JSON.stringify(ad)},"${tur}")`), son);
});

test("faces: everyone the game can show has a drawing, and it is safe markup", () => {
  const w = cizim();
  const g = oyun();
  const kim = new Set(["sen", ...g.json("S.men.concat(HIRE).map(function(m){return m.id})"), ...g.json("Object.keys(ZINCIR_KIM).map(function(k){return ZINCIR_KIM[k]})")]);
  assert.ok(kim.size > 20);
  for (const id of kim) {
    if (id !== "sen" && id !== "mudur" && !/^m_/.test(id)) assert.ok(w.RaconPortre.YUZ[id], `${id} has no face of its own`);
    for (const durum of ["hazir", "yorgun", "yarali", "hapis", "olu", "asker"]) {
      const svg = w.RaconPortre.svg(id, { durum, ad: `<b>"${id}"&` });
      assert.match(svg, /^<svg class="rp/);
      assert.doesNotMatch(svg, /undefined|NaN|<b>/);
    }
  }
  for (const kademe of g.json("STAGE_ORDER")) for (const koken of ["koy", "hapis", "borc"]) assert.doesNotMatch(w.RaconPortre.svg("sen", { kademe, koken }), /undefined|NaN/);
  const ids = [...(w.RaconPortre.svg("m_hasan", {}) + w.RaconPortre.svg("m_hasan", {})).matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, "two portraits on one page must not share ids");
});

test("icons and pictures: every menu entry, shop item, property and badge is drawn", () => {
  const w = cizim();
  const g = oyun();
  for (const id of g.json("NAV.concat(LOCKED_NAV.filter(function(n){return ['mahalleler','ekip','masa'].indexOf(n.id)>=0})).map(function(n){return n.id})")) assert.match(w.RaconCizim.ikon(id), /<(path|circle|rect)/, id);
  for (const id of g.json("SHOP.map(function(i){return i.id})")) assert.match(w.RaconCizim.esya(id), /<svg/, id);
  for (const id of g.json("EMLAK.map(function(i){return i.id})")) assert.match(w.RaconCizim.emlak(id), /<svg/, id);
});

test("scene model: six streets with finite numbers on every map layer, and a stand for every screen", async () => {
  const g = oyun("S.dosya=80;S.streets[2].sahip='rakip';S.streets[3].terorMahalle=90;");
  g.ev('S.screen="harita"');
  for (const katman of ["control", "trust", "risk", "resource", "favor"]) {
    g.ev(`UI.agLayer="${katman}"`);
    const m = g.json("mahalleModeli()");
    assert.equal(m.sokak.length, 6);
    for (const s of m.sokak) assert.ok(s.can >= 0.15 && s.can <= 1 && s.kepenk >= 0 && s.kepenk <= 1);
    assert.equal(g.json("plakalar(S.streetHome)").length, 6);
  }
  const { EKRAN_DURAK } = await import(join(root, DIR, "mahalle.js"));
  for (const id of g.json("NAV.map(function(n){return n.id})").concat(["mahalleler", "ekip", "masa"])) assert.ok(EKRAN_DURAK[id], id);
});

test("street talk: lines that fit two rows, the real weekday, and the rain that is drawn", () => {
  let profil = null;
  const kopya = new Function("window", "document", read("public/games/shared/canlilik/racon.js"));
  kopya({ TarikCanlilik: { start: (x) => (profil = x) }, innerWidth: 1440 }, {});
  const sozler = profil.bubbles.lines;
  // two rows of the phone's bubble: BALON in mahalle.js counts on it
  for (const l of sozler)
    for (const d of ["tr", "en", "pl"]) assert.ok(l[d] && l[d].length <= 42, `${d}: ${l[d]}`);
  const oku = (damga, hava) => {
    const ctx = { turn: 7, m: {} };
    profil.read(ctx, { text: (x) => x, $: (q) => (q === "#app" ? { dataset: { hava } } : damga), $$: () => [] });
    return ctx;
  };
  const cuma = sozler.find((l) => /Yarın Cuma/.test(l.tr));
  for (const [damga, olur] of [["H7 · PER", true], ["W7 · THU", true], ["T7 · CZW", true], ["H7 · PZT", false], ["W7 · FRI", false], ["T7 · NIE", false]])
    assert.equal(cuma.when(oku(damga, "")), olur, damga);
  const islak = sozler.find((l) => /Islandık/.test(l.tr));
  assert.deepEqual(["yagmur", "kar", ""].map((h) => islak.when(oku("H7 · SAL", h))), [true, false, false]);
  // a hot file reddens the edges while a day is played, never on the start screen
  const kenar = (kip) => {
    const ctx = { turn: 7, m: {} };
    profil.read(ctx, { text: (x) => x, $: (q) => (q === "#app" ? { dataset: { kip } } : "H7 · SAL"), $$: () => [] });
    ctx.m = { dosya: 90, racon: 20, kasa: 100, saygi: 80 };
    return [profil.danger(ctx) > 0, profil.thrive(ctx) > 0];
  };
  for (const kip of ["bant", "harita", "sahne"]) assert.deepEqual(kenar(kip), [true, true], kip);
  for (const kip of ["menu", "toren", "son"]) assert.deepEqual(kenar(kip), [false, false], kip);
  const g = oyun();
  const say = {};
  for (let gun = 1; gun <= 7 * 20; gun++) {
    g.ev(`S.week=${Math.ceil(gun / 7)};S.day=${((gun - 1) % 7) + 1};S.flags.bugun=${gun % 13 ? '"Hava açık."' : '"Yağmur başladı."'};mahalleyeSoyle();`);
    const hava = g.ev('document.getElementById("app").dataset.hava');
    const model = g.json("havaDurumu()");
    assert.equal(hava, model.yagmur ? "yagmur" : model.karYagiyor ? "kar" : "");
    say[hava] = (say[hava] || 0) + 1;
  }
  assert.ok(say.yagmur && say.kar && say[""], JSON.stringify(say));
});

test("a save written by the previous version opens, keeps its life and plays on", () => {
  const ham = gunzipSync(readFileSync(join(root, "scripts/fixtures/racon-v1-save.json.gz"))).toString("utf8");
  const eski = JSON.parse(ham.startsWith("{") ? ham : ham.slice(ham.indexOf("{")));
  const g = loadGame();
  g.win.__raconSeedSabit = 5;
  g.localStorage.setItem("tariklab::racon:1", ham);
  g.json = (x) => JSON.parse(g.ev(`JSON.stringify(${x})`));
  g.ev('S=loadSave();UI.mode="play";render();');
  const d = eski.S || eski.state || eski;
  assert.equal(g.json("S.lakap"), "Eski Kayıt");
  assert.deepEqual(g.json("[S.week,S.stage,S.men.length]"), [d.week, d.stage, d.men.length]);
  assert.equal(Math.round(g.json("S.kasa")), Math.round(d.kasa));
  assert.deepEqual(g.json("S.streets.map(function(s){return [s.id,s.sahip]})"), d.streets.map((s) => [s.id, s.sahip]));
  for (const ekran of g.json("NAV.map(function(n){return n.id})")) {
    g.ev(`S.screen="${ekran}"`);
    assert.doesNotMatch(g.ev("ustHtml()+screenHtml()"), /undefined|NaN/, ekran);
  }
  g.ev("UI.fastJob=true");
  for (let gun = 0; gun < 21; gun += 1) {
    g.ev('act("ilerlet",{})');
    if (g.ev("UI.modal")) g.ev('act("threat-yes",{})');
  }
  assert.equal(g.json("S.week"), d.week + 3);
  assert.ok(g.json("Number.isFinite(S.kasa)&&Number.isFinite(S.dosya)&&S.dosya<=100"));
});
