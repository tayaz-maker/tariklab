// Racon's six literary neighbours (docs/npc/TarikLab_NPC_kadrosu.md, first wave):
// Bodrum Reis, Profesör Muin, Muhsin Mosko, Mesut Tedik, Cengiz Basın and Efe Rokas.
// Each has one record in the cast and one chain of three papers. The answer on the
// first paper decides which second paper comes, so the game remembers how they met.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { loadGame } from "./racon-harness.mjs";

const IDS = ["bodrum-reis", "profesor-muin", "muhsin-mosko", "mesut-tedik", "cengiz-basin", "efe-rokas"];
const PEOPLE = ["lit_bodrum_reis", "lit_profesor_muin", "lit_muhsin_mosko", "lit_mesut_tedik", "lit_cengiz_basin", "lit_efe_rokas"];
const EN = JSON.parse(fs.readFileSync("public/games/racon/dil-en.json", "utf8")).exact;
const PL = JSON.parse(fs.readFileSync("public/i18n/pl/racon.json", "utf8")).exact;
const TURKISH = /[çğıöşüÇĞİÖŞÜ]/;

const game = loadGame();
const C = game.win.RaconContent;
const chains = IDS.map((id) => C.CHAINS.find((c) => c.id === id));

/* Walks one chain in a fresh game: answers the first paper with `first`, lets the echo
   land, then answers the second paper with `second`. Returns what the player saw. */
function walk(chainId, first, second) {
  return JSON.parse(game.ev(`(function(){
    var H=raconContentH(), all=window.RaconContent.CHAINS, chain=all.filter(function(c){return c.id===${JSON.stringify(chainId)}})[0];
    blank("Komsu");enterPlay();S.week=20;S.day=1;S.kasa=50000;
    S.depth.eventDirector={history:[],cooldowns:{}};S.depth.delayedEffects=[];S.inbox=[];S.flags.chains={};S.flags.chainFlags={};
    all.forEach(function(o){S.flags.chains[o.id]={stage:0,status:o.id===chain.id?"idle":"dead"}});
    var seen=[], echoes=[], before={kasa:S.kasa};
    function step(choiceId){
      UI.spawnLeft=2;window.RaconContent.tick(S,H,UI);
      var paper=S.inbox.filter(function(x){return x.kind==="chain"&&!x.kapali})[0];
      if(!paper) return false;
      seen.push({node:paper.nodeId,title:paper.title,body:paper.body});
      window.RaconContent.choose(paper,choiceId,S,H);
      var due=(S.depth.delayedEffects||[]).filter(function(e){return e.type==="chain-echo"&&e.chainId===chain.id&&e.status==="pending"});
      due.forEach(function(e){window.RaconContent.resolve(e,S,H);e.status="done"});
      S.inbox.filter(function(x){return x.kind==="echo"&&!x.seenByTest}).forEach(function(x){x.seenByTest=1;echoes.push(x.body)});
      S.week+=6;S.depth.eventDirector={history:[],cooldowns:{}};
      return true;
    }
    var a=step(${JSON.stringify(first)}), b=${second ? `step(${JSON.stringify(second)})` : "false"};
    UI.spawnLeft=2;window.RaconContent.tick(S,H,UI);
    var extra=S.inbox.filter(function(x){return x.kind==="chain"&&!x.kapali}).length;
    return JSON.stringify({a:a,b:b,seen:seen,echoes:echoes,status:S.flags.chains[chain.id].status,extra:extra,flags:S.flags.chainFlags,kasa:S.kasa-before.kasa});
  })()`));
}

