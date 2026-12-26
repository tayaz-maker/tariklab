import { createFileRoute } from "@tanstack/react-router";
import { PortalHome } from "@/components/portal/portal-home";
import { LANG_KEY } from "@/lib/i18n";
import { canonical, shareMeta } from "@/lib/share";

const font = (file: string) => ({
  rel: "preload",
  href: `/brand/yazi/${file}.woff2`,
  as: "font",
  type: "font/woff2",
  crossOrigin: "anonymous" as const,
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: shareMeta({ title: "TarikLab", text: "On bir oyun, hepsi tarayıcıda. Üyelik gerekmez.", path: "/" }),
    links: [
      canonical("/"),
      font("kapi-a"),
      font("ysabeau-a"),
      font("garamond-a"),
      // Back from Sources the books go to their places, so the page is first drawn when the shelves are full.
      { rel: "stylesheet", href: "/brand/gecis.css" },
      { rel: "expect", href: "#active-games", blocking: "render" },
    ],
    // The server writes Turkish. Whoever reads another language does not get to see that first (portal.css).
    scripts: [
      {
        children: `try{var l=localStorage.getItem(${JSON.stringify(LANG_KEY)});if(l==="en"||l==="pl")document.documentElement.lang=l}catch(e){}`,
      },
    ],
  }),
  component: PortalHome,
});
