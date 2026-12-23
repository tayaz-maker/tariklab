/**
 * The last page. The room is still there, somebody is missing from it, and the
 * life is read back from what the game kept: faces, people, days and what is left.
 */
import { childAge } from "../js/parenthood.js?v=10";
import { cocukGorunumu, gorunumOf, oyuncuGorunumu } from "./gorunum.js?v=10";
import { omurCizgisi } from "./album.js?v=10";
import { portre } from "./portre.js?v=10";
import { duvarRengi, evDonemi, evinTarifi, sahneBagla } from "./sahne.js?v=10";
import { kacir, katalog, sec, soz } from "./dil.js?v=10";

const HUKUM = {
  balanced: ["Dengeli bir hayat", "A balanced life", "Życie w równowadze"], "successful-but-alone": ["Başarılı ama yalnız", "Successful but alone", "Sukces w samotności"], "simple-with-strong-bonds": ["Sade bir hayat, güçlü bağlar", "A simple life with strong bonds", "Proste życie, mocne więzi"],
  "financially-secure": ["Kimseye muhtaç olmadan", "Never in need", "Bez trosk o pieniądze"], "wealthy-but-burned-out": ["Para kaldı, beden yoruldu", "The money stayed, the body tired", "Pieniądze zostały, ciało się zmęczyło"], "burned-out": ["Çok yorulmuş bir hayat", "A life that wore itself out", "Życie bardzo zmęczone"], "debt-burdened": ["Borcun gölgesinde bir hayat", "A life in the shadow of debt", "Życie w cieniu długu"],
};
const yasinda = (state, age) => oyuncuGorunumu({ ...state, player: { ...state.player, age } });

