// The closed house (world/areas/kulup.ts): behind the seventh machine of a laundry. Three nights at its door, one question, and one is let in. Inside there
// is no clock: one listens, takes the microphone for three callers a night, finds out who it is that rings on the third line and says nothing, and
// carries what lies on the shelf back to whoever has lost it. Everything is drawn from the life's second dice; nothing here earns money.
import type { Kayip, Npc, World } from "../../core/types.ts";
import { DAY, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, rint2 } from "../../core/rng.ts";
import { count, tl } from "../../core/money.ts";
import { SPOTS, VENUES, buildingById, venueAt } from "../../world/district.ts";
import { semtOf } from "../../world/areas/index.ts";
import type { Arayan, Kulup, Sahne, Yol } from "../../world/areas/kulup.ts";
import { burasi, kulupAcik } from "../yer.ts";
import { tamamla } from "../gecis.ts";
import { hold } from "../body/vice.ts";
import { fromPurse } from "../money/estate.ts";
import type { Group, View as Sheet } from "../money/finance.ts";
import { chanceOf } from "../people/story.ts";
import { release, till } from "../people/npc.ts";
import { text } from "../phone.ts";
import { train } from "../rpg.ts";
import { bump, unwind } from "../stats.ts";
import type { View, WayOut } from "../work/career.ts";

export const KAYIP = new Set(["kopuk", "kayip"]);
const clamp = (v: number, lo = 0, hi = 100): number => Math.max(lo, Math.min(hi, v));
/** A night has one number from the evening until four in the morning. */
const gece = (m: number): number => dayOf(m - hm(4));
const evi = (w: World): Kulup | undefined => semtOf(burasi(w))?.kulup;
export const kayipOf = (w: World): Kayip => (w.player.kayip ??= { duydu: 0, son: -1, ne: 0, geldi: 0, iceri: -1, yayin: 0, yayinGece: -1, dinleyen: 40, arayan: {}, soz: 0, sessiz: 0, y: 0, raf: [], rutbe: 0 });
const icinde = (w: World, k: Kulup): boolean => venueAt(w.player.x, w.player.y)?.id === k.ev;
const sunan = (w: World, k: Kulup): Npc[] => k.sunan.map((id) => w.npcs.find((n) => n.id === id)).filter((n): n is Npc => !!n);
/** How far one has come: before the door, let in, known there, at the microphone, and the one that nobody finds. */
export function rutbeOf(k: Kulup, q: Kayip): number {
  return !q.uye ? 0 : q.bitti && q.bitti !== "ifsa" && q.raf.length >= k.raf.length ? 4 : q.yayin >= 5 ? 3 : q.geldi >= 5 ? 2 : 1;
}
function piece(k: Kulup, q: Kayip): string {
  const s = k.yayin[q.soz % k.yayin.length];
  q.soz++;
  return s;
}

