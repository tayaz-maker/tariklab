// The way out of a quarter, from both ends: the page on which one says where one wants to be ("Rota"), and the small signs at the edge of the
// picture that say where the nearest stops are while they are out of sight.
import type { World } from "../../core/types.ts";
import { tamAdi } from "../../world/areas/index.ts";
import { ISARET } from "../../world/street/isaret.ts";
import { type Nokta, type Tarif, cikis, noktalar, tarifSoz, tarifler, ucakKapisi, uzaklik } from "../../sim/street/isaret.ts";
import { burasi } from "../../sim/yer.ts";
import { isaretPic, isaretUrl } from "../../render/durak.ts";
import { esc } from "../esc.ts";
import { icon } from "../icons.ts";
import { type Free, wayPoint } from "../way.ts";

let il = "";
/** The page: a city at a time, one's own first; under every name what goes there from this street. */
export function semtlerPage(w: World): string {
  const l = tarifler(w), d = l.find((q) => q.il === il) ?? l[0], ucak = d?.ucak ? ucakKapisi(w) : undefined,
    dugme = (t: Tarif): string => `<button data-semt="${t.to}"><span>${esc(t.ad)}<small>${esc(tarifSoz(t))} · durak ${Math.round(uzaklik(w, t.yol[0]))}\u00a0m</small></span><span class="isaretler">${[...new Set(t.yol.map((y) => y.tur))].map((k) => `<img class="ico isaret" alt="${ISARET[k].yazi}" src="${isaretUrl(k)}" />`).join("")}</span></button>`;
  return `<div class="sheet card semtler"><h2>Rota <span>${esc(tamAdi(burasi(w)))}</span></h2><p>Nereye? Seç, durağa kadar yürüyelim. Neyle gideceğini ve ücretini orada seçersin.</p>
    ${l.length > 1 ? `<div class="menu even three" role="group" aria-label="Şehir">${l.map((q) => `<button data-il="${q.il}" class="${q === d ? "on" : ""}" aria-pressed="${q === d}">${esc(q.ad)}</button>`).join("")}</div>` : ""}
    ${d ? `<div class="place-row duraklar">${ucak ? `<button data-semt="ucak:${d.il}"><span>Uçakla ${esc(d.ad)}<small>bilet durakta · ${Math.round(uzaklik(w, ucak))} m</small></span><span class="isaretler"><img class="ico isaret" alt="" src="${isaretUrl("havalimani")}" /></span></button>` : ""}${d.aktarma ? `<button data-semt="ucak:${d.aktarma}"><span>Önce ${esc(l.find((q) => q.il === d.aktarma)?.ad ?? "")}<small>${esc(d.ad)} uçağı oradan kalkıyor</small></span><span class="isaretler"><img class="ico isaret" alt="" src="${isaretUrl("havalimani")}" /></span></button>` : ""}${d.semtler.map(dugme).join("")}</div>` : `<p class="note">Buradan şimdilik bir yere sefer yok.</p>`}
    <div class="menu"><button data-a="map">${icon("geri", 1)} Haritaya dön</button></div></div>`;
}
/** Another city's tab. */
export const semtlerIl = (id: string): void => void (il = id);
/** Where one walks to for a place that was pressed, and the page that opens there. */
export function semtYolu(w: World, id: string): { x: number; y: number; sayfa: string } | null {
  if (id.startsWith("ucak:")) {
    const k = ucakKapisi(w);
    return k ? { x: k.x, y: k.y, sayfa: `kapi:${id}` } : null;
  }
  const t = tarifler(w).flatMap((q) => q.semtler).find((q) => q.to === id);
  return t ? { x: t.yol[0].x, y: t.yol[0].y, sayfa: t.sayfa } : null;
}

