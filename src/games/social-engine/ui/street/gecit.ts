// The way from here to there, as it is looked at: which picture belongs to the journey one is on (render/yol), how fast the clock has to run for the
// picture to be over when one arrives, and a button for whoever has seen it. Nothing of a life is decided here, and nothing is written into it.
import type { Look, World } from "../../core/types.ts";
import { hash } from "../../core/rng.ts";
import { TPM, clockText, minuteOf, todOf } from "../../core/time.ts";
import { r2 } from "../../core/money.ts";
import { isWinter } from "../../core/season.ts";
import { faceLook } from "../../render/folk.ts";
import { RENK } from "../../render/otobus.ts";
import { PAINT } from "../../render/wheels.ts";
import { css } from "../../render/pix.ts";
import { ARKA } from "../../render/yol/duraklar.ts";
import { SURE, YOLU, ciz } from "../../render/yol/index.ts";
import { type Sahne, type Tur, gidilen, hizi } from "../../render/yol/kit.ts";
import { soforOf, taksiVaris } from "../../sim/street/dama.ts";
import { PL } from "../../world/street/dama.ts";
import { busPace } from "../../sim/street/otobus.ts";
import { duraklar, rideX } from "../../sim/street/tram.ts";
import { KINDS } from "../../sim/street/wheels.ts";
import { burasi, semtiOf } from "../../sim/yer.ts";
import { kapilarOf, kayitOf, semtAdi, semtOf } from "../../world/areas/index.ts";
import { MB_ARA } from "../../world/metrobus.ts";
import { HAVALAR, alanOf } from "../../world/havalimani.ts";
import { LAFLAR } from "../../world/street/laflar.ts";
import { MBLAF } from "../../world/street/metrobus.ts";
import { ilOf } from "../../world/turkiye.ts";

/** The part of the picture that belongs to the clock; what is left of it is getting off. */
const VARIS = 0.9,
  /** Where it begins for whoever has been watching the bus come in on the street. */
  KAPIDA = 0.115;
type Yol = { key: string; tur: Tur; m0: number; t0: number; T: number; q: Partial<Sahne>; canli?: (w: World) => { sayac?: number; agiz?: "ben" | "o"; yer?: string; uc?: Sahne["uc"] } };
type Hal = Yol & { t: number; s: number; son: number; atla: boolean; bitti: number; el: HTMLElement; cv: HTMLCanvasElement; soz: HTMLElement; duyuldu: boolean; ust: number; /** Seconds driven while the clock stood. */ bekle: number; /** What the meter last had to run up to. */ tl?: number };
let hal: Hal | null = null;
let tek: { key: string; m0: number } | null = null; // a journey already begun keeps its beginning
const saat = (w: World): number => minuteOf(w) + (w.tick % TPM) / TPM;
const buyuk = (t: string): string => t.charAt(0).toLocaleUpperCase("tr") + t.slice(1);
/** At most six stops are shown: the first, the last, and some between. */
const seyrek = (d: string[]): string[] => (d.length <= 6 ? d : Array.from({ length: 6 }, (_, i) => d[Math.round((i * (d.length - 1)) / 5)]));
/** Of the metrobus's many, rather those one can tell by what stands behind them (render/yol/duraklar.ts). */
const taninan = (d: string[]): string[] => { const l = d.filter((s, i) => i === 0 || i === d.length - 1 || ARKA[s]); return l.length < 4 ? seyrek(d) : seyrek(l); };
const HOW: Record<string, Tur> = { durak: "otobus", dolmus: "dolmus", taksi: "taksi", metro: "metro", metrobus: "metrobus", tramvay: "tramvay", iskele: "vapur", otogar: "otogar", yaya: "yaya", kamyon: "tasima", havalimani: "ucak" };

