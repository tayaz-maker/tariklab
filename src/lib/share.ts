import type { CatalogGame } from "@/lib/games";

/** The site's own address; the workers.dev twin and every alias point here. */
export const SITE = "https://www.tariklab.com";

type Page = { title: string; text: string; path: string; picture?: string };

/** What a link shows when it is shared: title, one line and a picture of 1200 x 630. */
export function shareMeta({ title, text, path, picture = "/og.jpg" }: Page) {
  return [
    { property: "og:site_name", content: "TarikLab" },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: "tr_TR" },
    { property: "og:title", content: title },
    { property: "og:description", content: text },
    { property: "og:url", content: SITE + path },
    { property: "og:image", content: SITE + picture },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}

/** Every live game shows its own door (scripts/ip/render-original-art.mjs). */
export function shareGame(game: CatalogGame) {
  return shareMeta({
    title: game.title,
    text: game.subtitle,
    path: game.href ?? "/",
    picture: game.status === "live" ? `/brand/paylas/${game.slug}.jpg` : undefined,
  });
}

export const canonical = (path: string) => ({ rel: "canonical", href: SITE + path });
