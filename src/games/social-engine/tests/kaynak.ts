// The files of a layer, whichever folder they lie in: for the tests that read the source itself. A file in a new folder is read like any other.
import { readdirSync } from "node:fs";
import { join } from "node:path";

export const SRC = new URL("..", import.meta.url).pathname;
/** Every file under core, world, sim, render or ui, by its name from there ("money/bills.ts"). */
export const dosyalar = (layer: string): string[] =>
  readdirSync(join(SRC, layer), { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => join(f.parentPath, f.name).slice(join(SRC, layer).length + 1))
    .sort();
