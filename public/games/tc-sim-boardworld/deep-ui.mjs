import { icon } from "./icons.mjs";
import { money as formatMoney, number, say, signed } from "./i18n.mjs";
import { span } from "./masa-ui.mjs";
/** Presentation-only Boardworld 2.0 surfaces. All commands are resolved by engine.mjs. */
const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const cash = formatMoney;
const initials = (name) =>
  String(name)
    .split(" ")
    .slice(0, 2)
    .map((x) => x[0])
    .join("");
const stat = (label, value, tone = "") =>
  `<div class="deep-stat ${tone}"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`;
const note = (label, text) =>
  `<div class="deep-note"><span class="eyebrow">${esc(label)}</span><p>${esc(text)}</p></div>`;
const heading = (tr, en, pl) => `<h3 data-localized>${esc(say(tr, en, pl))}</h3>`;
const iso = (x, y, z = 0) => [160 + (x - y) * 1.08, 92 + (x + y) * 0.5 - z];
const polygon = (points, fill, extra = "") =>
  `<polygon points="${points.map((p) => p.join(",")).join(" ")}" fill="${fill}" ${extra}/>`;
const rectIso = (x, y, w, d, z = 0) => [
  iso(x, y, z),
  iso(x + w, y, z),
  iso(x + w, y + d, z),
  iso(x, y + d, z),
];
function building(x, y, w, d, h, kind = "stone") {
  const tones = {
    stone: ["#f6eee0", "#cdbfa8", "#b3aa98"],
    brick: ["#bd7962", "#9d5e4d", "#e3ae83"],
    glass: ["#a8c6c0", "#5f8e8b", "#d5e5dd"],
    cream: ["#f6e7b9", "#c6af7d", "#fff4ce"],
  }[kind];
  const base = rectIso(x, y, w, d),
    top = rectIso(x, y, w, d, h);
  let result =
    polygon([base[1], base[2], top[2], top[1]], tones[1]) +
    polygon([base[2], base[3], top[3], top[2]], tones[0]) +
    polygon(top, tones[2]);
  const floors = Math.max(1, Math.floor(h / 13));
  for (let f = 0; f < floors; f++)
    for (let p = 6; p < w - 4; p += 9) {
      const a = iso(x + p, y + d, 8 + f * 12),
        b = iso(x + p + 4, y + d, 8 + f * 12);
      result += `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}v-5l-4.32-2z" fill="#345d5b" opacity=".67"/>`;
    }
  return result;
}
function tree(x, y) {
  const p = iso(x, y, 0);
  return `<path d="M${p[0]} ${p[1]}v-16" stroke="#8d765a" stroke-width="3"/><ellipse cx="${p[0]}" cy="${p[1] - 19}" rx="9" ry="12" fill="#719887"/><ellipse cx="${p[0] - 3}" cy="${p[1] - 22}" rx="5" ry="8" fill="#9ab59b"/>`;
}
export function neighborhoodArt(id) {
  const ground =
    polygon(rectIso(-65, -25, 128, 82, -5), "#b9b7a0") +
    polygon(rectIso(-65, -25, 128, 82), "#e7dfc7");
  const road =
    polygon(rectIso(-66, 10, 130, 13, 0.3), "#c9c4b5") +
    polygon(rectIso(-10, -26, 12, 84, 0.4), "#c9c4b5");
  const walk =
    polygon(rectIso(-66, 9, 130, 2, 1), "#f6f2e3") +
    polygon(rectIso(-66, 24, 130, 2, 1), "#f6f2e3");
  let scene = "";
  if (id === "kadikoy")
    scene =
      building(-56, -18, 23, 21, 25, "brick") +
      building(-27, -20, 18, 24, 34, "cream") +
      building(6, -19, 24, 24, 22, "brick") +
      building(37, -17, 17, 21, 28, "stone") +
      building(-54, 31, 25, 20, 20, "cream") +
      building(-22, 32, 19, 19, 24, "brick") +
      tree(22, 40) +
      tree(43, 40) +
      polygon(rectIso(11, 30, 19, 12, 1), "#86a393");
  else if (id === "besiktas")
    scene =
      polygon(rectIso(-66, 37, 130, 21, 0.7), "#a8cec4") +
      building(-54, -19, 27, 24, 24, "cream") +
      building(-21, -21, 18, 25, 32, "brick") +
      building(8, -18, 25, 21, 20, "stone") +
      building(39, -17, 17, 21, 26, "cream") +
      tree(-41, 30) +
      tree(10, 30) +
      tree(29, 29) +
      `<path d="M128 129l27 12 21-10-27-12z" fill="#fff7df"/><path d="M142 132l12 6 10-5-12-6z" fill="#bc6a55"/>`;
  else
    scene =
      building(-55, -20, 23, 25, 55, "glass") +
      building(-27, -22, 20, 27, 69, "glass") +
      building(8, -19, 25, 24, 44, "stone") +
      building(39, -17, 17, 23, 38, "glass") +
      building(-52, 31, 25, 20, 31, "stone") +
      building(-20, 31, 20, 20, 40, "glass") +
      tree(26, 37) +
      tree(45, 43);
  return `<svg class="neighborhood-art" viewBox="0 0 320 180" aria-hidden="true" focusable="false"><ellipse cx="160" cy="139" rx="121" ry="28" fill="#172d32" opacity=".08"/>${ground}${road}${walk}${scene}</svg>`;
}
export function renderCareer(view) {
  if (!view) return "";
  // Without a contract there is no manager, no bonus and no notice to list; only the name you made for yourself.
  const hired = Boolean(view.employer) && view.employer !== "Aktif iş sözleşmesi yok";
  return `<section class="deep-card career-context" data-deep="career">${hired ? `<h3>${esc(view.employer)}</h3>` : heading("İş yaşamın", "Your working life", "Twoje życie zawodowe")}<div class="deep-stats">${stat("Mesleki itibar", view.reputation ?? 0)}${hired ? stat("Anlaşılan ek ücret", cash(view.negotiatedBonus)) + stat("İş güvencesi", view.security ?? "—") + stat("Esneklik", view.flexibility ?? "—") : ""}${hired && view.manager ? stat("Yöneticin", view.manager) : ""}</div>${view.coworkers?.length ? `<p class="tiny">Ekip: ${view.coworkers.map(esc).join(" · ")}</p>` : ""}${hired && view.expectations?.length ? note("SENDEN BEKLENENLER", view.expectations.join(" · ")) : ""}</section>`;
}
export function renderFreelance(view) {
  if (!view) return "";
  return `<section class="deep-card freelance-context" data-deep="freelance">${view.active ? `<h3>${esc(view.active.title)}</h3><p>${view.active.dueDay}. güne kadar ${view.active.requiredSessions} çalışma oturumu. Teslim bedeli ${cash(view.active.reward)}.</p><progress max="${Math.max(1, view.active.requiredSessions)}" value="${view.active.sessions}" aria-label="Proje ilerlemesi"></progress><p class="tiny">${view.active.sessions} / ${view.active.requiredSessions} oturum tamamlandı.</p>` : heading("Serbest çalışma", "Freelance work", "Praca na zlecenie")}<div class="deep-stats">${stat("Teslim edilen proje", view.completed ?? 0)}${stat("Müşteri itibarı", view.reputation ?? 0)}</div></section>`;
}
export function renderFinance(view) {
  if (!view) return "";
  return `<section class="deep-card finance-context" data-deep="finance">${heading("Yaklaşan ödemeler", "Upcoming payments", "Nadchodzące płatności")}${
    view.forecast?.length
      ? `<ol class="finance-forecast">${view.forecast
          .slice(0, 8)
          .map(
            (f) =>
              `<li><span class="forecast-day">${f.day}. gün</span><span>${esc(f.label)}</span><strong class="${f.amount > 0 ? "income" : "expense"}">${f.amount > 0 ? "+" : ""}${cash(f.amount)}</strong></li>`,
          )
          .join("")}</ol>`
      : '<p class="tiny">Yaklaşan ödeme bulunmuyor.</p>'
  }<div class="deep-stats">${stat("Ayrılan güvence", cash(view.reserve))}${stat("Otomatik ödemeler", view.autoPay ? say("Açık", "On", "Włączone") : say("Kapalı", "Off", "Wyłączone"))}${stat("Borç planı", typeof view.debtPlan === "object" ? view.debtPlan?.name || "Tanımlı" : view.debtPlan || "Yok")}</div></section>`;
}
export function renderNetwork(npcs, state, selected) {
  const points = npcs.map((n, i) => ({
    n,
    x: 280 + Math.cos((i / npcs.length) * Math.PI * 2 - Math.PI / 2) * 230,
    y: 138 + Math.sin((i / npcs.length) * Math.PI * 2 - Math.PI / 2) * 104,
  }));
  const chosen = npcs.find((n) => n.id === selected),
    chosenPoint = points.find((p) => p.n.id === selected);
  return `<details class="social-network" data-fold="network"><summary>İlişki haritan</summary><p>Bir kişiyi seç. Kalın çizgi güçlü güveni, kesikli çizgi onun çevresindeki bağlantıları gösterir.</p><svg viewBox="0 0 560 285" aria-label="Kişiler ve aralarındaki ilişkiler" class="network-map">${points.map((p) => `<path d="M280 138L${p.x} ${p.y}" class="network-edge" stroke-width="${1 + Math.max(0, state.npcs[p.n.id]?.trust || 0) / 32}"/>`).join("")}${
    chosenPoint
      ? (chosen?.ties || [])
          .map((t) => {
            const other = points.find((p) => p.n.id === t.id);
            return other
              ? `<path d="M${chosenPoint.x} ${chosenPoint.y}L${other.x} ${other.y}" class="network-tie"/>`
              : "";
          })
          .join("")
      : ""
  }<circle cx="280" cy="138" r="24" class="network-player"/><text x="280" y="142" text-anchor="middle" class="network-center-text">SEN</text>${points.map((p) => `<g class="network-person ${p.n.id === selected ? "selected" : ""}" role="button" tabindex="0" data-network-npc="${esc(p.n.id)}" aria-label="${esc(p.n.name)} profilini aç"><circle cx="${p.x}" cy="${p.y}" r="20"/><text x="${p.x}" y="${p.y + 4}" text-anchor="middle">${esc(initials(p.n.name))}</text><title>${esc(p.n.name)}</title></g>`).join("")}</svg><div class="network-selected"><strong>${esc(chosen?.name)}</strong><span>${chosen?.ties?.length ? chosen.ties.map((t) => esc(t.name)).join(" · ") : "Yakın çevresi zamanla görünür olur."}</span></div></details>`;
}
export function renderStoryCards(stories, actions, actionCard) {
  if (!stories.length)
    return `<div class="empty-state" data-localized>${say("İlk bağlar henüz kurulmadı. Çevrendeki insanlarla konuş, çalış ve yaşamına yön ver; hikâyeler seçimlerinle açılacak.", "No ties have formed yet. Talk to the people around you, work and steer your life; stories open with your choices.", "Nie ma jeszcze żadnych więzi. Rozmawiaj z ludźmi wokół, pracuj i kieruj swoim życiem; historie otworzą twoje wybory.")}</div>`;
  // What waits for an answer comes first; finished stories fold away.
  const order = { active: 0, waiting: 1, complete: 2 }, rows = [...stories].sort((a, b) => (order[a.status] ?? 1) - (order[b.status] ?? 1));
  const progress = (s) => `<div class="story-progress" aria-label="${Math.min(s.stage + 1, s.totalStages)} / ${s.totalStages} aşama">${Array.from({ length: s.totalStages }, (_, i) => `<i class="${i < s.stage || s.status === "complete" ? "done" : i === s.stage ? "current" : ""}"></i>`).join("")}</div>`;
  const past = (s) => s.history?.length ? `<details class="story-history" data-fold="story:${esc(s.id)}"><summary>Bu noktaya nasıl geldin?</summary><ol>${s.history.map((h) => `<li><b>${h.day}. gün</b><p>${esc(h.text || h.choice)}</p></li>`).join("")}</ol></details>` : "";
  const open = rows.filter((s) => s.status !== "complete"), done = rows.filter((s) => s.status === "complete");
  return `<div class="story-grid">${open
    .map(
      (s) =>
        `<article class="story-chain ${esc(s.status)}" data-story="${esc(s.id)}" tabindex="-1"><h3>${esc(s.title)}</h3>${progress(s)}<p class="story-stage"><strong>${esc(s.stageTitle)}</strong>${s.status === "waiting" ? ` <span class="story-due">${s.dueDay}. gün yeniden haber var</span>` : ""}</p><p>${esc(s.body)}</p>${
          s.status === "active"
            ? `<div class="action-grid story-actions">${actions
                .filter((a) => a.category === "story" && a.id.startsWith(`story:${s.id}:`))
                .map((a) => actionCard(a, true))
                .join("")}</div>`
            : ""
        }${past(s)}</article>`,
    )
    .join("")}${done.length ? `<details class="reference" data-fold="stories-done"><summary data-localized>${esc(say("Biten hikâyeler", "Finished stories", "Zakończone historie"))} <b class="count">${done.length}</b></summary>${done.map((s) => `<article class="story-chain complete" data-story="${esc(s.id)}"><h3>${esc(s.title)}</h3><p>${esc(s.history?.at(-1)?.text || s.outcome)}</p>${s.history?.length > 1 ? past(s) : ""}</article>`).join("")}</details>` : ""}</div>`;
}
/** One line on top of a page: decisions that stop the clock, wherever they come from. */
export function renderWaiting(count) {
  if (!count) return "";
  return `<button class="waiting-line" data-tab="stories" data-localized>${icon("story")}<span>${esc(say(count === 1 ? "Bir konu kararını bekliyor" : `${count} konu kararını bekliyor`, count === 1 ? "One matter needs your decision" : `${count} matters need your decision`, count === 1 ? "Jedna sprawa czeka na decyzję" : `Sprawy do decyzji: ${count}`))}</span></button>`;
}
/** What the routine may do on its own and how much money it must leave alone. */
export function renderPlanning(view, actions) {
  const settings = view?.settings || {}, own = actions.filter((a) => a.category === "schedule");
  const controls = own.filter((a) => a.id.startsWith("schedule:toggle:"));
  const budgets = own.filter((a) => a.id.startsWith("schedule:budget:"));
  return `<div class="routine-desk" data-deep="schedule"><div class="routine-controls" role="group" aria-label="Rutin tercihleri">${controls
    .map((a) => {
      const key = a.id.split(":").at(-1),
        enabled = settings[key];
      return `<button class="routine-control ${enabled ? "on" : ""}" data-action="${esc(a.id)}" data-focus="action:${esc(a.id)}" aria-pressed="${!!enabled}" ${a.disabled ? "disabled" : ""}><span>${esc({ work: "İşe git", study: "Derse katıl", shopping: "Erzak al" }[key])}</span><strong>${enabled ? "Açık" : "Kapalı"}</strong><i aria-hidden="true"></i></button>`;
    })
    .join(
      "",
    )}</div><fieldset class="routine-budget"><legend>Korunacak kullanılabilir bakiye</legend><p>Bir harcama bu sınırı aşacaksa rutin durur.</p><div>${budgets.map((a) => `<button class="secondary ${a.disabled ? "chosen" : ""}" data-action="${esc(a.id)}" data-focus="action:${esc(a.id)}" aria-pressed="${a.disabled}" ${a.disabled ? "disabled" : ""}>${cash(Number(a.id.split(":").at(-1)))}</button>`).join("")}</div></fieldset></div>`;
}
export function renderBusiness(view, actions, actionCard) {
  return `<section class="deep-card enterprise-status" data-deep="business">${view?.name ? `<h3>${esc(view.name)}</h3>` : heading("Kendi işin", "Your own business", "Twoja firma")}<p>${esc(view?.summary || "Sermayeni, becerini ve zamanını bir işe dönüştür. Müşteri kazanmak kadar giderleri karşılamak da senin sorumluluğunda.")}</p>${view ? `<div class="deep-stats">${stat("Müşteri", view.clients)}${stat("İşletme itibarı", view.reputation)}${stat("Toplam gelir", cash(view.revenue))}${stat("Toplam gider", cash(view.costs))}${stat("Kâr / zarar", cash(view.profit))}${stat("Haftalık sabit gider", cash(view.weeklyOverhead))}</div><p class="tiny">Durum: ${esc({ active: "Etkin", paused: "Duraklatıldı", closed: "Kapandı" }[view.status] || view.status)} · ${esc({ kadikoy: "Kadıköy", besiktas: "Beşiktaş", sisli: "Şişli" }[view.location] || view.location)}</p>` : ""}</section><div class="action-grid enterprise-actions">${actions
    .filter((a) => a.category === "business")
    .map((a) => actionCard(a))
    .join("")}</div>`;
}
/** Who moves closer or further away; people with the same change share one entry. */
function relationsLine(relations = []) {
  const same = new Map();
  for (const { name, trust, affinity } of relations) {
    const change = [[say("güven", "trust", "zaufanie"), trust], [say("yakınlık", "closeness", "bliskość"), affinity]]
      .filter(([, by]) => Math.round(by * 10)).map(([what, by]) => `${what} ${signed(by)}`).join(", ");
    if (change) same.set(change, [...(same.get(change) || []), name]);
  }
  return same.size ? `<p class="tiny" data-localized>${say("İlişkiler", "Relationships", "Relacje")}: ${[...same].map(([change, names]) => `${esc(names.join(", "))} (${change})`).join(" · ")}</p>` : "";
}
export function renderPreview(forecast, action) {
  const metrics = [
    ["cash", "Nakit", cash],
    ["bank", "Banka", cash],
    ["debt", "Borç", cash],
    ["reserve", "Güvence", cash],
    ["energy", "Enerji", (n) => number(n, 1)],
    ["hunger", "Tokluk", (n) => number(n, 1)],
    ["stress", "Stres", (n) => number(n, 1)],
    ["health", "Sağlık", (n) => number(n, 1)],
  ];
  const delta = (n, format) => `${n > 0 ? "+" : ""}${format(n)}`;
  return `<span class="eyebrow">HAMLEDEN ÖNCE</span><h2 id="dialog-title">${esc(action.label)}</h2><p class="preview-description">${esc(action.description)}</p>${forecast.ok ? `<div class="preview-time" data-localized>${forecast.minutes ? say(`${span(forecast.minutes)} sürer`, `Takes ${span(forecast.minutes)}`, `Zajmie ${span(forecast.minutes)}`) : say("Zaman almaz", "Takes no time", "Nie zajmuje czasu")}</div>` : `<p class="action-reason preview-lock">${icon("lock")}<span>${esc(forecast.message)}</span></p>`}<div class="deep-stats">${metrics
    .filter(([key]) => forecast[key])
    .map(([key, label, format]) => stat(label, delta(forecast[key], format)))
    .join("")}${(forecast.skills || [])
    .filter((x) => x.delta)
    .map((x) => stat(x.name, signed(x.delta)))
    .join(
      "",
    )}</div>${forecast.risk && !/deterministik/.test(forecast.risk) ? note("BELİRSİZLİK & RİSK", forecast.risk) : ""}${forecast.consequences?.length ? `<ul class="preview-consequences">${forecast.consequences.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}${relationsLine(forecast.relations)}<div class="menu-actions"><button class="primary" data-preview-commit="${esc(action.id)}" ${!forecast.ok || action.disabled ? "disabled" : ""}>Kararı uygula</button><button class="secondary" data-ui="close">Düşünmeye devam et</button></div>`;
}
