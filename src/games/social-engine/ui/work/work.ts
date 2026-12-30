// Everything about a wage on the screen: what comes up at work and across an interviewer's desk, and the two pages of the
// telephone that go with it, the posts to be had and the post one has. What any of it means is decided in sim/work/career.ts.
import type { World } from "../../core/types.ts";
import { dateText, dayOf, minuteOf } from "../../core/time.ts";
import { count, tl } from "../../core/money.ts";
import { ATTR_LABELS } from "../../sim/rpg.ts";
import { PENSION, ageOf, apply, askBooks, askDole, bossOf, entryRung, insured, lacks, mateOf, momentAct, momentView, nerede, nextShift, pensionAge, resign, retire, rungOf, severance, takeLeave, tellOn, terms, vacancies, wageNow, withdraw, type WayOut } from "../../sim/work/career.ts";
import { WAYS, postOf, type Post } from "../../world/work/jobs.ts";
import { semtinden, tamAdi } from "../../world/areas/index.ts";
import { whenWord } from "../../sim/time/agenda.ts";
import { faceLook, portrait } from "../../render/folk.ts";
import { saati, ulkesi } from "../../sim/yer.ts";
import { calisabilir } from "../../sim/money/varsova.ts";
import { hakki, yurdu } from "../../sim/street/sinir.ts";
import { IS } from "../../world/money/varsova.ts";
import { FIRST } from "../../world/district.ts";
import { esc } from "../esc.ts";
import { feastPic } from "../scene.ts";
import { kidPic } from "../family/kids.ts";
import { caperPic, wardPic } from "../crime/caper.ts";
import { tasinPic } from "../family/tasinma.ts";
import { kulupPic } from "../play/kayip.ts";
import { nizamPic } from "../crime/nizam.ts";
import { habitPic } from "../body/habit.ts";
import { unPic } from "../street/fame.ts";
import { mahPic } from "../street/quarter.ts";
import { halPic } from "../body/hal.ts";
import { aksPic } from "../play/aksam.ts";
import { disPic } from "../play/dis.ts";
import { tahtaOf } from "../play/zanaat.ts";

/** A portrait of somebody who may never be seen in the street. */
const faces = new Map<string, string>();
const faceOf = (who: { name: string; look: Parameters<typeof faceLook>[1] }): string => {
  const key = `${who.name}|${Object.values(who.look).join()}`; // whoever has been to the barber has another picture
  let u = faces.get(key);
  if (!u) faces.set(key, (u = portrait(faceLook(who.name, who.look)).canvas().toDataURL()));
  return `<img class="face${who.name === "İçinden biri" ? " ic" : ""}" alt="" src="${u}" />`;
};
/** The odds of a roll, the way a conversation shows them. */
export const oddsOf = (o: WayOut): string => o.oyun ? ` · ${o.oyun}` : (o.sans !== undefined ? `  · yaşama %${Math.round(o.sans * 100)}` : o.check ? `  🎲 ${ATTR_LABELS[o.check[0]][0]} ${o.check[1]} · %${Math.round(o.chance! * 100)}` : "");

