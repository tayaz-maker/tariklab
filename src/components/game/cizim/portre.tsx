import { memo } from "react";
import { cn } from "@/lib/utils";
import { KISILER } from "./kisiler";
import { golgeSvg, portreSvg } from "./portre-cizim";

const hazir = new Map<string, string>();

const url = (ic: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">${ic}</svg>`)}`;

/** Address of a drawn face; the same face in the same light is drawn once. */
export function portreUrl(kim: string, renk: string) {
  const anahtar = `${kim}|${renk}`;
  let u = hazir.get(anahtar);
  if (!u) {
    const k = KISILER[kim];
    const ic = k ? portreSvg(k, renk) : golgeSvg(renk);
    u = url(k?.ayna ? `<g transform="translate(200 0) scale(-1 1)">${ic}</g>` : ic);
    if (hazir.size > 160) hazir.clear();
    hazir.set(anahtar, u);
  }
  return u;
}

/** `kim`: a rival's name, a crew or partner id, or anything else for the player's own hood. */
export const Portre = memo(function Portre({
  kim,
  renk,
  className,
}: {
  kim: string;
  renk: string;
  className?: string;
}) {
  return (
    <img
      src={portreUrl(kim, renk)}
      alt=""
      width={200}
      height={240}
      decoding="async"
      draggable={false}
      className={cn("cete-portre", className)}
    />
  );
});
