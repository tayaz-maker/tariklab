// The bank on the telephone past its first page: what the flat costs besides its walls, the card, what is put aside, and a coin nobody can
// explain. What any of it does is decided in sim/money/bills.ts, sim/money/card.ts and sim/money/nest.ts; this lays it out. It comes after the first screen.
import type { BillKind, Card, World } from "../../core/types.ts";
import { DAY, dateText, dayOf, minuteOf } from "../../core/time.ts";
import { even, tl } from "../../core/money.ts";
import { CLUBS, COIN, LEAVE, LINES, NAMES } from "../../world/money/bills.ts";
import { billsOf, breach, dropLine, join, leave, monthOf, monthSum, owedFor, payBill, takeLine } from "../../sim/money/bills.ts";
import { advance, cardRate, cashRoom, dropCard, limitFor, payCard, takeCard, cardWhen } from "../../sim/money/card.ts";
import { COIN_FELL, COIN_FROM, KEY_PRICE, besWorth, buyCoin, coinOpen, coinPrice, coinUsd, coinWorth, hostOf, leaveGun, moveCold, sellCoins, startBes, stateShare, stopBes, vested } from "../../sim/money/nest.ts";
import { able, owedOnCard } from "../../sim/money/purse.ts";
import { sender } from "../../sim/phone.ts";
import { Pix, blend, hex } from "../../render/pix.ts";
import { esc } from "../esc.ts";
import { pick } from "../family/kids.ts";

type Act = (id: string, label: string, off?: string, cls?: string) => string;
type Rows = (list: [string, string][]) => string;
/** Which membership is being left, and how often one has been asked whether one is sure. */
const going = { id: "", n: 0 };
const none = (t: string): string => `<p class="ph-none">${esc(t)}</p>`,
  units = (v: number): string => v.toLocaleString("tr", { maximumFractionDigits: v < 1 ? 5 : 3 }),
  day = (m: number): string => dateText(m, false);

/** The leaves of the bank there are for this life on this day. */
export const bankLeaves = (w: World): [string, string][] => [["", "Hesap"], ["fatura", "Fatura"], ["kart", "Kart"], ["birikim", "Birikim"], ...(dayOf(minuteOf(w)) >= COIN_FROM ? ([["mangir", COIN.name]] as [string, string][]) : [])];
/** How much there is about the bills and the card that will not see to itself. */
export function bankBadge(w: World): number {
  const p = w.player,
    b = p.bills,
    c = p.fin.card;
  return (b ? b.due.filter((q) => q.late || !b.auto).length : 0) + (c && (c.miss || (b?.auto === false && c.min)) ? 1 : 0);
}

