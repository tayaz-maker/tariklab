/**
 * The first screen. A saved life shows its own home, exactly as it was left; a
 * new one is set up in front of a living room that follows the chosen year and
 * the chosen person. Nothing is stored here: the form is read by js/app.js.
 */
import { createNewGame } from "../js/state.js?v=10";
import { chooseEightiesStartYear } from "../js/historical-scenarios.js?v=10";
import { economyYear, formatPeriodMoney } from "../js/period-economy.js?v=10";
import { duvarRengi, evinTarifi, sahne, sahneBagla } from "./sahne.js?v=10";
import { gorunumOf } from "./gorunum.js?v=10";
import { ikon } from "./ikon.js?v=10";
import { portre } from "./portre.js?v=10";
import { kacir, paraDili, sec, soz, tarihParca } from "./dil.js?v=10";

const yaprakIc = (iso) => { const t = tarihParca(iso); return `<span class="yaprak-ust">${t.ay}</span><span class="yaprak-gun">${t.gun}</span><span class="yaprak-ad">${t.gunAdi}</span><span class="yaprak-emir">${t.yil}</span>`; };
const cerceve = (ic, { form = false, renk = "" } = {}) => `<main class="start-wrap"><div class="acilis${form ? " kuruluyor" : ""}"${renk ? ` style="--duvar:${renk}"` : ""}>
    <a class="start-exit" href="/">${ikon("geri")}<span>${soz("Oyunlar", "Games", "Gry")}</span></a>
    <div class="acilis-ad"><h1 id="start-title">TC SIM</h1><p>${soz("On sekizinde başla, bir ömür yaşa.", "Start at eighteen, live a whole life.", "Zacznij w wieku osiemnastu lat i przeżyj całe życie.")}</p></div>
    <div class="acilis-sahne" aria-hidden="true"><div class="acilis-oda" data-oda="acilis"></div></div>
    <div class="acilis-kart"><div class="yaprak" data-yaprak aria-hidden="true"></div><section class="start-card" aria-labelledby="start-title">${ic}</section></div></div></main>`;

/** The home of a life that waits, or an invitation to begin one. */
export function acilisHtml({ slots, active, sonuc }) {
  const life = sonuc.ok ? sonuc.state : null, t = life && tarihParca(life.time.date || `${life.time.year}-01-01`), broken = !life && sonuc.message && !/^Henüz kayıt yok/.test(sonuc.message);
  const person = life ? `<div class="devam"><span class="vesika">${portre(gorunumOf(life, "sen"))}</span><span><b>${kacir(life.player.name)}</b><small>${soz(`${life.player.age} yaşında, ${t.gun} ${t.ay} ${t.yil}`, `${life.player.age} years old, ${t.gun} ${t.ay} ${t.yil}`, `${life.player.age} lat, ${t.gun} ${t.ay} ${t.yil}`)}</small></span></div>
      <button class="button button-primary buyuk" id="continue-game">${soz("Devam et", "Continue", "Graj dalej")}</button>` : `<p class="acilis-soz">${soz("Haftada 7–8 işe vaktin var: iş, okul, aile, aşk, para. Hepsine yetişmek zorunda değilsin.", "You have time for 7–8 things a week: work, school, family, love, money. You do not have to do it all.", "W tygodniu masz czas na 7–8 spraw: praca, szkoła, rodzina, miłość, pieniądze. Nie musisz zdążyć ze wszystkim.")}</p>${broken ? `<p class="result">${soz("Bu yerdeki kayıt bozulmuş, açılamıyor. Yeni bir hayat başlatabilirsin.", "The save in this place is damaged and cannot be opened. You can start a new life.", "Zapis w tym miejscu jest uszkodzony. Możesz zacząć nowe życie.")}</p>` : ""}`;
  const saved = slots.filter((s) => !s.empty).length;
  return cerceve(`${person}<button class="button${life ? "" : " button-primary"} buyuk" type="button" id="show-creation-form">${soz("Yeni hayat", "New life", "Nowe życie")}</button>
    ${saved ? `<div class="kayitlar" role="group" aria-label="${soz("Kayıtların", "Your saves", "Twoje zapisy")}">${slots.map((s) => `<button type="button" class="slot-btn${s.slot === active ? " is-current" : ""}" data-slot="${s.slot}" aria-pressed="${s.slot === active}"><small>${soz(`${s.slot}. kayıt`, `Save ${s.slot}`, `Zapis ${s.slot}`)}</small><b>${s.empty ? soz("Boş", "Empty", "Pusty") : kacir(s.name || "?")}</b></button>`).join("")}</div>` : ""}`, { renk: life ? duvarRengi(evinTarifi(life).donem) : "" });
}

