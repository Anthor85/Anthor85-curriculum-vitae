# SPEC 25 — PDF con extras de formación y todos los conocimientos

> **Estado:** Implementada
> **Depende de:** SPEC 19 (`19-pdf-texto-real.md`), SPEC 20 (`20-prioridad-conocimiento-frontend.md`), SPEC 22 (`22-extras-formacion-frontend.md`)
> **Fecha:** 2026-12-15
> **Objetivo:** Que el PDF muestre los extras de Formación Académica y todos los conocimientos, con cortes de página limpios al ocupar 2 páginas.

## Cambios

- `CurriculumPDF`: cada formación es un bloque indivisible (`wrap={false}`) con título `(institución - fecha)` y, debajo, sus extras con el mismo estilo que los hitos de Experiencia («Algunas tareas destacadas»): viñeta en color primario, mismo cuerpo de texto, color y espaciado, sin sangría extra. Sin extras, solo el título.
- `Competencias`: se pintan todos los conocimientos en el orden recibido; desaparece el filtro de prioridad `muyBaja`. Si no caben en la primera página, continúan en la barra lateral de la segunda.
- Sin cortes a mitad de bloque: cabecera (nombre + resumen) y cada dato de contacto con `wrap={false}`; el rótulo de hitos con `minPresenceAhead` para no quedar solo al pie.

## Criterios de aceptación

- [x] Los extras de cada formación académica aparecen en el PDF, junto a su título y en la misma página.
- [x] Los extras se ven igual que los hitos de Experiencia (reutilizan los estilos `hitos`, `hito`, `vineta` y `hitoTexto`).
- [x] Competencias incluye también los conocimientos de prioridad muy baja.
- [x] Con los datos actuales el PDF ocupa 2 páginas (es y en) sin bloques partidos.
