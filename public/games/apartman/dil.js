// Apartman · languages. New text is written as [tr, en, pl] and picked here;
// older text (story chains, issue titles) goes through the site's own layer.
import { loc } from "../next-wave/shared/runtime.js";
import { SABLON, sablonAnahtar } from "./cozumler.js";
import { EN_ZINCIR } from "./zincir-en.js";
import { BASLIK } from "./basliklar.js";

export const dil = () => {
  const l = window.tlabI18n?.getLang?.();
  return l === "en" || l === "pl" ? l : "tr";
};
const SIRA = { tr: 0, en: 1, pl: 2 };
export const L = (t) => (Array.isArray(t) ? t[SIRA[dil()]] ?? t[0] : String(t ?? ""));
const YEREL = { tr: "tr-TR", en: "en-US", pl: "pl-PL" };
export const sayi = (n) => new Intl.NumberFormat(YEREL[dil()]).format(Math.round(n));
/** One unit of the rules is ten lira. */
export const para = (n) => `${n < 0 ? "−" : ""}₺${sayi(Math.abs(n) * 10)}`;
export const paraFark = (n) => `${n > 0 ? "+" : ""}${para(n)}`;

const OZEL = {
  "Ucuz yama yeniden arızalandı": ["Ucuz yama yeniden arızalandı", "The cheap patch has failed again", "Tania łata znów puściła"],
  "Ortak giderler ödenemedi: elektrik ve temizlik faturası gecikti": ["Ortak faturalar ödenemedi", "The shared bills went unpaid", "Wspólne rachunki niezapłacone"],
  "Aidat isyanı: liste asılsın deniyor": ["Aidat isyanı", "A revolt over the dues", "Bunt o opłaty"],
};
export function baslik(issue) {
  const ozel = OZEL[issue?.title];
  if (ozel) return L(ozel);
  const b = SABLON[sablonAnahtar(issue)]?.b || BASLIK[String(issue?.id || "").split("@")[0]];
  return b ? L(b) : loc(issue?.title || issue?.type || "");
}

/**
 * Story text. Turkish is the source; English lives in zincir-en.js; Polish is
 * swapped in on the page from the Turkish by the site's Polish layer.
 */
// The one story that says the building's name: the Polish layer matches whole
// sentences, so with another sign on the wall it has to be spelled out here.
const ADIYLA_PL = "Kamienica Daramcık nie jest kopią osiedla obok. Tożsamość się albo zachowuje, albo sprzedaje.";
export function hikayeMetni(dugumId, alan, tr) {
  if (dil() === "pl" && tr.includes("Daramcık")) return ADIYLA_PL;
  if (dil() !== "en") return tr;
  const e = EN_ZINCIR[dugumId];
  return e?.[alan] || e?.[alan === "midBody" || alan === "lateBody" ? "body" : alan] || loc(tr);
}
export const secimMetni = (dugumId, secimId, tr) => (dil() !== "en" ? tr : EN_ZINCIR[dugumId]?.c?.[secimId] || loc(tr));
