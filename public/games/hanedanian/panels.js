// What stands beside and over the map: the council, a province, a house, a
// person, and the four boards. Every function returns markup and changes nothing.
import { t, num, signed } from "./i18n.js";
import { icon } from "./icons.js";
import { LAND, BUILDINGS, VOTE_ORDER, YARD_MEN, FORT_GARRISON, MARKET_GOLD, LAST_YEAR } from "./rules.js";
import {
  PLAYER, NEEDED_VOTES, TOTAL_VOTES, land, ilsOf, person, ageOf, isAdult, skill, bestSkill, neighboursOf, orderGoal, ilGold, ilMen, menCap, menGrowth, ledger, garrison, defenceFactor,
  bond, votesOf, ownVotes, tally, standings, grip, gripRows, isCapital, placeOf, sight, kin, looseIls,
} from "./state.js";
import { check, free, readiness, threats, advise, heirOf, canMarry } from "./engine.js";
import { birthChance } from "./people.js";
import { GRANT_LANDS } from "./orders.js";
import { newsText, sagaText, adviceText, refusal, relationKey, epithetName } from "./describe.js";
import { esc, tx, pct, face, crest, swatch, chip, meter, orderTone, bondBar, bondText, skillRow, traitList, ageText, command } from "./ui.js";

const TALKS = ["gift", "peace", "ally", "vassal", "pledge", "break"];
const PLOTS = ["steal", "discord", "revolt", "kill"];
export const SKILL_FOR = { war: "war", build: "mind", calm: "tongue", woo: "tongue", envoy: "tongue", plot: "shadow" };

/** The free family member who does this kind of work best. */
function bestFor(s, type) {
  const team = free(s);
  if (!team.length) return null;
  const key = SKILL_FOR[type];
  return team.reduce((a, b) => {
    const x = key ? skill(s, a, key) : skill(s, a, bestSkill(s, a)),
      y = key ? skill(s, b, key) : skill(s, b, bestSkill(s, b));
    return y > x ? b : a;
  });
}
/** What an order would cost and how likely it is, with the best person at hand. */
function quote(s, action, who = null) {
  const actor = who || bestFor(s, action.type);
  if (!actor) return { ok: false, reason: "idle", params: {} };
  return { ...check(s, { ...action, who: actor.id }), who: actor };
}
const facts = (q) => [q.chance !== undefined ? pct(q.chance) : q.plan ? pct(q.plan.chance) : "", q.gold ? t("sheet.gold", { n: q.gold }) : "", q.prestige ? t("sheet.prestige", { n: q.prestige }) : "", q.who?.name].filter(Boolean).map(esc).join(" · ");
const orderButton = (s, action, sign, label, extra = {}) => {
  const q = quote(s, action, extra.who);
  return command({ action: "draft", data: { type: action.type, to: action.to, il: action.il, house: action.house, what: action.what }, sign, label, note: facts(q), off: q.ok ? "" : refusal(q), tone: extra.tone || "" });
};

const head = (title, { sub = "", mark = "", color = "", close = true } = {}) =>
  `<header class="panel-head"${color ? ` style="--band:${esc(color)}"` : ""}>${mark}<div class="panel-title"><h2 tabindex="-1">${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div>${close ? `<button type="button" class="round" data-action="close-panel" data-key="close-panel" aria-label="${tx("dialog.close")}">${icon("close", 20)}</button>` : ""}</header>`;

/** The year on the calendar: the hundredth is the last, unless the Khagan rules on. */
const yearNow = (s) => (s.free ? s.year : Math.min(s.year, LAST_YEAR));

/* ---- council: what threatens, what to do, what happened ---- */
export function councilPanel(s, ui) {
  const danger = threats(s),
    ideas = advise(s, 4),
    places = land(s);
  let out = head(tx("council.title"), { sub: esc(t("top.year", { year: yearNow(s) })), mark: `<span class="panel-sign">${icon("council", 26)}</span>` });
  out += `<div class="panel-body">`;
  if (ui.last) out += `<p class="last ${ui.last.tone}" role="status">${esc(ui.last.text)}</p>`;
  const steps = questRows(s).filter((q) => s.year < 6 || !q.done);
  if (danger.length)
    out += `<section class="block danger"><h3>${icon("danger", 18)}${tx("council.threats")}</h3>${danger
      .map((d) => `<div class="threat"><p>${swatch(s.houses[d.house])}<b>${tx(d.raid ? "council.threatRaid" : "council.threat", { house: s.houses[d.house].name, il: places[d.to].name })}</b></p><p class="soft">${tx("council.threatOdds", { n: Math.round(d.chance * 100), men: num(d.men) })}</p><button type="button" class="link" data-action="il" data-id="${d.to}" data-key="threat-${d.house}">${tx("council.show")}</button></div>`)
      .join("")}</section>`;
  if (!ui.hideQuests && steps.some((q) => !q.done))
    out += `<section class="block quests"><h3>${icon("target", 18)}${tx("quests.title")}<button type="button" class="link" data-action="hide-quests" data-key="hide-quests">${tx("quests.hide")}</button></h3><ol>${steps.map((q) => `<li class="${q.done ? "done" : ""}">${icon(q.done ? "check" : "next", 16)}<span><b>${tx(`quests.${q.key}`)}</b>${q === steps.find((k) => !k.done) ? `<small>${tx(`quests.${q.key}Hint`)}</small>` : ""}</span></li>`).join("")}</ol></section>`;
  out += `<section class="block"><h3>${icon("council", 18)}${tx("council.advice")}</h3>${
    ideas.length
      ? `<ul class="ideas">${ideas.map((a, i) => `<li><p>${esc(adviceText(a))}</p>${a.action ? `<button type="button" class="small" data-action="advice" data-index="${i}" data-key="advice-${i}">${tx("council.do")}</button>` : ""}</li>`).join("")}</ul>`
      : `<p class="soft">${tx("council.noAdvice")}</p>`
  }</section>`;
  out += `<section class="block"><h3>${icon("saga", 18)}${tx("council.news")}</h3>${newsList(s)}</section></div>`;
  return out;
}

