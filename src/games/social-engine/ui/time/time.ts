// Time in the player's hands: the page the clock opens. Its three leaves let days go by, set the daily routine, and show
// what is coming. What the days hold is decided in sim/time/pass.ts, sim/time/routine.ts and sim/time/agenda.ts; this lays it out and
// says which button was pressed. It also draws what is seen while time goes by, where it stopped, and the story at the end.
import type { Routine, World } from "../../core/types.ts";
import { DAY, DAY_NAMES, clockText, dateOf, dateText, dayOf, dowOf, hm, inWindow, minuteOf, todOf } from "../../core/time.ts";
import { atTime } from "../../core/suffix.ts";
import { agenda, callOff, clash, laterTimes, putOff, replyLabel, whenWord, wordWord } from "../../sim/time/agenda.ts";
import { answer, open, sender } from "../../sim/phone.ts";
import { PASSES, passTo, passWhy, passed, yearWhy, type Go, type Pass, type Stop, type StopKind } from "../../sim/time/pass.ts";
import { tell, span } from "../../sim/time/diary.ts";
import { hoursFor, mesaiSozu, momentAct, momentView, rungOf } from "../../sim/work/career.ts";
import { shopName } from "../../sim/work/shop.ts";
import { postOf, type Post } from "../../world/work/jobs.ts";
import { schoolOf, type School } from "../../world/work/schools.ts";
import { okulDk } from "../../sim/work/school.ts";
import { oddsOf } from "../work/work.ts";
import { WAKES, doing, setAlarm } from "../../sim/time/routine.ts";
import { SERVICES } from "../../world/district.ts";
import { icon } from "../icons.ts";
import { esc } from "../esc.ts";

const cap = (s: string): string => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);
type How = keyof typeof PASSES;
/** Where the page was left: which leaf, what it last said, and whose promise is being put off. */
export const zaman = { tab: "gec" as "gec" | "duzen" | "ajanda", said: "", put: "", /** Where the last pass was broken off, to go on to. */ left: null as { to: number; how: How } | null };
/** A pass under way: until when, what has stopped it, and what was said to that. */
export type Run = { pass: Pass; how: How; stops: Stop[] | null; end: "" | "bitti" | "dur"; said: string; /** The title of the moment that has just been answered. */ ad?: string; /** When the card that waits for an answer came up (ms). */ since: number };

const SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const day = (m: number): string => `${dateText(m, false)} ${DAY_NAMES[dowOf(m)]}`;
const btn = (id: string, label: string, cls = "", more = ""): string => `<button type="button" data-t="${esc(id)}" class="${cls}" ${more}>${label}</button>`;
const tabs = (on: string): string => `<div class="tabs seg-row">${([["gec", "Geçir"], ["duzen", "Düzenim"], ["ajanda", "Ajanda"]] as const).map(([id, label]) => btn(`yaprak:${id}`, label, id === on ? "on" : "")).join("")}</div>`;