/** Words that are somebody else's, on paper of their own, for whoever reads them and for whatever reads them out. */
export const alinti = (t: string, dil: string, eser = ""): string => `<blockquote class="alinti" lang="${esc(dil)}">${esc(t)}${eser ? `<cite lang="tr">${esc(eser)}</cite>` : ""}</blockquote>`;
/** What was answered last and what came of it, and the page it belongs to. */
export const desk = { said: "", over: false, title: "", /** The picture that goes with it, for the evenings that have one. */ pic: "" };
/** A wedding's night is told in one go; each of its scenes has its own hour (world/family/wesele.ts: SAHNE). */
const GECE: Record<string, string> = { "wesele:0": "17:00", "wesele:1": "19:30", "wesele:2": "00:00", "wesele:3": "01:40" };
/** What has come up, as a page of its own. `line`: how a line with a roll at its end is written. */
export function workPage(w: World, line: (label: string) => string, rich: (t: string) => string): string {
  const v = momentView(w),
    at = w.player.career.at,
    pic = (): string => (desk.pic ? `<div class="an-sahne" aria-hidden="true" style="--kare:url(${desk.pic})"><i></i><i></i><i></i><i></i></div>` : "");
  if (v && !desk.over) desk.pic = at?.k === "aile" && at.id === "dugun" ? feastPic(w, at.what!) : at?.k === "isbasi" ? caperPic(w) : at?.k === "icerde" ? wardPic(w) : at?.k === "nizam" ? nizamPic(w) : at?.k === "huy" ? habitPic(w) : at?.k === "un" ? unPic(w) : at?.k === "mah" ? mahPic(w) : at?.k === "hal" ? halPic(w) : at?.k === "aks" ? aksPic(w) : at?.k === "dis" ? disPic(w) : at?.k === "tasin" ? tasinPic(w) : at?.k === "kulup" ? kulupPic(w) : "";
  if (!v || desk.over) return `<div class="sheet card an"><p class="eyebrow">${esc(desk.title)}</p>${pic()}<p class="an-son" role="status">${rich(desk.said)}</p><div class="menu"><button class="primary" data-w="kapat">Devam</button></div></div>`;
  desk.title = v.title;
  const bars = v.bars ? `<div class="an-cubuk">${v.bars.map(([name, part, tone]) => `<span class="${tone ?? ""}"><b>${esc(name)}</b><i class="gauge"><u style="transform:scaleX(${Math.max(0.02, part).toFixed(2)})"></u></i></span>`).join("")}</div>` : "";
  return `<div class="sheet card an"><p class="eyebrow">${esc(v.title)} · ${GECE[w.player.career.at?.id ?? ""] ?? saati(w)}</p>${tahtaOf(w) || pic()}${bars}
    ${desk.said ? `<p class="said" role="status">${rich(desk.said)}</p>` : ""}
    <div class="an-kisi">${v.who.kid ? kidPic(v.who.look) : faceOf(v.who)}<div><h2>${esc(v.who.name)}</h2><p>${esc(v.text)}</p></div></div>${v.soz ? alinti(v.soz.t, v.soz.dil, v.soz.eser) : ""}
    <div class="menu an-yol">${v.ways.map((o, i) => `<button data-w="yol:${esc(o.id)}"><span>${line(o.label + oddsOf(o))}</span><i class="n">${i + 1}</i></button>`).join("")}</div></div>`;
}
/** A press on it. True: there is more to read. */
export function workPress(w: World, code: string): boolean {
  if (code === "kapat") {
    desk.over = false;
    desk.said = "";
    return !!w.player.career.at;
  }
  desk.said = momentAct(w, code.slice(4)) || desk.said;
  desk.over = !w.player.career.at;
  return true;
}

