/**
 * A life on one line: money by year and the days that mattered. Drawn as plain
 * SVG from the yearly files the game already keeps.
 */
import { kacir, soz } from "./dil.js?v=10";

export function omurCizgisi(state, money) {
  const years = (state.yearlyHistory || []).slice(-60);
  if (years.length < 2) return "";
  const W = 640, H = 210, L = 8, R = 8, T = 26, B = 30, worth = years.map((y) => y.netWorth?.total ?? y.endingBalance), top = Math.max(1, ...worth), low = Math.min(0, ...worth);
  const x = (i) => L + (i / (years.length - 1)) * (W - L - R), y = (v) => T + (1 - (v - low) / (top - low)) * (H - T - B), line = worth.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const peak = worth.indexOf(top), marks = [];
  years.forEach((yr, i) => {
    const text = [yr.household?.milestones?.[0], yr.parenting?.births?.[0], yr.career?.milestones?.[0]].find(Boolean);
    if (text && (!marks.length || i - marks.at(-1).i >= 3)) marks.push({ i, text });
  });
  const every = Math.max(1, Math.ceil(years.length / 6));
  return `<figure class="omur"><figcaption><b>${soz("Hayatının çizgisi", "The line of your life", "Linia twojego życia")}</b><span>${soz("Net servet, yıl yıl", "Net worth, year by year", "Majątek netto rok po roku")}</span></figcaption>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${soz(`En yüksek ${years[peak].year} yılında ${money(top)}`, `Highest in ${years[peak].year}: ${money(top)}`, `Najwięcej w ${years[peak].year}: ${money(top)}`)}">
      ${low < 0 ? `<path d="M${L} ${y(0)}H${W - R}" stroke="#a9a290" stroke-dasharray="4 5"/>` : ""}<path d="${line}L${x(years.length - 1)} ${H - B}L${L} ${H - B}Z" fill="#f1eee5"/><path d="${line}" fill="none" stroke="#1c1b19" stroke-width="3" stroke-linejoin="round"/>
      ${marks.map((m) => `<circle cx="${x(m.i)}" cy="${y(worth[m.i])}" r="6" fill="#c8161d" stroke="#fdfcf8" stroke-width="2"><title>${kacir(m.text)}</title></circle>`).join("")}
      <text x="${Math.min(W - 90, Math.max(60, x(peak)))}" y="${Math.max(16, y(top) - 10)}" text-anchor="middle" class="omur-tepe">${money(top)}</text>
      ${years.map((yr, i) => (i % every === 0 || i === years.length - 1 ? `<text x="${x(i)}" y="${H - 9}" text-anchor="${i === 0 ? "start" : i === years.length - 1 ? "end" : "middle"}">${yr.year}</text>` : "")).join("")}</svg>
    ${marks.length ? `<ol class="omur-gunler">${marks.slice(-8).map((m) => `<li><b>${years[m.i].year}</b> ${kacir(m.text)}</li>`).join("")}</ol>` : ""}</figure>`;
}
