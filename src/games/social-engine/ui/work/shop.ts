// The shop on the telephone: how the day is going, what stands on the shelves and for how much, who works there, and the
// room itself. While there is no shop it shows the rooms that stand empty. What any of it means is decided in sim/work/shop.ts.
import type { Shop, World } from "../../core/types.ts";
import { DAY, DAY_NAMES, clockText, dateOf, dateText, dayOf, dowOf, minuteOf } from "../../core/time.ts";
import { even, r2, tl } from "../../core/money.ts";
import { genitive } from "../../core/suffix.ts";
import { SEMTLER } from "../../world/areas/index.ts";
import { mudurOf } from "../../world/money/mudur.ts";
import { burasi, disarida } from "../../sim/yer.ts";
import { subeAct, subeEngeli, subeHesap, subeOf } from "../../sim/work/sube.ts";
import { subeDefteri } from "../../sim/work/subesayfa.ts";
import { subeYeri } from "../../sim/work/subeyeri.ts";
import { ATTR_LABELS } from "../../sim/rpg.ts";
import { FLOAT,
  ADS, ON_BOOKS, advertise, atShop, billOf, buyFix, choice, countTill, daily, eyeOf, fixedCost, freeRoom, handOver, handsFor, handsOn, have, isOpenNow, lookOf, moveOff, nameShop, needs, nextTruck, order, ownsRoom, pace, payTab,
  priceOf, pulls, quickness, raise, sellable, sendOff, setDay, setOpen, setPot, setPrice, setTab, setTrust, shelfRoom, shopName, shopWorth, tabLimit, takeOn, till, wareOf, wholesale,
} from "../../sim/work/shop.ts";
import { FIX, ROOMS, SHOPS, STEPS, kindOf, roomOf, type Ware } from "../../world/work/shops.ts";
import { buildingById } from "../../world/district.ts";
import { whenWord } from "../../sim/time/agenda.ts";
import { icon } from "../icons.ts";
import { fixPic } from "../money/wares.ts";
import { esc } from "../esc.ts";
import { isi } from "../../world/people.ts";

type Act = (id: string, label: string, off?: string, cls?: string) => string;
type Rows = (r: [string, string][]) => string;
type Leaf = "bugun" | "raf" | "ekip" | "yer" | "sube";
/** Which leaf was open, and what cannot be taken back until it has been pressed twice. */
export const dukkan: { leaf: Leaf; sure: string } = { leaf: "bugun", sure: "" };

const doorOf = (at: string): [number, number] => buildingById(at).door!.out;
const go = (at: string, act: Act, label = "Yola çık"): string => act(`yol:${(doorOf(at)[0] + 0.5).toFixed(1)}:${(doorOf(at)[1] + 0.5).toFixed(1)}`, label, "", "go");
const step = (id: string, label: string, what: string): string =>
  `<span class="dk-adim"><button type="button" data-ph="${id}:-" aria-label="${esc(what)} azalt">−</button><b>${esc(label)}</b><button type="button" data-ph="${id}:+" aria-label="${esc(what)} artır">+</button></span>`;
const pick = (id: string, on: string, list: [string, string][]): string => `<div class="dk-sec n${list.length}" role="group">${list.map(([k, label]) => `<button type="button" data-ph="${id}:${k}" class="${k === on ? "on" : ""}" aria-pressed="${k === on}">${esc(label)}</button>`).join("")}</div>`;

/** The empty rooms, for whoever has no shop yet. */
function rooms(w: World, act: Act, rows: Rows): string {
  return `<p class="ph-none">Daramcık’ta üç boş dükkân var. Kapısından girip bakarsın; ne açacağına orada karar verirsin.</p>
    ${ROOMS.map((r) => `<div class="ph-job"><b>${esc(r.name)}</b><small>${esc(r.at)} · ${tl(r.rent)}/ay</small><q>${esc(r.said.replace(/^"|"$/g, ""))}</q>${disarida(w) ? "" : go(r.id, act)}</div>`).join("")}
    <h4>Ne açılır?</h4>${rows(SHOPS.map((t) => [t.name, t.text.split(".")[0]]))}`;
}

