// The player's own people, and the four quarters. Two crews were there first: Keten Necmi has Değirmenaltı, Bulut
// Ferdi has Selvili, and nobody has the Çarşı or the Rıhtım. Whoever has a name can ask a neighbour to stand with them;
// the ones who say yes are real people of the street, who go and stand at the corner in the evening, want their money on
// Friday, get hurt, get arrested, and can be bought by the other side. A quarter can be looked after or bled: the first
// earns little and a good name, the second earns well and leaves a file. Whoever is pushed pushes back, at night, and says
// so beforehand only if somebody sees them coming.
import type { ConvoOpt, Crew, Fight, Hand, Msg, Npc, Player, Raid, Rival, Turf, World } from "../core/types.ts";
import { DAY, clockText, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { r2, tl } from "../core/money.ts";
import { accusative, dative, genitive, toTime } from "../core/suffix.ts";
import { hash, hashStr, pick2, rint2, rnd2 } from "../core/rng.ts";
import { bump } from "./stats.ts";
import { gorusAnswer } from "./gorus.ts";
import { hasPerk, train } from "./rpg.ts";
import { chanceOf, checkLabel, type Check } from "./story.ts";
import { moving, postAt, say, visible } from "./npc.ts";
import { record } from "./crime.ts";
import { mettle, startFight } from "./fight.ts";
import { dismount } from "./wheels.ts";
import { hasNumber, planOn, sender, text } from "./phone.ts";
import { heart, remember } from "./memory.ts";
import { sar } from "./ad.ts";
import { rumour } from "./gossip.ts";
import type { View } from "./finance.ts";
import { SPOTS, isOpen, venueAt } from "../world/map.ts";
import { RIVALS, TURFS, colourOf, rivalDef, turfAt, turfDef } from "../world/turf.ts";
import type { Look } from "../core/types.ts";

/** What a raise is, by the week. */
export const MORE = 20;
const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

// ---- who would ------------------------------------------------------------------------------------------------------
export type Huy = "vefali" | "acgozlu" | "gozukara" | "temkinli" | "namuslu";
export const HUY: Record<Huy, [string, string]> = {
  vefali: ["Vefalı", "Zor kopar. Kötü günde de yanındadır."],
  acgozlu: ["Aç gözlü", "İyi çalışır; zarfı da iyi tartar. Parası geciktirilmez."],
  gozukara: ["Gözü kara", "Kavgada iki kişilik. Beklerken canı sıkılır."],
  temkinli: ["Temkinli", "İz bırakmaz, polise yem olmaz; öne de atılmaz."],
  namuslu: ["Namuslu", "Esnafı soyanın yanında durmaz."],
};
export type Able = { guc: number; goz: number; dil: number; ucret: number; huy: Huy; evet: string; hayir: string };
/** Those of the street who might stand with somebody: how hard they hit, how well they watch, how well they talk. */
export const ABLE: Record<string, Able> = {
  tuncay: { guc: 3, goz: 5, dil: 6, ucret: 110, huy: "temkinli", evet: "\"Çay ocağında herkes her şeyi konuşur, ben de duyarım. Tamam, kulağın ben olayım.\"", hayir: "\"Ben tepsi taşıyorum, adam değil. Bir düşüneyim.\"" },
  ferhat: { guc: 4, goz: 4, dil: 4, ucret: 120, huy: "vefali", evet: "\"Garsonlukta en çok lafa katlanıyorum zaten. Bu sefer kendi sofram olsun. Varım.\"", hayir: "\"Zeki Usta duyarsa tabağı kafama geçirir. Şimdi olmaz.\"" },
  emre: { guc: 3, goz: 3, dil: 3, ucret: 80, huy: "gozukara", evet: "\"Ciddi misin? Tamam! Yalnız annem duymasın.\" Duymaması için bir hafta yetmez.", hayir: "\"Annem beni keser abi. Gerçekten keser.\"" },
  tolga: { guc: 4, goz: 3, dil: 3, ucret: 85, huy: "gozukara", evet: "\"Halı sahada defansım. Burada da defans olurum.\"", hayir: "\"Haftaya maç var, kafam orada. Sonra bakarız.\"" },
  burak: { guc: 2, goz: 6, dil: 5, ucret: 150, huy: "acgozlu", evet: "\"Kim verdi, kim vermedi, kim ne zaman verdi: tek tablo. Mahalleyi hücre hücre renklendiririm.\"", hayir: "\"Peki bunu özgeçmişime ne diye yazacağım?\"" },
  kamil: { guc: 6, goz: 4, dil: 5, ucret: 145, huy: "acgozlu", evet: "\"Kaleciyim ben; önümden kolay geçemezler. Ücreti konuşuruz.\" Konuştunuz; pazarcıyla konuşmak uzun sürdü.", hayir: "\"Babam duyarsa tezgâhı başıma geçirir. Otuz beş yaşındayım, hâlâ geçirir.\"" },
  erkan: { guc: 5, goz: 5, dil: 3, ucret: 140, huy: "vefali", evet: "\"Ferdi'nin çocukları beş yıldır sahayı bedavaya kullanıyor. Onların karşısındaysan ben de varım. Dizim yok ama yumruğum var.\"", hayir: "\"Benim saham var, kirası var. Kavganın kirası daha ağır.\"" },
  baris: { guc: 4, goz: 6, dil: 4, ucret: 120, huy: "temkinli", evet: "\"Her kapıyı bilirim, zillerin yarısı bozuktur. Kim nerede, kim değil: söyle yeter.\"", hayir: "\"Kargocunun iyisi soru sormaz. Ama ben şimdi soruyorum: bu iş neye bulaşıyor?\"" },
  mahmut: { guc: 6, goz: 5, dil: 3, ucret: 140, huy: "namuslu", evet: "\"Bu sokağı sabahları ben süpürüyorum. Akşamları da kollarım. Ama esnafa el uzatmayız, onu baştan konuşalım.\"", hayir: "\"Süpürdüğüm sokağı kirletmem.\"" },
  bayram: { guc: 6, goz: 4, dil: 6, ucret: 150, huy: "gozukara", evet: "\"Pazarda yer kavgası neyse bu da o. Varım.\" Elini uzattı; domates kokuyordu.", hayir: "\"Benim tezgâhım var. Senin neyin var?\"" },
  yusuf: { guc: 6, goz: 5, dil: 4, ucret: 145, huy: "namuslu", evet: "\"Lodosu bir gün önceden bilirim, iki delikanlıyı mı bilmeyeceğim? Yalnız haram lokma yemem, bil.\"", hayir: "\"Kayığım bana yeter.\"" },
};
export const NAMES = ["Martılar", "Rıhtım Çocukları", "Lodosçular", "Kırk Birler", "Fener Takımı", "Gece Nöbeti"];
export const JOBS: Record<Hand["job"], [string, string]> = {
  bos: ["Boşta", "Dinlenir, yanında gezer. Sadakati artar."],
  nobet: ["Nöbet", "Akşamları köşede durur. Bölgeyi sıkı tutar, geleni önceden görür."],
  topla: ["Tahsilat", "Cumartesi akşamı bölgenin zarflarını toplar, kasaya koyar."],
  baski: ["Baskı", "Başkasının bölgesinde yer açar. Kavga çıkar, öfke biriktirir."],
};
export const faith = (h: Hand): string => (h.sadik >= 80 ? "senin için ateşe girer" : h.sadik >= 60 ? "sağlam" : h.sadik >= 40 ? "işini yapıyor" : h.sadik >= 20 ? "soğuk" : "gözü kapıda");

export const emptyCrew = (): Crew => ({ name: "", hands: [], kasa: 0, raid: null, how: {}, log: [], f: {} });
export const turfAtStart = (): Record<string, Turf> => Object.fromEntries(TURFS.map((t) => [t.id, { who: RIVALS.find((r) => r.home === t.id)?.id ?? "", grip: RIVALS.find((r) => r.home === t.id)?.grip ?? 0 }]));
export const rivalsAtStart = (): Record<string, Rival> => Object.fromEntries(RIVALS.map((r) => [r.id, { men: r.men, kin: 0, sulh: 0 }]));

// ---- looking things up ----------------------------------------------------------------------------------------------
const who = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!;
const nameOf = (w: World, id: string): string => who(w, id)?.title ?? "Biri";
export const handOf = (p: Player, id: string): Hand | undefined => p.crew.hands.find((h) => h.id === id);
export const fit = (h: Hand, m: number): boolean => h.out <= m;
export const mine = (w: World): string[] => TURFS.filter((t) => w.turf[t.id].who === "sen").map((t) => t.id);
/** How many people would listen to somebody with this much of a name. */
export const room = (p: Player): number => Math.min(6, 1 + Math.floor(p.law.racon / 14) + Math.floor(p.stats.nufuz / 25) + (hasPerk(p, "raconcu") ? 1 : 0));
export const canLead = (p: Player): boolean => !p.nizam?.orgut && (p.law.racon >= 10 || p.stats.itibar >= 40);
/** Whoever sits on a chair of their own (sim/nizam.ts), if they are on their feet. */
const chair = (p: Player, role: string, m: number): Hand | undefined => p.crew.hands.find((h) => h.id === p.nizam?.rol[role] && fit(h, m));
const named = (p: Player): number => p.nizam?.unvan ?? 0;
/** Whether the player's word counts where they stand. */
export const ownGround = (w: World, x = w.player.x, y = w.player.y): boolean => w.turf[turfAt(x, y)].who === "sen";
const bond = (w: World, id: string, v: number): void => {
  const n = who(w, id);
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + v, -100, 100);
};
const note = (w: World, m: number, words: string): void => {
  const c = w.player.crew;
  c.log.push({ m, text: words });
  if (c.log.length > 12) c.log.shift();
};
const each = (w: World, v: number, except = ""): void => {
  for (const h of w.player.crew.hands) if (h.id !== except) h.sadik = clamp(h.sadik + v, 0, 100);
};
/** The shops of a quarter, one keeper for each. */
export function keepers(w: World, turf: string): Npc[] {
  const seen = new Set<string>(),
    out: Npc[] = [];
  for (const n of w.npcs) {
    const j = n.job;
    if (!j || (j.kind !== "vendor" && j.kind !== "hidden") || j.label === "muhtar" || j.label === "iskele görevlisi") continue;
    const at = j.spot ? [SPOTS[j.spot].x, SPOTS[j.spot].y] : j.door!,
      place = (j.spot ?? j.place ?? "").replace(/\d$/, "");
    if (turfAt(at[0], at[1]) !== turf || seen.has(place)) continue;
    seen.add(place);
    out.push(n);
  }
  return out;
}
const RATE = { koru: 26, harac: 58 };
/** What a quarter puts in the envelopes in a week. */
export function income(w: World, turf: string, dil = 4): number {
  const how = w.player.crew.how[turf] ?? "koru";
  return Math.round(keepers(w, turf).length * RATE[how] * (w.turf[turf].grip / 100) * (0.76 + dil * 0.06));
}
export const wages = (p: Player): number => p.crew.hands.reduce((s, h) => s + h.ucret, 0);
/** Who is standing at a quarter's corner for the player this minute. */
export const posted = (w: World, turf: string): Hand[] => {
  const [cx, cy] = turfDef(turf).corner;
  return w.player.crew.hands.filter((h) => {
    const n = who(w, h.id);
    return h.turf === turf && n && visible(n) && Math.hypot(n.x - cx, n.y - cy) < 3.2;
  });
};
const roll2 = (w: World, c: Check): boolean => {
  const ok = rnd2(w) < chanceOf(w.player, c);
  train(w, c.attr, ok ? 6 : 3);
  return ok;
};

