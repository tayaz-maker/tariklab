import { poligonAt, poligonGrup } from "./ring.ts";
import type { World } from "../../core/types.ts";
import { FLU_CURE, cureFlu, drugPrice, hasFlu } from "../time/winter.ts";
import { mutfakOf } from "../family/ev.ts";
import { TARIFLER } from "../../world/family/mutfak.ts";
import { BOX, boxWhy, margin, openBox } from "./shelf.ts";
import { allHere } from "../../core/late.ts";
import { hash, rnd } from "../../core/rng.ts";
import { DAY, dateText, dayOf, dowOf, hm, minuteOf, todOf, clockText } from "../../core/time.ts";
import { num, r2, tl } from "../../core/money.ts";
import type { Action, Group, View } from "../money/finance.ts";
import { bump, unwind } from "../stats.ts";
import { venueAt } from "../../world/district.ts";
import { capacity, drop, hasPerk, loadText, payRate, room, train, weightOf } from "../rpg.ts";
import { DRUGS, STUFF, armed, bodyLine, bustRoll, buyStuff, consume, CURE, cure, has, hold } from "../body/vice.ts";
import { barred, habitLines } from "../body/habit.ts";
import { strayed } from "../family/life.ts";
import { RACE_TIMES, ROULETTE, betHorse, blackjack, cardName, cardsText, handName, poker, racesOf, roulette } from "./gamble.ts";
import { calinir } from "../body/saat.ts";
import { gece as bulasGece, onceDoktor } from "../body/bulas.ts";

// The counters that are not banks: the off-licence, the tote, the gun shop, the pharmacy, and
// behind an unmarked door in Keten Sokak, after dark, everything the law would rather not see.

const between = (m: number, from: number, to: number): boolean => (from <= to ? todOf(m) >= from && todOf(m) < to : todOf(m) >= from || todOf(m) < to);
export const tekelOpen = (m: number): boolean => between(m, hm(6), hm(22)); // no retail alcohol after 22:00
export const toteOpen = (m: number): boolean => between(m, hm(11), hm(18));
export const shopOpen = (m: number): boolean => dowOf(m) < 6 && between(m, hm(10), hm(19));
export const pharmacyOpen = (m: number): boolean => dowOf(m) < 6 && between(m, hm(9), hm(19));
export const backDoorOpen = (m: number): boolean => between(m, hm(21), hm(4));
/** The man with the bag is not there every night. */
export const dealerIn = (m: number): boolean => backDoorOpen(m) && hash(dayOf(m - hm(12)), 77, 5) < 0.8;

/** What he has with him tonight: never all of it. */
export function onOffer(m: number): string[] {
  const d = dayOf(m - hm(12)),
    always = ["esrar", "amfetamin", "kokain", "eroin"],
    rest = DRUGS.filter((k) => !always.includes(k)).sort((a, b) => hash(d, DRUGS.indexOf(a), 6) - hash(d, DRUGS.indexOf(b), 6)).slice(0, 3);
  return DRUGS.filter((k, i) => (always.includes(k) ? hash(d, i, 6) < 0.85 : rest.includes(k)));
}
/** A night bought elsewhere. Price follows the place: a back room, a flat, a hotel suite. */
export const NIGHTS: Record<string, { label: string; text: string; price: number; moral: number; rob: number; raid: number; ill: number }> = {
  pavyon: { label: "Pavyon arkası", text: "Loş bir koridor, ince duvarlar. Ucuzdur, tekin değildir.", price: 150, moral: 8, rob: 0.12, raid: 0.06, ill: 0.09 },
  daire: { label: "Amhane", text: "Amvere Çıkmazı No: 2. Sessiz bir ev; herkes yetişkin, herkes kendi isteğiyle. Kural bellidir: kondomsuz olmaz.", price: 400, moral: 12, rob: 0.03, raid: 0.02, ill: 0.05 },
  otel: { label: "Lüks otel süiti", text: "Karşı yakada beş yıldızlı bir otel; kimse kimseye soru sormaz.", price: 1200, moral: 18, rob: 0.005, raid: 0.003, ill: 0.02 },
};
const LICENCE_FEE = 1350,
  RUBBER = 9;

