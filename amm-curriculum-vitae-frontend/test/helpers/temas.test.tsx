import {
  degradadoTema,
  estiloTema,
  PALETAS,
  paletaTema,
  TEMAS,
  temaValido,
} from '../../src/helpers/temas';

describe('temas', () => {
  test('hay una paleta por tema', () => {
    expect(TEMAS).toEqual(['aqua', 'autumn', 'spring', 'serious']);
    expect(Object.keys(PALETAS)).toEqual([...TEMAS]);
  });

  test('aqua conserva los azules de marca', () => {
    expect(PALETAS.aqua).toMatchObject({
      primario: '#0024ea',
      primarioOscuro: '#3d3db8',
      primarioClaro: '#7efafa',
      primarioSuave: '#eef1ff',
      secundario: '#6666e4',
    });
  });

  test.each([undefined, '', 'neon'])('un tema %s cae en aqua', (tema) => {
    expect(temaValido(tema)).toBe('aqua');
    expect(paletaTema(tema)).toBe(PALETAS.aqua);
  });

  test('un tema válido devuelve su paleta', () => {
    expect(temaValido('autumn')).toBe('autumn');
    expect(paletaTema('spring')).toBe(PALETAS.spring);
  });

  test('degradadoTema replica el border-image del header', () => {
    expect(degradadoTema('serious')).toBe(
      'linear-gradient(to right, #adb5bd, #2f3439)',
    );
  });

  test('estiloTema expone la paleta como custom properties', () => {
    expect(estiloTema('autumn')).toEqual({
      '--tema-primario': '#b4501a',
      '--tema-primario-oscuro': '#7a3e1d',
      '--tema-primario-hover': '#5a2d15',
      '--tema-primario-claro': '#f2b056',
      '--tema-primario-suave': '#fdf3e9',
      '--tema-secundario': '#9c5a33',
    });
  });
});
