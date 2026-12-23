// Elden on the telephone: what the neighbours are parting with, what the player has standing at home, and what is to be
// done with each of them. The rules are in sim/trade.ts, the things in world/goods.ts, their pictures in render/goods.ts.
import type { Ad, Item, World } from "../core/types.ts";
import { clockText, dayOf, minuteOf } from "../core/time.ts";
import { count, tl } from "../core/money.ts";
import { dative, untilTime } from "../core/suffix.ts";
import { checkLabel } from "../sim/story.ts";
import { sender } from "../sim/phone.ts";
import { CLOTH, SCRAP, askFor, clothWhy, condWord, doorOf, eldenLead, goSee, kept, lookThrough, mend, mendCheck, mendCost, mendWhy, putUp, rankOf, roomFor, scrap, spreadCloth, starsOfDealer, worth } from "../sim/trade.ts";
import { GOODS } from "../world/goods.ts";
import { areaName } from "../world/map.ts";
import { good } from "../render/goods.ts";

const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
const act = (id: string, label: string, off = "", cls = ""): string => `<button class="ph-act ${cls}" data-ph="${esc(id)}" ${off ? "disabled" : ""}>${esc(label)}${off ? `<small>${esc(off)}</small>` : ""}</button>`;
const pics = new Map<string, string>();
export const goodPic = (k: string, size = 2): string => {
  let u = pics.get(k);
  if (!u) pics.set(k, (u = good(k).canvas().toDataURL()));
  return `<img class="pic good" alt="" width="${28 * size}" height="${28 * size}" src="${u}" />`;
};
const stars = (v: number): string => "★★★★★".slice(0, Math.round(v)) + "☆☆☆☆☆".slice(0, 5 - Math.round(v));
const bar = (v: number): string => `<span class="bar ${v < 45 ? "low" : ""}"><i style="transform:scaleX(${Math.max(0.03, Math.min(1, v / 100)).toFixed(2)})"></i></span>`;
const who = (w: World, id: string) => w.npcs.find((n) => n.id === id);
/** Where somebody is to be found, and how long the walk is. */
function whereabouts(w: World, id: string): string {
  const n = who(w, id);
  if (!n) return "taşınmış";
  const out = n.hidden === null,
    d = doorOf(n),
    [x, y] = out ? [n.x, n.y] : [d.x, d.y],
    mins = Math.max(1, Math.round((Math.abs(x - w.player.x) + Math.abs(y - w.player.y)) / 2.6));
  return n.hidden === "away" ? "karşı yakada, akşam döner" : `${out ? areaName(n.x, n.y) : d.name} · ${mins} dk`;
}
/** Friends who have been looking for one: worth knowing before the money leaves the pocket. */
const seekers = (w: World, k: string): string[] => GOODS[k].want.filter((id) => (who(w, id)?.rel.player ?? 0) >= 12).map((id) => sender(w, id));
type Head = (title: string, sub?: string, back?: string) => string;

