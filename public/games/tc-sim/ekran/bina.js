/**
 * Names of the buildings: every flat that can be bought or rented stands in one.
 * Presentation only. The name follows from what a save already holds (the
 * neighbourhood, or the week the home was bought), so nothing new is stored.
 */
import { soz } from "./dil.js?v=10";

const APT = 0, SITE = 1, KONUT = 2;
export const BINALAR = [["Otuzbirler", APT], ["Döllük", SITE], ["Yaraklı", APT], ["Dalıyarak", KONUT], ["Domalan", APT], ["Yarakaltı", SITE], ["Götaltı", KONUT]];
const TAM = [(ad) => soz(`${ad} Apartmanı`, `${ad} Apartments`, `Blok ${ad}`), (ad) => soz(`${ad} Sitesi`, `${ad} Estate`, `Osiedle ${ad}`), (ad) => soz(`${ad} Konutları`, `${ad} Residences`, `Rezydencja ${ad}`)];
const TABELA = ["APT.", "SİTESİ", "KONUTLARI"];
const sira = (n) => ((Math.trunc(n) % BINALAR.length) + BINALAR.length) % BINALAR.length;
export const binaAdi = (n) => { const [ad, tur] = BINALAR[sira(n)]; return TAM[tur](ad); };
/** The plate over the door, as it is written in the street. */
export const binaLevhasi = (n) => { const [ad, tur] = BINALAR[sira(n)]; return `${ad.toLocaleUpperCase("tr")} ${TABELA[tur]}`; };

// Three neighbourhoods are always on the list; the chosen district takes one of the other four names, so a page never repeats itself.
const MAHALLE = { sirt: 0, kiyi: 5, ceper: 4 }, BOLGE = [1, 2, 3, 6];
const say = (text) => { let n = 0; for (const c of String(text)) n = (n * 31 + c.charCodeAt(0)) >>> 0; return n; };
export const mahalleBinasi = (quarterId) => MAHALLE[quarterId] ?? BOLGE[say(quarterId) % BOLGE.length];
/** Homes bought from the housing page: the offer of the week, and later the home bought in that week. */
export const ilanBinasi = (week, kind = "owner") => sira((Number(week) || 0) + (kind === "owner" ? 0 : 3));
export const mulkBinasi = (property) => ilanBinasi(property?.acquiredWeek, property?.occupancy === "owner" ? "owner" : "rental");
/** The building the player lives in, or -1: parents, shared flats and first studios have no plate. */
export function oturulanBina(state) {
  const own = state.wealth?.properties?.find((p) => p.occupancy === "owner");
  if (own) return mulkBinasi(own);
  const live = state.household?.semt?.holdings?.find((h) => h.occupancy === "live");
  return live ? mahalleBinasi(live.quarterId) : -1;
}
