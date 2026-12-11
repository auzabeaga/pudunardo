# Diseño de juego

Pudunardo propone una aventura narrativa y de supervivencia 2D. El jugador habita el mundo a través de un pudú, con la observación, el movimiento y el refugio como herramientas principales.

## Versión jugable

El jugador recorre un bosque generado por semilla, recoge alimentos automáticamente al acercarse y gana experiencia. Cada nivel pausa la partida y ofrece tres mejoras. Correr agota la resistencia y expone al personaje. La vegetación sirve de refugio. El modo termina al perder toda la salud y permite volver a empezar.

| Nivel de experiencia | Amenaza nueva |
| --- | --- |
| 1 | Exploración y alimentación |
| 2 | Zorro |
| 3 | Perro asilvestrado |
| 4 | Güiña |
| 5 | Puma |
| 6 en adelante | Más presión de aparición y persecución |

La puntuación combina la experiencia acumulada y la duración de la partida. El ajuste de detección y persecución reside en `src/game/config/balance.ts`. Las alertas y los tiempos de recuperación son parte de cómo el jugador aprende a escapar.

## Dirección narrativa preliminar

Se propone una historia corta, profunda y emotiva en una campaña de tres niveles. Los niveles de campaña serán distintos de los niveles de experiencia actuales. La conservación de la fauna nativa chilena orientará el conflicto y el aprendizaje se integrará mediante observación, exploración y decisiones dentro del juego.

Para las cinemáticas se prevén ilustraciones panorámicas, paneo, zoom, parallax y texto progresivo. La historia, los personajes secundarios, sus diálogos y el contenido definitivo de los tres niveles quedan por decidir con Uzael Games.
