// The game on screen: holds one campaign, hands orders to the engine and paints
// the answers. Rules live in engine.js, words in the text files.
import { generateWorld } from "./world.js";
import { CountryMap, CHANGE_MS, VOTE_SPREAD_MS, VOTE_FLIGHT_MS } from "./map.js";
import { Motion, DEATH_MS, CROWN_MS } from "./motion.js";
import { createGame, dispatch, threats, nextChore, advise } from "./engine.js";
import { PLAYER, NEEDED_VOTES, land, rivals, neighboursOf, gateTo, isCapital, bond, ledger, menGrowth, menCap, prestigeGain, tally, standings, sight, votesOf } from "./state.js";
import { check, free } from "./engine.js";
import { LAST_YEAR, RANKS, VOTE_ORDER, BUILDINGS, MALE, FEMALE } from "./rules.js";
import { randomGenes } from "./portrait.js";
import { HOUSE_COLORS, TAMGA_KEYS } from "./tamga.js";
import { t, num, signed, installLanguage } from "./i18n.js";
import { icon, iconPath } from "./icons.js";
import { newsText, deedText, refusal, eventTexts, effects } from "./describe.js";
import { esc, tx, pct, crest, nameTag } from "./ui.js";
import { councilPanel, ilPanel, housePanel, personPanel, handCards, familyBoard, housesBoard, realmBoard, sagaBoard, sagaPlain } from "./panels.js";
import { orderSheet, actionOf, marriageSheet, eventSheet, resultSheet, battleSheet, endSheet, introSheet, helpSheet, menuSheet, savesSheet, exportSheet, importSheet, createSheet, shareSheet } from "./sheets.js";
import { heroSVG } from "./scenes.js";
import { SaveManager, oldSaves } from "./save.js";
import { Gallery } from "./gallery.js";

const $ = (id) => document.getElementById(id);
const dom = Object.fromEntries(["game", "welcome", "topbar", "stage", "panel", "board", "hand", "turn", "tabs", "feed", "map-note", "world-map", "dialog", "dialog-title", "dialog-body", "dialog-notice", "toast", "map-tools", "save-status", "welcome-actions", "welcome-art"].map((id) => [id.replace(/-(\w)/g, (_, c) => c.toUpperCase()), $(id)]));
const saves = new SaveManager();
const quiet = window.matchMedia("(prefers-reduced-motion: reduce)");
const narrow = window.matchMedia("(max-width: 860px), (max-height: 520px)");
const finger = window.matchMedia("(pointer: coarse)");

let s = null; // the campaign
let map = null;
let scene = 0; // the timer of the scene that is playing
const motion = new Motion($("motion"));
const gallery = new Gallery((kind, ready) => {
  if (ui.window?.type !== "share" || ui.window.kind !== kind) return;
  if (ready) return renderDialog();
  const bar = $("share-progress");
  if (bar) bar.value = gallery.shot(s, kind).progress;
});
let offline = false;
let slots = null;
const freshUi = () => ({ panel: { type: "council" }, open: false, board: null, window: null, mode: null, actor: null, battles: [], result: null, peek: false, last: null, feed: [], hold: false, hideQuests: false, sortName: false });
let ui = freshUi();

/* ---- saving ---- */
let saveTimer = 0;
function queueSave(wait = 350) {
  clearTimeout(saveTimer);
  dom.saveStatus.textContent = t("menu.saving");
  saveTimer = setTimeout(() => void persist(), wait);
}
async function persist(slot = "auto") {
  clearTimeout(saveTimer);
  saveTimer = 0;
  if (!s) return { ok: false };
  const out = await saves.save(s, slot);
  dom.saveStatus.textContent = t(out.ok ? "menu.autosaved" : "menu.unsaved");
  dom.saveStatus.classList.toggle("bad", !out.ok);
  if (!out.ok) say(out.message, "bad");
  return out;
}

