// The speech box: the die, the person speaking, the words, and the choices to answer with.
import { MOTION } from "../../render/motion.ts";
import type { World } from "../../core/types.ts";
import { WOMEN, isi } from "../../world/people.ts";
import { icon } from "../icons.ts";
import { allHere } from "../../core/late.ts";
import { goodPic, rollDie } from "../pages.ts";
import { relationship } from "../../sim/people/memory.ts";
import { type Mood, drawFace, faceLook } from "../../render/folk.ts";
import { esc } from "../esc.ts";
import { waveRow } from "../street/quarter.ts";
import { withOdds } from "../odds.ts";

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;

type TalkHooks = {
  dice: (won: boolean) => void;
  voice: (pitch: number) => void;
  still: () => boolean;
  points: (w: World) => Set<string>;
};

/** Each conversation box owns its current sentence, including any wait for a die to land. */
export function createTalk(ui: TalkHooks) {
  let typed = { text: "", shown: 0, at: 0, key: "" };
  /** What the face over the box shows. */
  let face: Mood = "calm";

  function talkUi(w: World, now: number): void {
    const box = $("talk"),
      c = w.convo;
    box.hidden = !c;
    if (!c) {
      if (typed.key) $("die").hidden = true;
      typed.key = "";
      return;
    }
    const n = w.npcs.find((x) => x.id === c.npc)!;
    const key = `${c.npc}:${c.turns}:${c.text}`;
    if (typed.key !== key) {
      // a roll shows on the box itself, and is heard; what came of it stands before the words, on a plate of its own
      const cast = /^🎲 ([^:]+): (tuttu|tutmadı)[.!]?\s*/u.exec(c.text),
        fell = !cast ? "" : cast[2] === "tuttu" ? "ok" : "no",
        plate = $("talk-cast");
      typed = { text: cast ? c.text.slice(cast[0].length) : c.text, shown: 0, at: now, key };
      plate.hidden = !cast;
      plate.style.visibility = "hidden";
      plate.className = fell;
      if (cast) plate.textContent = `${cast[1]} ${cast[2]}`;
      box.dataset.roll = "";
      if (fell) {
        // the words wait for the die to come to rest
        typed.at = Infinity;
        rollDie($("die"), fell === "ok", () => {
          box.dataset.roll = fell;
          plate.style.visibility = "";
          if (typed.at === Infinity) typed.at = performance.now() + MOTION.press / 2;
        });
        ui.dice(fell === "ok");
      } else $("die").hidden = true;
      face = moodOf(c.text, fell);
      // the thing being talked about stands on the box
      const about = c.ad ? w.player.elden.ads.find((a) => a.id === c.ad) : undefined;
      $("talk-thing").hidden = !about;
      if (about) $("talk-thing").innerHTML = goodPic(about.k, 2);
      $("talk-name").textContent = n.title;
      $("talk-role").textContent = isi(n);
      $("talk-rel").textContent = relationship(w, n);
      const point = ui.points(w),
        // a roll's odds stand at the end of the line, in a box of their own
        lines = c.opts.map((o) => /^(?:📖\s*)?(.*?)(?:\s{2}🎲 (.*))?$/su.exec(o.label)!),
        // short ones stand two to a line, long ones and those with odds have a line to themselves (on a phone); so has the odd one out
        long = lines.map(([, says, odds]) => !!odds || says.length > 16);
      if (long.filter((x) => !x).length % 2) long[long.lastIndexOf(false)] = true;
      $("talk-opts").innerHTML = c.opts.map((o, i) => {
        const [, says, odds] = lines[i];
        return `<button type="button" data-opt="${esc(o.id)}" class="${point.has(o.id) ? "lead" : o.id === "bye" ? "out" : ""}${long[i] ? " wide" : ""}">${icon(optIcon(o.id, o.label), 1.5)}<span>${withOdds(odds ? `${says}  🎲 ${odds}` : says)}</span><i class="n">${i + 1}</i></button>`;
      }).join("");
      // and what can be said without a word
      const wordless = !!w.player.mah && allHere() && c.opts.some((o) => o.id === "bye") && c.opts.length > 2;
      $("talk-hal").hidden = !wordless;
      if (wordless) $("talk-hal").innerHTML = waveRow(w, n);
      spell(typed.text, 0);
      if (fell) $("die").style.bottom = `${Math.round(innerHeight - box.getBoundingClientRect().top)}px`; // it lands on the box
    }
    const shown = ui.still() ? typed.text.length : Math.max(0, Math.min(typed.text.length, Math.floor((now - typed.at) / MOTION.speech)));
    if (shown !== typed.shown) {
      // a syllable every few letters, at this neighbour's own pitch; nothing for a pause
      if (Math.floor(shown / 4) !== Math.floor(typed.shown / 4) && /[a-zçğıöşü]/i.test(typed.text[shown - 1] ?? "")) ui.voice(pitchOf(n));
      typed.shown = shown;
      spell(typed.text, shown);
    }
    const speaking = shown > 0 && shown < typed.text.length;
    drawFace($<HTMLCanvasElement>("portrait"), faceLook(n.id, n.look), !ui.still() && now < typed.at ? "startled" : face, speaking ? [1, 2, 1, 0][Math.floor(now / 85) % 4] : 0, !speaking && (now / 3100 + n.age * 0.13) % 1 < 0.05);
  }

  /** Whoever reads faster than it is spelled out can have the whole sentence at once. */
  const spellOut = (): boolean => {
    if (typed.shown >= typed.text.length) return false;
    typed.at = -1e9;
    return true;
  };
  return { talkUi, spellOut };
}

