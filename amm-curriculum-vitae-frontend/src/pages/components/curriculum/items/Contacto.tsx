import { useTranslation } from 'react-i18next';

import {
  enlaceEmail,
  enlaceMaps,
  enlaceTelefono,
} from '../../../../helpers/enlacesContacto';
import { getIcons, type IconName } from '../../../../helpers/getIcons';
import { urlFoto } from '../../../../helpers/urlFoto';
import { Perfil } from '../../../../interfaces/perfil.interface';

interface ContactoProps {
  perfil: Perfil<string> | null;
  styles: CSSModuleClasses;
}

interface Linea {
  icono: IconName;
  texto: string;
  href: string;
  externa: boolean;
}

export const Contacto = ({ perfil, styles }: ContactoProps) => {
  const { t } = useTranslation();
  const lineas: Linea[] = perfil
    ? [
        {
          icono: 'chincheta',
          texto: perfil.direccion,
          href: enlaceMaps(perfil.direccion),
          externa: true,
        },
        {
          icono: 'telefono',
          texto: perfil.telefono,
          href: enlaceTelefono(perfil.telefono),
          externa: false,
        },
        {
          icono: 'sobre',
          texto: perfil.email,
          href: enlaceEmail(perfil.email),
          externa: false,
        },
        ...(perfil.webURL
          ? [
              {
                icono: 'web' as const,
                texto: t('contacto.web'),
                href: perfil.webURL,
                externa: true,
              },
            ]
          : []),
        ...(perfil.linkedinURL
          ? [
              {
                icono: 'linkedin' as const,
                texto: 'LinkedIn',
                href: perfil.linkedinURL,
                externa: true,
              },
            ]
          : []),
        ...(perfil.githubURL
          ? [
              {
                icono: 'github' as const,
                texto: 'GitHub',
                href: perfil.githubURL,
                externa: true,
              },
            ]
          : []),
      ]
    : [];

  // dirección, teléfono y email; el resto son enlaces a redes
  const LINEAS_DATOS = 3;

  const renderLinea = ({ icono, texto, href, externa }: Linea) => (
    <a
      key={icono}
      className={styles.contacto__linea}
      href={href}
      {...(externa && { target: '_blank', rel: 'noopener noreferrer' })}
    >
      <img src={getIcons(icono)} alt="" />
      <span>{texto}</span>
    </a>
  );

  return (
    <>
      {perfil?.foto && (
        <img
          className={styles.photo}
          src={urlFoto(perfil.foto)}
          alt={`${perfil.nombre} ${perfil.apellidos}`}
          // Drive responde 429 a las peticiones con Referer de localhost
          referrerPolicy="no-referrer"
          width={150}
        />
      )}
      {perfil && (
        <div className={styles.contacto}>
          <div className={styles.contacto__datos}>
            {lineas.slice(0, LINEAS_DATOS).map(renderLinea)}
          </div>
          <div className={styles.contacto__redes}>
            {lineas.slice(LINEAS_DATOS).map(renderLinea)}
          </div>
          {perfil.idiomas && perfil.idiomas.length > 0 && (
            <div className={styles.contacto__idiomas}>
              <h2>
                <img src={getIcons('idiomas')} alt="" />
                {t('contacto.idiomas')}
              </h2>
              <ul>
                {perfil.idiomas.map(({ idioma, nivel }) => (
                  <li key={idioma}>
                    {idioma} · {nivel}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </>
  );
};
