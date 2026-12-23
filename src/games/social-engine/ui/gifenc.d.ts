// gifenc 1.0.3 comes without types; these are the parts of it that ui/gif.ts asks for.
declare module "gifenc" {
  export type Rgb = [number, number, number];
  export function quantize(rgba: Uint8Array | Uint8ClampedArray, most: number, options?: { format?: "rgb565" | "rgb444" }): Rgb[];
  export function applyPalette(rgba: Uint8Array | Uint8ClampedArray, palette: Rgb[], format?: "rgb565" | "rgb444"): Uint8Array;
  export function GIFEncoder(options?: { auto?: boolean; initialCapacity?: number }): {
    writeFrame(index: Uint8Array, width: number, height: number, options?: { palette?: Rgb[]; transparent?: boolean; transparentIndex?: number; delay?: number; repeat?: number; dispose?: number }): void;
    finish(): void;
    bytes(): Uint8Array;
  };
}
