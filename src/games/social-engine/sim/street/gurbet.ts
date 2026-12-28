// Whoever was born in Poland and is in Turkey: what lets them in, what lets them stay, and what they ask for on the telephone. The border itself, the ninety
// days and the letter with the answer are the same as the other way round (sim/street/sinir.ts, sim/street/daire.ts). It comes after the first screen.
import type { World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { zlotyde } from "../../core/para.ts";
import { hash, pick2, rint2 } from "../../core/rng.ts";
import { GURBET } from "../../world/street/gurbet.ts";
import { IZINLER } from "../../world/oturum.ts";
import { burasi, ulkesi } from "../yer.ts";
import { fromPurse } from "../money/estate.ts";
import { hold } from "../body/vice.ts";
import { text } from "../phone.ts";
import type { Group } from "../money/finance.ts";
import { eksikler, izinOf } from "../oturum.ts";
import { halim, harcTl } from "./daire.ts";
import { damgalandin, vizesiz, yurdu } from "./sinir.ts";

const off = (t: string | false | undefined): { off?: string } => (t ? { off: t } : {});
const para = (w: World): number => w.player.money + w.player.fin.bank;
const EVIZE_USD = 20, SIGORTA_TL = 420, PASAPORT_ZL = 140;

/** The visa on the telephone: three minutes and twenty dollars. */
export function evizeGrup(w: World): Group[] {
  const m = minuteOf(w), t = Math.round(EVIZE_USD * w.eco.usd);
  if (yurdu(w) === "tr" || vizesiz(m) || (w.player.ucus?.evize ?? 0) > m) return [];
  return [{ title: "E-vize", note: GURBET.evizeNot, actions: [{ id: "uv:evize", label: `${GURBET.evize} · ${tl(t)}`, ...off(para(w) < t && "yetmiyor") }] }];
}
export function evizeAl(w: World): string {
  const m = minuteOf(w), a = evizeGrup(w)[0]?.actions[0];
  if (!a || a.off || !fromPurse(w, Math.round(EVIZE_USD * w.eco.usd), "yol")) return "Yetmiyor.";
  (w.player.ucus ??= {}).evize = m + 180 * DAY;
  return GURBET.evizeAldin.replace("{t}", dateText(m + 180 * DAY, false));
}

// ---- the door for the citizens, in Warsaw ------------------------------------------------------------------------------------------------------------
export function pasaportGrup(w: World): Group[] {
  const m = minuteOf(w), y = w.player.yol, t = Math.round(PASAPORT_ZL / zlotyde(m)), acik = dowOf(m) < 5 && todOf(m) >= hm(8) && todOf(m) < hm(16);
  return [{ title: GURBET.daire.baslik, note: GURBET.daire.not, actions: [{ id: "plpas", label: `${GURBET.daire.dugme} · ${tl(t)}`, ...off(!acik ? "hafta içi 08:00–16:00" : y?.bas ? "basılıyor" : (y?.pas ?? 0) > m + 180 * DAY ? "geçerli" : para(w) < t && "yetmiyor") }] }];
}
export function pasaportAl(w: World): string {
  const m = minuteOf(w), a = pasaportGrup(w)[0].actions[0], y = w.player.yol;
  if (a.off || !y || !fromPurse(w, Math.round(PASAPORT_ZL / zlotyde(m)), "yol")) return a.off ? `${a.off.replace(/^./, (c) => c.toLocaleUpperCase("tr"))}.` : "Yetmiyor.";
  y.f.uzun = 1;
  y.bas = { k: "pasaport", m: m + 30 * DAY, ok: 1 };
  hold(w, "semt", 50);
  return (w.player.house.laf = GURBET.daire.aldi);
}

// ---- the file, in Turkey ----------------------------------------------------------------------------------------------------------------------------------
const ymd = (m: number): number => ((q) => q.y * 10000 + q.mo * 100 + q.d)(dateOf(m));
/** What can be asked for on the telephone by a guest who is in Turkey; nothing for anybody else. */
export function ikametler(w: World): { id: string; ad: string; alt: string; off?: string }[] {
  const m = minuteOf(w), u = w.player.ucus;
  if (yurdu(w) === "tr" || u?.cifte === "tr" || ulkesi(burasi(w)) !== "tr") return [];
  const hal = halim(w, "tr", m), sigortali = (u?.kagit?.sigorta ?? 0) > m;
  return [
    ...(sigortali ? [] : [{ id: "ikamet:sigorta", ad: GURBET.sigorta, alt: tl(SIGORTA_TL), ...off(para(w) < SIGORTA_TL && "yetmiyor") }]),
    ...IZINLER.filter((q) => q.ulke === "tr" && q.id !== u?.izin?.id).map((q) => {
      const e = eksikler(q.id, hal, ymd(m)), t = harcTl(w, q);
      return { id: `ikamet:${q.id}`, ad: q.ad, alt: `${tl(t)} · ${q.gun ? `en çok ${Math.round(q.gun / 365) || 1} yıl` : "süresiz"}`, ...off(u?.basvuru ? "dosyan inceleniyor" : e.length ? `${e[0]}${e.length > 1 ? ` ve ${e.length - 1} şey daha` : ""} ister` : para(w) < t && "yetmiyor") };
    }),
  ];
}
export function ikametAl(w: World, id: string): string {
  const a = ikametler(w).find((q) => q.id === id), m = minuteOf(w), u = (w.player.ucus ??= {}), q = izinOf(id.slice(7));
  if (!a || a.off) return a?.off ? `${a.off.replace(/^./, (c) => c.toLocaleUpperCase("tr"))}.` : "";
  if (id === "ikamet:sigorta") {
    if (!fromPurse(w, SIGORTA_TL, "eğlence")) return "Yetmiyor.";
    (u.kagit ??= {}).sigorta = m + 365 * DAY;
    return GURBET.sigortaOldu;
  }
  if (!q || !fromPurse(w, harcTl(w, q), "eğlence")) return "Yetmiyor.";
  damgalandin(w, m);
  u.basvuru = { ulke: "tr", id: q.id, m: m + (q.tur === "yurttas" ? 180 + rint2(w, 0, 120) : 20 + rint2(w, 0, 40)) * DAY, g: dayOf(m) };
  return `${pick2(w, GURBET.verdin)} ${GURBET.belge}`;
}
/** Turkey's own by now: whoever is a man under twenty-two is called up like the others; from that age on it counts as done (law 7179, article 43). */
export function vatandasOldu(w: World, yas: number, m: number): string {
  const p = w.player, a = p.service;
  if (p.bio.sex !== "e") return "";
  if (yas >= 22) {
    a.st = "yapti";
    return ` ${GURBET.askerYok}`;
  }
  Object.assign(a, { st: "", due: m + Math.round(60 + hash(w.seed, dayOf(m), 1117) * 90) * DAY });
  return ` ${GURBET.asker}`;
}
/** Every ten minutes: the passport that was asked for in Warsaw. */
export function gurbetMinute(w: World, m: number): void {
  const y = w.player.yol, b = y?.bas;
  if (!y || b?.k !== "pasaport" || m < b.m || todOf(m) < hm(10) || todOf(m) > hm(18)) return;
  y.bas = null;
  y.pas = m + 3650 * DAY;
  text(w, "konsolos", GURBET.pasaportGeldi.replace("{t}", String(dateOf(y.pas).y)), { kind: "bilgi" });
}
