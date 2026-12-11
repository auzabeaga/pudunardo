# Pudunardo

Videojuego independiente de Uzael Games. Aventura narrativa y supervivencia 2D en la selva valdiviana de Chile. La versión jugable actual es un modo de supervivencia. Mantén la vista top-down, el pixel art minimalista, Apollo de 46 colores, el escalado sin suavizado y la identidad del pudú y del bosque. Solicita autorización del usuario antes de cambiar decisiones narrativas o artísticas importantes, como el arco de la campaña, la identidad de personajes, la perspectiva o la paleta.

## Desarrollo

- Node.js 22, Phaser 4.2.1, TypeScript y Vite. Supabase gestiona Auth, PostgreSQL y Realtime. Vercel sirve producción.
- Conserva `Simulation` independiente de Phaser, DOM, audio y red. Las escenas muestran el estado y adaptan entradas. Ajusta valores de juego en `src/game/config/`.
- Mantén textos en español. Documenta el comportamiento implementado, los límites y los cambios relevantes. Distingue los planes de las funciones disponibles.
- Valida proporcionalmente con `npm test` y `npm run build`. Usa `npm run test:browser` para cambios que afecten flujos jugables, trazado de escenas o entrada, si el alcance solicitado lo permite.

## Skills del repositorio

Se descubren en `.agents/skills/`. Carga las que correspondan al trabajo.

| Skill | Cuándo usarla |
| --- | --- |
| [pudunardo-game-design](.agents/skills/pudunardo-game-design/SKILL.md) | Reglas, equilibrio, progresión, niveles y experiencia. |
| [pudunardo-art-direction](.agents/skills/pudunardo-art-direction/SKILL.md) | Sprites, terreno, interfaz visual y animación. |
| [pudunardo-narrative](.agents/skills/pudunardo-narrative/SKILL.md) | Historia, diálogo, personajes y cinemáticas. |
| [pudunardo-wildlife](.agents/skills/pudunardo-wildlife/SKILL.md) | Flora, fauna, conservación y contenido educativo. |
| [pudunardo-architecture](.agents/skills/pudunardo-architecture/SKILL.md) | Escenas, sistemas, estados, servicios y rendimiento. |
| [pudunardo-release](.agents/skills/pudunardo-release/SKILL.md) | Migraciones, validación, GitHub y despliegue. |

## Servicios y publicación

- Usa los recursos existentes: GitHub `auzabeaga/pudunardo`, Supabase `pudunardo` en `us-east-1` (ref `axiisilgdlltibohaecm`) y Vercel `uzael-games/pudunardo`. Los MCP de Supabase y Vercel cubren sus respectivos servicios. Usa Git para el remoto existente y la integración de GitHub si está habilitada.
- Solo la URL y la clave publicable de Supabase pueden usar `VITE_`. Mantén secretos fuera de Git, artefactos y registros. Conserva RLS y los permisos limitados. Aplica cambios de esquema con migraciones versionadas y protege los datos existentes. [Backend](docs/BACKEND.md)
- Inspecciona el árbol y la rama remota. Conserva cambios ajenos. Para una reestructuración, etiqueta la revisión anterior después de revisar secretos. Usa commits descriptivos y pushes convencionales, sin reescribir historial.
- Cuando el usuario pida publicar, sigue la skill de release. Verifica que la revisión llegue a GitHub y que Vercel confirme el dominio de producción. Si el proyecto carece de enlace Git, despliega el código de la revisión aprobada en el proyecto existente.
