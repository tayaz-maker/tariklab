// Going from one quarter to another. A pier, a stop, a station: one asks there where it goes, pays, and the clock runs until one gets off at the
// other end. One quarter is lived in at a time. The one that is left goes to sleep as it stands: its people are "away", which is what the
// street has always called somebody across the water, and its cats, its dogs and whatever is parked there are put by until somebody comes back.
// Whoever lives in another quarter has a luck of their own (n.rg), so that a journey changes nobody's day at home; and every number of a journey
// comes from the life's own seed and the clock.
import type { Cat, Npc, World } from "../core/types.ts";
import { DAY, clockText, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { hash, hashStr } from "../core/rng.ts";
import { r2, tl } from "../core/money.ts";
import { CAT_NAPS, FIRST, HERE, isKnown } from "../world/district.ts";
import { SEMTLER, TRAMLA, gider, kapiTuru, kapilarOf, kayitOf, semtAdi, semtOf, semte, semtte, semtiGetir } from "../world/areas/index.ts";
import type { Kapi } from "../world/areas/semt.ts";
import { ELSEWHERE } from "../world/crime/turf.ts";
import { MBKAPI } from "../world/street/metrobus.ts";
import { ilOf, ilceOf, yolu } from "../world/turkiye.ts";
import { type RayYolu, durakAdi, semtRayi } from "../world/ulasim.ts";
import { ageOf } from "./work/career.ts";
import { makeNpc } from "./create.ts";
import { restoreStreet } from "./save-map.ts";
import type { View } from "./money/finance.ts";
import { DOCK, nextFerry } from "./street/ferry.ts";
import { yatiAct, yatiGrup } from "./play/ada.ts";
import { iskeleAct, iskeleGrup } from "./play/semtoyun.ts";
import { release, say, stir, till } from "./people/npc.ts";
import { TRAM_FARE, duraklar, hasPass } from "./street/tram.ts";
import { asGuest, lift } from "./street/misafir.ts";
import { sehirKapisi, ucDakika, ucakAct, ucakGrup, ucakVar, ucakView, ucakta } from "./street/ucus.ts";
import { type MbSefer, iadeAct, iadeGrup, iadeVar, mbBilet, mbDakika, mbSefer } from "./street/metrobus.ts";
import { bilet, sonraki } from "./street/otobus.ts";
import { hold } from "./body/vice.ts";
import { text } from "./phone.ts";
import { drivingBays, nameOf, park, roadNear, strangers } from "./street/wheels.ts";
import { adAl, adVer } from "./street/yeradi.ts";
import { burasi, evcilYerles, semtiOf, ulkesi, yerles } from "./yer.ts";

/** The gate one stands at; and, where it leads to many places, the page of one of them: `kapi:ulus`. */
export const kapiMi = (id: string): boolean => id === "kapi" || id.startsWith("kapi:");
/** More places than this are chosen from first, and only then the way of going there. */
const COK = 3;
/** Asleep with the rest of their quarter: until somebody comes. */
export const UYKU = 1e12;
/** The seat on a coach from one city to another, in the lira of 2017 (the game's own figure). */
const OTOBUS = 65;
/** How much longer it takes on foot, and what a minute of it takes out of one. */
const YAYA = 1.5;
const YORAR = 0.2;
/** What a car burns in a minute on the road, as a part of its tank. */
const YAKIT = 0.0035;

/** The stops of the tram that goes on to the next quarter: ways out as well, though what one does there is the tram's own page (street/tram.ts). */
export const tramKapilari = (w: World): Kapi[] => (TRAMLA[burasi(w)] ? duraklar().map((d) => ({ tur: "tramvay", ad: `${d.name} tramvay durağı`, x: d.x, y: 9.5 })) : []);
/** Where one gets off on the other side, and how long it takes. */
const TRAMDAN: Record<string, string> = { [FIRST]: "İskele Meydanı", kadikoy: "Altıyol" }, TRAM_DK = 10;
/** The way out the player is standing at. */
export function kapiAt(w: World): Kapi | undefined {
  const p = w.player;
  return [...kapilarOf(burasi(w)), ...tramKapilari(w)].map((k): [Kapi, number] => [k, Math.hypot(k.x - p.x, k.y - p.y)]).filter(([, d]) => d < 2.6).sort((a, b) => a[1] - b[1])[0]?.[0];
}
const ILE: Record<Kapi["tur"], string> = { iskele: "vapurla", durak: "otobüsle", metro: "metroyla", metrobus: "metrobüsle", tramvay: "tramvayla", otogar: "şehirlerarası otobüsle", havalimani: "uçakla", yaya: "yürüyerek" };
/** When the next one leaves from here. */
function kalkis(tur: Kapi["tur"], w: World, m: number): number {
  const tod = todOf(m);
  if (tur === "iskele") {
    const f = nextFerry(tod);
    return f < 0 ? -1 : dayOf(m) * DAY + f + DOCK - 1;
  }
  if (tur === "yaya") return m;
  if (tur === "durak") return sonraki(w, m);
  if (tur === "otogar") return Math.ceil((m + 1) / 60) * 60;
  if (tod < hm(6)) return -1;
  return m + 2 + Math.floor(hash(w.seed ^ 0x6a7, Math.floor(m / 10)) * (tur === "metro" ? 5 : 11));
}
/** The last one has left: and when the first one of the morning does. */
const bitti = (tur: Kapi["tur"]): string => `sefer bitti, ilki ${clockText(tur === "iskele" ? nextFerry(0) + DOCK - 1 : hm(6))}`;
type Sefer = { to: string; tur: Kapi["tur"] | "araba" | "dolmus"; kapi: number; at: number; dk: number; tl: number; off?: string; ray?: RayYolu; mb?: MbSefer };
/** The transport year is independent of the calendar of a life. A suburban train currently uses the metro scene. */
function trenle(w: World, m: number, to: string, k: Kapi): Sefer | null {
  const a = kayitOf(burasi(w))!, b = kayitOf(to)!, il = ilceOf(a.ilce)!.il;
  if (il !== ilceOf(b.ilce)!.il) return null;
  // Etimesgut has two distinct entrances on the street. A transfer must not start on the other side of town.
  const binis = a.id === "etimesgut" ? k.tur === "durak" ? "Etimesgut" : a.istasyon : undefined;
  const y = semtRayi(il, a, b, binis);
  if (!y) return null;
  const there = kapilarOf(to), g = there.findIndex((q) => q.tur === rayKapisi(to, y.duraklar.at(-1))), at = kalkis("metro", w, m),
    tl = ageOf(w) >= 65 ? 0 : r2(TRAM_FARE * (1 + 0.5 * (y.bin - 1)));
  return { to, tur: y.hatlar.every((h) => h.tur === "tramvay") ? "tramvay" : "metro", kapi: Math.max(0, g < 0 ? there.findIndex((q) => q.tur === "durak") : g), at, tl, ray: y,
    dk: Math.round(y.dk), off: at < 0 ? bitti("metro") : w.player.money < tl ? "paran yetmiyor" : undefined };
}
const rayKapisi = (to: string, son?: string) => to === "etimesgut" && son === "Etimesgut" ? "durak" : "metro";

function rayAdi(y: RayYolu): string {
  const t = y.hatlar[0].tur;
  if (y.hatlar.some((h) => h.tur !== t)) return "aktarmalı";
  return { tramvay: "tramvayla", metro: "metroyla", banliyo: "banliyöyle", funikuler: "fünikülerle" }[t];
}
// Direct sailings in the 2026–27 winter timetable. Only the piers in the game are listed.
// sehirhatlari.istanbul/tr/seferler · Karaköy is in Galata. Keep the game's existing clock and fares.
// A list is one through service in both directions. Branches with different calls stay separate.
const VAPURLAR = [
  [FIRST, "eminonu"], [FIRST, "besiktas"], // the fictional landing: across the water; to the rest of Kadıköy one takes the tram
  ["uskudar", "galata", "balat", "eyupsultan"], // Üsküdar–Haliç
  ["besiktas", "galata", "eyupsultan"], ["kadikoy", "eyupsultan"],
  ["kadikoy", "galata", "besiktas"], ["kadikoy", "eminonu"], ["uskudar", "eminonu"],
  ["ortakoy", "uskudar", "kadikoy"],
  ["eminonu", "besiktas", "ortakoy", "bebek", "sariyer"], // Rumelikavağı
  ["eminonu", "besiktas", "ortakoy", "bebek", "beykoz", "emirgan"], // Boğaz; Bebek–Anadolu Hisarı–Kanlıca–Emirgan (Beykoz lands at Kanlıca)
  ["eminonu", "besiktas", "kuzguncuk", "beykoz"],
  ["kadikoy", "besiktas", "sariyer"], ["beykoz", "uskudar"], ["beykoz", "sariyer"],
  ["eminonu", "adalar"], ["kadikoy", "adalar"], ["besiktas", "adalar"], ["maltepe", "adalar"], ["pendik", "adalar"],
  ["besiktas", "uskudar"], ["kartal", "adalar"], // passenger launches
];
export const istanbulVapuru = (a: string, b: string): boolean =>
  (a === "galata" && b === "eminonu") || (b === "kuzguncuk" && (a === "uskudar" || a === "sariyer")) ||
  VAPURLAR.some((hat) => hat.includes(a) && hat.includes(b));

/** How long the boats take, in minutes: about what the timetable says. By road the same way round the water would be hours. */
const VAPUR_DK: Record<string, Record<string, number>> = {
  [FIRST]: { eminonu: 25, besiktas: 25 },
  kadikoy: { eminonu: 20, besiktas: 25, galata: 20, uskudar: 15, ortakoy: 35, sariyer: 75, eyupsultan: 50, adalar: 55 },
  uskudar: { eminonu: 15, besiktas: 10, galata: 15, balat: 35, ortakoy: 15, eyupsultan: 45 },
  eminonu: { besiktas: 25, galata: 10, ortakoy: 30, bebek: 45, kuzguncuk: 30, sariyer: 75, adalar: 85 },
  besiktas: { galata: 20, ortakoy: 10, bebek: 25, kuzguncuk: 15, sariyer: 50, eyupsultan: 45, adalar: 100 },
  galata: { balat: 20, eyupsultan: 30 }, balat: { eyupsultan: 10 }, ortakoy: { bebek: 15, sariyer: 45 }, bebek: { sariyer: 30, beykoz: 15, emirgan: 25 },
  beykoz: { eminonu: 60, besiktas: 45, ortakoy: 35, uskudar: 40, kuzguncuk: 30, sariyer: 25, emirgan: 10 }, emirgan: { eminonu: 70, besiktas: 55, ortakoy: 45 },
};
const vapurDk = (a: string, b: string): number | undefined => VAPUR_DK[a]?.[b] ?? VAPUR_DK[b]?.[a];
/** For a street with two ways out, use the end facing the neighbour in both directions. Look it up again on arrival, after loading the map. */
const YAYA_YONU: Record<string, Record<string, string>> = {
  eminonu: { sultanahmet: "Gülhane", balat: "Unkapanı", karagumruk: "Unkapanı" },
  sultanahmet: { eminonu: "Sirkeci", balat: "Sirkeci", karagumruk: "Çemberlitaş" },
  balat: { eminonu: "Fener", sultanahmet: "Fener", karagumruk: "Ayvansaray" },
  karagumruk: { eminonu: "Fatih", sultanahmet: "Fatih", balat: "Tekfur Sarayı" },
  ortakoy: { besiktas: "Çırağan", bebek: "Kuruçeşme" },
};
const yayaYonu = (yer: string, to: string, k: Kapi): boolean => k.tur === "yaya" && k.ad.startsWith(YAYA_YONU[yer]?.[to] ?? "");
/** Where one can go from this gate, how, and why not just now. */
export function seferler(w: World, k: Kapi): Sefer[] {
  const p = w.player,
    m = minuteOf(w),
    from = kayitOf(burasi(w))!.ilce,
    free = ageOf(w) >= 65,
    out: Sefer[] = [];
  for (const s of SEMTLER) {
    if (!gider(burasi(w), k, s)) continue;
    if (k.tur === "yaya" && !yayaYonu(burasi(w), s.id, k)) continue;
    if (k.tur === "tramvay") {
      const tl = free || hasPass(w, m) ? 0 : TRAM_FARE, at = kalkis("tramvay", w, m);
      out.push({ to: s.id, tur: "tramvay", kapi: 0, at, dk: TRAM_DK, tl, off: at < 0 ? bitti("tramvay") : p.money < tl ? "paran yetmiyor" : undefined });
      continue;
    }
    if (k.tur === "metrobus") {
      const q = mbSefer(w, m, s.id);
      if (q) out.push({ to: s.id, tur: k.tur, kapi: 0, at: q.at, dk: q.dk, tl: q.tl, mb: q, off: p.money < q.tl ? "kartında en uzun yolun parası olmalı" : undefined });
      continue;
    }
    if (k.tur === "iskele" && ilceOf(from)?.il === "istanbul" && !istanbulVapuru(burasi(w), s.id)) continue;
    // İzdeniz: both northern piers serve Konak. The crossing to Üçkuyular leaves from Bostanlı only.
    if (k.tur === "iskele" && ilceOf(from)?.il === "izmir") {
      const north = from === "karsiyaka";
      const south = north ? s.ilce : from;
      if ((!north && s.ilce !== "karsiyaka") || (south !== "konak" && south !== "balcova")) continue;
      if (north && south === "balcova" && k.ad !== "Bostanlı İskelesi") continue;
    }
    // where there is no way down to the trains on the map, one asks for them at the stop
    const ray = k.tur === "metro" || (k.tur === "durak" && (from === "etimesgut" || !kapilarOf(burasi(w)).some((q) => q.tur === "metro"))) ? trenle(w, m, s.id, k) : null;
    if (k.tur === "metro") {
      if (ray) out.push(ray);
      continue;
    }
    const y = yolu(from, s.ilce);
    const there = kapilarOf(s.id),
      kapi = Math.max(0, there.findIndex((q) => k.tur === "yaya" ? yayaYonu(s.id, burasi(w), q) : q.tur === k.tur));
    const at = kalkis(k.tur, w, m),
      yaya = k.tur === "yaya",
      fare = yaya ? 0 : y.uzak ? OTOBUS : free ? 0 : r2(y.bilet * TRAM_FARE);
    out.push({ to: s.id, tur: k.tur, kapi, at, dk: yaya ? Math.round(y.dk * YAYA) : (k.tur === "iskele" && vapurDk(burasi(w), s.id)) || y.dk, tl: fare, off: yaya && p.energy < 15 ? "bu yorgunlukla yürünmez" : at < 0 ? bitti(k.tur) : p.money < fare ? "paran yetmiyor" : undefined });
    if (k.tur === "durak" && !y.uzak && ulkesi(burasi(w)) === "tr") { // (nobody waits for eight people in Warsaw)
      const fiyat = r2(y.bilet * 3.5), dk = Math.max(10, Math.round(y.dk * 0.9));
      // A batch of passengers gathers at the stop. The last seat, never a timetable, starts the trip.
      const full = m + 2 + (Math.abs(w.seed) + Math.floor(m / 6) + kapi) % 4;
      out.push({ to: s.id, tur: "dolmus", kapi, at: full, dk, tl: fiyat, off: todOf(m) < hm(6) ? "şoför uyuyor" : p.money < fiyat ? "paran yetmiyor" : undefined });
    }
    if (ray) out.push(ray);
    const c = arabam(w);
    if (c && k.tur !== "iskele" && !yaya) {
      const dk = Math.round(y.dk * 0.8);
      out.push({ to: s.id, tur: "araba", kapi, at: m, dk, tl: 0, off: c.fuel < dk * YAKIT + 0.03 ? "depo yetmez" : undefined });
    }
  }
  return out;
}
/** One's own car or motorcycle, standing within a few steps. */
const arabam = (w: World) => w.player.cars.find((c) => c.how === "own" && !c.towed && !c.garaj && !c.usta && !c.rehin && c.k !== "scooter" && c.k !== "bisiklet" && Math.hypot(c.x - w.player.x, c.y - w.player.y) < 7);

/** Why somebody cannot set out just now, whatever the timetable says; "" if they can. */
export function engel(w: World): string {
  const p = w.player;
  if (w.over) return "artık bir yere gidemezsin";
  if (w.chase) return "arkanda polis varken durakta beklenmez";
  if (w.fight || p.held || p.sleepUntil > 0) return "şu an olmaz";
  if (w.yolcu?.bindi) return "önce yolcunu indir";
  if (p.house.yan) return "çocuk yanında; önce eve bırak";
  if (p.sok?.cek) return "elinde çekçek var; önce bırak";
  if (p.phone.gig) return "üstünde bir iş var; önce onu bitir";
  if (p.career.job?.in) return "mesaidesin";
  return "";
}

/** "Daramcık, Kadıköy"; and where a quarter is the middle of its district, "Kadıköy, İstanbul". */
const yeri = (id: string): string => {
  const d = ilceOf(kayitOf(id)!.ilce)!;
  return `${semtAdi(id)}, ${d.ad === semtAdi(id) ? ilOf(d.id)!.ad : d.ad}`;
};
export const seferAdi = (s: Sefer): string => s.tur === "araba" ? "kendi aracınla" : s.tur === "dolmus" ? "dolmuşla" : s.ray ? `${rayAdi(s.ray)} (${s.ray.hatlar.map((h) => h.ad).join(", ")})` : ILE[s.tur as Kapi["tur"]];
export function kapiView(w: World, yer = ""): View {
  if (yer === "ucak" || yer.startsWith("ucak:")) return ucakView(w, engel(w), yer.slice(5));
  const k = kapiAt(w),
    p = w.player,
    why = engel(w),
    all = k ? seferler(w, k) : [],
    yerler = [...new Set(all.map((s) => s.to))],
    // a city with many places: first where to, on a page of its own how
    cok = !yer && yerler.length > COK,
    l = yer ? all.filter((s) => s.to === yer) : all,
    m = minuteOf(w),
    line = (s: Sefer): string => `${yer ? "" : `${semtAdi(s.to)} · `}${seferAdi(s)} · ${s.dk} dk${s.tl ? ` · ${tl(s.tl)}` : ""}${s.tur === "dolmus" ? " · dolunca" : s.at > m ? ` · ${clockText(s.at)}` : ""}`,
    ride = k?.tur === "durak" && !why ? lift(w) : undefined,
    iller = [...new Set(l.map((s) => ilceOf(kayitOf(s.to)!.ilce)!.ad))];
  return {
    title: yer ? semtAdi(yer) : (k?.ad ?? "Yol"),
    sub: yer ? `${k?.ad ?? "Yol"} · neyle gideceğini seç.` : k?.tur === "metrobus" ? (todOf(m) < hm(6) ? MBKAPI.gece : MBKAPI.sub) : k && kapiTuru(k) === "tramvay" && k.tur === "metro" ? "Tramvayın geçişini bekle, sarı çizgiyi geçme." : k?.tur === "metro" ? "Yürüyen merdiven bugün çalışıyor. Sağda dur, solda acelesi olan var." : k?.tur === "tramvay" ? "Aynı vagon iki mahalleyi dolaşır. Zili duyan yer verir, duymayan yer kapar." : k?.tur === "yaya" ? "Sokak burada bitmiyor, yalnız adı değişiyor. Yokuş var, bilet yok." : k?.tur === "iskele" ? "Vapur tarifesi camda asılı; martılar tarifesiz çalışıyor." : k?.tur === "otogar" ? "Peronda anons var; ne dediğini kimse anlamadı, herkes doğru otobüse bindi." : "Tabelada saatler yazıyor. Otobüs de kendi saatini yazıyor.",
    lines: [["Buradasın", yeri(burasi(w))], ["Cebindeki", tl(p.money)]],
    groups: [...(!yer && k?.tur === "metrobus" && iadeVar(w) ? iadeGrup(w) : []), ...(cok ? [{ title: "Nereye?", actions: yerler.map((id) => {
      const q = all.filter((s) => s.to === id), dk = q.map((s) => s.dk), en = Math.min(...q.map((s) => s.tl));
      // one way of going there is no choice: it is taken at once
      if (q.length === 1) return { id: `git:${id}:${q[0].tur}`, label: `${semtAdi(id)} · ${seferAdi(q[0])} · ${q[0].dk} dk · ${en ? tl(en) : "ücretsiz"}${q[0].at < 0 ? "" : ` · ${clockText(q[0].at)}`}`, off: why || q[0].off };
      return { id: `go:kapi:${id}`, label: `${semtAdi(id)} · ${Math.min(...dk)}–${Math.max(...dk)} dk · ${en ? `en az ${tl(en)}` : "ücretsiz de var"}`, off: why || undefined };
    }) }] : iller.map((ad) => ({
      title: ad,
      actions: l.filter((s) => ilceOf(kayitOf(s.to)!.ilce)!.ad === ad).map((s) => ({ id: `git:${s.to}:${s.tur}`, label: line(s).replace(/^./, (c) => c.toLocaleUpperCase("tr")), off: why || s.off })),
    }))), ...(ride && l.length ? [{
      title: ride.n.title + " · “Bırakayım mı?”",
      note: ride.drank ? "İçki kokusu geliyor. “İki kadeh içtim.”" : `“Yer var, çantanı da arkaya atarız.”${cok ? " Yukarıdan gideceğin semti seç, teklif orada." : ""}`,
      actions: [...(cok ? [] : l.filter((s) => s.tur === "durak")).map((s) => ({ id: `git:${s.to}:misafir:${ride.n.id}`, label: `${semtAdi(s.to)} · Arabaya bin` })),
        { id: "binme:" + ride.n.id, label: ride.drank ? "İçmişsin. Ben binmem, sen de sürme." : "Sağ ol, burada bekleyeceğim." }],
    }] : []), ...(!yer && k?.tur === "metrobus" && !iadeVar(w) ? iadeGrup(w) : []), ...(!yer && k && !why && ucakta(k) && ucakVar(w) ? ucakGrup(w) : []), ...(!yer && k && !why ? yatiGrup(w) : []), ...(!yer && !why && k?.tur === "iskele" && burasi(w) === FIRST ? iskeleGrup(w) : [])],
    closed: l.length || (!yer && k && !why && yatiGrup(w).length) ? undefined : "Buradan şimdilik bir yere sefer yok.",
  };
}
export function kapiAct(w: World, action: string): string {
  const [verb, to, tur, kim] = action.split(":"),
    k = kapiAt(w),
    ride = k?.tur === "durak" && (tur === "misafir" || verb === "binme") ? lift(w) : undefined,
    guest = ride && ride.n.id === kim && tur === "misafir" ? ride : undefined,
    s = verb === "git" && k ? seferler(w, k).find((q) => q.to === to && q.tur === (guest ? "durak" : tur)) : undefined,
    why = engel(w),
    p = w.player,
    m = minuteOf(w);
  if (!why && ride && verb === "binme" && ride.n.id === to) {
    p.done.birakayim = dayOf(m);
    return ride.drank ? "Anahtarı cebine koydu. “Haklısın, birlikte bekleyelim.”" : "“Peki, görüşürüz.”";
  }
  if (verb === "uc" || verb === "ub" || verb === "ui" || verb === "uv") return k && ucakta(k) && (!why || verb !== "uc") ? ucakAct(w, action) : `Olmaz: ${why || "durakta değilsin"}.`;
  if (verb === "yati" && k && !why) return yatiAct(w, to);
  if (verb === "iade" && k?.tur === "metrobus") return iadeAct(w);
  if (verb === "tur" && k?.tur === "iskele" && !why && burasi(w) === FIRST) return iskeleAct(w, to);
  if (!s) return "Öyle bir sefer yok.";
  if (guest) Object.assign(s, { at: m, dk: Math.round(s.dk * 0.8), tl: 0, off: undefined });
  if (why || s.off) return `Olmaz: ${why || s.off}.`;
  // it is asked for as one sets out, and is long here by the time one arrives
  if (!isKnown(to)) semtiGetir(to).catch(() => undefined);
  const c = s.tur === "araba" ? arabam(w) : undefined;
  p.money = r2(p.money - s.tl);
  p.routine.on = false;
  hold(w, "yolda", s.at + s.dk - m);
  if (s.tur === "yaya") p.energy = Math.max(3, p.energy - s.dk * YORAR);
  if (c) c.fuel = Math.max(0.02, c.fuel - s.dk * YAKIT);
  w.yolda = { to, how: c ? `araba:${c.id}` : s.tur, at: s.at + s.dk, kapi: s.kapi, nerden: burasi(w) };
  if (s.ray) w.yolda.ray = { hat: s.ray.hatlar.map((h) => h.ad).join(" · "), renk: s.ray.hatlar[0].renk, d: s.ray.duraklar.map(durakAdi) };
  if (s.tur === "tramvay" && !s.ray) {
    w.yolda.ray = { hat: "TRAMVAY", renk: "#c8283a", d: tramDuraklari(w, to) };
    p.done.tram = 1;
    p.done.bindi = (p.done.bindi ?? 0) + 1;
  }
  if (guest) {
    p.done.birakayim = dayOf(m);
    asGuest(w, guest);
  } else if (s.tur === "durak") w.yolda.bus = bilet(w, s.at, s.tl);
  if (s.mb) {
    w.yolda.bus = mbBilet(w, s.mb);
    w.yolda.ray = { hat: "METROBÜS", renk: "#c8232f", d: s.mb.y.d };
  }
  if (s.tur === "dolmus") {
    w.yolda.bus = { ...bilet(w, s.at, s.tl), yer: "koltuk", kalabalik: true, dolmus: { ilk: 8 - (s.at - m), basla: m } };
  }
  p.done.yolda = (p.done.yolda ?? 0) + 1;
  if (s.mb) return `${semte(to)} gidiyorsun. Biniş ${s.mb.y.d[0]}, iniş ${s.mb.y.d.at(-1)}, ${s.mb.y.n} durak.`;
  return `${semte(to)} gidiyorsun. ${s.ray ? `Biniş ${durakAdi(s.ray.duraklar[0])}, iniş ${durakAdi(s.ray.duraklar.at(-1)!)}. ` : ""}Varış ${clockText(w.yolda.at)}.`;
}
/** What it calls at on the way: out of Daramcık by its western end, past the fountain and the terminus, to the Altıyol; and back. */
function tramDuraklari(w: World, to: string): string[] {
  const l = duraklar(), i = l.reduce((a, d, j) => (Math.abs(d.x - w.player.x) < Math.abs(l[a].x - w.player.x) ? j : a), 0), son = l.findIndex((d) => d.name === TRAMDAN[burasi(w)]);
  if (to !== FIRST) return [...l.slice(0, i + 1).reverse().map((d) => d.name), "Ayrılık Çeşmesi", "Söğütlüçeşme", TRAMDAN[to]];
  const ben = i <= son ? l.slice(i, son + 1) : l.slice(son, i + 1).reverse();
  return [...ben.map((d) => d.name), "Söğütlüçeşme", "Ayrılık Çeşmesi", "Martı", TRAMDAN[to]];
}
/** What the dark screen says meanwhile. */
export const yoldaSoz = (w: World): string => (w.yolda ? `${semtAdi(w.yolda.to)} yolunda` : "");

/** Once a week at most, the paper has a word on a quarter one has not been to yet. */
export function semtHaberi(w: World, m: number): void {
  const p = w.player;
  if (todOf(m) !== hm(11, 20) || dayOf(m) < 2 || p.held || m - (p.done.semtHaber ?? -1e9) < 7 * DAY) return;
  const s = SEMTLER.find((q) => q.haber && !p.done[`haber:${q.id}`] && !p.done[`semt:${q.id}`]);
  if (!s) return;
  p.done.semtHaber = m;
  p.done[`haber:${s.id}`] = 1;
  text(w, "gazete", s.haber!);
}
/** Half an hour before one gets off, the place one is going to wakes up, so that it is on its feet by then. */
export function yoldaMinute(w: World, m: number): void {
  const y = w.yolda;
  if (!y) return;
  if (w.player.held !== "yolda") {
    // something on the way has put an end to it
    w.yolda = null;
    return;
  }
  if (y.bus?.mb) mbDakika(w, m);
  else if (y.bus?.uc) ucDakika(w, m);
  else if (y.bus) {
    if (m < y.bus.kalkis) return;
    const d = y.bus.dolmus;
    if (m >= y.bus.kalkis + 4) {
      if (d) d.el ??= m;
      else y.bus.basti = true;
    }
    if (d?.el !== undefined && m >= d.el + 3) y.bus.basti = true;
  }
  if (burasi(w) !== y.to) {
    if (m < y.at - 35) return;
    if (!isKnown(y.to)) {
      // the line is slow today: the boat waits for it, and turns back if nobody answers
      if (m < y.at + 90) w.player.sleepUntil = Math.max(w.player.sleepUntil, m + 2);
      else {
        w.yolda = null;
        w.toast = { text: `${semte(y.to)} sefer kalkmadı. Bağlantı gelince yeniden dene.`, tick: w.tick };
      }
      return;
    }
    y.kapi = inilen(y);
    gec(w, y.to, y.kapi, y.how.startsWith("araba:") ? Number(y.how.slice(6)) : -1);
    // the last station on the board is where one gets off, when it is a stop of the tram on this map
    const inis = kapilarOf(y.to)[y.kapi]?.tur === "durak" ? HERE.hat?.duraklar.find(([, ad]) => ad === y.ray?.d.at(-1)) : undefined;
    if (inis) Object.assign(w.player, { x: inis[0], y: 9.5 });
    if (y.how === "tramvay" && y.nerden && TRAMLA[y.nerden] === y.to) {
      const d = duraklar().find((q) => q.name === TRAMDAN[y.to]);
      if (d) Object.assign(w.player, { x: d.x, y: 9.5 });
    }
  }
  if (m < y.at) return;
  w.yolda = null;
  const s = semtOf(burasi(w)),
    first = !!s && !(w.player.done[`semt:${burasi(w)}`] ?? 0);
  if (s) w.player.done[`semt:${burasi(w)}`] = 1;
  const text = first ? `${semtAdi(burasi(w))}, ${ilOf(kayitOf(burasi(w))!.ilce)!.ad}. ${s.imza.yer}` : `${semte(burasi(w))} vardın.`;
  say(w, m, text);
  w.toast = { text, tick: w.tick };
}

/** Where one gets off, by the way one came. Asked on arrival: a quarter one has never been to has not told of its gates while one sets out, and whoever
 *  first came by bus or by train used to be put down at the pier. */
function inilen(y: NonNullable<World["yolda"]>): number {
  const l = kapilarOf(y.to), at = (tur: Kapi["tur"]): number => l.findIndex((q) => q.tur === tur), h = y.how,
    uzak = !!y.nerden && ilceOf(kayitOf(y.nerden)!.ilce)?.il !== ilceOf(kayitOf(y.to)!.ilce)?.il,
    tur = h === "havalimani" ? sehirKapisi(y.to) : h === "metro" || h === "tramvay" ? rayKapisi(y.to, y.ray?.d.at(-1)) : h === "metrobus" || h === "iskele" || h === "yaya" || h === "otogar" ? h : uzak ? "otogar" : "durak",
    g = h === "kamyon" ? y.kapi : h === "yaya" && y.nerden ? l.findIndex((q) => yayaYonu(y.to, y.nerden!, q))
      : h === "iskele" && y.to === "karsiyaka" && y.nerden === "balcova"
      ? l.findIndex((q) => q.tur === "iskele" && q.ad === "Bostanlı İskelesi") : at(tur);
  return g >= 0 ? g : Math.max(0, tur === "metro" ? at("durak") : tur === "yaya" ? at("yaya") : y.kapi);
}
/** Be in another quarter from this minute on: the one that is left is put to sleep, the other is woken. `car`: the vehicle one comes in. */
export function gec(w: World, to: string, kapi = 0, car = -1): void {
  const p = w.player,
    m = minuteOf(w),
    from = burasi(w);
  if (to === from || !isKnown(to)) return;
  const keep = (w.areas ??= {});
  if (p.seat) p.seat = null;
  const ad = adAl(w);
  keep[from] = { m, ad, cats: w.cats, dogs: w.dogs, street: w.street, kareli: w.kareli, cars: p.cars.filter((c) => c.x > 0 && c.id !== car).map((c) => [c.id, c.x, c.y]) };
  for (const c of p.cars) if (c.id !== car) Object.assign(c, { x: -999, y: -999, v: 0 });
  for (const n of w.npcs) if (semtiOf(n) === from && n.hidden !== "away") {
    release(w, n);
    Object.assign(n, { hidden: "away", path: [], pi: 0, goal: null, act: till("away", UYKU), tram: null });
    n.rides = undefined;
  }
  p.house.sokak = undefined;
  p.house.guest = null;
  p.on = null;
  Object.assign(w, { chats: [], convo: null, spots: {}, olay: null });
  delete w.taksi;
  if (to === FIRST) delete w.place;
  else w.place = to;
  yerles(w);
  if (to === FIRST) delete w.turf[ELSEWHERE];
  else w.turf[ELSEWHERE] = { ...w.turf.carsi, who: "", grip: 0 };

  const back = keep[to];
  delete keep[to];
  if (!Object.keys(keep).length) delete w.areas;
  if (!back && to !== FIRST) {
    settle(w, to);
    say(w, m, `${semtte(to)} seni kimse tanımıyor. Şimdilik.`);
  } else if (to !== FIRST) settle(w, to);
  adVer(w, from, to, ad, back, m);
  w.cats = back?.cats ?? catsOf(w, to, m);
  w.dogs = back?.dogs ?? (to === FIRST ? undefined : []); // the three of the street are Daramcık's
  if (!w.dogs) delete w.dogs;
  evcilYerles(w);
  w.street = back?.street ?? [];
  if (!back && to !== FIRST) strangers(w, w.street, dayOf(m));
  w.kareli = back?.kareli;
  if (!w.kareli) delete w.kareli;
  for (const [id, x, y] of back?.cars ?? []) {
    const c = p.cars.find((q) => q.id === id);
    if (c && c.id !== car) Object.assign(c, { x, y });
  }
  for (const n of w.npcs) if (semtiOf(n) === to && n.hidden === "away" && n.act.until >= UYKU) wake(w, n, m);
  const k = kapilarOf(to)[kapi] ?? kapilarOf(to)[0];
  Object.assign(p, { x: k.x, y: k.y, fx: 0, fy: 1, mx: 0, my: 0 });
  const mine = p.cars.find((c) => c.id === car);
  if (mine) {
    drivingBays(w);
    const [x, y] = roadNear(mine.k, k.x, k.y);
    const spot = park(w, mine, x, y, [mine.a, 0, Math.PI / 2], 14);
    if (!spot) say(w, m, `${nameOf(mine)} dar bir yere girdi.`);
    [mine.x, mine.y, mine.a] = spot ?? [x, y, mine.a];
    mine.v = 0;
  }
  if (back) restoreStreet(w, true);
  stir();
}
/** Everybody at their own door, as on the morning after a year that was told: the hour decides what they do next. */
function wake(w: World, n: Npc, m: number): void {
  Object.assign(n, { x: 0, y: 0, hidden: n.home, path: [], pi: 0, goal: null, commuted: -1, mealDay: -1, mealMask: 0, hunger: 20 + (n.hunger % 11) });
  n.act = till("rest", m + 1 + Math.floor(hash(w.seed, hashStr(n.id), m) * 14));
  n.tram = undefined;
  n.rides = undefined;
}
/** The people of a quarter nobody has been to yet, and whoever has come to one since somebody was there. */
function settle(w: World, id: string): void {
  const main = w.rng;
  for (const d of semtOf(id)?.kisiler ?? []) if (!w.npcs.some((n) => n.id === d.id)) {
    w.rng = Math.floor(hash(w.seed, hashStr(d.id), 611) * 0xffffffff) >>> 0;
    const n = makeNpc(w, d);
    n.area = id;
    n.rg = w.rng;
    n.act = till("away", UYKU);
    n.hidden = "away";
    // whoever has a house behind the same door has known it for years
    for (const o of w.npcs) if (o.area === id) {
      o.rel[n.id] = 4 + Math.floor(hash(w.seed, hashStr(o.id), hashStr(n.id)) * (o.home === n.home ? 40 : 18));
      n.rel[o.id] = 4 + Math.floor(hash(w.seed, hashStr(n.id), hashStr(o.id)) * (o.home === n.home ? 40 : 18));
    }
    w.npcs.push(n);
  }
  w.rng = main;
}
export { settle as yerlestir };
/** Somebody has come to a quarter while one was in it, or lay asleep in it: they are at their door like everybody else. */
export function tamamla(w: World, m: number): void {
  settle(w, burasi(w));
  for (const n of w.npcs) if (semtiOf(n) === burasi(w) && n.hidden === "away" && n.act.until >= UYKU) wake(w, n, m);
}
function catsOf(w: World, id: string, m: number): Cat[] {
  return (semtOf(id)?.kediler ?? []).slice(0, CAT_NAPS.length).map(([cat, name, coat], i) => {
    const [x, y] = CAT_NAPS[i];
    return { id: cat, name, coat, hx: x, hy: y, x, y, fx: 1, path: [], pi: 0, act: "nap", until: m + 5 + Math.floor(hash(w.seed, hashStr(cat), m) * 60) };
  });
}