// ---- a quarter changes hands ----------------------------------------------------------------------------------------
function takeOver(w: World, turf: string, whom: string, grip: number, m: number): void {
  const t = w.turf[turf],
    was = t.who,
    d = turfDef(turf),
    p = w.player;
  t.who = whom;
  t.grip = grip;
  deals(w, m);
  if (whom === "sen") {
    p.crew.how[turf] ??= "koru";
    p.done.turf = (p.done.turf ?? 0) + 1;
    p.law.racon = Math.min(100, p.law.racon + 4);
    bump(p, "nufuz", 2);
    bump(p, "taninirlik", 3);
    note(w, m, `${d.name} artık senin.`);
    say(w, m, `${d.at} artık ${genitive(p.name)} sözü geçiyormuş${was ? `; ${rivalDef(was).crew} çekilmiş` : ""}.`);
    w.toast = { text: `${d.name} artık senin. Köşede senin adın var.`, tick: w.tick };
  } else {
    if (was === "sen") {
      note(w, m, `${d.name} elden gitti${whom ? `: ${rivalDef(whom).name}` : ""}.`);
      bump(p, "moral", -5);
      p.law.racon = Math.max(0, p.law.racon - 4);
      each(w, -5);
    }
    if (whom) say(w, m, `${d.at} akşamları ${rivalDef(whom).of} adamları geziyor.`);
  }
}
/** What each shopkeeper makes of the player shows in the price: whose ground it is, and what they remember. */
export function deals(w: World, m: number): void {
  for (const n of w.npcs) {
    if (!n.job?.sells) continue;
    const s = n.job.spot ? SPOTS[n.job.spot] : null,
      t = s ? turfAt(s.x, s.y) : "",
      v = (t && w.turf[t].who === "sen" && (w.player.crew.how[t] ?? "koru") === "koru" ? (named(w.player) >= 3 ? 0.88 : 0.92) : 1) * (1 - heart(n, m) * 0.008);
    n.deal = Math.abs(v - 1) < 0.005 ? undefined : Math.round(v * 100) / 100;
  }
}
/** Loosen or tighten a grip, and see whether the quarter falls. */
function push(w: World, turf: string, by: number, m: number, to = "", grip = 24): void {
  const t = w.turf[turf];
  t.grip = clamp(t.grip + by, 0, 100);
  if (t.grip <= 0 && t.who) takeOver(w, turf, to, to ? grip : 0, m);
}

// ---- taking people on -----------------------------------------------------------------------------------------------
const askCheck = (w: World, n: Npc): Check => {
  const p = w.player,
    bleeds = mine(w).some((t) => p.crew.how[t] === "harac");
  return { attr: "karizma", diff: 4 + ((n.rel.player ?? 0) < 40 ? 1 : 0) + (ABLE[n.id].huy === "namuslu" && bleeds ? 3 : 0) - (p.law.racon >= 40 ? 1 : 0) };
};
/** What can be said to somebody about working together. */
export function crewOptions(w: World, n: Npc): ConvoOpt[] {
  const p = w.player,
    c = p.crew,
    m = minuteOf(w),
    h = handOf(p, n.id),
    o: ConvoOpt[] = [];
  if (h) {
    if (h.sezildi) o.push({ id: "tayfa:yuzles", label: `Seni ${rivalDef(tempter(w)).of} adamıyla görmüşler.  ${checkLabel(p, { attr: "zihin", diff: 4 })}` });
    else o.push({ id: "tayfa:nasil", label: "İşler nasıl gidiyor?" });
    return o;
  }
  if (c.f[`ihanet:${n.id}`]) {
    if ((c.f[`hesap:${n.id}`] ?? 0) === 0) o.push({ id: "tayfa:hesap", label: "Seninle bir hesabımız var." }, { id: "tayfa:affet", label: "Olan oldu. Geçelim artık." });
    return o;
  }
  if (!ABLE[n.id] || !canLead(p) || (n.rel.player ?? 0) < 25 || c.hands.length >= room(p) || m < (c.f[`sor:${n.id}`] ?? 0)) return o;
  o.push({ id: "tayfa:sor", label: `Benimle çalışır mısın? · haftada ${tl(ABLE[n.id].ucret)}  ${checkLabel(p, askCheck(w, n))}` });
  return o;
}
const tempter = (w: World): string => RIVALS.filter((r) => w.rivals[r.id].men > 0).sort((a, b) => w.rivals[b.id].kin - w.rivals[a.id].kin)[0]?.id ?? "keten";

