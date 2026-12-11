# Backend

Pudunardo reutiliza el proyecto Supabase `pudunardo` en `us-east-1` (ref `axiisilgdlltibohaecm`). El frontend usa Auth, PostgreSQL mediante la Data API y Realtime. El juego puede iniciar y guardar resultados locales con Supabase apagado o ausente.

1. Copia `.env.example` a `.env.local` y establece `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. En Vercel se configuran las mismas variables públicas. Mantén los secretos en el servidor.
2. Para reproducir el entorno con Docker, usa `npx supabase start` y aplica en orden `supabase/migrations/`. El reinicio de base solo corresponde a un entorno local desechable.
3. El cliente intenta recuperar la sesión y, si hace falta, llama a Auth anónimo. El proyecto local trae activado ese método. En el alojado, se configura desde **Authentication → Sign In / Providers**. Reinicia Vite si cambias variables.

| Tabla | Acceso del frontend |
| --- | --- |
| `player_profiles` | Cada usuario autenticado lee su propio perfil, lo crea y actualiza su apodo. |
| `score_submissions` | Cada usuario inserta y lee sus partidas. Las escrituras del cliente están limitadas a columnas específicas y cada combinación de usuario y partida es única. |
| `global_leaderboard` | Lectura pública de los diez mejores apodos y puntuaciones. Un trigger privado actualiza el agregado y Realtime publica sus cambios. |
| `verified_scores` | Reservada para un futuro verificador de servidor. Sin acceso para el frontend. |

Las migraciones activan RLS, conceden permisos explícitos y conservan privados los resultados detallados. Las partidas pendientes se guardan en el navegador y se reintentan al recuperar conexión, recargar o terminar otra partida. El ranking indica que las puntuaciones enviadas por el cliente son **no verificadas**. Las restricciones y la identidad anónima limitan el acceso y algunos valores. La validación de partidas y los controles contra abuso quedan pendientes. [Propuesta de validación](../supabase/VALIDATION.md)

Al 11 de diciembre de 2026, la lectura pública del ranking responde y Auth anónimo aparece deshabilitado en producción. Por eso, el flujo de apodos y envío de partidas desde nuevas sesiones queda pendiente de habilitación y prueba real. La suite local verifica las migraciones y sus políticas mediante PostgreSQL embebido.
