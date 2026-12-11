---
name: pudunardo-game-design
description: Orienta cambios en plataformas, controles, combate, encuentros con jefes y progresión de la campaña lateral de Pudunardo.
---

# Diseño de Pudunardo

Lee [GAME_DESIGN.md](../../../docs/GAME_DESIGN.md), el nivel correspondiente y [platform.ts](../../../src/game/config/platform.ts).

- Conserva aceleración, salto variable, tolerancia al borde y memoria del salto al ajustar control. Verifica pasos de plataformas a ritmo real y rutas altas o alternativas.
- Ajusta jefes con secuencias legibles de aviso, actividad y recuperación. Comprueba alcance frente a la distancia de inicio, ventanas para cabezazo, esquiva y reintento. Usa fases con cambios de patrón.
- Usa refugios para reponer y guardar. Los alimentos recuperan recursos y desbloquean conocimiento. Los golpes representan ficción. Los depredadores nativos se retiran tras perder.
- Mantén la campaña en tres capítulos con geografías y encuentros propios. Evita sustituir el diseño manual del terreno por generación.