/** Something said to one's own, or to somebody who might become one. Returns the words heard back. */
export function crewTalk(w: World, n: Npc, what: string): string {
  const p = w.player,
    c = p.crew,
    m = minuteOf(w),
    h = handOf(p, n.id);
  if (what === "sor") {
    const a = ABLE[n.id];
    if (!roll2(w, askCheck(w, n))) {
      c.f[`sor:${n.id}`] = m + 3 * DAY;
      bond(w, n.id, -2);
      return a.hayir;
    }
    join(w, n, m);
    return a.evet;
  }
  if (!h) {
    const [stole, by] = [c.f[`calinan:${n.id}`] ?? 0, c.f[`ihanet:${n.id}`]];
    if (!by) return "";
    c.f[`hesap:${n.id}`] = 1;
    if (what === "affet") {
      bond(w, n.id, 30);
      bump(p, "maneviyat", 2);
      remember(w, n, "affetti", 6);
      if (stole) {
        p.money = r2(p.money + Math.round(stole / 2));
        c.f[`calinan:${n.id}`] = 0;
        return `${n.title} uzun süre konuşamadı. Sonra cebinden bir zarf çıkardı: "Yarısı duruyor. Öbür yarısını sorma." ${tl(Math.round(stole / 2))}.`;
      }
      return `${n.title} elini uzattı, sonra geri çekti, sonra yine uzattı. "Ben olsam affetmezdim" dedi.`;
    }
    startFight(w, { id: n.id, name: n.title, skill: mettle(n) }, "hesap", false);
    w.fight!.log.push(`"Bunu konuşmayacak mıyız?" dedi ${n.title}. Konuşmadınız.`);
    return "";
  }
  if (what === "nasil") {
    const day = dayOf(m);
    if ((c.f[`laf:${n.id}`] ?? -1) < day) {
      c.f[`laf:${n.id}`] = day;
      h.sadik = clamp(h.sadik + 2, 0, 100);
    }
    if (h.borc) return `"İyi de… Haftalık ${h.borc > 1 ? "iki haftadır" : "geçen haftadan"} içeride. Evde de soruyorlar."`;
    if (h.sadik < 35) return pick2(w, ["\"İdare ediyoruz.\" Gözleri başka yere baktı.", "\"İyi.\" Bir kelime. Eskiden daha çok konuşurdu."]);
    if (h.job === "nobet") return `"${turfDef(h.turf).at} sakin. ${mine(w).includes(h.turf) ? "Esnaf çay gönderiyor." : "Bakan çok, bir şey diyen yok."}"`;
    if (h.job === "topla") return "\"Zarflar cumartesi. Kimin eli cebine geç gidiyor, onu da yazıyorum.\"";
    if (h.job === "baski") return "\"Biraz itişiyoruz. Onlar da itiyor.\" Parmak boğumlarını sakladı.";
    return ABLE[n.id].huy === "gozukara" ? "\"Bir iş ver ya. Kahvede oturmaktan sandalyenin şeklini aldım.\"" : "\"Rahatım. Lazım olursam söyle.\"";
  }
  // face to face with somebody who has been seen at the wrong table
  const r = tempter(w),
    ok = roll2(w, { attr: "zihin", diff: 4 });
  h.sezildi = false;
  if (ok) {
    h.goz = 0;
    h.sadik = clamp(h.sadik + 26, 0, 100);
    h.ucret += MORE;
    remember(w, n, "sirt", 5);
    return `${n.title} önce inkâr etti, sonra omuzları düştü. "${rivalDef(r).name} iki katını teklif etti. Gitmedim. Ama düşündüm; onu da saklamıyorum." Haftalığına ${tl(MORE)} ekledin; elini sıktı ve bırakmadı.`;
  }
  h.sadik = clamp(h.sadik - 8, 0, 100);
  h.goz = clamp(h.goz + 6, 0, 100);
  return `"Kim diyor bunu? Bana güvenmiyorsan söyle, bileyim." ${n.title} haklı çıkmanın verdiği bir öfkeyle baktı; ama kulakları kıpkırmızıydı.`;
}
function join(w: World, n: Npc, m: number): void {
  const p = w.player,
    c = p.crew,
    a = ABLE[n.id];
  c.name ||= NAMES[rint2(w, 0, NAMES.length - 1)];
  c.f.son = m;
  c.hands.push({ id: n.id, sadik: clamp(44 + (n.rel.player ?? 0) * 0.3, 40, 76), ucret: a.ucret, job: "bos", turf: mine(w)[0] ?? "carsi", since: m, usta: 0, out: 0, why: "", borc: 0, goz: 0 });
  delete c.f[`ihanet:${n.id}`];
  if (!hasNumber(w, n.id)) p.phone.who.push(n.id);
  p.done.crew = (p.done.crew ?? 0) + 1;
  bump(p, "nufuz", 1);
  note(w, m, `${n.title} yanında.`);
  rumour(w, "tayfa", "sen", `${p.name} yanına adam topluyormuş; ilk giden ${n.title}.`, -1, [n.id]);
  if (n.id === "emre") {
    // nineteen, and everybody's child
    for (const id of ["hatice", "nuri"]) bond(w, id, -14);
    say(w, m, `Hatice Abla, Emre'nin ${genitive(p.name)} peşine takıldığını duymuş; bakkalda ağzını bıçak açmıyor.`);
  }
}
/** Send somebody to a job, in a quarter. */
export function setJob(w: World, id: string, job: Hand["job"], turf: string): string {
  const h = handOf(w.player, id);
  if (!h) return "";
  if (job === "baski" && w.turf[turf].who === "sen") return `${turfDef(turf).name} zaten senin; baskı başkasının bölgesinde olur.`;
  if (job === "topla" && w.turf[turf].who !== "sen") return `${turfDef(turf).at} toplanacak zarf yok; orası senin değil.`;
  h.job = job;
  h.turf = turf;
  const r = w.turf[turf].who;
  if (job === "baski" && r && r !== "sen" && w.rivals[r].sulh > minuteOf(w)) {
    w.rivals[r].sulh = 0;
    w.rivals[r].kin = clamp(w.rivals[r].kin + 20, 0, 100);
    bump(w.player, "itibar", -2);
    return `${nameOf(w, id)} ${dative(turfDef(turf).name)} gidiyor. ${rivalDef(r).name} ile verdiğin söz de orada kaldı.`;
  }
  return job === "bos" ? `${nameOf(w, id)} dinlensin.` : `${nameOf(w, id)}: "Tamam, ${turfDef(turf).at} ben varım."`;
}
export function raise(w: World, id: string): string {
  const h = handOf(w.player, id);
  if (!h) return "";
  h.ucret += MORE;
  h.sadik = clamp(h.sadik + (ABLE[id].huy === "acgozlu" ? 14 : 8), 0, 100);
  h.goz = Math.max(0, h.goz - 20);
  return `${genitive(nameOf(w, id))} haftalığı ${tl(h.ucret)} oldu.`;
}
/** Let somebody go: it costs less when they were owed nothing. */
export function letGo(w: World, id: string): string {
  const c = w.player.crew,
    h = handOf(w.player, id),
    m = minuteOf(w);
  if (!h) return "";
  c.hands = c.hands.filter((q) => q !== h);
  bond(w, id, h.borc ? -30 : h.sadik >= 60 ? -12 : -5);
  c.f[`sor:${id}`] = m + 14 * DAY;
  note(w, m, `${nameOf(w, id)} yollandı.`);
  return h.borc ? `"Paramı da mı vermiyorsun?" ${nameOf(w, id)} yere tükürdü ve gitti.` : `${nameOf(w, id)} başını salladı. "Eyvallah" dedi. Kapıyı çarpmadı; bu da bir şey.`;
}
export function rename(w: World): string {
  const c = w.player.crew;
  c.name = NAMES[(NAMES.indexOf(c.name) + 1) % NAMES.length];
  return "";
}
export function setHow(w: World, turf: string, how: "koru" | "harac"): string {
  const c = w.player.crew,
    d = turfDef(turf);
  if (w.turf[turf].who !== "sen" || c.how[turf] === how) return "";
  c.how[turf] = how;
  deals(w, minuteOf(w));
  if (how === "harac") {
    rumour(w, "harac", "sen", `${w.player.name}, ${d.at} esnaftan haftalık istiyormuş.`, -5, keepers(w, turf).slice(0, 3).map((n) => n.id));
    for (const n of keepers(w, turf)) bond(w, n.id, -6);
    for (const h of c.hands) if (ABLE[h.id].huy === "namuslu") h.sadik = clamp(h.sadik - 14, 0, 100);
    bump(w.player, "maneviyat", -3);
    return `${d.at} artık zarf isteniyor. Esnaf kepengi biraz daha erken indiriyor.`;
  }
  for (const n of keepers(w, turf)) bond(w, n.id, 3);
  return `${d.at} zarf yok; gönlünden kopan var. Esnaf inanmak için biraz bekleyecek.`;
}
export function takeKasa(w: World): string {
  const c = w.player.crew,
    v = Math.floor(c.kasa);
  if (v <= 0) return "Kasada bir şey yok.";
  if (!c.hands.some((h) => fit(h, minuteOf(w)))) return "Kasayı getirecek kimse yok.";
  c.kasa = r2(c.kasa - v);
  // what came out of the tin goes back into it: a box is not a way through
  const g = w.player.golge,
    back = Math.min(v, g?.ekip ?? 0);
  if (g && back) {
    g.kirli = r2(g.kirli + back);
    g.ekip = 0;
  }
  w.player.money = r2(w.player.money + v - back);
  if (back) return `${tl(back)} geldiği kutuya döndü${v > back ? `, ${tl(v - back)} cebinde` : ""}.`;
  if (wages(w.player) > c.kasa && dowOf(minuteOf(w)) >= 2 && dowOf(minuteOf(w)) <= 4) return `${tl(v)} cebinde. Cuma günü haftalık var; hatırlatmak bile ayıp.`;
  return `${tl(v)} cebinde.`;
}
export function putKasa(w: World, v: number): string {
  const p = w.player;
  if (p.money < v) return `Üstünde ${tl(v)} yok.`;
  p.money = r2(p.money - v);
  p.crew.kasa = r2(p.crew.kasa + v);
  return `${tl(v)} kasada.`;
}

// ---- the corner ------------------------------------------------------------------------------------------------------
/** The hours a corner is held. */
export const cornerHours = (m: number): boolean => todOf(m) >= hm(18) || todOf(m) < hm(2);
const takeCheck = (w: World, turf: string): Check => ({ attr: "sokak", diff: 4 + (turf === "carsi" ? 1 : 0) - (w.player.law.racon >= 25 ? 1 : 0) });
const peaceCheck = (w: World, r: string): Check => ({ attr: "karizma", diff: 5 + (w.rivals[r].kin >= 50 ? 2 : 0) });
/** Which day's envelopes are ready: from Saturday noon to Sunday night. */
const envelopes = (w: World, turf: string, m: number): boolean => (dowOf(m) === 5 ? todOf(m) >= hm(12) : dowOf(m) === 6) && (w.player.crew.f[`zarf:${turf}`] ?? -99) < dayOf(m) - (dowOf(m) - 5) && w.turf[turf].who === "sen";
const leaderOut = (w: World, turf: string): boolean => {
  const r = w.turf[turf].who;
  return !!r && r !== "sen" && rivalDef(r).home === turf && w.turf[turf].grip <= 26;
};

