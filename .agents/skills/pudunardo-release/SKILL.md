---
name: pudunardo-release
description: Guía la validación, los commits, las migraciones de Supabase y la publicación en GitHub y Vercel de Pudunardo.
---

# Publicación de Pudunardo

Usa los recursos de [AGENTS.md](../../../AGENTS.md) y el procedimiento de [BACKEND.md](../../../docs/BACKEND.md). Complementa esta guía con las skills de Supabase, PostgreSQL y Vercel según corresponda.

1. Revisa árbol, rama y diff. Busca credenciales en los archivos a publicar y confirma la exclusión de variantes de .env. Para cambios grandes marca la revisión previa tras revisar secretos. Solo URL y clave publicable pueden usar VITE_.
2. Ejecuta npm test y npm run build según el alcance. Si cambian permisos o esquema, verifica migraciones en un entorno local, revisa grants y RLS y conserva los datos alojados.
3. Crea un commit descriptivo y, cuando se pida publicar, súbelo al remoto existente por la rama acordada. Comprueba el SHA remoto y evita reescribir historial.
4. Reutiliza uzael-games/pudunardo. Usa el enlace Git si está disponible. Si falta, despliega desde el árbol de la revisión publicada. Comprueba estado READY y el alias de producción cuando corresponda.
5. Informa el SHA, el enlace y las validaciones realizadas. Distingue el estado del cliente, las pruebas de migraciones y los resultados del servicio alojado.
