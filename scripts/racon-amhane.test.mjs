// Racon Manager: Amhane, the crew that comes back ill, the doctor, and the question of age before the door.
import assert from "node:assert/strict";
import test from "node:test";
import { loadGame } from "./racon-harness.mjs";
import { reader } from "./racon-dil/kontrol.mjs";

process.chdir(new URL("../", import.meta.url).pathname);
function oyun(seed = 77, ek = "") {
  const g = loadGame();
  g.win.__raconSeedSabit = seed;
  g.ev(`blank("Deneme");S.origin="koy";enterPlay();S.kasa=500000;cashNormalize(S);S.seed=${seed};UI.yetiskin=true;${ek};render();`);
  return g;
}

test("one is asked for one's age first, and only once", () => {
  const g = oyun(1, "UI.yetiskin=false");
  g.ev('act("hayat",{id:"amhane"})');
  assert.match(g.ev("UI.modal.text"), /18 yaşından büyükler/);
  assert.equal(g.ev("S.kasa"), 500000, "nothing happened yet");
  assert.ok(!g.ev("S.flags.personalUsed"), "and no errand is spent");
  g.ev('act("new-cancel",{})');
  assert.equal(g.ev("S.kasa"), 500000);
  g.ev('act("hayat",{id:"amhane"});act("yas-evet",{})');
  assert.equal(g.ev("S.kasa"), 499100);
  assert.equal(g.ev("S.flags.personalUsed"), 1);
  g.ev('S.flags.personalDay=0;act("hayat",{id:"amhane-kutu"})');
  assert.ok(!g.ev("UI.modal"));
  assert.equal(g.ev("S.kasa"), 498050);
});

test("the box keeps nearly everybody well", () => {
  const ill = (kutu) => {
    let n = 0;
    for (let i = 1; i <= 500; i++) {
      const g = i === 1 ? (ill.g = oyun()) : ill.g;
      g.ev(`S.seed=${i * 7919};S.flags.bulas=null;S.flags.bulasAdam={};amhaneGece(${kutu});`);
      n += Number(g.ev("!!S.flags.bulas")) + g.ev("Object.keys(S.flags.bulasAdam).length");
    }
    return n / 500;
  };
  const open = ill(false), safe = ill(true);
  assert.ok(open > 0.12 && open < 0.35, `${open}`);
  assert.ok(safe < open / 4, `${safe} / ${open}`);
});

test("a man falls ill when his day comes, misses work, and is well again", () => {
  const g = oyun(5, 'S.flags.bulasAdam={m_sabri:{k:"belsoguklugu",gor:today()+2}}');
  g.ev("tickBulas()");
  assert.equal(g.ev('manBy("m_sabri").durum'), "hazir");
  g.ev("S.day+=2;tickBulas();render()");
  assert.equal(g.ev('manBy("m_sabri").durum'), "yarali");
  assert.equal(g.ev('manBy("m_sabri").iyilesme'), 4);
  assert.equal(g.ev('availableMan(manBy("m_sabri"))'), false);
  assert.match(g.ev("S.inbox[0].body"), /Belsoğukluğu.*4 gün/);
  g.ev("for(var i=0;i<4;i++)tickYarali()");
  assert.equal(g.ev('manBy("m_sabri").durum'), "yorgun");
  assert.match(g.ev("S.inbox[0].body"), /İlacı bitti/);
  const again = oyun(6, 'S.flags.bulasAdam={m_sabri:{k:"frengi",gor:today()},yok:{k:"frengi",gor:1},m_hasan:5}');
  again.ev('tickBulas();act("tedavi",{id:"m_sabri"})');
  assert.equal(again.ev('manBy("m_sabri").durum'), "hazir", "money at the clinic shortens it");
  assert.equal(again.ev("Object.keys(S.flags.bulasAdam).length"), 0, "whoever is not there is forgotten");
});