// ---- light, water, a line, and what nobody remembers taking out ---------------------------------------------------------------------------------
function billsPage(w: World, act: Act, rows: Rows): string {
  const p = w.player,
    b = billsOf(w),
    have = able(p, "fatura"),
    line = b.net ? LINES[b.net] : null;
  const one = (k: BillKind): string => {
    const sum = owedFor(w, k),
      cut = b.cut[k] !== undefined,
      late = b.due.some((q) => q.k === k && q.late),
      by = b.due.find((q) => q.k === k)?.by;
    if (k === "net" && !b.net && !sum) return "";
    return `<div class="fatura ${cut ? "kesik" : late ? "gec" : ""}"><div><b>${NAMES[k]}</b><small>${esc(cut ? "Kesik. Ödenince aynı gün açılır." : late ? "Günü geçti." : sum ? `Son gün ${day(by!)}${b.auto ? ", banka öder" : ""}` : `Ayda ${tl(monthOf(w, k))} kadar`)}</small></div>${sum ? act(`fode:${k}`, `${cut ? "Öde, açtır" : "Öde"} · ${tl(sum)}`, have < sum ? "paran yetmiyor" : "", cut || late ? "go" : "") : `<em>${cut ? "kesik" : "borç yok"}</em>`}</div>`;
  };
  return `<div class="faturalar">${(["el", "su", "net"] as const).map(one).join("")}</div>
    <div class="aile-sec" role="group" aria-label="Kim ödesin">${pick("talimat:1", b.auto, "Banka ödesin", "", "Son günü gelince hesaptan çeker; hesapta yoksa çekemez.")}${pick("talimat:0", !b.auto, "Kendim öderim", "", "Fatura gelince telefonuna düşer. Unutan sensin.")}</div>
    <h4>Ev interneti</h4>${line ? none(`${line.name}${b.soz > minuteOf(w) ? `; sözün ${dateText(b.soz, true)} gününe kadar` : "; sözün doldu"}.`) : none("Evde hat yok. Bilgisayar işi telefonun internetiyle yürür, ağır yürür.")}
    <div class="aile-sec" role="group" aria-label="Ev interneti">${Object.entries(LINES).map(([id, q]) => pick(`hat:${id}`, b.net === id, q.name, `ayda ${tl(q.price)}`, q.not)).join("")}</div>
    ${line ? act("hatkapat", breach(w) ? `Hattı kapat · cayma ${tl(breach(w))}` : "Hattı kapat") : ""}
    <h4>Üyelikler</h4>${Object.entries(CLUBS).map(([id, q]) => {
      const u = b.uye[id];
      if (going.id === id && u) return `<div class="fatura gec"><div><b>${esc(LEAVE[going.n])}</b><small>${esc(q.name)}</small></div><div class="ph-two">${act(`uyecik:${id}`, "Eminim")}${act("uyekal", "Kalayım")}</div></div>`;
      return `<div class="fatura"><div><b>${esc(q.name)}</b><small>${esc(u ? `Ayda ${tl(q.price)} · sıradaki ${day(u.next)}${u.idle ? " · bu ara hiç açmadın" : ""}` : `${q.not} Ayda ${tl(q.price)}, ilk ay bedava.`)}</small></div>${u ? act(`uyecik:${id}`, "İptal et") : act(`uye:${id}`, "Üye ol")}</div>`;
    }).join("")}
    ${p.done.uyelik ? rows([["Üyeliklere bugüne dek", tl(p.done.uyelik)]]) : ""}`;
}

// ---- the card -----------------------------------------------------------------------------------------------------------------------------------
function cardPage(w: World, act: Act, rows: Rows): string {
  const p = w.player,
    c = p.fin.card,
    m = minuteOf(w),
    rate = cardRate(w, m).toLocaleString("tr", { maximumFractionDigits: 2 });
  if (!c) {
    const limit = limitFor(w);
    return `${none("Cebinde ve hesabında yetmeyen parayı tamamlar, ay sonunda sana hatırlatır. Kasası olan yerde geçer; tavla masasında, pazarda, elden işte geçmez.")}
      ${rows([["Banka sana ne veriyor", limit ? `${tl(limit)} limit` : p.fin.icra ? "icra varken hiçbir şey" : "şimdilik hiçbir şey"], ["Gecikirse", `ayda yüzde ${rate}`], ["Hesap kesimi", "her ayın 24'ü"]])}
      ${act("kartal", "Kart iste", limit ? "" : p.fin.icra ? "icra dosyan var" : "maaş ya da emekli aylığı istiyorlar", "go")}`;
  }
  const owed = owedOnCard(p),
    free = Math.max(0, c.limit - owed),
    cash = cashRoom(w),
    have = p.money + p.fin.bank;
  return `<div class="plastik ${c.shut ? "kapali" : ""}"><small>${esc(sender(w, "banka"))}</small><i></i><b>${esc(p.name)}</b><span>${c.shut ? "kapalı" : `${tl(free)} kullanılabilir`}</span><u style="width:${Math.min(100, Math.round((owed / Math.max(1, c.limit)) * 100))}%"></u></div>
    ${rows([
      ["Limit", tl(c.limit)], ...(c.owed ? ([["Ekstre", `${tl(c.owed)}${c.by ? ` · son gün ${day(c.by)}` : ""}`], ...(c.min ? [["En az", tl(c.min)]] : [])] as [string, string][]) : []), ["Bu dönem", c.open ? tl(c.open) : "harcama yok"],
      ...c.taksit.map((q): [string, string] => [`Taksit: ${q.what}`, `${q.left} × ${tl(q.sum)}`]), ["Sıradaki kesim", day(c.next)], ["Kalan borca faiz", `ayda yüzde ${rate}`],
    ])}
    ${c.min ? act("kartode:asgari", `Asgarisini öde · ${tl(Math.min(c.min, c.owed))}`, have < Math.min(c.min, c.owed) ? "paran yetmiyor" : "") : ""}
    ${c.owed ? act("kartode:borc", `Ekstreyi öde · ${tl(c.owed)}`, have < c.owed ? "paran yetmiyor" : "", "go") : ""}
    ${owed > c.owed ? act("kartode:hepsi", `Borcun hepsini kapat · ${tl(owed)}`, have < owed ? "paran yetmiyor" : "") : ""}
    <h4>Kart ne zaman çıksın</h4><div class="aile-sec" role="group" aria-label="Kart ne zaman çıksın">${([["yok", "Param yetmeyince", "Önce kendi paran, eksiğini kart tamamlar."], ["hep", "Hep", "Alabildiği her yerde karttan. Paran hesapta kalır, ekstre büyür."], ["dur", "Çekmecede dursun", "Hiç kullanılmaz. Borcu varsa o yine işler."]] as const).map(([id, label, not]) => pick(`kartne:${id}`, c.how === id, label, "", not)).join("")}</div>
    <h4>Karttan nakit</h4>${none("Gece yarısı bile verir. Yüzde üç buçuk o anda gider, faizi o gün başlar.")}<div class="ph-two">${cash >= 50 ? [...new Set([0.25, 0.5, 1].map((q) => even(Math.max(50, Math.floor((cash * q) / 50) * 50))))].filter((v) => v <= cash).map((v) => act(`kartnakit:${v}`, `Çek ${tl(v)}`)).join("") : none("Şimdilik nakit çıkmıyor.")}</div>
    <h4>Vazgeç</h4>${act("kartkes", "Kartı kapat", owed ? "önce borcu" : "")}`;
}

