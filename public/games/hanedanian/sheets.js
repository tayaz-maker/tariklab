// Everything that opens as a window: order papers, matches, decisions,
// battles, the end, the menu and the new-house form. Markup only.
import { t, num, signed, list, dateText } from "./i18n.js";
import { icon } from "./icons.js";
import { BUILDINGS, FOUNDERS, DIFFICULTY, WAR_WEARY, RAID_SURPRISE, MARKET_GOLD, YARD_MEN, FORT_GARRISON } from "./rules.js";
import { PLAYER, NEEDED_VOTES, land, person, ageOf, isAdult, householdOf, skill, bestSkill, ilsOf, freshMen, tally, placeOf, grip } from "./state.js";
import { check, free, matchesFor, heirOf, optionsOf } from "./engine.js";
import { refusal, eventTexts, optionLabel, outcomeText, effects, SKILL_ICON, epithetName } from "./describe.js";
import { esc, tx, pct, face, crest, meter, orderTone, potRow, traitChips, ageText, chips } from "./ui.js";
import { sceneSVG } from "./scenes.js";
import { portraitSVG } from "./portrait.js";
import { TAMGA_KEYS, HOUSE_COLORS, tamgaSVG, crestSVG } from "./tamga.js";
import { SKILL_FOR, weakIl, votesChart } from "./panels.js";

const SHARES = [0.25, 0.5, 0.75, 1];

/* ---- order paper ---- */
/** Everyone who could do it, best first. */
function team(s, draft) {
  const key = SKILL_FOR[draft.type];
  return free(s).sort((a, b) => (key ? skill(s, b, key) - skill(s, a, key) : skill(s, b, bestSkill(s, b)) - skill(s, a, bestSkill(s, a))) || a.born - b.born);
}
/** Fills what the player has not chosen yet with the sensible choice. */
function complete(s, draft) {
  const d = { ...draft },
    people = team(s, d);
  if (!["hire", "call", "grant"].includes(d.type) && !people.some((p) => p.id === d.who)) d.who = people[0]?.id;
  if (d.type === "war") {
    d.raid = !!d.raid;
    if (!SHARES.includes(d.share)) {
      // The smallest host that is still likely to win.
      const tries = SHARES.map((share) => ({ share, c: check(s, { type: "war", who: d.who, to: d.to, share, raid: d.raid }) })).filter((q) => q.c.ok);
      d.share = (tries.find((q) => q.c.plan.chance >= 0.85) || tries.sort((a, b) => b.c.plan.chance - a.c.plan.chance)[0])?.share || 1;
    }
  }
  if (d.type === "teach") {
    const pupils = householdOf(s).filter((p) => !isAdult(s, p) && ageOf(s, p) >= 5);
    if (!pupils.some((p) => p.id === d.child)) d.child = pupils.sort((a, b) => (check(s, { ...d, child: b.id }).ok ? 1 : 0) - (check(s, { ...d, child: a.id }).ok ? 1 : 0) || a.born - b.born)[0]?.id;
  }
  if (d.type === "build" && !d.what) d.what = ["market", "yard", "fort"].find((k) => s.ils[d.il][k] < BUILDINGS[k].max) || "market";
  if (d.type === "plot" && d.what === "revolt" && (d.il === undefined || s.ils[d.il]?.owner !== d.house)) d.il = weakIl(s, d.house);
  return d;
}
export const actionOf = (d) => Object.fromEntries(Object.entries(d).filter(([k, v]) => v !== undefined && ["type", "who", "to", "il", "house", "what", "child", "share", "raid"].includes(k)));

/** The line under each side of the odds: soldiers first, then what makes them count for more or less. */
const shift = (v) => (Math.abs(v) < 0.005 ? "" : `${v < 0 ? "−" : "+"}${pct(Math.abs(v))}`);
const force = (rows) => rows.filter(([, n]) => n).map(([key, n]) => tx(`sheet.force.${key}`, { n })).join(" · ");
const ourForce = (p) => force([["men", num(p.men)], ["levy", p.levy && num(p.levy)], ["command", shift(p.command)]]);
const theirForce = (p) => force([["guard", num(p.guard)], ["pool", p.pool && num(p.pool)], ["help", p.help && num(p.help)], ["ground", shift(p.ground)], ["surprise", p.raid && shift(RAID_SURPRISE - 1)]]);

