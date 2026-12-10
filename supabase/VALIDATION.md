# Ranking y límites de confianza

La V1 guarda récords locales y envía resultados a `score_submissions` cuando el backend está configurado. Las puntuaciones son declaraciones del cliente. El ranking muestra los diez mejores resultados con la etiqueta **no verificado**. La tabla pública `global_leaderboard` contiene exclusivamente sus apodos y puntuaciones.

`verified_scores` queda reservada para un futuro servicio de servidor. Los clientes carecen de permisos de lectura y escritura sobre esa tabla. La clave privada de servidor nunca debe llevar prefijo `VITE_` ni aparecer en el navegador.

## Contrato del validador futuro

1. Una Edge Function autenticada crea una sesión de partida con semilla, versión de equilibrio, nonce y hora de inicio generados por el servidor. Limitar sesiones por usuario/IP y proteger Auth anónimo con CAPTCHA en hosting público.
2. El cliente transmite un registro acotado de acciones con número de tick y secuencia monotónica. El servidor limita frecuencia y tamaño; no acepta XP, daño ni tiempo del cliente como autoridad.
3. Un worker reproduce `Simulation` con timestep fijo, misma versión y semilla. Debe comprobar colisiones, alimentos, mejoras, posiciones, duración real y fin de partida. El registro es reproducible, pero por sí solo no evita bots; usar límites de tiempo, nonces de un solo uso y análisis de abuso.
4. Solo una reproducción aceptada inserta una fila en `verified_scores`, con `submission_id` único, mediante credenciales privadas del worker. La función debe autorizar la sesión y comparar propietario antes de escribir.
5. Añadir cuotas, límites de partidas y retención a las declaraciones; no abrir inserción ilimitada en un evento público sin controles de abuso.

El validador de repetición queda pendiente. Las restricciones SQL y RLS se prueban con PostgreSQL embebido (PGlite).
