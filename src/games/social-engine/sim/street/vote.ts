// The last Sunday of March, every fifth year: the quarter votes for whoever keeps the seal. Eight weeks before, a paper hangs in the window. One stands
// oneself, stands beside somebody, or lets it go by; whoever stands promises three things, goes from door to door for eight weeks, and on the evening of
// the count hears one's own name read out so and so many times. The seal brings a wage, people at the door at eleven at night, and three promises with a
// day on each. The words are in world/street/vote.ts. It comes after the first screen (core/late.ts).
import type { Quarter, World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { priced, r2, tl } from "../../core/money.ts";
import { hash, hashStr, rint2, rnd2 } from "../../core/rng.ts";
import { AD, ADAY, HESAP, KAMPANYA, MAAS, MUHUR, SANDIK, SAYIM, SOZLER } from "../../world/street/vote.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { Face } from "../work/career.ts";
import { ageOf } from "../work/career.ts";
import type { View as Sheet } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { unQuiet } from "./fame.ts";
import { rumour } from "../people/gossip.ts";
import { say } from "../people/npc.ts";
import { text } from "../phone.ts";
import { ask, mahOf, partsOf, type At } from "./quarter.ts";
import { bump } from "../stats.ts";
import { clamp, leave, up, who } from "../people/told.ts";

export const VOTERS = 612;
type Run = NonNullable<Quarter["secim"]>;
const sozOf = (id: string): (typeof SOZLER)[number] | undefined => SOZLER.find((s) => s.id === id);
const nameOf = (w: World, id: string): string => who(w, id)?.title ?? "Biri";
/** The Sunday of this year's vote, or 0 in a year without one: it was 2019 for the first time in here, and every fifth year since. */
export function voteDay(y: number, near: number): number {
  if (y % 5 !== 4) return 0;
  let d = dayOf(near);
  // to the thirty-first of March of that year, and back to a Sunday
  while (dateOf(d * DAY).y < y || (dateOf(d * DAY).y === y && dateOf(d * DAY).mo < 4)) d++;
  while (dateOf(d * DAY).y > y || dateOf(d * DAY).mo > 3) d--;
  while (dowOf(d * DAY) !== 6) d--;
  return d;
}
/** Whoever keeps the seal now. */
export const headman = (w: World): string => (w.player.mah?.muhur ? "sen" : ADAY[Math.floor(hash(w.seed, w.player.mah?.f.muhtar ?? 0, 9701) * 0.99 * (w.player.mah?.f.muhtar ? ADAY.length : 1))]?.id ?? "necdet");
/** How strongly the player would stand: a name, a weight, who is fond of one, what is promised, eight weeks of doors. */
export function strength(w: World, s: Run): number {
  const p = w.player,
    fond = w.npcs.reduce((v, n) => v + clamp(n.rel.player ?? 0, -40, 60), 0) / w.npcs.length;
  return 8 + p.stats.itibar * 0.42 + p.stats.nufuz * 0.1 + fond * 0.55 + s.soz.reduce((v, id) => v + (sozOf(id)?.oy ?? 0), 0) * 0.35 + s.oy - p.law.sabika * 5;
}
const share = (w: World, s: Run): number => {
  const rival = ADAY.find((a) => a.id === s.rakip)!;
  return clamp(50 + (strength(w, s) - rival.guc) * 0.95, 9, 91);
};
export function standWhy(w: World): string {
  const p = w.player,
    known = w.npcs.filter((n) => (n.rel.player ?? 0) >= 8).length;
  if (ageOf(w) < 25) return "25 yaşını doldur";
  if (p.stats.itibar < 18) return `itibar 18 ister (${Math.floor(p.stats.itibar)})`;
  if (known < 12) return `on iki tanıdık ister (${known})`;
  if (p.law.trial || p.law.sabika > 1) return "dosyan kalın";
  return "";
}
export function stand(w: World): string {
  const q = mahOf(w),
    s = q.secim;
  if (!s || s.st !== 1 || standWhy(w)) return "";
  const l = [...ADAY].sort((a, b) => b.guc + hash(w.seed, hashStr(b.id), s.y) * 14 - a.guc - hash(w.seed, hashStr(a.id), s.y) * 14);
  Object.assign(s, { ben: "sen", rakip: l[0].id, st: 2, next: minuteOf(w) + 3 * DAY });
  say(w, minuteOf(w), `${w.player.name} muhtarlığa aday olmuş. ${nameOf(w, s.rakip)} "hayırlısı" demiş; hangisi için, dememiş.`);
  return `Dilekçeyi verdin. Karşında ${nameOf(w, s.rakip)} var. ${ADAY.find((a) => a.id === s.rakip)!.soyle} Şimdi üç söz: vermesi bedava, tutması değil.`;
}
export function backSomeone(w: World, id: string): string {
  const s = mahOf(w).secim;
  if (!s || s.st !== 1 || !ADAY.some((a) => a.id === id)) return "";
  const l = ADAY.filter((a) => a.id !== id).sort((a, b) => b.guc - a.guc);
  Object.assign(s, { ben: id, rakip: l[0].id, st: 2, next: minuteOf(w) + 3 * DAY });
  const n = who(w, id);
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + 14, -100, 100);
  return `${nameOf(w, id)} elini sıktı. ${ADAY.find((a) => a.id === id)!.soyle}`;
}
export function promise(w: World, id: string): string {
  const s = mahOf(w).secim;
  if (!s || s.ben !== "sen" || s.st !== 2 || !sozOf(id)) return "";
  if (s.soz.includes(id)) {
    s.soz = s.soz.filter((x) => x !== id);
    s.oy -= 3;
    return "Sözü geri aldın. Duyan duymuştu; üç oy eksildi.";
  }
  if (s.soz.length >= 3) return "Üç söz verdin. Dördüncüsü yalan olur.";
  s.soz.push(id);
  return `Söz verdin: ${sozOf(id)!.ad} (${sozOf(id)!.not}).`;
}