const WORD = (v: number, list: [number, string][]): string => list.find(([at]) => v >= at)?.[1] ?? list[list.length - 1][1];
/** What draws people in and what keeps them away, each on its own bar. */
function why(w: World, s: Shop): string {
  const p = pulls(w, s),
    bar = (label: string, v: number, word: string): string => `<div class="dk-neden"><span>${label}</span><i><u style="width:${Math.round(Math.max(4, Math.min(100, v * 100)))}%"></u></i><em>${esc(word)}</em></div>`;
  return `${bar("Adın", s.ad / 100, WORD(s.ad, [[80, "dilden dile"], [60, "iyi"], [42, "fena değil"], [22, "yeni"], [0, "kötü"]]))}
    ${bar("Fiyat", (p.fiyat - 0.35) / 1, WORD(p.fiyat, [[1.12, "ucuz"], [0.93, "olağan"], [0.7, "pahalı"], [0, "çok pahalı"]]))}
    ${bar("Çeşit", (p.cesit - 0.3) / 0.7, WORD(choice(w, s), [[0.93, "ne ararsan"], [0.7, "yeterli"], [0.4, "eksik"], [0, "boş raf"]]))}
    ${bar("Görünüş", lookOf(s) / 16, WORD(lookOf(s), [[12, "göz alıcı"], [6, "hoş"], [2, "sade"], [0, "çıplak"]]))}
    ${bar("Hız", quickness(w) / 1.1, WORD(quickness(w), [[0.95, "şimşek"], [0.7, "çabuk"], [0.5, "idare eder"], [0, "ağır"]]))}
    ${s.hands.length || eyeOf(s) < 0.99 ? bar("Gözün", eyeOf(s), WORD(eyeOf(s), [[0.9, "hep üstünde"], [0.6, "uğruyorsun"], [0.3, "iş gevşiyor"], [0, "dükkân sahipsiz"]])) : ""}`;
}
function today(w: World, s: Shop, act: Act, rows: Rows): string {
  const m = minuteOf(w),
    t = s.today,
    open = isOpenNow(w),
    who = handsOn(w).map((n) => n.title),
    days = Array.from({ length: 14 }, (_, i) => dayOf(m) - 13 + i),
    of = (d: number): number => (d === dayOf(m) ? t.sales : (s.log.find((q) => q.d === d)?.sales ?? 0)),
    top = Math.max(60, ...days.map(of)),
    miss = Object.entries(s.log.slice(-6).concat({ d: 0, sales: 0, cost: 0, n: 0, lost: 0, sold: {}, miss: t.miss }).reduce<Record<string, number>>((v, d) => {
      for (const id in d.miss) v[id] = (v[id] ?? 0) + d.miss[id];
      return v;
    }, {})).sort((a, b) => b[1] - a[1]).slice(0, 3).filter(([, n]) => n >= 2),
    status = m < s.ready ? `Ustalar içeride · ${whenWord(w, s.ready)}` : open ? `Açık · ${w.player.held === "dukkan" ? "tezgâhta sen varsın" : who.length ? `tezgâhta ${who.join(" ve ")}` : "tezgâh boş"}` : `Kapalı · ${clockText(s.open[0])}–${clockText(s.open[1])}`;
  return `<div class="ph-sum"><small>${esc(status)}</small><b>${tl(t.sales)}</b><span>bugün ${t.n} müşteri${t.lost ? ` · ${t.lost} kişi eli boş döndü` : ""}</span></div>
    ${w.player.held === "dukkan" ? act("dukkan:birak", "Tezgâhtan ayrıl") : atShop(w) ? act("dukkan:tezgah", "Tezgâha geç", m < s.ready ? "ustalar içeride" : "", "go") : disarida(w) ? '<p class="ph-none">Ana dükkânın Daramcık’ta.</p>' : go(s.at, act, "Dükkâna git")}
    <div class="dk-gunler" role="img" aria-label="Son iki haftanın satışı">${days.map((d) => `<i class="${d === dayOf(m) ? "on" : ""}" style="height:${Math.round(4 + (of(d) / top) * 44)}px" title="${esc(dateText(d * DAY, false))}: ${tl(of(d))}"></i>`).join("")}</div>
    <div class="dk-gun-ad" aria-hidden="true"><span>${esc(dateText(days[0] * DAY, false))}</span><span>en çok ${tl(Math.round(top))}</span><span>bugün</span></div>
    ${rows([["Kasada", tl(s.till)], ["Bu ay satış", tl(s.month.sales)], ["Mala giden", tl(s.month.cost)], ["Diğer gider", tl(s.month.out)], ...(s.f.gecenAy === undefined ? [] : ([["Geçen aydan kalan", tl(s.f.gecenAy)]] as [string, string][])), ...(s.owe ? ([["Ödenmemiş", tl(s.owe)]] as [string, string][]) : [])])}
    <div class="ph-two">${act("dukkan:al", "Kasayı cebime al", s.till < 1 ? "kasa boş" : "")}${act("dukkan:koy", `Kasaya ${tl(even(FLOAT))} koy`, w.player.money < 1 ? "cebin boş" : "")}</div>
    ${s.hands.length ? act("dukkan:say", "Kasayı say") : ""}
    ${miss.length ? `<h4>Sorulup bulunmayan</h4>${rows(miss.map(([id, n]) => [wareOf(s, id).name, `${n} kez`]))}` : ""}
    <h4>Seni neden seçiyorlar?</h4>${why(w, s)}
    ${s.jobs.length ? `<h4>Tamirdekiler</h4>${rows(s.jobs.map((j) => [`${kindOf(s.kind).mends!.find((q) => q.id === j.k)!.name} · ${w.npcs.find((n) => n.id === j.who)?.title ?? ""}`, j.st === "hazir" ? "hazır" : `${Math.ceil(j.left)} dk iş · ${whenWord(w, j.due)}`]))}` : ""}
    ${Object.keys(s.book).length ? `<h4>Veresiye defteri</h4>${rows(Object.entries(s.book).map(([id, b]) => [w.npcs.find((n) => n.id === id)?.title ?? "", tl(b.sum)]))}` : ""}`;
}

