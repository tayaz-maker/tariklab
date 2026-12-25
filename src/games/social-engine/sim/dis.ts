// Out of doors and down in a cellar, put together: what is played (oyun.ts), what the water, the fair and the snow are good for (su.ts), what happens in the
// street by itself (olay.ts), small work at both ends of a day (ufak.ts) and a journey (yol.ts). All of it asks on one page (`career.at.k === "dis"`), which
// is laid out here; it has counters of its own (`DIS`), and adds a few lines to counters that were there before it (`EK`: the steps on the quay, the tower,
// the coffee house, the pitch, the meeting on the quay, the clinic, the police and the registry). It comes after the first screen (core/late.ts).
import type { Career, Look, Npc, World } from "../core/types.ts";
import { DAY, dateOf, dateText, dayOf, hm, minuteOf } from "../core/time.ts";
import { priced } from "../core/money.ts";
import { isWinter } from "../core/season.ts";
import type { Tale } from "../world/nizam.ts";
import { KUPA } from "../world/oyun.ts";
import { DALIS, KAR, LUNA, YUZUS } from "../world/su.ts";
import type { View, WayOut } from "./career.ts";
import type { Group, View as Sheet } from "./finance.ts";
import { waysOf } from "./fame.ts";
import { meetNow } from "./garage.ts";
import { faceless, matchLookOf } from "./yuzsuz.ts";
import {
  KUPA_LABEL, YETER, bilardoCalis, bilardoOyna, bilardocu, disOf, elSut, istaka, jetonSheet, konsolPress, konsolSheet, kupaAct, kupaCall, kupaDates, kupaGrup, kupaNow, kupaPress, kupaSans, kupaTale, lafAct, lafGel, lafTale, makine, net, oyunMinute,
  potaPress, potaSheet, potaci, raketEl, tenisOyna, tenisci, yarisGrup, yarisYap,
} from "./oyun.ts";
import { dalisBasla, dalisGrup, karPress, karSheet, lunaGunu, lunaPress, lunaSheet, sandalPress, sandalSheet, suAct, suGrup, suMinute, suPress, suSans, suTale, yuzucu } from "./su.ts";
import { BILARDOCU, POTACI, TENIS, TENISCI, YARISCI } from "../world/oyun.ts";
import { copBak, cekPress, cekSheet, destePress, desteSheet, kapiya, ufakAct, ufakBaslik, ufakLines, ufakMinute, ufakTale } from "./ufak.ts";
import { KONUSAN } from "../world/olay.ts";
import { bilgi, kalpEl, kursGrup, kursPress, olayAct, olayBak, olayBaslik, olayDef, olayLines, olayMinute, olaySans, olayTale, olayTick } from "./olay.ts";
import { kefilGrup, kefilPress, senetGrup, senetPress, vasiyetGrup, vasiyetPress, yas65Grup, yas65Press, vefaAct, vefaBaslik, vefaDates, vefaKim, vefaMinute, vefaTale, yuvaGrup, yuvaPress } from "./vefa.ts";
import { YOL_LABEL, acentePress, acenteSheet, pasaportGrup, pasaportPress, pasaportYeri, yolAct, yolBaslik, yolCall, yolDates, yolDo, yolLines, yolMinute, yolNow, yolTale } from "./yol.ts";
import { ZAN_LABEL, zanAct, zanBaslik, zanCall, zanDates, zanDo, zanKim, zanLines, zanMinute, zanNow, zanTale } from "./zanaat.ts";
import { cakisAct, cakisBaslik, cakisKim, cakisMinute, cakisTale, cakisYuzsuz } from "./cakisma.ts";
import { conkPress, conkSheet, conkSoz } from "./conk.ts";
import { EDEB_LABELS, edebAct, edebBaslik, edebCall, edebDates, edebDo, edebKim, edebMinute, edebNow, edebTale, radyoPress, radyoSheet } from "./edebiyat.ts";
import { asiGrup, asiPress, daskGrup, daskPress, donemAct, donemBaslik, donemDates, donemLines, donemMinute, donemTale, kapida, nalburPress, nalburSheet } from "./donem.ts";
import { rnd2 } from "../core/rng.ts";
import { who } from "./told.ts";
import { kinName } from "./family.ts";

