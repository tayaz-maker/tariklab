/**
 * The main screen: a home that lives through the week, a calendar leaf that ends
 * it, and three things worth doing. Markup is built from the life and stays plain
 * HTML; `evBagla` adds the room, the pins on it and the movement of the paper.
 */
import { getWeeklyActivityLimit } from "../js/state.js?v=10";
import { ikon } from "./ikon.js?v=10";
import { etkiHtml, etkiler, kararKarti } from "./karar.js?v=10";
import { firsat, oneriler } from "./oner.js?v=10";
import { portre } from "./portre.js?v=10";
import { gorunumOf } from "./gorunum.js?v=10";
import { kacir, sec, soz, tarihParca } from "./dil.js?v=10";
import { evDonemi, evinTarifi, kucukYol, sahne, sahneBagla, sahneDurdur } from "./sahne.js?v=10";

export const ruhHali = (state) => (state.health.stress >= 65 ? "gergin" : state.health.energy < 35 || state.health.health < 35 ? "dusuk" : "iyi");
export const kalanZaman = (state) => Math.max(0, getWeeklyActivityLimit(state) - state.weekly.used);

/** The tear-off calendar. It is the button that ends the week on every screen. */
export function yaprak(state) {
  const t = tarihParca(state.time.date), closed = Boolean(state.events.active || state.world?.scenario?.pendingEvent || state.world?.scenario?.completed);
  return `<div class="week-control"><button class="yaprak" id="advance-week" ${closed ? "disabled" : ""} aria-label="${soz("Haftayı bitir", "End the week", "Zakończ tydzień")}">
    <span class="yaprak-ust"><span>${t.ay}</span><span>${t.ayKisa} ${t.yil}</span></span><span class="yaprak-gun">${t.gun}</span><span class="yaprak-ad">${t.gunAdi}</span><span class="yaprak-yil">${t.yil}</span><span class="yaprak-emir">${soz("Haftayı bitir", "End the week", "Zakończ tydzień")}</span></button></div>`;
}

/** Name, age and face; opens the character page. */
export function kimlik(state, active, ended = false) {
  const tag = ended ? "span" : "button";
  return `<${tag} class="kimlik"${ended ? "" : ` type="button" data-view="character"${active ? ' aria-current="page"' : ""}`}><span class="kimlik-yuz">${portre(gorunumOf(state, "sen"), { ruh: ruhHali(state), zemin: "#2b3a44" })}</span><span class="kimlik-ad"><b>${kacir(state.player.name)}</b><small>${soz(`${state.player.age} yaşında`, `${state.player.age} years old`, `${state.player.age} lat`)}</small></span></${tag}>`;
}

const BEDEN = [["enerji", "energy", ["Enerji", "Energy", "Energia"]], ["stres", "stress", ["Stres", "Stress", "Stres"]], ["saglik", "health", ["Sağlık", "Health", "Zdrowie"]]];
export function bedenHtml(state) {
  return `<ul class="beden">${BEDEN.map(([cls, key, ad]) => { const v = state.health[key], bad = key === "stress" ? v >= 65 : v <= 35; return `<li class="${cls}${bad ? " kotu" : ""}"><span>${sec(ad)}</span><b data-olcu="${cls}">${v}</b><i style="--v:${v}%"></i></li>`; }).join("")}</ul>`;
}

/** The week as small circles: what is spent and what is left. */
export function zamanHtml(state) {
  const limit = Math.max(getWeeklyActivityLimit(state), state.weekly.used), left = limit - state.weekly.used;
  const text = left ? soz(`${left} işe vaktin var`, `Time for ${left} more`, `Czas na ${left} ${left === 1 ? "rzecz" : "rzeczy"}`) : soz("Bu haftanın vakti doldu", "This week is full", "Ten tydzień jest pełny");
  return `<div class="zaman"><span class="zaman-noktalar" aria-hidden="true">${Array.from({ length: limit }, (_, i) => `<i${i < state.weekly.used ? ' class="dolu"' : ""}></i>`).join("")}</span><b>${text}</b></div>`;
}

function oneriHtml(state, o, money) {
  const kart = kararKarti(o.id);
  return `<li><button type="button" class="oneri" data-decision="${o.id}"><span class="oneri-simge s-${kart.raf}" style="--yer:url('${kucukYol(state, kart)}')">${ikon(kart.simge)}</span><span class="oneri-ad"><strong>${kacir(o.title)}</strong><small>${kacir(o.neden || kart.metin)}</small></span><span class="oneri-etki">${etkiHtml(etkiler(o.detail, o.id), money, 2)}</span></button></li>`;
}

