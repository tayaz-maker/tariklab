// The telephone's pages about one's own walls: the places one owns, whoever rents them, what is broken and what can be
// made of them ("Mülk"); and at home, the works and whoever can be called to the door.
import { esc } from "../esc.ts";
import { faceLook, portrait } from "../../render/folk.ts";
import type { Property, World } from "../../core/types.ts";
import { dateText, minuteOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { ablative } from "../../core/suffix.ts";
import { DEEDS, DOOR_OF, FAULTS, FLOOR_INK, WALL_INK, WORKS } from "../../world/money/lease.ts";
import { DISHES } from "../../world/work/orders.ts";
import { onar } from "../../sim/family/ev.ts";
import { askedRent, askLandlady, begin, CHOCOLATE, condOf, costNow, costOf, doneAt, evict, faultsAt, homeKey, lookAt, mend, NOTICE, offer, OWN_PAINT, ownHands, propOf, raiseRent, rentOf, sign, tenantKind, tenantLook, valueOf, warn, warnStairs, workWhy } from "../../sim/money/estate.ts";
import { stateWord } from "../../sim/family/life.ts";
import { CLEANING, callCleaner, cleanUp, dirtOf, dirtWord, orderFood } from "../../sim/work/orders.ts";
import { atHome, homeComfort } from "../../sim/family/house.ts";
import { buildingById } from "../../world/district.ts";
import { MUDURLER } from "../../world/money/mudur.ts";
import { PAY, birak, devret, hesapSor, mudur, tut } from "../../sim/money/mudur.ts";
import { kapisi, nerede, yeri } from "../../sim/money/uzak.ts";
import { burasi } from "../../sim/yer.ts";
import { ozelIlanlari, ozelSatirlari } from "../../sim/money/ozel.ts";

type Act = (id: string, label: string, off?: string, cls?: string) => string;
type Rows = (list: [string, string][]) => string;
type Head = (title: string, sub?: string, back?: string) => string;
/** Which place is open on the page, which colour is in the hand, and what has been pressed once and wants a second press. */
export const mulk: { sure: string; wall: string; floor: string } = { sure: "", wall: "nane", floor: "ceviz" };

const faces = new Map<string, string>();
const face = (id: string): string => {
  let u = faces.get(id);
  if (!u) faces.set(id, (u = portrait(faceLook(tenantKind(id).name, tenantLook(id))).canvas().toDataURL()));
  return `<img class="face" alt="" src="${u}" />`;
};
/** Where its door is; null when that is in a quarter one is not in. */
const place = (w: World, id: string): [number, number] | null => {
  if (yeri(id) !== burasi(w)) return null;
  const far = kapisi(w, { id });
  if (far) return far;
  const d = DEEDS[DOOR_OF[id] ?? ""];
  if (d) return [d.x, d.y + 0.2];
  const q = buildingById(DOOR_OF[id] ?? "selvi").door!.out;
  return [q[0] + 0.5, q[1] + 0.5];
};
const bar = (v: number): string => `<i class="mk-bar"><u style="width:${Math.round(Math.max(3, Math.min(100, v)))}%"></u></i>`;
const moodWord = (v: number): string => (v >= 72 ? "memnun" : v >= 50 ? "idare ediyor" : v >= 30 ? "kırgın" : "eşya topluyor");
const status = (w: World, q: Property): string =>
  w.player.home.prop === q.id ? "burada oturuyorsun" : q.work ? `ustalar içeride · ${dateText(q.work.until, false)}` : q.tenant ? `${tenantKind(q.tenant.id).name} · ${tl(q.tenant.rent)}/ay${q.tenant.owed ? " · borçlu" : ""}` : q.ask ? `ilanda · ${tl(askedRent(w, q))}/ay${q.offers?.length ? ` · ${q.offers.length} bakan` : ""}` : q.kind === "arsa" ? "boş arsa" : q.id === "ofis" && w.player.biz?.kind === "sirket" ? "şirketin burada" : w.player.shop && q.id === `dk-${w.player.shop.at}` ? "dükkânın" : "boş";

/** What is broken, and the two ways about it. */
function broken(w: World, id: string, act: Act): string {
  const m = minuteOf(w),
    p = w.player,
    list = faultsAt(w, id);
  if (!list.length) return "";
  return `<h4>Bozuk olan</h4>${list.map((x) => {
    const f = FAULTS[x.k];
    return `<div class="ph-job"><b>${esc(f.name)}</b><small>${esc(f.say)}</small>${x.by ? `<small>Usta ${esc(dateText(x.by, false))} günü geliyor.</small>` : `<div class="ph-two${id === "ev" ? " three" : ""}">${act(`ustacagir:${id}:${x.k}`, `Usta · ${tl(costNow(m, x))}`)}${act(`kendin:${id}:${x.k}`, `Kendin · %${Math.round(ownHands(p, x.k) * 100)}`)}${id === "ev" ? act(`evsahibi:${x.k}`, "Ev sahibine söyle") : ""}</div>`}</div>`;
  }).join("")}`;
}
/** The works: what each costs here, how long it takes, and why not. */
function works(w: World, id: string, act: Act): string {
  const q = id === "ev" ? null : propOf(w.player, id)!,
    going = q ? q.work : w.player.house.work,
    home = id === homeKey(w.player),
    paint = q ? costOf(q, "duvar") : Math.round((WORKS.duvar.cost * [0.85, 1, 1.35, 1.8, 1.35][w.player.home.tier]) / 10) * 10,
    look = home ? lookAt(w.player) : (q?.look ?? {});
  if (going) return `<h4>Tadilat</h4><div class="ph-job on"><b>${esc(WORKS[going.k].name)}</b><small>${esc(dateText(going.from, false))} – ${esc(dateText(going.until, false))}. Matkap sabah on, akşam beş.</small>${going.said ? "<small>Merdivenler haberli.</small>" : act(`haber:${id}`, `Komşulara haber ver · ${tl(CHOCOLATE)}`)}</div>`;
  if (q?.tenant) return `<h4>Tadilat</h4><p class="ph-none">İçinde kiracın varken olmaz: matkapla kira aynı aya sığmaz.</p>`;
  const inks = (kind: "wall" | "floor", list: [string, string, string][]): string => `<div class="mk-renk" role="group" aria-label="${kind === "wall" ? "Duvar rengi" : "Zemin"}">${list.map(([k, name, css]) => `<button type="button" data-ph="renk:${kind}:${k}" class="${mulk[kind] === k ? "on" : ""}" aria-label="${esc(name)}" aria-pressed="${mulk[kind] === k}" style="background:${css}"></button>`).join("")}</div>`;
  return `<h4>Tadilat</h4>${Object.keys(WORKS).filter((k) => id !== "ev" || k === "duvar").map((k) => {
    const x = WORKS[k],
      why = workWhy(w, id, k),
      cost = q ? costOf(q, k) : paint,
      now = k === "duvar" ? WALL_INK[look.wall ?? ""]?.[0] : k === "zemin" ? FLOOR_INK[look.floor ?? ""]?.[0] : "";
    return `<div class="ph-job"><b>${esc(x.name)}${now ? ` · ${esc(now)}` : ""}</b><small>${esc(x.not)}</small>
      ${k === "duvar" ? inks("wall", Object.entries(WALL_INK).map(([a, [n, f, g]]): [string, string, string] => [a, n, `linear-gradient(${f} 0 72%, ${g} 72%)`])) : k === "zemin" ? inks("floor", Object.entries(FLOOR_INK).map(([a, [n, f, g]]): [string, string, string] => [a, n, `repeating-linear-gradient(90deg, ${f} 0 10px, ${g} 10px 20px)`])) : ""}
      ${why ? `<small class="mk-neden">${esc(why)}</small>` : `<div class="${k === "duvar" && home ? "ph-two" : ""}">${act(`yap:${id}:${k}`, `${k === "duvar" ? `Ustaya boyat · ${WALL_INK[mulk.wall][0]}` : k === "zemin" ? FLOOR_INK[mulk.floor][0] : "Yaptır"} · ${tl(cost)}`)}${k === "duvar" && home ? act(`boya:${id}`, `Kendin boya · ${tl(Math.round(paint * OWN_PAINT))}`) : ""}</div>`}</div>`;
  }).join("")}`;
}
/** Whoever sees to it all, or the three who would. */
function mudurKutu(w: World, act: Act, rows: Rows): string {
  const s = w.player.mudur,
    x = mudur(w);
  if (!w.player.props.some((q) => q.kind !== "arsa")) return "";
  if (!s || !x) return `<h4>Müdür tut</h4><p class="ph-none">Kiranın yüzde ${PAY}'ini alır; kiracıya, ustaya, geciken kiraya o bakar. Tadilat ve satış sende kalır.</p>${MUDURLER.map((q) => `<div class="ph-job"><b>${esc(q.ad)}</b><small>${esc(q.is)}</small><q>${esc(q.say)}</q><small>Nevzat: ${esc(q.clue)}</small>${act(`mudurtut:${q.id}`, `${q.ad} baksın`, w.player.shop?.subeler?.some((b) => b.mudur === q.id) ? "şubede çalışıyor" : w.player.done[`mudur:yok:${q.id}`] ? "telefonu açmıyor" : "")}</div>`).join("")}`;
  const a = s.ay,
    n = w.player.props.filter((q) => q.mud).length;
  return `<h4>Müdürün</h4><div class="ph-job on"><b>${esc(x.ad)}</b><small>${esc(x.is)} · ${n} yere bakıyor</small>${rows([["Bu ay kira", tl(a.gelir)], ["Masraf", tl(a.gider)], ["Payı", tl(a.pay)], ...(s.son ? ([["Geçen ay sana kalan", tl(r2(s.son.gelir - s.son.gider - s.son.pay))]] as [string, string][]) : [])])}
    ${a.not.length ? `<small>${esc(a.not.at(-1)!)}</small>` : ""}<div class="ph-two">${act("mudurhesap", "Defteri göster")}${act(mulk.sure === "mudurbirak" ? "mudurbirak:evet" : "mudurbirak", mulk.sure === "mudurbirak" ? "Emin misin?" : "Yolları ayır")}</div></div>`;
}
/** The special ones, one to a quarter: how it is with one's own, and what is for sale where one has been. */
function ozelKutu(w: World, rows: Rows): string {
  const l = ozelSatirlari(w), i = ozelIlanlari(w), ilk = (t: [string, string][]): [string, string][] => t.map(([a, b]) => [a.replace(/^./, (c) => c.toLocaleUpperCase("tr")), b]);
  return `${l.length ? `<h4>Özel mülklerin</h4>${rows(ilk(l))}<p class="ph-none">Defteri kapısında durur; haftada bir uğra.</p>` : ""}${i.length ? `<h4>Gördüğün satılıklar</h4>${rows(ilk(i))}<p class="ph-none">Her semtte bir tane, kapısında anahtarlı levha. Oraya gidince alınır.</p>` : ""}`;
}
/** Everything one owns. */
export function estatePage(w: World, arg: string, head: Head, act: Act, rows: Rows): string {
  const p = w.player,
    q = arg ? propOf(p, arg) : undefined;
  if (q) return one(w, q, head, act, rows);
  if (!p.props.length)
    return `${head("Mülk", p.ozel?.length ? `${p.ozel.length} özel mülk` : "Adına bir tapu yok")}<div class="ph-body"><p class="ph-none">Daire, dükkân, ofis: hepsinin haritada bir kapısı var. Kapının yanındaki kâğıtta ne satılık, ne hâlde, kaç para yazar.</p>
      ${w.place ? "<h4>Daramcık’ta</h4>" : ""}${Object.entries(DEEDS).map(([, d]) => act(`yol:${d.x.toFixed(1)}:${(d.y + 0.2).toFixed(1)}`, `${d.name} · kâğıdı oku`, "", "go")).join("")}<p class="ph-none">Alım satım Nevzat'ta: Sahaf Pasajı, birinci kat.</p>${ozelKutu(w, rows)}</div>`;
  const rent = p.props.reduce((v, x) => v + (x.tenant?.rent ?? 0), 0);
  return `${head("Mülk", `${p.props.length} tapu · ayda ${tl(rent)} kira`)}<div class="ph-body">${rows([["Değeri", tl(p.props.reduce((v, x) => v + valueOf(w, x), 0))], ["Aylık kira", tl(rent)], ["Kiracıların borcu", tl(r2(p.props.reduce((v, x) => v + (x.tenant?.owed ?? 0), 0)))]])}
    ${p.props.map((x) => `<button class="ph-line" data-ph="mulkum:${x.id}">${x.tenant ? face(x.tenant.id) : `<i class="mk-ev" aria-hidden="true"></i>`}<span><b>${esc(x.label)}</b><small>${esc(status(w, x))}</small></span><em>${x.kind === "arsa" ? "" : `${(x.faults ?? []).length ? "<i>!</i>" : ""}${esc(stateWord(condOf(x)))}`}</em></button>`).join("")}
    ${mudurKutu(w, act, rows)}${ozelKutu(w, rows)}</div>`;
}
function one(w: World, q: Property, head: Head, act: Act, rows: Rows): string {
  const p = w.player,
    t = q.tenant,
    kind = t ? tenantKind(t.id) : null,
    lives = p.home.prop === q.id,
    mine = p.shop && q.id === `dk-${p.shop.at}`,
    at = place(w, q.id),
    sure = (code: string, label: string): string => act(mulk.sure === code ? `${code}:evet` : code, mulk.sure === code ? "Emin misin? Bir daha bas" : label);
  const tenant = t && kind
    ? `<div class="mk-kisi">${face(t.id)}<div><b>${esc(kind.name)}</b><small>${kind.age} yaşında · ${esc(kind.job)}</small><small>${esc(ablative(dateText(t.since, false)))} beri</small></div></div>
      ${rows([["Kira", `${tl(t.rent)}/ay`], ["Hâli", moodWord(t.mood)], ["Borcu", tl(t.owed)], ["Depozito", tl(t.dep)], ...(t.f.ihtar ? ([["İhtar", String(t.f.ihtar)]] as [string, string][]) : []), ...(t.f.dava ? ([["Dava", "sürüyor"]] as [string, string][]) : []), ...(t.f.out ? ([["Çıkıyor", dateText(t.f.out, false)]] as [string, string][]) : [])])}
      ${t.owed ? act(`ihtar:${q.id}`, `Noterden ihtar çek · ${tl(NOTICE)}`) : ""}
      ${t.f.out ? "" : `<h4>Evini geri almak</h4>${sure(`cik:${q.id}:para`, `Taşınma parası ver · ${tl(r2(t.rent * 2))}`)}${sure(`cik:${q.id}:yil`, "Kendi ihtiyacın için · bir yıl dolunca")}${t.f.dava ? "" : sure(`cik:${q.id}:dava`, "Tahliye davası · iki ihtar ister")}`}`
    : "";
  const letting = !t && !lives && !mine && q.kind !== "arsa" && !q.work
    ? `<h4>Kiraya vermek</h4>${rows([["Çevrede kira", `${tl(rentOf(w, q))}/ay`], ["İstediğin", `${tl(askedRent(w, q))}/ay`]])}
      <div class="mk-fiyat dk-adim"><button type="button" data-ph="iste:${q.id}:-" aria-label="Kirayı düşür">−</button><b>%${q.ask || 100}</b><button type="button" data-ph="iste:${q.id}:+" aria-label="Kirayı artır">+</button></div>
      ${q.ask ? act(`ilanyok:${q.id}`, "İlanı indir") : act(`ilanas:${q.id}`, "İlanı as")}
      ${q.ask ? ((q.offers ?? []).length ? (q.offers ?? []).map((id) => {
        const k = tenantKind(id);
        return `<div class="ph-job"><div class="mk-kisi">${face(id)}<div><b>${esc(k.name)}</b><small>${k.age} · ${esc(k.job)}</small></div></div><q>${esc(k.say)}</q><small>Nevzat: ${esc(k.clue)}</small>${act(`anahtar:${q.id}:${id}`, `Anahtarı ver · ${tl(askedRent(w, q))}/ay`, "", "go")}</div>`;
      }).join("") : `<p class="ph-none">Daha bakan yok. Kira düşükse çabuk, yüksekse nazlanarak gelirler.</p>`) : ""}`
    : "";
  return `${head(q.label, `${tl(valueOf(w, q))} · alışı ${tl(q.paid)}`, "mulk")}<div class="ph-body">
    ${q.kind === "arsa" ? `<p class="ph-none">Bir tel çit, bir levha, bir de manzara. Arsa bekler; sen de beklersin.</p>` : `<div class="mk-hal"><span>Hâli · ${esc(stateWord(condOf(q)))}</span>${bar(condOf(q))}</div>`}
    ${lives ? `<p class="ph-none">Burada oturuyorsun. Tadilat da, çağıracakların da telefonundaki Ev sayfasında durur.</p>` : mine ? `<p class="ph-none">İçinde kendi dükkânın var; kira vermiyorsun.</p>` : ""}
    ${tenant}${broken(w, q.id, act)}${letting}${q.kind === "arsa" ? "" : works(w, q.id, act)}
    ${w.player.mudur && q.kind !== "arsa" && !lives ? `<h4>Müdür</h4><p class="ph-none">${q.mud ? `Burası ${esc(mudur(w)!.ad)}'de: kiracı, usta, kira ondan sorulur.` : "Buraya sen bakıyorsun."}</p>${act(`mudurver:${q.id}`, q.mud ? "Kendin bak" : "Müdüre bırak")}` : ""}
    ${q.kind === "arsa" ? "" : at ? act(`yol:${at[0].toFixed(1)}:${at[1].toFixed(1)}`, "Kapısına git", "", "go") : `<p class="ph-none">Kapısı ${esc(nerede(q.id))}; önce oraya gitmen gerek.</p>`}
</div>`;
}
/** At home: what can be done to it, and who can be called. For the furniture page's other two leaves. */
export function homeWorks(w: World, act: Act, rows: Rows): string {
  const p = w.player,
    id = homeKey(p);
  return `${rows([["Rahatlığı", homeComfort(p).toFixed(1).replace(".", ",")], ["Yapılanlar", Object.keys(doneAt(p)).filter((k) => WORKS[k]).map((k) => WORKS[k].name).join(", ") || "daha bir şey yok"]])}${broken(w, id, act)}${works(w, id, act)}${id === "ev" ? `<p class="ph-none">Kiralık evde yalnız duvar senindir, o da rengi kadar.</p>` : ""}`;
}
export function homeCalls(w: World, act: Act, rows: Rows): string {
  const p = w.player,
    h = p.house,
    d = dirtOf(p);
  return `${h.call ? `<div class="ph-job on"><b>${h.call.k === "yemek" ? "Yemek yolda" : "Şükran Hanım geliyor"}</b><small>${h.call.k === "yemek" ? esc(DISHES.find((q) => q[0] === h.call!.what)![1]) : "Temizlik iki saat sürer."}</small></div>` : ""}
    <h4>Yemek söyle</h4>${DISHES.map(([id, name, price]) => act(`soyle:${id}`, `${name} · ${tl(price + 2)}`, h.call ? "biri yolda" : "")).join("")}
    <h4>Temizlik</h4>${rows([["Evin hâli", dirtWord(d)]])}<div class="ph-two">${act("temizle", "Kendin temizle", !atHome(w) ? "evde değilsin" : d < 10 ? "ev temiz" : "")}${act("temizlikci", `Şükran Hanım · ${tl(CLEANING)}`, h.call ? "biri geliyor" : d < 15 ? "ev temiz" : "")}</div>
    <p class="ph-none">Eve gelen evi görür. Gördüğünü de merdivende anlatır.</p>`;
}
/** A press on any of them: what is said, or null when it was none of these. `close`: the world goes on now. */
export function estatePress(w: World, verb: string, a: string, b: string, c: string): { said: string; close?: boolean } | null {
  const was = mulk.sure,
    away = w.player.held,
    say = (said: string): { said: string; close?: boolean } => ({ said, close: (!!w.player.held && w.player.held !== away) || w.player.career.at?.k === "hal" });
  mulk.sure = "";
  if (verb === "renk") {
    if (a === "wall" || a === "floor") mulk[a] = b;
    return { said: "" };
  }
  if (verb === "ilanas") return say(offer(w, a, 100));
  if (verb === "ilanyok") return say(offer(w, a, 0));
  if (verb === "iste") {
    const q = propOf(w.player, a);
    return q ? say(offer(w, a, Math.max(70, Math.min(130, (q.ask || 100) + (b === "+" ? 5 : -5))))) : null;
  }
  if (verb === "anahtar") return say(sign(w, a, b));
  if (verb === "ihtar") return say(warn(w, a));
  if (verb === "cik") {
    if (c === "evet" && was === `cik:${a}:${b}`) return say(evict(w, a, b as "para" | "yil" | "dava"));
    mulk.sure = `cik:${a}:${b}`;
    return say("Emin misin? Bir kez daha bas.");
  }
  if (verb === "mudurtut") return say(tut(w, a));
  if (verb === "mudurver") return say(devret(w, a));
  if (verb === "mudurhesap") return say(hesapSor(w));
  if (verb === "mudurbirak") {
    if (a === "evet" && was === "mudurbirak") return say(birak(w));
    mulk.sure = "mudurbirak";
    return say("Emin misin? Bir kez daha bas.");
  }
  if (verb === "zamyap") return say(raiseRent(w, a, Number(b)));
  if (verb === "ustacagir") return say(mend(w, a, b, "usta"));
  if (verb === "kendin") return say(onar(w, a, b));
  if (verb === "evsahibi") return say(askLandlady(w, a));
  if (verb === "yap") return say(begin(w, a, b, b === "duvar" ? mulk.wall : b === "zemin" ? mulk.floor : ""));
  if (verb === "boya") return say(begin(w, a, "duvar", mulk.wall, true));
  if (verb === "haber") return say(warnStairs(w, a));
  if (verb === "soyle") return say(orderFood(w, a));
  if (verb === "temizlikci") return say(callCleaner(w));
  if (verb === "temizle") return say(cleanUp(w));
  return null;
}
