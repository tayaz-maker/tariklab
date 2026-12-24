import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";
// @ts-expect-error JS plugin alongside the TS vite config
import { offlineSwPlugin } from "./scripts/offline-sw-plugin.mjs";
// @ts-expect-error JS build helper alongside the TS config
import { archivedGameSlugs, legacyGamesArchivePlugin } from "./scripts/legacy-games-b.mjs";

export default defineConfig(({ command, isPreview }) => ({
  server: {
    host: "0.0.0.0",
    port: 8080,
    strictPort: true,
  },
  preview: {
    host: "127.0.0.1",
    port: 8081,
    strictPort: true,
  },
  resolve: { tsconfigPaths: true },
  plugins: [
    legacyGamesArchivePlugin(),
    offlineSwPlugin(),
    tailwindcss(),
    tanstackStart(),
    ...(command === "build" || isPreview
      ? [
          nitro({
            publicAssets: [{ dir: "public", ignore: archivedGameSlugs.map((slug: string) => `public/games/${slug}/**`) }],
            // The site lives on Cloudflare Workers. `cloudflare-module` emits
            // `.output/` plus the wrangler config that `wrangler deploy` picks up.
            preset: process.env.NITRO_PRESET || "cloudflare-module",
            cloudflare: {
              wrangler: {
                // MUST match the existing Worker that serves the canonical
                // workers.dev endpoint: tariklab.tayaz29.workers.dev.
                // A mismatched name causes Workers Builds to reject the deploy
                // or publish an unrouted Worker while production stays stale.
                name: "tariklab",
              },
            },
            // Registers server/middleware/*. Nitro v3 defaults serverDir to
            // false, so removing this silently unwires it on deploys.
            serverDir: "./server",
          }),
        ]
      : []),
    viteReact(),
  ],
}));
