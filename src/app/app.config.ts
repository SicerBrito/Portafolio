import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withViewTransitions,
} from '@angular/router';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Sin estrategia de precarga del router (NoPreloading): la precarga de rutas la hace
    // core/precarga-rutas.ts, que App pide después de `load`, para no sumar código al arranque.
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'top' }),
      withViewTransitions({ skipInitialTransition: true }),
    ),
    // Hidratación completa con repetición de eventos: un toque antes de hidratar no se pierde.
    // La incremental (@defer con hydrate on …) queda para una tanda aparte.
    provideClientHydration(withEventReplay()),
  ],
};
