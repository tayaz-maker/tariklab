// Apartman · every screen as markup. Pure functions of the save and a little
// view state; app.js mounts them and wires the buttons.
import { escapeHtml as h } from "../next-wave/shared/runtime.js";
import { CHAINS } from "../next-wave/apartman-chains.js";
import { baslik, hikayeMetni, L, para, paraFark, secimMetni } from "./dil.js";
import { ikon } from "./cizim.js";
import { yuz, yuzZemin } from "./yuzler.js";
import { CAY_SOHBETI } from "./cay.js";
import { bant, KAPI_NO, KAPI_SONUC, KISILER, NEDEN } from "./kisiler.js";
import { BUTCE, ETKI, SOZLESME, TUR } from "./cozumler.js";
import { ETIKET, MEVSIM_OLAY, olayGovde } from "./mevsim.js";
import { konukListesi } from "./konuklar.js";
import { AYLAR, hava, HAVA, MEVSIMLER, takvim } from "./takvim.js";
import { SAHNELER } from "./tur.js";
import { SOHBET, SORULAR } from "./grup.js";
import { DERSLER, hedefYol, HEDEFLER, HOCA_NOTU, NOTLAR, notu, SONRASI, unvan } from "./karne.js";
import { ilanlar, kapakYuzu, mansetMetni } from "./gazete.js";
import { gazeteAdi, gazeteBasi, tamAd } from "./isimler.js";
import { IZ_AD, izListesi } from "./izler.js";
import * as M from "./motor.js";

export const SISTEM = {
  asansor: ["Asansör", "Lift", "Winda"], cati: ["Çatı", "Roof", "Dach"], su: ["Tesisat", "Plumbing", "Woda"], elektrik: ["Elektrik", "Electrics", "Prąd"],
  isitma: ["Isıtma", "Heating", "Ogrzewanie"], temizlik: ["Temizlik", "Cleaning", "Czystość"], guvenlik: ["Güvenlik", "Security", "Bezpieczeństwo"], otopark: ["Otopark", "Car park", "Parking"],
};
const KONU = { asansor: ["r13", "r1"], cati: ["r13"], su: ["r2", "r3"], elektrik: ["r10", "r3"], isitma: ["r5", "r4"], temizlik: ["r1"], guvenlik: ["r9", "r12"], otopark: ["r8", "r4"] };
export const ad = (id) => L(KISILER[id]?.hitap || M.kisiAdi(id));
export const ruh = (s, id) => bant(M.kisi(s, id)?.trust ?? (id === "r14" ? 40 : 58));
export const surat = (s, id, ek) => yuz(id, ruh(s, id), ek);
const dgm = (nitelik, ic, sinif = "", kapali = false) => `<button type="button" class="${sinif}" ${nitelik} ${kapali ? "disabled" : ""}>${ic}</button>`;
const renkKon = (c) => (c >= 60 ? "iyi" : c >= 45 ? "orta" : "kotu");
const guvenRenk = (g) => ["kotu", "orta", "iyi", "iyi"][bant(g)];
export const BANT_AD = [["Kızgın", "Angry", "Zły humor"], ["Soğuk", "Cold", "Chłód"], ["Fena değil", "Fair", "W porządku"], ["Seninle", "With you", "Po twojej stronie"]];

/** Main faces of a matter, for petitions and map pins. */
export function meseleYuzleri(s, issue) {
  const k = M.ilgililer(s, issue);
  const kim = [...new Set([...k.sucu, ...k.magdur, ...k.borclu.slice(0, 2), ...(issue.parties || [])])].filter((id) => M.kisi(s, id));
  return (kim.length ? kim : KONU[issue.system] || ["r9"]).slice(0, 3);
}
const tur = (issue) => (issue.type === "aidat" || issue.type === "fatura" ? "para" : issue.system ? "sistem" : issue.type === "güvenlik" || issue.type === "guvenlik" ? "guvenlik" : "sosyal");

// ---- header strip over the stage ---------------------------------------------------

export function kunye(s) {
  const t = takvim(s.week);
  const h0 = hava(s.meta.seed, s.week);
  const g = Math.round(M.ortGuven(s));
  const gider = M.haftalikGider(s);
  const gelir = s.residents.filter((r) => r.pays).length * M.pay(s) + Object.values(s.apt.taksit).reduce((n, x) => n + x.h, 0);
  const net = gelir - gider.isletme - gider.yakit - gider.sozlesme;
  const secim = M.secimHaftasi(s) - s.week;
  const tahmin = M.guvenOyu(s);
  return `<div class="kunye">
    <div class="plaka plaket" style="--h:${Math.max(6, s.apt.bina.length)}" title="${h(L(tamAd(s.apt.bina)))}"><b>${h(s.apt.bina)}</b><i>Apt.</i></div>
    <div class="tarih"><b>${h(L(AYLAR[t.ay]))}</b><span>${h(L(["{n}. hafta", "week {n}", "tydzień {n}"]).replace("{n}", t.ayHafta))}</span><em title="${h(L(HAVA[h0]))}">${ikon(h0)}<span>${h(L(HAVA[h0]))}</span></em></div>
    <div class="gostergeler">
      <button type="button" class="gosterge ${s.finance.cash < 0 ? "kotu" : s.finance.cash < 2500 * M.yuk(s) ? "orta" : "iyi"}" data-pane="phone" data-git="banka"><small>${h(L(["Kasa", "Cash", "Kasa"]))}</small><b>${para(s.finance.cash)}</b><i>${paraFark(net)}/${h(L(["hf", "wk", "tydz."]))}</i></button>
      <button type="button" class="gosterge ${guvenRenk(g)}" data-pane="people"><small>${h(L(["Güven", "Trust", "Zaufanie"]))}</small><b>${g}</b><i class="cubuk"><u style="width:${g}%"></u></i></button>
      <button type="button" class="gosterge ${renkKon(s.building.condition)}" data-pane="phone" data-git="bina"><small>${h(L(["Bina", "Building", "Budynek"]))}</small><b>${Math.round(s.building.condition)}</b><i class="cubuk"><u style="width:${s.building.condition}%"></u></i></button>
      <button type="button" class="gosterge secim ${secim <= 2 ? "kotu" : secim <= 4 ? "orta" : ""}" data-pane="people"><small>${h(s.apt.tekrar ? L(["İkinci oylama", "Second vote", "Drugie głosowanie"]) : L(["Güven oyu", "Confidence vote", "Wotum zaufania"]))}</small><b>${secim <= 0 ? h(L(["bu hafta", "this week", "w tym tygodniu"])) : `${secim} ${h(L(["hafta", "weeks", "tyg."]))}`}</b><i>${tahmin.evet}–${tahmin.hayir}</i></button>
    </div>
  </div>`;
}

// ---- the notice board ----------------------------------------------------------------

/** The stories were written for one building; yours may have another sign. */
const binaAdiyla = (s, t) => t.replaceAll("Daramcık", s.apt.bina);
const zincir = (id) => CHAINS.find((c) => c.id === id);
function hikayeOku(s, ev) {
  if (ev.chainId === "mevsim") {
    const o = MEVSIM_OLAY.find((x) => x.id === ev.nodeId);
    if (!o) return null;
    return { b: L(o.b), g: L(olayGovde(o, s)), kim: o.kim, sec: o.sec.map((c) => ({ id: c.id, ad: L(c.ad), kasa: c.etki.kasa || 0, guven: c.etki.guven || {}, hepsi: c.etki.hepsi || 0, parca: Object.entries(c.etki.parca || {}) })) };
  }
  const n = zincir(ev.chainId)?.stages.find((x) => x.id === ev.nodeId);
  if (!n) return null;
  const alan = ev.body === n.lateBody ? "lateBody" : ev.body === n.midBody ? "midBody" : "body";
  const agir = {};
  for (const c of n.choices) for (const [k, v] of Object.entries(c.effects?.trust || {})) agir[k] = (agir[k] || 0) + Math.abs(v);
  const bas = kapakYuzu({ id: `zincir:${ev.chainId}`, d: {} })[0];
  const kim = [bas, ...Object.entries(agir).sort((a, b) => b[1] - a[1]).map(([k]) => k).filter((k) => k !== bas)].slice(0, 3);
  return {
    b: hikayeMetni(n.id, "title", n.title), g: binaAdiyla(s, hikayeMetni(n.id, alan, n[alan])), kim,
    sec: n.choices.map((c) => ({ id: c.id, ad: secimMetni(n.id, c.id, c.label), kasa: c.effects?.cash || 0, guven: c.effects?.trust || {}, hepsi: 0, parca: c.effects?.part ? [[c.effects.part.id, c.effects.part.delta]] : [] })),
  };
}
/** Who smiles and who frowns, in miniature. */
function etkiYuzleri(s, c) {
  const g = Object.entries(c.guven).filter(([, v]) => Math.abs(v) >= 2).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 4);
  const yuk = c.kasa < 0 ? c.kasa * M.yuk(s) : c.kasa;
  return `<span class="etkiler">${c.kasa ? `<i class="ucret ${yuk < 0 ? "eksi" : "arti"}">${paraFark(yuk)}</i>` : ""}${c.parca.slice(0, 2).map(([id, v]) => `<i class="parca ${v > 0 ? "arti" : "eksi"}">${ikon(id)}${v > 0 ? "▲" : "▼"}</i>`).join("")}${c.hepsi ? `<i class="parca ${c.hepsi > 0 ? "arti" : "eksi"}">${ikon("sosyal")}${c.hepsi > 0 ? "▲" : "▼"}</i>` : ""}${g.map(([id, v]) => `<i class="mini ${v > 0 ? "arti" : "eksi"}" title="${h(ad(id))}">${yuz(id, v > 0 ? 3 : 0)}</i>`).join("")}</span>`;
}
function hikayeKarti(s) {
  const ev = s.activeEvent;
  if (!ev || ev.resolved) return "";
  const o = hikayeOku(s, ev);
  if (!o) return "";
  return `<section class="kapida" data-chain="${h(ev.chainId)}"><header><div class="kapida-yuz n${o.kim.length}" style="--z1:${yuzZemin(o.kim[0])[0]};--z2:${yuzZemin(o.kim[0])[1]}">${o.kim.map((id, i) => `<span style="--i:${i}">${surat(s, id, { sade: true, buyuk: true })}</span>`).join("")}</div><div><p class="ust-yazi">${ikon("zil")}${h(L(["Kapıda", "At the door", "Pod drzwiami"]))}</p><h2>${h(o.b)}</h2></div></header><p class="ses">${h(o.g)}</p>
    <div class="secenekler">${o.sec.map((c) => dgm(`data-event-choice="${h(`${ev.chainId}:${ev.nodeId}:${c.id}`)}"`, `<span>${h(c.ad)}</span>${etkiYuzleri(s, c)}`, "secenek")).join("")}</div></section>`;
}

