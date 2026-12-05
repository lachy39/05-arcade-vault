# SPEC 01 — MVP de Arcade Vault: las 5 pantallas del prototipo en Next.js

> **Estado:** Implementado
> **Depende de:** ninguna (el scaffold y los estilos de `app/globals.css` ya existen)
> **Fecha:** 2026-12-05
> **Objetivo:** Portar a Next.js (App Router, TypeScript) las pantallas de `references/templates` (biblioteca, detalle, reproductor, auth y salón de la fama) con datos mock, sesión simulada y puntuaciones guardadas en `localStorage`.

## Por qué existe esta spec

`references/templates` es un prototipo en React con Babel en el navegador, router por hash y estado global en `App`. No sirve como base de producción. Esta spec traduce el prototipo a la arquitectura real del proyecto (Next 16, Cache Components, rutas reales) **sin rediseñar nada**: la fidelidad visual al prototipo es un requisito.

## Alcance

**Dentro:**

- Rutas reales con App Router: `/`, `/juegos/[id]`, `/juegos/[id]/jugar`, `/auth`, `/salon`.
- Barra de navegación (con panel móvil) y pie de página compartidos en `app/layout.tsx`.
- Catálogo de 8 juegos y rankings sembrados como módulos TypeScript.
- Sesión simulada en `localStorage` (usuario, invitado, cerrar sesión).
- Puntuaciones guardadas desde el reproductor en `localStorage` y mezcladas en los rankings del detalle y del salón.
- Reproductor con la simulación del prototipo: puntuación que sube sola, pausa, fin de partida y modal para guardar.
- Estados vacíos y de error: búsqueda sin resultados, juego inexistente (404), invitado sin marca en el salón.
- Uso de las clases CSS existentes en `app/globals.css`. Si falta alguna que el prototipo use, se copia desde `references/templates/styles.css`.
- Textos de interfaz en español, iguales a los del prototipo.

**Fuera de alcance (para otras specs):**

- Juegos jugables reales (Serpentina, Invasores, etc.). Cada uno irá en su propia spec.
- Autenticación real: backend, base de datos, hash de contraseñas, cookies de sesión.
- Login con Google y GitHub. Los botones se muestran pero no hacen nada.
- API o base de datos para juegos y puntuaciones.
- Validación de formularios de auth y verificación de correo.
- Créditos reales: el contador `CRÉDITOS · 03` es decorativo.
- Tests automatizados (no hay runner configurado).
- Internacionalización.

## Modelo de datos

```ts
// lib/games.ts
export type GameColor = "cyan" | "magenta" | "yellow" | "green";
export type GameCategory = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";

export interface Game {
  id: string; // slug de la URL, p. ej. "bloque-buster"
  title: string;
  short: string;
  long: string;
  cat: GameCategory;
  cover: string; // clase CSS, p. ej. "cover-bricks"
  color: GameColor;
  best: number; // mejor puntuación global mock
  plays: string; // texto, p. ej. "12.4K"
}

export const GAMES: Game[]; // los 8 de references/templates/data.jsx, mismos ids y textos
export const CATS: ["TODOS", ...GameCategory[]];
```

```ts
// lib/scores.ts
export interface ScoreRow {
  rank: number;
  name: string;
  score: number;
  date: string; // "dd/mm/yyyy"
}

export interface SavedScore {
  game: string; // Game.id
  name: string; // máx. 10 caracteres, mayúsculas
  score: number;
  at: number; // Date.now()
}

export function seededScores(seed: number, count?: number): ScoreRow[]; // misma lógica que el prototipo
export function mergeRankings(seeded: ScoreRow[], saved: SavedScore[], limit: number): ScoreRow[];
```

```ts
// lib/auth.ts
export interface User {
  name: string; // máx. 10 caracteres, mayúsculas
}
```

Claves de `localStorage` (versionadas):

- `av:v1:user` → `User` serializado, o ausente si no hay sesión.
- `av:v1:scores` → `SavedScore[]` serializado.

Convenciones:

- Fechas en formato `dd/mm/yyyy`. Números con `toLocaleString("es-ES")`.
- El semilla del ranking del detalle es `id.length * 17 + 3` con 10 filas. La del salón es `id.length * 23 + 7` con 12 filas, igual que el prototipo.
- Una lectura corrupta o ausente de `localStorage` se trata como "sin datos", nunca lanza.
- El nivel del reproductor se deriva de la puntuación (`Math.floor(score / 2500) + 1`). No es estado propio.

## Plan de implementación

