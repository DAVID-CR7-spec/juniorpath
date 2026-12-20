# Candidato: catálogo de retos + sandbox de evaluación

Objetivo: completar lo que ve el usuario con rol Candidato tomando los mockups `Retos tecnicos.jpeg`
(catálogo) y `sandbox de evaluacion y resultados.jpeg` (sandbox + resultados), con etiquetas en
español y **solo datos reales de la API**. Frontend puro (`frontend/index.html`, `frontend/js/app.js`,
`frontend/css/styles.css`); sin cambios de backend ni de schema. Runner de verificación:
`node --check frontend/js/app.js` + chequeo estático de ids/`els`/vistas + lectura de los archivos
servidos en `http://localhost:3000`.

## Specs

### S1 — Catálogo de Retos Técnicos (mockup `Retos tecnicos.jpeg`)

La vista `viewRetos` para Candidato debe verse como el mockup:

- Buscador con placeholder literal: `Buscar retos, tecnologías, palabras clave...`
- Chips de filtro: `Todos`, `Básico`, `Intermedio`, `Avanzado` y un chip por cada
  `lenguajeObjetivo` distinto existente en los datos reales (en el seed: `Node.js`, `MySQL`,
  `JavaScript`; nunca valores inventados ni fijos en el HTML).
- Encabezado literal `Catálogo de Retos Técnicos` y contador `N retos disponibles` donde `N` es el
  número real de retos visibles (`state.challenges` filtrado). El mockup pinta `74 retos disponibles`;
  ese número es un ejemplo, no un requisito.
- Tarjeta de reto con: título; chip de estado (`Activo`); chip(s) de tecnología; chip
  `Dificultad: Básico` (o `Intermedio` / `Avanzado`); `Puntaje Mínimo: 70/100`;
  `Empresa: Tech Solutions B2B` usando `empresaNombre` real; botón `Resolver Reto`.
- **Omitidos por decisión del usuario** (no existen en la API): el contador de envíos por tarjeta
  (el mockup pinta `42 envíos`) y el pie `Insignia asociada` con su icono.

### S2 — Sandbox de Evaluación (mockup `sandbox de evaluacion y resultados.jpeg`)

Nueva sub-vista `viewSandbox` alcanzada desde `Resolver Reto`, con miga de pan
`Retos Técnicos / <título del reto> / Sandbox de Evaluación`. No entra en el sidebar: sigue siendo
una pantalla dentro de la sección de retos.

Panel izquierdo:

- Título `Reto: <título>`.
- Chips: `Dificultad: <nivel>`, `Puntaje Mínimo: <n>/100`, `Tecnología: <lenguajeObjetivo>`.
- Descripción del reto.
- Editor de código con numeración de líneas al margen (como el mockup) precargado con
  `codigoFuente` si ya se envió una solución, o vacío si no.
- Botón `Enviar Solución`. **Omitido por decisión del usuario**: `Ejecutar Pruebas`
  (no existe endpoint de ejecución de pruebas en `backend/src`).

Panel derecho (solo con datos reales de `GET /api/submissions/me`):

- Tarjeta de resultado: `<Estado> — <puntaje>/100` usando `estado` y `puntaje` reales
  (el mockup pinta `Aprobado — 88 / 100`). Si el envío está `Pendiente`, se muestra
  `Pendiente de revisión` **sin puntaje**, porque el backend inserta `puntaje 0.00` por defecto
  (`submissionService.js:73`) y mostrar `0/100` sería engañoso.
  **Omitido por decisión del usuario**: la línea `Pruebas automáticas superadas con éxito (5/5 tests pasados)`.
- Tarjeta `Análisis IA` con el texto libre de `analisisIa`. **Sin** el sufijo `— Gemini` del mockup:
  `analisis_ia` lo escribe a mano la empresa durante la revisión (`submissionService.js:188-204`),
  no hay integración con Gemini ni generación automática. Si `analisisIa` viene vacío: `Sin análisis IA todavía.`
- Tarjeta `Insignia Obtenida — <título>` **solo cuando** `estado === 'Aprobado'`, con sello
  (`.badge-seal`, ya existente), `Emitida: <fechaEnvio>` y botón `Compartir Insignia`.
  **Omitidos por decisión del usuario**: la imagen de insignia (no hay assets) y el
  `Código de Verificación: JP-ND-88X72` (no existe en ningún endpoint).
- Si el candidato todavía no envió solución: estado vacío que invita a enviarla.

### S3 — Regla de datos (decisión del usuario, verbatim)

> "Solo lo real, omito el resto (Recomendado)"

Ningún número, código, imagen, conteo o prueba se inventa. Todo lo que se pinta sale de
`state.challenges`, `state.submissions`, `state.profile` o `state.user`.

### S4 — Flujo y preservación de funcionalidad

- `Resolver Reto` abre el sandbox con el reto precargado (mismo comportamiento que hoy al
  precargar `#submissionRetoId` y enfocar el código).
