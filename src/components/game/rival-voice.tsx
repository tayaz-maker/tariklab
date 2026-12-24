import { useState } from "react";
import { Dugme } from "@/components/game/dugme";
import type { Player, Rival } from "@/game/types";
import { requestRivalLine, rivalFacts, rivalFallbackLine, type VoiceLang } from "@/game/cete-voice";

type Said = { status: "loading" } | { status: "done"; line: string; source: "ai" | "fallback" };

// One line per rival per game day, kept for the page's lifetime only.
const said = new Map<string, Said>();

export function RivalVoice({ rival, player, lang, hoodName }: { rival: Rival; player: Player; lang: VoiceLang; hoodName: string }) {
  const [, rerender] = useState(0);
  if (!rival.alive) return null;
  const key = `${player.gun}:${rival.id}`;
  const entry = said.get(key);
  const pl = lang === "pl";
  const en = lang !== "tr";

  const talk = async () => {
    if (said.get(key)) return;
    said.set(key, { status: "loading" });
    rerender((n) => n + 1);
    const fallback = rivalFallbackLine(rival, player.level, lang, player.gun);
    const result = await requestRivalLine(rivalFacts(rival, player, lang, hoodName), fallback);
    if (said.size > 300) said.clear();
    said.set(key, { status: "done", line: result.line, source: result.source });
    rerender((n) => n + 1);
  };

  return (
    <div className="cete-laf" data-rival-voice={rival.id}>
      {entry?.status === "done" ? (
        <p data-source={entry.source}>“{entry.line}”</p>
      ) : (
        <Dugme tur="cizgi" disabled={!!entry} onClick={talk}>
          {entry?.status === "loading"
            ? pl ? "Słucham…" : en ? "Listening…" : "Dinleniyor…"
            : pl ? "Zagadaj" : en ? "Talk" : "Laf at"}
        </Dugme>
      )}
    </div>
  );
}