const YILLAR = [["present_day", ["Bugün, istediğin kadar", "Today, as long as you like", "Dzisiaj, bez końca"]], ["2017-04-18", ["2017, 2030'a kadar", "2017, until 2030", "2017, do 2030 roku"]], ["1999-04-18", ["1999, 2030'a kadar", "1999, until 2030", "1999, do 2030 roku"]], ["1980s", ["1980'ler, 2030'a kadar", "The 1980s, until 2030", "Lata 80., do 2030 roku"]]];
const GECMIS = [
  ["profile", ["Nasıl birisin?", "What are you like?", "Jaki masz charakter?"], [["balanced", ["Dengeli", "Balanced", "Zrównoważony"]], ["ambitious", ["Hırslı", "Ambitious", "Ambitny"]], ["social", ["Girişken", "Outgoing", "Towarzyski"]]]],
  ["familyBackground", ["Ailen", "Your family", "Twoja rodzina"], [["supportive", ["Arkanda durur", "Stands behind you", "Wspiera cię"]], ["demanding", ["Beklentisi yüksek", "Expects a lot", "Dużo wymaga"]], ["strained", ["Geçim derdinde", "Struggles for money", "Ledwo wiąże koniec z końcem"]]]],
  ["familyType", ["Evde kim var?", "Who lives at home?", "Kto mieszka w domu?"], [["nuclear", ["Anne, baba ve sen", "Parents and you", "Rodzice i ty"]], ["extended", ["Bütün sülale", "The whole clan", "Cała rodzina"]], ["stem", ["Büyükler de bizimle", "Grandparents too", "Także dziadkowie"]], ["single", ["Tek ebeveyn", "One parent", "Jeden rodzic"]], ["random", ["Şansa bırak", "Leave it to chance", "Zdaj się na los"]]]],
  ["economicBackground", ["Kenardaki para", "Money put aside", "Oszczędności"], [["modest", ["Az çok", "A little", "Trochę"]], ["tight", ["Neredeyse yok", "Almost none", "Prawie nic"]], ["stable", ["Biraz birikim", "Some savings", "Nieco więcej"]]]],
  ["educationBackground", ["Okulun", "Your schooling", "Twoja szkoła"], [["general", ["Düz lise", "General high school", "Liceum ogólne"]], ["vocational", ["Meslek lisesi", "Vocational school", "Szkoła zawodowa"]], ["unfinished", ["Yarıda kaldı", "Left unfinished", "Nieukończona"]]]],
  ["socialBackground", ["Çevren", "Your circle", "Twoje otoczenie"], [["close", ["Birkaç yakın dost", "A few close friends", "Kilku bliskich przyjaciół"]], ["broad", ["Herkesi tanırım", "I know everybody", "Znam wszystkich"]], ["family", ["Ailem yeter", "Family is enough", "Wystarczy mi rodzina"]]]],
  ["militaryApplicable", ["Askerlik", "Military service", "Służba wojskowa"], [["false", ["Zamanı gelince karar veririm", "I will decide when it comes", "Zdecyduję, gdy przyjdzie pora"]], ["true", ["Çağrı kâğıdı yakında gelsin", "Let the letter come soon", "Niech wezwanie przyjdzie szybko"]]]],
];
const KIMLIK = [["woman", ["Kadın", "Woman", "Kobieta"]], ["man", ["Erkek", "Man", "Mężczyzna"]], ["unspecified", ["Söylemem", "Not saying", "Nie powiem"]]];
/** Names on offer; none of them belongs to the people the stories already know. */
const ADLAR = { woman: ["Zeynep", "Defne", "Melis", "Gökçe", "Nehir", "Aslı", "Ceren", "İpek"], man: ["Emir", "Kaan", "Barış", "Onur", "Yiğit", "Cem", "Umut", "Tolga"], unspecified: ["Derya", "Toprak", "Evren", "Özgür", "Güneş"] };
const ADASLAR = { Mehmet: ["En yakın arkadaşının adı da Mehmet. Adaşsınız.", "Your best friend is called Mehmet too.", "Twój najlepszy przyjaciel też ma na imię Mehmet."], Elif: ["Mahalleden Elif'le adaşsın.", "You share your name with Elif from the neighbourhood.", "Nosisz to samo imię co Elif z sąsiedztwa."], Selin: ["Kuzenin Selin'le adaşsın.", "You share your name with your cousin Selin.", "Nosisz to samo imię co twoja kuzynka Selin."], Emre: ["Okuldan Emre'yle adaşsın.", "You share your name with Emre from school.", "Nosisz to samo imię co Emre ze szkoły."], Burak: ["İş çevresinden Burak'la adaşsın.", "You share your name with Burak from work.", "Nosisz to samo imię co Burak z pracy."] };
const secenek = (list) => list.map(([value, label]) => `<option value="${value}">${sec(label)}</option>`).join("");

