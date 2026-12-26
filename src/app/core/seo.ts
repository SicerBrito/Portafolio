import { DOCUMENT, Service, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

export const SITIO = 'https://sicerbrito.dev';

/**
 * Canónica, vista previa al compartir e idiomas alternos. App la llama al terminar cada navegación,
 * cuando la página ya puso su título y su descripción: así ninguna página repite este código.
 * La imagen de cada ruta vive en public/og/<nombre>.png (se generan con herramientas/imagenes-og.mjs).
 */
@Service()
export class Seo {
  private readonly documento = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly titulo = inject(Title);

  aplicar(url: string): void {
    const ruta = url.split(/[?#]/)[0].replace(/\/$/, '');
    // Con barra final: Cloudflare sirve cada carpeta así y redirige la dirección sin ella.
    const canonica = `${SITIO}${ruta}/`;
    const ingles = ruta === '/en';
    const imagen = `${SITIO}/og/${ruta ? ruta.split('/').pop() : 'inicio'}.png`;
    const titulo = this.titulo.getTitle();
    const descripcion = this.meta.getTag('name="description"')?.content ?? '';

    const abiertas: Record<string, string> = {
      'og:type': 'website',
      'og:site_name': 'Sicer Brito',
      'og:locale': ingles ? 'en_US' : 'es_CO',
      'og:url': canonica,
      'og:title': titulo,
      'og:description': descripcion,
      'og:image': imagen,
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': titulo,
    };
    for (const [property, content] of Object.entries(abiertas)) this.meta.updateTag({ property, content });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });

    this.enlace('canonical', canonica);
    // Solo la portada existe en los dos idiomas.
    this.documento.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((l) => l.remove());
    if (ruta === '' || ingles) {
      this.alterno('es', `${SITIO}/`);
      this.alterno('en', `${SITIO}/en/`);
      this.alterno('x-default', `${SITIO}/`);
    }
  }

  private enlace(rel: string, href: string): void {
    let nodo = this.documento.head.querySelector(`link[rel="${rel}"]`);
    if (!nodo) {
      nodo = this.documento.createElement('link');
      nodo.setAttribute('rel', rel);
      this.documento.head.appendChild(nodo);
    }
    nodo.setAttribute('href', href);
  }

  private alterno(idioma: string, href: string): void {
    const nodo = this.documento.createElement('link');
    nodo.setAttribute('rel', 'alternate');
    nodo.setAttribute('hreflang', idioma);
    nodo.setAttribute('href', href);
    this.documento.head.appendChild(nodo);
  }
}
