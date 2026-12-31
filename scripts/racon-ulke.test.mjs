// Racon Manager: the country around the block. Which city opens at which rank, what a trip costs and brings,
// and that a life from before the country opens unchanged. Run with `npm test`.
import assert from "node:assert/strict";
import test from "node:test";
import { loadGame } from "./racon-harness.mjs";
import { reader } from "./racon-dil/kontrol.mjs";

function oyun(kur = "") {
  const g = loadGame();
  g.ev(`window.__raconSeedSabit=77;UI.yurt="";blank("Ülke");enterPlay();S.ulke.yurt="mamak";S.kasa=900000;cashNormalize(S);S.streets.forEach(function(s,i){s.sahip=i<3?"sen":"bos";});${kur}`);
  g.json = (c) => JSON.parse(g.ev(`JSON.stringify(${c})`));
  g.html = (id) => g.document.getElementById(id).innerHTML;
  return g;
}
const U = loadGame().win.RaconUlke;

test("twelve cities, every quarter with its words in three languages, and a drawing for each of them", async () => {
  assert.equal(U.SEHIR.length, 12);
  assert.deepEqual([...new Set(U.SEHIR.flatMap((c) => c.semt))], U.SIRA);
  const { ULKE } = await import("../public/games/racon/ulke-veri.js");
  for (const id of U.SIRA) {
    const s = U.SEMT[id];
    assert.ok(s.ad && s.reis && U.HUY[s.huy], id);
    for (const list of [s.soz, s.isi, U.HUY[s.huy].ad]) assert.ok(list.length === 3 && list.every((x) => x.trim().length > 2), id);
    assert.match(ULKE.semt[id], /^M\d+ \d+l[-\d zMl]+z$/, id);
    assert.equal(ULKE.yer[id].length, 2);
  }
  for (const c of U.SEHIR) assert.equal(ULKE.sehir[c.id].length, 6, c.id);
  assert.equal(new Set(U.SIRA.map((id) => U.SEMT[id].reis)).size, U.SIRA.length);
});

test("from every quarter: at home and two neighbours as a tough guy, then three cities a rank, the nearest first", () => {
  for (const yurt of U.SIRA) {
    const order = U.sira(yurt);
    assert.equal(order[0], U.sehri(yurt));
    for (let i = 2; i < 12; i++) assert.ok(U.uzak(order[0], order[i - 1]) <= U.uzak(order[0], order[i]));
    const open = (stage) => order.filter((c) => U.acik(yurt, c.id, stage)).length;
    assert.deepEqual(["serseri", "delikanli", "kabadayi", "agabey", "baba", "aile_reisi", "hanedan"].map(open), [0, 0, 3, 6, 9, 12, 12]);
    for (const id of U.SIRA) {
      assert.ok(U.bedel(yurt, id) >= 60000 && U.bedel(yurt, id) <= 300000);
      assert.ok(U.bedel(yurt, id) / U.pay(yurt, id, 100) > 30, "a quarter takes more than half a year to pay itself back");
      assert.equal(U.pay(yurt, id, 19), 0);
      assert.ok(U.fiyat(yurt, id, "al") > U.fiyat(yurt, id, "masa") && U.fiyat(yurt, id, "masa") > U.fiyat(yurt, id, "goz"));
    }
  }
  for (const [saygi, korku] of [[0, 0], [50, 50], [100, 100]]) {
    const rep = { saygi, korku };
    assert.equal(U.sans("al", rep), 100);
    for (const y of ["masa", "goz"]) assert.ok(U.sans(y, rep) >= 25 && U.sans(y, rep) <= 85);
  }
});

test("a closed road, a second trip, an empty till and two streets too few are all refused, and nothing changes", () => {
  const g = oyun('S.stage="kabadayi"');
  const dene = (kod, yuk) => {
    const once = g.ev("JSON.stringify([S.kasa,S.ulke,S.rep])");
    const sebep = g.ev(`actionReason("${kod}",${JSON.stringify(yuk)})`);
    g.ev(`act("${kod}",${JSON.stringify(yuk)})`);
    if (sebep) assert.equal(g.ev("JSON.stringify([S.kasa,S.ulke,S.rep])"), once, sebep);
    return sebep;
  };
  assert.match(dene("ulke-tut", { id: "baglar", kind: "al" }), /olunca açılır/);
  assert.match(dene("ulke-tut", { id: "mamak", kind: "al" }), /evin/);
  assert.match(dene("ulke-tut", { id: "yok", kind: "al" }), /Böyle bir semt yok/);
  assert.match(dene("ulke-tut", { id: "siteler", kind: "zorla" }), /Böyle bir yol yok/);
  assert.match(dene("ulke-git", { id: "siteler" }), /senin değil/);
  assert.equal(dene("ulke-tut", { id: "siteler", kind: "al" }), "");
  assert.match(dene("ulke-git", { id: "siteler" }), /yola çıktın/);
  g.ev("S.week++;");
  assert.match(dene("ulke-tut", { id: "siteler", kind: "al" }), /zaten senin/);
  assert.equal(dene("ulke-git", { id: "siteler" }), "");
  g.ev("S.week++;S.kasa=3000;cashNormalize(S);");
  assert.match(dene("ulke-tut", { id: "cincin", kind: "al" }), /gerekli/);
  g.ev('S.kasa=900000;cashNormalize(S);S.streets.forEach(function(s,i){s.sahip=i<1?"sen":"bos";});');
  assert.match(dene("ulke-tut", { id: "cincin", kind: "al" }), /iki sokak/);
});

