// The six pages of the notebook and their subpages.
import type { World } from "../core/types.ts";
import { bolumler, goalMet, hedefler, nextGoal } from "../sim/time/goals.ts";
import { DAY, clockText, dateOf, dateText, minuteOf } from "../core/time.ts";
import { count, tl } from "../core/money.ts";
import { ageOf } from "../sim/work/career.ts";
import { LEVELS } from "../world/work/schools.ts";
import { STAT_KEYS, STAT_LABELS, grade } from "../sim/stats.ts";
import { netWorth } from "../sim/money/finance.ts";
import { homeOfTier, buildingById } from "../world/district.ts";
import { semtAdi, semtte } from "../world/areas/index.ts";
import { burasi, disarida } from "../sim/yer.ts";
import { FERRIES } from "../sim/street/ferry.ts";
import { yearLines } from "../sim/time/days.ts";
import { kokOf } from "../world/family/pl.ts";
import { FAITHS, ORIGINS, PEOPLE, isi } from "../world/people.ts";
import type { Lead } from "../sim/time/guide.ts";
import { icon } from "./icons.ts";
import { allHere } from "../core/late.ts";
import { face as faceTag } from "./pages.ts";
import { aimShort } from "../sim/people/aims.ts";
import { bondWord, memoryShort } from "../sim/people/memory.ts";
import { reach } from "../sim/people/gossip.ts";
import { handOf } from "../sim/crime/crew.ts";
import { bornAs } from "../sim/people/comers.ts";
import { kart, yerSoz } from "../sim/people/edebiyat.ts";
import { BIO } from "../world/lines.ts";
import { storyLine, storyName, tellers } from "../sim/people/story.ts";
import { ATTRS, ATTR_LABELS, PERKS, TRAITS, attrNeed, levelNeed, perkBlock } from "../sim/rpg.ts";
import { esc } from "./esc.ts";
import { paperPage } from "./street/fame.ts";
import { kartRow, rafPage } from "./street/quarter.ts";
import { counterPage, type Counter } from "./work/counter.ts";