// ---- what comes up ----------------------------------------------------------------------------------------------------------------------------------------------
export function voteTale(w: World, at: At): Tale | undefined {
  const [k, a] = partsOf(at);
  if (k === "kampanya") return KAMPANYA.find((t) => t.id === a);
  if (k === "muhur") return MUHUR.find((t) => t.id === a);
  if (k === "hesap") return HESAP;
  if (k === "sandik") return { id: "sandik", text: SAYIM.basla.replace("Okulun ilk sınıfı. Küçük sıralarda büyük insanlar. Zarflar açılıyor; her açılışta bir ad okunuyor, tahtaya bir çizgi. Tebeşir tozu herkesin omzunda aynı.", "Okulun ilk sınıfı. Küçük sıralarda büyük insanlar, bir perde, bir mühür. Sıra sende."), ways: w.player.mah?.secim?.ben === "sen" ? SANDIK : SANDIK.slice(0, 1) };
  return { id: "sayim", text: `${SAYIM.basla} ${w.player.mah?.f.metin ? "" : ""}{sonuc}`, ways: [["Kalk, elini uzat", null, "Uzattın. Tebeşir tozu elden ele geçti.", "m1"]] };
}
export function voteFace(w: World, at: At): Face {
  const [k, a] = partsOf(at),
    s = w.player.mah?.secim,
    p = w.player,
    n = who(w, k === "sayim" ? "meltem" : k === "hesap" ? "sedat" : k === "muhur" ? (a === "belediye" ? "" : "gulay") : a === "tartisma" || a === "son" ? (s?.rakip ?? "") : a === "dedikodu" ? "muzeyyen" : "");
  if (n) return { name: n.title, look: n.look };
  if (k === "sandik" || k === "kampanya") return { name: p.name, look: p.look };
  const r = (j: number, z: number): number => Math.floor(hash(w.seed, hashStr(k + a), j) * z);
  return { name: "Biri", look: { skin: r(1, 4), hair: r(2, 6), style: [0, 5, 1, 2][r(3, 4)], top: r(4, 13), bottom: r(5, 3), build: r(6, 2), extra: 0 } };
}
export function voteFill(w: World, at: At, t: string): string {
  const q = w.player.mah,
    s = q?.secim;
  return priced(t).replaceAll("{sonuc}", s ? result(w, s) : "").replaceAll("{rakip}", nameOf(w, s?.rakip ?? "necdet")).replaceAll("{sen}", w.player.name).replaceAll("{tutan}", ["sıfır", "bir", "iki", "üç"][q?.muhur?.soz.filter((x) => x.st === 1).length ?? 0]);
}
function result(w: World, s: Run): string {
  const won = s.kazanan === "sen",
    votes = Math.round((VOTERS * s.oy) / 100);
  return (s.ben === "sen" ? (won ? SAYIM.kazandi : SAYIM.kaybetti).replace("{oy}", String(votes)) : s.ben ? (s.kazanan === s.ben ? SAYIM.destek : SAYIM.destekyok).replaceAll("{rakip}", nameOf(w, s.ben)) : SAYIM.izledi.replaceAll("{rakip}", nameOf(w, s.kazanan ?? "necdet")));
}
export function voteAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    q = mahOf(w),
    t = voteTale(w, at),
    x = t?.ways[way],
    [k] = partsOf(at),
    s = q.secim;
  if (!t || !x) return "";
  const said = voteFill(w, at, ok ? x[2] : (x[4] ?? x[2]));
  p.career.at = null;
  const out = leave(w, (ok ? x[3] : x[5]) ?? "", undefined, (word) => {
    if (word === "borclu") q.f.muteahhit = dayOf(minuteOf(w));
    const n = who(w, word);
    if (n) n.rel.player = clamp((n.rel.player ?? 0) + 8, -100, 100);
  }, (letter, v) => {
    if (letter !== "o") return;
    if (k === "kampanya" && s) s.oy += s.ben === "sen" ? v * 0.5 : v * 0.3;
    else if (q.muhur) q.muhur.oy = clamp(q.muhur.oy + v, 0, 100);
  });
  if (k === "sayim" && s?.kazanan === "sen") {
    const d = dayOf(minuteOf(w));
    q.muhur = { m: minuteOf(w), until: voteDay(s.y + 5, minuteOf(w) + 4.8 * 365 * DAY) * DAY, oy: 50, soz: s.soz.map((id) => ({ id, due: d + sozOf(id)!.gun, emek: sozOf(id)!.emek, st: 0 })), next: minuteOf(w) + 5 * DAY, had: [] };
    bump(p, "itibar", 9);
    bump(p, "nufuz", 14);
    bump(p, "taninirlik", 6);
    p.done.muhtar = (p.done.muhtar ?? 0) + 1;
  }
  return [said, out].filter(Boolean).join(" ");
}

