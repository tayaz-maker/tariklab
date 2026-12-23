// Handing a picture over. On a telephone that is the telephone's own sheet, with everybody one might send it to; on a desk
// it is a file. The picture is always made first and shown, so that the press that sends it does nothing but send it:
// a browser only opens its sheet for a finger that has just come down.
import type { World } from "../core/types.ts";
import { legendOf } from "../sim/legend.ts";
import { clip, lifeCard, lifeReel, type Clip } from "./share.ts";
import { icon } from "./icons.ts";

type Kind = "kart" | "film" | "foto" | "gif";
type Made = { file: File; url: string; w: number; h: number };
const PLACE = "tariklab.com/oyna/social-engine";
/** What is on the table to be sent: a life (card and film), or a photograph just taken (still and moving). */
const table: { of: "omur" | "foto"; kind: Kind; made: Partial<Record<Kind, Made>>; k: number; busy: Kind | ""; said: string; name: string; text: string; take: Clip | null; run: number } = {
  of: "omur", kind: "kart", made: {}, k: 0, busy: "", said: "", name: "", text: "", take: null, run: 0,
};
const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
/** A file name a telephone, a desk and an old printer can all live with. */
const plain = (t: string): string =>
  t.toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, (c) => "cgiosuaiu"["çğıöşüâîû".indexOf(c)]).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "daramcik";
const KINDS: Record<Kind, { tab: string; type: string; ext: string; wait: string }> = {
  kart: { tab: "Kart", type: "image/png", ext: "png", wait: "Kart basılıyor…" },
  film: { tab: "GIF", type: "image/gif", ext: "gif", wait: "Günler sayılıyor…" },
  foto: { tab: "Fotoğraf", type: "image/png", ext: "png", wait: "Fotoğraf yıkanıyor…" },
  gif: { tab: "GIF", type: "image/gif", ext: "gif", wait: "Kareler diziliyor…" },
};

/** Whether this device has a sheet of its own that takes a picture. */
export function canHand(f: File): boolean {
  try {
    return typeof navigator.share === "function" && !!navigator.canShare?.({ files: [f] });
  } catch {
    return false;
  }
}
function save(m: Made): void {
  const a = document.createElement("a");
  a.href = m.url;
  a.download = m.file.name;
  document.body.append(a);
  a.click();
  a.remove();
}
/** Clear the table: whatever was being made for it is let go. */
export function sendingOver(): void {
  table.run++;
  for (const m of Object.values(table.made)) URL.revokeObjectURL(m.url);
  Object.assign(table, { made: {}, busy: "", k: 0, said: "", take: null });
}
export function sendLife(w: World): void {
  sendingOver();
  const L = legendOf(w);
  Object.assign(table, { of: "omur", kind: "kart", name: `${plain(w.player.name)}-${L.days}-gun`, text: `${w.player.name}, ${L.title}. Daramcık'ta ${L.days} gün. ${PLACE}` });
}
export function sendPhoto(still: Blob, take: Clip, kind: "foto" | "gif"): void {
  sendingOver();
  Object.assign(table, { of: "foto", kind, name: `daramcik-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}`, text: `Daramcık. ${PLACE}`, take });
  put("foto", still);
}
function put(kind: Kind, blob: Blob): void {
  const file = new File([blob], `${table.name}.${KINDS[kind].ext}`, { type: KINDS[kind].type });
  table.made[kind] = { file, url: URL.createObjectURL(blob), w: 0, h: 0 };
}

