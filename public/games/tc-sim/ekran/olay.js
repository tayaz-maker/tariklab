/**
 * The window of a story: the place it happens in, the person who speaks, the
 * words and the answers. The place is the same living scene as the home, moved
 * somewhere else for a moment; without it a picture of that place stays.
 * Words, choices and effects come from the event files untouched.
 */
import { bedel } from "./bedel.js?v=10";
import { olayYeri, soylenenTutar } from "../js/olay-yeri.js?v=10";
import { childAge } from "../js/parenthood.js?v=10";
import { etkiHtml } from "./karar.js?v=10";
import { portre } from "./portre.js?v=10";
import { cocukGorunumu, gorunumOf, isKiyafeti, isYeri, rolAdi, ROLLER, sokakKiyafeti } from "./gorunum.js?v=10";
import { dil, kacir, sec, soz } from "./dil.js?v=10";
import { evinTarifi, sahne, sahneBagla } from "./sahne.js?v=10";

/** The words for each place and the light wall behind the model. */
const YERLER = {
  ev: [["Evde", "At home", "W domu"]], kapida: [["Kapıda", "At the door", "W drzwiach"]], tel: [["Telefonda", "On the phone", "Przez telefon"]],
  is: [["İşte", "At work", "W pracy"], "#b3c0c6"], carsi: [["Dükkânda", "In the shop", "W sklepie"], "#d3cdbb"], kafe: [["Kafede", "At the café", "W kawiarni"], "#c79a83"], sokak: [["Sokakta", "In the street", "Na ulicy"], "#c3d3d6"], durak: [["Durakta", "At the bus stop", "Na przystanku"], "#c9d2d2"],
  sinif: [["Okulda", "At school", "W szkole"], "#bfc7ae"], hastane: [["Hastanede", "At the hospital", "W szpitalu"], "#bcd5cb"], resmi: [["Devlet dairesinde", "At a public office", "W urzędzie"], "#c4b99e"], dugun: [["Düğünde", "At a wedding", "Na weselu"], "#dab9b5"],
  atolye: [["İşte", "At work", "W pracy"], "#b9b9ad"], kuafor: [["İşte", "At work", "W pracy"], "#dcbcb4"], cell: [["İçeride", "Inside", "W areszcie"]], barrack: [["Koğuşta", "In the barracks", "W koszarach"]],
};
const SAAT = { kafe: 0.8, dugun: 0.9, sokak: 0.45, durak: 0.4, ev: 0.74, tel: 0.6 };
/** Visitors who stay at the door; everybody else sits down with the player. */
const KAPIDA = new Set(["komsu", "kapici", "usta", "evsahibi", "memur", "polis", "guvenlik", "tanidik", "musteri"]);

/** Who speaks: an id for the scene, a look for the face, a name for the page. */
export function konusan(state, kim) {
  if (!kim) return null;
  const id = kim === "partner" ? state.social?.currentPartnerNpcId || "" : kim, person = state.people?.find((p) => p.id === id);
  if (kim === "partner" && !person) return null;
  if (kim === "cocuk") { const child = (state.parenthood?.children || []).filter((c) => !c.deceased).sort((a, b) => childAge(state, b) - childAge(state, a))[0]; return child ? { id: "cocuk0", ad: child.name, look: cocukGorunumu(state, child, childAge(state, child)) } : null; }
  return { id, ad: AILE[id] ? sec(AILE[id]) : person?.name || rolAdi(id, dil()), look: gorunumOf(state, id), rol: !person && Boolean(ROLLER[id]) };
}