/** Show the first letters of what is being said; the rest is there, unseen, so the box has its full size from the start. */
function spell(text: string, shown: number): void {
  const [, said, rest] = $("talk-text").children;
  said.textContent = text.slice(0, shown);
  rest.textContent = text.slice(shown);
}

/** What the words do to the face that says them. */
export function moodOf(text: string, fell: string): Mood {
  if (fell === "ok") return "glad";
  const t = text.toLocaleLowerCase("tr");
  if (/gözleri doldu|ağla|kırgın|dertli|üzgün|yalnız|ölü|öldü|hastane|mezar|özled|yorgun|kırk bir yıl|içini çekti|sesi titre/.test(t)) return "sad";
  if (/kaşı kalktı|kaşlarını|kızdı|sinir|defol|polis|hesap ver|tehdit|bıçak|geç kald|borcun|sert|ters ters|kovdu|yasak|pahalıdır/.test(t)) return "cross";
  if (/gülümse|güldü|gülüyor|sırıttı|aferin|eline sağlık|sağ ol|teşekkür|afiyet|hoş geldin|günaydın|sevindi|bravo|eyvallah|ne güzel|müesseseden/.test(t)) return "glad";
  return fell === "no" ? "cross" : /\?!|!\?|aa!|ne\?!|vay/.test(t) ? "startled" : "calm";
}
/** Everyone has a voice: higher or lower by who they are, a little lower with the years. */
const pitchOf = (n: { id: string; age: number }): number => {
  let h = 0;
  for (const ch of n.id) h = (h * 31 + ch.charCodeAt(0)) % 97;
  return (WOMEN.has(n.id) ? 330 : 190) * (0.86 + (h / 97) * 0.3) * (1.12 - Math.min(40, Math.max(0, n.age - 20)) * 0.004);
};

/** The picture beside something one can say. */
function optIcon(id: string, label: string): string {
  if (label.includes("🎲")) return "zar";
  const [kind, what] = id.split(":");
  if (kind === "dert") return what === "ver" ? "para" : what === "nasil" ? "konus" : "saglik";
  if (kind === "laf") return what === "yay" ? "haber" : "yildiz";
  if (kind === "tayfa") return "tayfa";
  if (kind === "elden") return what === "bak" ? "mercek" : what === "gel" ? "elden" : what === "iade" ? "yildiz" : "para";
  if (kind === "misafir") return ({ cay: "cay", yemek: "pisir", film: "film", plak: "plak" } as Record<string, string>)[what] ?? "konus";
  return ({ bye: "cik", small: "konus", about: "kisi", news: "haber", buy: "cep", erzak: "tokluk", askida: "tokluk", tezgah: "dukkan", job: "is", pazarIs: "is", shovel: "is", give: "is", sell: "para", rent: "para", treat: "cay", story: "yildiz", love: "saglik", numara: "telefon", yol: "polis" } as Record<string, string>)[kind] ?? "konus";
}
