import { GAMES, canonicalPlaySlug } from "@/lib/games";

/** The shelf reads it: the book one played last lies ready. */
export const LAST_GAME_KEY = "tariklab.portal.son";

/** The game that lives at an address, or null: the home page, an unknown address, a game that left the shelves. */
export function gameAt(path: string): string | null {
  const address = path.replace(/\/+$/, "");
  const typed = address.match(/^\/oyna\/([\w-]+)$/)?.[1];
  const slug = typed && canonicalPlaySlug(typed);
  return GAMES.find((game) => game.status === "live" && (game.href === address || game.slug === slug))?.slug ?? null;
}

export function rememberGame(path: string) {
  const slug = gameAt(path);
  if (!slug) return;
  try {
    window.localStorage.setItem(LAST_GAME_KEY, slug);
  } catch {
    /* private mode: nothing is remembered */
  }
}