/** One line about the week that just ended; the whole leaf opens behind it. */
export function gecenHaftaSeridi(last, money) {
  if (!last) return "";
  return `<button type="button" class="gecen" id="gecen-hafta-ac"><b>${soz("Geçen hafta", "Last week", "Miniony tydzień")}</b><span class="gecen-ozet">${ozetEtkiler(last, money, 3) || `<span class="gecen-sakin">${soz("Sakin geçti.", "It was quiet.", "Minął spokojnie.")}</span>`}</span>${ikon("ileri")}</button>`;
}
const AXIS = { energy: "enerji", stress: "stres", health: "saglik" };
export function ozetEtkiler(last, money, limit = 6) {
  const list = [];
  for (const c of last.changes || []) { if (c.kind === "money") list.push({ tur: "para", deger: c.amount }); if (c.kind === "body") list.push({ tur: AXIS[c.axis], deger: c.to - c.from }); }
  return etkiHtml(list.filter((x) => x.deger), money, limit);
}

/** Things in the room that want attention this week. At most `limit` signs. */
export function igneler(state, waiting, limit = 3) {
  const out = [], open = firsat(state);
  if ((state.finances.arrears || 0) > 0) out.push({ yer: "masa", git: "finance", simge: "uyari", ad: soz("Gecikmiş borç", "Overdue debt", "Zaległy dług"), acil: true });
  if (waiting) out.push({ yer: "telefon", git: "inbox", simge: "mesaj", ad: soz(`${waiting} bekleyen iş`, `${waiting} waiting`, `Czeka: ${waiting}`) });
  if (open) out.push({ yer: "kapi", git: open.git, simge: open.simge, ad: soz("Daha iyi iş var", "A better job", "Lepsza praca") });
  if (state.career.pendingJob) out.push({ yer: "kapi", git: "career", simge: "is", ad: soz("Yeni iş yakında", "New job soon", "Wkrótce nowa praca") });
  return out.slice(0, limit);
}
/** What a tap on the furniture opens. */
export const ESYA_YERI = { takvim: ["calendar", ["Takvim", "Calendar", "Kalendarz"]], pencere: ["city", ["Şehir", "City", "Miasto"]], kapi: ["career", ["İşe git", "Go to work", "Do pracy"]], dolap: ["emlak", ["Eşyalar", "Belongings", "Rzeczy"]], carsi: ["market", ["Çarşı", "Market", "Zakupy"]], masa: ["finance", ["Hesaplar", "Bills", "Rachunki"]], calisma: ["education", ["Okul", "Studies", "Nauka"]], foto: ["relationships", ["Ailen", "Family", "Rodzina"]], telefon: ["inbox", ["Gelenler", "Messages", "Wiadomości"]] };

export function evEkrani(state, { money, last = null, waiting = 0, rutin = [], ilk = false, bekleyen = "", yil = "" } = {}) {
  const list = oneriler(state, 3), left = kalanZaman(state), busy = Boolean(state.events.active);
  const hint = ilk && !last ? `<p class="ilk-ipucu">${soz("Bir iş seç. Bitince takvim yaprağını kopar, hafta geçsin.", "Pick something to do. Then tear off the leaf and the week goes by.", "Wybierz, co zrobisz. Potem oderwij kartkę, a tydzień minie.")}</p>` : "";
  const body = busy ? "" : list.length ? `<ul class="oneriler">${list.map((o) => oneriHtml(state, o, money)).join("")}</ul>` : `<p class="hafta-doldu">${left ? soz("Bu hafta için özel bir önerim yok. Bütün kararlara bakabilir ya da haftayı bitirebilirsin.", "No special advice this week. Look through all decisions or end the week.", "W tym tygodniu bez szczególnych rad. Przejrzyj decyzje albo zakończ tydzień.") : soz("Hepsi bu kadar. Yaprağı kopar, yeni hafta başlasın.", "That is all for this week. Tear off the leaf and start a new one.", "To wszystko. Oderwij kartkę i zacznij nowy tydzień.")}</p>`;
  const page = yil || `${zamanHtml(state)}${hint || gecenHaftaSeridi(last, money)}${body}
      <div class="ev-alt"><button type="button" class="button" data-view="decisions">${soz("Tüm kararlar", "All decisions", "Wszystkie decyzje")}</button>${rutin.length && left ? `<button type="button" class="button" id="rutin-uygula">${ikon("tekrar")}<span>${soz("Haftayı tekrarla", "Repeat the week", "Powtórz tydzień")}</span></button>` : ""}<button type="button" class="button" id="ay-ilerle" ${busy ? "disabled" : ""}>${ikon("hizli")}<span>${soz("Bir ay ilerle", "Skip a month", "Miesiąc dalej")}</span></button></div>
      ${bekleyen}`;
  return `<div class="ev${yil ? " yil-acik" : ""}">
    <section class="ev-sahne" aria-label="${soz("Evin", "Your home", "Twój dom")}"><div class="ev-oda" data-oda="ev"></div><div class="ev-igneler" data-igneler>${igneler(state, waiting).map((p) => `<button type="button" class="igne${p.acil ? " acil" : ""}" data-view="${p.git}" data-yer="${p.yer}">${ikon(p.simge)}<span>${p.ad}</span></button>`).join("")}</div>${bedenHtml(state)}</section>
    <section class="ev-kagit" aria-label="${soz("Bu hafta", "This week", "Ten tydzień")}">${page}</section></div>`;
}

