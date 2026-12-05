# SPEC 03 — About: página `/acerca` del template con formulario de contacto simulado

> **Estado:** Implementada
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-05
> **Objetivo:** Crear la página `/acerca` copiando `about.jsx` de `references/templates/home-about` (sección "Acerca de" y formulario de contacto), con el envío simulado y sin enviar ningún correo real.

## Por qué existe esta spec

La SPEC 02 dejó el enlace `Acerca de` del nav apuntando a `/acerca`, que hoy devuelve 404. El template ya trae la página (`about.jsx` + bloque `ABOUT PAGE` de `styles.css`). Esta spec la porta **sin rediseñar**: la fidelidad visual y de textos al template es un requisito, igual que en las SPEC 01 y 02. La única diferencia funcional es que el formulario no envía nada: simula el éxito y descarta los datos.

## Alcance

**Dentro:**

- Ruta `/acerca` con las dos secciones del template:
  - `▸ ACERCA DE`: título `ACERCA DE ARCADE VAULT`, párrafo de misión y 3 destacados con icono pixel (`HECHO CON ❤️ PARA JUGADORES`, `JUEGOS EN HTML — CORREN EN CUALQUIER NAVEGADOR`, `PROYECTO EN CONSTANTE CRECIMIENTO`).
  - Divisor decorativo de 24 píxeles animados entre las dos secciones.
  - `▸ CONTACTO`: título `CONTÁCTANOS`, texto de introducción, 3 avisos con LED y formulario (`NOMBRE`, `CORREO ELECTRÓNICO`, `MENSAJE`).
- Formulario simulado, igual que el template:
  - Con algún campo vacío (tras `trim()`), el formulario hace `shake` 400 ms y no envía.
  - Con los 3 campos completos, se muestra la terminal `VAULT-OS // TERMINAL` con las líneas de éxito y el nombre en mayúsculas.
  - `ENVIAR OTRO MENSAJE` vuelve al formulario con los campos vacíos.
  - Los datos se descartan: no se guardan en `localStorage` ni en ningún otro sitio.
- El campo de correo conserva `type="email"`, de modo que el navegador valida el formato.
- Animación de aparición al hacer scroll (`.reveal`) reutilizando `components/reveal-observer.tsx`.
- Copiar a `app/globals.css` los bloques CSS de About y contacto que falten, tomados de `references/templates/home-about/styles.css`.
- Textos en español, **copiados tal cual** del template, incluidos `RESPUESTA EN 24-48H` y `MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO`.
- El nav no cambia: ya enlaza a `/acerca` y lo marca activo con `pathname.startsWith("/acerca")`.

**Fuera de alcance (para otras specs):**

- Enviar correos reales: proveedor de correo, API route o Server Action, claves, límites de uso. Esa parte queda sin implementar.
- Guardar los mensajes (`localStorage`, base de datos o cola).
- Validación nueva: mensajes de error por campo, longitud mínima, antispam o captcha.
- Rellenar el nombre con el usuario de la sesión.
- Cambiar el tema visual o las variantes de tema del template.
- Cambiar los textos del template, aunque prometan una respuesta que aún no existe.
- Tests automatizados (no hay runner configurado).

## Modelo de datos

Esta feature no introduce estructuras de datos persistentes ni módulos en `lib/`. El estado del formulario vive solo en el componente de cliente:

```ts
// components/contact-form.tsx (estado local, no se persiste)
interface ContactDraft {
  name: string;
  email: string;
  msg: string;
}
// useState<ContactDraft>, useState<string | null> para `sent` (nombre ya recortado), useState<boolean> para `shake`
```

Convenciones:

- `sent` guarda el nombre recortado con `trim()`. La terminal lo muestra con `toUpperCase()`.
- El `setTimeout` del `shake` se limpia al desmontar el componente.
- La página es estática de servidor. Solo `contact-form.tsx` y `reveal-observer.tsx` son componentes de cliente.
- No se usa `Math.random()`, `Date.now()` ni `cookies()` en el render.