/* ---- houses that already had their story ---- */
const HALL_KEY = "tariklab::hanedanian:hall";
function hall() {
  try {
    const rows = JSON.parse(localStorage.getItem(HALL_KEY) || "[]");
    return Array.isArray(rows) ? rows.filter((r) => r && typeof r.house === "string" && ["win", "loss"].includes(r.type) && /^#[0-9a-f]{6}$/i.test(r.color)).slice(0, 6) : [];
  } catch {
    return [];
  }
}
function remember() {
  if (!s?.result || s.noted) return;
  s.noted = true;
  const own = s.houses[PLAYER];
  try {
    localStorage.setItem(HALL_KEY, JSON.stringify([{ house: own.name, color: own.color, tamga: own.tamga, type: s.result.type, year: s.result.year, votes: s.result.votes }, ...hall()].slice(0, 6)));
  } catch {
    /* Only a keepsake; the campaign itself is saved elsewhere. */
  }
}

/* ---- giving orders ---- */
function say(text, tone = "plain") {
  if (!text) return;
  dom.toast.hidden = false;
  dom.toast.className = `toast ${tone}`;
  dom.toast.textContent = text;
  clearTimeout(say.timer);
  say.timer = setTimeout(() => (dom.toast.hidden = true), 3200 + text.length * 32);
}
/** Runs one command and paints what came of it. */
function give(action) {
  if (!s) return null;
  const from = action.type === "war" ? gateTo(s, PLAYER, action.to) : null,
    title = action.type === "choose" ? eventTexts(s, s.pending[0]).title : "",
    before = moment();
  const out = dispatch(s, action);
  if (!out.ok) {
    say(refusal(out), "bad");
    render();
    return out;
  }
  ui.window = null;
  ui.mode = null;
  if (out.kind === "battle") ui.battles.push(out.report);
  else if (out.kind === "event") {
    if (out.result) ui.result = { ...out, title };
    else say(effects(s, out.fx, out.ctx).map((c) => c.text).join(" · "), "plain");
  } else {
    ui.last = { text: deedText(s, out), tone: out.tone };
    say(ui.last.text, out.tone);
    if (action.type === "stay") ui.peek = false;
  }
  remember();
  queueSave();
  unfold(before, { moves: from === null ? [] : [{ from, to: action.to, color: s.houses[PLAYER].color }] });
  if (from !== null && !map.sees([from, action.to])) map.focus(action.to);
  return out;
}

/* ---- scenes: short, over a screen that is already up to date ---- */
const MARCH_MS = 640;
/** What an order may change and a scene may show; taken before the order is carried out. */
function moment() {
  const home = Object.values(s.people).filter((p) => p.house === PLAYER && p.at === "home" && !p.died);
  return { home: home.map((p) => p.id), ruler: s.houses[PLAYER].ruler, lands: s.ils.map((il) => il.owner), call: s.call, bars, purse: purses() };
}
const purses = () => [...dom.topbar.querySelectorAll(".coin > b")].map((b) => b.textContent);
/** Every province whose vote goes to this house, through its own lord or a sworn one. */
function voters(house) {
  const { choices } = tally(s);
  return s.ils.filter((il) => votesOf(s, il) && choices[il.owner]?.end === house).map((il) => ({ from: il.id, n: votesOf(s, il), color: s.houses[il.owner].color }));
}
/**
 * Paints the new state at once; a scene runs over it and shows how it came about.
 * Nothing but the next window waits for the end, and any touch or key ends it.
 */
function unfold(before, { moves = [], year = false } = {}) {
  endScene();
  if (quiet.matches || document.hidden || !map) return render();
  const dead = before.home.filter((id) => s.people[id]?.died),
    ruler = s.houses[PLAYER].ruler,
    crowned = ruler && ruler !== before.ruler,
    caller = s.call && !before.call ? s.call.by : before.call && ["kurultay", "rival"].includes(s.result?.how) ? before.call.by : null,
    walk = moves.length ? MARCH_MS : 0,
    borders = s.ils.some((il, i) => il.owner !== before.lands[i]);
  let time = Math.max(walk + (borders ? CHANGE_MS + 240 : 0), year ? 520 : 0, dead.length ? DEATH_MS : 0, crowned ? CROWN_MS : 0);
  const count = caller ? time : 0;
  if (caller) time += VOTE_SPREAD_MS + VOTE_FLIGHT_MS + 500;
  const cards = dead.length || crowned ? motion.measure(dom.hand) : null;
  ui.hold = time > 0;
  render({ wait: walk, by: new Map(moves.map((m) => [m.to, m.from])) });
  for (const m of moves) map.march(m.from, m.to, m.color, MARCH_MS);
  motion.bar(dom.topbar.querySelector(".track .own"), before.bars.own, bars.own);
  motion.bar(dom.topbar.querySelector(".track .foe"), before.bars.foe, bars.foe);
  if (year) {
    const r = dom.stage.getBoundingClientRect(),
      free = map.insets;
    motion.year({ left: r.left, top: r.top, width: r.width - free.right, height: r.height - free.bottom }, t("end.turning", { year: s.year }));
    dom.topbar.querySelectorAll(".coin > b").forEach((b, i) => b.textContent !== before.purse[i] && motion.tick(b));
    motion.tick(dom.topbar.querySelector(".date b"));
  }
  if (crowned) dom.hand.scrollLeft = 0;
  // The crown is measured first: once the gap closes, the cards are still on their way.
  if (crowned) motion.crown(dom.hand, cards, before.ruler, ruler);
  if (dead.length) motion.death(dom.hand, cards, dead);
  if (caller) {
    map.showAll({ glide: false });
    map.vote(voters(caller), { need: NEEDED_VOTES, wait: count });
  }
  if (!ui.hold) return;
  document.body.classList.add("turning");
  scene = setTimeout(openWaiting, time);
  // Writing the save can wait until nothing moves; closing the page still keeps everything.
  queueSave(time + 250);
}
/** The window that waited for the scene opens now. */
function openWaiting() {
  if (!ui.hold) return;
  clearTimeout(scene);
  ui.hold = false;
  document.body.classList.remove("turning");
  renderDialog();
}
/** Every scene ends at once and everything stands where it belongs. */
function endScene() {
  motion.clear();
  map?.finish();
  openWaiting();
}

function endYear() {
  if (!s) return;
  if (s.pending.length || s.result) {
    ui.peek = false;
    render();
    return;
  }
  ui.mode = null;
  const plans = new Map(rivals(s).filter((h) => h.intent).map((h) => [h.id, { from: gateTo(s, h.id, h.intent.to) ?? h.capital, to: h.intent.to }])),
    known = new Set(s.battles),
    before = moment();
  const out = dispatch(s, { type: "endYear" });
  if (!out.ok) {
    say(refusal(out), "bad");
    return;
  }
  ui.last = null;
  // The marches that were drawn as arrows happen before the borders move.
  const moves = s.news.filter((n) => plans.get(n.house)?.to === n.il && (["rivalTook", "rivalSettled"].includes(n.key) || n.key.startsWith("battle.theirs"))).slice(0, 5).map((n) => ({ from: plans.get(n.house).from, to: n.il, color: s.houses[n.house].color }));
  ui.battles = s.battles.filter((b) => !known.has(b) && b.owner === PLAYER).slice(0, 3).reverse();
  ui.result = null;
  ui.peek = false;
  ui.feed = s.news.filter((n) => n.big || n.tone !== "plain").slice(0, 3);
  // A new year starts at the council, where the news is.
  ui.panel = { type: "council" };
  ui.open = false;
  remember();
  queueSave();
  unfold(before, { moves, year: true });
  live(t("live.yearDone", { year: s.year }));
}
function live(text) {
  $("live").textContent = text;
}

/** Idle hands do the quiet work at home. */
function chores() {
  if (!s) return;
  let count = 0;
  for (let action = nextChore(s); action && count < 20; action = nextChore(s)) {
    if (!dispatch(s, action).ok) break;
    count++;
  }
  ui.last = { text: t(count ? "end.choresDone" : "end.choresNone", { n: count }), tone: count ? "good" : "plain" };
  say(ui.last.text, ui.last.tone);
  if (count) queueSave();
  render();
}

/* ---- choosing a place on the map ---- */
function startJob(job, who) {
  if (job === "teach") {
    ui.window = { type: "draft", draft: { type: "teach", who } };
    return render();
  }
  const targets = new Set(),
    tags = new Map();
  const add = (id, text, tone = "plain") => {
    targets.add(id);
    if (text) tags.set(id, { text, tone });
  };
  const odds = (v) => (v >= 0.7 ? "good" : v >= 0.45 ? "warn" : "bad");
  for (const il of s.ils) {
    if (job === "war" && il.owner !== PLAYER) {
      const q = check(s, { type: "war", who, to: il.id, share: 1 });
      if (q.ok) add(il.id, pct(q.plan.chance), odds(q.plan.chance));
    } else if (job === "woo" && !il.owner) {
      const q = check(s, { type: "woo", who, il: il.id });
      if (q.ok) add(il.id, pct(q.chance), odds(q.chance));
    } else if (job === "build" && il.owner === PLAYER && ["market", "yard", "fort"].some((k) => il[k] < BUILDINGS[k].max)) add(il.id);
    else if (job === "calm" && il.owner === PLAYER && check(s, { type: "calm", who, il: il.id }).ok) add(il.id, String(Math.round(il.order)), il.order < 25 ? "bad" : il.order < VOTE_ORDER ? "warn" : "good");
    else if ((job === "envoy" || job === "plot") && il.owner && il.owner !== PLAYER && isCapital(s, il)) add(il.id, signed(bond(s, PLAYER, il.owner).score), bond(s, PLAYER, il.owner).score < 0 ? "bad" : "good");
  }
  if (!targets.size) return say(t("map.none"), "bad");
  ui.mode = { job, who, targets, tags };
  ui.board = null;
  ui.open = false;
  render();
  if (narrow.matches && !quiet.matches) map.showAll();
}
function pickIl(id) {
  if (!s) return;
  if (ui.mode) {
    const { job, who, targets } = ui.mode;
    if (id === null) return cancelMode();
    const owner = s.ils[id].owner;
    if (job === "envoy" || job === "plot") {
      if (!owner || owner === PLAYER) return say(t(`map.choose${job === "envoy" ? "Envoy" : "Plot"}`));
      ui.actor = who;
      ui.mode = null;
      return openPanel({ type: "house", id: owner });
    }
    if (!targets.has(id)) return say(t("no.place"), "bad");
    ui.mode = null;
    ui.window = { type: "draft", draft: job === "war" ? { type: "war", to: id, who } : { type: job, il: id, who } };
    return render();
  }
  if (id === null) return closePanel();
  openPanel({ type: "il", id });
}
function cancelMode() {
  ui.mode = null;
  render();
}

/* ---- panels ---- */
function openPanel(panel, { keepBoard = false } = {}) {
  ui.panel = panel;
  ui.open = true;
  if (!keepBoard) ui.board = null;
  render();
  dom.panel.scrollTop = 0;
  if (panel.type === "il" && map) {
    const owner = s.ils[panel.id].owner;
    live(t("live.selected", { il: land(s)[panel.id].name, owner: owner ? s.houses[owner].name : t("live.free") }));
    keepVisible(panel.id);
  }
}
function closePanel() {
  ui.panel = { type: "council" };
  ui.open = false;
  ui.actor = null;
  render();
}
/** Moves the map when the chosen town would lie under the panel. */
function keepVisible(id) {
  const spot = land(s)[id],
    p = map.toScreen(spot.x, spot.y),
    i = map.insets || {};
  if (p.x < 60 + (i.left || 0) || p.x > map.w - 60 - (i.right || 0) || p.y < 60 + (i.top || 0) || p.y > map.h - 70 - (i.bottom || 0)) map.focus(id);
}

/* ---- painting ---- */
const paths = new Map();
const signPath = (name) => {
  if (!paths.has(name)) paths.set(name, new Path2D(iconPath(name)));
  return paths.get(name);
};
function mapView() {
  const places = land(s),
    danger = new Set(threats(s).map((d) => d.to)),
    all = sight(s),
    near = new Set(neighboursOf(s, PLAYER));
  const arrows = [];
  for (const h of rivals(s)) {
    if (!h.intent) continue;
    const from = gateTo(s, h.id, h.intent.to),
      mine = s.ils[h.intent.to].owner === PLAYER;
    if (from !== null && s.ils[h.intent.to].owner !== h.id && (all || mine || near.has(h.id))) arrows.push({ from, to: h.intent.to, color: h.color, mine });
  }
  return {
    home: s.houses[PLAYER].capital,
    houses: Object.fromEntries(Object.values(s.houses).map((h) => [h.id, { name: h.name, color: h.color, tamga: h.tamga, player: h.id === PLAYER }])),
    ils: s.ils.map((il, i) => ({
      name: places[i].name,
      owner: il.owner,
      fort: il.fort,
      capital: isCapital(s, il),
      unrest: !!il.owner && il.order < VOTE_ORDER,
      badge: danger.has(i) ? { path: signPath("war"), fill: "#c0402f", ink: "#fff3d6" } : places[i].special && places[i].special !== "otag" ? { path: signPath(places[i].special), fill: "#f6e8c3" } : null,
    })),
    arrows: ui.mode ? [] : arrows,
    targets: ui.mode?.targets || null,
    tags: ui.mode?.tags || null,
  };
}

const purse = (key, value, gain, cap = "") => `<div class="coin" title="${tx(`top.${key}`)}">${icon(key, 22)}<span class="sr">${tx(`top.${key}`)}</span><b>${num(value)}${cap ? `<small>/${num(cap)}</small>` : ""}</b><em class="${gain < 0 ? "badtext" : ""}">${signed(gain)}</em></div>`;
let bars = { own: 0, foe: 0 }; // how far the two vote bars reach
function voteBar() {
  const { totals } = tally(s),
    mine = totals[PLAYER] || 0,
    best = standings(s).find(([id]) => id !== PLAYER),
    top = Math.max(NEEDED_VOTES * 1.25, mine, best?.[1] || 0),
    share = (v) => Math.min(1, v / top),
    at = (v) => `${(share(v) * 100).toFixed(2)}%`;
  const own = s.houses[PLAYER],
    foe = best ? s.houses[best[0]] : null,
    call = s.call,
    left = call ? Math.max(1, call.ends - s.year) : 0;
  const line = call
    ? call.by === PLAYER
      ? `<strong class="goodtext" data-short="${tx("top.callingShort", { n: left })}">${tx("top.calling", { n: left })}</strong>`
      : `<strong class="badtext" data-short="${tx("top.rivalCallingShort", { house: s.houses[call.by].name, n: left })}">${tx("top.rivalCalling", { house: s.houses[call.by].name, n: left })}</strong>`
    : `<strong>${mine >= NEEDED_VOTES ? tx("top.enough", { n: mine }) : tx("top.voteLine", { n: mine, need: NEEDED_VOTES })}</strong>${foe ? `<span class="foe">${tx(narrow.matches ? "top.rivalShort" : "top.rival", { house: foe.name, n: best[1] })}</span>` : ""}`;
  const ready = mine >= NEEDED_VOTES && !call && !s.free && !s.result;
  bars = { own: Math.max(0.012, share(mine)), foe: foe ? share(best[1]) : 0 };
  // The whole strip answers a tap; the button inside is the one for keyboards and readers.
  return `<div class="votes${ready ? " ready" : ""}" data-action="board" data-board="houses"><button type="button" class="vote-line" data-action="board" data-board="houses" data-key="votes" title="${tx("houses.title")}">${line}</button><div class="track" aria-hidden="true"><span class="fill"><i class="own" style="transform:scaleX(${bars.own});--c:${own.color}"></i>${foe ? `<i class="foe" style="transform:scaleX(${bars.foe});--c:${foe.color}"></i>` : ""}</span>${RANKS.slice(1, -1).map((v) => `<u style="left:${at(v)}"></u>`).join("")}<span class="goal" style="left:${at(NEEDED_VOTES)}">${icon("otag", 18)}</span></div>${ready ? `<button type="button" class="primary callit" data-action="draft" data-type="call" data-key="call">${tx("top.call")}</button>` : ""}</div>`;
}
function renderTop() {
  const own = s.houses[PLAYER],
    book = ledger(s, PLAYER),
    left = LAST_YEAR - s.year + 1;
  dom.topbar.innerHTML = `<button type="button" class="house" data-action="board" data-board="family" data-key="own-house">${crest(own, 34)}<span>${nameTag(own.name)}<small>${esc(t(`ranks.${s.rank}`))}</small></span></button><div class="date"><b>${tx("top.year", { year: Math.min(s.year, s.free ? 9999 : LAST_YEAR) })}</b><small>${s.free ? tx("top.free") : tx("top.left", { n: Math.max(0, left) })}</small></div><div class="purse">${purse("gold", own.gold, book.total)}${purse("men", own.men, menGrowth(s, PLAYER), menCap(s, PLAYER))}${purse("prestige", own.prestige, prestigeGain(s))}</div>${voteBar()}<div class="top-actions"><button type="button" class="round" data-action="help" data-key="help" aria-label="${tx("top.help")}">${icon("help", 22)}</button><button type="button" class="round" id="menu-button" data-action="menu" data-key="menu" aria-label="${tx("top.menu")}">${icon("menu", 22)}</button></div>`;
  // The alarm of the Kurultai is never cut off: where the long line has no room, the short one stands.
  const line = dom.topbar.querySelector(".vote-line strong[data-short]");
  if (line && line.scrollWidth > line.clientWidth + 1) line.textContent = line.dataset.short;
}
function renderPanel() {
  const p = ui.panel;
  if (p.type === "person" && !s.people[p.id]) ui.panel = { type: "council" };
  dom.panel.innerHTML = { council: () => councilPanel(s, ui), il: () => ilPanel(s, p.id), house: () => (s.houses[p.id].alive ? housePanel(s, p.id) : councilPanel(s, ui)), person: () => personPanel(s, p.id) }[ui.panel.type]();
  dom.panel.dataset.type = ui.panel.type;
  dom.game.classList.toggle("panel-open", ui.open && !ui.mode);
  if (map) {
    const phone = narrow.matches;
    map.setInsets(phone ? { bottom: ui.open ? dom.panel.offsetHeight : 0 } : { right: dom.panel.offsetWidth + 20 });
    map.select(ui.panel.type === "il" ? ui.panel.id : null);
  }
}
function renderTurn() {
  const idle = free(s).length,
    wait = s.pending.length > 0 || !!s.result;
  const note = s.result ? t(`hall.${s.result.type}`) : s.pending.length ? t("end.pending") : idle ? t("end.idle", { n: idle }) : t("end.none");
  dom.turn.innerHTML = `${idle && !wait ? `<button type="button" class="chores" data-action="chores" data-key="chores">${icon("market", 18)}<span>${tx("end.chores")}</span></button>` : ""}<button type="button" class="end-year${wait ? " wait" : ""}" id="end-year" data-action="end-year" data-key="end-year"><b>${s.result ? tx("dialog.toEnd") : wait ? tx("dialog.back") : tx("end.button")}</b><small>${esc(note)}</small></button>`;
}
function renderTabs() {
  const alarms = threats(s).filter((d) => d.chance >= 0.3).length;
  dom.tabs.innerHTML = ["council", "family", "houses", "realm", "saga"]
    .map((k) => {
      const on = k === "council" ? !ui.board && ui.panel.type === "council" && (ui.open || !narrow.matches) : ui.board === k;
      return `<button type="button" class="tab${on ? " on" : ""}" data-action="${k === "council" ? "council" : "board"}" data-board="${k}" data-key="tab-${k}"${on ? ' aria-current="page"' : ""}>${icon(k, 22)}<span>${tx(`nav.${k}`)}</span>${k === "council" && alarms ? `<i class="badge" aria-label="${tx("council.threats")}">${alarms}</i>` : ""}</button>`;
    })
    .join("");
}
function renderBoard() {
  const open = !!ui.board;
  dom.board.hidden = !open;
  dom.game.classList.toggle("board-open", open);
  if (!open) return;
  const same = dom.board.dataset.type === ui.board,
    at = same ? [...dom.board.querySelectorAll(".board-body,.tree-scroll")].map((n) => [n.scrollLeft, n.scrollTop]) : [];
  dom.board.innerHTML = { family: () => familyBoard(s), houses: () => housesBoard(s, { small: narrow.matches }), realm: () => realmBoard(s, ui), saga: () => sagaBoard(s) }[ui.board]();
  dom.board.dataset.type = ui.board;
  const boxes = dom.board.querySelectorAll(".board-body,.tree-scroll");
  if (same) boxes.forEach((n, i) => at[i] && ([n.scrollLeft, n.scrollTop] = at[i]));
  else if (ui.board === "family") showHead();
}
/** Opens the family tree where the living are: the head of the house, and the founder too when both fit. */
function showHead() {
  const box = dom.board.querySelector(".tree-scroll"),
    page = dom.board.querySelector(".board-body"),
    leaf = box?.querySelector(".leaf.head"),
    first = box?.querySelector(".leaf");
  if (!leaf) return;
  const frame = box.getBoundingClientRect(),
    at = (node) => node.getBoundingClientRect().left - frame.left + node.offsetWidth / 2,
    apart = Math.abs(at(first) - at(leaf)) < box.clientWidth - 110;
  box.scrollLeft += (apart ? (at(first) + at(leaf)) / 2 : at(leaf)) - box.clientWidth / 2;
  const below = leaf.getBoundingClientRect().bottom - page.getBoundingClientRect().bottom + 18;
  if (below > 0) page.scrollTop += below;
}
function renderFeed() {
  const rows = ui.feed.length && !ui.mode ? ui.feed : [];
  dom.feed.hidden = !rows.length;
  dom.feed.innerHTML = rows.length ? `<button type="button" data-action="council" data-key="feed">${rows.map((n) => `<span class="${n.tone}">${esc(newsText(n))}</span>`).join("")}</button><button type="button" class="round" data-action="hide-feed" data-key="hide-feed" aria-label="${tx("dialog.close")}">${icon("close", 18)}</button>` : "";
}
function renderNote() {
  const m = ui.mode;
  dom.mapNote.hidden = !m;
  if (m) dom.mapNote.innerHTML = `<p>${icon("target", 20)}<span>${tx(`map.choose${m.job[0].toUpperCase()}${m.job.slice(1)}`)}</span></p><button type="button" data-action="cancel-mode" data-key="cancel-mode">${tx("map.cancel")}</button>`;
}

/** way: how the map gets from the old borders to the new ones. */
function render(way) {
  if (!s) return;
  const key = document.activeElement?.dataset?.key,
    scroll = dom.panel.querySelector(".panel-body")?.scrollTop || 0,
    type = `${ui.panel.type}${ui.panel.id ?? ""}`,
    handX = dom.hand.scrollLeft;
  renderTop();
  renderPanel();
  dom.hand.innerHTML = handCards(s, ui);
  dom.hand.scrollLeft = handX;
  renderTurn();
  renderTabs();
  renderBoard();
  renderFeed();
  renderNote();
  if (type === render.type) {
    const body = dom.panel.querySelector(".panel-body");
    if (body) body.scrollTop = scroll;
  }
  render.type = type;
  if (map) map.setView(mapView(), way);
  renderDialog();
  if (key && document.activeElement === document.body) document.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
}

/* ---- the one window ---- */
function currentSheet() {
  const w = ui.window;
  if (w) {
    if (w.type === "draft") {
      const sheet = orderSheet(s, w.draft);
      w.draft = sheet.draft;
      return sheet;
    }
    return { marriage: () => marriageSheet(s, w.id), menu: () => menuSheet({ playing: !!s, offline }), saves: () => savesSheet(slots), export: () => exportSheet(w.raw), import: () => importSheet(), create: () => createSheet(w.form, { replacing: !!s && !s.result }), help: () => helpSheet(), intro: () => introSheet(w.step, s), share: () => pictureSheet(w.kind) }[w.type]();
  }
  if (!s || dom.game.hidden || ui.hold) return null;
  if (ui.battles.length) return battleSheet(s, ui.battles[0]);
  if (ui.result) return resultSheet(s, ui.result);
  if (s.pending.length && !ui.peek) return eventSheet(s);
  if (s.result && !ui.peek) return endSheet(s, { small: narrow.matches });
  return null;
}
/** The window with the pictures; whatever is asked for and not there yet is drawn now. */
function pictureSheet(kind) {
  const years = s.history.filter((h) => h.o),
    none = kind === "film" && years.length < 2;
  if (!none && !gallery.shot(s, kind)) queueMicrotask(() => void gallery.make(s, map, kind));
  const picture = gallery.shot(s, kind);
  return shareSheet({ kind, picture, none, from: years[0]?.y, canSend: gallery.canSend(picture), touch: finger.matches });
}
function renderDialog({ keep = false } = {}) {
  const sheet = currentSheet(),
    d = dom.dialog;
  if (!sheet) {
    if (d.open) d.close();
    renderDialog.title = "";
    return;
  }
  const key = document.activeElement?.dataset?.key,
    fresh = renderDialog.title !== sheet.title || !d.open,
    top = dom.dialogBody.scrollTop,
    rows = fresh ? [] : [...dom.dialogBody.querySelectorAll(".who-row")].map((row) => row.scrollLeft);
  d.className = sheet.kind || "";
  dom.dialogTitle.textContent = sheet.title;
  if (!keep) dom.dialogBody.innerHTML = sheet.body;
  dom.dialogNotice.hidden = true;
  if (!d.open) d.showModal();
  renderDialog.title = sheet.title;
  if (fresh) {
    dom.dialogBody.scrollTop = 0;
    dom.dialogTitle.focus({ preventScroll: true });
  } else {
    dom.dialogBody.scrollTop = top;
    if (key) d.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
  }
  dom.dialogBody.querySelectorAll(".who-row").forEach((row, i) => showChosen(row, rows[i] || 0));
}
/** A row of people keeps its place, and whoever is chosen is never out of sight. */
function showChosen(row, left) {
  row.scrollLeft = left;
  const chosen = row.querySelector(".pick.on");
  if (!chosen) return;
  const a = row.getBoundingClientRect(),
    b = chosen.getBoundingClientRect(),
    room = 34;
  if (b.right + room > a.right) row.scrollLeft += b.right + room - a.right;
  else if (b.left - room < a.left) row.scrollLeft -= a.left + room - b.left;
}
/** The X button and the Escape key: step out without deciding anything. */
function leaveDialog() {
  if (ui.window) {
    const type = ui.window.type;
    ui.window = null;
    if (type === "intro") markIntro();
    if (type === "share") gallery.stop();
  } else if (ui.battles.length) ui.battles.shift();
  else if (ui.result) ui.result = null;
  else ui.peek = true;
  if (s) render();
  else renderDialog();
}
function notice(text, tone = "bad") {
  dom.dialogNotice.hidden = false;
  dom.dialogNotice.className = `notice ${tone}`;
  dom.dialogNotice.textContent = text;
}

/* ---- starting and leaving ---- */
const INTRO_KEY = "tariklab::hanedanian:intro";
const markIntro = () => {
  try {
    localStorage.setItem(INTRO_KEY, "1");
  } catch {
    /* Private windows may refuse; the introduction simply returns next time. */
  }
};
const sawIntro = () => {
  try {
    return localStorage.getItem(INTRO_KEY) === "1";
  } catch {
    return false;
  }
};
async function play(state, { fresh = false } = {}) {
  s = state;
  ui = freshUi();
  render.type = "";
  dom.welcome.hidden = true;
  dom.game.hidden = false;
  document.body.classList.add("playing");
  if (fresh && !sawIntro()) ui.window = { type: "intro", step: 1 };
  else renderDialog();
  if (!map) {
    map = new CountryMap(dom.worldMap, { onSelect: pickIl, onHover: hover });
    window.hanedanianMap = map;
  }
  await Promise.all([document.fonts?.load('800 20px "Alegreya"'), document.fonts?.load('700 12px "Alegreya Sans"'), document.fonts?.load('800 12px "Alegreya Sans"')]).catch(() => {});
  map.setWorld(generateWorld(s.seed));
  render();
  map.resize();
  map.home(s.houses[PLAYER].capital);
  dom.worldMap.setAttribute("aria-label", t("map.label"));
}
function hover(id, point) {
  const box = $("hover");
  if (id === null || id === undefined || !s || narrow.matches) {
    box.hidden = true;
    return;
  }
  const il = s.ils[id],
    spot = land(s)[id],
    owner = il.owner ? s.houses[il.owner] : null;
  box.innerHTML = `<b>${esc(spot.name)}</b><span>${owner ? esc(owner.name) : tx("il.free")} · ${tx(`terrains.${spot.terrain}`)}</span>`;
  box.hidden = false;
  if (point) box.style.transform = `translate(${Math.min(point.x + 16, map.w - box.offsetWidth - 8)}px, ${Math.min(point.y + 18, map.h - 60)}px)`;
}

const random = (list) => list[Math.floor(Math.random() * list.length)];
const HOUSE_NAMES = ["Yazhan", "Ayazoğlu", "Demirbey", "Gündoğan", "Karaçadır", "Akboz", "Yağızer", "Tuğkıran", "Bozoklu", "Kılavuz"];
function newForm() {
  const sex = Math.random() < 0.5 ? "f" : "m";
  return { name: random(HOUSE_NAMES), founderName: random(sex === "f" ? FEMALE : MALE), sex, founder: "akinci", tamga: random(TAMGA_KEYS), color: HOUSE_COLORS[0], difficulty: "normal", seed: "", genes: randomGenes(Math.random) };
}
function readForm() {
  const data = new FormData($("new-form"));
  for (const key of ["name", "founderName", "sex", "founder", "tamga", "color", "difficulty", "seed"]) if (data.has(key)) ui.window.form[key] = String(data.get(key));
}
async function startNew() {
  readForm();
  const f = ui.window.form,
    seed = f.seed.trim() || `TL-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  dom.dialog.classList.add("busy");
  notice(t("welcome.loading"), "plain");
  await new Promise((resolve) => setTimeout(resolve, 30));
  const state = createGame({ seed, name: f.name, founder: f.founder, founderName: f.founderName, sex: f.sex, tamga: f.tamga, color: f.color, difficulty: f.difficulty, genes: f.genes });
  ui.window = null;
  await play(state, { fresh: true });
  await persist("auto");
}
async function open(slot) {
  const out = await saves.load(slot);
  if (!out.ok) {
    say(out.message, "bad");
    if (dom.dialog.open) notice(out.message);
    return;
  }
  ui.window = null;
  await play(out.state);
  if (out.recovered && out.message) say(out.message);
}

async function renderWelcome() {
  slots = await saves.list();
  const auto = slots.journal?.valid ? slots.journal : slots.auto?.valid ? slots.auto : slots.previous?.valid ? slots.previous : null;
  dom.welcomeArt.innerHTML = heroSVG();
  dom.welcomeActions.innerHTML = `${auto ? `<button type="button" class="primary big" data-load="auto" data-key="resume-save"><b>${tx("welcome.resume")}</b><small>${tx("welcome.resumeInfo", { house: auto.house, year: auto.year })}</small></button>` : ""}<button type="button" class="${auto ? "" : "primary "}big" data-action="new" data-key="new-house"><b>${tx("welcome.fresh")}</b></button><div class="minor"><button type="button" class="link" data-action="load" data-key="w-saves">${tx("welcome.saves")}</button><button type="button" class="link" data-action="import" data-key="w-import">${tx("menu.import")}</button><button type="button" class="link" data-action="help" data-key="w-help">${tx("menu.help")}</button></div>${hall().length ? `<section class="hall"><h2>${tx("welcome.hall")}</h2><ul>${hall().map((r) => `<li class="${r.type}">${crest({ color: r.color, tamga: r.tamga }, 24)}<b>${esc(r.house)}</b><span>${tx(`hall.${r.type}`)}</span><small>${tx("hall.row", { year: num(+r.year || 0), votes: num(+r.votes || 0) })}</small></li>`).join("")}</ul></section>` : ""}`;
  const old = await oldSaves();
  $("old-note").hidden = !old.length;
  if (old.length) $("old-note").dataset.raw = JSON.stringify({ format: "tariklab-hanedanian-first-edition", saves: old });
}
function applyStatic() {
  document.title = "HANEDANIAN | TarikLab";
  for (const node of document.querySelectorAll("[data-t]")) node.textContent = t(node.dataset.t);
  for (const node of document.querySelectorAll("[data-t-label]")) node.setAttribute("aria-label", t(node.dataset.tLabel));
}

/* ---- small services ---- */
function download(name, text, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type })),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    (dom.dialog.open ? dom.dialog : document.body).append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
  say(done, "good");
}
function saveShot() {
  const { file } = gallery.shot(s, ui.window.kind);
  download(file.name, file, file.type);
}
const fileName = (part) => `hanedanian-${part}-${s ? `${s.year}` : "kayit"}`.toLowerCase().replace(/[^a-z0-9-]/g, "");

/* ---- clicks ---- */
const openWindow = (window_) => {
  ui.window = window_;
  if (s) render();
  else renderDialog();
};
const ACTIONS = {
  "end-year": () => void endYear(),
  chores,
  council: () => {
    ui.feed = [];
    if (ui.open && ui.panel.type === "council" && !ui.board) return closePanel();
    openPanel({ type: "council" });
  },
  board: (el) => {
    ui.board = ui.board === el.dataset.board ? null : el.dataset.board;
    ui.mode = null;
    ui.window = null;
    ui.feed = [];
    if (narrow.matches) {
      ui.open = false;
      ui.panel = { type: "council" };
    }
    if (s.result) ui.peek = true;
    dom.board.scrollTop = 0;
    render();
    if (ui.board) dom.board.querySelector("h2")?.focus({ preventScroll: true });
  },
  "close-board": () => {
    ui.board = null;
    render();
  },
  "close-panel": closePanel,
  "hide-feed": () => {
    ui.feed = [];
    render();
  },
  "hide-quests": () => {
    ui.hideQuests = true;
    render();
  },
  sort: () => {
    ui.sortName = !ui.sortName;
    render();
  },
  il: (el) => {
    openPanel({ type: "il", id: +el.dataset.id });
    map.focus(+el.dataset.id);
  },
  house: (el) => openPanel({ type: "house", id: el.dataset.id }),
  person: (el) => openPanel({ type: "person", id: el.dataset.id }, { keepBoard: ui.board === "family" }),
  "show-house": (el) => {
    const h = s.houses[el.dataset.id];
    ui.open = !narrow.matches;
    render();
    map.focus(h.capital);
  },
  job: (el) => startJob(el.dataset.job, el.dataset.who),
  "cancel-mode": cancelMode,
  draft: (el) => {
    const d = el.dataset,
      n = (v) => (v === undefined ? undefined : +v);
    if (el.getAttribute("aria-disabled") === "true") return say(el.querySelector(".off")?.textContent || "", "bad");
    openWindow({ type: "draft", draft: { type: d.type, to: n(d.to), il: n(d.il), house: d.house, what: d.what, who: d.who || ui.actor || undefined } });
  },
  set: (el) => {
    const w = ui.window;
    if (w?.type !== "draft") return;
    const { name, value } = el.dataset;
    w.draft[name] = name === "share" || name === "il" ? +value : name === "raid" ? !!value : value;
    renderDialog();
  },
  confirm: () => {
    if (ui.window?.type !== "draft") return;
    const action = actionOf(ui.window.draft);
    ui.actor = null;
    void give(action);
  },
  "cancel-draft": leaveDialog,
  marry: (el) => openWindow({ type: "marriage", id: el.dataset.id }),
  wed: (el) => void give({ type: "marry", who: ui.window.id, match: el.dataset.match, leave: !!el.dataset.leave }),
  do: (el) => {
    if (el.getAttribute("aria-disabled") === "true") return say(el.querySelector(".off")?.textContent || "", "bad");
    void give({ type: el.dataset.type, who: el.dataset.who });
  },
  advice: (el) => {
    const idea = advise(s, 4)[+el.dataset.index];
    if (!idea?.action) return;
    // What cannot be taken back is shown as a paper first, the rest is done at once.
    if (idea.action.type === "war") return openWindow({ type: "draft", draft: { ...idea.action } });
    if (idea.action.type === "marry") return openWindow({ type: "marriage", id: idea.action.who });
    if (["call", "envoy", "woo", "grant"].includes(idea.action.type)) return openWindow({ type: "draft", draft: { ...idea.action } });
    void give(idea.action);
  },
  choose: (el) => void give({ type: "choose", option: el.dataset.option }),
  next: leaveDialog,
  peek: () => {
    ui.peek = true;
    render();
  },
  menu: () => openWindow({ type: "menu" }),
  help: () => openWindow({ type: "help" }),
  resume: leaveDialog,
  "close-dialog": leaveDialog,
  "manual-save": async (el) => {
    el.disabled = true;
    const out = await persist("manual");
    el.disabled = false;
    notice(out.ok ? t("menu.saved") : out.message, out.ok ? "good" : "bad");
  },
  load: async () => {
    const mine = { type: "saves" };
    slots = null;
    openWindow(mine);
    if (s) await persist();
    slots = await saves.list();
    if (ui.window === mine) renderDialog();
  },
  export: () => openWindow({ type: "export", raw: saves.export(s) }),
  import: () => openWindow({ type: "import" }),
  "copy-save": () => void copy($("export-text").value, t("menu.copied")),
  "download-save": () => download(`${fileName("kayit")}.json`, $("export-text").value),
  "copy-saga": () => void copy(sagaPlain(s), t("saga.copied")),
  "save-saga": () => download(`${fileName("destan")}.txt`, sagaPlain(s), "text/plain"),
  share: () => openWindow({ type: "share", kind: "card" }),
  "share-kind": (el) => {
    gallery.stop();
    ui.window.kind = el.dataset.kind;
    renderDialog();
  },
  "share-again": () => {
    const { kind } = ui.window;
    void gallery.make(s, map, kind);
    renderDialog();
  },
  "share-save": () => saveShot(),
  "share-send": async () => {
    if (!(await gallery.send(gallery.shot(s, ui.window.kind)))) saveShot();
  },
  "old-save": () => download("hanedanian-eski-kayit.json", $("old-note").dataset.raw),
  new: () => openWindow({ type: "create", form: newForm() }),
  dice: () => {
    readForm();
    const f = ui.window.form;
    Object.assign(f, { name: random(HOUSE_NAMES), founderName: random(f.sex === "f" ? FEMALE : MALE), genes: randomGenes(Math.random), tamga: random(TAMGA_KEYS) });
    renderDialog();
  },
  "intro-next": () => {
    if (ui.window.step < 3) return openWindow({ type: "intro", step: ui.window.step + 1 });
    markIntro();
    ui.window = null;
    render();
  },
  "intro-skip": leaveDialog,
  "map-in": () => map.zoomBy(1.3),
  "map-out": () => map.zoomBy(1 / 1.3),
  "map-home": () => map.focus(s.houses[PLAYER].capital, { zoom: 0.8 }),
  "map-all": () => map.showAll(),
};
// A scene never holds anybody up: the first touch or key ends it and is then carried out as always.
// Only when a window was due it stops there, or the same finger would press a button of that window unread.
let spent = false;
for (const type of ["pointerdown", "keydown"])
  document.addEventListener(
    type,
    (event) => {
      spent = false;
      if (!s) return;
      const due = ui.hold;
      endScene();
      if (!due || !dom.dialog.open) return;
      spent = true;
      event.stopPropagation();
      if (type === "keydown") event.preventDefault();
    },
    true,
  );
for (const type of ["pointerup", "pointercancel", "keyup"]) document.addEventListener(type, () => spent && setTimeout(() => (spent = false), 400), true);
document.addEventListener(
  "click",
  (event) => {
    if (!spent) return;
    spent = false;
    event.stopPropagation();
    event.preventDefault();
  },
  true,
);
// Safari shows the pressed look of a button only on pages that listen for touches.
document.addEventListener("touchstart", () => {}, { passive: true });
document.addEventListener("click", (event) => {
  const loader = event.target.closest("[data-load]");
  if (loader) return void open(loader.dataset.load);
  const el = event.target.closest("[data-action]");
  if (!el || el.disabled) return;
  ACTIONS[el.dataset.action]?.(el);
});
document.addEventListener("change", async (event) => {
  if (event.target.id === "import-file" && event.target.files?.[0]) {
    $("import-text").value = await event.target.files[0].text();
    return;
  }
  if (event.target.closest("#new-form") && event.target.type === "radio") {
    const sex = ui.window.form.sex;
    readForm();
    const f = ui.window.form;
    if (f.sex !== sex && (MALE.includes(f.founderName) || FEMALE.includes(f.founderName))) f.founderName = random(f.sex === "f" ? FEMALE : MALE);
    const { name, value } = event.target;
    renderDialog();
    document.querySelector(`#new-form input[name="${name}"][value="${CSS.escape(value)}"]`)?.focus({ preventScroll: true });
  }
});
document.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (event.target.id === "new-form") return void startNew();
  if (event.target.id === "import-form") {
    const out = await saves.import($("import-text").value.trim(), "manual");
    if (!out.ok) return notice(out.message);
    ui.window = null;
    await play(out.state);
    await persist("auto");
    say(t("menu.imported"), "good");
  }
});
dom.dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  leaveDialog();
});
$("dialog-close").addEventListener("click", leaveDialog);
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || dom.dialog.open || !s) return;
  if (ui.mode) cancelMode();
  else if (ui.board) ACTIONS["close-board"]();
  else if (ui.open) closePanel();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && s && saveTimer) void persist();
});
window.addEventListener("pagehide", () => {
  if (s) saves.checkpoint(s);
});
narrow.addEventListener("change", () => s && render());