export function yasamSonu(state, report, heirs, money) {
  const born = report.year - report.age, start = Math.min(18, report.age), ages = [...new Set([0, 1, 2, 3].map((i) => Math.round(start + ((report.age - start) * i) / 3)))], outcome = HUKUM[report.lifeDossier?.outcome];
  const faces = ages.map((age) => `<li><span class="vesika">${portre(yasinda(state, age))}</span><b>${age}</b><small>${born + age}</small></li>`).join("");
  const kids = (state.parenthood?.children || []).map((c) => ({ ad: c.name, look: cocukGorunumu(state, c, childAge(state, c)), bag: c.relationship?.closeness ?? 50, ne: soz("Çocuğun", "Your child", "Twoje dziecko") }));
  const NE = { anne: ["Annen", "Your mother", "Mama"], baba: ["Baban", "Your father", "Tata"], kardes: ["Kardeşin", "Your sibling", "Rodzeństwo"] };
  const people = state.people.map((p) => ({ id: p.id, ad: p.name, look: gorunumOf(state, p.id), bag: state.relationships?.[p.id] ?? 0, gitti: p.deceased, ne: p.id === state.social?.currentPartnerNpcId ? soz("Partnerin", "Your partner", "Twój partner") : NE[p.id] ? sec(NE[p.id]) : katalog(p.relationType || "") }));
  const partner = people.filter((p) => p.id === state.social?.currentPartnerNpcId), rest = people.filter((p) => !partner.includes(p)).sort((a, b) => b.bag - a.bag), near = [...partner, ...kids, ...rest].slice(0, 6);
  const row = (label, value) => `<p class="open-case"><b>${label}</b><span>${value}</span></p>`, e = report.estate || {};
  const left = [row(soz("Nakit", "Cash", "Gotówka"), money(e.cash || 0)), e.bank ? row(soz("Bankada", "In the bank", "W banku"), money(e.bank)) : "", e.investments ? row(soz("Yatırım", "Investments", "Inwestycje"), money(e.investments)) : "", e.property ? row(soz("Ev ve arsa", "Property", "Nieruchomości"), money(e.property)) : "", e.vehicle || e.durables ? row(soz("Araç ve eşya", "Car and belongings", "Auto i rzeczy"), money((e.vehicle || 0) + (e.durables || 0))) : "", e.obligations ? row(soz("Borçlar", "Debts", "Długi"), `−${money(e.obligations)}`) : "", row(soz("Kalan", "What remains", "Zostaje"), `<strong>${money(Math.max(0, e.net || 0))}</strong>`), ...(e.shares || []).map((s) => row(kacir(s.name), money(s.amount)))].join("");
  return `<header class="son-ust"><div class="son-sahne" data-oda="son" aria-hidden="true"></div><h1>${kacir(report.name)}</h1><p>${born} – ${report.year}</p></header>
    <section class="son-hukum"><h2>${outcome ? sec(outcome) : soz("Bir ömür tamamlandı", "A life is complete", "Życie dobiegło końca")}</h2><p>${soz(`${report.age} yıl yaşadın. Ölüm nedeni: ${kacir(report.cause.toLocaleLowerCase("tr"))}.`, `You lived ${report.age} years. Cause of death: ${kacir(katalog(report.cause).toLowerCase())}.`, `Życie trwało ${report.age} lat. Przyczyna śmierci: ${kacir(katalog(report.cause).toLowerCase())}.`)}</p><ol class="son-yuzler">${faces}</ol></section>
    ${heirs.length ? `<section class="panel"><h2>${soz("Hayat devam ediyor", "Life goes on", "Życie toczy się dalej")}</h2><p class="context-note">${soz("Yetişkin çocuklarından biriyle devam edebilirsin. Bu seçim geri alınmaz.", "You can go on as one of your grown children. This choice cannot be undone.", "Możesz grać dalej jako jedno z dorosłych dzieci. Tego wyboru nie da się cofnąć.")}</p><div class="son-varis">${heirs.map((c) => `<button type="button" class="button" data-successor="${kacir(c.id)}"><span class="vesika">${portre(cocukGorunumu(state, c, childAge(state, c)))}</span><span><b>${kacir(c.name)}</b><small>${soz(`${childAge(state, c)} yaşında, onunla devam et`, `${childAge(state, c)} years old, go on`, `${childAge(state, c)} lat, graj dalej`)}</small></span></button>`).join("")}</div></section>` : `<section class="panel"><p class="context-note">${soz("Uygun yetişkin çocuk yok. Bu hayatın hikâyesi burada bitiyor.", "There is no grown child to go on with. The story of this life ends here.", "Nie ma dorosłego dziecka, które mogłoby grać dalej. Ta historia kończy się tutaj.")}</p></section>`}
    <section class="panel">${omurCizgisi(state, money)}</section>
    <section class="panel"><h2>${soz("Yanında olanlar", "Those who were there", "Ci, którzy byli przy tobie")}</h2><ul class="son-yakinlar">${near.map((p) => `<li${p.gitti ? ' class="gitti"' : ""}><span class="vesika">${portre(p.look)}</span><span><b>${kacir(p.ad)}</b><small>${kacir(p.ne)}</small><i class="yakinlik" style="--v:${Math.max(0, Math.min(100, p.bag))}%"></i></span></li>`).join("")}</ul></section>
    <section class="panel"><h2>${soz("Geriye kalan", "What is left", "Co zostaje")}</h2>${left}<p class="context-note">${soz("Basitleştirilmiş bir paylaşımdır. Borç çocuklarına geçmez.", "This is a simplified split. Debts do not pass to your children.", "To uproszczony podział. Długi nie przechodzą na dzieci.")}</p><button type="button" class="button button-primary" data-open-main>${soz("Yeni bir hayat başlat", "Start a new life", "Zacznij nowe życie")}</button></section>`;
}

/** The room at dusk, without the player. */
export function sonBagla(root, state) {
  const frame = root?.querySelector?.('[data-oda="son"]');
  if (!frame) return;
  const d = evinTarifi(state);
  sahneBagla(frame, { ...d, people: d.people.filter((p) => p.id !== "sen"), gun: 0.93, tv: false }, { pay: [0, 60, 0, Math.round(frame.clientHeight * 0.26)] });
}
export const sonRengi = (state) => duvarRengi(evDonemi(state));
