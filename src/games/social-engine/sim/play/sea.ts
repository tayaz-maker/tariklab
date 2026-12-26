// The iron steps on the quay: from the middle of June to the middle of September one can go down them. It costs nothing but breath, and it
// answers for itself on most days; when the waves are on the wall, after dark, or after a glass, it is asked about first (sim/body/fate.ts).
import { islandi } from "../body/govde.ts";
import { allHere } from "../../core/late.ts";
import type { World } from "../../core/types.ts";
import { dateOf, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash } from "../../core/rng.ts";
import type { View } from "../money/finance.ts";
import { sor } from "../body/fate.ts";
import { isRaining } from "../people/npc.ts";
import { train } from "../rpg.ts";
import { bump, unwind } from "../stats.ts";
import { hold } from "../body/vice.ts";

/** What the water is like, by the month: whoever has lived here knows it without a glass tube. */
const SU: Record<number, number> = { 6: 21, 7: 24, 8: 25, 9: 22 };
export const inSeason = (m: number): boolean => {
  const { mo, d } = dateOf(m);
  return mo === 7 || mo === 8 || (mo === 6 && d >= 12) || (mo === 9 && d <= 18);
};
/** The waves are on the wall. */
export const dalgali = (w: World, m: number): boolean => hash(w.seed, dayOf(m), 7341) < 0.2 || isRaining(w, m);
const dark = (m: number): boolean => todOf(m) >= hm(21) || todOf(m) < hm(5, 30);
export function seaView(w: World): View {
  const p = w.player,
    m = minuteOf(w),
    wave = dalgali(w, m),
    had = p.done.denizDay === dayOf(m);
  return {
    title: "Rıhtım merdiveni", sub: "Dört basamak, sonra deniz. Haziranın ortasından eylülün ortasına.",
    lines: [["Su", `${SU[dateOf(m).mo] ?? 14} derece`], ["Deniz", wave ? "dalgalı; rıhtımı dövüyor" : dark(m) ? "sakin, kapkara" : "çarşaf gibi"], ...(p.body.alkol >= 25 ? ([["Sen", "içkilisin"]] as [string, string][]) : [])],
    closed: inSeason(m) ? undefined : "Su buz gibi",
    groups: inSeason(m) ? [{
      title: "Gir", note: "Havlu senden, tuz denizden. Yüzmek kolu bacağı açar, kafayı da; yorgunken uzağa açılma.",
      actions: [
        { id: "yuz", label: "Denize gir, yüz · yarım saat", ...(had ? { off: "Parmakların hâlâ buruş buruş." } : p.energy < 14 ? { off: "Kolunu kaldıracak hâlin yok." } : {}) },
        { id: "ayak", label: "Basamağa otur, ayaklarını sok · on dakika" },
      ],
    }] : [],
  };
}
/** In, and out again. */
export function swim(w: World, minutes: number): void {
  const p = w.player,
    day = dayOf(minuteOf(w));
  p.done.denizDay = day;
  p.done.deniz = (p.done.deniz ?? 0) + 1;
  if (allHere()) islandi(w);
  p.energy = Math.max(3, p.energy - minutes * 0.45);
  p.hunger = Math.min(100, p.hunger + minutes * 0.3);
  bump(p, "moral", p.done.deniz > 30 ? 3 : 6);
  bump(p, "guc", 0.35);
  bump(p, "saglik", 0.25);
  train(w, "beden", 4);
  unwind(p, day);
  hold(w, "deniz", minutes);
  p.house.laf = ["Çıktın. Tuz sırtında kurudu, güneş omzunda.", "Çıktın. Rıhtım sıcak, ayakların iz bırakıyor; izler senden önce kuruyor.", "Çıktın. Kulağında biraz deniz kaldı; başını yana eğdin, aktı."][day % 3];
}
export function seaAct(w: World, id: string): string {
  const p = w.player,
    m = minuteOf(w);
  if (!inSeason(m)) return "Parmağını soktun. Parmağın karar verdi: hayır.";
  if (id === "ayak") {
    unwind(p, dayOf(m));
    bump(p, "moral", 1.2);
    hold(w, "deniz", 10);
    p.house.laf = "Ayakların serin, başın boş. Küçük bir balık ayak parmağını inceledi, beğenmedi.";
    return p.house.laf;
  }
  if (id !== "yuz") return "";
  if (p.done.denizDay === dayOf(m) || p.energy < 14) return "Bugünlük bu kadar.";
  if ((dalgali(w, m) || dark(m) || p.body.alkol >= 25) && sor(w, "deniz", 4 * 60)) return "Ayağın basamakta.";
  // a calm sea takes nobody by day, or next to nobody
  swim(w, 30);
  return "Su serindi, sonra değildi.";
}