export function cornerView(w: World): View {
  const p = w.player,
    m = minuteOf(w),
    id = turfAt(p.x, p.y),
    d = turfDef(id),
    t = w.turf[id],
    r = t.who && t.who !== "sen" ? t.who : "",
    out = cornerHours(m),
    done = p.crew.f[`kose:${id}`] === dayOf(m - hm(4)),
    hands = posted(w, id),
    shops = keepers(w, id).length;
  const lines: [string, string][] = [["Kimin", t.who === "sen" ? "senin" : r ? rivalDef(r).name : "kimsenin"], ...(t.who ? ([["Tutuşu", `%${Math.round(t.grip)}`]] as [string, string][]) : []), ["Dükkân", String(shops)], ...(r ? ([["Adamı", String(w.rivals[r].men)], ["Sana öfkesi", mood(w.rivals[r].kin)]] as [string, string][]) : []), ...(hands.length ? ([["Yanındaki", hands.map((h) => nameOf(w, h.id)).join(", ")]] as [string, string][]) : [])];
  const groups: View["groups"] = [];
  if (!t.who) groups.push({ title: "Boş köşe", note: "Kimse sahip çıkmamış. Sahip çıkan, akşamları burada birini durdurmalı; yoksa başkası durdurur.", actions: [{ id: "al", label: `Burası artık benden sorulur  ${checkLabel(p, takeCheck(w, id))}`, off: canLead(p) ? (done ? "bu gece denedin" : undefined) : "adın henüz yetmiyor (racon 10 ya da itibar 40)" }] });
  if (r) {
    const boss = leaderOut(w, id);
    groups.push({
      title: boss ? rivalDef(r).name : `${rivalDef(r).of} köşesi`,
      note: boss ? `Adamları dağılmış; bu gece ${rivalDef(r).name} kendisi bekliyor. Bunu o da biliyor, sen de.` : out ? "Köşede duran sana bakıyor. Konuşursan konuşur, itersen iter." : "Adamları akşam altıdan sonra gelir.",
      actions: [
        { id: "dik", label: boss ? `${rivalDef(r).name} ile hesaplaş` : "\"Burası artık benim\" de (kavga)", off: !out ? "köşe şimdi boş" : done ? "bu gece bir kez itişildi" : w.rivals[r].sulh > m ? "aranızda söz var" : canLead(p) ? undefined : "adın henüz yetmiyor (racon 10 ya da itibar 40)" },
        { id: "sulh", label: `Barış teklif et · ${tl(150)}  ${checkLabel(p, peaceCheck(w, r))}`, off: !out ? "köşe şimdi boş" : w.rivals[r].sulh > m ? "zaten söz verildi" : p.money < 150 ? "paran yok" : p.crew.f[`sulh:${r}`] === dayOf(m) ? "bugün sordun" : undefined },
      ],
    });
  }
  if (t.who === "sen") {
    const how = p.crew.how[id] ?? "koru";
    groups.push({ title: "Düzen", note: how === "koru" ? "Esnafı kolluyorsun: para az, dua çok, polis uzak. Sana burada %8 indirim yapıyorlar." : "Esnaf haftalık ödüyor: para çok; ama yüzler asık, dosyan kabarıyor, bir gün biri konuşur.", actions: [{ id: "koru", label: "Kolla", off: how === "koru" ? "böyle" : undefined }, { id: "harac", label: "Haraca bağla", off: how === "harac" ? "böyle" : undefined }] });
    groups.push({ title: "Zarflar", note: "Cumartesi öğlenden pazar gecesine kadar. Tahsilat için birini koyduysan o toplar.", actions: [{ id: "zarf", label: `Bu haftayı topla · ${tl(income(w, id, 2 + p.rpg.attr.karizma * 0.5))}`, off: envelopes(w, id, m) ? undefined : (dowOf(m) === 5 && todOf(m) >= hm(12)) || dowOf(m) === 6 ? "toplandı" : "gün cumartesi" }] });
    if (hands.length) groups.push({ title: "Bekleyenler", note: "Soğukta duran, unutulmadığını bilmek ister.", actions: [{ id: "cay", label: `Çay gönder · ${tl(hands.length * 1.5)}`, off: p.crew.f[`cay:${id}`] === dayOf(m) ? "bugün gönderdin" : undefined }] });
  }
  return { title: `${d.name} köşesi`, sub: "Bir bölge haritada değil, akşam köşede kimin durduğuyla belli olur.", lines, groups };
}
const mood = (kin: number): string => (kin >= 70 ? "kan istiyor" : kin >= 40 ? "diş biliyor" : kin >= 15 ? "tedirgin" : "adını yeni duymuş");
export function cornerAct(w: World, act: string): string {
  const p = w.player,
    c = p.crew,
    m = minuteOf(w),
    id = turfAt(p.x, p.y),
    d = turfDef(id),
    t = w.turf[id],
    r = t.who;
  if (act === "koru" || act === "harac") return setHow(w, id, act);
  if (act === "al") {
    if (t.who || !canLead(p) || c.f[`kose:${id}`] === dayOf(m - hm(4))) return "Şimdi olmaz.";
    c.f[`kose:${id}`] = dayOf(m - hm(4));
    if (!roll2(w, takeCheck(w, id))) return "Köşede bir saat durdun. Bir teyze yol sordu, tarif ettin. Bir bölge böyle alınmıyor; ama yol tarifin güzeldi.";
    takeOver(w, id, "sen", 18, m);
    return `${d.at} üç kişi gelip elini sıktı, ikisi adını sordu. ${d.name} artık senden soruluyor. Şimdi onu tutmak lazım.`;
  }
  if (act === "zarf") {
    if (!envelopes(w, id, m)) return "Bu haftanın zarfları toplandı.";
    const got = collect(w, id, 2 + p.rpg.attr.karizma * 0.5, m);
    p.money = r2(p.money + got);
    return got ? `${d.at} tek tek uğradın: ${tl(got)}.` : "Zarflar boş; tutuşun daha çok zayıf.";
  }
  if (act === "cay") {
    const hands = posted(w, id),
      cost = r2(hands.length * 1.5);
    if (!hands.length || c.f[`cay:${id}`] === dayOf(m)) return "";
    if (p.money < cost) return "Çay paran yok; köşede bekleyen de gülümsedi.";
    p.money = r2(p.money - cost);
    c.f[`cay:${id}`] = dayOf(m);
    for (const h of hands) h.sadik = clamp(h.sadik + 3, 0, 100);
    return `${hands.map((h) => nameOf(w, h.id)).join(" ve ")} bardağı iki eliyle tuttu. "Sağ ol abi."`.replace("abi", p.bio.age < 24 ? "ya" : "abi");
  }
  if (!r || r === "sen") return "";
  if (act === "sulh") {
    if (p.money < 150) return "Boş elle barış konuşulmaz.";
    c.f[`sulh:${r}`] = dayOf(m);
    if (!roll2(w, peaceCheck(w, r))) {
      w.rivals[r].kin = clamp(w.rivals[r].kin + 4, 0, 100);
      return `"${rivalDef(r).of} selamı var" dedi köşedeki. "Paranı da al, selamını da."`;
    }
    p.money = r2(p.money - 150);
    w.rivals[r].sulh = m + 14 * DAY;
    w.rivals[r].kin = clamp(w.rivals[r].kin - 25, 0, 100);
    note(w, m, `${rivalDef(r).name} ile iki hafta barış.`);
    return `Bir çay içildi. ${rivalDef(r).name} iki hafta kimseyi göndermeyecek; sen de göndermeyeceksin. Söz.`;
  }
  if (act === "dik") {
    if (!cornerHours(m) || c.f[`kose:${id}`] === dayOf(m - hm(4)) || w.rivals[r].sulh > m) return "Şimdi olmaz.";
    c.f[`kose:${id}`] = dayOf(m - hm(4));
    const with_ = posted(w, id).map((h) => h.id),
      boss = leaderOut(w, id),
      riv = w.rivals[r];
    startFight(w, { name: boss ? rivalDef(r).name : `${rivalDef(r).of} adamı`, skill: boss ? 7 : clamp(3 + Math.round(riv.men / 3) + (riv.kin >= 50 ? 1 : 0) - with_.length, 2, 7), armed: boss || riv.kin >= 60 ? 1 : 0 }, "kose", w.npcs.some((n) => (n.job?.route === "devriye" || n.job?.route === "patrol") && visible(n) && Math.hypot(n.x - p.x, n.y - p.y) < 9));
    Object.assign(w.fight!, { turf: id, with: with_, by: r, men: boss ? 1 : Math.min(2, riv.men) });
    w.fight!.log.push(`"Burası artık benim" dedin. Köşedeki sigarasını attı.${with_.length ? ` ${with_.map((q) => nameOf(w, q)).join(" ve ")} yanında.` : ""}`);
    return "";
  }
  return "";
}
/** The week's envelopes of a quarter, and what they leave behind. */
function collect(w: World, turf: string, dil: number, m: number): number {
  const p = w.player,
    c = p.crew,
    how = c.how[turf] ?? "koru",
    list = keepers(w, turf),
    got = income(w, turf, dil);
  c.f[`zarf:${turf}`] = dayOf(m);
  if (how === "koru") {
    for (const n of list) bond(w, n.id, 1.2);
    bump(p, "itibar", 0.6);
    bump(p, "nufuz", 0.5);
    return got;
  }
  for (const n of list) bond(w, n.id, -3);
  bump(p, "itibar", -1);
  bump(p, "maneviyat", -0.8);
  p.law.heat = clamp(p.law.heat + 3, 0, 100);
  if (list.length && rnd2(w) < 0.1 - p.law.racon / 1400) {
    const n = list[rint2(w, 0, list.length - 1)];
    record(w, "harac", 0.6, 14);
    say(w, m, `${n.title} karakolda ifade vermiş: her hafta zarf isteniyormuş.`);
  }
  return got;
}