1. **Datos y utilidades.** Crear `lib/games.ts`, `lib/scores.ts` (con `seededScores` y `mergeRankings`) y `lib/storage.ts` (lectura/escritura segura de las dos claves). Comprobar con `npm run lint` y `npx tsc --noEmit`.
2. **Sesión.** Crear `components/auth-provider.tsx` (cliente, contexto con `user`, `login`, `signOut`). Leer `localStorage` con `useSyncExternalStore` y un snapshot de servidor `null` para evitar errores de hidratación.
3. **Layout compartido.** Crear `components/nav.tsx` (cliente, con panel móvil y enlace activo según `usePathname`) y `components/footer.tsx`. Integrarlos en `app/layout.tsx` dentro de `AuthProvider`, con `<main className="av-main">`. Ejecutar `npm run dev`: se ve el nav y el pie en la página de scaffold.
4. **Biblioteca.** Reemplazar `app/page.tsx` por la biblioteca. Crear `components/game-card.tsx` (efecto tilt) y `components/library.tsx` (cliente: buscador y chips de categoría). Cada tarjeta enlaza a `/juegos/[id]`.
5. **Detalle.** Crear `app/juegos/[id]/page.tsx` con `generateStaticParams`, `params` como `Promise` y `notFound()` si el id no existe. Crear `components/leaderboard.tsx` (cliente) que mezcla el ranking sembrado con `av:v1:scores`. Botones `JUGAR AHORA` y `VOLVER AL VAULT`.
6. **Auth.** Crear `app/auth/page.tsx` y `components/auth-form.tsx` (pestañas entrar/crear, invitado, botones sociales sin acción). Al enviar: `login`, y `router.push("/")`.
7. **Reproductor.** Crear `app/juegos/[id]/jugar/page.tsx` y `components/game-player.tsx` (HUD, CRT, pausa, `FIN`, modal de fin de partida). `GUARDAR PUNTUACIÓN` añade un `SavedScore` a `av:v1:scores`.
8. **Salón de la fama.** Crear `app/salon/page.tsx` y `components/hall-of-fame.tsx` (pestañas por juego, podio, tabla, fila "tu mejor marca"). Mezcla con `av:v1:scores` igual que el detalle.
9. **Limpieza.** Verificar que no quedan restos del scaffold, que los enlaces del nav y los botones de navegación del prototipo funcionan, y ejecutar `npm run lint` y `npm run build`.

Cada paso deja la app arrancable con `npm run dev`. Los pasos 5 a 8 pueden enlazarse a rutas que aún no existen solo si el enlace no se renderiza antes de su paso.

## Criterios de aceptación

- [x] `npm run lint` termina sin errores.
- [x] `npm run build` termina sin errores ni avisos de *blocking prerender*.
- [x] La ruta `/` muestra 8 tarjetas de juego con portada, categoría, descripción y mejor puntuación.
- [x] Escribir "serp" en el buscador deja solo la tarjeta de SERPENTINA.
- [x] El chip `PUZZLE` deja solo la tarjeta de CAÍDA.
- [x] Una búsqueda sin coincidencias muestra el texto `NO HAY RESULTADOS`.
- [x] Pulsar una tarjeta o su botón `JUGAR` navega a `/juegos/<id>`.
- [x] `/juegos/<id>` muestra portada, etiquetas, descripción, estadísticas y 10 filas de ranking.
- [x] `/juegos/no-existe` muestra la página 404.
- [x] `JUGAR AHORA` navega a `/juegos/<id>/jugar`. `VOLVER AL VAULT` navega a `/`.
- [x] En el reproductor la puntuación empieza en 0 y aumenta mientras no hay pausa ni fin de partida.
- [x] `PAUSA` detiene la puntuación y muestra `EN PAUSA`. `REANUDAR` la retoma.
- [x] `FIN` abre el modal `FIN DEL JUEGO` con la puntuación final.
- [x] `JUGAR DE NUEVO` reinicia puntuación, vidas y nivel a 0, 3 y 01.
- [x] `SALIR` navega a `/juegos/<id>`. `VOLVER AL VAULT` navega a `/`.
- [x] Guardar una puntuación muestra `PUNTUACIÓN GUARDADA_` y crea una entrada en `localStorage["av:v1:scores"]`.
- [x] Tras guardar una puntuación que supera a la décima del ranking sembrado, aparece en `/juegos/<id>` y en `/salon` con ese juego seleccionado.
- [x] Recargar la página conserva las puntuaciones guardadas.
- [x] En `/auth`, entrar con usuario `kai` guarda `{ "name": "KAI" }` en `av:v1:user`, redirige a `/` y el nav muestra `KAI ▾`.
- [x] Entrar con el usuario vacío usa el nombre `PLAYER1`. Los nombres se recortan a 10 caracteres.
- [x] `JUGAR COMO INVITADO` redirige a `/` sin crear `av:v1:user`.
- [x] Pulsar `KAI ▾` cierra la sesión: borra `av:v1:user` y el nav vuelve a mostrar `Iniciar Sesión`.
- [x] La sesión persiste tras recargar la página.
- [x] En el reproductor el nombre inicial es el del usuario, o `INVITADO` sin sesión.
- [x] `/salon` muestra podio con los 3 primeros, tabla de 12 filas y una pestaña por cada uno de los 8 juegos.
- [x] En `/salon`, con sesión iniciada y sin puntuaciones propias en el juego elegido, aparece el mensaje `TODAVÍA NO HAS JUGADO ESTE JUEGO`. Con puntuaciones propias aparece la mejor.
- [x] Sin sesión, `/salon` no muestra la sección "tu mejor marca".
- [x] En ancho móvil (≤ 768 px) el botón `≡` abre el panel lateral y pulsar el fondo lo cierra.
- [x] El enlace activo del nav se resalta: Biblioteca en `/`, `/juegos/*`; Salón de la Fama en `/salon`.
- [x] La consola del navegador no muestra errores de hidratación en ninguna de las 5 rutas.
- [x] Con `localStorage` bloqueado o con JSON corrupto, la app sigue funcionando sin sesión y sin puntuaciones propias.

