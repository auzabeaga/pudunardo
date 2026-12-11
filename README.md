# Pudunardo · Uzael Games

**Pudunardo** es un videojuego independiente de Uzael Games. Su dirección es la aventura narrativa y de supervivencia 2D en la selva valdiviana de Chile, con vista top-down, pixel art minimalista y la paleta Apollo de 46 colores.

La versión actual ofrece una partida de supervivencia sin combate. Explora el bosque, come para ganar experiencia, elige mejoras y usa la vegetación para esconderte de zorros, perros asilvestrados, güiñas y pumas. La campaña narrativa de tres niveles está en planificación.

[Jugar a Pudunardo](https://pudunardo.vercel.app/) · [Repositorio](https://github.com/auzabeaga/pudunardo)

## Desarrollo local

Usa Node.js 22 y npm. El proyecto fija Phaser 4.2.1, TypeScript y Vite en el lockfile.

```sh
npm ci
npm run dev
```

Abre [http://127.0.0.1:5173](http://127.0.0.1:5173). Puedes jugar sin configurar Supabase. Para usar un backend, copia `.env.example` a `.env.local` y consulta la guía de integración. [Backend](docs/BACKEND.md)

| Comando | Uso |
| --- | --- |
| `npm run typecheck` | Comprueba TypeScript. |
| `npm test` | Verifica simulación, migraciones y RLS con PostgreSQL embebido. |
| `npm run build` | Compila la versión de producción en `dist/`. |
| `npm run preview` | Sirve la compilación local. |
| `npm run test:browser` | Prueba juego en escritorio y táctil con Playwright y Chrome instalado. |

## Controles

Usa **WASD** o las **flechas** para moverte, **Shift** para correr y **Escape** o **P** para pausar. En dispositivos táctiles aparecen controles en pantalla. En escritorio, **Ampliar** y **Reducir** cambian el tamaño de la vista.

## Documentación

- [Arquitectura real](docs/ARCHITECTURE.md)
- [Diseño actual y preliminar](docs/GAME_DESIGN.md)
- [Dirección artística](docs/ART_DIRECTION.md)
- [Hoja de ruta](docs/ROADMAP.md)
- [Backend](docs/BACKEND.md)
- [Historial de cambios](CHANGELOG.md)
- [Convenciones para agentes y publicación](AGENTS.md)