const pick = (name, value, on, body, label = "") => `<button type="button" class="pick${on ? " on" : ""}" data-action="set" data-name="${name}" data-value="${esc(value)}" data-key="set-${name}-${esc(value)}" aria-pressed="${on}"${label ? ` aria-label="${esc(label)}"` : ""}>${body}</button>`;

function whoRow(s, d) {
  const key = SKILL_FOR[d.type];
  return `<fieldset class="who"><legend>${tx("sheet.who")}</legend><div class="who-row">${team(s, d)
    .map((p) => {
      const q = check(s, actionOf({ ...d, who: p.id })),
        best = key || bestSkill(s, p),
        odds = q.plan ? q.plan.chance : q.chance;
      return pick("who", p.id, d.who === p.id, `${face(s, p, { size: 60 })}<b>${esc(p.name)}</b><small>${icon(SKILL_ICON[best], 14)}${skill(s, p, best)}${odds !== undefined ? ` · ${esc(pct(odds))}` : ""}</small>`);
    })
    .join("")}</div></fieldset>`;
}
const oddsDial = (chance) => {
  const tone = chance >= 0.7 ? "good" : chance >= 0.45 ? "warn" : "bad";
  return `<div class="odds ${tone}"><b>${esc(pct(chance))}</b><span>${tx("sheet.chance")}</span>${meter(chance, 1, tone)}</div>`;
};
const costs = (q) => {
  const rows = [q.gold > 0 ? `${icon("gold", 18)}${tx("sheet.gold", { n: q.gold })}` : "", q.prestige > 0 ? `${icon("prestige", 18)}${tx("sheet.prestige", { n: q.prestige })}` : ""].filter(Boolean);
  return `<p class="costs"><span>${tx("sheet.cost")}</span>${rows.length ? rows.map((r) => `<b>${r}</b>`).join("") : `<b>${tx("sheet.free")}</b>`}</p>`;
};

