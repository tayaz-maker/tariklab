import { bodyLines } from "../body/clinic.ts";
import { lineage } from "./heir.ts";
import { FIRST, REAR, buildingById, homeName, homeOfTier } from "../../world/district.ts";
import { homeComfort, packUp } from "./house.ts";
import type { Npc, World } from "../../core/types.ts";
import { rint, rnd } from "../../core/rng.ts";
import { clockText, DAY, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { count, num, pct, q25, r2, tl } from "../../core/money.ts";
import { level } from "../../core/prices.ts";
import { moneyLines, rentLevel, walls } from "../money/prices.ts";
import { contractLines } from "../money/dues.ts";
import { dative, genitive, locative } from "../../core/suffix.ts";
import type { Group, Row, View } from "../money/finance.ts";
import { YIELD, condOf, offer, stateOf, tenantKind, valueOf, worthOf } from "../money/estate.ts";
import { halAdi } from "../body/duygu.ts";
import { DEEDS, DOOR_OF } from "../../world/money/lease.ts";
import { instalmentOf, mortgageLeft, netWorth } from "../money/finance.ts";
import { bump, inch } from "../stats.ts";
import { PENSION, onPayroll, rungOf } from "../work/career.ts";
import { postOf } from "../../world/work/jobs.ts";
import { hold } from "../body/vice.ts";
import { FAITHS } from "../../world/people.ts";
import { heatAct, heatGroup } from "../time/winter.ts";
import { ROOMS } from "../../world/work/shops.ts";
import { shopName } from "../work/shop.ts";
import { spouseMonth } from "./household.ts";
import { text } from "../phone.ts";
import { eloped, marry, planOf, takeDate } from "./wedding.ts";
import { birth, custody, support } from "./child.ts";
import { spend } from "../money/purse.ts";
import { kopekOf } from "../people/kopek.ts";
import { petOf } from "../people/pet.ts";
import { allHere } from "../../core/late.ts";
import { BEKAR, semtAdi, semtOf } from "../../world/areas/index.ts";
import { burasi, disarida, evSemti, ulkesi } from "../yer.ts";
import { yurdu } from "../street/sinir.ts";
import { NIKAH } from "../../world/street/gurbet.ts";
import { ayniSemt, burada, kontrat, tasinmaGruplari } from "./tasinma.ts";
import { ozelAdi, ozelGrubu } from "../money/ozel.ts";
import { alimEngeli, baskaYerler, ilanOf, nerede, satilik, uzakMi, yeri } from "../money/uzak.ts";
import { ODA } from "../../world/money/uzak.ts";
import { sozAt } from "../people/ses.ts";
import { oranin } from "../people/yerel.ts";
import { disLines } from "../play/dis.ts";
import { vefaLines } from "./vefa.ts";
import { edebLines } from "../people/edebiyat.ts";
import { conkLines, conkVar } from "../people/conk.ts";

// A home, a faith, a marriage, children, a divorce, a business: the long arcs of a life, each
// with its 2017 prices and its Turkish paperwork. Nothing here is scripted; every step is
// offered and the player takes it or does not.

// ---- homes and property -------------------------------------------------------------------------
export const RENTALS = [
  { label: "Bodrum kat stüdyo", rent: 750 },
  { label: "Giriş kat 1+1", rent: 1100 },
  { label: "Deniz gören 2+1", rent: 2100 },
  { label: "Bahçeli 3+1", rent: 3300 },
  // added later, so last in the list; its comfort is the sea-view 2+1's (map.ts: comfortOf)
  { label: "Selvili'de 2+1 · Lale Apartmanı", rent: 1450 },
];
type Sale = { label: string; price: number; kind: string; tier?: number; /** What Nevzat has to say about it as he hands over the deed. */ say?: string };
/** A flat in one of the blocks behind the street (map.ts: REAR). */
const rear = (id: string, rooms: string, price: number, say: string): Record<string, Sale> => ({ [id]: { label: `${REAR[id].name} · ${rooms}`, price, kind: "daire", tier: REAR[id].tier, say } });
export const SALES: Record<string, Sale> = {
  daire1: { label: "Martı Apartmanı · 1+1", price: 285000, kind: "daire", tier: 1 },
  daire2: { label: "Fener Apartmanı · 2+1", price: 460000, kind: "daire", tier: 2 },
  daire3: { label: "Poyraz Apartmanı · 3+1", price: 690000, kind: "daire", tier: 3 },
  ...rear("otuzbirler", "1+1", 310000, "\"Kapı numarası da 31,\" dedi Nevzat; tapuyu yüzüne bakmadan uzattı."),
  ...rear("gotalti", "bodrum", 215000, "\"Kot altı yazsak kimse gelmiyordu,\" dedi Nevzat. \"Böyle yazdık, herkes arıyor.\""),
  ...rear("domalan", "2+1", 445000, "\"Domalan bir mantardır, toprağın altından çıkar,\" dedi Nevzat. Bunu iki kere söyledi."),
  ...rear("daliyarak", "2+1", 470000, "\"Eski sahibi dalgıçmış, denize dalıyarak kazanmış,\" dedi Nevzat. Kendisi de inanmıyor."),
  ...rear("dolluk", "3+1", 675000, "\"Bahçesi bereketli diye koymuşlar adını,\" dedi Nevzat. \"Kargocuya hecelersin.\""),
  ...rear("yarakli", "2+1", 365000, "\"Yarak eski dilde silahtır, yaraklı da silahlı,\" dedi Nevzat. \"Tapuda gülen olursa böyle anlat.\""),
  ...rear("yarakalti", "2+1", 340000, "\"Değirmenaltı oluyor da bu niye olmasın, demiş müteahhit,\" dedi Nevzat."),
  ...Object.fromEntries(ROOMS.map((r): [string, Sale] => [`dk-${r.id}`, { label: `Dükkân · ${r.name}`, price: r.price, kind: "dukkan", say: r.said }])),
  ofis: { label: "Yokuş Han · üçüncü katta ofis", price: 310000, kind: "ofis" },
  arsa: { label: "Şile'de arsa", price: 95000, kind: "arsa" },
};
const FEES = 0.04, // title-deed duty and the agent's commission, on either side of a sale
  MORTGAGE_MONTHS = 120,
  // a small present, a lawyer for a long divorce, a year's dues, what an envelope holds and what it costs to be caught with one, the fine for a stall
  GIFT = 50,
  LAWYER = 6000,
  DUES = 300,
  ENVELOPE = 200,
  CAUGHT = 1000,
  STALL_FINE = 250;
/** What a home loan costs a month: just under one in a hundred in 2017, and half a point a year above a deposit ever since. */
export const mortgageRate = (w: World): number => (w.eco.lev === undefined || w.eco.lev === 1 ? 0.0098 : Math.round(((w.eco.faiz + 0.5) / 12) * 100) / 10000);
/** What the rooms of a tier are let for now, under a new contract. */
export const rentalNow = (w: World, tier: number): number => (level() === 1 ? RENTALS[tier].rent : q25(RENTALS[tier].rent * rentLevel(w)));
/** What something on the agent's list costs today, in the state it is in. */
export const askingPrice = (w: World, id: string): number => worthOf(w, ilanOf(id)!.price, ilanOf(id)!.kind === "arsa" ? 100 : stateOf(w, id), {}, id);
export { emptyLove } from "../bare.ts";
/** The state a place is in, in a word. */
export const stateWord = (v: number): string => (v >= 90 ? "yeni gibi" : v >= 76 ? "bakımlı" : v >= 60 ? "idare eder" : v >= 42 ? "yorgun" : "dökülüyor");
export const emlakOpen = (m: number): boolean => dowOf(m) < 6 && todOf(m) >= hm(9, 30) && todOf(m) < hm(19);
const office = (m: number): boolean => dowOf(m) < 5 && todOf(m) >= hm(9) && todOf(m) < hm(17);

const pay = (w: World, amount: number): boolean => spend(w.player, amount, "", "cash") !== null;

function estateAct(w: World, id: string): string {
  const p = w.player,
    m = minuteOf(w),
    [verb, arg, semt] = id.split(":");
  if (!emlakOpen(m)) return "Emlakçı kapalı.";
  if (verb === "tasin" && (semt ?? FIRST) !== evSemti(w)) return kontrat(w, Number(arg), semt ?? FIRST);
  if (verb === "tasin" && semt) return ayniSemt(w, Number(arg));
  if (verb === "tasin") {
    const r = RENTALS[Number(arg)];
    if (!r) return "Öyle bir ilan yok.";
    const rent = rentalNow(w, Number(arg));
    if (p.home.kind === "kira" && p.home.tier === Number(arg)) return "Zaten orada oturuyorsun.";
    if (p.rent.owed) return "Önce eski ev sahibine borcunu kapat; referans soruyorlar.";
    // a deposit and the agent's fee: one month's rent each; whoever shows a payslip is trusted with half the deposit
    const down = rent * (onPayroll(p) ? 1.5 : 2);
    if (!pay(w, down)) return `Depozito ve komisyon ${tl(down)} tutuyor.`;
    packUp(w);
    p.home = { kind: "kira", tier: Number(arg), rent, prop: null, since: m };
    bump(p, "moral", Number(arg) >= 2 ? 6 : 1);
    return `${r.label} tutuldu: ${buildingById(homeOfTier(Number(arg))).name}. Aylık kira ${tl(rent)}; depozito ve komisyon olarak ${tl(down)} ödedin${onPayroll(p) ? "; bordronu görünce depozitoyu yarıya indirdiler" : ""}. Anahtar sende, eşyaların taşındı.`;
  }
  if (verb === "al" || verb === "kredi") {
    const s = ilanOf(arg);
    if (!s || (uzakMi(arg) && !(p.done[`semt:${yeri(arg)}`] ?? 0))) return "Öyle bir ilan yok.";
    if (p.props.some((x) => x.id === arg)) return "O ilanı zaten sen aldın.";
    const dis = alimEngeli(w, arg, verb === "kredi");
    if (dis) return `Olmaz: ${dis}.`;
    const price = askingPrice(w, arg),
      fees = r2(price * FEES);
    if (verb === "al") {
      if (!pay(w, price + fees)) return `Peşin fiyatı masraflarla ${tl(price + fees)}; o kadar paran yok.`;
    } else {
      if (s.kind === "arsa") return "Arsaya konut kredisi çıkmaz.";
      if (p.fin.mortgage) return "Devam eden bir konut kredin var.";
      if (p.fin.icra || p.fin.sicil < 40) return "Kredi sicilin konut kredisine yetmiyor.";
      const down = r2(price * 0.25);
      if (!pay(w, down + fees)) return `Dörtte bir peşinat ve masraflar ${tl(down + fees)} tutuyor.`;
      const principal = r2(price - down),
        rate = mortgageRate(w),
        inst = r2((principal * rate) / (1 - Math.pow(1 + rate, -MORTGAGE_MONTHS)));
      p.fin.mortgage = { principal, rate, months: MORTGAGE_MONTHS, paid: 0, instalment: inst, nextDue: m + 30 * DAY, missed: 0, prop: arg };
    }
    p.props.push({ id: arg, kind: s.kind, label: s.label, base: s.price, paid: price, let: false, ...(s.kind === "arsa" ? {} : { cond: stateOf(w, arg) }), ...(uzakMi(arg) ? { tier: s.tier } : {}), ...(p.mudur && s.kind !== "arsa" ? { mud: 1 as const } : {}) });
    bump(p, "itibar", 4);
    bump(p, "moral", 8);
    const what = uzakMi(arg) ? `${nerede(arg)} ${ODA[s.tier!]} daire` : s.kind === "daire" ? `${s.label.split(" · ")[0]}'ndan ${s.label.split(" · ")[1]} daire` : s.kind === "ofis" ? "Yokuş Han'dan ofis" : s.label.toLocaleLowerCase("tr"),
      told = s.say ? ` ${s.say}` : "";
    w.feed.push({ m, text: `${p.name} tapu dairesinden çıkmış: ${what} almış diyorlar.` });
    return (verb === "al" ? `Tapu senin: ${s.label}, ${tl(price)}. Harç ve komisyon ${tl(fees)}.` : `Tapu senin, ipoteği bankanın: ${s.label}. Taksit ${tl(p.fin.mortgage!.instalment)}, ${MORTGAGE_MONTHS} ay.`) + told;
  }
  const own = p.props.find((x) => x.id === arg);
  if (!own) return "O mülk senin değil.";
  if (verb === "otur") {
    if (own.kind !== "daire") return "Orada oturulmaz.";
    if (own.tenant) return `İçinde ${tenantKind(own.tenant.id).name} oturuyor. Önce onunla konuş: telefonunda, Mülk.`;
    if (own.work) return "Ustalar içeride; bitince taşınırsın.";
    own.ask = 0;
    own.offers = [];
    const tier = own.tier ?? SALES[arg]?.tier ?? 1,
      semt = yeri(arg);
    if (evSemti(w) !== semt) return kontrat(w, tier, semt, arg);
    packUp(w);
    p.home = { kind: "mulk", tier, rent: 0, prop: arg, ...(semt === FIRST ? {} : { semt }) };
    bump(p, "moral", 6);
    const front = buildingById(homeOfTier(p.home.tier)).name;
    return `Kendi evine taşındın: ${REAR[arg] ? `${own.label}. Arka sırada; girişi ${front}'nın kapısından` : `${own.label}, ${homeName(p.home)}`}. Artık kira ödemiyorsun.`;
  }
  if (verb === "kirala") return own.tenant ? `İçinde ${tenantKind(own.tenant.id).name} var. Kiracıyla işin telefonunda, Mülk sayfasında.` : own.ask ? offer(w, arg, 0) : offer(w, arg, 100);
  if (verb === "sat") {
    if (p.home.prop === arg) return "Önce başka bir eve taşın.";
    if (p.shop && arg === `dk-${p.shop.at}`) return "Önce içindeki dükkânını devret; tezgâhıyla satılmaz.";
    if (own.work) return "Ustalar içerideyken kimse tapuya bakmaz.";
    // sold with somebody in it: a little less, and their deposit goes to the new owner
    const value = own.tenant ? Math.round((valueOf(w, own) * 0.95) / 500) * 500 : valueOf(w, own);
    let net = r2(value * (1 - FEES) - (own.tenant?.dep ?? 0));
    if (p.fin.mortgage?.prop === arg) {
      // the bank is paid first out of the sale
      net = r2(net - mortgageLeft(p.fin));
      p.fin.mortgage = null;
    }
    p.fin.bank = r2(p.fin.bank + net);
    p.props = p.props.filter((x) => x.id !== arg);
    return `${own.label} ${tl(value)} bedelle satıldı; masraf ve varsa ipotek düşüldükten sonra hesabına ${tl(net)} geçti.`;
  }
  return "Bu işlem yapılamıyor.";
}

/** What the paper on the wall beside a door says: everything behind that door that has a price or belongs to the player. */
export function doorView(w: World, door: string): View {
  const p = w.player,
    m = minuteOf(w),
    open = emlakOpen(m),
    list = Object.keys(SALES).filter((k) => DOOR_OF[k] === door && SALES[k].kind !== "dukkan");
  const firm = door === "han" && p.biz?.kind === "sirket" ? p.biz : null;
  return {
    title: DEEDS[door].name, sub: "Duvardaki kâğıtta Nevzat'ın numarası var. Altında başka bir kâğıt, onda da Nevzat'ın numarası.",
    lines: [["Cebinle hesabın", tl(r2(p.money + p.fin.bank))]],
    closed: open ? undefined : "Nevzat telefonu açmıyor · pazartesi–cumartesi 09:30–19:00",
    groups: [
      ...(firm ? [{ title: "Şirketin", note: "Üçüncü kat, soldan ikinci kapı. Tabelada adın yazıyor, telefon iki kere çalıp susuyor.", lines: [["Kasa", tl(firm.cash)], ["Bu ay", tl(firm.month)], ["Yeri", ownDesk(p) ? "kendi ofisin" : `kirada · ${tl(DESK_RENT)}/ay`]] as [string, string][], actions: [] }] : []),
      ...list.map((k): Group => {
      const own = p.props.find((x) => x.id === k),
        s = SALES[k],
        cond = own ? condOf(own) : stateOf(w, k),
        price = own ? valueOf(w, own) : askingPrice(w, k);
      return {
        title: s.label,
        note: own ? (p.home.prop === k ? "Burada oturuyorsun." : own.tenant ? `İçinde ${tenantKind(own.tenant.id).name} oturuyor.` : own.work ? "Ustalar içeride." : own.ask ? "Kiralık ilanın camda." : "Senin, boş duruyor.") : undefined,
        lines: [["Hâli", `${stateWord(cond)} · ${Math.round(cond)}/100`], [own ? "Bugünkü değeri" : "Satılık", tl(price)], ["Kirası", `aşağı yukarı ${tl(Math.round((price * YIELD) / 10) * 10)}/ay`]],
        actions: own
          ? s.kind === "daire" && p.home.prop !== k ? [{ id: `otur:${k}`, label: "Buraya taşın", off: own.tenant ? "kiracın var" : own.work ? "tadilatta" : undefined }] : []
          : [{ id: `al:${k}`, label: `Peşin al · ${tl(r2(price * (1 + FEES)))}`, off: open ? undefined : "Nevzat kapalı" }, { id: `kredi:${k}`, label: `Krediyle · ${tl(r2(price * (0.25 + FEES)))} peşin`, off: !open ? "Nevzat kapalı" : p.fin.mortgage ? "kredin var" : undefined }],
      };
      }),
    ],
  };
}

// ---- faith ----------------------------------------------------------------------------------
const TEMPLE: Record<string, { place: string; daily: string; weekly: string; dow: number; from: number; to: number; alms: string }> = {
  sunni: { place: "Daramcık Camii", daily: "Vakit namazına dur", weekly: "Cuma namazına katıl", dow: 4, from: hm(12, 30), to: hm(14), alms: "Sadaka ver" },
  alevi: { place: "Daramcık Cemevi", daily: "Dedeyle muhabbete otur", weekly: "Perşembe cemine katıl", dow: 3, from: hm(19), to: hm(22), alms: "Lokma dağıt" },
  hristiyan: { place: "Aya Yorgi Kilisesi", daily: "Mum yak, dua et", weekly: "Pazar ayinine katıl", dow: 6, from: hm(9), to: hm(12), alms: "Kiliseye bağış yap" },
  yahudi: { place: "Daramcık Sinagogu", daily: "Dua et", weekly: "Şabat duasına katıl", dow: 5, from: hm(9), to: hm(12), alms: "Tzedaka ver" },
};

/** The same in another quarter, under the roof there is there. */
const temple = (w: World) => {
  const t = TEMPLE[w.player.bio.faith],
    here = semtOf(burasi(w))?.ibadet?.[w.player.bio.faith];
  return t && here ? { ...t, place: here } : t;
};

function faithAct(w: World, id: string, amount: number): string {
  const p = w.player,
    m = minuteOf(w),
    t = temple(w);
  if (id.startsWith("din:")) {
    const to = id.slice(4);
    if (p.bio.converted) return "İnsan inancını bir kez değiştirir; sen o hakkını kullandın.";
    if (to === p.bio.faith || !FAITHS.some(([f]) => f === to)) return "Zaten öylesin.";
    p.bio.faith = to;
    p.bio.converted = true;
    p.stats.maneviyat = 25;
    bump(p, "itibar", -3);
    bump(p, "taninirlik", 2);
    bump(p, "moral", 5);
    w.feed.push({ m, text: `${p.name} inancını değiştirmiş; kimi hayırlı olsun dedi, kimi yüz çevirdi.` });
    return `Artık ${FAITHS.find(([f]) => f === to)![1]} olarak anılacaksın. Mahalle bunu konuşacak.`;
  }
  if (!t) {
    if (id !== "sukut") return "Bir ibadethanen yok.";
    if (p.done.prayDay === dayOf(m)) return "Bugün yeterince kendinle kaldın.";
    p.done.prayDay = dayOf(m);
    bump(p, "maneviyat", 1);
    bump(p, "moral", 1.5);
    hold(w, "ibadet", 30);
    return "Rıhtımda sessizce oturdun, denizi dinledin.";
  }
  if (id === "sadaka") {
    if (!(amount >= 1)) return "Ne kadar vereceğini yaz.";
    if (p.money < amount) return `Cebinde ${tl(p.money)} var.`;
    p.money = r2(p.money - amount);
    bump(p, "maneviyat", Math.min(3, 0.4 + amount / 60));
    inch(p, "itibar", Math.min(2.5, amount / 120), 85);
    bump(p, "moral", Math.min(2, amount / 100));
    return `${tl(amount)} verdin. Kimse görmedi; sen biliyorsun.`;
  }
  if (id === "vakit") {
    if (todOf(m) < hm(5) || todOf(m) >= hm(22, 30)) return `${t.place} bu saatte kapalı.`;
    if (p.done.prayDay === dayOf(m)) return "Bugün uğradın; yarın yine gel.";
    p.done.prayDay = dayOf(m);
    if (todOf(m) < hm(7)) p.done.seher = 1;
    p.done.prayed = (p.done.prayed ?? 0) + 1;
    bump(p, "maneviyat", 1.4);
    bump(p, "moral", 1.2);
    hold(w, "ibadet", 25);
    return `${t.place}: yarım saat dünyayı kapının dışında bıraktın.`;
  }
  if (id === "hafta") {
    if (p.done.prayWeek === dayOf(m)) return "Bugün katıldın.";
    if (dowOf(m) !== t.dow || todOf(m) < t.from || todOf(m) >= t.to) return "Vakti değil.";
    p.done.prayWeek = dayOf(m);
    p.done.prayed = (p.done.prayed ?? 0) + 1;
    bump(p, "maneviyat", 4);
    bump(p, "sosyallik", 1);
    bump(p, "itibar", 0.6);
    bump(p, "taninirlik", 0.4);
    bump(p, "moral", 2);
    hold(w, "ibadet", 75);
    return `${t.place} doluydu. Çıkışta üç beş kişiyle selamlaştın; cemaat seni tanımaya başladı.`;
  }
  return "Bu burada yapılmaz.";
}

// ---- courtship, marriage, children, divorce ---------------------------------------------------
/** Neighbours who are unattached. */
export const SINGLES = new Set(["tuncay", "emre", "songul", "ferhat", "tolga", "gulay", "selin", "ozan", "aylin", "burak", "elif", "nazli", "cansu", "okan", "meltem"]);
export const RING = 1450;
const WEDDINGS: Record<string, { label: string; cost: number; gifts: [number, number]; itibar: number }> = {
  sade: { label: "Sade nikâh, belediye salonu", cost: 350, gifts: [0, 600], itibar: 0.5 },
  salon: { label: "Düğün salonu, 250 davetli", cost: 14000, gifts: [7000, 16000], itibar: 3 },
  kir: { label: "Boğaz'da kır düğünü", cost: 38000, gifts: [15000, 30000], itibar: 6 },
};
const HOUSE_GAIN = 250; // what a working spouse adds to the household each month, net of what two cost

/** What the player can say to this neighbour about the heart. */
export function loveOptions(w: World, n: Npc): { id: string; label: string }[] {
  const p = w.player,
    l = p.love,
    rel = n.rel.player ?? 0,
    m = minuteOf(w),
    out: { id: string; label: string }[] = [];
  if (l.stage === 4 && l.who === n.id) {
    out.push({ id: "love:gift", label: `Küçük bir hediye al · ${tl(GIFT)}` });
    if (!l.expecting) out.push({ id: "love:kids", label: l.wantKids ? "Çocuk işini erteleyelim" : "Çocuk yapalım" });
    if (!l.divorce) out.push({ id: "love:divorce", label: "Boşanmak istiyorum" });
    return out;
  }
  if (!(SINGLES.has(n.id) || BEKAR.has(n.id)) || l.stage >= 3 || (l.who && l.who !== n.id && l.stage >= 2) || l.exes.includes(n.id)) return out;
  if (rel >= 30 && l.stage <= 1) out.push({ id: "love:flirt", label: "Flört et" });
  if (l.who === n.id && l.stage === 1 && l.flirts >= 5 && rel >= 50) out.push({ id: "love:date", label: "Çıkma teklif et" });
  if (l.who === n.id && l.stage === 2 && rel >= 70 && m - l.since >= 14 * DAY) out.push({ id: "love:propose", label: "Evlenme teklif et (yüzük gerekir)" });
  return out;
}

export function loveAct(w: World, n: Npc, id: string): string {
  const p = w.player,
    l = p.love,
    m = minuteOf(w),
    day = dayOf(m),
    rel = (v: number) => (n.rel.player = Math.max(0, Math.min(100, (n.rel.player ?? 0) + v)));
  if (id === "love:flirt") {
    if (l.lastFlirt === day) return sozAt(w, m, n, ["Bugün yeterince dil döktün; fazlası kaçırır."], "FAZLA").replaceAll("{t}", n.title);
    l.lastFlirt = day;
    const chance = 0.35 + p.stats.sosyallik / 200 + p.stats.itibar / 300 + ((n.rel.player ?? 0) - 30) / 150 - (p.body.alkol >= 50 ? 0.25 : 0) - (p.fin.icra ? 0.15 : 0);
    if (rnd(w) < chance) {
      if (l.who !== n.id) {
        l.who = n.id;
        l.flirts = 0;
      }
      l.stage = 1;
      l.flirts++;
      rel(4);
      bump(p, "moral", 2);
      return ["Güldü, gözlerini kaçırdı.", "“Sen de az değilsin,” dedi gülerek.", "Kızardı; lafı değiştirdi ama gitmedi.", "“Yarın yine uğra,” dedi."][l.flirts % 4];
    }
    rel(-2);
    bump(p, "moral", -1.5);
    return "Soğuk bir bakış attı. Zamanlaman kötüydü.";
  }
  if (id === "love:date") {
    l.stage = 2;
    l.since = m;
    rel(8);
    bump(p, "moral", 8);
    w.feed.push({ m, text: oranin(w, `${p.name} ile ${n.title} el ele görülmüş; çay ocağında günün konusu bu.`) });
    return "“Ben de bunu bekliyordum,” dedi. Artık birliktesiniz.";
  }
  if (id === "love:propose") {
    const pl = ulkesi(evSemti(w)) === "pl";
    if (!p.inv.yuzuk) return pl ? NIKAH.yuzukSoz : "Yüzüksüz teklif olmaz. Sarraf Agop'a uğra.";
    if (p.fin.icra) return "“İcralık adamla evlenilir mi?” dedi. Önce borcunu kapat.";
    if ((n.rel.player ?? 0) < 70 || p.stats.itibar < 12) return "“Daha erken,” dedi. Ailesi de seni pek tanımıyor.";
    delete p.inv.yuzuk;
    l.stage = 3;
    l.since = m;
    rel(10);
    bump(p, "moral", 12);
    w.feed.push({ m, text: `${p.name} ile ${n.title} nişanlanmış! Mahallede tatlı yeniyor.` });
    planOf(w);
    if (p.family?.kin.some((k) => k.alive)) {
      for (const k of p.family.kin) if (k.alive) k.rel = Math.min(100, k.rel + 5);
      text(w, "memleket", pl && yurdu(w) === "pl" ? NIKAH.aile : "Baban üç kere sordu, ben ağladım, komşu da ağladı. Ne zaman tanışıyoruz? Dolmayı kaç kişilik sarayım");
    }
    if (pl) return NIKAH.soz;
    return "“Evet!” dedi. Söz sizin. Gerisi ailelerin: tanışma, isteme, düğün telefonunda, Aile'de. Acelesi olan nikâhı evlendirme dairesinde de kıyar.";
  }
  if (id === "love:gift") {
    if (p.money < GIFT) return `Cebinde ${tl(GIFT)} yok.`;
    if (p.done.giftDay !== undefined && day - p.done.giftDay < 3) return "Daha geçen gün aldın; her gün hediye olmaz.";
    p.money = r2(p.money - 50);
    p.done.giftDay = day;
    l.huzur = Math.min(100, l.huzur + 6);
    rel(3);
    return "Yüzü güldü. Küçük şeyler evi ayakta tutar.";
  }
  if (id === "love:kids") {
    l.wantKids = !l.wantKids;
    return l.wantKids ? "“Olsun artık,” dedi. Kısmetse." : "“Biraz daha bekleyelim,” dediniz.";
  }
  if (id === "love:divorce") {
    // an unhappy spouse agrees; a content one fights it
    const agreed = l.huzur < 45 || rnd(w) < 0.25;
    l.divorce = { until: m + (agreed ? 30 : 240) * DAY, fault: l.caught || l.huzur < 20, contested: !agreed };
    l.huzur = Math.max(0, l.huzur - 25);
    bump(p, "moral", -8);
    if (!agreed && !pay(w, LAWYER)) p.fin.bank = r2(p.fin.bank - LAWYER); // the lawyer is paid, on credit if need be
    return agreed ? `Anlaşmalı boşanma protokolü imzalandı; duruşma ${dateText(l.divorce.until)}.` : `Kabul etmedi; çekişmeli dava açıldı. Avukata ${tl(LAWYER)} gitti, dava ${dateText(l.divorce.until)} dolaylarında biter.`;
  }
  return "…";
}

function weddingAct(w: World, id: string): string {
  const p = w.player,
    l = p.love,
    m = minuteOf(w);
  if (id === "yuzuk") return "Yüzük kuyumcudan alınır.";
  if (id === "nikah:gun") return office(m) ? takeDate(w) : "Evlendirme dairesi hafta içi 09:00–17:00 açık.";
  if (!office(m)) return "Evlendirme dairesi hafta içi 09:00–17:00 açık.";
  const kind = WEDDINGS[id.slice(6)];
  if (!kind) return "Öyle bir seçenek yok.";
  if (l.stage !== 3 || !l.who) return "Önce biriyle nişanlanman gerekir.";
  if (!pay(w, kind.cost)) return `${kind.label} ${tl(kind.cost)} tutuyor.`;
  const spouse = w.npcs.find((x) => x.id === l.who)!,
    gifts = rint(w, kind.gifts[0], kind.gifts[1]);
  const news = eloped(w);
  p.money = r2(p.money + gifts);
  marry(w, spouse, m, 78);
  bump(p, "itibar", kind.itibar);
  bump(p, "taninirlik", kind.itibar / 2);
  bump(p, "moral", 15);
  w.feed.push({ m, text: `${p.name} ile ${spouse.title} evlendi. ${kind.cost > 1000 ? "Düğünde bütün mahalle oynadı." : "Nikâh sade oldu, şahitler mahalleden."}` });
  hold(w, "dugun", kind.cost > 1000 ? 6 * 60 : 60);
  return `Nikâh kıyıldı: artık ${spouse.title} ile evlisiniz. ${gifts ? `Takılan altın ve zarflar ${tl(gifts)} etti.` : ""}${news}`;
}

function endMarriage(w: World, m: number): void {
  const p = w.player,
    l = p.love,
    ex = w.npcs.find((x) => x.id === l.who)!,
    d = l.divorce!;
  // property acquired during the marriage is shared half and half
  const share = Math.max(0, r2((netWorth(w) - l.worth) / 2)),
    damages = d.fault ? 15000 : 0,
    owed = share + damages;
  if (owed > 0 && !pay(w, owed)) {
    // what cannot be paid becomes a debt in enforcement
    const have = r2(p.money + p.fin.bank);
    pay(w, have);
    const debt = r2(owed - have);
    if (p.fin.icra) p.fin.icra.debt = r2(p.fin.icra.debt + debt);
    else p.fin.icra = { debt, since: m, stage: 1 };
  }
  // maintenance: for each child, and for the former spouse when the fault is the player's
  const with_ = custody(w);
  p.done.kusur = d.fault ? 500 : 0;
  l.nafaka = support(w) + p.done.kusur;
  ex.rel.player = d.contested ? 5 : 25;
  l.exes.push(ex.id);
  Object.assign(l, { who: null, stage: 0, divorce: null, wantKids: false, caught: false, huzur: 70, es: null, plan: null });
  bump(p, "moral", -12);
  bump(p, "itibar", d.fault ? -5 : -1);
  w.feed.push({ m, text: `${p.name} ile ${ex.title} boşandı.${d.fault ? ` Mahkeme kusuru ${locative(p.name)} buldu.` : ""}` });
  w.toast = { text: `Boşandınız. Mal paylaşımı ${tl(share)}${damages ? `, tazminat ${tl(damages)}` : ""}${l.nafaka ? `; aylık nafaka ${tl(l.nafaka)}` : ""}.${with_ ? ` ${with_}.` : ""}`, tick: w.tick };
}

// ---- business ---------------------------------------------------------------------------------
// What needs no shop of its own: a stall on the pavement and a desk with a telephone. (A shop is a room on the map with
// shelves and customers: sim/work/shop.ts.) The day's takings follow the owner's standing. Measured in December 2026: the stall
// is pocket money, and the import office a gamble on whom one knows (tests/business.test.ts).
export const TRADES: Record<string, { label: string; cost: number; monthly: number; profit: [number, number]; text: string }> = {
  tezgah: { label: "Seyyar tezgâh", cost: 1800, monthly: 0, profit: [6, 18], text: "İzinsizdir; zabıta denk gelirse mala el koyar, ceza keser." },
  sirket: { label: "Limited şirket · ithalat ofisi", cost: 12500, monthly: 4200, profit: [-350, 450], text: "Paranın beşte dördü asgari sermaye, gerisi kuruluş masrafı. Yeri Yokuş Han'ın üçüncü katı. Kâr kura ve tanıdığına bakar." },
};
/** The company's desk stands on the third floor of Yokuş Han: rented, unless the deed is the player's and nobody else sits there. */
export const DESK_RENT = 1300;
export const ownDesk = (p: World["player"]): boolean => p.props.some((q) => q.id === "ofis" && !q.tenant && !q.work);
export const costsOf = (p: World["player"], kind: string): number => TRADES[kind].monthly - (kind === "sirket" && ownDesk(p) ? DESK_RENT : 0);

function tradeAct(w: World, id: string, amount: number): string {
  const p = w.player,
    m = minuteOf(w),
    [verb, arg] = id.split(":");
  if (!office(m)) return "Mali müşavir hafta içi 09:00–17:00 çalışır.";
  if (verb === "ac") {
    const t = TRADES[arg];
    if (!t) return "Öyle bir iş yok.";
    if (p.biz) return "Zaten bir işin var; önce onu devret.";
    if (p.shop) return "Bir dükkânın var; iki vergi levhası tek duvara sığmaz.";
    if (p.fin.icra) return "İcra dosyan varken vergi levhası çıkmaz.";
    if (!pay(w, t.cost)) return `${t.label} için ${tl(t.cost)} sermaye gerekir.`;
    p.biz = { kind: arg, since: m, cash: 0, month: 0, red: 0, total: 0 };
    p.done.bizOpened = 1;
    bump(p, "itibar", arg === "tezgah" ? 0.5 : 3);
    bump(p, "taninirlik", 2);
    w.feed.push({ m, text: `${p.name} iş kurmuş: ${t.label.toLocaleLowerCase("tr")}. Hayırlı olsun diyenler var.` });
    return `Hayırlı olsun! ${t.label} senin. Kasa her akşam dokuzda kapanır; ay başında giderler düşülür.`;
  }
  const b = p.biz;
  if (!b) return "Bir işin yok.";
  if (verb === "kasa") {
    const amt = r2(Math.min(amount > 0 ? amount : b.cash, b.cash));
    if (!(amt > 0)) return "Kasada para yok.";
    b.cash = r2(b.cash - amt);
    p.money = r2(p.money + amt);
    return `Kasadan ${tl(amt)} aldın.`;
  }
  if (verb === "koy") {
    if (!(amount > 0) || p.money < amount) return "Koyacak o kadar paran yok.";
    p.money = r2(p.money - amount);
    b.cash = r2(b.cash + amount);
    return `Kasaya ${tl(amount)} koydun.`;
  }
  if (verb === "devret") {
    const got = r2(TRADES[b.kind].cost * 0.55 + Math.max(0, b.cash));
    p.money = r2(p.money + got);
    p.biz = null;
    return `İş devredildi; elinde ${tl(got)} kaldı.`;
  }
  return "Bu işlem yapılamıyor.";
}

// ---- the clock --------------------------------------------------------------------------------------
export function lifeMinute(w: World, m: number): void {
  const p = w.player,
    l = p.love,
    tod = todOf(m),
    first = dateOf(m).d === 1;
  // property prices: a little up most months, down in some
  if (first && tod === hm(9)) {
    const luck = (rnd(w) - 0.5) * 0.012;
    // that year by itself; from 2018 on the way it went, against what everything else costs (sim/money/prices.ts: walls)
    w.eco.emlak *= level() === 1 ? 1 + 0.009 + luck : Math.exp(Math.log(walls(m) / w.eco.emlak) * 0.45 + luck);
    if (l.nafaka && p.done.kusur !== undefined) l.nafaka = support(w) + p.done.kusur; // whoever has turned eighteen is no longer on the paper
    if (l.nafaka && !pay(w, l.nafaka)) {
      bump(p, "itibar", -2);
      if (p.fin.icra) p.fin.icra.debt = r2(p.fin.icra.debt + l.nafaka);
      else p.fin.icra = { debt: l.nafaka, since: m, stage: 1 };
      w.toast = { text: "Nafakayı ödeyemedin; icraya verildi.", tick: w.tick };
    }
    if (l.stage === 4) {
      if (l.es) spouseMonth(w);
      else p.money = r2(p.money + HOUSE_GAIN);
    }
    // once in a long while, word comes from the home town
    if (rnd(w) < 0.004) {
      // the house itself waits for one's own people (sim/family/heir.ts)
      const sum = rint(w, 20, 120) * 100;
      p.fin.bank = r2(p.fin.bank + sum);
      w.feed.push({ m, text: `${dative(p.name)} memleketten miras kalmış.` });
      w.toast = { text: `Memleketteki büyük halan vefat etmiş. On dört yeğene bölündü; payına ${tl(sum)} düştü, hesabına yattı.`, tick: w.tick };
    }
    const b = p.biz;
    if (b) {
      const costs = costsOf(p, b.kind),
        tax = Math.max(0, r2(b.month * 0.2));
      if (b.month - costs - tax > 0) p.done.bizProfit = (p.done.bizProfit ?? 0) + 1;
      b.cash = r2(b.cash - costs - tax);
      b.month = 0;
      if (b.cash < 0) {
        // the owner's own money covers the till; failing that, the month goes down in red
        const need = -b.cash;
        if (pay(w, need)) b.cash = 0;
        else if (++b.red >= 2) {
          const debt = r2(need);
          p.biz = null;
          if (p.fin.icra) p.fin.icra.debt = r2(p.fin.icra.debt + debt);
          else p.fin.icra = { debt, since: m, stage: 1 };
          bump(p, "itibar", -8);
          bump(p, "moral", -15);
          w.feed.push({ m, text: `${genitive(p.name)} işi batmış; kepenk indi, alacaklılar kapıda.` });
          w.toast = { text: `İş battı. Kalan ${tl(debt)} borç icraya düştü.`, tick: w.tick };
        }
      } else b.red = 0;
    }
  }
  // the till closes at nine
  if (p.biz && tod === hm(21)) {
    const b = p.biz,
      t = TRADES[b.kind],
      quality = Math.min(1, 0.3 + p.stats.itibar / 250 + p.stats.taninirlik / 400 + p.stats.sosyallik / 500 + (b.kind === "sirket" ? p.stats.nufuz / 150 : 0)),
      rain = w.weather.kind === "rain" && b.kind === "tezgah" ? 0.6 : 1;
    let gain = (t.profit[0] + (t.profit[1] - t.profit[0]) * quality * (0.6 + rnd(w) * 0.8)) * rain;
    if (b.kind === "tezgah" && rnd(w) < 0.04) {
      gain = -250;
      w.toast = { text: `Zabıta tezgâhı topladı; ${tl(STALL_FINE)} ceza.`, tick: w.tick };
    }
    gain = r2(gain);
    b.cash = r2(b.cash + gain);
    b.month = r2(b.month + gain);
    b.total = r2(b.total + gain);
    inch(p, "itibar", 0.02, 75);
  }
  if (l.stage === 4 && tod === hm(23)) {
    // a marriage is kept up daily: a word, a roof, a sober head
    const spouse = w.npcs.find((x) => x.id === l.who)!;
    l.huzur = Math.max(0, Math.min(100, l.huzur + (p.met[spouse.id]?.day === dayOf(m) ? 0.4 : -0.15) - (p.body.alkol >= 50 ? 1 : 0) - (p.fin.icra ? 0.5 : 0) + homeComfort(p) * 0.05));
    bump(p, "moral", l.huzur >= 60 ? 0.6 : l.huzur < 30 ? -0.8 : 0);
    if (l.wantKids && !l.expecting && l.huzur >= 50 && rnd(w) < (p.done.bulasIz ? 0.011 : 0.02)) {
      l.expecting = m + 252 * DAY; // two lines show in the fourth week of forty
      w.toast = { text: "Müjde: bebek yolda.", tick: w.tick };
    }
    if (l.huzur < 10 && !l.divorce) {
      l.divorce = { until: m + 240 * DAY, fault: true, contested: true };
      w.toast = { text: `${spouse.title} boşanma davası açtı.`, tick: w.tick };
    }
  }
  if (l.expecting && m >= l.expecting) {
    const k = birth(w, m);
    l.expecting = 0;
    l.wantKids = false;
    bump(p, "moral", 14);
    bump(p, "itibar", 1.5);
    w.toast = { text: `${k.sex === "k" ? "Bir kızın" : "Bir oğlun"} oldu. Üç kilo iki yüz, elli santim, bir çift yumruk.`, tick: w.tick };
  }
  if (l.divorce && m >= l.divorce.until) endMarriage(w, m);
  // inner strength fades when it is not tended
  if (tod === 0) bump(p, "maneviyat", -0.4);
}

/** A night elsewhere, while married, sometimes comes out. */
export function strayed(w: World): void {
  const l = w.player.love;
  if (l.stage !== 4) return;
  if (rnd(w) < 0.35) {
    l.caught = true;
    l.huzur = Math.max(0, l.huzur - 30);
    w.toast = { text: "Eve döndüğünde bir şeylerin bilindiğini anladın.", tick: w.tick };
  } else l.huzur = Math.max(0, l.huzur - 3);
}

// ---- counters -------------------------------------------------------------------------------------
export const LIFE = new Set(["emlak", "ibadet", "nikah", "ticaret", "hayat", "daire"]);

/** Getting things done in offices: membership builds pull slowly and cleanly, an envelope builds it fast and may be seen. */
function officeAct(w: World, id: string): string {
  const p = w.player,
    m = minuteOf(w);
  if (!office(m)) return "Daireler hafta içi 09:00–17:00 açık.";
  if (id === "uyelik") {
    if (p.done.uyeDay !== undefined && dayOf(m) - p.done.uyeDay < 365) return "Bu yılın aidatını ödedin.";
    if (!pay(w, DUES)) return `Yıllık aidat ${tl(DUES)}.`;
    p.done.uyeDay = dayOf(m);
    bump(p, "nufuz", 4);
    bump(p, "itibar", 1);
    bump(p, "sosyallik", 1);
    return "Hemşehri derneğine ve esnaf odasına kaydoldun. Artık toplantılarda adın okunuyor, kapılar biraz daha kolay açılıyor.";
  }
  if (id === "zarf") {
    if (!pay(w, ENVELOPE)) return `Zarfa koyacak ${tl(ENVELOPE)} yok.`;
    if (rnd(w) < 0.06) {
      p.law.sabika++;
      p.money = r2(Math.max(0, p.money - CAUGHT));
      bump(p, "itibar", -6);
      bump(p, "nufuz", -4);
      w.feed.push({ m, text: `${p.name} dairede memura zarf uzatırken tutanak tutulmuş.` });
      return `Memur zarfı masaya koydu, amirini çağırdı. Tutanak tutuldu; ${tl(CAUGHT)} de ceza. Bu iş sabıkana işlendi.`;
    }
    bump(p, "nufuz", 2);
    return "Zarf çekmeceye girdi. “Siz yarın bir uğrayın,” dedi memur; dosyan üste alındı.";
  }
  return "Bu işlem burada yapılmıyor.";
}

export function lifeAct(w: World, svc: string, id: string, amount: number): string {
  amount = Number.isFinite(amount) ? amount : 0;
  if (svc === "emlak") return estateAct(w, id);
  if (svc === "ibadet") return faithAct(w, id, amount);
  if (svc === "nikah") return weddingAct(w, id);
  if (svc === "ticaret") return tradeAct(w, id, amount);
  if (svc === "daire") return officeAct(w, id);
  if (svc === "hayat") return heatAct(w, id, minuteOf(w));
  return "Bu işlem burada yapılmıyor.";
}

export function lifeView(w: World, svc: string): View {
  const p = w.player,
    m = minuteOf(w),
    l = p.love,
    cash: [string, string][] = [["Cebindeki", tl(p.money)], ["Bankadaki", tl(p.fin.bank)]];
  if (svc === "hayat") {
    const spouse = l.who ? w.npcs.find((x) => x.id === l.who)!.title : "",
      list = (label: string, pic: string, items: string[]): Row => items.length ? [label, items.join(", "), { pic, items }] : [label, "yok"],
      deeds = new Map<string, number>();
    for (const label of [...p.props.map((q) => q.label), ...(p.ozel ?? []).map(ozelAdi)]) deeds.set(label, (deeds.get(label) ?? 0) + 1);
    return {
      title: "Hayat", sub: "Uzun işler: inanç, nikâh, ev, iş.",
      lines: [
        ["Ev", p.home.kind === "mulk" ? "kendi evin" : `kirada · ${tl(p.home.rent)}/ay`],
        ...contractLines(w, m),
        ["Gönül", ["kimse yok", `${spouse} ile flört`, `${spouse} ile birlikte`, `${spouse} ile nişanlı`, `${spouse} ile evli · huzur ${Math.round(l.huzur)}/100`][l.stage]],
        ...(l.kids.length ? [list("Çocuklar", "aile", l.kids.map((k) => k.name))] : []),
        ...(l.expecting ? [["Bebek", `${dateText(l.expecting)} dolaylarında`] as [string, string]] : []),
        ...(l.divorce ? [["Boşanma davası", `${l.divorce.contested ? "çekişmeli" : "anlaşmalı"} · ${dateText(l.divorce.until)}`] as [string, string]] : []),
        ...(l.nafaka ? [["Aylık nafaka", tl(l.nafaka)] as [string, string]] : []),
        list("Mülk", "anahtar", [...deeds].map(([label, n]) => n > 1 ? `${label} (${n} tane)` : label)),
        ["İş", [p.career.job ? `${rungOf(p.career).title}, ${postOf(p.career.job.post).name}` : "", p.shop ? shopName(p.shop) : "", p.biz ? TRADES[p.biz.kind].label : "", p.career.pension ? "emekli" : ""].filter(Boolean).join(" · ") || "yok"],
        ...(p.career.first ? [["Sigorta günü", `${count(p.career.days)}${p.career.days < PENSION.days ? ` / ${count(PENSION.days)}` : ""}`] as [string, string]] : []),
      ],
      groups: [heatGroup(w, m), ...(level() === 1 ? [] : [{ title: "Hayat pahalılığı", lines: moneyLines(w, m), actions: [] }]), ...(p.care ? [{ title: "Beden", lines: bodyLines(w), actions: [] }] : []), ...(w.nesil?.length ? [{ title: "Soy ağacı", lines: lineage(w), actions: [] }] : []), ...(allHere() ? [{ title: "Sen", note: p.duygu?.k ? `${halAdi(p)}. Sebebi içeride yazıyor.` : "Bugün sakinsin. Kimse anlatmaz böyle günleri.", actions: [{ id: "go:hal", label: "Hâlin ve hevesin" }, { id: "go:mutfak", label: "Mutfak" }, { id: "go:hobi", label: "Elinin işi" }, ...(p.ev?.boz.length ? [{ id: "go:tamirat", label: `Evdeki bozuklar · ${p.ev.boz.length}` }] : [])] }] : []), ...(allHere() ? [{ title: "Akşam", note: p.gezi?.plan?.st === "soz" ? `Sözün var: ${dateText(p.gezi.plan.m, false)}, ${clockText(p.gezi.plan.m)}.` : "Bir perde, bir mikrofon, iki kişilik bir masa.", actions: [{ id: "go:program", label: "Bu hafta ne var" }, { id: "go:kitap", label: p.gezi?.kitap.length ? `Ödünç kitapların · ${p.gezi.kitap.length}` : "Ödünç kitapların" }] }] : []), ...(allHere() ? [{ title: "Mahalle hayatı", note: "Bir oda, bir akşam, bir sandık, bir paspas.", actions: [{ id: "go:kulup", label: "Kulüpler" }, { id: "go:parti", label: "Evde toplanma" }, { id: "go:kedi", label: petOf(w)?.name ?? "Kedi" }, { id: "go:kopek", label: kopekOf(w)?.name ?? "Köpek" }, { id: "go:emek", label: "Gönüllülük ve meclis" }, { id: "go:bina", label: "Apartman" }, { id: "go:secim", label: "Muhtarlık seçimi" }] }] : []), ...(allHere() && disLines(w).length ? [{ title: "Oyun ve su", lines: disLines(w), actions: [] }] : []), ...(allHere() && vefaLines(w).length ? [{ title: "Verilen sözler", lines: vefaLines(w), actions: [] }] : []), ...(allHere() && (edebLines(w).length || conkVar(w)) ? [{ title: "Edebiyat komşuları", lines: [...edebLines(w), ...conkLines(w)], actions: conkVar(w) ? [{ id: "go:conk", label: "Cönk'ü aç" }] : [] }] : []), { title: "Git", actions: [{ id: "go:ibadet", label: "İbadethane" }, { id: "go:nikah", label: "Belediye · evlendirme dairesi" }, { id: "go:daire", label: "Kaymakamlık ve odalar · iş takibi" }] }],
    };
  }
  if (svc === "emlak") {
    const open = emlakOpen(m),
      idx = w.eco.emlak;
    // a paper on a door elsewhere: the rooms of that quarter, and the way back to one's own
    if (disarida(w)) return {
      title: "Kapıdaki ilan", sub: `${semtAdi(burasi(w))} Emlak. Kâğıdın altına telefon yazmışlar; üç şeridi koparılmış.`, lines: cash, closed: open ? undefined : "Telefon açılmıyor · pazartesi–cumartesi 09:30–19:00",
      groups: open ? [...burada(w), ...tasinmaGruplari(w, burasi(w)), ...satilik(w, burasi(w)), ...ozelGrubu(w), ...baskaYerler(w)] : [],
    };
    const groups: Group[] = [
      ...(evSemti(w) === FIRST ? [] : tasinmaGruplari(w, FIRST)),
      ...(evSemti(w) !== FIRST ? [] : [{ title: "Kiralık", note: "Taşınırken bir kira depozito, bir kira komisyon ödenir. Ev büyüdükçe uykun, keyfin ve yuvan düzelir.", lines: RENTALS.map((r, i): [string, string] => [r.label + (p.home.kind === "kira" && p.home.tier === i ? " · oturduğun" : ""), `${tl(rentalNow(w, i))}/ay`]), actions: RENTALS.map((r, i) => ({ id: `tasin:${i}`, label: `${r.label} tut`, off: p.home.kind === "kira" && p.home.tier === i ? "buradasın" : undefined })) }]),
      {
        title: "Satılık", note: `Tapu harcı ve komisyon yüzde 4. Konut kredisi: dörtte bir peşin, ${MORTGAGE_MONTHS} ay, aylık ${pct(mortgageRate(w) * 100, 2)}; üç taksit gecikirse banka evi satar. Arka sıradaki apartmanların adı kendi kapısında yazar, girişi öndeki apartmandandır.`,
        lines: Object.keys(SALES).map((k): [string, string] => [`${SALES[k].label}${SALES[k].kind === "arsa" ? "" : ` · ${stateWord(p.props.find((x) => x.id === k) ? condOf(p.props.find((x) => x.id === k)!) : stateOf(w, k))}`}`, `${tl(askingPrice(w, k))} · kredili taksit ${tl(instalmentMortgage(askingPrice(w, k), mortgageRate(w)))}`]),
        actions: Object.keys(SALES).filter((k) => !p.props.some((x) => x.id === k)).flatMap((k) => [{ id: `al:${k}`, label: `${SALES[k].label} · peşin` }, ...(SALES[k].kind === "arsa" ? [] : [{ id: `kredi:${k}`, label: `${SALES[k].label} · krediyle`, off: p.fin.mortgage ? "kredin var" : undefined }])]),
      },
    ];
    groups.push(...ozelGrubu(w), ...baskaYerler(w));
    if (p.props.length)
      groups.unshift({
        title: "Mülklerin", lines: p.props.map((x): [string, string] => [`${x.label}${x.let ? " · kirada" : p.home.prop === x.id ? " · oturuyorsun" : x.work ? " · tadilatta" : x.ask ? " · ilanda" : ""}`, `${tl(valueOf(w, x))} (alış ${tl(x.paid)})`]),
        actions: p.props.flatMap((x) => [...(x.kind === "daire" && p.home.prop !== x.id ? [{ id: `otur:${x.id}`, label: `${x.label}: taşın` }] : []), ...(x.kind !== "arsa" && p.home.prop !== x.id ? [{ id: `kirala:${x.id}`, label: `${x.label}: ${x.ask ? "ilanı indir" : "kiraya ver"}`, off: x.tenant ? "kiracın var" : undefined }] : []), { id: `sat:${x.id}`, label: `${x.label}: sat`, off: p.home.prop === x.id ? "içinde oturuyorsun" : undefined }]),
      });
    return { title: "Emlakçı Nevzat", sub: `Sahaf Pasajı, birinci kat. Fiyat endeksi ${num(idx * level(), level() === 1 ? 3 : idx * level() < 10 ? 2 : 1)} (18 Nisan 2017 = 1).`, lines: cash, closed: open ? undefined : "Kapalı · pazartesi–cumartesi 09:30–19:00", groups: open ? groups : [] };
  }
  if (svc === "ibadet") {
    const t = temple(w),
      faith = FAITHS.find(([f]) => f === p.bio.faith)![1];
    const change: Group = { title: "İnanç değiştir", note: "İnsan bunu ömründe bir kez yapar. Mahalle konuşur.", actions: FAITHS.filter(([f]) => f !== p.bio.faith).map(([f, label]) => ({ id: `din:${f}`, label, off: p.bio.converted ? "bir kez değiştirdin" : undefined })) };
    return {
      title: t ? t.place : "Kendi başına", sub: `İnancın: ${faith}. Manevi gücün ${Math.round(p.stats.maneviyat)}/100.`, lines: [],
      groups: [t ? { title: "İbadet", actions: [{ id: "vakit", label: t.daily }, { id: "hafta", label: t.weekly, off: dowOf(m) === t.dow && todOf(m) >= t.from && todOf(m) < t.to ? undefined : "vakti değil" }, { id: "sadaka", label: t.alms, amount: "TL" }] } : { title: "Sükûnet", actions: [{ id: "sukut", label: "Rıhtımda sessizce otur" }] }, change],
    };
  }
  if (svc === "daire") {
    const open = office(m);
    return {
      title: "Kaymakamlık ve odalar", sub: "Evrak burada yürür ya da yürümez. Hafta içi 09:00–17:00.", lines: [...cash, ["Bürokratik gücün", `${Math.round(p.stats.nufuz)}/100`], ["Sabıka", String(p.law.sabika)]], closed: open ? undefined : "Kapalı",
      groups: open
        ? [
            { title: "Temiz yol", note: "Dernek ve oda üyeliği yılda bir yenilenir. Tanınırsın, sözün dinlenir; ruhsat, kredi ve şirket işlerinde bekleme kısalır.", actions: [{ id: "uyelik", label: `Hemşehri derneği ve esnaf odası aidatı · ${tl(DUES)}` }] },
            { title: "Kestirme yol", note: "Hızlıdır. Yüzde altı ihtimalle tutanak, ceza ve sabıka.", actions: [{ id: "zarf", label: `Memura zarf bırak · ${tl(ENVELOPE)}` }] },
          ]
        : [],
    };
  }
  if (svc === "nikah") {
    const open = office(m);
    return {
      title: "Evlendirme Dairesi", sub: "Kâğıt, kalem, iki şahit. Hafta içi 09:00–17:00.", lines: [...cash, ["Durum", ["bekâr", "bekâr", "sevgilin var", "nişanlısın", "evlisin"][l.stage]]], closed: open ? undefined : "Kapalı",
      groups: open ? [...(l.stage === 3 ? [{ title: "Düğün günü", note: l.plan?.date ? `Gün alındı: ${dateText(l.plan.date)}.` : "Kendi düğününü telefonunda, Aile'de kurarsın; günü burada alınır. İlk boş cumartesi, en erken üç hafta sonra.", actions: [{ id: "nikah:gun", label: "Gün al", off: l.plan?.date ? "alındı" : l.plan?.asked ? undefined : "önce isteme" }] }] : []), { title: "Hemen", note: "Beklemek istemeyene hazır paket. Sade olanı kimseye haber vermeden de olur; haber sonra verilir, biraz ağırlaşmış olarak.", actions: Object.keys(WEDDINGS).map((k) => ({ id: `nikah:${k}`, label: `${WEDDINGS[k].label} · ${tl(WEDDINGS[k].cost)}`, off: l.stage === 3 ? undefined : "nişanlı değilsin" })) }] : [],
    };
  }
  // the accountant
  const b = p.biz,
    open = office(m);
  return {
    title: "Mali Müşavir Saadet Hanım", sub: "Sahaf Pasajı, birinci kat. Şirket kuruluşu, vergi levhası, defter.", lines: cash, closed: open ? undefined : "Kapalı · hafta içi 09:00–17:00",
    groups: !open
      ? []
      : b
        ? [{ title: TRADES[b.kind].label, note: "Kasa her akşam 21:00'de kapanır. Ay başında sabit giderler ve kârın yüzde 20'si vergi olarak düşülür. Kasa iki ay üst üste ekside kalırsa iş batar.", lines: [["Kasa", tl(b.cash)], ["Bu ay", tl(b.month)], ["Bugüne dek", tl(b.total)], ["Açılış", dateText(b.since)], ...(b.kind === "sirket" ? [["Yeri", ownDesk(p) ? "Yokuş Han, kendi ofisin" : `Yokuş Han · ${tl(DESK_RENT)}/ay kira`] as [string, string]] : [])], actions: [{ id: "kasa", label: "Kasadan al", amount: "TL" }, { id: "koy", label: "Kasaya koy", amount: "TL" }, { id: "devret", label: "İşi devret" }] }]
        : [
            ...(p.shop
              ? [{ title: shopName(p.shop), note: "Defterini Saadet Hanım tutar; ayın birinde gelir, gider, vergi birlikte düşülür.", actions: [] }]
              : [{ title: "Dükkân aç", note: "Boş üç dükkânın anahtarı Nevzat'ta. Ne açacağına içini görünce karar verirsin.", lines: ROOMS.map((r): [string, string] => [r.name, `${tl(r.rent)}/ay`]), actions: ROOMS.map((r) => ({ id: `go:yer:${r.id}`, label: `${r.name}: bak` })) }]),
            { title: "Dükkânsız iş", note: "Kazanç itibarına, tanınırlığına ve sosyalliğine bakar; şirkette bürokratik güç de sayılır.", lines: Object.keys(TRADES).map((k): [string, string] => [`${TRADES[k].label} · ${TRADES[k].text}`, `sermaye ${tl(TRADES[k].cost)}`]), actions: Object.keys(TRADES).map((k) => ({ id: `ac:${k}`, label: `${TRADES[k].label} aç`, off: p.fin.icra ? "icra dosyası var" : p.shop ? "dükkânın var" : undefined })) },
          ],
  };
}
export const instalmentMortgage = (price: number, rate: number): number => r2((price * 0.75 * rate) / (1 - Math.pow(1 + rate, -MORTGAGE_MONTHS)));
export { instalmentOf };