## Decisiones tomadas y descartadas

- **Sí:** App Router con rutas reales. Da URLs compartibles, prefetch y encaja con Cache Components. El hash-router del prototipo se descarta.
- **No:** copiar el prototipo como una sola página cliente. Desaprovecha Next y rompe la navegación nativa.
- **Sí:** sesión simulada en `localStorage`, como el prototipo. Es un MVP y la auth real es un dominio completo aparte.
- **No:** auth real con backend en esta spec. Va en otra spec cuando existan base de datos y sesiones.
- **Sí:** puntuaciones guardadas en `localStorage` y mezcladas en los rankings. Hace que guardar tenga un efecto visible, que el prototipo no tenía.
- **No:** mock puro sin persistencia. Dejaría el flujo "jugar → guardar → ver ranking" sin cerrar.
- **Sí:** claves versionadas `av:v1:*` en lugar de `av_user` y `av_scores` del prototipo. Permite migrar el esquema después.
- **Sí:** reproductor con la simulación del prototipo. Un juego real por spec evita mezclar motores de juego con la maquetación.
- **No:** implementar un juego real aquí (Serpentina u otro). Amplía el alcance en otro dominio.
- **Sí:** el nivel se deriva de la puntuación. El prototipo lo incrementaba con `score % 2500 < 100`, que podía subir varios niveles seguidos.
- **Sí:** las vidas son decorativas y se quedan en 3. La simulación no tiene colisiones que las consuman.
- **Sí:** fidelidad visual al prototipo y reutilización de `app/globals.css`. El diseño ya está decidido. Si el trabajo toca UI nueva, se usa `/frontend-design` según `CLAUDE.md`.
- **Sí:** los ranking del detalle y del salón siguen sembrados de forma determinista, sin `Math.random()` ni `Date.now()` en el render. Evita errores de Cache Components y de hidratación.
- **Sí:** la fila "tu mejor marca" se calcula con datos reales de `localStorage`. La del prototipo era un valor inventado a partir de `rows[5]`.
- **No:** validar formularios de auth. El prototipo acepta cualquier valor y el login es simulado.

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| Leer `localStorage` en el render provoca errores de hidratación. | Usar `useSyncExternalStore` con snapshot de servidor (`null` / `[]`) o leer en `useEffect`. Los componentes que lo usan son de cliente. |
| Cache Components bloquea el prerender por acceso dinámico fuera de `<Suspense>`. | Las páginas son estáticas con `generateStaticParams`. Nada usa `cookies()`, `Date.now()` ni `Math.random()` durante el render. Los datos de cliente se leen tras montar. |
| La API de Next 16 difiere de versiones anteriores (`params` es `Promise`, `LayoutProps`). | Leer la guía correspondiente en `node_modules/next/dist/docs/` antes de escribir cada ruta, como exige `AGENTS.md`. |
| `localStorage` desactivado o JSON corrupto. | `lib/storage.ts` captura errores y devuelve valores vacíos. La app funciona sin persistir. |
| El prototipo usa clases CSS que `globals.css` no tiene. | En el paso que use cada clase, compararla con `references/templates/styles.css` y copiar solo lo que falte. |
| Varias pestañas modifican `av:v1:scores` a la vez. | Se lee y escribe el array completo en cada guardado. Una pérdida puntual es aceptable en un MVP. |

## Qué **no** está en esta spec

- Juegos reales jugables.
- Autenticación real, OAuth con Google o GitHub, o recuperación de contraseña.
- Backend, API o base de datos.
- Créditos reales o monedero.
- Tests automatizados.
- Internacionalización o cambio de idioma.

Cada uno de estos puntos, si se aborda, va en su propia spec.
