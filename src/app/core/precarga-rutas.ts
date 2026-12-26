import type { Routes } from '@angular/router';
import {
  alCambiarRed,
  calidadRed,
  cuandoLibre,
  esperarLibre,
  observarCercania,
  permitePrecarga,
} from './carga';

/**
 * Precarga del código de cada ruta (un mundo, /servicios, la portada) cuando hay señales de que
 * el visitante va a ir allá. Nunca todas al abrir:
 *
 * - Intención: el cursor se queda ~80 ms sobre el enlace, el dedo lo toca o el teclado lo enfoca.
 *   Se pide al instante. Vale para cualquier enlace del sitio, también los de la cabecera.
 * - Cercanía: un enlace del contenido (<main>) se acerca a la pantalla y se queda cerca un momento
 *   (no se precarga lo que pasa volando). Se pide en tiempo libre y de a una ruta por vez. La
 *   cabecera no cuenta: siempre está a la vista. En 3g el enlace tiene que estar en pantalla.
 * - Con ahorro de datos o red 2g, nada: la ruta baja al tocarla, como antes.
 *
 * App carga este archivo con import() después de `load` y en tiempo libre: no pesa en el arranque
 * ni compite con lo que se está pintando. Usa el mismo `loadComponent` de la tabla de rutas: el
 * navegador guarda el módulo y, al navegar, el router lo recibe sin volver a descargarlo.
 */

/** Cuánto debe quedarse el cursor sobre un enlace para contar como intención y no como paso. */
const ESPERA_CURSOR = 80;
/** Con red rápida o desconocida, el enlace cuenta como cercano a 200 px de entrar a la pantalla. */
const MARGEN_HOLGADO = '200px 0px';
/**
 * Cuánto tiempo seguido debe estar cerca el enlace. Lo que pasa volando con el scroll no cuenta, y
 * así lo pesado de la propia sección (three.js de una escena, por ejemplo) se pide primero.
 */
const PERMANENCIA_HOLGADA = 400;
/** En 3g, el enlace tiene que estar a la vista (sin margen) y quedarse más. */
const PERMANENCIA_3G = 1500;

type Cargador = () => Promise<unknown>;

interface Vigilado {
  ruta: string;
  soltar: () => void;
}

let iniciado = false;

