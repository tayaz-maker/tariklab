import { icon } from "./icons.mjs";
import { money as formatMoney, number, say, t } from "./i18n.mjs";
/** Boardworld 3.0 presentation. Reads public views; commands belong to engine.mjs. */
import { neighborhoodArt } from "./deep-ui.mjs";
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const money = formatMoney;
const clock = (v) =>
  `${String(Math.floor((v % 1440) / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
const label = (v) => (typeof v === "string" ? v : v?.label || v?.name || v?.title || "");
const districtNames = { kadikoy: "Kadıköy", besiktas: "Beşiktaş", sisli: "Şişli" };
const initials = (name) =>
  String(name)
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("");
const button = (a) =>
  a
    ? `<button class="secondary" data-action="${esc(a.id)}" data-focus="action:${esc(a.id)}" ${a.disabled ? "disabled" : ""}>${esc(a.label)}</button>${a.disabled ? `<small class="action-reason">${esc(a.reason)}</small>` : ""}`
    : "";
const heading = (tr, en, pl, tag = "h3") => `<${tag} data-localized>${esc(say(tr, en, pl))}</${tag}>`;
const options = (list, selected) =>
  list
    .map((item) => {
      const id = typeof item === "string" ? item : item.id;
      return `<option value="${esc(id)}" ${id === selected ? "selected" : ""}>${esc(label(item))}</option>`;
    })
    .join("");

export function renderToday(view, state, actions) {
  const next = view.nextEvent,
    today = Math.floor(state.time / 1440) + 1;
  const active = view.entries.filter(
    (e) =>
      e.status === "confirmed" && e.start >= state.time && Math.floor(e.start / 1440) + 1 === today,
  );
  const advance = actions.find((a) => a.id === "calendar:next");
  return `<section class="today-desk" aria-label="Bugünün planı"><div><strong>${active.length ? `${active.length} planın var` : "Gününü sen kur"}</strong><span>${active[0] ? `${esc(active[0].startLabel || clock(active[0].start))} · ${esc(active[0].title)}` : "Mekânı seç, zamanı ayır, koşulları gör."}</span></div>${next ? `<div class="today-next"><strong>${esc(next.label)}</strong><span>${next.day}. gün · ${esc(next.timeLabel)}</span></div>` : ""}<div class="today-controls"><button class="secondary" data-tab="plan">Günü planla</button>${advance ? `<button class="text-button" data-action="${esc(advance.id)}" data-focus="action:${esc(advance.id)}" ${advance.disabled ? "disabled" : ""}>${esc(advance.label)}</button>` : ""}</div></section>`;
}

/** Public market signals and the player's confirmed commitments; no private NPC state. */
export function renderDistrictPulse(market, entries = [], time = 0) {
  if (!market) return "";
  const e = market.effects || {},
    plans = entries.filter(
      (entry) => entry.district === market.id && entry.status === "confirmed" && entry.end > time,
    ).length;
  let tone = "steady",
    signal = t("Arz mevcut");
  if (market.foodStock === 0 || market.materialStock === 0) {
    tone = "attention";
    signal = t(market.foodStock === 0 ? "Erzak tükendi" : "Malzeme tükendi");
  } else if (plans) {
    tone = "commitment";
    signal = t("{0} onaylı plan", { 0: number(plans) });
  } else if (e.serviceDelay > 0) {
    tone = "attention";
    signal = t("Sağlık +{0} dk", { 0: number(e.serviceDelay) });
  } else if (e.jobOpenings > 0) {
    tone = "opportunity";
    signal = t("{0} iş fırsatı", { 0: number(e.jobOpenings) });
  }
  const foodIsPrice = Number.isFinite(market.foodPricePct),
    food = foodIsPrice ? `${number(market.foodPricePct)}%` : number(market.foodStock),
    material = market.materialPricePct ?? e.stockPricePct;
  return `<span class="node-market" data-society="map-pulse" data-market-district="${esc(market.id)}"><span class="node-market-row"><span>${esc(t(foodIsPrice ? "Gıda" : "Erzak"))}</span><b>${esc(food)}</b></span><span class="node-market-row"><span>${esc(t("Malzeme"))}</span><b>${Number.isFinite(material) ? `${number(material)}%` : number(market.materialStock)}</b></span><span class="node-market-signal ${tone}">${esc(signal)}</span></span>`;
}

export function renderCityMap({
  state,
  city,
  calendar,
  npcs,
  getLocation,
  selectedDistrict,
  actions,
  actionCard,
  conditions = "",
  society = null,
}) {
  const districts = city.districts || [],
    venues = city.venues || [];
  const selected = districts.find((d) => d.id === selectedDistrict) || districts[0];
  const routeActions = actions.filter(
    (a) => a.category === "travel" && a.id.split(":").includes(selected?.id),
  );
  const destinations = city.routes.filter(
    (r) => r.from === state.location && r.to !== state.location,
  );
  const unique = destinations.filter((r, i, all) => all.findIndex((x) => x.to === r.to) === i);
  const tokens = (id) =>
    calendar.entries.filter(
      (e) =>
        ["confirmed", "counter"].includes(e.status) && e.district === id && e.end >= state.time,
    ).length;
  const venueCards = venues.filter((v) => v.district === selected?.id);
  return `<section class="living-map ${society?.districts?.length ? "has-market-signals" : ""}" aria-label="Bağlantılı İstanbul oyun haritası"><div class="city-schematic">${districts
    .map((d) => {
      const here = state.location === d.id,
        residents = here ? npcs.filter((n) => getLocation(state, n.id) === d.id) : [],
        count = tokens(d.id);
      return `<article class="city-node node-${esc(d.id)} ${here ? "current" : ""} ${selectedDistrict === d.id ? "selected" : ""}" data-region="${esc(d.id)}"><button class="neighborhood-select" data-district="${esc(d.id)}" data-focus="district:${esc(d.id)}" aria-pressed="${selectedDistrict === d.id}">${neighborhoodArt(d.id)}<span class="node-title"><strong>${esc(d.name)}</strong>${here ? "<em>Taşın burada</em>" : ""}</span><span class="node-activity">${here ? `${residents.length} kişi` : "Gidince keşfet"} · ${venues.filter((v) => v.district === d.id && v.open).length} açık mekân${count ? ` · ${count} plan` : ""}</span>${renderDistrictPulse(
        society?.districts?.find((market) => market.id === d.id),
        calendar.entries,
        state.time,
      )}</button><div class="node-tokens">${here ? `<span class="map-player" title="${esc(state.player.name)}">${esc(initials(state.player.name))}</span>` : ""}${residents
        .slice(0, 3)
        .map(
          (n) =>
            `<button class="map-npc" data-npc="${esc(n.id)}" aria-label="${esc(n.name)} profilini aç" title="${esc(n.name)}">${esc(initials(n.name))}</button>`,
        )
        .join(
          "",
        )}${count ? `<button class="map-plan-marker" data-calendar-district="${esc(d.id)}" aria-label="${esc(d.name)} planlarını aç">${icon("calendar")}${count}</button>` : ""}</div></article>`;
    })
    .join("")}</div><div class="route-ribbon" aria-label="Bulunduğun semtten bağlantılar">${unique
    .map((r) => {
      const travel = actions.find((a) => a.id === `travel:${r.to}`);
      return `<div class="direct-route"><button data-district="${esc(r.to)}" class="route-connection"><span>${esc(districtNames[r.from])} · ${esc(districtNames[r.to])}</span><strong>${r.minutes} dk · ${money(r.cost)}</strong></button>${travel ? `<button class="route-go" data-action="${esc(travel.id)}" data-focus="action:${esc(travel.id)}" aria-label="${esc(travel.label)} · ${travel.minutes} dakika · ${money(travel.cost)}" ${travel.disabled ? "disabled" : ""} data-localized>${esc(say("Git", "Go", "Jedź"))}</button>` : ""}</div>`;
    })
    .join(
      "",
    )}</div><p class="map-simulation-note">Şematik oyun haritası. Süreler ve fiyatlar simülasyona aittir; canlı ulaşım verisi değildir.</p></section><section class="location-dossier"><div class="location-heading"><h3>${esc(selected?.name)}</h3><p>${esc(selected?.summary)}</p></div><ul class="location-advantages">${(selected?.features || []).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>${conditions}${
    state.location !== selected?.id
      ? `<div class="route-options"><h3>Yolunu seç</h3><div class="action-grid">${routeActions.map((a) => actionCard(a, true)).join("")}</div>${destinations
          .filter((r) => r.to === selected?.id)
          .flatMap((r) => r.conflicts || [])
          .map((c) => `<p class="route-conflict">${esc(c)}</p>`)
          .join("")}</div>`
      : `<div class="map-context-actions" aria-label="Bulunduğun semtte yapabileceklerin"><h3>Şimdi burada</h3><div class="context-action-grid">${actions
          .filter(
            (a) =>
              !a.disabled &&
              (["work", "study", "cook", "rest"].includes(a.id) ||
                a.id.startsWith("apply:") ||
                (a.category === "social" &&
                  a.npcId &&
                  npcs.some(
                    (n) => n.id === a.npcId && getLocation(state, n.id) === state.location,
                  ))),
          )
          .slice(0, 4)
          .map(
            (a) =>
              `<div class="context-action"><button data-action="${esc(a.id)}" data-focus="action:${esc(a.id)}"><strong>${esc(a.label)}</strong><span>${a.minutes} dk · ${a.cost ? money(a.cost) : "Ücretsiz"}</span></button><button class="context-preview" data-preview="${esc(a.id)}" aria-label="${esc(a.label)} sonucunu önceden gör">${icon("info")}</button></div>`,
          )
          .join("")}</div></div>`
  }<div class="local-venues"><h3>Mekânlar & saatler</h3><div class="venue-grid">${venueCards
    .map((v) => {
      const visit = actions.find((a) => a.id === `visit:${v.id}`);
      return `<article class="venue-card ${state.city?.venue === v.id ? "at-venue" : ""}"><div><strong>${esc(v.name)}</strong><span>${esc(label(v.hours))} · <b class="${v.open ? "venue-open" : "venue-closed"}">${v.open ? "Açık" : "Kapalı"}</b></span>${state.city?.venue === v.id ? "<em>Şu anda buradasın</em>" : ""}</div>${visit ? button(visit) : ""}</article>`;
    })
    .join(
      "",
    )}</div></div></section>`;
}

function renderCalendarEntry(entry, actions) {
  const related = actions.filter(
    (a) => a.id.startsWith("calendar:") && a.id.endsWith(`:${entry.id}`),
  );
  return `<article class="calendar-entry status-${esc(entry.status)}" data-entry="${esc(entry.id)}"><div class="entry-time"><strong>${esc(entry.startLabel || clock(entry.start))}</strong><span>${esc(entry.endLabel || clock(entry.end))}</span></div><div class="entry-body"><span class="entry-status">${esc(entry.statusLabel || entry.status)}</span><h4>${esc(entry.title)}</h4><p>${esc(entry.venueName || entry.venue)} · ${esc(districtNames[entry.district])}</p>${entry.outcome ? `<p class="entry-outcome">${esc(entry.outcome)}</p>` : ""}${entry.status === "counter" ? '<p class="counter-note">Karşı teklif var. Bu zaman, kabul edene kadar takviminde kesinleşmez.</p>' : ""}<div class="entry-actions">${related.map((a) => (a.id.startsWith("calendar:reschedule:") ? `<button class="secondary" data-calendar-edit="${esc(entry.id)}" ${a.disabled ? "disabled" : ""}>Yeniden planla</button>` : button(a))).join("")}</div></div></article>`;
}

const statuses = ["confirmed", "counter"];
/** The week and the chosen day. Writing a new plan is a form of its own below it. */
export function renderCalendar({ view, state, actions, mode, stories, proposal = "" }) {
  const today = Math.floor(state.time / 1440) + 1;
  const visible = view.entries.filter((e) => Math.floor(e.start / 1440) + 1 === view.day);
  const hints = (view.reminders || []).map((r) => label(r)).filter(Boolean);
  const days = view.days || [];
  const weekStart = today + Math.floor((view.day - today) / 7) * 7;
  const weekDays = days.filter((d) => d.day >= weekStart && d.day < weekStart + 7);
  const summaryDay = days.find((d) => d.day === view.day);
  const planningStories = stories.filter(
    (s) => s.status === "waiting" && s.dueDay >= view.day && s.dueDay < view.day + 7,
  );
  // Moving on to the next appointment belongs beside the calendar, above all on a phone, where the rack is out of sight.
  const advance = actions.find((a) => a.id === "calendar:next" && !a.disabled);
  const plans = (day) => view.entries.filter((e) => statuses.includes(e.status) && Math.floor(e.start / 1440) + 1 === day).length;
  return `<section class="calendar-board" data-calendar="board"><div class="calendar-toolbar"><button class="icon-button" data-calendar-week="-1" ${view.day <= today ? "disabled" : ""} aria-label="Önceki hafta">${icon("back")}</button><h3><span>${esc(summaryDay?.dateLabel || `${view.day}. gün`)}</span> <span>${esc(summaryDay?.weekday || "")}</span></h3><button class="icon-button is-next" data-calendar-week="1" ${weekDays.at(-1)?.day === days.at(-1)?.day ? "disabled" : ""} aria-label="Sonraki hafta">${icon("back")}</button><div class="calendar-switch" aria-label="Takvim görünümü"><button data-calendar-mode="day" aria-pressed="${mode === "day"}">Gün</button><button data-calendar-mode="week" aria-pressed="${mode === "week"}">Hafta</button></div></div><div class="calendar-day-strip">${weekDays.map((d) => `<button data-calendar-day="${d.day}" aria-pressed="${d.day === view.day}" class="${d.day === view.day ? "selected" : ""}" aria-label="${esc(d.dateLabel)} · ${esc(d.weekday)}"><span>${esc(d.weekday)}</span><strong>${esc(String(d.dateLabel || d.day).split(" ")[0])}</strong><i class="${plans(d.day) ? "has-plan" : ""}"></i></button>`).join("")}</div>${view.day === today ? "" : `<button class="text-button" data-calendar-day="${today}">Bugüne dön</button>`}${
    hints.length
      ? `<div class="calendar-reminders">${hints
          .slice(0, 2)
          .map((h) => `<p>${esc(h)}</p>`)
          .join("")}</div>`
      : ""
  }<div class="calendar-content ${mode}">${
    mode === "week"
      ? weekDays
          .map(
            (d) =>
              `<section class="calendar-week-day"><button class="week-day-title" data-calendar-day="${d.day}"><b>${esc(d.dateLabel)}</b><span>${esc(d.weekday)}</span></button>${
                view.entries
                  .filter((e) => Math.floor(e.start / 1440) + 1 === d.day)
                  .map((e) => renderCalendarEntry(e, actions))
                  .join("") || `<p class="calendar-free" data-localized>${say("Henüz bir plan yok.", "Nothing planned yet.", "Nic jeszcze nie zaplanowano.")}</p>`
              }</section>`,
          )
          .join("")
      : visible.map((e) => renderCalendarEntry(e, actions)).join("") ||
        '<p class="calendar-free">Bu güne henüz söz vermedin.</p>'
  }</div>${planningStories.length ? `<div class="timeline-days">${planningStories.map((s) => `<button class="timeline-link" data-tab="stories"><span>${s.dueDay}. gün</span><strong>${esc(s.title)}</strong></button>`).join("")}</div>` : ""}${proposal || `<div class="calendar-foot"><button class="secondary" data-calendar-new>Takvime plan ekle</button>${advance ? `<button class="text-button" data-action="${esc(advance.id)}" data-focus="action:${esc(advance.id)}">${esc(advance.label)}</button>` : ""}</div>`}</section>${view.recurrences?.length ? `<section class="calendar-proposal recurring-plans"><h3>Tekrar eden taahhütler</h3>${view.recurrences.map((r) => `<article><strong>${esc(r.label)}</strong><p class="tiny">Sonraki oluşum: ${Math.floor(r.nextStart / 1440) + 1}. gün. Tekrarı durdurmak mevcut onaylı planı iptal etmez.</p>${button(actions.find((a) => a.id === `calendar:repeat-stop:${r.id}`))}</article>`).join("")}</section>` : ""}`;
}
/** The form opens in place of the "add a plan" button and closes with it. */
export function renderProposal({ view, draft, slots, editing, npcs }) {
  const selectedDay = draft.day || view.day, days = view.days || [];
  const kinds = slots.kinds || view.kinds || [],
    venues = slots.venues || view.venues || [];
  const subjects = (slots.subjects || view.subjects || []).filter(
    (s) => !s.kind || s.kind === draft.kind,
  );
  return `<div class="calendar-proposal"><h3>${editing ? "Planını yeniden düzenle" : "Takvime plan ekle"}</h3><form id="appointment-form" tabindex="-1" data-focus="calendar-form"><div class="proposal-fields"><label class="field">Ne planlıyorsun?<select name="kind">${options(kinds, draft.kind)}</select></label>${draft.kind === "meeting" ? `<label class="field">Kiminle?<select name="npcId">${options(npcs, draft.npcId)}</select></label>` : `<label class="field">Konu<select name="subjectId">${options(subjects, draft.subjectId)}</select></label>`}<label class="field">Oyun tarihi<select name="day">${days.map((d) => `<option value="${d.day}" ${d.day === selectedDay ? "selected" : ""}>${esc(d.dateLabel)} · ${esc(d.weekday)}</option>`).join("")}</select></label><label class="field">Nerede?<select name="venue">${venues.map((v) => `<option value="${esc(v.id)}" ${v.id === draft.venue ? "selected" : ""}>${esc(v.name)} · ${esc(districtNames[v.district])}</option>`).join("")}</select></label><label class="field">Başlangıç saati<select name="minute">${(slots.slots || []).map((t) => `<option value="${t.minute}" ${t.minute === draft.minute ? "selected" : ""}>${esc(t.label)}${t.available ? "" : " · uygunluk kontrolü"}</option>`).join("")}</select></label><label class="field">Ayırdığın süre<select name="duration">${(["meeting", "personal"].includes(draft.kind) ? [30, 60, 90, 120] : [draft.duration]).map((n) => `<option value="${n}" ${n === draft.duration ? "selected" : ""}>${n} dakika</option>`).join("")}</select></label><label class="field">Tekrar<select name="repeat"><option value="none" ${draft.repeat === "none" ? "selected" : ""}>Bir kez</option>${["personal", "class", "shift"].includes(draft.kind) ? `<option value="weekly" ${draft.repeat === "weekly" ? "selected" : ""}>Her hafta</option>` : ""}</select></label></div>${slots.slots?.find((t) => t.minute === draft.minute)?.reason ? `<p class="slot-reason">${esc(slots.slots.find((t) => t.minute === draft.minute).reason)}</p>` : ""}<div class="proposal-submit"><button class="primary" type="submit" data-testid="propose-appointment">${editing ? "Yeni zamanı öner" : "Planı öner"}</button><button class="secondary" type="button" data-calendar-preview>Önce sonucunu gör</button><button class="text-button" type="button" data-calendar-reset>Vazgeç</button></div></form></div>`;
}

export function renderProjects(
  view,
  actions,
  actionCard,
  selectedType = "qualification",
  selectedAction = "",
) {
  const projects = view.projects || [];
  const types = [
    { id: "qualification", name: "Bir beceride uzmanlaş" },
    { id: "relocation", name: "Yeni bir eve taşın" },
    { id: "enterprise", name: "Bir işletme kur" },
    { id: "relationship", name: "Kalıcı bir bağ kur" },
  ];
  const starts = actions.filter(
    (a) => a.category === "project" && a.id.startsWith(`project:start:${selectedType}:`),
  );
  const chosen = starts.find((a) => a.id === selectedAction) || starts[0];
  const cards = projects
    .map((p) => {
      const controls = actions.filter(
        (a) => p.actionIds?.includes(a.id) || a.id.startsWith(`project:budget:${p.id}:`),
      );
      return `<article class="project-card status-${esc(p.status)}" data-project="${esc(p.id)}"><div class="project-heading"><h3>${esc(p.title)}</h3><b class="badge">${esc(p.statusLabel || { active: "Devam ediyor", available: "Başlamaya hazır", completed: "Tamamlandı", complete: "Tamamlandı", failed: "Sonuçlanmadı", cancelled: "Vazgeçildi" }[p.status] || p.status)}</b></div><p>${esc(p.description)}</p>${p.status !== "available" ? `<progress max="${p.total || 1}" value="${p.progress || 0}" aria-label="${esc(p.title)} ilerlemesi"></progress><div class="project-metrics"><span>İlerleme<strong>${p.progress || 0} / ${p.total || 1}</strong></span><span>Bütçe<strong>${money(p.budget)}</strong></span><span>Harcama<strong>${money(p.spent)}</strong></span><span>Hedef gün<strong>${p.dueDay || "—"}</strong></span></div>` : `<p class="tiny">Başlangıç bütçe sınırı ${money(p.budget)} · ${p.total} gerçek aşama</p>`}${p.nextMilestone ? `<div class="project-milestone">${heading("Sıradaki adım", "Next step", "Następny krok", "h4")}<p>${esc(p.nextMilestone)}</p></div>` : ""}${p.consequences?.length ? `<ul class="project-consequences">${p.consequences.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}<div class="project-actions">${p.status === "available" ? `<button class="secondary" data-project-type="${esc(p.id.replace("available-", ""))}">Hedefini ve süreni seç</button>` : controls.map(button).join("")}</div></article>`;
    })
    .join("");
  return `<section class="project-launcher"><form id="project-form"><div class="project-selectors"><label class="field">Hayat alanı<select name="type">${options(types, selectedType)}</select></label>${starts.length ? `<label class="field">Hedef ve süre<select name="action">${starts.map((a) => `<option value="${esc(a.id)}" ${a.id === chosen?.id ? "selected" : ""}>${esc(a.label)}</option>`).join("")}</select></label>` : ""}</div></form><div class="project-chosen">${chosen ? `<button class="primary" data-action="${esc(chosen.id)}" data-focus="action:${esc(chosen.id)}" ${chosen.disabled ? "disabled" : ""} data-localized>${esc(say("Projeye başla", "Start this project", "Zacznij projekt"))}</button><button class="text-button" data-preview="${esc(chosen.id)}">Önce sonucunu gör</button>${chosen.disabled ? `<p class="action-reason">${esc(chosen.reason)}</p>` : ""}` : '<p class="empty-state">Bu alandaki hedeflerin zaten proje dosyanda. Diğer yaşam alanlarını seçebilirsin.</p>'}</div></section><div class="project-board">${cards || '<p class="empty-state">Bir yaşam yönü seç. İlerlemen gerçek eğitim, iş, taşınma ve ilişkilerinden doğar.</p>'}</div>`;
}