export function orderSheet(s, draft) {
  const d = complete(s, draft),
    q = check(s, actionOf(d)),
    places = land(s),
    other = d.house ? s.houses[d.house] : null;
  let title = "",
    body = "",
    go = "",
    tone = "main";
  if (d.type === "war") {
    const spot = places[d.to],
      il = s.ils[d.to],
      foe = il.owner ? s.houses[il.owner] : null,
      men = freshMen(s);
    title = t("sheet.war", { il: spot.name });
    go = t(d.raid ? "sheet.goRaid" : "sheet.go");
    body += whoRow(s, d);
    body += `<div class="twin"><fieldset><legend>${tx("sheet.army")}</legend><div class="picks four">${SHARES.map((share, i) => pick("share", share, d.share === share, `<b>${num(men * share)}</b><small>${tx(`sheet.share${i + 1}`)}</small>`)).join("")}</div></fieldset><fieldset><legend>${tx("sheet.how")}</legend><div class="picks two">${pick("raid", "", !d.raid, `<b>${icon("war", 17)}${tx("sheet.take")}</b><small>${tx("sheet.takeHint")}</small>`)}${pick("raid", "1", d.raid, `<b>${icon("raid", 17)}${tx("sheet.raid")}</b><small>${tx("sheet.raidHint")}</small>`)}</div></fieldset></div>`;
    if (q.ok) {
      const p = q.plan,
        big = Math.max(p.attack, p.defence);
      body += `<div class="forecast">${oddsDial(p.chance)}<div class="forces"><div><span>${tx("sheet.ours")}</span>${meter(p.attack, big, "mine")}<b>${num(p.attack)}</b><p class="soft">${ourForce(p)}</p></div><div><span>${foe ? esc(foe.name) : tx("sheet.theirs")}</span>${meter(p.defence, big, "foe")}<b>${num(p.defence)}</b><p class="soft">${theirForce(p)}</p></div></div></div>`;
      body += `<ul class="points"><li>${tx("sheet.winLine", { n: num(p.lossWin) })}</li><li>${tx("sheet.loseLine", { n: num(p.lossLose) })}</li><li>${tx("sheet.danger", { n: num(Math.max(1, p.danger * 100)) })}</li><li>${tx("sheet.weary", { n: signed(-(d.raid ? WAR_WEARY.raid : WAR_WEARY.take)) })} ${tx("sheet.exposed")}</li>${!d.raid && !placeOf(s, il).votes && ilsOf(s, PLAYER).length >= grip(s, PLAYER) ? `<li class="warn">${tx("sheet.beyond", { n: grip(s, PLAYER) })}</li>` : ""}</ul>`;
    }
  } else if (d.type === "woo") {
    title = t("sheet.woo", { il: places[d.il].name });
    go = t("sheet.goWoo");
    body += `<p>${tx("sheet.wooText")}</p>${whoRow(s, d)}${q.ok ? oddsDial(q.chance) : ""}`;
  } else if (d.type === "build") {
    title = t("sheet.build", { il: places[d.il].name, what: t(`buildings.${d.what}.n`) });
    go = t("sheet.goBuild");
    const il = s.ils[d.il];
    body += `<fieldset><legend>${tx("sheet.chooseWhat")}</legend><div class="picks">${["market", "yard", "fort"].map((k) => pick("what", k, d.what === k, `<b>${icon(k, 18)}${tx(`buildings.${k}.n`)}</b><small>${il[k]} → ${Math.min(3, il[k] + 1)} · +${{ market: MARKET_GOLD, yard: YARD_MEN, fort: FORT_GARRISON }[k]}</small>`)).join("")}</div></fieldset><p class="soft">${tx(`buildings.${d.what}.d`)}</p>${whoRow(s, d)}`;
  } else if (d.type === "calm") {
    const il = s.ils[d.il];
    title = t("sheet.calm", { il: places[d.il].name });
    go = t("sheet.goCalm");
    body += `${whoRow(s, d)}<p class="big">${tx("sheet.calmText", { a: Math.round(il.order), b: Math.min(100, Math.round(il.order + (q.order || 0))) })}</p>${meter(Math.min(100, il.order + (q.order || 0)), 100, orderTone(il.order + (q.order || 0)))}`;
  } else if (d.type === "envoy") {
    title = t(`sheet.${d.what}`, { house: other.name });
    go = t(d.what === "gift" ? "sheet.goGift" : d.what === "break" ? "sheet.goBreak" : "sheet.goTalk");
    if (d.what === "break") tone = "danger";
    body += `<p>${tx(`sheet.${d.what}Text`, { n: q.score || 0 })}</p>${whoRow(s, d)}${q.ok && q.chance !== undefined ? oddsDial(q.chance) : ""}`;
  } else if (d.type === "plot") {
    title = t(`sheet.${d.what}`, { house: other.name, other: s.houses[q.friend]?.name || "", il: d.il !== undefined ? places[d.il].name : "" });
    go = t("sheet.goPlot");
    tone = "dark";
    body += `<p>${tx(`sheet.${d.what}Text`)}</p>`;
    if (d.what === "revolt") body += `<fieldset><legend>${tx("sheet.revoltWhere")}</legend><div class="picks wrap">${ilsOf(s, d.house).sort((a, b) => a.order - b.order || a.id - b.id).slice(0, 6).map((il) => pick("il", il.id, d.il === il.id, `<b>${esc(places[il.id].name)}</b><small>${icon("order", 14)}${Math.round(il.order)}</small>`)).join("")}</div></fieldset>`;
    body += `${whoRow(s, d)}${q.ok ? oddsDial(q.chance) : ""}<p class="soft">${tx("sheet.plotRisk")}</p>`;
  } else if (d.type === "teach") {
    const child = person(s, d.child);
    title = t("sheet.teach", { child: child?.name || "" });
    go = t("sheet.goTeach");
    const pupils = householdOf(s).filter((p) => !isAdult(s, p) && ageOf(s, p) >= 5).sort((a, b) => a.born - b.born);
    body += `<fieldset class="who"><legend>${tx("sheet.chooseChild")}</legend><div class="who-row">${pupils.map((p) => pick("child", p.id, d.child === p.id, `${face(s, p, { size: 60 })}<b>${esc(p.name)}</b><small>${esc(ageText(s, p))}</small>`)).join("")}</div></fieldset>${whoRow(s, d)}${q.ok ? `<p class="big">${tx("sheet.teachText", { skill: t(`skills.${q.skill}`) })}</p>` : ""}`;
  } else if (d.type === "grant") {
    const p = person(s, d.who);
    title = t("sheet.grant", { who: p?.name || "" });
    go = t("sheet.goGrant");
    body += `<div class="gift">${p ? face(s, p, { size: 84 }) : ""}<p>${tx("sheet.grantText", { who: p?.name || "" })}</p></div>`;
    if (q.ok) body += `<fieldset><legend>${tx("sheet.grantLands")}</legend><ul class="lands">${q.ils.map((n) => `<li>${places[n].special ? icon(places[n].special, 17) : ""}<b>${esc(places[n].name)}</b><small>${icon("votes", 14)}${placeOf(s, s.ils[n]).votes || 1}</small></li>`).join("")}</ul></fieldset><p class="soft">${tx("sheet.grantRisk")}</p>`;
  } else if (d.type === "hire") {
    title = t("sheet.hire");
    go = t("sheet.goHire");
    body += `<p>${tx("sheet.hireText", { n: num(q.men || 0) })}</p>`;
  } else if (d.type === "call") {
    const ruler = person(s, s.houses[PLAYER].ruler);
    title = t("sheet.call");
    go = t("sheet.goCall");
    body += `<p>${tx("sheet.callText", { n: q.years || 3, who: ruler?.name || "" })}</p><p class="big">${icon("votes", 24)} ${tally(s).totals[PLAYER] ?? 0} / ${NEEDED_VOTES}</p>`;
  }
  if (q.ok) body += costs(q);
  return {
    title,
    body: `<div class="paper">${body}${q.ok ? "" : `<p class="notice bad">${icon("danger", 18)}<span>${esc(refusal(q))}</span></p>`}</div><footer class="dialog-foot"><button type="button" data-action="cancel-draft" data-key="cancel-draft">${tx("map.cancel")}</button><button type="button" class="primary ${tone}" data-action="confirm" data-key="confirm"${q.ok ? "" : " disabled"}>${esc(go)}</button></footer>`,
    draft: d,
  };
}