function questRows(s) {
  const wed = s.saga.some((r) => ["wedLocal", "wedHouse", "wedAway"].includes(r.key));
  return [
    { key: "land", done: s.stats.taken > 0 },
    { key: "marry", done: wed },
    { key: "build", done: ilsOf(s, PLAYER).some((il) => il.market > 0) },
    { key: "envoy", done: !!s.quests.envoy },
    { key: "votes", done: s.rank >= 2 },
  ];
}

function newsList(s, max = 40) {
  if (!s.news.length) return `<p class="soft">${tx(s.year === 1 ? "council.first" : "council.noNews")}</p>`;
  const rows = [...s.news].sort((a, b) => (b.big ? 1 : 0) - (a.big ? 1 : 0)).slice(0, max);
  return `<ul class="news">${rows
    .map((n, i) => {
      const go = n.il !== null && n.il !== undefined ? ` data-action="il" data-id="${n.il}"` : n.who && s.people[n.who]?.house === PLAYER ? ` data-action="person" data-id="${n.who}"` : n.house && n.house !== PLAYER && s.houses[n.house] ? ` data-action="house" data-id="${n.house}"` : "";
      const mark = n.house && s.houses[n.house] ? swatch(s.houses[n.house]) : `<span class="dot"></span>`;
      return `<li class="${n.tone}${n.big ? " big" : ""}">${go ? `<button type="button"${go} data-key="news-${i}">${mark}<span>${esc(newsText(n))}</span></button>` : `<p>${mark}<span>${esc(newsText(n))}</span></p>`}</li>`;
    })
    .join("")}</ul>`;
}

/* ---- a province ---- */
const stat = (sign, label, value, note = "") => `<div class="stat">${icon(sign, 18)}<span class="stat-label">${label}</span><b>${value}</b>${note ? `<small>${note}</small>` : ""}</div>`;

export function ilPanel(s, id) {
  const spot = land(s)[id],
    il = s.ils[id],
    owner = il.owner ? s.houses[il.owner] : null,
    mine = il.owner === PLAYER,
    place = spot.special ? `places.${spot.special}` : null,
    votes = placeOf(s, il).votes || 1;
  const sub = `${owner ? `${swatch(owner)}${mine ? tx("il.mine") : esc(owner.name)}${isCapital(s, il) ? ` · ${tx("il.capital")}` : ""}` : tx("il.free")} · ${tx(`terrains.${spot.terrain}`)}`;
  let out = head(esc(spot.name), { sub, color: owner?.color, mark: owner ? crest(owner, 34) : `<span class="panel-sign">${icon(spot.special || "otag", 26)}</span>` });
  out += `<div class="panel-body">`;
  if (place) out += `<p class="placeline">${icon(spot.special, 22)}<span><b>${tx(`${place}.n`)}</b>${tx(`${place}.d`)}</span></p>`;
  const danger = threats(s).find((d) => d.to === id);
  if (danger) out += `<p class="notice bad">${icon("danger", 18)}<span>${tx("il.threat", { house: s.houses[danger.house].name, n: Math.round(danger.chance * 100) })}</span></p>`;
  const loose = mine && looseIls(s, PLAYER).some((k) => k.id === id);
  if (loose) out += `<p class="notice">${icon("order", 18)}<span>${tx("il.loose", { n: grip(s, PLAYER) })}</span></p>`;
  const guard = Math.round((garrison(s, il) + (owner && !mine ? owner.men * (isCapital(s, il) ? 0.75 : 0.5) : 0)) * defenceFactor(s, il));
  out += `<div class="stats">${stat("votes", tx("il.votes"), votes, tx(il.owner ? (votesOf(s, il) ? "il.votesNow" : "il.votesNo") : "il.votesFree"))}${stat("fort", tx(il.owner ? "il.defence" : "il.guard"), num(guard), il.owner ? tx(il.fort ? "il.fortNow" : "il.fortNone", { n: il.fort }) : "")}`;
  if (il.owner) {
    const goal = Math.round(orderGoal(s, il.owner, il));
    out += `<div class="stat wide">${icon("order", 18)}<span class="stat-label">${tx("il.order")}</span><b>${Math.round(il.order)}</b>${meter(il.order, 100, orderTone(il.order), VOTE_ORDER)}<small>${mine && il.order < 25 ? tx("il.restless") : tx("il.goal", { n: goal })}</small></div>`;
    out += stat("gold", tx("il.gold"), num(ilGold(s, il))) + stat("men", tx("il.men"), num(ilMen(s, il)));
  } else out += stat("gold", tx("il.gold"), num(LAND[spot.terrain].gold)) + stat("men", tx("il.men"), num(LAND[spot.terrain].men));
  out += `</div>`;
  if (il.owner) out += `<div class="works">${["market", "yard", "fort"].map((k) => `<span class="work${il[k] ? "" : " none"}" title="${tx(`buildings.${k}.d`)}">${icon(k, 20)}<span>${tx(`buildings.${k}.n`)}</span><i class="pips" aria-label="${il[k]}/3">${[0, 1, 2].map((i) => `<i class="${i < il[k] ? "on" : ""}"></i>`).join("")}</i></span>`).join("")}</div>`;
  out += `<h3 class="rule">${tx("il.act")}</h3><div class="commands">`;
  if (mine) {
    for (const k of ["market", "yard", "fort"]) {
      if (il[k] >= BUILDINGS[k].max) continue;
      const gain = { market: `+${MARKET_GOLD}`, yard: `+${YARD_MEN}`, fort: `+${FORT_GARRISON}` }[k];
      out += orderButton(s, { type: "build", il: id, what: k }, k, `${t(`buildings.${k}.n`)} ${il[k] + 1} (${gain})`);
    }
    out += orderButton(s, { type: "calm", il: id }, "calm", t("actions.calm"));
  } else if (!owner) {
    out += orderButton(s, { type: "war", to: id, share: 1 }, "war", t("actions.war"), { tone: "main" });
    out += orderButton(s, { type: "woo", il: id }, "woo", t("actions.woo"));
  } else {
    out += orderButton(s, { type: "war", to: id, share: 1 }, "war", t("actions.war"), { tone: "main" });
    out += command({ action: "house", data: { id: il.owner }, sign: "houses", label: t("il.house", { house: owner.name }), note: esc(bondText(bond(s, PLAYER, il.owner).score)) });
  }
  out += `</div></div>`;
  return out;
}