export function eldenPage(w: World, arg: string, head: Head): string {
  const e = w.player.elden,
    m = minuteOf(w),
    mine = arg === "bende";
  const ads = [...e.ads].sort((a, b) => b.id - a.id),
    html = `${head("Elden", `${rankOf(e).name} · ${stars(starsOfDealer(e))} · ${count(e.n)} satış`)}<div class="ph-tabs"><button data-ph="app:elden" class="${mine ? "" : "on"}">İlanlar${ads.length ? ` · ${ads.length}` : ""}</button><button data-ph="bende:1" class="${mine ? "on" : ""}">Bendekiler · ${kept(e)}/${roomFor(w)}</button></div><div class="ph-body">
    ${mine ? own(w, m) : ads.length ? ads.map((a) => `<button class="ph-line ware ${a.seen ? "" : "new"}" data-ph="ilanbak:${a.id}">${goodPic(a.k)}<span><b>${esc(GOODS[a.k].name)}</b><small>${esc(sender(w, a.who))} · “${esc(condWord(a.told))}”</small><small>${esc(whereabouts(w, a.who))}</small></span><em>${tl(a.ask)}${e.go === a.id ? "<i>yolda</i>" : ""}</em></button>`).join("") : `<p class="ph-none">Şu an satılık bir şey yok. Gün içinde düşer; iyisi çabuk gider.</p>`}
    ${mine || !ads.length ? "" : `<p class="ph-none">Yazıya değil kendisine bak: gidip gör, kusurunu bul, pazarlığını yap.</p>`}</div>`;
  if (!mine) lookThrough(w);
  return html;
}
const deal = (w: World, i: Item): string => `${tl(i.deal!.price)} · ${sender(w, i.deal!.who)}`;
const limit = (i: Item, m: number): string => (GOODS[i.k].big ? "19:00" : `${dayOf(i.deal!.by) > dayOf(m) ? "yarın " : ""}${clockText(i.deal!.by)}`);
function own(w: World, m: number): string {
  const e = w.player.elden;
  return `${e.items.map((i) => `<button class="ph-line ware" data-ph="mal:${i.id}">${goodPic(i.k)}<span><b>${esc(GOODS[i.k].name)}</b><small>${i.deal ? esc(deal(w, i)) : i.ask ? `ilanda · ${tl(i.ask)}` : "evde duruyor"}</small>${i.known ? bar(i.cond) : `<small>durumu belli değil</small>`}</span><em>${i.deal ? `<i>${limit(i, m)}</i>` : `<small>alış</small>${tl(i.paid)}`}</em></button>`).join("") || `<p class="ph-none">Elinde bir şey yok. İlanlardan bir şey al, elden geçir, üstüne koy, sat.</p>`}
    ${e.n ? `<div class="ph-rows"><div><span>Bugüne dek kazancın</span><b>${tl(e.made)}</b></div></div>` : ""}
    <h4>Salı pazarı</h4>${act("ortu", `Örtü ser, elindekileri sat · ${tl(CLOTH.price)}`, clothWhy(w))}
    <p class="ph-none">İki buçuk saat bağırırsın; küçük parçalar biraz ucuza ama hemen gider.</p>`;
}
/** One advertisement, large. */
export function adPage(w: World, id: number, head: Head, face: (w: World, id: string) => string): string {
  const e = w.player.elden,
    a: Ad | undefined = e.ads.find((q) => q.id === id);
  if (!a) return `${head("İlan", "", "elden")}<div class="ph-body"><p class="ph-none">Bu ilan kaldırılmış. İyisi çabuk gider.</p></div>`;
  const g = GOODS[a.k],
    wants = seekers(w, a.k),
    left = Math.max(1, Math.round((a.until - minuteOf(w)) / 60));
  return `${head(g.name, `${tl(a.ask)} · ${left} saat daha durur`, "elden")}<div class="ph-body ph-good"><div class="shelf">${goodPic(a.k, 4)}</div>
    <div class="ph-rows"><div><span>Tertemizi</span><b>${tl(g.base)}</b></div><div><span>Yazdığı gibiyse</span><b>${tl(Math.round(worth(a.k, a.told, false) / 5) * 5)}</b></div><div><span>İstediği</span><b class="gold">${tl(a.ask)}</b></div></div>
    <p class="says">“${esc(condWord(a.told).charAt(0).toLocaleUpperCase("tr") + condWord(a.told).slice(1))}. Görüp alan alır.”</p>
    <div class="ph-line still">${face(w, a.who)}<span><b>${esc(sender(w, a.who))}</b><small>${esc(whereabouts(w, a.who))}</small></span></div>
    ${wants.length ? `<p class="ph-none tip">Tanıdıklarından arayan var: ${esc(wants.join(", "))}.</p>` : ""}
    ${g.big ? `<p class="ph-none">Büyük parça: araban yoksa hamal ister, evde iki yer tutar.</p>` : ""}
    <p class="ph-none">${kept(e) + (g.big ? 2 : 1) > roomFor(w) ? "Evde yer yok; önce bir şey sat." : `Evde ${roomFor(w) - kept(e)} yer var.`}</p></div>
    <footer class="ph-foot">${act(`git:${a.id}`, e.go === a.id ? "Vazgeç" : "Git, gör", "", e.go === a.id ? "" : "go")}</footer>`;
}
/** Something of the player's own, and all that can be done with it. */
export function goodPage(w: World, id: number, head: Head): string {
  const p = w.player,
    i = p.elden.items.find((q) => q.id === id),
    m = minuteOf(w);
  if (!i) return `${head("Elden", "", "bende")}<div class="ph-body"><p class="ph-none">O artık sende değil.</p></div>`;
  const g = GOODS[i.k],
    n = i.hot ? who(w, i.hot) : null,
    wants = seekers(w, i.k),
    fair = askFor(i, 1);
  return `${head(g.name, i.deal ? "satıldı" : i.ask ? `ilanda · ${tl(i.ask)}` : `alış ${tl(i.paid)}`, "bende")}<div class="ph-body ph-good"><div class="shelf">${goodPic(i.k, 4)}</div>
    ${i.known ? `<div class="ph-loyal"><span>Durumu</span>${bar(i.cond)}<b>${esc(condWord(i.cond))}</b></div>${i.flaw ? `<p class="tags"><i class="bad">${esc(g.flaw)}</i></p>` : ""}` : `<p class="ph-none">İyice bakmadan aldın; kusuru varsa elden geçirince çıkar.</p>`}
    ${i.hot && i.known ? `<p class="ph-none tip">Altında bir isim kazılı: ${esc(n?.title ?? "okunmuyor")}.</p>` : ""}
    ${wants.length && !i.deal ? `<p class="ph-none tip">Bundan arayan: ${esc(wants.join(", "))}.</p>` : ""}
    ${i.deal
      ? `<div class="ph-sum"><small>${esc(dative(sender(w, i.deal.who)))} söz verdin</small><b>${tl(i.deal.price)}</b><span>${g.big ? "Akşam yedide kapından alacak." : `${dayOf(i.deal.by) > dayOf(m) ? "Yarın" : "Bugün"} ${untilTime(clockText(i.deal.by))} götür. ${esc(whereabouts(w, i.deal.who))}`}</span></div>${g.big ? "" : act("teslim", "Götür", eldenLead(w) ? "" : "şimdi bulunamaz", "go")}`
      : `<h4>Elden geçir</h4>${act(`onar:${i.id}`, i.fixed ? "Elden geçti" : `${tl(mendCost(i))} · ${g.big ? "80" : "55"} dk · ${checkLabel(p, mendCheck(i)).replace("🎲 ", "")}`, i.fixed ? " " : mendWhy(w, i))}
        <h4>İlana koy</h4><div class="ph-two three">${([[0.85, "Çabuk"], [1, "Değerinde"], [1.2, "Nazlan"]] as const).map(([k, label]) => `<button class="ph-act${i.ask === askFor(i, k) ? " on" : ""}" data-ph="koy:${i.id}:${k}" aria-pressed="${i.ask === askFor(i, k)}">${label}<small class="v">${tl(askFor(i, k))}</small></button>`).join("")}</div>
        ${i.ask ? act(`koy:${i.id}:0`, "İlanı kaldır") : ""}
        <p class="ph-none">Eder: ${i.known && !i.flaw ? tl(fair) : `kusursuz olsa ${tl(fair)}`}. Ucuza yazarsan bugün, nazlanırsan bir ara.</p>
        ${act(`hurda:${i.id}`, `Eskiciye ver · ${tl(Math.max(1, Math.round(worth(i.k, i.cond, i.flaw) * SCRAP)))}`)}`}</div>`;
}
/** A press on one of these pages: what was said, `close` when time passes, or a place to walk to; null if it was not one. */
export function eldenPress(w: World, verb: string, a: string, b: string): { said?: string; close?: boolean; walk?: [number, number] } | null {
  const id = Number(a);
  if (verb === "git") {
    const said = goSee(w, id),
      to = w.player.elden.go ? eldenLead(w) : null;
    return to ? { walk: to.at } : { said: w.player.elden.go ? "Şu an evinde de sokakta da değil. Dönünce yol görünür." : said };
  }
  if (verb === "teslim") {
    w.player.elden.go = 0;
    const to = eldenLead(w);
    return to ? { walk: to.at } : { said: "Şu an ortalıkta yok." };
  }
  if (verb === "onar") {
    const said = mend(w, id);
    return said ? { said } : { close: true };
  }
  if (verb === "ortu") {
    const said = spreadCloth(w);
    return said ? { said } : { close: true };
  }
  if (verb === "koy") return { said: putUp(w, id, Number(b)) };
  if (verb === "hurda") return { said: scrap(w, id) };
  return null;
}
