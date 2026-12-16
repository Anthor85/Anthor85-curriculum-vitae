# SPEC 15 — Campo `tema` en Perfil

> **Estado:** Implementada
> **Depende de:** SPEC 06 (`06-editar-perfil.md`), SPEC 10 (`10-perfil-linkedin-github.md`)
> **Fecha:** 2026-12-16
> **Objetivo:** Guardar en `Perfil` el tema de color con el que el frontend pinta el CV (web y PDF). Contraparte de la SPEC 26 del frontend (`26-tema-perfil-frontend.md`).

## Alcance

**Dentro:**

- `models/Perfil.js`: campo `tema`, `String`, `enum: ['aqua', 'autumn', 'spring', 'serious']`, `default: 'aqua'`.
- `controllers/perfil.js`:
  - `crearPerfil`: `tema || undefined` → sin tema se aplica el default `aqua`.
  - `actualizarPerfil`: solo se asigna si llega un valor; `""`, `null` o ausente **conservan** el tema actual (un frontend antiguo sin el campo no resetea el tema).
- Un valor fuera del enum hace fallar `save()` → `500` genérico, como el resto de validaciones.
- `GET /api/perfil` y `GET /api/curriculum` devuelven siempre `tema`: Mongoose aplica el default al hidratar documentos guardados sin el campo, así que el perfil de producción devuelve `aqua` sin migración.

**Fuera de alcance:**

- Paletas de color: viven en el frontend.
- Temas a medida o colores libres.
- `400` con mensaje por campo.

## Criterios de aceptación

- [x] `POST` sin `tema` guarda `aqua`; con `tema: 'autumn'` guarda `autumn`.
- [x] `POST`/`PUT` con un tema fuera del enum → `500` y no cambia nada.
- [x] `PUT` con `tema: 'spring'` lo cambia; sin `tema` conserva el actual.
- [x] `GET` de un perfil guardado sin `tema` devuelve `tema: 'aqua'`.
