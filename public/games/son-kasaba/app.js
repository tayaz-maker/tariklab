import { HELP_SECTIONS } from "./help.js";
import {
  bootGame,
  frontMenu,
  bindFrontMenu,
  savePanel,
  bindSavePanel,
  escapeHtml as h,
  text as t,
} from "../next-wave/shared/runtime.js";
import { compactNavigation } from "../shared/compact-navigation.js";
import { createTown, normalizeTown, applyTownAction, population, TOWN_STAGES } from "./sim.js";
import { IDENTITIES, NPCS } from "./data.js";
import { NAV, townPanel, history, help, tr, number, capacityCells } from "./presentation.js";
import { createLineCache, requestLine } from "../shared/ai-line.js";
import { factsFor, fallbackLine } from "./ai-voice.js";
const root = document.body;
const voices = createLineCache();
const contentLang = () => {
  const lang = window.tlabI18n?.getLang?.();
  return lang === "en" || lang === "pl" ? lang : "tr";
};
function listenBlock(s, id) {
  const said = voices.get(s.month, id);
  const label = said?.status === "loading" ? t("Dinleniyor…", "Listening…") : t("Dinle", "Listen");
  const line = said?.status === "done" ? `<p class="npc-ai-line" data-source="${h(said.source)}">“${h(said.line)}”</p>` : "";
  return `<div class="npc-listen"><button type="button" class="npc-listen__button" data-listen="${h(id)}" ${said ? "disabled" : ""}>${label}</button>${line}</div>`;
}
async function listenTo(session, id) {
  const s = session.state;
  const def = NPCS.find((d) => d.id === id);
  const npc = s?.npcs.find((n) => n.id === id);
  if (!s || !def || !npc || voices.get(s.month, id)) return;
  const month = s.month;
  const lang = contentLang();
  const stage = TOWN_STAGES.find((x) => x.id === s.progression?.stage);
  const memory = npc.memory?.length ? tr(npc.memory.at(-1).text) : "";
  const fallback = fallbackLine(def, npc, { lang, month });
  voices.set(month, id, { status: "loading" });
  draw(session);
  const facts = factsFor(s, def, npc, { lang, stage: stage ? tr(stage.label) : "", memory, population: population(s) });
  const result = await requestLine(facts, fallback);
  voices.set(month, id, { status: "done", line: result.line, source: result.source });
  if (session.state && session.state.month === month) draw(session);
}
let view = "menu",
  draft = { name: "Çınarlı", context: "balanced" },
  lastState = null;
