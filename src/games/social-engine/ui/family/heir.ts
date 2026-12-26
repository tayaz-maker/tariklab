// The page a life ends on, the table at the notary's, and the first line of whoever has the keys now. What is left and who gets what is
// worked out in sim/family/heir.ts; this file comes with it, after the first screen.
import type { World } from "../../core/types.ts";
import { dateText, minuteOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { dative } from "../../core/suffix.ts";
import { portrait } from "../../render/folk.ts";
import { TABLE } from "../../world/family/heir.ts";
import { estateOf, handText, heirs, inherit, lineage, shareOf, type Way3 } from "../../sim/family/heir.ts";
import { epilogue } from "../../sim/people/story.ts";
import { neden, nedenAd } from "../../sim/body/fate.ts";
import { ageOf } from "../../sim/work/career.ts";
import { kidAt } from "../../sim/family/child.ts";
import { icon } from "../icons.ts";
import { esc } from "../esc.ts";
import { kidPic } from "./kids.ts";
import { kidLook } from "../../sim/family/child.ts";

/** Whose turn it might be, and what was said when it was. */
export const desk = { i: 0, said: "", name: "" };
const row = (a: string, b: string, cls = ""): string => `<div${cls ? ` class="${cls}"` : ""}><span>${esc(a)}</span><b>${esc(b)}</b></div>`,
  rows = (list: string[]): string => (list.length ? `<div class="rows">${list.join("")}</div>` : "");

/** Whoever is left behind, the nearest first: what they are, and who. */
function leftBehind(w: World): [string, string][] {
  const p = w.player,
    kin = (p.family?.kin ?? []).filter((k) => k.alive),
    mate = p.love.stage >= 2 ? w.npcs.find((n) => n.id === p.love.who) : undefined,
    friends = w.npcs.filter((n) => (n.rel.player ?? 0) >= 45 && n.id !== p.love.who).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0)),
    foe = [...w.npcs].sort((a, b) => (a.rel.player ?? 0) - (b.rel.player ?? 0))[0],
    out: [string, string][] = [];
  if (mate) out.push([p.love.stage === 4 ? "Eşi" : p.love.stage === 3 ? "Nişanlısı" : "Sevgilisi", mate.title]);
  const kids = heirs(w);
  if (kids.length) out.push([kids.length > 1 ? "Çocukları" : "Çocuğu", kids.map((k) => `${k.name}, ${k.age}`).join(" · ")]);
  for (const k of kin) out.push([k.id === "anne" ? "Annesi" : k.id === "baba" ? "Babası" : "Kardeşi", k.name]);
  if (friends.length) out.push([friends.length > 1 ? "Dostları" : "Dostu", `${friends.slice(0, 3).map((n) => n.title).join(", ")}${friends.length > 3 ? ` ve ${friends.length - 3} kişi daha` : ""}`]);
  if (foe && (foe.rel.player ?? 0) <= -45) out.push(["Selamsızı", foe.title]);
  return out;
}
/** What anybody should know who has read such a page: for a few of the ways it can end, and never as a lesson. */
const YARDIM: Record<string, string> = {
  doz: "Bu bir oyun. Gerçek hayatta yardım var ve işe yarıyor: acil durumda <b>112</b>, danışmak için <b>115 YEDAM</b> (Yeşilay).",
  kalp: "Bu bir oyun. Gerçekte göğüste baskı, kolda çenede uyuşma beklemez: <b>112</b>.", felc: "Bu bir oyun. Gerçekte yüzde kayma, kolda düşme, konuşmada bozulma beklemez: <b>112</b>.",
  soba: "Bu bir oyun. Gerçekte lodosta soba yakılmaz, baca her yıl temizlenir; baş ağrısıyla uyanan pencereyi açar, <b>112</b>'yi arar.",
};
for (const k of ["karisim", "ara", "nobet"]) YARDIM[k] = YARDIM.doz;
YARDIM.tansiyon = YARDIM.felc;
/** The end: what it came to, how the stories ended, and who could go on. */
export function endPage(w: World, sum: (left: number) => string): string {
  const p = w.player,
    e = estateOf(w),
    list = heirs(w),
    mate = p.love.stage === 4 ? (w.npcs.find((n) => n.id === p.love.who)?.title ?? "") : "",
    kids = list.map((q) => q.name).join(", "),
    who = e.net <= 0 ? (e.net < 0 ? "Borç maldan çok; reddedenin cebinden kuruş çıkmaz." : "Geride bölüşülecek bir şey kalmadı.") : mate && kids ? `Mirasın dörtte biri eşi ${dative(mate)}, dörtte üçü çocuklarına (${kids}) kaldı.` : kids ? `Mirasın tamamı çocuklarına (${kids}) kaldı.` : mate ? `Çocuğu yoktu; mirasın yarısı eşi ${dative(mate)}, yarısı memleketteki ailesine kaldı.` : "Eşi ve çocuğu yoktu; mirası memleketteki ailesine kaldı.",
    line = lineage(w),
    k = p.omur?.oldu?.k ?? "",
    why = neden(w),
    left = leftBehind(w);
  return `<div class="sheet card intro son"><p class="eyebrow">Hayat bitti · ${esc(dateText(minuteOf(w)))}</p><h2>${esc(p.name)}, ${ageOf(w)}</h2><p>${esc(w.over ?? "")}</p>
    ${why.length ? `<div class="neden"><b>${icon("nabiz", 1.5)} ${esc(nedenAd(k))}</b>${why.map((q) => `<span>${esc(q)}</span>`).join("")}</div>` : ""}
    <p>${esc(sum(e.net))}</p>
    ${left.length ? `<h3>Geride kalanlar</h3>${rows(left.map(([a, b]) => row(a, b)))}` : `<p>Geride onu bekleyen kimse kalmadı; kediler sayılmazsa.</p>`}
    <p>${esc(who)}</p>
    ${list.length ? `<h3>Anahtar kimde</h3><div class="mirascilar">${list.map((q) => `<button data-heir="kim:${q.i}">${kidPic(kidLook(kidAt(w, `cocuk${q.i}`)!, minuteOf(w)))}<span><b>${esc(q.name)} ile sürdür</b><small>${q.age} yaşında, ${esc(q.what)}${q.wait ? ` · ${q.wait} yıl sonra, on sekizinde` : ""}</small></span></button>`).join("")}</div>` : ""}
    ${epilogue(p).map(([name, text]) => `<p class="epi"><b>${esc(name)}</b> ${esc(text)}</p>`).join("")}
    ${line.length ? `<h3>Ondan öncekiler</h3>${rows(line.map(([a, b]) => row(a, b)))}` : ""}
    ${YARDIM[k] ? `<p class="note">${YARDIM[k]}</p>` : ""}
    <div class="menu">${list.length ? "" : `<button class="primary" data-a="yenihayat">Yeni hayat</button>`}<button data-a="share">${icon("paylas", 1.25)} Bu ömrü paylaş</button><button data-a="quit">Ana menü</button></div></div>`;
}
/** The long table and the short paper. */
export function tablePage(w: World): string {
  if (desk.said) return `<div class="sheet card intro son"><p class="eyebrow">${esc(dateText(minuteOf(w)))}</p><h2>${esc(w.player.name)}, ${ageOf(w)}</h2>${portraitOf(w)}<p>${esc(desk.said)}</p><p>${esc(w.toast?.text ?? "")}</p><div class="menu"><button class="primary" data-heir="basla">Sokağa çık</button></div></div>`;
  const e = estateOf(w),
    q = heirs(w).find((x) => x.i === desk.i)!,
    way = (how: Way3, label: string): string => {
      const s = shareOf(w, how, e, q.wait > 0, q.i),
        things = s.take.map((id) => e.goods.find((g) => g.id === id)!.what),
        what = how === "ret" ? "Ne mal, ne borç. Kiralık bir oda, cebindeki para, bir albüm." : s.cash < 0 ? `${tl(-s.cash)} borç sana geçer, icrada.` : `${things.length ? `${things.slice(0, 3).join(", ")}${things.length > 3 ? ` ve ${things.length - 3} şey daha` : ""}${s.cash > 0 ? ", " : ""}` : ""}${s.cash > 0 || !things.length ? `${tl(s.cash)} para` : ""}`;
      return `<button data-heir="al:${how}"${(how === "devir" || how === (e.net > 0 ? "kalsin" : "ret")) ? ` class="primary"` : ""}><span><b>${label}</b><small>${esc(what)}</small></span></button>`;
    },
    hand = !w.over,
    s = shareOf(w, hand ? "devir" : "satilsin", e, false, q.i),
    fixed = e.goods.some((g) => (q.wait > 0 ? /^mulk/ : /^(mulk|arac|dukkan)/).test(g.id));
  return `<div class="sheet card intro son"><p class="eyebrow">${hand ? "Anahtar" : "Miras"}</p><h2>${esc(q.name)}</h2><p>${esc(hand ? handText(w, q.i) : TABLE)}</p>
    ${rows([
      ...e.goods.map((g) => row(g.what, tl(g.v))), ...e.debts.map((g) => row(g.what, `−${tl(g.v)}`, "eksi")), row(e.net >= 0 ? "Kalan" : "Borç maldan çok", tl(Math.abs(e.net)), "toplam"),
      ...(e.net > 0 && e.mate ? [row("Eşin payı, dörtte bir", tl(e.net * 0.25))] : []), ...(e.kids > 1 && e.net > 0 ? [row(w.player.vefa?.kagit && w.player.vefa.kagit.ev !== "esit" && !hand ? `Vasiyete göre ${q.name}` : `Çocuk başına (${e.kids})`, tl(s.share))] : []), ...(s.tax ? [row(hand ? "Bağış vergisi" : "Veraset vergisi", `−${tl(s.tax)}`, "eksi")] : []),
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