/** Arranca la vigilancia una sola vez. `rutas` es la tabla del router. */
export function vigilarRutas(rutas: Routes, documento: Document): void {
  if (iniciado) return;
  iniciado = true;

  const pendientes = new Map<string, Cargador>();
  for (const ruta of rutas) {
    const cargar = ruta.loadComponent;
    if (ruta.path !== undefined && cargar) pendientes.set(ruta.path, () => Promise.resolve(cargar()));
  }
  // La ruta en la que ya está el visitante viene cargada.
  pendientes.delete(rutaDeUrl(new URL(documento.location.href)) ?? '');

  const enCurso = new Set<string>();
  const cola: string[] = [];
  const vigilados = new Map<Element, Vigilado>();
  const limpiezas: Array<() => void> = [];
  let procesandoCola = false;
  let cancelarEscaneo: (() => void) | null = null;
  let mutaciones: MutationObserver | null = null;
  let apagado = false;

  /* ---------- Enlaces ---------- */

  function rutaDeUrl(url: URL): string | null {
    if (url.origin !== documento.location.origin) return null;
    return url.pathname.replace(/^\/+|\/+$/g, '');
  }

  /** La ruta a la que lleva un enlace interno ('proyectos/ahdo', 'servicios', ''), o null. */
  function rutaDe(enlace: Element): string | null {
    const href = enlace.getAttribute('href');
    if (!href || enlace.hasAttribute('download')) return null;
    const destino = enlace.getAttribute('target');
    if (destino && destino !== '_self') return null;
    try {
      return rutaDeUrl(new URL(href, documento.baseURI));
    } catch {
      return null;
    }
  }

  const enlaceDe = (objetivo: EventTarget | null): Element | null =>
    objetivo instanceof Element ? objetivo.closest('a[href]') : null;

  /* ---------- Carga ---------- */

  function solicitar(enlace: Element, intencion: boolean): void {
    if (apagado || !permitePrecarga()) return;
    const ruta = rutaDe(enlace);
    if (ruta === null || !pendientes.has(ruta) || enCurso.has(ruta)) return;
    if (intencion) {
      const enCola = cola.indexOf(ruta);
      if (enCola >= 0) cola.splice(enCola, 1);
      void cargar(ruta);
      return;
    }
    if (!cola.includes(ruta)) cola.push(ruta);
    void procesarCola();
  }

  /** La cercanía va de a una ruta por vez y en tiempo libre: no compite con lo que se está viendo. */
  async function procesarCola(): Promise<void> {
    if (procesandoCola) return;
    procesandoCola = true;
    try {
      while (cola.length > 0 && !apagado) {
        await esperarLibre();
        const ruta = cola.shift();
        if (ruta === undefined || !permitePrecarga()) break;
        await cargar(ruta);
      }
    } finally {
      procesandoCola = false;
    }
  }

  async function cargar(ruta: string): Promise<void> {
    const cargador = pendientes.get(ruta);
    if (!cargador || enCurso.has(ruta)) return;
    enCurso.add(ruta);
    try {
      await cargador();
      pendientes.delete(ruta);
      for (const [enlace, vigilado] of vigilados) {
        if (vigilado.ruta !== ruta) continue;
        vigilado.soltar();
        vigilados.delete(enlace);
      }
    } catch {
      // Sin red: queda pendiente y se reintenta con la próxima señal (o al navegar).
    } finally {
      enCurso.delete(ruta);
    }
    // Todas listas: ya no hay nada que vigilar.
    if (pendientes.size === 0) apagar();
  }

  /* ---------- Intención ---------- */

  let temporizador = 0;
  let bajoCursor: Element | null = null;
  const alPasar = (e: Event) => {
    if ((e as PointerEvent).pointerType !== 'mouse') return; // el toque lo cubre pointerdown
    const enlace = enlaceDe(e.target);
    if (enlace === bajoCursor) return;
    clearTimeout(temporizador);
    bajoCursor = enlace;
    if (enlace) temporizador = window.setTimeout(() => solicitar(enlace, true), ESPERA_CURSOR);
  };
  const alTocarOEnfocar = (e: Event) => {
    const enlace = enlaceDe(e.target);
    if (enlace) solicitar(enlace, true);
  };
  const opciones: AddEventListenerOptions = { capture: true, passive: true };
  documento.addEventListener('pointerover', alPasar, opciones);
  documento.addEventListener('pointerdown', alTocarOEnfocar, opciones);
  documento.addEventListener('focusin', alTocarOEnfocar, opciones);
  limpiezas.push(() => {
    clearTimeout(temporizador);
    documento.removeEventListener('pointerover', alPasar, opciones);
    documento.removeEventListener('pointerdown', alTocarOEnfocar, opciones);
    documento.removeEventListener('focusin', alTocarOEnfocar, opciones);
  });

  /* ---------- Cercanía ---------- */

  function programarEscaneo(): void {
    if (cancelarEscaneo || apagado) return;
    cancelarEscaneo = cuandoLibre(() => {
      cancelarEscaneo = null;
      escanear();
    });
  }

  function escanear(): void {
    // Suelta los enlaces que ya no están en la página.
    for (const [enlace, vigilado] of vigilados) {
      if (enlace.isConnected) continue;
      vigilado.soltar();
      vigilados.delete(enlace);
    }
    const contenido = documento.querySelector('main');
    if (!contenido || !permitePrecarga()) return;

    const enTresG = calidadRed() === 'media';
    const margen = enTresG ? '0px' : MARGEN_HOLGADO;
    const permanencia = enTresG ? PERMANENCIA_3G : PERMANENCIA_HOLGADA;

    for (const enlace of Array.from(contenido.querySelectorAll('a[href]'))) {
      if (vigilados.has(enlace)) continue;
      const ruta = rutaDe(enlace);
      if (ruta === null || !pendientes.has(ruta)) continue;
      let espera = 0;
      const dejar = observarCercania(
        enlace,
        (cerca) => {
          clearTimeout(espera);
          if (cerca) espera = window.setTimeout(() => solicitar(enlace, false), permanencia);
        },
        margen,
      );
      vigilados.set(enlace, {
        ruta,
        soltar: () => {
          clearTimeout(espera);
          dejar();
        },
      });
    }
  }

  const contenido = documento.querySelector('main');
  if (contenido) {
    // Los enlaces cambian al navegar y cuando se pintan los bloques @defer: se vuelve a mirar en
    // tiempo libre, una vez por tanda de cambios.
    mutaciones = new MutationObserver((registros) => {
      if (registros.some((r) => r.addedNodes.length > 0)) programarEscaneo();
    });
    mutaciones.observe(contenido, { childList: true, subtree: true });
  }
  // Si la red cambia (de datos a wifi, o se activa el ahorro), el margen y el permiso cambian con ella.
  limpiezas.push(
    alCambiarRed(() => {
      for (const vigilado of vigilados.values()) vigilado.soltar();
      vigilados.clear();
      programarEscaneo();
    }),
  );

  function apagar(): void {
    apagado = true;
    cancelarEscaneo?.();
    cancelarEscaneo = null;
    mutaciones?.disconnect();
    mutaciones = null;
    for (const vigilado of vigilados.values()) vigilado.soltar();
    vigilados.clear();
    cola.length = 0;
    for (const limpiar of limpiezas.splice(0)) limpiar();
  }

  if (pendientes.size === 0) apagar();
  else programarEscaneo();
}