/* ---- reading the votes chart: point at a year, or step through the years with the arrows ---- */
function readChart(box, year) {
  const svg = box.querySelector("svg"),
    tip = box.querySelector(".chart-tip"),
    cross = svg.querySelector(".cross"),
    d = svg.dataset;
  const row = s && s.history.reduce((a, b) => (Math.abs(b.y - year) < Math.abs(a.y - year) ? b : a), s.history[0]);
  if (!row) return;
  box.dataset.year = row.y;
  const x = +d.from + ((row.y - 1) / (d.last - 1)) * (d.to - d.from);
  cross.setAttribute("transform", `translate(${x.toFixed(1)} 0)`);
  cross.setAttribute("visibility", "visible");
  const title = document.createElement("b");
  title.textContent = t("top.year", { year: s.free ? row.y : Math.min(row.y, LAST_YEAR) });
  const lines = Object.entries(row.v)
    .filter(([id, v]) => v > 0 && s.houses[id])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([id, v]) => {
      const line = document.createElement("span"),
        key = document.createElement("i"),
        value = document.createElement("strong"),
        name = document.createElement("small");
      key.style.background = s.houses[id].color;
      value.textContent = num(v);
      name.textContent = s.houses[id].name;
      line.append(key, value, name);
      return line;
    });
  tip.replaceChildren(title, ...lines);
  tip.hidden = false;
  const at = (x / d.w) * box.clientWidth;
  tip.style.left = `${at > box.clientWidth * 0.5 ? Math.max(0, at - tip.offsetWidth - 12) : at + 12}px`;
}
function closeChart(box) {
  box.querySelector(".chart-tip").hidden = true;
  box.querySelector(".cross").setAttribute("visibility", "hidden");
}
for (const type of ["pointermove", "pointerdown"])
  document.addEventListener(type, (event) => {
    const box = event.target.closest?.(".chart-box");
    for (const other of document.querySelectorAll(".chart-box")) if (other !== box) closeChart(other);
    if (!box) return;
    const svg = box.querySelector("svg"),
      frame = svg.getBoundingClientRect(),
      d = svg.dataset,
      at = ((event.clientX - frame.left) / frame.width) * d.w;
    readChart(box, 1 + ((at - d.from) / (d.to - d.from)) * (d.last - 1));
  });