/** A place where one is wanted at set hours: a post, or one's own shop. */
type Hours = { from: number; to: number; days: number; name: string };
// ---- the day at a glance -------------------------------------------------------------------------------------------------
/** What each quarter of an hour is for, as a strip from midnight to midnight; `now` puts a mark on it. */
function strip(r: Routine, now: number | null, post: Hours | null, school: School | null): string {
  const kind = (t: number): string => (inWindow(t, r.bed, r.wake) ? "uyku" : school && inWindow(t, school.from, school.to) ? "ders" : (post && inWindow(t, post.from, post.to)) || (r.work.k !== "yok" && r.work.k !== "isim" && inWindow(t, r.work.from, r.work.to)) ? "is" : r.sport.k !== "yok" && inWindow(t, sportAt(r), sportAt(r) + 60) ? "spor" : "bos"),
    out: [string, number][] = [];
  for (let t = 0; t < DAY; t += 15) {
    const k = kind(t),
      last = out[out.length - 1];
    if (last?.[0] === k) last[1] += 15;
    else out.push([k, 15]);
  }
  const NAME: Record<string, string> = { uyku: "Uyku", is: "İş", ders: "Ders", spor: "Spor", bos: "Boş" };
  return `<div class="gun" role="img" aria-label="Günün: ${esc(says(r, post, school))}">${out.map(([k, v]) => `<i class="g-${k}" style="flex-grow:${v}">${v >= 150 ? NAME[k] : ""}</i>`).join("")}${now === null ? "" : `<b style="left:${((now / DAY) * 100).toFixed(1)}%"></b>`}</div><div class="gun-saat" aria-hidden="true">${[0, 6, 12, 18, 24].map((h) => `<span>${String(h).padStart(2, "0")}</span>`).join("")}</div>`;
}
/** When sport comes in a day like this one: after work, or in the morning if there is none. */
const sportAt = (r: Routine): number => (r.sport.k === "mac" ? hm(19) : r.work.k !== "yok" && r.sport.k !== "idman" && r.work.to > r.work.from ? Math.min(r.work.to, hm(20)) : hm(10));
/** The routine in a sentence. */
export function says(r: Routine, post: Hours | null = null, school: School | null = null): string {
  const every = (days: number): string => (days === 127 ? "her gün" : days === 0b0011111 ? "hafta içi" : days === 0b0111111 ? "pazar hariç" : days === 0b1100000 ? "hafta sonu" : SHORT.filter((_, i) => days & (1 << i)).join(", ")),
    bits = [`${clockText(r.wake)} kalkış`];
  if (post) bits.push(`${every(post.days)} ${clockText(post.from)}–${clockText(post.to)} ${post.name}`);
  if (school) bits.push(`${every(school.days)} ${clockText(school.from)}–${clockText(school.to)} ders`);
  if (r.work.k !== "yok" && r.work.k !== "isim" && r.work.days) bits.push(`${every(r.work.days)} ${clockText(r.work.from)}–${clockText(r.work.to)} ${{ cikar: "ne iş çıkarsa", kapi: "İş Kapısı'ndan iş", balik: "balık" }[r.work.k]}`);
  if (r.sport.k !== "yok" && r.sport.days) bits.push(`${every(r.sport.days)} ${{ idman: "idman", mac: "halı saha", kosu: "koşu", halter: "halter", salon: "spor salonu", yok: "" }[r.sport.k]}`);
  bits.push(`akşam ${{ dost: "dostlarla", kahve: "kıraathanede", sahil: "sahilde", ev: "evde", cocuk: "çocukla", heves: "canı ne isterse" }[r.free]}`, `${clockText(r.bed)} yatış`);
  return bits.join(" · ");
}

