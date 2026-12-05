"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { GAMES, getGame } from "@/lib/games";
import { formatDate, mergeRankings, seededScores } from "@/lib/scores";
import { useSavedScores } from "@/lib/use-saved-scores";

const LIMIT = 12;
const pad = (n: number) => String(n).padStart(2, "0");

export function HallOfFame() {
  const { user } = useAuth();
  const saved = useSavedScores();
  const [tab, setTab] = useState(GAMES[0].id);
  const game = getGame(tab) ?? GAMES[0];

  const seeded = useMemo(() => seededScores(tab.length * 23 + 7, LIMIT), [tab]);
  const savedForGame = useMemo(() => saved.filter((s) => s.game === tab), [saved, tab]);
  const rows = useMemo(
    () => mergeRankings(seeded, savedForGame, LIMIT),
    [seeded, savedForGame],
  );

  // Mejor marca propia: puntuaciones guardadas con el nombre de la sesión.
  const mine = useMemo(() => {
    if (!user) return null;
    const own = savedForGame.filter((s) => s.name === user.name);
    if (own.length === 0) return null;
    const best = own.reduce((a, b) => (b.score > a.score ? b : a));
    const all = mergeRankings(seeded, savedForGame, Infinity);
    return {
      rank: all.filter((r) => r.score > best.score).length + 1,
      score: best.score,
      date: formatDate(best.at),
    };
  }, [user, savedForGame, seeded]);

  const [first, second, third] = rows;
  const podium = (r: typeof first, num: string) => (
    <>
      <div className="rank-num" style={num === "01" ? { fontSize: 36, marginTop: 4 } : undefined}>
        {num}
      </div>
      <div className="name">{r.name}</div>
      <div className="score" style={num === "01" ? { fontSize: 20 } : undefined}>
        {r.score.toLocaleString("es-ES")}
      </div>
      <div className="date">{r.date}</div>
    </>
  );

  return (
    <div className="av-hall fade-in">
      <div className="hall-head">
        <h1>SALÓN DE LA FAMA</h1>
        <p className="pixel" style={{ fontSize: 10 }}>
          LOS NOMBRES QUE NUNCA SE BORRAN DE LA PANTALLA
        </p>
      </div>

      <div className="hall-tabs">
        {GAMES.map((g) => (
          <button
            key={g.id}
            className={"chip" + (tab === g.id ? " active" : "")}
            onClick={() => setTab(g.id)}
          >
            {g.title}
          </button>
        ))}
      </div>

      <div className="podium">
        <div className="podium-slot silver">{podium(second, "02")}</div>
        <div className="podium-slot gold">
          <div className="pixel" style={{ fontSize: 9, color: "var(--gold)", letterSpacing: "0.18em" }}>
            CAMPEÓN
          </div>
          {podium(first, "01")}
        </div>
        <div className="podium-slot bronze">{podium(third, "03")}</div>
      </div>

      <div className="hall-table">
        <div className="th">
          <div>RANGO</div>
          <div>JUGADOR</div>
          <div>PUNTUACIÓN</div>
          <div>FECHA</div>
        </div>
        {rows.map((r, i) => (
          <div
            key={`${r.name}-${r.score}-${i}`}
            className={"tr" + (i === 0 ? " top1" : i === 1 ? " top2" : i === 2 ? " top3" : "")}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="rk">#{pad(r.rank)}</div>
            <div className="pl">{r.name}</div>
            <div className="sc">{r.score.toLocaleString("es-ES")}</div>
            <div className="dt">{r.date}</div>
          </div>
        ))}
        {user && (
          <>
            <div className="tr you-label">▸ TU MEJOR MARCA EN {game.title}</div>
            {mine ? (
              <div className="tr you" style={{ animationDelay: `${rows.length * 50 + 50}ms` }}>
                <div className="rk" style={{ color: "var(--yellow)" }}>#{pad(mine.rank)}</div>
                <div className="pl" style={{ color: "var(--yellow)" }}>{user.name}</div>
                <div className="sc" style={{ color: "var(--yellow)", textShadow: "0 0 6px rgba(245,255,0,0.5)" }}>
                  {mine.score.toLocaleString("es-ES")}
                </div>
                <div className="dt">{mine.date}</div>
              </div>
            ) : (
              <div className="tr you" style={{ animationDelay: `${rows.length * 50 + 50}ms` }}>
                <div className="pl" style={{ color: "var(--yellow)", gridColumn: "1 / -1" }}>
                  TODAVÍA NO HAS JUGADO ESTE JUEGO
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <div style={{ textAlign: "center", marginTop: 32 }}>
        <Link href="/biblioteca" className="btn lg">VOLVER A LA BIBLIOTECA</Link>
      </div>
    </div>
  );
}
