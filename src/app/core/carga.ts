/**
 * CUÁNDO se pide cada cosa, nunca QUÉ se ve ni CÓMO se mueve.
 *
 * Utilidades para cargar con respeto por el equipo y la red del visitante:
 *
 * - `cuandoLibre(tarea)` / `esperarLibre()`: lo que puede esperar a que el hilo principal respire
 *   (requestIdleCallback, con respaldo para Safari). Siempre con un tope: nunca se queda sin correr.
 * - `trasCarga()`: después del evento `load`, cuando lo crítico de la página ya llegó.
 * - `observarCercania(el, alCambiar)` / `cuandoCerca(el, tarea)` / `esperarCerca(el)`: si un elemento
 *   está cerca de la pantalla. Un IntersectionObserver compartido por cada margen, no uno por componente.
 * - `calidadRed()`, `permitePrecarga()`, `redHolgada()`, `margenAnticipado()`: lectura de
 *   navigator.connection (saveData, effectiveType) para decidir cuándo PRECARGAR o con cuánta
 *   anticipación pedir algo que se va a ver. Jamás para decidir si algo se muestra o se anima:
 *   en una red lenta todo llega igual, solo que se pide antes.
 *
 * Todo es del navegador. En el servidor (prerender) las funciones no hacen nada y las promesas
 * nunca se resuelven, así que es seguro llamarlas desde código compartido.
 */

const nada = (): void => undefined;

/** true solo en el navegador. Para código fuera de la inyección de Angular (escenas, utilidades). */
export function enNavegador(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

/** Una promesa que nunca termina: lo que en el servidor no debe pasar, simplemente no pasa. */
export function nunca<T>(): Promise<T> {
  return new Promise<T>(nada);
}

/* ---------- Tiempo libre ---------- */

/** Tope por defecto para el tiempo libre: si el hilo nunca descansa, la tarea corre igual. */
const TOPE_LIBRE = 2000;

/**
 * Corre `tarea` cuando el navegador esté libre, y como máximo en `tope` ms.
 * Devuelve una función para cancelarla.
 */
export function cuandoLibre(tarea: () => void, tope = TOPE_LIBRE): () => void {
  if (!enNavegador()) return nada;

  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(() => tarea(), { timeout: tope });
    return () => window.cancelIdleCallback(id);
  }

  // Safari no tiene requestIdleCallback: después del siguiente cuadro pintado, en una tarea
  // aparte (así no se cuela antes del pintado), y nunca más tarde que el tope.
  let hecho = false;
  let espera = 0;
  const limpiar = () => {
    hecho = true;
    cancelAnimationFrame(cuadro);
    clearTimeout(espera);
    clearTimeout(limite);
  };
  const correr = () => {
    if (hecho) return;
    limpiar();
    tarea();
  };
  const cuadro = requestAnimationFrame(() => {
    espera = window.setTimeout(correr, 0);
  });
  const limite = window.setTimeout(correr, tope);
  return limpiar;
}

/** Igual que `cuandoLibre`, como promesa. */
export function esperarLibre(tope = TOPE_LIBRE): Promise<void> {
  if (!enNavegador()) return nunca();
  return new Promise((resolver) => cuandoLibre(resolver, tope));
}

/**
 * Le devuelve el turno al navegador (pintar, atender un toque) y sigue en una tarea nueva. Sirve
 * para partir un trabajo largo en pedazos que no congelen la página.
 */
export function cederTurno(): Promise<void> {
  const planificador = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  if (typeof planificador?.yield === 'function') return planificador.yield();
  return new Promise((resolver) => setTimeout(resolver, 0));
}

let promesaCarga: Promise<void> | null = null;

/** Se resuelve después del evento `load` de la página (o ya, si ocurrió). */
export function trasCarga(): Promise<void> {
  if (!enNavegador()) return nunca();
  promesaCarga ??=
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise((resolver) => window.addEventListener('load', () => resolver(), { once: true }));
  return promesaCarga;
}

/* ---------- Cercanía a la pantalla ---------- */

type AlCambiar = (cerca: boolean) => void;

interface Observado {
  oyentes: Set<AlCambiar>;
  /** Último estado que reportó el observador; undefined hasta su primera lectura. */
  cerca?: boolean;
}

interface Vigia {
  observador: IntersectionObserver;
  observados: Map<Element, Observado>;
}

/** Un observador por margen (el margen de un IntersectionObserver no se puede cambiar). */
const vigias = new Map<string, Vigia>();

function vigiaPara(margen: string): Vigia {
  let vigia = vigias.get(margen);
  if (vigia) return vigia;
  const observados = new Map<Element, Observado>();
  const observador = new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        const observado = observados.get(entrada.target);
        if (!observado) continue;
        observado.cerca = entrada.isIntersecting;
        for (const oyente of [...observado.oyentes]) oyente(entrada.isIntersecting);
      }
    },
    { rootMargin: margen },
  );
  vigia = { observador, observados };
  vigias.set(margen, vigia);
  return vigia;
}

/**
 * Avisa cada vez que `elemento` entra o sale de la pantalla ampliada por `margen`
 * (sintaxis de rootMargin: '200px', '50% 0px'…). Devuelve la función para dejar de observar:
 * llámala al destruir el componente, o el elemento queda retenido en memoria.
 */
