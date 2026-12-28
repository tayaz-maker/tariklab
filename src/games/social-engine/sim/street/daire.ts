// The office for foreigners of the other country, and the long visa that leads to it. What one may ask for is in world/oturum.ts; here one's life is held against
// it (`halim`), a number is drawn, one waits for it to come up, and hands in a file. While it is looked at the stamp in the passport lets one stay, though not come
// back in; the answer comes by letter some weeks later, and by then everything has to be true still. A quarter abroad gets the counter by having the house for it
// (areas/index.ts: `<prefix>daire`).
import type { World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, pick2, rint2, rnd2 } from "../../core/rng.ts";
import { tl } from "../../core/money.ts";
import { plUcret, zlotyde } from "../../core/para.ts";
import { isUlkesi } from "../money/varsova.ts";
import { IZINLER, type Hal, type Izin } from "../../world/oturum.ts";
import { DAIRE } from "../../world/street/daire.ts";
import { semtinden } from "../../world/areas/index.ts";
import type { UlkeId } from "../../world/ulke.ts";
import { hold } from "../body/vice.ts";
import type { Group, View } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { eksikler, izinOf, suresi } from "../oturum.ts";
import { text } from "../phone.ts";
import { bump } from "../stats.ts";
import { burasi, evSemti, ulkesi } from "../yer.ts";
import { seviyeNo } from "./lehce.ts";
import { ageOf } from "../work/career.ts";
import { nikahAl, nikahGrup } from "../family/wedding.ts";
import { GURBET } from "../../world/street/gurbet.ts";
import { pasaportAl, pasaportGrup, vatandasOldu } from "./gurbet.ts";
import { damgalandin, hakki, yurdu } from "./sinir.ts";

export const HEP = 1e9;
const YIL = 365;
/** About what people in and around Warsaw earned in 2017, gross, in a year. */
const ORTALAMA_ZL = 12 * 5300;
const GISE_DK = 5, SON_NO = 92;
const buUlke = (w: World): UlkeId => ulkesi(burasi(w));
const ymd = (m: number): number => ((q) => q.y * 10000 + q.mo * 100 + q.d)(dateOf(m));
/** A fee as the law names it, in what the game keeps its sums in. It does not grow with the prices: the law was not written again. */
export const harcTl = (w: World, q: Izin): number => Math.round(q.harc[1] === "PLN" ? q.harc[0] / zlotyde(minuteOf(w)) : q.harc[1] === "EUR" ? q.harc[0] * w.eco.eur : q.harc[0]);
/** Days without a break up to today on permits of some kind, in years. Whatever held on the day a file was handed in holds until it is read. */
function kesintisiz(w: World, olur: (q: Izin) => boolean, m: number): number {
  const l = [...(w.player.ucus?.gecmis ?? [])].filter(([id]) => olur(izinOf(id) ?? IZINLER[0]) && izinOf(id)).sort((a, b) => b[1] - a[1]), dosya = w.player.ucus?.basvuru;
  let bas = dayOf(m) + 1;
  for (const [, a, b] of l) if ((b >= bas - 1 || (!!dosya && b >= dosya.g)) && a < bas) bas = a;
  return Math.max(0, dayOf(m) - bas + 1) / YIL;
}
/** One's life as it looks from behind the counter of a country. */
export function halim(w: World, ulke: UlkeId, m = minuteOf(w)): Hal {
  const p = w.player, u = p.ucus, k = (ad: string): boolean => (u?.kagit?.[ad] ?? 0) > m, es = p.love.stage === 4 ? p.love.who : null, burada = (q: Izin): boolean => q.ulke === ulke, is = p.career.job,
    subeler = (p.shop?.subeler ?? []).filter((b) => ulkesi(b.semt) === ulke && b.ready <= m);
  return {
    yurttas: [yurdu(w), ...(u?.cifte ? [u.cifte] : [])],
    kabul: k("kabul"), kayitli: k("kayitli"), isi: k("isi") || (!!is && !is.off && isUlkesi(is.post) === ulke), evi: ulkesi(evSemti(w)) === ulke,
    evli: es && ulkesi(semtinden(es)) === ulke ? (m - p.love.since) / DAY / YIL : undefined,
    yil: kesintisiz(w, (q) => burada(q) && q.tur !== "vize", m), ogrenciYili: kesintisiz(w, (q) => burada(q) && q.id.includes("ogrenci"), m),
    esIzni: kesintisiz(w, (q) => burada(q) && /\.(es|aile)$/.test(q.id) && q.tur === "gecici", m), surekli: kesintisiz(w, (q) => burada(q) && q.tur === "surekli", m),
    dil: yurdu(w) === ulke || !!p.dil?.b1,
    gelir: !!(p.career.job && !p.career.job.off) || !!p.shop || !!p.career.pension || p.fin.bank >= 4000,
    // each branch of one's own there has one person on its books; what the last day of them left, over a year, against what people there earn in one
    calisan: subeler.length, sirketGeliri: (subeler.reduce((v, b) => v + Math.max(0, b.ciro - b.gider), 0) * 300 * zlotyde(m)) / (ORTALAMA_ZL * plUcret(m)),
    sigorta: k("sigorta") || !!(p.career.job && !p.career.job.off && buUlke(w) === ulke), temiz: !p.law.sabika && !p.law.trial,
  };
}

