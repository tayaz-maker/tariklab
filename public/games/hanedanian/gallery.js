// The pictures of a finished campaign on the page: drawn when somebody asks for
// one, kept while the story and the language stay the same, then handed to the
// share menu of the phone or saved as a file. The drawing itself is in share.js.
import { getLang } from "./i18n.js";
import { PLAYER } from "./state.js";

/** A file name every system takes. */
export const plainName = (name) => name.toLowerCase().replace(/ı/g, "i").replace(/ł/g, "l").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "hane";

export class Gallery {
  /** changed(kind, ready): something about that picture is new. */
  constructor(changed) {
    this.changed = changed;
    this.story = "";
    this.shots = {};
    this.job = null;
  }

  /** The picture of this ending, if there is one already. */
  shot(s, kind) {
    const story = [s.seed, s.year, s.result?.how, s.houses[PLAYER].name, getLang()].join("|");
    if (story !== this.story) {
      this.clear();
      this.story = story;
    }
    return this.shots[kind] || null;
  }

  async make(s, map, kind) {
    const old = this.shot(s, kind);
    if (old?.url || (old && !old.failed)) return;
    this.stop();
    const job = (this.job = new AbortController()),
      shot = (this.shots[kind] = { progress: 0 });
    try {
      const { makeCard, makeFilm, shareText, CARD } = await import("./share.js");
      const step = (part) => {
        shot.progress = part;
        this.changed(kind, false);
      };
      const out = kind === "card" ? { blob: await makeCard(s, map), ...CARD } : await makeFilm(s, map, { step, signal: job.signal });
      if (job.signal.aborted) return;
      const [part, type] = kind === "card" ? ["kart", "png"] : ["100-yil", "gif"];
      shot.file = new File([out.blob], `hanedanian-${plainName(s.houses[PLAYER].name)}-${part}.${type}`, { type: out.blob.type });
      Object.assign(shot, { w: out.w, h: out.h, text: shareText(s), url: URL.createObjectURL(shot.file) });
    } catch (error) {
      if (job.signal.aborted) return;
      console.error(error);
      shot.failed = true;
    }
    if (this.job === job) this.job = null;
    this.changed(kind, true);
  }

  /** Leaves an unfinished picture; the next request starts it again. */
  stop() {
    if (!this.job) return;
    this.job.abort();
    this.job = null;
    for (const [kind, shot] of Object.entries(this.shots)) if (!shot.url) delete this.shots[kind];
  }
  clear() {
    this.stop();
    for (const shot of Object.values(this.shots)) if (shot.url) URL.revokeObjectURL(shot.url);
    this.shots = {};
  }

  /** Whether the device has a share menu that takes such a file; asked with an empty one while the picture is still drawn. */
  canSend(kind) {
    const type = kind === "card" ? "png" : "gif";
    try {
      return !!navigator.canShare?.({ files: [this.shots[kind]?.file || new File([" "], `hanedanian.${type}`, { type: `image/${type}` })] });
    } catch {
      return false;
    }
  }
  /** Opens the share menu. False: the menu refused, the file has to be saved instead. */
  async send(shot) {
    try {
      await navigator.share({ files: [shot.file], title: "HANEDANIAN", text: shot.text });
      return true;
    } catch (error) {
      // Closing the menu is an answer, not a failure.
      return error?.name === "AbortError";
    }
  }
}