export function dilekce(s, issue, secili) {
  const hazir = (s.flags.prepared || []).includes(issue.id);
  const yas = s.week - (issue.acildi ?? s.week);
  const kapali = issue.system && (s.apt.kapali[issue.system] || 0) >= s.week;
  const doluluk = (s.flags.prepared || []).length >= 2;
  return `<article class="dilekce k-${tur(issue)} ${secili ? "is-focus" : ""}" style="--egim:${((issue.id.length * 7) % 5) - 2}">
    <button type="button" class="dilekce-ust" data-issue="${h(issue.id)}" aria-pressed="${Boolean(secili)}"><span class="igne"></span>
      <span class="konu">${ikon(issue.system || (tur(issue) === "para" ? "para" : "sosyal"))}${h(L(issue.system ? SISTEM[issue.system] : tur(issue) === "para" ? ["Para", "Money", "Pieniądze"] : ["Komşuluk", "Neighbours", "Sąsiedzi"]))}</span>
      <strong>${h(baslik(issue))}</strong>
      <span class="dilekce-alt"><span class="yuzler">${meseleYuzleri(s, issue).map((id) => `<i title="${h(ad(id))}">${surat(s, id)}</i>`).join("")}</span><span class="gerilim" title="${h(L(["Gerilim", "Tension", "Napięcie"]))} ${issue.severity}/5">${[1, 2, 3, 4, 5].map((n) => `<u class="${n <= issue.severity ? "d" : ""}"></u>`).join("")}</span></span>
      <small>${kapali ? h(L(["Kapatıldı, bekliyor", "Shut down, on hold", "Wyłączone, czeka"])) : yas > 0 ? h(L(["{n} haftadır bekliyor", "waiting {n} weeks", "czeka od {n} tyg."]).replace("{n}", yas)) : h(L(["Bu hafta geldi", "New this week", "Nowe w tym tygodniu"]))}${hazir ? ` · ✓ ${h(L(["dosya hazır", "file ready", "teczka gotowa"]))}` : ""}</small>
    </button>
    ${secili ? `<div class="dilekce-is">${dgm(`data-prepare="${h(issue.id)}"`, `${ikon("dosya")}<span>${h(L(["Dosya hazırla", "Prepare a file", "Przygotuj teczkę"]))}<small>${h(L(["Fiyat %15 düşer, rakam isteyenler ikna olur", "15% cheaper; wins over the number people", "15% taniej, przekona liczących"]))}</small></span>${aksamUcreti()}`, "is", hazir || doluluk || !M.aksamVar(s))}${M.acilOlur(s, issue) ? dgm(`data-acil="${h(issue.id)}"`, `${ikon("uyari")}<span>${h(L(["Acil yetki: bu gece yaptır", "Emergency: fix it tonight", "Awaryjnie: napraw dziś"]))}<small>${para(-Math.round(M.fiyat(s, "durable-maintenance", issue) * 1.2))} · ${h(L(["oylama yok, kızan olur", "no vote, some will mind", "bez głosowania, ktoś się obrazi"]))}</small></span>`, "is tehlike") : ""}</div>` : ""}
  </article>`;
}
const aksamUcreti = () => `<em class="aksam-ucret" title="${h(L(["1 akşam", "1 evening", "1 wieczór"]))}">${ikon("lamba")}</em>`;

function hedefKarti(s, ui) {
  if (s.apt.hedef.length) return `<section class="odev kucuk"><h3>${ikon("hedef")}${h(L(["Dönem ödevi", "Season homework", "Zadanie na sezon"]))}</h3>${s.apt.hedef.map((x) => hedefSatir(s, x)).join("")}</section>`;
  if (!s.apt.hedefAday.length || s.week < 2) return "";
  return `<section class="odev"><h3>${ikon("hedef")}${h(L(["Bu dönemin ödevi: ikisini seç", "This season's homework: pick two", "Zadanie na sezon: wybierz dwa"]))}</h3><div class="odev-liste">${s.apt.hedefAday.map((x) => `<button type="button" data-hedef="${h(x.id)}" aria-pressed="${ui.hedef.includes(x.id)}">${h(L(HEDEFLER.find((q) => q.id === x.id)?.ad || ""))}</button>`).join("")}</div>${dgm('id="hedef-onay"', h(L(["Panoya as", "Pin it up", "Przypnij"])), "is-kucuk", ui.hedef.length !== 2)}</section>`;
}
function hedefSatir(s, x) {
  const t = HEDEFLER.find((q) => q.id === x.id);
  if (!t) return "";
  const v = t.simdi(s, x);
  const goster = t.tek ? (v ? "✓" : "✗") : t.id === "baris" ? L(["%{n}", "{n}%", "{n}%"]).replace("{n}", Math.round(hedefYol(s, x) * 100)) : t.birim === "₺" ? `${para(v)} / ${para(x.n)}` : `${v} / ${x.n}`;
  return `<div class="hedef-satir"><span>${h(L(t.ad))}</span><b>${goster}</b><i class="cubuk"><u style="width:${Math.round(hedefYol(s, x) * 100)}%"></u></i></div>`;
}

function ilkHafta(s) {
  if (s.week > 1 || s.apt.istat.toplanti > 1) return "";
  const adim = [
    [!s.activeEvent, ["Kapıdakini dinle, karar ver", "Hear whoever is at the door and decide", "Wysłuchaj osoby pod drzwiami i zdecyduj"]],
    [Boolean(s.flags.focusIssue), ["Panodan bir dilekçe seç", "Pick a petition from the board", "Wybierz pismo z tablicy"]],
    [s.apt.aksam < s.apt.aksamMax, ["Bir akşamını harca: dosya, bir kapı ya da gece turu", "Spend an evening: a file, a doorstep or a night round", "Wykorzystaj wieczór: teczka, czyjeś drzwi albo obchód"]],
    [s.flags.meetingWeek === s.week, ["Toplantıyı topla, oya sun", "Hold the meeting and call the vote", "Zwołaj zebranie i zarządź głosowanie"]],
    [false, ["Merdiven ışığını söndür, haftayı kapat", "Turn off the stair light and close the week", "Zgaś światło na klatce i zamknij tydzień"]],
  ];
  const simdi = adim.findIndex(([ok]) => !ok);
  return `<section class="ilk-hafta"><h3>${h(L(["İlk haftan", "Your first week", "Twój pierwszy tydzień"]))}</h3><ol>${adim.map(([ok, t], i) => `<li class="${ok ? "ok" : i === simdi ? "simdi" : ""}">${h(L(t))}</li>`).join("")}</ol></section>`;
}

export function masa(s, ui, gosterilen, acik) {
  const rakip = s.apt.rakip && !s.apt.rakip.bitti ? s.apt.rakip : null;
  return `${hikayeKarti(s)}${ilkHafta(s)}
    ${s.apt.olaganustu ? `<p class="serit-uyari">${ikon("imza")}${h(L(["Olağanüstü toplantı {n} hafta sonra. Kapı kapı dolaşma vakti.", "Extraordinary assembly in {n} weeks. Time to knock on doors.", "Nadzwyczajne zebranie za {n} tyg. Czas pukać do drzwi."]).replace("{n}", Math.max(0, s.apt.olaganustu - s.week)))}</p>` : rakip ? `<p class="serit-uyari ince">${ikon("imza")}${h(L(["{a} imza topluyor: {n}/5", "{a} is collecting signatures: {n}/5", "{a} zbiera podpisy: {n}/5"]).replace("{a}", ad(rakip.kim)).replace("{n}", rakip.imza.length))}</p>` : ""}
    <section class="pano-tahta" data-pane="queue"><h3>${ikon("pano")}${h(L(["İlan panosu", "Notice board", "Tablica ogłoszeń"]))}<small>${acik.length} ${h(L(["açık mesele", "open", "otwarte"]))}</small></h3>
      <div class="dilekceler">${gosterilen.map((i) => dilekce(s, i, s.flags.focusIssue === i.id)).join("") || `<p class="bos-not">${h(L(["Pano boş. Bu binada bu bir mucize; tadını çıkar.", "The board is empty. In this building that's a miracle; enjoy it.", "Tablica pusta. W tym budynku to cud, ciesz się chwilą."]))}</p>`}</div>
      ${acik.length > gosterilen.length ? `<button type="button" class="digerleri" data-digerleri>${h(ui.hepsi ? L(["Kısalt", "Show fewer", "Zwiń"]) : L(["Altta {n} kâğıt daha var", "{n} more underneath", "Pod spodem jeszcze {n}"]).replace("{n}", acik.length - gosterilen.length))}</button>` : ""}</section>
    ${s.week === 1 ? "" : hedefKarti(s, ui)}`;
}

