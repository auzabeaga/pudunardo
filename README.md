# Pudunardo · Uzael Games

Un pequeño pudú sigue las huellas de su madre en la selva valdiviana. **Pudunardo** es un juego de plataformas y acción 2D de un jugador con arte pixelado original, narración ambiental y combates marcados por la observación y el tiempo de respuesta.

La versión **0.2.0** contiene el prólogo panorámico y la sección jugable de **El bosque de la infancia**, desde las primeras huellas hasta el encuentro con el zorro y la llegada de Rulo. Los otros dos capítulos y el desenlace quedan en desarrollo.

[Jugar](https://pudunardo.vercel.app/) · [Repositorio](https://github.com/auzabeaga/pudunardo)

## Ejecutar localmente

Con Node.js 22:

```sh
npm ci
npm run dev
```

Abre [http://127.0.0.1:5173](http://127.0.0.1:5173). Los recursos se generan en el navegador y la partida continúa sin red una vez cargada. Progreso, refugios, ajustes y hallazgos se guardan con `localStorage` en ese navegador. La publicación no requiere variables de entorno.

| Control | Acción |
| --- | --- |
| A/D o flechas | Mover |
| Espacio | Saltar. Mantén para llegar más alto |
| Shift | Esquivar con resistencia |
| J | Cabezazo. Mantén y suelta para cargarlo |
| E | Comer, descansar o guardar según el contexto |
| Escape | Pausar. En el prólogo permite omitirlo |

Los ajustes permiten reasignar teclas, ajustar música y sonidos y reducir movimiento. Los dispositivos táctiles tienen los controles bajo el juego.

- `npm test` prueba simulación, combate y guardado.
- `npm run test:browser` ejecuta los recorridos de Playwright con Chrome instalado.
- `npm run build` comprueba TypeScript y crea `dist/`.

[Arquitectura](docs/ARCHITECTURE.md) · [Diseño](docs/GAME_DESIGN.md) · [Arte y audio](docs/ART_DIRECTION.md) · [Hoja de ruta](docs/ROADMAP.md) · [Cambios](CHANGELOG.md)
