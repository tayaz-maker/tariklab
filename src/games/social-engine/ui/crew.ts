// The crew on the telephone: the four quarters in their holders' colours, the box, everybody who works for the player,
// and what each of them is doing tonight. The rules are in sim/crew.ts.
import type { Hand, World } from "../core/types.ts";
import { clockText, dateText, dayOf, minuteOf } from "../core/time.ts";
import { tl } from "../core/money.ts";
import { ABLE, HUY, JOBS, canLead, colourOf, faith, fit, handOf, income, keepers, letGo, mine, putKasa, raise, rename, room, setHow, setJob, takeKasa, wages } from "../sim/crew.ts";
import { sender } from "../sim/phone.ts";
import { TURFS, rivalDef, turfDef } from "../world/turf.ts";

const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
const act = (id: string, label: string, off = "", cls = "", on?: boolean): string => `<button class="ph-act ${cls}${on ? " on" : ""}" data-ph="${esc(id)}" ${off ? "disabled" : ""} ${on === undefined ? "" : `aria-pressed="${on}"`}>${esc(label)}${off && off !== " " ? `<small>${esc(off)}</small>` : ""}</button>`;
const bar = (v: number, cls = "", style = ""): string => `<span class="bar ${cls}" ${style ? `style="${style}"` : ""}><i style="transform:scaleX(${Math.max(0.02, Math.min(1, v / 100)).toFixed(2)})"></i></span>`;
const holder = (who: string): string => (who === "sen" ? "Senin" : who ? rivalDef(who).name : "Sahipsiz");
const doing = (h: Hand, m: number): string => (fit(h, m) ? `${JOBS[h.job][0]}${h.job === "bos" ? "" : ` · ${turfDef(h.turf).name}`}` : h.why === "icerde" ? "karakolda" : "evde yatıyor");