type At = NonNullable<Career["at"]>;
type Kapi = { m: number; x: number; y: number; name: string; label: string };
/** Something comes up. `own`: nobody else can answer for this one. */
export const sorDis = (w: World, id: string, what: string, own = false): void => void (w.player.career.at = { k: "dis", id, m: minuteOf(w), what, step: 0, ...(own ? { score: 1 } : {}) });
const ask = (w: World) => (id: string, what: string, own = false): void => sorDis(w, id, what, own);

// ---- the page of it (sim/career.ts) -------------------------------------------------------------------------------------------------------------------------------------
const parca = (at: At): "olay" | "ufak" | "yol" | "donem" | "vefa" | "zan" | "edeb" | "cakis" | "" => {
  const [k] = at.id.split(":");
  return k === "olay" || k === "dost" ? "olay" : k === "kapida" || k === "copte" ? "ufak" : k === "yol" ? "yol" : k === "donem" ? "donem" : k === "vefa" ? "vefa" : k === "zan" ? "zan" : k === "edeb" ? "edeb" : k === "cakis" ? "cakis" : "";
};
export const disTale = (w: World, at: At): Tale | undefined => {
  const q = parca(at);
  return q === "olay" ? olayTale(w, at) : q === "ufak" ? ufakTale(at) : q === "yol" ? yolTale(w, at) : q === "donem" ? donemTale(w, at) : q === "vefa" ? vefaTale(w, at) : q === "zan" ? zanTale(w, at) : q === "edeb" ? edebTale(w, at) : q === "cakis" ? cakisTale(w, at) : at.id === "kup" ? kupaTale(w) : (lafTale(at) ?? suTale(w, at));
};
const head = (w: World, at: At): string => {
  const [k] = at.id.split(":"),
    q = parca(at);
  if (q) return q === "olay" ? olayBaslik(at) : q === "ufak" ? ufakBaslik(at) : q === "donem" ? donemBaslik(at) : q === "vefa" ? vefaBaslik(w, at) : q === "zan" ? zanBaslik(w, at) : q === "edeb" ? edebBaslik(at) : q === "cakis" ? cakisBaslik(at) : yolBaslik(w, at);
  return k === "kup" ? KUPA[w.player.dis!.tur!.id].ad : k === "laf" ? (at.what === "pota" ? "Potanın altı" : "Jeton") : k === "dalis" ? DALIS.ad : k === "yuzuk" ? "Bir yüzük" : k === "firtina" ? "Açık deniz" : k === "carpan" ? LUNA.ad : KAR.ad;
};
export function disView(w: World): View | null {
  const p = w.player,
    at = p.career.at!,
    [k, a, b] = at.id.split(":"),
    q0 = parca(at),
    t = disTale(w, at);
  if (!t) return null;
  const n = q0 === "ufak" ? who(w, b) : q0 === "yol" ? who(w, p.yol?.at?.kim.find((x) => !x.startsWith("cocuk:")) ?? "") : q0 ? undefined : a && k !== "laf" && k !== "dalis" ? who(w, a) : undefined,
    say = (x: string): string => priced(x.replaceAll("{n}", n?.title ?? "Biri")),
    o = k === "kup" ? w.npcs.find((q) => q.title === p.dis?.tur?.el[p.dis.tur.n]) : undefined,
    ways: WayOut[] = waysOf(p, t.ways, say).map((q) => {
      const c = !q.check ? undefined : k === "olay" ? olaySans(w, a, Number(q.id)) : q0 ? undefined : k === "kup" ? kupaSans(w, Number(q.id)) : suSans(w, k, Number(a), Number(q.id));
      return c === undefined ? q : { ...q, chance: c };
    });
  // a cup at the green table can be played for with one's own hand
  if (k === "kup" && p.dis?.tur?.id === "bilardo") ways.unshift({ id: "e", label: "Istakayı al, kendin oyna", far: true });
  // and so can a heart that has stopped
  if (k === "olay" && a === "kalp") ways.unshift({ id: "e", label: "\"Sen, 112!\" de, kendi ellerinle bas", far: true });
  if (q0 === "olay") return { k: "dis", title: head(w, at), who: olayYuz(w, at, a), text: say(t.text), ways };
  if (q0 === "vefa" || q0 === "zan" || q0 === "edeb" || q0 === "cakis") {
    const z = q0 === "zan" ? zanKim(w, at) : q0 === "edeb" ? edebKim(w, at) : q0 === "cakis" ? cakisKim(w, at) : vefaKim(w, at);
    if (q0 === "cakis") {
      const kim = z ? { name: (z as Npc).title, look: z.look } : cakisYuzsuz(at) ? faceless(at.id) : undefined;
      return { k: "dis", title: head(w, at), who: kim ?? { name: p.name, look: p.look }, text: say(t.text), ways, soz: conkSoz(w) };
    }
    return { k: "dis", title: head(w, at), who: z ? { name: "title" in z ? z.title : kinName(z), look: z.look } : { name: p.name, look: p.look }, text: say(t.text), ways };
  }
  return { k: "dis", title: head(w, at), who: n ? { name: n.title, look: n.look } : o ? { name: o.title, look: o.look } : k === "laf" ? faceless(at.id) ?? { name: p.name, look: p.look } : { name: p.name, look: p.look }, text: say(t.text), ways };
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
  const p = w.player,
    at = p.career.at!,
    [k] = at.id.split(":");
  if (k === "kup" && id === "e") {
    const d = disOf(w),
      el = d.f.el,
      n = d.tur?.n ?? 0;
    delete d.f.el;
    p.career.at = null;
    p.done.dis = (p.done.dis ?? 0) + 1;
    return kupaAct(w, 0, el === undefined ? ok && kupaSans(w, 0) > 0.5 : el >= YETER[Math.min(5, 1 + n)]);
  }
  if (k === "olay" && id === "e") {
    const d = disOf(w),
      el = d.f.el;
    delete d.f.el;
    p.career.at = null;
    p.done.dis = (p.done.dis ?? 0) + 1;
    return olayAct(w, at, 0, el === undefined ? ok && rnd2(w) < 0.4 : rnd2(w) < kalpEl(w, el));
  }
  p.career.at = null; // what comes of it may ask again
  p.done.dis = (p.done.dis ?? 0) + 1;
  const q0 = parca(at);
  if (q0) return q0 === "olay" ? olayAct(w, at, Number(id), ok) : q0 === "ufak" ? ufakAct(w, at, Number(id), ok) : q0 === "donem" ? donemAct(w, at, Number(id), ok) : q0 === "vefa" ? vefaAct(w, at, Number(id), ok) : q0 === "zan" ? zanAct(w, at, Number(id), ok) : q0 === "cakis" ? cakisAct(w, at, Number(id), ok) : q0 === "edeb" ? edebAct(w, at, Number(id), ok) : yolAct(w, at, Number(id), ok);
  return k === "kup" ? kupaAct(w, Number(id), ok) : k === "laf" ? lafAct(w, at, Number(id), ok) : suAct(w, at, Number(id), ok, ask(w));
}