function night(w: World, tier: string): string {
  const p = w.player,
    n = NIGHTS[tier],
    m = minuteOf(w);
  if (!n) return "Öyle bir yer yok.";
  if (p.money < n.price) return `${n.label} ${tl(n.price)}; cebinde ${tl(p.money)} var.`;
  if (tier === "daire") {
    // a house with rules of its own, whichever way one came to its door
    if (allHere() && onceDoktor(w)) return "Nermin Hanım yüzüne baktı. \"Önce doktor,\" dedi. Ne sen kırıldın ne o kırdı; ışığı yanık bıraktı.";
    if (!has(p, "kondom")) {
      if (p.money < n.price + RUBBER / 3) return `${n.label} ${tl(n.price + RUBBER / 3)}; cebinde ${tl(p.money)} var.`;
      p.money = r2(p.money - RUBBER / 3);
      p.inv.kondom = 1;
    }
  }
  p.money = r2(p.money - n.price);
  p.done.night = (p.done.night ?? 0) + 1;
  bump(p, "moral", n.moral);
  p.energy = Math.max(0, p.energy - 10);
  // a raid ends the night in a cell, whatever was paid
  if (rnd(w) < n.raid) {
    bump(p, "itibar", -5);
    bump(p, "moral", -n.moral - 6);
    hold(w, "nezaret", 12 * 60);
    w.feed.push({ m, text: `Gece ${n.label.toLocaleLowerCase("tr")} basılmış; ${p.name} de alınanlar arasındaymış.` });
    return "Kapı kırıldı, içerisi polis doldu. Sabaha kadar karakolda ifade vereceksin.";
  }
  hold(w, "gece", 100);
  strayed(w);
  const out: string[] = [`Geceyi orada geçirdin (${tl(n.price)}).`];
  if (rnd(w) < n.rob * (armed(p) ? 0.4 : 1)) {
    const lost = r2(p.money * (0.25 + rnd(w) * 0.25));
    p.money = r2(p.money - lost);
    bump(p, "moral", -8);
    const wrist = allHere() ? calinir(w) : "";
    out.push(`Çıkarken cüzdanın hafiflemişti: ${tl(lost)} yok.${wrist ? ` ${wrist}` : ""}`);
  }
  const kondom = has(p, "kondom") > 0;
  if (kondom) {
    if (--p.inv.kondom <= 0) delete p.inv.kondom;
  }
  if (allHere()) bulasGece(w, n.ill, kondom); // shows itself in the days after, or does not
  if (rnd(w) < 0.08) {
    bump(p, "itibar", -2);
    w.feed.push({ m, text: `${p.name} gece yarısı oralarda görülmüş; mahallede fısıltı var.` });
    out.push("Dönerken biri seni tanıdı.");
  }
  return out.join(" ");
}

function licence(w: World): string {
  const p = w.player,
    m = minuteOf(w);
  if (p.law.ruhsat === 2) return "Ruhsatın var.";
  if (p.law.ruhsat === 1) return `Dosyan Emniyet'te; ${dateText(p.law.ruhsatAt)} günü çıkar.`;
  if (p.bio.age < 21) return "Ruhsat için 21 yaşını doldurmuş olman gerekir.";
  if (p.law.sabika) return "Sabıka kaydın var; ruhsat çıkmaz.";
  if (p.stats.saglik < 40) return "Sağlık kurulu raporun çıkmaz; önce toparlan.";
  if (p.money < LICENCE_FEE) return `Harç ve rapor masrafı ${tl(LICENCE_FEE)} tutuyor.`;
  p.money = r2(p.money - LICENCE_FEE);
  // someone who knows the offices waits less
  const days = Math.max(7, Math.round(30 - p.stats.nufuz / 3));
  p.law.ruhsat = 1;
  p.law.ruhsatAt = m + days * DAY;
  return `Bulundurma ruhsatı dosyan verildi; harç ${tl(LICENCE_FEE)}. Yaklaşık ${days} gün sürer.`;
}

