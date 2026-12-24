// The page a life ends on, the table at the notary's, and the first line of whoever has the keys now. What is left and who gets what is
// worked out in sim/heir.ts; this file comes with it, after the first screen.
import type { World } from "../core/types.ts";
import { dateText, minuteOf } from "../core/time.ts";
import { tl } from "../core/money.ts";
import { dative } from "../core/suffix.ts";
import { portrait } from "../render/folk.ts";
import { TABLE } from "../world/heir.ts";
import { estateOf, handText, heirs, inherit, lineage, shareOf, type Way3 } from "../sim/heir.ts";
import { epilogue } from "../sim/story.ts";
import { ageOf } from "../sim/career.ts";
import { kidAt } from "../sim/child.ts";
import { icon } from "./icons.ts";
import { esc } from "./esc.ts";
import { kidPic } from "./kids.ts";
import { kidLook } from "../sim/child.ts";

/** Whose turn it might be, and what was said when it was. */
export const desk = { i: 0, said: "", name: "" };
const row = (a: string, b: string, cls = ""): string => `<div${cls ? ` class="${cls}"` : ""}><span>${esc(a)}</span><b>${esc(b)}</b></div>`,
  rows = (list: string[]): string => (list.length ? `<div class="rows">${list.join("")}</div>` : "");