// ---- before the door -------------------------------------------------------------------------------------------------------------------------
const YIKA = 9;
function onView(w: World, k: Kulup): Sheet {
  const p = w.player,
    m = minuteOf(w),
    tod = todOf(m),
    q = p.kayip,
    gunduz = tod >= hm(9) && tod < hm(21),
    yayinda = kulupAcik(k, tod),
    groups: Group[] = [];
  if (gunduz) groups.push(
    { title: "Yıkama", actions: [{ id: "yika", label: `${k.on.yika} · ${tl(YIKA)} · kırk dakika`, off: p.closet.kir < 12 ? "üstün temiz" : undefined }] },
    { title: "Teneke kutu", note: "Üstünde TEK yazıyor.", actions: [{ id: "kutu", label: "Kutuya bak" }, { id: "yedi", label: "Yedinci makineyi sor" }] },
  );
  else if (yayinda && q?.uye) groups.push({ title: "Yedi numara", note: "Kapak içeri açılıyor. Eğil.", actions: [{ id: "gir", label: "İçeri gir" }] });
  else if (yayinda) {
    const bugun = q?.son === gece(m);
    groups.push({
      title: "Yedi numara", note: (q?.duydu ?? 0) >= 3 ? k.ipucu[2] : q?.duydu ? `Cama kulağını dayadığın gece: ${q.duydu}. Her gece biraz daha duyuluyor.` : "Cam ılık. İçeriden ses geliyor.",
      actions: (q?.duydu ?? 0) >= 3 ? [{ id: "kapak", label: "Kapağı aç", off: bugun ? "bu gece olmaz" : undefined }] : [{ id: "dinle", label: "Kulağını daya", off: bugun ? "bu gecelik bu kadar" : undefined }],
    });
  }
  return { title: k.on.ad, sub: gunduz ? k.on.gunduz : yayinda ? k.on.gece : "Kepenk inik. Camda bir kâğıt: \"Açığız\". Değiller.", lines: [], groups };
}
function onAct(w: World, k: Kulup, id: string): string {
  const p = w.player,
    m = minuteOf(w),
    tod = todOf(m);
  if (id === "yika" || id === "kutu" || id === "yedi") {
    if (tod < hm(9) || tod >= hm(21)) return "Kapalı.";
    if (id === "kutu") {
      if (p.done["kulup:kutu"] !== dayOf(m)) bump(p, "moral", 1);
      p.done["kulup:kutu"] = dayOf(m);
      return k.on.kutu[Math.floor(hash(w.seed, dayOf(m), 5301) * k.on.kutu.length)];
    }
    if (id === "yedi") return k.on.yedi[(p.done["kulup:yedi"] = (p.done["kulup:yedi"] ?? 0) + 1) % 2 ? 0 : 1];
    if (p.closet.kir < 12) return "Üstün temiz. Makine de bunu söyledi.";
    if (!fromPurse(w, YIKA, "çamaşır")) return `Yıkama ${tl(YIKA)}.`;
    p.closet.kir = 0;
    hold(w, "semt", 40);
    return k.on.yikandi;
  }
  if (!kulupAcik(k, tod)) return "Makine sessiz.";
  const q = kayipOf(w);
  if (id === "gir") {
    if (!q.uye) return "Kapak kıpırdamadı.";
    const [x, y] = buildingById(k.ev).door!.in;
    Object.assign(p, { x: x + 0.5, y: y + 0.4, fx: 0, fy: -1, mx: 0, my: 0 });
    return "Eğildin, geçtin. Saatin durdu. Daha doğrusu, bakmayı bıraktın.";
  }
  if (q.son === gece(m)) return "Bu gecelik bu kadar.";
  if (id === "dinle" && q.duydu < 3) {
    q.son = gece(m);
    const t = piece(k, q);
    q.duydu++;
    bump(p, "moral", 3);
    hold(w, "semt", 25);
    return `${t} ${k.ipucu[q.duydu - 1]}`;
  }
  if (id === "kapak" && q.duydu >= 3 && !q.uye) {
    q.son = gece(m);
    p.career.at = { k: "kulup", id: "kapi", m };
    return "Kapağı tuttun. Çektin; gelmedi. İttin.";
  }
  return "";
}

// ---- inside -----------------------------------------------------------------------------------------------------------------------------------
function icView(w: World, k: Kulup): Sheet {
  const p = w.player,
    m = minuteOf(w),
    q = kayipOf(w),
    n = gece(m),
    r = rutbeOf(k, q),
    el = k.raf.find((x) => x.id === q.el),
    kalan = k.raf.filter((x) => !q.raf.includes(x.id) && x.id !== q.el);
  return {
    title: k.ad, sub: q.bitti ? k.sonlar[q.bitti] : "Yayındayız. Kırmızı lamba yanıyor, çay da.",
    lines: [["Sen", `${k.rutbe[r]}${r > 1 ? ` · ${k.no} numara` : ""}`], ["Dinleyen", count(q.dinleyen)], ["Raf", `${q.raf.length}/${k.raf.length} sahibinde`]],
    groups: [
      { title: "Yayın", note: q.yayin ? `${count(q.yayin)} gece mikrofondaydın.` : "Üç arayan bağlarlar. Ne diyeceğini kimse söylemez.", actions: [
        { id: "mikrofon", label: "Mikrofona otur · üç arayan", off: q.yayinGece === n ? "bu gece konuştun" : p.energy < 14 ? "sesin çıkmıyor, yorgunsun" : undefined },
        { id: "dinle", label: "Kenarda otur, dinle", off: q.dinledi === n ? "bu gece dinledin" : undefined },
      ] },
      { title: "Pikap", actions: k.plak.map(([ad], i) => ({ id: `plak:${i}`, label: ad, off: q.plak === n * 10 + i ? "çalıyor" : undefined })) },
      { title: "Kayıp rafı", note: el ? `Elinde ${el.ad}. Etiketi: "${el.not}" Kadıköy'de sahibini bul; konuşurken sor.` : kalan.length ? "Birini al, sahibini bul. Vecdi Abi form istemiyor; bakışı yetiyor." : k.bitti,
        lines: el ? [] : kalan.slice(0, 4).map((x): [string, string] => [x.ad, x.not]),
        actions: el ? [{ id: "birak", label: "Rafa geri koy" }] : kalan.slice(0, 4).map((x) => ({ id: `al:${x.id}`, label: `Al: ${x.ad}` })) },
      { title: "Duvarda", lines: k.kural.map((t): [string, string] => [t, ""]), actions: [] },
    ],
  };
}
function icAct(w: World, k: Kulup, id: string): string {
  const p = w.player,
    m = minuteOf(w),
    q = kayipOf(w),
    n = gece(m),
    [verb, arg] = id.split(":");
  if (!q.uye || !icinde(w, k)) return "";
  if (!kulupAcik(k, todOf(m))) return "Yayın bitti. Kırmızı lamba söndü, çay bitti.";
  if (verb === "mikrofon") {
    if (q.yayinGece === n || p.energy < 14) return "Bu gece olmaz.";
    q.yayinGece = n;
    ara(w, k, 0, 0);
    return "Kulaklığı taktın. Lamba kırmızı.";
  }
  if (verb === "dinle") {
    if (q.dinledi === n) return "Bu gece dinledin.";
    q.dinledi = n;
    bump(p, "moral", 4);
    unwind(p, dayOf(m));
    hold(w, "semt", 25);
    return piece(k, q);
  }
  if (verb === "plak") {
    const l = k.plak[Number(arg)];
    if (!l) return "";
    if (Math.floor((q.plak ?? -10) / 10) !== n) bump(p, "moral", 2);
    q.plak = n * 10 + Number(arg);
    return l[1];
  }
  if (verb === "al") {
    const x = k.raf.find((e) => e.id === arg);
    if (!x || q.el || q.raf.includes(arg)) return "";
    q.el = arg;
    return `Aldın: ${x.ad}. Etikette şöyle yazıyor: "${x.not}"`;
  }
  if (verb === "birak") {
    delete q.el;
    return "Rafa koydun. Yerini bildi.";
  }
  return "";
}