document.addEventListener("keydown", (event) => {
  const box = event.target.closest?.(".chart-box"),
    step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!box || !step) return;
  event.preventDefault();
  readChart(box, (+box.dataset.year || +box.querySelector("svg").dataset.last) + step);
});
document.addEventListener("focusout", (event) => {
  const box = event.target.closest?.(".chart-box");
  if (box) closeChart(box);
});

/* ---- offline copy ---- */
async function prepareOffline() {
  if (!("serviceWorker" in navigator) || !("caches" in window)) return;
  try {
    await navigator.serviceWorker.register("/sw.js");
    const registration = await navigator.serviceWorker.register("./sw.js", { scope: "./" });
    const ask = (worker) => {
      if (!worker) return;
      const channel = new MessageChannel();
      channel.port1.onmessage = (event) => {
        if (event.data?.type !== "HANEDANIAN_OFFLINE_READY") return;
        offline = !!event.data.ok;
        document.documentElement.dataset.offline = String(offline);
        channel.port1.close();
      };
      worker.postMessage({ type: "CACHE_HANEDANIAN" }, [channel.port2]);
    };
    const wait = (worker) => {
      if (!worker) return;
      if (worker.state === "activated") ask(worker);
      else worker.addEventListener("statechange", () => worker.state === "activated" && ask(worker));
    };
    wait(registration.active);
    wait(registration.waiting);
    wait(registration.installing);
    registration.addEventListener("updatefound", () => wait(registration.installing));
  } catch {
    offline = false;
  }
}

async function boot() {
  installLanguage(() => {
    applyStatic();
    if (s) render();
    else void renderWelcome().then(() => renderDialog());
  });
  applyStatic();
  await saves.init();
  await renderWelcome();
  document.documentElement.dataset.ready = "true";
  void prepareOffline();
}
void boot().catch((error) => {
  console.error(error);
  dom.welcomeActions.innerHTML = `<p class="notice bad">${tx("errors.start")}</p>`;
});
