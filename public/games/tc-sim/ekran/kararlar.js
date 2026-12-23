/** All weekly decisions on labelled shelves, each with a plain sentence and its price. */
import { ikon } from "./ikon.js?v=10";
import { RAFLAR, etkiHtml, etkiler, kararKarti, rafAdi } from "./karar.js?v=10";

/** `check` asks the rules, `text` escapes and converts period money, `tags` prints the long-term marks, `gorsel` draws the picture of the card. */
export function kararlarHtml(decisions, { check, text, money, tags, gorsel = (id, card) => `<span class="oneri-simge s-${card.raf}">${ikon(card.simge)}</span>` }) {
  const shelves = new Map(Object.keys(RAFLAR).map((id) => [id, []]));
  for (const decision of decisions) shelves.get(kararKarti(decision.id).raf).push(decision);
  return [...shelves].filter(([, list]) => list.length).map(([id, list]) => {
    const body = `<div class="raf-liste">${list.map((decision) => {
      const card = kararKarti(decision.id), rule = check(decision), effects = etkiHtml(etkiler(decision.detail, decision.id), money, 4);
      return `<button class="button decision" data-decision="${decision.id}" ${rule.ok ? "" : "disabled"} title="${text(rule.reason || "")}">${gorsel(decision.id, card)}<span class="karar-ad"><strong>${text(decision.title)}</strong><small>${text(card.metin || decision.detail)}</small>${rule.ok ? "" : `<em>${text(rule.reason || "")}</em>`}</span><span class="karar-etki">${effects}${tags(decision)}</span></button>`;
    }).join("")}</div>`;
    // Risk stays folded: it is there, but nobody should meet it by accident.
    return id === "risk" ? `<details class="raf raf-risk"><summary>${rafAdi(id)}<span>${list.length}</span></summary>${body}</details>` : `<section class="raf"><h3>${rafAdi(id)}</h3>${body}</section>`;
  }).join("");
}