/** The end: what it came to, how the stories ended, and who could go on. */
export function endPage(w: World, sum: (left: number) => string): string {
  const p = w.player,
    e = estateOf(w),
    list = heirs(w),
    mate = p.love.stage === 4 ? (w.npcs.find((n) => n.id === p.love.who)?.title ?? "") : "",
    kids = list.map((q) => q.name).join(", "),
    who = e.net <= 0 ? (e.net < 0 ? "Borç maldan çok; reddedenin cebinden kuruş çıkmaz." : "Geride bölüşülecek bir şey kalmadı.") : mate && kids ? `Mirasın dörtte biri eşi ${dative(mate)}, dörtte üçü çocuklarına (${kids}) kaldı.` : kids ? `Mirasın tamamı çocuklarına (${kids}) kaldı.` : mate ? `Çocuğu yoktu; mirasın yarısı eşi ${dative(mate)}, yarısı memleketteki ailesine kaldı.` : "Eşi ve çocuğu yoktu; mirası memleketteki ailesine kaldı.",
    line = lineage(w);
  return `<div class="sheet card intro son"><p class="eyebrow">Hayat bitti · ${esc(dateText(minuteOf(w)))}</p><h2>${esc(p.name)}, ${ageOf(w)}</h2><p>${esc(w.over ?? "")}</p>
    <p>${esc(sum(e.net))}</p>
    <p>${esc(who)}</p>
    ${list.length ? `<h3>Anahtar kimde</h3><div class="mirascilar">${list.map((q) => `<button data-heir="kim:${q.i}">${kidPic(kidLook(kidAt(w, `cocuk${q.i}`)!, minuteOf(w)))}<span><b>${esc(q.name)} ile sürdür</b><small>${q.age} yaşında, ${esc(q.what)}${q.wait ? ` · ${q.wait} yıl sonra, on sekizinde` : ""}</small></span></button>`).join("")}</div>` : ""}
    ${epilogue(p).map(([name, text]) => `<p class="epi"><b>${esc(name)}</b> ${esc(text)}</p>`).join("")}
    ${line.length ? `<h3>Ondan öncekiler</h3>${rows(line.map(([a, b]) => row(a, b)))}` : ""}
    ${/aşırı doz/.test(w.over ?? "") ? `<p class="note">Bu bir oyun. Gerçek hayatta yardım var ve işe yarıyor: acil durumda <b>112</b>, danışmak için <b>115 YEDAM</b> (Yeşilay) ve <b>191</b>.</p>` : ""}
    <div class="menu"><button ${list.length ? "" : `class="primary" `}data-a="share">${icon("paylas", 1.25)} Bu ömrü paylaş</button><button data-a="quit">Ana menü</button></div></div>`;
}
/** The long table and the short paper. */
export function tablePage(w: World): string {
  if (desk.said) return `<div class="sheet card intro son"><p class="eyebrow">${esc(dateText(minuteOf(w)))}</p><h2>${esc(w.player.name)}, ${ageOf(w)}</h2>${portraitOf(w)}<p>${esc(desk.said)}</p><p>${esc(w.toast?.text ?? "")}</p><div class="menu"><button class="primary" data-heir="basla">Sokağa çık</button></div></div>`;
  const e = estateOf(w),
    q = heirs(w).find((x) => x.i === desk.i)!,
    way = (how: Way3, label: string): string => {
      const s = shareOf(w, how, e, q.wait > 0),
        things = s.take.map((id) => e.goods.find((g) => g.id === id)!.what),
        what = how === "ret" ? "Ne mal, ne borç. Kiralık bir oda, cebindeki para, bir albüm." : s.cash < 0 ? `${tl(-s.cash)} borç sana geçer, icrada.` : `${things.length ? `${things.slice(0, 3).join(", ")}${things.length > 3 ? ` ve ${things.length - 3} şey daha` : ""}${s.cash > 0 ? ", " : ""}` : ""}${s.cash > 0 || !things.length ? `${tl(s.cash)} para` : ""}`;
      return `<button data-heir="al:${how}"${(how === "devir" || how === (e.net > 0 ? "kalsin" : "ret")) ? ` class="primary"` : ""}><span><b>${label}</b><small>${esc(what)}</small></span></button>`;
    },
    hand = !w.over,
    s = shareOf(w, hand ? "devir" : "satilsin", e),
    fixed = e.goods.some((g) => (q.wait > 0 ? /^mulk/ : /^(mulk|arac|dukkan)/).test(g.id));
  return `<div class="sheet card intro son"><p class="eyebrow">${hand ? "Anahtar" : "Miras"}</p><h2>${esc(q.name)}</h2><p>${esc(hand ? handText(w, q.i) : TABLE)}</p>
    ${rows([
      ...e.goods.map((g) => row(g.what, tl(g.v))), ...e.debts.map((g) => row(g.what, `−${tl(g.v)}`, "eksi")), row(e.net >= 0 ? "Kalan" : "Borç maldan çok", tl(Math.abs(e.net)), "toplam"),
      ...(e.net > 0 && e.mate ? [row("Eşin payı, dörtte bir", tl(e.net * 0.25))] : []), ...(e.kids > 1 && e.net > 0 ? [row(`Çocuk başına (${e.kids})`, tl(s.share))] : []), ...(s.tax ? [row(hand ? "Bağış vergisi" : "Veraset vergisi", `−${tl(s.tax)}`, "eksi")] : []),
    ])}
    ${hand ? `<p class="note">Kalanı seninle memlekete gelir. Bundan sonra ${esc(q.name)} olarak oynarsın; sen telefondaki ${w.player.bio.sex === "e" ? "babası" : "annesi"} olursun. Geri dönüşü yok.</p>` : ""}
    <div class="mirascilar yollar">${hand ? way("devir", "Anahtarları ver") : `${fixed && e.net > 0 ? way("kalsin", "Kabul et, dursun") : ""}${way("satilsin", fixed ? "Kabul et, satılsın, bölüşülsün" : "Kabul et")}${way("ret", "Reddet")}`}</div>
    <div class="menu"><button ${hand ? `data-a="close"` : `data-heir="geri"`}>← ${hand ? "Vazgeç" : "Geri"}</button></div></div>`;
}
const portraitOf = (w: World): string => `<img class="face" alt="" src="${portrait(w.player.look).canvas().toDataURL()}" />`;
/** A button on either page: which panel comes next, or that the street is there. */
export function heirPress(w: World, code: string): "over" | "miras" | "sokak" {
  const [verb, a] = code.split(":");
  if (verb === "kim") Object.assign(desk, { i: Number(a), said: "", name: "" });
  else if (verb === "geri") return "over";
  else if (verb === "basla") {
    desk.said = "";
    return "sokak";
  } else if (verb === "al") desk.said = inherit(w, desk.i, a as Way3);
  return "miras";
}
