// The pages of Warsaw with a picture at the head of them: the office for foreigners, the registry on its top floor, the notebook of a language. The rooms are
// Astra's (render/varsova); whoever stands in them is put there by the game.
import type { Look, World } from "../../core/types.ts";
import { dayOf, minuteOf, todOf } from "../../core/time.ts";
import { hash } from "../../core/rng.ts";
import { Pix } from "../../render/pix.ts";
import { faceLook } from "../../render/folk.ts";
import { dairePic } from "../../render/varsova/daire.ts";
import { dersPic } from "../../render/varsova/ders.ts";
import { nikahPic } from "../../render/varsova/nikah.ts";
import { burasi, evSemti, ulkesi } from "../../sim/yer.ts";
import { PH, PW, backdrop, keep, stamp } from "../scene.ts";

type Duran = [look: Look, x: number, ayak: number, o?: Parameters<typeof stamp>[4]];
/** Four frames side by side, and those in it moving with them. */
const film = (key: string, oda: (g: Pix, i: number) => void, kisiler: (i: number) => Duran[]): string => `<div class="an-sahne" aria-hidden="true" style="--kare:url(${keep(key, () => {
  const cv = document.createElement("canvas"), c = Object.assign(cv, { width: PW * 4, height: PH }).getContext("2d")!;
  for (let i = 0; i < 4; i++) {
    const g = new Pix(PW, PH);
    oda(g, i);
    c.save();
    c.translate(PW * i, 0);
    c.beginPath();
    c.rect(0, 0, PW, PH);
    c.clip();
    c.drawImage(backdrop(g), 0, 0);
    for (const [look, x, ayak, o] of kisiler(i)) stamp(c, look, x, ayak, o);
    c.restore();
  }
  return cv;
})})"><i></i><i></i><i></i><i></i></div>`;
/** Whoever else is waiting: others every day, and nobody one knows. */
const bekleyen = (w: World, g: number, i: number): Look => {
  const r = (n: number, k: number): number => Math.floor(hash(w.seed ^ g, i, k) * n);
  return { skin: r(3, 31), hair: r(6, 32), style: r(6, 33), top: r(10, 34), bottom: r(5, 35), build: r(3, 36), extra: 0 };
};

/** At the head of the office's page: the door before it opens, the hall, the window when one's number is up; on the day itself, the bread and the salt. */
export function daireBas(w: World, basliklar: string[]): string {
  const p = w.player, m = minuteOf(w), l = p.love, ben = Object.values(p.look).join();
  if (ulkesi(burasi(w)) !== "pl") return "";
  if (l.stage === 4 && dayOf(l.since) === dayOf(m) && ulkesi(evSemti(w)) === "pl") return nikahBas(w, "kapi");
  if (!basliklar.length) return "";
  const sira = p.ucus?.sira?.g === dayOf(m), hal = basliklar[0] === "Liste" ? "liste" : basliklar.includes("Dört numaralı gişe") ? "gise" : basliklar.includes("Salonda") ? "salon" : "pasaport",
    halk = [0, 1, 2].map((i) => bekleyen(w, dayOf(m), i));
  return film(`daire|${hal}|${dayOf(m)}|${+sira}|${ben}`, (g, i) => dairePic(g, hal, i), (i) => hal === "liste"
    ? [[halk[0], 74, 65, { pose: "guard", step: i % 2 }], [halk[1], 128, 66, { dir: 2, flip: true }], [p.look, 52, 67, { dir: 2, flip: true, pose: sira ? "idle" : "talk", step: i % 2 }]]
    : hal === "gise" ? [[halk[2], 138, 67, { dir: 2, flip: true }], [p.look, 92, 67, { dir: 1 }]]
      : hal === "salon" ? [[halk[0], 57, 64, { pose: "sit" }], [halk[1], 108, 64, { pose: "sit" }], sira ? [p.look, 82, 64, { pose: "sit" }] : [p.look, 132, 67, { dir: 2 }]]
        : [[p.look, 94, 67, { dir: 2 }]]);
}
/** The top floor: two at the desk, two on the carpet, two at the door with the confetti still in the air. */
export function nikahBas(w: World, hal: "beyan" | "salon" | "kapi"): string {
  const p = w.player, n = w.npcs.find((q) => q.id === p.love.who);
  if (!n) return "";
  const es = faceLook(n.id, n.look);
  return film(`nikah|${hal}|${n.id}|${Object.values(p.look).join()}|${Object.values(es).join()}`, (g, i) => nikahPic(g, hal, i), (i) => hal === "beyan"
    ? [[p.look, 62, 67, { dir: 1 }], [es, 118, 67, { dir: 1 }]] : hal === "salon" ? [[p.look, 80, 67, { dir: 1 }], [es, 97, 67, { dir: 1 }]] : [[p.look, 82, 67 - (i % 2), {}], [es, 99, 66 + (i % 2), {}]]);
}
/** The notebook: three pictures of the country whose words are in it. It is put away while a question is asked. */
export function dersBas(w: World): string {
  if (w.player.dil?.d) return "";
  const dil = w.player.ucus?.yurt === "pl" ? "tr" : "pl";
  return `<img class="masa" alt="" src="${keep(`ders|${dil}`, () => {
    const g = new Pix(PW, PH);
    dersPic(g, dil);
    return backdrop(g);
  })}" />`;
}
/** Which of the three the registry's own lines are written under. */
export const nikahHali = (w: World): "beyan" | "salon" => ((w.player.ucus?.nikah ?? Infinity) <= minuteOf(w) ? "salon" : "beyan");