// ---- the other side ---------------------------------------------------------------------------------------------------
const msg = (w: World, from: string, words: string, ref: string, opts: [string, string][], until: number): void => void text(w, from, words, { kind: "tayfa", ref, opts: opts.map(([id, label]) => ({ id, label })), until });
/** Somebody to write about something: whoever is on the spot, or any of one's own. */
const writer = (w: World, m: number, turf = "", not = ""): string | null => {
  const c = w.player.crew.hands.filter((h) => fit(h, m) && h.id !== not);
  return (c.find((h) => h.turf === turf && h.job === "nobet") ?? c.find((h) => h.turf === turf) ?? c.sort((a, b) => b.sadik - a.sadik)[0])?.id ?? null;
};
const plansRaid = (w: World, m: number): void => {
  const p = w.player,
    c = p.crew,
    held = mine(w);
  if (c.raid || !held.length) return;
  for (const d of RIVALS) {
    const r = w.rivals[d.id];
    if (!r.men || r.sulh > m) continue;
    const odds = clamp(0.015 + r.kin / 420 + held.length * 0.012, 0, 0.24) * (named(p) >= 5 ? 0.35 : 1);
    if (rnd2(w) >= odds) continue;
    // where they expect the least trouble
    const turf = [...held].sort((a, b) => w.turf[a].grip + watch(w, a) * 12 - (w.turf[b].grip + watch(w, b) * 12))[0];
    raidOn(w, turf, d.id, m + rint2(w, 45, 140), m);
    return;
  }
};
const watch = (w: World, turf: string): number => w.player.crew.hands.filter((h) => h.job === "nobet" && h.turf === turf).length;
function raidOn(w: World, turf: string, by: string, at: number, m: number, silent = false): void {
  const r = w.rivals[by],
    d = turfDef(turf),
    c = w.player.crew,
    raid: Raid = { turf, by, m: at, men: clamp(1 + Math.floor(r.kin / 35) + rint2(w, 0, 1), 1, Math.max(1, r.men)), st: "yolda", told: false, come: false };
  c.raid = raid;
  if (silent) return;
  // a man at the corner sees them coming; without one, a neighbour who likes the player may
  // a man at the window sees them coming wherever they come
  const guard = c.hands.find((h) => h.job === "nobet" && h.turf === turf && fit(h, m)) ?? chair(w.player, "gozcu", m),
    friend = keepers(w, turf).find((n) => (n.rel.player ?? 0) >= 20 && hasNumber(w, n.id)),
    from = guard?.id ?? (friend && (rnd2(w) < 0.65 || named(w.player) >= 3) ? friend.id : null);
  if (!from || !planOn(w)) return;
  raid.told = true;
  msg(w, from, guard ? pick2(w, [`${rivalDef(by).crew} ${d.to} iniyor. ${raid.men > 1 ? `${raid.men} kişiler` : "Biri önden geliyor"}. ${clockText(at)} gibi köşedeler.`, `Hareket var. ${rivalDef(by).of} adamları ${toTime(clockText(at))} doğru burada olur. Ne yapıyoruz?`]) : `Evladım haber vereyim dedim: ${rivalDef(by).of} adamları bu akşam ${d.to} gelecekmiş, ${clockText(at)} dediler.`, "baskin", [["gel", "Geliyorum"], ...(guard ? ([["tut", "Siz tutun"]] as [string, string][]) : []), ["cekil", "Çekilin, uğraşmayın"]], at);
}
/** The men a raid has sent are met without the player. */
function settle(w: World, m: number): void {
  const c = w.player.crew,
    raid = c.raid!,
    d = turfDef(raid.turf),
    r = w.rivals[raid.by],
    there = posted(w, raid.turf).filter((h) => fit(h, m)),
    others = c.hands.filter((h) => fit(h, m) && !there.includes(h)),
    // a right hand gets everybody out of bed, and an ally sends somebody
    right = chair(w.player, "sag", m),
    ally = Object.entries(w.player.nizam?.soz ?? {}).some(([id, s]) => id !== raid.by && s.k === "ittifak" && s.until > m) ? 4 : 0,
    ours = there.reduce((s, h) => s + ABLE[h.id].guc * (ABLE[h.id].huy === "gozukara" ? 1.3 : 1) + h.usta * 0.25, 0) + others.reduce((s, h) => s + ABLE[h.id].guc * (right ? 0.45 : 0.25), 0) + ally,
    theirs = raid.men * 4 * (0.75 + rnd2(w) * 0.6);
  c.raid = null;
  if (raid.come) {
    each(w, -7);
    note(w, m, `${d.at} seni beklediler; gelmedin.`);
  }
  if (there.length && ours * (0.8 + rnd2(w) * 0.4) >= theirs) {
    for (const h of there) {
      h.usta = Math.min(10, h.usta + 0.5);
      h.sadik = clamp(h.sadik + (raid.come ? 0 : 1), 0, 100);
    }
    push(w, raid.turf, 5, m);
    r.kin = clamp(r.kin - 8, 0, 100);
    if (rnd2(w) < 0.5) r.men = Math.max(0, r.men - 1);
    note(w, m, `${d.name}: ${there.map((h) => nameOf(w, h.id)).join(", ")} baskını tuttu.`);
    text(w, there[0].id, pick2(w, ["Bitti. Geldikleri gibi gittiler. Benim gözlük kırıldı, onu da yazarım.", "Tuttuk. Köşe yerinde. Bir de çorba içtik, senin adına.", "Hallettik. Birinin ayakkabısının teki burada kaldı."]), { kind: "hos" });
    return;
  }
  const hurt = there.length ? there[rint2(w, 0, there.length - 1)] : null;
  if (hurt) knock(w, hurt, m, rint2(w, 3, 6));
  each(w, -3);
  r.kin = clamp(r.kin - 5, 0, 100);
  note(w, m, `${d.name}: ${rivalDef(raid.by).crew} bastı${hurt ? `; ${nameOf(w, hurt.id)} yaralı` : ""}.`);
  say(w, m, `Dün gece ${d.at} ${rivalDef(raid.by).crew} köşeyi basmış.${hurt ? ` ${nameOf(w, hurt.id)} ayağa zor kalkmış.` : ""}`);
  const from = writer(w, m, raid.turf);
  if (from) text(w, from, hurt ? `Tutamadık. ${nameOf(w, hurt.id)} fena, eve götürdük. Köşe ellerinde kaldı bu gece.` : "Köşeyi basmışlar, kimse yoktu orada. Haberin olsun.", { kind: "tayfa" });
  push(w, raid.turf, -(14 + raid.men * 4), m, raid.by, 26);
}
function knock(w: World, h: Hand, m: number, days: number): void {
  h.out = m + Math.max(1, days - (chair(w.player, "sofor", m) ? 1 : 0)) * DAY;
  h.why = "yara";
  h.sadik = clamp(h.sadik - 4, 0, 100);
  const n = who(w, h.id);
  if (n) n.hurt = h.out;
  sar(w, h);
}
/** The crew does not outlive its chief's defeat; what is left of it will need a couple of months. */
function scatter(w: World, r: string, m: number): void {
  Object.assign(w.rivals[r], { men: 0, kin: 0, sulh: 0 });
  w.player.crew.f[`dagil:${r}`] = m;
}
/** Those who live like that do not all grow old: once in a while one of the two chiefs is found by somebody who was looking for him. The corners
 *  are nobody's then, and whoever comes after him needs months to be spoken of under the same name. Called on a morning. */