// ---- once a minute --------------------------------------------------------------------------------------------------------------------------------------------------------------
export function disMinute(w: World, m: number): void {
  olayMinute(w, m, ask(w));
  ufakMinute(w, m);
  yolMinute(w, m, ask(w));
  donemMinute(w, m, ask(w));
  vefaMinute(w, m);
  zanMinute(w, m);
  edebMinute(w, m);
  cakisMinute(w, m);
  if (m % 5) return;
  oyunMinute(w, m);
  suMinute(w, m);
  if (!w.player.career.at) lafGel(w, m, ask(w));
}
export function disDates(w: World): { id: string; m: number; title: string; note: string }[] {
  const m = minuteOf(w),
    { mo, d } = dateOf(m),
    // the lamps are spoken of a fortnight before they are lit
    soon = mo === 7 && d >= 6 && d < 20 ? [{ id: "luna", m: (dayOf(m) + 20 - d) * DAY + hm(18), title: LUNA.ad, note: "Selvili pazar yeri, 5 Ağustos'a kadar" }] : [];
  return [...kupaDates(w), ...soon, ...yolDates(w), ...donemDates(w), ...vefaDates(w), ...zanDates(w), ...edebDates(w)];
}
/** Every tick of it: whoever runs, runs (sim/engine.ts). */
export const disTick = (w: World): void => olayTick(w, ask(w));
/** Up to something in the street, up to a bin with a cart, up to a door with a paper (sim/player.ts, sim/phone.ts). */
export const olayaBak = (w: World): void => olayBak(w, ask(w));
export const copeBak = (w: World, i: number): string => copBak(w, i, ask(w));
export const gazeteBirak = (w: World): string => kapiya(w, ask(w));

