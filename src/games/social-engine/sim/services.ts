import type { World } from "../core/types.ts";
import { type View, financeAct, financeView } from "./money/finance.ts";
import { nightAct, nightView } from "./play/night.ts";
import { LIFE, doorView, lifeAct, lifeView } from "./family/life.ts";
import { crimeAct, crimeView } from "./crime/crime.ts";
import { tramAct, tramView } from "./street/tram.ts";
import { SELVILI, selviliAct, selviliView } from "./street/selvili.ts";
import { snap, trainService } from "./rpg.ts";
import { LEISURE, leisureAct, leisureView } from "./play/leisure.ts";
import { ROAD, roadAct, roadView } from "./street/wheels.ts";
import { GARAGE, garageAct, garageView } from "./street/garage.ts";
import { houseView, order, shopOpen } from "./family/house.ts";
import { WEAR, wearAct, wearView } from "./body/wear.ts";
import { cornerAct, cornerView } from "./crime/crew.ts";
import { cornerMore, cornerMoreAct } from "./crime/nizam.ts";
import { ustAct, ustView } from "./crime/ad.ts";
import { minuteOf } from "../core/time.ts";
import { allHere } from "../core/late.ts";
import { yerAct, yerView } from "./work/shop.ts";
import { childView, doWith, type Doing } from "./family/child.ts";
import { clinicAct, clinicView } from "./body/clinic.ts";
import { CAPER, buyKit, kitFor, tableAct, tableView } from "./crime/caper.ts";
import { SHADE, shadeAct, shadeView } from "./crime/shade.ts";
import { HABIT, habitAct, habitView } from "./body/habit.ts";
import { seaAct, seaView } from "./play/sea.ts";
import { saatciAct, saatciView } from "./body/saat.ts";
import { boyunlukAl, boyunlukGrup } from "./crime/tani.ts";
import { gorusAct, gorusView, haneAct, haneView } from "./crime/gorus.ts";
import { semtAct, semtView } from "./street/semt.ts";
import { SECRETS, secretSheet } from "./people/secret.ts";
import { QUARTER, quarterPress, quarterSheet } from "./street/quarter.ts";
import { HAL, halPress, halSheets } from "./body/hal.ts";
import { AKS, aksPress, aksSheets } from "./play/aksam.ts";
import { kazaAct, kazaView } from "./street/kaza.ts";
import { kapiAct, kapiMi, kapiView } from "./gecis.ts";
import { semtEvView } from "./money/uzak.ts";
import { subePress, subeView } from "./work/subesayfa.ts";
import { YERKOSE, yerkoseAct, yerkoseView } from "./crime/yerkose.ts";
import { KAYIP, kayipAct, kayipView } from "./play/kayip.ts";
import { mekanAct, mekanMi, mekanView } from "./play/mekan.ts";
import { ozelAct, ozelMi, ozelView } from "./money/ozel.ts";
import { bufeAct, bufeView } from "./street/karin.ts";
import { meslekAct, meslekMi, meslekView } from "./street/meslek.ts";
import { burada, buradaSoz } from "./street/burada.ts";
import { DIS, disEk, disEkPress, disPress, disSheets } from "./play/dis.ts";

// A service is a counter rather than a person: a bank branch, a cash machine, a jeweller, a
// tote, a back room. Each one describes itself as plain data (a View) and answers one action
// at a time, so the interface lays any of them out the same way and tests need no screen.

const MONEY = new Set(["atm", "banka", "kuyumcu"]);
const CRIME = new Set(["suc", "avukat", "karakol"]);
/** The places with a name of their own (sim/street/semt.ts). */
const SEMTLER = new Set(["sokhane", "amhane", "cicekci", "cesme", "agac", "amivar", "sikkale", "kangele", "motor"]);
/** Which counter a counter's "back" button returns to. */
export const PARENT: Record<string, string> = { huy: "canta", sir: "canta", hal: "hayat", mutfak: "hayat", tamirat: "hayat", hobi: "hayat", zanaat: "hobi", konsol: "hayat", conk: "hayat", program: "hayat", kitap: "hayat", dovme: "pasaj", armagan: "pasaj", kedi: "hayat", kopek: "hayat", emek: "hayat", bina: "hayat", kulup: "hayat", parti: "hayat", secim: "hayat", masa: "suc", kutu: "suc", zula: "suc", rehin: "pasaj", saatci: "pasaj", tefeci: "keten", avukat: "pasaj", banka: "pasaj", kuyumcu: "pasaj", ganyan: "pasaj", tekel: "pasaj", av: "pasaj", kumar: "keten", torbaci: "keten", silah: "keten", gece: "keten", emlak: "pasaj", ticaret: "pasaj", ibadet: "hayat", nikah: "hayat", daire: "hayat", sahaf: "pasaj" };