/** Make whatever is looked at and is not there yet. `drawn` is told when there is something new to show. */
export async function sendingWork(w: World, drawn: () => void): Promise<void> {
  const kind = table.kind,
    run = table.run;
  if (table.made[kind] || table.busy || table.said) return;
  const mine = (): boolean => run === table.run;
  Object.assign(table, { busy: kind, k: 0, said: "" });
  drawn();
  await new Promise((ok) => setTimeout(ok, 60)); // the page is drawn before the work begins
  if (!mine()) return;
  try {
    let blob: Blob;
    if (kind === "kart") blob = await lifeCard(w);
    else {
      const step = (from: number, span: number) => (k: number): void => {
          if (!mine()) throw new Error("let go");
          table.k = from + span * k;
          bar();
        },
        [{ reel }, film] = await Promise.all([import("./gif.ts"), kind === "film" ? lifeReel(w, step(0, 0.4)) : clip(table.take!, step(0, 0.4))]);
      blob = await reel(film, step(0.4, 0.6));
    }
    if (!mine()) return;
    put(kind, blob);
  } catch (e) {
    if (!mine()) return;
    table.said = navigator.onLine === false ? "Bağlantı yok; GIF ustası yola çıkamadı. Sonra yeniden dene." : `Olmadı: ${e instanceof Error ? e.message : "bilinmeyen bir sebep"}.`;
  }
  table.busy = "";
  drawn();
  // another tab was pressed while this one was being made
  if (table.kind !== kind) void sendingWork(w, drawn);
}
const bar = (): void => {
  const i = document.querySelector<HTMLElement>("#panel .send .bar i");
  if (i) i.style.transform = `scaleX(${table.k.toFixed(3)})`;
};
const kb = (n: number): string => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(n / 1000))} KB`);

export function sendPage(): string {
  const { kind, made, busy, said, of } = table,
    m = made[kind],
    tabs: Kind[] = of === "omur" ? ["kart", "film"] : ["foto", "gif"],
    hand = !!m && canHand(m.file),
    touch = matchMedia("(pointer: coarse)").matches;
  const share = `<button data-send="paylas" class="${hand && touch ? "primary" : ""}">${icon("paylas", 1.25)} Paylaş</button>`,
    keep = `<button data-send="indir" class="${hand && touch ? "" : "primary"}">${icon("indir", 1.25)} İndir</button>`;
  return `<div class="sheet card send ${of}"><h2>${of === "omur" ? "Bir ömür Daramcık" : "Fotoğraf"}</h2>
    <div class="tabs" role="tablist">${tabs.map((k) => `<button role="tab" data-send="${k}" class="${k === kind ? "on" : ""}" aria-selected="${k === kind}">${KINDS[k].tab}</button>`).join("")}</div>
    <div class="pane ${of}">${m ? `<img src="${m.url}" alt="${esc(table.text)}" />` : said ? `<p role="alert">${esc(said)}</p>` : `<div class="wait"><p role="status">${KINDS[busy || kind].wait}</p><span class="bar"><i style="transform:scaleX(${table.k.toFixed(3)})"></i></span></div>`}</div>
    <div class="menu">${m ? (hand ? (touch ? share + keep : keep + share) : keep) : said ? `<button data-send="${kind}" class="primary">Yeniden dene</button>` : ""}<button data-a="close">Kapat</button></div>
    <p class="note" role="status">${m ? (said ? esc(said) : `${kb(m.file.size)}`) : "&nbsp;"}</p></div>`;
}
/** A press on the sheet. True if there is something else to show now. */
export function sendPress(code: string, drawn: () => void): boolean {
  const m = table.made[table.kind];
  if (code in KINDS) {
    if (table.kind === code && m) return false;
    table.kind = code as Kind;
    table.said = "";
    return true;
  }
  if (!m) return false;
  if (code === "indir") {
    save(m);
    table.said = "İndirildi.";
    return true;
  }
  if (code === "paylas") {
    navigator.share({ files: [m.file], title: "Bir ömür Daramcık", text: table.text }).then(
      () => (table.said = "Yola çıktı."),
      (e: unknown) => {
        // backing out of the sheet is not an error; a browser that will not open it gets the file instead
        if (e instanceof DOMException && e.name === "AbortError") return;
        save(m);
        table.said = "Paylaşma açılmadı; dosya olarak indirildi.";
      },
    ).then(drawn);
  }
  return false;
}