/** What of it there is to tell, for the diary (sim/life.ts): nothing, until something of it has been done. */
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

// ---- with one's own hands (ui/el.ts) -------------------------------------------------------------------------------------------------------------------------------------------------------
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
export const DIS = new Set(["jeton", "konsol", "pota", "sandal", "luna", "kar", "deste", "hurda", "acente", "nalbur", "radyo", "conk"]);
export function disSheets(w: World, id: string): Sheet {
  if (id === "deste") return desteSheet(w);
  if (id === "hurda") return cekSheet(w);
  if (id === "acente") return acenteSheet(w);
  if (id === "nalbur") return nalburSheet(w);
  if (id === "radyo") return radyoSheet(w);
  if (id === "conk") return conkSheet(w);
  return id === "jeton" ? jetonSheet(w) : id === "konsol" ? konsolSheet(w) : id === "pota" ? potaSheet(w) : id === "sandal" ? sandalSheet(w) : id === "luna" ? lunaSheet(w) : karSheet(w);
}
export function disPress(w: World, svc: string, id: string): string {
  const [k, v] = id.split(":"),
    el = v === undefined ? null : Number(v);
  if (svc === "deste") return destePress(w, id);
  if (svc === "hurda") return cekPress(w, id);
  if (svc === "acente") return acentePress(w, id);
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
/** What stands on counters that were there before: above what they had, and below it. */
const EK = new Set(["deniz", "sikkale", "kahve", "halisaha", "bulusma", "saglik", "karakol", "muhtar", "banka", "mobilya"]);
export function disEk(w: World, id: string, v: Sheet): Sheet {
  // a paper on the glass (core/genelge.ts)
  const shut = kapida(w, id);
  if (shut) return { ...v, closed: shut, lines: [], groups: [] };
  if (!EK.has(id) || v.closed) return v;
  const once: Group[] = id === "kahve" ? kupaGrup(w, "tavla") : id === "halisaha" ? kupaGrup(w, "saha") : [],
    sonra: Group[] = id === "deniz" ? suGrup(w) : id === "sikkale" ? dalisGrup(w) : id === "bulusma" ? [yarisGrup(w)] : id === "saglik" ? [...asiGrup(w), kursGrup(w)] : id === "banka" ? [...kefilGrup(w), ...daskGrup(w)] : id === "mobilya" ? senetGrup(w) : [...(id === pasaportYeri(minuteOf(w)) ? [pasaportGrup(w)] : []), ...(id === "muhtar" ? [...yas65Grup(w), ...yuvaGrup(w), ...vasiyetGrup(w)] : [])];
  return once.length || sonra.length ? { ...v, groups: [...once, ...v.groups, ...sonra] } : v;
}
/** `closed`: the counter behind it is shut at this hour, and nothing on it can be had either. */
export function disEkPress(w: World, svc: string, id: string, closed = false): string | null {
  const shut = kapida(w, svc);
  if (shut) return shut;
  if (!EK.has(svc) || closed) return null;
  const [k, v] = id.split(":");
  if (k === "kupayaz" || k === "kupacekil") return kupaPress(w, k);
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
