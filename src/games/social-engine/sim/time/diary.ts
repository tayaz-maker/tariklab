// How the money changed, whom it went better or worse with, what the body made of it, and what the street was
// talking about meanwhile. Everything in it happened; which words are used is decided by the date.
import { LEVELS } from "../../world/work/schools.ts";
import { how } from "../work/school.ts";
import type { World } from "../../core/types.ts";
import { DAY, DAY_NAMES, dayOf, dowOf, minuteOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { level } from "../../core/prices.ts";
import { genitive } from "../../core/suffix.ts";
import { hash } from "../../core/rng.ts";
import { ATTR_LABELS } from "../rpg.ts";
import { shopName } from "../work/shop.ts";
import { bondWord } from "../people/memory.ts";
import { oranin } from "../people/yerel.ts";
import { atStop, yearSaid, type Pass } from "./pass.ts";
import type { Attr } from "../../core/types.ts";

const NUM = ["sıfır", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz", "on"];
const count = (n: number): string => NUM[n] ?? String(n);
const join = (l: string[]): string => (l.length < 3 ? l.join(" ve ") : `${l.slice(0, -1).join(", ")} ve ${l[l.length - 1]}`);
const cap = (s: string): string => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);
/** Where the money came from, as part of a sentence: "çoğu emanetten". */
const FROM: Record<string, string> = { emanet: "emanetten", paket: "paketten", vardiya: "vardiyadan", maaş: "maaştan", dükkân: "dükkândan", balık: "balıktan", pazar: "pazar tezgâhından", "kar küreme": "kar küremekten", tavla: "tavladan", misafir: "misafirden", "kira geliri": "kiracıdan", "evden iş": "evde yaptığın işten", aile: "memleketten", "ev arkadaşı": "ev arkadaşından", eş: "eşinden", takı: "takıdan", çocuk: "çocuğun için gelenden", nafaka: "nafakadan", devlet: "devletten", birikim: "birikiminden", mangır: "Mangır'dan", kart: "karttan" };
/** And where it went: "₺96'sı yemeğe". */
const TO: Record<string, string> = { yemek: "yemeğe", dükkân: "dükkâna", kira: "kiraya", kahve: "kıraathaneye", tavla: "tavlaya", spor: "halı sahaya", telefon: "telefona", kömür: "kömüre", gaz: "gaza", sağlık: "ilaca", ikram: "çay ısmarlamaya", sıcak: "sıcak bir şeylere", ev: "mülke", tadilat: "tadilata", tamir: "tamire", temizlik: "temizliğe", noter: "notere", mahkeme: "mahkemeye", depozito: "depozito iadesine", aile: "memlekete", eş: "ikinize", düğün: "düğüne", çocuk: "çocuğa", fatura: "faturalara", ceza: "cezaya", araç: "araca", plaka: "bir plakaya", kart: "karta", üyelik: "üyeliklere", birikim: "kenara", mangır: "Mangır'a", bayram: "bayrama, özel güne" };

/** "Bir gün", "üç gün", "bir hafta", "bir ay". */
export function span(from: number, to: number): string {
  const h = (to - from) / 60,
    d = Math.round(h / 24);
  return h < 20 ? "birkaç saat" : d <= 1 ? "bir gün" : d === 7 ? "bir hafta" : d === 14 ? "iki hafta" : d >= 28 && d <= 31 ? "bir ay" : d >= 355 && d <= 370 ? "bir yıl" : d >= 176 && d <= 186 ? "altı ay" : `${count(d)} gün`;
}

/** Compare cash and the current account together. The result can be opened again or continued, so a last decision
 * is counted here without filing it a second time. Figures spanning a change of prices use today's money. */
function moneyStory(w: World, pass: Pass, m: number): string[] {
  const p = w.player,
    s = pass.start,
    { change, rent } = atStop(w, pass),
    { erime = 0, ...purse } = pass.purse,
    melted = r2(erime),
    came = r2(pass.received + Math.max(change, 0)),
    went = r2(pass.spent - Math.min(change, 0)),
    now = r2(p.money + p.fin.bank),
    net = r2(now - r2(s.money)),
    first = level() === (s.lev ?? 1) ? "Başta" : "Başta bugünkü değerle",
    result = net ? `Net ${net > 0 ? "artış" : "azalış"} ${tl(Math.abs(net))}` : "Toplam değişmedi",
    flow = `${cap(span(s.m, m))} geçti. ${first} ${tl(s.money)} vardı. ${tl(came)} geldi, ${tl(went)} çıktı. ${result}.`,
    balance = `Cep ${tl(p.money)}, banka ${tl(p.fin.bank)}, toplam ${tl(now)}.`,
    lines = flow.length + balance.length < 259 ? [`${flow} ${balance}`] : [flow, balance],
    paid = r2(rent - (purse.kira ?? 0)),
    details: string[] = [],
    pick = (k: number, list: string[]): string => list[Math.floor(hash(dayOf(m), k, w.seed & 0xffff) * list.length)];
  if (melted < 0) details.push(`Enflasyonla ${tl(-melted)} eridi.${melted <= -Math.max(150, now * 0.08) ? pick(8, [" Kimse çalmadı; yıl çaldı.", " Vadeli hesap, altın, dolar bunun için var."]) : ""}`);
  if (melted > 0) details.push(`Alım gücün ${tl(melted)} arttı.`);
  if (paid > 0) details.push(`${tl(paid)} kiraya gitti.`);
  if (p.rent.owed) details.push(`Kira borcun ${tl(p.rent.owed)}.`);
  const heads = Object.entries(purse).sort((a, b) => b[1] - a[1]),
    [income, amount] = heads[0] ?? ["", 0],
    [cost, expense] = heads.at(-1) ?? ["", 0];
  if (FROM[income] && amount > came / 2) details.push(`Paranın çoğu ${FROM[income]} geldi.`);
  if (TO[cost] && cost !== "kira" && expense < -went / 2) details.push(`En çok ${TO[cost]} harcadın.`);
  // the account is settled; the last word is the street's
  if (net <= -20) details.push(now * level() > s.money * (s.lev ?? 1) ? "Rakam büyüdü, para küçüldü." : pick(2, ["Cüzdan inceldi.", "Para gitti, tecrübe kaldı.", "Bozuklukları da saydın; sonuç değişmedi."]));
  else if (net >= 20 && now >= p.rent.owed) details.push(pick(1, ["Başladığından iyisin.", "Masadan kalkarken cebin ağırdı.", "Kenarda duruyor; biraz nefes demek."]));
  if (details.length) lines.push(details.join(" "));
  return lines;
}

/** The story of a pass so far, sentence by sentence: the first is always the money, the last what is waiting. */
export function tell(w: World, pass: Pass): string[] {
  const p = w.player,
    s = pass.start,
    m = minuteOf(w),
    out = moneyStory(w, pass, m),
    long = m - s.m,
    pick = (k: number, list: string[]): string => list[Math.floor(hash(dayOf(m), k, w.seed & 0xffff) * list.length)];
  // ---- the days
  const work = pass.days.is?.length ?? 0,
    sport = pass.days.spor?.length ?? 0,
    beden = (Object.keys(ATTR_LABELS) as Attr[]).filter((a) => p.rpg.attr[a] > (s.attr[a] ?? 0)),
    grew = `${join(beden.map((a) => ATTR_LABELS[a][0]))} ${beden.length > 1 ? "birer" : "bir"} basamak büyüdü`,
    bits: string[] = [];
  if (long >= 2 * DAY) {
    if (work) bits.push(`${count(work)} gün işe çıktın`);
    if (sport) bits.push(`${count(sport)} gün ter döktün`);
  } else if (sport && pass.days.spor.includes(dayOf(m) - 1)) bits.push("sporunu yaptın");
  if (bits.length) out.push(`${cap(bits.join(", "))}${beden.length ? `; ${grew}` : ""}.`);
  else if (beden.length) out.push(`${cap(grew)}.`);
  if (p.rpg.level > s.level) out.push(p.rpg.level - s.level > 1 ? `${count(p.rpg.level - s.level)} seviye atladın; yetenek puanların seni bekliyor.`.replace(/^./, (c) => c.toLocaleUpperCase("tr")) : "Seviye atladın; bir yetenek puanın var.");
  // ---- the shop
  const shop = p.shop,
    kept0 = shop ? shop.log.filter((q) => q.d >= dayOf(s.m)) : [];
  if (shop && kept0.length) {
    const sales = kept0.reduce((v, q) => v + q.sales, 0),
      came2 = kept0.reduce((v, q) => v + q.n, 0);
    if (pass.paper?.on) out.push(`${shopName(shop)} bütün yıl açıktı; son haftalarda günde ${Math.round(came2 / kept0.length)} müşteri, ${tl(Math.round(sales / kept0.length))} satış.`);
    else out.push(came2 ? `${shopName(shop)} ${kept0.length === 1 ? "açıktı" : `${count(kept0.length)} gün açıktı`}: ${came2} müşteri, ${tl(Math.round(sales))} satış.` : `${shopName(shop)} açıktı; kapıyı en çok rüzgâr açtı.`);
  } else if (shop && m > shop.ready && long >= 2 * DAY) out.push(`${shopName(shop)} açılmadı; kepenkte el ilanları birikti.`);
  // ---- school and service
  const more = (k: string): number => (p.done[k] ?? 0) - (s.done[k] ?? 0),
    lessons = more("ders");
  if (more("asker")) out.push("Askerliğini yaptın, döndün. Botların kapının arkasında, bir numara büyük.");
  else if (p.held === "asker") out.push(`Askerdesin; ${count(Math.max(1, Math.ceil((p.service.until - m) / DAY)))} gün kaldı.`);
  if (more("diploma")) out.push(`Okulu bitirdin; ${LEVELS[p.school.level]}sın artık, duvarda yeni bir çerçeve var.`.replace("mezunusın", "mezunusun").replace("bitirmemişsın", "bitirmemişsin"));
  else if (more("sinav")) out.push("Sınavını geçtin.");
  else if (more("kaldi")) out.push("Sınavdan kaldın; bir daha girersin.");
  if (lessons > 0 && !more("diploma")) out.push(lessons === 1 ? "Derse gittin." : `${cap(count(lessons))} derse gittin${p.school.at ? `. ${how(w)}` : "."}`.replace(/\.\.$/, "."));
  // ---- people
  const moved = w.npcs.map((n) => ({ n, by: (n.rel.player ?? 0) - (s.rel[n.id] ?? 0) })).sort((a, b) => Math.abs(b.by) - Math.abs(a.by)),
    warm = moved.find((q) => q.by >= 5),
    cold = moved.find((q) => q.by <= -5),
    kept = (p.done.kept ?? 0) - (s.done.kept ?? 0),
    missed = (p.done.missed ?? 0) - (s.done.missed ?? 0),
    met = Object.keys(p.met).length - s.met,
    calls = Math.min(p.phone.who.length, (p.done.number ?? 0) - (s.done.number ?? 0));
  if (warm) {
    const before = bondWord(s.rel[warm.n.id] ?? 0, warm.n),
      after = bondWord(warm.n.rel.player ?? 0, warm.n),
      her = warm.n.title;
    out.push(before !== after && /dost|ahbap|tanıdık/.test(after) ? pick(3, [`${her} ile artık ${after === "tanıdık" ? "tanış" : after} sayılırsınız.`, `Bir baktın, ${her} ile ${after === "tanıdık" ? "tanış" : after} olmuşsunuz.`]) : pick(4, [`En çok ${her} ile yakınlaştın.`, `${her} seni görünce gülümsüyor artık.`, `${genitive(her)} yanında zaman daha kolay geçti.`]));
  }
  if (cold) out.push(pick(5, [`${cold.n.title} ile aran soğudu.`, `${cold.n.title} sana kırgın; selamı kısaldı.`]));
  if (missed > 0) out.push(missed === 1 ? oranin(w, "Birini çay ocağında bekletip gitmedin; duyulur böyle şeyler.") : `${cap(count(missed))} sözünü tutmadın; duyulur böyle şeyler.`);
  else if (kept > 0) out.push(kept === 1 ? "Verdiğin sözü tuttun." : `Verdiğin ${count(kept)} sözün hepsini tuttun.`);
  else if (met >= 3) out.push(`${cap(count(met))} yeni yüzle tanıştın.`);
  if (calls > 0) {
    const last = genitive(w.npcs.find((n) => n.id === p.phone.who.at(-1))?.title ?? "Biri");
    out.push(calls === 1 ? `${last} numarası artık telefonunda.` : `${cap(count(calls))} numara aldın, sonuncusu ${last}; ararlar artık.`);
  }
  // ---- body and spirits
  const mood = p.stats.moral - (s.stats.moral ?? 0),
    health = p.stats.saglik - (s.stats.saglik ?? 0);
  if (health <= -10) out.push("Bedenin bu tempoyu sevmedi; sağlığın geriledi.");
  else if (mood <= -12) out.push(pick(6, ["Ama içindeki ışık biraz kısıldı; moralin düştü.", "Günler geçti geçmesine de keyfin kaçtı."]));
  else if (mood >= 12) out.push(pick(7, ["Moralin yerine geldi.", "Aynaya bakınca biraz daha az yabancı biri gördün."]));
  if (pass.paper?.on) {
    // what the year itself had to say comes before how many numbers were taken: the lesser lines make room
    const own = yearSaid(w, pass);
    out.splice(Math.max(2, 8 - own.length));
    out.push(...own);
  }
  // ---- the street
  const dull = /tuttu\.$|vapuru|Seviye \d|: [^ ]+ \d+ oldu|yağmur|kar (başladı|dindi)|pazarı (kuruldu|toplanıyor)|kedilere mama|yine ortalarda|ulaştırdı|kürüyor|Kira günü|Ayın biri/i,
    own = pass.news.filter((q) => q.text.includes(p.name) && !dull.test(q.text)),
    others = pass.news.filter((q) => !q.text.includes(p.name) && !dull.test(q.text));
  for (const f of pass.paper?.on ? [] : [own.at(-1), others.at(-1), long >= 5 * DAY ? others[Math.floor(others.length / 2)] : undefined]) {
    if (!f || out.some((q) => q.includes(f.text))) continue;
    out.push(`${long >= 2 * DAY ? `${DAY_NAMES[dowOf(f.m)]}: ` : "Mahallede: "}${f.text}`);
    if (out.length >= 7) break;
  }
  // ---- what is waiting
  const hello = p.phone.msgs.filter((q) => !q.read && q.opts && !q.mine && (q.until ?? 1e12) > m && (q.kind === "selam" || q.kind === "cuma"));
  if (hello.length) {
    const who = w.npcs.find((n) => n.id === hello[hello.length - 1].from)?.title ?? "Biri";
    out.push(hello.length === 1 ? `${who} hatırını sormuş; cevap bekliyor.` : `Telefonda ${count(hello.length)} cevapsız selam var, sonuncusu ${genitive(who)}.`);
  }
  return out.slice(0, 8);
}
