// The counter display is the same in a shop and on a page of the notebook.
import type { World } from "../../core/types.ts";
import { serviceView } from "../../sim/services.ts";
import { tablePic } from "../crime/caper.ts";
import { icon } from "../icons.ts";
import { duvar, halBas, alinti } from "../pages.ts";
import { mekanPic } from "../play/mekan.ts";
import { ozelPic } from "../money/ozel.ts";
import { zanaatPic } from "../play/zanaat.ts";
import { egriPic } from "../body/habit.ts";
import { ware } from "../money/wares.ts";
import { radyoBas } from "../people/edebiyat.ts";
import { conkBas } from "../people/cakisma.ts";
import { birim } from "../../core/money.ts";
import { esc } from "../esc.ts";
import { iceriPic } from "../street/iceri.ts";
import { allHere } from "../../core/late.ts";
import { daireBas, dersBas, nikahBas, nikahHali } from "../street/varsova.ts";
import { withOdds } from "../odds.ts";
import { SEMTLER } from "../../world/areas/index.ts";
import { ulkeOf } from "../../world/ulke.ts";

/** A heading stands in capitals, and Turkish ones have a dot on the i: the name of a quarter in Warsaw is told to be Polish. */
const baslik = (t: string): string => SEMTLER.reduce((s, q) => (ulkeOf(q.ilce) === "pl" ? s.replace(q.ad, `<span lang="pl">${q.ad}</span>`) : s), esc(t));
export type Counter = { id: string; msg: string; amount: string };

/** A counter laid out from its plain description, and whether it has a box to type an amount into. */
export function counterPage(w: World, svc: Counter): [string, boolean] {
  const v = serviceView(w, svc.id),
    needs = v.groups.some((g) => g.actions.some((a) => a.amount)),
    table = (rows: typeof v.lines) => {
      const lines = rows.map(([label, value, list]) => !list
        ? `<div><span>${esc(label)}</span><b>${esc(value)}</b></div>`
        : `<div class="roster"><span>${icon(list.pic)}${esc(label)}</span><ul>${list.items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></div>`);
      return lines.length ? `<div class="rows">${lines.join("")}</div>` : "";
    };
  return [
    `<h2>${esc(v.title)}</h2><p>${esc(v.sub)}</p>${svc.id === "masa" ? `<img class="masa" alt="" src="${tablePic(w)}" />` : svc.id === "huy" ? egriPic(w) : svc.id === "hal" ? halBas(w) : svc.id === "hobi" ? duvar(w) : svc.id === "radyo" ? radyoBas(w) : svc.id === "conk" ? conkBas(w) : svc.id === "lehce" ? dersBas(w) : svc.id === "daire" ? daireBas(w, v.groups.map((g) => g.title)) : svc.id.startsWith("mekan:") ? mekanPic(w, svc.id) : svc.id.startsWith("ozel:") ? ozelPic(w, svc.id) : allHere() ? iceriPic(w, svc.id) : ""}
      ${svc.msg ? `<p class="said" role="status">${esc(svc.msg)}</p>` : ""}
      ${table(v.lines)}
      ${v.closed ? `<p class="shut">${esc(v.closed)}</p>` : ""}
      ${needs ? `<label class="field amount">Tutar ya da miktar<input id="svc-amount" inputmode="decimal" autocomplete="off" placeholder="örn. 250" value="${esc(svc.amount)}" /></label>` : ""}
      ${v.groups.map((g) => `${g.title ? `<h3>${baslik(g.title)}</h3>` : ""}${g.soz ? alinti(g.soz.t, g.soz.dil, g.soz.eser) : ""}${g.note ? `<p class="note">${esc(g.note)}</p>` : ""}${g.pic === "nikah" ? nikahBas(w, nikahHali(w)) : g.pic ? zanaatPic(w, g.pic) : ""}${table(g.lines ?? [])}<div class="menu">${g.actions.map((a) => `<button data-svc="${esc(a.id)}" ${a.off ? `disabled title="${esc(a.off)}"` : ""}${ware(w, svc.id, a.id) ? ` class="ware"` : ""}>${ware(w, svc.id, a.id)}${withOdds(a.label)}${a.amount ?? a.not ? ` <small>${esc(a.amount === "TL" ? birim() : a.amount ?? a.not ?? "")}</small>` : ""}${a.off ? ` <small>${ware(w, svc.id, a.id) ? "" : "· "}${esc(a.off)}</small>` : ""}</button>`).join("")}</div>`).join("")}`,
    needs,
  ];
}