test("the boss: it shows, the door stays shut, the doctor ends it", () => {
  const g = oyun(9, 'S.flags.bulas={k:"frengi",gun:today()-3,gor:today()+1,ilac:0};S.rel={id:"k_seher",yakin:0}');
  g.ev("S.day+=1;tickBulas()");
  assert.match(g.ev("S.inbox[0].title"), /yolunda değil/);
  assert.match(g.ev('actionReason("hayat",{id:"amhane"})'), /önce doktor/);
  g.ev('act("hayat",{id:"tahlil"})');
  assert.match(g.ev("S.inbox[0].title"), /Tahlil: Frengi/);
  assert.match(g.ev('S.flags.personalDay=0,actionReason("hayat",{id:"tahlil"})'), /İlaç sürüyor/);
  g.ev("S.week+=1;S.day=7;tickBulas()");
  assert.equal(g.ev("S.flags.bulas"), null);
  const fresh = oyun(10, 'S.flags.bulas={k:"klamidya",gun:today(),gor:0,ilac:0}');
  fresh.ev('act("hayat",{id:"tahlil"})');
  assert.match(fresh.ev("S.inbox[0].title"), /erken/);
});

test("whoever he sees can catch it, once", () => {
  const g = oyun(12, 'S.flags.bulas={k:"klamidya",gun:today()-9,gor:0,ilac:0};S.rel={id:"k_seher",yakin:80}');
  g.ev("for(var i=0;i<120;i++)tickBulas()");
  assert.equal(g.ev("S.rel.yakin"), 50);
  assert.equal(g.ev('S.inbox.filter(function(x){return /doktordan geldi/.test(x.title);}).length'), 1);
});

test("an older life has none of this and goes on; a saved one keeps it", () => {
  const g = oyun(14);
  assert.equal(g.ev("migrate(JSON.parse(JSON.stringify(S))).flags.bulas"), undefined);
  g.ev("for(var i=0;i<10;i++)tickBulas()");
  g.ev('S.flags.bulas={k:"ucuk",gun:1,gor:4,ilac:0};S.flags.bulasAdam={m_sabri:{k:"ucuk",gor:9}}');
  assert.deepEqual(JSON.parse(g.ev("JSON.stringify(migrate(JSON.parse(JSON.stringify(S))).flags.bulasAdam)")), { m_sabri: { k: "ucuk", gor: 9 } });
  g.ev('S.flags.bulas={k:"baska"};S.flags.bulasAdam="x";tickBulas()');
  assert.equal(g.ev("S.flags.bulas"), null);
});

test("every sentence is there in English and Polish", async () => {
  const g = oyun(20);
  const said = new Set(g.ev('JSON.stringify(HAYAT.filter(function(h){return /amhane|tahlil/.test(h.id);}).map(function(h){return [h.ad,h.desc];}))').match(/"[^"]+"/g).map((x) => JSON.parse(x)));
  g.ev("S.inbox=[]");
  for (const k of ["klamidya", "belsoguklugu", "ucuk", "frengi"])
    g.ev(`S.flags.bulas={k:"${k}",gun:today()-3,gor:today(),ilac:0};tickBulas();tahlilYap();S.flags.bulas.ilac=today();tickBulas();manBy("m_sabri").durum="hazir";S.flags.bulasAdam={m_sabri:{k:"${k}",gor:1}};tickBulas();for(var i=0;i<8;i++)tickYarali();`);
  g.ev('tahlilYap();S.flags.bulas={k:"ucuk",gun:today(),gor:0,ilac:0};tahlilYap();S.rel={id:"k_ayla",yakin:80};for(var i=0;i<120;i++)tickBulas();');
  for (const row of JSON.parse(g.ev("JSON.stringify(S.inbox.map(function(x){return [x.title,x.body];}))"))) row.forEach((t) => said.add(t));
  ["Amhane'nin kapısı açılmadı: önce doktor.", "İlaç sürüyor; bitince belli olur.", "Bu kapı 18 yaşından büyükler içindir. İçeride olan anlatılmaz, sonucu yaşanır.", "18 yaşından büyüğüm"].forEach((t) => said.add(t));
  assert.ok(said.size >= 24, `${said.size}`);
  for (const lang of ["en", "pl"]) {
    const { show } = await reader(lang);
    for (const t of said) {
      if (t === "Amhane") continue;
      const out = show(t) ?? t;
      assert.notEqual(out, t, `${lang}: ${t}`);
      assert.doesNotMatch(out, lang === "en" ? /[ğşıİ]/ : /[ğşıİ]/, `${lang}: ${out}`);
    }
  }
});