// ---- what is put aside ----------------------------------------------------------------------------------------------------------------------------
function nestPage(w: World, act: Act, rows: Rows): string {
  const p = w.player,
    b = p.fin.bes,
    m = minuteOf(w),
    g = p.bills?.gun,
    save = p.routine.save ?? "dur",
    share = Math.round(stateShare(m) * 100),
    q = besWorth(w),
    years = b ? (m - b.since) / (365 * DAY) : 0,
    of = [50, 100, 250].map(even),
    host = hostOf(w);
  return `<h4>Artan para</h4>${none("İki aylık geçimin hesapta kalır; fazlası her ayın altısında buraya gider.")}<div class="aile-sec" role="group" aria-label="Artan para">${([["dur", "Hesapta dursun", "Durur. Yıllar geçtikçe biraz da erir."], ["vadeli", "Vadeli hesap", "Faiz işler; otuz iki gün dokunamazsın."], ["altin", "Altın", "Gram gram. Düşerse \"uzun vadeli\" denir."], ["dolar", "Dolar", "Tabelaya her sabah bir kere bakılır."]] as const).map(([id, label, not]) => pick(`artan:${id}`, save === id, label, "", not)).join("")}</div>
    <h4>Bireysel emeklilik</h4>${b
      ? `${rows([["Ayda", b.ay ? tl(b.ay) : "ara verdin"], ["Koyduğun", tl(b.mine)], ["Devletin koyduğu", tl(b.state)], ["Fonda şimdi", tl(q.all)], ["Bugün çıkarsan", tl(q.now)], ["Devletin payından", `yüzde ${Math.round(vested(w, b) * 100)} senin · ${years >= 1 ? `${Math.floor(years)} yıl oldu` : "daha bir yıl olmadı"}`]])}${b.geri && m < b.geri ? none(`İşyerin başlattı. ${day(b.geri)} gününe kadar çıkarsan koyduğunun hepsi geri gelir.`) : ""}`
      : none(`Her ay biraz ayırırsın, devlet yüzde ${share} ekler. Üç yıldan önce çıkan devletin payını bırakır; on yıl kalıp elli altısını dolduran hepsini alır.`)}
    <div class="ph-two">${of.map((v) => act(`bes:${v}`, `Ayda ${tl(v)}`, "", b && Math.abs(b.ay - v) < 0.01 ? "on" : "")).join("")}</div>
    ${b ? `<div class="ph-two">${b.ay ? act("bes:0", "Ara ver") : ""}${act("bescik", `Çık · ${tl(b.geri && m < b.geri ? Math.max(q.now, q.mine) : q.now)}`)}</div>` : ""}
    <h4>Altın günü</h4>${g
      ? `${rows([["Kaçıncı ay", `${g.k + 1} / ${g.who.length + 1}`], ["Sıradaki gün", day(g.next)], ["Kimde", host === "sen" ? "sende" : sender(w, host)], ["Senin sıran", g.k > g.turn ? "geçti, çeyrekler sende" : g.k === g.turn ? "bu ay" : `${g.turn + 1}. ay`]])}${act("guncik", g.k > g.turn ? "Günden çık · dokuz çeyreği almıştın" : "Günden çık")}`
      : none("Bir günün yok. Mahallede on kişi bir araya gelince, içlerinden sana güvenen biri kapını çalar.")}`;
}

