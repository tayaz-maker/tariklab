import type { World } from "../core/types.ts";
import { type View, financeAct, financeView } from "./finance.ts";

// A service is a counter rather than a person: a bank branch, a cash machine, a jeweller.
// Each one describes itself as plain data (a View) and answers one action at a time, so the
// interface can lay any of them out the same way and tests can use them without a screen.

/** Services reached through the arcade's own door rather than from the street. */
const PASAJ: View = {
  title: "Sahaf Pasajı",
  sub: "Çarşı Sokağı No: 12. Zemin katta sahaf ve kuyumcu, üst katta banka.",
  lines: [],
  groups: [
    { title: "Zemin kat", actions: [{ id: "go:kuyumcu", label: "Sarraf Agop · kuyumcu & döviz bürosu" }] },
    { title: "Birinci kat", actions: [{ id: "go:banka", label: "Daramcık Bankası · Çarşı Şubesi" }] },
  ],
};

export function serviceView(w: World, id: string): View {
  return id === "pasaj" ? PASAJ : financeView(w, id);
}

export function serviceAct(w: World, id: string, action: string, amount: number): string {
  return financeAct(w, id, action, amount);
}
