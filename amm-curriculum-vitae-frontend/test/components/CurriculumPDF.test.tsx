import { render, screen } from '@testing-library/react';
import { ReactNode } from 'react';

// react-pdf no renderiza en jsdom: sus primitivas se sustituyen por elementos
// DOM que conservan el texto, los enlaces y los metadatos
vi.mock('@react-pdf/renderer', () => ({
  Font: { registerHyphenationCallback: vi.fn() },
  StyleSheet: { create: <T,>(estilos: T) => estilos },
  Document: ({
    children,
    title,
    author,
    subject,
    language,
    producer,
  }: Record<string, unknown> & { children: ReactNode }) => (
    <div
      data-testid="documento"
      data-title={title as string}
      data-author={author as string}
      data-subject={subject as string}
      data-language={language as string}
      data-producer={producer as string}
    >
      {children}
    </div>
  ),
  Page: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  View: ({ children, wrap }: { children: ReactNode; wrap?: boolean }) => (
    <div data-wrap={wrap === false ? 'no' : undefined}>{children}</div>
  ),
  Text: ({
    children,
    render,
  }: {
    children?: ReactNode;
    render?: (datos: { pageNumber: number; totalPages: number }) => string;
  }) => (
    <span>{render ? render({ pageNumber: 1, totalPages: 2 }) : children}</span>
  ),
  Link: ({ children, src }: { children: ReactNode; src: string }) => (
    <a href={src}>{children}</a>
  ),
  Image: ({ src }: { src: string }) => <img src={src} alt="foto" />,
}));

import {
  CurriculumPDF,
  DatosCurriculumPDF,
} from '../../src/pages/components/curriculum/pdf/CurriculumPDF';
import { estilosPDF } from '../../src/pages/components/curriculum/pdf/CurriculumPDF.styles';
import i18n from '../../src/i18n';
import { ConocimientoPrioridad } from '../../src/interfaces/conocimiento.interface';

const datos: DatosCurriculumPDF = {
  perfil: {
    id: 'p',
    nombre: 'Ana',
    apellidos: 'Pérez',
    email: 'ana@correo.com',
    telefono: '600 11 22 33',
    direccion: 'Madrid',
    descripcion: 'Desarrolladora full stack',
    foto: 'data:image/jpeg;base64,FOTO',
    webURL: 'https://ana.dev/',
    linkedinURL: 'https://www.linkedin.com/in/ana/',
    githubURL: 'https://github.com/ana',
  },
  conocimiento: [
    { id: 'c1', titulo: 'Angular', prioridad: ConocimientoPrioridad.MUY_ALTA },
    { id: 'c2', titulo: 'Docker', prioridad: ConocimientoPrioridad.ALTA },
    { id: 'c3', titulo: 'Node', prioridad: ConocimientoPrioridad.BAJA },
    { id: 'c4', titulo: 'React', prioridad: ConocimientoPrioridad.MUY_BAJA },
  ],
  experiencia: [
    {
      id: 'e1',
      empresa: 'Everis',
      descripcion: 'Desarrolladora',
      fechaInicio: '2020-03-15T00:00:00',
      fechaFin: '2022-06-15T00:00:00',
      tecnologias: ['c1', 'c2', 'c4'],
      hitos: [
        { id: 'h1', descripcion: 'Migró la app a Angular', experiencia: 'e1' },
        {
          id: 'h2',
          descripcion: 'Redujo el tiempo de carga',
          experiencia: 'e1',
        },
      ],
    },
  ],
  formaciones: [
    {
      id: 'f1',
      titulo: 'Ingeniería Informática',
      institucion: 'UPM',
      fechaFin: '2019-06-15T00:00:00',
      extras: [
        { id: 'x1', descripcion: 'Proyecto Fin de Grado', formacion: 'f1' },
        {
          id: 'x2',
          descripcion: 'Intensificación en software',
          formacion: 'f1',
        },
      ],
    },
  ],
  formacionesComplementarias: [
    { id: 'fc1', titulo: 'Curso de React' },
  ] as DatosCurriculumPDF['formacionesComplementarias'],
  idioma: 'es',
  t: i18n.getFixedT('es'),
};

const renderPDF = (cambios: Partial<DatosCurriculumPDF> = {}) =>
  render(<CurriculumPDF {...datos} {...cambios} />);

