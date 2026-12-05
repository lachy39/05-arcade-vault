# SPEC 02 — Home: landing page del template en `/` y biblioteca en `/biblioteca`

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-05
> **Objetivo:** Reemplazar la Home actual (que es la biblioteca) por la landing de `references/templates/home-about` en `/`, y mover la biblioteca a `/biblioteca`.

## Por qué existe esta spec

Hoy `/` muestra la biblioteca (buscador, chips y 8 tarjetas). El template nuevo separa **Inicio** (landing de marketing con hero, secciones y llamadas a la acción) de **Biblioteca**. Hacer esto cambia el significado de `/` y obliga a tocar enlaces de la SPEC 01. Por eso se hace en una spec propia y **sin rediseñar**: la fidelidad visual al template es un requisito. El About del template (`about.jsx`) queda para otra spec.

Los criterios de aceptación de la SPEC 01 que dicen que `/` es la biblioteca quedan superados por esta spec. La SPEC 01 no se edita: su estado sigue siendo `Implementado`.

## Alcance

**Dentro:**

- Landing en `/` con las secciones del template: hero con siluetas flotantes, `// 01 ¿POR QUÉ ARCADE VAULT?`, `// 02 JUEGOS DISPONIBLES AHORA`, banda de estadísticas, `// 03 ACTIVIDAD EN VIVO`, `// 04 PRECIOS` (con FAQ) y CTA final.
- Animación de aparición al hacer scroll (clase `.reveal`) con `IntersectionObserver`.
- Biblioteca movida a `/biblioteca` (mismo componente `Library`, sin cambios de diseño).
- Nav con 4 enlaces (escritorio y panel móvil): `Inicio` (`/`), `Biblioteca` (`/biblioteca`), `Salón de la Fama` (`/salon`), `Acerca de` (`/acerca`).
- Enlaces de la SPEC 01 que significaban "biblioteca" apuntan ahora a `/biblioteca`.
- Datos de "Últimas puntuaciones" y "Top jugadores · hoy" como mock estático en `lib/home-data.ts`.
- Copiar a `app/globals.css` los bloques CSS de Home, actividad y precios que falten, tomados de `references/templates/home-about/styles.css`.
- Textos en español, iguales a los del template salvo las correcciones listadas en "Decisiones".

**Fuera de alcance (para otras specs):**

- La página About y su contenido. El enlace `Acerca de` apunta a `/acerca`, que devuelve 404 hasta esa spec.
- Datos reales para la actividad y el top (backend, `localStorage`, rankings sembrados). Son mock fijo.
- Cambiar el tema visual o las variantes de tema del template (`/* Theme variants */`).
- Pagos o planes reales: la sección de precios es solo contenido.
- Rediseñar la biblioteca, el detalle, el reproductor, el salón o la auth.
- Tests automatizados (no hay runner configurado).

## Modelo de datos

```ts
// lib/home-data.ts
import type { GameColor } from "@/lib/games";

export interface LatestScore {
  player: string; // p. ej. "NEONFOX"
  gameId: string; // Game.id; el título se resuelve desde GAMES
  score: number;
  ago: string; // texto fijo, p. ej. "hace 2 min"
  color: GameColor;
}

export interface TopPlayer {
  rank: number;
  player: string;
  score: number;
}

export const LATEST_SCORES: LatestScore[]; // 7 filas, mismos jugadores y puntuaciones que el template
export const TOP_PLAYERS: TopPlayer[]; // 5 filas, mismos que el template
```

Convenciones:

- Los nombres de juego de la actividad salen de `GAMES` por `gameId`, no se escriben a mano. Así siempre coinciden con la biblioteca (`BLOQUE BUSTER`, `CAÍDA`, `GLOTÓN`...).
- Números con `toLocaleString("es-ES")`.
- Los textos de features, estadísticas, precios y FAQ viven en los componentes, no en `lib/`.
- La landing es una página estática de servidor. Solo `reveal-observer.tsx` es componente de cliente.
- No se usa `Math.random()`, `Date.now()` ni `cookies()` en el render.

## Plan de implementación