export function kurulumHtml({ slots, active, seed }) {
  const full = slots.some((s) => !s.empty), free = slots.find((s) => s.empty)?.slot ?? active;
  return cerceve(`<form id="new-game-form" class="kurulum" autocomplete="off">
      <div class="kurulum-kim"><span class="vesika" data-kendin></span><label>${soz("Adın", "Your name", "Twoje imię")}<input name="name" maxlength="40" value="Derya" required autocapitalize="words" enterkeyhint="done" /></label><button type="button" class="button zar" id="zar-at" aria-label="${soz("Rastgele biri", "Someone at random", "Losowa osoba")}">${ikon("zar")}</button></div>
      <p class="adas" data-adas hidden></p>
      <fieldset class="secim"><legend class="gizli">${soz("Kimliğin", "Who you are", "Kim jesteś")}</legend>${KIMLIK.map(([value, label]) => `<label><input type="radio" name="gender" value="${value}"${value === "unspecified" ? " checked" : ""} /><span>${sec(label)}</span></label>`).join("")}</fieldset>
      <label>${soz("Hangi yılda başlasın?", "Which year does it start?", "W którym roku się zaczyna?")}<select name="eraId">${secenek(YILLAR)}</select></label>
      <label id="scenario-seed-wrap" hidden>${soz("Şans sayın", "Your lucky number", "Szczęśliwa liczba")}<input name="scenarioSeed" type="number" min="1" max="4294967295" value="${seed}" inputmode="numeric" /></label>
      <p class="context-note" id="scenario-preview"></p>
      <details class="kat"><summary><span>${soz("Ailen ve geçmişin", "Your family and past", "Rodzina i przeszłość")}</span></summary><div class="kurulum-izgara">${GECMIS.map(([name, label, list]) => `<label data-alan="${name}">${sec(label)}<select name="${name}">${secenek(list)}</select></label>`).join("")}</div></details>
      ${full ? `<fieldset class="secim kayit-yeri"><legend>${soz("Nereye kaydedilsin?", "Where should it be saved?", "Gdzie zapisać?")}</legend>${slots.map((s) => `<label><input type="radio" name="slot" value="${s.slot}"${s.slot === free ? " checked" : ""} /><span>${s.empty ? soz(`${s.slot}. yer, boş`, `Place ${s.slot}, empty`, `Miejsce ${s.slot}, puste`) : soz(`${kacir(s.name)} silinir`, `Replaces ${kacir(s.name)}`, `Zastąpi: ${kacir(s.name)}`)}</span></label>`).join("")}</fieldset>` : ""}
      <div class="kurulum-alt"><button class="button" type="button" id="back-to-intro">${soz("Geri", "Back", "Wróć")}</button><button class="button button-primary" type="submit">${soz("Yeni hayatı başlat", "Start the new life", "Zacznij nowe życie")}</button></div>
    </form>`, { form: true });
}

const okunan = (form) => { const d = new FormData(form), era = d.get("eraId") || "present_day"; return { name: String(d.get("name") || "").trim() || "Derya", gender: d.get("gender") || "unspecified", profile: d.get("profile"), familyBackground: d.get("familyBackground"), economicBackground: d.get("economicBackground"), educationBackground: d.get("educationBackground"), socialBackground: d.get("socialBackground"), familyType: d.get("familyType") === "random" ? "nuclear" : d.get("familyType"), militaryApplicable: false, eraId: era, seed: era === "1980s" ? Number(d.get("scenarioSeed")) || 1 : 7 }; };
let donen = 0, timer = 0, onResize = null;

export function acilisDurdur() {
  clearInterval(donen);
  clearTimeout(timer);
  if (onResize) window.removeEventListener("resize", onResize);
  onResize = null;
}

