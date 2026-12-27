// A second counter, in another quarter. Only its daily books travel. The manager buys there, at the owner's prices and hours,
// without reaching into the main shop's till, stock, tax bill or log (the latter is replayed in a narrated year).
import type { Npc, Shop, Sube, World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { evdeKal, kapaliMi, musteriPayi } from "../../core/genelge.ts";
import { r2, tl } from "../../core/money.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { kayitOf, semtAdi, semtte } from "../../world/areas/index.ts";
import { FIRST } from "../../world/district.ts";
import { ilceOf } from "../../world/turkiye.ts";
import { MUDURLER, mudurOf } from "../../world/money/mudur.ts";
import { STEPS, kindOf } from "../../world/work/shops.ts";
import { SUBE_MUDURU } from "../../world/work/sube.ts";
import { hold } from "../body/vice.ts";
import { wageLevel } from "../money/prices.ts";
import { able, spend } from "../money/purse.ts";
import { text } from "../phone.ts";
import { bump } from "../stats.ts";
import { watch } from "../time/routine.ts";
import { burasi, semtiOf } from "../yer.ts";
import { BOOKS, ON_BOOKS, daily, dearness, isOpenDay, priceOf, sellable, shopName, subeDemirbas, taste, wholesale } from "./shop.ts";
import { subeBasinda } from "./subeyeri.ts";

export const subeOf = (w: World, semt: string): Sube | undefined => w.player.shop?.subeler?.find((b) => b.semt === semt);

/** Quotes use the opening screen's units throughout. A transfer leaves five days of fixed costs to trade on. */
export function subeHesap(w: World, semt: string, mudur: string) {
  const s = w.player.shop, b = subeOf(w, semt), m = minuteOf(w),
    k = kayitOf(semt), ilce = k && ilceOf(k.ilce), t = s && kindOf(s.kind),
    demirbas = s ? subeDemirbas(s) : 0,
    kira = Math.round(850 * (ilce?.kira ?? 1) * (k?.kat ?? 1)),
    maas = Math.round((SUBE_MUDURU[mudur]?.maas ?? 0) * wageLevel(m)),
    sabit = r2(kira + maas * (1 + ON_BOOKS) + (t?.power ?? 0) + BOOKS),
    kurulum = demirbas + (t?.paper ?? 0) + kira, // the fitter takes one month's rent
    sermaye = r2(sabit / 3),
    toplam = r2(kurulum + sermaye),
    kasa = b?.kasa ?? 0,
    yatir = r2(sabit / 6 - Math.min(0, kasa)),
    cek = Math.max(0, r2(kasa - r2(sabit / 6))),
    devir = r2(kasa + demirbas / 2),
    ready = b?.ready ?? (dayOf(m) + (todOf(m) < hm(12) ? 1 : 2)) * DAY + hm(7);
  return { kurulum, sermaye, toplam, kira, maas, sabit, yatir, cek, devir, ready };
}

/** Check both the quote and its confirmation against the current place, time, manager and balance. */
export function subeEngeli(w: World, semt: string, action: string): string {
  const p = w.player, s = p.shop, b = subeOf(w, semt), m = minuteOf(w);
  if (!s) return "önce Daramcık'ta dükkân aç";
  if (semt === FIRST || !kayitOf(semt)?.sube) return "burada şube yeri yok";
  if (w.over || p.held || p.sleepUntil || w.fight || w.chase) return "şu an olmaz";
  const ac = /^ac:([^:]+)(?::evet)?$/.exec(action)?.[1];
  const need = (cost: number): string => able(p) >= cost ? "" : `cebinde ve hesabında toplam ${tl(cost)} gerek`;
  if (!ac && !b) return "bu semtte şuben yok";
  if (b && action === "yatir") return need(subeHesap(w, semt, b.mudur).yatir);
  if (b && action === "cek") return subeHesap(w, semt, b.mudur).cek ? "" : "beş günlük gider kasada kalsın";
  if (!subeBasinda(w, semt)) return `${semtte(semt)} şubenin tezgâhına git`;
  if (todOf(m) < hm(8) || todOf(m) >= hm(20)) return "08:00–20:00 arasında gel";
  if (evdeKal(m)) return "sokağa çıkma yasağı var";
  if (ac) {
    if (b) return "bu semtte bir şuben var";
    if (kindOf(s.kind).own) return "dersi sen anlatıyorsun, müdüre bırakamazsın";
    if (m < s.ready) return "Daramcık'taki ustalar henüz çıkmadı";
    if (p.fin.icra) return "önce icra dosyasını kapat";
    const x = MUDURLER.find((q) => q.id === ac);
    if (!x) return "öyle bir müdür yok";
    if (p.done[`mudur:yok:${ac}`]) return `${x.ad} telefonu açmıyor`;
    if (p.mudur?.id === ac || s.subeler?.some((q) => q.mudur === ac)) return `${x.ad} başka işine bakıyor`;
    return need(subeHesap(w, semt, ac).toplam);
  }
  if (b && (action === "devret" || action === "devret:evet")) return need(-subeHesap(w, semt, b.mudur).devir);
  if (!b || action !== "denetle") return "öyle bir işlem yok";
  if (m < b.ready) return "önce şube açılsın";
  if (b.denetim === dayOf(m)) return "bugün fişleri zaten saydın";
  return p.energy < 3 ? "önce biraz dinlen" : "";
}

export function subeAct(w: World, semt: string, action: string): string {
  const why = subeEngeli(w, semt, action);
  if (why) return `Olmadı, ${why}.`;
  const p = w.player, s = p.shop!, b = subeOf(w, semt), m = minuteOf(w),
    mudur = b?.mudur ?? action.split(":")[1],
    q = subeHesap(w, semt, mudur);
  if (!b) {
    if (!action.endsWith(":evet")) return `${semtte(semt)} ${tl(q.toplam)} ödeyip şube açacak mısın?`;
    spend(p, q.toplam);
    watch.purse?.("dükkân", -q.toplam);
    (s.subeler ??= []).push({ semt, mudur, ready: q.ready, last: -1, denetim: -1, kasa: q.sermaye, eksik: 0, ciro: 0, gider: 0, musteri: 0, yok: 0 });
    w.feed.push({ m, text: `${semtte(semt)} yeni bir tabela asılıyor. ${shopName(s)} şube açıyor.` });
    return `${mudurOf(mudur).ad} anahtarı aldı. ${dateText(q.ready, false)} sabahı ustalar çıkıyor. Kasada ${tl(q.sermaye)} var.`;
  }
  if (action === "devret") return `${semtAdi(semt)} şubesini devredecek misin? Hesap ${tl(q.devir)}.`;
  if (action === "devret:evet") {
    s.subeler!.splice(s.subeler!.indexOf(b), 1);
    if (!s.subeler!.length) delete s.subeler;
    if (q.devir < 0) spend(p, -q.devir);
    else p.fin.bank = r2(p.fin.bank + q.devir);
    watch.purse?.("dükkân", q.devir);
    return `Şubeyi devrettin. ${q.devir < 0 ? `Kalan borcu ödedin, ${tl(-q.devir)}.` : `Hesabına ${tl(q.devir)} yattı.`}`;
  }
  if (action === "cek") {
    b.kasa = r2(b.kasa - q.cek);
    p.fin.bank = r2(p.fin.bank + q.cek);
    watch.purse?.("dükkân", q.cek);
    return `Şubeden hesabına ${tl(q.cek)} geçti.`;
  }
  const stopped = b.kasa <= 0;
  let said: string;
  if (action === "yatir") {
    spend(p, q.yatir);
    watch.purse?.("dükkân", -q.yatir);
    b.kasa = r2(b.kasa + q.yatir);
    said = `Şubeye ${tl(q.yatir)} gönderdin.`;
  } else {
    hold(w, "denetim", 10);
    p.energy -= 2;
    b.denetim = dayOf(m);
    said = b.eksik ? `Aynı fişi iki kere yazmışlar. ${tl(b.eksik)} kasaya döndü.` : "Fişler tamam. Kasa kuruşu kuruşuna tutuyor.";
    b.kasa = r2(b.kasa + b.eksik);
    b.eksik = 0;
  }
  if (stopped && b.kasa > 0) {
    b.ready = (dayOf(m) + 1) * DAY + hm(7);
    said += " Yarın yeniden işbaşı.";
  }
  return said;
}

/** Good and bad news stay in the branch's own quarter, even while its people are asleep on the other map. */
function haber(w: World, b: Sube, by: number): void {
  if (burasi(w) === b.semt) bump(w.player, "itibar", by);
  else {
    const ad = w.areas?.[b.semt]?.ad;
    if (ad) ad[0] = Math.max(0, Math.min(100, ad[0] + by));
  }
  const n = w.npcs.find((n) => n.id === b.ilk && semtiOf(n) === b.semt);
  if (n) n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + by));
}