1. **Mover la biblioteca.** Crear `app/biblioteca/page.tsx` que renderiza `<Library />`. Cambiar a `/biblioteca` los enlaces que significan "biblioteca": `VOLVER AL VAULT` en `components/game-player.tsx` y en `app/juegos/[id]/page.tsx`, y `VOLVER A LA BIBLIOTECA` en `components/hall-of-fame.tsx`. `/` sigue mostrando la biblioteca por ahora. Comprobar con `npm run dev`: `/biblioteca` funciona y los botones navegan a ella.
2. **Nav.** Editar `components/nav.tsx`: añadir `Inicio` y `Acerca de`, `Biblioteca` pasa a `/biblioteca`. `Inicio` activo solo en `/` exacto. `Biblioteca` activo en `/biblioteca` y `/juegos/*`. `Acerca de` activo en `/acerca`. El logo sigue enlazando a `/`. Mismo orden en el panel móvil.
3. **CSS.** Comparar `app/globals.css` con `references/templates/home-about/styles.css` y copiar solo lo que falte: bloque `HOME PAGE` (`.home*`, `.feature-*`, `.mini-*`, `.home-stats`, `.home-final`, `.reveal`), `ACTIVITY` (`.activity-*`, `.ticker`, `.tick-row`, `.top-*`, `.lb-link`, `.live-led`) y `PRICING` (`.pricing-*`, `.price-card`, `.pc-*`, `.faq-*`). Comprobar que las variables (`--gold`, `--silver`, `--bronze`) y los `@keyframes` usados existen. Ejecutar `npm run lint`.
4. **Datos y piezas pequeñas.** Crear `lib/home-data.ts`, `components/floating-silhouettes.tsx` (las 8 siluetas SVG), `components/feature-icon.tsx` (GAMEPAD, FREE, TROPHY, ROCKET) y `components/reveal-observer.tsx` (cliente, añade `.in` a cada `.reveal` visible y se desmonta limpiando el observer).
5. **Landing, parte 1.** Crear `components/home.tsx` con hero, sección `// 01`, sección `// 02` y estadísticas. Las tarjetas mini enlazan con `Link` a `/juegos/<id>` (6 primeros juegos de `GAMES`). Reemplazar `app/page.tsx` por `<Home />`. Comprobar `/`: se ve la mitad superior de la landing.
6. **Landing, parte 2.** Añadir a `components/home.tsx` la sección `// 03` (ticker y top), la `// 04` (precio y FAQ) y el CTA final. Montar `<RevealObserver />` una vez en la página.
7. **Limpieza.** Verificar que no quedan enlaces a `/` con significado de biblioteca. Ejecutar `npm run lint` y `npm run build`. Comparar `/` con `references/templates/home-about/arcade-vault-standalone.html` a 1440 px y 390 px (capturas en `.playwright-screenshots/`).

Cada paso deja la app arrancable con `npm run dev`.

## Criterios de aceptación

- [x] `npm run lint` termina sin errores.
- [x] `npm run build` termina sin errores ni avisos de *blocking prerender*.
- [x] `/` muestra el hero con `EL ARCADE`, `CLÁSICO ESTÁ`, `DE VUELTA` y las 8 siluetas decorativas.
- [x] `▶ EXPLORAR JUEGOS` navega a `/biblioteca`. `✦ CREAR CUENTA` navega a `/auth`.
- [x] La sección `// 01` muestra 4 tarjetas: `JUEGOS CLÁSICOS`, `100% GRATIS`, `LADDER BOARDS`, `SIEMPRE CRECIENDO`, cada una con su icono pixel y color.
- [x] La sección `// 02` muestra exactamente 6 tarjetas mini, con las portadas de los 6 primeros juegos de `GAMES`.
- [x] Pulsar una tarjeta mini navega a `/juegos/<id>`. `VER TODOS LOS JUEGOS →` navega a `/biblioteca`.
- [x] La banda de estadísticas muestra `8` (igual a `GAMES.length`), `4` categorías y `GLOBAL`.
- [x] `// 03` muestra 7 filas en `ÚLTIMAS PUNTUACIONES` y 5 filas en `TOP JUGADORES · HOY`. La primera fila del top tiene estilo dorado.
- [x] Los nombres de juego del ticker coinciden con los títulos de `GAMES`.
- [x] `VER SALÓN →` navega a `/salon`.
- [x] `// 04` muestra `JUGADOR VAULT`, `$0 / SIEMPRE`, 6 ventajas y 3 preguntas de FAQ. `EMPEZAR GRATIS →` navega a `/auth`.
- [x] `INSERTAR MONEDA →` navega a `/biblioteca`.
- [x] Las secciones con `.reveal` empiezan ocultas y reciben la clase `in` al entrar en pantalla al hacer scroll.
- [x] `/biblioteca` muestra la biblioteca de la SPEC 01 sin cambios: buscador, chips y 8 tarjetas.
- [x] El nav muestra `Inicio`, `Biblioteca`, `Salón de la Fama` y `Acerca de`, en ese orden, en escritorio y en el panel móvil.
- [x] `Inicio` está resaltado solo en `/`. `Biblioteca` está resaltado en `/biblioteca` y `/juegos/<id>`.
- [x] `Acerca de` navega a `/acerca`, que muestra la página 404 hasta la spec del About.
- [x] `VOLVER AL VAULT` (detalle y reproductor) y `VOLVER A LA BIBLIOTECA` (salón) navegan a `/biblioteca`.
- [x] Iniciar sesión en `/auth` sigue redirigiendo a `/`.
- [x] En ancho móvil (≤ 768 px) no hay desbordamiento horizontal en `/` y las rejillas colapsan: features a 2 y 1 columna, mini-cards a 3 y 2.
- [x] La consola del navegador no muestra errores de hidratación en `/` ni en `/biblioteca`.

