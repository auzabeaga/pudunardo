# Arquitectura

Pudunardo usa Phaser 4.2.1, TypeScript y Vite. `src/main.ts` coordina los modos del juego, la interfaz DOM, las escenas, el audio y el guardado local. El cliente se sirve como sitio estático.

| Área | Implementación |
| --- | --- |
| Escenas | `CinematicScene` interpreta los datos del prólogo. `PlatformScene` ejecuta la simulación por pasos de 1/120 s y traduce el resultado a cámara, sprites y partículas. |
| Movimiento | `player/Pudu.ts` consume un conjunto de acciones independiente del dispositivo. `systems/physics.ts` resuelve cruces de rectángulos sólidos por eje. |
| Campaña y combate | `systems/Campaign.ts` coordina encuentros, interacciones, refugios y derrota. `FoxEncounter.ts` mantiene tiempos y estados propios. La detección de impactos se resuelve en la campaña. |
| Nivel | `levels/childhood.ts` define posiciones, sólidos, riesgos, alimentos, decoración y arena. La geometría es fija. La variación artística procede de las texturas. |
| Presentación | `assets/` contiene el dibujo original y claves de texturas. La escena cachea los fotogramas y dibuja tres capas de parallax además del terreno y los efectos. |
| Audio e interfaz | `ui/Audio.ts` sintetiza ambientes, motivos y efectos con Web Audio. `ui/GameUI.ts` consume el estado para menús, controles, HUD y Bitácora. |
| Guardado | `systems/LocalSave.ts` valida datos de progreso y ajustes en dos claves de `localStorage` versionadas. El juego tolera un almacenamiento bloqueado. |

La lógica de juego se prueba sin navegador. `?playtest` permite capturar estados y verificar integraciones en desarrollo. Vite excluye ese punto de entrada del bundle de producción. Se reutilizan texturas de actores, follaje y cascadas. Phaser concentra la mayor parte del bundle y Vite todavía muestra una advertencia de tamaño. La medición de 60 FPS en una gama de dispositivos queda para la fase de pulido.