export function chiefGone(w: World, m: number): void {
  for (const d of RIVALS) {
    if (!w.rivals[d.id]?.men || dayOf(m) < 400 || hash(hash(w.seed, dayOf(m), hashStr(d.id)) * 1e9, 9, 7) >= 0.04 / 365) continue;
    scatter(w, d.id, m);
    if (w.player.crew.raid?.by === d.id) w.player.crew.raid = null;
    for (const o of TURFS) if (w.turf[o.id].who === d.id) takeOver(w, o.id, "", 0, m);
    say(w, m, `${d.name} gece kıraathanenin önünde vurulmuş. On iki pencere, kimse görmemiş. ${d.crew} dağılmış; köşeler boş.`);
    if (mine(w).length || w.player.crew.hands.length) note(w, m, `${d.name} öldü. Köşeleri boşta.`);
    w.player.done.reis = (w.player.done.reis ?? 0) + 1;
    return;
  }
}
/** What a fight over a corner leaves behind; the line is read at the end of the fight. */
export function crewFightOver(w: World, f: Fight, how: string): string {
  const c = w.player.crew,
    p = w.player,
    m = minuteOf(w),
    won = how === "yendi" || how === "korkuttu";
  if (f.why === "hesap") {
    const n = who(w, f.foe),
      stole = c.f[`calinan:${f.foe}`] ?? 0;
    if (!won) return "Hesap kapanmadı; ama artık ikiniz de yorgunsunuz.";
    each(w, 6);
    c.f[`calinan:${f.foe}`] = 0;
    if (n) remember(w, n, "dovdu", -8);
    if (!stole) return "Kimse bir şey söylemedi. Söylenecek olan zaten söylenmişti.";
    const back = Math.round(stole * 0.6);
    p.money = r2(p.money + back);
    return `Cebinden bir zarf düştü: ${tl(back)}. Gerisi çoktan harcanmış.`;
  }
  const id = f.turf ?? turfAt(p.x, p.y),
    t = w.turf[id],
    d = turfDef(id);
  for (const q of f.with ?? []) {
    const h = handOf(p, q);
    if (h) {
      h.usta = Math.min(10, h.usta + 0.6);
      h.sadik = clamp(h.sadik + (won ? 8 : how === "kacti" ? -12 : -2), 0, 100);
    }
  }
  if (f.why === "kose") {
    const r = t.who;
    if (!r || r === "sen") return "";
    const riv = w.rivals[r],
      boss = f.name === rivalDef(r).name;
    if (won) {
      riv.kin = clamp(riv.kin + 14, 0, 100);
      riv.men = Math.max(0, riv.men - 1);
      if (boss) {
        scatter(w, r, m);
        p.law.racon = Math.min(100, p.law.racon + 12);
        p.done[`yendi_${r}`] = (p.done[`yendi_${r}`] ?? 0) + 1;
        for (const o of TURFS) if (w.turf[o.id].who === r && o.id !== id) takeOver(w, o.id, "", 0, m);
        takeOver(w, id, "sen", 40, m);
        say(w, m, `${rivalDef(r).name} gece ${d.of} köşesinde yere serilmiş. ${rivalDef(r).crew} dağılmış diyorlar.`);
        return `${rivalDef(r).name} doğruldu, ceketini silkeledi. "Bir gün senin köşene de biri gelecek" dedi. Gitti. ${d.name} senin.`;
      }
      push(w, id, -(22 + (f.with?.length ?? 0) * 4), m, "sen", 22);
      return w.turf[id].who === "sen" ? `Köşe boşaldı. ${d.name} artık senin.` : `Bu gece köşe boş. ${rivalDef(r).name} yarın duyar; tutuşu %${dative(String(Math.round(w.turf[id].grip)))} indi.`;
    }
    push(w, id, 5, m);
    return how === "yatisti" ? "İkiniz de bir adım geri çekildiniz. Köşe yerinde duruyor." : `Köşe hâlâ ${rivalDef(r).of}.`;
  }
  // a raid, met in person
  const raid = c.raid,
    by = raid?.by ?? "keten";
  c.raid = null;
  const riv = w.rivals[by];
  if (won) {
    push(w, id, 12, m);
    riv.kin = clamp(riv.kin - 6, 0, 100);
    riv.men = Math.max(0, riv.men - 1);
    each(w, 4);
    p.done.raidWon = (p.done.raidWon ?? 0) + 1;
    for (const n of keepers(w, id)) remember(w, n, "tuttu", 5);
    rumour(w, "baskin", "sen", `${p.name}, ${d.of} köşesinde ${rivalDef(by).of} adamlarının önüne çıkmış; esnafa dokundurmamış.`, 5, keepers(w, id).slice(0, 4).map((n) => n.id));
    note(w, m, `${d.name}: baskını sen karşıladın.`);
    return `${d.of} köşesi yerinde. Perdelerin arkasından bakanlar oldu; yarın herkes bilecek.`;
  }
  if (how === "yatisti") {
    riv.kin = clamp(riv.kin - 14, 0, 100);
    return `Konuştunuz. ${rivalDef(by).of} adamı elini cebinden çıkardı, boştu. Bu gece böyle bitti.`;
  }
  push(w, id, how === "kacti" ? -20 : -26, m, by, 26);
  if (how === "kacti") each(w, -8);
  note(w, m, `${d.name}: ${how === "kacti" ? "bırakıp gittin" : "yere serildin"}.`);
  return w.turf[id].who === "sen" ? `${d.name} hâlâ senin, ama kimse kapısını açmadı bu gece.` : `${d.name} elden gitti.`;
}

// ---- answering what one's people write ---------------------------------------------------------------------------------
export function crewAnswer(w: World, q: Msg, opt: string): string {
  const p = w.player,
    c = p.crew,
    m = minuteOf(w),
    [what, id] = (q.ref ?? "").split(":");
  if (what === "baskin") {
    const r = c.raid;
    if (!r) return "";
    const d = turfDef(r.turf);
    if (opt === "gel") {
      r.come = true;
      return `${d.of} köşesinde ol: ${clockText(r.m)}.`;
    }
    if (opt === "cekil") {
      c.raid = null;
      each(w, -4);
      w.rivals[r.by].kin = clamp(w.rivals[r.by].kin - 10, 0, 100);
      note(w, m, `${d.name}: çekildiniz.`);
      push(w, r.turf, -22, m, r.by, 26);
      return w.turf[r.turf].who === "sen" ? `Köşe bu gece onların. ${d.name} biraz daha az senin.` : `${d.name} gitti.`;
    }
    return "Tamam. Haber beklersin.";
  }
  if (what === "haftalik") {
    if (opt !== "cep") return "";
    const owed = c.hands.reduce((s, h) => s + (h.borc ? h.ucret * h.borc : 0), 0);
    if (!owed) return "";
    if (p.money + p.fin.bank < owed) return `Toplam ${tl(owed)}; o kadar paran yok.`;
    const cash = Math.min(p.money, owed);
    p.money = r2(p.money - cash);
    p.fin.bank = r2(p.fin.bank - (owed - cash));
    for (const h of c.hands) if (h.borc) {
      h.borc = 0;
      h.sadik = clamp(h.sadik + 9, 0, 100);
    }
    return `${tl(owed)} dağıtıldı. Kimse saymadı; bu iyi bir şey.`;
  }
  if (what === "hane") return gorusAnswer(w, id, opt);
  if (what === "icerde") {
    const h = handOf(p, id);
    if (!h || h.why !== "icerde") return "";
    if (opt === "avukat") {
      if (p.money + p.fin.bank < 400) return "Avukat dört yüz istiyor; o kadar paran yok.";
      const cash = Math.min(p.money, 400);
      p.money = r2(p.money - cash);
      p.fin.bank = r2(p.fin.bank - (400 - cash));
      h.out = m + 20 * 60;
      h.sadik = clamp(h.sadik + 22, 0, 100);
      h.goz = 0;
      return `Av. Selim Bey yolda. ${nameOf(w, id)} yarın çıkar; bunu da unutmaz.`;
    }
    h.sadik = clamp(h.sadik - 20, 0, 100);
    // somebody left alone in a cell has a long night to think in
    if (rnd2(w) < (70 - h.sadik) / 130) {
      record(w, "harac", 0.65, 18);
      return `${nameOf(w, id)} içeride konuşmuş. Dosyana bir sayfa daha eklendi.`;
    }
    return "Telefon sustu.";
  }
  if (what === "ihbar") {
    const h = handOf(p, id);
    if (!h) return "";
    if (opt === "takip") {
      const ok = roll2(w, { attr: "maske", diff: 4 });
      if (!ok) {
        h.sadik = clamp(h.sadik - 10, 0, 100);
        return `${nameOf(w, id)} seni köşe başında fark etti. "Beni mi takip ediyorsun?" Şimdi gerçekten kırgın.`;
      }
      return h.goz >= 35 ? `${accusative(nameOf(w, id))} izledin: Yıldız Pavyon'un arka kapısı, yirmi dakika. Çıkarken cebini yokladı. Doğruymuş; yüzüne sorabilirsin.` : `${accusative(nameOf(w, id))} izledin: eczane, fırın, ev. Annesine ilaç almış.`;
    }
    if (opt === "yok") h.sezildi = false;
    return opt === "yok" ? "" : `${nameOf(w, id)} ile yüz yüze konuş.`;
  }
  return "";
}

