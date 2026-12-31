// The inner side of a day, put together: what is felt (duygu.ts), what is wanted and what is feared (heves.ts), a kitchen and whatever gives up at home
// (ev.ts), and what one's own hands are for (hobi.ts). All of them ask on the page of an evening (`career.at.k === "hal"`), and that page is laid out
// here; their counters are `hal`, `mutfak`, `tamirat` and `hobi`. It comes after the first screen (core/late.ts).
import type { Career, World } from "../../core/types.ts";
import { minuteOf } from "../../core/time.ts";
import { priced } from "../../core/money.ts";
import { HALLER, SAKIN, type Hal } from "../../world/body/duygu.ts";
import { AMACLAR, HUYLAR, KORKULAR } from "../../world/body/heves.ts";
import { KURSLAR, MIKROFON } from "../../world/play/hobi.ts";
import { TARIFLER } from "../../world/family/mutfak.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { Face, View } from "../work/career.ts";
import type { View as Sheet } from "../money/finance.ts";
import { ATTR_LABELS } from "../rpg.ts";
import { waysOf } from "../street/fame.ts";
import { bakimAct, bakimlar, duyguMinute, halOf, nedenler } from "./duygu.ts";
import { evAct, evMinute, evPress, evTale, mutfakSheet, tamiratSheet } from "../family/ev.ts";
import { amacAdim, amacSec, hevesAct, hevesMinute, hevesOf, hevesOwn, hevesView, huySec, istekSoz, istekYol, uygunlar } from "./heves.ts";
import { zanaatPress, zanaatSheet } from "../play/zanaat.ts";
import { erzakMinute } from "../street/karin.ts";
import { dersDo, dersKimle, dersNow, hobiAct, hobiDates, hobiMinute, hobiPress, hobiSheet, hobiTale, kac, mikCal, mikNow, type Kapi } from "../play/hobi.ts";
import { who } from "../people/told.ts";

type At = NonNullable<Career["at"]>;
/** Something comes up. `own`: nobody else can answer for this one. */
export const sor = (w: World, id: string, what: string, own = false): void => void (w.player.career.at = { k: "hal", id, m: minuteOf(w), what, step: 0, ...(own ? { score: 1 } : {}) });
const HEAD: Record<string, string> = { ocak: "Yolda", yangin: "Mutfak", tamir: "Tornavida", ders: "Ders" };
const taleOf = (at: At): Tale | undefined => evTale(at) ?? hobiTale(at);
export function halView(w: World): View | null {
  const p = w.player,
    at = p.career.at!,
    [k, a = ""] = at.id.split(":"),
    own: Face = { name: p.name, look: p.look };
  if (k === "amac" || k === "kork") {
    const v = hevesView(w, at);
    return v ? { k: "hal", who: own, ...v } : null;
  }
  const t = taleOf(at);
  if (!t) return null;
  const n = k === "ders" ? who(w, KURSLAR.find((q) => q.id === a)!.hoca) : undefined,
    say = (x: string): string => x.replaceAll("{arkadas}", who(w, dersKimle(at))?.title ?? "yanındaki");
  return { k: "hal", title: k === "ders" ? KURSLAR.find((q) => q.id === a)!.ad : (HEAD[k] ?? ""), who: n ? { name: n.title, look: n.look } : own, text: say(t.text), ways: waysOf(p, t.ways, say) };
}
/** What the player alone can answer: what one wants of a life, what one is afraid of, a pan on fire, an evening one has paid for. */
export const halOwn = (at: At): boolean => at.score === 1 || hevesOwn(at);
export function halAct(w: World, id: string, ok: boolean): string {
  const at = w.player.career.at!,
    [k] = at.id.split(":");
  w.player.career.at = null; // what comes of it may ask again
  w.player.done.hal = (w.player.done.hal ?? 0) + 1;
  return k === "amac" || k === "kork" ? hevesAct(w, at, Number(id), ok) : k === "ders" ? hobiAct(w, at, Number(id), ok) : evAct(w, at, Number(id), ok);
}
export function halMinute(w: World, m: number): void {
  if (m % 5) return;
  const ask = (id: string, what: string, own = false): void => sor(w, id, what, own);
  duyguMinute(w, m);
  hobiMinute(w, m);
  erzakMinute(w);
  evMinute(w, m, ask);
  hevesMinute(w, m, ask);
}
export const halDates = (w: World): { id: string; m: number; title: string; note: string; heavy?: boolean }[] => hobiDates(w);

