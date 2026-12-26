import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NgOptimizedImage, isPlatformBrowser } from '@angular/common';
import { TEXTOS_INICIO } from '../contenido/textos-inicio';
import { Idioma } from '../core/idioma';
import { Movimiento } from '../core/movimiento';
import { Orientacion } from '../core/orientacion';
import type { EscenaSemitono } from '../escenas/semitono';

/**
 * Tu foto, nítida: entra armándose en semitono, se revela en duotono negro y lila, y
 * donde pasa el cursor se abre una lupa que deja ver los puntos de imprenta.
 */
@Component({
  selector: 'app-retrato',
  imports: [NgOptimizedImage],
  template: `
    <figure class="marco" (pointermove)="mover($event)" (pointerleave)="salir()">
      <div class="halo" aria-hidden="true"></div>
      <!-- Sin prioridad alta: en el celular queda debajo del pliegue y en una red lenta no debe
           quitarle ancho de banda a lo del primer pantallazo. En escritorio no hace falta: el
           retrato aparece con su entrada, 200 ms después del primer pintado, y para entonces ya
           llegó (con eager el navegador la descubre al leer el HTML y le sube la prioridad si
           está a la vista). WebP sin pérdida: los mismos píxeles que el PNG, 54 KB en vez de 121. -->
      <img
        #base
        class="base"
        [class.oculta]="baseOculta()"
        ngSrc="/img/retrato-sicer.webp"
        width="400"
        height="400"
        loading="eager"
        [alt]="textos().altRetrato"
      />
      <canvas #lienzo aria-hidden="true" [class.visible]="lienzoVisible()"></canvas>
      <figcaption class="label pie-foto">{{ textos().pieRetrato }}</figcaption>
    </figure>
  `,
  styles: `
    :host {
      display: block;
    }
    .marco {
      position: relative;
      margin: 0;
      aspect-ratio: 1;
      width: 100%;
      max-width: 100%;
      background:
        linear-gradient(var(--ink-3), var(--ink-3)) top left / 18px 1px no-repeat,
        linear-gradient(var(--ink-3), var(--ink-3)) top left / 1px 18px no-repeat,
        linear-gradient(var(--ink-3), var(--ink-3)) top right / 18px 1px no-repeat,
        linear-gradient(var(--ink-3), var(--ink-3)) top right / 1px 18px no-repeat,
        linear-gradient(var(--ink-3), var(--ink-3)) bottom left / 18px 1px no-repeat,
        linear-gradient(var(--ink-3), var(--ink-3)) bottom left / 1px 18px no-repeat,
        linear-gradient(var(--ink-3), var(--ink-3)) bottom right / 18px 1px no-repeat,
        linear-gradient(var(--ink-3), var(--ink-3)) bottom right / 1px 18px no-repeat;
    }
    /* Un resplandor morado detrás de la foto, en la escala de la casa. */
    .halo {
      position: absolute;
      inset: 10%;
      border-radius: 50%;
      background: radial-gradient(circle at 50% 42%, var(--morado-3) 0%, var(--morado-1) 45%, transparent 70%);
      opacity: 0.55;
      filter: blur(24px);
    }
    .base,
    canvas {
      position: absolute;
      inset: 6%;
      width: 88%;
      height: 88%;
      object-fit: contain;
      transition: opacity 600ms var(--ease-out);
    }
    .base {
      filter: grayscale(1) contrast(1.1) brightness(1.05);
    }
    .base.oculta,
    canvas {
      opacity: 0;
    }
    canvas.visible {
      opacity: 1;
    }
    .pie-foto {
      position: absolute;
      left: 0;
      bottom: -28px;
    }
  `,
})
export class Retrato {
  private readonly lienzo = viewChild.required<ElementRef<HTMLCanvasElement>>('lienzo');
  private readonly base = viewChild.required<ElementRef<HTMLImageElement>>('base');
  private readonly movimiento = inject(Movimiento);
  private readonly idioma = inject(Idioma).actual;
  protected readonly textos = computed(() => TEXTOS_INICIO[this.idioma()]);
  private readonly orientacion = inject(Orientacion);
  private readonly raiz = inject(DOCUMENT).documentElement;
  private readonly anfitrion = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly baseOculta = signal(false);
  protected readonly lienzoVisible = signal(false);
  private escena: EscenaSemitono | null = null;
  private mapa: ImageBitmap | null = null;