/* ---- matches ---- */
export function marriageSheet(s, id) {
  const p = person(s, id),
    list_ = matchesFor(s, p),
    stays = id === s.houses[PLAYER].ruler || heirOf(s)?.id === id;
  const rows = list_
    .map((m) => {
      const house = m.house ? s.houses[m.house] : null,
        come = check(s, { type: "marry", who: id, match: m.key, leave: false }),
        go = house && !stays ? check(s, { type: "marry", who: id, match: m.key, leave: true }) : null;
      const ghost = { id: `m${m.key}`, sex: m.sex, genes: m.genes, traits: m.traits };
      const best = Object.keys(m.pot).reduce((a, b) => (m.pot[b] > m.pot[a] ? b : a));
      return `<li class="match">${portraitSVG(ghost, { age: m.age, rank: "kin", fine: best, color: house?.color || "#8a6a45", size: 74, uid: `mt${m.key}` })}<div class="match-main"><p><b>${esc(m.name)}</b> <span class="soft">${tx("person.age", { n: m.age })} · ${house ? tx("sheet.ofHouse", { house: house.name }) : tx("sheet.local")}</span></p>${potRow(m.pot)}<p class="traitline">${traitChips(m.traits)}</p>${house ? `<p class="soft">${tx("sheet.dowry", { n: m.gold })} · ${tx("sheet.tie")}</p>` : ""}</div><div class="match-do">${`<button type="button" class="primary" data-action="wed" data-match="${esc(m.key)}" data-key="wed-${esc(m.key)}"${come.ok ? "" : " disabled"}>${tx("sheet.comes")}<small>${come.ok ? tx("sheet.gold", { n: come.gold }) : esc(refusal(come))}</small></button>`}${go ? `<button type="button" data-action="wed" data-match="${esc(m.key)}" data-leave="1" data-key="wedgo-${esc(m.key)}"${go.ok ? "" : " disabled"} title="${tx("sheet.tieAway")}">${tx("sheet.goes", { who: p.name })}<small>+${num(-go.gold)} · ${tx("fx.score", { house: house.name, n: signed(38) })}</small></button>` : ""}</div></li>`;
    })
    .join("");
  return { title: t("sheet.marry", { who: p.name }), body: `<p class="soft">${tx("sheet.marryText")}</p>${rows ? `<ul class="matches">${rows}</ul>` : `<p>${tx("sheet.none")}</p>`}` };
}

