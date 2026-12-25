// Out of doors and down in a cellar, put together: what is played (oyun.ts) and what the water, the fair and the snow are good for (su.ts). All of it asks on
// one page (`career.at.k === "dis"`), which is laid out here; its counters are `jeton`, `konsol`, `pota`, `sandal`, `luna` and `kar`, and it adds a few lines
// to counters that were there before it (the steps on the quay, the tower, the coffee house, the pitch, the meeting on the quay). It comes after the first
// screen (core/late.ts).
import type { Career, Look, World } from "../core/types.ts";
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
  potaPress, potaSheet, potaci, yarisGrup, yarisYap,
} from "./oyun.ts";
import { dalisBasla, dalisGrup, karPress, karSheet, lunaGunu, lunaPress, lunaSheet, sandalPress, sandalSheet, suAct, suGrup, suMinute, suPress, suSans, suTale, yuzucu } from "./su.ts";
import { BILARDOCU, POTACI, YARISCI } from "../world/oyun.ts";
import { who } from "./told.ts";

type At = NonNullable<Career["at"]>;
type Kapi = { m: number; x: number; y: number; name: string; label: string };
/** Something comes up. `own`: nobody else can answer for this one. */
export const sorDis = (w: World, id: string, what: string, own = false): void => void (w.player.career.at = { k: "dis", id, m: minuteOf(w), what, step: 0, ...(own ? { score: 1 } : {}) });
const ask = (w: World) => (id: string, what: string, own = false): void => sorDis(w, id, what, own);

// ---- the page of it (sim/career.ts) -------------------------------------------------------------------------------------------------------------------------------------
export const disTale = (w: World, at: At): Tale | undefined => (at.id === "kup" ? kupaTale(w) : (lafTale(at) ?? suTale(w, at)));
const head = (w: World, at: At): string => {
  const [k] = at.id.split(":");
  return k === "kup" ? KUPA[w.player.dis!.tur!.id].ad : k === "laf" ? (at.what === "pota" ? "Potanın altı" : "Jeton") : k === "dalis" ? DALIS.ad : k === "yuzuk" ? "Bir yüzük" : k === "firtina" ? "Açık deniz" : k === "carpan" ? LUNA.ad : KAR.ad;
};
export function disView(w: World): View | null {
  const p = w.player,
    at = p.career.at!,
    [k, a] = at.id.split(":"),
    t = disTale(w, at);
  if (!t) return null;
  const n = a && k !== "laf" && k !== "dalis" ? who(w, a) : undefined,
    say = (x: string): string => priced(x.replaceAll("{n}", n?.title ?? "Biri")),
    o = k === "kup" ? w.npcs.find((q) => q.title === p.dis?.tur?.el[p.dis.tur.n]) : undefined,
    ways: WayOut[] = waysOf(p, t.ways, say).map((q) => {
      const c = !q.check ? undefined : k === "kup" ? kupaSans(w, Number(q.id)) : suSans(w, k, Number(a), Number(q.id));
      return c === undefined ? q : { ...q, chance: c };
    });
  // a cup at the green table can be played for with one's own hand
  if (k === "kup" && p.dis?.tur?.id === "bilardo") ways.unshift({ id: "e", label: "Istakayı al, kendin oyna", far: true });
  return { k: "dis", title: head(w, at), who: n ? { name: n.title, look: n.look } : o ? { name: o.title, look: o.look } : k === "laf" ? faceless(at.id) ?? { name: p.name, look: p.look } : { name: p.name, look: p.look }, text: say(t.text), ways };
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
  p.career.at = null; // what comes of it may ask again
  p.done.dis = (p.done.dis ?? 0) + 1;
  return k === "kup" ? kupaAct(w, Number(id), ok) : k === "laf" ? lafAct(w, at, Number(id), ok) : suAct(w, at, Number(id), ok, ask(w));
}

// ---- once a minute --------------------------------------------------------------------------------------------------------------------------------------------------------------
export function disMinute(w: World, m: number): void {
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
  return [...kupaDates(w), ...soon];
}

