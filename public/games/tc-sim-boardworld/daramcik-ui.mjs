// Mahalle & Gece sekmesi: Daramcık paketinin tezgâhları kompakt kartlar olarak.
// Düğmeler ortak data-action akışını kullanır; süre, takvim çakışması ve kapalılık nedeni motordan gelir.
const ORDER = [
  ["icerisi"],
  [
    "canta",
    "komsu",
    "carsi",
    "rihtim",
    "tekel",
    "eczane",
    "pazar",
    "hamam",
    "saha",
    "kedi",
    "tramvay",
    "soba",
  ],
  ["kumar", "gece", "torbaci", "silah", "suc", "ganyan", "av"],
  ["karakol", "avukat", "muhtar", "daire", "ibadet"],
  ["sarraf", "borsa"],
];
const GROUPS = [
  "İçerisi",
  "Mahalle hayatı",
  "Gece ve yeraltı · 18+",
  "Kurumlar ve hukuk",
  "Para ve yatırım",
];
// Açılan kartlar yeniden çizimde açık kalır.
const OPEN = new Set(["icerisi", "canta", "komsu", "kumar", "suc"]);
if (typeof globalThis.document?.addEventListener === "function")
  globalThis.document.addEventListener(
    "toggle",
    (event) => {
      const card = event.target;
      if (!card?.classList?.contains("daramcik-card")) return;
      if (card.open) OPEN.add(card.dataset.section);
      else OPEN.delete(card.dataset.section);
    },
    true,
  );
const duration = (m) =>
  !m ? "Anında" : m >= 60 ? `${Math.floor(m / 60)} sa${m % 60 ? ` ${m % 60} dk` : ""}` : `${m} dk`;

export function renderDaramcikPanel({ view, actions, esc, sectionHeader }) {
  const byId = new Map(view.sections.map((s) => [s.id, s]));
  const own = actions.filter((a) => a.category === "daramcik");
  const card = (section) => {
    const list = own.filter((a) => a.section === section.id);
    const lines = section.lines?.length
      ? `<dl class="daramcik-lines">${section.lines.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`
      : "";
    const buttons = list.length
      ? `<div class="daramcik-actions">${list
          .map((a) => {
            const label = a.label.slice(section.title.length + 3) || a.label;
            return `<button class="secondary daramcik-act" data-action="${esc(a.id)}" data-focus="action:${esc(a.id)}" ${a.disabled ? "disabled" : ""} title="${esc(a.disabled ? a.reason : duration(a.minutes))}"><span>${esc(label)}</span><small>${esc(a.disabled ? a.reason : duration(a.minutes))}</small></button>`;
          })
          .join("")}</div>`
      : "";
    const closed = section.closed ? `<p class="action-reason">${esc(section.closed)}</p>` : "";
    return `<details class="daramcik-card" data-section="${esc(section.id)}" ${OPEN.has(section.id) ? "open" : ""}><summary><strong>${esc(section.title)}</strong>${section.closed ? `<span class="tiny">${esc(section.closed)}</span>` : ""}</summary><p class="tiny">${esc(section.sub)}</p>${section.note ? `<p class="tiny daramcik-note">${esc(section.note)}</p>` : ""}${closed}${lines}${buttons}</details>`;
  };
  const groups = ORDER.map((ids, i) => {
    const cards = ids.map((id) => byId.get(id)).filter(Boolean);
    return cards.length
      ? `<section class="daramcik-group"><h3>${esc(GROUPS[i])}</h3>${cards.map(card).join("")}</section>`
      : "";
  }).join("");
  const feed = view.feed.length
    ? `<section class="daramcik-group"><h3>${esc("Mahallede konuşulanlar")}</h3><ul class="daramcik-feed">${view.feed
        .slice()
        .reverse()
        .map((x) => `<li>${esc(x.text)}</li>`)
        .join("")}</ul></section>`
    : "";
  return `${sectionHeader("DARAMCIK", "Mahalle & Gece", "Tekel, eczane, pazar, hamam, halı saha, tramvay; gece Keten Sokak'ın arka kapısı. Her şeyin bir saati, bir bedeli ve bir izi var.")}${groups}${feed}`;
}