/* ---- a house ---- */
function bondStatus(s, id) {
  const h = s.houses[id],
    link = bond(s, PLAYER, id);
  if (h.liege === PLAYER) return { text: t("bonds.vassal"), tone: "good" };
  if (link.status === "war") return { text: t("bonds.war"), tone: "bad" };
  if (link.status === "ally") return { text: t("bonds.ally"), tone: "good" };
  if (link.status === "truce" && link.until >= s.year) return { text: t("bonds.truce", { year: link.until }), tone: "plain" };
  if (h.liege) return { text: t("bonds.liege", { house: s.houses[h.liege]?.name || "" }), tone: "plain" };
  return { text: t("bonds.none"), tone: "plain" };
}
function voteLine(s, id) {
  const { choices } = tally(s),
    c = choices[id];
  if (!c) return "";
  if (c.end === PLAYER) return t("house.you");
  return c.end === id ? t("house.self") : s.houses[c.end].name;
}

export function housePanel(s, id) {
  const h = s.houses[id],
    lord = person(s, h.ruler),
    heir = person(s, h.heir),
    status = bondStatus(s, id),
    link = bond(s, PLAYER, id),
    sees = sight(s),
    { choices } = tally(s);
  let out = head(esc(h.name), { sub: `${tx(`archetypes.${h.type}.n`)}. ${tx(`archetypes.${h.type}.d`)}`, color: h.color, mark: crest(h, 34) });
  out += `<div class="panel-body"><div class="lords">${lord ? `<figure>${face(s, lord, { size: 78 })}<figcaption><b>${esc(lord.name)}</b><small>${tx("house.lord")} · ${esc(ageText(s, lord))}</small></figcaption></figure>` : ""}${heir ? `<figure>${face(s, heir, { size: 58 })}<figcaption><b>${esc(heir.name)}</b><small>${tx("house.heir")} · ${esc(ageText(s, heir))}</small></figcaption></figure>` : ""}</div>`;
  out += `<div class="stats">${stat("votes", tx("house.votes"), ownVotes(s, id))}${stat("realm", tx("house.ils"), ilsOf(s, id).length)}${stat("men", tx("house.men"), num(h.men))}${stat("gold", tx("house.gold"), sees ? num(h.gold) : "?", sees ? "" : tx("house.hidden"))}</div>`;
  out += `<dl class="rows"><div><dt>${tx("house.relation")}</dt><dd>${bondBar(link.score)}<span>${esc(bondText(link.score))}</span></dd></div><div><dt>${tx("houses.status")}</dt><dd>${chip(status)}</dd></div><div><dt>${tx("house.votesFor")}</dt><dd><b>${esc(voteLine(s, id))}</b></dd></div></dl>`;
  if (choices[id]?.end !== PLAYER && !h.liege) out += `<p class="soft">${link.status === "ally" ? tx("house.wantMore", { n: signed(link.score) }) : tx("house.wantVote")}</p>`;
  if (h.pledge?.to === PLAYER && h.pledge.until >= s.year) out += `<p class="notice good">${icon("votes", 18)}<span>${tx("house.pledge", { year: h.pledge.until })}</span></p>`;
  if (h.intent && (sees || s.ils[h.intent.to].owner === PLAYER || neighboursOf(s, PLAYER).includes(id))) out += `<p class="soft">${tx(h.intent.raid ? "house.intentRaid" : "house.intent", { il: land(s)[h.intent.to].name })}</p>`;
  if (h.cadet) out += `<p class="soft">${tx("house.cadet")}</p>`;
  out += `<h3 class="rule">${tx("house.talk")}</h3><div class="commands">`;
  for (const what of TALKS) {
    const q = quote(s, { type: "envoy", house: id, what });
    if (!q.ok && ["alreadyBound", "noWar", "noPact", "hasLiege", "alreadyVotes", "bestFriends"].includes(q.reason)) continue;
    out += orderButton(s, { type: "envoy", house: id, what }, { gift: "gold", peace: "calm", ally: "woo", vassal: "heir", pledge: "votes", break: "close" }[what], t(`actions.${what}`));
  }
  out += `</div><h3 class="rule">${tx("house.plot")}</h3><div class="commands">`;
  for (const what of PLOTS) {
    const il = what === "revolt" ? weakIl(s, id) : undefined;
    out += orderButton(s, { type: "plot", house: id, what, il }, { steal: "gold", discord: "scale", revolt: "raid", kill: "plot" }[what], t(`actions.${what}`));
  }
  out += `</div><button type="button" class="link" data-action="show-house" data-id="${id}" data-key="show-house">${tx("house.show")}</button></div>`;
  return out;
}
export const weakIl = (s, h) => ilsOf(s, h).sort((a, b) => a.order - b.order || a.id - b.id)[0]?.id;