test("the six neighbours are in the cast, adult, and each owns one chain of three papers", () => {
  for (const [i, id] of PEOPLE.entries()) {
    const p = C.NPCS.find((n) => n.id === id);
    assert.ok(p, `${id} is missing from the cast`);
    for (const key of ["ad", "rol", "yas", "motivasyon", "sadakat", "korku", "beklenti", "kirmizi", "kirginlik"]) {
      assert.ok(String(p[key] || "").length > 2, `${id}.${key}`);
    }
    assert.doesNotMatch(String(p.yas), /çocuk|on (bir|iki|üç|dört|beş|altı|yedi)\b|\b1[0-7]\b/, `${id} must be an adult`);
    const chain = chains[i];
    assert.ok(chain, `${IDS[i]} chain is missing`);
    assert.equal(chain.npc, id);
    assert.equal(chain.stages.length, 3);
    const stems = p.ad.split(" ").map((w) => w.slice(0, 5));
    assert.ok(stems.some((s) => C.chainName(chain.id).includes(s)), `${chain.id}: the echo paper is headed with the person's own name`);
    assert.notEqual(C.chainName(chain.id), chain.id, `${chain.id}: the chain has no readable name`);
  }
});

test("every paper offers two ways and a refusal, and no choice is free of a price on both sides", () => {
  for (const chain of chains) {
    for (const node of chain.stages) {
      assert.equal(node.choices.length, 3, node.id);
      assert.equal(node.choices[2].id, "bekle", `${node.id}: the refusal is last`);
      assert.ok(node.title.length <= 34, `${node.id}: title fits a narrow screen`);
      assert.ok(node.body.length >= 120 && node.body.length <= 240, `${node.id}: body ${node.body.length}`);
      for (const ch of node.choices) {
        assert.ok(ch.label.length <= 46, `${node.id}/${ch.id}: label ${ch.label.length}`);
        assert.ok(ch.effects.schedule && ch.effects.schedule.echo, `${node.id}/${ch.id}: answers come back as an echo`);
      }
      // the two real ways must differ in what they cost or bring
      const bare = (ch) => JSON.stringify({ ...ch.effects, schedule: 0, flags: 0 });
      assert.notEqual(bare(node.choices[0]), bare(node.choices[1]), `${node.id}: the two ways are the same`);
      const signs = node.choices.slice(0, 2).flatMap((ch) => {
        const e = ch.effects, out = [];
        const walkNum = (v, good) => { if (typeof v === "number") out.push(good ? Math.sign(v) : -Math.sign(v)); else if (v && typeof v === "object") Object.values(v).forEach((x) => walkNum(x, good)); };
        walkNum(e.cash, true); walkNum(e.rep, true); walkNum(e.gonul, true); walkNum(e.rel, true); walkNum(e.herkes, true);
        walkNum(e.dosya, false); walkNum(e.husumet, false); walkNum(e.heat, false);
        return out;
      });
      assert.ok(signs.includes(1), `${node.id}: nothing to gain`);
      assert.ok(signs.includes(-1), `${node.id}: nothing to lose`);
    }
    const first = chain.stages[0];
    assert.ok(first.idBody && first.idBody.fevri && first.idBody.merhametli && first.idBody.korkulan, `${chain.id}: the meeting reads differently for each kind of boss`);
    assert.ok(chain.stages[1].requireFlag, `${chain.id}: the second paper remembers the first answer`);
    assert.ok(chain.stages[2].requireFlag || chain.stages[2].forbidFlag, `${chain.id}: the third paper remembers the first answer`);
  }
});

test("both second papers can be reached, each from a different first answer, and the chain then closes", () => {
  for (const chain of chains) {
    const [meet, warm, cold] = chain.stages;
    const toWarm = meet.choices.find((ch) => ch.effects.schedule.next === 1);
    const toCold = meet.choices.find((ch) => ch.effects.schedule.next === 2);
    assert.ok(toWarm && toCold, `${chain.id}: both branches start at the meeting`);

    const a = walk(chain.id, toWarm.id, warm.choices[0].id);
    assert.deepEqual(a.seen.map((s) => s.node), [meet.id, warm.id], `${chain.id}: warm branch`);
    assert.equal(a.status, "done");
    assert.equal(a.extra, 0, `${chain.id}: nothing comes after the end`);
    assert.equal(a.echoes.length, 2);

    const b = walk(chain.id, toCold.id, cold.choices[1].id);
    assert.deepEqual(b.seen.map((s) => s.node), [meet.id, cold.id], `${chain.id}: cold branch`);
    assert.equal(b.status, "done");
    assert.equal(b.extra, 0);
    assert.equal(b.echoes.length, 2);

    for (const text of [...a.echoes, ...b.echoes]) {
      assert.notEqual(text, "Mahalle bunu unutmadı.", `${chain.id}: an echo fell back to the stock sentence`);
      assert.ok(text.length >= 40 && text.length <= 200, `${chain.id}: echo length ${text.length}`);
    }
    assert.equal(new Set([...a.echoes, ...b.echoes]).size, 4, `${chain.id}: four different echoes`);
  }
});