// ---- on the telephone ------------------------------------------------------------------------------------------------------------------
type Act = (id: string, label: string, off?: string, cls?: string) => string;
export const workTabs = (w: World, on: string): string => `<div class="ph-tabs">${[["gunluk", "Günlük"], ["kadro", "Kadrolu"], ["isim", "İşim"], ["evden", "Evden"]].map(([id, label]) => `<button data-ph="kapi:${id}" class="${on === id ? "on" : ""}">${label}${id === "kadro" && !w.player.career.job ? ` ${vacancies(w).length}` : ""}</button>`).join("")}</div>`;
const card = (w: World, post: Post, act: Act): string => {
  const why = lacks(w, post),
    rung = entryRung(w, post);
  return `<div class="ph-job"><b>${esc(post.rungs[rung].title)} · ${esc(post.name)}</b><small>${esc(terms(w, post, rung))}${nerede(post.id) ? ` · ${esc(nerede(post.id))}` : ""}</small><q>${esc(post.card)}</q>${act(`basvur:${post.id}`, "Görüşme iste", why ?? (w.player.career.seek ? "bekleyen görüşmen var" : ""), "go")}</div>`;
};
/** The posts to be had this week. */
export function postsPage(w: World, act: Act): string {
  const c = w.player.career,
    interview = c.seek && postOf(c.seek.post),
    list = vacancies(w),
    can = list.filter((q) => !lacks(w, q)),
    not = list.filter((q) => lacks(w, q));
  return `${c.seek && interview ? `<div class="ph-job on"><b>Görüşme · ${esc(interview.name)}</b><small>${esc(whenWord(w, c.seek.m))}${interview.uzakta ? ` · ${esc(tamAdi(interview.semt ?? semtinden(c.seek.post)))}` : interview.yol ? `, ${esc(nerede(c.seek.post))}` : interview.ferry ? ", iskelede" : ""}${c.seek.ref ? ` · ${esc(w.npcs.find((n) => n.id === c.seek!.ref)?.title ?? "")} adını verdi` : ""}. Yirmi beş dakikadan fazla beklemezler.</small><div class="ph-two">${interview.uzakta ? act("app:harita", "Haritayı aç") : act(`yol:${interview.x}:${interview.y}`, "Yola çık", "", "go")}${act("vazgecis", "Vazgeç")}</div></div>` : ""}
    ${[...can, ...not].map((q) => card(w, q, act)).join("")}
    <p class="ph-none">İlanlar hafta hafta değişir; dükkânların camında da yazar, sahibine sorabilirsin. Tanıdığın adını verirse görüşme kolaylaşır.</p>`;
}
const bar = (v: number): string => `<span class="note-bar" role="img" aria-label="Patronun gözünde 100 üzerinden ${Math.round(v)}"><i style="width:${Math.round(v)}%"></i></span>`;
/** The post one has: how it stands, what it pays, and the ways out of it. */
export function jobPage(w: World, act: Act, rows: (r: [string, string][]) => string): string {
  const p = w.player,
    c = p.career,
    j = c.job,
    m = minuteOf(w),
    paid: [string, string][] = [["Sigorta günü", `${count(c.days)}${c.days >= PENSION.days ? "" : ` / ${count(PENSION.days)}`}`], ["Sigorta", insured(p) ? "ilacın ve hastanen karşılanıyor" : "yok"], ...Object.entries(c.exp).filter(([, v]) => v >= 1).map(([k, v]): [string, string] => [`${WAYS[k as Post["way"]]} deneyimi`, `${count(Math.floor(v))} hafta`])],
    old = `${c.days >= PENSION.days * 0.8 || ageOf(w) >= pensionAge(p) ? act("emekli", "Emekli ol", c.pension ? "emeklisin" : c.days < PENSION.days ? `${count(PENSION.days - c.days)} gün eksik` : ageOf(w) < pensionAge(p) ? `${pensionAge(p)} yaşında olabilirsin` : "") : ""}`;
  if (!j)
    return `<p class="ph-none">${c.pension ? `Emeklisin; ayda ${tl(c.pension)} yatıyor.` : "Kadrolu bir işin yok. Kadrolu iş her ayın beşinde maaş, sigorta günü ve bankada itibar demek."}</p>
      ${c.dole ? rows([["İşsizlik ödeneği", `${tl(c.dole.pay)}/ay · ${dateText(c.dole.until, false)} gününe dek`]]) : c.f.issiz > m ? act("odenek", "İşsizlik ödeneğine başvur", "", "go") : ""}
      ${rows(paid)}${old}${c.past.length ? `<h4>Eski işlerin</h4>${rows([...c.past].reverse().map((q): [string, string] => [postOf(q.post).name, `${postOf(q.post).rungs[q.rung].title} · ${{ istifa: "istifa", kovuldu: "kovuldun", cikarildi: "çıkarıldın", deneme: "denemede ayrıldın", emekli: "emekli", asker: "askere gittin" }[q.why] ?? ""}`]))}` : ""}`;
  const post = postOf(j.post),
    up = post.rungs[j.rung + 1],
    why = up && lacks(w, post, j.rung + 1),
    sev = severance(w),
    next = nextShift(w);
  return `<div class="ph-job on"><b>${esc(rungOf(c).title)} · ${esc(post.name)}</b><small>${esc(terms(w, post, j.rung, j.pay))}${j.off ? " · elden, sigortasız" : ""}</small>${bar(j.note)}<small>${esc(bossOf(w, post).name)}: ${j.note >= 80 ? "sana güveniyor" : j.note >= 60 ? "senden memnun" : j.note >= 40 ? "seni izliyor" : j.note >= 20 ? "canı sıkkın" : "sabrı bitti"}${j.miss ? ` · bu ay ${j.miss} gün gelmedin` : ""}</small></div>
    ${rows([["Sıradaki mesai", next ? whenWord(w, next) : "—"], ...(ulkesi(post.semt ?? FIRST) !== yurdu(w) ? [[IS.hak, calisabilir(w, m, ulkesi(post.semt ?? FIRST)) ? (hakki(w, ulkesi(post.semt ?? FIRST))?.ad ?? "var") : "yok"] as [string, string]] : []), ...(m < j.trial ? [["Deneme", `${dateText(j.trial, false)} gününe dek`] as [string, string]] : []), ["Bu ay çalıştığın", `${Math.floor(j.worked)} gün`], ["Sıradaki basamak", up ? `${up.title} · ${tl(wageNow(w, up.pay, post))}${why ? ` · ${why}` : j.note < 70 ? " · patron 70 puan bekliyor" : " · koltuk boşalınca"}` : "en üsttesin"], ["Yanındaki", mateOf(w, post).name], ...paid])}
    <h4>İzin</h4>${act("izin:1", j.leave ? "Bir gün izin kullan" : "Bir gün izin iste · ücretsiz", j.away > dayOf(m) ? "izindesin" : "")}${j.leave >= 7 ? act("izin:7", `Bir hafta yıllık izin · ${j.leave} gün hakkın var`, j.away > dayOf(m) ? "izindesin" : "") : ""}
    ${j.off ? `<h4>Sigorta</h4><p class="ph-none">Sigortan yatmıyor: ilacın, hastanen senden; bu günler emekliliğe sayılmaz.</p>${act("sigorta", "Sigortamı yaptır de")}${act(asking === "sikayet" ? "sikayet:evet" : "sikayet:sor", asking === "sikayet" ? "Eminim, şikâyet ediyorum" : "Kuruma şikâyet et", "", asking === "sikayet" ? "hang" : "")}` : ""}
    <h4>Ayrılmak</h4><p class="ph-none">${sev.sum ? `Çıkarılırsan ${tl(sev.sum)} tazminat alırsın; kendin ayrılırsan almazsın.` : "Kendin ayrılırsan yalnız çalıştığın günlerin parasını alırsın."}</p>${old}${act(asking === "istifa" ? "istifa:evet" : "istifa:sor", asking === "istifa" ? "Eminim, istifa ediyorum" : "İstifa et", "", asking === "istifa" ? "hang" : "")}`;
}
/** What cannot be taken back is asked about once. */
let asking: "" | "istifa" | "sikayet" = "";
/** A press on either page; what is said about it, or null if it was none of theirs. */
export function jobPress(w: World, verb: string, a: string): string | null {
  const was = asking;
  asking = "";
  if (verb === "basvur") return apply(w, a);
  if (verb === "vazgecis") return withdraw(w);
  if (verb === "izin") return takeLeave(w, Number(a));
  if (verb === "odenek") return askDole(w);
  if (verb === "emekli") return retire(w);
  if (verb === "sigorta") return askBooks(w);
  if (verb === "istifa" || verb === "sikayet") {
    if (a === "evet" && was === verb) return verb === "istifa" ? resign(w) : tellOn(w);
    asking = verb;
    return "Bunu geri alamazsın. Bir kez daha bas.";
  }
  return null;
}
