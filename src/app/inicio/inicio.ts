import {
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Mundo } from '../core/mundo';
import { Movimiento } from '../core/movimiento';
import { cargarGsap, cargarSplitText } from '../core/gsap';
import { METODO, PERFIL, TRAYECTORIA } from '../contenido/perfil';
import { PROYECTOS } from '../contenido/proyectos';
import type { CoreografiaInicio } from '../escenas/coreografia-inicio';
import { Sello } from '../ui/sello';
import { ICONOS_STACK } from './iconos';
import { MapaEcosistema } from './mapa-ecosistema';
import { Retrato } from './retrato';

interface CifraPortada {
  valor: number;
  desde?: number;
  sufijo?: string;
  etiqueta: string;
  fuente: string;
  color: string;
}

interface PalabraTitular {
  texto: string;
  /** Lo que va pegado detrás, fuera del subrayado (el punto de "producción."). */
  tras: string;
  /** Posición entre todas las palabras: marca el escalonado de la entrada. */
  orden: number;
  /** Posición entre las subrayadas, o -1 si no lleva subrayado. */
  marca: number;
}

/** El titular. Cada texto es una línea; entre asteriscos, las palabras subrayadas. */
const TITULAR = ['Llevo software de la *idea* a *producción*.', 'Y me quedo a operarlo.'];

/**
 * El titular viene partido en palabras desde el HTML prerenderizado para que su entrada corra
 * en CSS desde el primer pintado, sin esperar al JS ni a GSAP (ver inicio.scss).
 */
function partirTitular(lineas: string[]): PalabraTitular[][] {
  let orden = 0;
  let marca = 0;
  return lineas.map((linea) =>
    linea.split(' ').map((bruta) => {
      const m = /^\*(.+)\*(.*)$/.exec(bruta);
      return m
        ? { texto: m[1], tras: m[2], orden: orden++, marca: marca++ }
        : { texto: bruta, tras: '', orden: orden++, marca: -1 };
    }),
  );
}

const PALABRAS_TITULAR = partirTitular(TITULAR);

/**
 * Tiempos de la entrada del titular, en ms. Son los de la coreografía GSAP que reemplaza: cada
 * palabra sube en 1,1 s con 45 ms de escalonado; los subrayados arrancan 0,55 s antes de que
 * termine la última palabra, duran 0,9 s y se escalonan 120 ms; la bajada, los botones y el
 * estado entran 0,7 s antes de que termine el último subrayado, escalonados 100 ms.
 */
function tiemposEntrada(palabras: number, marcas: number): { marcas: number; bajada: number } {
  const finPalabras = 1100 + 45 * (palabras - 1);
  const inicioMarcas = finPalabras - 550;
  const finMarcas = inicioMarcas + 120 * Math.max(0, marcas - 1) + 900;
  return { marcas: inicioMarcas, bajada: finMarcas - 700 };
}

/** Las herramientas que de verdad están en los proyectos (y en este sitio: three.js y GSAP). */
const STACK = [
  { nombre: '.NET', path: ICONOS_STACK.dotnet },
  { nombre: 'Angular', path: ICONOS_STACK.angular },
  { nombre: 'TypeScript', path: ICONOS_STACK.typescript },
  { nombre: 'PostgreSQL', path: ICONOS_STACK.postgresql },
  { nombre: 'WhatsApp Cloud API', path: ICONOS_STACK.whatsapp },
  { nombre: 'Claude', path: ICONOS_STACK.claude },
  { nombre: 'Bunny Stream', path: ICONOS_STACK.bunny },
  { nombre: 'PrimeNG', path: ICONOS_STACK.primeng },
  { nombre: 'Bootstrap', path: ICONOS_STACK.bootstrap },
  { nombre: 'Swagger', path: ICONOS_STACK.swagger },
  { nombre: 'Git', path: ICONOS_STACK.git },
  { nombre: 'three.js', path: ICONOS_STACK.threejs },
  { nombre: 'GSAP', path: ICONOS_STACK.gsap },
];

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, Sello, MapaEcosistema, Retrato],
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss',
})
export class Inicio {
  private readonly correo = viewChild.required<ElementRef<HTMLElement>>('correo');

  protected readonly perfil = PERFIL;
  protected readonly proyectos = PROYECTOS;
  protected readonly trayectoria = TRAYECTORIA;
  protected readonly metodo = METODO;
  protected readonly estadoCopia = signal('');