/** One basket at a time, paid for by a local customer. The manager buys to order, except for the owner's morning batches.
 * Each customer's choices have their own seed so neither travel nor a saved game rerolls the evening's receipts. */
function trade(w: World, s: Shop, b: Sube, m: number, locals: Npc[]): number {
  const day = dayOf(m), mo = dateOf(m).mo, t = kindOf(s.kind), x = mudurOf(b.mudur),
    [from, to] = s.open, noon = day * DAY + Math.floor((from + to) / 2);
  if (!isOpenDay(s, day) || (s.kind === "internet" && kapaliMi(noon))) return 0;
  const d = dearness(s), cost = wholesale(w, s),
    recent = Math.max(b.denetim, dayOf(b.ready)),
    eye = 1 - Math.min(0.35, Math.max(0, day - recent - 4) * 0.025),
    demand = ((to - from) / (t.hours[1] - t.hours[0])) * (0.48 + x.hiz * 0.48 + x.durust * 0.18) * eye * (0.8 + s.ad / 180)
      * (s.boost > noon ? 1.16 : 1) * (t.season?.[mo] ?? 1) * d ** (d <= 1 ? -1.2 : -3.6) * musteriPayi(noon, !!t.sit),
    wares = t.wares.filter((q) => sellable(s, q, mo)), made: Record<string, number> = {};
  let goods = 0, repairTime = (to - from) * 0.45, screens = Math.floor(((to - from) * (t.set.ekran ?? 0)) / 60);
  if (!s.auto) for (const q of wares) if (daily(q) && s.pots[q.id] !== undefined) {
    made[q.id] = Math.min(s.pots[q.id], Math.floor((b.kasa - goods) / (q.cost * cost)));
    goods += made[q.id] * q.cost * cost;
  }
  for (const n of locals) {
    const seed = hashStr(n.id) ^ w.seed, pick = (k: number) => hash(seed, day, k),
      rate = t.rate[n.age <= 30 ? 0 : n.age < 60 ? 1 : 2],
      rel = 1 + Math.max(-0.5, Math.min(0.3, (n.rel.player ?? 0) / 150));
    if (pick(0) >= (rate / 7) * taste(n, s.kind) * demand * rel) continue;
    const tod = from + Math.floor(pick(1) * (to - from)),
      list = wares.filter((q) => (q.from ?? 0) <= tod && tod < (q.to ?? DAY)),
      // One manager both serves and cooks. Two plates per person, no household packs. Stationery still sells in bundles.
      many = t.meal && t.sit ? 2 : t.basket[0] + Math.floor(pick(2) * (t.basket[1] - t.basket[0] + 1));
    let sale = 0;
    if (t.mends && pick(3) < 0.4) {
      const repair = t.mends[Math.floor(pick(4) * t.mends.length)], price = Math.round(repair.price * STEPS[s.price.tamir ?? 2]);
      if (repairTime >= repair.mins && n.money >= price && goods + repair.parts <= b.kasa + b.ciro) {
        goods += repair.parts;
        repairTime -= repair.mins;
        sale = price;
      }
    }
    for (let i = 0; i < many && list.length; i++) {
      let roll = pick(10 + 2 * i) * list.reduce((sum, q) => sum + q.w, 0);
      const index = i === 0 && list[0].hour ? 0 : list.findIndex((q) => (roll -= q.w) < 0),
        [q] = list.splice(index, 1),
        want = t.goods === "paper" ? 1 + Math.floor(pick(11 + 2 * i) * (q.up ?? 1)) : 1,
        unit = q.cost * cost,
        available = q.hour ? screens : made[q.id] ?? Math.floor((b.kasa + b.ciro + sale - goods) / unit),
        got = Math.max(0, Math.min(want, available)),
        price = priceOf(s, q.id) * got;
      b.yok += want - got;
      if (!got || r2(sale + price) > n.money) continue;
      if (q.hour) screens -= got;
      else if (made[q.id] !== undefined) made[q.id] -= got;
      else goods += unit * got;
      sale += price;
    }
    if (!sale) continue;
    // Meals elsewhere can leave a fraction of a kuruş. Keep it instead of rounding every customer's balance.
    n.money -= r2(sale);
    b.ciro = r2(b.ciro + sale);
    b.musteri++;
    if (!b.ilk) {
      b.ilk = n.id;
      haber(w, b, 2);
      w.feed.push({ m, text: `${semtAdi(b.semt)} şubesine ilk müşteri ${n.title} geldi. Siftah ${tl(sale)}.` });
    }
  }
  return r2(goods);
}