/** Only what this person told you or let you see. */
export function renderPublicNpc(view, social, bond, habit) {
  if (!view) return "";
  const row = (name, value) => `<div class="deep-stat"><span>${esc(name)}</span><strong>${esc(value)}</strong></div>`;
  return `<section class="npc-depth public-npc" data-deep="npc-profile"><p>${esc(view.knownProfession || "Mesleği hakkında henüz konuşmadınız.")}</p>${view.knownHome ? `<p>Yaşadığı çevre: ${esc(districtNames[view.knownHome] || view.knownHome)}</p>` : ""}${view.goalSummary ? `<p>${esc(view.goalSummary)}</p>` : ""}<p><b>Uygunluğu:</b> ${esc(label(view.availability) || "Görüşme teklifinde takvimine bakar.")}</p><div class="deep-stats">${bond ? row("Tanışıklık", bond.familiarity) + row("Karşılıklılık", bond.reciprocity) + row("Çatışma", bond.conflict) : ""}${row("Saygı", Math.round(social?.respect || 0))}${row("Kırgınlık", Math.round(social?.resentment || 0))}</div>${habit?.today !== undefined ? `<p class="tiny">Bugün ${habit.today} · ${habit.streak || 0} gün üst üste</p>` : ""}${habit?.reason || habit?.summary ? `<p class="tiny">${esc(habit.reason || habit.summary)}</p>` : ""}<details class="knowledge-file"><summary>Duydukların ve gördüklerin${view.observedChanges?.length ? ` <span class="count">${view.observedChanges.length}</span>` : ""}</summary>${
    view.observedChanges?.length
      ? `<ol>${view.observedChanges
          .slice(-8)
          .reverse()
          .map((c) => `<li><b>${Math.floor(c.at / 1440) + 1}. gün</b> ${esc(c.text)}</li>`)
          .join("")}</ol>`
      : "<p>Bir değişiklik ancak sana ulaştığında bu dosyaya girer.</p>"
  }</details>${view.offers?.length ? `<ul class="npc-offers">${view.offers.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>` : ""}</section>`;
}

export const INTENTS = [
  { id: "all", label: "Seçeneklerimi keşfet", categories: [] },
  { id: "earn", label: "Gelirimi artır", categories: ["work", "business"] },
  { id: "connect", label: "Birine zaman ayır", categories: ["social", "calendar"] },
  { id: "learn", label: "Kendimi geliştir", categories: ["education", "project"] },
  { id: "balance", label: "Bütçemi toparla", categories: ["finance", "household"] },
  { id: "care", label: "Kendime bak", categories: ["life", "household"] },
  { id: "build", label: "Bir proje büyüt", categories: ["project", "business"] },
];
export function renderIntentComposer({
  intent,
  query,
  npcId,
  location,
  results,
  npcs,
  districts,
  actionCard,
  fallbackActions = [],
  canSchedule = true,
}) {
  const localCategory = {
    earn: /^district:(?:apply|shift|quit)$/,
    connect: /^district:meet:/,
    care: /^world:(?:meal|rest)$/,
  };
  const chosen = INTENTS.find((i) => i.id === intent) || INTENTS[0];
  const matched = chosen.categories.length
    ? results.filter(
        (a) =>
          chosen.categories.includes(a.category) ||
          localCategory[intent]?.test(a.id) ||
          (intent === "connect" && a.id.startsWith("calendar:")),
      )
    : results;
  const alternatives = matched.some((a) => !a.disabled)
    ? []
    : fallbackActions
        .filter(
          (a) => !a.disabled && !a.id.startsWith("schedule:") && !a.id.startsWith("calendar:"),
        )
        .slice(0, 3);
  const ordered = [
    ...matched.filter((a) => !a.disabled),
    ...matched.filter((a) => a.disabled),
  ].slice(0, 12);
  return `<section class="intent-composer" data-intent="composer"><form id="intent-form" role="search"><label class="field search-field" data-localized><span class="sr-only">${esc(say("Eylem ara", "Search moves", "Szukaj ruchu"))}</span><input name="query" type="search" enterkeyhint="search" autocomplete="off" value="${esc(query)}" maxlength="60" placeholder="${esc(say("İş, ders, borç…", "Work, lesson, debt…", "Praca, lekcja, dług…"))}"><button class="primary" type="submit" data-localized>${icon("search")}<span>${esc(say("Bul", "Find", "Szukaj"))}</span></button></label><details class="intent-filters" data-fold="intent-filters" ${intent !== "all" || npcId || location ? "open" : ""}><summary data-localized>${esc(say("Kişi, semt ve niyete göre süz", "Filter by person, district and intent", "Filtruj według osoby, dzielnicy i zamiaru"))}</summary><div class="intent-fields"><label class="field"><span data-localized>${esc(say("Niyetin", "What for", "Zamiar"))}</span><select name="intent">${INTENTS.map((i) => `<option value="${i.id}" ${intent === i.id ? "selected" : ""}>${esc(i.label)}</option>`).join("")}</select></label><label class="field">Bir kişi<select name="npcId"><option value="" data-localized>${esc(say("Herkes", "Anyone", "Ktokolwiek"))}</option>${options(npcs, npcId)}</select></label><label class="field"><span data-localized>${esc(say("Bir semt", "A district", "Dzielnica"))}</span><select name="location"><option value="">Bütün semtler</option>${options(districts, location)}</select></label></div></details></form>${intent === "connect" && canSchedule ? `<button class="primary" data-schedule-npc="${esc(npcId || npcs[0]?.id)}">Belirli bir zaman için görüşme öner</button>` : ""}<div class="intent-results"><div class="action-grid">${ordered.map((a) => actionCard(a, true)).join("") || '<div class="empty-state">Bu filtrelerle bir hamle yok. Kişi veya semt filtresini kaldır; gündelik bakım, iş ve eğitim seçeneklerini yeniden gör.</div>'}</div>${alternatives.length ? `<h3>Şimdi yapılabilecek diğer hamleler</h3><div class="action-grid">${alternatives.map((a) => actionCard(a, true)).join("")}</div>` : ""}</div></section>`;
}

export function renderWorldBulletin(view) {
  return `<section class="world-bulletin"><div class="population-strip">${(view.population || []).map((p) => `<article><strong>${esc(p.name || districtNames[p.district])}</strong><p>${esc(p.summary)}</p></article>`).join("")}</div>${
    view.feed?.length
      ? `<ol class="public-feed">${view.feed
          .slice(-6)
          .reverse()
          .map(
            (f) =>
              `<li><span>${Math.floor(f.at / 1440) + 1}. gün</span><p>${esc(f.text)}${f.source ? `<small>${esc(f.source)}</small>` : ""}</p></li>`,
          )
          .join("")}</ol>`
      : ""
  }</section>`;
}

export function renderLivingEconomy(view, section) {
  const data = view[section];
  if (!data) return "";
  if (section === "enterprise")
    return `<section class="deep-card">${heading("Sermaye, kapasite ve talep", "Capital, capacity and demand", "Kapitał, moce i popyt")}<p>${esc(data.summary)}</p><div class="deep-stats"><div class="deep-stat"><span>İşletme sermayesi</span><strong>${money(data.capital)}</strong></div><div class="deep-stat"><span>Malzeme / stok</span><strong>${data.stock}</strong></div><div class="deep-stat"><span>Hizmet kapasitesi</span><strong>${data.capacity}</strong></div><div class="deep-stat"><span>Talep</span><strong>${data.demand}%</strong></div></div></section>`;
  return `<section class="deep-card household-file">${heading("Evinin düzeni", "How your home runs", "Porządek w domu")}<p>${esc(data.summary)}</p>${data.maintenanceDue ? `<p class="tiny">Yaklaşan bakım: ${esc(data.maintenanceDue)}</p>` : ""}${data.assets?.length ? `<ul>${data.assets.map((a) => `<li><strong>${esc(a.name)}</strong><p>${esc(a.effect)}</p></li>`).join("")}</ul>` : ""}</section>`;
}