// ---- at the edge of the picture --------------------------------------------------------------------------------------------------------------------------
/** How many of them there are at most, and how far away a stop is still told of. */
const KAC = 2, UZAK = 75;
/** The nearest stops of different kinds; a tram only counts while it is near. */
export function yakin(w: World): Nokta[] {
  const l = noktalar(w).filter((q) => q.tur !== "scooter" && q.tur !== "yaya").map((q): [Nokta, number] => [q, uzaklik(w, q) * (cikis(q) ? 1 : 2.2)]).filter(([, d]) => d < UZAK).sort((a, b) => a[1] - b[1]),
    out: Nokta[] = [];
  for (const [q] of l) if (!out.some((o) => o.tur === q.tur)) out.push(q);
  return out.slice(0, KAC);
}
type Ekran = { /** From the middle of the screen, in CSS pixels. */ at: (q: Nokta) => [number, number]; w: number; h: number; free: (dx: number) => Free; /** What lies over the street: the cards, the buttons, the words being said just now, the arrow of the goal. */ dolu: Kutu[] };
export type Kutu = { left: number; right: number; top: number; bottom: number };
/** What one of them takes up round its middle. */
const kutusu = (x: number, y: number): Kutu => ({ left: x - 30, right: x + 30, top: y - 23, bottom: y + 27 });
/** How far it steps aside for whatever is there already: along the edge first, then inwards. */
const KAY = [0, 26, 52, 78, 104, 130].flatMap((x) => [0, 26, -26, 52, -52, 78, -78, 104, -104].map((y): [number, number] => [x, y])).sort((a, b) => a[0] * 1.6 + Math.abs(a[1]) - (b[0] * 1.6 + Math.abs(b[1])));
/** Put them up, or away (`e` null). */
export function durakOklari(el: HTMLElement, w: World, e: Ekran | null): void {
  const l = e ? yakin(w) : [];
  el.hidden = !l.length;
  if (!e || !l.length) return;
  while (el.children.length < KAC) el.insertAdjacentHTML("beforeend", `<div hidden><canvas width="17" height="15"></canvas><i></i><b></b></div>`);
  const dolu = [...e.dolu];
  for (let i = 0; i < KAC; i++) {
    const d = el.children[i] as HTMLElement, q = l[i], [dx, dy] = q ? e.at(q) : [0, 0], free = e.free(dx);
    // (a sign that is in the picture speaks for itself, wherever in it it stands)
    let p = q && !(Math.abs(dx) < e.w / 2 - 12 && dy - 40 > -e.h / 2 + Math.min(free.t, 190) && dy < e.h / 2 - 66) ? wayPoint(dx, dy, e.w, e.h, free) : null;
    if (p) {
      const { x, y } = p, ic = x > e.w / 2 ? -1 : 1,
        bos = (k: Kutu): boolean => k.left > 0 && k.right < e.w && dolu.every((o) => k.right < o.left || k.left > o.right || k.bottom < o.top || k.top > o.bottom),
        at = KAY.map(([a, b]) => ({ x: x + a * ic, y: y + b })).find((q) => q.y >= 40 && q.y <= e.h - 90 && Math.hypot(q.x - e.w / 2, q.y - e.h / 2) > 74 && bos(kutusu(q.x, q.y)));
      p = at ?? null;
    }
    d.hidden = !p;
    if (!q || !p) continue;
    dolu.push(kutusu(p.x, p.y));
    d.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)`;
    if (d.dataset.tur !== q.tur) {
      d.dataset.tur = q.tur;
      const c = (d.firstElementChild as HTMLCanvasElement).getContext("2d")!;
      c.clearRect(0, 0, 17, 15);
      c.drawImage(isaretPic(q.tur), 0, 0);
      d.style.setProperty("--hat", ISARET[q.tur].renk);
    }
    (d.children[1] as HTMLElement).style.transform = `rotate(${Math.round((Math.atan2(dy, dx) / Math.PI) * 8) * 22.5}deg)`;
    const m = `${Math.round(uzaklik(w, q))} m`;
    if (d.lastElementChild!.textContent !== m) d.lastElementChild!.textContent = m;
  }
}
