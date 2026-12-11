---
name: pudunardo-release
description: Guía respaldo, validación jugable, commits y despliegue del juego estático en GitHub y Vercel.
---

# Publicación de Pudunardo

Usa los recursos existentes registrados en [AGENTS.md](../../../AGENTS.md) y complementa con la skill general de Vercel.

1. Revisa el diff, la rama, los archivos privados y los secretos. Etiqueta la revisión anterior al cambiar de dirección y publica avances probados en commits separados.
2. Ejecuta npm test y npm run build. Para cambios jugables, usa Playwright o un recorrido acotado para probar controles, colisiones, telegráficos, guardado, reintento y cinemáticas. Comprueba que el bundle no exponga la entrada de pruebas.
3. Usa la revisión validada en GitHub. Si el proyecto carece de enlace Git, despliega desde el árbol del commit en uzael-games/pudunardo. No abras proyectos nuevos ni reescribas el historial.
4. Confirma el alias y el estado READY. Informa versión, SHA, pruebas y alcance jugable. Conserva intactos los recursos y datos remotos archivados.