// ---- doors with an hour (sim/work/career.ts) -------------------------------------------------------------------------------------------------------------------------
export const HAL_LABELS = ["Derse gir", "Mikrofona çık"];
export const halStop = (w: World): Kapi | null => dersNow(w) ?? mikNow(w);
export const halCall = (w: World): Kapi | null => {
  const h = w.player.hobi,
    k = h?.kurs && KURSLAR.find((q) => q.id === h.kurs!.id)!,
    l: Kapi[] = [
      ...(k ? [{ m: h!.kurs!.next, x: k.at[0], y: k.at[1], name: k.yer, label: HAL_LABELS[0] }] : []),
      ...(h?.f.mik ? [{ m: h.f.mik, x: MIKROFON.at[0], y: MIKROFON.at[1], name: MIKROFON.yer, label: HAL_LABELS[1] }] : []),
    ];
  return l.sort((a, b) => a.m - b.m)[0] ?? null;
};
/** The microphone is stood at with one's own hands (ui/play/el.ts); whoever is there by the routine leaves it to the dice. */
export const halDo = (w: World): string => (dersNow(w) ? dersDo(w, (id, what, own) => sor(w, id, what, own)) : mikNow(w) ? mikCal(w, null) : "");

// ---- the pages (sim/services.ts) --------------------------------------------------------------------------------------------------------------------------------
export const HAL = new Set(["hal", "mutfak", "tamirat", "hobi", "zanaat"]);
const saat = (h: number): string => (h >= 30 ? `${Math.round(h / 24)} gün` : h >= 1 ? `${Math.round(h)} saat` : "biraz");
function halSheet(w: World): Sheet {
  const p = w.player,
    h = hevesOf(w),
    k = halOf(p),
    d = k ? HALLER[k as Hal] : null,
    why = nedenler(w).filter((q) => q.g >= 3).slice(0, 5),
    g = amacAdim(w),
    dice = d ? Object.entries(p.duygu!.z).filter(([, v]) => Math.abs(v!) >= 0.01).map(([a, v]) => `${ATTR_LABELS[a as "irade"][0]} ${v! > 0 ? "+" : "−"}%${Math.round(Math.abs(v!) * 100)}`) : [],
    care = bakimlar(w),
    day = Math.floor(minuteOf(w) / 1440);
  return {
    title: d?.ad ?? SAKIN.ad,
    sub: d?.soz ?? SAKIN.soz,
    lines: [...why.map((q): [string, string] => [q.t, `${q.ad.toLocaleLowerCase("tr")} · ${saat(q.saat)}`]), ...(d && dice.length ? [["Zarda", dice.join(", ")] as [string, string]] : []), ...(d ? [["Başka", d.baska] as [string, string]] : [])],
    groups: [
      ...(care.length ? [{ title: "İyi gelen", note: d?.iyigelen, actions: care.map((c) => ({ id: c.id, label: c.label, not: c.not, ...(c.off ? { off: c.off } : {}) })) }] : []),
      { title: "Bu hafta canın istiyor", note: h.l.length ? "Olunca olur, olmayınca unutulur; borç değil." : "Şimdilik bir şey istemiyorsun. Yarın istersin.", lines: h.l.map((q): [string, string] => [istekSoz(w, q), istekYol(w, q) > 0 ? `yüzde ${Math.round(istekYol(w, q) * 20) * 5} tamam` : q.son - day <= 0 ? "bugün son" : `${q.son - day} gün`]), actions: [] },
      ...(h.hak ? [{ title: "Kendine bir iyilik", note: `Olan istekler: ${h.n}. Birini seç; sende kalır.`, actions: HUYLAR.filter((x) => !h.huy.includes(x.id)).map((x) => ({ id: `huy:${x.id}`, label: x.ad, not: x.t })) }] : h.huy.length ? [{ title: "Kendine yaptığın iyilikler", lines: h.huy.map((x): [string, string] => [HUYLAR.find((q) => q.id === x)!.ad, HUYLAR.find((q) => q.id === x)!.t]), actions: [] }] : []),
      g
        ? { title: `Hayattan: ${g.a.ad}`, note: g.a.soz, lines: g.a.adim.map(([t], i): [string, string] => [priced(t), i < g.st ? "oldu" : i === g.st ? "sırada" : "sonra"]), actions: [{ id: "degis", label: "Başka bir şey iste" }] }
        : { title: "Bu hayattan ne istiyorsun?", note: "Bir şey seçmek zorunda değilsin. Seçince yol biraz belli olur.", actions: (h.f.hepsi ? AMACLAR.filter((a) => !h.bitti.includes(a.id)) : uygunlar(w)).map((a) => ({ id: `amac:${a.id}`, label: a.ad, not: a.soz })).concat(h.f.hepsi ? [] : [{ id: "hepsi", label: "Hepsine bak", not: "On ayrı istek var; biri senin olabilir." }]) },
      ...(Object.keys(h.kork).length ? [{ title: "Üstüne yürünecekler", lines: Object.entries(h.kork).map(([id, q]): [string, string] => {
        const c = KORKULAR.find((x) => x.id === id)!;
        return [`${c.ad}. ${c.dogdu} ${c.ustune}`, `${q.n}/3`];
      }), note: "Yanında durdukça küçülür. Üçüncüden sonra bir akşam sorulur.", actions: [] }] : []),
      ...(h.bitti.length ? [{ title: "Vardıkların", lines: h.bitti.map((id): [string, string] => [AMACLAR.find((a) => a.id === id)!.ad, AMACLAR.find((a) => a.id === id)!.son]), actions: [] }] : []),
    ],
  };
}
export const halSheets = (w: World, id: string): Sheet => (id === "mutfak" ? mutfakSheet(w) : id === "tamirat" ? tamiratSheet(w) : id === "hobi" ? hobiSheet(w) : id === "zanaat" ? zanaatSheet(w) : halSheet(w));
export function halPress(w: World, id: string, action: string): string {
  if (id === "mutfak" || id === "tamirat") return evPress(w, action.replace(/^ocak:/, "pisir:"));
  if (id === "hobi") return hobiPress(w, action);
  if (id === "zanaat") return zanaatPress(w, action);
  const [k, a = ""] = action.split(":"),
    h = hevesOf(w);
  if (k === "bak") return bakimAct(w, a);
  if (k === "huy") return huySec(w, a);
  if (k === "amac") {
    delete h.f.hepsi;
    return amacSec(w, a);
  }
  if (k === "hepsi") {
    h.f.hepsi = 1;
    return "On ayrı hayat. Biri seninkine benziyor.";
  }
  if (k === "degis") {
    const g = h.amac;
    if (g && minuteOf(w) - g.m < 60 * 1440 && (h.f.degis ?? 0) >= 1) return "Daha yeni karar verdin. İnsan istediğini altmış günde bir değiştirir; daha sık değişiyorsa istek değildir.";
    h.amac = null;
    h.f.hepsi = 1;
    return "Bıraktın. Bırakmak da bir karardı; şimdi yeni bir tane.";
  }
  return "";
}

