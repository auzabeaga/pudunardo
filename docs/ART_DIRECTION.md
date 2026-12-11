# Dirección artística

Pudunardo usa pixel art minimalista, perspectiva top-down y una identidad visual basada en el bosque templado valdiviano. La interfaz debe facilitar la lectura del bosque, de los refugios y de las alertas.

- **Paleta.** Apollo de 46 colores es la fuente de color para el pixel art. Conserva el orden de la paleta, ya que algunos generadores usan los índices directamente. [Paleta del repositorio](../src/game/config/apollo.json) · [Apollo en Lospec](https://lospec.com/palette-list/apollo)
- **Resolución.** El lienzo interno es de 480 × 270 px. El suelo usa módulos de 16 px. Conserva píxeles nítidos con nearest-neighbor y evita suavizado.
- **Protagonista.** La hoja actual contiene cuatro fotogramas por dirección en celdas transparentes de 40 × 40 px, en orden abajo, izquierda, derecha y arriba. Las pezuñas comparten un anclaje a 34 px. Conserva la silueta, las astas, la bufanda y la mochila como rasgos reconocibles. [Hoja de sprites](../public/assets/sprites/pudunardo.png)
- **Entorno y amenazas.** Los generadores actuales dibujan árboles, helechos, nalcas, quila, rocas, troncos, alimentos y depredadores. Valida la lectura de siluetas, colisiones y vegetación a tamaño de juego.
- **Animación.** Respeta el anclaje de suelo, el tamaño aparente y la dirección del movimiento. Comprueba reposo, caminata, carrera y alimentación en condiciones de juego. Las ilustraciones de campaña quedan en planificación.