// ---- the clock --------------------------------------------------------------------------------------------------------
const POSTS: [number, number][] = [[-1.2, 0.1], [1.2, 0.1], [0, 1.1], [-1.2, 1.2], [1.2, 1.2], [0, -0.9]];
export function crewMinute(w: World, m: number): void {
  const p = w.player,
    c = p.crew,
    tod = todOf(m);
  if (tod === hm(4, 10)) crewDay(w, m);
  raidMinute(w, m);
  if (!c.hands.length) return;
  for (const h of c.hands) if (h.out && h.out <= m) {
    h.out = 0;
    h.why = "";
  }
  // out to the corners in the evening, whoever is free
  if (tod % 10 === 0 && (tod >= hm(17, 30) || tod < hm(1))) {
    const at: Record<string, number> = {};
    for (const h of c.hands) {
      if (h.job !== "nobet" && h.job !== "baski") continue;
      const i = (at[h.turf] = (at[h.turf] ?? -1) + 1),
        n = who(w, h.id),
        [cx, cy] = turfDef(h.turf).corner,
        [ox, oy] = POSTS[(i + (h.job === "baski" && w.turf[h.turf].who ? 2 : 0)) % POSTS.length];
      if (!n || !fit(h, m) || moving(n)) continue;
      if (Math.hypot(n.x - cx, n.y - cy) < 2.4) {
        // still standing there: they stay on until they are hungry, or it is bedtime
        if (n.act.type === "nobet" && n.hunger < 60) n.act.until = Math.max(n.act.until, m + 22);
        continue;
      }
      const x = cx + ox,
        y = cy + oy;
      if (isOpen(Math.floor(x), Math.floor(y))) postAt(w, n, x, y, rint2(w, 50, 100));
    }
  }
  if (tod === hm(20, 30)) plansRaid(w, m);
  const dow = dowOf(m);
  if (dow === 4 && tod === hm(18, 30)) payday(w, m);
  if (dow === 5 && tod === hm(20)) rounds(w, m);
  if (dow === 5 && tod === hm(12) && c.hands.some((h) => h.borc)) {
    for (const h of c.hands) if (h.borc) h.sadik = clamp(h.sadik - (ABLE[h.id].huy === "acgozlu" ? 16 : ABLE[h.id].huy === "vefali" ? 7 : 11) * (0.6 + h.borc * 0.4), 0, 100);
    note(w, m, "Haftalıklar ödenmedi.");
  }
}
function raidMinute(w: World, m: number): void {
  const p = w.player,
    c = p.crew,
    r = c.raid;
  if (!r) return;
  if (w.turf[r.turf].who !== "sen") {
    c.raid = null;
    return;
  }
  if (m < r.m) return;
  r.st = "burada";
  const [cx, cy] = turfDef(r.turf).corner,
    near = Math.hypot(p.x - cx, p.y - cy) < 6 && !venueAt(p.x, p.y);
  if (near && !p.held && !p.sleepUntil && !w.fight && !w.over) {
    if (w.convo) return; // let the sentence be finished
    if (p.on !== null) {
      const v = p.cars.find((q) => q.id === p.on);
      if (v) v.v = 0;
      dismount(w);
    }
    p.seat = null;
    const with_ = posted(w, r.turf).filter((h) => fit(h, m)).map((h) => h.id),
      riv = w.rivals[r.by];
    startFight(w, { name: `${rivalDef(r.by).of} adamı`, skill: clamp(3 + r.men - with_.length + (riv.kin >= 60 ? 1 : 0), 2, 8), armed: riv.kin >= 82 && rnd2(w) < 0.4 ? 3 : riv.kin >= 70 ? 2 : riv.kin >= 55 ? 1 : 0 }, "baskin", false);
    Object.assign(w.fight!, { turf: r.turf, with: with_, by: r.by, men: r.men });
    w.fight!.log.push(`${r.men > 1 ? `${r.men} kişi` : "Biri"} köşeye geldi. "${rivalDef(r.by).name} selam söyledi."${with_.length ? ` ${with_.map((q) => nameOf(w, q)).join(" ve ")} yanında.` : " Yalnızsın."}`);
    return;
  }
  if (m >= r.m + 14) settle(w, m);
}
/** Friday evening: the week's pay, from the box; what it does not cover is owed. */
function payday(w: World, m: number): void {
  const c = w.player.crew;
  for (const h of [...c.hands].sort((a, b) => b.since - a.since).reverse()) {
    if (c.kasa >= h.ucret) {
      c.kasa = r2(c.kasa - h.ucret);
      const g = w.player.golge;
      if (g?.ekip) g.ekip = r2(Math.max(0, g.ekip - h.ucret));
      const n = who(w, h.id);
      if (n) n.money += h.ucret;
      if (h.borc) h.borc = Math.max(0, h.borc - 1);
      h.sadik = clamp(h.sadik + 2, 0, 100);
    } else h.borc++;
  }
  const short = c.hands.filter((h) => h.borc);
  if (!short.length) return note(w, m, `Haftalıklar ödendi: ${tl(wages(w.player))}.`);
  const from = writer(w, m);
  if (from) msg(w, from, `Bugün cuma. Kasada yetmedi: ${tl(short.reduce((s, h) => s + h.ucret * h.borc, 0))} eksik. ${short.length > 1 ? "Çocuklar soruyor." : "Ayıp olmasın diye yazdım."}`, "haftalik", [["cep", "Benden"], ["hafta", "Haftaya"]], m + 17 * 60);
}
/** Saturday evening: the envelopes of every quarter that has somebody to collect them, and the shops that pay by name. */
function rounds(w: World, m: number): void {
  const p = w.player,
    c = p.crew;
  let all = 0;
  for (const h of c.hands) {
    if (h.job !== "topla" || !fit(h, m) || w.turf[h.turf].who !== "sen" || (c.f[`zarf:${h.turf}`] ?? -99) >= dayOf(m)) continue;
    const a = ABLE[h.id];
    let got = collect(w, h.turf, a.dil + h.usta * 0.2, m);
    for (const id in p.law.rackets) {
      const n = who(w, id);
      if (!n || p.law.rackets[id] > m) continue;
      p.law.rackets[id] = m + 7 * DAY;
      got += rint2(w, 110, 260);
      bond(w, id, -5);
      p.law.heat = clamp(p.law.heat + 2, 0, 100);
    }
    // a greedy hand weighs the envelope on the way
    if (a.huy === "acgozlu" && h.sadik < 70) {
      const kept = Math.round(got * (0.1 + rnd2(w) * 0.12) * (chair(p, "katip", m) ? 0.1 : 1));
      got -= kept;
      c.f[`tirtik:${h.id}`] = (c.f[`tirtik:${h.id}`] ?? 0) + kept;
    }
    h.usta = Math.min(10, h.usta + 0.3);
    c.kasa = r2(c.kasa + got);
    all += got;
    note(w, m, `${turfDef(h.turf).name}: ${nameOf(w, h.id)} ${tl(got)} getirdi.`);
  }
  const from = all ? writer(w, m) : null;
  if (from) text(w, from, `Zarflar tamam: ${tl(all)}. Kasada ${tl(c.kasa)}.`, { kind: "hos" });
}
/** Once a day, before dawn: grips loosen or tighten, loyalties move, somebody is tempted, somebody is taken in. */
function crewDay(w: World, m: number): void {
  const p = w.player,
    c = p.crew;
  deals(w, m);
  for (const t of TURFS) {
    const s = w.turf[t.id],
      at = c.hands.filter((h) => h.turf === t.id && fit(h, m));
    if (s.who === "sen") {
      const guards = at.filter((h) => h.job === "nobet" || (h.id === p.nizam?.rol.gozcu && h.job !== "baski"));
      push(w, t.id, guards.length ? guards.reduce((v, h) => v + 0.9 + ABLE[h.id].goz * 0.22 + h.usta * 0.1, 0) : -1.6, m);
      if (c.how[t.id] === "harac") push(w, t.id, -0.7, m);
    } else if (s.who) {
      const def = rivalDef(s.who),
        riv = w.rivals[s.who];
      s.grip = clamp(s.grip + (riv.men ? 0.8 : -2), 0, def.home === t.id ? 78 : 55);
      if (s.grip <= 0) takeOver(w, t.id, "", 0, m);
      for (const h of at) if (h.job === "baski") shove(w, h, t.id, m);
    } else {
      // an empty corner belongs to whoever stands on it
      const who_ = at.filter((h) => h.job === "nobet" || h.job === "baski");
      if (who_.length) {
        s.grip += who_.reduce((v, h) => v + (ABLE[h.id].guc + ABLE[h.id].goz) * 0.45, 0);
        if (s.grip >= 12) takeOver(w, t.id, "sen", s.grip, m);
      }
    }
  }
  for (const d of RIVALS) {
    const r = w.rivals[d.id],
      gone = c.f[`dagil:${d.id}`];
    r.kin = clamp(r.kin + (w.turf[d.home].who === "sen" ? 0.6 : -0.5), 0, 100);
    if (r.men < d.men && r.men > 0 && rnd2(w) < 0.16) r.men++;
    // a beaten crew comes back smaller, under a nephew
    if (!r.men && (!gone || m - gone > 55 * DAY) && rnd2(w) < 0.04) {
      r.men = 3;
      r.kin = 35;
      say(w, m, `${d.of} yeğeni toparlanmış, ${turfDef(d.home).at} üç kişi görülmüş.`);
      if (w.turf[d.home].who !== "sen") takeOver(w, d.home, d.id, 30, m);
    }
    // and one with men to spare looks round for an empty corner
    const free = TURFS.filter((t) => !w.turf[t.id].who);
    if (r.men >= 4 && free.length && dayOf(m) > 12 && rnd2(w) < 0.012) takeOver(w, free[rint2(w, 0, free.length - 1)].id, d.id, 22, m);
  }
  if (!c.hands.length) return;
  const bleeds = mine(w).some((t) => c.how[t] === "harac"),
    rival = RIVALS.some((d) => w.rivals[d.id].men > 0 && w.rivals[d.id].kin >= 10);
  for (const h of [...c.hands]) {
    const huy = ABLE[h.id].huy;
    let v = h.borc ? -0.5 : huy === "vefali" ? 0.6 : 0.25;
    if (h.job === "bos") v += huy === "gozukara" ? -0.9 : 0.4;
    if (named(p) >= 4) v += 0.25;
    if (chair(p, "sag", m) && p.nizam?.rol.sag !== h.id) v += 0.2;
    if (h.job === "baski") v += huy === "gozukara" ? 0.4 : -0.3;
    if (huy === "namuslu" && bleeds) v -= 2.6;
    if (p.law.racon < 6 && p.stats.itibar < 25) v -= 0.6;
    h.sadik = clamp(h.sadik + v, 0, 100);
    if (h.sadik < 45 && rival && fit(h, m)) h.goz = clamp(h.goz + ((45 - h.sadik) / 8) * (huy === "acgozlu" ? 1.7 : huy === "vefali" ? 0.3 : huy === "namuslu" ? 0 : 1), 0, 100);
    else h.goz = Math.max(0, h.goz - 1.5);
    if (h.goz >= 35 && !h.sezildi && (c.f[`ihbar:${h.id}`] ?? -99) < dayOf(m) - 8) whisper(w, h, m);
    if (h.goz >= 78) betray(w, h, m);
    else if (h.sadik <= 8 && fit(h, m)) walkOut(w, h, m);
  }
  custody(w, m);
}
/** A day of leaning on somebody else's corner. */
function shove(w: World, h: Hand, turf: string, m: number): void {
  const a = ABLE[h.id],
    r = w.turf[turf].who,
    riv = w.rivals[r];
  riv.kin = clamp(riv.kin + 3.5, 0, 100);
  h.usta = Math.min(10, h.usta + 0.15);
  if (rnd2(w) < 0.13) {
    const won = rnd2(w) < clamp(0.42 + (a.guc - 4) * 0.08 + h.usta * 0.03 + (a.huy === "gozukara" ? 0.08 : 0) - riv.kin / 400, 0.15, 0.85);
    if (won) {
      push(w, turf, -7, m, "sen", 16);
      w.player.law.racon = Math.min(100, w.player.law.racon + 1);
      note(w, m, `${turfDef(turf).name}: ${nameOf(w, h.id)} bir kapışmayı aldı.`);
    } else {
      knock(w, h, m, rint2(w, 2, 5));
      note(w, m, `${turfDef(turf).name}: ${accusative(nameOf(w, h.id))} dövmüşler.`);
      const from = writer(w, m, turf, h.id);
      text(w, from ?? h.id, from ? `${accusative(nameOf(w, h.id))} ${turfDef(turf).at} kıstırmışlar. Evde yatıyor, birkaç gün yok.` : "Kaşım patladı abi, birkaç gün yokum. Sorun değil. Yani, sorun da.", { kind: "tayfa" });
    }
    return;
  }
  push(w, turf, -(0.7 + a.guc * 0.32 + h.usta * 0.08), m, "sen", 16);
}
/** Somebody has seen something, and thinks the player should know. */
function whisper(w: World, h: Hand, m: number): void {
  const c = w.player.crew,
    r = rivalDef(tempter(w));
  c.f[`ihbar:${h.id}`] = dayOf(m);
  const from = writer(w, m, "", h.id) ?? w.npcs.find((n) => (n.rel.player ?? 0) >= 30 && hasNumber(w, n.id) && n.id !== h.id)?.id;
  if (!from || !planOn(w)) return;
  h.sezildi = true;
  msg(w, from, pick2(w, [`Sana söylemesem olmaz: ${accusative(nameOf(w, h.id))} dün ${r.of} masasında gördüm. Gülüyorlardı.`, `${nameOf(w, h.id)} bu ara çok telefonla konuşuyor. Ben gelince de kapatıyor.`, `Kulağıma geldi, doğru mu bilmem: ${dative(nameOf(w, h.id))} öbür taraf zarf vermiş.`]), `ihbar:${h.id}`, [["takip", `Peşine takıl  ${checkLabel(w.player, { attr: "maske", diff: 4 })}`], ["yuz", "Yüzüne sorarım"], ["yok", "Ona güvenirim"]], m + 3 * DAY);
}
function betray(w: World, h: Hand, m: number): void {
  const p = w.player,
    c = p.crew,
    r = tempter(w),
    d = rivalDef(r),
    n = who(w, h.id),
    held = mine(w);
  c.hands = c.hands.filter((q) => q !== h);
  c.f[`ihanet:${h.id}`] = m;
  c.f[`hesap:${h.id}`] = 0;
  p.done.betrayed = (p.done.betrayed ?? 0) + 1;
  w.rivals[r].men++;
  bump(p, "moral", -6);
  if (n) n.rel.player = -45;
  each(w, -2);
  const greedy = ABLE[h.id].huy === "acgozlu" && c.kasa >= 60;
  if (greedy) {
    const took = Math.round(c.kasa * 0.8);
    c.kasa = r2(c.kasa - took);
    c.f[`calinan:${h.id}`] = took;
    note(w, m, `${nameOf(w, h.id)} kasayla gitti: ${tl(took)}.`);
    text(w, h.id, `Kasadan hakkımı aldım. Fazlasını da faiz say. ${d.name} haftalığı cuma sabahı veriyor, haberin olsun.`, { kind: "tayfa" });
  } else if (held.length && !c.raid && ABLE[h.id].huy !== "temkinli") {
    const turf = held.includes(h.turf) ? h.turf : held[0];
    note(w, m, `${nameOf(w, h.id)} öbür tarafa geçti.`);
    raidOn(w, turf, r, (dayOf(m) + 0) * DAY + hm(22, rint2(w, 0, 40)), m, true);
    text(w, h.id, "Bana kızma. Sen olsan sen de giderdin. Bu akşam dışarı çıkma.", { kind: "tayfa" });
  } else {
    note(w, m, `${nameOf(w, h.id)} karakola gitmiş.`);
    record(w, "harac", 0.55, 18);
    text(w, h.id, "Kenan Komiser'e bildiklerimi anlattım. Rahat uyuyorum artık. Sen de uyursun belki.", { kind: "tayfa" });
  }
  say(w, m, `${nameOf(w, h.id)}, ${genitive(p.name)} yanından ayrılmış; ${d.of} adamlarıyla görülmüş.`);
}
function walkOut(w: World, h: Hand, m: number): void {
  const c = w.player.crew;
  c.hands = c.hands.filter((q) => q !== h);
  c.f[`sor:${h.id}`] = m + 20 * DAY;
  bond(w, h.id, h.borc ? -25 : -8);
  note(w, m, `${nameOf(w, h.id)} bıraktı.`);
  text(w, h.id, h.borc ? "Ben çalıştım, sen ödemedin. Bu kadar basit. Beni arama." : ABLE[h.id].huy === "namuslu" ? "Hatice Abla'nın zarfı doldururken elleri titriyordu. Ben bunun için gelmedim. Hakkını helal et." : "Ben bırakıyorum. Kötü bir şey yok. İyi bir şey de yok, sorun o.", { kind: "tayfa" });
}
/** Whoever collects for somebody the police are looking at is looked at too. */
function custody(w: World, m: number): void {
  const p = w.player,
    c = p.crew;
  if (p.law.heat < 32) return;
  const list = c.hands.filter((h) => fit(h, m) && (h.job === "topla" ? c.how[h.turf] === "harac" : h.job === "baski"));
  for (const h of list) {
    if (rnd2(w) >= ((p.law.heat - 24) / 900) * (ABLE[h.id].huy === "temkinli" ? 0.35 : 1)) continue;
    h.out = m + rint2(w, 4, 7) * DAY;
    h.why = "icerde";
    const n = who(w, h.id);
    if (n) n.hurt = h.out;
    note(w, m, `${accusative(nameOf(w, h.id))} aldılar.`);
    say(w, m, `Sabaha karşı ${accusative(nameOf(w, h.id))} evden almışlar; karakoldaymış.`);
    msg(w, h.id, "Karakoldan arıyorum, bir telefon hakkım vardı. Avukat lazım. Bir şey demedim daha.", `icerde:${h.id}`, [["avukat", `Avukat yolluyorum · ${tl(400)}`], ["sus", "Sakın konuşma"]], m + DAY);
    return;
  }
}