// ---- a number, and its turn -----------------------------------------------------------------------------------------------------------------------------------
const acik = (m: number): boolean => dowOf(m) < 5 && todOf(m) >= hm(8) && todOf(m) < hm(16);
/** Which number is at the window. */
export const simdiki = (m: number): number => (todOf(m) < hm(8) ? 0 : Math.floor((todOf(m) - hm(8)) / GISE_DK) + 1);
/** The number the machine would give now: the later one comes, the more have come before. */
const verilecek = (w: World, m: number): number => simdiki(m) + 12 + Math.floor(hash(w.seed, dayOf(m), 971) * 8) + Math.floor(Math.max(0, todOf(m) - hm(8)) * 0.16);
const siram = (w: World, m: number): number => (w.player.ucus?.sira?.g === dayOf(m) ? w.player.ucus.sira.no : 0);
/** At the window: from when one's number comes up until the fifth after it. */
const sirasi = (no: number, m: number): boolean => no > 0 && simdiki(m) >= no && simdiki(m) < no + 6;
const gelecek = (no: number, m: number): number => Math.max(0, hm(8) + (no - 1) * GISE_DK - todOf(m));
const pick = (w: World, m: number): string => DAIRE.sub[Math.floor(hash(w.seed, dayOf(m), 972) * DAIRE.sub.length)];
const off = (why: string | false | undefined): { off?: string } => (why ? { off: why } : {});