  protected readonly titular = PALABRAS_TITULAR;
  protected readonly titularLeido = TITULAR.join(' ').replaceAll('*', '');
  protected readonly tiempos = tiemposEntrada(
    PALABRAS_TITULAR.flat().length,
    PALABRAS_TITULAR.flat().filter((p) => p.marca >= 0).length,
  );

  protected readonly etapas = ['Idea', 'Plan', 'Código', 'Producción', 'Operación'];
  protected readonly stack = STACK;
  protected readonly nombresStack = STACK.map((h) => h.nombre).join(', ');

  /** Solo cifras de código y repositorio: las de negocio esperan la autorización del empleador. */
  protected readonly cifras: CifraPortada[] = [
    { valor: 91, desde: 21, etiqueta: 'controllers en la API de AHDO desde que entré', fuente: 'git, oct 2026', color: 'var(--morado-4)' },
    { valor: 181, etiqueta: 'pruebas automatizadas en Conecta', fuente: 'repositorio, oct 2026', color: 'var(--morado-5)' },
    { valor: 48, sufijo: ' h', etiqueta: 'de recibir el backbone de IA a tenerlo en producción', fuente: 'despliegue, oct 2026', color: 'var(--ink)' },
    { valor: 7, etiqueta: 'sistemas en los que trabajé, dos de ellos desde cero', fuente: 'este portafolio', color: 'var(--signal-text)' },
  ];

  constructor() {
    inject(Mundo).actual.set('planta');
    const raiz = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const movimiento = inject(Movimiento);
    const navegador = isPlatformBrowser(inject(PLATFORM_ID));
    let coreografia: CoreografiaInicio | null = null;
    let vivo = true;

    // GSAP y la coreografía se piden ya, en paralelo y mientras Angular termina de hidratar, no
    // después del primer render: en una red lenta eso adelanta un viaje entero las animaciones
    // de abajo. GSAP llega por core/gsap.ts (la misma descarga que App empieza al activar la
    // ruta). Con movimiento reducido no hace falta nada: la portada queda quieta y completa.
    const carga =
      navegador && !movimiento.reducido()
        ? Promise.all([import('../escenas/coreografia-inicio'), cargarGsap(), cargarSplitText()])
        : null;
    carga?.catch(() => undefined);

    inject(DestroyRef).onDestroy(() => {
      vivo = false;
      coreografia?.destruir();
      // Si se sale antes de que termine la entrada, al volver no debe repetirse: la transición
      // de ventana ya hace de entrada.
      if (navegador) document.documentElement.classList.remove('anima');
    });

    afterNextRender(async () => {
      quitarAnimaAlTerminar(raiz);
      if (!carga) return;
      try {
        const [{ crearCoreografia }, gsap, SplitText] = await carga;
        if (!vivo) return;
        coreografia = crearCoreografia({ raiz, reducido: movimiento.reducido(), gsap, SplitText });
      } catch {
        // Sin GSAP la portada queda completa y quieta; la entrada del titular no depende de él.
      }
    });
  }

  protected async copiarCorreo(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.perfil.correo);
      this.estadoCopia.set('Correo copiado.');
    } catch {
      // Sin acceso al portapapeles, se deja el correo seleccionado para copiarlo a mano.
      const rango = document.createRange();
      rango.selectNodeContents(this.correo().nativeElement);
      const seleccion = window.getSelection();
      seleccion?.removeAllRanges();
      seleccion?.addRange(rango);
      this.estadoCopia.set('Correo seleccionado. Cópialo con Ctrl+C.');
    }
  }
}

/**
 * La entrada del titular solo corre en la primera carga: index.html pone la clase `anima`.
 * Cuando sus animaciones CSS terminan se quita la clase; el estado final es idéntico al quieto,
 * así que no se nota, y al volver a la portada desde un mundo la entrada ya no se repite.
 */
function quitarAnimaAlTerminar(raiz: HTMLElement): void {
  const html = document.documentElement;
  if (!html.classList.contains('anima')) return;
  // Solo las que terminan: la niebla del fondo (deriva) es infinita.
  const animaciones = (raiz.querySelector('.hero')?.getAnimations?.({ subtree: true }) ?? []).filter(
    (a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime)),
  );
  Promise.all(animaciones.map((a) => a.finished)).then(
    () => html.classList.remove('anima'),
    () => undefined, // cancelada porque se salió de la portada: onDestroy ya quitó la clase
  );
}
