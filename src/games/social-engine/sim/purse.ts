// What one can lay on the counter. Cash and the account are as good as each other everywhere; a card is taken where there is a till and a
// receipt, and never across a kitchen table. Everything that is paid for from both goes through here, so that whoever carries a card can use
// it everywhere it is taken (sim/card.ts), and nobody has to know at each counter that there is such a thing.
import type { Player } from "../core/types.ts";
import { r2 } from "../core/money.ts";

/** What a card is taken for. */
const TAKEN = new Set(["ev", "eşya", "tamir", "tadilat", "diş", "terapi", "ilaç", "sağlık", "çocuk", "okul", "düğün", "telefon", "fatura", "giyim", "araç", "yemek", "eş", "ehliyet", "üyelik"]);
/** Everything that has been put on the card and not been paid. */
export const owedOnCard = (p: Player): number => (p.fin.card ? r2(p.fin.card.open + p.fin.card.owed + p.fin.card.taksit.reduce((s, q) => s + q.sum * q.left, 0)) : 0);
/** What is still free on the card for something of this kind. */
export function cardRoom(p: Player, what: string): number {
  const c = p.fin.card;
  return !c || c.shut || c.how === "dur" || !TAKEN.has(what) ? 0 : Math.max(0, r2(c.limit - owedOnCard(p)));
}
/** Everything there is to pay with. */
export const able = (p: Player, what = ""): number => r2(p.money + p.fin.bank + cardRoom(p, what));
/** What is bought in instalments when it goes on the card, and over how many months. */
const SLOW = new Set(["eşya", "tadilat", "düğün", "diş", "araç"]),
  MONTHS = 6;
/** Pay for something. Says no when there is not enough. Returns how much of it left the purse and the account. */
export function spend(p: Player, of: number, what = "", first: "bank" | "cash" = "bank"): number | null {
  const sum = r2(of);
  if (able(p, what) < sum) return null;
  const c = p.fin.card,
    all = c?.how === "hep" && cardRoom(p, what) >= sum,
    own = all ? 0 : Math.min(sum, r2(p.money + p.fin.bank)),
    a = first === "bank" ? Math.min(p.fin.bank, own) : Math.min(p.money, own),
    b = r2(own - a),
    rest = r2(sum - own);
  p.fin.bank = r2(p.fin.bank - (first === "bank" ? a : b));
  p.money = r2(p.money - (first === "bank" ? b : a));
  if (rest > 0) {
    if (SLOW.has(what) && rest >= 240) c!.taksit.push({ what, sum: r2(rest / MONTHS), left: MONTHS });
    else c!.open = r2(c!.open + rest);
  }
  return r2(own);
}
