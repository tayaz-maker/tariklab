import { money as formatMoney, say } from "./i18n.mjs";
/** Public-view presentation only. Every gameplay control resolves an engine descriptor. */
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const money = formatMoney;
const at = (v) =>
  `${Math.floor(v / 1440) + 1}. gün · ${String(Math.floor((v % 1440) / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
const names = {
  employment: "İş hayatı",
  housing: "Barınma",
  neighborhood: "Mahalle",
  transport: "Ulaşım",
  education: "Eğitim",
  friendship: "Arkadaşlık",
  romance: "Yakınlık",
  household: "Ortak yaşam",
  health: "Sağlık",
  debt: "Borç",
  enterprise: "İşletme",
  institutions: "Kurumlar",
};
const states = {
  active: "Karar bekliyor",
  pending: "Karar bekliyor",
  waiting: "Sonucu bekleniyor",
  resolved: "Karar verildi",
  complete: "Sonuçlandı",
  completed: "Sonuçlandı",
  expired: "Süresi doldu",
  stale: "Koşullar değişti",
  closed: "Kapandı",
  none: "Henüz yok",
  stable: "Düzen sürüyor",
  notice: "Ayrılık bildirimi",
  dispute: "Anlaşmazlık",
  open: "Açık",
  settled: "Hesap kapandı",
};
const heading = (tr, en, pl, tag = "h3") => `<${tag} data-localized>${esc(say(tr, en, pl))}</${tag}>`;
const cause = (value) =>
  String(value || "").replace(
    /ekip ihtiyacı (busy|quiet|balanced)/g,
    (_, id) => `ekip ihtiyacı ${{ busy: "yoğun", quiet: "sakin", balanced: "dengeli" }[id]}`,
  );
const list = (values) =>
  (values || [])
    .map((v) => (typeof v === "string" ? v : v.text || v.name || v.label || ""))
    .filter(Boolean);
const history = (items = []) =>
  items.length
    ? `<ol class="causal-history">${items
        .slice(-8)
        .reverse()
        .map(
          (h) =>
            `<li><time>${h.at !== undefined ? esc(at(h.at)) : `${h.day}. gün`}</time>${h.title ? `<strong>${esc(h.title)}</strong>` : ""}<p>${esc(h.text || h.message || h.outcome)}</p>${h.source ? `<small>${esc(h.source)}</small>` : ""}</li>`,
        )
        .join("")}</ol>`
    : '<p class="tiny">Yeni kararların ve ödemelerin burada iz bırakacak.</p>';
const metric = (label, value) =>
  `<div><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`;
const controls = (ids, actions, actionCard) =>
  actions
    .filter((a) => ids?.includes(a.id))
    .map((a) => actionCard(a, true))
    .join("");

/** City matters the player can settle here. With `elsewhere`, the ones that wait in the first three districts, folded into one line. */
export function renderSystemicEvents(view, actions, actionCard, { elsewhere = false } = {}) {
  const outOfReach = (e) => Boolean(e.actionIds?.length) && !actions.some((a) => e.actionIds.includes(a.id));
  const live = (view?.events || []).filter(
    (e) => (e.actionIds?.length || ["active", "pending", "waiting"].includes(e.status)) && outOfReach(e) === elsewhere,
  );
  if (!live.length) return "";
  const cards = live
    .map((e) => {
      const choices = controls(e.actionIds, actions, actionCard), results = list(e.consequences).filter((c) => cause(c) !== cause(e.why));
      return `<article class="systemic-card" data-systemic="${esc(e.id)}" tabindex="-1"><h3>${esc(e.title)}</h3><p class="causal-why">${esc(cause(e.why))}</p><div class="systemic-meta"><span>${esc(names[e.family] || "Şehir hayatı")}</span>${e.location ? `<span>${esc({ kadikoy: "Kadıköy", besiktas: "Beşiktaş", sisli: "Şişli" }[e.location] || e.location)}</span>` : ""}${e.deadline ? `<span>Son karar: ${esc(at(e.deadline))}</span>` : ""}${e.source ? `<span>Kaynak: ${esc(e.source)}</span>` : ""}${list(e.actors).length ? `<span>${list(e.actors).map(esc).join(" · ")}</span>` : ""}</div>${choices ? `<div class="action-grid systemic-choices">${choices}</div>` : ""}${results.length ? `<div class="causal-consequences"><ul>${results.map((c) => `<li>${esc(cause(c))}</li>`).join("")}</ul></div>` : ""}</article>`;
    })
    .join("");
  if (!elsewhere) return `<section class="systemic-events" aria-label="Koşullarından doğan şehir olayları">${cards}</section>`;
  return `<details class="reference elsewhere" data-fold="elsewhere"><summary data-localized>${esc(say("Kadıköy, Beşiktaş ya da Şişli'deyken karar verebileceklerin", "What you can decide while in Kadıköy, Beşiktaş or Şişli", "Co możesz rozstrzygnąć w dzielnicy Kadıköy, Beşiktaş lub Şişli"))} <b class="count">${live.length}</b></summary><div class="systemic-events">${cards}</div></details>`;
}

export function renderCausalHistory(view) {
  return `<section class="causal-ledger" data-emergent="history">${heading("Kararlarının sonuçları", "What your decisions led to", "Skutki twoich decyzji")}${history(view?.history)}</section>`;
}

export function renderHabits(view, category = "practice") {
  const items = view?.habits?.[category] || [];
  return items.length
    ? `<section class="habit-panel" data-emergent="habits"><h3>${category === "practice" ? "Gelişimin ritmi" : "İlişkilerde karşılıklı alan"}</h3><div class="habit-items">${items.map((h) => `<article><strong>${esc(h.name || h.label)}</strong>${h.today !== undefined ? `<span>Bugün ${h.today} · ${category === "practice" ? `Bu hafta ${h.week}` : `${h.streak || 0} gün üst üste`}</span>` : ""}<p>${esc(h.reason || h.summary || (category === "contacts" ? "Sık görüşmek tek başına güveni sınırsız artırmaz." : ""))}</p></article>`).join("")}</div></section>`
    : "";
}

export function renderPolicies(view, actions, { actionCard, recovery = "", planning = "" }) {
  const policy = view?.policy || {},
    groups = new Map();
  for (const a of actions.filter(
    (a) => a.category === "policy" && a.id.startsWith("policy:") && !a.id.startsWith("policy:day:"),
  )) {
    const field = a.id.split(":")[1];
    if (!groups.has(field)) groups.set(field, []);
    groups.get(field).push(a);
  }
  const labels = {
    meal: "Yemek düzeni",
    meals: "Yemek düzeni",
    commute: "Ulaşım tercihi",
    practice: "Gelişim odağı",
    practiceQuota: "Günlük pratik sayısı",
    business: "İşletme hizmeti",
    businessService: "İşletme hizmeti",
    householdChores: "Ortak ev işleri",
    autoWithdraw: "Nakit çekme",
    serviceQuota: "Günlük hizmet sınırı",
    bedtime: "Uyku saati",
  };
  const run = actions.filter((a) => a.id.startsWith("schedule:run:"));
  const selectedLabels = actions
    .filter(
      (a) =>
        a.category === "policy" &&
        a.disabled &&
        /seçili|zaten/.test(a.reason || "") &&
        ["meal", "commute", "practice", "bedtime"].includes(a.id.split(":")[1]),
    )
    .map((a) => a.label);
  const routine = view?.routine, fields = `<div class="policy-grid">${[...groups].map(([field, choices]) => `<label class="field">${esc(labels[field] || choices[0].description?.split(".")[0] || "Rutin tercihi")}<select data-policy-field="${esc(field)}" aria-label="${esc(labels[field] || field)}">${choices.map((a) => `<option value="${esc(a.id)}" ${String(policy[field]) === a.id.split(":").slice(2).join(":") || (a.disabled && /seçili|zaten|aynı/i.test(a.reason || "")) ? "selected" : ""} ${a.disabled && !/seçili|zaten|aynı/i.test(a.reason || "") ? "disabled" : ""}>${esc(a.label.replace(/^[^:]+:\s*/, ""))}</option>`).join("")}</select></label>`).join("")}</div><div class="policy-week"><p>Planın çalışacağı günler</p><div class="policy-days">${actions
    .filter((a) => a.id.startsWith("policy:day:"))
    .map(
      (a) =>
        `<button data-action="${esc(a.id)}" data-focus="action:${esc(a.id)}" aria-pressed="${!!policy.days?.[Number(a.id.split(":").at(-1))]}" ${a.disabled ? "disabled" : ""}>${esc(["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"][Number(a.id.split(":").at(-1))])}</button>`,
    )
    .join("")}</div></div>`;
  const trace = routine?.lastActions?.length || routine?.skipped?.length
    ? `<details class="routine-trace" data-fold="routine-trace"><summary>Son planın izi · ${routine.performedCount || 0} eylem</summary>${
        routine.lastActions?.length
          ? `<ol>${list(routine.lastActions)
              .map(
                (x) =>
                  `<li>${esc(actions.find((a) => a.id === x)?.label || { sleep: "Uyu ve yeni güne geç", cook: "Evde yemek hazırla", eat: "Dışarıda yemek ye", rest: "Dinlen", work: "Vardiyada çalış", study: "Ders çalış", groceries: "Erzak al" }[x] || x)}</li>`,
              )
              .join("")}</ol>`
          : ""
      }${
        routine.skipped?.length
          ? `<p>Atlanan işler</p><ul>${list(routine.skipped)
              .map((x) => `<li>${esc(x)}</li>`)
              .join("")}</ul>`
          : ""
      }</details>`
    : "";
  return `<section class="policy-desk" data-emergent="policy">${heading("Rutin", "Routine", "Rutyna")}<p data-localized>${esc(say("Yemek, uyku, iş ve alışverişi senin yerine yapar; bir karar gerektiğinde durur.", "Handles meals, sleep, work and shopping for you, and stops when a decision is needed.", "Zajmuje się posiłkami, snem, pracą i zakupami; zatrzymuje się, gdy trzeba zdecydować."))}</p>${selectedLabels.length ? `<p class="policy-current">${selectedLabels.map(esc).join(" · ")}</p>` : ""}${recovery}<div class="action-grid policy-run-controls">${run.map((a) => actionCard(a, true)).join("")}</div>${routine?.stopReason && !recovery ? `<p class="tiny">Son duruş: ${esc(routine.stopReason)}</p>` : ""}<details class="policy-prefs" data-fold="policy"><summary data-localized>${esc(say("Rutin tercihleri", "Routine preferences", "Ustawienia rutyny"))}</summary>${fields}${planning}</details>${trace}</section>`;
}

export function renderHousehold(view, actions, actionCard, selected = "") {
  if (!view) return "";
  const h = view.household,
    lease = view.lease;
  const invitations = actions.filter(
    (a) => h?.actionIds.includes(a.id) && a.id.startsWith("household:invite:"),
  );
  const chosen =
    invitations.find((a) => a.id === selected) ||
    invitations.find((a) => !a.disabled) ||
    invitations[0];
  const invitePicker = chosen
    ? `<div class="household-invite"><label class="field">Kiminle, hangi ev düzeni?<select data-household-choice>${invitations.map((a) => `<option value="${esc(a.id)}" ${chosen.id === a.id ? "selected" : ""}>${esc(a.label)}${a.disabled ? " · koşulları incele" : ""}</option>`).join("")}</select></label>${actionCard(chosen, true)}</div>`
    : "";

  return `<section class="household-board" data-life="household">${
    h
      ? `<article class="life-contract"><h3>${esc(h.title)}</h3>${h.memberName ? `<p>Ev arkadaşın: <b>${esc(h.memberName)}</b></p>` : "<p>Aynı ev, açık sorumluluklar. Uygun birini davet ettiğinde koşulları birlikte belirlersiniz.</p>"}${h.active ? `<div class="life-metrics">${metric("Kira payı", money(h.rentShare))}${metric("Fatura payı", money(h.utilityShare))}${metric("Emanet depozito", money(h.deposit))}${metric("Ödenmeyen pay", money(h.unpaidShare))}${metric("Senin sorumluluğun", h.playerDue ? `${h.playerDue}. gün` : "Güncel")}${metric("Ortak sorumluluk", h.memberDue ? `${h.memberDue}. gün` : "Güncel")}</div><p class="tiny">${esc(typeof h.chores === "string" ? h.chores : h.chores?.summary || "Ev işleri, kira ve faturalar ortak geçmişinizde tutulur.")}${h.noticeDay ? ` · Ayrılık günü: ${h.noticeDay}` : ""}</p>` : ""}<div class="action-grid">${invitePicker}${controls(
          h.actionIds?.filter((id) => !id.startsWith("household:invite:")),
          actions,
          actionCard,
        )}</div><details class="contract-history"><summary>Ortak hesap ve sorumluluk geçmişi</summary>${history(h.history)}</details></article>`
      : ""
  }${lease ? `<article class="life-contract" data-life="lease"><div class="contract-heading"><h3>${esc(lease.title)}</h3><span class="badge">${esc(states[lease.status] || lease.status)}</span></div><div class="life-metrics">${metric("Sözleşmedeki kira", money(lease.rent))}${metric("Gecikmiş kira", money(lease.arrears))}${metric("Yenileme", lease.renewDay ? `${lease.renewDay}. gün` : "—")}${metric("Ödeme", lease.dueDay ? `${lease.dueDay}. gün` : "—")}</div>${lease.planLabel ? `<p>${esc(lease.planLabel)}</p>` : ""}<div class="action-grid">${controls(lease.actionIds, actions, actionCard)}</div><details class="contract-history"><summary>Kontrat ve anlaşmazlık geçmişi</summary>${history(lease.history)}</details></article>` : ""}${view.obligations?.length ? `<article class="life-contract">${heading("Kapanmayan ortak hesaplar", "Open shared accounts", "Nierozliczone wspólne rachunki")}${view.obligations.map((o) => `<h4>${esc(o.name)} · ${money(o.amount)}</h4><div class="action-grid">${controls(o.actionIds, actions, actionCard)}</div>`).join("")}</article>` : ""}</section>`;
}

export function renderSecondaryProfile(n, actions, actionCard, picture = "") {
  return `<section class="contact-detail secondary-profile" data-life="secondary"><div class="profile-head" tabindex="-1"><span class="contact-avatar large">${picture}</span><div><h3>${esc(n.name)}</h3><p>${esc(n.role)}</p><p>${esc(n.availability)}</p></div></div><p>${esc(n.goal)}</p><p class="tiny">${esc([n.profession, { kadikoy: "Kadıköy", besiktas: "Beşiktaş", sisli: "Şişli" }[n.home] || n.home].filter(Boolean).join(" · "))}</p><div class="life-metrics">${metric("Güven", n.trust)}${metric("Tanışıklık", n.familiarity)}${metric("Çatışma", n.conflict)}${metric("Karşılıklılık", n.reciprocity)}</div><div class="action-grid">${controls(n.actionIds, actions, actionCard)}</div><div class="memory-note">${heading("Ortak hafızanız", "What you share", "Wasza wspólna pamięć", "h4")}${history(n.history)}</div></section>`;
}

/** What you are to each other, as a row of tags under the name. */
export function renderRoles(view, id, first = "") {
  const roles = view?.relationships?.find((x) => x.id === id)?.roles || [];
  return first || roles.length ? `<div class="role-chips">${first}${roles.map((r) => `<span class="badge" title="${esc(r.description)}">${esc(r.label)}</span>`).join("")}</div>` : "";
}

export function renderEmployer(view, actions, actionCard, more = "") {
  const e = view?.employer;
  return e
    ? `<section class="life-contract" data-life="employer"><h3>${esc(e.name)}</h3><p>${esc(e.need)} · ${esc(e.workload)}</p><div class="action-grid">${controls(e.actionIds, actions, actionCard)}</div><details class="contract-terms" data-fold="employer"><summary>${esc(e.terms)}</summary><div class="life-metrics">${metric("Ek süre", `${e.extraMinutes} dk`)}${metric("Ek kazanç", money(e.bonus))}${metric("Değerlendirme", `${e.reviewDay}. gün`)}</div>${more}</details><details class="contract-history" data-fold="employer-history"><summary>İş yeri geçmişin</summary>${history(e.history)}</details></section>`
    : "";
}

export function renderDistrictConditions(view, selected) {
  const d = view?.districts?.find((x) => x.id === selected);
  return d
    ? `<section class="district-condition" data-life="district"><div><h3>${esc(d.label)}</h3><p>${esc(d.description)}</p></div><ul>${(d.effects || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul><span class="tiny">${d.untilDay}. günde yeniden değerlendirilir.</span></section>`
    : "";
}

export function renderFirstFive(state) {
  if (Math.floor(state.time / 1440) > 6) return "";
  const steps = [
    {
      label: "Geçimini seç",
      copy: state.job ? "İş sözleşmen hazır." : "Semtindeki işi ve koşullarını incele.",
      done: !!state.job,
      tab: "work",
    },
    {
      label: "Günlük düzenini kur",
      copy: state.deep.routine.lastRun
        ? "Planını bir kez denedin."
        : "Yemek, ulaşım ve bütçe sınırını seç.",
      done: !!state.deep.routine.lastRun,
      tab: "plan",
    },
    {
      label: "Birine zaman ayır",
      copy: "Bir görüşme veya kişisel zaman planla.",
      done: !!state.calendar.entries.length,
      tab: "plan",
    },
    {
      label: "Bir yön belirle",
      copy: "Gerçek adımlarla ilerleyen bir proje aç.",
      done: !!state.living.projects.length,
      tab: "projects",
    },
  ];
  return `<details class="first-five" data-emergent="onboarding"><summary><span><b>İlk 5 dakikan</b> · ${steps.filter((x) => x.done).length}/4 adım</span></summary><div class="first-five-steps">${steps.map((x, i) => `<button data-tab="${x.tab}" class="guide-step"><b>${x.done ? "✓" : i + 1}</b><span><strong>${esc(x.label)}</strong><small>${esc(x.copy)}</small></span></button>`).join("")}</div></details>`;
}