/** The same for a page of which there are as many as there are quarters. */
export const parentOf = (id: string): string | undefined => (id.startsWith("semtev:") ? "emlak" : id.startsWith("kapi:") ? "kapi" : id.startsWith("sube:") ? "sube" : PARENT[id]);

/** A counter as it is, and what has come to stand on it since (sim/play/dis.ts). */
export const serviceView = (w: World, id: string): View => (allHere() ? burada(w, id, disEk(w, id, sheetOf(w, id))) : sheetOf(w, id));
function sheetOf(w: World, id: string): View {
  if (id === "sube" || id.startsWith("sube:")) return subeView(w, id.slice(5));
  if (id === "tramvay") return tramView(w);
  if (id === "kaza") return kazaView(w);
  if (kapiMi(id)) return kapiView(w, id.slice(5));
  if (mekanMi(id)) return mekanView(w, id);
  if (ozelMi(id)) return ozelView(w, id);
  if (id === "bufe") return bufeView(w);
  if (meslekMi(id)) return meslekView(w, id);
  if (id.startsWith("yer:")) return yerView(w, id.slice(4));
  if (id.startsWith("cocuk:")) return childView(w, Number(id.slice(6)));
  if (id.startsWith("mulk:")) return doorView(w, id.slice(5));
  if (id.startsWith("semtev:")) return semtEvView(w, id.slice(7));
  if (id.startsWith("hane:")) return haneView(w, id.slice(5));
  if (id === "gorus") return gorusView(w);
  if (SELVILI.has(id)) return selviliView(w, id);
  if (LEISURE.has(id)) return leisureView(w);
  if (ROAD.has(id)) return roadView(w, id);
  if (CAPER.has(id)) return tableView(w);
  if (SHADE.has(id)) return shadeView(w, id);
  if (HABIT.has(id)) return habitView(w);
  if (SECRETS.has(id)) return secretSheet(w);
  if (QUARTER.has(id)) return quarterSheet(w, id);
  if (HAL.has(id)) return halSheets(w, id);
  if (AKS.has(id)) return aksSheets(w, id);
  if (DIS.has(id)) return disSheets(w, id);
  if (KAYIP.has(id)) return kayipView(w, id);
  if (YERKOSE.has(id)) return yerkoseView(w);
  if (GARAGE.has(id)) return withKit(w, id, garageView(w, id));
  if (id === "kose") {
    const v = cornerView(w);
    return allHere() ? { ...v, groups: [...v.groups, ...cornerMore(w)] } : v;
  }
  if (id === "saglik") return clinicView(w);
  if (id === "zula") return ustView(w);
  if (id === "deniz") return seaView(w);
  if (id === "saatci") return saatciView(w);
  if (SEMTLER.has(id)) return semtView(w, id);
  if (id === "mobilya") return houseView(w);
  if (WEAR.has(id)) return withKit(w, id, wear(w, id));
  return CRIME.has(id) ? crimeView(w, id) : MONEY.has(id) ? financeView(w, id) : LIFE.has(id) ? lifeView(w, id) : withKit(w, id, nightView(w, id));
}
const wear = (w: World, id: string): View => {
  const v = wearView(w, id);
  return id === "giyim" && !v.closed ? { ...v, groups: [...v.groups, boyunlukGrup(w)] } : v;
};
/** What an ordinary counter has besides, for whoever is getting ready for something. */
function withKit(w: World, id: string, v: View): View {
  const l = v.closed ? [] : kitFor(w, id);
  return l.length ? { ...v, groups: [{ title: "Bir gecelik", note: "Ne için olduğu sorulmadı; sorulmadığı belli edildi.", actions: l }, ...v.groups] } : v;
}

