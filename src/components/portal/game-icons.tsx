import type { ReactNode } from "react";

type IconName = "cete" | "hanedan" | "racon" | "bukucu" | "labirent" | "tek-tas" | "satranc" | "amiral" | "tc-sim" | "devlet" | "tc-sim-devlet" | "hayat" | "apartman" | "kayip-telefon" | "son-100-gun" | "ihtilal" | "son-kasaba" | "veto-h" | "gett-oh" | "esik" | "fetret" | "addicted";
export function GameIcon({ name }: { name: string }) {
  const common = { viewBox: "0 0 64 64", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, focusable: false };
  const devletGlyph = <><path d="M10 52h44M15 52V25h34v27M10 25l22-12 22 12M22 32v13M32 32v13M42 32v13"/><circle cx="20" cy="18" r="3"/><circle cx="44" cy="18" r="3"/><path d="M23 18h18"/></>;
  const icons: Record<IconName, ReactNode> = {
    // İnsan ve gölgesi: içindeki Ses.
    addicted: <><circle cx="24" cy="18" r="7"/><path d="M12 54c0-13 5-22 12-22s12 9 12 22"/><path d="M40 14a6 6 0 1 1 0 12" strokeDasharray="2 3"/><path d="M38 34c6 2 10 9 10 20" strokeDasharray="2 3"/><path d="M41 20h1M46 20h1"/></>,
    // Hilal sancak ve kılıç: taht kavgası.
    fetret: <><path d="M18 54V10"/><path d="M18 12h26l-6 8 6 8H18"/><path d="M33 20a4 4 0 1 0 3 5a3 3 0 1 1-3-5z"/><path d="M40 54l14-22M47 37l5 3"/><path d="M12 54h20"/></>,
    cete: <><path d="M10 53h44M14 53V29l12-8 12 8v24M38 53V25l12-7 4 3v32"/><path d="M31 12l2 5 5 .5-4 3 1 5-4-3-4 3 1-5-4-3 5-.5z"/></>, hanedan: <><path d="M16 25h32l-3-12-7 6-6-8-6 8-7-6zM32 25v20M32 34H20M32 34h12M20 34v10M44 34v10M12 50h40"/></>, racon: <><path d="M12 16h30v14H12zM19 30v22M35 30v22M16 22h18"/><path d="M42 35h12v12H42zM42 39l-6 4 6 1"/></>, bukucu: <><path d="M10 50h44M14 50V28l12-9 12 5 12-8v34M26 28l12-4v26M38 24l12-8"/></>, labirent: <><path d="M12 12h40v40H12zM20 20h24v24H20zM12 28h8M44 36h8M28 12v8M36 44v8"/></>, "tek-tas": <><path d="M32 10c8 0 14 6 14 14v12c0 10-6 18-14 18s-14-8-14-18V24c0-8 6-14 14-14z"/><path d="M24 27h16"/></>, satranc: <><path d="M25 11h14l-3 9 7 8H21l7-8zM26 28l-3 18h18l-3-18M18 52h28"/></>, amiral: <><rect x="12" y="12" width="40" height="40" rx="2"/><path d="M20 44h24M18 36h8M30 32h8M42 28h6"/><circle cx="22" cy="22" r="2"/><path d="M14 50h36"/></>, "tc-sim": <><circle cx="22" cy="18" r="7"/><path d="M10 44c0-8 5-13 12-13s12 5 12 13M39 52V32l10-7 10 7v20M36 52h28M44 38h10M47 35v18M12 56h44"/></>, devlet: devletGlyph, "tc-sim-devlet": devletGlyph, hayat: <><circle cx="32" cy="15" r="6"/><path d="M21 42c0-8 5-13 11-13s11 5 11 13"/><circle cx="32" cy="40" r="19" strokeDasharray="3 5"/></>, apartman: <><path d="M16 54V17h32v37"/><path d="M22 25h6v6h-6zM36 25h6v6h-6zM22 37h6v6h-6zM36 37h6v6h-6z"/><path d="M28 54V44h8v10"/><path d="M10 54h44"/><path d="M46 40h6v8h-6z"/></>, "kayip-telefon": <><rect x="21" y="8" width="22" height="40" rx="4"/><path d="M21 38h22"/><path d="M29 15l-5 9 8 2-6 12"/><path d="M12 19a20 20 0 0 1 8-9" strokeDasharray="3 5"/><path d="M52 19a20 20 0 0 0-8-9" strokeDasharray="3 5"/></>, "son-100-gun": <><rect x="12" y="16" width="40" height="36" rx="3"/><path d="M12 26h40"/><path d="M20 11v8M44 11v8"/><path d="M20 34h14M20 40h9M20 46h4"/></>,
    "son-kasaba": <><path d="M9 53h46M16 53V29l16-10 16 10v24M25 53V39h14v14M21 32h4M39 32h4M32 19V9h12l-3 4 3 4H32"/></>,
    "veto-h": <><path d="M13 29h38v23H13zM21 29V12h23v17M24 19l5 5 9-9M23 37h18M24 44h16"/></>,
    "gett-oh": <><path d="M21 12h22l-4 15 3 17H22l3-17zM17 51h30M26 19h12M25 38h14"/><path d="M43 21h7v12h-10"/></>,
    ihtilal: <><path d="M10 22h35M39 16l6 6-6 6M54 42H19M25 36l-6 6 6 6"/><path d="M28 33c2-8 7-12 14-12l5 5-4 6 5 10M33 35l-5 9M42 33l5 11"/></>,
    esik: <><path d="M8 46c16-10 28 8 48-6"/><path d="M14 40h10M18 34v6M30 38h14M34 32v6M46 34h8"/><path d="M22 28l6-8 6 8"/><path d="M40 22h12v10H40z"/></>,
  };
  return <svg {...common} className="h-8 w-8 shrink-0" role="img" aria-label="">{icons[name as IconName] ?? icons.labirent}</svg>;
}
