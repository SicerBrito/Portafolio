/**
 * Lo pesado de GSAP: el núcleo y ScrollTrigger, registrados juntos en un solo archivo diferido.
 *
 * NO lo importes directamente. Se pide solo con `cargarGsap()` de core/gsap.ts, que hace el
 * import() una vez y comparte la promesa. Si otro archivo importa 'gsap' por su cuenta, el
 * empaquetador parte GSAP en trozos compartidos y cada carga vuelve a costar dos saltos de red.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