test("money: the road is paid at once, the price only when the deal is made", () => {
  let oldu = 0;
  let olmadi = 0;
  for (let n = 0; n < 60; n++) {
    for (const yol of ["masa", "goz"]) {
      const g = oyun(`S.stage="kabadayi";S.seed=${1000 + n * 37};S.rep.saygi=40;S.rep.korku=40;`);
      const once = g.json("{k:S.kasa,d:S.dosya}");
      g.ev(`act("ulke-tut",{id:"cincin",kind:"${yol}"})`);
      const sonra = g.json("{k:S.kasa,d:S.dosya,t:S.ulke.tut.cincin||null}");
      const yolPara = U.yolParasi("mamak", "cincin");
      if (sonra.t) oldu++;
      else olmadi++;
      assert.equal(once.k - sonra.k, yolPara + (sonra.t ? U.fiyat("mamak", "cincin", yol) : 0));
      if (yol === "goz") assert.ok(sonra.d > once.d, "teeth are heard at the station");
    }
  }
  assert.ok(oldu > 35 && olmadi > 35, `${oldu} deals, ${olmadi} trips for nothing`);
});

test("a week outside: loyalty wears down, the cut comes while it holds, and a forgotten quarter is lost", () => {
  const g = oyun('S.stage="agabey";S.ulke.tut={siteler:{week:1,sadakat:50,gidis:1},cincin:{week:1,sadakat:21,gidis:1}};');
  const once = g.ev("S.kasa");
  g.ev("ulkeHafta()");
  assert.deepEqual(g.json("[S.ulke.tut.siteler.sadakat,S.ulke.tut.cincin.sadakat]"), [47, 18]);
  assert.equal(g.ev("S.kasa") - once, U.pay("mamak", "siteler", 47));
  g.ev("for(var i=0;i<6;i++)ulkeHafta();");
  assert.equal(g.ev("!!S.ulke.tut.cincin"), false);
  assert.ok(g.ev('S.inbox.some(function(x){return x.title==="Çinçin elden gitti."&&x.href==="ulke";})'));
  // somebody at the street desk keeps the hearts warmer
  g.ev('S.genisleme.crews=[{role:"sokak",leadId:S.men[0].id}];S.men[0].durum="hazir";S.ulke.tut.siteler.sadakat=50;ulkeHafta();');
  assert.equal(g.ev("S.ulke.tut.siteler.sadakat"), 49);
  // a quarter outside counts for the ranks like the two next door
  assert.equal(g.ev("acikSemtSayisi()"), 1);
});

test("one trip a week cannot hold the whole country: the income outside has a ceiling", () => {
  const g = oyun('S.stage="hanedan";window.RaconUlke.SIRA.forEach(function(id){if(id!=="mamak")S.ulke.tut[id]={week:1,sadakat:60,gidis:1};});');
  for (let w = 0; w < 80; w++) {
    g.ev("S.week++;");
    const hedef = g.ev('Object.keys(S.ulke.tut).sort(function(a,b){return S.ulke.tut[a].sadakat-S.ulke.tut[b].sadakat;}).filter(function(k){return S.ulke.tut[k].sadakat>=20;})[0]||""');
    if (hedef) g.ev(`act("ulke-git",{id:"${hedef}"})`);
    g.ev("ulkeHafta()");
  }
  const kalan = g.json("Object.keys(S.ulke.tut)");
  assert.ok(kalan.length >= 2 && kalan.length <= 6, `${kalan.length} quarters are left`);
});