// ---- on the air ------------------------------------------------------------------------------------------------------------------------------
/** The next caller: one that has not rung yet, as long as there are any; after that whoever rang longest ago. */
function ara(w: World, k: Kulup, step: number, score: number): void {
  const q = kayipOf(w),
    yeni = k.arayan.filter((a) => q.arayan[a.id] === undefined),
    l = yeni.length ? yeni : [...k.arayan].sort((a, b) => Math.abs(q.arayan[a.id]) - Math.abs(q.arayan[b.id])).slice(0, 5),
    a = l[rint2(w, 0, l.length - 1)];
  w.player.career.at = { k: "kulup", id: "arayan", what: a.id, m: minuteOf(w), step, score };
}
function sahne(w: World, k: Kulup): { s: Sahne; baslik: string; who: View["who"] } {
  const at = w.player.career.at!,
    [a, b] = sunan(w, k),
    yuz = (n?: Npc): View["who"] => (n ? { name: n.title, look: n.look } : { name: k.ad, look: k.arayan[0].look });
  if (at.id === "kapi") return { s: k.kapi, baslik: k.on.ad, who: yuz(w.npcs.find((n) => n.home === k.ev)) };
  if (at.id === "sessiz") return { s: k.sessiz[Number(at.what)], baslik: "Üçüncü hat", who: yuz(b ?? a) };
  if (at.id === "son") return { s: k.son, baslik: "Kapak açıldı", who: yuz(w.npcs.find((n) => n.id === HURIYE)) };
  const c = k.arayan.find((x) => x.id === at.what)!;
  return { s: c, baslik: `Yayında · ${(at.step ?? 0) + 1}. arayan`, who: { name: c.kim, look: c.look } };
}
const HURIYE = "kad.huriye";
export function kulupView(w: World): View | null {
  const k = evi(w);
  if (!k) return null;
  const { s, baslik, who } = sahne(w, k),
    p = w.player;
  return { k: "kulup", title: baslik, who, text: s.text, ways: s.ways.map(([label, check], i): WayOut => ({ id: String(i), label, ...(check ? { check, chance: chanceOf(p, { attr: check[0], diff: check[1] }) } : {}) })) };
}
function etki(w: World, k: Kulup, fx: string): number {
  const p = w.player,
    q = kayipOf(w);
  let yeni = 0;
  for (const t of fx.split(" ")) {
    const v = Number(t.slice(1));
    if (!v) continue;
    if (t[0] === "d") yeni += v;
    else if (t[0] === "m") bump(p, "moral", v * 0.6);
    else if (t[0] === "i") bump(p, "itibar", v);
    else if (t[0] === "e") p.energy = clamp(p.energy + v, 4);
    else if (t[0] === "y") q.y += v;
    else if (t[0] === "x") bitir(w, "ifsa");
    else if (t[0] === "r") for (const n of sunan(w, k)) n.rel.player = clamp((n.rel.player ?? 0) + v, -100);
  }
  q.dinleyen += yeni;
  return yeni;
}
function bitir(w: World, how: string): void {
  const q = kayipOf(w),
    n = w.npcs.find((x) => x.id === HURIYE);
  q.bitti = how;
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + (how === "ifsa" ? -30 : 22), -100);
}
export function kulupAct(w: World, id: string, ok: boolean): string {
  const k = evi(w)!,
    p = w.player,
    q = kayipOf(w),
    at = p.career.at!,
    m = minuteOf(w),
    { s } = sahne(w, k),
    [, , said, fx, saidNot, fxNot]: Yol = s.ways[Number(id)] ?? s.ways[0],
    words = ok ? said : (saidNot ?? said);
  p.career.at = null;
  const yeni = etki(w, k, ok ? fx : (fxNot ?? fx));
  if (at.id === "kapi") {
    if (!ok) return words;
    Object.assign(q, { uye: m, ne: Number(id) });
    const [x, y] = buildingById(k.ev).door!.in;
    Object.assign(p, { x: x + 0.5, y: y + 0.4, fx: 0, fy: -1 });
    w.feed.push({ m, text: `${p.name} Şifa Sokak'ta bir çamaşırhaneye girmiş, çıkmamış.` });
    return `${words} ${k.ad}. Üye numaran ${k.no}.`;
  }
  p.energy = clamp(p.energy - 4, 4);
  if (at.id === "arayan") {
    q.arayan[at.what!] = ok ? m : -m;
    train(w, "karizma", ok ? 4 : 2);
    const step = (at.step ?? 0) + 1,
      score = (at.score ?? 0) + yeni;
    if (step < 3) {
      ara(w, k, step, score);
      return words;
    }
    q.yayin++;
    bump(p, "sosyallik", 3);
    // the third line rings after the last caller; when it has rung three times, somebody comes
    if (!q.bitti && q.yayin >= 2) p.career.at = q.sessiz < k.sessiz.length ? { k: "kulup", id: "sessiz", what: String(q.sessiz), m } : { k: "kulup", id: "son", m };
    return `${words} Bu gece ${count(score)} kişi daha uyanık kaldı; ${count(q.dinleyen)} oldunuz.`;
  }
  if (at.id === "sessiz") {
    q.sessiz++;
    return words;
  }
  bitir(w, id === "0" ? "yayin" : "koltuk");
  otur(w, k, HURIYE, YANI, m);
  return words;
}