// ---- the doorbells ---------------------------------------------------------------------

export function kapilar(s) {
  const sira = Object.keys(KAPI_NO);
  const t = M.guvenOyu(s);
  const oy = Object.fromEntries(t.oylar.map((o) => [o.id, o]));
  const rakip = s.apt.rakip && !s.apt.rakip.bitti ? s.apt.rakip : null;
  return `<section class="zil-paneli"><h3>${ikon("zil")}${h(L(["Zil paneli", "Doorbells", "Domofon"]))}<small>${h(L(["Güven oyu bugün olsa: {e} evet, {h} hayır", "Confidence vote today: {e} for, {h} against", "Gdyby głosowano dziś: {e} za, {h} przeciw"]).replace("{e}", t.evet).replace("{h}", t.hayir))}</small></h3>
    <div class="ziller">${sira.map((id) => {
      const r = M.kisi(s, id);
      const rozet = [];
      if (rakip?.kim === id) rozet.push(["r", "imza", ["Yerine talip", "Wants your job", "Chce twojej posady"]]);
      else if (rakip?.imza.includes(id)) rozet.push(["r", "imza", ["İmza verdi", "Signed", "Podpis złożony"]]);
      if (s.apt.sozler.some((x) => x.kim === id)) rozet.push(["s", "soz", ["Söz verdin", "You promised", "Obietnica w mocy"]]);
      if (s.apt.taksit[id]) rozet.push(["m", "taksit", ["Taksitle ödüyor", "Paying in instalments", "Spłaca w ratach"]]);
      else if (s.apt.borc[id] > 0) rozet.push(["b", "para", ["Borçlu", "In debt", "Zaległości"]]);
      if (s.apt.bilinen[id] === s.week) rozet.push(["g", "cay", ["Bu hafta uğradın", "Visited this week", "Wizyta w tym tygodniu"]]);
      return `<button type="button" class="zil g${r ? bant(r.trust) : "x"}" data-kapi="${id}"><span class="zil-yuz">${surat(s, id)}${rozet.length ? `<span class="rozetler">${rozet.slice(0, 3).map(([c, i, tt]) => `<i class="${c}" title="${h(L(tt))}">${ikon(i)}</i>`).join("")}</span>` : ""}</span><span class="zil-ad"><b>${KAPI_NO[id]}</b>${h(ad(id))}</span><i class="led" aria-label="${r ? h(L(BANT_AD[bant(r.trust)])) : ""}">${r ? `<u style="width:${Math.round(r.trust)}%"></u>` : ""}</i>${oy[id] && s.week >= M.secimHaftasi(s) - 4 ? `<em class="oy ${oy[id].evet ? "e" : "h"}">${oy[id].evet ? "✓" : "✗"}</em>` : ""}</button>`;
    }).join("")}</div>
    <p class="oran"><b>${h(L(["Malik / kiracı dengesi", "Owners and tenants", "Właściciele i najemcy"]))}:</b> ${s.residents.filter((r) => r.owner).length} / ${s.residents.filter((r) => !r.owner).length}</p></section>`;
}

/** Vote leanings of one neighbour on every answer to the matter in hand. */
function egilimi(s, id, issue) {
  if (!issue) return "";
  const liste = M.cozumler(issue).filter((c) => c.id !== "wait").map((c) => ({ c, o: M.oylama(s, c.id, issue).oylar.find((x) => x.id === id) }));
  return `<div class="egilim"><p>${h(L(["“{m}” için:", "On “{m}”:", "W sprawie „{m}”:"]).replace("{m}", baslik(issue)))}</p><ul>${liste.map(({ c, o }) => `<li class="${o.evet ? "e" : "h"}"><b>${o.evet ? "✓" : "✗"}</b><span>${h(L(c.ad))}<small>${h(nedenMetni(o.neden, id))}</small></span></li>`).join("")}</ul></div>`;
}
export function nedenMetni(n, id = "r0") {
  if (!n) return "";
  if (n.t) return L(n.t);
  const v = NEDEN[n.k] || NEDEN.yapi;
  return L(v[Number(id.slice(1)) % v.length]).replace("{a}", n.a ? ad(n.a) : "");
}

export function kapiEkrani(s, id, ui, konus) {
  const r = M.kisi(s, id);
  const k = KISILER[id];
  const no = KAPI_NO[id];
  const m = r ? bant(r.trust) : 1;
  const issue = M.odakMesele(s);
  const son = s.apt.sonKapi && s.apt.sonKapi.kim === id && s.apt.sonKapi.hafta === s.week ? s.apt.sonKapi : null;
  const sonuc = son ? (son.b != null && CAY_SOHBETI[id]?.[son.b] ? [CAY_SOHBETI[id][son.b]] : KAPI_SONUC[son.is]) : null;
  const duyulan = s.apt.sohbet?.[id] || 0;
  const borc = s.apt.borc[id] || 0;
  const taksit = s.apt.taksit[id];
  const soz = s.apt.sozler.find((x) => x.kim === id);
  const bag = r ? Object.entries(r.relations || {}).filter(([x]) => M.kisi(s, x)).sort((a, b) => b[1] - a[1]) : [];
  const dost = bag.filter(([, v]) => v >= 25).slice(0, 2);
  const dusman = bag.filter(([, v]) => v <= -18).slice(-2);
  const yok = !M.aksamVar(s);
  const biliyor = r && M.biliniyor(s, r, issue);
  return `<div class="perde kapi-ekrani" role="dialog" aria-modal="true" aria-labelledby="kapi-ad"><section class="kapi-sahne m${m}">
    <div class="sahanlik" style="background-image:url(./gorsel/oda/${id}.webp)"><div class="kapidaki">${yuz(id, m, { sade: true, buyuk: true })}</div><b class="kapi-no">${no}</b></div>
    <div class="kapi-ic"><button type="button" class="kapat" data-kapat aria-label="${h(L(["Kapat", "Close", "Zamknij"]))}">${ikon("kapat")}</button>
      <p class="ust-yazi">${h(L(["Kapı", "Door", "Drzwi"]))} ${no}${r ? ` · ${h(r.owner ? L(["ev sahibi", "owner", "właściciel"]) : L(["kiracı", "tenant", "najemca"]))}` : ""}</p><h2 id="kapi-ad">${h(ad(id))}</h2>
      ${r ? `<div class="guven-cizgi g${m}"><i class="cubuk"><u style="width:${Math.round(r.trust)}%"></u></i><span>${h(L(BANT_AD[m]))} · ${Math.round(r.trust)}</span></div>` : ""}
      <p class="ses">${h(sonuc ? L(sonuc[son.n % sonuc.length]) : r ? L(k.kapi[m]) : L(k.mazeret))}</p>
      ${CAY_SOHBETI[id] ? `<p class="bolumler ${son?.b != null ? "yeni" : ""}">${ikon("cay")}<span>${h(duyulan ? L(["Anlattıkları: {n}/{k}", "Stories heard: {n}/{k}", "Opowieści: {n}/{k}"]).replace("{n}", duyulan).replace("{k}", CAY_SOHBETI[id].length) : L(["Henüz kendinden bahsetmedi.", "Hasn't told you anything yet.", "Jeszcze nic o sobie nie mówi."]))}</span><i aria-hidden="true">${CAY_SOHBETI[id].map((_, i) => `<u class="${i < duyulan ? "d" : ""}"></u>`).join("")}</i></p>` : ""}
      ${soz ? `<p class="soz-notu">${ikon("soz")}${h(sozMetni(s, soz))}</p>` : ""}
      ${r ? `<div class="kapi-isler">
        ${dgm(`data-is="cay"`, `${ikon("cay")}<span>${h(L(["Çayını iç, derdini dinle", "Have tea and listen", "Napij się herbaty i posłuchaj"]))}<small>${h(s.week - (s.apt.cay[id] ?? -9) <= 4 ? L(["Daha yeni uğradın, etkisi az", "You were here recently; less effect", "Wizyta była niedawno, efekt słabszy"]) : L(["Güven artar", "Trust goes up", "Zaufanie rośnie"]))}</small></span>${aksamUcreti()}`, "is", yok || s.apt.cay[id] === s.week)}
        ${dgm(`data-is="oy"`, `${ikon("el")}<span>${h(L(["Oyunu iste", "Ask for the vote", "Poproś o głos"]))}<small>${h(M.oyVerir(s, r) ? L(["Bu haftaki toplantıda yanında durur", "Will back you at this week's meeting", "Poprze cię na zebraniu w tym tygodniu"]) : L(["Şu an seni geri çevirir", "Would turn you down right now", "Teraz odmówi"]))}</small></span>${aksamUcreti()}`, "is", yok || Boolean(s.apt.lobi[id]) || s.flags.meetingWeek === s.week)}
        ${k.soz ? dgm(`data-is="soz"`, `${ikon("soz")}<span>${h(L(["Söz ver", "Make a promise", "Złóż obietnicę"]))}<small>${h(L(k.soz.t))}</small></span>${aksamUcreti()}`, "is", yok || !M.sozVerilir(s, id)) : ""}
        ${borc > 0 && !taksit ? dgm(`data-is="borc"`, `${ikon("taksit")}<span>${h(L(["Borcu konuş, sekize böl", "Talk about the debt, split it in eight", "Porozmawiaj o długu, podziel na osiem"]))}<small>${para(M.daire(s, borc))} · ${h(M.borcVerir(s, r) ? L(["kabul eder", "will agree", "zgodzi się"]) : L(["önce güvenini kazan", "win some trust first", "najpierw zdobądź zaufanie"]))}</small></span>${aksamUcreti()}`, "is", yok) : ""}
      </div>` : ""}
      ${taksit ? `<p class="soz-notu">${ikon("taksit")}${h(L(["Kalan borç {b}, {n} taksit", "{b} left, {n} instalments", "Zostało {b}, rat: {n}"]).replace("{b}", para(M.daire(s, borc))).replace("{n}", taksit.k))}</p>` : ""}
      ${biliyor ? egilimi(s, id, issue) : r && issue ? `<p class="bilinmez">${ikon("yardim")}${h(L(["Bu meselede ne diyeceğini bilmiyorsun. Uğrarsan öğrenirsin.", "You don't know where they stand on this. A visit would tell you.", "Nie wiesz, co o tym myśli. Wizyta to wyjaśni."]))}</p>` : ""}
      ${dost.length || dusman.length ? `<p class="baglar">${dost.map(([x]) => `<i class="dost">${surat(s, x)}${h(L(["dostu", "friend", "sympatia"]))}</i>`).join("")}${dusman.map(([x]) => `<i class="dusman">${surat(s, x)}${h(L(["takışıyor", "at odds", "na pieńku"]))}</i>`).join("")}</p>` : ""}
      ${r ? `<div class="diyafon">${dgm(`data-talk="${id}"`, `${ikon("telefon")}${h(konus?.status === "loading" ? L(["Cızırtı…", "Crackle…", "Trzaski…"]) : L(["Diyafona bas", "Press the intercom", "Naciśnij domofon"]))}`, "is-kucuk", Boolean(konus))}${konus?.status === "done" ? `<p class="talk-line ses" data-source="${h(konus.source)}">“${h(konus.line)}”</p>` : ""}</div>` : ""}
    </div></section></div>`;
}
export function sozMetni(s, x) {
  const kalan = Math.max(0, x.son - s.week);
  return `${L(KISILER[x.kim]?.soz?.t || "")} (${L(["{n} hafta kaldı", "{n} weeks left", "zostało tygodni: {n}"]).replace("{n}", kalan)})`;
}

