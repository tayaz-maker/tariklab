// The player's phone, and the one text scale of every screen.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadGame } from "./racon-harness.mjs";

const root = new URL("../", import.meta.url).pathname;
process.chdir(root);
function oyun(ek = "") {
  const g = loadGame();
  g.win.__raconSeedSabit = 77;
  g.ev(`blank("Deneme");S.origin="koy";enterPlay();S.kasa=50000;cashNormalize(S);${ek};render();`);
  g.html = (id) => g.document.getElementById(id).innerHTML;
  return g;
}

test("menu and phone share the screens between them: nothing twice, nothing lost", () => {
  const g = oyun('S.stage="baba"');
  const menu = [...g.html("nav").matchAll(/data-act="nav" data-id="(\w+)"/g)].map((m) => m[1]);
  g.ev('act("telefon",{})');
  const apps = [...g.html("telefon").matchAll(/data-act="nav" data-id="(\w+)"/g)].map((m) => m[1]);
  assert.equal(new Set([...menu, ...apps]).size, menu.length + apps.length);
  for (const id of g.ev("NAV.map(function(n){return n.id;})")) assert.ok(menu.includes(id) || apps.includes(id), id);
  assert.ok(menu.length <= 11, `${menu.length} places left in the menu`);
});

test("every action the moved screens had is still within reach on the phone", () => {
  const g = oyun('S.stage="baba";S.rel={id:KADIN[0].id,yakin:80};S.flags.cavusTanisik=1;S.flags.avukatTutuldu=true;S.flags.aklamaFront=Object.keys(AKLAMA_FRONT)[0];S.people.push(migratePerson({id:"p_muhtar",ad:"Muhtar Fikret",kind:"muhtar"}));S.inventory.push(SHOP[1].id)');
  const seen = new Set();
  const look = () => { for (const m of g.html("telefon").matchAll(/data-act="([\w-]+)"/g)) seen.add(m[1]); };
  for (const id of g.ev("TEL_APP")) {
    g.ev(`act("nav",{id:"${id}"})`);
    look();
    for (const m of g.html("telefon").matchAll(/data-act="tel-sekme" data-id="(\w+)"/g)) { g.ev(`act("tel-sekme",{id:"${m[1]}"})`); look(); }
  }
  for (const code of ["street", "ag-sec", "rm-layer", "tel-buyuk", "avukat-tut", "avukat-birak", "muhtar-destek", "muhtar-korkut", "zarf", "kahve-turu", "kucuk-kasa",
    "iyilik-tanistir", "iyilik-sozle", "iyilik-ihbar", "iyilik-kesif", "hediye", "randevu", "soz", "tel-adam", "front-sec", "front-kapat", "mkt", "shop-tab", "equip", "buy", "estate", "okey", "at"])
    assert.ok(seen.has(code), code);
});

test("the phone does real business: a purchase, gold, a call and a bet move the same money and errands", () => {
  const g = oyun();
  g.ev('act("nav",{id:"pazar"});act("shop-tab",{id:"ust"})');
  const item = g.ev('SHOP.find(function(x){return x.kind==="ust"&&x.fiyat>0&&x.fiyat<5000;})');
  g.ev(`act("buy",{id:"${item.id}"})`);
  assert.equal(g.ev("S.kasa"), 50000 - item.fiyat);
  assert.match(g.html("telefon"), new RegExp(`data-act="sell" data-id="${item.id}"`));
  g.ev('act("nav",{id:"kasa"});act("tel-sekme",{id:"piyasa"});act("mkt",{id:"altin-al"})');
  assert.equal(g.ev("S.hold.altin"), 1);
  g.ev('act("nav",{id:"rehber"});act("avukat-tut",{})');
  assert.equal(g.ev("!!S.flags.avukatTutuldu"), true);
  g.ev('act("nav",{id:"kumar"});act("okey",{})');
  assert.equal(g.ev("S.flags.personalUsed"), 1);
  assert.equal(g.ev("UI.tel"), "kumar", "the app stays open after a deal");
});