  constructor() {
    const destruccion = inject(DestroyRef);
    const navegador = isPlatformBrowser(inject(PLATFORM_ID));
    let vivo = true;
    destruccion.onDestroy(() => {
      vivo = false;
      this.escena?.destruir();
      this.mapa?.close();
    });

    // El código del efecto se pide ya, mientras se hidrata, y no después del primer render.
    const modulo = navegador ? import('../escenas/semitono') : null;
    modulo?.catch(() => undefined);
    // `anima` solo existe en la primera carga de la página (index.html), no al volver de un mundo.
    const primeraCarga = navegador && this.raiz.classList.contains('anima');

    afterNextRender(async () => {
      // El efecto dibuja la misma foto que ya trae la página: ni otra descarga ni otra copia.
      const imagen = this.base().nativeElement;
      const reducido = this.movimiento.reducido();
      // Si la foto todavía no llegó, no se deja aparecer para deshacerla un instante después:
      // cuando llegue, el lienzo la arma con su entrada desde cero, como fue pensada.
      if (!imagen.complete && !reducido) this.baseOculta.set(true);
      try {
        // Con `load` y no con decode(): decode() puede quedarse esperando mientras la
        // pestaña no pinta (en segundo plano o tapada), y el efecto no arrancaría nunca.
        await new Promise<void>((listo, fallo) => {
          if (imagen.complete) {
            if (imagen.naturalWidth) listo();
            else fallo();
            return;
          }
          imagen.addEventListener('load', () => listo(), { once: true });
          imagen.addEventListener('error', () => fallo(), { once: true });
        });
        // La foto se decodifica fuera del hilo principal: dibujada directo desde el <img>, el
        // primer drawImage la decodificaba ahí mismo y en un celular congelaba la página ~0,3 s.
        const [{ crearSemitono }, mapa] = await Promise.all([
          modulo!,
          createImageBitmap(imagen).catch(() => null),
        ]);
        if (!vivo) {
          mapa?.close();
          return;
        }
        this.mapa = mapa;
        // Red lenta: el JS llegó cuando la foto ya se veía entera. La entrada no la esconde para
        // rehacerla: los puntos llegan encima de la foto y la foto pasa al duotono al revelarse.
        const sobreLaFoto = primeraCarga && !reducido && this.fotoYaVista(imagen);
        this.escena = crearSemitono({
          lienzo: this.lienzo().nativeElement,
          imagen: mapa ?? imagen,
          colores: () => {
            const css = getComputedStyle(this.raiz);
            const token = (n: string) => css.getPropertyValue(n).trim();
            return { punto: token('--retrato-punto'), sombra: token('--retrato-sombra'), luz: token('--retrato-luz') };
          },
          reducido,
          // La foto de respaldo se oculta cuando el lienzo ya pintó: si la pestaña carga en
          // segundo plano no queda un hueco. Fuera de la pantalla se oculta ya (nadie lo ve) y el
          // lienzo espera vacío: la primera entrada se arma desde cero, igual que las siguientes.
          alListo: (fuera) => {
            this.lienzoVisible.set(true);
            if (fuera || !sobreLaFoto) this.baseOculta.set(true);
          },
          // Con la foto en duotono ya revelada encima, la de respaldo queda tapada: se quita.
          alRevelado: () => this.baseOculta.set(true),
        });
      } catch {
        // Sin el efecto queda la foto en escala de grises: el contenido no depende de él.
        this.baseOculta.set(false);
        this.lienzoVisible.set(false);
      }
    });

    effect(() => {
      const i = this.orientacion.inclinacion();
      this.escena?.inclinar(i.x, i.y);
    });
  }

  /**
   * ¿La foto de respaldo lleva un rato entera a la vista? Solo pasa cuando el JS llega tarde: el
   * retrato está en pantalla, su entrada (inicio.scss) ya terminó y la imagen llegó hace más de
   * un cuarto de segundo. Con red normal el efecto arranca mientras el retrato todavía aparece.
   */
  private fotoYaVista(imagen: HTMLImageElement): boolean {
    const caja = this.anfitrion.getBoundingClientRect();
    if (caja.bottom <= 0 || caja.top >= window.innerHeight) return false;
    let desde = 0;
    for (const a of this.anfitrion.getAnimations()) {
      if (a.playState === 'running') return false;
      desde = Math.max(desde, Number(a.startTime ?? 0) + Number(a.effect?.getComputedTiming().endTime ?? 0));
    }
    const recurso = performance.getEntriesByName(imagen.currentSrc, 'resource')[0];
    desde = Math.max(desde, recurso ? recurso.startTime + recurso.duration : 0);
    return performance.now() - desde > 250;
  }

  protected mover(e: PointerEvent): void {
    const r = this.lienzo().nativeElement.getBoundingClientRect();
    this.escena?.apuntar(e.clientX - r.left, e.clientY - r.top);
  }

  protected salir(): void {
    this.escena?.apuntar(null, null);
  }
}
