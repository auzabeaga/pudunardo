# Dirección artística y audio

Arte original de Uzael Games para Pudunardo. La perspectiva es lateral, con composición de 640 × 360 px y escalado por píxel entero cuando cabe en la ventana. Se usan Apollo y muestreo sin suavizado.

- [Apollo de AdamCYounis](https://lospec.com/palette-list/apollo) se conserva en el [JSON de la paleta](../src/game/config/apollo.json). El dibujador rellena polígonos y trazos en una cuadrícula de píxeles.
- [La hoja de Pudunardo](../src/game/assets/pudunardo-frames.png) usa los 48 fotogramas de la referencia aprobada por Uzael Games, alineados al suelo en celdas de 48 × 48 px con fondo transparente. Cada acción tiene una fila por lado. Las dos filas finales adaptan las poses para esquiva, cabezazo, comer, daño, descanso y derrota.
- El [retrato del pudú](../src/game/assets/pudunardo-portrait.png) procede de la misma referencia. La madre conserva su silueta y los demás animales se dibujan en `Actors.ts`. Miga tiene orejas caídas, cola levantada y pañuelo verde.
- `ForestArt.ts` dibuja las capas de bosque, las raíces, el suelo, los helechos, los hongos y las cascadas. Alerces y canelos ocupan los senderos húmedos. Los tocones, cercos y claros marcan el borde intervenido.
- El prólogo combina panoramas de la familia, el bosque bajo lluvia y las huellas. El desenlace usa el paisaje de reencuentro. Texto y duración se configuran en `story.ts`.
- `ui/Audio.ts` sintetiza ambientes, voces animales estilizadas y música original con Web Audio. Los motivos y mezclas cambian entre cinemáticas, capítulos y combates.

La hoja y el retrato de Pudunardo se sirven como PNG. El navegador genera las demás texturas y el audio.
