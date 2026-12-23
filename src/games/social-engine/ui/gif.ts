/*! gifenc 1.0.3 | MIT | (c) 2017 Matt DesLauriers | see LICENSES.txt */
// Winding pictures on to a GIF. Fetched only when somebody asks for one: nothing else of the game is in this file, so
// that it stays a small parcel of its own.
import { GIFEncoder, applyPalette, quantize, type Rgb } from "gifenc";

export type Reel = {
  /** The picture's own pixels, and how many dots of the GIF each of them takes. */
  w: number;
  h: number;
  scale: number;
  frames: { rgba: Uint8ClampedArray; delay: number }[];
  /** Inks that must come out exactly as they are: lettering stays still from picture to picture. */
  inks: number[];
  /** The light does not change: the colours of the first picture serve for all of them, and what stands still stays still. */
  steady?: boolean;
  /** No more bytes than this. */
  most: number;
};
const breath = (): Promise<void> => new Promise((ok) => setTimeout(ok));

async function wind(r: Reel, colours: number, on: (k: number) => void): Promise<Uint8Array> {
  const { w, h, scale: s } = r,
    gif = GIFEncoder({ initialCapacity: 1 << 20 }),
    shown = new Int32Array(w * h).fill(-1),
    big = new Uint8Array(w * s * h * s);
  let mark = performance.now(),
    first: Rgb[] | null = null;
  for (let i = 0; i < r.frames.length; i++) {
    const { rgba, delay } = r.frames[i];
    if (!first || !r.steady) {
      first = quantize(rgba, colours - 1 - r.inks.length, { format: "rgb565" });
      for (const c of r.inks) first.push([(c >> 16) & 255, (c >> 8) & 255, c & 255]);
    }
    const palette = first.slice(),
      index = applyPalette(rgba, palette, "rgb565"),
      clear = palette.length;
    palette.push([0, 0, 0]);
    // what has not changed since the last picture is left as it was
    for (let p = 0; p < index.length; p++) {
      const q = palette[index[p]],
        c = (q[0] << 16) | (q[1] << 8) | q[2];
      if (shown[p] === c) index[p] = clear;
      else shown[p] = c;
    }
    for (let y = 0; y < h; y++) {
      const row = y * s * w * s;
      for (let x = 0; x < w; x++) big.fill(index[y * w + x], row + x * s, row + x * s + s);
      for (let k = 1; k < s; k++) big.copyWithin(row + k * w * s, row, row + w * s);
    }
    gif.writeFrame(big, w * s, h * s, { palette, delay, transparent: true, transparentIndex: clear, dispose: 1 });
    on((i + 1) / r.frames.length);
    // the page is let breathe every so often: a finger on "never mind" has to be felt
    if (performance.now() - mark > 40) {
      await breath();
      mark = performance.now();
    }
  }
  gif.finish();
  return gif.bytes();
}

/** The whole reel as a GIF, in as many colours as fit into the bytes allowed. */
export async function reel(r: Reel, on: (k: number) => void): Promise<Blob> {
  let out: Uint8Array = new Uint8Array();
  for (const colours of [200, 128, 80, 48, 24]) {
    out = await wind(r, colours, on);
    if (out.length <= r.most) break;
  }
  return new Blob([out as BlobPart], { type: "image/gif" });
}
