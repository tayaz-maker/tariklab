// Work of one's own at one's own table: neighbours ask, a day is agreed, the hours are put in at home, and what is handed
// over comes back or does not. And whoever comes to the door: the courier with the dinner, the woman who cleans, the man
// with the spanner, all of whom live here and have eyes.
import { uzaktasin } from "../yer.ts";
import type { Npc, Order, Player, World } from "../../core/types.ts";
import { DAY, clockText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { whenWord } from "../time/agenda.ts";
import { r2, tl } from "../../core/money.ts";
import { hash, hashStr, pick2, rint2, rnd2 } from "../../core/rng.ts";
import { DISHES, craftOf, type Craft } from "../../world/work/orders.ts";
import { FURN, atHome, sumOf } from "../family/house.ts";
import { bump, inch } from "../stats.ts";
import { train } from "../rpg.ts";
import { carriesIllegal, hold } from "../body/vice.ts";
import { rumour } from "../people/gossip.ts";
import { isRaining } from "../people/npc.ts";
import { chanceOf } from "../people/story.ts";
import { watch } from "../time/routine.ts";
import { hasNumber, planOn, text } from "../phone.ts";
import type { View, WayOut } from "./career.ts";
import { spend } from "../money/purse.ts";
import { lineAt, powerOn } from "../money/bills.ts";

const npcOf = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id);
const like = (w: World, id: string, v: number): void => {
  const n = npcOf(w, id);
  if (n) n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v));
};
export { emptyFree } from "../bare.ts";
export const hasTool = (p: Player, c: Craft): boolean => p.house.items.some((i) => i.k === c.tool);
const papers = (p: Player, c: Craft): boolean => c.docs.some((d) => p.school.docs.includes(d) || (d === "lisans" && p.school.level >= 3) || (d === "lise" && p.school.level >= 1));
/** What an hour of it brings today: the craft, the name one has made, and the paper on the wall. */
export const hourly = (p: Player, c: Craft): number => c.hour * (0.8 + p.free.ad / 230) * (papers(p, c) ? 1.18 : 1);
const MOST = 3;

