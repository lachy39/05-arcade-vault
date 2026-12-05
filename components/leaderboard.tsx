"use client";

import { useMemo } from "react";
import { mergeRankings, seededScores } from "@/lib/scores";
import { useSavedScores } from "@/lib/use-saved-scores";

const LIMIT = 10;

export function Leaderboard({ gameId }: { gameId: string }) {
  const saved = useSavedScores();
  const seeded = useMemo(() => seededScores(gameId.length * 17 + 3, LIMIT), [gameId]);
  const rows = useMemo(
    () =>
      mergeRankings(
        seeded,
        saved.filter((s) => s.game === gameId),
        LIMIT,
      ),
    [seeded, saved, gameId],
  );

  return (
    <div className="leaderboard">
      <h3>MEJORES PUNTUACIONES</h3>
      {rows.map((r, i) => (
        <div
          key={`${r.name}-${r.score}-${i}`}
          className={"lb-row" + (i === 0 ? " top1" : i === 1 ? " top2" : i === 2 ? " top3" : "")}
        >
          <div className="rk">#{String(r.rank).padStart(2, "0")}</div>
          <div className="pl">
            {r.name}
            <div style={{ fontSize: 10, color: "var(--ink-faint)", letterSpacing: "0.1em" }}>
              {r.date}
            </div>
          </div>
          <div className="sc">{r.score.toLocaleString("es-ES")}</div>
        </div>
      ))}
    </div>
  );
}
