/**
 * The back of the torn leaf. Turkish wall calendars print a menu and a saying
 * there; this one also tells what the past week did. Sayings and dishes belong to
 * everybody; the wording here is our own.
 */
import { kacir, sec, soz, tarihParca } from "./dil.js?v=10";
import { ozetEtkiler } from "./ev.js?v=10";

const MENU = [
  ["Mercimek çorbası, etli nohut, pilav, turşu", "Lentil soup, chickpeas with meat, rice, pickles", "Zupa z soczewicy, ciecierzyca z mięsem, ryż, kiszonki"], ["Yayla çorbası, kıymalı ıspanak, yoğurt", "Yogurt soup, spinach with minced meat, yogurt", "Zupa jogurtowa, szpinak z mięsem mielonym, jogurt"],
  ["Tarhana çorbası, karnıyarık, bulgur pilavı", "Tarhana soup, stuffed aubergine, bulgur", "Zupa tarhana, faszerowany bakłażan, bulgur"], ["Ezogelin çorbası, izmir köfte, cacık", "Bride's soup, meatballs in sauce, cacık", "Zupa ezogelin, klopsiki w sosie, cacık"],
  ["Domates çorbası, zeytinyağlı fasulye, börek", "Tomato soup, green beans in olive oil, börek", "Zupa pomidorowa, fasolka w oliwie, börek"], ["Şehriye çorbası, kuru fasulye, pilav, soğan", "Noodle soup, white beans, rice, onion", "Zupa z makaronem, biała fasola, ryż, cebula"],
  ["Mantı, yoğurt, ayran", "Mantı with yogurt, ayran", "Mantı z jogurtem, ayran"], ["Balık, roka salatası, tahin helvası", "Fish, rocket salad, tahini halva", "Ryba, sałatka z rukoli, chałwa"],
  ["Hamsili pilav, turşu, komposto", "Anchovy rice, pickles, stewed fruit", "Ryż z sardelą, kiszonki, kompot"], ["Lahana sarması, yoğurt, revani", "Stuffed cabbage, yogurt, semolina cake", "Gołąbki, jogurt, revani"],
  ["Patates oturtma, pilav, ayran", "Potato and mince casserole, rice, ayran", "Zapiekanka z ziemniaków, ryż, ayran"], ["Menemen, taze ekmek, zeytin", "Menemen, fresh bread, olives", "Menemen, świeży chleb, oliwki"],
  ["Tavuk suyu çorba, fırında tavuk, pilav", "Chicken soup, roast chicken, rice", "Rosół, pieczony kurczak, ryż"], ["Pırasa, mercimekli köfte, limon", "Leeks in olive oil, lentil balls, lemon", "Pory w oliwie, klopsiki z soczewicy, cytryna"],
  ["Biber dolması, yoğurt, karpuz", "Stuffed peppers, yogurt, watermelon", "Faszerowana papryka, jogurt, arbuz"], ["Türlü, bulgur pilavı, cacık", "Vegetable stew, bulgur, cacık", "Gulasz warzywny, bulgur, cacık"],
  ["Pazı sarması, ayran, aşure", "Stuffed chard, ayran, Noah's pudding", "Zawijańce z botwiny, ayran, aşure"], ["Kısır, börek, demli çay", "Bulgur salad, börek, strong tea", "Kısır, börek, mocna herbata"],
  ["İşkembe çorbası, ciğer tava, soğan", "Tripe soup, fried liver, onion", "Flaki, smażona wątróbka, cebula"], ["Taze fasulye, pilav, şeftali", "Fresh beans, rice, peaches", "Fasolka szparagowa, ryż, brzoskwinie"],
  ["Etli bamya, pilav, turşu", "Okra with meat, rice, pickles", "Okra z mięsem, ryż, kiszonki"], ["Kabak mücver, yoğurt, üzüm", "Courgette fritters, yogurt, grapes", "Placki z cukinii, jogurt, winogrona"],
  ["Hünkârbeğendi, pilav, sütlaç", "Lamb on aubergine purée, rice, rice pudding", "Jagnięcina na purée z bakłażana, ryż, sütlaç"], ["Erişte, kompostolu pilav, hoşaf", "Home-made noodles, rice, dried fruit compote", "Domowy makaron, ryż, kompot z suszu"],
];
const SOZ = [
  ["Damlaya damlaya göl olur.", "Drop by drop, a lake is made.", "Kropla po kropli powstaje jezioro."], ["Acele işe şeytan karışır.", "The devil meddles in hurried work.", "W pośpiech wtrąca się diabeł."],
  ["Ayağını yorganına göre uzat.", "Stretch your legs only as far as your quilt.", "Wyciągaj nogi tak daleko, jak sięga kołdra."], ["Bir elin nesi var, iki elin sesi var.", "One hand is silent, two hands clap.", "Jedna ręka milczy, dwie klaszczą."],
  ["Bugünün işini yarına bırakma.", "Do not leave today's work for tomorrow.", "Nie zostawiaj dzisiejszej pracy na jutro."], ["Komşu komşunun külüne muhtaçtır.", "A neighbour may need even his neighbour's ash.", "Sąsiad potrzebuje nawet popiołu sąsiada."],
  ["Sakla samanı, gelir zamanı.", "Keep the straw, its day will come.", "Zachowaj słomę, przyjdzie jej czas."], ["Dost kara günde belli olur.", "A friend shows himself on a dark day.", "Przyjaciela poznasz w czarny dzień."],
  ["Taşıma su ile değirmen dönmez.", "A mill does not turn on carried water.", "Młyn nie ruszy na noszonej wodzie."], ["Tatlı dil yılanı deliğinden çıkarır.", "A sweet tongue brings the snake out of its hole.", "Słodkie słowo wywabi węża z nory."],
  ["Sabrın sonu selamettir.", "Patience ends in peace.", "Cierpliwość kończy się spokojem."], ["Gülü seven dikenine katlanır.", "Who loves the rose bears its thorn.", "Kto kocha różę, zniesie kolce."],
  ["Bir fincan kahvenin kırk yıl hatırı vardır.", "One cup of coffee is remembered for forty years.", "Filiżankę kawy pamięta się czterdzieści lat."], ["Ağaç yaşken eğilir.", "A tree bends while it is young.", "Drzewo gnie się, póki młode."],
  ["Su akar, yolunu bulur.", "Water flows and finds its way.", "Woda płynie i znajdzie drogę."], ["Az veren candan, çok veren maldan.", "Who gives little gives from the heart.", "Kto daje mało, daje od serca."],
  ["Üzüm üzüme baka baka kararır.", "Grapes darken by looking at each other.", "Winogrona ciemnieją, patrząc na siebie."], ["İki dinle, bir söyle.", "Listen twice, speak once.", "Dwa razy słuchaj, raz mów."],
  ["Güneş balçıkla sıvanmaz.", "You cannot plaster the sun with mud.", "Słońca nie zamalujesz gliną."], ["Mum dibine ışık vermez.", "A candle does not light its own foot.", "Świeca nie oświetla własnej podstawy."],
  ["Yuvarlanan taş yosun tutmaz.", "A rolling stone gathers no moss.", "Toczący się kamień nie obrasta mchem."], ["Zorla güzellik olmaz.", "Beauty cannot be forced.", "Nic pięknego na siłę."],
  ["Ne ekersen onu biçersin.", "You reap what you sow.", "Co zasiejesz, to zbierzesz."], ["Her yokuşun bir inişi vardır.", "Every climb has its way down.", "Każde podejście ma swoje zejście."],
];
export const gununMenusu = (week) => sec(MENU[week % MENU.length]);
export const gununSozu = (week) => sec(SOZ[(week * 7 + 3) % SOZ.length]);

