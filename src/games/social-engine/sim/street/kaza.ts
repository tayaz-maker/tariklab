// The report is an optional part of a life, so leaving the page at the roadside never erases the choice.
import type { Wheels, World } from "../../core/types.ts";
import { minuteOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { bump } from "../stats.ts";
import { record } from "../crime/crime.ts";
import { pursue } from "../crime/chase.ts";
import { say } from "../people/npc.ts";
import type { View } from "../money/finance.ts";
import { FINES, dismount, holdsLicence } from "./wheels.ts";
import type { Vehicle } from "./body.ts";

export function tutanak(w: World, c: Wheels, other: Vehicle, speed: number, damage: number): void {
  const p = w.player;
  if (w.kaza || w.over || p.on !== c.id || p.held || w.fight || w.convo || w.paper || w.chase || p.cars.some((v) => v === other)) return;
  const behind = (other.x - c.x) * Math.cos(c.a) + (other.y - c.y) * Math.sin(c.a) < 0;
  const parked = !other.v, urgent = ["ambulans", "itfaiye", "ekip"].includes(other.k);
  const drunk = p.body.alkol >= 25;
  const why = drunk ? "Alkollüsün." : speed < 0 ? "Geri gelirken çarptın." : parked ? "Duran araca çarptın."
    : urgent ? "Geçiş üstünlüğü onda." : speed > 7 ? "Hız sınırını aştın."
    : behind ? "" : "Takip mesafesi kısa.";
  const insured = !drunk && holdsLicence(p) && (c.how === "rent" || (c.how === "own" && c.tax >= minuteOf(w)));
  w.kaza = { id: c.id, why, drunk, insured, damage, cost: Math.round(damage * 12) };
  p.done.kaza = (p.done.kaza ?? 0) + 1;
}

export function kazaView(w: World): View {
  const q = w.kaza;
  if (!q) return { title: "Kaza tutanağı", sub: "Dosya kapandı.", lines: [], groups: [] };
  return {
    title: "Kaza tutanağı",
    sub: q.why ? "“Bir kalem bulduk da kâğıt kimde?”" : "“Arkadan geldim, yetişemedim frene.”",
    lines: [["Kusur", q.why ? "Sende. " + q.why : "Arkadan gelen araçta."],
      ["Karşı taraf", tl(q.cost)],
      ["Sigorta", !q.why ? "Karşı taraf senin hasarını öder." : q.insured ? "Karşı tarafı öder. Senin tamirin sana ait." : "Karşılamıyor. Masraf sende."],
      ...(q.drunk ? [["Alkol cezası", tl(FINES.alkol)] as [string, string]] : [])],
    groups: [{ title: "Yolun kenarında", actions: [
      { id: "tutanak", label: "Tutanak tut" },
      { id: "kac", label: "Kaç · sigorta ödemez, polis peşine düşer" },
    ] }],
  };
}

export function kazaAct(w: World, action: string): string {
  const q = w.kaza;
  if (!q || (action !== "tutanak" && action !== "kac")) return "Açık bir tutanak yok.";
  delete w.kaza;
  const p = w.player, c = p.cars.find((c) => c.id === q.id), fleeing = action === "kac";
  const bill = (fleeing || (q.why && !q.insured) ? q.cost : 0) + (q.drunk ? FINES.alkol : 0);
  if (bill) {
    const cash = Math.min(p.money, bill);
    p.money = r2(p.money - cash);
    p.fin.bank = r2(p.fin.bank - (bill - cash));
  }
  if (!fleeing && !q.why && c) c.cond = Math.min(100, c.cond + q.damage);
  if (q.drunk) {
    record(w, "trafik", 0.95, 18);
    if (p.licence.st === 3) p.licence = { st: 0, at: 0 };
    if (c) {
      if (p.on === c.id) dismount(w, true);
      if (c.how === "rent") p.cars = p.cars.filter((v) => v !== c);
      else c.towed = true;
    }
  }
  if (fleeing) {
    bump(p, "itibar", -8);
    bump(p, "maneviyat", -4);
    record(w, "trafik", 0.9, 30);
    pursue(w, "carpti", true);
  }
  const outcome = fleeing ? "Kaçtın. Bir esnaf plakanı aldı." : !q.why ? "Tutanak tamam. Hasarını karşı taraf ödedi."
    : q.insured ? "Tutanak tamam. Sigorta karşı tarafı ödedi." : "Tutanak tamam. Sigorta ödemedi.";
  const line = outcome + (q.drunk ? " Alkollü sürüş. Araç çekildi." : "") + (bill ? " Hesabından " + tl(bill) + " çıktı." : "");
  say(w, minuteOf(w), line);
  return line;
}