/** Hang the sign out, or take it in. */
export function openCraft(w: World, id: string): string {
  const p = w.player,
    c = craftOf(id),
    i = p.free.on.indexOf(id);
  if (i >= 0) {
    p.free.on.splice(i, 1);
    return `${c.name}: artık sormuyorlar.`;
  }
  if (!hasTool(p, c)) return `Evinde ${FURN[c.tool].name.toLocaleLowerCase("tr")} yok. Tepe Mobilya'da var; kurunca açarsın.`;
  if (id === "ders" && p.rpg.attr.zihin < 4) return "Ders vermek için Zihin 4 ister. Şimdilik ders al.";
  p.free.on.push(id);
  return `${c.name}: mahalleye duyuldu. ${c.text}`;
}
/** Somebody asks. The first time in a week that a craft is known, they come sooner. */
function ask(w: World, c: Craft, m: number): void {
  const p = w.player,
    f = p.free,
    list = w.npcs.filter((n) => hasNumber(w, n.id) && (n.rel.player ?? 0) > -10 && !f.list.some((o) => o.who === n.id)),
    n = list.length ? pick2(w, list) : null;
  if (!n) return;
  let i = Math.floor(rnd2(w) * c.asks.length);
  if (i === f.f[`son:${c.id}`]) i = (i + 1) % c.asks.length;
  f.f[`son:${c.id}`] = i;
  const [what, hours] = c.asks[i],
    pay = Math.round((hourly(p, c) * hours * (0.92 + rnd2(w) * 0.24)) / 5) * 5,
    due = (dayOf(m) + 2 + Math.ceil(hours / 2.2)) * DAY + hm(20),
    o: Order = { id: f.next++, craft: c.id, who: n.id, what: i, pay, need: hours * 60, done: 0, due, st: 0, polish: 0, back: 0 };
  f.list.push(o);
  text(w, n.id, `${what} Alır mısın? ${tl(pay)} düşündüm, ${whenWord(w, due)} lazım.`, {
    kind: "siparis", ref: String(o.id), opts: [{ id: "al", label: "Alırım" }, { id: "az", label: "Biraz az o" }, { id: "yok", label: "Şu an olmaz" }], until: m + 20 * 60,
  });
}
/** The answer to that. */
export function answerOrder(w: World, ref: string, how: string): string {
  const p = w.player,
    f = p.free,
    o = f.list.find((q) => String(q.id) === ref);
  if (!o || o.st) return "O iş çoktan gitti.";
  const c = craftOf(o.craft),
    drop = (): void => void f.list.splice(f.list.indexOf(o), 1);
  if (how === "yok") {
    drop();
    return `${npcOf(w, o.who)?.title ?? "Komşun"} başkasına soracak. Başkası yok ama soracak.`;
  }
  if (f.list.filter((q) => q.st === 1).length >= MOST) {
    drop();
    return "Elinde üç iş var. Dördüncüye söz vermek, üçüne birden geç kalmaktır.";
  }
  let said = "";
  if (how === "az") {
    if (rnd2(w) < chanceOf(p, { attr: "karizma", diff: 4 })) {
      o.pay = Math.round((o.pay * 1.16) / 5) * 5;
      said = "Biraz düşündü, sonra \"Peki\" dedi. ";
    } else if (rnd2(w) < 0.5) {
      drop();
      like(w, o.who, -2);
      return "\"O paraya yenisini alırım\" dedi. Almadı da, sana da vermedi.";
    } else said = "\"Bundan fazlası yok\" dedi. Yok gibiydi. ";
    train(w, "karizma", 3);
  }
  o.st = 1;
  o.took = minuteOf(w);
  return `${said}${c.name} işini aldın: ${tl(o.pay)}, ${o.need / 60} saatlik iş, ${whenWord(w, o.due)} teslim.`;
}
export const orderText = (w: World, o: Order): string => `${npcOf(w, o.who)?.title ?? "Bir komşu"}: ${craftOf(o.craft).asks[o.what][0]}`;
/** The one to sit down to: whichever is due first and not finished. */
export const nextOrder = (w: World, tool = ""): Order | undefined => w.player.free.list.filter((o) => o.st === 1 && o.done < o.need && (!tool || craftOf(o.craft).tool === tool)).sort((a, b) => a.due - b.due)[0];
export const speedOf = (p: Player, c: Craft): number => (0.72 + p.rpg.attr[c.attr] * 0.06) * (p.energy < 25 ? 0.7 : 1);
/** Sit down to it for an hour. */
export function sitDown(w: World, id: number): string {
  const p = w.player,
    o = p.free.list.find((q) => q.id === id && q.st === 1);
  if (!o) return "Öyle bir iş yok.";
  const c = craftOf(o.craft);
  if (!atHome(w)) return "Bu iş evde yapılır; masan orada.";
  if (!hasTool(p, c)) return `${FURN[c.tool].name} nerede? Kutudaysa çıkar, sattıysan geri al.`;
  if (c.tool === "bilgisayar" && !lineAt(w)) return "İnternet yok. Dosya hazır, gidecek yolu yok; Bankam'da Faturalar'dan bağlatırsın.";
  if (["bilgisayar", "dikis"].includes(c.tool) && !powerOn(p)) return "Elektrik yok. Makine karanlıkta senden daha rahat.";
  if (p.energy < 14) return "Gözün satırı iki görüyor. Biri doğrudur ama hangisi?";
  if (p.hunger > 88) return "Karnın konuşuyor, sen onu dinliyorsun. Önce ye.";
  p.free.f.is = o.id;
  hold(w, "evis", 60);
  return "";
}
/** An hour at the table is over. */
export function satDown(w: World): string {
  const p = w.player,
    o = p.free.list.find((q) => q.id === p.free.f.is && q.st === 1);
  p.free.f.is = 0;
  if (!o) return "";
  const c = craftOf(o.craft),
    was = o.done >= o.need;
  if (was) o.polish = Math.min(2, o.polish + 1);
  else o.done = Math.min(o.need, Math.round(o.done + 60 * speedOf(p, c) * (c.tool === "bilgisayar" && lineAt(w) < 2 ? 0.8 : 1)));
  p.energy = Math.max(3, p.energy - 7);
  train(w, c.attr, 4);
  if (was) return "Üstünden bir daha geçtin. İki yeri düzelttin, birini geri bozdun.";
  return o.done >= o.need ? `Bitti. ${npcOf(w, o.who)?.title ?? "Sahibi"} bekliyor; teslim et ya da üstünden bir daha geç.` : `Bir saat: yüzde ${Math.round((o.done / o.need) * 100)}. Sandalye seni tanımaya başladı.`;
}
/** How likely it is to be liked as it is. */
export const pleases = (w: World, o: Order): number => {
  const p = w.player,
    c = craftOf(o.craft);
  return Math.max(0.1, Math.min(0.97, 0.58 + (p.rpg.attr[c.attr] - 4) * 0.07 + (papers(p, c) ? 0.1 : 0) + o.polish * 0.13 + (o.back ? 0.2 : 0) - (minuteOf(w) > o.due ? 0.12 : 0)));
};
export function handIn(w: World, id: number): string {
  const p = w.player,
    f = p.free,
    m = minuteOf(w),
    o = f.list.find((q) => q.id === id && q.st === 1);
  if (!o) return "Öyle bir iş yok.";
  if (o.done < o.need) return "Daha bitmedi. Yarısını teslim eden, yarısının parasını konuşur.";
  const c = craftOf(o.craft),
    n = npcOf(w, o.who),
    late = Math.max(0, Math.ceil((m - o.due) / DAY)),
    die = rnd2(w),
    odds = pleases(w, o);
  const paid = (sum: number): number => {
    const got = r2(Math.round(sum));
    p.fin.bank = r2(p.fin.bank + got);
    watch.purse?.("evden iş", got);
    p.done.siparis = (p.done.siparis ?? 0) + 1;
    return got;
  };
  if (die < odds) {
    const got = paid(o.pay * (1 - Math.min(0.4, late * 0.1)) * (die < odds * 0.22 ? 1.12 : 1));
    f.list.splice(f.list.indexOf(o), 1);
    f.ad = Math.min(100, f.ad + 4 - Math.min(3, late));
    like(w, o.who, late ? 1 : 4);
    inch(p, "itibar", 0.4, 70);
    bump(p, "moral", 3);
    train(w, c.attr, 5);
    return `${pick2(w, c.good)} ${tl(got)} hesabında${late ? `; ${late} gün geciktin, biraz kesmiş` : ""}.`;
  }
  if (!o.back) {
    o.back = 1;
    o.need = Math.round((o.need * 1.3) / 5) * 5;
    o.due = Math.max(o.due, m + 2 * DAY);
    bump(p, "moral", -3);
    return `Geri geldi. ${pick2(w, c.bad)} ${n?.title ?? "Sahibi"} ${whenWord(w, o.due)} kadar bekliyor.`;
  }
  const got = paid(o.pay * 0.5);
  f.list.splice(f.list.indexOf(o), 1);
  f.ad = Math.max(0, f.ad - 6);
  like(w, o.who, -3);
  return `Bu sefer aldı. ${tl(got)} verdi, yarısı. Öbür yarısını yüzünden okudun.`;
}
export function ordersMinute(w: World, m: number): void {
  const p = w.player,
    f = p.free,
    tod = todOf(m);
  if (tod % 60 === 0 && f.list.length) for (const o of [...f.list]) {
    if (!o.st && m > o.due - DAY) f.list.splice(f.list.indexOf(o), 1); // never answered
    else if (o.st === 1 && m > o.due + 4 * DAY) {
      f.list.splice(f.list.indexOf(o), 1);
      f.ad = Math.max(0, f.ad - 9);
      like(w, o.who, -7);
      if (p.held !== "asker") text(w, o.who, "Beklemekten vazgeçtim. Kendim yaptım, olmadı, ama kendim yaptım.", { kind: "bilgi" });
    }
  }
  if (tod !== hm(10) + (hash(w.seed, dayOf(m), 431) * 8 * 60 | 0) || !f.on.length || p.held === "asker" || p.held === "cezaevi" || p.held === "memleket" || p.held === "uzak" || !planOn(w)) return;
  if (f.list.length >= MOST + 1) return;
  for (const id of f.on) {
    const c = craftOf(id);
    if (!hasTool(p, c) || rnd2(w) >= 0.13 + f.ad / 420) continue;
    ask(w, c, m);
    break;
  }
}