/** Seconds a journey with choices in it takes at its own pace (sim/street/otobus.ts), from one minute to another. */
function sureler(w: World, a: number, b: number): number {
  let s = 0;
  for (let m = Math.floor(a); m < b; m++) s += (Math.min(b, m + 1) - Math.max(a, m)) / busPace({ ...w, tick: w.tick + Math.round((m - minuteOf(w)) * TPM) });
  return s;
}
/** The journey one is on just now, by a name of its own, and the minute it ends: cheap, for it is asked with every picture. */
function simdi(w: World): { key: string; son: number } | null {
  const p = w.player, y = w.yolda;
  // (the bus that is still to come is on the street, and is waited for there)
  // a taxi to another quarter drives off in this one: the same passenger, the same picture
  if (p.held === "yolda" && y?.how === "taksi") return { key: `taksi|${(p.done.taksi ?? 1) - 1}|${y.to}`, son: y.at };
  if (p.held === "taksi" && w.taksi) return { key: `taksi|${p.done.taksi ?? 0}|${w.taksi.semt ?? w.taksi.ad}`, son: taksiVaris(w) };
  if (p.held === "yolda") return y && !(y.bus && !y.bus.mb && !y.bus.uc && saat(w) < y.bus.kalkis) ? { key: `${y.to}|${y.how}|${p.done.yolda ?? 0}`, son: y.at } : null;
  if (p.held === "tramvay") return p.ride && rideX(w) !== null ? { key: `tram|${p.ride.m0}`, son: p.ride.m1 } : null;
  return null;
}
const BANLIYO = new Set(["Marmaray", "B2", "Başkentray", "İZBAN"]);
/** Everything its picture needs that does not change on the way. */
export function journeyScene(w: World, key: string): Yol {
  const p = w.player, y = w.yolda, m = minuteOf(w), nerden = y?.nerden ?? burasi(w), il = ilOf(kayitOf(nerden)?.ilce ?? "kadikoy")?.id ?? "istanbul",
    l = w.npcs.filter((n) => semtiOf(n) === nerden && n.age >= 18), a = Math.floor(hash(w.seed, m, 77) * Math.max(1, l.length)),
    halk: Look[] = Array.from({ length: Math.min(6, l.length) }, (_, i) => l[(a + i * 5) % l.length].look),
    laf = (k: string): string[] => LAFLAR[k][Math.floor(hash(w.seed, m, 78) * LAFLAR[k].length)],
    ortak = { il, halk, ben: p.look, tohum: Math.floor(hash(w.seed, m, 79) * 9973) };
  if (tek?.key !== key) tek = { key, m0: m };
  const m0 = tek.m0;
  if (p.held === "tramvay" && p.ride) {
    const { a: i0, b: i1 } = p.ride, d = duraklar(), ara = Array.from({ length: Math.abs(i1 - i0) + 1 }, (_, i) => d[i0 + Math.sign(i1 - i0) * i].name);
    return { key, tur: "tramvay", m0: p.ride.m0, t0: 0, T: SURE.tramvay, q: { ...ortak, eski: il === "istanbul", renk: "#1fa39a", nereden: ara[0], nereye: ara.at(-1)!, hat: { ad: "TRAMVAY", renk: "#c8283a", duraklar: seyrek(ara) }, soz: laf("tramvay") } };
  }
  if (p.held === "taksi" || !y) return { key, tur: "taksi", m0, t0: 0, T: SURE.taksi, q: { ...ortak, o: w.taksi ? soforOf(w.taksi).look : undefined, nereye: w.taksi?.semt ? semtAdi(w.taksi.semt) : (w.taksi?.ad ?? ""), soz: laf("taksi") }, canli: (v) => ({ sayac: v.taksi?.ucret ?? v.yolda?.tl }) };
  const benim = y.how.startsWith("araba:") ? p.cars.find((c) => c.id === Number(y.how.slice(6))) : undefined,
    tur: Tur = y.how.startsWith("araba:") ? (benim && KINDS[benim.k]?.two ? "motor" : "araba") : y.how.startsWith("misafir:") ? "misafir" : (HOW[y.how] ?? "otobus"),
    ad = semtAdi(y.to), sehir = (id: string): string => ilOf(kayitOf(id)?.ilce ?? "")?.ad ?? id,
    q: Partial<Sahne> = { ...ortak, nereden: kapilarOf(nerden).find((k) => k.tur === y.how)?.ad ?? semtAdi(nerden), nereye: ad };
  if (tur === "otobus") q.renk = RENK[il] ?? RENK.istanbul;
  if (tur === "dolmus") q.renk = il === "istanbul" ? "#ffc21f" : "#3a7ad0";
  if (tur === "vapur") q.nereden = semtAdi(nerden);
  if (tur === "otogar") Object.assign(q, { nereden: sehir(nerden), nereye: sehir(y.to), soz: laf("otogar") });
  if (tur === "taksi") Object.assign(q, { o: soforOf({ who: (il === "varsova" ? PL : 0) + Math.floor(hash(w.seed, m, 80) * 4) })?.look, soz: laf("taksi") });
  if (tur === "araba" || tur === "motor") q.renk = css(PAINT[(benim?.col ?? 0) % PAINT.length]);
  if (tur === "misafir") {
    const host = w.npcs.find((n) => `misafir:${n.id}` === y.how);
    if (host) q.o = faceLook(host.id, host.look);
    q.renk = css(PAINT[(y.misafir?.araba ?? 3) % PAINT.length]);
  }
  // on the way to a place one hears what is said of it there
  const orali = semtOf(y.to)?.yolda;
  if (orali?.length && ["otobus", "dolmus", "metro", "tramvay", "vapur"].includes(tur)) q.soz = orali[Math.floor(hash(w.seed, m, 82) * orali.length)];
  // the suburban lines run under the open sky, past the town
  const ustte = !!y.ray && BANLIYO.has(y.ray.hat);
  if (y.bus?.mb) Object.assign(q, { soz: MBLAF[Math.floor(hash(w.seed, m, 83) * MBLAF.length)], yon: y.bus.mb.yon, dolu: y.bus.mb.dolu, kopru: y.bus.mb.kopru === undefined ? undefined : (y.bus.mb.kopru - y.bus.kalkis + MB_ARA / 2) / (y.bus.mb.in - y.bus.kalkis) });
  if (y.ray) Object.assign(q, { ...(ustte ? { banliyo: true } : {}), ...(y.ray.hat === "TRAMVAY" ? { eski: true } : {}), hat: { ad: y.ray.hat, renk: y.ray.renk, duraklar: y.bus?.mb ? taninan(y.ray.d) : seyrek(y.ray.d) }, nereden: y.ray.d[0], nereye: y.ray.d.at(-1), renk: y.ray.renk });
  // those that have something to choose on the way keep their own pace; the others take as long as their picture does
  if (y.bus?.uc) {
    const a = alanOf(y.bus.uc.a), b = alanOf(y.bus.uc.b), hv = HAVALAR[y.bus.uc.hava];
    return { key, tur: "ucak", m0, t0: 0, T: 60, q: { ...q, renk: hv.renk, nereden: a.ad, nereye: b.ad, sayac: undefined }, canli: (v) => {
      const u = v.yolda?.bus?.uc;
      return !u ? {} : { uc: { adim: u.adim, geri: !!u.geri, p: Math.max(0, Math.min(1, (saat(v) - u.bas) / Math.max(1, u.bit - u.bas))), hava: hv.ad, renk: HAVALAR[u.hava].renk, no: u.no, a: alanOf(u.a).kod, b: alanOf(u.b).kod, kalkis: clockText(u.kalkis), rotar: u.rotar && u.yap.includes("rotar") ? u.rotar : undefined, yap: u.yap, bavul: u.bagaj ? u.renk : undefined, cam: u.yer !== "koridor",
        uyku: !!u.uyku, sarsinti: u.sarsildi !== undefined && saat(v) - u.sarsildi < 5, gise: u.gise ? { ister: u.gise.sira[0], damga: u.gise.damga, dm: u.gise.m === undefined ? 0 : saat(v) - u.gise.m, soru: u.gise.soru } : undefined, pl: alanOf(u.adim === "giris" ? u.b : u.a).ulke === "pl", hat: u.geri ? undefined : u.adim === "sehir" ? b.hat && { ...b.hat, duraklar: [...b.hat.duraklar].reverse() } : a.hat } };
    } };
  }
  return { key, tur: ustte ? "tramvay" : tur, m0: y.bus ? y.bus.kalkis : m0, t0: y.bus?.mb ? 0 : y.bus || y.misafir ? KAPIDA : 0, q,
    T: y.bus ? sureler(w, y.bus.kalkis, y.bus.mb?.in ?? y.at) / (VARIS - KAPIDA) : y.misafir ? Math.max(5, (y.at - m0) / 2 / (VARIS - KAPIDA)) : SURE[ustte ? "tramvay" : tur],
    canli: y.bus?.mb ? (v) => ({ yer: v.yolda?.bus?.mb?.yer }) : tur === "misafir" ? () => ({ agiz: "o" }) : tur === "taksi" ? (v) => ({ sayac: v.yolda?.tl }) : undefined };
}
const STIL = `#gecit{position:absolute;inset:0;padding-top:var(--sat);overflow:hidden;background:#0d0820;animation:gecit-gel .28s steps(5)}
#gecit canvas{position:absolute;inset:0;display:block;width:100%;height:100%;image-rendering:pixelated}
#gecit.son{opacity:0;pointer-events:none;transition:opacity .26s steps(5)}
#gecit p{position:absolute;left:calc(12px + var(--sal));right:calc(112px + var(--sar));bottom:calc(14px + var(--sab));margin:0;width:fit-content;max-width:min(420px,100% - 124px - var(--sal) - var(--sar));padding:5px 10px;background:#110a24ec;border-left:4px solid var(--gold);font:600 14px/1.35 var(--sans)}
#gecit p:empty{display:none}
#gecit p b{color:var(--gold)}
#gecit button{position:absolute;right:calc(12px + var(--sar));bottom:calc(12px + var(--sab));min-width:84px;min-height:44px}
@keyframes gecit-gel{from{opacity:0}}
body.in-gecit #hud,body.in-gecit #sleep{visibility:hidden}
body.in-photo #gecit{display:none}
body.in-gecit #otobus{top:calc(10px + var(--sat));bottom:calc(12px + var(--sab));display:flex;flex-direction:column}
body.in-gecit #otobus.mb{top:var(--serit,10px)}
body.in-gecit #otobus header,body.in-gecit #otobus p{margin:0 auto;background:#110a24f2}
body.in-gecit #otobus footer:not([hidden]){margin-top:auto;padding-right:96px;flex-wrap:wrap;justify-content:flex-start}
body.in-gecit #otobus button{min-height:44px}
@media(prefers-reduced-motion:reduce){#gecit,#gecit.son{animation:none;transition:none}}`;