// ---- the meeting -------------------------------------------------------------------------

const KART = {
  rakam: ["defter", ["Rakamı göster", "Show the figures", "Pokaż liczby"]], hatir: ["cay", ["Hatırını say", "For old times' sake", "Poproś po starej znajomości"]], soz: ["soz", ["Söz ver", "Make a promise", "Obiecaj coś"]],
  sert: ["uyari", ["Masaya vur", "Bang the table", "Uderz w stół"]], dinle: ["sohbet", ["Dinle", "Listen", "Wysłuchaj"]],
};
export function tahmin(s, turu, issue) {
  const v = M.oylama(s, turu, issue);
  let e = 0; let hy = 0; let b = 0; let me = 0; let mh = 0;
  const kim = {};
  const sez = {};
  for (const o of v.oylar) {
    const r = M.kisi(s, o.id);
    if (M.biliniyor(s, r, issue)) { if (o.evet) e += 1; else hy += 1; kim[o.id] = o; continue; }
    sez[o.id] = M.sezgi(s, r, turu, issue);
    if (sez[o.id] > 0) me += 1; else if (sez[o.id] < 0) mh += 1; else b += 1;
  }
  return { e, h: hy, b, me, mh, kim, sez, bedel: v.bedel };
}
const SIRALAR = [["r4", "r9", "r0", "r13", "r7"], ["r1", "r3", "r10", "r6", "r11"], ["r2", "r5", "r8", "r12"]];

export function toplantiEkrani(s, ui) {
  const bitti = s.flags.meetingWeek === s.week;
  const lm = s.lastMeeting;
  const acik = M.acikMeseleler(s).sort((a, b) => b.severity - a.severity);
  const butce = ui.butce && !bitti;
  const issue = bitti || butce ? null : M.odakMesele(s) || acik[0];
  const cevap = butce ? BUTCE : issue ? M.cozumler(issue) : [];
  const taslak = cevap.some((c) => c.id === ui.taslak) ? ui.taslak : cevap.map((c) => c.id).find((c) => M.yeter(s, c, issue)) || cevap[0]?.id;
  const t = !bitti && taslak ? tahmin(s, taslak, issue) : null;
  const m = s.apt.toplanti?.hafta === s.week ? s.apt.toplanti : { hak: M.IKNA_HAK, kart: {}, ikna: {} };
  const oylar = bitti && lm?.week === s.week ? Object.fromEntries((lm.oylar || []).map((o) => [o.id, o])) : null;
  const sira = SIRALAR.flat();
  const koltuk = (id) => {
    const r = M.kisi(s, id);
    if (!r) return "";
    const o = oylar ? oylar[id] : t?.kim[id];
    const n = sira.indexOf(id);
    const kart = m.kart?.[id];
    const isaret = s.apt.lobi[id]?.soz ? "soz" : s.apt.lobi[id] ? "el" : s.apt.rakip && !s.apt.rakip.bitti && (s.apt.rakip.imza.includes(id) || s.apt.rakip.kim === id) ? "imza" : null;
    return `<button type="button" class="koltuk ${o ? (o.evet ? "evet" : "hayir") : "belirsiz"} ${ui.koltuk === id ? "secili" : ""}" style="--n:${n}" data-koltuk="${id}" aria-label="${h(ad(id))}: ${h(o ? (o.evet ? L(["evet", "for", "za"]) : L(["hayır", "against", "przeciw"])) : L(["bilinmiyor", "unknown", "nieznane"]))}"><span class="kol-el">${ikon(o && !o.evet ? "hayir" : "evet")}</span>${surat(s, id, { sade: true })}<b>${h(ad(id))}</b>${isaret && !oylar ? `<i class="isaret">${ikon(isaret)}</i>` : ""}${kart ? `<i class="isaret kart">${ikon(KART[kart][0])}</i>` : ""}${!o ? `<em class="${t?.sez[id] > 0 ? "me" : t?.sez[id] < 0 ? "mh" : ""}">?</em>` : ""}</button>`;
  };
  const etiket = s.apt.etiket ? ETIKET[s.apt.etiket.renk].renk : "#3d7fd1";
  const sahne = `<div class="hol ${oylar ? "oylandi" : ""}" style="--etiket:${etiket}"><span class="hol-tabela plaket" style="--h:${Math.max(6, s.apt.bina.length)}"><b>${h(s.apt.bina)}</b><i>Apt.</i></span>${s.apt.etiket ? `<i class="hol-etiket"></i>` : ""}${SIRALAR.map((x, i) => `<div class="sira s${i}">${x.map(koltuk).join("")}</div>`).join("")}</div>`;
  const ikna = ui.koltuk && !bitti && t ? iknaPaneli(s, ui.koltuk, issue, m, t) : "";
  const sag = bitti ? sonucPaneli(s, lm) : `<div class="gundem"><p class="ust-yazi">${ikon("dosya")}${h(L(["Gündem", "Agenda", "Porządek obrad"]))}</p>
      <div class="gundem-sec">${acik.slice(0, 6).map((i) => `<button type="button" data-gundem="${h(i.id)}" aria-pressed="${issue?.id === i.id}">${h(baslik(i))}</button>`).join("")}<button type="button" data-gundem="butce" aria-pressed="${Boolean(butce)}">${h(L(["Aidat bütçesi", "Dues budget", "Budżet opłat"]))}</button></div>
      <h2 id="meeting-title">${h(butce ? L(["Aidat ne olsun?", "What about the dues?", "Co z opłatami?"]) : issue ? baslik(issue) : L(["Gündem yok", "No agenda", "Brak porządku obrad"]))}</h2>
      ${M.dosyali(s, issue) ? `<p class="dosya-var">✓ ${h(L(["Dosyan hazır: fiyat düşük, rakam ortada.", "Your file is ready: better price, clear figures.", "Teczka gotowa: lepsza cena, jasne liczby."]))}</p>` : ""}
      <div class="cevaplar">${cevap.map((c) => cevapKarti(s, c, issue, c.id === taslak)).join("")}</div>
      ${butce && !M.dosyali(s, null) ? dgm('data-prepare="butce"', `${ikon("dosya")}<span>${h(L(["Bütçe dosyası hazırla", "Prepare a budget file", "Przygotuj budżet"]))}<small>${h(L(["Zammı rakamla savun", "Defend the rise with figures", "Broń podwyżki liczbami"]))}</small></span>${aksamUcreti()}`, "is", !M.aksamVar(s) || (s.flags.prepared || []).length >= 2) : ""}
      <p class="ipucu">${h(L(["Bir komşuya dokun, onu ikna etmeye çalış. {n} hakkın var.", "Tap a neighbour to win them over. {n} tries left.", "Dotknij sąsiada, by go przekonać. Prób: {n}."]).replace("{n}", m.hak))}</p></div>`;
  return `<div class="perde toplanti" role="dialog" aria-modal="true" aria-labelledby="meeting-title"><section class="toplanti-ic">${sahne}<div class="toplanti-sag"><button type="button" class="kapat" id="close-meeting" data-kapat aria-label="${h(L(["Kapat", "Close", "Zamknij"]))}">${ikon("kapat")}</button>${sag}</div>${ikna}</section></div>`;
}
function cevapKarti(s, c, issue, secili) {
  const t = tahmin(s, c.id, issue);
  const yeter = M.yeter(s, c.id, issue) && !(c.id === "lower-dues" && s.finance.dues <= 1200);
  const arabul = c.id === "mediate" && issue && !M.arabulOlur(s, issue);
  const bik = (s.flags.proposalCounts?.[c.id] || 0) > 3;
  const kac = c.id === "raise-dues" ? paraFark(350 * M.yuk(s)) : c.id === "lower-dues" ? paraFark(-250 * M.yuk(s)) : t.bedel ? para(t.bedel) : L(["bedava", "free", "za darmo"]);
  return `<article class="cevap ${secili ? "secili" : ""}"><button type="button" class="cevap-ust" data-taslak="${h(c.id)}" aria-pressed="${secili}"><span class="cevap-simge">${ikon(SIMGE[c.id] || "dosya")}</span><span><strong>${h(L(c.ad))}</strong><small${bik ? ' class="uyar"' : ""}>${h(bik ? L(["Aynı tür karar üst üste geldi, komşular bıktı. Başka yol dene.", "Too many decisions of this kind lately; they're tired of it. Try another way.", "Za dużo takich decyzji ostatnio, sąsiedzi mają dość. Spróbuj inaczej."]) : arabul ? L(["Taraflar sana güvenmiyor, masa dağılır.", "They don't trust you enough; the talks would collapse.", "Nie ufają ci na tyle, rozmowy się rozpadną."]) : L(ETKI[c.id]))}</small></span><b class="fiyat">${kac}</b></button>
    <div class="cevap-alt"><span class="tahmin" title="${h(L(["Yeşil evet, kırmızı hayır. Soru işaretli renkler tahmin: huyundan belli.", "Green is yes, red is no. Colours with a question mark are guesses from habit.", "Zielony za, czerwony przeciw. Kolory ze znakiem zapytania to domysły."]))}" aria-label="${t.e} ${h(L(["evet", "for", "za"]))}, ${t.h} ${h(L(["hayır", "against", "przeciw"]))}, ${t.b + t.me + t.mh} ?">${[["e", t.e, ""], ["me", t.me, "?"], ["b", t.b, "?"], ["mh", t.mh, "?"], ["h", t.h, ""]].filter(([, n]) => n).map(([k, n, q]) => `<u class="${k}" style="flex:${n}">${n}${q}</u>`).join("")}</span>${dgm(`data-proposal="${h(c.id)}"`, `${ikon("muhur")}${h(yeter ? L(["Oya sun", "Call the vote", "Głosujmy"]) : L(["Kasa yetmez", "Can't afford it", "Brak środków"]))}`, "oyla", !yeter)}</div></article>`;
}
const SIMGE = { "durable-maintenance": "hedef", "cheap-patch": "taksit", service: "imza", shutdown: "kilit", rule: "dosya", mediate: "cay", fine: "para", ban: "uyari", free: "acik", spend: "para", installments: "taksit", interest: "saat", enforce: "muhur", wait: "saat", "raise-dues": "para", "lower-dues": "para" };

