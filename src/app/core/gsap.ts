/**
 * Punto ÚNICO de carga de GSAP para todo el sitio: portada, mundos y lo que venga.
 *
 * Uso (solo en el navegador: dentro de afterNextRender, de un evento o de código cargado con import()):
 *
 *   import { cargarGsap, cargarSplitText, cargarFlip, precalentarGsap } from '../core/gsap';
 *
 *   const { gsap, ScrollTrigger } = await cargarGsap();   // ScrollTrigger ya viene registrado
 *   const SplitText = await cargarSplitText();             // registrado sobre el mismo gsap
 *   const Flip = await cargarFlip();                       // ídem; pídelo al primer toque, no antes
 *   precalentarGsap();                                     // empieza a bajarlo sin esperar
 *   precalentarGsap({ splitText: true });                  // ídem, con SplitText
 *
 * Para tipar sin cargar nada: `import type { Gsap } from '../core/gsap'` o
 * `import type { ScrollTrigger } from 'gsap/ScrollTrigger'` (los imports de tipos no generan código).
 *
 * Reglas, para que GSAP viaje en UN archivo y en UN salto de red:
 * 1. Nadie más importa 'gsap' ni 'gsap/*' con código: ni `import { gsap } from 'gsap'`
 *    ni `import('gsap')`. Siempre por estas funciones. Cada import propio vuelve a partir
 *    GSAP en trozos compartidos (un archivo intermedio y luego el real: dos viajes de ida y vuelta).
 * 2. Este archivo sí se importa de forma estática: es diminuto y vive en main. Lo pesado está
 *    en gsap-nucleo.ts (núcleo + ScrollTrigger), que solo se pide con import().
 * 3. Cada sección sigue creando sus animaciones dentro de su propio `gsap.context()` y
 *    revirtiéndolo al destruirse, como hasta ahora.
 *
 * Las promesas se guardan: llamar muchas veces cuesta lo mismo que una. Si la descarga falla
 * (sin red), la promesa se descarta y la siguiente llamada lo vuelve a intentar.
 * En el servidor (prerender) devuelven una promesa que nunca termina: ahí no se anima nada.
 */
import { enNavegador, nunca } from './carga';

type Nucleo = typeof import('./gsap-nucleo');

export interface Gsap {
  gsap: Nucleo['gsap'];
  ScrollTrigger: Nucleo['ScrollTrigger'];
}

export type ClaseSplitText = typeof import('gsap/SplitText').SplitText;
export type ClaseFlip = typeof import('gsap/Flip').Flip;

let nucleo: Promise<Gsap> | null = null;
let splitText: Promise<ClaseSplitText> | null = null;
let flip: Promise<ClaseFlip> | null = null;

/** GSAP con ScrollTrigger registrado. */
export function cargarGsap(): Promise<Gsap> {
  if (!enNavegador()) return nunca();
  nucleo ??= import('./gsap-nucleo').then(
    (m): Gsap => ({ gsap: m.gsap, ScrollTrigger: m.ScrollTrigger }),
    (error: unknown) => {
      nucleo = null;
      throw error;
    },
  );
  return nucleo;
}

/** SplitText, registrado. Baja en paralelo con el núcleo (no depende de él para descargarse). */
export function cargarSplitText(): Promise<ClaseSplitText> {
  if (!enNavegador()) return nunca();
  splitText ??= Promise.all([cargarGsap(), import('gsap/SplitText')]).then(
    ([{ gsap }, m]) => {
      gsap.registerPlugin(m.SplitText);
      return m.SplitText;
    },
    (error: unknown) => {
      splitText = null;
      throw error;
    },
  );
  return splitText;
}

/** Flip, registrado. Baja en paralelo con el núcleo. */
export function cargarFlip(): Promise<ClaseFlip> {
  if (!enNavegador()) return nunca();
  flip ??= Promise.all([cargarGsap(), import('gsap/Flip')]).then(
    ([{ gsap }, m]) => {
      gsap.registerPlugin(m.Flip);
      return m.Flip;
    },
    (error: unknown) => {
      flip = null;
      throw error;
    },
  );
  return flip;
}

export interface OpcionesPrecalentar {
  splitText?: boolean;
  flip?: boolean;
}

/**
 * Empieza a bajar GSAP (y los plugins pedidos) sin esperar el resultado. Para lanzarlo lo antes
 * posible, por ejemplo en el constructor, aunque las animaciones se armen después del render:
 * así la descarga corre en paralelo con el pintado en vez de empezar cuando este termina.
 * Los errores se ignoran aquí: quien después haga `await cargarGsap()` los recibe y decide.
 */
export function precalentarGsap(opciones: OpcionesPrecalentar = {}): void {
  if (!enNavegador()) return;
  const ignorar = () => undefined;
  cargarGsap().catch(ignorar);
  if (opciones.splitText) cargarSplitText().catch(ignorar);
  if (opciones.flip) cargarFlip().catch(ignorar);
}
