import { memo } from "react";
import { cn } from "@/lib/utils";
import { esyaSvg } from "./esya-cizim";

const hazir = new Map<string, string>();

function esyaUrl(tur: "esya" | "mekan" | "an", id: string, renk: string) {
  const anahtar = `${tur}|${id}|${renk}`;
  let u = hazir.get(anahtar);
  if (!u) {
    u = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100">${esyaSvg(tur, id, renk)}</svg>`)}`;
    if (hazir.size > 240) hazir.clear();
    hazir.set(anahtar, u);
  }
  return u;
}

/** A drawn item (`esya`), place (`mekan`) or pastime (`an`) of the game. */
export const Cizim = memo(function Cizim({
  tur,
  id,
  renk,
  className,
}: {
  tur: "esya" | "mekan" | "an";
  id: string;
  renk: string;
  className?: string;
}) {
  return (
    <img
      src={esyaUrl(tur, id, renk)}
      alt=""
      width={160}
      height={100}
      decoding="async"
      draggable={false}
      className={cn("cete-cizim", className)}
    />
  );
});