// ---- the shelf, carried out into the street ------------------------------------------------------------------------------------------------------
export function kayipOption(w: World, n: Npc): { id: string; label: string }[] {
  const q = w.player.kayip,
    x = q?.el && evi(w)?.raf.find((e) => e.id === q.el);
  return x && n.area ? [{ id: "kayip", label: `Bu senin mi? (${x.ad})` }] : [];
}
export function kayipSor(w: World, n: Npc): string {
  const k = evi(w),
    q = w.player.kayip,
    x = q?.el ? k?.raf.find((e) => e.id === q.el) : undefined;
  if (!k || !q || !x) return "Elin boş.";
  if (x.kimin !== n.id) return k.degil[Math.floor(hash(w.seed, minuteOf(w), 5311) * k.degil.length)];
  delete q.el;
  q.raf.push(x.id);
  n.rel.player = clamp((n.rel.player ?? 0) + 9, -100);
  bump(w.player, "moral", 5);
  bump(w.player, "itibar", 1);
  if (q.raf.length === k.raf.length) text(w, "kulup", k.bitti);
  return x.oldu;
}

// ---- the clock -------------------------------------------------------------------------------------------------------------------------------
/** The armchairs of whoever comes to listen, and the one beside the microphone. */
const KOLTUK = ["kad.k0", "kad.k1", "kad.k2"],
  YANI = "kad.mik1";