const AILE = { anne: ["Annen", "Your mother", "Mama"], baba: ["Baban", "Your father", "Tata"], kardes: ["Kardeşin", "Your sibling", "Rodzeństwo"] };
/** Turns an event into a scene: home with a guest, the phone, or one of the other places. */
export function olaySahnesi(state, id) {
  const { yer, kim } = olayYeri(id), who = konusan(state, kim), base = evinTarifi(state), away = base.home === "cell" || base.home === "barrack";
  const evde = yer === "ev" || yer === "tel", mekan = evde ? base.home : yer === "is" ? isYeri(state) : yer, door = yer === "ev" && !away && who && KAPIDA.has(kim);
  const d = { ...base, gun: SAAT[yer] ?? 0.3, show: base.show };
  if (!evde) {
    d.home = mekan; d.people = [{ id: "sen", look: yer === "is" || (yer === "carsi" && mekan === isYeri(state)) ? isKiyafeti(state) : sokakKiyafeti(state, mekan), at: "sen" }];
    if (who) d.people.push({ id: who.id, look: who.look, at: "kim" });
    return { d, who, yer: mekan, zemin: YERLER[mekan]?.[1] || "" };
  }
  const me = d.people.find((p) => p.id === "sen"), others = d.people.filter((p) => p.id !== "sen" && p.id !== who?.id), put = (p, at, pose) => Object.assign(p, { at, pose });
  if (yer === "tel") { put(me, "tel", "telefon"); d.bak = away ? [1.2, 1, -0.8, 0.7] : [0.1, 1.1, -1.2, 0.95]; d.people = [me, ...others]; }
  else if (!who) { put(me, away ? "masa1" : "pencere", away ? "otur" : "ayakta"); d.bak = away ? [0.8, 0.95, 0.2, 0.75] : [-1.2, 1.1, -0.9, 0.9]; d.people = [me, ...others.filter((p) => p.at !== me.at)]; }
  else if (door) { put(me, { x: 1.16, z: -0.92, face: 1.9 }, "ayakta"); d.people = [me, ...others, { id: who.id, look: who.look, at: { x: 1.86, z: -1.6, face: -0.1 }, pose: "ayakta" }]; d.bak = [1.45, 1.05, -1.2, 0.95]; d.kapiAcik = true; }
  else if (kim === "cocuk" && (who.look.boy === "cocuk" || who.look.boy === "bebek")) { put(me, { x: -0.1, z: -0.55, face: 0.9 }, "yer"); d.people = [me, ...others.filter((p) => !["yer0", "yer1"].includes(p.at)), { id: who.id, look: who.look, at: { x: 0.5, z: -0.7, face: -0.5 }, pose: who.look.boy === "bebek" ? "yer" : "ayakta" }]; d.bak = [0.2, 0.7, -0.5, 0.95]; }
  else { put(me, "masa1", "cay"); d.people = [me, ...others.filter((p) => !["masa0", "masa1"].includes(p.at)), { id: who.id, look: who.look, at: "masa0", pose: "cay" }]; d.bak = [0.95, 0.9, 0.35, 0.92]; }
  return { d, who, yer: yer === "tel" ? "tel" : door ? "kapida" : away ? base.home : "ev", zemin: "" };
}

const BAG = [["closeness", "bag"], ["trust", "guven"], ["tension", "gerilim"]];
/** The immediate effects of a choice as labels; names appear once two people are involved. */
export function secimEtkileri(state, choice) {
  const e = choice?.effects || {}, out = [], num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0), social = Object.entries(e.social || {}), bonds = Object.entries(e.relationships || {}), many = new Set([...social, ...bonds].map(([id]) => id)).size > 1;
  const who = (id) => (many ? AILE[id] ? sec(AILE[id]) : state.people?.find((p) => p.id === id)?.name || "" : "");
  if (num(e.money)) out.push({ tur: "para", deger: num(e.money) });
  for (const [key, tur] of [["energy", "enerji"], ["stress", "stres"], ["health", "saglik"]]) if (num(e.health?.[key])) out.push({ tur, deger: num(e.health[key]) });
  for (const [id, delta] of social) for (const [key, tur] of BAG) if (num(delta?.[key])) out.push({ tur, deger: num(delta[key]), kim: who(id) });
  for (const [id, value] of bonds) if (num(value)) out.push({ tur: "bag", deger: num(value), kim: who(id) });
  return out;
}
/** What the numbers do not say: "Sonucu belirsiz", "Risk: …". */
const SAYI = { bir: 1, iki: 2, "üç": 3, one: 1, two: 2, three: 3 };
/** "Konuş · bir aktivite": the tail of a label becomes a small label of its own. */
function etiketle(label) {
  const [ad, ...ek] = String(label).split(" · ");
  return { ad, ek: ek.map((part) => { const n = SAYI[/^(\p{L}+) (?:aktivite|activit)/u.exec(part.toLowerCase())?.[1]]; return n ? soz(`${n} işlik vakit`, `${n} ${n === 1 ? "slot" : "slots"} of your week`, `${n} ${n === 1 ? "miejsce" : "miejsca"} w tygodniu`) : part; }) };
}
const SONRA = () => soz("Etkisi sonra çıkar", "You will see the effect later", "Skutek poznasz później");
/** Speech in the marks of the reader's language, however the line was typed. */
const tirnak = (text) => String(text ?? "").replace(/"([^"]+)"/g, (_, said) => soz(`“${said}”`, `“${said}”`, `„${said}”`));
const kalan = (text, money) => String(text || "").split(" · ").map((part) => (part === "Bağlam değişir" ? SONRA() : part === "Sonucu belirsiz" ? soz("Sonucu belirsiz", "Hard to tell what follows", "Nie wiadomo, co z tego wyniknie") : part.startsWith("Risk: ") ? bedel(part.slice(6)) : /^₺\d+ borç oluşur$/.test(part) ? soz(`Sana ${money(Number(part.slice(1, -11)))} borçlanır`, `Will owe you ${money(Number(part.slice(1, -11)))}`, `Dług wobec ciebie: ${money(Number(part.slice(1, -11)))}`) : part)).filter((part) => part && !/[+−]\d|^₺\d.* (?:al|öde)$/.test(part)).join(" · ");

