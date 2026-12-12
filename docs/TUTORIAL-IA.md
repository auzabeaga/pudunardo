# Cómo crear un juego 2D con IA

Esta guía usa Pudunardo para mostrar cómo pasar de una idea a un cambio jugable, revisarlo y publicarlo. El ejercicio añade una patrulla a un nivel escrito a mano. Puedes hacerlo con Codex, otro asistente de código o a mano.

## 1. Prepara una copia

Instala Node.js 22 y Chrome. Si quieres guardar los cambios en GitHub, abre un fork y usa su URL en el primer comando.

```sh
git clone https://github.com/auzabeaga/pudunardo.git
cd pudunardo
npm ci
git switch -c ejercicio-patrulla
npm run dev
```

Abre [el servidor de desarrollo](http://127.0.0.1:5173/). Prueba primero cómo se sienten el salto y la esquiva, y qué avisa un encuentro antes de hacer daño.

## 2. Dale una tarea comprobable a la IA

> Lee `AGENTS.md`, `src/game/levels/childhood.ts` y `src/game/levels/types.ts`. Añade una sola patrulla de zorro a un tramo de suelo continuo del primer nivel. Indica el tramo y comprueba que `x - range` y `x + range` quedan dentro del mismo sólido. Usa el comportamiento y el arte existentes, conserva los refugios y las reglas de combate. Muestra el diff, ejecuta `npm test` y detente antes de publicar.

El [mapa del primer capítulo](../src/game/levels/childhood.ts) guarda cada patrulla como `{kind, x, y, range}`. Usa la `y` de la superficie donde se apoyan las patas. La lista vive en `patrols`, cerca de las observaciones de la Bitácora. [La simulación de patrulla](../src/game/systems/TrailAnimals.ts) decide cuándo gira, avisa, ataca y se recupera. [La escena](../src/game/scenes/PlatformScene.ts) lee ese estado para dibujar el animal.

## 3. Verifica el cambio en juego

Pide ver `git diff`. Comprueba que solo cambió el tramo que pediste. Camina hasta la patrulla, espera a que avise y crúzala con un salto o esquiva. Verifica que el zorro puede volver a patrullar y que la ruta principal y el refugio siguen accesibles.

```sh
npm test
npm run test:browser
npm run build
```

Las pruebas de simulación prueban el movimiento, el combate y los guardados sin cargar Phaser. Playwright abre Chrome y verifica recorridos en la aplicación, incluidos cambios de capítulo y controles móviles. La URL `/?playtest` expone el estado solo en desarrollo para preparar casos. La compilación crea el sitio estático en `dist/`.

## 4. Haz tu propio nivel

Empieza por un suelo, un salto obligatorio, un refugio y una salida. Dibuja una ruta en papel y tradúcela a rectángulos de terreno. Usa los [tipos de nivel](../src/game/levels/types.ts) y compara el resultado con los [capítulos 2 y 3](../src/game/levels/campaign.ts). Cambia una dificultad a la vez. Los tiempos de carga, resistencia y ataques están en la [configuración del juego](../src/game/config/platform.ts).

Para crear un personaje, fija su tamaño y el punto donde tocan el suelo sus patas. Pide poses concretas y revisa el resultado a tamaño de juego. [PuduSprite.ts](../src/game/assets/PuduSprite.ts) conecta una hoja aprobada con las poses del protagonista. [Actors.ts](../src/game/assets/Actors.ts) dibuja los demás animales con la paleta del proyecto. Conserva la procedencia y las licencias de recursos externos. Para textos educativos, comprueba los datos con fuentes primarias y deja las escenas ficticias en el guion. [Fuentes de la Bitácora](FUENTES.md).

## 5. Publica tu versión

Revisa los archivos añadidos y crea un commit en tu fork. Importa el fork en Vercel como proyecto Vite con Node.js 22, `npm run build` y salida `dist`. El juego y el guardado local funcionan en el navegador sin variables de entorno. Abre la URL publicada y comprueba que se puede iniciar una partida y que los controles aparecen en móvil.
