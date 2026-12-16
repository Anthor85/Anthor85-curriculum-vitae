import type { CSSProperties } from 'react';

export const TEMAS = ['aqua', 'autumn', 'spring', 'serious'] as const;
export type Tema = (typeof TEMAS)[number];

export const TEMA_POR_DEFECTO: Tema = 'aqua';

export interface PaletaTema {
  nombre: string;
  primario: string;
  primarioOscuro: string;
  primarioHover: string;
  primarioClaro: string;
  primarioSuave: string;
  secundario: string;
}

// Fuente única de los colores de cada tema (web y PDF). `aqua` replica los
// valores de `_variables.scss`, que hacen de fallback fuera del CV.
export const PALETAS: Record<Tema, PaletaTema> = {
  aqua: {
    nombre: 'Aqua',
    primario: '#0024ea',
    primarioOscuro: '#3d3db8',
    primarioHover: '#303092',
    primarioClaro: '#7efafa',
    primarioSuave: '#eef1ff',
    secundario: '#6666e4',
  },
  autumn: {
    nombre: 'Autumn',
    primario: '#b4501a',
    primarioOscuro: '#7a3e1d',
    primarioHover: '#5a2d15',
    primarioClaro: '#f2b056',
    primarioSuave: '#fdf3e9',
    secundario: '#9c5a33',
  },
  spring: {
    nombre: 'Spring',
    primario: '#2e7d32',
    primarioOscuro: '#1b5e20',
    primarioHover: '#123f16',
    primarioClaro: '#b5e48c',
    primarioSuave: '#eef7ea',
    secundario: '#4a7c59',
  },
  serious: {
    nombre: 'Serious',
    primario: '#2f3439',
    primarioOscuro: '#16191c',
    primarioHover: '#000000',
    primarioClaro: '#adb5bd',
    primarioSuave: '#f1f3f5',
    secundario: '#495057',
  },
};

// Un tema ausente o desconocido (backend antiguo) cae en el de por defecto
export const temaValido = (tema?: string): Tema =>
  TEMAS.includes(tema as Tema) ? (tema as Tema) : TEMA_POR_DEFECTO;

export const paletaTema = (tema?: string): PaletaTema =>
  PALETAS[temaValido(tema)];

// Mismo degradado que el border-image del header del CV
export const degradadoTema = (tema?: string) => {
  const { primarioClaro, primario } = paletaTema(tema);
  return `linear-gradient(to right, ${primarioClaro}, ${primario})`;
};

// Custom properties que leen los `$tema-*` de `_variables.scss`
export const estiloTema = (tema?: string): CSSProperties => {
  const p = paletaTema(tema);
  return {
    '--tema-primario': p.primario,
    '--tema-primario-oscuro': p.primarioOscuro,
    '--tema-primario-hover': p.primarioHover,
    '--tema-primario-claro': p.primarioClaro,
    '--tema-primario-suave': p.primarioSuave,
    '--tema-secundario': p.secundario,
  } as CSSProperties;
};