/** Do one thing at one of these counters. */
export function nightAct(w: World, svc: string, id: string, amount: number): string {
  const p = w.player,
    m = minuteOf(w);
  amount = Number.isFinite(amount) ? amount : 0;
  if (svc === "canta") return id.startsWith("use:") ? consume(w, id.slice(4)) : id.startsWith("at:") ? drop(w, id.slice(3)) : id === "oku" ? read(w) : "Kullanılacak bir şey seç.";
  if (svc === "sahaf") return shopOpen(m) ? sahaf(w, id) : "Dükkân kapalı.";
  if (svc === "tekel") return tekelOpen(m) ? buyStuff(w, id.slice(4), "tekel") : "Saat 22:00'den sonra içki satışı yasak; bayi kapalı.";
  if (svc === "eczane") {
    if (!pharmacyOpen(m)) return "Eczane kapalı.";
    if (id === "cure") return cure(w);
    if (id === "grip") return cureFlu(w, m);
    if (id === "kondom") {
      if (p.money < RUBBER) return `Üçlü paket ${tl(RUBBER)}.`;
      p.money = r2(p.money - RUBBER);
      p.inv.kondom = has(p, "kondom") + 3;
      return "Bir paket aldın.";
    }
    if (id === "buy:yardim") return buyStuff(w, "yardim", "eczane");
  }
  if (svc === "av") {
    if (!shopOpen(m)) return "Dükkân kapalı.";
    if (id.startsWith("poligon") && allHere()) return poligonAt(w, id.startsWith("poligon:") ? Number(id.slice(8)) : null);
    return id === "ruhsat" ? licence(w) : buyStuff(w, "ruhsatli", "av");
  }
  // whoever has had their own name put on the list is not served
  if ((svc === "ganyan" || svc === "kumar") && barred(w)) return LISTED;
  if (svc === "ganyan") {
    if (!toteOpen(m)) return "Bayi kapalı; 11:00–18:00 arası açık.";
    const [, race, horse] = id.split(":");
    return betHorse(w, Number(race), Number(horse), amount);
  }
  if (!backDoorOpen(m)) return "Kapı kapalı. Gece dokuzdan sonra gel.";
  if (svc === "torbaci") return !dealerIn(m) ? "Bu gece ortada yok." : onOffer(m).includes(id.slice(4)) ? buyStuff(w, id.slice(4), "torbaci") : "Bu gece onda yok.";
  if (svc === "silah") return buyStuff(w, id.slice(4), "silah");
  if (svc === "gece") return night(w, id.slice(5));
  if (svc === "kumar") {
    // now and then the door comes off its hinges
    if (bustRoll(w, 0.004)) {
      const lost = (p.bj?.stake ?? 0) + (p.poker?.ante ?? 0),
        fine = Math.min(p.money, 225);
      p.bj = p.poker = null;
      p.money = r2(p.money - fine);
      bump(p, "itibar", -3);
      bump(p, "moral", -6);
      w.feed.push({ m, text: "Keten Sokak'taki kıraathanenin arka odası basıldı; masadakilere ceza yazıldı." });
      return `Baskın! Masadaki ${tl(lost)} gitti, üstüne ${tl(fine)} kumar cezası yazıldı.`;
    }
    const [game, act] = id.split(/:(.*)/);
    if (game === "rulet") return roulette(w, act, amount);
    if (game === "bj") return blackjack(w, act, amount);
    if (game === "poker") return poker(w, act, amount);
  }
  return "Bu işlem burada yapılmıyor.";
}

