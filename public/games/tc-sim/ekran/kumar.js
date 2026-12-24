/** Every bet of the game on one screen: the two that a call can place and the tables of the back room. */
import { kunye } from "./parca.js?v=10";
import { soz } from "./dil.js?v=10";

/** What a bet pays, in a hundred: [times the stake, how often]. The rule itself is in js/wealth.js; a test compares the two. */
export const IHTIMALLER = [[0.5, 70], [0, 12], [2, 11], [3, 5], [5, 2]];
export const geriDonus = IHTIMALLER.reduce((sum, [times, share]) => sum + times * share, 0);
const KALEM = new Set(["Kaçak bahse gir", "Kumar masasına otur", "Bahis geri dönüşü", "Gambling payout"]);
/** What the pages of the account still remember about it. */
export const kumarHesabi = (state) => state.finances.ledger.filter((row) => row.category === "market" && KALEM.has(row.reason)).reduce((sum, row) => sum + row.amount, 0);

export function kumarHtml(state, { money, bets, tables, result = "" }) {
  const played = state.flags?.gamblingWeeks || 0, net = kumarHesabi(state);
  const say = [soz("Yarısı döner", "Half comes back", "Wraca połowa"), soz("Hepsi gider", "All of it goes", "Przepada wszystko"), soz("İki katı", "Twice the stake", "Dwa razy tyle"), soz("Üç katı", "Three times", "Trzy razy tyle"), soz("Beş katı", "Five times", "Pięć razy tyle")];
  return kunye({ simge: "zar", baslik: soz("Kasa hep kazanır", "The house always wins", "Kasyno zawsze wygrywa"), alt: played ? soz(`${played} kez oynadın.`, `You have played ${played} ${played === 1 ? "time" : "times"}.`, `Liczba zagranych razy: ${played}.`) : soz("Hiç oynamadın. En kârlı hâlin bu.", "You have never played. This is as far ahead as you will ever be.", "Nigdy nie grałeś(-aś). Lepiej już nie będzie."), tutar: played && net ? `${net > 0 ? "+" : "−"}${money(Math.abs(net))}` : "", tutarAlt: played && net ? soz("son hesap hareketlerinde", "in your recent account", "w ostatnich operacjach") : "" }) + `
    <section class="panel"><div class="panel-head"><h2>${soz("Oyna", "Play", "Zagraj")}</h2></div><div class="wealth-grid">${bets}</div>${result}</section>
    <section class="panel"><div class="panel-head"><h2>${soz("Yüz oyunda ne olur?", "What happens in a hundred bets?", "Co się dzieje na sto zakładów?")}</h2></div><div class="kumar-oran">${IHTIMALLER.map(([times, share], i) => `<div class="body-row${times < 1 ? " kotu" : ""}"><span>${say[i]}</span><i><b style="width:${share}%"></b></i><strong>${share}</strong></div>`).join("")}</div><p class="context-note">${soz(`Ortalama: yatırdığın her 100 liranın ${geriDonus} lirası geri gelir. Gerisi kasanın.`, `On average ${geriDonus} of every 100 lira you stake come back. The house keeps the rest.`, `Średnio wraca ${geriDonus} z każdych 100 postawionych lir. Resztę bierze kasyno.`)}</p></section>
    <section class="panel kumar-masa"><div class="panel-head"><h2>${soz("Masalar ve at yarışı", "Tables and horses", "Stoły i wyścigi konne")}</h2></div>${tables}</section>`;
}
