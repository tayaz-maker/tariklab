import { createContext, useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { sayiRenk, type Boya, BOYALAR } from "./renk";
import type { Renk } from "../sehir/ortak";

/** What every screen needs from the frame: the player's paint, and where marks on the city are hung. */
export const SahneBaglami = createContext<{ boya: Boya; renk: Renk; igneler: HTMLElement | null }>({
  boya: BOYALAR[0]!,
  renk: sayiRenk(BOYALAR[0]!.hex),
  igneler: null,
});

export const useSahne = () => useContext(SahneBaglami);

/** Hangs a screen's marks on the city. */
export function Haritaya({ children }: { children: ReactNode }) {
  const { igneler } = useSahne();
  return igneler ? createPortal(children, igneler) : null;
}