/** Do one thing at a counter; whatever came of it trains the attribute it used. */
export function serviceAct(w: World, id: string, action: string, amount: number): string {
  const before = snap(w.player),
    laf = w.player.house.laf,
    said = act(w, id, action, amount);
  trainService(w, id, before);
  if (!allHere()) return said;
  // what is said again when one has got up from the chair is said by the same person
  if (w.player.house.laf !== laf) w.player.house.laf = buradaSoz(w, id, w.player.house.laf ?? "") || undefined;
  return buradaSoz(w, id, said);
}
function act(w: World, id: string, action: string, amount: number): string {
  if (w.over) return "Artık yapılacak bir şey yok.";
  if (w.player.sleepUntil > 0) return "Şu an hiçbir şey yapacak hâlde değilsin.";
  if (id === "sube" || id.startsWith("sube:")) return subePress(w, id.slice(5), action);
  if (id === "tramvay") return tramAct(w, action);
  if (id === "kaza") return kazaAct(w, action);
  if (kapiMi(id)) return kapiAct(w, action);
  if (mekanMi(id)) return mekanAct(w, id, action);
  if (ozelMi(id)) return ozelAct(w, id, action);
  if (id === "bufe") return bufeAct(w, action);
  if (meslekMi(id)) return meslekAct(w, id, action);
  const more = allHere() ? disEkPress(w, id, action, !!sheetOf(w, id).closed) : null;
  if (more !== null) return more;
  if (id.startsWith("yer:")) return yerAct(w, id.slice(4), action);
  if (id.startsWith("cocuk:")) return doWith(w, Number(id.slice(6)), action as Doing);
  if (id.startsWith("mulk:") || id.startsWith("semtev:")) return lifeAct(w, "emlak", action, amount);
  if (id.startsWith("hane:")) return haneAct(w, id.slice(5), action);
  if (id === "gorus") return gorusAct(w, action);
  if (action === "boyunluk") return id === "giyim" ? boyunlukAl(w) : "";
  if (SELVILI.has(id)) return selviliAct(w, id, action);
  if (LEISURE.has(id)) return leisureAct(w, action);
  if (ROAD.has(id)) return roadAct(w, id, action);
  if (action.startsWith("alet:")) return kitFor(w, id).some((a) => a.id === action) ? buyKit(w, action.slice(5)) : "";
  if (CAPER.has(id)) return tableAct(w, action);
  if (SHADE.has(id)) return shadeAct(w, id, action);
  if (HABIT.has(id)) return habitAct(w, action);
  if (QUARTER.has(id)) return quarterPress(w, id, action);
  if (HAL.has(id)) return halPress(w, id, action);
  if (AKS.has(id)) return aksPress(w, id, action);
  if (DIS.has(id)) return disPress(w, id, action);
  if (KAYIP.has(id)) return kayipAct(w, id, action);
  if (YERKOSE.has(id)) return yerkoseAct(w, action);
  if (GARAGE.has(id)) return garageAct(w, id, action);
  if (id === "kose") return (allHere() ? cornerMoreAct(w, action) : null) ?? cornerAct(w, action);
  if (id === "saglik") return clinicAct(w, action);
  if (id === "zula") return ustAct(w, action);
  if (id === "deniz") return seaAct(w, action);
  if (id === "saatci") return saatciAct(w, action);
  if (SEMTLER.has(id)) return semtAct(w, id, action);
  if (id === "mobilya") return shopOpen(minuteOf(w)) ? order(w, action.replace("esya:", "")) : "Kapalı.";
  if (WEAR.has(id)) return wearAct(w, id, action);
  return CRIME.has(id) ? crimeAct(w, id, action) : MONEY.has(id) ? financeAct(w, id, action, amount) : LIFE.has(id) ? lifeAct(w, id, action, amount) : nightAct(w, id, action, amount);
}
