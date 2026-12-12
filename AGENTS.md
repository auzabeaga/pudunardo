# Pudunardo

Videojuego independiente de Uzael Games. Plataformas de acción 2D lateral en la selva valdiviana, con pixel art Apollo y narración ambiental. Pudunardo usa la hoja bípeda aprobada para el protagonista. Mantén el foco en la búsqueda de la madre y en la responsabilidad humana con la fauna. Solicita autorización antes de cambiar el canon, la perspectiva, la paleta o la identidad de los personajes.

## Desarrollo

- Node.js 22, Phaser 4.2.1, TypeScript y Vite. Vercel sirve el juego estático. Las escenas dibujan e integran los sistemas, las reglas viven fuera de Phaser y el guardado reside en `localStorage`.
- Trabaja con niveles dibujados a mano. Mantén movimiento, colisión y combate deterministas y valores de equilibrio en `src/game/config/`. El texto de la historia y la bitácora vive aparte de las texturas.
- Mantén los textos del jugador en español y valida los datos educativos con fuentes chilenas. Distingue la ficción del contenido factual.
- Ejecuta `npm test`, `npm run build` y los recorridos de navegador pertinentes antes de publicar cambios jugables. Usa `?playtest` solo en desarrollo para preparar estados de prueba.

## Skills del repositorio

| Skill | Cuándo usarla |
| --- | --- |
| [pudunardo-game-design](.agents/skills/pudunardo-game-design/SKILL.md) | Movimiento, combate, dificultad y niveles. |
| [pudunardo-art-direction](.agents/skills/pudunardo-art-direction/SKILL.md) | Sprites, panoramas, escenario y animación lateral. |
| [pudunardo-narrative](.agents/skills/pudunardo-narrative/SKILL.md) | Historia, personajes y cinemáticas. |
| [pudunardo-wildlife](.agents/skills/pudunardo-wildlife/SKILL.md) | Bitácora, conservación y fuentes. |
| [pudunardo-architecture](.agents/skills/pudunardo-architecture/SKILL.md) | Escenas, sistemas, guardado y rendimiento. |
| [pudunardo-release](.agents/skills/pudunardo-release/SKILL.md) | Validación, GitHub y Vercel. |

## Publicación

Usa GitHub `auzabeaga/pudunardo` y Vercel `uzael-games/pudunardo`. Etiqueta cambios de dirección para poder recuperar la versión anterior. Revisa secretos, evita reescribir el historial y publica solo revisiones validadas. Si falta el enlace Git, usa el MCP de Vercel para desplegar el árbol del commit en el proyecto existente. Conserva intactos los recursos remotos archivados.