function iknaPaneli(s, id, issue, m, t) {
  const r = M.kisi(s, id);
  const o = t.kim[id];
  const kullanildi = m.kart?.[id];
  return `<div class="ikna"><button type="button" class="ikna-kapat" data-koltuk="${id}" aria-label="${h(L(["Kapat", "Close", "Zamknij"]))}">${ikon("kapat")}</button><div class="ikna-yuz">${surat(s, id)}</div><div><h3>${h(ad(id))}</h3><p>${h(o ? nedenMetni(o.neden, id) : L(["Ne diyeceği belli değil.", "No idea which way they'll go.", "Nie wiadomo, co powie."]))}</p>
    ${kullanildi ? `<p class="soluk">${h(L(["Onunla konuştun.", "You've had your word.", "Rozmowa już za wami."]))}</p>` : `<div class="kartlar">${Object.entries(KART).map(([k, [i, tt]]) => { const g = M.iknaGucu(s, k, r, issue); return dgm(`data-ikna="${k}"`, `${ikon(i)}<span>${h(L(tt))}</span><b class="${g > 0 ? "arti" : g < 0 ? "eksi" : ""}">${g >= 0.5 ? "▲▲" : g > 0 ? "▲" : g < 0 ? "▼" : "–"}</b>`, "", m.hak <= 0 || g === 0); }).join("")}</div>`}</div></div>`;
}
function sonucPaneli(s, lm) {
  const sirali = [...(lm.oylar || [])].sort((a, b) => Number(b.evet) - Number(a.evet));
  const not = lm.etki?.olmadi ? L(["Oylama geçti ama masa dağıldı: taraflar sana yeterince güvenmiyor.", "The vote passed but the talks collapsed: the sides don't trust you enough.", "Przegłosowano, ale rozmowy się rozpadły: strony za mało ci ufają."]) : lm.etki?.tutar === false ? L(["Kural asıldı. Ama en çok uyması gereken kişi gülümsüyor; geri dönebilir.", "The rule is up. But the person it's meant for is smiling; it may come back.", "Zasada wisi. Ale osoba, której dotyczy, się uśmiecha; sprawa może wrócić."]) : lm.accepted ? L(ETKI[lm.proposal]) : !lm.issue ? L(["Aidat olduğu yerde kaldı. Haftaya dosyayla gel, kapıları önceden çal.", "The dues stay where they are. Come back with a file next week, and knock on some doors first.", "Opłaty zostają bez zmian. Za tydzień przyjdź z teczką i wcześniej odwiedź sąsiadów."]) : L(["Mesele panoda kaldı. Haftaya başka bir teklifle, daha çok kapı çalarak dene.", "The matter stays on the board. Try again next week with another idea and more doors knocked.", "Sprawa zostaje na tablicy. Spróbuj za tydzień z innym pomysłem i po większej liczbie wizyt."]);
  const issue = s.issues.find((i) => i.id === lm.issue);
  const teklif = [...(issue ? M.cozumler(issue) : []), ...BUTCE].find((c) => c.id === lm.proposal);
  return `<div class="gundem sonuc vote-result ${lm.accepted ? "kabul" : "ret"}"><p class="ust-yazi">${ikon("defter")}${h(L(["Karar defteri", "Minute book", "Księga uchwał"]))}</p><h2 id="meeting-title">${h(teklif ? L(teklif.ad) : lm.title || "")}</h2>
    <div class="muhur"><span>${h(lm.accepted ? L(["KABUL", "PASSED", "PRZYJĘTO"]) : L(["RET", "REJECTED", "ODRZUCONO"]))}</span><b>${lm.yes}–${lm.no}</b></div>
    <p>${h(not)}</p>${lm.etki?.iz ? `<p class="iz-not">${ikon("hedef")}${h(L(["Siteye işlenecek:", "Going up on the estate:", "Stanie na osiedlu:"]))} <b>${h(L(IZ_AD[lm.etki.iz]))}</b></p>` : ""}<ul class="gerekceler">${sirali.map((o, i) => `<li class="${o.evet ? "e" : "h"}" style="--n:${i}">${yuz(o.id, o.evet ? 3 : 0)}<span><b>${h(ad(o.id))}</b>${h(nedenMetni(o.neden, o.id))}</span></li>`).join("")}</ul>
    ${dgm("data-kapat", h(L(["Sandalyeleri topla", "Stack the chairs", "Poskładaj krzesła"])), "ana")}</div>`;
}

// ---- night round ---------------------------------------------------------------------------

export const YER_AD = {
  cati: ["Çatı", "Roof", "Dach"], asansor: ["Asansör", "Lift", "Winda"], su: ["Su deposu", "Water tank", "Zbiornik wody"], elektrik: ["Pano", "Fuse box", "Rozdzielnia"], isitma: ["Kazan dairesi", "Boiler room", "Kotłownia"], temizlik: ["Çöp odası", "Bin room", "Śmietnik"], guvenlik: ["Giriş", "Entrance", "Wejście"],
  otopark: ["Otopark", "Car park", "Parking"], avlu: ["Avlu", "Courtyard", "Dziedziniec"], sokak: ["Köşe başı", "Street corner", "Róg ulicy"], merdiven: ["Merdiven", "Staircase", "Klatka"], kat2: ["2. kat", "2nd floor", "2. piętro"], kat3: ["3. kat", "3rd floor", "3. piętro"], kat4: ["4. kat", "4th floor", "4. piętro"], kat5: ["5. kat", "5th floor", "5. piętro"], kat6: ["6. kat", "6th floor", "6. piętro"],
};
export function turPaneli(s, ui) {
  const t = s.apt.tur;
  const son = ui.turSon && t.bakilan.find((b) => b.id === ui.turSon);
  if (t.acik || son) {
    const x = SAHNELER.find((q) => q.id === (t.acik || ui.turSon));
    const c = son && !t.acik ? x.sec.find((q) => q.id === son.s) : null;
    return `<section class="tur-sahne" data-sahne="${x.id}"><div class="tur-yer">${ikon("fener")}${h(L(YER_AD[x.yer]))}</div>${x.kisi ? `<div class="tur-yuz">${surat(s, x.kisi)}</div>` : `<div class="tur-ses">${h(L(x.ses))}</div>`}<p class="ses">${h(c ? L(c.son) : L(x.t))}</p>
      ${c ? dgm('data-tur="devam"', h(t.kalan > 0 && t.bakilan.length < t.ses.length ? L(["Feneri başka yere tut", "Point the torch elsewhere", "Poświeć gdzie indziej"]) : L(["Eve dön", "Go home", "Wróć do domu"])), "ana") : `<div class="secenekler">${x.sec.map((q) => dgm(`data-tur="sec:${x.id}:${q.id}"`, `<span>${h(L(q.ad))}</span>`, "secenek")).join("")}</div>`}</section>`;
  }
  return `<section class="tur-panel"><p class="ust-yazi">${ikon("fener")}${h(L(["Gece turu", "Night round", "Nocny obchód"]))} · ${h(L(["{n} durak hakkın var", "{n} stops left", "Zostało przystanków: {n}"]).replace("{n}", t.kalan))}</p><div class="sesler">${t.ses.map((id) => { const x = SAHNELER.find((q) => q.id === id); const bak = t.bakilan.some((b) => b.id === id); return dgm(`data-tur="bak:${id}"`, `<b>${h(L(x.ses))}</b><small>${h(L(YER_AD[x.yer]))}</small>`, bak ? "bitti" : "", bak || t.kalan <= 0); }).join("")}</div>${dgm('data-tur="bitir"', h(t.kalan > 0 ? L(["Yeter, eve dön", "Enough, go home", "Dość, do domu"]) : L(["Feneri söndür", "Turn off the torch", "Zgaś latarkę"])), t.kalan > 0 ? "is-kucuk" : "ana")}</section>`;
}
export const turSesListesi = (s) => s.apt.tur.ses.map((id) => { const x = SAHNELER.find((q) => q.id === id); return { id, yer: x.yer, text: L(x.ses), place: L(YER_AD[x.yer]), done: s.apt.tur.bakilan.some((b) => b.id === id), locked: s.apt.tur.kalan <= 0 || Boolean(s.apt.tur.acik) }; });

