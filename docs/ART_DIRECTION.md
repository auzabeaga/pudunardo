# Dirección artística y audio

Arte original de Uzael Games para Pudunardo. La perspectiva es lateral, con composición de 640 × 360 px y escalado por píxel entero cuando cabe en la ventana. Se usan Apollo y muestreo sin suavizado.

- [Apollo de AdamCYounis](https://lospec.com/palette-list/apollo) se conserva en el [JSON de la paleta](../src/game/config/apollo.json). El dibujador rellena polígonos y trazos en una cuadrícula de píxeles.
- `Actors.ts` dibuja las poses originales con las pezuñas ancladas al suelo. Pudunardo mantiene cuatro patas y lleva bufanda roja y mochila oliva. Miga es más pequeño que las patrullas y tiene orejas caídas, cola levantada y pañuelo verde.
- `ForestArt.ts` dibuja las capas de bosque, las raíces, el suelo, los helechos, los hongos y las cascadas. Alerces y canelos ocupan los senderos húmedos. Los tocones, cercos y claros marcan el borde intervenido.
- El prólogo combina panoramas de la familia, el bosque bajo lluvia y las huellas. El desenlace usa el paisaje de reencuentro. Texto y duración se configuran en `story.ts`.
- `ui/Audio.ts` sintetiza ambientes, voces animales estilizadas y música original con Web Audio. Los motivos y mezclas cambian entre cinemáticas, capítulos y combates.

La versión actual genera sus recursos de arte y audio en local. El favicon existente de Uzael Games se conserva.