/** What of it there is to tell, for the diary (sim/life.ts): nothing, until something of it has been done. */
export function disLines(w: World): [string, string][] {
  const p = w.player,
    d = p.dis;
  if (!d) return [];
  const best = (k: string): string => `en iyin ${Math.round(d.rekor[k])}`;
  return [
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
export const disLabel = (l: string): boolean => l === KUPA_LABEL;
export const disStop = (w: World): Kapi | null => kupaNow(w);
export const disCall = (w: World): Kapi | null => kupaCall(w);
export function disDo(w: World): string {
  if (kupaNow(w)) sorDis(w, "kup", "kupa", true);
  return "";
}
/** Whether a counter is there at all just now: the fair for two weeks, the snow for two months, the bonnets for one night. */
export const vardir = (id: string, m: number): boolean => (id === "bulusma" ? meetNow(m) : id === "luna" ? lunaGunu(m) : id === "kar" ? isWinter(m) : true);

// ---- with one's own hands (ui/el.ts) -------------------------------------------------------------------------------------------------------------------------------------------------------
export type DisBench = { oyun: "bilardo" | "basket" | "yaris" | "kulac" | "kurek" | "vapur" | "tirtil" | "nisan"; ad: string; zor: number; el: number; karsi?: { id: string; ad: string; look: Look } };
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
export const DIS = new Set(["jeton", "konsol", "pota", "sandal", "luna", "kar"]);
export function disSheets(w: World, id: string): Sheet {
  return id === "jeton" ? jetonSheet(w) : id === "konsol" ? konsolSheet(w) : id === "pota" ? potaSheet(w) : id === "sandal" ? sandalSheet(w) : id === "luna" ? lunaSheet(w) : karSheet(w);
}
export function disPress(w: World, svc: string, id: string): string {
  const [k, v] = id.split(":"),
    el = v === undefined ? null : Number(v);
  if (svc === "konsol") return konsolPress(w, id);
  if (svc === "pota") return potaPress(w, id);
  if (svc === "sandal") return sandalPress(w, id, ask(w));
  if (svc === "luna") return lunaPress(w, id, ask(w));
  if (svc === "kar") return karPress(w, id, ask(w));
  if (k === "kupayaz" || k === "kupacekil") return kupaPress(w, k);
  if (k === "bilardo" || k === "bilardozar") return bilardoOyna(w, k === "bilardo" ? el : null);
  if (k === "masa") return bilardoCalis(w, el);
  if (k === "vapur" || k === "tirtil") return makine(w, k, el);
  return k === "net" ? net(w, v) : "";
}
/** What stands on counters that were there before: above what they had, and below it. */
const EK = new Set(["deniz", "sikkale", "kahve", "halisaha", "bulusma"]);
export function disEk(w: World, id: string, v: Sheet): Sheet {
  if (!EK.has(id) || v.closed) return v;
  const once: Group[] = id === "kahve" ? kupaGrup(w, "tavla") : id === "halisaha" ? kupaGrup(w, "saha") : [],
    sonra: Group[] = id === "deniz" ? suGrup(w) : id === "sikkale" ? dalisGrup(w) : id === "bulusma" ? [yarisGrup(w)] : [];
  return once.length || sonra.length ? { ...v, groups: [...once, ...v.groups, ...sonra] } : v;
}
export function disEkPress(w: World, svc: string, id: string): string | null {
  if (!EK.has(svc)) return null;
  const [k, v] = id.split(":");
  if (k === "kupayaz" || k === "kupacekil") return kupaPress(w, k);
  if (svc === "bulusma" && (k === "yaris" || k === "yariszar")) return yarisYap(w, k === "yaris" && v !== undefined ? Number(v) : null);
  if (svc === "sikkale" && k === "dalis") return dalisBasla(w, ask(w));
  return svc === "deniz" && ["kulac", "kulaczar", "havlu", "krem"].includes(k) ? suPress(w, id) : null;
}