// ---- after the page is drawn ----
let temizle = null, baloncu = 0;
const azHareket = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const SOZLER = {
  anne: [["Çay demlendi.", "The tea is ready.", "Herbata gotowa."], ["Hırkanı al, üşütürsün.", "Take your cardigan, you will catch cold.", "Weź sweter, zmarzniesz."], ["Akşama ne pişirsem?", "What shall I cook tonight?", "Co ugotować na wieczór?"], ["Teyzen seni sordu.", "Your aunt asked about you.", "Ciocia o ciebie pytała."]],
  baba: [["Haberleri aç bakayım.", "Put the news on.", "Włącz wiadomości."], ["Pazar çok pahalı olmuş.", "The market got so expensive.", "Na targu drożyzna."], ["Işığı söndürmeyi unutma.", "Remember to turn off the light.", "Nie zapomnij zgasić światła."], ["İş nasıl gidiyor?", "How is work going?", "Jak tam praca?"]],
  evark: [["Kirayı sen mi attın?", "Did you send the rent?", "To ty zapłaciłeś czynsz?"], ["Bulaşık sırası sende.", "Your turn for the dishes.", "Twoja kolej na naczynia."], ["Makarna yapıyorum, ister misin?", "I am making pasta, want some?", "Robię makaron, chcesz?"]],
  er: [["Kaç gün kaldı?", "How many days left?", "Ile dni zostało?"], ["Mektup geldi mi?", "Any letters?", "Przyszedł list?"], ["Çay var mı çay?", "Any tea around?", "Jest herbata?"]],
  partner: [["Çay koyuyorum.", "I am making tea.", "Robię herbatę."], ["Hafta sonu bir yere gidelim mi?", "Shall we go somewhere this weekend?", "Pojedziemy gdzieś w weekend?"], ["Bugün nasıldı?", "How was your day?", "Jak minął dzień?"]],
  cocuk: [["Bak ne çizdim!", "Look what I drew!", "Zobacz, co narysowałem!"], ["Ne zaman çıkıyoruz?", "When are we going out?", "Kiedy wychodzimy?"]],
};