/* ---- a person ---- */
const kinButton = (s, p) => `<button type="button" class="kinlink" data-action="person" data-id="${p.id}" data-key="kin-${p.id}">${face(s, p, { size: 40 })}<span>${esc(p.name)}${p.died ? ` <small>${tx("family.diedAt", { n: ageOf(s, p) })}</small>` : ""}</span></button>`;
function personState(s, p) {
  if (p.died) return t("status.dead", { year: p.died, age: ageOf(s, p) });
  if (p.at === "away" || p.at === "captive") return t(`status.${p.at}`, { house: s.houses[p.gone?.house]?.name || "" });
  if (p.at === "branch" || p.at === "gone" || p.house !== PLAYER) return t(p.at === "gone" ? "status.gone" : "status.branch");
  if (!isAdult(s, p)) return t("status.child");
  return t(p.busy === s.year ? "status.busy" : "status.ready");
}

export function personPanel(s, id) {
  const p = person(s, id),
    house = s.houses[PLAYER],
    home = p.house === PLAYER && p.at === "home" && !p.died,
    heir = heirOf(s),
    regent = house.regent === p.id;
  const role = p.died && p.crowned ? t("person.reigned", { years: Math.max(1, p.died - Math.max(p.crowned, 0)) }) : p.house !== PLAYER ? "" : t(`relations.${regent ? "regent" : heir?.id === p.id && p.id !== house.ruler ? "heir" : relationKey(s, p)}`);
  let out = head(esc(p.crowned && p.epithet ? epithetName(p) : p.name), { sub: [role, p.died ? "" : ageText(s, p)].filter(Boolean).map(esc).join(" · "), color: s.houses[p.house]?.color });
  out += `<div class="panel-body"><div class="bust">${face(s, p, { size: 128 })}<div><p class="state">${esc(personState(s, p))}</p>${skillRow(s, p, { big: true })}</div></div>`;
  if (home && isAdult(s, p) && p.id !== house.ruler) {
    const mood = p.loyal < 38 ? "loyalLow" : p.loyal < 65 ? "loyalMid" : "loyalHigh";
    out += `<div class="loyal">${icon("heart", 18)}<span>${tx("person.loyalty")}</span><b>${Math.round(p.loyal)}</b>${meter(p.loyal, 100, p.loyal < 38 ? "bad" : p.loyal < 55 ? "warn" : "good")}<small>${tx(`person.${mood}`)}</small></div>`;
  }
  out += p.traits.length ? traitList(p.traits) : `<p class="soft">${tx("person.noTraits")}</p>`;
  if (p.at === "captive" && !p.died) {
    const q = check(s, { type: "ransom", who: p.id });
    out += `<div class="commands">${command({ action: "do", data: { type: "ransom", who: p.id }, sign: "ransom", label: t("person.ransom"), note: q.ok ? esc(t("sheet.gold", { n: q.gold })) : "", off: q.ok ? "" : refusal(q), tone: "main" })}</div>`;
  }
  if (home) {
    const why = readiness(s, p),
      busy = why ? refusal({ reason: `who.${why}`, params: { who: p.name } }) : "";
    const family = [];
    if (canMarry(s, p)) family.push(command({ action: "marry", data: { id: p.id }, sign: "marry", label: t("person.marry"), tone: "main" }));
    if (p.blood && p.id !== house.ruler && house.heir !== p.id) {
      const q = check(s, { type: "heir", who: p.id });
      family.push(command({ action: "do", data: { type: "heir", who: p.id }, sign: "heir", label: t("person.heir"), note: q.ok ? tx(heir?.id === p.id ? "person.heirNext" : "person.heirOther", { n: q.prestige }) : "", off: q.ok ? "" : refusal(q) }));
    }
    if (p.blood && isAdult(s, p) && p.id !== house.ruler && p.id !== heir?.id && ilsOf(s, PLAYER).length >= GRANT_LANDS) {
      const q = check(s, { type: "grant", who: p.id });
      family.push(command({ action: "draft", data: { type: "grant", who: p.id }, sign: "houses", label: t("person.grant"), note: q.ok ? tx("person.grantNote", { n: q.ils.length, p: q.prestige }) : "", off: q.ok ? "" : refusal(q) }));
    }
    if (family.length) out += `<div class="commands">${family.join("")}</div>`;
    if (isAdult(s, p)) {
      out += `<h3 class="rule">${tx("person.assign")}</h3>${busy ? `<p class="soft">${esc(busy)}</p>` : `<div class="jobs">${["war", "build", "calm", "woo", "envoy", "plot", "teach"].map((job) => `<button type="button" class="job" data-action="job" data-job="${job}" data-who="${p.id}" data-key="job-${job}">${icon({ war: "war", build: "market", calm: "calm", woo: "woo", envoy: "envoy", plot: "plot", teach: "teach" }[job], 24)}<span>${tx(`jobs.${job}`)}</span></button>`).join("")}</div>`}`;
    }
  }
  const mate = person(s, p.spouse),
    parents = [person(s, p.mother), person(s, p.father)].filter(Boolean),
    children = Object.values(s.people).filter((k) => k.father === p.id || k.mother === p.id).sort((a, b) => a.born - b.born);
  if (mate || parents.length || children.length) {
    out += `<dl class="kin">`;
    if (mate) out += `<div><dt>${tx("person.spouse")}</dt><dd>${kinButton(s, mate)}</dd></div>`;
    if (parents.length) out += `<div><dt>${tx("person.parents")}</dt><dd>${parents.map((q) => kinButton(s, q)).join("")}</dd></div>`;
    if (children.length) out += `<div><dt>${tx("person.children")}</dt><dd>${children.map((q) => kinButton(s, q)).join("")}</dd></div>`;
    out += `</dl>`;
  }
  const woman = mate && home ? (p.sex === "f" ? p : mate) : null,
    hope = woman && !woman.died && !mate.died ? birthChance(s, woman) : 0;
  if (hope > 0.005) out += `<p class="soft">${icon("baby", 16)} ${tx("person.birth", { n: Math.max(1, Math.round(hope * 100)) })}</p>`;
  return `${out}</div>`;
}

