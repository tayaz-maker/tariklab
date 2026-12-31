// Where one eats, on the page of the map: every place of the quarter with what it serves, what it costs, how far it fills one and whether it is open; and how
// much is left at home. A press walks there. On the map itself the open ones carry a plate.
import type { World } from "../../core/types.ts";
import { allHere } from "../../core/late.ts";
import { tl } from "../../core/money.ts";
import { type Yemek, erzakci, evdeYemek, yemekler } from "../../sim/street/karin.ts";
import { evdenUzak } from "../../sim/yer.ts";
import type { Need } from "../../sim/time/guide.ts";
import type { Mark } from "../citymap.ts";
import { esc } from "../esc.ts";
import { iconCanvas, iconUrl } from "../icons.ts";

const satir = (q: Yemek): string => `<button type="button" data-yemek="${esc(q.id)}" class="${q.acik ? "acik" : q.birazdan ? "az" : ""}"><img class="ico" alt="" src="${iconUrl(q.gece ? "ay" : q.sicak ? "pisir" : "tokluk")}" /><span><b>${esc(q.ad)}</b><small>${esc(q.ne)} · ${q.tl ? tl(q.tl) : "bedava"} · tokluk +${q.doy}</small></span><em>${q.acik ? "Açık" : q.birazdan ? "Az sonra" : "Kapalı"}<small>${esc(q.saat)}</small></em></button>`;
export function yemekListe(w: World): string {
  if (!allHere()) return "";
  const n = w.player.inv.erzak ?? 0, uzak = evdenUzak(w), b = erzakci(w).slice(0, 2);
  return `<h3>Nerede yenir?</h3><div class="yemek">${yemekler(w).map(satir).join("")}</div><p class="note">${uzak ? "Ev başka semtte." : evdeYemek(w) ? `Evde ${n ? `${n} öğünlük erzak` : "dolapta yemek"} var.` : "Evde erzak yok."} ${b.map((q) => `Haftalık erzak: ${esc(q.ad)}, ${tl(q.tl)} (${esc(q.saat)}).`).join(" ")}</p>`;
}
/** Where a press on one of them leads: to whoever serves, to the counter, or to a door that is shut just now. */
export function yemekYolu(w: World, id: string): Need | null {
  const q = yemekler(w).find((x) => x.id === id);
  return q ? { id: "aclik", text: q.ad, at: [q.x, q.y], ...(q.acik && q.npc ? { npc: q.npc } : {}), ...(q.svc ? { svc: q.svc } : {}) } : null;
}
/** A plate on the map at every open one. */
export const yemekIsareti = (w: World): Mark[] => (allHere() ? yemekler(w).filter((q) => q.acik).map((q) => ({ x: q.x, y: q.y, col: q.gece ? "#ffc93f" : "#5fd07a", pic: iconCanvas("tokluk") })) : []);