test("a refusal at the meeting never opens the warm paper", () => {
  for (const chain of chains) {
    const r = walk(chain.id, "bekle", "bekle");
    assert.equal(r.a, true);
    assert.ok(!r.seen.some((s) => s.node === chain.stages[1].id), `${chain.id}: the warm paper came after a refusal`);
    assert.equal(r.status, "done");
    assert.equal(r.echoes.length, r.seen.length, `${chain.id}: every answer is echoed`);
  }
});

test("every sentence of the six has its English and its Polish, with no Turkish letters left in English", () => {
  const names = /Bodrum Reis|Muhsin Mosko|Cengiz Basın|Efe Rokas|Profesör Muin|Mesut Tedik|Hamza Kütük|Muin Arslan|Şükrü|Fazıl|Muharrem|Ferit|Cevdet|Sabri|Fevzi|Nuri|Kütük|Basın|Kırık Avlu|Son Kepenk|Çift Kandil|Bakır Eşik|Kül Merdiven|Dilsiz Çatı|₺/g;
  let rows = 0;
  const check = (tr, where) => {
    rows++;
    assert.ok(EN[tr], `${where}: no English for "${tr.slice(0, 50)}"`);
    assert.ok(PL[tr], `${where}: no Polish for "${tr.slice(0, 50)}"`);
    assert.doesNotMatch(EN[tr].replace(names, ""), TURKISH, `${where}: Turkish letters in English`);
    assert.notEqual(EN[tr], tr, `${where}: English equals Turkish`);
    assert.notEqual(PL[tr], tr, `${where}: Polish equals Turkish`);
  };
  const echoes = new Set();
  for (const chain of chains) {
    check(C.chainName(chain.id), chain.id);
    for (const node of chain.stages) {
      check(node.title, node.id);
      check(node.body, node.id);
      for (const text of Object.values(node.idBody || {})) check(text, `${node.id} idBody`);
      for (const ch of node.choices) check(ch.label, `${node.id}/${ch.id}`);
    }
    const [meet, warm, cold] = chain.stages;
    for (const first of meet.choices) {
      const next = first.effects.schedule.next;
      const second = next === 1 ? warm : next === 2 ? cold : null;
      for (const ch of second ? second.choices : [null]) {
        for (const text of walk(chain.id, first.id, ch && ch.id).echoes) echoes.add(text);
      }
    }
  }
  assert.equal(echoes.size, 54, "six people, nine answers each, one echo per answer");
  for (const text of echoes) check(text, "echo");
  assert.ok(rows >= 165, `rows checked: ${rows}`);
});

test("the neighbours follow the roster's rules: no method, no dose, no child, no slur", () => {
  const all = [];
  for (const chain of chains) for (const node of chain.stages) {
    all.push(node.title, node.body, ...Object.values(node.idBody || {}), ...node.choices.map((c) => c.label));
  }
  const text = all.join(" ").toLocaleLowerCase("tr");
  for (const word of ["gram", "doz", "şırınga", "intihar", "çocuk yaşta", "tecavüz"]) {
    assert.ok(!text.includes(word), `forbidden word: ${word}`);
  }
  // nobody is only good or only bad: each person has at least one answer that raises
  // respect and one that lowers something the player cares about
  for (const chain of chains) {
    const effects = chain.stages.flatMap((n) => n.choices.map((c) => JSON.stringify(c.effects)));
    assert.ok(effects.some((e) => /"(saygi|racon|nam)":[1-9]/.test(e)), `${chain.id}: no answer earns standing`);
    assert.ok(effects.some((e) => /"(saygi|racon)":-|"cash":-|"dosya":[1-9]|"husumet":[1-9]/.test(e)), `${chain.id}: no answer costs anything`);
  }
});