/* ---- family strip under the map ---- */
function handOrder(s) {
  const house = s.houses[PLAYER],
    ruler = house.ruler,
    mate = person(s, ruler)?.spouse,
    heir = heirOf(s)?.id;
  const weight = (p) => (p.at === "captive" ? 5 : p.id === ruler ? 0 : p.id === mate ? 1 : p.id === heir && isAdult(s, p) ? 2 : isAdult(s, p) ? 3 : 4);
  return kin(s).filter((p) => p.at === "home" || p.at === "captive").sort((a, b) => weight(a) - weight(b) || a.born - b.born);
}
export function handCards(s, ui) {
  const house = s.houses[PLAYER],
    heir = heirOf(s)?.id;
  return handOrder(s)
    .map((p) => {
      const why = readiness(s, p),
        grown = isAdult(s, p),
        single = canMarry(s, p) && ageOf(s, p) < 45,
        best = bestSkill(s, p),
        role = house.regent === p.id ? "regent" : p.id === heir ? "heir" : relationKey(s, p);
      const marks = `${p.id === house.ruler ? `<i class="crown">${icon("heir", 14)}</i>` : p.id === heir ? `<i class="crown next">${icon("heir", 13)}</i>` : ""}${single ? `<i class="ring">${icon("marry", 14)}</i>` : ""}${p.at === "captive" ? `<i class="ring bad">${icon("lock", 14)}</i>` : ""}${grown && p.id !== house.ruler && p.loyal < 38 && p.at === "home" ? `<i class="ring bad mood">${icon("heart", 14)}</i>` : ""}`;
      return `<button type="button" class="card ${grown ? "" : "young"} ${why ? (why === "busy" ? "busy" : why) : "ready"}${ui.panel.type === "person" && ui.panel.id === p.id ? " chosen" : ""}" data-action="person" data-id="${p.id}" data-key="card-${p.id}" aria-label="${esc(`${p.name}, ${ageText(s, p)}, ${t(`relations.${role}`)}, ${personState(s, p)}`)}"><span class="card-face">${face(s, p, { size: 76 })}${marks}${grown ? `<i class="knack">${icon({ war: "war", mind: "teach", tongue: "talk", shadow: "plot" }[best], 13)}${skill(s, p, best)}</i>` : ""}<i class="card-age">${ageOf(s, p)}</i></span><span class="card-name">${esc(p.name)}</span></button>`;
    })
    .join("");
}

/* ---- boards ---- */
const boardHead = (key, extra = "") => `<header class="board-head"><h2 tabindex="-1">${icon(key, 26)}${tx(`${key}.title`)}</h2>${extra}<button type="button" class="round" data-action="close-board" data-key="close-board" aria-label="${tx("dialog.close")}">${icon("close", 22)}</button></header>`;