export function daireView(w: World): View {
  const p = w.player, u = p.ucus, m = minuteOf(w), ulke = buUlke(w), no = siram(w, m), para = p.money + p.fin.bank, tod = todOf(m), h = hakki(w, ulke, m),
    lines: [string, string][] = [["Hakkın", !h ? "yok" : h.tur === "yurttas" ? "vatandaş" : h.son > HEP / 2 / DAY ? h.ad : `${h.ad}, ${dateText(h.son * DAY, false)} gününe kadar`], ...(u?.basvuru ? [["Dosyan", `${izinOf(u.basvuru.id)?.ad ?? ""}, inceleniyor`] as [string, string]] : [])],
    v = { title: "Yabancılar Dairesi", sub: DAIRE.sub[Math.floor(hash(w.seed, dayOf(m), 972) * DAIRE.sub.length)], lines };
  // before it opens there is the list on the bonnet of a car
  if (h?.tur !== "yurttas" && dowOf(m) < 5 && tod >= hm(5) && tod < hm(8)) return { ...v, sub: "Kapı kapalı, önünde kırk kişi. Aralarında bir liste dolaşıyor.", groups: [{ title: "Liste", note: no ? `Numaran ${no}. Kapı sekizde açılır.` : "Resmî değil ama herkes uyuyor.", actions: no ? [{ id: "bekle", label: `Kapıda bekle · ${gelecek(no, m)} dk` }] : [{ id: "liste", label: "Adını yazdır" }] }] };
  if (!acik(m)) return { ...v, closed: DAIRE.kapali, groups: [] };
  if (h?.tur === "yurttas") return { ...v, sub: yurdu(w) === "pl" ? pick(w, m) : DAIRE.vatandas, groups: [...(yurdu(w) === "pl" ? pasaportGrup(w) : []), ...nikahGrup(w)] };
  const groups: Group[] = [], numara = verilecek(w, m), k = (ad: string): boolean => (u?.kagit?.[ad] ?? 0) > m;
  if (sirasi(no, m)) {
    const hal = halim(w, ulke, m);
    groups.push({ title: "Dört numaralı gişe", note: u?.basvuru ? "Bir dosyan varken ikincisi alınmaz." : !k("foto") || !k("kopya") ? "Önce fotoğraf ve fotokopi. İkisi de salonda." : "Pani Beata sana bakıyor. Yani önündeki kâğıda.", actions: IZINLER.filter((q) => q.ulke === ulke && q.tur !== "vize" && u?.izin?.id !== q.id || (q.ulke === ulke && q.id === u?.izin?.id && q.gun > 0)).map((q) => {
      const e = eksikler(q.id, hal, ymd(m));
      return { id: `bas:${q.id}`, label: `${q.ad} · ${tl(harcTl(w, q))}`, ...off(u?.basvuru ? "dosyan inceleniyor" : e.length ? `${e[0]}${e.length > 1 ? ` ve ${e.length - 1} şey daha` : ""} ister` : !k("foto") ? "fotoğrafın yok" : !k("kopya") ? "fotokopin yok" : para < harcTl(w, q) ? "yetmiyor" : "") };
    }) });
  } else if (no && simdiki(m) < no) groups.push({ title: `Numaran ${no}`, note: `Ekranda ${simdiki(m)} yazıyor.`, actions: [{ id: "bekle", label: `Otur, bekle · ${gelecek(no, m)} dk` }] });
  else groups.push({ title: "Numara", note: no ? DAIRE.gecti : `Ekranda ${simdiki(m)} yazıyor.`, actions: [{ id: "numara", label: "Numara al", ...off(numara > SON_NO && DAIRE.bitti) }] });
  const ucret = (n: number): number => Math.max(1, Math.round(n / zlotyde(m)));
  groups.push({ title: "Salonda", actions: [
    { id: "foto", label: `Fotoğraf kabini · ${tl(ucret(30))}`, ...off(k("foto") ? "çekildi" : para < ucret(30) ? "yetmiyor" : "") }, { id: "kopya", label: `Fotokopi · ${tl(ucret(6))}`, ...off(k("kopya") ? "hazır" : para < ucret(6) ? "yetmiyor" : "") },
    { id: "sigorta", label: `Sağlık sigortası, bir yıl · ${tl(ucret(560))}`, ...off(k("sigorta") ? "geçerli" : para < ucret(560) ? "yetmiyor" : "") },
  ] });
  return { ...v, groups: [...groups, ...nikahGrup(w)] };
}
export function daireAct(w: World, action: string): string {
  const p = w.player, m = minuteOf(w), a = daireView(w).groups.flatMap((g) => g.actions).find((x) => x.id === action), u = (p.ucus ??= {}), [verb, id] = action.split(":"), ucret = (n: number): number => Math.max(1, Math.round(n / zlotyde(m)));
  if (!a || a.off) return a?.off ? `${a.off.replace(/^./, (c) => c.toLocaleUpperCase("tr"))}.` : "";
  if (verb === "plpas") return pasaportAl(w);
  if (verb === "nk") return nikahAl(w, id);
  if (verb === "liste" || verb === "numara") {
    // the earlier one is there, the nearer the top of the list one stands
    const no = verb === "liste" ? 2 + Math.floor((todOf(m) - hm(5)) / 18) + rint2(w, 0, 2) : verilecek(w, m);
    u.sira = { g: dayOf(m), no };
    return pick2(w, verb === "liste" ? DAIRE.liste : DAIRE.no).replace("{n}", String(no)).replace("{s}", String(simdiki(m)));
  }
  if (verb === "bekle") {
    const dk = Math.max(1, gelecek(siram(w, m), m));
    hold(w, "semt", dk);
    bump(p, "moral", -Math.min(6, dk / 30));
    return (p.house.laf = pick2(w, DAIRE.bekledin));
  }
  if (verb === "foto" || verb === "kopya" || verb === "sigorta") {
    if (!fromPurse(w, ucret({ foto: 30, kopya: 6, sigorta: 560 }[verb]), "eğlence")) return "Yetmiyor.";
    (u.kagit ??= {})[verb] = m + { foto: 180, kopya: 30, sigorta: YIL }[verb] * DAY;
    return DAIRE[verb];
  }
  const q = izinOf(id)!, dil = seviyeNo(w);
  if (!fromPurse(w, harcTl(w, q), "eğlence")) return "Yetmiyor.";
  const form = rnd2(w) < 0.42 - dil * 0.13;
  delete u.sira;
  delete u.kagit?.kopya;
  damgalandin(w, m);
  u.basvuru = { ulke: q.ulke, id, m: m + (q.tur === "yurttas" ? 120 + rint2(w, 0, 90) : 40 + rint2(w, 0, 50)) * DAY, g: dayOf(m) };
  if (form) {
    hold(w, "semt", 25);
    bump(p, "moral", -2);
  } else if (dil >= 2) bump(p, "moral", 2);
  const soz = [form ? pick2(w, DAIRE.yeniform) : dil >= 2 ? DAIRE.dilli : "", pick2(w, DAIRE.verdin)].filter(Boolean).join(" ");
  if (form) p.house.laf = soz;
  return soz;
}