function ac(y: Yol): Hal {
  const el = document.createElement("section"), cv = document.createElement("canvas"), soz = document.createElement("p"), b = document.createElement("button");
  el.id = "gecit";
  el.setAttribute("aria-label", "Yolculuk");
  el.innerHTML = `<style>${STIL}</style>`;
  cv.setAttribute("aria-hidden", "true");
  soz.setAttribute("role", "status");
  b.type = "button";
  b.className = "btn";
  b.textContent = "Geç ▸▸";
  b.setAttribute("aria-label", "Yolculuğu geç");
  b.addEventListener("click", () => gecitAtla());
  el.append(cv, soz, b);
  document.getElementById("hud")!.after(el);
  document.body.classList.add("in-gecit");
  return { ...y, t: y.t0, s: 0, son: (YOLU[y.tur] * y.T) / SURE[y.tur], atla: false, bitti: -1, el, cv, soz, duyuldu: false, ust: 0, bekle: 0 };
}
function kapat(yumusak: boolean): void {
  const el = hal?.el;
  hal = null;
  document.body.classList.remove("in-gecit");
  if (!el) return;
  if (!yumusak) return el.remove();
  el.classList.add("son");
  setTimeout(() => el.remove(), 280);
}
/** On with it: the rest of the way in a moment. */
export function gecitAtla(): boolean {
  if (!hal || hal.bitti >= 0) return false;
  hal.atla = true;
  return true;
}
/** Whether the picture hides the street altogether, so that the street need not be drawn. */
export const gecitOrter = (): boolean => !!hal && hal.s > 0.4;
/** How many times faster than the street's own clock it has to run just now; null when there is no journey to look at, 0 while one gets off. */
export function gecitHizi(w: World): number | null {
  const y = hal;
  if (!y) return null;
  if (y.bitti >= 0) return 0;
  if (y.atla) return 900;
  if (w.yolda?.bus || w.yolda?.misafir) return null; // these have a pace of their own
  const kalan = Math.max(0, (simdi(w)?.son ?? 0) - saat(w)), sure = Math.max(0.12, (VARIS - y.t) * y.T);
  return Math.max(0.5, kalan / sure); // a minute of the game is a second at the street's pace
}
/** What there is to hear: the motor, and the rails. */
export const gecitSesi = (): { motor: string | null; hiz: number; ray: "" | "metro" | "tramvay"; ilk: boolean; tur: Tur } | null => {
  if (!hal) return null;
  const MOTOR: Partial<Record<Tur, string>> = { otobus: "panelvan", metrobus: "panelvan", dolmus: "panelvan", otogar: "panelvan", tasima: "panelvan", taksi: "araba", araba: "araba", misafir: "araba", motor: "motor" };
  const ilk = !hal.duyuldu;
  hal.duyuldu = true;
  return { motor: MOTOR[hal.tur] ?? null, hiz: hizi(hal.t) * 0.72, ray: hal.tur === "metro" || hal.tur === "tramvay" ? hal.tur : "", ilk, tur: hal.tur };
};
/** For the checks (ui/app.ts: `__se`). */
export const gecitHali = (): { tur: Tur; t: number; atla: boolean } | null => (hal ? { tur: hal.tur, t: hal.t, atla: hal.atla } : null);