export function familyBoard(s) {
  const house = s.houses[PLAYER],
    heir = heirOf(s),
    used = ilsOf(s, PLAYER).length,
    max = grip(s, PLAYER);
  const known = Object.values(s.people).filter((p) => p.house === PLAYER || p.gone || Object.values(s.people).some((q) => q.house === PLAYER && (q.father === p.id || q.mother === p.id)) || [p.father, p.mother].some((id) => id && s.people[id] && (s.people[id].house === PLAYER || s.people[id].gone)));
  const ids = new Set(known.map((p) => p.id)),
    root = known.find((p) => p.blood && !p.father && !p.mother) || known[0];
  const seen = new Set();
  const node = (p) => {
    if (!p || seen.has(p.id)) return "";
    seen.add(p.id);
    const mates = Object.values(s.people).filter((q) => ids.has(q.id) && q.id !== p.id && (q.spouse === p.id || p.spouse === q.id) && !q.blood);
    mates.forEach((q) => seen.add(q.id));
    const children = Object.values(s.people).filter((q) => q.blood && (q.father === p.id || q.mother === p.id)).sort((a, b) => a.born - b.born);
    const card = (q) => `<button type="button" class="leaf${q.died ? " dead" : ""}${q.id === house.ruler ? " head" : q.crowned ? " crowned" : ""}${q.id === heir?.id ? " next" : ""}" data-action="person" data-id="${q.id}" data-key="leaf-${q.id}">${face(s, q, { size: 58 })}<b>${esc(q.crowned && q.epithet ? epithetName(q) : q.name)}</b><small>${q.died ? tx("family.diedAt", { n: q.died - q.born }) : ageOf(s, q)}${!q.died && q.at !== "home" ? ` · ${icon(q.at === "captive" ? "lock" : "next", 12)}` : ""}</small></button>`;
    return `<li><div class="couple">${card(p)}${mates.map(card).join("")}</div>${children.length ? `<ul>${children.map(node).join("")}</ul>` : ""}</li>`;
  };
  const tree = node(root),
    rows = gripRows(s, PLAYER);
  return `${boardHead("family")}<div class="board-body"><div class="family-facts"><p class="fact">${icon("family", 20)}<span>${tx("family.living", { n: kin(s).filter((p) => p.at === "home").length })}</span></p><p class="fact">${icon("heir", 20)}<span>${heir ? tx("family.heir", { who: heir.name }) : `<b class="badtext">${tx("family.noHeir")}</b>`}</span></p><p class="fact" title="${tx("family.gripHint")}">${icon("realm", 20)}<span class="${used > max ? "badtext" : ""}">${tx("family.grip", { used, max })}</span><small>${["base", "mind", "spouse", "kin", "custom"].filter((k) => rows[k]).map((k) => tx(`family.grip${k[0].toUpperCase()}${k.slice(1)}`, { n: rows[k] })).join(" · ")}. ${tx("family.gripHint")}</small></p></div><div class="tree-scroll" tabindex="0" role="group" aria-label="${tx("family.title")}"><ul class="tree">${tree}</ul></div><p class="soft">${tx("family.legend")}</p><section><h3 class="rule">${tx("family.traditions")}</h3>${s.traditions.length ? `<ul class="customs">${s.traditions.map((k) => `<li><b>${tx(`traditions.${k}.n`)}</b><span>${tx(`traditions.${k}.d`)}</span></li>`).join("")}</ul>` : `<p class="soft">${tx("family.noTraditions")}</p>`}</section></div>`;
}

/**
 * Votes of every house over the years. The own house stands out, the three
 * strongest rivals carry their colour and name, the rest stay in the background.
 * small: drawn for a phone, so the words keep their size.
 */