/** Where a raid has to be met, for the goal card and the marks. */
export function crewLead(w: World): { id: string; chapter: string; text: string; at: [number, number] } | null {
  const r = w.player.crew.raid,
    m = minuteOf(w);
  if (!r?.come) return null;
  const d = turfDef(r.turf);
  return { id: "baskin", chapter: r.st === "burada" ? "Baskın · şimdi" : `Baskın · ${clockText(r.m)}`, text: `${d.of} köşesini tut${m < r.m ? "" : "!"}`, at: [...d.corner] };
}

// ---- who can be seen at the corners ------------------------------------------------------------------------------------
const LOOKS: Record<string, Look[]> = {
  keten: [{ skin: 2, hair: 0, style: 0, top: 1, bottom: 0, build: 2, extra: 2048 | 1 }, { skin: 3, hair: 0, style: 1, top: 1, bottom: 0, build: 1, extra: 2048 }, { skin: 1, hair: 5, style: 0, top: 1, bottom: 0, build: 2, extra: 2048 | 2 }],
  bulut: [{ skin: 1, hair: 2, style: 5, top: 4, bottom: 0, build: 0, extra: 1024 }, { skin: 3, hair: 0, style: 0, top: 4, bottom: 1, build: 0, extra: 1024 }, { skin: 2, hair: 3, style: 5, top: 4, bottom: 0, build: 1, extra: 1024 }],
};
/** How one of a rival's men looks: the chief first. */
export const rivalLook = (by: string, i = 0): Look => LOOKS[by][i % LOOKS[by].length];
export type Stander = { id: string; look: Look; x: number; y: number; fx: number; fy: number };
/** The other crews' men, where they stand: at their own corners in the evening, and at the player's when they have come for it. */
export function standers(w: World): Stander[] {
  const m = minuteOf(w),
    out: Stander[] = [];
  if (cornerHours(m)) for (const t of TURFS) {
    const s = w.turf[t.id];
    if (!s.who || s.who === "sen" || !w.rivals[s.who].men) continue;
    const n = Math.min(2, 1 + (w.rivals[s.who].men >= 4 ? 1 : 0));
    for (let i = 0; i < n; i++) out.push({ id: `kose:${t.id}:${i}`, look: LOOKS[s.who][i], x: t.corner[0] + (i ? 0.9 : -0.3), y: t.corner[1] + (i ? 0.35 : -0.1), fx: i ? -1 : 0, fy: i ? 0 : 1 });
  }
  const r = w.player.crew.raid;
  if (r && r.st === "burada") {
    const [cx, cy] = turfDef(r.turf).corner;
    for (let i = 0; i < Math.min(3, r.men); i++) out.push({ id: `baskin:${i}`, look: LOOKS[r.by][i], x: cx + 2.4 + i * 0.7, y: cy - 0.3 + i * 0.6, fx: -1, fy: 0 });
  }
  return out;
}
export { colourOf, sender };