function setup(session) {
  root.innerHTML = `<main class="game-root"><section class="setup-shell town-paper village-paper"><p class="eyebrow">${t("GEÇİCİ YÖNETİM DOSYASI", "INTERIM ADMINISTRATION FILE")}</p><h1>SON KÖY MANAGER</h1><p>${t("Herkes gidiyor. Sen kalıp köyü ayakta tutmaya çalışıyorsun.", "Everyone is leaving. You stay and try to keep the village standing.")}</p><label for="town-name">${t("Köyün adı", "Village name")}</label><input id="town-name" maxlength="30" value="${h(draft.name)}"><label for="town-context">${t("Devraldığın miras", "The legacy you inherit")}</label><select id="town-context"><option value="balanced" ${draft.context === "balanced" ? "selected" : ""}>${t("Yol kavşağı · dengeli başlangıç", "Crossroads · balanced start")}</option><option value="industry" ${draft.context === "industry" ? "selected" : ""}>${t("Sanayi mirası · üretim +12, kirlilik +8, kimlik −4", "Industrial legacy · production +12, pollution +8, identity −4")}</option><option value="rural" ${draft.context === "rural" ? "selected" : ""}>${t("Tarım havzası · tarım +12, su −8, iş −3", "Farming basin · agriculture +12, water −8, jobs −3")}</option></select><div class="setup-summary"><p>900 ${t("kişi", "people")} · 160.000 TL ${t("bütçe", "budget")} · 40.000 TL ${t("borç", "debt")}</p><p>${t("24 ay · 10 saha kapasitesi · kararlar sonraki aylara taşınan sonuçlar üretir", "24 months · 10 field-capacity points · decisions create consequences that carry into later months")}</p></div><div class="setup-actions"><button id="cancel-setup">${t("GERİ", "BACK")}</button><button id="confirm-start" ${draft.name.trim() ? "" : "disabled"}>${t("YÖNETİMİ DEVRAL", "TAKE OFFICE")}</button></div></section></main>`;
  root.querySelector("#town-name").addEventListener("input", (e) => {
    draft.name = e.target.value;
    root.querySelector("#confirm-start").disabled = !draft.name.trim();
  });
  root.querySelector("#town-context").addEventListener("change", (e) => {
    draft.context = e.target.value;
  });
  root.querySelector("#cancel-setup").addEventListener("click", () => {
    session.cancelNew();
    view = "menu";
    draw(session);
  });
  root.querySelector("#confirm-start").addEventListener("click", () => {
    if (draft.name.trim()) session.commitNew({ factory: () => createTown(draft) });
  });
}
function draw(session) {
  const s = session.state,
    fresh = s !== lastState;
  lastState = s;
  if (!s) {
    if (view === "setup") return setup(session);
    root.innerHTML = `<main class="game-root">${frontMenu(session, { title: "SON KÖY MANAGER", eyebrow: t("BİR KÖYÜN SON ŞANSI", "A VILLAGE'S LAST CHANCE"), pitch: t("Herkes gidiyor. Sen kalıp köyü ayakta tutmaya çalışıyorsun.", "Everyone is leaving. You stay and try to keep the village standing."), help: HELP_SECTIONS, slotSummary: (s) => `${s.name} · ${t("Ay", "Month")} ${s.month}/24 · ${population(s)} ${t("kişi", "people")}` })}</main>`;
    bindFrontMenu(root, session, {
      onNew: () => {
        draft = { name: "Çınarlı", context: "balanced" };
        view = "setup";
        draw(session);
      },
    });
    return;
  }
  view = "menu";
  const month = s.month;
  const stage = TOWN_STAGES.find((x) => x.id === s.progression.stage);
  root.innerHTML = `<main class="game-root town-root"><header class="topbar town-command"><a class="town-command__back" href="/" aria-label="${t("Oyunlar", "Games")}">←<span> ${t("Oyunlar", "Games")}</span></a><div class="town-command__identity"><h1>${h(s.name)}</h1><span>${t("AY", "MONTH")} ${s.month}/24</span></div><dl class="town-command__metrics"><div class="is-budget"><dt>${t("Bütçe", "Budget")}</dt><dd>${number(s.budget)} TL</dd></div><div class="is-people"><dt>${t("Nüfus", "Population")}</dt><dd>${number(population(s))}</dd></div><div class="is-debt"><dt>${t("Borç", "Debt")}</dt><dd>${number(s.debt)} TL</dd></div><div class="is-capacity"><dt>${t("Kapasite", "Capacity")}</dt><dd>${s.capacityUsed || 0}/${s.capacityMax || 10}${capacityCells(s)}</dd></div></dl><div class="topbar__tools">${savePanel(session)}<button id="town-menu">${t("Menü", "Menu")}</button><button id="town-advance" ${s.ended ? "disabled" : ""}>${s.ended ? t("TAMAMLANDI", "COMPLETE") : t("AYI KAPAT", "CLOSE MONTH")}</button></div></header><header class="town-masthead"><p class="eyebrow">${t("KÖY DEFTERİ", "VILLAGE LEDGER")} · ${h(tr(stage.label))}</p><p class="town-masthead__identity">${h(tr(IDENTITIES[s.identity]))}</p></header><div class="town-layout"><nav class="town-nav" aria-label="${t("Köy bölümleri", "Village sections")}">${NAV.map((n) => `<button type="button" data-screen="${n[0]}" class="${s.ui.screen === n[0] ? "is-active" : ""}">${t(n[1], n[2])}</button>`).join("")}</nav><section class="town-content"><p class="notice" role="status">${h(session.notice)}</p><div id="town-panel">${townPanel(s)}</div>${help()}</section><aside class="town-feed"><details open><summary>${t("SONUÇ AKIŞI", "CONSEQUENCE FEED")}</summary>${history(s)}</details></aside></div><footer>© 2026 TarikLab · Tarık Halil Ayaz</footer></main>`;
  if (s.ui.screen === "people")
    root.querySelectorAll('#town-panel [data-command^="talk:"]').forEach((talk) => {
      const id = talk.dataset.command.slice(5);
      if (!NPCS.some((d) => d.id === id)) return;
      talk.insertAdjacentHTML("afterend", listenBlock(s, id));
    });
  root.querySelectorAll("[data-listen]").forEach((b) => b.addEventListener("click", () => listenTo(session, b.dataset.listen)));
  root
    .querySelectorAll("[data-screen]")
    .forEach((b) => b.addEventListener("click", () => session.setUI("screen", b.dataset.screen)));
  root
    .querySelectorAll("[data-command]")
    .forEach((b) =>
      b.addEventListener("click", () => session.act(`${b.dataset.command}@${month}`)),
    );
  root.querySelector("#town-advance").addEventListener("click", () => {
    session.act(`advance@${month}`);
    root.querySelector("#town-panel")?.scrollIntoView({ block: "start" });
  });
  root.querySelector("#town-menu").addEventListener("click", () => {
    if (session.save()) window.location.reload();
  });
  bindSavePanel(root, session);
  compactNavigation(root.querySelector(".town-nav"), t("Diğer bölümler", "More sections"));
  if (fresh && document.scrollingElement) document.scrollingElement.scrollTop = 0;
}
bootGame("son-kasaba", draw, {
  create: () => createTown(),
  normalize: normalizeTown,
  applyAction: (_id, s, a) => applyTownAction(s, a),
  safe: true,
});