export function votesChart(s, { small = false } = {}) {
  const [W, H, L, R, T, B] = small ? [352, 232, 26, 92, 16, 24] : [640, 250, 34, 112, 16, 26],
    last = Math.max(10, s.history.length ? s.history[s.history.length - 1].y : 1),
    top = Math.max(NEEDED_VOTES + 5, ...s.history.map((h) => Math.max(...Object.values(h.v))));
  const x = (y) => L + ((y - 1) / (last - 1)) * (W - L - R),
    y = (v) => T + (1 - v / top) * (H - T - B);
  const lines = [...new Set(s.history.flatMap((h) => Object.keys(h.v)))].map((id) => {
    const points = s.history.filter((h) => h.v[id] !== undefined).map((h) => [x(h.y), y(h.v[id]), h.v[id]]);
    return { id, points, end: points[points.length - 1], now: s.houses[id]?.alive ? points[points.length - 1]?.[2] ?? 0 : -1 };
  });
  const named = lines.filter((l) => l.now >= 0 || l.id === PLAYER).sort((a, b) => (b.id === PLAYER) - (a.id === PLAYER) || b.now - a.now).slice(0, 4),
    isNamed = new Set(named.map((l) => l.id));
  // The names and the goal keep a line of distance; a thin lead shows where a moved name belongs.
  const goal = { goal: true, at: y(NEEDED_VOTES) },
    spots = [goal, ...named.map((l) => ({ l, at: l.end[1] }))].map((p) => ({ ...p, y: p.at })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < spots.length; i++) spots[i].y = Math.max(spots[i].y, spots[i - 1].y + 16);
  const over = spots[spots.length - 1].y - (H - B + 4);
  if (over > 0) for (let i = spots.length - 1, limit = H - B + 4; i >= 0; i--, limit -= 16) spots[i].y = Math.min(spots[i].y, limit);
  const path = (l) => l.points.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" "),
    edge = W - R;
  const line = (l) => `<polyline points="${path(l)}" class="line${l.id === PLAYER ? " mine" : isNamed.has(l.id) ? "" : " rest"}"${l.id === PLAYER || isNamed.has(l.id) ? ` stroke="${esc(s.houses[l.id]?.color || "#777")}"` : ""}/>`;
  const label = (p) => {
    const moved = Math.abs(p.y - p.at) > 3 ? `<path d="M${edge + 6} ${p.at.toFixed(1)}L${edge + 11} ${p.y.toFixed(1)}" class="lead"/>` : "";
    if (p.goal) return `${moved}<text x="${edge + 13}" y="${(p.y + 4).toFixed(1)}" class="tag goal">${tx("houses.goalLine", { n: NEEDED_VOTES })}</text>`;
    const h = s.houses[p.l.id];
    return `${moved}<circle cx="${p.l.end[0].toFixed(1)}" cy="${p.l.end[1].toFixed(1)}" r="4.5" fill="${esc(h.color)}" class="dot"/><text x="${edge + 13}" y="${(p.y + 4).toFixed(1)}" class="tag${p.l.id === PLAYER ? " mine" : ""}">${esc(h.name)} ${Math.max(0, p.l.now)}</text>`;
  };
  const order = [...lines].sort((a, b) => (a.id === PLAYER) - (b.id === PLAYER) || isNamed.has(a.id) - isNamed.has(b.id));
  return `<div class="chart-box" tabindex="0" role="group" aria-label="${tx("houses.chart")}"><svg class="chart" viewBox="0 0 ${W} ${H}" data-w="${W}" data-from="${L}" data-to="${edge}" data-last="${last}" role="img" aria-label="${tx("houses.chart")}"><path d="M${L} ${y(0).toFixed(1)}H${edge}" class="axis"/><path d="M${L} ${goal.at.toFixed(1)}H${edge}" class="need"/><text x="${L - 6}" y="${(y(0) + 4).toFixed(1)}" text-anchor="end">0</text>${[1, Math.round(last / 2), last].map((k) => `<text x="${x(k).toFixed(1)}" y="${H - 6}" text-anchor="middle">${s.free ? k : Math.min(k, LAST_YEAR)}</text>`).join("")}${order.map(line).join("")}<path d="M0 ${T}V${H - B}" class="cross" visibility="hidden"/>${spots.map(label).join("")}</svg><div class="chart-tip" role="status" hidden></div></div>`;
}

export function housesBoard(s, view = {}) {
  const { totals } = tally(s),
    rows = standings(s);
  const line = ([id]) => {
    const h = s.houses[id],
      mine = id === PLAYER,
      status = mine ? null : bondStatus(s, id),
      link = bond(s, PLAYER, id);
    return `<tr class="${mine ? "mine" : ""}"><th scope="row"><button type="button" class="housecell" data-action="${mine ? "board" : "house"}" ${mine ? 'data-board="family"' : `data-id="${id}"`} data-key="row-${id}">${crest(h, 26)}<span><b>${esc(h.name)}</b><small>${esc(person(s, h.ruler)?.name || "")}</small>${status ? `<span class="tiny">${chip(status)}</span>` : ""}</span></button></th><td class="n">${ownVotes(s, id)}</td><td class="n strong">${totals[id] || 0}</td><td>${mine ? "" : esc(voteLine(s, id))}</td><td class="wide">${mine ? "" : `${bondBar(link.score)}<small>${signed(link.score)}</small>`}</td><td class="n wide">${num(h.men)}</td><td class="wide">${status ? chip(status) : ""}</td></tr>`;
  };
  const fallen = Object.values(s.houses).filter((h) => !h.alive);
  return `${boardHead("houses")}<div class="board-body"><p class="lead">${tx("houses.need", { n: NEEDED_VOTES, all: TOTAL_VOTES })}</p><p class="soft">${tx("houses.rule")}</p>${s.history.length > 1 ? `<section><h3 class="rule">${tx("houses.chart")}</h3>${votesChart(s, view)}</section>` : ""}<div class="table-scroll" tabindex="0" role="group" aria-label="${tx("houses.title")}"><table class="ledger"><thead><tr><th scope="col">${tx("houses.house")}</th><th scope="col" class="n">${tx("houses.votes")}</th><th scope="col" class="n">${tx("houses.total")}</th><th scope="col">${tx("houses.for")}</th><th scope="col" class="wide">${tx("houses.relation")}</th><th scope="col" class="n wide">${tx("houses.men")}</th><th scope="col" class="wide">${tx("houses.status")}</th></tr></thead><tbody>${rows.map(line).join("")}</tbody></table></div>${fallen.length ? `<h3 class="rule">${tx("houses.fallen")}</h3><ul class="fallen">${fallen.map((h) => `<li>${crest(h, 22)}<b>${esc(h.name)}</b><small>${tx("house.fell", { year: h.fell || "?" })}</small></li>`).join("")}</ul>` : ""}</div>`;
}

