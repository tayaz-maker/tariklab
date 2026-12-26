// The children's page of the telephone: how each of them is, who looks after them by day, their school, what else they go to and
// what it comes to in a month. What any of it means is decided in sim/family/child.ts.
import type { Look, World } from "../../core/types.ts";
import { dateText, minuteOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { cot, person, sizeOf } from "../../render/folk.ts";
import { CARE, CLUBS, SCHOOLING, type Care, type Schooling } from "../../world/family/kids.ts";
import {
  ageOf, ageWordOf, bill, careWhy, classOf, closeWordOf, doWhy, kidLook, kidsOf, minderOf, minor, moodWord, nameOfKid, nanny, schoolWord, setCare, setClub, setSchool, stageOf, tell, term, traitWords, weekOf, whereIs, whereWord,
} from "../../sim/family/child.ts";
import { handWhy } from "../../sim/family/heir.ts";
import { esc } from "../esc.ts";

type Act = (id: string, label: string, off?: string, cls?: string) => string;
type Rows = (list: [string, string][]) => string;
const kept = new Map<string, string>();
/** A child from head to foot, in a square of their own colour. */
export function kidPic(look: Look | null): string {
  const key = JSON.stringify(look);
  let u = kept.get(key);
  if (!u) {
    const cv = document.createElement("canvas"),
      c = cv.getContext("2d")!;
    cv.width = cv.height = 36;
    c.fillStyle = "#4a2a86";
    c.fillRect(0, 0, 36, 36);
    c.fillStyle = "#5b37a0";
    for (let y = 2; y < 28; y += 6) for (let x = (y % 12 ? 2 : 5); x < 36; x += 6) c.fillRect(x, y, 2, 2);
    c.fillStyle = "#e8b05a";
    c.fillRect(0, 30, 36, 6);
    c.fillStyle = "#c98f45";
    c.fillRect(0, 30, 36, 1);
    // whoever cannot stand yet is shown where they lie
    if (!look || sizeOf(look) === 6) c.drawImage(cot(look, "#ff9a5a"), 5, 0);
    else c.drawImage(person(look, { dir: 0, pose: "idle", step: 0 }), 3, -6);
    if (kept.size > 40) kept.clear();
    kept.set(key, (u = cv.toDataURL()));
  }
  return `<img class="face" alt="" src="${u}" />`;
}
/** Nobody yet: a cot, a week, a date. */
function onTheWay(w: World, rows: Rows): string {
  const p = w.player,
    by = p.love.expecting;
  if (!by) return "";
  const week = weekOf(w, minuteOf(w)),
    ready = p.done["bekle:besik"] === Math.floor(by / 1440);
  return `<div class="ph-job on"><div class="mk-kisi">${kidPic(null)}<div><b>Bebek yolda</b><small>${week < 40 ? `${week}. hafta` : "Bugün yarın"}</small></div></div></div>
    ${rows([["Bekleniyor", `${dateText(by, false)} dolayları`], ["Beşik", ready ? "yerinde" : "kutusunda"], ["Adı", "buzdolabında bir liste"], ...(p.career.job ? ([["Doğum iznin", p.bio.sex === "k" ? "sekiz hafta" : "beş gün"]] as [string, string][]) : [])])}`;
}
let which = 0;
/** One of several, of which one holds: its name, its price and what is to be known about it. */
export const pick = (code: string, on: boolean, name: string, price: string, not: string, off = ""): string =>
  `<button type="button" data-ph="${code}" aria-pressed="${on}" class="${on ? "on" : ""}" ${off && !on ? `disabled title="${esc(off)}"` : ""}><b>${esc(name)}</b>${price ? `<span>${esc(price)}</span>` : ""}<small>${esc(off && !on ? off : not)}</small></button>`;
export function kidsPage(w: World, act: Act, rows: Rows, bar: (v: number) => string): string {
  const list = kidsOf(w),
    m = minuteOf(w),
    i = Math.min(which, list.length - 1),
    k = list[i];
  if (!k) return onTheWay(w, rows) || `<p class="ph-none">Bu sayfa boş. Buzdolabının kapağı da.</p>`;
  const age = ageOf(k, m),
    stage = stageOf(age),
    at = whereIs(w, i, m),
    cls = classOf(k, m),
    free = (v: number): string => (v ? `ayda ${tl(v)}` : "bedava"),
    costs = bill(k, m),
    sum = costs.reduce((s, [, v]) => s + v, 0);
  return `${list.length > 1 ? `<div class="kardesler" role="group" aria-label="Hangisi">${list.map((q, j) => `<button type="button" data-ph="kacinci:${j}" aria-pressed="${j === i}" class="${j === i ? "on" : ""}">${esc(nameOfKid(q))}</button>`).join("")}</div>` : ""}
    <div class="ph-job on"><div class="mk-kisi">${kidPic(kidLook(k, m))}<div><b>${esc(nameOfKid(k))}</b><small>${esc(ageWordOf(k, m))} · ${esc(traitWords(k))}</small>${bar(k.nese)}<small>${esc(moodWord(k))}</small></div></div></div>
    ${rows([["Şimdi", whereWord[at] + (k.f.hasta > m ? ", hasta" : "")], ["Sana", closeWordOf(k)], ...(cls ? ([[`${cls}. sınıf`, schoolWord(k)], ["Dersin yükü", k.yuk[0] >= 70 ? "ağır" : k.yuk[0] >= 45 ? "dolu" : "hafif"]] as [string, string][]) : []), ...(stage === "genc" ? ([["Ne yapıyor", k.f.yol === 1 ? "üniversitede" : "çalışıyor"]] as [string, string][]) : [])])}
    ${k.kimde ? `<p class="ph-none">${esc(tell(w, k, k.kimde === "sira" ? "Bir hafta sende, bir hafta {e.de}. Cuma altıda çantalar değişir." : k.f.oksuz ? "Seninle. Ayda bir devletten yetim aylığı yatıyor; yastığının altında bir fotoğraf var, ikiniz de bilmiyormuş gibi yapıyorsunuz." : k.kimde === "sende" ? "Sende kalıyor. Ayın birinci ve üçüncü hafta sonu {e.de}." : "{e.de} kalıyor. Ayın birinci ve üçüncü hafta sonu sende."))}</p>` : ""}
    ${at === "ev" || at === "disari" || at === "elde" ? act(`svc:cocuk:${i}`, "Birlikte bir şey yap", doWhy(w, i, "konus"), "go") : ""}
    ${minor(k, m) && age < 14 && k.kimde !== "onda" ? `<h4>Gündüz kim bakıyor</h4>${k.care === "izin" ? `<p class="ph-none">Doğum izni. İlk dört ay ikinizden biri evde; izin bitince sorulur.</p>` : ""}<div class="aile-sec" role="group" aria-label="Gündüz kim bakıyor">${(Object.keys(CARE) as Care[]).filter((c) => age >= CARE[c].from - 0.5 && age < CARE[c].to + 1).map((c) => pick(`bakim:${i}:${c}`, k.care === c, c === "bakici" ? `Bakıcı · ${minderOf(w).name}` : c === "nine" ? `Nine · ${nanny(w)}` : CARE[c].name, free(CARE[c].cost), CARE[c].not, careWhy(w, k, c))).join("")}</div>` : ""}
    ${cls && k.kimde !== "onda" ? `<h4>Okulu</h4><div class="aile-sec" role="group" aria-label="Okulu">${(Object.keys(SCHOOLING) as Schooling[]).map((s) => pick(`okulu:${i}:${s}`, k.school === s, SCHOOLING[s].name, free(SCHOOLING[s].cost), SCHOOLING[s].not)).join("")}</div>${term(m) ? "" : `<p class="ph-none">Okullar kapalı. Çanta kapının arkasında, dinleniyor.</p>`}` : ""}
    ${minor(k, m) && age >= 3.5 && k.kimde !== "onda" ? `<h4>Haftada bir</h4><div class="aile-sec" role="group" aria-label="Kurs">${CLUBS.filter((c) => age >= c.from - 1).map((c) => pick(`kurs:${i}:${c.id}`, k.club === c.id, c.name, free(c.cost), c.not, age < c.from ? `${c.from} yaşından sonra.` : "")).join("")}</div>` : ""}
    ${w.player.love.expecting ? `<h4>Bir de</h4>${onTheWay(w, rows)}` : ""}
    ${stage === "genc" ? `<h4>Anahtar</h4><p class="ph-none">Sırayı ${esc(nameOfKid(k))} alır; sen memlekete dönersin, pazar akşamları sen ararsın.</p>${act(`devret:${i}`, "Anahtarı ona ver", handWhy(w, i))}` : ""}
    <h4>Ayda</h4>${rows([...costs.map(([a, v]): [string, string] => [a, tl(v)]), ["Toplam", tl(sum)]])}`;
}
/** A press on any of it, or null when it was none of these. */
export function kidsPress(w: World, verb: string, a: string, b: string): string | null {
  const i = Number(a);
  if (verb === "kacinci") {
    which = i;
    return "";
  }
  if (verb === "bakim") return setCare(w, i, b as Care);
  if (verb === "okulu") return setSchool(w, i, b as Schooling);
  if (verb === "kurs") return setClub(w, i, b);
  return null;
}