// ---- the coin -------------------------------------------------------------------------------------------------------------------------------------
let drawn = { key: "", url: "" };
/** Sixty days of it, a column a day: up in cyan, down in pink. */
function graph(w: World): string {
  const m = minuteOf(w),
    d = dayOf(m),
    key = `${w.seed}:${d}`;
  if (drawn.key === key) return drawn.url;
  const n = Math.min(60, d - COIN_FROM + 8),
    v = Array.from({ length: n }, (_, i) => coinUsd(w, m - (n - 1 - i) * DAY)),
    lo = Math.min(...v),
    hi = Math.max(...v),
    W = 120,
    H = 44,
    g = new Pix(W, H).r(0, 0, W, H, hex("#140d2b")),
    y = (q: number): number => Math.round(H - 5 - ((q - lo) / Math.max(1, hi - lo)) * (H - 11)),
    step = W / n;
  for (let i = 8; i < H; i += 9) for (let x = 1; x < W; x += 4) g.p(x, i, hex("#2c2154"));
  for (let i = 0; i < n; i++) {
    const x0 = Math.floor(i * step),
      x1 = Math.max(x0 + 1, Math.floor((i + 1) * step)),
      top = y(v[i]),
      up = i === 0 || v[i] >= v[i - 1],
      ink = hex(up ? "#45e0f0" : "#ff4fa0"),
      was = i ? y(v[i - 1]) : top;
    g.r(x0, top, x1 - x0, H - top, blend(hex("#140d2b"), ink, 0.24));
    g.r(x0, Math.min(top, was), 1, Math.abs(top - was) + 1, ink).r(x0, top, x1 - x0, 2, ink);
  }
  drawn = { key, url: g.canvas().toDataURL() };
  return drawn.url;
}
function coinPage(w: World, act: Act, rows: Rows): string {
  const p = w.player,
    m = minuteOf(w),
    c = p.fin.coin,
    d = dayOf(m),
    open = coinOpen(m),
    now = coinPrice(w),
    usd = coinUsd(w, m),
    was = coinUsd(w, m - 30 * DAY),
    by = Math.round((usd / was - 1) * 100),
    worth = coinWorth(w),
    have = !!c && c.n + c.cold > 0,
    sums = [100, 500, 2500].map(even),
    price = (v: number): string => `$${Math.round(v).toLocaleString("tr")}`;
  if (d < COIN_FROM) return none("Bu sayfa daha açılmadı. Kahvede de kimse adını bilmiyor.");
  if (d >= COIN_FELL && !open) return `${none(COIN.batti)}${c?.cold ? none(COIN.kurtuldu) : ""}${none("Yeni bir borsa açılıyormuş. Aynı insanlar, başka bir logo.")}`;
  return `<div class="ph-sum"><small>1 ${COIN.code}</small><b>${tl(Math.round(now))}</b><span>${price(usd)} · ${d - COIN_FROM < 30 ? "daha yeni" : `otuz günde ${by >= 0 ? "artı" : "eksi"} yüzde ${Math.abs(by)}`}</span></div>
    <img class="mangir" alt="Son günlerin fiyatı, dolar olarak" src="${graph(w)}" />
    ${have ? rows([["Borsada duran", `${units(c!.n)} ${COIN.code}`], ...(c!.cold ? ([["Cüzdan cihazında", `${units(c!.cold)} ${COIN.code}`]] as [string, string][]) : []), ["Verdiğin", tl(c!.cost)], ["Bugün eder", tl(worth)], [worth >= c!.cost ? "Kâğıt üstünde kâr" : "Kâğıt üstünde zarar", tl(Math.abs(worth - c!.cost))]]) : none("Mangır'ın yok. Kahvede de öyle dersin.")}
    <h4>Al</h4><div class="ph-two">${sums.map((v) => act(`mangiral:${v}`, tl(v), p.fin.icra ? "icran var" : p.fin.bank < v ? "bankada yok" : "")).join("")}</div>
    ${have ? `<h4>Sat</h4><div class="ph-two">${act("mangirsat:0.5", `Yarısını · ${tl(worth / 2)}`)}${act("mangirsat:1", `Hepsini · ${tl(worth)}`)}</div>` : ""}
    <h4>Nerede dursun</h4>${none(p.inv.kasa ? "Cüzdan cihazın var. İçindekine borsa dokunamaz, kaybedersen sen de." : "Borsada duran Mangır borsanındır, sen öyle sanırsın. Cihazdaki senindir.")}
    ${c && (c.n > 0 || !p.inv.kasa) ? act("mangirkasa", p.inv.kasa ? "Hepsini cihaza al" : `Cüzdan cihazı al · ${tl(KEY_PRICE)}`, !p.inv.kasa && p.fin.bank + p.money < KEY_PRICE ? "paran yetmiyor" : "") : ""}`;
}

