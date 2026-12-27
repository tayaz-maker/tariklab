// Boğaziçi over and above its lessons (sim/work/school.ts): who sits nearby, the four tables at the South Gate, the grass of the South Campus with somebody
// or without, three days of festival in May. It hangs on two places of Sarıyer (sim/play/semtoyun.ts) and comes after the first screen.
import type { Npc, World } from "../../core/types.ts";
import { dateOf, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, pick2, rnd2 } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { isKnown } from "../../world/district.ts";
import type { Mekan } from "../../world/areas/mekan.ts";
import { CIM, KAMPUS, KULUPLER, SENLIK, SINIF } from "../../world/work/bogazici.ts";
import { BOGAZICI, PUAN, schoolOf } from "../../world/work/schools.ts";
import { duy } from "../body/duygu.ts";
import { hold } from "../body/vice.ts";
import type { Action, Group } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { yerlestir } from "../gecis.ts";
import { chanceOf } from "../people/story.ts";
import { hasNumber, text } from "../phone.ts";
import { train } from "../rpg.ts";
import { bump, unwind } from "../stats.ts";

export const SEMT = "sariyer";
export const kampusYeri = (id: string): boolean => id === "sar.kulup" || id === "sar.orta";
/** Whoever has a student's card, or had one. */
export const ogrenci = (w: World): boolean => !!w.player.school.at?.id.startsWith("bgz.") || !!w.player.school.f.bgz;
/** Whether the door is open to this life: from the lycée, or by the marks. */
export const kabul = (w: World): boolean => w.player.bio.origin === "gsl" || w.player.rpg.attr.zihin >= PUAN;
const CAY = 4;
const gun = (w: World): number => dayOf(minuteOf(w));
const bugun = (w: World, k: string): boolean => w.player.done[k] === gun(w);
const yak = (n: Npc, v: number): void => void (n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v)));
const kisi = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id);
const off = (t: string): { off?: string } => (t ? { off: t } : {});

/** Three who sit nearby, once the quarter has come over the line: they are there whether one has walked its street or not. */
export function yanSira(w: World): void {
  const a = w.player.school.at;
  if (!a?.id.startsWith("bgz.") || a.pals.length || !isKnown(SEMT)) return;
  yerlestir(w, SEMT);
  const key = (id: string): number => hash(w.seed, hashStr(id), hashStr(a.id));
  a.pals = SINIF.filter((id) => kisi(w, id)).sort((x, y) => key(x) - key(y)).slice(0, 3);
}
/** The first morning of somebody who came with a place there: which department, or "". */
export function hazirBolum(w: World): string {
  const f = w.player.school.f, s = BOGAZICI[(f.bolum ?? 0) - 1];
  delete f.bolum;
  return s?.id ?? "";
}
/** Once a week or so, while one only sits in lessons and goes home. */
export function kampusHaber(w: World, m: number): void {
  const p = w.player;
  if (dayOf(m) % 7 === 5 && !p.done[`semt:${SEMT}`] && (p.done.kampusHaber ?? 0) < 3) {
    p.done.kampusHaber = (p.done.kampusHaber ?? 0) + 1;
    text(w, "okul", KAMPUS.gezmedin, { kind: "bilgi" });
  }
  if (senlikMi(m) && dateOf(m).d === 18) text(w, "okul", `Boğaziçi: ${SENLIK.haber}`, { kind: "bilgi" });
}

// ---- the places ----------------------------------------------------------------------------------------------------------------------------------------
export const senlikMi = (m: number): boolean => dateOf(m).mo === 5 && dateOf(m).d >= 18 && dateOf(m).d <= 20;
/** Students one has met, who are about; whoever one is with comes first. */
function cimde(w: World): Npc[] {
  const p = w.player, who = p.love.who;
  return ["sar.duru", ...SINIF].flatMap((id) => kisi(w, id) ?? []).filter((n) => (p.met[n.id] || hasNumber(w, n.id)) && n.hidden !== "away" && n.act.type !== "sleep" && (n.rel.player ?? 0) > -10)
    .sort((a, b) => Number(b.id === who) - Number(a.id === who) || (b.rel.player ?? 0) - (a.rel.player ?? 0) || a.id.localeCompare(b.id)).slice(0, 4);
}
const sevgili = (w: World): Npc | undefined => (w.player.love.stage >= 1 && w.player.love.who?.startsWith("sar.") ? cimde(w).find((n) => n.id === w.player.love.who) : undefined);