## Plan de implementación

1. **CSS.** Comparar `app/globals.css` con el bloque `/* ===== ABOUT PAGE ===== */` de `references/templates/home-about/styles.css` (líneas 1071 en adelante) y copiar solo lo que falte: `.about-*`, `.highlight*`, `.hl-icon`, `.about-divider`, `.div-bar`, `.div-pixels` (con su `@keyframes`), `.contact-*`, `.tip*`, `.contact-form textarea`, `.shake` (y su `@keyframes`), `.terminal-success`, `.term-bar`, `.term-body`, `.line*`, `.prompt`, `.caret`. Comprobar que `.kicker`, `.pixel`, `.neon-yellow`, `.neon-cyan`, `.field`, `.btn.xl`, `.btn.ghost` y `.fade-in` ya existen. Ejecutar `npm run lint`.
2. **Icono.** Crear `components/highlight-icon.tsx` con los 3 iconos SVG (`HEART`, `BROWSER`, `PLANT`), copiados de `HighlightIcon` en `about.jsx`.
3. **Formulario.** Crear `components/contact-form.tsx` (cliente): estado, validación de campos vacíos, `shake`, terminal de éxito y `ENVIAR OTRO MENSAJE`. Sin llamadas de red. Se puede probar montándolo temporalmente en una página, pero se deja integrado en el paso siguiente.
4. **Página.** Crear `components/about.tsx` (servidor) con hero, destacados, divisor y sección de contacto que incluye `<ContactForm />`. Crear `app/acerca/page.tsx` que renderiza `<About />` y monta `<RevealObserver />` una vez. Leer antes la guía de `node_modules/next/dist/docs/` para páginas y metadatos de Next 16. Comprobar con `npm run dev`: `/acerca` se ve completa y `Acerca de` del nav queda resaltado.
5. **Limpieza.** Verificar que no quedan 404 en `/acerca`, que no hay `fetch` ni envío real en el formulario, y ejecutar `npm run lint` y `npm run build`. Comparar `/acerca` con `references/templates/home-about/arcade-vault-standalone.html` a 1440 px y 390 px (capturas en `.playwright-screenshots/`).

Cada paso deja la app arrancable con `npm run dev`.

## Criterios de aceptación

- [x] `npm run lint` termina sin errores.
- [x] `npm run build` termina sin errores ni avisos de *blocking prerender*.
- [x] `/acerca` ya no devuelve 404 y muestra el título `ACERCA DE ARCADE VAULT` y el párrafo de misión del template.
- [x] Se muestran exactamente 3 destacados, con los textos y colores del template (magenta, cyan, green) y su icono pixel.
- [x] Entre ambas secciones aparece el divisor con 24 píxeles animados.
- [x] La sección de contacto muestra `CONTÁCTANOS`, el texto de introducción y los 3 avisos: `RESPUESTA EN 24-48H`, `SUGERENCIAS BIENVENIDAS`, `SIN SPAM, JAMÁS`.
- [x] El formulario tiene los campos `NOMBRE`, `CORREO ELECTRÓNICO` (`type="email"`) y `MENSAJE`, con los placeholders del template.
- [x] Enviar con cualquier campo vacío o solo con espacios activa la clase `shake` y no muestra la terminal. La clase se quita a los 400 ms.
- [x] Enviar con los 3 campos completos muestra la terminal `VAULT-OS // TERMINAL` con `MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS, <NOMBRE EN MAYÚSCULAS>.`
- [x] `ENVIAR OTRO MENSAJE` vuelve al formulario con los 3 campos vacíos.
- [x] Enviar el formulario no genera ninguna petición de red (pestaña Network vacía) ni escribe en `localStorage`.
- [x] Un correo sin formato válido (p. ej. `abc`) lo detiene la validación nativa del navegador.
- [x] Las secciones con `.reveal` (divisor y contacto) empiezan ocultas y reciben la clase `in` al entrar en pantalla.
- [x] En `/acerca` el enlace `Acerca de` del nav está resaltado en escritorio y en el panel móvil. `Inicio`, `Biblioteca` y `Salón de la Fama` no.
- [x] En ancho móvil (≤ 900 px) el contacto pasa a una columna, y a ≤ 820 px los destacados pasan a una columna.
- [x] En ancho móvil (≤ 768 px) no hay desbordamiento horizontal en `/acerca`.
- [x] La consola del navegador no muestra errores de hidratación en `/acerca`.
- [x] `/` y `/biblioteca` siguen funcionando sin cambios.