// ---- ledger --------------------------------------------------------------------------------------

/** The pages of the ledger. The phone deals them out: the money to the bank, the rest to the building. */
/** People who are not behind one of the sixteen doors: who they are, how close, what they say this week. */
function konukSayfasi(s) {
  const k = konukListesi(s);
  if (!k.length) return "";
  return `<div class="defter-sayfa"><h4>${h(L(["Gelen giden", "Comings and goings", "Kto przychodzi, kto wychodzi"]))}</h4><ul class="konuklar">${k.map((x) => `<li class="${x.kirgin ? "kirgin" : ""}"><b>${h(x.ad)}</b><small>${h(L(x.rol))} · ${h(L(x.basamak))}</small><p>${h(L(x.soz))}</p></li>`).join("")}</ul></div>`;
}
export function defterSayfalari(s) {
  const g = M.haftalikGider(s);
  const odeyen = s.residents.filter((r) => r.pays).length;
  const aidat = odeyen * M.pay(s);
  const taksit = Object.values(s.apt.taksit).reduce((n, x) => n + x.h, 0);
  const net = aidat + taksit - g.isletme - g.yakit - g.sozlesme;
  const satir = (a, v) => (v ? `<li><span>${h(L(a))}</span><b class="${v > 0 ? "arti" : "eksi"}">${paraFark(v)}</b></li>` : "");
  const borclu = [...M.borclular(s)].sort((a, b) => s.apt.borc[b.id] - s.apt.borc[a.id]);
  const izler = izListesi(s);
  const kararlar = s.history.filter((x) => x.type === "meeting" || x.type === "acil").slice(-10).reverse();
  return {
    hafta: `<div class="defter-sayfa"><h4>${h(L(["Bir hafta", "One week", "Jeden tydzień"]))}</h4><ul class="hesap">${satir(["Aidat", "Dues", "Opłaty"], aidat)}${satir(["Taksitler", "Instalments", "Raty"], taksit)}${satir(["Elektrik, su, temizlik", "Light, water, cleaning", "Prąd, woda, sprzątanie"], -g.isletme)}${satir(["Yakıt", "Heating fuel", "Opał"], -g.yakit)}${satir(["Sözleşmeler", "Contracts", "Umowy"], -g.sozlesme)}<li class="toplam"><span>${h(L(["Haftada kalan", "Left each week", "Zostaje"]))}</span><b class="${net >= 0 ? "arti" : "eksi"}">${paraFark(net)}</b></li></ul>
      <p class="dipnot">${h(L(["Daire başına aylık {a}. Fiyatlar her dönem yüzde on artıyor, şu an ×{e}.", "{a} per flat a month. Prices rise ten per cent a season; now ×{e}.", "{a} miesięcznie za mieszkanie. Ceny rosną o 10% na sezon, teraz ×{e}."]).replace("{a}", para(M.daire(s, M.pay(s) * 4))).replace("{e}", sayi1(M.endeks(s))))}</p>
      ${dgm('data-butce="1"', `${ikon("para")}<span>${h(L(["Aidatı toplantıya getir", "Bring the dues to the meeting", "Opłaty na zebranie"]))}<small>${h(L(["Zammı yalnız oylama belirler", "Only a vote can change them", "Zmienić je może tylko głosowanie"]))}</small></span>`, "is", s.flags.meetingWeek === s.week)}</div>`,
    sistem: `<div class="defter-sayfa"><h4>${h(L(["Binanın hali", "State of the building", "Stan budynku"]))}</h4><ul class="sistemler">${s.building.parts.map((p) => { const c = Math.round(p.condition); const hz = s.apt.hizmet[p.id]; const kp = (s.apt.kapali[p.id] || 0) >= s.week; return `<li class="${renkKon(c)}"><i>${ikon(p.id)}</i><span>${h(L(SISTEM[p.id]))}${hz ? `<small>${h(L(SOZLESME[p.id].ad))} · ${hz - s.week + 1} ${h(L(["hf", "wk", "tyg."]))}</small>` : kp ? `<small>${h(L(["kapalı", "shut", "wyłączone"]))}</small>` : s.apt.onlem[p.id] ? `<small>✓ ${h(L(["önlem alındı", "precaution taken", "zabezpieczone"]))}</small>` : p.id === "asansor" && s.apt.etiket ? `<small>${h(L(ETIKET[s.apt.etiket.renk].ad))}</small>` : ""}</span><i class="cubuk"><u style="width:${c}%"></u></i><b>${c}</b></li>`; }).join("")}</ul></div>`,
    borc: `<div class="defter-sayfa"><h4>${h(L(["Borç defteri", "Debts", "Zaległości"]))}<small>${M.yuk(s) > 1 ? `${h(L(["bütün site", "whole estate", "całe osiedle"]))} ` : ""}${para(M.toplamBorc(s))}</small></h4>${borclu.length ? `<ul class="borclar">${borclu.map((r) => `<li><button type="button" data-kapi="${r.id}">${surat(s, r.id)}<span>${h(ad(r.id))}<small>${s.apt.taksit[r.id] ? h(L(["taksitle ödüyor", "paying in instalments", "spłaca w ratach"])) : h(L(["ödemiyor", "not paying", "nie płaci"]))}</small></span><b>${para(M.daire(s, s.apt.borc[r.id]))}</b></button>${s.apt.taksit[r.id] ? "" : dgm(`data-tel="hatirlat:${r.id}"`, h(L(["Hatırlat", "Remind", "Przypomnij"])), "is-kucuk", s.apt.tel.hatir === s.week)}</li>`).join("")}</ul>` : `<p class="bos-not">${h(L(["Borçlu kimse yok. Çerçeveletilecek sayfa.", "Nobody owes a thing. Frame this page.", "Nikt nie zalega. Strona do oprawienia."]))}</p>`}</div>`,
    gerisi: `${s.apt.sozler.length ? `<div class="defter-sayfa"><h4>${h(L(["Verdiğin sözler", "Your promises", "Twoje obietnice"]))}</h4><ul class="borclar">${s.apt.sozler.map((x) => `<li><button type="button" data-kapi="${x.kim}">${surat(s, x.kim)}<span>${h(ad(x.kim))}<small>${h(sozMetni(s, x))}</small></span></button></li>`).join("")}</ul></div>` : ""}
    ${izler.length ? `<div class="defter-sayfa"><h4>${h(L(["Siteye bıraktığın izler", "What you've added to the estate", "Twoje ślady na osiedlu"]))}</h4><ul class="izler">${izler.map((x) => `<li><button type="button" data-iz="${x.id}">${ikon("hedef")}<span>${h(L(x.ad))}<small>${h(L(["{n}. hafta", "Week {n}", "Tydzień {n}"]).replace("{n}", x.hafta))}</small></span></button></li>`).join("")}</ul></div>` : ""}
    ${konukSayfasi(s)}
    <div class="defter-sayfa"><h4>${h(L(["Karar defteri", "Minute book", "Księga uchwał"]))}</h4>${kararlar.length ? `<ul class="kararlar">${kararlar.map((x) => kararSatiri(s, x)).join("")}</ul>` : `<p class="bos-not">${h(L(["Henüz karar yok. Sayfa bembeyaz, sen de öylesin.", "No decisions yet. The page is spotless, and so are you.", "Jeszcze żadnych uchwał. Strona czysta, ty też."]))}</p>`}</div>
    ${s.apt.kapaklar.length ? `<div class="defter-sayfa"><h4>${h(L(["Duvar gazetesi arşivi", "Wall newspaper archive", "Archiwum gazetki"]))}</h4><div class="arsiv">${[...s.apt.kapaklar].reverse().slice(0, 24).map((k) => { const [id, m] = kapakYuzu(k); return `<button type="button" data-kapak="${k.w}" title="${h(L(mansetMetni(k, ad)[0]))}">${yuz(id, m)}<b>${k.w}</b></button>`; }).join("")}</div></div>` : ""}`,
  };
}
export function defter(s) {
  const d = defterSayfalari(s);
  return `<section class="defter"><h3>${ikon("defter")}${h(L(["Yönetim defteri", "Manager's ledger", "Księga zarządcy"]))}</h3>${d.hafta}${d.sistem}${d.borc}${d.gerisi}</section>`;
}
const sayi1 = (n) => n.toFixed(1).replace(".", L([",", ".", ","]));
function kararSatiri(s, x) {
  const issue = s.issues.find((i) => i.id === x.issue) || (x.title ? { id: x.issue || "", title: x.title } : null);
  const teklif = x.type === "acil" ? ["Acil onarım", "Emergency repair", "Naprawa awaryjna"] : [...(issue ? M.cozumler(issue) : []), ...BUTCE].find((c) => c.id === x.proposal)?.ad || ETKI[x.proposal];
  const ok = x.type === "acil" || x.accepted;
  return `<li class="${ok ? "e" : "h"}"><i>${x.week ?? ""}</i><span>${h(L(teklif || ""))}${issue ? `<small>${h(baslik(issue))}</small>` : ""}</span><b>${x.type === "acil" ? "!" : `${x.yes}–${x.no}`}</b></li>`;
}