/** A thing on the shelf: how many, how fast they go, and what is asked for one. */
function shelf(w: World, s: Shop, q: Ware): string {
  const mo = dateOf(minuteOf(w)).mo,
    can = sellable(s, q, mo),
    n = have(s, q.id),
    goes = pace(s, q.id),
    v = s.price[q.id] ?? 2,
    cheap = v < 2 ? "ucuz" : v > 2 ? "pahalı" : "";
  return `<div class="dk-mal ${can ? "" : "yok"}"><div><b>${esc(q.name)}</b><small>${can ? `${q.hour ? "" : `${q.pot || q.life === 1 ? `her sabah ${s.pots[q.id] ?? Math.max(2, Math.ceil(goes * 1.12))}` : `rafta ${n}`} · `}günde ${goes < 10 ? r2(Math.round(goes * 2) / 2).toLocaleString("tr-TR") : Math.round(goes)}${q.hour ? " saat" : ""}${q.cost ? ` · alış ${tl(q.cost)}` : ""}` : q.months && !q.months.includes(mo) ? "mevsimi değil" : "makinesi yok"}</small></div>
    ${can ? step(`fiyat:${q.id}`, tl(priceOf(s, q.id)), `${q.name} fiyatını`) : ""}${cheap ? `<em class="${v < 2 ? "iyi" : "kotu"}">${cheap}</em>` : ""}${can && (q.pot || q.life === 1) ? `<div class="dk-sabah">${step(`tencere:${q.id}`, `${s.pots[q.id] ?? Math.max(2, Math.ceil(goes * 1.12))}`, `${q.name} sayısını`)}</div>` : ""}</div>`;
}
function stock(w: World, s: Shop, act: Act, rows: Rows): string {
  const t = kindOf(s.kind),
    m = minuteOf(w),
    room = shelfRoom(s),
    list = needs(s, m),
    bill = billOf(w, s, list),
    dear = wholesale(w, s) / (s.f.ortak ? 0.94 : 1),
    boxed = t.wares.some((q) => !daily(q) && !q.hour);
  return `${t.wares.map((q) => shelf(w, s, q)).join("")}
    ${t.mends ? `<div class="dk-mal"><div><b>Tamir ücreti</b><small>işine göre ${tl(Math.round(t.mends[0].price * STEPS[s.price.tamir ?? 2]))}'den başlar</small></div>${step("fiyat:tamir", `%${Math.round(STEPS[s.price.tamir ?? 2] * 100)}`, "Tamir ücretini")}</div>` : ""}
    ${dear !== 1 ? `<p class="ph-none">${dear > 1 ? `Mal darlığı: toptancı bu ara %${Math.round((dear - 1) * 100)} pahalı.` : `Mal bol: toptancı bu ara %${Math.round((1 - dear) * 100)} ucuz.`}</p>` : ""}
    ${boxed ? `<h4>Toptancı</h4>${rows([["Kamyon", `salı ve cuma 07:30 · sıradaki ${whenWord(w, nextTruck(m))}`], ["Rafta boş yer", `${freeRoom(s, false)} / ${room.raf}`], ...(room.soguk ? ([["Dolapta boş yer", `${freeRoom(s, true)} / ${room.soguk}`]] as [string, string][]) : []), ...s.coming.map((c): [string, string] => [`Yolda · ${Object.values(c.goods).reduce((v, n) => v + n, 0)} parça`, tl(c.sum)]), ...(s.tab ? ([["Toptancıya borç", `${tl(s.tab)} · ${dateText(s.tabDue, false)}`]] as [string, string][]) : [])])}
      ${act("dukkan:siparis", `Eksikleri ısmarla · ${tl(bill)}`, Object.keys(list).length ? "" : "eksik yok", "go")}
      ${act("dukkan:oto", s.auto ? "Siparişi kendim vereceğim" : "Sipariş kendiliğinden verilsin")}
      ${s.tab ? act("dukkan:borcode", `Toptancıya öde · ${tl(s.tab)}`) : ""}${act("dukkan:vade", s.onTab ? "Malı kapıda peşin alacağım" : `Deftere al · ${tl(tabLimit(s))} sınır, 30 gün`)}` : act("dukkan:oto", s.auto ? "Sabah sayılarını kendim belirleyeceğim" : "Sabah sayıları kendiliğinden")}`;
}

function crew(w: World, s: Shop, act: Act, rows: Rows): string {
  const t = kindOf(s.kind);
  if (t.own) return `<p class="ph-none">Burada anlatan sensin. Yerine geçecek biri, kendi dershanesini açar.</p>`;
  const mine = s.hands.map((h) => {
      const n = w.npcs.find((q) => q.id === h.who)!,
        mood = h.note >= 75 ? "keyfi yerinde" : h.note >= 45 ? "idare ediyor" : h.note >= 22 ? "yüzü asık" : "gözü kapıda";
      return `<div class="ph-job on"><b>${esc(n.title)}</b><small>${tl(h.pay)}/ay${h.ins ? ` + ${tl(Math.round(h.pay * ON_BOOKS))} sigorta` : " · sigortasız"} · ${mood}<br>izin günü: ${h.off < 0 ? (s.days === 127 ? "yok" : "kapalı gün") : DAY_NAMES[h.off].toLocaleLowerCase("tr")}</small>
        <div class="ph-two three">${act(`izingun:${h.who}`, "İzni değiştir")}${act(`zam:${h.who}`, "%6 zam")}${act(dukkan.sure === `cikar:${h.who}` ? `cikar:${h.who}:evet` : `cikar:${h.who}`, dukkan.sure === `cikar:${h.who}` ? "Eminim" : "İşten çıkar")}</div></div>`;
    }).join(""),
    list = handsFor(w);
  return `${mine || `<p class="ph-none">Tek başınasın. Yardımcı olursa sen yokken de dükkân açılır; ikiniz varken sıra çabuk erir.</p>`}
    ${rows([["Maaş günü", "ayın beşi"], ["Sabit gider", `${tl(fixedCost(s, ownsRoom(w.player, s.at)))}/ay`]])}
    ${s.hands.length < 2 ? `<h4>Çalışmak isteyenler</h4>${list.map(({ n, ask, why: no }) => `<div class="ph-job"><b>${esc(n.title)}</b><small>${esc(isi(n))} · ${tl(ask)}/ay ister${no ? ` · ${esc(no)}` : ""}</small>${no ? "" : `<div class="ph-two">${act(`iseal:${n.id}:1`, "Sigortalı al", "", "go")}${act(`iseal:${n.id}:0`, "Sigortasız al")}</div>`}</div>`).join("")}` : ""}`;
}

function place(w: World, s: Shop, act: Act, rows: Rows): string {
  const t = kindOf(s.kind),
    owner = w.player.name.split(" ")[0],
    names = [`${genitive(owner)} Yeri`, `Daramcık ${t.name.split(" ")[0]}`, `Köşe ${t.name.split(" ")[0]}`],
    open = (k: string): string => FIX[k].name;
  return `<div class="ph-job on"><b>${esc(shopName(s))}</b><small>${esc(t.name)} · ${esc(roomOf(s.at).name)}<br>${esc(dateText(s.since, false))} günü açıldı · ${ownsRoom(w.player, s.at) ? "dükkân senin" : `${tl(roomOf(s.at).rent)}/ay kira`}</small></div>
    <h4>Tabela</h4><div class="dk-ad"><input id="dk-ad" maxlength="18" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="Dükkânın adı" placeholder="${esc(shopName(s))}" /><button type="button" class="ph-act go" data-ph="ad">Yazdır</button></div>
    <div class="ph-two three">${names.map((n, i) => act(`adhazir:${i}:${n}`, n)).join("")}</div>
    <h4>Kapıdaki saatler</h4><div class="dk-saat"><span>Açılış</span>${step("acilis", clockText(s.open[0]), "Açılışı")}<span>Kapanış</span>${step("kapanis", clockText(s.open[1]), "Kapanışı")}</div>
    <div class="gunler" role="group" aria-label="Açık günler">${["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((d, i) => `<button type="button" data-ph="gun:${i}" class="${s.days & (1 << i) ? "on" : ""}" aria-pressed="${!!(s.days & (1 << i))}">${d}</button>`).join("")}</div>
    <h4>Veresiye</h4>${pick("veresiye", String(s.trust), [["0", "Yok"], ["1", "Tanıdığa"], ["2", "Herkese"]])}
    <h4>Duyur</h4>${Object.entries(ADS).map(([id, a]) => act(`duyur:${id}`, `${a.label}${a.cost ? ` · ${tl(a.cost)}` : " · bedava"}`, (s.f[`ilan:${id}`] ?? 0) > minuteOf(w) ? `${dateText(s.f[`ilan:${id}`], false)} gününden sonra` : "")).join("")}
    <h4>İçerisi</h4>${act("dukkan:duzen", "Dükkânı düzenle", atShop(w) ? "" : "dükkânda olman gerek", "go")}
    ${s.box.length ? `<p class="ph-none">Depoda: ${esc(s.box.map(open).join(", "))}.</p>` : ""}
    ${Object.keys(FIX).filter((k) => k !== "tezgah" && (!FIX[k].only || FIX[k].only!.includes(s.kind))).map((k) => {
      const f = FIX[k],
        n = f.up ? (s.up[k] ? 1 : 0) : s.fix.filter((q) => q.k === k).length;
      return `<div class="ph-ware">${fixPic(k)}<div><b>${esc(f.name)}</b><small>${esc(f.not)}</small><small class="pips">${esc([f.raf ? `${f.raf} parça` : "", f.soguk ? `${f.soguk} soğuk` : "", f.seats ? `${f.seats.length} kişi` : "", f.zevk ? `Görünüş ${"●".repeat(Math.min(5, f.zevk))}` : "", n ? `sende ${n}` : ""].filter(Boolean).join(" · "))}</small></div>${act(`demirbas:${k}`, tl(f.price), f.up && n ? "var" : "", "go")}</div>`;
    }).join("")}
    <h4>Bırakmak</h4>${s.subeler?.length ? '<p class="ph-none">Şubelerin de bu bedele dahil. Tek şubeyi devretmek için o şubenin tezgâhına git.</p>' : ""}${rows([["Devretsen", tl(shopWorth(w))]])}${act(dukkan.sure === "devret" ? "dukkan:devret:evet" : "dukkan:devret", dukkan.sure === "devret" ? "Eminim, devrediyorum" : "Dükkânı devret")}`;
}

/** Only the till travels. Leases, receipts and handovers stay at the counter. */
function branches(w: World, s: Shop, act: Act, rows: Rows): string {
  return SEMTLER.flatMap(({ id, ad, sube }) => {
    const q = subeOf(w, id), yer = subeYeri(id), han = yer?.han.name ?? sube;
    if (!han && !q) return [];
    const title = [ad, han].filter(Boolean).join(" · "),
      there = burasi(w) === id && yer,
      way = there ? act(`yol:${there.x}:${there.y}`, "Tezgâha git", "", "go") : "";
    if (!q) return [`<div class="ph-job"><b>${esc(title)}</b><small>Giriş katı · 08.00–20.00</small>
      <p>${kindOf(s.kind).own ? "Dersleri kendin verdiğin için ikinci bir yer açamazsın." : "Ana dükkânına bir şube açabilirsin. Masrafı tezgâhta görüp müdürünü seçersin."}</p>${way}</div>`];
    const h = subeHesap(w, id, q.mudur);
    return [`<div class="ph-job on"><b>${esc(title)}</b><small>${esc(mudurOf(q.mudur).ad)} · ${clockText(s.open[0])}–${clockText(s.open[1])}</small>
      ${rows(subeDefteri(w, q))}
      <div class="ph-two">${act(`sube:${id}:yatir`, `Yatır · ${tl(h.yatir)}`, subeEngeli(w, id, "yatir"), "go")}${act(`sube:${id}:cek`, `Çek · ${tl(h.cek)}`, subeEngeli(w, id, "cek"))}</div>
      <small>Çekince kasada beş günlük gider kalır. Fişleri saymak ya da devretmek için tezgâha uğra.</small>${way}</div>`];
  }).join("");
}

/** The whole page. */
export function shopPage(w: World, head: (t: string, s: string) => string, act: Act, rows: Rows): string {
  const s = w.player.shop;
  if (!s) return `${head("Dükkân", "Boş dükkânlar")}<div class="ph-body">${rooms(w, act, rows)}</div>`;
  const tabs: [Leaf, string][] = [["bugun", "Bugün"], ["raf", "Raf"], ["ekip", "Ekip"], ["yer", "Dükkân"], ["sube", "Şube"]],
    page = { bugun: today, raf: stock, ekip: crew, yer: place, sube: branches }[dukkan.leaf];
  return `${head(shopName(s), `${kindOf(s.kind).name} · ${ATTR_LABELS[kindOf(s.kind).attr][0]} işi · ${DAY_NAMES[dowOf(minuteOf(w))].toLocaleLowerCase("tr")}`)}
    <div class="ph-tabs">${tabs.map(([id, label]) => `<button data-ph="yaprak:${id}" class="${dukkan.leaf === id ? "on" : ""}">${label}</button>`).join("")}</div>
    <div class="ph-body">${page(w, s, act, rows)}</div>`;
}
/** A press on it: what is said about it, or null when it was none of its own. `ask`: something for the game around it. */
export function shopPress(w: World, verb: string, a: string, b: string, typed = ""): { said: string; ask?: "tezgah" | "birak" | "duzen" } | null {
  const s = w.player.shop,
    was = dukkan.sure,
    own = ["yaprak", "dukkan", "sube", "fiyat", "tencere", "izingun", "zam", "cikar", "iseal", "ad", "adhazir", "acilis", "kapanis", "gun", "veresiye", "duyur", "demirbas"];
  if (!own.includes(verb)) return null;
  dukkan.sure = "";
  if (verb === "yaprak") {
    dukkan.leaf = a as Leaf;
    return { said: "" };
  }
  if (!s) return { said: "Dükkânın yok." };
  const by = b === "+" ? 1 : -1,
    end = a === "+" ? 30 : -30,
    say = (said: string): { said: string } => ({ said });
  if (verb === "sube") return say(b === "yatir" || b === "cek" ? subeAct(w, a, b) : "");
  if (verb === "fiyat") return say(setPrice(w, a, by));
  if (verb === "tencere") return say(setPot(w, a, by * 2));
  if (verb === "izingun") return say(moveOff(w, a));
  if (verb === "zam") return say(raise(w, a));
  if (verb === "iseal") return say(takeOn(w, a, b === "1"));
  if (verb === "ad") return say(nameShop(w, typed));
  if (verb === "adhazir") return say(nameShop(w, b));
  if (verb === "acilis") return say(setOpen(w, 0, end));
  if (verb === "kapanis") return say(setOpen(w, 1, end));
  if (verb === "gun") return say(setDay(w, Number(a)));
  if (verb === "veresiye") return say(setTrust(w, Number(a) as 0 | 1 | 2));
  if (verb === "duyur") return say(advertise(w, a));
  if (verb === "demirbas") return say(buyFix(w, a));
  if (verb === "cikar") {
    if (b === "evet" && was === `cikar:${a}`) return say(sendOff(w, a, "cikar"));
    dukkan.sure = `cikar:${a}`;
    return say("Emin misin? Bir kez daha bas.");
  }
  if (a === "tezgah" || a === "birak" || a === "duzen") return { said: "", ask: a };
  if (a === "al" || a === "koy") return say(till(w, a === "al"));
  if (a === "say") return say(countTill(w));
  if (a === "siparis") return say(order(w, needs(s, minuteOf(w))));
  if (a === "oto") {
    s.auto = !s.auto;
    if (s.auto) s.pots = {};
    return say(s.auto ? "Eksikler sen söylemeden ısmarlanır." : "Bundan sonra raf boşalırsa sorumlusu sensin.");
  }
  if (a === "vade") return say(setTab(w, !s.onTab));
  if (a === "borcode") return say(payTab(w));
  if (a === "devret") {
    if (b === "evet" && was === "devret") return say(handOver(w));
    dukkan.sure = "devret";
    return say(s.subeler?.length ? "Şubeler dahil bütün işletmeyi devrediyorsun. Eminsen bir daha bas." : "Geri dönüşü yok. Bir kez daha bas.");
  }
  return say("");
}
export { icon };