- El formulario de envío (`#submissionForm`, `#submissionAlert`, `#submissionRetoId`,
  `#submissionCodigo`) **se muda al sandbox conservando sus IDs y todos sus manejadores**,
  para no romper el manejo de errores/alertas existente. `viewFeedback` queda como listado de
  envíos y su análisis.
- La miga de pan `Retos Técnicos` vuelve al catálogo.
- La búsqueda y los chips de filtro del catálogo funcionan sobre los hijos de `#challengeList`.

### S5 — Compartir insignia

`Compartir Insignia` usa `navigator.share` cuando exista; si no, copia el enlace al portapapeles
y muestra el toast existente. Nunca inventa una URL de certificado.

### S6 — Los demás roles no se rompen

- `Empresa_B2B` conserva crear, editar y eliminar retos y su formulario.
- `Entidad_B2G` y `Administrador` siguen en solo lectura.
- El catálogo (buscador, chips, encabezado, contador) se comparte entre roles porque es la misma
  vista; el botón `+ Nuevo Reto` del mockup es de la organización, no del candidato, y solo se
  muestra para `Empresa_B2B` como atajo al formulario ya existente (sin ocultarlo: cero regresión).

## Tasks

- T1 · S1, S6 · inline · catálogo: buscador, chips de filtro derivados, encabezado con contador y
  tarjetas al estilo del mockup · completada
- T2 · S2, S4, S5 · inline · sub-vista sandbox: miga de pan, panel izquierdo con editor numerado,
  mudanza del formulario de envío y panel derecho de resultados/IA/insignia · completada
- T3 · S1-S6 · inline · verificación: `node --check`, chequeo estático de ids/`els`/vistas,
  archivos servidos byte a byte y revisión de regresiones en B2B/B2G/Admin · completada

## Log

- L1 · 2026-12-20 · Petición original del usuario, verbatim:
  "ok quiero que tomando esos dos archivos terminemos el apartado de lo que veria el usuario con rol de candidato junior"
  (adjuntos: `Retos tecnicos.jpeg` y `sandbox de evaluacion y resultados.jpeg`).
- L2 · 2026-12-20 · Decisión del usuario sobre los 6 elementos del mockup sin respaldo en la API,
  verbatim: "Solo lo real, omito el resto (Recomendado)".
  Quedan omitidos: contador de envíos por reto, `5/5 tests pasados`, código de verificación,
  imagen de insignia, `Insignia asociada` y el botón `Ejecutar Pruebas`.
- L3 · 2026-12-20 · Evidencia: `analisis_ia` es texto libre escrito por la empresa en
  `updateOrgSubmission` (`backend/src/services/submissionService.js:188-204`); no hay integración
  Gemini. Nuevo envío nace en `Pendiente` con `puntaje 0.00` y `analisis_ia NULL` (`:71-75`).
  No existe ningún endpoint de ejecución de pruebas en `backend/src`.
- L4 · 2026-12-20 · T1+T2 implementados en `frontend/index.html`, `frontend/js/app.js` y
  `frontend/css/styles.css`. El formulario de envío se mudó al sandbox conservando sus IDs;
  `showSubmissionAlert`/`clearSubmissionAlert` escriben en `#submissionAlert` y `#sandboxAlert`.
- L5 · 2026-12-20 · T3 verificación observada:
  - `node --check frontend/js/app.js` → OK.
  - Chequeo estático: 0 `els` sin definir, 0 ids de JS ausentes en HTML, 0 ids duplicados,
    7 vistas coherentes entre HTML/`VIEW_IDS`/`data-view`, etiquetas balanceadas,
    `submissionForm`/`submissionAlert`/`submissionCodigo`/`submissionRetoId` exactamente 1 vez,
    sin restos de `switchView('feedback')`, `Gemini`, `Ejecutar Pruebas`.
  - Harness lógico (vm con stubs de DOM): 4 roles con comportamiento correcto (Candidato ve
    `Resolver Reto`; B2B ve formulario + `+ Nuevo Reto`; B2G/Admin solo lectura), chips de
    tecnología derivados (`MySQL`, `Node.js`), filtros Básico=1/Avanzado=1/tech mysql=2/Todos=3,
    búsqueda `mysql`=2 y sin resultados con mensaje, sandbox nuevo sin código, aprobado
    `Aprobado — 88 / 100` + `Emitida: 08/12/2026` + `Compartir Insignia`, pendiente
    `Pendiente de revisión` sin puntaje, reprobado con puntaje, reto inexistente →
    `Reto no disponible`; sin `Gemini`, sin código de verificación, sin `5/5`, sin contador de envíos.
  - Archivos servidos en `http://localhost:3000` byte a byte idénticos al disco
    (index 41660 B, app.js 61688 B, styles.css 7260 B).
  - Corrección post-harness: fecha de insignia/envío con `formatDate` (dd/mm/aaaa) en vez de
    `formatMonth`, para coincidir con el mockup.
- L6 · 2026-12-20 · Cierre T1-T3. `Risk: 6` (frontend sin suite de tests; verificación por
  `node --check`, chequeo estático, harness de lógica y lectura de servidos).