describe('CurriculumPDF', () => {
  test('pinta cabecera, descripción y foto', () => {
    renderPDF();

    expect(screen.getByText('Ana Pérez')).toBeInTheDocument();
    expect(screen.getByText('Desarrolladora full stack')).toBeInTheDocument();
    expect(screen.getByAltText('foto')).toHaveAttribute(
      'src',
      'data:image/jpeg;base64,FOTO',
    );
  });

  test('sin foto no pinta imagen', () => {
    renderPDF({ perfil: { ...datos.perfil!, foto: undefined } });

    expect(screen.queryByAltText('foto')).not.toBeInTheDocument();
  });

  test('email y teléfono son enlaces mailto: y tel:', () => {
    renderPDF();

    expect(
      screen.getByRole('link', { name: 'ana@correo.com' }),
    ).toHaveAttribute('href', 'mailto:ana@correo.com');
    expect(screen.getByRole('link', { name: '600 11 22 33' })).toHaveAttribute(
      'href',
      'tel:600112233',
    );
  });

  test('web, LinkedIn y GitHub se escriben sin https:// y son enlaces', () => {
    renderPDF();

    expect(screen.getByRole('link', { name: 'ana.dev' })).toHaveAttribute(
      'href',
      'https://ana.dev/',
    );
    expect(
      screen.getByRole('link', { name: 'www.linkedin.com/in/ana' }),
    ).toHaveAttribute('href', 'https://www.linkedin.com/in/ana/');
    expect(
      screen.getByRole('link', { name: 'github.com/ana' }),
    ).toHaveAttribute('href', 'https://github.com/ana');
  });

  test('sin webURL, linkedinURL ni githubURL no se pintan esos enlaces', () => {
    renderPDF({
      perfil: {
        ...datos.perfil!,
        webURL: '',
        linkedinURL: '',
        githubURL: undefined,
      },
    });

    expect(screen.queryByText('Web')).not.toBeInTheDocument();
    expect(screen.queryByText(/ana\.dev/)).not.toBeInTheDocument();
    expect(screen.queryByText(/linkedin/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/github/i)).not.toBeInTheDocument();
  });

  test('una URL larga baja su último tramo a una segunda línea', () => {
    renderPDF({
      perfil: {
        ...datos.perfil!,
        linkedinURL:
          'https://www.linkedin.com/in/antonio-macian-martinez-4b744a86',
      },
    });

    const enlace = screen.getByRole('link', { name: /antonio-macian/ });
    expect(enlace.textContent).toBe(
      'www.linkedin.com/in/\nantonio-macian-martinez-4b744a86',
    );
    expect(enlace).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/antonio-macian-martinez-4b744a86',
    );
  });

  test('competencias: todos los conocimientos en el orden recibido, sin rótulos', () => {
    renderPDF();

    expect(screen.getByText('Competencias')).toBeInTheDocument();
    // Las tecnologías del puesto van en una sola línea y no casan aquí
    expect(
      screen
        .getAllByText(/^(Angular|Docker|Node|React)$/)
        .map((el) => el.textContent),
    ).toEqual(['Angular', 'Docker', 'Node', 'React']);
    [
      'Competencias clave',
      'Avanzado',
      'Intermedio',
      'Básico',
      ...Object.values(ConocimientoPrioridad),
    ].forEach((texto) =>
      expect(screen.queryByText(texto)).not.toBeInTheDocument(),
    );
  });

  test('los iconos de los conocimientos no salen en el PDF ni cambian su salida', () => {
    const { container: sinIconos, unmount } = renderPDF();
    const htmlSinIconos = sinIconos.innerHTML;
    unmount();

    const { container } = renderPDF({
      conocimiento: datos.conocimiento.map((c) => ({
        ...c,
        icono:
          '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0h1v1z"/></svg>',
      })),
    });

    expect(container.innerHTML).toBe(htmlSinIconos);
    expect(container.innerHTML).not.toMatch(/svg/i);
  });

  test('sin conocimientos no pinta la sección Competencias', () => {
    renderPDF({ conocimiento: [] });

    expect(screen.queryByText('Competencias')).not.toBeInTheDocument();
  });

  test('experiencia: empresa, cargo, fechas, tecnologías en línea e hitos', () => {
    renderPDF();

    expect(screen.getByText('Everis')).toBeInTheDocument();
    expect(screen.getByText('Desarrolladora')).toBeInTheDocument();
    expect(screen.getByText('03/2020 - 06/2022')).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, el) => el?.textContent === 'Tecnologías: Angular, Docker, React',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Migró la app a Angular')).toBeInTheDocument();
    expect(screen.getByText('Redujo el tiempo de carga')).toBeInTheDocument();
  });

  test('las tecnologías del puesto siguen el orden de los conocimientos recibidos', () => {
    renderPDF({ conocimiento: [...datos.conocimiento].reverse() });

    expect(
      screen.getByText(
        (_, el) => el?.textContent === 'Tecnologías: React, Docker, Angular',
      ),
    ).toBeInTheDocument();
  });

  test('sin tecnologías no pinta la línea Tecnologías', () => {
    renderPDF({ experiencia: [{ ...datos.experiencia[0], tecnologias: [] }] });

    expect(screen.queryByText(/Tecnologías/)).not.toBeInTheDocument();
  });

  test('ningún bloque se parte entre páginas', () => {
    const { container } = renderPDF();

    const sinPartir = container.querySelectorAll('[data-wrap="no"]');
    // cabecera principal + 6 datos de contacto + 4 competencias + cabecera
    // del puesto + 2 hitos + 2 formaciones (académica y complementaria)
    expect(sinPartir).toHaveLength(16);
  });

  test('formación académica: extras con viñeta, en el mismo bloque que su título', () => {
    renderPDF();

    const bloque = screen
      .getByText('Proyecto Fin de Grado')
      .closest('[data-wrap="no"]');
    expect(bloque).toHaveTextContent('Ingeniería Informática (UPM - 2019)');
    expect(bloque).toHaveTextContent('Intensificación en software');
  });

  test('formación sin extras no pinta lista', () => {
    renderPDF({
      formaciones: [{ ...datos.formaciones[0], extras: [] }],
    });

    expect(screen.queryByText('Proyecto Fin de Grado')).not.toBeInTheDocument();
    expect(screen.getByText('Ingeniería Informática')).toBeInTheDocument();
  });

  test('formaciones: título e (institución - fecha), omitido si no hay datos', () => {
    renderPDF();

    expect(screen.getByText('Ingeniería Informática')).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, el) => el?.textContent === 'Ingeniería Informática (UPM - 2019)',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Curso de React')).toBeInTheDocument();
    expect(screen.queryByText(/\(\)/)).not.toBeInTheDocument();
  });

  test('las secciones vacías no se pintan', () => {
    renderPDF({
      experiencia: [],
      formaciones: [],
      formacionesComplementarias: [],
    });

    expect(screen.queryByText('Experiencia')).not.toBeInTheDocument();
    expect(screen.queryByText('Formación Académica')).not.toBeInTheDocument();
    expect(
      screen.queryByText('Formación Complementaria'),
    ).not.toBeInTheDocument();
  });

  test('pie con nombre y número de página', () => {
    renderPDF();

    expect(screen.getByText('Ana Pérez · Página 1 de 2')).toBeInTheDocument();
  });

  test('metadatos del documento', () => {
    renderPDF();

    const documento = screen.getByTestId('documento');
    expect(documento).toHaveAttribute(
      'data-title',
      'Ana Pérez | Curriculum Vitae',
    );
    expect(documento).toHaveAttribute('data-author', 'Ana Pérez');
    expect(documento).toHaveAttribute(
      'data-subject',
      'Desarrolladora full stack',
    );
    expect(documento).toHaveAttribute('data-language', 'es');
    expect(documento).toHaveAttribute('data-producer', 'Curriculum Vitae');
  });

  test('sin perfil no hay cabecera, ni pie, ni autor', () => {
    renderPDF({ perfil: null });

    expect(screen.queryByText('Ana Pérez')).not.toBeInTheDocument();
    expect(screen.queryByText(/Página/)).not.toBeInTheDocument();
    expect(screen.getByText('Everis')).toBeInTheDocument();
    expect(screen.getByTestId('documento')).not.toHaveAttribute('data-author');
    expect(screen.getByTestId('documento')).toHaveAttribute(
      'data-title',
      'Curriculum Vitae',
    );
  });

  test('en inglés traduce rótulos, fechas, pie e idioma del documento', () => {
    renderPDF({
      idioma: 'en',
      t: i18n.getFixedT('en'),
      experiencia: [{ ...datos.experiencia[0], fechaFin: undefined }],
      perfil: { ...datos.perfil!, disponibilidad: 'Immediate' },
    });

    ['Skills', 'Experience', 'Education', 'Additional Training'].forEach(
      (texto) => expect(screen.getByText(texto)).toBeInTheDocument(),
    );
    ['Address', 'Phone', 'Availability'].forEach((texto) =>
      expect(screen.getByText(texto)).toBeInTheDocument(),
    );
    expect(screen.getByText('Key achievements:')).toBeInTheDocument();
    expect(screen.getByText(/- Present$/)).toBeInTheDocument();
    expect(screen.getByText('Ana Pérez · Page 1 of 2')).toBeInTheDocument();
    expect(screen.getByTestId('documento')).toHaveAttribute(
      'data-language',
      'en',
    );
    expect(screen.queryByText('Competencias')).not.toBeInTheDocument();
  });

  test('estilosPDF aplica la paleta del tema', () => {
    const otono = estilosPDF('autumn');

    expect(otono.fondoLateral.backgroundColor).toBe('#fdf3e9');
    expect(otono.tituloSeccion.color).toBe('#b4501a');
    expect(otono.tituloSeccion.borderBottomColor).toBe('#b4501a');
    expect(otono.etiquetaContacto.color).toBe('#7a3e1d');
    expect(otono.vineta.color).toBe('#b4501a');
  });

  test('estilosPDF sin tema o con uno desconocido usa aqua y reutiliza los estilos', () => {
    const aqua = estilosPDF('aqua');

    expect(aqua.tituloSeccion.color).toBe('#0024ea');
    expect(estilosPDF()).toBe(aqua);
    expect(estilosPDF('neon')).toBe(aqua);
  });
});
