# PUDUNARDO · Uzael Games

Arcade de supervivencia sin combate en la selva valdiviana. Explora con un pequeño pudú, recolecta alimentos, mejora tus instintos y escapa de zorros, perros asilvestrados, güiñas y pumas.

## Ejecutar

Requiere **Node.js 22** y npm. Phaser está fijado a **4.2.1**; el lockfile fija las dependencias.

```sh
npm ci
npm run dev
```

Abre **http://127.0.0.1:5173**. No necesitas cuenta, variables de entorno ni conexión con Supabase para jugar. El arranque inicial requiere servir los archivos del proyecto; no se incluye un service worker para instalación sin internet. Las fuentes web son opcionales y tienen fuentes de sistema como alternativa.

```sh
npm run typecheck  # TypeScript
npm test           # Simulación + migración/RLS en PostgreSQL embebido
npm run build      # Compilación para producción en dist/
npm run preview    # Previsualizar dist/
npm run test:browser # Chrome instalado: escritorio + móvil táctil
```

Las pruebas de navegador usan Chrome mediante Playwright; si no está instalado, instala Chromium con `npx playwright install chromium` y cambia `channel: 'chrome'` en `playwright.config.ts`. Las capturas se escriben en `test-results/`.

## Cómo jugar

- **WASD o flechas:** movimiento en ocho direcciones, con diagonal normalizada.
- **Shift:** carrera; consume resistencia. Al agotarse debes recuperar al menos un 25% para volver a correr.
- **Escape o P:** pausa. Cambiar de pestaña también pausa automáticamente.
- Acércate a un alimento para comerlo. Cada especie aporta XP diferente y vuelve a crecer después de su propio intervalo.
- Cada nivel ofrece tres mejoras aleatorias y pausa el tiempo hasta que elijas una.
- Camina entre helechos, quila, nalcas y arbustos para esconderte. El HUD confirma el estado. Correr te expone.
- Los depredadores anuncian el peligro con una alerta. Usa tu carrera con cuidado; los ataques del puma tienen una anticipación más larga y recuperación.
- En pantallas táctiles aparecen botones de dirección y carrera. El sonido es opcional y se activa con el botón superior.

| Nivel | Amenaza nueva |
| --- | --- |
| 1 | Exploración sin depredadores |
| 2 | Zorro: patrulla y persecución corta |
| 3 | Perro: persecución persistente y posibles grupos |
| 4 | Güiña: emboscada a corta distancia |
| 5 | Puma: acecho, alerta y aceleración |
| 6+ | Mayor presión de aparición y velocidad |

La puntuación es `XP total × 10 + segundos de supervivencia × 3`, redondeada hacia abajo. Los récords locales viven en este navegador y no se consideran verificados.

## Arquitectura

```text
src/
  game/
    assets/               # Claves estables y generadores de pixel art
    config/               # Apollo, alimentos, depredadores y equilibrio
    entities/types.ts     # Estado serializable, entradas y eventos
    scenes/ForestScene.ts # Adaptador Phaser: cámara, sprites y efectos
    systems/
      Simulation.ts       # Reglas, tiempo fijo y ciclo de partida
      ai/                 # Máquina de estados de depredadores
      collision/          # Movimiento y resolución por ejes
      progression/        # Catálogo extensible de mejoras
      spawning/           # Alimentos ponderados y amenazas por nivel
    ui/                   # HUD/menús DOM, teclado/táctil y audio
    world/                # PRNG, bosque, colisiones y conectividad
  services/supabase/      # Auth, resultados locales y ranking opcional
  main.ts                 # Composición y ciclo de vida
supabase/
  config.jsonc            # Configuración local generada por CLI
  migrations/             # Tablas, permisos, índices, RLS y publicación
  VALIDATION.md           # Contrato del futuro validador del servidor
tests/                    # Reglas, PostgreSQL y navegador
```

La simulación no importa Phaser, DOM ni Supabase. Avanza a 60 ticks por segundo. La escena traduce su estado a sprites y drena sus eventos visuales. Los servicios de red no se esperan desde el bucle del juego.

El mapa de 1600 × 1200 usa tiles de 16 px, ruido con semilla y dos rutas principales. El río tiene un paso transitable. Los obstáculos se comprueban antes de colocarlos y una búsqueda de conectividad limita alimentos y enemigos a las zonas accesibles. Las colisiones usan una cuadrícula espacial. Los enemigos aparecen a 175–265 px del jugador; se retiran al alejarse demasiado y la población está limitada. La IA distante se actualiza a 5 Hz. El suelo se dibuja una vez, los alimentos reutilizan sus sprites y los efectos usan un pool acotado.