/** Close once after the latest possible closing time, also on the five-minute clock of a narrated year. */
export function subeMinute(w: World, m: number, paper = false): void {
  const s = w.player.shop, midnight = paper && todOf(m) === 0;
  if (!s?.subeler || (!midnight && todOf(m) !== hm(23, 55))) return;
  const day = dayOf(m);
  for (const b of s.subeler) {
    if (b.last >= day || b.kasa <= 0 || (midnight ? b.yevmiye === day : m < b.ready)) continue;
    const locals = w.npcs.filter((n) => semtiOf(n) === b.semt);
    if (midnight) {
      // Only narrated days omit the ordinary midnight pay in engine.minute.
      b.yevmiye = day;
      for (const n of locals) n.money = Math.min(2500, n.money + 45 + Math.floor(hash(w.seed, day, hashStr(n.id)) * 31));
      continue;
    }
    b.last = day;
    b.ciro = b.musteri = b.yok = 0;
    const goods = trade(w, s, b, m, locals), x = mudurOf(b.mudur),
      extra = hash(w.seed, day, hashStr(b.semt)) >= x.durust ? r2(goods * (x.fatura - 1)) : 0,
      out = r2(goods + extra + subeHesap(w, b.semt, b.mudur).sabit / 30),
      tax = r2(Math.max(0, b.ciro - out) * 0.15);
    b.eksik = r2(b.eksik + extra);
    b.gider = r2(out + tax);
    b.kasa = r2(b.kasa + b.ciro - b.gider);
    if (b.kasa <= 0) {
      haber(w, b, -2);
      text(w, "saadet", `${semtAdi(b.semt)} şubesi kepenk indirdi. Kasada ${tl(b.kasa)} kaldı. Sermaye gönder ya da yerinde fişleri say.`, { kind: "bilgi", ref: `sube:${b.semt}` });
    }
  }
}
