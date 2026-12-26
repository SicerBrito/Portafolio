import { Component, DOCUMENT, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivationEnd, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Cabecera } from './ui/cabecera';
import { Pie } from './ui/pie';
import { Idioma, idiomaDe } from './core/idioma';
import { Movimiento } from './core/movimiento';
import { Seo } from './core/seo';
import { precalentarGsap } from './core/gsap';
import { esperarLibre, permitePrecarga, trasCarga } from './core/carga';
import { routes, type Precalentar } from './app.routes';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Cabecera, Pie],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly idioma = inject(Idioma).actual;

  constructor() {
    const router = inject(Router);
    const seo = inject(Seo);
    // También en el prerenderizado: de aquí salen la canónica y la vista previa de cada página.
    router.events.subscribe((evento) => {
      if (!(evento instanceof NavigationEnd)) return;
      this.idioma.set(idiomaDe(evento.urlAfterRedirects));
      seo.aplicar(evento.urlAfterRedirects);
    });

    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const documento = inject(DOCUMENT);
    const raiz = documento.documentElement;
    // El cambio de ventana se abre desde donde el visitante hizo clic.
    window.addEventListener(
      'pointerdown',
      (e) => {
        raiz.style.setProperty('--vt-x', `${e.clientX}px`);
        raiz.style.setProperty('--vt-y', `${e.clientY}px`);
      },
      { capture: true, passive: true },
    );

    // Si la ruta anima con GSAP desde el primer pantallazo, la descarga empieza al activarse
    // (ya con el código de la ruta listo), no cuando el componente termina de pintarse: así la
    // animación llega antes. Con movimiento reducido no se anima nada, así que no se pide.
    const movimiento = inject(Movimiento);
    router.events.subscribe((evento) => {
      if (!(evento instanceof ActivationEnd) || movimiento.reducido()) return;
      const pista = evento.snapshot.data['precalentar'] as Precalentar | undefined;
      if (pista?.gsap) precalentarGsap({ splitText: pista.splitText });
    });

    // Precarga de las demás rutas por cercanía o intención: su código se pide cuando la página ya
    // terminó lo suyo y el navegador está libre. Con ahorro de datos o en 2g, ni eso.
    void trasCarga()
      .then(() => esperarLibre())
      .then(async () => {
        if (!permitePrecarga()) return;
        const { vigilarRutas } = await import('./core/precarga-rutas');
        vigilarRutas(routes, documento);
      })
      .catch(() => undefined);
  }
}
