# Arquitectura

Pudunardo usa Phaser 4.2.1, TypeScript y Vite. `src/main.ts` coordina los modos del juego, la interfaz DOM, las escenas, el audio y el guardado local. El cliente se sirve como sitio estático.

| Área | Implementación |
| --- | --- |
| Escenas | `CinematicScene` interpreta el prólogo y el desenlace. `PlatformScene` ejecuta la simulación por pasos de 1/120 s y traduce el resultado a cámara, sprites y partículas. |
| Movimiento | `player/Pudu.ts` consume un conjunto de acciones independiente del dispositivo. `systems/physics.ts` resuelve cruces de rectángulos sólidos por eje. |
| Campaña y combate | `systems/Campaign.ts` coordina impactos, interacciones y refugios. `ArenaEncounter.ts` modela al zorro, al puma y a la jauría. `TrailAnimals.ts` contiene las patrullas y el seguimiento de Miga. |
| Niveles | `levels/childhood.ts` y `levels/campaign.ts` definen el terreno fijo, los refugios, las patrullas, las observaciones y las arenas. |
| Presentación | `assets/` contiene el dibujo original y claves de texturas. La escena cachea los fotogramas y dibuja tres capas de parallax además del terreno y los efectos. |
| Audio e interfaz | `ui/Audio.ts` sintetiza ambientes, motivos y efectos con Web Audio. `ui/GameUI.ts` consume el estado para menús, controles, HUD y Bitácora. |
| Guardado | `systems/LocalSave.ts` conserva capítulo, refugio, victoria y descubrimientos en `localStorage`. Convierte el progreso del primer lanzamiento lateral cuando el jugador continúa su partida. |

La lógica de juego se prueba sin navegador. `?playtest` permite capturar estados y verificar integraciones en desarrollo. Vite excluye ese punto de entrada del bundle de producción. Se reutilizan texturas de actores, follaje y cascadas. Phaser concentra la mayor parte del bundle y Vite todavía muestra una advertencia de tamaño. La medición de 60 FPS en una gama de dispositivos queda para la fase de pulido.
