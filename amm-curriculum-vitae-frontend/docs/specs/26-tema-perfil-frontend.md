# SPEC 26 — Tema de color del CV (web y PDF)

> **Estado:** Implementada
> **Depende de:** SPEC 15 del backend (`15-tema-perfil.md`), que añade `Perfil.tema`; SPEC 19 (`19-pdf-texto-real.md`), que fija los estilos del PDF
> **Fecha:** 2026-12-16
> **Objetivo:** Elegir en el formulario de Perfil un tema de color (`aqua`, `autumn`, `spring`, `serious`) que cambia los colores predominantes del CV en la web y en el PDF.

## Temas

Fuente única: `src/helpers/temas.ts` (`TEMAS`, `PALETAS`, `TEMA_POR_DEFECTO = 'aqua'`).

| Tema      | Primario  | Oscuro    | Claro     | Suave     | Secundario |
| --------- | --------- | --------- | --------- | --------- | ---------- |
| `aqua`    | `#0024ea` | `#3d3db8` | `#7efafa` | `#eef1ff` | `#6666e4`  |
| `autumn`  | `#b4501a` | `#7a3e1d` | `#f2b056` | `#fdf3e9` | `#9c5a33`  |
| `spring`  | `#2e7d32` | `#1b5e20` | `#b5e48c` | `#eef7ea` | `#4a7c59`  |
| `serious` | `#2f3439` | `#16191c` | `#adb5bd` | `#f1f3f5` | `#495057`  |

- `aqua` son los azules actuales: sin tema el CV se ve como hasta ahora.
- Además, `primarioHover` (hover del botón, antes `color.adjust(-10%)` en SCSS).
- Texto blanco sobre primario, oscuro y secundario con contraste ≥ 4.5:1.

## Alcance

**Dentro:**

- **Interfaz**: `tema?: Tema` en `Perfil` (opcional: backend antiguo); `tema: Tema` en `PerfilPayload`.
- **Web**: `estiloTema(tema)` devuelve las custom properties `--tema-*`; `Curriculum` las pone en `<main>`. `_variables.scss` expone `$tema-*` = `var(--tema-*, <aqua>)`, que sustituyen a `$color-primary*`/`$color-secondary` en `Curriculum`, `Items`, `Tabs`, `Resumen`, `SelectorIdioma` y `Button`, y al color de foco. Fuera de `<main>` (admin) todo sigue en aqua por el fallback.
- **PDF**: `CurriculumPDF.styles.ts` pasa a `estilosPDF(tema)` (memoizado por tema); `CurriculumPDF` usa la paleta de `perfil.tema` y pasa los estilos a sus subcomponentes. Los grises de texto no cambian.
- **PerfilForm**: grupo `Tema:` (`role="radiogroup"`) con 4 opciones; cada una es una muestra (`div` con el mismo degradado que el `border-image` del header: `linear-gradient(to right, claro, primario)`) y debajo un radio con el nombre (`Aqua`, `Autumn`, `Spring`, `Serious`). Por defecto `aqua`; en edición carga `perfil.tema ?? 'aqua'`. El payload siempre lleva `tema`.
- **Tests**: `temas` (paletas, fallback), `PerfilForm` (pinta, precarga, cambia y envía tema), `Curriculum` (variables en `<main>`), PDF (`estilosPDF` por tema).

**Fuera de alcance:**

- Tema en el admin (Header, Cards, formularios).
- Iconos de contacto (SVG en negro) y favicon.
- Modo oscuro.

## Criterios de aceptación

- [x] Perfil sin tema → CV y PDF en aqua, idénticos a antes.
- [x] Con `autumn`/`spring`/`serious` el header, pestañas, resumen, tarjetas, fechas, tecnologías, botón y selector de idioma usan la paleta del tema.
- [x] El PDF usa la misma paleta (barra lateral, títulos, viñetas, etiquetas).
- [x] En Perfil se ven 4 muestras con su degradado y un radio con el nombre; el elegido se guarda.