/* ---- decisions ---- */
const SOLO = { kiskanclik: ["a", "b"], kuma_dedikodusu: ["a", "b"], taht: ["a", "b"] };
const NO_FACE = new Set(["kayip_kardes", "yetim", "ulufe"]);
function sceneFor(s, id, ctx, won = null) {
  const roles = SOLO[id] || (NO_FACE.has(id) ? [] : ["a"]);
  const people = roles.map((r) => person(s, ctx[r])).filter(Boolean).map((p) => face(s, p, { size: 160, plain: true }));
  return sceneSVG(id, { h: s.houses[ctx.h], g: s.houses[ctx.g], me: s.houses[PLAYER], people, won });
}
export function eventSheet(s) {
  const e = s.pending[0],
    { title, text } = eventTexts(s, e),
    rows = optionsOf(s, e);
  const option = (o) => {
    const { label, note } = optionLabel(s, e, o);
    let what = "";
    if (o.roll) what = `<span class="maybe"><em>${esc(pct(o.roll.p))}</em>${chips(effects(s, o.roll.good, e.ctx))}</span><span class="maybe"><em>${esc(pct(1 - o.roll.p))}</em>${chips(effects(s, o.roll.bad, e.ctx))}</span>`;
    else if (!["tore", "merak"].includes(e.id)) what = chips(effects(s, o.fx, e.ctx));
    const lack = o.ok ? "" : `<small class="off">${esc(refusal({ reason: o.lack.key, params: { need: o.lack.need } }))}</small>`;
    return `<li><button type="button" class="option" data-action="choose" data-option="${esc(o.id)}" data-key="choose-${esc(o.id)}"${o.ok ? "" : " disabled"}><b>${esc(label)}</b>${note ? `<small>${esc(note)}</small>` : ""}${what}${lack}</button></li>`;
  };
  return {
    title,
    kind: "event",
    body: `${sceneFor(s, e.id, e.ctx)}<div class="story"><p>${esc(text)}</p><ul class="options">${rows.map(option).join("")}</ul></div><footer class="dialog-foot"><button type="button" data-action="peek" data-key="peek">${icon("realm", 18)}${tx("dialog.peek")}</button>${s.pending.length > 1 ? `<span class="soft">${tx("dialog.more", { n: s.pending.length - 1 })}</span>` : ""}</footer>`,
  };
}
export function resultSheet(s, r) {
  return {
    title: r.title,
    kind: `event result ${r.result}`,
    body: `${sceneFor(s, r.id, r.ctx)}<div class="story"><p class="outcome">${esc(outcomeText(s, r))}</p>${chips(effects(s, r.fx, r.ctx))}</div><footer class="dialog-foot"><button type="button" class="primary" data-action="next" data-key="next">${tx("dialog.next")}</button></footer>`,
  };
}

/* ---- battle card ---- */
export function battleSheet(s, r) {
  const mine = r.by === PLAYER,
    good = mine === r.won,
    il = land(s)[r.to].name,
    foe = mine ? (r.owner ? s.houses[r.owner] : null) : s.houses[r.by],
    leader = person(s, mine ? r.who : r.marshal),
    rival = person(s, mine ? r.marshal : r.who);
  const title = r.raid ? (mine ? (r.won ? "raided" : "lost") : r.won ? "robbed" : "held") : mine ? (r.won ? "won" : "lost") : r.won ? "fell" : "held";
  const line = r.raid ? (mine ? (r.won ? t("battle.loot", { n: r.gold }) : t("battle.missed", { il })) : r.won ? t("battle.stolen", { il }) : t("battle.kept", { il })) : t(`battle.${mine ? (r.won ? "gained" : "missed") : r.won ? "gone" : "kept"}`, { il });
  const fate = mine ? r.fate : r.marshalFate;
  const side = (house, name, men, lost, who) => `<div class="side"><div class="side-head">${house ? crest(house, 34) : `<span class="panel-sign">${icon("otag", 26)}</span>`}<b>${esc(name)}</b></div>${who ? `<div class="side-face">${face(s, who, { size: 70 })}<span>${esc(who.name)}</span></div>` : ""}<dl><div><dt>${tx("battle.men")}</dt><dd>${num(men)}</dd></div><div><dt>${tx("battle.losses")}</dt><dd class="badtext">${num(lost)}</dd></div></dl></div>`;
  const own = s.houses[PLAYER],
    foeName = foe ? foe.name : t("il.free");
  return {
    title: `${t(`battle.${title}`)}: ${il}`,
    kind: `battle ${good ? "good" : "bad"}`,
    body: `${sceneSVG("battle", { me: own, h: foe || { color: "#8a6a45", tamga: "yildiz" }, won: good })}<div class="versus">${mine ? side(own, own.name, r.men + r.levy, r.lost, leader) : side(own, own.name, r.foe, r.foeLost, leader)}<span class="versus-sign">${icon(r.raid ? "raid" : "war", 34)}</span>${mine ? side(foe, foeName, r.foe, r.foeLost, rival) : side(foe, foeName, r.men + r.levy, r.lost, rival)}</div><p class="outcome">${esc(line)}${fate && leader ? ` ${tx(`battle.${fate}`, { who: leader.name })}` : ""}</p><p class="soft center">${tx("battle.odds", { n: Math.round(r.chance * 100) })}</p><footer class="dialog-foot"><button type="button" class="primary" data-action="next" data-key="next">${tx("battle.ok")}</button></footer>`,
  };
}

