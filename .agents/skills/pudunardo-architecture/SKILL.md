---
name: pudunardo-architecture
description: Guía cambios que atraviesan escenas, entidades, sistemas, estados, recursos, audio, interfaz o servicios de Pudunardo en Phaser y TypeScript.
---

# Arquitectura de Pudunardo

Lee [ARCHITECTURE.md](../../../docs/ARCHITECTURE.md) y confirma la versión de Phaser antes de elegir APIs.

- Mantén estado serializable en las entidades y reglas deterministas en los sistemas. Conserva el tick fijo y las semillas reproducibles. La escena adapta entradas, cámara, sprites y efectos.
- Mantén el equilibrio en src/game/config. La interfaz DOM consume el estado y el audio responde a eventos. Usa claves estables para recursos gráficos.
- Aísla red, identidad y persistencia en servicios. El inicio, el tick y el reinicio deben funcionar con Supabase ausente. Para datos externos consulta [BACKEND.md](../../../docs/BACKEND.md).
- Comprueba reinicio y liberación de recursos cuando cambien escenas, listeners, audio o Realtime. Mide antes de cambiar el tamaño de texturas o la frecuencia de IA.
- Usa las skills generales de Phaser o arquitectura web para sus APIs y estas convenciones para el repositorio.