export function realmBoard(s, ui) {
  const mine = ilsOf(s, PLAYER),
    book = ledger(s, PLAYER),
    places = land(s),
    house = s.houses[PLAYER];
  const sorted = [...mine].sort((a, b) => (ui.sortName ? places[a.id].name.localeCompare(places[b.id].name, "tr") : a.order - b.order || a.id - b.id));
  const line = (key, value) => (Math.round(value) ? `<div><dt>${tx(`realm.${key}`)}</dt><dd class="${value < 0 ? "badtext" : ""}">${signed(value)}</dd></div>` : "");
  const hire = check(s, { type: "hire" });
  const loose = new Set(looseIls(s, PLAYER).map((il) => il.id)),
    max = grip(s, PLAYER);
  return `${boardHead("realm")}<div class="board-body split"><section><h3 class="rule">${tx("realm.ledger")}</h3><dl class="book">${["land", "trade", "tribute", "army", "crowd", "habit"].map((k) => line(k, book[k])).join("")}<div class="sum"><dt>${tx("realm.total")}</dt><dd>${signed(book.total)}</dd></div></dl><p>${icon("men", 18)} ${tx("realm.men", { men: num(house.men), cap: num(menCap(s, PLAYER)), n: signed(menGrowth(s, PLAYER)) })}</p><div class="commands">${command({ action: "draft", data: { type: "hire" }, sign: "hire", label: t("realm.hire"), note: hire.ok ? esc(`+${num(hire.men)} · ${t("sheet.gold", { n: hire.gold })}`) : "", off: hire.ok ? "" : refusal(hire) })}</div></section><section><h3 class="rule">${tx("realm.ils")}<button type="button" class="link" data-action="sort" data-key="sort" aria-pressed="${ui.sortName ? "false" : "true"}">${icon("sort", 15)}${tx("realm.sort")}</button></h3><p class="${loose.size ? "notice" : "soft"}">${icon("order", 18)}<span>${loose.size ? tx("realm.loose", { max, n: loose.size }) : tx("family.grip", { used: mine.length, max })}</span></p><ul class="illist">${sorted
    .map((il) => {
      const spot = places[il.id];
      return `<li${loose.has(il.id) ? ' class="loose"' : ""}><button type="button" data-action="il" data-id="${il.id}" data-key="ilrow-${il.id}"><span class="il-name">${spot.special ? icon(spot.special, 18) : ""}<b>${esc(spot.name)}</b><small>${tx(loose.has(il.id) ? "realm.looseTag" : `terrains.${spot.terrain}`)}</small></span><span class="il-order">${meter(il.order, 100, orderTone(il.order), VOTE_ORDER)}<b>${Math.round(il.order)}</b></span><span class="il-works">${["market", "yard", "fort"].map((k) => `<i class="${il[k] ? "" : "none"}">${icon(k, 16)}${il[k]}</i>`).join("")}</span><span class="il-vote ${votesOf(s, il) ? "" : "none"}">${icon("votes", 16)}${votesOf(s, il)}</span></button></li>`;
    })
    .join("")}</ul></section></div>`;
}

/** Chapters of the saga: one for each head of the house. */
function chapters(s) {
  const out = [];
  for (const row of s.saga) {
    if (["founded", "crowned", "usurped"].includes(row.key)) {
      const ruler = Object.values(s.people).find((p) => p.name === row.params.who && p.crowned !== undefined && (row.key === "founded" ? p.crowned < 1 : p.crowned === row.year));
      out.push({ who: ruler || null, name: row.params.who, from: row.year, to: null, rows: [row] });
      if (out.length > 1) out[out.length - 2].to = row.year;
    } else if (out.length) out[out.length - 1].rows.push(row);
  }
  return out;
}
export function sagaBoard(s) {
  const parts = chapters(s);
  return `${boardHead("saga", `<span class="board-tools"><button type="button" class="link" data-action="copy-saga" data-key="copy-saga">${tx("saga.copy")}</button><button type="button" class="link" data-action="save-saga" data-key="save-saga">${tx("saga.save")}</button></span>`)}<div class="board-body saga">${parts
    .map((c) => `<section class="chapter"><header>${c.who ? face(s, c.who, { size: 74 }) : ""}<div><h3>${esc(c.who ? (c.who.epithet ? epithetName(c.who) : c.who.name) : c.name)}</h3><p>${tx("saga.years", { a: c.from, b: c.to || yearNow(s) })}</p></div></header><ol>${c.rows.map((r) => `<li><span class="when">${r.year}</span><span>${esc(sagaText(r))}</span></li>`).join("")}</ol></section>`)
    .join("")}</div>`;
}
/** The same saga as plain text, for keeping. */
export function sagaPlain(s) {
  const lines = [`${s.houses[PLAYER].name} — HANEDANIAN`, ""];
  for (const c of chapters(s)) {
    lines.push((c.who?.epithet ? epithetName(c.who) : c.name).toLocaleUpperCase("tr"), t("saga.years", { a: c.from, b: c.to || yearNow(s) }), "");
    for (const r of c.rows) lines.push(`${r.year}. ${sagaText(r)}`);
    lines.push("");
  }
  return lines.join("\n");
}