/* ---- the end ---- */
/** Everybody who led the house, in order, with the years of each. */
export function reignsOf(s) {
  const all = Object.values(s.people).filter((p) => p.crowned !== undefined && (p.house === PLAYER || p.at === "gone")).sort((a, b) => a.crowned - b.crowned);
  return all.map((p, i) => ({ p, from: Math.max(1, p.crowned), to: Math.min(p.died || Infinity, all[i + 1]?.crowned ?? Infinity, s.result?.year ?? s.year) }));
}
/** How the story ended, in words: for the last window and for the pictures. */
export function endWords(s) {
  const r = s.result,
    win = r.type === "win",
    own = s.houses[PLAYER],
    ruler = person(s, own.ruler) || Object.values(s.people).filter((p) => p.house === PLAYER && p.crowned !== undefined).sort((a, b) => b.crowned - a.crowned)[0],
    key = r.how[0].toUpperCase() + r.how.slice(1);
  return { win, ruler, title: t(`finish.${win ? "win" : "loss"}${key}`), line: t(`finish.${win ? "d" : "l"}${key}`, { who: ruler?.name || "", house: own.name, other: r.house ? s.houses[r.house].name : "" }) };
}
export function endSheet(s, view = {}) {
  const r = s.result,
    { win, ruler, title, line } = endWords(s),
    own = s.houses[PLAYER];
  const fact = (sign, label, value) => `<div class="stat">${icon(sign, 18)}<span class="stat-label">${label}</span><b>${value}</b></div>`;
  return {
    title,
    kind: `finale ${win ? "good" : "bad"}`,
    body: `${sceneSVG(win ? "win" : "loss", { me: own, h: r.house ? s.houses[r.house] : null, people: ruler ? [face(s, ruler, { size: 160, plain: true })] : [] })}<div class="story"><p class="outcome">${esc(line)}</p><div class="stats six">${fact("votes", tx("finish.votes"), r.votes)}${fact("year", tx("finish.year"), r.year)}${fact("heir", tx("finish.rulers"), s.stats.rulers)}${fact("baby", tx("finish.births"), s.stats.births)}${fact("realm", tx("finish.taken"), s.stats.taken)}${fact("envoy", tx("finish.orders"), s.stats.orders)}</div><button type="button" class="command" data-action="share" data-key="share">${icon("share", 24)}<span class="command-text"><b>${tx("share.open")}</b><small>${tx("share.openHint")}</small></span></button><h3 class="rule">${tx("family.rulers")}</h3><ul class="rulers">${reignsOf(s).map(({ p, from, to }) => `<li>${face(s, p, { size: 58 })}<b>${esc(p.epithet ? epithetName(p) : p.name)}</b><small>${from}–${to}</small></li>`).join("")}</ul>${s.history.length > 2 ? `<h3 class="rule">${tx("houses.chart")}</h3>${votesChart(s, view)}` : ""}</div><footer class="dialog-foot wrap"><button type="button" data-action="board" data-board="saga" data-key="end-saga">${icon("saga", 18)}${tx("finish.read")}</button><button type="button" data-action="peek" data-key="end-map">${icon("realm", 18)}${tx("finish.map")}</button>${win ? `<button type="button" data-action="do" data-type="stay" data-key="stay">${tx("finish.stay")}</button>` : ""}<button type="button" class="primary" data-action="new" data-key="end-new">${tx("finish.again")}</button></footer>`,
  };
}

/**
 * The window of the pictures. picture: { url, w, h } or { progress } or { failed }; none: this save has no map of
 * the years; from: the first year on record; canSend: the device has a share menu that takes this file.
 */