/**
 * `parts` holds what the page already worked out in the language on screen:
 * { id, title, body, extra, choices: [{ id, label, etki, summary, note, ok, reason }] }
 */
export function olayHtml(state, parts, { money, text, bekle = false }) {
  const s = olaySahnesi(state, parts.id), me = state.player.name, name = s.who?.ad || me, para = (value) => kacir(tirnak(soylenenTutar(parts.id, text(value), money)));
  const place = sec(YERLER[s.yer]?.[0] || YERLER.ev[0]), tense = state.health.stress >= 70 && !s.who;
  return `<div class="event-backdrop olay-perde${bekle ? " bekliyor" : ""}" role="presentation"${s.zemin ? ` style="--zemin:${s.zemin}"` : ""}><section class="event-card olay" role="dialog" aria-modal="true" aria-labelledby="event-title">
    <div class="olay-sahne" data-oda="olay" aria-hidden="true"></div>
    <div class="olay-kagit"><p class="olay-kim"><span class="vesika">${portre(s.who?.look || gorunumOf(state, "sen"), { ruh: tense ? "gergin" : "iyi" })}</span><span><b>${kacir(name)}</b><small>${place}</small></span></p>
      <h2 id="event-title">${para(parts.title)}</h2><div class="olay-metin"><p>${para(parts.body)}</p>${parts.extra ? `<p>${para(parts.extra)}</p>` : ""}</div>
      <div class="event-choices">${parts.choices.map((c) => { const { ad, ek } = etiketle(c.label), chips = etkiHtml(c.etki, money, 6) + ek.map((part) => `<span class="etki">${para(text(part.replace(/₺\s?(\d+(?:\.\d{3})*)/g, (_, sum) => money(Number(sum.replaceAll(".", ""))))))}</span>`).join(""), rest = c.note || kalan(c.summary, money); return `<button class="button event-choice" data-event-choice="${c.id}" ${c.ok ? "" : "disabled"}><strong>${para(ad)}</strong>${chips ? `<span class="etkiler">${chips}</span>` : ""}${c.ok ? (rest ? `<small>${kacir(text(rest))}</small>` : "") : `<small class="neden">${kacir(text(c.reason || ""))}</small>`}</button>`; }).join("")}</div>
    </div></section></div>`;
}

/** Moves the live scene into the open window. */
export function olayBagla(root, state, id) {
  const frame = root?.querySelector?.('[data-oda="olay"]');
  if (!frame) return false;
  const s = olaySahnesi(state, id);
  const olc = () => { const r = frame.getBoundingClientRect(), k = root.querySelector(".olay-kagit"), wide = matchMedia("(min-width: 761px)").matches; return !k ? [0, 0, 0, 0] : wide ? [0, 0, Math.max(0, r.right - k.offsetLeft - 20), 0] : [0, 30, 0, Math.max(0, r.bottom - k.offsetTop - 10)]; };
  sahneBagla(frame, s.d, { pay: olc() });
  if (s.who && s.yer !== "tel") setTimeout(() => { if (frame.isConnected) sahne.konus(s.who.id, 2.6); }, 900);
  return true;
}

/** The answered page sinks away while the home comes back. */
export function olayKapanir(old, root) {
  if (!old?.animate || !root?.append || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ghost = old.cloneNode(true);
  ghost.removeAttribute("role"); ghost.setAttribute("aria-hidden", "true"); ghost.inert = true; ghost.classList.replace("event-backdrop", "olay-iz"); ghost.classList.add("gidiyor"); // a trace, no longer a window
  ghost.querySelector(".event-card")?.classList.replace("event-card", "olay-iz-kart");
  ghost.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id")); ghost.querySelectorAll("button").forEach((el) => el.remove()); ghost.querySelector("[role=dialog]")?.removeAttribute("role");
  root.append(ghost);
  ghost.querySelector(".olay-kagit")?.animate([{ transform: "none" }, { transform: "translateY(26px)" }], { duration: 240, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" });
  const fade = ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: "ease-in", fill: "forwards" });
  fade.onfinish = fade.oncancel = () => ghost.remove();
}
export const olayYerAdi = (key) => sec(YERLER[key]?.[0] || YERLER.ev[0]);
export { soz };
