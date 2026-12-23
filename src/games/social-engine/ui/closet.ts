// The wardrobe: the player in front of the mirror, what the clothes say, and everything on the hangers.
import type { World } from "../core/types.ts";
import { minuteOf } from "../core/time.ts";
import { CLOTHES, SLOT_NAME, airs, airsWord, giveAway, soil, wear, type Slot } from "../sim/wear.ts";
import { clothPic, figurePic } from "./wares.ts";

const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
export const closet = { said: "", giving: false };
export function closetPage(w: World): string {
  const p = w.player,
    c = p.closet,
    a = airs(p, minuteOf(w)),
    meter = (name: string, v: number, top: number, cls = ""): string => `<div class="stat"><b>${name}</b><span class="bar ${cls}"><i style="transform:scaleX(${Math.max(0.02, Math.min(1, v / top)).toFixed(2)})"></i></span></div>`;
  return `<div class="sheet card closet"><h2>Dolap</h2>
    <div class="mirror">${figurePic(p.look, 5)}<div><p class="airs">${esc(airsWord(a).replace(/^./, (x) => x.toLocaleUpperCase("tr")))}</p>${meter("Şıklık", a.sik, 10)}${meter("Sokak", a.sokak, 8, "street")}${meter("Sıcaklık", a.sicak, 8, "warm")}${meter("Temizlik", 100 - a.kir, 100, a.kir >= 70 ? "dirty" : "")}</div></div>
    ${closet.said ? `<p class="said" role="status">${esc(closet.said)}</p>` : ""}
    ${(["ust", "dis", "alt", "bas"] as Slot[]).map((s) => {
      const list = c.has.filter((g) => CLOTHES[g.k].slot === s);
      return list.length ? `<h3>${SLOT_NAME[s]}</h3><div class="menu">${list.map((g) => `<button class="ware ${c.on[s] === g.id ? "on" : ""}" data-wear="${g.id}" aria-pressed="${c.on[s] === g.id}">${clothPic(w, g)}${esc(CLOTHES[g.k].name)}</button>`).join("")}</div>` : "";
    }).join("")}
    <p class="note">${closet.giving ? "Vermek istediğin parçaya dokun; muhtarlıktaki kutuya gider." : "Giymek ya da çıkarmak için dokun. Derli toplu gezenin sözü mahallede biraz daha geçer, kirli gezeninki geçmez. Yenisi Değirmen Giyim'de; takım elbise Terzi Arif'te."}</p>
    <div class="menu foot"><button class="primary" data-a="close">Kapat</button><button data-wear="yika" ${a.kir < 8 ? "disabled" : ""}>Elde yıka</button><button data-wear="ver" aria-pressed="${closet.giving}">${closet.giving ? "Vermekten vazgeç" : "Birini ver"}</button></div></div>`;
}
/** A press in the wardrobe. */
export function closetPress(w: World, id: string): void {
  closet.said = "";
  if (id === "ver") closet.giving = !closet.giving;
  else if (id === "yika") {
    // by hand in the bath: it costs the arms something, and is never quite the machine
    if (w.player.energy < 10) closet.said = "Kolların kalkmıyor; bu hâlde çamaşır yıkanmaz.";
    else {
      w.player.energy -= 8;
      soil(w.player, -70);
      closet.said = "Leğen, sabun, iki parmak köpük. Çamaşırlar ipte, sen ipin altında.";
    }
  } else if (closet.giving) {
    closet.said = giveAway(w, Number(id));
    closet.giving = false;
  } else closet.said = wear(w, Number(id));
}
