# Arquitectura

Pudunardo usa Phaser 4.2.1, TypeScript y Vite. El juego arranca en `src/main.ts`, que compone la simulación, Phaser, la interfaz DOM, el audio y el servicio opcional de Supabase.

| Área | Implementación actual |
| --- | --- |
| Escena y cámara | `game/scenes/ForestScene.ts` carga el sprite, adapta las entradas y dibuja el bosque, los actores y sus efectos. Mantiene un acumulador para avanzar la simulación a 60 ticks por segundo. |
| Estado y reglas | `game/entities/types.ts` define datos de actores y eventos. `game/systems/Simulation.ts` controla las fases de menú, partida, pausa, mejora y derrota. Los módulos de IA, colisión, generación y progresión implementan las reglas. |
| Mundo | `game/world/` genera el bosque con semilla. La cuadrícula espacial reduce búsquedas de colisión y la comprobación de conectividad limita las apariciones a zonas accesibles. |
| Recursos | `game/assets/` mantiene las claves y genera texturas del bosque, la comida y los depredadores. El protagonista carga una hoja PNG local. `game/config/` mantiene el equilibrio y la paleta. |
| Interfaz y audio | `game/ui/` controla los flujos DOM, teclado, pantalla táctil y señales de audio sintetizadas. Los estados visibles se derivan de la simulación y del servicio de clasificación. |
| Servicios externos | `services/supabase/Leaderboard.ts` gestiona la sesión, perfiles, ranking y almacenamiento local. Las llamadas de red quedan fuera de los ticks. |

El mapa mide 1600 × 1200 px. La escena genera una textura de suelo por mapa, reutiliza imágenes de alimentos y usa un pool acotado de partículas. La IA distante se actualiza a 5 Hz. El reinicio reemplaza la simulación y reconstruye las vistas de la partida. HMR libera el motor, los listeners, el audio y la suscripción de ranking.

Al añadir sistemas, mantén las reglas deterministas y el estado serializable. Usa eventos para comunicar efectos, mensajes y audio. Mantén los recursos bajo claves estables y las llamadas externas detrás de servicios. La campaña y sus futuros estados todavía carecen de implementación.

## Deuda técnica

- La navegación de depredadores usa evasión local. Verifica atascos antes de aumentar la densidad de obstáculos.
- Phaser sigue siendo la mayor parte del bundle. La compilación actual emite un aviso de tamaño. Mide carga y rendimiento en dispositivos representativos antes de dividir bundles o texturas.
- La vista de depuración `?test` permite preparar estados de Playwright. Su exposición está condicionada a `import.meta.env.DEV`. Los resultados de una partida en producción se deben probar por el flujo normal.
- El CSS histórico concentra varias reglas por línea. Ordena solo las áreas que se cambien y conserva la presentación.
