import { DOCUMENT, inject, mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { BEFORE_APP_SERIALIZED } from '@angular/platform-server';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';

/**
 * Angular deja el script de main y sus modulepreload al final del <body>: en la portada, a 99 000
 * de los 100 000 bytes del HTML. El navegador no pide el JS hasta que le llega casi todo el
 * documento, y en una red lenta eso es al menos un viaje de ida y vuelta perdido.
 *
 * Antes de escribir el HTML de cada ruta, esto los adelanta al <head> como modulepreload, en el
 * mismo orden. Van al final del <head>, detrás de las precargas de fuentes e imágenes, que siguen
 * yendo primero. No cambia qué se ejecuta ni cuándo: los módulos corren igual al terminar de leer
 * el documento.
 */
function adelantarModulos(documento: Document): void {
  const { head, body } = documento;
  if (!head || !body) return;

  const enHead = new Set(
    Array.from(head.querySelectorAll('link[rel="modulepreload"]')).map((l) => l.getAttribute('href')),
  );
  for (const nodo of Array.from(body.querySelectorAll('script[type="module"][src], link[rel="modulepreload"]'))) {
    const esScript = nodo.tagName === 'SCRIPT';
    const href = nodo.getAttribute(esScript ? 'src' : 'href');
    if (!href || enHead.has(href)) {
      if (!esScript) nodo.remove();
      continue;
    }
    enHead.add(href);
    if (esScript) {
      // El script se queda donde está (los módulos son diferidos); al <head> va su precarga.
      const precarga = documento.createElement('link');
      precarga.setAttribute('rel', 'modulepreload');
      precarga.setAttribute('href', href);
      head.appendChild(precarga);
    } else {
      head.appendChild(nodo);
    }
  }
}

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    {
      provide: BEFORE_APP_SERIALIZED,
      useFactory: () => {
        const documento = inject(DOCUMENT);
        return () => adelantarModulos(documento);
      },
      multi: true,
    },
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