// ---- group chat ------------------------------------------------------------------------------------

export function grup(s) {
  const q = s.apt.grupSoru;
  const soru = q && SORULAR.find((x) => x.id === q.id);
  let hafta = null;
  const satirlar = s.apt.grup.slice(-14).map(({ w, id }) => {
    const x = SOHBET.find((y) => y.id === id);
    if (!x) return "";
    const bas = w !== hafta ? `<p class="gun">${h(L(["{n}. hafta", "Week {n}", "Tydzień {n}"]).replace("{n}", w))}</p>` : "";
    hafta = w;
    let onceki = null;
    return bas + x.m.map(([kim, ...t]) => { const ilk = kim !== onceki; onceki = kim; return balon(s, kim, L(t), ilk); }).join("");
  }).join("");
  const cevap = soru && q.cevap ? soru.c.find((c) => c.id === q.cevap) : null;
  return `<section class="grup"><h3>${ikon("sohbet")}${h(s.apt.bina)} Apt.<small>${h(L(["17 kişi, 1 yönetici", "17 members, 1 manager", "17 osób, 1 zarządca"]))}</small></h3><div class="grup-akis">${satirlar}
    ${soru ? `${balon(s, soru.kim, L(soru.q), true)}${cevap ? `<p class="balon ben"><span>${h(L(cevap.ad))}</span></p>${balon(s, cevap.son[0], L(cevap.son.slice(1)), true)}` : `<div class="cevap-sec">${soru.c.map((c) => dgm(`data-grup="${soru.id}:${c.id}"`, h(L(c.ad)))).join("")}</div>`}` : ""}</div></section>`;
}
const balon = (s, kim, t, ilk) => `<p class="balon ${ilk ? "ilk" : ""}">${ilk ? `<i>${surat(s, kim)}</i>` : ""}<span>${ilk ? `<b>${h(ad(kim))}</b>` : ""}${h(t)}</span></p>`;

// ---- Sunday paper --------------------------------------------------------------------------------------

/** One line of small print for a log entry, or null when it is not worth ink. */
export function kisaHaber(s, o) {
  const m = (id) => { const i = s.issues.find((x) => x.id === id); return i ? baslik(i) : ""; };
  const S = o.sistem ? L(SISTEM[o.sistem]) : "";
  const T = {
    mesele: ["Yeni dilekçe: {m}", "New petition: {m}", "Nowe pismo: {m}"], onlendi: ["{s}: arıza çıkmadan yakalandı.", "{s}: fault caught in time.", "{s}: usterka złapana w porę."], buyudu: ["{m}: gerilim arttı.", "{m}: tension is rising.", "{m}: napięcie rośnie."],
    kriz: ["{m}: kriz çıktı.", "{m}: it blew up.", "{m}: kryzys."], "soz-tuttu": ["{a} verdiğin sözü aldı.", "{a} got what you promised.", "{a} ma to, co było obiecane."], "soz-bozdu": ["{a} boşuna bekledi.", "{a} waited for nothing.", "{a} czeka na próżno."], "borc-bitti": ["{a} borcunu bitirdi.", "{a} has paid off the debt.", "{a} bez zaległości."],
    odemiyor: ["{a} artık ödemiyor.", "{a} has stopped paying.", "{a} przestaje płacić."], imza: ["{a} imza verdi.", "{a} signed the petition.", "{a} składa podpis."], rakip: ["{a} yerine göz dikti.", "{a} wants your job.", "{a} chce twojej posady."], "yama-tuttu": ["{s}: yama tuttu.", "{s}: the patch held.", "{s}: łata trzyma."],
    "yama-patladi": ["{s}: yama patladı.", "{s}: the patch failed.", "{s}: łata puściła."], yatirim: ["{s}: kalıcı onarım meyvesini verdi.", "{s}: the proper repair is paying off.", "{s}: porządna naprawa się opłaca."], ihmal: ["{m}: ertelendikçe büyüdü.", "{m}: grew while it waited.", "{m}: rośnie od czekania."],
    "sozlesme-bitti": ["{s}: sözleşme bitti.", "{s}: contract ended.", "{s}: umowa wygasła."], acildi: ["{s}: yeniden açıldı.", "{s}: open again.", "{s}: znów działa."], icra: ["İcradan {v} geldi.", "{v} recovered by the bailiff.", "Komornik odzyskał {v}."], "kural-delindi": ["Kural delindi: {m}", "Rule broken: {m}", "Zasada złamana: {m}"],
    "hedef-oldu": ["Ödev tamam: {g}", "Homework done: {g}", "Zadanie zaliczone: {g}"], "hedef-olmadi": ["Ödev kaldı: {g}", "Homework missed: {g}", "Zadanie niezaliczone: {g}"], oylama: ["{m}: {e}–{h}", "{m}: {e}–{h}", "{m}: {e}–{h}"],
  }[o.k];
  if (!T) return null;
  const t = L(T).replace("{g}", L(HEDEFLER.find((x) => x.id === o.h)?.ad || "")).replace("{m}", o.i ? m(o.i) : L(["Aidat", "Dues", "Opłaty"])).replace("{s}", S).replace("{a}", o.kim ? ad(o.kim) : "").replace("{v}", o.v ? para(o.v) : "").replace("{e}", o.e ?? "").replace("{h}", o.h ?? "");
  const iyi = ["onlendi", "soz-tuttu", "borc-bitti", "yama-tuttu", "yatirim", "acildi", "icra", "hedef-oldu"].includes(o.k) || (o.k === "oylama" && o.ok);
  return { t, iyi, kim: o.kim };
}
/** Headline sizes that fill the space beside the portrait: [wide page, phone]. */
function puntolar(b) {
  const kelime = Math.max(...b.split(/\s+/).map((x) => x.length));
  const sigan = (en, boy, ust, alt) => Math.round(Math.max(alt, Math.min(ust, (en / kelime) * 1.86, Math.sqrt((en * boy) / b.length) * 1.24)));
  return `--genis:${sigan(400, 190, 74, 34)}px;--dar:${sigan(300, 130, 50, 28)}px`;
}
const KALEM = { aidat: ["Aidat", "Dues", "Opłaty"], taksit: ["Taksit", "Instalments", "Raty"], isletme: ["Işık, su, temizlik", "Light, water, cleaning", "Światło, woda, sprzątanie"], yakit: ["Yakıt", "Fuel", "Opał"], sozlesme: ["Sözleşme", "Contracts", "Umowy"], karar: ["Toplantı kararı", "Meeting decision", "Uchwała"], acil: ["Acil onarım", "Emergency repair", "Naprawa awaryjna"], vade: ["Vadeli hesap", "Deposit", "Lokata"], "vade-faiz": ["Vade getirisi", "Deposit interest", "Odsetki"], bagis: ["Yöneticinin cebinden", "From the manager's pocket", "Z kieszeni zarządcy"], kriz: ["Kriz masrafı", "Crisis bill", "Koszt kryzysu"], ceza: ["Ceza", "Fines", "Kary"], tahsilat: ["Tahsilat", "Collected debts", "Odzyskane długi"], "hikaye-gider": ["Kapıdaki iş", "At the door", "Pod drzwiami"], "hikaye-gelir": ["Kapıdaki iş", "At the door", "Pod drzwiami"], "ek-gider": ["Ufak tefek", "Odds and ends", "Drobiazgi"], "ek-gelir": ["Ufak tefek", "Odds and ends", "Drobiazgi"] };
export function gazete(s, kapak, { rapor = null, sade = false } = {}) {
  const t = takvim(kapak.w);
  const [b, alt] = mansetMetni(kapak, ad);
  const [kim, m] = kapakYuzu(kapak);
  const [i1, i2] = ilanlar(s.meta.seed, kapak.w);
  const haber = rapor ? rapor.olay.map((o) => kisaHaber(s, o)).filter(Boolean).slice(-7) : [];
  const kalem = {};
  if (rapor) for (const k of rapor.kalem) kalem[k.k] = (kalem[k.k] || 0) + k.v;
  const [z1, z2] = yuzZemin(kim);
  const sayfaNo = h(L(["Sayı {n}", "No. {n}", "Nr {n}"]).replace("{n}", kapak.w));
  const tarih = `${h(L(AYLAR[t.ay]))}, ${h(L(["{n}. hafta", "week {n}", "tydzień {n}"]).replace("{n}", t.ayHafta))}`;
  return `<article class="gazete ${sade || !rapor ? "yalniz" : ""}"><header class="kapak" style="--z1:${z1};--z2:${z2}"><h1 style="--harf:${Math.max(6, [...s.apt.bina].length)}"><span class="gizli">${h(L(gazeteBasi(s.apt.bina)))}</span><span aria-hidden="true">${h(s.apt.bina)}</span></h1>
      <p class="kapak-ust"><span>${sayfaNo}</span><span>${tarih}</span></p>${yuz(kim, m, { sade: true, buyuk: true, sinif: "kapak-yuz" })}
      <div class="manset"><h2 style="${puntolar(L(b))}">${h(L(b))}</h2><p>${h(L(alt))}</p></div><p class="kapak-alt"><span>${h(ad(kim))}</span><span>${h(L(["Fiyatı: bir bardak çay", "Price: one glass of tea", "Cena: szklanka herbaty"]))}</span></p></header>
    ${sade || !rapor ? "" : `<div class="gazete-alt">${haber.length ? `<section><h3>${h(L(["Kısa kısa", "In brief", "W skrócie"]))}</h3><ul>${haber.map((x) => `<li class="${x.iyi ? "e" : "h"}">${h(x.t)}</li>`).join("")}</ul></section>` : ""}
      ${rapor ? `<section class="hesap-kutu"><h3>${h(L(["Kasa defteri", "The books", "Rachunki"]))}</h3><ul class="hesap">${Object.entries(kalem).filter(([, v]) => v).map(([k, v]) => `<li><span>${h(L(KALEM[k] || k))}</span><b class="${v > 0 ? "arti" : "eksi"}">${paraFark(v)}</b></li>`).join("")}<li class="toplam"><span>${h(L(["Kasada", "In the box", "W kasie"]))}</span><b>${para(rapor.kasa1)}</b></li></ul><p class="uclu"><span>${h(L(["Güven", "Trust", "Zaufanie"]))} <b>${rapor.guven1}</b> ${ok(rapor.guven1 - rapor.guven0)}</span><span>${h(L(["Bina", "Building", "Budynek"]))} <b>${rapor.bina1}</b> ${ok(rapor.bina1 - rapor.bina0)}</span></p></section>` : ""}
      <section class="ilanlar"><h3>${h(L(["Küçük ilanlar", "Classifieds", "Ogłoszenia drobne"]))}</h3><p>${h(L(i1))}</p><p>${h(L(i2))}</p></section><footer>${h(L(["Çıkaranlar: Selin ve ev arkadaşları, 12 numara. Haberler doğrudur, Kemal Bey hariç.", "Published by Selin and her flatmates, flat 12. All news is true, except about Kemal.", "Wydają: Selin i współlokatorki, nr 12. Wszystko prawda, oprócz wieści o Kemalu."]))}</footer></div>`}</article>`;
}
const ok = (n) => (n > 0 ? `<i class="arti">▲${n}</i>` : n < 0 ? `<i class="eksi">▼${-n}</i>` : "<i>=</i>");

