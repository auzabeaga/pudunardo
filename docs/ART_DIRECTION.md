# Dirección artística y audio

Arte original de Uzael Games para Pudunardo. La perspectiva es lateral, con composición de 640 × 360 px y escalado por píxel entero cuando cabe en la ventana. Se usan Apollo y muestreo sin suavizado.

- [Apollo de AdamCYounis](https://lospec.com/palette-list/apollo) se conserva en el [JSON de la paleta](../src/game/config/apollo.json). El dibujador rellena polígonos y trazos en una cuadrícula de píxeles.
- `Actors.ts` dibuja las poses originales del pudú, del zorro y de Rulo. Las pezuñas conservan un anclaje a ras de suelo. El pudú usa cuatro patas y se expresa con postura, ojos y orejas.
- `ForestArt.ts` dibuja cielo, montañas, copas recortadas, árboles, suelo, helechos, hongos y cascadas. La bruma y las partículas se componen en la escena. El terreno debe verse distinto del fondo a tamaño de juego.
- El prólogo combina panoramas de la familia, el bosque bajo lluvia y las huellas. Su texto, duración y encuadre se configuran en `story.ts`. Las capas pueden sustituirse sin reescribir el guion.
- `ui/Audio.ts` sintetiza ambientes y música original con Web Audio. La lluvia, el viento, las aves, los ladridos y el agua son interpretaciones, no grabaciones de especies. Los motivos y mezclas cambian entre prólogo, exploración y zorro.

La versión actual genera sus recursos de arte y audio en local. El favicon existente de Uzael Games se conserva.
