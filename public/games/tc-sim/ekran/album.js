/**
 * A life on one line: money by year and the days that mattered. Drawn as plain
 * SVG from the yearly files the game already keeps.
 */
import { buyukGunler, omurDefteri } from "../js/omur-defteri.js?v=10";
import { kacir, katalog, soz } from "./dil.js?v=10";

export function omurCizgisi(state, money) {
  const years = omurDefteri(state);
  if (years.length < 2) return "";
  const W = 640, H = 210, L = 8, R = 8, T = 26, B = 30, worth = years.map((y) => y.s), top = Math.max(1, ...worth), low = Math.min(0, ...worth);
  const x = (i) => L + (i / (years.length - 1)) * (W - L - R), y = (v) => T + (1 - (v - low) / (top - low)) * (H - T - B), line = worth.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const peak = worth.indexOf(Math.max(...worth)), marks = [];
  for (const day of buyukGunler(state, 8)) marks.push({ i: years.findIndex((yr) => yr.y === day.yil), text: day.metin });
  const every = Math.max(1, Math.ceil(years.length / 6));
  return `<figure class="omur"><figcaption><b>${soz("Hayatının çizgisi", "The line of your life", "Linia twojego życia")}</b><span>${soz("Net servet, yıl yıl", "Net worth, year by year", "Majątek netto rok po roku")}</span></figcaption>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${soz(`En yüksek ${years[peak].y} yılında ${money(worth[peak])}`, `Highest in ${years[peak].y}: ${money(worth[peak])}`, `Najwięcej w ${years[peak].y}: ${money(worth[peak])}`)}">
      <defs><linearGradient id="omur-isik" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1c47e" stop-opacity=".42"/><stop offset="1" stop-color="#f1c47e" stop-opacity=".03"/></linearGradient></defs>${low < 0 ? `<path d="M${L} ${y(0)}H${W - R}" stroke="#8d8577" stroke-dasharray="4 5"/>` : ""}<path d="${line}L${x(years.length - 1)} ${H - B}L${L} ${H - B}Z" fill="url(#omur-isik)"/><path d="${line}" fill="none" stroke="#f1c47e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${marks.map((m) => `<circle cx="${x(m.i)}" cy="${y(worth[m.i])}" r="6" fill="#d5262d" stroke="#f5eee1" stroke-width="2"><title>${kacir(katalog(m.text))}</title></circle>`).join("")}
      <text x="${Math.min(W - 90, Math.max(60, x(peak)))}" y="${Math.max(16, y(worth[peak]) - 10)}" text-anchor="middle" class="omur-tepe">${money(worth[peak])}</text>
      ${years.map((yr, i) => ((i % every === 0 && years.length - 1 - i >= every * 0.6) || i === years.length - 1 ? `<text x="${x(i)}" y="${H - 9}" text-anchor="${i === 0 ? "start" : i === years.length - 1 ? "end" : "middle"}">${yr.y}</text>` : "")).join("")}</svg>
    ${marks.length ? `<ol class="omur-gunler">${marks.map((m) => `<li><b>${years[m.i].y}</b> ${kacir(katalog(m.text))}</li>`).join("")}</ol>` : ""}</figure>`;
}
