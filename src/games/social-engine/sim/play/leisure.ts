import { bilekGrup, bilekGures } from "./ring.ts";
import { allHere } from "../../core/late.ts";
import type { World } from "../../core/types.ts";
import { dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { rnd } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { bump, unwind } from "../stats.ts";
import { train } from "../rpg.ts";
import { hold } from "../body/vice.ts";
import { dueScene, storyName } from "../people/story.ts";
import { burasi, semtiOf } from "../yer.ts";
import type { View } from "../money/finance.ts";

// Değirmen Kıraathanesi: tea, backgammon for small stakes, a table of okey, and what the
// neighbourhood is saying. The place where a name is made slowly.

export const KAHVE = { open: hm(9), close: hm(23, 30), tea: 1, games: 3, okey: 5, okeyMinutes: 40 };
export const LEISURE = new Set(["kahve"]);
const open = (m: number): boolean => todOf(m) >= KAHVE.open && todOf(m) < KAHVE.close;
/** The chance of taking a game of backgammon: half luck, half a head for the board. */
export const tavlaOdds = (zihin: number): number => Math.max(0.2, Math.min(0.75, 0.42 + (zihin - 4) * 0.045));

/** What is being said at the tables today: a nudge towards whoever has something to tell the player. */
function rumour(w: World): string {
  const waiting = w.npcs.filter((n) => semtiOf(n) === burasi(w) && dueScene(w, n));
  if (waiting.length) {
    const n = waiting[Math.floor(rnd(w) * waiting.length)];
    return `Yan masada konuşuluyor: "${n.title} bu aralar dertli; biri bir sorsa." (${storyName(n.id)})`;
  }
  const p = w.player;
  if (p.law.heat >= 30) return "Yan masadakiler sen girince sustu. Biri fısıldadı: \"Karakolda adı geçiyormuş.\"";
  if (p.law.racon >= 30) return "Çaycı çayını sormadan getirdi. Köşedeki masadan biri başıyla selam verdi.";
  return ["Dolar yine oynamış; kuyumcunun önünde kuyruk varmış.", "Salı pazarında domates ucuzlamış diyorlar.", "Vapur seferlerine zam gelecekmiş, iskelede konuşuluyor.", "Halı sahada bu hafta turnuva varmış; Erkan takım arıyor."][Math.floor(rnd(w) * 4)];
}

export function leisureView(w: World): View {
  const p = w.player,
    m = minuteOf(w),
    day = dayOf(m),
    played = p.done.tavlaDay === day ? (p.done.tavlaN ?? 0) : 0,
    odds = Math.round(tavlaOdds(p.rpg.attr.zihin) * 100);
  return {
    title: "Değirmen Kıraathanesi",
    sub: "Her gün 09:00–23:30. Cam kenarında okey masası, dipte tavlacılar; köşedeki masa Sedat Reis'in.",
    lines: [["Cebindeki", tl(p.money)], ["Bugün tavla", `${played}/${KAHVE.games} el`]],
    closed: open(m) ? undefined : "Kapalı",
    groups: open(m)
      ? [
          { title: "Otur", note: "Bir bardak çayla oturup etrafı dinlersin; günde bir kez kulağına işe yarar bir söz çalınır.", actions: [{ id: "cay", label: `Çay iç, etrafı dinle · ${tl(KAHVE.tea)}` }] },
          {
            title: "Tavla",
            note: `Günde ${KAHVE.games} el. Kazanma şansın Zihin'e göre %${odds}. Kazanan ortadakini alır.`,
            actions: [10, 50].map((s) => ({ id: `tavla:${s}`, label: `Bir el tavla · ${tl(s)}`, off: played >= KAHVE.games ? "bugünlük yeter" : p.money < s ? "paran yetmiyor" : undefined })),
          },
          ...(allHere() ? [bilekGrup(w)] : []),
          { title: "Okey", note: `Dört kişilik masa, ${KAHVE.okeyMinutes} dakika. Masadakilerle kaynaşırsın; günde bir kez.`, actions: [{ id: "okey", label: `Okeye otur · masa parası ${tl(KAHVE.okey)}`, off: p.done.okeyDay === day ? "bugün oynadın" : p.money < KAHVE.okey ? "paran yetmiyor" : undefined }] },
        ]
      : [],
  };
}

export function leisureAct(w: World, id: string): string {
  const p = w.player,
    m = minuteOf(w),
    day = dayOf(m);
  if (!open(m)) return "Kıraathane 09:00'da açılır, 23:30'da kapanır.";
  if (id === "cay") {
    if (p.money < KAHVE.tea) return "Bir çay parası bile yok cebinde.";
    p.money = r2(p.money - KAHVE.tea);
    w.tills.kahve = (w.tills.kahve ?? 0) + KAHVE.tea;
    // the first glasses are company; after that it is only tea
    const had = p.done.kahveN && p.done.kahveDay === day ? p.done.kahveN : 0;
    if (had < 3) {
      bump(p, "moral", 1.5);
      bump(p, "sosyallik", 0.3);
    }
    p.done.kahveN = had + 1;
    unwind(p, day);
    if (p.done.kahveDay === day) return "Çayını içtin. Tavla zarlarının sesi, bir de sobanın çıtırtısı.";
    p.done.kahveDay = day;
    return `Çayını içtin. ${rumour(w)}`;
  }
  if (id.startsWith("tavla:")) {
    const stake = Number(id.slice(6));
    if (stake !== 10 && stake !== 50) return "Böyle bir oyun yok.";
    if (p.done.tavlaDay !== day) {
      p.done.tavlaDay = day;
      p.done.tavlaN = 0;
    }
    if ((p.done.tavlaN ?? 0) >= KAHVE.games) return "Bugünlük yeter; tavlacılar da yoruldu.";
    if (p.money < stake) return `Ortaya ${tl(stake)} koyman lazım.`;
    p.done.tavlaN = (p.done.tavlaN ?? 0) + 1;
    const win = rnd(w) < tavlaOdds(p.rpg.attr.zihin);
    p.money = r2(p.money + (win ? stake : -stake));
    train(w, "zihin", win ? 5 : 3);
    bump(p, "moral", win ? 2 : -1);
    unwind(p, day);
    return win ? `Son zarda düşeş geldi; mars ettin. ${tl(stake)} senin.` : `Kapıları tutamadın; ${tl(stake)} gitti. "Bir el daha?" dedi karşındaki.`;
  }
  // the table by the stove: with one's own hand (ui/play/el.ts says how it went), or with one's eyes shut
  if (id.startsWith("bilek") && allHere()) return bilekGures(w, id.startsWith("bilek:") ? Number(id.slice(6)) : null);
  if (id === "okey") {
    if (p.done.okeyDay === day) return "Bugün oynadın; masa dolu.";
    if (p.money < KAHVE.okey) return `Masa parası ${tl(KAHVE.okey)}.`;
    p.money = r2(p.money - KAHVE.okey);
    w.tills.kahve = (w.tills.kahve ?? 0) + KAHVE.okey;
    p.done.okeyDay = day;
    p.done.okey = (p.done.okey ?? 0) + 1;
    bump(p, "sosyallik", 1.2);
    bump(p, "moral", 3);
    unwind(p, day);
    train(w, "karizma", 4);
    // whoever of the tea drinkers is about sits in: they warm to the player
    const mates = w.npcs.filter((n) => n.hidden === null && n.hobbies.includes("tea") && n.act.type !== "work" && Math.abs(n.x - 59.5) < 30).slice(0, 3);
    for (const n of mates) n.rel.player = Math.min(100, (n.rel.player ?? 0) + 3);
    hold(w, "okey", KAHVE.okeyMinutes);
    return mates.length ? `${mates.map((n) => n.title).join(", ")} ile dört el çevirdiniz. Taşların sesi, çay bardaklarının şıkırtısı.` : "Masadakilerle dört el çevirdiniz. Kimse kimsenin adını sormadı; okeyde sorulmaz.";
  }
  return "Bu işlem burada yapılmıyor.";
}