export function crewPage(w: World, head: (title: string, sub?: string, back?: string) => string, face: (w: World, id: string) => string): string {
  const p = w.player,
    c = p.crew,
    m = minuteOf(w),
    raid = c.raid,
    could = w.npcs.filter((n) => ABLE[n.id] && !handOf(p, n.id) && (n.rel.player ?? 0) >= 25 && !c.f[`ihanet:${n.id}`]);
  return `${head(c.name || "Tayfa", c.hands.length ? `${c.hands.length}/${room(p)} kişi · haftalık ${tl(wages(p))}` : "Kimin sözü nerede geçiyor")}<div class="ph-body">
    ${raid?.told ? `<div class="ph-raid"><b>Baskın · ${raid.st === "burada" ? "şimdi" : clockText(raid.m)}</b><small>${esc(turfDef(raid.turf).name)}. ${esc(rivalDef(raid.by).crew)}, ${raid.men} kişi.</small>${act(`yol:${turfDef(raid.turf).corner.join(":")}`, "Köşeye git", "", "go")}</div>` : ""}
    <div class="ph-turfs">${TURFS.map((t) => {
      const s = w.turf[t.id];
      return `<button data-ph="bolge:${t.id}" class="${s.who === "sen" ? "mine" : ""}" style="--c:${colourOf(s.who) || "#8a7bb8"}"><b>${esc(t.name)}</b><small>${esc(holder(s.who))}</small>${bar(s.grip)}</button>`;
    }).join("")}</div>
    ${c.hands.length ? `<div class="ph-sum"><small>Kasa</small><b>${tl(c.kasa)}</b><span>Cuma 18:30'da haftalıklar buradan çıkar.</span></div><div class="ph-two">${act("kasa:al", "Kasayı al", c.kasa >= 1 ? "" : "boş")}${act("kasa:koy", `Kasaya ${tl(100)} koy`, p.money >= 100 ? "" : "paran yok")}</div>
      ${c.hands.map((h) => `<button class="ph-line" data-ph="adam:${h.id}">${face(w, h.id)}<span><b>${esc(sender(w, h.id))}</b><small>${esc(doing(h, m))}</small></span><em>${esc(faith(h))}${h.borc ? `<i>${h.borc} hafta</i>` : ""}${bar(h.sadik, h.sadik < 40 ? "low" : "")}</em></button>`).join("")}`
      : `<p class="ph-none">${canLead(p) ? "Yanında kimse yok. Ahbap olduğun biriyle konuşurken \"Benimle çalışır mısın?\" de." : `Adın henüz yetmiyor. Racon 10 ya da itibar 40 olunca mahalleden biri seni dinler. (Racon ${Math.round(p.law.racon)}, itibar ${Math.round(p.stats.itibar)})`}</p>`}
    ${canLead(p) && c.hands.length < room(p) && could.length ? `<p class="ph-none">Sorabileceklerin: ${esc(could.slice(0, 5).map((n) => n.title).join(", "))}.</p>` : ""}
    ${c.log.length ? `<h4>Olanlar</h4><ul class="ph-log">${[...c.log].reverse().slice(0, 6).map((l) => `<li><time>${dayOf(l.m) === dayOf(m) ? "bugün" : dateText(l.m, false)}</time>${esc(l.text)}</li>`).join("")}</ul>` : ""}
    ${c.hands.length ? `<div class="ph-two">${act("tayfaad", "Adı değiştir")}</div>` : ""}</div>`;
}
const pips = (v: number): string => "●".repeat(v) + "○".repeat(Math.max(0, 7 - v));
export function handPage(w: World, id: string, head: (title: string, sub?: string, back?: string) => string, face: (w: World, id: string) => string): string {
  const h = handOf(w.player, id),
    a = ABLE[id],
    n = w.npcs.find((q) => q.id === id),
    m = minuteOf(w);
  if (!h || !n) return `${head(sender(w, id), "", "tayfa")}<div class="ph-body"><p class="ph-none">Artık yanında değil.</p></div>`;
  return `${head(sender(w, id), doing(h, m), "tayfa")}<div class="ph-body">
    <div class="ph-man">${face(w, id)}<div><b>${esc(HUY[a.huy][0])}</b><small>${esc(HUY[a.huy][1])}</small><small class="pips">Yumruk ${pips(a.guc)}<br>Göz ${pips(a.goz)}<br>Dil ${pips(a.dil)}</small></div></div>
    <div class="ph-loyal"><span>Sadakat</span>${bar(h.sadik, h.sadik < 40 ? "low" : "")}<b>${esc(faith(h))}</b></div>
    <p class="ph-none">Haftalığı ${tl(h.ucret)}${h.borc ? `, ${h.borc} haftadır ödenmedi` : ""}. ${dateText(h.since, false)} gününden beri yanında.</p>
    <h4>Ne yapsın?</h4><div class="ph-four">${(Object.keys(JOBS) as Hand["job"][]).map((j) => act(`gorev:${id}:${j}`, JOBS[j][0], "", "", h.job === j)).join("")}</div>
    <p class="ph-none">${esc(JOBS[h.job][1])}</p>
    ${h.job === "bos" ? "" : `<h4>Nerede?</h4><div class="ph-four">${TURFS.map((t) => act(`yer:${id}:${t.id}`, t.name, "", "", h.turf === t.id)).join("")}</div>`}
    <h4>Aranız</h4><div class="ph-two">${act(`zam:${id}`, `Zam yap · +${tl(20)}`)}${act(`yolla:${id}`, "Yol ver")}</div></div>`;
}
export function turfPage(w: World, id: string, head: (title: string, sub?: string, back?: string) => string): string {
  const t = turfDef(id),
    s = w.turf[id],
    c = w.player.crew,
    how = c.how[id] ?? "koru",
    r = s.who && s.who !== "sen" ? w.rivals[s.who] : null,
    here = c.hands.filter((h) => h.turf === id && h.job !== "bos");
  return `${head(t.name, holder(s.who), "tayfa")}<div class="ph-body" style="--c:${colourOf(s.who) || "#8a7bb8"}">
    <div class="ph-loyal grip"><span>Tutuş</span>${bar(s.grip)}<b>%${Math.round(s.grip)}</b></div>
    <p class="ph-none">${keepers(w, id).length} dükkân: ${esc(keepers(w, id).map((n) => n.title).join(", "))}.${r ? ` ${esc(rivalDef(s.who).name)} ${r.men} adamla tutuyor${r.sulh > minuteOf(w) ? "; aranızda söz var" : ""}.` : ""}</p>
    ${here.length ? `<p class="ph-none">Senden: ${esc(here.map((h) => `${sender(w, h.id)} (${JOBS[h.job][0].toLocaleLowerCase("tr")})`).join(", "))}.</p>` : ""}
    ${s.who === "sen" ? `<h4>Düzen</h4><div class="ph-two">${act(`duzen:${id}:koru`, "Kolla", "", "", how === "koru")}${act(`duzen:${id}:harac`, "Haraca bağla", "", "", how === "harac")}</div><p class="ph-none">${how === "koru" ? "Para az, dua çok. Esnaf sana %8 indirim yapıyor." : "Para çok, yüzler asık. Dosyan kabarır, bir gün biri konuşur."} Haftalık aşağı yukarı ${tl(income(w, id))}; cumartesi toplanır.</p>` : `<p class="ph-none">${s.who ? "Köşesini akşam altıdan sonra isteyebilirsin. Adamların \"Baskı\"daysa tutuşu gün gün gevşer." : "Sahipsiz. Köşede durup sahip çıkman ya da oraya nöbetçi koyman yeter."}</p>`}
    ${act(`yol:${t.corner[0]}:${t.corner[1]}`, "Köşeye git", "", "go")}</div>`;
}
/** A press on one of the crew's pages; null if it was not one. */
export function crewPress(w: World, verb: string, a: string, b: string): string | null {
  if (verb === "kasa") return a === "al" ? takeKasa(w) : putKasa(w, 100);
  if (verb === "gorev") {
    const h = handOf(w.player, a);
    if (!h) return "";
    const job = b as Hand["job"],
      held = mine(w);
    // a job that cannot be done where they are takes them to the first place where it can
    const turf = job === "topla" && !held.includes(h.turf) ? (held[0] ?? h.turf) : job === "baski" && w.turf[h.turf].who === "sen" ? (TURFS.find((t) => w.turf[t.id].who !== "sen")?.id ?? h.turf) : h.turf;
    return setJob(w, a, job, turf);
  }
  if (verb === "yer") return setJob(w, a, handOf(w.player, a)?.job ?? "bos", b);
  if (verb === "zam") return raise(w, a);
  if (verb === "yolla") return letGo(w, a);
  if (verb === "duzen") return setHow(w, a, b as "koru" | "harac");
  if (verb === "tayfaad") return rename(w);
  return null;
}
export const crewBadge = (w: World): number => (w.player.crew.raid?.told ? 1 : 0) + w.player.crew.hands.filter((h) => h.borc > 0).length;
