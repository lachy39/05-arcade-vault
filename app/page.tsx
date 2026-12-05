const GAMES = [
  { id: "bricks", name: "Muro Neón", genre: "Rompe ladrillos", desc: "Rebota la bola y derriba el muro antes de que se te escape.", top: "48.200" },
  { id: "tetro", name: "Tetro Vault", genre: "Puzzle", desc: "Encaja las piezas y limpia líneas cada vez más rápido.", top: "132.900" },
  { id: "snake", name: "Serpiente 80", genre: "Clásico", desc: "Come, crece y no choques contigo misma.", top: "9.640" },
  { id: "glot", name: "Glotón", genre: "Laberinto", desc: "Recorre el laberinto, esquiva fantasmas y vacía la pantalla.", top: "86.350" },
  { id: "invaders", name: "Invasores", genre: "Disparos", desc: "Defiende la base de oleadas que bajan cada vez más deprisa.", top: "61.000" },
  { id: "rocas", name: "Rocas", genre: "Espacio", desc: "Pilota tu nave y parte los asteroides sin chocar.", top: "27.480" },
  { id: "rana", name: "Rana Cruce", genre: "Reflejos", desc: "Cruza la carretera y el río sin perder ninguna vida.", top: "15.720" },
  { id: "duelo", name: "Duelo Pixel", genre: "Dos jugadores", desc: "Devuelve la bola y gana el punto al otro lado de la red.", top: "21" },
];

const HALL = [
  { place: "gold", rank: "1º", name: "KIRA", game: "Tetro Vault", score: "132.900" },
  { place: "silver", rank: "2º", name: "NOVA", game: "Glotón", score: "86.350" },
  { place: "bronze", rank: "3º", name: "BYTE", game: "Invasores", score: "61.000" },
];

export default function Home() {
  return (
    <>
      <header className="av-nav">
        <a className="logo" href="#inicio" aria-label="Arcade Vault, inicio">
          <span className="logo-mark" aria-hidden="true" />
          <span className="logo-text">ARCADE VAULT</span>
        </a>
        <nav className="links" aria-label="Principal">
          <a className="active" href="#juegos">Juegos</a>
          <a href="#salon">Salón de la fama</a>
        </nav>
        <span className="spacer" />
        <span className="coin-counter">
          <span className="coin" aria-hidden="true" />
          Crédito 01
        </span>
      </header>

      <main className="av-main" id="inicio">
        <section className="av-hero" aria-labelledby="titulo">
          <h1 id="titulo" className="flicker">ARCADE VAULT</h1>
          <p className="sub">
            Juega, suma puntos y entra en el ranking<span className="blink" aria-hidden="true"> _</span>
          </p>
          <div style={{ marginTop: 36, display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <a className="btn xl pulse" href="#juegos">Elegir juego</a>
            <a className="btn xl ghost" href="#salon">Ver ranking</a>
          </div>
        </section>

        <section id="juegos" aria-labelledby="juegos-titulo" style={{ scrollMarginTop: 80 }}>
          <h2
            id="juegos-titulo"
            className="pixel neon-cyan"
            style={{ maxWidth: 1320, margin: "56px auto 0", padding: "0 32px", fontSize: 16 }}
          >
            Juegos
          </h2>
          <div className="av-grid" style={{ marginTop: 20 }}>
            {GAMES.map((g) => (
              <article className="card" key={g.id}>
                <div className="cover">
                  <div className={`cover-bg cover-${g.id}`} aria-hidden="true" />
                  <span className="label">{g.genre}</span>
                </div>
                <div className="meta">
                  <h3 className="title" style={{ margin: 0 }}>{g.name}</h3>
                  <p className="desc" style={{ margin: 0 }}>{g.desc}</p>
                </div>
                <div className="row">
                  <div className="score-badge">
                    Récord
                    <b>{g.top}</b>
                  </div>
                  <button type="button" className="btn magenta">Jugar</button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="salon" className="av-hall" aria-labelledby="salon-titulo" style={{ scrollMarginTop: 80 }}>
          <div className="hall-head">
            <h2 id="salon-titulo" style={{ fontFamily: "var(--pixel)", fontSize: "clamp(24px, 4.5vw, 44px)", letterSpacing: "0.08em", margin: 0, background: "linear-gradient(180deg, var(--yellow), var(--magenta))", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
              Salón de la fama
            </h2>
            <p>Las mejores puntuaciones de la semana.</p>
          </div>
          <ol className="podium" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {[HALL[1], HALL[0], HALL[2]].map((h) => (
              <li className={`podium-slot ${h.place}`} key={h.place}>
                <div className="rank-num">{h.rank}</div>
                <div className="name">{h.name}</div>
                <div className="date">{h.game}</div>
                <div className="score">{h.score}</div>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer
        style={{ padding: "28px 32px", textAlign: "center", color: "var(--ink-faint)", borderTop: "1px solid var(--line-2)", fontSize: 12 }}
      >
        Arcade Vault. Juega, compite y supera el récord.
      </footer>
    </>
  );
}