/** Brings the first screen to life: the room, the calendar and the answers that follow the form. */
export function acilisBagla(root, { life = null } = {}) {
  acilisDurdur();
  const frame = root?.querySelector?.('[data-oda="acilis"]'), wrap = root?.querySelector?.(".acilis");
  if (!frame || !wrap?.style) return;
  const leaf = root.querySelector("[data-yaprak]"), form = root.querySelector("#new-game-form");
  const goster = (state) => { const d = evinTarifi(state); d.gun = form ? 0.62 : 0.9; wrap.style.setProperty("--duvar", duvarRengi(d.donem)); leaf.innerHTML = yaprakIc(state.time.date || `${state.time.year}-01-01`); sahneBagla(frame, d, { pay: olc() }); };
  // Words on the left (or below, on a phone); the room is framed in the rest.
  const olc = () => { const r = frame.getBoundingClientRect(), k = root.querySelector(".start-card").getBoundingClientRect(), h = root.querySelector(".acilis-ad").getBoundingClientRect(); if (matchMedia("(min-width: 560px) and (max-width: 860px) and (max-height: 480px)").matches) return [0, 20, Math.max(0, r.right - k.left), 0]; return matchMedia("(min-width: 861px)").matches ? [Math.max(0, k.right - r.left - 30), 40, 0, 0] : [0, form ? 20 : Math.max(0, h.bottom - r.top - 26), 0, Math.max(0, r.bottom - k.top)]; };
  onResize = () => { if (frame.isConnected) sahne.pay(...olc()); };
  window.addEventListener("resize", onResize);
  if (!form) {
    if (life) { goster(life); return; }
    // Nobody lives here yet: the same room passes through the years.
    const years = ["1980s", "1999-04-18", "2017-04-18", "present_day"].map((eraId, i) => createNewGame({ name: "Derya", gender: "unspecified", eraId, seed: 2 + i, now: "2027-01-01T00:00:00Z" }));
    let i = 0; const next = () => { goster(years[i % years.length]); i += 1; };
    next();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) donen = setInterval(() => { if (!frame.isConnected) return clearInterval(donen); if (!document.hidden && sahne.canli) next(); }, 7000);
    return;
  }
  const alan = (name) => form.elements[name], face = root.querySelector("[data-kendin]"), adas = root.querySelector("[data-adas]"), note = root.querySelector("#scenario-preview"), seedBox = root.querySelector("#scenario-seed-wrap");
  let own = false;
  const guncelle = () => {
    const o = okunan(form), state = createNewGame({ ...o, now: "2027-01-01T00:00:00Z" }), known = ADASLAR[o.name.split(" ")[0]];
    face.innerHTML = portre(gorunumOf(state, "sen")); adas.hidden = !known; adas.textContent = known ? sec(known) : "";
    seedBox.hidden = o.eraId !== "1980s"; root.querySelector('[data-alan="militaryApplicable"]').hidden = o.gender === "woman";
    const cash = paraDili(formatPeriodMoney(state.finances.balance, economyYear(state), state.time.date)), t = tarihParca(state.time.date);
    note.textContent = o.eraId === "present_day" ? soz(`Cebinde ${cash} var. Bu hayat, ömrün yettiği kadar sürer.`, `You have ${cash}. This life lasts as long as you do.`, `Masz ${cash}. To życie potrwa tyle, ile ty.`)
      : o.eraId === "1980s" ? soz(`${chooseEightiesStartYear(o.seed)} yılında, cebinde ${cash} ile başlarsın. Sayıyı değiştirirsen yıl da değişebilir. 2025'ten sonrası kurgudur.`, `You start in ${chooseEightiesStartYear(o.seed)} with ${cash}. Another number may give another year. Everything after 2025 is fiction.`, `Zaczynasz w ${chooseEightiesStartYear(o.seed)} roku, mając ${cash}. Inna liczba może dać inny rok. Wszystko po 2025 roku to fikcja.`)
        : soz(`${t.gun} ${t.ay} ${t.yil} sabahı, cebinde ${cash} var. 2025'ten sonrası kurgudur.`, `It is the morning of ${t.gun} ${t.ay} ${t.yil} and you have ${cash}. Everything after 2025 is fiction.`, `Jest ranek ${t.gun} ${t.ay} ${t.yil}, masz ${cash}. Wszystko po 2025 roku to fikcja.`);
    clearTimeout(timer); timer = setTimeout(() => { if (frame.isConnected) goster(state); }, own ? 260 : 0);
  };
  const adVer = () => { const list = ADLAR[alan("gender").value] || ADLAR.unspecified; alan("name").value = list[Math.floor(Math.random() * list.length)]; };
  form.addEventListener("input", (e) => { if (e.target.name === "name") own = true; if (e.target.name === "gender" && !own) adVer(); guncelle(); });
  root.querySelector("#zar-at")?.addEventListener("click", () => {
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    alan("gender").value = pick(["woman", "man"]); own = false; adVer();
    for (const [name, , list] of GECMIS) if (name !== "militaryApplicable") alan(name).value = pick(list)[0];
    guncelle();
  });
  guncelle();
}