## Decisiones tomadas y descartadas

- **Sí:** página en `/acerca`. La ruta ya está en el nav desde la SPEC 02.
- **Sí:** fidelidad visual y de textos al template, como pidió el usuario. Si el trabajo toca UI nueva, se usa `/frontend-design` según `CLAUDE.md`.
- **Sí:** envío simulado sin guardar nada. Decisión del usuario. Mantiene la experiencia del template y no añade persistencia que nadie lee.
- **No:** guardar los mensajes en `localStorage` (`av:v1:contact`). Añade una clave y un esquema sin consumidor.
- **No:** deshabilitar el botón con un aviso de "no disponible". Rompe la fidelidad con el template.
- **Sí:** copiar los textos que prometen respuesta (`RESPUESTA EN 24-48H`, `TE RESPONDEREMOS PRONTO`). Decisión del usuario. La promesa será cierta cuando exista el envío real.
- **No:** corregir esos textos como hizo la SPEC 02 con las cifras sin respaldo. Aquí el usuario prefirió la copia exacta. Se anota como deuda hasta la spec del envío real.
- **Sí:** validación igual que el template: campos vacíos hacen `shake` y el navegador valida el formato del correo. Sin mensajes de error por campo.
- **Sí:** `About` como componente de servidor y solo `ContactForm` y `RevealObserver` en cliente. Es el mismo criterio de la SPEC 02: contenido estático, cliente mínimo.
- **No:** convertir toda la página en componente de cliente para usar el `useEffect` de `reveal` del template. `RevealObserver` ya lo resuelve.
- **Sí:** `HighlightIcon` como componente aparte (`components/highlight-icon.tsx`), igual que `feature-icon.tsx` en la landing.
- **Sí:** limpiar el `setTimeout` del `shake` al desmontar. El template no lo hace y React 19 lo dejaría actualizando estado de un componente desmontado.

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| `.reveal` deja secciones invisibles (`opacity: 0`) si falla el JS. | `RevealObserver` ya existe y está probado en `/`. Se monta una sola vez en `app/acerca/page.tsx`. |
| Clases CSS o `@keyframes` del template que `globals.css` no tiene (`shake`, píxeles del divisor, `caret`). | El paso 1 compara ambos archivos y copia solo lo que falte. Se verifica contra el HTML standalone en el paso 5. |
| El usuario cree que el mensaje llegó, porque la terminal dice `MENSAJE RECIBIDO`. | Aceptado por el usuario hasta la spec del envío real. Queda registrado en Decisiones. |
| Cache Components bloquea el prerender. | La página es estática, sin `Date.now()`, `Math.random()` ni `cookies()`. El estado del formulario está en un componente de cliente. |
| La API de Next 16 difiere de versiones anteriores. | Leer la guía relevante en `node_modules/next/dist/docs/` antes de escribir la ruta, como exige `AGENTS.md`. |

## Qué **no** está en esta spec

- Envío real de correos (proveedor, API o Server Action).
- Guardado o historial de los mensajes enviados.
- Validación adicional, mensajes de error por campo o antispam.
- Cambios al tema visual, a los textos del template o al nav.
- Tests automatizados.

Cada uno de estos puntos, si se aborda, va en su propia spec.