test("a life from before the country opens with everything it had, and says once where Avlu stands", () => {
  const g = oyun('S.stage="baba";semtBy("kuzey").acik=true;semtBy("kuzey").sadakat=33;S.men[0].gonul=71;');
  g.ev("writeSave()");
  const raw = JSON.parse(g.localStorage.getItem("tariklab::racon:1"));
  delete raw.ulke;
  g.localStorage.setItem("tariklab::racon:1", JSON.stringify(raw));
  g.ev('S=loadSave();enterPlay();S.screen="ulke";render();');
  const back = JSON.parse(g.ev("JSON.stringify(S)"));
  assert.deepEqual(back.ulke, { v: 1, yurt: "", tut: {}, yol: 0 });
  for (const k of ["kasa", "stage", "rep", "streets", "genisleme", "week", "seed"]) assert.deepEqual(back[k], raw[k], k);
  assert.match(g.html("stage"), /data-act="yurt-kur"/);
  g.ev('act("yurt-sec",{id:"derince"});act("yurt-kur",{});');
  assert.equal(g.ev("S.ulke.yurt"), "derince");
  for (const k of ["kasa", "rep"]) assert.deepEqual(g.json(`S.${k}`), raw[k], `${k}: the choice gives an old life nothing`);
  g.ev('act("yurt-sec",{id:"moloz"});act("yurt-kur",{});');
  assert.equal(g.ev("S.ulke.yurt"), "derince", "once is once");
  assert.doesNotMatch(g.html("stage"), /data-act="yurt-kur"/);
  assert.match(g.html("stage"), /Kuzey Avlu/, "the two quarters next door are run from the same page");
});

test("a new life starts where it was set, with the small thing its quarter gives", () => {
  for (const id of U.SIRA) {
    const g = loadGame();
    const kok = g.ev("Object.keys(ORIGIN)[0]");
    g.ev(`UI.yurt="${id}";applyOrigin("${kok}")`);
    const huy = U.SEMT[id].huy;
    const s = JSON.parse(g.ev(`JSON.stringify({y:S.ulke.yurt,kasa:S.kasa,rep:S.rep,o:ORIGIN["${kok}"]})`));
    assert.equal(s.y, id);
    assert.equal(s.kasa - s.o.kasa, huy === "kasa" ? U.HUY.kasa.ek : 0, id);
    for (const k of ["korku", "saygi", "nam", "racon"]) assert.equal(s.rep[k] - s.o[k], huy === k ? U.HUY[k].ek : 0, `${id}/${k}`);
  }
});

test("a broken or foreign record of the country is cleaned, not believed", () => {
  for (const raw of [null, 7, "x", [], { yurt: "atlantis", tut: { atlantis: { sadakat: 50 }, constructor: { sadakat: 9 } } }, { yurt: "mamak", tut: { mamak: { sadakat: 50 }, bafra: { sadakat: 1e9, week: -4 }, moloz: 5 }, yol: NaN }]) {
    const u = U.normalize(raw);
    assert.deepEqual(Object.keys(u), ["v", "yurt", "tut", "yol"]);
    assert.ok(u.yurt === "" || U.sehri(u.yurt));
    for (const [id, t] of Object.entries(u.tut)) assert.ok(U.sehri(id) && id !== u.yurt && t.sadakat >= 0 && t.sadakat <= 100 && t.week >= 1, id);
  }
  assert.deepEqual(U.normalize({ yurt: "mamak", tut: { mamak: { sadakat: 50 }, bafra: { sadakat: 1e9, week: -4 } } }).tut, { bafra: { week: 1, sadakat: 100, gidis: 0 } });
});

test("whatever the road writes into the papers and the ledger is read in English and Polish", async () => {
  const g = oyun('S.stage="hanedan";');
  for (const [i, yol] of ["al", "masa", "goz", "masa", "goz", "masa", "goz", "al"].entries()) g.ev(`S.week++;S.kasa=900000;cashNormalize(S);act("ulke-tut",{id:window.RaconUlke.SIRA[${i}],kind:"${yol}"});`);
  g.ev('S.week++;act("ulke-git",{id:Object.keys(S.ulke.tut)[0]});Object.keys(S.ulke.tut).forEach(function(k){S.ulke.tut[k].sadakat=2;});ulkeHafta();');
  const texts = g.json('S.inbox.filter(function(x){return x.href==="ulke";}).flatMap(function(x){return [x.title,x.body];}).concat(S.defter.filter(function(l){return /yolu ·|tutuldu ·|uğrandı ·/.test(l);}))');
  assert.ok(texts.length > 16);
  for (const lang of ["en", "pl"]) {
    const { show: oku } = await reader(lang);
    for (const t of texts) {
      const out = oku(t);
      assert.notEqual(out, t, `${lang}: ${t}`);
      assert.doesNotMatch(out, /\{\d/, t);
      assert.doesNotMatch(out, /yolu|senin|tutuldu|uğrandı|defterine|elden|haftaya/, `${lang}: ${out}`);
    }
  }
});