// ---- the long visa ----------------------------------------------------------------------------------------------------------------------------------------------
/** At the travel agency, once a school (or, later, whoever else may) has written that one is expected (sim/play/dis.ts). */
export function dVizeGrup(w: World): Group[] {
  const p = w.player, m = minuteOf(w), q = izinOf("pl.vize")!, hal = halim(w, "pl", m), t = harcTl(w, q), e = eksikler(q.id, { ...hal, sigorta: true }, ymd(m));
  if (yurdu(w) !== "tr" || !hal.kabul || p.ucus?.izin) return [];
  return [{ title: "Uzun kalış vizesi", note: "Kabul yazın var. Seksen avro, sigorta dahil dosya, on beş gün.", actions: [{ id: "dvize", label: `Dosyayı ver · ${tl(t + 90)}`, ...off(p.ucus?.basvuru ? "bekleyen işin var" : (p.yol?.pas ?? 0) < m + 400 * DAY ? "pasaportun bir yıl daha geçerli olmalı" : e.length ? `${e[0]} ister` : p.money + p.fin.bank < t + 90 ? "yetmiyor" : "") }] }];
}
export function dVizeAct(w: World): string {
  const m = minuteOf(w), a = dVizeGrup(w)[0]?.actions[0];
  if (!a || a.off || !fromPurse(w, harcTl(w, izinOf("pl.vize")!) + 90, "eğlence")) return a?.off ? `${a.off.replace(/^./, (c) => c.toLocaleUpperCase("tr"))}.` : "Olmadı.";
  const u = (w.player.ucus ??= {});
  (u.kagit ??= {}).sigorta = m + YIL * DAY;
  u.basvuru = { ulke: "pl", id: "pl.vize", m: m + 15 * DAY, g: dayOf(m) };
  return DAIRE.dvize;
}

/** The letter. Everything that was true when the file was handed in has to be true when it is read. */
export function daireMinute(w: World, m: number): void {
  const u = w.player.ucus, b = u?.basvuru;
  if (!u || !b || m < b.m || todOf(m) < hm(9) || todOf(m) >= hm(18)) return;
  const q = izinOf(b.id)!, e = eksikler(q.id, halim(w, b.ulke, m), ymd(m)), g = dayOf(m);
  delete u.basvuru;
  if (e.length) {
    bump(w.player, "moral", -8);
    // two weeks to go in, if nothing else lets one stay; what is left of the ninety days may be used
    const h = hakki(w, b.ulke, m);
    if (h?.tur === "kisa" && u.girdi) u.girdi = { ulke: b.ulke, g, kisa: true };
    if (!h && u.girdi?.ulke === b.ulke) u.izin = { ulke: b.ulke, id: b.id, bit: m + 14 * DAY };
    return void text(w, "konsolos", DAIRE.ret.replace("{n}", e[0]));
  }
  if (q.tur === "yurttas") {
    u.cifte = b.ulke;
    delete u.izin;
    bump(w.player, "moral", 14);
    return void text(w, "konsolos", b.ulke === "tr" ? `${GURBET.yurttas}${vatandasOldu(w, ageOf(w), m)}` : DAIRE.yurttas);
  }
  const ilk = !u.gecmis?.some(([id]) => id === q.id), gun = suresi(q, ilk), son = gun ? g + gun : HEP;
  // the one before it ends where this one begins
  if (u.gecmis) u.gecmis = u.gecmis.map(([id, a, z]) => [id, a, z >= b.g ? g : z]);
  (u.gecmis ??= []).push([q.id, g, son]);
  u.izin = { ulke: b.ulke, id: q.id, bit: gun ? m + gun * DAY : HEP * DAY };
  bump(w.player, "moral", q.tur === "vize" ? 6 : 10);
  text(w, "konsolos", (q.tur === "vize" ? DAIRE.dgeldi : gun ? DAIRE.kabul : DAIRE.kabulsuz).replace("{ad}", q.ad).replace("{t}", dateText(son * DAY, false)));
}