export function raporEkrani(s) {
  const r = s.apt.rapor;
  const secim = s.apt.secimler.find((x) => x.hafta === r.hafta + 1);
  const son = r.olay.some((o) => o.k === "son");
  return `<div class="perde gazete-ekrani" role="dialog" aria-modal="true" aria-label="${h(L(gazeteAdi(s.apt.bina)))}"><div class="gazete-kutu">${secim ? secimSeridi(s, secim) : ""}${gazete(s, { w: r.hafta, ...r.manset }, { rapor: r })}<div class="gazete-isler">${dgm(`data-paylas="gazete" aria-label="${h(L(["Kapağı paylaş", "Share the cover", "Udostępnij okładkę"]))}"`, `${ikon("paylas")}<span>${h(L(["Kapağı paylaş", "Share the cover", "Udostępnij okładkę"]))}</span>`, "is-kucuk")}${dgm('data-rapor="kapat" id="rapor-kapat"', `${h(son ? L(["Karneyi al", "Get the report card", "Odbierz świadectwo"]) : L(["{n}. haftaya başla", "Start week {n}", "Tydzień {n}"]).replace("{n}", s.week))}${ikon("ok")}`, "ana")}</div></div></div>`;
}
function secimSeridi(s, v) {
  const adlar = { donem: ["Güven oylaması", "Confidence vote", "Wotum zaufania"], tekrar: ["İkinci oylama", "Second vote", "Drugie głosowanie"], olaganustu: ["Olağanüstü genel kurul", "Extraordinary assembly", "Nadzwyczajne zebranie"], genel: ["Yıllık genel kurul", "Annual assembly", "Walne zebranie"] };
  return `<section class="secim-serit ${v.kabul ? "kabul" : "ret"}"><h3>${h(L(adlar[v.tur]))}: ${v.evet}–${v.hayir} <b>${h(v.kabul ? L(["Koltuk sende", "You stay", "Zostajesz"]) : v.tur === "donem" ? L(["İki haftan var", "You have two weeks", "Masz dwa tygodnie"]) : L(["Koltuk gitti", "You're out", "Koniec kadencji"]))}</b></h3><div>${v.oylar.map((o, i) => `<i class="${o.evet ? "e" : "h"}" style="--n:${i}" title="${h(`${ad(o.id)}: ${nedenMetni(o.neden, o.id)}`)}">${yuz(o.id, o.evet ? 3 : 0)}</i>`).join("")}</div></section>`;
}
export function arsivEkrani(s, w) {
  const k = s.apt.kapaklar.find((x) => x.w === Number(w));
  if (!k) return "";
  return `<div class="perde gazete-ekrani" role="dialog" aria-modal="true"><div class="gazete-kutu">${gazete(s, k)}<div class="gazete-isler">${dgm(`data-paylas="gazete" data-hafta="${k.w}"`, `${ikon("paylas")}${h(L(["Kapağı paylaş", "Share the cover", "Udostępnij okładkę"]))}`, "is-kucuk")}${dgm("data-kapat", h(L(["Kapat", "Close", "Zamknij"])), "ana")}</div></div></div>`;
}

// ---- report card -------------------------------------------------------------------------------------------

export function karne(s, k) {
  const u = unvan(k.unvan);
  const ort = notu(k.puan);
  return `<article class="karne"><header><p>${h(L(["T.C. Apartman Yönetimi İlkokulu", "Primary School of Building Management", "Szkoła Podstawowa Zarządzania Kamienicą"]))}</p><h1>${h(L(["KARNE", "REPORT CARD", "ŚWIADECTWO"]))}</h1><p>${h(L(tamAd(s.apt.bina)))} · ${h(L(["{n}. yıl", "year {n}", "rok {n}"]).replace("{n}", k.yil || 1))}${s.apt.ad ? ` · ${h(s.apt.ad)}` : ""}</p></header>
    <div class="unvan"><h2>${h(L(u.ad))}</h2><p>${h(L(u.alt))}</p></div>
    <table><tbody>${DERSLER.map((d) => { const n = notu(k.puanlar[d.id]); return `<tr><th>${h(L(d.ad))}</th><td class="not n${n}">${n}</td><td>${h(L(NOTLAR[n - 1]))}</td></tr>`; }).join("")}<tr class="ort"><th>${h(L(["Genel", "Overall", "Ogólnie"]))}</th><td class="not n${ort}">${k.puan}</td><td>${h(L(NOTLAR[ort - 1]))}</td></tr></tbody></table>
    <div class="hoca">${yuz("r7", ort >= 4 ? 3 : ort >= 3 ? 2 : 0)}<div><b>${h(L(["Öğretmenin görüşü", "Teacher's note", "Uwagi nauczycielki"]))}</b><p class="ses">${h(L(HOCA_NOTU[ort - 1]))}</p><i>${h(ad("r7"))}</i></div></div>
    <ul class="yil-ozet"><li><b>${k.hafta}</b>${h(L(["hafta", "weeks", "tygodni"]))}</li><li><b>${k.istat.kabul}/${k.istat.toplanti}</b>${h(L(["kabul", "passed", "przyjętych"]))}</li><li><b>${k.istat.cay}</b>${h(L(["bardak çay", "glasses of tea", "szklanek herbaty"]))}</li><li><b>${k.istat.tur}</b>${h(L(["gece turu", "night rounds", "obchodów"]))}</li><li><b>${k.istat.kriz}</b>${h(L(["kriz", "crises", "kryzysów"]))}</li><li><b>${para(k.kasa)}</b>${h(L(["kasada", "in the box", "w kasie"]))}</li></ul></article>`;
}
export function karneEkrani(s) {
  const k = s.apt.yilSon;
  const bitti = Boolean(s.runSummary);
  return `<div class="karne-ekrani run-summary"><div class="karne-kutu">${karne(s, k)}
    <section class="sonra"><h2>${h(L(["Sonra ne oldu?", "What happened next?", "Co było dalej?"]))}</h2><ul>${Object.entries(k.sonra).map(([id, n]) => `<li>${yuz(id, n ? 0 : 3)}<p><b>${h(ad(id))}</b>${h(L(SONRASI[id][n]))}</p></li>`).join("")}</ul></section>
    ${izListesi(s).length ? `<section class="sonra"><h2>${h(L(["Binada senden kalanlar", "What you leave standing", "Co po tobie stoi"]))}</h2><p class="kalanlar">${izListesi(s).reverse().map((x) => `<span>${h(L(x.ad))}</span>`).join("")}</p></section>` : ""}
    ${s.apt.kapaklar.length > 3 ? `<section class="sonra"><h2>${h(L(["Yılın manşetleri", "Headlines of the year", "Nagłówki roku"]))}</h2><ol class="mansetler">${enIyiler(s).map((x) => `<li><b>${x.w}</b>${h(L(mansetMetni(x, ad)[0]))}</li>`).join("")}</ol></section>` : ""}
    <div class="gazete-isler">${dgm('data-paylas="karne"', `${ikon("paylas")}${h(L(["Karneyi paylaş", "Share the report card", "Udostępnij świadectwo"]))}`, "is-kucuk")}${s.apt.kapaklar.length > 3 ? dgm('data-paylas="yil"', `${ikon("gazete")}${h(L(["Yılın kapakları (GIF)", "Covers of the year (GIF)", "Okładki roku (GIF)"]))}`, "is-kucuk") : ""}${bitti ? dgm('id="yeni-oyun"', h(L(["Başka bir apartman", "Another building", "Inny budynek"])), "ana") : dgm('data-yil="devam"', h(L(["{n}. yıla devam", "On to year {n}", "Dalej, rok {n}"]).replace("{n}", (k.yil || 1) + 1)), "ana")}</div></div></div>`;
}
const enIyiler = (s) => s.apt.kapaklar.filter((k) => k.id !== "sakin").slice(-48).filter((_, i, a) => i % Math.max(1, Math.floor(a.length / 7)) === 0).slice(0, 8);
export const mevsimAdi = (s) => L(MEVSIMLER[takvim(s.week).mevsim]);
export { TUR };