export function kampusGrup(w: World, q: Pick<Mekan, "id">): Group[] {
  const p = w.player, m = minuteOf(w), tod = todOf(m), okur = ogrenci(w);
  if (q.id === "sar.kulup") {
    if (!okur) return [{ title: "Kulüpler", note: "Kayıt öğrenci kimliğiyle. Masadaki yine de çay uzattı.", actions: [] }];
    const k = KULUPLER[(p.done.klup ?? 0) - 1];
    if (!k) return [{ title: "Kulüpler", note: "Dört masa, dört ayrı gürültü. Birine yazılabilirsin.", actions: KULUPLER.map((x, i): Action => ({ id: `kl${"abcd"[i]}`, label: `${x.ad} · yazıl` })) }];
    const n = p.done[`klup:${k.id}`] ?? 0, gece = n % 4 === 3;
    return [{ title: k.ad, note: k.not, lines: [["Toplantı", `${n} kere`], ["Sıradaki", gece ? k.gece : "olağan toplantı"]], actions: [
      { id: "klg", label: gece ? `${k.gece} · 🎲 %${Math.round(chanceOf(p, { attr: k.nitelik, diff: 5 }) * 100)}` : "Toplantıya kal · bir buçuk saat", ...off(bugun(w, "klupGun") ? "bugün toplandınız" : tod < hm(17) ? "akşam beşten sonra" : p.energy < 14 ? "yorgunsun" : "") },
      { id: "kly", label: "Kulüpten ayrıl" },
    ] }];
  }
  const out: Group[] = [], l = cimde(w), es = sevgili(w), at = p.school.at?.id.startsWith("bgz.") ? p.school.at : null;
  if (senlikMi(m)) out.push({ title: SENLIK.baslik, note: SENLIK.not, actions: [{ id: "senlik", label: "Sahnenin önüne geç · üç saat", ...off(bugun(w, "senlik") ? "sesin kısıldı" : tod < hm(16) ? "sahne dörtte açılıyor" : p.energy < 15 ? "ayakta duramazsın" : "") }] });
  if (es) out.push({ title: es.title, note: p.love.stage >= 2 ? "Çimde yanındaki yeri ceketiyle tutmuş." : "Seni gördü, saçını düzeltti, görmemiş gibi yaptı.", actions: [
    { id: "yuru", label: "Boğaz’a kadar yürüyün · bir saat", ...off(bugun(w, "kampusYuru") ? "bugün yürüdünüz" : p.energy < 12 ? "yorgunsun" : "") },
    ...(p.love.stage >= 2 ? [{ id: "kal", label: "Geceyi birlikte geçirin", ...off(tod < hm(20) ? "akşam sekizden sonra" : "") }] : []),
  ] });
  out.push({ title: "Çimde", note: l.length ? "Kim müsaitse yanına çök. Çay senden." : "Tanıdığın kimse yok daha. Bir öğrenciyle tanış ya da derse gir; çim kalabalıklaşır.", actions: l.map((n, i): Action => ({ id: `cim${"abcd"[i]}`, label: `${n.title} · çay ${tl(CAY)}, kırk dakika`, ...off(bugun(w, `cim:${n.id}`) ? "bugün oturdunuz" : p.money + p.fin.bank < CAY ? "çay parası yok" : "") })) });
  if (at && l.length) out.push({ title: "Defter", actions: [{ id: "ortak", label: "Beraber ders çalışın · bir saat", ...off(at.frozen ? "kaydın donuk" : bugun(w, "kampusDers") ? "bugün çalıştınız" : p.energy < 15 ? "gözün satırda kalmıyor" : "") }] });
  return out;
}
export function kampusAct(w: World, id: string): string {
  const p = w.player, m = minuteOf(w), l = cimde(w), es = sevgili(w), at = p.school.at;
  if (id === "kly") {
    delete p.done.klup;
    return "Listeden adını sildiler. Kalemi yine de sende bıraktılar.";
  }
  if (id === "klg") {
    const k = KULUPLER[p.done.klup - 1], n = p.done[`klup:${k.id}`] ?? 0, gece = n % 4 === 3, ok = !gece || rnd2(w) < chanceOf(p, { attr: k.nitelik, diff: 5 });
    p.done[`klup:${k.id}`] = n + 1;
    p.done.klupGun = gun(w);
    p.energy = Math.max(4, p.energy - 12);
    train(w, k.nitelik, gece ? 8 : 4);
    bump(p, "moral", gece ? (ok ? 9 : 4) : 3);
    bump(p, "sosyallik", 1.5);
    if (gece && ok) bump(p, "itibar", 1);
    // two of the club, whoever they are, know one by now
    for (const n of SINIF.flatMap((x) => kisi(w, x) ?? []).sort((a, b) => hash(w.seed, hashStr(a.id), hashStr(k.id)) - hash(w.seed, hashStr(b.id), hashStr(k.id))).slice(0, 2)) {
      p.met[n.id] ??= { n: 1, day: gun(w), facts: 0, small: -1, news: -1 };
      yak(n, gece ? 5 : 2.5);
    }
    hold(w, "semt", gece ? 180 : 90);
    return gece ? `${k.gece}. ${ok ? k.olur : k.olmaz}` : k.toplanti[n % k.toplanti.length];
  }
  if (/^kl[abcd]$/.test(id)) {
    p.done.klup = "abcd".indexOf(id[2]) + 1;
    return `${KULUPLER[p.done.klup - 1].ad}: adın listede. Toplantı akşam beşten sonra, burada.`;
  }
  if (id === "senlik") {
    p.done.senlik = gun(w);
    for (const n of l) yak(n, 5);
    p.energy = Math.max(4, p.energy - 16);
    bump(p, "moral", 10);
    unwind(p, gun(w));
    hold(w, "semt", 180);
    return SENLIK.olur[dateOf(m).d % SENLIK.olur.length];
  }
  if (id === "ortak" && at) {
    p.done.kampusDers = gun(w);
    at.steps = r2(at.steps + 1);
    for (const n of l.slice(0, 2)) yak(n, 3);
    train(w, schoolOf(at.id).attr, 2);
    p.energy = Math.max(4, p.energy - 8);
    hold(w, "ders", 60);
    return pick2(w, CIM.ders).replaceAll("{n}", l[0].title);
  }
  if (id === "yuru" && es) {
    p.done.kampusYuru = gun(w);
    yak(es, 6);
    p.love.huzur = Math.min(100, p.love.huzur + 6);
    if (p.love.stage === 1) p.love.flirts++;
    bump(p, "moral", 5);
    p.energy = Math.max(4, p.energy - 8);
    duy(w, "bulusma", es.title);
    hold(w, "semt", 60);
    return pick2(w, CIM.yuru).replaceAll("{n}", es.title);
  }
  if (id === "kal" && es) {
    yak(es, 6);
    p.love.huzur = Math.min(100, p.love.huzur + 8);
    bump(p, "moral", 8);
    p.energy = 88;
    p.done.kampusGece = (p.done.kampusGece ?? 0) + 1;
    unwind(p, gun(w));
    hold(w, "semt", (todOf(m) < hm(8) ? 0 : 1440) + hm(8) - todOf(m));
    return CIM.gece[(p.done.kampusGece - 1) % CIM.gece.length].replaceAll("{n}", es.title);
  }
  const n = l["abcd".indexOf(id[3])];
  if (!id.startsWith("cim") || !n || !fromPurse(w, CAY, "çay")) return "";
  p.done[`cim:${n.id}`] = gun(w);
  p.met[n.id] ??= { n: 1, day: gun(w), facts: 0, small: -1, news: -1 };
  yak(n, 5);
  bump(p, "moral", 3);
  bump(p, "sosyallik", 1);
  hold(w, "semt", 40);
  return pick2(w, CIM.otur).replaceAll("{n}", n.title);
}