export function shareSheet({ kind, picture = null, none = false, from = 1, canSend = false, touch = false }) {
  const ready = !!picture?.url,
    tab = (key, sign) => `<button type="button" class="tabline" data-action="share-kind" data-kind="${key}" data-key="kind-${key}" aria-pressed="${key === kind}">${icon(sign, 20)}<span>${tx(`share.${key}`)}</span></button>`;
  const inside = none
    ? `<p>${tx("share.none")}</p>`
    : ready
      ? `<img src="${esc(picture.url)}" alt="${tx(`share.${kind}Alt`)}" width="${picture.w}" height="${picture.h}"/>`
      : picture?.failed
        ? `<p role="alert">${tx("share.failed")}</p><button type="button" class="small" data-action="share-again" data-key="share-again">${tx("share.again")}</button>`
        : `<p role="status">${tx("share.making")}</p><progress id="share-progress" max="1" value="${picture?.progress || 0}" aria-label="${tx("share.making")}"></progress>`;
  // The hint keeps its place while the picture is drawn, so the window does not jump.
  const late = kind === "film" && !none && from > 1 ? `<p class="soft">${tx("share.late", { year: from })}</p>` : "",
    hold = touch && !none ? `<p class="soft${ready ? "" : " later"}">${tx("share.hold")}</p>` : "";
  // The likelier button is the strong one: the share menu on a phone, the file at a desk.
  const first = canSend && touch ? "send" : "save",
    button = (name, action, sign) => `<button type="button"${name === first ? ' class="primary"' : ""} data-action="share-${action}" data-key="share-${action}"${ready ? "" : " disabled"}>${icon(sign, 18)}${tx(`share.${name}`)}</button>`,
    save = button("save", "save", "down"),
    send = canSend ? button("send", "send", "share") : "";
  return {
    title: t("share.title"),
    kind: "sharing",
    body: `<div class="kindrow">${tab("card", "saga")}${tab("film", "realm")}</div><figure class="picture">${inside}</figure>${late}${hold}<footer class="dialog-foot">${first === "send" ? save + send : send + save}</footer>`,
  };
}

/* ---- first words, help ---- */
export function introSheet(step, s) {
  const own = s?.houses[PLAYER];
  const scenes = ["otag_bekcisi", "tore", "loss"];
  return {
    title: t(`intro.t${step}`),
    kind: "event intro",
    body: `${sceneSVG(scenes[step - 1], { me: own, h: own })}<div class="story"><p>${tx(`intro.d${step}`)}</p></div><footer class="dialog-foot"><span class="steps" aria-label="${step}/3">${[1, 2, 3].map((i) => `<i class="${i === step ? "on" : ""}"></i>`).join("")}</span>${step < 3 ? `<button type="button" data-action="intro-skip" data-key="intro-skip">${tx("intro.skip")}</button>` : ""}<button type="button" class="primary" data-action="intro-next" data-key="intro-next">${tx(step < 3 ? "intro.next" : "intro.go")}</button></footer>`,
  };
}
export const helpSheet = () => ({ title: t("help.title"), body: `<dl class="help">${list("help.rows").map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl><footer class="dialog-foot"><button type="button" class="primary" data-action="resume" data-key="resume">${tx("menu.resume")}</button></footer>` });

/* ---- menu and saves ---- */
export function menuSheet({ playing, offline }) {
  const item = (action, sign, label, extra = "") => `<button type="button" class="command" data-action="${action}" data-key="${action}"${extra}>${icon(sign, 22)}<span class="command-text"><b>${label}</b></span></button>`;
  return {
    title: t("menu.title"),
    body: `<div class="commands">${playing ? item("resume", "next", tx("menu.resume")) + item("manual-save", "check", tx("menu.save")) : ""}${item("load", "saga", tx("menu.load"))}${playing ? item("export", "envoy", tx("menu.export")) : ""}${item("import", "plus", tx("menu.import"))}${item("help", "help", tx("menu.help"))}${item("new", "otag", tx("menu.fresh"))}</div><p class="soft">${tx("menu.autoNote")}</p>${offline ? `<p class="soft">${icon("check", 16)} ${tx("menu.offline")}</p>` : ""}<a class="link home" href="/" target="_top">${tx("menu.home")}</a>`,
  };
}
export function savesSheet(slots) {
  if (!slots) return { title: t("menu.load"), body: `<p class="soft">${tx("menu.reading")}</p>` };
  const names = { auto: "slotAuto", previous: "slotPrevious", manual: "slotManual", journal: "slotJournal" };
  return {
    title: t("menu.load"),
    body: `<ul class="slots">${["auto", "manual", "previous", "journal"]
      .filter((k) => k !== "journal" || slots.journal)
      .map((k) => {
        const it = slots[k];
        return `<li><span><b>${tx(`menu.${names[k]}`)}</b><small>${!it ? tx("menu.empty") : it.valid ? `${esc(it.house || "")} · ${tx("menu.at", { year: it.year, date: dateText(it.savedAt) })}` : tx("menu.broken")}</small></span><button type="button" data-load="${k === "journal" ? "auto" : k}" data-key="load-${k}"${it?.valid ? "" : " disabled"}>${tx("menu.open")}</button></li>`;
      })
      .join("")}</ul>`,
  };
}
export const exportSheet = (raw) => ({ title: t("menu.export"), body: `<p>${tx("menu.exportHint")}</p><textarea id="export-text" readonly rows="7" aria-label="${tx("menu.export")}">${esc(raw)}</textarea><footer class="dialog-foot"><button type="button" data-action="copy-save" data-key="copy-save">${tx("menu.copy")}</button><button type="button" class="primary" data-action="download-save" data-key="download-save">${tx("menu.download")}</button></footer>` });
export const importSheet = () => ({ title: t("menu.import"), body: `<form id="import-form"><p>${tx("menu.importHint")}</p><textarea id="import-text" rows="7" aria-label="${tx("menu.import")}" spellcheck="false"></textarea><label class="filepick"><input type="file" id="import-file" accept=".json,application/json,text/plain"/><span>${tx("menu.file")}</span></label><footer class="dialog-foot"><button type="submit" class="primary" data-key="import-go">${tx("menu.importGo")}</button></footer></form>` });