/** One frame of it; without a life to look at (the title, the days that go by) it is put away. `dur`: something stands open before it and the clock waits; `sabit`: whoever looks has asked for less movement. */
export function gecit(w: World | null, dt: number, dur: boolean, sabit: boolean): void {
  if (!w) return hal ? kapat(false) : undefined;
  const y = w.over ? null : simdi(w);
  if (hal && hal.bitti < 0 && y?.key !== hal.key) {
    // arrived, or something came in between
    // (long before the picture could be over: then the clock has been put on, and there is nothing left to look at)
    const vardi = !y && !w.player.held && !w.over && !w.fight && hal.t > 0.5;
    if (vardi && !hal.atla && !sabit) {
      hal.bitti = 0;
      hal.el.querySelector("button")!.hidden = true;
    }
    else kapat(!sabit);
  }
  if (!hal && y) hal = ac(journeyScene(w, y.key));
  if (!hal) return;
  const h = hal, sn = Math.min(0.1, dt / 1000);
  h.s += sn;
  // there before the picture is (a taxi that had a clear road): it catches up, while the clock waits
  if (h.bitti >= 0 && h.t < VARIS) h.t = Math.min(VARIS, h.t + (sn * 3) / h.T);
  else if (h.bitti >= 0) {
    h.bitti += sn;
    h.t = Math.min(1, VARIS + (h.bitti / (h.T > 9 ? 0.7 : h.T * (1 - VARIS))) * (1 - VARIS));
    if (h.t >= 1) return kapat(true);
  } else if (y) {
    const m1 = w.yolda?.bus?.mb?.in ?? y.son, mb = w.yolda?.bus?.mb, hedef = mb
      // one waits on the platform until it comes in; then the picture goes as the minutes do, and what is walked afterwards is not looked at
      ? saat(w) < w.yolda!.bus!.kalkis ? KAPIDA * Math.max(0, 1 - (w.yolda!.bus!.kalkis - saat(w)) / 1.4) : KAPIDA + (VARIS - KAPIDA) * Math.min(1, 1 - sureler(w, Math.min(saat(w), m1), m1) / Math.max(0.5, (VARIS - KAPIDA) * h.T))
      : w.yolda?.bus?.uc ? VARIS * Math.min(1, (saat(w) - h.m0) / Math.max(1, m1 - h.m0))
      : w.yolda?.bus
      ? h.t0 + (VARIS - h.t0) * Math.min(1, 1 - sureler(w, saat(w), m1) / Math.max(0.5, (VARIS - KAPIDA) * h.T))
      : h.t0 + (VARIS - h.t0) * Math.min(1, (saat(w) - h.m0) / Math.max(1, m1 - h.m0));
    // it never goes back, and a stop asked for early is still driven up to
    h.t = Math.max(h.t, h.atla ? hedef : Math.min(hedef, h.t + (sn * 2.2) / h.T));
  }
  const px = Math.max(2, Math.floor(Math.min(innerWidth / 195, innerHeight / 186))), W = Math.ceil(innerWidth / px), H = Math.ceil(innerHeight / px);
  if (h.cv.width !== W || h.cv.height !== H) {
    h.cv.width = W;
    h.cv.height = H;
    // what is said on the way stands under the line and its stations, not on it (render/yol/kit.ts: hatSeridi)
    document.body.style.setProperty("--serit", `${px * (H < 230 ? 24 : 54) + (parseFloat(getComputedStyle(h.el).paddingTop) || 0)}px`);
    h.ust = Math.ceil((parseFloat(getComputedStyle(h.el).paddingTop) || 0) / px); // what of the top belongs to a notch
  }
  const m = minuteOf(w), yagmur = w.weather.kind === "rain" && m >= w.weather.from && m < w.weather.to, kis = isWinter(m), t = sabit ? 0.5 : h.t,
    canli = h.canli?.(w),
    // the meter has started before one looks at it, and stops where the fare is
    sayac = (h.tl = canli?.sayac ?? h.tl) === undefined ? undefined : r2(h.tl * (0.42 + 0.58 * Math.min(1, t / VARIS))).toFixed(2).replace(".", ",");
  if (dur && !sabit) h.bekle += sn * hizi(t); // somebody asks something: the clock stands, the road does not
  ciz(h.cv.getContext("2d")!, { nereden: "", nereye: "", ben: w.player.look, halk: [], il: "istanbul", tohum: 1, ...h.q, agiz: canli?.agiz, yer: canli?.yer, uc: canli?.uc, still: sabit, sayac, tur: h.tur, t, s: sabit ? 1 : h.s, hiz: hizi(t), yol: h.son * gidilen(t) + h.bekle * 260, son: h.son + h.bekle * 260, W, H, tod: todOf(m), yagmur, bulut: w.weather.kind === "cloudy", kar: yagmur && kis, kis, pay: h.ust });
  // what stands below: where to; and whatever has just been said to one (an inspector does not wait until one has arrived)
  const not = h.bitti < 0 && w.toast && w.tick - w.toast.tick < 60 * TPM && w.toast.text !== ilkSoz(h, w) ? w.toast.text : "", kendi = !!(w.yolda?.bus || w.yolda?.misafir),
    metin = kendi ? "" : not || `${h.q.hat ? `${h.q.hat.ad === "TRAMVAY" ? "Tramvay" : h.q.hat.ad} · ` : ""}${h.q.nereye ? buyuk(h.q.nereye) : ""}`;
  if (h.soz.textContent !== metin) h.soz.textContent = metin;
}
/** The words one set out with say no more than the picture does. */
let ilk: { key: string; soz: string } | null = null;
function ilkSoz(h: Hal, w: World): string {
  if (ilk?.key !== h.key) ilk = { key: h.key, soz: w.toast?.text ?? "" };
  return ilk.soz;
}