// ---- the calendar -----------------------------------------------------------------------------------------------------------------------------------------------------
function count(w: World, q: Quarter, s: Run): void {
  const p = w.player;
  if (s.ben === "sen") {
    s.oy = clamp(share(w, s) + (rnd2(w) - 0.5) * 7, 6, 94);
    s.kazanan = s.oy > 50 ? "sen" : s.rakip;
    if (s.kazanan !== "sen") bump(p, "itibar", 1);
  } else {
    const l = ADAY.map((a) => ({ id: a.id, v: a.guc + hash(w.seed, hashStr(a.id), s.y + 3) * 22 + (s.ben === a.id ? 5 + s.oy + p.stats.itibar * 0.16 : 0) })).sort((a, b) => b.v - a.v);
    s.kazanan = l[0].id;
    if (s.ben && s.kazanan === s.ben) bump(p, "nufuz", 4);
  }
  q.f.muhtar = s.kazanan === "sen" ? 0 : ADAY.findIndex((a) => a.id === s.kazanan) + 1;
  s.st = 3;
  if (s.kazanan !== "sen") q.muhur = null;
  rumour(w, "secim", s.kazanan === "sen" ? "sen" : s.kazanan!, s.kazanan === "sen" ? `${p.name} muhtar olmuş. Kapısı ne zaman açık, onu soruyorlar.` : `Muhtar ${nameOf(w, s.kazanan!)} olmuş. Çukur gene yerinde.`, s.kazanan === "sen" ? 6 : 3, ["ismet", "sukran", "muzeyyen"]);
}
export function voteMinute(w: World, m: number): void {
  const tod = todOf(m);
  if (tod % 60 && tod !== hm(19, 25)) return;
  const p = w.player,
    { y, mo, d: dd } = dateOf(m);
  let q = p.mah;
  // the paper in the window, on the first of February
  if (y % 5 === 4 && mo === 2 && dd === 1 && tod === hm(9) && q?.secim?.y !== y) {
    q = mahOf(w);
    q.secim = { y, st: 1, ben: "", soz: [], oy: 0, rakip: "necdet", had: [], next: 0 };
    text(w, "necdet", `${AD.ilan.replace("31 Mart", dateText(voteDay(y, m) * DAY, false))}`, { kind: "bilgi" });
  }
  if (!q) return;
  const s = q.secim;
  if (s && s.st < 3) {
    const day = voteDay(s.y, m);
    if (s.st === 2 && s.ben && tod === hm(19) && (m >= s.next || dayOf(m) === day - 1) && dayOf(m) < day && unQuiet(w)) {
      const l = KAMPANYA.filter((t) => !s.had.includes(t.id) && (t.id !== "son" || dayOf(m) === day - 1) && (s.ben === "sen" || !["afis", "teklif", "dedikodu"].includes(t.id))),
        t = l.find((x) => x.id === "son") ?? l[Math.floor(rnd2(w) * l.length)];
      s.next = m + rint2(w, 6, 8) * DAY;
      if (t) {
        s.had.push(t.id);
        ask(w, `kampanya:${t.id}`, t.id, m);
        return;
      }
    }
    if (dayOf(m) === day) {
      if (tod === hm(11) && unQuiet(w)) return ask(w, "sandik:", "sandik", m);
      if (tod === hm(20)) {
        count(w, q, s);
        if (unQuiet(w)) ask(w, "sayim:", "sayim", m, s.kazanan === "sen");
        else if (s.kazanan === "sen") voteAct(w, { k: "mah", id: "sayim:", m, what: "sayim" } as At, 0, true);
        else if (!w.paper) text(w, "gazete", `Muhtarlık seçimi: ${nameOf(w, s.kazanan!)} kazandı.`, { kind: "bilgi" });
      }
    } else if (dayOf(m) > day) {
      // whoever was not there to hear it
      count(w, q, s);
    }
  }
  const z = q.muhur;
  if (!z) return;
  if (dayOf(m) * DAY >= z.until) {
    if (tod === hm(21)) {
      q.muhur = null;
      text(w, "not", "Mührü teslim ettin. Cebin hafifledi; gece on birde kapı çalınca yine kalktın.", { kind: "bilgi" });
    }
    return;
  }
  if (dd === 15 && tod === hm(10)) p.fin.bank = r2(p.fin.bank + MAAS);
  for (const x of z.soz) if (x.st === 0 && dayOf(m) >= x.due) {
    x.st = 2;
    const c = sozOf(x.id)!;
    bump(p, "itibar", -5);
    z.oy = clamp(z.oy - 9, 0, 100);
    for (const n of w.npcs) n.rel.player = clamp((n.rel.player ?? 0) - 2, -100, 100);
    text(w, "gazete", c.yok, { kind: "bilgi" });
  }
  if (w.paper || !unQuiet(w)) return;
  if (!z.hesap && dayOf(m) - dayOf(z.m) >= 365 && tod === hm(19)) {
    z.hesap = 1;
    return ask(w, "hesap:", "hesap", m);
  }
  if (m >= z.next && tod === hm(19)) {
    z.next = m + rint2(w, 11, 19) * DAY;
    const l = MUHUR.filter((t) => !z.had.includes(t.id) && (t.id !== "komur" || [10, 11, 12, 1].includes(mo)));
    if (!l.length) {
      z.had = [];
      return;
    }
    const t = l[Math.floor(rnd2(w) * l.length)];
    z.had.push(t.id);
    ask(w, `muhur:${t.id}`, t.id, m);
  }
}
/** Something is done about a promise: a morning's running about, or its bill. */
export function keepWord(w: World, id: string, how: string): string {
  const p = w.player,
    q = mahOf(w),
    x = q.muhur?.soz.find((s) => s.id === id),
    c = sozOf(id),
    d = dayOf(minuteOf(w));
  if (!x || !c || x.st) return "";
  if (how === "para") {
    if (x.odendi) return "";
    if (p.stats.nufuz < 22 && !fromPurse(w, c.masraf, "söz")) return `Masrafı ${tl(c.masraf)}. Belediye de verirdi; nüfuzun olsa.`;
    x.odendi = 1;
  } else {
    if (q.f.sozGun === d) return "Bugün bir kapı aşındırdın. Yarın öbürü.";
    if (p.energy < 20) return "Ayakta zor duruyorsun; kapılar yarın da kapı.";
    q.f.sozGun = d;
    x.emek--;
    p.energy = clamp(p.energy - 14, 4, 100);
  }
  if (x.emek <= 0 && (x.odendi || !c.masraf)) {
    x.st = 1;
    bump(p, "itibar", 5);
    q.muhur!.oy = clamp(q.muhur!.oy + 8, 0, 100);
    for (const n of w.npcs) n.rel.player = clamp((n.rel.player ?? 0) + 2.5, -100, 100);
    say(w, minuteOf(w), c.tuttu);
    return c.tuttu;
  }
  return how === "para" ? "Masrafı hazır. Şimdi iş ayaklarında." : `Yarım gün, üç kapı, iki imza. ${x.emek > 0 ? `${x.emek} gün daha.` : "Bir de masrafı kaldı."}`;
}
export const VOTE = new Set(["secim"]);
/** The page about it, in the headman's office. */
export function voteSheet(w: World): Sheet {
  const q = mahOf(w),
    s = q.secim,
    z = q.muhur,
    m = minuteOf(w),
    y = dateOf(m).y,
    next = y % 5 === 4 && (!s || s.y === y) && s?.st !== 3 ? y : y + ((4 - (y % 5) + 5) % 5 || 5);
  if (z)
    return {
      title: AD.kazanan, sub: `Mühür sende. Arkanda ${Math.round(z.oy)} kişilik bir memnuniyet, yüzde olarak.`, lines: [["Ödenek", `ayda ${tl(MAAS)}`], ["Sonraki seçim", dateText(z.until, true)]],
      groups: z.soz.map((x) => {
        const c = sozOf(x.id)!;
        return { title: c.ad, note: x.st === 1 ? c.tuttu : x.st === 2 ? c.yok : `${up(c.not)}. ${dateText(x.due * DAY, false)} gününe kadar.`, actions: x.st ? [] : [{ id: `kos:${x.id}`, label: x.emek > 0 ? `Peşinden koş · ${x.emek} gün` : "Ayak işi bitti", off: x.emek <= 0 ? "masrafı kaldı" : q.f.sozGun === dayOf(m) ? "yarın" : undefined }, ...(c.masraf ? [{ id: `ode:${x.id}`, label: w.player.stats.nufuz >= 22 ? "Masrafını belediyeye yaz" : `Masrafını karşıla · ${tl(c.masraf)}`, off: x.odendi ? "tamam" : undefined }] : [])] };
      }),
    };
  if (!s || s.st === 3 || s.y !== y) return { title: AD.baslik, sub: `Muhtar: ${nameOf(w, headman(w))}. Sandık ${next} yılının mart ayının son pazarı kurulacak; ilan şubatta asılır.`, lines: s?.kazanan ? [[`${s.y}`, s.kazanan === "sen" ? "sen kazandın" : `${nameOf(w, s.kazanan)} kazandı`]] : [], groups: [] };
  const day = voteDay(s.y, m),
    why = standWhy(w);
  if (s.st === 1) return { title: AD.baslik, sub: `Sandık ${dateText(day * DAY, true)}, pazar. Parti yok, bayrak yok; ekmek aldığın insanlar var.`, lines: [], groups: [{ title: "Kendin", note: "Sekiz hafta, sekiz akşam, üç söz.", actions: [{ id: "aday", label: "Aday ol", off: why || undefined }] }, { title: "Birinin yanında", actions: ADAY.map((a) => ({ id: `destek:${a.id}`, label: `${nameOf(w, a.id)} · “${a.soz}”` })) }] };
  if (s.ben !== "sen") return { title: AD.baslik, sub: `${nameOf(w, s.ben)} için çalışıyorsun. Sandık ${dateText(day * DAY, false)}.`, lines: [], groups: [] };
  const v = share(w, s);
  return {
    title: AD.baslik, sub: `Sandık ${dateText(day * DAY, false)}. Karşında ${nameOf(w, s.rakip)}.`, lines: [["Kahvenin tahmini", v > 58 ? "öndesin" : v > 51 ? "burun farkı, seninki" : v > 44 ? "burun farkı, onunki" : "geridesin"], ["Verdiğin söz", `${s.soz.length} / 3`]],
    groups: [{ title: "Sözlerin", note: "Kazanırsan her birinin bir günü olur. Tutulan söz beş yıl konuşulur, tutulmayan da.", actions: SOZLER.map((c) => ({ id: `soz:${c.id}`, label: `${s.soz.includes(c.id) ? "✓ " : ""}${c.ad} · ${c.not}` })) }],
  };
}
export function votePress(w: World, id: string): string {
  const [verb, a] = id.split(":");
  return verb === "aday" ? stand(w) : verb === "destek" ? backSomeone(w, a) : verb === "soz" ? promise(w, a) : verb === "kos" ? keepWord(w, a, "ayak") : verb === "ode" ? keepWord(w, a, "para") : "";
}
export function voteDates(w: World): { id: string; m: number; title: string; note: string; heavy?: boolean }[] {
  const q = w.player.mah!,
    s = q.secim,
    m = minuteOf(w),
    out: { id: string; m: number; title: string; note: string; heavy?: boolean }[] = [];
  if (s && s.st < 3) out.push({ id: "secim", m: voteDay(s.y, m) * DAY + hm(11), title: AD.baslik, note: s.ben === "sen" ? "adın pusulada" : "okulda sandık", heavy: s.ben === "sen" });
  for (const x of q.muhur?.soz ?? []) if (!x.st) out.push({ id: `soz:${x.id}`, m: x.due * DAY + hm(10), title: `Sözün günü: ${sozOf(x.id)!.ad}`, note: "muhtarlık", heavy: true });
  return out;
}
