// Whose counter this is. A barber is a barber everywhere, and the rules are written once; the page that opens in Konak bears the name of the house in Konak and
// of whoever stands there, and nobody from Daramcık answers behind it (world/street/burada.ts). It comes after the first screen (core/late.ts).
import type { Npc, World } from "../../core/types.ts";
import { hashStr } from "../../core/rng.ts";
import { type Building, BUILDINGS, SERVICES, SPOTS, isHere } from "../../world/district.ts";
import type { Service } from "../../world/plan.ts";
import { SEMTLER, semtAdi } from "../../world/areas/index.ts";
import { TABELA, TEZGAHTA } from "../../world/street/burada.ts";
import type { View } from "../money/finance.ts";
import { burasi, disarida } from "../yer.ts";

const buyuk = (t: string): string => t.replace(/^\p{L}/u, (c) => c.toLocaleUpperCase("tr"));
/** The ending that `eski` was, as this name takes it: "Cemil'in" and "Sevda'nın" are the same ending. A plain noun takes it without the apostrophe. */
export function ekli(ad: string, eski: string): string {
  const v = [...ad.toLocaleLowerCase("tr")].filter((c) => /[aeıioöuüâîûóąę]/.test(c)).at(-1) ?? "e", son = ad.at(-1)!.toLocaleLowerCase("tr"),
    acik = /[aeıioöuüâîûóąęy]/.test(son) && son !== "y", kalin = /[aıouâûóą]/.test(v), yuvarlak = /[oöuüûó]/.test(v),
    A = kalin ? "a" : "e", I = kalin ? (yuvarlak ? "u" : "ı") : yuvarlak ? "ü" : "i", D = /[çfhkpsşt]/.test(son) ? "t" : "d";
  // "sağlık ocağı", "diş hekimi": two words of which the second is the first one's
  const n = / /.test(ad) && /^\p{Ll}/u.test(ad) && acik ? "n" : "", y = n || (acik ? "y" : "");
  const ek = /^n?[ıiuü]n$/.test(eski) ? `${acik ? "n" : ""}${I}n` : /^[yn]?[ae]$/.test(eski) ? `${y}${A}` : /^[yn]?[ıiuü]$/.test(eski) ? `${y}${I}`
    : /^n?[dt][ae]$/.test(eski) ? `${n}${D}${A}` : /^n?[dt][ae]n$/.test(eski) ? `${n}${D}${A}n` : /^y?l[ae]$/.test(eski) ? `${acik ? "y" : ""}l${A}` : eski;
  return /^\p{Lu}/u.test(ad) ? `${ad}'${ek}` : `${ad}${ek}`;
}
const uzak = (b: Building, s: Service): number => Math.max(b.x0 - s.x, 0, s.x - b.x1) + Math.max(b.y0 - s.y, 0, s.y - b.y1);
/** The counter of that kind the player stands nearest to in this quarter. */
const hangisi = (w: World, id: string): Service | undefined => SERVICES.filter((s) => s.id === id && isHere(s)).sort((a, b) => Math.hypot(a.x - w.player.x, a.y - w.player.y) - Math.hypot(b.x - w.player.x, b.y - w.player.y))[0];
const evi = (s: Service): Building | undefined => [...BUILDINGS].sort((a, b) => uzak(a, s) - uzak(b, s))[0];
/** What the counter is called here; "" in Daramcık, whose names are the ones already written on the pages. */
export function buradaAd(w: World, id: string): string {
  if (!disarida(w) || (!TEZGAHTA[id]?.sozler.length && id !== "ibadet")) return "";
  const s = hangisi(w, id), semt = burasi(w), b = s && evi(s);
  if (!s) return "";
  if (id === "muhtar") return b && /Muhtarlığı/.test(b.name ?? "") && !/^Mahalle/.test(b.name!) ? b.name! : `${semtAdi(semt)} Muhtarlığı`;
  return TABELA[`${semt}:${id}`] ?? b?.name ?? "";
}
/** Whoever of this quarter works at it. */
export function buradaki(w: World, id: string): Npc | undefined {
  const s = hangisi(w, id), semt = burasi(w), b = s && evi(s);
  if (!s || !b) return undefined;
  const at = (q: Npc): number => {
    const j = q.job;
    if (!j || (q.area ?? "") !== semt) return 99;
    const p = j.spot ? SPOTS[j.spot] : undefined;
    // at the counter itself, or at a bench inside the house it is in
    return p ? (p.x >= b.x0 && p.x < b.x1 && p.y >= b.y0 && p.y < b.y1 && uzak(b, s) < 1 ? 0.5 : Math.hypot(p.x - s.x, p.y - s.y)) : j.door ? Math.hypot(j.door[0] + 0.5 - s.x, j.door[1] + 0.5 - s.y) : 99;
  };
  const l = w.npcs.map((q) => ({ q, d: at(q) })).filter((e) => e.d < 1.2).sort((a, c) => a.d - c.d);
  return l[0]?.q;
}
/** The name the street calls them by; "" where nobody of the quarter stands there. */
export const buradaKim = (w: World, id: string): string => buradaki(w, id)?.title ?? "";
/** Whether one looks in from the page only: the house has no room to walk into. */
export function odasiz(w: World, id: string): boolean {
  const s = disarida(w) ? hangisi(w, id) : undefined;
  return !!s && !evi(s)?.venue;
}
const ESKI = (ad: string): RegExp => new RegExp(`(?:${ad})(?!\\p{L})(?:['’](\\p{L}+))?`, "gu");
/** The same words as they are said here. */
export function buradaSoz(w: World, id: string, t: string): string {
  const q = TEZGAHTA[id];
  if (!t || !q || !disarida(w)) return t;
  let kim: string | undefined;
  for (const [ad, soy] of q.adlar) t = t.replace(ESKI(ad), (hep: string, ek: string | undefined, yer: number, tam: string) => {
    const yeni = soy ?? (kim ??= buradaKim(w, id) || q.is), bas = yer === 0 || /[.!?…:]["”']? ["“]?$/.test(tam.slice(0, yer)) || /["“]$/.test(tam.slice(0, yer));
    const soz = ek ? ekli(yeni, ek) : yeni;
    return bas && !/^\p{Lu}/u.test(soz) ? buyuk(soz) : soz;
  });
  return t;
}
/** The page of a counter, as it is in this quarter. */
export function burada(w: World, id: string, v: View): View {
  if (!disarida(w)) return v;
  if (id === "atm") {
    const s = hangisi(w, id), nerede = s?.label.split(" · ")[1];
    return { ...v, title: nerede ? `ATM · ${nerede}` : "ATM", sub: "Günün her saati açık. Kartın Daramcık Bankası'nın; makine kimin olduğuna bakmıyor." };
  }
  // one's own prayer at home is nobody's house of worship
  if (id === "ibadet") {
    const s = hangisi(w, id);
    return s && Math.hypot(s.x - w.player.x, s.y - w.player.y) < 4 ? { ...v, title: buradaAd(w, id) || v.title } : v;
  }
  const q = TEZGAHTA[id];
  if (!q) return v;
  const soz = (t: string): string => buradaSoz(w, id, t);
  let { title, sub } = v;
  if (q.sozler.length) {
    const semt = burasi(w), kim = buradaKim(w, id), n = (SEMTLER.findIndex((e) => e.id === semt) + hashStr(id)) % q.sozler.length;
    title = buradaAd(w, id) || soz(title);
    const karsila = q.sozler[n].replace(/\{kim\}/g, (_, yer: number, tam: string) => kim || (yer === 0 || /[.] $/.test(tam.slice(0, yer)) ? buyuk(q.is) : q.is));
    sub = [v.closed ? "" : karsila, q.saat ?? ""].filter(Boolean).join(" ") || karsila;
  } else {
    title = buyuk(soz(title));
    const pasaj = buradaAd(w, "pasaj") || "Pasaj";
    sub = buyuk(soz(sub.replace(ESKI("Sahaf Pasajı"), (_, ek: string | undefined) => (ek ? ekli(pasaj, ek) : pasaj))));
  }
  return {
    ...v, title, sub,
    ...(v.closed ? { closed: soz(v.closed) } : {}),
    groups: v.groups.map((g) => ({ ...g, title: soz(g.title), ...(g.note ? { note: soz(g.note) } : {}), actions: g.actions.map((a) => ({ ...a, label: soz(a.label), ...(a.off ? { off: soz(a.off) } : {}) })) })),
  };
}