// ---- at the door -------------------------------------------------------------------------------------------------------------------------
export const CLEANING = 90;
/** How the flat looks to somebody who has not been in it since yesterday: 0 spotless, 100 a cave. */
export const dirtOf = (p: Player): number => p.house.dirt ?? 0;
export const dirtWord = (v: number): string => (v < 18 ? "pırıl pırıl" : v < 42 ? "olağan" : v < 68 ? "dağınık" : "savaş alanı");
export function orderFood(w: World, id: string): string {
  const p = w.player,
    h = p.house,
    m = minuteOf(w),
    d = DISHES.find((q) => q[0] === id);
  if (!d) return "Menüde yok.";
  if (uzaktasin(w)) return "Kurye Barış Daramcık'tan çıkmıyor; orası ona şehir dışı.";
  if (h.call) return h.call.k === "yemek" ? "Bir sipariş yolda. İkincisi birincisini kıskanır." : "Bugün eve biri geliyor; önce o gelsin.";
  if (todOf(m) < hm(10, 30) || todOf(m) > hm(23, 15)) return "Mutfaklar kapalı. Mutfağın açık, orada sen varsın.";
  const sum = d[2] + 2;
  const own = spend(p, sum, "yemek");
  if (own === null) return `${d[1]} kapıya ${tl(sum)}.`;
  watch.purse?.("yemek", -own);
  h.call = { k: "yemek", what: id, who: "baris", at: m + rint2(w, 22, 42) + (isRaining(w, m) ? 14 : 0) };
  return `${d[1]}, ${d[4]}'${/[ıaou][^ıiaeouöü]*$/i.test(d[4]) ? "dan" : "den"}: kapıya ${tl(sum)}. Kurye Barış ${clockText(h.call.at)} gibi kapıda.`;
}
export function callCleaner(w: World): string {
  const p = w.player,
    h = p.house,
    m = minuteOf(w);
  if (h.call) return "Bugün eve biri geliyor; önce o gelsin.";
  if (dirtOf(p) < 15) return "\"Ben tozu olan eve giderim,\" dedi Şükran Hanım.";
  if (spend(p, CLEANING) === null) return `Şükran Hanım ${tl(CLEANING)} alır.`;
  watch.purse?.("temizlik", -CLEANING);
  h.call = { k: "temizlik", what: "", who: "sukran", at: (dayOf(m) + (todOf(m) < hm(9) ? 0 : 1)) * DAY + hm(10) };
  return `Şükran Hanım ${whenWord(w, h.call.at)} geliyor, ${tl(CLEANING)}. Evde olmasan da olur; anahtarın yerini zaten biliyormuş.`;
}
/** With one's own hands. */
export function cleanUp(w: World): string {
  const p = w.player;
  if (!atHome(w)) return "Temizlik uzaktan olmuyor.";
  if (dirtOf(p) < 10) return "Temiz. Bir daha silersen boyası çıkar.";
  if (p.energy < 16) return "Bezle uyuyakalırsın.";
  hold(w, "temizlik", 45);
  p.energy = Math.max(5, p.energy - 11);
  p.house.dirt = Math.max(0, dirtOf(p) - 72);
  bump(p, "moral", 2.5);
  return "";
}
/** Whoever has been inside has seen it, and will be asked on the stairs. */
export function lookRound(w: World, who: string): void {
  const p = w.player,
    n = npcOf(w, who);
  if (!n) return;
  const seen = (p.house.eyes ??= {}),
    day = dayOf(minuteOf(w));
  if (day - (seen[who] ?? -99) < 6) return;
  seen[who] = day;
  const taste = sumOf(p, "zevk"),
    dirt = dirtOf(p);
  if (carriesIllegal(p) && rnd2(w) < 0.2) rumour(w, "suc", "sen", `${n.title} ${p.name} için bir şey diyecekmiş, dememiş. Masanın üstünde görmüş.`, -5, [who]);
  else if (dirt > 62) {
    rumour(w, "ev", "sen", `${n.title} anlattı: ${p.name}, halısının rengini kendisi de unutmuş.`, -2, [who]);
    bump(p, "itibar", -0.6);
  } else if (taste >= 12) {
    rumour(w, "ev", "sen", `${n.title} görmüş: ${p.name}, evi dergiden çıkmış gibi yapmış.`, 2, [who]);
    bump(p, "itibar", 0.6);
  }
}
/** What is left in the hand of whoever has climbed the stairs. */
const TIP = 3;
const DOOR: Record<string, { text: string[]; ways: [string, [("karizma" | "maske" | "irade"), number] | null, string, string?][] }> = {
  yemek: {
    text: ["Kapı çaldı. {n} elinde poşet, öbür elinde kask, ağzında cümle: \"Sıcakken ye. Dört kat koştum.\" Dört kat yok.", "{n} kapıda. Poşet dumanlı, kask yağmurlu, gülüş hazır.", "Zil. {n}: \"Abi sen miydin? Ben de bu sokakta kim aç diyordum.\""],
    ways: [["Al, {tl} bahşiş bırak", null, "\"Sağ ol abi\" dedi. Aşağı inerken ıslık çalıyordu; yukarı çıkarken çalmıyordu."], ["Al, teşekkür et", null, "\"Afiyet olsun.\" Merdivenleri ikişer indi."], ["\"Gel iki dakika soluklan\"", null, "Bir çay içti, etrafa baktı, iki kere \"güzel evmiş\" dedi. İkincisi daha uzundu."]],
  },
};
export function doorView(w: World): View | null {
  const p = w.player,
    at = p.career.at,
    q = DOOR[at?.what ?? ""],
    n = at ? npcOf(w, at.id) : undefined;
  if (!at || !q || !n) return null;
  return {
    k: "kapi", title: "Kapı", who: { name: n.title, look: n.look }, text: q.text[hashStr(`${dayOf(at.m)}${at.id}`) % q.text.length].replaceAll("{n}", n.title),
    ways: q.ways.map((x, i): WayOut => ({ id: String(i), label: x[0].replace("{tl}", tl(TIP)), ...(x[1] ? { check: x[1], chance: chanceOf(p, { attr: x[1][0], diff: x[1][1] }) } : {}) })),
  };
}
export function doorAct(w: World, id: string): string {
  const p = w.player,
    at = p.career.at!,
    q = DOOR[at.what!],
    d = DISHES.find((x) => x[0] === p.house.meal);
  p.career.at = null;
  if (id === "0") {
    const tip = Math.min(TIP, p.money);
    p.money = r2(p.money - tip);
    watch.purse?.("yemek", -tip);
    like(w, at.id, 3);
  } else if (id === "2") {
    like(w, at.id, 4);
    lookRound(w, at.id);
  }
  if (d) eat(w, d[3]);
  p.house.meal = undefined;
  return `${q.ways[Number(id)][2]} ${d ? `${d[1]}: sıcak, senin, tam zamanında.` : ""}`;
}
function eat(w: World, food: number): void {
  const p = w.player;
  p.hunger = Math.max(0, p.hunger - food);
  p.house.dirt = Math.min(100, dirtOf(p) + 3);
  bump(p, "moral", 2);
  p.done.ate = (p.done.ate ?? 0) + 1;
}
export function doorMinute(w: World, m: number): void {
  const p = w.player,
    h = p.house,
    q = h.call,
    home = atHome(w);
  if (todOf(m) === hm(4)) h.dirt = Math.min(100, dirtOf(p) + (home || p.sleepUntil ? 2.6 : 1.2));
  if (h.bag && home && !p.held && !p.sleepUntil) {
    // what was hung on the door handle is still there, or it is not
    const old = m - h.bag.m,
      d = DISHES.find((x) => x[0] === h.bag!.what)!;
    h.bag = null;
    if (old < 200) {
      eat(w, d[3] * 0.8);
      w.toast = { text: `Poşet kapı kolundaydı: ${d[1].toLocaleLowerCase("tr")}. Soğumuş ama sadık.`, tick: w.tick };
    } else w.toast = { text: "Kapı kolunda poşet duruyor, içindekiler durmuyor. Paspasın üstünde doymuş bir kedi var.", tick: w.tick };
  }
  if (!q || m < q.at) return;
  if (q.k === "yemek") {
    if (home && !p.held && !p.sleepUntil && !w.convo && !w.fight && !p.career.at) {
      h.call = null;
      h.meal = q.what;
      p.career.at = { k: "kapi", id: q.who, m, what: "yemek" };
    } else if (m > q.at + 12) {
      h.call = null;
      h.bag = { m, what: q.what };
      text(w, q.who, "Kapıyı çaldım, açan olmadı. Kola astım. Kedi bana baktı, ben kediye baktım.", { kind: "bilgi" });
    }
    return;
  }
  // she is there for two hours, and sees everything in them
  if (m >= q.at + 120) {
    h.call = null;
    h.dirt = 0;
    bump(p, "moral", home ? 4 : 3);
    like(w, q.who, 2);
    lookRound(w, q.who);
    text(w, q.who, pick2(w, ["Bitti evladım. Kanepenin altından üç kaşık çıktı, üçü de tatlı kaşığı.", "Tertemiz oldu. Çorabının tekini bir yere koydum, sen bulursun.", "Camları da sildim. Dışarısı varmış."]), { kind: "bilgi", read: home });
  }
}