// ---- the bag, and the second-hand bookseller who also sells rucksacks --------------------------------
export const BOOK = { price: 14, sittings: 5 };
export const RUCKSACK = 95;
/** Read a sitting of the book in the bag: once a day, a little wiser and a little calmer. */
function read(w: World): string {
  const p = w.player,
    day = dayOf(minuteOf(w));
  if (!has(p, "kitap")) return "Yanında kitap yok. Sahaf Pasajı'nda Nurettin Bey'de bulunur.";
  if (p.rpg.readDay === day) return "Bugün yeterince okudun; aklın başka yerde.";
  if (p.seat === null && !venueAt(p.x, p.y)) return "Ayakta, sokak ortasında okunmaz. Bir banka otur ya da içeri gir.";
  p.rpg.readDay = day;
  p.done.kitapPage = (p.done.kitapPage ?? 0) + 1;
  bump(p, "moral", 2);
  unwind(p, day);
  train(w, "zihin", 10);
  if (p.done.kitapPage % BOOK.sittings === 0) {
    if (--p.inv.kitap <= 0) delete p.inv.kitap;
    p.done.kitap = (p.done.kitap ?? 0) + 1;
    train(w, "irade", 4);
    return `Son sayfayı da çevirdin. Bir kitap daha bitti; içinde bir şey yerine oturdu.${allHere() ? margin(w) : ""}`;
  }
  return "Bir saat kadar okudun. Kafan dinlendi.";
}
/** A cookery book somebody else has written in the margins of (world/family/mutfak.ts). */
const YEMEK = 18;
function sahaf(w: World, id: string): string {
  const p = w.player;
  if (id === "kutu") return openBox(w);
  if (id === "kitap") {
    const price = r2(BOOK.price * payRate(p));
    if (p.money < price) return `${tl(price)} tutuyor.`;
    const full = room(p, "kitap", 1);
    if (full) return full;
    p.money = r2(p.money - price);
    p.inv.kitap = has(p, "kitap") + 1;
    return `Nurettin Bey kitabı gazete kâğıdına sardı: "İyi okumalar." ${tl(price)} ödedin.`;
  }
  if (id === "yemek") {
    if (p.mutfak?.bil.includes("manti")) return "O defter sende. Bir sayfasında başkasının parmak izi var, yağlı.";
    if (p.money < YEMEK) return `${tl(YEMEK)} tutuyor.`;
    p.money = r2(p.money - YEMEK);
    const k = mutfakOf(w);
    for (const t of TARIFLER) if (t.kim === "kitap" && !k.bil.includes(t.id)) k.bil.push(t.id);
    return `Kalın, kapağı bantlı bir defter: "Yemek, 1974". Kenarında kurşun kalemle: "Az tuz. Hulki sevmez." ${tl(YEMEK)}. (Yeni tarifler: ${TARIFLER.filter((t) => t.kim === "kitap").map((t) => t.ad.toLocaleLowerCase("tr")).join(", ")})`;
  }
  if (id === "canta") {
    if (p.rpg.canta) return "Sırtında zaten bir çanta var.";
    const price = r2(RUCKSACK * payRate(p));
    if (p.money < price) return `${tl(price)} tutuyor.`;
    p.money = r2(p.money - price);
    p.rpg.canta = true;
    return `Kalın brandadan, sağlam fermuarlı bir sırt çantası. Artık ${capacity(p)} kilo taşıyabilirsin.`;
  }
  return "Nurettin Bey gözlüğünün üstünden baktı: \"Ne arıyordun?\"";
}

const buyRow = (id: string): Action => ({ id: `buy:${id}`, label: `${STUFF[id].label} · ${tl(STUFF[id].price)}` });
const pocket = (w: World): [string, string][] => [["Cebindeki", tl(w.player.money)]];

const LISTED = "Adın listede. Listeyi sen yazdırmıştın; adam da seni tanıyor, listeyi de";
/** What a thing in the bag is called. */
const name = (k: string): string => STUFF[k]?.label.split(" (")[0] ?? ({ kondom: "Prezervatif", erzak: "Erzak", kitap: "Roman", yuzuk: "Tektaş yüzük", mama: "Köpek maması" } as Record<string, string>)[k] ?? k;

