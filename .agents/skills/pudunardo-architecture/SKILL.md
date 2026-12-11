---
name: pudunardo-architecture
description: Guía las fronteras entre simulación lateral, movimiento, combate, niveles, Phaser, cinemáticas, audio y guardado.
---

# Arquitectura de Pudunardo

Lee [ARCHITECTURE.md](../../../docs/ARCHITECTURE.md) y confirma la versión de Phaser.

- Mantén la simulación y las colisiones de paso fijo independientes de Phaser. Las escenas consumen acciones, adaptan el estado e interpretan geometría y guiones declarativos. Conserva el formato de acciones para teclado, táctil y futuros mandos.
- Separa configuración de equilibrio, poses, sonidos y reglas de interacción. No bloquees un tick esperando eventos visuales o almacenamiento.
- Mantén el guardado local validado y versionado. Comprueba recarga, muerte, reintento y almacenamiento indisponible. Los recursos requeridos deben poder usarse sin red tras la carga.
- Cuida el ciclo de vida de input, audio, partículas, escenas y texturas. Limita la depuración a desarrollo y mide antes de cambiar resolución o frecuencia de actualización.