export function observarCercania(elemento: Element, alCambiar: AlCambiar, margen = '0px'): () => void {
  if (!enNavegador()) return nada;
  if (typeof IntersectionObserver === 'undefined') {
    // Sin observador (navegadores muy viejos) se asume cerca: lo que se iba a ver, se pide ya.
    alCambiar(true);
    return nada;
  }

  const { observador, observados } = vigiaPara(margen);
  let observado = observados.get(elemento);
  if (!observado) {
    observado = { oyentes: new Set() };
    observados.set(elemento, observado);
    observador.observe(elemento);
  } else if (observado.cerca !== undefined) {
    // El observador ya lo midió y no volverá a avisar hasta que cambie: se le cuenta al nuevo oyente.
    const yaMedido = observado;
    queueMicrotask(() => {
      if (yaMedido.oyentes.has(alCambiar)) alCambiar(yaMedido.cerca === true);
    });
  }
  observado.oyentes.add(alCambiar);

  return () => {
    const actual = observados.get(elemento);
    if (!actual) return;
    actual.oyentes.delete(alCambiar);
    if (actual.oyentes.size === 0) {
      observados.delete(elemento);
      observador.unobserve(elemento);
    }
  };
}

/**
 * Corre `tarea` UNA vez, la primera vez que `elemento` se acerque a la pantalla.
 * Devuelve la función para cancelar si el componente se va antes.
 */
export function cuandoCerca(elemento: Element, tarea: () => void, margen = '0px'): () => void {
  let hecho = false;
  let dejar = nada;
  dejar = observarCercania(
    elemento,
    (cerca) => {
      if (!cerca || hecho) return;
      hecho = true;
      dejar();
      tarea();
    },
    margen,
  );
  return () => {
    hecho = true;
    dejar();
  };
}

/** Igual que `cuandoCerca`, como promesa. Si el componente se puede ir antes, mejor `cuandoCerca`. */
export function esperarCerca(elemento: Element, margen = '0px'): Promise<void> {
  if (!enNavegador()) return nunca();
  return new Promise((resolver) => cuandoCerca(elemento, resolver, margen));
}

/* ---------- Red ---------- */

type TipoRed = 'slow-2g' | '2g' | '3g' | '4g';

/** navigator.connection (Network Information API). Solo Chromium; Safari y Firefox no la tienen. */
interface InfoRed extends EventTarget {
  readonly saveData?: boolean;
  readonly effectiveType?: TipoRed;
}

function conexion(): InfoRed | undefined {
  if (!enNavegador()) return undefined;
  return (navigator as Navigator & { connection?: InfoRed }).connection;
}

/**
 * - `ahorro`: el visitante activó el ahorro de datos.
 * - `lenta`: 2g o peor.
 * - `media`: 3g.
 * - `rapida`: 4g o mejor (el navegador no distingue más arriba).
 * - `desconocida`: el navegador no lo dice (Safari, Firefox).
 */
export type CalidadRed = 'ahorro' | 'lenta' | 'media' | 'rapida' | 'desconocida';

export function calidadRed(): CalidadRed {
  const c = conexion();
  if (!c) return 'desconocida';
  if (c.saveData) return 'ahorro';
  switch (c.effectiveType) {
    case 'slow-2g':
    case '2g':
      return 'lenta';
    case '3g':
      return 'media';
    case '4g':
      return 'rapida';
    default:
      return 'desconocida';
  }
}

/**
 * ¿Se vale pedir algo que el visitante TODAVÍA no necesita (la siguiente ruta, por ejemplo)?
 * No con ahorro de datos ni en 2g. Cuando el navegador no lo dice, sí.
 */
export function permitePrecarga(): boolean {
  const calidad = calidadRed();
  return calidad !== 'ahorro' && calidad !== 'lenta';
}

/**
 * ¿Hay holgura para adelantar en tiempo libre lo pesado que esta misma página va a necesitar
 * (three.js de una escena de más abajo, por ejemplo)? Solo en 4g sin ahorro de datos, o cuando
 * el navegador no informa la red (Safari, Firefox: casi siempre wifi o escritorio).
 */
export function redHolgada(): boolean {
  const calidad = calidadRed();
  return calidad === 'rapida' || calidad === 'desconocida';
}

/** Avisa cuando cambia la red (pasar de wifi a datos, activar el ahorro). Devuelve cómo dejar de escuchar. */
export function alCambiarRed(alCambiar: () => void): () => void {
  const c = conexion();
  if (!c) return nada;
  c.addEventListener('change', alCambiar);
  return () => c.removeEventListener('change', alCambiar);
}

/**
 * Margen (rootMargin) para pedir algo que se VA a ver cuando se acerque: en 3g o 2g la descarga
 * tarda segundos, así que se pide con 1,25 pantallas de anticipación para que llegue a tiempo.
 * Con red rápida o desconocida se usa `basePx`. Con ahorro de datos también: se pide solo lo que
 * está por verse. No cambia lo que se ve, solo lo pronto que se pide.
 */
export function margenAnticipado(basePx: number): string {
  let px = basePx;
  const calidad = calidadRed();
  if (enNavegador() && (calidad === 'media' || calidad === 'lenta')) {
    // Redondeado a 100 px: así varios componentes comparten el mismo observador.
    px = Math.max(basePx, Math.ceil((window.innerHeight * 1.25) / 100) * 100);
  }
  return `${px}px 0px`;
}