## Decisiones tomadas y descartadas

- **Sí:** landing en `/` y biblioteca en `/biblioteca`. Es la estructura del template y deja `/` como puerta de entrada.
- **No:** landing en `/inicio` con `/` como biblioteca. Dejaría el logo y la entrada principal lejos del template.
- **No:** biblioteca como sección dentro de la landing. Se perdería la página de búsqueda y filtros.
- **Sí:** nav con los 4 enlaces ahora, incluido `Acerca de` → `/acerca` con 404 temporal. Decisión del usuario. La ruta `/acerca` se confirma en la spec del About.
- **Sí:** mock estático en `lib/home-data.ts` para actividad y top. Es determinista y no choca con Cache Components. Los "hace 2 min" quedan fijos.
- **No:** derivar la actividad de `seededScores` o `localStorage`. Añade complejidad y los tiempos habría que inventarlos igual.
- **Sí:** el nombre del juego en el ticker se resuelve desde `GAMES` por id. Evita que los textos se desincronicen de la biblioteca.
- **Sí:** copiar el contenido del template y corregir lo que contradice la app. Correcciones concretas:
  - `12+ JUEGOS` → `8 JUEGOS`, calculado desde `GAMES.length`.
  - `MILES DE PARTIDAS JUGADAS CADA DÍA` → `4 CATEGORÍAS` con subtítulo `ARCADE · PUZZLE · SHOOTER · VERSUS`, calculado desde `CATS`. La cifra original no tiene respaldo (no hay backend).
  - `Arkanoid, Tetris, Snake y muchos más` → `Bloque Buster, Caída, Serpentina y muchos más`. Son los juegos que existen en la app.
  - `Nuevos juegos cada mes` → `Nuevos juegos en camino`. Evita prometer un calendario.
  - El resto de los textos (precio `$0`, FAQ, `GLOBAL RANKING`) se copia tal cual.
- **No:** quitar precios y FAQ. Se mantiene la fidelidad al template.
- **Sí:** el login sigue redirigiendo a `/` (la landing) y no a `/biblioteca`. Es el cambio mínimo y mantiene el criterio de la SPEC 01.
- **Sí:** `Home` como componente de servidor y solo el observador de `.reveal` en cliente. La landing es contenido estático y el cliente se queda mínimo.
- **No:** usar `useReveal()` del template dentro de un componente cliente grande. Obligaría a que toda la landing fuera cliente.
- **Sí:** fidelidad visual al template y reutilización de `app/globals.css`. Si el trabajo toca UI nueva, se usa `/frontend-design` según `CLAUDE.md`.

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| Cambiar el significado de `/` rompe enlaces de la SPEC 01. | El paso 1 mueve la biblioteca y actualiza los enlaces antes de tocar `/`. El paso 7 busca restos con `grep` de `href="/"`. |
| `.reveal` deja las secciones invisibles (`opacity: 0`) si falla el JS. | `RevealObserver` es mínimo y se monta en la página. Con `prefers-reduced-motion` no se aplica la animación (decidir en el paso 3 si basta una media query). |
| Clases CSS o `@keyframes` del template que `globals.css` no tiene (p. ej. el de las siluetas flotantes). | El paso 3 compara ambos archivos y copia solo lo que falte. Se verifica visualmente contra el HTML standalone. |
| Cache Components bloquea el prerender. | La landing es estática, sin `Date.now()`, `Math.random()` ni `cookies()`. El observer se ejecuta en `useEffect`. |
| La API de Next 16 difiere de versiones anteriores. | Leer la guía relevante en `node_modules/next/dist/docs/` antes de escribir cada ruta, como exige `AGENTS.md`. |
| El enlace `Acerca de` lleva a un 404. | Está aceptado por el usuario hasta la spec del About. |

## Qué **no** está en esta spec

- La página About (`/acerca`) ni su contenido.
- Datos reales o dinámicos de actividad y top de jugadores.
- Cambios al tema visual o a las variantes de tema.
- Pagos, planes o suscripciones reales.
- Cambios de diseño en biblioteca, detalle, reproductor, salón o auth.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
