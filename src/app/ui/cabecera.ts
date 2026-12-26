import { Component, ElementRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Idioma } from '../core/idioma';
import { Mundo } from '../core/mundo';
import { PROYECTOS } from '../contenido/proyectos';

const TEXTOS = {
  es: {
    base: '/',
    rotulo: 'Secciones',
    menu: 'Menú',
    proyectos: 'Proyectos',
    servicios: 'Servicios',
    metodo: 'Cómo trabajo',
    trayectoria: 'Trayectoria',
    contacto: 'Contacto',
    otro: { ruta: '/en', lang: 'en', nombre: 'English' },
  },
  en: {
    base: '/en',
    rotulo: 'Sections',
    menu: 'Menu',
    proyectos: 'Projects',
    servicios: 'Services',
    metodo: 'How I work',
    trayectoria: 'Experience',
    contacto: 'Contact',
    otro: { ruta: '/', lang: 'es', nombre: 'Español' },
  },
};

@Component({
  selector: 'app-cabecera',
  imports: [RouterLink],
  host: {
    '(document:keydown.escape)': 'abierto.set(false)',
    '(document:pointerdown)': 'tocarFuera($event)',
  },
  templateUrl: './cabecera.html',
  styles: `
    :host {
      display: block;
      position: sticky;
      top: env(safe-area-inset-top, 0px);
      z-index: 9;
    }
    :host::before {
      content: '';
      position: fixed;
      inset: 0 0 auto;
      height: env(safe-area-inset-top, 0px);
      background: var(--bg);
    }
    .cabecera {
      position: relative;
      background: var(--bg);
      border-bottom: 1px solid var(--line);
      transition: background-color 400ms var(--ease-out);
    }
    /* Cuánto de la página se ha recorrido, sin JS: una animación atada al scroll. */
    @supports (animation-timeline: scroll()) {
      .cabecera::after {
        content: '';
        position: absolute;
        inset: auto 0 -1px;
        height: 2px;
        background: linear-gradient(90deg, color-mix(in oklab, var(--signal) 35%, transparent), var(--signal));
        transform-origin: left;
        animation: recorrido linear both;
        animation-timeline: scroll(root);
      }
    }
    @keyframes recorrido {
      from {
        transform: scaleX(0);
      }
      to {
        transform: scaleX(1);
      }
    }
    .fila {
      display: flex;
      align-items: center;
      gap: 20px;
      min-height: var(--cabecera);
    }
    .marca {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-family: var(--font-display);
      font-weight: 800;
      font-size: 1.375rem;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      text-decoration: none;
    }
    .marca::before {
      content: '';
      width: 14px;
      height: 14px;
      background: var(--signal);
    }
    .mundo {
      color: var(--signal-text);
    }
    .nav {
      margin-left: auto;
    }
    .nav,
    .secciones {
      display: flex;
      align-items: center;
      gap: 22px;
    }
    .menu-boton {
      display: none;
    }
    .nav a {
      font-family: var(--font-mono);
      font-size: var(--fs-label);
      letter-spacing: 0.06em;
      text-transform: uppercase;
      text-decoration: none;
      color: var(--ink-2);
      padding-block: 10px;
    }
    .nav a:hover {
      color: var(--ink);
    }
    .nav .nav-cta {
      color: var(--on-signal);
      background: var(--signal-fondo, var(--signal));
      padding: 10px 14px;
    }
    .nav .nav-cta:hover {
      color: var(--on-signal);
    }
    @media (max-width: 760px) {
      .fila {
        gap: 12px;
      }
      .mundo {
        display: none;
      }
      /* El menú baja de la cabecera como una persiana. */
      .secciones {
        position: absolute;
        inset: 100% 0 auto;
        display: grid;
        gap: 0;
        padding: 8px 16px 20px;
        background: var(--bg);
        border-block: 1px solid var(--line);
        visibility: hidden;
        clip-path: inset(0 0 100%);
        transition:
          clip-path 320ms var(--ease-out),
          visibility 0s 320ms;
      }
      .secciones.abierto {
        visibility: visible;
        clip-path: inset(0);
        transition: clip-path 320ms var(--ease-out);
      }
      .secciones a {
        padding-block: 15px;
        border-bottom: 1px solid var(--line);
        font-size: 1rem;
        color: var(--ink);
      }
      .secciones a:last-child {
        border-bottom: 0;
      }
      .menu-boton {
        display: grid;
        place-content: center;
        gap: 7px;
        width: 44px;
        height: 44px;
        margin-right: -10px;
        padding: 0;
        border: 0;
        background: none;
        cursor: pointer;
      }
      .menu-boton span {
        width: 24px;
        height: 2px;
        background: var(--ink);
        transition: transform 260ms var(--ease-out);
      }
      .menu-boton[aria-expanded='true'] span:first-child {
        transform: translateY(4.5px) rotate(45deg);
      }
      .menu-boton[aria-expanded='true'] span:last-child {
        transform: translateY(-4.5px) rotate(-45deg);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .secciones,
      .secciones.abierto,
      .menu-boton span {
        transition: none;
      }
    }
  `,
})
export class Cabecera {
  private readonly mundo = inject(Mundo);
  private readonly idioma = inject(Idioma).actual;
  private readonly anfitrion = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly textos = computed(() => TEXTOS[this.idioma()]);
  /** Solo cuenta en el celular: en pantallas anchas las secciones siempre están a la vista. */
  protected readonly abierto = signal(false);
  protected readonly enMundo = computed(() => {
    const actual = this.mundo.actual();
    if (actual === 'planta') return null;
    return PROYECTOS.find((p) => p.mundo === actual)?.nombre ?? null;
  });

  protected tocarFuera(evento: Event): void {
    if (this.abierto() && !this.anfitrion.contains(evento.target as Node)) this.abierto.set(false);
  }
}
