import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { exportToPDF } from '../helpers/exportToPDF';
import { tituloCurriculum } from '../helpers/metasCurriculum';
import { ordenarCurriculum } from '../helpers/ordenarCurriculum';
import { estiloTema } from '../helpers/temas';
import { Button } from '../components/Button';
import { Resumen } from '../components/Resumen';
import { Tabs } from '../components/Tabs';
import { useCurriculumStore, useIdioma } from '../hooks';
import {
  ConocimientoItem,
  Contacto,
  ExperienciaItem,
  FormacionComplementariaItem,
  FormacionItem,
} from './components/curriculum/items';
import { SelectorIdioma } from './components/curriculum/selectorIdioma';

import styles from './Curriculum.module.scss';
import { Spinner } from '../components/Spinner';

export const Curriculum = () => {
  const { t, i18n } = useTranslation();
  const idioma = useIdioma();
  const [preparandoPDF, setPreparandoPDF] = useState(false);
  const { curriculum, getCurriculum, loading, error } =
    useCurriculumStore(idioma);

  // index.tsx y entry-server.tsx ya fijan el idioma antes del primer render;
  // esto cubre el cambio de idioma al navegar con el selector.
  useEffect(() => {
    i18n.changeLanguage(idioma);
    document.documentElement.lang = idioma;
  }, [i18n, idioma]);

  useEffect(() => {
    if (!curriculum) getCurriculum();
  }, [curriculum, getCurriculum]);

  const { perfil } = curriculum || {};
  const {
    conocimientosOrdenados,
    experienciaOrdenada,
    formacionesOrdenadas,
    complementariasOrdenadas,
  } = ordenarCurriculum(curriculum);

  const nombreFichero = [perfil?.nombre, perfil?.apellidos]
    .filter((parte) => parte?.trim())
    .join(' ');
  const nombrePDF = nombreFichero
    ? t('pdf.nombreFichero', { nombre: nombreFichero })
    : t('pdf.nombreFicheroSinNombre');

  const titulo = tituloCurriculum(perfil);

  useEffect(() => {
    document.title = titulo;
  }, [titulo]);

  useEffect(() => {
    const favicon = document.querySelector<HTMLLinkElement>('#favicon');
    if (!favicon) return;
    if (perfil?.foto) {
      favicon.removeAttribute('type');
      favicon.href = perfil.foto;
    } else {
      favicon.type = 'image/svg+xml';
      favicon.href = '/favicon.svg';
    }
  }, [perfil?.foto]);

  const vacio = (mensaje: string) => <p className={styles.vacio}>{mensaje}</p>;

  const tabs = [
    {
      id: 'experiencia',
      titulo: t('curriculum.tabs.experiencia'),
      contenido: experienciaOrdenada.length
        ? experienciaOrdenada.map((item) => (
            <ExperienciaItem
              key={item.id}
              experiencia={item}
              conocimiento={conocimientosOrdenados}
            />
          ))
        : vacio(t('curriculum.vacio.experiencia')),
    },
    {
      id: 'formacion',
      titulo: t('curriculum.tabs.formacion'),
      contenido: formacionesOrdenadas.length
        ? formacionesOrdenadas.map((item) => (
            <FormacionItem key={item.id} formacion={item} />
          ))
        : vacio(t('curriculum.vacio.formacion')),
    },
    {
      id: 'formacion-complementaria',
      titulo: t('curriculum.tabs.formacionComplementaria'),
      contenido: complementariasOrdenadas.length
        ? complementariasOrdenadas.map((item) => (
            <FormacionComplementariaItem
              key={item.id}
              formacionComplementaria={item}
            />
          ))
        : vacio(t('curriculum.vacio.formacionComplementaria')),
    },
    {
      id: 'conocimientos',
      titulo: t('curriculum.tabs.conocimientos'),
      contenido: conocimientosOrdenados.length ? (
        <ul className={styles.conocimientos}>
          {conocimientosOrdenados.map((item) => (
            <ConocimientoItem key={item.id} conocimiento={item} />
          ))}
        </ul>
      ) : (
        vacio(t('curriculum.vacio.conocimientos'))
      ),
    },
  ];

  useEffect(() => {
    if (!preparandoPDF) return;
    const ordenado = ordenarCurriculum(curriculum);
    exportToPDF(
      {
        perfil: curriculum?.perfil || null,
        experiencia: ordenado.experienciaOrdenada,
        formaciones: ordenado.formacionesOrdenadas,
        formacionesComplementarias: ordenado.complementariasOrdenadas,
        conocimiento: ordenado.conocimientosOrdenados,
        idioma,
        t: i18n.getFixedT(idioma),
      },
      nombrePDF,
    ).finally(() => setPreparandoPDF(false));
  }, [preparandoPDF, curriculum, nombrePDF, idioma, i18n]);
  const cargando = loading || (!curriculum && !error);

  return cargando ? (
    <Spinner />
  ) : (
    <>
      <main
        id="mainPage"
        className={styles.MainPage}
        style={estiloTema(perfil?.tema)}
      >
        <header className={styles.header}>
          {perfil && (
            <div className={styles.name}>
              <h1>
                {perfil.nombre} {perfil.apellidos}
              </h1>
            </div>
          )}
        </header>
        <div className={styles.basicInformation}>
          <div className={styles.column}>
            <div className={styles.identidad}>
              <Contacto perfil={perfil || null} styles={styles} />
            </div>
            {perfil?.disponibilidad && (
              <p className={styles.disponibilidad}>{perfil.disponibilidad}</p>
            )}
            <div className={styles.acciones}>
              <Button
                onClick={() => setPreparandoPDF(true)}
                name={t('curriculum.descargarPDF')}
                icon="descarga"
              />
              <SelectorIdioma />
            </div>
          </div>
          <div className={styles.information}>
            {perfil?.descripcion && (
              <div className={styles.resumen}>
                <Resumen texto={perfil.descripcion} />
              </div>
            )}
            <Tabs tabs={tabs} />
          </div>
        </div>
      </main>
    </>
  );
};