/** What a month brings and takes by itself, for the bank's first leaf. */
export function monthPage(w: World, rows: Rows): string {
  const q = monthSum(w),
    sum = (l: [string, number][]): number => l.reduce((s, [, v]) => s + v, 0),
    left = sum(q.in) - sum(q.out);
  return `<h4>Bir ayın hesabı</h4><div class="aylik">${rows([...q.in.map(([k, v]): [string, string] => [k, `+ ${tl(Math.round(v))}`]), ...q.out.map(([k, v]): [string, string] => [k, `− ${tl(Math.round(v))}`]), [left >= 0 ? "Kendiliğinden kalan" : "Kendiliğinden eksik", tl(Math.round(Math.abs(left)))]])}</div>${none(q.in.length ? "Yemek, çay, yol bunun dışında." : "Düzenli bir gelirin yok; bunu her ay başka yerden bulman gerekiyor.")}`;
}
/** One leaf of the bank, without its head: the first one is ui/phone.ts's own. */
export const bankLeaf = (w: World, leaf: string, act: Act, rows: Rows): string => (leaf === "kart" ? cardPage(w, act, rows) : leaf === "birikim" ? nestPage(w, act, rows) : leaf === "mangir" ? coinPage(w, act, rows) : billsPage(w, act, rows));

/** A press on any of it, or null when it was none of these. */
export function bankPress(w: World, verb: string, a: string): string | null {
  const p = w.player,
    b = billsOf(w);
  if (verb !== "uyecik") going.id = "";
  if (verb === "fode") return payBill(w, a as BillKind);
  if (verb === "talimat") {
    b.auto = a === "1";
    return b.auto ? "Talimat verildi. Hesapta para oldukça unutabilirsin." : "Talimat iptal. Kâğıtlar artık sana gelecek.";
  }
  if (verb === "hat") return takeLine(w, a);
  if (verb === "hatkapat") return dropLine(w);
  if (verb === "uye") return join(w, a);
  if (verb === "uyekal") return "Kaldın. Bir kalp yolladılar.";
  if (verb === "uyecik") {
    if (going.id !== a) Object.assign(going, { id: a, n: 0 });
    else if (going.n < LEAVE.length - 1) going.n++;
    else {
      going.id = "";
      return leave(w, a);
    }
    return "";
  }
  if (verb === "kartal") return takeCard(w);
  if (verb === "kartode") return payCard(w, a as "hepsi" | "asgari" | "borc");
  if (verb === "kartne") return cardWhen(w, a as Card["how"]);
  if (verb === "kartnakit") return advance(w, Number(a));
  if (verb === "kartkes") return dropCard(w);
  if (verb === "artan") {
    p.routine.save = a as "dur" | "vadeli" | "altin" | "dolar";
    return a === "dur" ? "Artan para hesapta kalacak." : `Her ayın altısında artan para ${a === "vadeli" ? "vadeliye" : a === "altin" ? "altına" : "dolara"} gidecek.`;
  }
  if (verb === "bes") return startBes(w, Number(a));
  if (verb === "bescik") return stopBes(w);
  if (verb === "guncik") return leaveGun(w);
  if (verb === "mangiral") return buyCoin(w, Number(a));
  if (verb === "mangirsat") return sellCoins(w, Number(a));
  if (verb === "mangirkasa") return moveCold(w);
  return null;
}
