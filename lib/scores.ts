export interface ScoreRow {
  rank: number;
  name: string;
  score: number;
  date: string; // "dd/mm/yyyy"
}

export interface SavedScore {
  game: string;
  name: string;
  score: number;
  at: number;
}

const PLAYERS = [
  "PX_KAI", "NEONFOX", "Z3R0COOL", "M00NRYU", "VAULT_07", "GLITCHA",
  "ATARI_KID", "CYBER_LU", "MAGENTA88", "SCANLINE", "BIT_LORD", "ARKADYA",
  "DROID_X", "RGB_QUEEN", "PIXEL_DAD", "RETROVIRA", "VECTORX", "JOY_STK",
];

/** Ranking determinista: misma semilla, mismas filas. No usa Math.random ni Date. */
export function seededScores(seed: number, count = 12): ScoreRow[] {
  let s = seed;
  const rand = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const used = new Set<string>();
  const rows: ScoreRow[] = [];
  for (let i = 0; i < count; i++) {
    let name: string;
    do {
      name = PLAYERS[Math.floor(rand() * PLAYERS.length)];
    } while (used.has(name) && used.size < PLAYERS.length);
    used.add(name);
    const base = Math.floor(50000 + rand() * 250000);
    const score = base - i * Math.floor(2000 + rand() * 4000);
    const day = String(1 + Math.floor(rand() * 28)).padStart(2, "0");
    const mon = String(1 + Math.floor(rand() * 12)).padStart(2, "0");
    rows.push({ rank: i + 1, name, score: Math.max(score, 1000), date: `${day}/${mon}/2026` });
  }
  return rows.sort((a, b) => b.score - a.score).map((r, i) => ({ ...r, rank: i + 1 }));
}

export function formatDate(at: number): string {
  const d = new Date(at);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
}

/**
 * Mezcla el ranking sembrado con las puntuaciones guardadas (ya filtradas por juego),
 * ordena de mayor a menor, recorta a `limit` y renumera el rango.
 */
export function mergeRankings(seeded: ScoreRow[], saved: SavedScore[], limit: number): ScoreRow[] {
  const savedRows: ScoreRow[] = saved.map((s) => ({
    rank: 0,
    name: s.name,
    score: s.score,
    date: formatDate(s.at),
  }));
  return [...seeded, ...savedRows]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r, i) => ({ ...r, rank: i + 1 }));
}
