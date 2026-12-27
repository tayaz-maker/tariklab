// Which picture belongs to which way of going, how long it takes to watch, and how far it slides.
import { type Ctx, type Sahne, type Tur } from "./kit.ts";
import { denizde, sehirlerArasi, sokakta, yuruyerek } from "./disari.ts";
import { direksiyonda, misafir, takside } from "./iceri.ts";
import { metroda } from "./metro.ts";
import { metrobuste } from "./metrobus.ts";
import { ucakta } from "./ucak.ts";

/** Seconds from the first picture to the last, and the length of the way in pixels. */
export const SURE: Record<Tur, number> = { metro: 6, metrobus: 6.4, ucak: 60, tramvay: 5.4, otobus: 5.6, dolmus: 5.6, taksi: 5.4, araba: 5.4, motor: 5.2, misafir: 5.8, vapur: 6.2, otogar: 7.4, yaya: 5, tasima: 5.4 };
export const YOLU: Record<Tur, number> = { metro: 2600, metrobus: 2300, ucak: 9000, tramvay: 900, otobus: 1150, dolmus: 1200, taksi: 1500, araba: 1700, motor: 1900, misafir: 1300, vapur: 620, otogar: 3300, yaya: 420, tasima: 1050 };
export function ciz(c: Ctx, q: Sahne): void {
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";
  c.imageSmoothingEnabled = false;
  if (q.tur === "ucak") ucakta(c, q);
  else if (q.tur === "metro") metroda(c, q);
  else if (q.tur === "metrobus") metrobuste(c, q);
  else if (q.tur === "taksi") takside(c, q);
  else if (q.tur === "araba" || q.tur === "motor") direksiyonda(c, q);
  else if (q.tur === "misafir") misafir(c, q);
  else if (q.tur === "vapur") denizde(c, q);
  else if (q.tur === "otogar") sehirlerArasi(c, q);
  else if (q.tur === "yaya") yuruyerek(c, q);
  else sokakta(c, q);
}