export function nightView(w: World, svc: string): View {
  const p = w.player,
    m = minuteOf(w);
  if (svc === "sahaf")
    return {
      title: "Sahaf Nurettin", sub: "Sahaf Pasajı, zemin kat. Pazartesiden cumartesiye 10:00–19:00. Rafta romanlar, şiir, eski ansiklopediler; köşede birkaç çanta.", lines: [...pocket(w), ["Yük", loadText(p)]],
      closed: shopOpen(m) ? undefined : "Kapalı",
      groups: shopOpen(m)
        ? [{ title: "Raf", note: `Bir kitap ${BOOK.sittings} oturuşta biter. Günde bir kez, otururken ya da bir çatı altında okunur; Zihni ve İradeyi besler.`, actions: [{ id: "kitap", label: `Roman · ${tl(r2(BOOK.price * payRate(p)))}` }, ...(allHere() && !p.mutfak?.bil.includes("manti") ? [{ id: "yemek", label: `El yazısı yemek defteri · ${tl(YEMEK)}`, not: "Üç tarif, bir sır, bir yağ lekesi." }] : []), { id: "canta", label: `Sırt çantası · ${tl(r2(RUCKSACK * payRate(p)))} · +8 kg`, off: p.rpg.canta ? "sırtında var" : undefined }] }, ...(allHere() ? [{ title: "Haftalık kutu", note: "Bir plak, bir kart, bir avuç eski para; bazen yalnız toz. Çıkan rafına konur (Defter › Raf).", actions: [{ id: "kutu", label: `Kutuyu karıştır · ${tl(BOX)}`, off: boxWhy(w) || undefined }] }] : [])]
        : [],
    };
  if (svc === "canta") {
    const lines: [string, string][] = Object.keys(p.inv).map((k) => [k === "erzak" ? "Erzak · evde ocakta pişer" : name(k), `${p.inv[k]} ${k === "erzak" || k === "mama" ? "öğünlük" : STUFF[k]?.verb && !STUFF[k].illegal ? "kullanımlık" : "adet"}`]);
    const habits = habitLines(w);
    const items = Object.keys(p.inv);
    return {
      title: "Üstündekiler", sub: bodyLine(p, m).replace(/^./, (c) => c.toLocaleUpperCase("tr")) || "Ayıksın, aklın başında.",
      lines: [["Yük", `${loadText(p)}${p.rpg.canta ? " · sırt çantası" : ""}${hasPerk(p, "hamal") ? " · hamal sırtı" : ""}`], ...(lines.length ? lines : [["Cebinde", "bir şey yok"] as [string, string]])],
      groups: [
        ...(habits.length ? [{ title: "Beden", note: "Alışkanlık kullandıkça artar, uzak durdukça yavaş yavaş azalır. Kriz moralini, gücünü, ağır olanlarda sağlığını yer.", lines: habits, actions: [{ id: "go:huy", label: "Alışkanlıkların" }] }] : []),
        { title: items.some((k) => STUFF[k]?.verb) || has(p, "kitap") ? "Kullan" : "", actions: [...items.filter((k) => STUFF[k]?.verb).map((k) => ({ id: `use:${k}`, label: `${STUFF[k].label.split(" (")[0]}: ${STUFF[k].verb!.toLocaleLowerCase("tr")}` })), ...(has(p, "kitap") ? [{ id: "oku", label: "Kitap oku", off: p.rpg.readDay === dayOf(m) ? "bugün okudun" : undefined }] : [])] },
        ...(p.un?.sir.length ? [{ title: "Aklındakiler", note: `${p.un.sir.length} şey biliyorsun ki kimse sana söylemedi.`, actions: [{ id: "go:sir", label: "Bildiklerin" }] }] : []),
        ...(items.length ? [{ title: "Bırak", note: `Çantan Beden'e göre taşır; şu an ${loadText(p)}. Bıraktığın şey geri gelmez. Üstünde kaçak bir şey yoksa aramada da bir şey çıkmaz.`, actions: items.map((k) => ({ id: `at:${k}`, label: `${name(k)} · ${(Math.round(weightOf(k) * p.inv[k] * 10) / 10).toLocaleString("tr-TR")} kg` })) }] : []),
      ],
    };
  }
  if (svc === "tekel")
    return {
      title: "Tekel Bayii", sub: "Sahaf Pasajı, zemin kat. Her gün 06:00–22:00; gece içki satılmaz.", lines: pocket(w),
      closed: tekelOpen(m) ? undefined : "Kapalı",
      groups: tekelOpen(m) ? [{ title: "Raf", actions: ["bira", "sarap", "raki", "sigara"].map(buyRow) }] : [],
    };
  if (svc === "eczane")
    return {
      title: "Derman Eczanesi", sub: "Pazartesiden cumartesiye 09:00–19:00.", lines: [...pocket(w), ["Sağlık", `${Math.round(p.stats.saglik)}/100`]],
      closed: pharmacyOpen(m) ? undefined : "Kapalı",
      groups: pharmacyOpen(m) ? [{ title: "Tezgâh", actions: [{ id: "cure", label: `Muayene ve tedavi · ${tl(drugPrice(p, CURE))}`, off: p.body.ill ? (p.bulas?.length ? "tahlil ister: Köşe Han, giriş kat" : undefined) : "şikâyetin yok" }, { id: "grip", label: `Grip ilacı · ${tl(drugPrice(p, FLU_CURE))}`, off: !hasFlu(p, m) ? "grip değilsin" : p.body.fluMed ? "ilacını aldın" : undefined }, { id: "kondom", label: `Prezervatif (3'lü) · ${tl(RUBBER)}` }, buyRow("yardim")] }] : [],
    };
  if (svc === "av") {
    const state = p.law.ruhsat === 2 ? "var" : p.law.ruhsat === 1 ? `dosyada · ${dateText(p.law.ruhsatAt)}` : "yok";
    return {
      title: "Avcı Kemal · Av Bayii", sub: "Sahaf Pasajı, birinci kat. Ruhsat evrakını da takip eder.", lines: [...pocket(w), ["Bulundurma ruhsatı", state], ["Sabıka", String(p.law.sabika)]],
      closed: shopOpen(m) ? undefined : "Kapalı",
      groups: shopOpen(m)
        ? [{ title: "Ruhsat ve satış", note: `Bulundurma ruhsatı: 21 yaş, temiz sabıka, sağlık raporu ve ${tl(LICENCE_FEE)} harç. Dairelerde tanıdığı olan daha kısa bekler.`, actions: [{ id: "ruhsat", label: "Ruhsat dosyası ver", off: p.law.ruhsat ? "dosyan var" : undefined }, { id: "buy:ruhsatli", label: `${STUFF.ruhsatli.label} · ${tl(STUFF.ruhsatli.price)}`, off: p.law.ruhsat === 2 ? undefined : "ruhsat gerekli" }] }, ...(allHere() ? [poligonGrup(w)] : [])]
        : [],
    };
  }
  if (svc === "ganyan") {
    const tod = todOf(m),
      card = racesOf(dayOf(m)),
      next = card.map((r, i) => [r, i] as const).filter(([r]) => r.time > tod).slice(0, 2);
    const groups: Group[] = next.map(([r, i]) => ({
      title: `${i + 1}. koşu · ${clockText(r.time)}`,
      lines: r.horses.map((h): [string, string] => [h.name, `ganyan ${num(h.odds)}`]),
      actions: r.horses.map((h, k) => ({ id: `at:${i}:${k}`, label: `${h.name} ${num(h.odds)}`, amount: "TL" })),
    }));
    const tickets: [string, string][] = p.bets.filter((b) => b.day === dayOf(m)).map((b) => [`${b.race + 1}. koşu · ${card[b.race].horses[b.horse].name}`, tl(b.stake)]);
    return {
      title: "Ganyan Bayii", sub: `Sahaf Pasajı, zemin kat. Günde ${RACE_TIMES.length} koşu; gişe koşu saatinde kapanır. Oynanan her liranın 28 kuruşu kesilir.`,
      lines: [...pocket(w), ...tickets], closed: barred(w) ? LISTED : toteOpen(m) ? (next.length ? undefined : "Bugünün koşuları bitti") : "Kapalı",
      groups: toteOpen(m) && !barred(w) ? groups : [],
    };
  }
  if (svc === "pasaj")
    return {
      title: "Sahaf Pasajı", sub: "Çarşı Sokağı No: 12.", lines: [],
      groups: [
        { title: "Zemin kat", actions: [{ id: "go:sahaf", label: "Sahaf Nurettin · kitap, sırt çantası" }, { id: "go:kuyumcu", label: "Sarraf Agop · kuyumcu & döviz bürosu" }, { id: "go:ganyan", label: "Ganyan Bayii · at yarışı" }, { id: "go:tekel", label: "Tekel Bayii · içki, sigara" }, { id: "go:rehin", label: "Emanetçi Münir · merdiven altı" }, { id: "go:saatci", label: "Saatçi Nubar · kol saati, kayış" }] },
        { title: "Birinci kat", actions: [{ id: "go:banka", label: "Daramcık Bankası · Çarşı Şubesi" }, { id: "go:av", label: "Avcı Kemal · av bayii, ruhsat işleri" }, { id: "go:avukat", label: "Av. Selim Bey · hukuk bürosu" }, { id: "go:emlak", label: "Emlakçı Nevzat · kiralık, satılık" }, { id: "go:ticaret", label: "Mali Müşavir Saadet Hanım · iş kurma" }] },
        { title: "İkinci kat", actions: [{ id: "go:armagan", label: "Elden Hediyelik · birine bir şey" }, { id: "go:dovme", label: "Mürekkep · dövme" }] },
      ],
    };
  // the unmarked door
  const shut = !backDoorOpen(m);
  if (svc === "keten")
    return {
      title: "Keten Sokak · arka kapı", sub: "Tabelası yok. Gece dokuzdan sabaha karşı dörde kadar, bilen çalar.", lines: [], closed: shut ? "Kapı kapalı, ışık yok" : undefined,
      groups: shut
        ? []
        : [
            { title: "Kıraathanenin arka odası", actions: [{ id: "go:kumar", label: "Masalar · rulet, blackjack, poker" }] },
            { title: "Sokağın karanlık ucu", actions: [{ id: "go:torbaci", label: "Torbacı", off: dealerIn(m) ? undefined : "bu gece yok" }, { id: "go:silah", label: "Tezgâh altı · silah" }, { id: "go:tefeci", label: "Faizci Sabri · borç" }] },
            { title: "Gece", actions: [{ id: "go:gece", label: "Hayat kadınları · üç ayrı adres" }] },
          ],
    };
  if (svc === "torbaci")
    return {
      title: "Torbacı", sub: "Gözü hep sokağın başında. Bekçi yakındaysa iş tehlikeli.", lines: pocket(w), closed: dealerIn(m) ? undefined : "Bu gece ortada yok",
      groups: dealerIn(m) ? [{ title: "Mal", note: "Yakalanırsan üstündekine el konur. İlk seferde nezaret ve bir yıl denetimli serbestlik, tekrarında içerisi.", actions: onOffer(m).map(buyRow) }] : [],
    };
  if (svc === "silah")
    return {
      title: "Tezgâh altı", sub: "Soru sorulmaz, fiş kesilmez.", lines: [...pocket(w), ["Üstünde", armed(p) >= 3 ? "tabanca" : armed(p) ? "sustalı" : "silah yok"]], closed: shut ? "Kapalı" : undefined,
      groups: shut ? [] : [{ title: "Satılık", note: "Kaçak tabancayla aramaya takılırsan beş gün içerisi ve sabıka.", actions: ["bicak", "levye", "tabanca", "celik"].map(buyRow) }],
    };
  if (svc === "gece")
    return {
      title: "Gece", sub: "Üç adres, üç fiyat. Yer ucuzladıkça başına iş gelme ihtimali artar.", lines: pocket(w), closed: shut ? "Bu saatte kimse yok" : undefined,
      groups: shut ? [] : Object.keys(NIGHTS).map((k) => ({ title: `${NIGHTS[k].label} · ${tl(NIGHTS[k].price)}`, note: NIGHTS[k].text, actions: [{ id: `gece:${k}`, label: k === "daire" ? "Amhane'ye git" : "Git" }] })),
    };
  // the back room
  if (barred(w)) return { title: "Arka oda", sub: "Duman, yeşil çuha, kısık sesler.", lines: pocket(w), closed: LISTED, groups: [] };
  const g = p.bj,
    k = p.poker;
  return {
    title: "Arka oda", sub: "Duman, yeşil çuha, kısık sesler. Kasa her zaman kazanır; baskın da her zaman mümkün.",
    lines: [...pocket(w), ["Bugüne dek kumarda", tl(p.done.gambleNet ?? 0)]], closed: shut ? "Kapalı" : undefined,
    groups: shut
      ? []
      : [
          { title: "Rulet", note: "Tek sıfırlı çark. Renk, tek-çift bire bir; düzine bire iki; tek sayı bire otuz beş öder.", actions: Object.keys(ROULETTE).map((b) => ({ id: `rulet:${b}`, label: ROULETTE[b][0], amount: "TL" })) },
          {
            title: "Blackjack", note: "Krupiye 17'de durur; blackjack bire bir buçuk öder.",
            lines: g ? [["Senin elin", cardsText(g.me)], ["Krupiyenin açık kartı", cardsText([g.dealer[0]])], ["Bahis", tl(g.stake)]] : [],
            actions: g ? [{ id: "bj:hit", label: "Kart çek" }, { id: "bj:stand", label: "Dur" }, { id: "bj:double", label: "İkiye katla", off: g.me.length === 2 ? undefined : "yalnız ilk iki kartta" }] : [{ id: "bj:deal", label: "Bahsi koy, dağıt", amount: "TL" }],
          },
          {
            title: "Poker · beşli kapalı", note: "Dört kişilik masa. Giriş parasını koy, beş kâğıdını al, istediğini bir kez değiştir; en iyi el potu alır. Kasa pottan yüzde beş keser.",
            lines: k ? [["Elin", `${k.hand.map(cardName).join(" ")} · ${handName(k.hand)}`], ["Giriş", tl(k.ante)]] : [],
            actions: k ? [...k.hand.map((c, i) => ({ id: `poker:toggle:${i}`, label: `${k.drop[i] ? "✕ " : ""}${cardName(c)}` })), { id: "poker:draw", label: "Değiştir ve aç" }] : [{ id: "poker:deal", label: "Masaya otur", amount: "TL" }],
          },
        ],
  };
}