/* ---- a new house ---- */
export function createSheet(f, { replacing }) {
  const genes = f.genes,
    show = (kind, size) => portraitSVG({ id: "n", sex: f.sex, genes, traits: [] }, { age: 45, rank: size > 100 ? "ruler" : "kin", fine: { akinci: "war", imarci: "mind", hatip: "tongue", golge: "shadow" }[kind], color: f.color, size, uid: `nw${kind}${size}` });
  const radio = (name, value, body, label = "", cls = "") => `<label class="radio ${cls}"><input type="radio" name="${name}" value="${esc(value)}"${f[name] === value ? " checked" : ""}${label ? ` aria-label="${esc(label)}"` : ""}/><span>${body}</span></label>`;
  return {
    title: t("create.title"),
    kind: "wide create",
    body: `<form id="new-form" autocomplete="off"><div class="create-top"><div class="create-face">${show(f.founder, 132)}${crestSVG({ color: f.color, tamga: f.tamga }, 46)}</div><div class="create-names"><p>${tx("create.lead")}</p><label>${tx("create.house")}<span class="withbutton"><input name="name" maxlength="18" value="${esc(f.name)}" required/><button type="button" data-action="dice" data-key="dice" aria-label="${tx("create.dice")}" title="${tx("create.dice")}">${icon("dice", 22)}</button></span></label><label>${tx("create.founder")}<input name="founderName" maxlength="16" value="${esc(f.founderName)}" required/></label><div class="radios inline" role="radiogroup" aria-label="${tx("create.sex")}">${radio("sex", "f", tx("create.f"))}${radio("sex", "m", tx("create.m"))}</div></div></div><fieldset><legend>${tx("create.kind")}</legend><div class="radios kinds">${Object.keys(FOUNDERS).map((k) => radio("founder", k, `${show(k, 62)}<b>${tx(`founders.${k}.n`)}</b><small>${tx(`founders.${k}.d`)}</small>`, "", "kind")).join("")}</div></fieldset><div class="twin"><fieldset><legend>${tx("create.tamga")}</legend><div class="radios marks">${TAMGA_KEYS.map((k, i) => radio("tamga", k, tamgaSVG(k, { size: 26 }), `${t("create.tamga")} ${i + 1}`, "mark")).join("")}</div></fieldset><fieldset><legend>${tx("create.color")}</legend><div class="radios marks">${HOUSE_COLORS.map((c, i) => radio("color", c, `<i style="background:${c}"></i>`, `${t("create.color")} ${i + 1}`, "mark colour")).join("")}</div></fieldset></div><fieldset><legend>${tx("create.level")}</legend><div class="radios levels">${Object.keys(DIFFICULTY).map((k) => radio("difficulty", k, `<b>${tx(`levels.${k}.n`)}</b><small>${tx(`levels.${k}.d`)}</small>`, "", "level")).join("")}</div></fieldset><label class="seed">${tx("create.seed")}<input name="seed" maxlength="32" value="${esc(f.seed)}" spellcheck="false"/><small>${tx("create.seedHint")}</small></label>${replacing ? `<p class="notice">${icon("help", 18)}<span>${tx("create.replace")}</span></p>` : ""}<footer class="dialog-foot"><button type="button" data-action="close-dialog" data-key="close-create">${tx("create.cancel")}</button><button type="submit" class="primary" data-key="start">${icon("ocak", 18)}${tx("create.start")}</button></footer></form>`,
  };
}
