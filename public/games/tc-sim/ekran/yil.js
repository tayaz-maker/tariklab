/**
 * Lives that start in the past meet one large question every few years, and the
 * last of them is a page that reads the whole life back. The rules stay in
 * js/historical-scenarios.js; the text of the year comes from there as well.
 */
import { ikon } from "./ikon.js?v=10";
import { yilMetni } from "./metin.js?v=10";
import { kacir, katalog, sec, soz, tarihParca } from "./dil.js?v=10";

const SECIM = {
  work: ["is", ["İşine asıl", "Focus on work", "Postaw na pracę"], ["Kariyerin ve paran artar, bedenin yorulur.", "Career and money grow, your body tires.", "Rośnie kariera i pieniądze, ciało się męczy."]],
  study: ["okul", ["Oku, öğren", "Study and learn", "Ucz się"], ["Eğitimin ilerler, enerjin azalır.", "Your education moves on, your energy drops.", "Wykształcenie rośnie, energia spada."]],
  save: ["para", ["Para biriktir", "Save money", "Oszczędzaj"], ["Kenarda paran olur, bugün kısarsın.", "Money for later, less for today.", "Pieniądze na później, mniej na dziś."]],
  family: ["aile", ["Ailene yakın dur", "Stay close to family", "Bądź blisko rodziny"], ["Bağınız güçlenir, zamanını ve paranı alır.", "The bond grows; it takes time and money.", "Więź rośnie, kosztem czasu i pieniędzy."]],
  move: ["kamyon", ["Yeni bir yere açıl", "Try a new place", "Spróbuj nowego miejsca"], ["Yeni kapılar açılır, eskisinden uzaklaşırsın.", "New doors open, old ones move away.", "Nowe drzwi się otwierają, stare się oddalają."]],
  rest: ["dinlen", ["Yükünü azalt", "Lighten your load", "Zwolnij"], ["Sağlığın düzelir, kariyerin biraz bekler.", "Your health improves, your career waits.", "Zdrowie się poprawia, kariera czeka."]],
};
export const YIL_SECIMLERI = Object.keys(SECIM);

/** The question of the year. It takes the place of the weekly suggestions until it is answered. */
export function yilKarari(event) {
  const [title, body] = yilMetni(event) || [katalog(event.title), katalog(event.body)];
  const link = (source) => `<a href="${kacir(source.url)}" target="_blank" rel="noopener noreferrer">${kacir(source.title)}</a>`;
  const note = event.sources?.length ? `${soz("Kaynak", "Source", "Źródło")}: ${event.sources.map((source) => `${link(source)} (${kacir(source.role)}, ${kacir(source.date)})`).join(", ")}` : event.kind === "future" ? soz("Kurgu yaşam kararı. Bu yıllar henüz yaşanmadı, olabilecek bir gelecek anlatılıyor.", "Fictional life decision. These years have not happened yet; this is one possible future.", "Fikcyjna decyzja. Te lata jeszcze się nie wydarzyły; to jedna z możliwych przyszłości.") : soz("Kurgu yaşam kararı. Gerçek bir tarih olayını anlatmaz.", "Fictional life decision. It does not describe a real historical event.", "Fikcyjna decyzja. Nie opisuje prawdziwego wydarzenia.");
  return `<section class="historical-event yil-karari" aria-labelledby="historical-event-title"><header><span class="yil-yaprak">${event.year}</span><div><h2 id="historical-event-title">${kacir(title)}</h2><p>${kacir(body)}</p></div></header>
    <p class="yil-soru">${soz("Bu yıl en çok neye ağırlık vereceksin?", "What will matter most to you this year?", "Co będzie dla ciebie najważniejsze w tym roku?")} <small>${soz("Sonucunu yaklaşık bir yıl içinde görürsün.", "You will see the result in about a year.", "Skutek zobaczysz za około rok.")}</small></p>
    <div class="historical-choice-grid">${event.choices.map((choice) => { const [simge, ad, ne] = SECIM[choice.id] || SECIM.rest; return `<button type="button" class="button historical-choice" data-scenario-choice="${choice.id}">${ikon(simge)}<span><strong>${sec(ad)}</strong><small>${sec(ne)}</small></span></button>`; }).join("")}</div>
    <p class="historical-citations">${note}</p></section>`;
}

/** The last page of a life that ran to its closing date. */
export function yasamOzeti(result, endDate, { money, cizgi = "" }) {
  const d = tarihParca(endDate), cell = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
  return `<section class="historical-result" aria-labelledby="historical-result-title"><header><span class="yil-yaprak">${d.yil}</span><div><h2 id="historical-result-title">${soz("Takvimin son yaprağı", "The last leaf of the calendar", "Ostatnia kartka kalendarza")}</h2><p>${soz(`${d.gun} ${d.ay} ${d.yil} geldi. Bu hayat burada bitiyor.`, `It is ${d.gun} ${d.ay} ${d.yil}. This life ends here.`, `Jest ${d.gun} ${d.ay} ${d.yil}. To życie kończy się tutaj.`)}</p></div></header>
    <dl class="historical-result-grid">${cell(soz("Birikimin", "Your savings", "Oszczędności"), money(result.balance || 0))}${cell(soz("Sağlığın", "Health", "Zdrowie"), `${result.health || 0}/100`)}${cell(soz("Kariyerin", "Career", "Kariera"), `${result.career || 0}/100`)}${cell(soz("Aile bağın", "Family bond", "Więź z rodziną"), `${result.family || 0}/100`)}${cell(soz("Büyük kararların", "Big decisions", "Wielkie decyzje"), result.decisions || 0)}</dl>${cizgi}</section>`;
}

/** One line about a life that began in the past. */
export function yilSeridi(scenario, endDate) {
  const from = tarihParca(scenario.startDate), to = tarihParca(endDate), n = scenario.history?.length || 0;
  return `<p class="historical-strip">${soz(`Bu hayat ${from.yil} yılında başladı, ${to.gun} ${to.ay} ${to.yil} günü biter. Şimdiye kadar ${n} büyük karar verdin.`, `This life began in ${from.yil} and ends on ${to.gun} ${to.ay} ${to.yil}. Big decisions so far: ${n}.`, `To życie zaczęło się w ${from.yil} roku i kończy się ${to.gun} ${to.ay} ${to.yil}. Wielkich decyzji dotąd: ${n}.`)}</p>`;
}
