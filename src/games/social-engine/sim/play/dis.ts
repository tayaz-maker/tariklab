// Out of doors and down in a cellar, put together: what is played (oyun.ts), what the water, the fair and the snow are good for (su.ts), what happens in the
// street by itself (olay.ts), small work at both ends of a day (ufak.ts) and a journey (yol.ts). All of it asks on one page (`career.at.k === "dis"`), which
// is laid out here; it has counters of its own (`DIS`), and adds a few lines to counters that were there before it (`EK`: the steps on the quay, the tower,
// the coffee house, the pitch, the meeting on the quay, the clinic, the police and the registry). It comes after the first screen (core/late.ts).
import type { Career, Look, Npc, World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { priced } from "../../core/money.ts";
import { isWinter } from "../../core/season.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import { KUPA } from "../../world/play/oyun.ts";
import { DALIS, KAR, LUNA, YUZUS } from "../../world/play/su.ts";
import type { View, WayOut } from "../work/career.ts";
import type { Group, View as Sheet } from "../money/finance.ts";
import { waysOf } from "../street/fame.ts";
import { meetNow } from "../street/garage.ts";
import { faceless, matchLookOf } from "../people/yuzsuz.ts";
import {
  KUPA_LABEL, YETER, bilardoCalis, bilardoOyna, bilardocu, disOf, elSut, istaka, jetonSheet, konsolPress, konsolSheet, kupaAct, kupaCall, kupaDates, kupaGrup, kupaNow, kupaPress, kupaSans, kupaTale, lafAct, lafGel, lafTale, makine, net, oyunMinute,
  potaPress, potaSheet, potaci, raketEl, tenisOyna, tenisci, yarisGrup, yarisYap,
} from "./oyun.ts";
import { dalisBasla, dalisGrup, karPress, karSheet, lunaGunu, lunaPress, lunaSheet, sandalPress, sandalSheet, suAct, suGrup, suMinute, suPress, suSans, suTale, yuzucu } from "./su.ts";
import { BILARDOCU, POTACI, TENIS, TENISCI, YARISCI } from "../../world/play/oyun.ts";
import { copBak, cekPress, cekSheet, destePress, desteSheet, kapiya, ufakAct, ufakBaslik, ufakLines, ufakMinute, ufakTale } from "../work/ufak.ts";
import { KONUSAN } from "../../world/people/olay.ts";
import { bilgi, kalpEl, kursGrup, kursPress, olayAct, olayBak, olayBaslik, olayDef, olayLines, olayMinute, olaySans, olayTale, olayTick } from "../people/olay.ts";
import { kefilGrup, kefilPress, senetGrup, senetPress, vasiyetGrup, vasiyetPress, yas65Grup, yas65Press, vefaAct, vefaBaslik, vefaDates, vefaKim, vefaMinute, vefaTale, yuvaGrup, yuvaPress } from "../family/vefa.ts";
import { daireAct, daireView, dVizeAct, dVizeGrup } from "../street/daire.ts";
import { lehceAct, lehceView } from "../street/lehce.ts";
import { sghAct, sghView } from "../work/sgh.ts";
import { YOL_LABEL, acentePress, acenteSheet, pasaportGrup, pasaportPress, pasaportYeri, yolAct, yolBaslik, yolCall, yolDates, yolDo, yolLines, yolMinute, yolNow, yolTale } from "./yol.ts";
import { weseleAct, weseleDates, weseleKim, weseleMinute, weseleTale } from "../family/wesele.ts";
import { ZAN_LABEL, zanAct, zanBaslik, zanCall, zanDates, zanDo, zanKim, zanLines, zanMinute, zanNow, zanTale } from "./zanaat.ts";
import { cakisAct, cakisBaslik, cakisKim, cakisMinute, cakisTale, cakisYuzsuz } from "../people/cakisma.ts";
import { conkPress, conkSheet, conkSoz } from "../people/conk.ts";
import { EDEB_LABELS, edebAct, edebBaslik, edebCall, edebDates, edebDo, edebKim, edebMinute, edebNow, edebTale, radyoPress, radyoSheet } from "../people/edebiyat.ts";
import { asiGrup, asiPress, daskGrup, daskPress, donemAct, donemBaslik, donemDates, donemLines, donemMinute, donemPaper, donemTale, kapida, nalburPress, nalburSheet } from "../time/donem.ts";
import { rnd2 } from "../../core/rng.ts";
import { FIRST } from "../../world/district.ts";
import { carsiAct, carsiGrup, tribunAct, tribunGrup } from "./semtoyun.ts";
import { raconAct, raconGrup } from "../crime/racon.ts";
import { who } from "../people/told.ts";
import { kinName } from "../family/family.ts";

type At = NonNullable<Career["at"]>;
type Kapi = { m: number; x: number; y: number; name: string; label: string };
/** Something comes up. `own`: nobody else can answer for this one. */
export const sorDis = (w: World, id: string, what: string, own = false): void => void (w.player.career.at = { k: "dis", id, m: minuteOf(w), what, step: 0, ...(own ? { score: 1 } : {}) });
const ask = (w: World) => (id: string, what: string, own = false): void => sorDis(w, id, what, own);

// ---- the page of it (sim/work/career.ts) -------------------------------------------------------------------------------------------------------------------------------------
// One entry per kind of question. The imported functions belong to late parcels: look them up
// only when the player opens a question, never while constructing this table.
type Question = {
  story: (w: World, at: At) => Tale | undefined;
  title: (w: World, at: At) => string;
  answer: (w: World, at: At, way: number, ok: boolean) => string;
  named?: (w: World, at: At) => Npc | undefined;
  face?: (w: World, at: At) => View["who"] | null | undefined;
  odds?: (w: World, at: At, way: number) => number | undefined;
  words?: (w: World) => View["soz"];
  hand?: {
    label: (w: World, at: At) => string | undefined;
    won: (w: World, result: number | undefined, ok: boolean) => boolean;
  };
};
const second = (at: At): string => at.id.split(":")[1];
const portrait = (n: ReturnType<typeof vefaKim>) => n && { name: "title" in n ? n.title : kinName(n), look: n.look };

const street: Question = {
  story: (w, at) => olayTale(w, at),
  title: (_, at) => olayBaslik(at),
  answer: (...args) => olayAct(...args),
  face: (w, at) => olayYuz(w, at, second(at)),
};
const errands: Question = {
  story: (_, at) => ufakTale(at),
  title: (_, at) => ufakBaslik(at),
  answer: (...args) => ufakAct(...args),
  named: (w, at) => who(w, at.id.split(":")[2]),
};
const outing = (title: Question["title"]): Question => ({
  story: (w, at) => suTale(w, at),
  title,
  answer: (w, at, i, ok) => suAct(w, at, i, ok, ask(w)),
  named: (w, at) => who(w, second(at)),
});
const questions = new Map<string, Question>([
  ["olay", {
    ...street,
    odds: (w, at, i) => olaySans(w, second(at), i),
    hand: {
      label: (_, at) => second(at) === "kalp" ? '"Sen, 112!" de, kendi ellerinle bas' : undefined,
      won: (w, result, ok) => result === undefined ? ok && rnd2(w) < 0.4 : rnd2(w) < kalpEl(w, result),
    },
  }],
  ["dost", street],
  ["kapida", errands],
  ["copte", errands],
  ["yol", {
    story: (w, at) => yolTale(w, at),
    title: (w, at) => yolBaslik(w, at),
    answer: (...args) => yolAct(...args),
    named: (w) => who(w, w.player.yol?.at?.kim.find((x) => !x.startsWith("cocuk:")) ?? ""),
  }],
  ["donem", {
    story: (w, at) => donemTale(w, at),
    title: (_, at) => donemBaslik(at),
    answer: (...args) => donemAct(...args),
  }],
  ["vefa", {
    story: (w, at) => vefaTale(w, at),
    title: (w, at) => vefaBaslik(w, at),
    answer: (...args) => vefaAct(...args),
    face: (w, at) => portrait(vefaKim(w, at)),
  }],
  ["wesele", {
    story: (_, at) => weseleTale(at),
    title: () => "Wesele",
    answer: (w, at, i, ok) => weseleAct(w, at, i, ok, ask(w)),
    face: (w) => portrait(weseleKim(w)),
  }],
  ["zan", {
    story: (w, at) => zanTale(w, at),
    title: (w, at) => zanBaslik(w, at),
    answer: (...args) => zanAct(...args),
    face: (w, at) => portrait(zanKim(w, at)),
  }],
  ["edeb", {
    story: (w, at) => edebTale(w, at),
    title: (_, at) => edebBaslik(at),
    answer: (...args) => edebAct(...args),
    face: (w, at) => portrait(edebKim(w, at)),
  }],
  ["cakis", {
    story: (w, at) => cakisTale(w, at),
    title: (_, at) => cakisBaslik(at),
    answer: (...args) => cakisAct(...args),
    face: (w, at) => portrait(cakisKim(w, at)) ?? (cakisYuzsuz(at) ? faceless(at.id) : undefined),
    words: (w) => conkSoz(w),
  }],
  ["kup", {
    story: (w, at) => at.id === "kup" ? kupaTale(w) : undefined,
    title: (w) => KUPA[w.player.dis!.tur!.id].ad,
    answer: (w, _, i, ok) => kupaAct(w, i, ok),
    face: (w) => {
      const cup = w.player.dis?.tur;
      return portrait(w.npcs.find((q) => q.title === cup?.el[cup.n]));
    },
    odds: (w, _, i) => kupaSans(w, i),
    hand: {
      label: (w) => w.player.dis?.tur?.id === "bilardo" ? "Istakayı al, kendin oyna" : undefined,
      won: (w, result, ok) => result === undefined ? ok && kupaSans(w, 0) > 0.5 : result >= YETER[Math.min(5, 1 + (w.player.dis?.tur?.n ?? 0))],
    },
  }],
  ["laf", {
    story: (_, at) => lafTale(at),
    title: (_, at) => at.what === "pota" ? "Potanın altı" : "Jeton",
    answer: (...args) => lafAct(...args),
    face: (_, at) => faceless(at.id),
  }],
  ["dalis", {
    ...outing(() => DALIS.ad),
    named: undefined,
    odds: (w, at, i) => suSans(w, "dalis", Number(second(at)), i),
  }],
  ["yuzuk", outing(() => "Bir yüzük")],
  ["firtina", outing(() => "Açık deniz")],
  ["carpan", outing(() => LUNA.ad)],
  ["top", outing(() => KAR.ad)],
]);
const question = (at: At) => questions.get(at.id.split(":", 1)[0]);
export const disTale = (w: World, at: At): Tale | undefined => question(at)?.story(w, at);

export function disView(w: World): View | null {
  const p = w.player, at = p.career.at!, part = question(at), t = part?.story(w, at);
  if (!part || !t) return null;
  const n = part.named?.(w, at),
    say = (x: string): string => priced(x.replaceAll("{n}", n?.title ?? "Biri")),
    ways: WayOut[] = waysOf(p, t.ways, say).map((q) => {
      const chance = q.check ? part.odds?.(w, at, Number(q.id)) : undefined;
      return chance === undefined ? q : { ...q, chance };
    }),
    hand = part.hand?.label(w, at);
  if (hand) ways.unshift({ id: "e", label: hand, far: true });
  const face = part.face?.(w, at) ?? portrait(n) ?? { name: p.name, look: p.look };
  return { k: "dis", title: part.title(w, at), who: face, text: say(t.text), ways, ...(part.words && { soz: part.words(w) }) };
}
/** Whoever it is about, or whoever has come to the door because of it. */
function olayYuz(w: World, at: At, a: string): View["who"] {
  const o = olayDef(a),
    door = at.id.startsWith("dost"),
    f = o?.sahne[0]?.f ?? "h1";
  // a name out of "from the same firm, Yunus"; or what they are, where nobody has said one
  const ad = o?.kimin?.[1].split(" ").filter((x) => x[0] !== x[0].toLocaleLowerCase("tr")).join(" ");
  return { name: door ? (o?.sonra?.[0] ?? "") : (ad || (KONUSAN[a] ?? o?.ad ?? "")), look: matchLookOf(f), ...(f === "defne" ? { kid: true } : {}) };
}
export const disOwn = (at: At): boolean => at.score === 1;
export function disAct(w: World, id: string, ok: boolean): string {
  const p = w.player, at = p.career.at!, part = question(at)!;
  const hand = id === "e" && part.hand ? disOf(w) : null, result = hand?.f.el;
  if (hand) delete hand.f.el;
  p.career.at = null; // the answer may bring another question
  p.done.dis = (p.done.dis ?? 0) + 1;
  return hand ? part.answer(w, at, 0, part.hand!.won(w, result, ok)) : part.answer(w, at, Number(id), ok);
}

// ---- once a minute --------------------------------------------------------------------------------------------------------------------------------------------------------------
export function disMinute(w: World, m: number): void {
  olayMinute(w, m, ask(w));
  ufakMinute(w, m);
  yolMinute(w, m, ask(w));
  donemMinute(w, m, ask(w));
  vefaMinute(w, m);
  zanMinute(w, m);
  weseleMinute(w, m, ask(w));
  edebMinute(w, m);
  cakisMinute(w, m);
  if (m % 5) return;
  oyunMinute(w, m);
  suMinute(w, m);
  if (!w.player.career.at) lafGel(w, m, ask(w));
}
/** The same in another quarter: what has a date of its own goes on (a paper from the police, a bill of exchange, a parent who has fallen, the great days of the
 *  years, which are heard of), and what belongs to Daramcık's pavements waits there. */
export function disUzakta(w: World, m: number): void {
  yolMinute(w, m, ask(w));
  donemPaper(w, m);
  vefaMinute(w, m);
}
export function disDates(w: World): { id: string; m: number; title: string; note: string }[] {
  const m = minuteOf(w),
    { mo, d } = dateOf(m),
    // the lamps are spoken of a fortnight before they are lit
    soon = mo === 7 && d >= 6 && d < 20 ? [{ id: "luna", m: (dayOf(m) + 20 - d) * DAY + hm(18), title: LUNA.ad, note: "Selvili pazar yeri, 5 Ağustos'a kadar" }] : [];
  return [...kupaDates(w), ...soon, ...yolDates(w), ...donemDates(w), ...vefaDates(w), ...zanDates(w), ...edebDates(w), ...weseleDates(w)];
}
/** Every tick of it: whoever runs, runs (sim/engine.ts). */
export const disTick = (w: World): void => olayTick(w, ask(w));
/** Up to something in the street, up to a bin with a cart, up to a door with a paper (sim/player.ts, sim/phone.ts). */
export const olayaBak = (w: World): void => olayBak(w, ask(w));
export const copeBak = (w: World, i: number): string => copBak(w, i, ask(w));
export const gazeteBirak = (w: World): string => kapiya(w, ask(w));

/** What of it there is to tell, for the diary (sim/family/life.ts): nothing, until something of it has been done. */
export function disLines(w: World): [string, string][] {
  const p = w.player,
    d = p.dis,
    rest = [...yolLines(w), ...donemLines(w), ...zanLines(w), ...olayLines(w), ...ufakLines(w)];
  if (!d) return rest;
  const best = (k: string): string => `en iyin ${Math.round(d.rekor[k])}`;
  return [
    ...rest,
    ...(d.kupa.length ? [["Rafındaki kupalar", d.kupa.map((q) => `${KUPA[q.id as keyof typeof KUPA].ad}${q.yer === 1 ? "" : " (ikincilik)"}`).join(", ")] as [string, string]] : []),
    ...(d.tur ? [["Yazıldığın kupa", `${KUPA[d.tur.id].ad} · ${dateText(d.tur.m, false)}`] as [string, string]] : []),
    ...(p.done.bilardo ? [["Yeşil masa", `${d.bil.length}/${BILARDOCU.length} kişiyi yendin`] as [string, string]] : []),
    ...(p.done.teke ? [["Pota", `${d.pota.length}/${POTACI.length} kişiyi yendin`] as [string, string]] : []),
    ...(p.done.yaris ? [["Sahil yolu", `${d.yaris}/${YARISCI.length} yarış`] as [string, string]] : []),
    ...(d.yuz ? [["Kulaç", `${d.yuz}/${YUZUS.length} · ${YUZUS[d.yuz - 1].ad}`] as [string, string]] : []),
    ...(p.done.dalis ? [["Dipten çıkardığın", `${p.done.dalis} şey`] as [string, string]] : []),
    ...(d.rekor.vapur ? [["Son Vapur", best("vapur")] as [string, string]] : []),
    ...(d.rekor.tirtil ? [["Tırtılın Işığı", best("tirtil")] as [string, string]] : []),
  ];
}

// ---- doors with an hour --------------------------------------------------------------------------------------------------------------------------------------------------------------
export const disLabel = (l: string): boolean => l === KUPA_LABEL || l === YOL_LABEL || ZAN_LABEL.includes(l) || EDEB_LABELS.has(l);
export const disStop = (w: World): Kapi | null => yolNow(w) ?? kupaNow(w) ?? zanNow(w) ?? edebNow(w);
export const disCall = (w: World): Kapi | null => {
  const l = [yolCall(w), kupaCall(w), zanCall(w), edebCall(w)].filter((q): q is Kapi => !!q);
  return l.sort((a, b) => a.m - b.m)[0] ?? null;
};
export function disDo(w: World): string {
  if (yolNow(w)) return yolDo(w, ask(w));
  if (kupaNow(w)) sorDis(w, "kup", "kupa", true);
  else if (zanNow(w)) return zanDo(w);
  else if (edebNow(w)) return edebDo(w);
  return "";
}
/** Whether a counter is there at all just now: the fair for two weeks, the snow for two months, the bonnets for one night. */
export const vardir = (id: string, m: number): boolean => (id === "bulusma" ? meetNow(m) : id === "luna" ? lunaGunu(m) : id === "kar" ? isWinter(m) : id === "deste" ? m % DAY >= hm(5) && m % DAY < hm(6, 40) : true);

// ---- with one's own hands (ui/play/el.ts) -------------------------------------------------------------------------------------------------------------------------------------------------------
export type DisBench = { oyun: "bilardo" | "basket" | "yaris" | "kulac" | "kurek" | "vapur" | "tirtil" | "nisan" | "masaj" | "raket"; ad: string; zor: number; el: number; karsi?: { id: string; ad: string; look: Look } };
export function disBench(w: World, page: string, id: string): DisBench | null {
  const p = w.player,
    d = p.dis,
    karsi = (q: { id: string; ad: string }): DisBench["karsi"] => {
      const n = who(w, q.id);
      return { id: q.id, ad: n?.title ?? q.ad, look: n?.look ?? matchLookOf(q.id) };
    };
  if ((page === "jeton" || page === "konsol") && (id === "vapur" || id === "tirtil")) return { oyun: id, ad: id === "vapur" ? "Son Vapur" : "Tırtılın Işığı", zor: 0, el: 0 };
  if (page === "jeton" && id === "masa") return { oyun: "bilardo", ad: "Boş masa", zor: 1, el: istaka(w) };
  if (page === "jeton" && id === "bilardo") {
    const b = bilardocu(w) ?? BILARDOCU[3];
    return { oyun: "bilardo", ad: `Yeşil masa: ${who(w, b.id)?.title ?? b.ad}`, zor: b.zor, el: istaka(w), karsi: karsi(b) };
  }
  if (page === "jeton" && id === "tenis") {
    const b = tenisci(w) ?? TENISCI[2];
    return { oyun: "raket", ad: `${TENIS.ad}: ${who(w, b.id)?.title ?? b.ad}`, zor: b.zor, el: raketEl(w), karsi: karsi(b) };
  }
  if (page === "mesai" && id === "e" && p.career.at?.id === "olay:kalp:0") {
    disOf(w); // where the count of it is laid down (ui/app.ts)
    return { oyun: "masaj", ad: "Kalp masajı", zor: 1, el: bilgi(w) };
  }
  if (page === "mesai" && id === "e" && d?.tur) return { oyun: "bilardo", ad: KUPA.bilardo.ad, zor: 2 + d.tur.n, el: istaka(w) };
  if (page === "pota" && id === "sut") return { oyun: "basket", ad: "Pota", zor: (p.done.sut ?? 0) > 6 ? 1 : 0, el: elSut(w) };
  if (page === "pota" && id === "teke") {
    const b = potaci(w) ?? POTACI[2];
    return { oyun: "basket", ad: `Teke tek: ${who(w, b.id)?.title ?? b.ad}`, zor: b.zor, el: elSut(w), karsi: karsi(b) };
  }
  if (page === "bulusma" && id === "yaris") {
    const o = YARISCI[Math.min(YARISCI.length - 1, d?.yaris ?? 0)];
    return { oyun: "yaris", ad: `Sahil yolu: ${o.ad}`, zor: o.zor, el: Math.min(6, Math.floor((p.done.yaris ?? 0) / 2) + (p.rpg.attr.sokak >= 6 ? 1 : 0)) };
  }
  if (page === "deniz" && id === "kulac") return { oyun: "kulac", ad: "Kulaç", zor: Math.min(4, d?.yuz ?? 0), el: yuzucu(w) };
  if (page === "sandal" && id === "kurek") return { oyun: "kurek", ad: "Kürek", zor: Math.min(5, Math.floor((p.done.kurek ?? 0) / 2)), el: yuzucu(w) };
  if (page === "luna" && id === "balon") return { oyun: "nisan", ad: LUNA.balon, zor: 1, el: Math.min(6, Math.floor((p.ring?.f.saat ?? 0) / 3)) };
  return null;
}

// ---- the pages (sim/services.ts) --------------------------------------------------------------------------------------------------------------------------------------------------------------
export const DIS = new Set(["jeton", "konsol", "pota", "sandal", "luna", "kar", "deste", "hurda", "acente", "nalbur", "radyo", "conk", "lehce", "daire", "sgh"]);
export function disSheets(w: World, id: string): Sheet {
  if (id === "deste") return desteSheet(w);
  if (id === "hurda") return tezgahli(w, cekSheet(w));
  if (id === "acente") return ((v) => (v.closed ? v : { ...v, groups: [...dVizeGrup(w), ...v.groups] }))(acenteSheet(w));
  if (id === "lehce") return lehceView(w);
  if (id === "daire") return daireView(w);
  if (id === "sgh") return sghView(w);
  if (id === "nalbur") return nalburSheet(w);
  if (id === "radyo") return radyoSheet(w);
  if (id === "conk") return conkSheet(w);
  return id === "jeton" ? jetonSheet(w) : id === "konsol" ? konsolSheet(w) : id === "pota" ? potaSheet(w) : id === "sandal" ? sandalSheet(w) : id === "luna" ? lunaSheet(w) : karSheet(w);
}
export function disPress(w: World, svc: string, id: string): string {
  const [k, v] = id.split(":"),
    el = v === undefined ? null : Number(v);
  if (svc === "deste") return destePress(w, id);
  if (svc === "hurda") return id.startsWith("bit:") ? carsiAct(w, BIT, id.slice(4)) : cekPress(w, id);
  if (svc === "acente") return id === "dvize" ? dVizeAct(w) : acentePress(w, id);
  if (svc === "lehce") return lehceAct(w, id);
  if (svc === "daire") return daireAct(w, id);
  if (svc === "sgh") return sghAct(w, id);
  if (svc === "nalbur") return nalburPress(w, id);
  if (svc === "radyo") return radyoPress(w, id);
  if (svc === "conk") return conkPress(w, id);
  if (svc === "konsol") return konsolPress(w, id);
  if (svc === "pota") return potaPress(w, id);
  if (svc === "sandal") return sandalPress(w, id, ask(w));
  if (svc === "luna") return lunaPress(w, id, ask(w));
  if (svc === "kar") return karPress(w, id, ask(w));
  if (k === "kupayaz" || k === "kupacekil") return kupaPress(w, k);
  if (k === "bilardo" || k === "bilardozar") return bilardoOyna(w, k === "bilardo" ? el : null);
  if (k === "masa") return bilardoCalis(w, el);
  if (k === "tenis" || k === "teniszar" || k === "duvar") return tenisOyna(w, k, k === "tenis" ? el : null);
  if (k === "vapur" || k === "tirtil") return makine(w, k, el);
  return k === "net" ? net(w, v) : "";
}
/** On Sundays the scrap dealer lays out what is too good to be melted: the bazaar's own rules (semtoyun.ts), on a blanket. */
const BIT = { id: "dar.bit" };
const tezgahli = (w: World, v: Sheet): Sheet =>
  v.closed || dowOf(minuteOf(w)) !== 6 ? v : { ...v, groups: [...v.groups, ...carsiGrup(w, BIT).map((g) => ({ ...g, title: g.title === "Tezgâh" || g.title === "Tezgâhta üç şey" ? "Pazar tezgâhı" : g.title, actions: g.actions.map((a) => ({ ...a, id: `bit:${a.id}` })) }))] };
/** What stands on counters that were there before: above what they had, and below it. */
const EK = new Set(["deniz", "sikkale", "kahve", "halisaha", "bulusma", "saglik", "karakol", "muhtar", "banka", "mobilya"]);
export function disEk(w: World, id: string, v: Sheet): Sheet {
  // a paper on the glass (core/genelge.ts)
  const shut = kapida(w, id);
  if (shut) return { ...v, closed: shut, lines: [], groups: [] };
  if (!EK.has(id) || v.closed) return v;
  const once: Group[] = id === "kahve" ? kupaGrup(w, "tavla") : id === "halisaha" ? kupaGrup(w, "saha") : [],
    sonra: Group[] = id === "halisaha" ? tribunGrup(w, FIRST) : id === "kahve" ? (todOf(minuteOf(w)) >= hm(17) ? raconGrup(w) : []) : id === "deniz" ? suGrup(w) : id === "sikkale" ? dalisGrup(w) : id === "bulusma" ? [yarisGrup(w)] : id === "saglik" ? [...asiGrup(w), kursGrup(w)] : id === "banka" ? [...kefilGrup(w), ...daskGrup(w)] : id === "mobilya" ? senetGrup(w) : [...(id === pasaportYeri(minuteOf(w)) ? [pasaportGrup(w)] : []), ...(id === "muhtar" ? [...yas65Grup(w), ...yuvaGrup(w), ...vasiyetGrup(w)] : [])];
  return once.length || sonra.length ? { ...v, groups: [...once, ...v.groups, ...sonra] } : v;
}
/** `closed`: the counter behind it is shut at this hour, and nothing on it can be had either. */
export function disEkPress(w: World, svc: string, id: string, closed = false): string | null {
  const shut = kapida(w, svc);
  if (shut) return shut;
  if (!EK.has(svc) || closed) return null;
  const [k, v] = id.split(":");
  if (k === "kupayaz" || k === "kupacekil") return kupaPress(w, k);
  if (svc === "halisaha") return k === "tk" ? tribunAct(w, v, null, FIRST) : null;
  if (svc === "kahve") return k === "rc" ? raconAct(w, id) : null;
  if (svc === "saglik") return k === "kurs112" ? kursPress(w) : k === "asi" ? asiPress(w) : null;
  if (svc === "banka") return k === "dask" ? daskPress(w) : k === "kefil" ? kefilPress(w, v) : null;
  if (svc === "mobilya") return k === "senet" ? senetPress(w, v) : null;
  if (svc === "muhtar" && k === "yas65") return yas65Press(w);
  if (svc === "muhtar" && (k === "yuva" || k === "vasiyet")) return k === "yuva" ? yuvaPress(w) : vasiyetPress(w, id);
  if (svc === "karakol" || svc === "muhtar") return k === "pas" && svc === pasaportYeri(minuteOf(w)) ? pasaportPress(w, id) : null;
  if (svc === "bulusma" && (k === "yaris" || k === "yariszar")) return yarisYap(w, k === "yaris" && v !== undefined ? Number(v) : null);
  if (svc === "sikkale" && k === "dalis") return dalisBasla(w, ask(w));
  return svc === "deniz" && ["kulac", "kulaczar", "havlu", "krem"].includes(k) ? suPress(w, id) : null;
}