/** `last` = { week, date, changes, lines: [ready text], money }. */
export function arkaYuz(last, { text, money }) {
  const t = tarihParca(last.date), several = last.sayi > 1;
  return `<div class="kagit-perde" data-kagit-kapat><section class="kagit-kart arka-yuz" role="dialog" aria-modal="true" aria-labelledby="kagit-baslik">
    <header><span>${t.gun} ${t.ay} ${t.yil}</span><button type="button" class="kapat" id="kagit-kapat" aria-label="${soz("Kapat", "Close", "Zamknij")}">×</button></header>
    <h2 id="kagit-baslik">${several ? soz(`Geçen ${last.sayi} hafta`, `The last ${last.sayi} weeks`, `Ostatnie ${last.sayi} tygodnie`) : soz("Geçen hafta", "Last week", "Miniony tydzień")}</h2>
    <p class="arka-etki">${ozetEtkiler(last, money, 8)}</p>
    ${last.lines.length ? `<ul class="arka-olan">${last.lines.map((line) => `<li>${text(line)}</li>`).join("")}</ul>` : `<p class="empty">${soz("Kayda değer bir şey olmadı.", "Nothing worth writing down.", "Nic wartego zapisania.")}</p>`}
    <dl class="arka-takvim"><div><dt>${soz("Bugün ne pişirsek", "What to cook today", "Co dziś ugotować")}</dt><dd>${kacir(gununMenusu(last.week))}</dd></div><div><dt>${soz("Atasözü", "Saying", "Przysłowie")}</dt><dd>${kacir(gununSozu(last.week))}</dd></div></dl></section></div>`;
}

const BASLIK = { tr: ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"], en: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"], pl: ["pn", "wt", "śr", "cz", "pt", "so", "nd"] };
/** The month on one sheet: today's week in red, promised weeks underlined, payday at the end. */
export function ayTakvimi(state, dueWeeks) {
  const t = tarihParca(state.time.date), days = new Date(Date.UTC(t.yil, t.ayNo, 0)).getUTCDate(), first = (new Date(Date.UTC(t.yil, t.ayNo - 1, 1)).getUTCDay() + 6) % 7, now = state.time.weekOfMonth;
  const weekOf = (day) => Math.min(4, Math.ceil(day / 7)), due = new Set(dueWeeks.map((week) => now + week - state.time.absoluteWeek));
  const cells = [...Array(first).fill("<td></td>"), ...Array.from({ length: days }, (_, i) => { const w = weekOf(i + 1); return `<td class="${w < now ? "gecti" : w === now ? "simdi" : ""}${due.has(w) ? " sozlu" : ""}${i + 1 === days ? " maas" : ""}">${i + 1}</td>`; })];
  while (cells.length % 7) cells.push("<td></td>");
  const rows = []; for (let i = 0; i < cells.length; i += 7) rows.push(`<tr>${cells.slice(i, i + 7).join("")}</tr>`);
  return `<table class="ay-takvimi"><caption>${t.ay} ${t.yil}</caption><thead><tr>${sec([BASLIK.tr, BASLIK.en, BASLIK.pl]).map((d) => `<th scope="col">${d}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>
    <p class="ay-aciklama"><span class="a-simdi">${soz("Bu hafta", "This week", "Ten tydzień")}</span><span class="a-sozlu">${soz("Beklenen iş", "Something is due", "Coś czeka")}</span><span class="a-maas">${soz("Ay sonu hesabı", "Month closes", "Koniec miesiąca")}</span></p>`;
}