// ---- leaf one: let it go by ---------------------------------------------------------------------------------------------------
function passLeaf(w: World): string {
  const p = w.player,
    r = p.routine,
    m = minuteOf(w),
    why = passWhy(w),
    coming = agenda(w, 32),
    wait = (to: number): string => {
      const list = coming.filter((e) => e.m > m && e.m < to && (e.who || e.heavy || e.id === "kira" || e.id === "vardiya"));
      return list.length ? `yolda: ${list.slice(0, 2).map((e) => (e.who ? `${e.title} ile söz` : e.title.toLocaleLowerCase("tr"))).join(", ")}${list.length > 2 ? ` ve ${list.length - 2} şey daha` : ""}` : "";
    };
  const left = zaman.left && zaman.left.to > m + 60 ? zaman.left : null,
    ward = p.held === "cezaevi" || p.held === "tutuklu",
    home = p.held === "asker" ? p.service.until : ward ? p.sleepUntil : 0;
  return `${p.done.zaman || why ? "" : `<p class="new-day">Artık günlerini kurabilirsin. Karakterin düzenini kendi yaşar; sen istediğin an direksiyona geçersin. Önemli bir şey olunca zaman durur, sana sorar.</p>`}
    ${why ? `<p class="shut">${esc(why)}</p>` : ""}
    <div class="gecir">${home ? btn("gec:terhis", `${icon("hayat", 2)}<span><b>${ward ? (p.held === "tutuklu" ? "Duruşmaya geç" : "Tahliyeye geç") : "Terhise geç"}</b><small>${esc(day(home))}<br>${ward ? "günler geçer; bir şey olursa sana sorulur" : "ayda bir şey olur, sana sorulur"}</small></span>`, "primary") : ""}${left && !home && !why ? btn("gec:kalan", `${icon("ileri", 2)}<span><b>Kaldığın yerden</b><small>${esc(cap(day(left.to)))}, ${clockText(left.to)}'e kadar</small></span>`, "primary") : ""}
    ${(["yarin", "hafta", "ay", ...(home ? [] : ["yil"])] as How[]).map((k) => {
      const to = passTo(w, k),
        no = k === "yil" && !why ? yearWhy(w) : "",
        what = k === "yil" ? no || "ilk ayını yaşar, gerisini anlatırlar" : wait(to);
      return btn(`gec:${k}`, `${icon(k === "yarin" ? "uyu" : k === "hafta" ? "ileri" : "takvim", 2)}<span><b>${PASSES[k]} geç</b><small>${esc(k === "yil" ? dateText(to) : day(to))} ${clockText(to)}${what ? `<br>${esc(what)}` : ""}</small></span>`, k === "yarin" && !left && !home ? "primary" : "", why || no ? "disabled" : "");
    }).join("")}</div>
    ${home ? `<p class="note">${ward ? "Koğuşta günü sayım kurar." : "Kışlada günü sen kurmazsın."} Düzenin, dönünce kaldığın yerden sürer.</p>` : `<h3>Düzenin</h3>${strip(r, todOf(m), myHours(w), mySchool(w))}<p>${esc(cap(says(r, myHours(w), mySchool(w))))}</p>`}
    ${home ? "" : `<div class="menu">${btn("yaprak:duzen", "Düzenimi değiştir")}${btn("canli", r.on ? "Direksiyona geç" : "Karakterim yaşasın, izleyeyim", "", why && !r.on ? "disabled" : "")}</div>`}`;
}

// ---- leaf two: the routine ------------------------------------------------------------------------------------------------------
type Seg = [string, string][];
const seg = (key: string, on: string, list: Seg): string => `<div class="seg n${list.length}" role="group">${list.map(([id, label]) => btn(`${key}:${id}`, esc(label), "", `aria-pressed="${id === on}"`)).join("")}</div>`;
const hour = (key: string, label: string, v: number): string => `<div class="saat"><span>${label}</span>${btn(`${key}:-`, "−", "", `aria-label="${label} yarım saat erken"`)}<b>${clockText(v)}</b>${btn(`${key}:+`, "+", "", `aria-label="${label} yarım saat geç"`)}</div>`;
const daysRow = (key: string, days: number): string => `<div class="gunler" role="group" aria-label="Günler">${SHORT.map((d, i) => btn(`${key}:${i}`, d, days & (1 << i) ? "on" : "", `aria-pressed="${!!(days & (1 << i))}"`)).join("")}</div>`;
/** Whole days ready to put on. */
const SETS: Record<string, { label: string; r: Partial<Routine> }> = {
  caliskan: { label: "Çalışkan", r: { wake: hm(7), bed: hm(23), work: { k: "cikar", from: hm(8), to: hm(18), days: 0b0111111 }, food: "ucuz", sport: { k: "yok", days: 0b0010101 }, free: "ev" } },
  dengeli: { label: "Dengeli", r: { wake: hm(7), bed: hm(23), work: { k: "cikar", from: hm(9), to: hm(17), days: 0b0111111 }, food: "ucuz", sport: { k: "kosu", days: 0b0010101 }, free: "dost" } },
  sporcu: { label: "Sporcu", r: { wake: hm(6, 30), bed: hm(22, 30), work: { k: "kapi", from: hm(12), to: hm(18), days: 0b0011111 }, food: "ev", sport: { k: "idman", days: 0b0111111 }, free: "sahil" } },
  keyifli: { label: "Keyfine göre", r: { wake: hm(9), bed: hm(0, 30), work: { k: "balik", from: hm(10), to: hm(15), days: 0b0011111 }, food: "disari", sport: { k: "yok", days: 0b0010101 }, free: "kahve" } },
};
/** The post one has, if any: its hours are not the player's to move. */
const myPost = (w: World): Post | null => (w.player.career.job ? postOf(w.player.career.job.post) : null);
/** The hours that are not one's own: the post's, or those on the door of one's shop. */
const myHours = (w: World): Hours | null => {
  const q = w.player.shop;
  return myPost(w) ?? (q ? { from: q.open[0], to: q.open[1], days: q.days, name: shopName(q) } : null);
};
/** The school one goes to, if it has lessons to go to. */
const mySchool = (w: World): School | null => {
  const a = w.player.school.at,
    s = a && !a.frozen ? schoolOf(a.id) : null;
  return s?.days ? { ...s, from: s.from - okulDk(s), to: s.to + okulDk(s) } : null;
};
const QUIET: [string, string][] = [["selam", "Hatır soran mesajlar"], ["mesaj", "Dostların mesajları"], ["para", "Kira ve faturalar"], ["saglik", "Hastalık"], ["is", "İşteki anlar"], ["aile", "Aile ve ev halkı"], ["takvim", "Bayramlar, özel günler"]];
function routineLeaf(w: World): string {
  const r = w.player.routine,
    halter = w.player.house.items.some((i) => i.k === "halter"),
    post = myPost(w),
    set = myHours(w),
    late = set && set.to > set.from && r.wake > set.from - 45;
  return `${strip(r, null, set, mySchool(w))}
    <div class="seg n4 hazir" role="group" aria-label="Hazır düzenler">${Object.entries(SETS).map(([id, s]) => btn(`hazir:${id}`, s.label)).join("")}</div>
    <div class="saatler">${hour("kalk", "Kalkış", r.wake)}${hour("yat", "Yatış", r.bed)}</div>
    ${late ? `<p class="gec-kal" role="status">${post ? "Mesai" : "Dükkân"} ${atTime(clockText(set.from))} ${post ? "başlıyor" : "açılıyor"}. ${clockText(r.wake)} kalkışla geç kalırsın.</p>` : ""}
    <h3>İş</h3>${post ? `<p class="note post">${esc(rungOf(w.player.career).title)} · ${esc(post.name)}<br>${esc(mesaiSozu(post))}</p><h3>Mesai dışında</h3>` : set ? `<p class="note post">${esc(set.name)}<br>${esc(`${clockText(set.from)}–${clockText(set.to)}`)} · saatleri Dükkân sayfasından değişir</p><h3>Dükkân dışında</h3>` : ""}${seg("is", r.work.k, [...(set ? ([["isim", "İş alma"]] as Seg) : []), ["cikar", "Ne çıkarsa"], ["kapi", "İş Kapısı"], ["balik", "Balık"], ...(post ? [] : ([["yok", "Çalışma"]] as Seg))])}
    ${r.work.k === "yok" || r.work.k === "isim" ? "" : `<div class="saatler">${hour("isbas", "Başlangıç", r.work.from)}${hour("isbit", "Bitiş", r.work.to)}</div>${daysRow("isgun", r.work.days)}`}
    <h3>Yemek</h3>${seg("yemek", r.food, [["ev", "Evde pişir"], ["ucuz", "Ucuza doy"], ["disari", "Güzel ye"]])}
    <h3>Spor</h3>${seg("spor", r.sport.k, [["yok", "Yok"], ["kosu", "Koşu"], ["idman", "İdman"], ["salon", "Salon"], ["mac", "Halı saha"], ...(halter ? ([["halter", "Halter"]] as Seg) : [])])}
    ${r.sport.k === "yok" ? "" : daysRow("sporgun", r.sport.days)}
    <h3>Boş zaman</h3>${seg("bos", r.free, [["dost", "Dostlarla"], ["kahve", "Kahvede"], ["sahil", "Sahilde"], ["ev", "Evde"], ["heves", "Canı ne isterse"], ...(w.player.love.kids.length ? [["cocuk", "Çocukla"] as [string, string]] : [])])}
    <h3>Çaya çağırırlarsa</h3>${seg("davet", r.invite, [["sor", "Bana sor"], ["git", "Uyarsa gitsin"], ["yok", "Gitmesin"]])}
    <h3>Kendiliğinden</h3><div class="ayar">${btn("oder", "Kirayı, faturayı, ilacı halletsin", r.pays ? "on" : "", `aria-pressed="${r.pays}"`)}</div>
    <h3>Zaman şunlar için dursun</h3><div class="ayar">${QUIET.map(([id, label]) => btn(`sus:${id}`, label, r.quiet.includes(id) ? "" : "on", `aria-pressed="${!r.quiet.includes(id)}"`)).join("")}</div>
    <p class="note">Kavga, polis, mahkeme, baskın, borç, evin ve ailen için zaman her zaman durur.</p>
    <div class="menu">${btn("yaprak:gec", "Tamam", "primary")}</div>`;
}

// ---- leaf three: the agenda -----------------------------------------------------------------------------------------------------
/** What is coming, day by day. `ph`: laid out for the telephone, whose buttons carry another mark. */
export function agendaList(w: World, ph = false): string {
  const list = agenda(w),
    m = minuteOf(w),
    mark = ph ? "data-ph" : "data-t",
    b = (id: string, label: string, cls = ""): string => `<button type="button" ${mark}="${esc(ph ? `ajanda:${id}` : id)}" class="${cls}">${esc(label)}</button>`;
  let last = -1;
  const rows = list.map((e) => {
    const d = dayOf(e.m),
      head = d === last ? "" : `<h3>${esc(cap(whenWord(w, e.m).replace(/ \d\d:\d\d$/, "")))}${d - dayOf(m) >= 2 && d - dayOf(m) < 7 ? ` · ${dateText(e.m, false)}` : ""}</h3>`;
    last = d;
    const t = e.who ? w.player.phone.meets.find((q) => q.who === e.who) : undefined,
      asking = t && zaman.put === e.who;
    return `${head}<div class="ajan ${e.heavy ? "agir" : ""}"><time>${e.m <= m ? "şimdi" : clockText(e.m)}</time>${icon(e.pic, 1.5)}<span><b>${esc(cap(e.title))}</b><small>${esc(e.note)}</small></span>
      ${t ? `<div class="ajan-is">${asking ? `<p>Ne zamana?</p>${laterTimes(w, t).map((at) => b(`ertele:${e.who}:${at}`, cap(whenWord(w, at)))).join("")}${b("vazgec", "Vazgeç")}` : `${b(`git:${t.x}:${t.y}`, "Yola çık")}${b(`hangi:${e.who}`, "Ertele")}${b(`iptal:${e.who}`, "Gelemem de")}`}</div>` : ""}</div>`;
  });
  return `<p class="soz">Mahallede adın: <b>${esc(wordWord(w.player))}</b></p>${rows.join("") || `<p class="note">Önünde bir şey yok. Birine “çaya gel” de ya da bir vardiya al; buraya yazılır.</p>`}`;
}

export function timePage(w: World): string {
  const t = zaman.tab;
  return `<div class="sheet card zaman"><h2>Zaman</h2>${tabs(t)}${zaman.said ? `<p class="said" role="status">${esc(zaman.said)}</p>` : ""}${t === "gec" ? passLeaf(w) : t === "duzen" ? routineLeaf(w) : agendaList(w)}</div>`;
}

/** What a press asks of the game beyond this page. */
export type TimeAsk = { pass?: { how: How; to: number }; live?: boolean; walk?: [number, number] } | null;
const half = (v: number, by: string): number => (v + (by === "+" ? 30 : -30) + DAY) % DAY;
export function timePress(w: World, code: string): TimeAsk {
  const [verb, a = ""] = code.split(":"),
    r = w.player.routine;
  zaman.said = "";
  if (verb !== "hangi") zaman.put = "";
  if (verb === "yaprak") zaman.tab = a as typeof zaman.tab;
  else if (verb === "gec") {
    if (a === "terhis") return { pass: { how: "ay", to: (w.player.held === "asker" ? w.player.service.until : w.player.sleepUntil) + 1 } };
    const how = a === "kalan" ? zaman.left!.how : (a as How);
    return { pass: { how, to: a === "kalan" ? zaman.left!.to : passTo(w, how) } };
  } else if (verb === "canli") return { live: !r.on };
  else if (verb === "hazir") {
    const s = SETS[a];
    if (!s) return null;
    const post = myPost(w),
      own = post ? null : myHours(w);
    setAlarm(w, post ? hoursFor(post, { wake: s.r.wake!, bed: s.r.bed! }).wake : own ? Math.min(s.r.wake!, own.from - 60) : s.r.wake!);
    Object.assign(r, structuredClone({ ...s.r, wake: r.wake }), post ? { work: r.work, bed: hoursFor(post, { wake: s.r.wake!, bed: s.r.bed! }).bed } : own ? { work: r.work } : {});
    zaman.said = `Düzenin: ${s.label.toLocaleLowerCase("tr")}.`;
  } else if (verb === "kalk") setAlarm(w, a === "+" ? Math.min(WAKES[1], r.wake + 30) : Math.max(WAKES[0], r.wake - 30));
  else if (verb === "yat") {
    // to bed somewhere between nine in the evening and three in the morning
    const v = half(r.bed, a);
    if (v >= hm(21) || v <= hm(3)) r.bed = v;
  } else if (verb === "is") {
    const post = myHours(w);
    r.work.k = a as Routine["work"]["k"];
    if (post) {
      // beside a post, other work has the hours that the post leaves: after it, or before one that begins late
      const after = post.to > post.from,
        [from, to] = a === "isim" ? [post.from, post.to] : after ? [post.to + 30, Math.min(hm(21), post.to + 270)] : [hm(10), post.from - 60];
      Object.assign(r.work, { from, to, days: a === "isim" ? post.days : 0b0111111 });
    }
  }
  else if (verb === "isbas") r.work.from = Math.max(hm(6), Math.min(r.work.to - 60, r.work.from + (a === "+" ? 30 : -30)));
  else if (verb === "isbit") r.work.to = Math.max(r.work.from + 60, Math.min(hm(22), r.work.to + (a === "+" ? 30 : -30)));
  else if (verb === "isgun") r.work.days ^= 1 << Number(a);
  else if (verb === "yemek") r.food = a as Routine["food"];
  else if (verb === "spor") r.sport.k = a as Routine["sport"]["k"];
  else if (verb === "sporgun") r.sport.days ^= 1 << Number(a);
  else if (verb === "bos") r.free = a as Routine["free"];
  else if (verb === "davet") r.invite = a as Routine["invite"];
  else if (verb === "oder") r.pays = !r.pays;
  else if (verb === "sus") hush(r, a);
  else return agendaPress(w, code);
  if (r.on) r.at = null; // whoever is living by it thinks again
  return null;
}
const hush = (r: Routine, k: string): void => void (r.quiet = r.quiet.includes(k) ? r.quiet.filter((q) => q !== k) : [...r.quiet, k]);
/** The agenda's own buttons, on the page and on the telephone alike. */
export function agendaPress(w: World, code: string): TimeAsk {
  const [verb, a = "", b = ""] = code.split(":");
  if (verb === "git") return { walk: [Number(a), Number(b)] };
  if (verb === "hangi") zaman.put = a;
  else if (verb === "vazgec") zaman.put = "";
  else if (verb === "ertele") {
    zaman.put = "";
    zaman.said = putOff(w, a, Number(b));
  } else if (verb === "iptal") zaman.said = callOff(w, a);
  return null;
}

// ---- while it goes by --------------------------------------------------------------------------------------------------------------
const PIC: Record<StopKind, string> = { mulk: "anahtar", son: "kapat", can: "nabiz", kavga: "cal", polis: "polis", hastane: "saglik", baskin: "tayfa", mahkeme: "polis", ev: "hayat", isten: "is", okul: "defter", asker: "haber", hal: "enerji", borc: "para", kira: "para", aile: "aile", hastalik: "saglik", fatura: "para", dukkan: "is", davet: "cay", mesaj: "mesaj", is: "is" };
const HEAD: Record<StopKind, string> = { mulk: "Ev ve mülk", son: "Buraya kadar", can: "Dikkat", kavga: "Kavga", polis: "Polis", hastane: "Hastane", baskin: "Baskın", mahkeme: "Mahkeme", ev: "Evin", isten: "İşin", okul: "Okul", asker: "Askerlik", hal: "Hâlin", borc: "Borç", kira: "Kira", aile: "Ailen", hastalik: "Hastalık", fatura: "Fatura", dukkan: "Dükkânın", davet: "Davet", mesaj: "Mesaj", is: "İş" };
/** The label of the button that leads to where it can be seen to. */
const goLabel = (w: World, go: Go): string =>
  go.app === "tayfa" ? "Tayfa'yı aç" : go.app === "banka" ? "Bankam'ı aç" : go.app === "is" ? "İşim'i aç" : go.app === "okul" ? "Okul'u aç" : go.app === "dukkan" ? "Dükkân'ı aç" : go.app === "mulk" ? "Mülk'ü aç" : go.app === "aile" ? "Aile'yi aç" : go.npc ? `${sender(w, go.npc)}: yanına git` : go.app ? "Mesajı aç" : go.tab ? "Hayat sayfasını aç" : go.svc ? `${{ avukat: "Avukata", karakol: "Karakola", emlak: "Emlakçıya", eczane: "Eczaneye", nikah: "Nikâh dairesine" }[go.svc] ?? "Oraya"} git` : "Oraya git";
/** What can be told not to stop the clock for next time. */
const calm = (r: Routine, k: StopKind): [string, string] | null =>
  k === "davet" && r.invite === "sor" ? ["bak:davet", "Davetlere karakterim baksın"] : (k === "kira" || k === "fatura") && !r.quiet.includes("para") ? ["bak:para", "Kira ve fatura için durma"] : k === "hastalik" && !r.quiet.includes("saglik") ? ["bak:saglik", "Hastalık için durma"] : k === "mesaj" && !r.quiet.includes("mesaj") ? ["bak:mesaj", "Dost mesajları için durma"] : k === "is" && !r.quiet.includes("is") ? ["bak:is", "İşteki anlara karakterim baksın"] : k === "aile" && !r.quiet.includes("aile") ? ["bak:aile", "Aileye karakterim cevap versin"] : null;

export function passPage(w: World, run: Run): string {
  const m = minuteOf(w),
    r = w.player.routine;
  if (run.end) {
    const story = tell(w, run.pass),
      more = run.pass.to > m + 60,
      blocked = !more && run.how === "yil" ? yearWhy(w) : "";
    return `<div class="sheet card gecis bitti"><p class="eyebrow">${esc(dateText(m))} · ${esc(DAY_NAMES[dowOf(m)])} ${clockText(m)}</p><h2>${esc(cap(span(run.pass.from, m)))} sonra</h2>
      ${story.map((s) => `<p>${esc(s)}</p>`).join("")}
      ${blocked ? `<p class="shut">${esc(blocked)}</p>` : ""}
      <div class="menu">${btn("devral", "Buradan ben sürdüreyim", "primary")}${more ? btn("surdur", "Geçmeye devam") : btn("tekrar", `${{ yarin: "Bir gün", hafta: "Bir hafta", ay: "Bir ay", yil: "Bir yıl" }[run.how]} daha`, "", blocked ? "disabled" : "")}${btn("canli", "Karakterim yaşasın")}</div></div>`;
  }
  if (run.stops) {
    const [s, ...rest] = run.stops,
      q = s.msg === undefined ? undefined : w.player.phone.msgs.find((x) => x.id === s.msg),
      asks = q && open(w, q) ? q.opts!.filter((o) => o.id !== "bye") : [],
      quiet = s.ask && !["an", "dukkan", "kiraci", "kapi", "aile"].includes(w.player.career.at?.k ?? "") ? null : calm(r, s.k),
      due = s.ask ? momentView(w) : null;
    return `<div class="sheet card gecis dur"><p class="eyebrow">Zaman durdu · ${esc(cap(day(m)))} ${clockText(m)}</p>
      <div class="olay">${icon(PIC[s.k], 2)}<div><h2>${due ? esc(due.title) : s.ask && run.ad ? esc(run.ad) : HEAD[s.k]}</h2>${s.ask && !due ? "" : `<p>${esc(due ? due.text : s.text)}</p>`}</div></div>
      ${q && !s.text.includes("“") && q.text.length > 12 ? `<q>${esc(q.text)}</q>` : ""}
      ${rest.slice(0, 3).map((x) => `<p class="ayrica">${icon(PIC[x.k], 1)} ${esc(x.text)}</p>`).join("")}
      ${asks.length && q!.kind === "davet" && clash(w, q!.n!, q!.from) ? `<p class="ayrica">${icon("takvim", 1)} ${esc(clash(w, q!.n!, q!.from))}</p>` : ""}
      ${run.said ? `<p class="said" role="status">${esc(run.said)}</p>` : ""}
      ${asks.length ? `<div class="menu cevap">${asks.map((o) => btn(`cevap:${q!.id}:${o.id}`, esc(replyLabel(w, q!, o)))).join("")}</div>` : ""}
      ${due ? `<div class="menu cevap">${due.ways.map((o) => btn(`is:${o.id}`, `${esc(o.label)}${o.check ? `<em class="odds">${esc(oddsOf(o).replace(/^.*🎲 /u, ""))}</em>` : ""}`)).join("")}</div>` : ""}
      <div class="menu">${btn("surdur", "Geçmeye devam", "primary")}${s.go ? btn("yerine", esc(goLabel(w, s.go))) : ""}${btn("devral", "Burada kalayım")}${quiet ? btn(quiet[0], quiet[1], "ince") : ""}</div></div>`;
  }
  return `<div class="sheet card gecis akar"><p class="eyebrow">${esc(PASSES[run.how])} geçiyor</p><div class="ufuk"><i id="gc-sky"></i><i id="gc-sun"></i></div>
    <b id="gc-clock">${clockText(m)}</b><p id="gc-date">${esc(cap(day(m)))}</p><p id="gc-do" aria-hidden="true">${esc(doing(w))}</p>
    <div class="yol" role="progressbar" aria-label="Geçen süre" aria-valuemin="0" aria-valuemax="100"><i id="gc-bar"></i></div>
    <div class="menu">${btn("dur", "Dur", "primary")}</div></div>`;
}
/** What a month looks like from a year away. */
const MONTHLY = [
  "Ocak. Soba, soğan, sessizlik.", "Şubat. Kısa olmasına rağmen.", "Mart. Kapıdan baktırdı.", "Nisan. Erguvanlar; bir hafta, sonra bir yıl konuşulur.",
  "Mayıs. Pencereler açıldı, komşular duyuldu.", "Haziran. Karneler, kirazlar.", "Temmuz. Balkonlar odalardan kalabalık.", "Ağustos. Mahallenin yarısı memlekette, yarısı iskelede.",
  "Eylül. Palamut geldi, okul da.", "Ekim. Kömürcünün kamyonu, ilk hırka.", "Kasım. Lodos üç gün kaldı, izin istemedi.", "Aralık. Mandalina kabuğu, sobanın üstü.",
];
/** The moving parts, without drawing the page again. */
export function passStep(w: World, run: Run): void {
  const el = (id: string): HTMLElement | null => document.getElementById(id),
    m = minuteOf(w),
    tod = todOf(m),
    k = passed(w, run.pass),
    put = (id: string, t: string): void => {
      const e = el(id);
      if (e && e.textContent !== t) e.textContent = t;
    };
  if (!el("gc-clock")) return;
  put("gc-clock", clockText(m));
  put("gc-date", cap(day(m)));
  put("gc-do", run.pass.paper?.on ? MONTHLY[dateOf(m).mo - 1] : doing(w));
  el("gc-bar")!.style.transform = `scaleX(${k.toFixed(3)})`;
  el("gc-bar")!.parentElement!.setAttribute("aria-valuenow", String(Math.round(k * 100)));
  // the sun by day, the moon by night, from one side of the strip to the other
  const night = tod < hm(6, 30) || tod >= hm(19, 30),
    along = night ? ((tod - hm(19, 30) + DAY) % DAY) / (11 * 60) : (tod - hm(6, 30)) / (13 * 60);
  el("gc-sky")!.style.opacity = night ? "0" : String(Math.min(1, Math.min(along, 1 - along) * 8).toFixed(2));
  const sun = el("gc-sun")!;
  sun.className = night ? "ay" : "";
  sun.style.transform = `translate(${(along * 100).toFixed(1)}cqw, ${Math.round((along - 0.5) ** 2 * 90)}px)`;
}

export type RunAsk = "sur" | "son" | "devral" | "canli" | { to: number } | { go: Go } | null;
/** A button on the page of a pass. */
export function runPress(w: World, run: Run, code: string): RunAsk {
  const [verb, a = "", b = ""] = code.split(":"),
    r = w.player.routine;
  if (verb === "dur") return "son";
  if (verb === "surdur") return "sur";
  if (verb === "devral" || verb === "canli") return verb;
  if (verb === "tekrar") return run.how === "yil" && yearWhy(w) ? null : { to: passTo(w, run.how, true) };
  if (verb === "yerine") return run.stops?.[0].go ? { go: run.stops[0].go } : null;
  if (verb === "is") {
    run.ad = momentView(w)?.title ?? run.ad;
    run.said = momentAct(w, a);
  }
  if (verb === "cevap") run.said = answer(w, Number(a), b) || "Yazdın.";
  if (verb === "bak") {
    if (a === "davet") {
      r.invite = "git";
      run.said = "Bundan sonra uyan davetlere kendi gider, uymayanı kibarca geri çevirir.";
    } else {
      if (!r.quiet.includes(a)) hush(r, a);
      run.said = "Bunun için bir daha durmaz. Zaman sayfasındaki Düzenim'den değiştirirsin.";
    }
  }
  return null;
}
/** Where a stop leads, as a spot on the ground. */
export function spotOf(w: World, go: Go): [number, number] | null {
  if (go.at) return go.at;
  if (go.svc) {
    // some counters are upstairs in the arcade: one goes to its door
    const s = SERVICES.find((q) => q.id === go.svc) ?? SERVICES.find((q) => q.id === "pasaj");
    return s ? [s.x, s.y] : null;
  }
  const n = go.npc ? w.npcs.find((q) => q.id === go.npc) : undefined;
  return n && !n.hidden ? [n.x, n.y] : null;
}