test("the phone is never part of a save, and a save that slept on a moved screen wakes up at the table", () => {
  const g = oyun();
  const keys = Object.keys(JSON.parse(g.localStorage.getItem("tariklab::racon:1"))).sort();
  g.ev('act("nav",{id:"kasa"})');
  assert.deepEqual(Object.keys(JSON.parse(g.localStorage.getItem("tariklab::racon:1"))).sort(), keys);
  assert.doesNotMatch(g.localStorage.getItem("tariklab::racon:1"), /"tel/);
  for (const [slept, wakes] of [["kasa", "olaylar"], ["pazar", "olaylar"], ["emlak", "olaylar"], ["harita", "harita"], ["isler", "isler"]]) {
    g.ev(`S.screen="${slept}";writeSave();S=loadSave();enterPlay();render();`);
    assert.equal(g.ev("S.screen"), wakes, slept);
    assert.equal(g.ev("UI.tel"), null);
  }
});

test("a paper that points at a moved screen opens it on the phone", () => {
  const g = oyun('S.screen="olaylar";S.inbox.unshift({id:"p1",week:1,title:"Sokak",body:"Boş duruyor.",href:"harita",read:false})');
  g.ev('act("paper-git",{id:"p1"})');
  assert.equal(g.ev("UI.tel"), "harita");
  assert.equal(g.ev("S.screen"), "olaylar");
  assert.match(g.html("telefon"), /id="rm-map-host"/);
});

test("the map is drawn once: on the table the phone gives way", () => {
  const g = oyun();
  g.ev('act("nav",{id:"harita"})');
  assert.doesNotMatch(g.html("stage"), /rm-map-host/);
  g.ev('act("tel-buyuk",{})');
  assert.equal(g.ev("UI.tel"), null);
  assert.match(g.html("stage"), /rm-map-host/);
  g.ev('act("telefon",{});act("nav",{id:"harita"})');
  assert.equal(g.ev("UI.tel"), null);
  assert.equal(g.html("telefon"), "");
});

test("no phone during a scene or after the ledger is closed", () => {
  const g = oyun('UI.sahne=true');
  g.ev('act("telefon",{})');
  assert.ok(!g.ev("UI.tel"));
  g.ev('UI.sahne=false;act("telefon",{})');
  assert.match(g.html("telefon"), /tel-uyg/);
  g.ev('S.flags.oyunSonu="hanedan";render()');
  assert.equal(g.html("telefon"), "");
});

test("a debt or a note due this week shows on the phone before it is opened", () => {
  const g = oyun("S.senet=[];S.debt=0");
  assert.doesNotMatch(g.html("nav"), /nav-tel[^]*?<i class="dot">\d+<\/i><\/button><h2/);
  g.ev('S.debt=5000;S.senet=[{id:"s",kind:"borc",ad:"X",tutar:100,week:S.week,day:7,status:"bekler"}];render()');
  assert.match(g.html("nav"), /data-act="telefon"[^]*?<i class="dot">2<\/i>/);
});

test("one text scale: no rule writes a size of its own, and nothing is smaller than 12 px", () => {
  const css = readFileSync(join(root, "public/games/racon/arayuz.css"), "utf8").replace(/\/\*[^]*?\*\//g, "").replace(/@font-face\{[^}]*\}/g, "");
  // the title page, the ceremony, the first night and the calendar leaf are pictures made of letters
  const poster = /\.brand|\.toren h1|#night-lead|\.yaprak strong|\.gazete \.gz-ad/;
  const own = [];
  for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    for (const [, value] of body.matchAll(/(?:^|;)\s*font(?:-size)?:([^;]*)/g)) {
      if (poster.test(selector) || !/\d(?:px|vw|vh|rem)/.test(value.replace(/\/[\d.]+px/, ""))) continue;
      own.push(`${selector.trim()} { ${value} }`);
    }
  assert.deepEqual(own, []);
  const steps = [...css.matchAll(/--([ya]\d):(?:calc\()?([\d.]+)px/g)].map((m) => [m[1], Number(m[2])]);
  assert.ok(steps.length >= 11);
  for (const [name, size] of steps) assert.ok(size >= (name[0] === "a" ? 15 : 12), `${name} ${size}`);
});

test("e-Vatandaş reads the save, and its petition strikes one old piece of evidence, for a fee, once in four weeks", () => {
  const g = oyun('S.week=20;S.evidence=[{id:"a",kind:"iz",streetId:"st_fevzi",week:18,weight:3},{id:"b",kind:"ihbar",streetId:"st_fevzi",week:9,weight:2},{id:"c",kind:"iz",streetId:"st_fevzi",week:11,weight:4}];recalcDosya()');
  g.ev('act("nav",{id:"vatandas"})');
  const before = g.ev("JSON.stringify(S)");
  const page = g.html("telefon");
  assert.match(page, /Belgelerin/); assert.match(page, /tapu yok/); assert.match(page, /3 delil/); assert.doesNotMatch(page, /<input|<form|şifre|e-?devlet/i);
  g.ev("render()"); assert.equal(g.ev("JSON.stringify(S)"), before, "reading changes nothing");
  const dosya = g.ev("S.dosya");
  g.ev('act("dilekce",{})');
  assert.deepEqual(g.ev("S.evidence.map(function(e){return e.id;})").join(), "a,c", "the oldest one goes");
  assert.equal(g.ev("S.kasa"), 49000); assert.ok(g.ev("S.dosya") <= dosya);
  g.ev('act("dilekce",{})'); assert.equal(g.ev("S.evidence.length"), 2, "not twice"); assert.equal(g.ev("S.kasa"), 49000);
  g.ev("S.week=24;render()"); g.ev('act("dilekce",{})'); assert.equal(g.ev("S.evidence.map(function(e){return e.id;}).join()"), "a");
  g.ev("S.week=25;S.flags.dilekceHafta=0;render()"); g.ev('act("dilekce",{})'); assert.equal(g.ev("S.evidence.length"), 1, "fresh evidence stays");
  g.ev("S.estates.push(EMLAK[0].id);S.inventory.push(SHOP.filter(function(x){return x.kind==='arac';})[0].id);S.debt=5000;render()");
  assert.match(g.html("telefon"), /1 tapu/); assert.doesNotMatch(g.html("telefon"), /Üstüne kayıtlı araç yok/); assert.match(g.html("telefon"), /Bakman gereken/);
  g.ev('act("nav",{id:"emniyet"})'); assert.equal(g.ev("S.screen"), "emniyet");
});