/** What this year was meant for and how far it has come, and what became of the ones before it. */
function aimsOf(w: World): string {
  const y = allHere() ? yearLines(w) : null;
  if (!y || (!y.now.length && !y.past.length)) return "";
  return `<h3>Bu yıl</h3>${y.now.length ? `<div class="list">${y.now.map(([a, b, ok]) => `<div class="row yil ${ok ? "good" : ""}"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("")}</div>` : `<p class="note">Bu yılın sayfası boş. Boş sayfanın da hesabı olmuyor.</p>`}
      ${y.past.length ? `<div class="times">${y.past.slice(0, 4).map(([a, b]) => `<span><b>${a}</b> ${esc(b)}</span>`).join("")}</div>` : ""}`;
}

/** The book: everything about one's own life in one place. A row of pictures across the top turns the pages. */
const PAGES: [string, string, string, string[]][] = [
  // page, its name, its picture, and the tabs that belong to it
  ["goals", "Bugün", "hedef", ["goals", "stories", "raf"]],
  ["self", "Ben", "kisi", ["self"]],
  ["skills", "Yetenek", "yetenek", ["skills"]],
  ["bag", "Cep", "cep", ["bag"]],
  ["life", "Hayat", "hayat", ["life"]],
  ["people", "Mahalle", "konus", ["people", "log", "gazete"]],
];
/** A name is a quarter's own (sim/street/yeradi.ts): which one this is, and what one is called in the others. */
function adlar(w: World): string {
  const l = Object.entries(w.areas ?? {}).flatMap(([id, q]) => (q.ad ? [`${semtte(id)} itibar ${Math.round(q.ad[0])}, tanınırlık ${Math.round(q.ad[1])}${q.ad[2] >= 12 ? ", aranıyorsun" : ""}`] : []));
  return l.length ? `<p>İtibar, tanınırlık ve aranma her yerde ayrıdır; aşağıdaki ${esc(semtAdi(burasi(w)))} için. ${esc(l.join(" · "))}.</p>` : "";
}
export function book(w: World, tab: string, svc: Counter, lead: Lead | null, perkMsg: string): string {
  const p = w.player,
    m0 = minuteOf(w),
    r = p.rpg,
    seg = (tabs: [string, string][]) => `<div class="tabs seg-row">${tabs.map(([id, label]) => `<button data-tab="${id}" class="${tab === id ? "on" : ""}">${label}</button>`).join("")}</div>`;
  let body = "";
  if (tab === "goals") {
    // chapters already behind you, the one you are in and the one after it; the rest stay a surprise
    const at = bolumler(w).indexOf(nextGoal(w)?.chapter ?? bolumler(w)[bolumler(w).length - 1]),
      left = p.rent.due - m0;
    body = `<h2>Defter</h2>${seg([["goals", "Hedefler"], ["stories", "Hikâyeler"], ["raf", "Raf"]])}
      ${lead ? `<div class="now">${icon("hedef", 2)}<span><small>Sırada</small><b>${esc(lead.text)}</b></span>${lead.at || lead.app ? `<button class="btn primary" data-a="go">${lead.at ? "Git" : "Telefonu aç"}</button>` : ""}</div>` : ""}
      ${allHere() ? kartRow(w) : ""}${aimsOf(w)}
      ${bolumler(w).slice(Math.max(0, at - 1), at + 2).map((ch) => `<h3>${esc(ch)}</h3>${hedefler(w).filter((g) => g.chapter === ch).map((g) => `<div class="check ${goalMet(w, g) ? "done" : ""}"><i></i><span>${esc(g.text(w))}</span></div>`).join("")}`).join("")}
      ${at + 2 < bolumler(w).length ? `<p class="note">Daha ileride ${bolumler(w).length - at - 2} bölüm daha var.</p>` : ""}
      <h3>Hesap</h3><div class="times"><span>Cüzdan ${tl(p.money)}</span><span>Banka ${tl(p.fin.bank)}</span>${p.golge?.kirli ? `<span>Kutu ${tl(p.golge.kirli)}</span>` : ""}<span>Net varlık ${tl(netWorth(w))}</span><span>Kovada ${p.fish} balık</span><span>Teslim edilen iş ${count(p.done.errand ?? 0)}</span><span>${p.rent.owed ? `Kira borcu ${tl(p.rent.owed)}` : p.home.rent ? `Kiraya ${Math.floor(left / DAY)} gün ${Math.floor((left % DAY) / 60)} saat` : "Kira yok"}</span></div>
      ${disarida(w) ? "" : `<h3>Vapur saatleri</h3><div class="times">${FERRIES.map((a) => `<span>${clockText(a)}</span>`).join("")}</div>`}`;
  } else if (tab === "raf") {
    body = `<h2>Raf</h2>${seg([["goals", "Hedefler"], ["stories", "Hikâyeler"], ["raf", "Raf"]])}${rafPage(w)}`;
  } else if (tab === "stories") {
    body = `<h2>Hikâyeler</h2>${seg([["goals", "Hedefler"], ["stories", "Hikâyeler"], ["raf", "Raf"]])}
      <p class="note">Sırası gelenin başında sarı bir ünlem durur. ${icon("zar", 1)} işaretli seçenekler bir niteliğe zar atar; şansı yanında yazar.</p>
      <div class="list">${tellers(w).map((id) => {
        const l = storyLine(w, id);
        return `<div class="row story"><b>${esc(storyName(id))}</b><span><em>${l.head}</em> ${esc(l.text)}</span></div>`;
      }).join("")}</div>`;
  } else if (tab === "self") {
    const origin = ORIGINS.find((o) => o.id === p.bio.origin)!,
      left = p.bio.sex ? `${p.bio.sex === "k" ? "Kadın" : "Erkek"} · ` : "",
      faith = FAITHS.find(([id]) => id === p.bio.faith)![1],
      born = p.bio.born === undefined ? dateOf(0).y - p.bio.age : dateOf(p.bio.born).y,
      traits = r.traits.map((id) => TRAITS.find((t) => t.id === id)?.label ?? id).join(", ");
    body = `<h2>${esc(p.name)}</h2><p>${left}${esc(kokOf(p.bio.kok)?.label ?? origin.label)} · ${esc(LEVELS[p.school.level])} · ${ageOf(w)} yaşında (${born} doğumlu) · ${esc(faith)} · ${esc(traits || "huyu yok")}</p>
      <div class="sheet-lvl"><b>Seviye ${r.level}</b><span class="bar"><i style="transform:scaleX(${((r.xp) / levelNeed(r.level)).toFixed(3)})"></i></span><em>${Math.floor(r.xp)}/${levelNeed(r.level)} deneyim${r.points ? ` · <button data-tab="skills" class="link">${r.points} yetenek puanın var</button>` : ""}</em></div>
      ${ATTRS.map((a) => `<div class="stat attr"><b>${ATTR_LABELS[a][0]}</b><span class="pips">${Array.from({ length: 10 }, (_, i) => `<i class="${i < r.attr[a] ? "on" : ""}"></i>`).join("")}</span><em>${r.attr[a]}/10${r.attr[a] < 10 ? ` · ${Math.floor(r.axp[a])}/${attrNeed(r.attr[a])}` : ""}</em><small>${esc(ATTR_LABELS[a][1])}</small></div>`).join("")}<h3>Hâl ve şan</h3>${adlar(w)}
      ${STAT_KEYS.map((k) => `<div class="stat"><b>${STAT_LABELS[k][0]}</b><span class="bar"><i style="transform:scaleX(${Math.max(0.02, p.stats[k] / 100).toFixed(3)})"></i></span><em>${Math.round(p.stats[k])} · ${grade(p.stats[k])}</em><small>${STAT_LABELS[k][1]}</small></div>`).join("")}`;
  } else if (tab === "skills") {
    body = `<h2>Yetenekler</h2><p>${r.points ? `<b>${r.points} puanın var.</b> ` : ""}Seviye atladıkça bir puan kazanırsın; basamak için nitelik 3, 5 ya da 7 olmalı. Nitelikler yaptığın işle büyür.</p>${perkMsg ? `<p class="said" role="status">${esc(perkMsg)}</p>` : ""}
      <div class="tree">${ATTRS.map((a) => `<div class="branch"><h4>${ATTR_LABELS[a][0]} <small>${r.attr[a]}</small></h4>${PERKS.filter((k) => k.attr === a).map((k) => { const got = r.perks.includes(k.id), why = perkBlock(p, k.id); return `<button data-perk="${k.id}" class="perk ${got ? "got" : why ? "locked" : "ready"}" ${got || why ? "aria-disabled=\"true\"" : ""}><b>${esc(k.label)}</b><small>${esc(k.text)}</small><em>${got ? "öğrenildi" : why ?? "öğren · 1 puan"}</em></button>`; }).join("")}</div>`).join("")}</div>`;
  } else if (tab === "bag" || tab === "life") {
    const id = tab === "bag" ? "canta" : "hayat";
    if (svc.id !== id) Object.assign(svc, { id, msg: "", amount: "" });
    body = `<div class="svc">${counterPage(w, svc)[0]}${tab === "bag" ? `<div class="menu foot"><button data-svc="go:zula">Dolabın arkası, bagaj</button><button data-svc="go:suc">Karanlık işler</button></div>` : ""}</div>`;
  } else if (tab === "gazete") {
    body = `<h2>Mahalle</h2>${seg([["people", "Tanıdıklar"], ["log", "Haberler"], ["gazete", "Posta"]])}${paperPage(w)}`;
  } else if (tab === "people") {
    const people = w.npcs
      .filter((n) => p.met[n.id])
      .sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0))
      .map((n) => {
        const after = aimShort(w, n),
          kept = memoryShort(n, minuteOf(w)),
          mine = handOf(p, n.id);
        return `<div class="item who">${faceTag(w, n.id)}<div><b>${esc(n.title)}</b><em>${bondWord(n.rel.player ?? 0, n)}</em><span>${esc(isi(n))} · ${n.age} yaşında${mine ? " · senin adamın" : ""}${n.gen ? ` · ${esc(bornAs(n))}` : ""}${yerSoz(w, n) ? ` · ${esc(yerSoz(w, n))}` : ""}</span>${after || kept ? `<p class="tags">${after ? `<i>${esc(after)}</i>` : ""}${kept ? `<i class="${kept.good ? "good" : "bad"}">${esc(kept.text)}</i>` : ""}</p>` : ""}${(BIO[n.id] ?? []).slice(0, p.met[n.id].facts).map((f) => `<q>${esc(f)}</q>`).join("")}${kart(n) ? `<span>Esin: ${esc(kart(n)!.esin)}</span>` : ""}</div></div>`;
      })
      .join("");
    const said = w.talk.list.filter((q) => q.who === "sen" && w.talk.heard.includes(q.id) && !q.k.startsWith("akla")).slice(-3).reverse();
    body = `<h2>Mahalle</h2>${seg([["people", "Tanıdıklar"], ["log", "Haberler"], ["gazete", "Posta"]])}<p>${esc(buildingById(homeOfTier(p.home.tier)).name)} · ${Object.keys(p.met).length}/${PEOPLE.length} komşuyla tanıştın</p>
      ${said.length ? `<h3>Hakkında konuşulan</h3><div class="list">${said.map((q) => `<div class="item"><span>${reach(w, q)} kişi biliyor</span><q>${esc(q.text)}</q></div>`).join("")}</div><h3>Tanıdıkların</h3>` : ""}
      <div class="list">${people || "<p>Henüz kimseyle tanışmadın. Birinin yanına git, konuş.</p>"}</div>`;
  } else {
    body = `<h2>Mahalle</h2>${seg([["people", "Tanıdıklar"], ["log", "Haberler"], ["gazete", "Posta"]])}<div class="list">${[...w.feed].reverse().slice(0, 14).map((f) => `<div class="item"><span>${clockText(f.m)} · ${dateText(f.m, false)}</span><q>${esc(f.text)}</q></div>`).join("") || "<p>Mahallede bugün konuşulacak bir şey olmadı. Olunca buraya düşer.</p>"}</div>`;
  }
  return `<div class="sheet card book"><nav class="book-top" aria-label="Defterin sayfaları">${PAGES.map(([id, label, pic, tabs]) => `<button data-tab="${id}" class="${tabs.includes(tab) ? "on" : ""}" ${tabs.includes(tab) ? `aria-current="page"` : ""}>${icon(pic, 2)}<span>${label}</span>${id === "skills" && r.points ? `<b>${r.points}</b>` : ""}</button>`).join("")}</nav><div class="book-page"><button type="button" class="x" data-a="close" aria-label="Kapat">${icon("kapat", 1.5)}</button>${body}</div></div>`;
}
