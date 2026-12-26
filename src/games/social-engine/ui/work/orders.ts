// "Evden", the fourth page of İş Kapısı: which crafts are open, what is on the table, and what it takes to hand it over.
import { esc } from "../esc.ts";
import type { Order, World } from "../../core/types.ts";
import { minuteOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { ATTR_LABELS } from "../../sim/rpg.ts";
import { FURN, atHome } from "../../sim/family/house.ts";
import { whenWord } from "../../sim/time/agenda.ts";
import { CRAFTS, craftOf } from "../../world/work/orders.ts";
import { answerOrder, handIn, hasTool, hourly, openCraft, orderText, pleases, sitDown } from "../../sim/work/orders.ts";

type Act = (id: string, label: string, off?: string, cls?: string) => string;
type Rows = (list: [string, string][]) => string;
const nameWord = (v: number): string => (v >= 75 ? "aranan" : v >= 45 ? "tanınan" : v >= 20 ? "bilinen" : "yeni başlayan");

const card = (w: World, o: Order, act: Act): string => {
  const m = minuteOf(w),
    c = craftOf(o.craft),
    ready = o.done >= o.need,
    where = atHome(w) ? (hasTool(w.player, c) ? "" : `${FURN[c.tool].name.toLocaleLowerCase("tr")} yok`) : "evde yapılır";
  return `<div class="ph-job${o.st ? " on" : ""}"><b>${esc(c.name)} · ${tl(o.pay)}</b><small>${esc(orderText(w, o))}</small>
    <small>${o.st ? `${esc(m > o.due ? "gecikti" : `${whenWord(w, o.due)} teslim`)} · ${ready ? "bitti" : `${Math.round((o.need - o.done) / 6) / 10} saat kaldı`}${o.back ? " · bir kere döndü" : ""}`.replace(".", ",") : `${o.need / 60} saatlik iş · ${esc(whenWord(w, o.due))}`}</small>
    ${o.st ? `<i class="mk-bar"><u style="width:${Math.round(Math.max(3, (o.done / o.need) * 100))}%"></u></i>` : ""}
    <div class="ph-two">${o.st ? (ready ? `${act(`teslimet:${o.id}`, `Teslim et · %${Math.round(pleases(w, o) * 100)}`, "", "go")}${act(`otur:${o.id}`, "Bir daha geç · 1 saat", o.polish >= 2 ? "yeter" : where)}` : act(`otur:${o.id}`, "Başına otur · 1 saat", where, "go")) : `${act(`siparisal:${o.id}`, "Al", "", "go")}${act(`siparisyok:${o.id}`, "Olmaz")}`}</div></div>`;
};
export function freePage(w: World, act: Act, rows: Rows): string {
  const p = w.player,
    f = p.free,
    list = [...f.list].sort((a, b) => b.st - a.st || a.due - b.due);
  return `${rows([["Adın", `${nameWord(f.ad)} · ${Math.round(f.ad)}/100`]])}
    ${list.map((o) => card(w, o, act)).join("")}
    ${list.length ? "" : `<p class="ph-none">${f.on.length ? "Masan boş. İş sorana kadar masa da sorar: \"Ne bekliyoruz?\"" : "Evde yapılan işin patronu sensin, mesaisi de. Birini aç, soran komşu yazar."}</p>`}
    <h4>Ne yaparsın?</h4>
    ${CRAFTS.map((c) => {
      const on = f.on.includes(c.id),
        tool = hasTool(p, c);
      return `<div class="ph-job${on ? " on" : ""}"><b>${esc(c.name)}</b><small>${ATTR_LABELS[c.attr][0]} işi · saati ${tl(Math.round(hourly(p, c)))}${tool ? "" : ` · ${esc(FURN[c.tool].name.toLocaleLowerCase("tr"))} ister`}</small><q>${esc(c.text)}</q>${act(`zanaat:${c.id}`, on ? "Artık sorma" : "Mahalleye duyur", on || tool ? "" : "önce eşyası")}</div>`;
    }).join("")}`;
}
export function freePress(w: World, verb: string, a: string): { said: string; close?: boolean } | null {
  if (verb === "zanaat") return { said: openCraft(w, a) };
  if (verb === "siparisal") return { said: answerOrder(w, a, "al") };
  if (verb === "siparisyok") return { said: answerOrder(w, a, "yok") };
  if (verb === "teslimet") return { said: handIn(w, Number(a)) };
  if (verb === "otur") {
    const said = sitDown(w, Number(a));
    return { said, close: !said };
  }
  return null;
}
