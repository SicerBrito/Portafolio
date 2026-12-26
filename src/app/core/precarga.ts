import { DOCUMENT, inject } from '@angular/core';

/**
 * Un recurso crítico para pedir desde el <head>, antes de que el navegador lo descubra por su
 * cuenta (una fuente que solo aparece al llegar el CSS, la imagen del primer pantallazo).
 */
export interface Precarga {
  /**
   * URL EXACTA con la que después se usa (la misma cadena del @font-face, del src o del loader).
   * Si difiere, el navegador no reconoce la precarga y descarga dos veces. Necesita un nombre
   * estable: los archivos con hash del build (/media/…-HASH.woff2) no sirven aquí.
   */
  href: string;
  como: 'font' | 'image' | 'style' | 'script' | 'fetch';
  /** Tipo MIME. En fuentes .woff2/.woff se pone solo; en imágenes ayuda a saltar formatos no soportados. */
  tipo?: string;
  /** Imágenes responsivas: el mismo srcset y sizes del <img>, para que reutilice la descarga. */
  srcset?: string;
  sizes?: string;
  /** fetchpriority. Para la imagen del LCP, 'high'. */
  prioridad?: 'high' | 'low' | 'auto';
  /** Solo para esta consulta de medios (por ejemplo, una imagen que solo se usa en escritorio). */
  media?: string;
  /**
   * Modo CORS. Las fuentes y 'fetch' lo llevan siempre ('anonymous') porque así se piden.
   * Para una imagen que se carga con crossOrigin (texturas de three.js, lienzos), pon 'anonymous'.
   */
  crossorigin?: 'anonymous' | 'use-credentials';
}

/**
 * Agrega `<link rel="preload">` al <head>, una sola vez por recurso.
 *
 * Funciona en el prerender: llamada en el constructor (o en un inicializador de campo) del
 * componente de una ruta, el <link> queda escrito en el HTML de esa ruta y el navegador lo pide
 * apenas lee el <head>. En el navegador, al llegar a la ruta navegando, encuentra el <link> del
 * prerender y no lo duplica; si no existe (se llegó desde otra ruta), lo crea y la descarga
 * empieza en ese momento.
 *
 * Fuera de un contexto de inyección, pasa el documento: `precargar(recurso, documento)`.
 */
export function precargar(recurso: Precarga, documento: Document = inject(DOCUMENT)): void {
  const head = documento.head;
  if (!head) return;

  const srcset = recurso.srcset ?? '';
  const clave = `${recurso.como}|${recurso.href}|${srcset}`;
  for (const existente of Array.from(head.querySelectorAll('link[rel="preload"]'))) {
    const suya = `${existente.getAttribute('as') ?? ''}|${existente.getAttribute('href') ?? ''}|${
      existente.getAttribute('imagesrcset') ?? ''
    }`;
    if (suya === clave) return;
  }

  const enlace = documento.createElement('link');
  enlace.setAttribute('rel', 'preload');
  enlace.setAttribute('as', recurso.como);
  enlace.setAttribute('href', recurso.href);

  const tipo = recurso.tipo ?? tipoDeFuente(recurso);
  if (tipo) enlace.setAttribute('type', tipo);

  const crossorigin =
    recurso.crossorigin ?? (recurso.como === 'font' || recurso.como === 'fetch' ? 'anonymous' : null);
  if (crossorigin) enlace.setAttribute('crossorigin', crossorigin);

  if (recurso.srcset) enlace.setAttribute('imagesrcset', recurso.srcset);
  if (recurso.sizes) enlace.setAttribute('imagesizes', recurso.sizes);
  if (recurso.prioridad) enlace.setAttribute('fetchpriority', recurso.prioridad);
  if (recurso.media) enlace.setAttribute('media', recurso.media);

  // Antes del primer script u hoja de estilos del <head>: es lo primero que lee el navegador.
  // Las precargas quedan en el orden en que se pidieron.
  const primerRecurso = Array.from(head.children).find(
    (hijo) =>
      hijo.tagName === 'SCRIPT' ||
      hijo.tagName === 'STYLE' ||
      (hijo.tagName === 'LINK' && hijo.getAttribute('rel') === 'stylesheet'),
  );
  head.insertBefore(enlace, primerRecurso ?? null);
}

function tipoDeFuente(recurso: Precarga): string | null {
  if (recurso.como !== 'font') return null;
  const ruta = recurso.href.split(/[?#]/)[0].toLowerCase();
  if (ruta.endsWith('.woff2')) return 'font/woff2';
  if (ruta.endsWith('.woff')) return 'font/woff';
  return null;
}
