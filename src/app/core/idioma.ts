import { DOCUMENT, PlatformLocation } from '@angular/common';
import { Service, effect, inject, signal } from '@angular/core';

export type CodigoIdioma = 'es' | 'en';

/** Solo la portada tiene versión en inglés; los mundos y los servicios van en español. */
export const idiomaDe = (url: string): CodigoIdioma => (/^\/en\/?(?:[?#]|$)/.test(url) ? 'en' : 'es');

/** El idioma de la página activa. App lo actualiza en cada navegación. */
@Service()
export class Idioma {
  private readonly documento = inject(DOCUMENT);
  /** Nace del enlace con el que se abrió: la cabecera no arranca en español para cambiar después. */
  readonly actual = signal<CodigoIdioma>(idiomaDe(inject(PlatformLocation).pathname));

  constructor() {
    effect(() => this.documento.documentElement.setAttribute('lang', this.actual()));
  }
}

/** 22000 → «22.000» en español y «22,000» en inglés. */
export const miles = (n: number, idioma: CodigoIdioma): string =>
  String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, idioma === 'en' ? ',' : '.');
