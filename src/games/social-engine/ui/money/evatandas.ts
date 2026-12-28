// How e-Vatandaş looks on the telephone. What stands in it is read in sim/money/evatandas.ts.
import type { World } from "../../core/types.ts";
import { basvurular, belgeler, hizmetAdi, ozet } from "../../sim/money/evatandas.ts";
import { esc } from "../esc.ts";
import { icon } from "../icons.ts";

export function vatandasPage(w: World, head: (title: string, sub?: string) => string, act: (id: string, label: string, off?: string, cls?: string) => string): string {
  const asks = basvurular(w);
  return `${head(hizmetAdi(w))}<div class="ph-body vatandas"><p class="ph-none">${esc(ozet(w))}</p><h4>Belgelerin</h4>
    ${belgeler(w).map((q) => `<button class="ph-line belge ${q.kotu ? "kotu" : ""}" data-ph="${esc(q.git)}" data-belge="${q.id}">${icon(q.pic, 2)}<span><b>${q.ad}</b><small>${esc(q.alt)}</small></span><em>${esc(q.son)}</em></button>`).join("")}
    <h4>Dilekçeler</h4>${asks.length ? asks.map((q) => act(`dilekce:${q.id}`, `${q.ad} · ${q.alt}`, q.off)).join("") : `<p class="ph-none">Bugün başvurabileceğin bir şey yok.</p>`}</div>`;
}