// ---- with one's own hands (ui/play/el.ts) ----------------------------------------------------------------------------------------------------------------------------
export type Tezgahta = { oyun: "ates" | "tel" | "kablo" | "ilmek" | "kare"; ad: string; zor: number; el: number; dinleyen?: boolean };
export const pan = (w: World, id: string): Tezgahta | null => {
  const t = TARIFLER.find((q) => q.id === id);
  return t ? { oyun: "ates", ad: t.ad, zor: t.zor, el: w.player.mutfak?.lv ?? 0 } : null;
};
export const bench = (w: World, id: string): Tezgahta | null => {
  const lv = kac(w.player, id === "sokak" ? "muzik" : id);
  return id === "muzik" ? { oyun: "tel", ad: "Bir türkü", zor: lv, el: 0 } : id === "sokak" ? { oyun: "tel", ad: "Kaldırımda", zor: lv, el: 4, dinleyen: true } : id === "tamir" ? { oyun: "kablo", ad: "Kapağın altı", zor: lv, el: lv }
    : id === "orgu" ? { oyun: "ilmek", ad: "İki şiş", zor: lv, el: lv } : id === "foto" ? { oyun: "kare", ad: "Üç kare", zor: lv, el: lv } : null;
};
export const stage = (w: World): Tezgahta => ({ oyun: "tel", ad: "Açık mikrofon", zor: Math.min(5, kac(w.player, "muzik") + 1), el: 8, dinleyen: true });