/** Three of them come every night, not always the same three; and one, from a certain night on, to the chair beside the microphone. */
function toplan(w: World, k: Kulup, n: number, m: number): void {
  const p = w.player,
    son = p.kayip?.bitti;
  if (p.done["kulup:gece"] === n) return;
  p.done["kulup:gece"] = n;
  const sira = (id: string): number => hash(w.seed, n, hashStr(id)),
    gelen: [string, string][] = [...k.gelen].sort((x, y) => sira(x) - sira(y)).slice(0, KOLTUK.length).map((id, i) => [id, KOLTUK[i]]);
  if (son === "koltuk" || (son === "yayin" && dowOf(n * DAY) === 3)) gelen.push([HURIYE, YANI]);
  // (and the two of them do not come late to their own broadcast, wherever the evening has found them)
  for (const id of k.sunan) {
    const o = w.npcs.find((x) => x.id === id);
    if (o?.job?.spot && o.act.spot !== o.job.spot) otur(w, k, id, o.job.spot, m, "work");
  }
  for (const [id, yer] of gelen) otur(w, k, id, yer, m);
}
function otur(w: World, k: Kulup, id: string, yer: string, m: number, was = "nobet"): void {
  const o = w.npcs.find((x) => x.id === id),
    s = SPOTS[yer];
  // (a chair somebody is on the way to is kept for them; they are not kept from it by that)
  if (!o || !s || (w.spots[yer] && w.spots[yer] !== id) || o.hidden === "away" || (o.flu ?? 0) > m || (o.hurt ?? 0) > m || w.convo?.npc === id) return;
  release(w, o);
  w.spots[yer] = id;
  Object.assign(o, { hidden: null, x: s.x, y: s.y, fx: s.fx, fy: s.fy, path: [], pi: 0, goal: null, tram: null, act: till(was, m + ((k.to - todOf(m) + DAY) % DAY) - (was === "work" ? 0 : rint2(w, 3, 14)), yer) });
}
export function kayipMinute(w: World, m: number): void {
  const p = w.player,
    q = p.kayip,
    k = evi(w);
  // what became of whoever rang: some days later, by telephone
  if (q?.uye && todOf(m) === hm(13, 10) && k) {
    const a = k.arayan.find((x): x is Arayan => !!x.sonra && q.arayan[x.id] !== undefined && !p.done[`kulup:${x.id}`] && m - Math.abs(q.arayan[x.id]) > 3 * DAY);
    if (a) {
      p.done[`kulup:${a.id}`] = 1;
      text(w, "kulup", a.sonra![q.arayan[a.id] > 0 ? 0 : 1]);
      if (q.arayan[a.id] > 0) bump(p, "moral", 2);
    }
  }
  if (!k) return;
  const tod = todOf(m),
    n = gece(m),
    acik = kulupAcik(k, tod),
    b = VENUES.find((v) => v.id === k.ev);
  if (!b) return;
  if (k.sunan.some((id) => !w.npcs.some((x) => x.id === id))) tamamla(w, m); // (a life that was here before the two of them were)
  const evde = icinde(w, k);
  if (acik && !evde && !q?.uye && p.done["kulup:duy"] !== n && !p.held && !p.sleepUntil && Math.hypot(p.x - (b.door!.out[0] + 0.5), p.y - (b.door!.out[1] + 0.5)) < 6) {
    p.done["kulup:duy"] = n;
    w.toast = { text: k.duyuldu, tick: w.tick };
  }
  if (tod === (k.from + 12) % DAY || (evde && acik)) toplan(w, k, n, m);
  if (evde && !acik && !p.held && !p.career.at) {
    // the lamp goes out, and everybody goes the way they came
    const [x, y] = b.door!.out;
    Object.assign(p, { x: x + 0.5, y: y + 0.5, seat: null });
    w.toast = { text: "Kırmızı lamba söndü. Vecdi Abi kapağı tuttu. Dışarıda saat vardı.", tick: w.tick };
  }
  if (!q?.uye || !evde || !acik) return;
  if (q.iceri !== n) {
    q.iceri = n;
    q.geldi++;
  }
  if (!q.donus && q.geldi >= 3 && m - q.uye > 4 * DAY && !p.career.at && !w.convo && tod % 5 === 0) {
    q.donus = 1;
    bump(p, "moral", 9);
    w.toast = { text: k.donus[q.ne] ?? k.donus[0], tick: w.tick };
  }
  const r = rutbeOf(k, q);
  if (r > q.rutbe) {
    q.rutbe = r;
    if (r > 1) {
      bump(p, "moral", 6);
      bump(p, "itibar", 2);
      w.toast = { text: `Nevra duvardaki listeye baktı, adının yanına bir şey yazdı: ${k.rutbe[r]}.`, tick: w.tick };
    }
  }
}
export const kayipView = (w: World, id: string): Sheet => {
  const k = evi(w);
  if (!k) return { title: "Köpük Çamaşırhane", sub: "Kadıköy'de, Şifa Sokak'ta.", lines: [], groups: [] };
  return id === "kayip" ? icView(w, k) : onView(w, k);
};
export const kayipAct = (w: World, id: string, action: string): string => {
  const k = evi(w);
  return !k ? "" : id === "kayip" ? icAct(w, k, action) : onAct(w, k, action);
};