La resolución interna es 480 × 270, con antialiasing desactivado y escalado nearest-neighbor. Los sprites son provisionales y programáticos. `assets/manifest.ts` define sus claves y `PixelAssets.ts` su generación: reemplaza esta capa para usar spritesheets sin tocar las reglas. La paleta completa está en `config/palette.ts` y `public/assets/palettes/apollo.json`: [Apollo, de AdamCYounis](https://lospec.com/palette-list/apollo). No se usan emojis como personajes o escenario. Las animaciones varían el reposo, las patas, el ritmo de carrera y la postura de alimentación.

Cada reinicio crea una nueva simulación y limpia vistas, partículas y enemigos de la anterior. La configuración del juego, los listeners globales y la suscripción Realtime se crean una sola vez y se liberan en HMR. El menú de inicio usa una semilla fija; las partidas nuevas reciben una semilla aleatoria.

## Supabase

1. Copia `.env.example` a `.env.local`.
2. Configura `VITE_SUPABASE_URL` y **solo la clave pública** `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Para reproducir el entorno en otro proyecto, aplica las migraciones de `supabase/migrations/` en orden. Con Docker puedes usar `npx supabase start` y `npx supabase db reset`.
4. Habilita Auth anónimo en **Authentication → Sign In / Providers**. El entorno local ya incluye ese ajuste.
5. Reinicia Vite. Al cargar el juego, Supabase crea o recupera tu sesión anónima del navegador. Puedes cambiar el apodo público desde el menú inicial. Si borras los datos del navegador perderás acceso a esa cuenta anónima.

| Tabla | Contenido y acceso |
| --- | --- |
| `player_profiles` | Apodo y fecha de creación. Cada jugador solo puede leer su perfil y cambiar su apodo. El ID de usuario permite vincular futuras tablas de progreso, descubrimientos o logros. |
| `score_submissions` | Una fila por partida terminada con puntuación, nivel, segundos, alimentos, semilla y fecha de recepción. El historial y el total de partidas se obtienen de estas filas. Cada jugador solo puede insertar y leer sus propias partidas. |
| `global_leaderboard` | Los diez mejores resultados ordenados por puntuación y, en caso de empate, por fecha de recepción. Solo expone apodo y puntos, con lectura pública. Sus cambios se publican mediante Realtime. |
| `verified_scores` | Reservada para un futuro validador. El navegador no tiene acceso. |

Al terminar la partida, primero se guarda el resultado local. Si Supabase está configurado, el navegador envía la partida y mantiene hasta 100 resultados pendientes para reintentar al volver la conexión, al recargar o al terminar otra partida. La clave única por usuario y partida evita duplicados. El ranking se abre desde el menú inicial y la pantalla de derrota. Se actualiza al recibir un cambio en la tabla pública.

**Las puntuaciones del ranking global se etiquetan como no verificadas.** RLS protege los datos de otros jugadores y las restricciones limitan los valores admitidos. Un cliente modificado puede declarar resultados inventados dentro de esos límites. [VALIDATION.md](supabase/VALIDATION.md) describe cómo añadir validación en servidor. Usa solo la clave publicable en `VITE_`.

## GitHub y Vercel

Repositorio público [auzabeaga/pudunardo](https://github.com/auzabeaga/pudunardo). La rama destinada a producción es `main`.

En Vercel, el proyecto `uzael-games/pudunardo` usa **Vite**, Node **22.x**, build `npm run build` y salida `dist`. Para habilitar los despliegues automáticos, concede a la integración de Vercel acceso al repositorio y selecciona `main` como rama de producción.

## Alcance de esta versión

V1 para teclado y táctil: alimentación, seis alimentos, seis mejoras, cuatro depredadores, vegetación para esconderse, salud, resistencia, progresión, pausa, derrota, reinicio y récords locales. No incluye combate, multijugador, navegación global de enemigos ni validador antitrampas. Los depredadores usan dirección hacia un objetivo y evasión local de obstáculos; no simulan comportamiento zoológico exacto. El objetivo es 60 FPS, sujeto al dispositivo; las pruebas de navegador comprueban jugabilidad y presentación, no garantizan rendimiento en todos los equipos.
