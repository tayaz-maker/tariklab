import { useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { rememberGame } from "@/lib/last-game";

/** Whatever door a game is entered by, its book lies ready on the shelf: a cover, a shared link, a typed address, the way back. */
export function LastGame() {
  const path = useRouterState({ select: (state) => state.location.pathname });
  useEffect(() => rememberGame(path), [path]);
  return null;
}