/** Room, pins, talk and taps for the main screen. Called after every redraw. */
export function evBagla(root, state, { git }) {
  temizle?.(); temizle = null;
  const frame = root?.querySelector?.('[data-oda="ev"]');
  if (!frame) { sahneDurdur(); return; }
  const box = root.querySelector("[data-igneler]"), pins = [...box.querySelectorAll("[data-yer]")], sahneEl = root.querySelector(".ev-sahne");
  const d = evinTarifi(state), bubble = document.createElement("p"), tag = document.createElement("span");
  bubble.className = "balon"; bubble.hidden = true; tag.className = "esya-adi"; tag.hidden = true; box.append(bubble, tag);
  let who = "", until = 0, hover = "";
  let kenar = [0, 0, 0, 0];
  const place = (el, at) => { if (!at) return; const w = box.clientWidth, half = Math.min(el.offsetWidth / 2 + 8, w / 2); el.style.transform = `translate(${Math.round(Math.min(w - half - (kenar[2] ? kenar[2] + 44 : 0), Math.max(half + kenar[0], at[0])))}px, ${Math.round(Math.max(44 + kenar[1], at[1] - (el.dataset.yer ? 4 : 8)))}px) translate(-50%, -100%)`; };
  const frameStep = () => {
    const at = sahne.noktalar(); if (!at) return;
    const seen = {};
    for (const pin of pins) { const p = at[pin.dataset.yer]; if (!p) { pin.hidden = true; continue; } const n = (seen[pin.dataset.yer] = (seen[pin.dataset.yer] || 0) + 1); place(pin, [p[0], p[1] - (n - 1) * 44]); }
    if (hover && at[hover]) place(tag, at[hover]);
    if (who) { const p = sahne.bas(who); if (!p || performance.now() > until) { who = ""; bubble.hidden = true; } else place(bubble, p); }
  };
  // The room is framed in what the header, the hand of the week and the dials leave free.
  const bosluk = () => (kenar = (() => { const r = frame.getBoundingClientRect(), k = root.querySelector(".ev-kagit")?.getBoundingClientRect(), wide = matchMedia("(min-width: 1000px)").matches, yan = matchMedia("(min-width: 560px) and (max-width: 999px) and (max-height: 480px)").matches; return !k || !r.width ? [0, 0, 0, 0] : yan ? [60, 10, Math.max(0, r.right - k.left - 10), 0] : wide ? [92, 40, Math.max(0, r.right - k.left - 40), 0] : [0, 34, 0, Math.max(0, r.bottom - k.top - 6)]; })());
  sahneBagla(frame, d, { onFrame: frameStep, pay: bosluk() });
  const olc = () => sahne.pay(...bosluk()); window.addEventListener("resize", olc);
  const off = sahne.dinle(() => { sahneEl.classList.toggle("canli", sahne.canli); requestAnimationFrame(frameStep); });
  sahneEl.classList.toggle("canli", sahne.canli); requestAnimationFrame(frameStep);
  // Now and then somebody at home says something.
  clearInterval(baloncu);
  const speakers = d.people.filter((p) => p.id !== "sen");
  if (speakers.length && !azHareket()) baloncu = setInterval(() => {
    if (!sahne.canli || document.hidden || who || !frame.isConnected || document.querySelector(".event-backdrop, .kagit-perde")) return;
    const p = speakers[Math.floor(Math.random() * speakers.length)], lines = SOZLER[p.id] || (p.id.startsWith("cocuk") ? SOZLER.cocuk : SOZLER.partner), line = lines[Math.floor(Math.random() * lines.length)];
    bubble.textContent = sec(line); bubble.hidden = false; who = p.id; until = performance.now() + 4200; sahne.konus(p.id, 2.4); frameStep();
  }, 17000);
  // A tap on the furniture opens the page that belongs to it.
  const near = (e) => { const at = sahne.noktalar(); if (!at) return ""; const r = frame.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = "", d0 = 44; for (const [k, p] of Object.entries(at)) { if (!ESYA_YERI[k]) continue; const q = Math.hypot(p[0] - x, p[1] - y); if (q < d0) { d0 = q; best = k; } } return best; };
  let start = null;
  const down = (e) => { start = [e.clientX, e.clientY]; };
  const up = (e) => { if (!start || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 8) { start = null; return; } start = null; const k = near(e); if (k) git(ESYA_YERI[k][0]); };
  const move = (e) => { if (e.pointerType !== "mouse") return; const k = near(e); if (k === hover) return; hover = k; tag.hidden = !k; frame.style.cursor = k ? "pointer" : ""; if (k) { tag.textContent = sec(ESYA_YERI[k][1]); frameStep(); } };
  const leave = () => { hover = ""; tag.hidden = true; };
  frame.addEventListener("pointerdown", down); frame.addEventListener("pointerup", up); frame.addEventListener("pointermove", move); frame.addEventListener("pointerleave", leave);
  temizle = () => { off(); window.removeEventListener("resize", olc); clearInterval(baloncu); frame.removeEventListener("pointerdown", down); frame.removeEventListener("pointerup", up); frame.removeEventListener("pointermove", move); frame.removeEventListener("pointerleave", leave); };
}

/** The old leaf comes off and falls; the new one was already underneath. */
export function yapragiKopar(old, root) {
  const leaf = root?.querySelector?.("#advance-week"), host = leaf?.parentElement;
  if (!old || !host || azHareket() || !old.animate) return;
  const page = old.cloneNode(true); page.removeAttribute("id"); page.setAttribute("aria-hidden", "true"); page.tabIndex = -1; page.classList.add("kopan"); page.disabled = true;
  host.append(page);
  const turn = page.animate([
    { transform: "none", opacity: 1, easing: "cubic-bezier(.3,0,.4,1)" },
    { transform: "translate(-3px, 9px) rotate(-7deg)", opacity: 1, offset: 0.22, easing: "cubic-bezier(.5,0,.9,.6)" },
    { transform: "translate(-74px, 190px) rotate(-46deg) scale(.86)", opacity: 0 },
  ], { duration: 720, fill: "forwards" });
  turn.onfinish = turn.oncancel = () => page.remove();
}
export { evDonemi };
