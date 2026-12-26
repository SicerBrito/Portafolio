import { Component, computed, inject, signal } from '@angular/core';
import { Idioma } from '../core/idioma';
import { HITOS_PULSO, PULSO } from '../contenido/pulso';
import { PROYECTOS } from '../contenido/proyectos';
import { TEXTOS_INICIO } from '../contenido/textos-inicio';

const MESES = {
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

const TORRES = PULSO.map(({ mes, commits }) => {
  const pisos = PROYECTOS.filter((p) => commits[p.id]).map((p) => ({
    id: p.id,
    nombre: p.nombre,
    color: p.color,
    n: commits[p.id] ?? 0,
  }));
  return { mes, pisos, total: pisos.reduce((s, p) => s + p.n, 0) };
});
const MAXIMO = Math.max(...TORRES.map((t) => t.total));

/**
 * "El pulso": cada mes es una torre y cada proyecto, un tramo con su color. Se recorre con el
 * cursor, con el dedo o con el control de abajo, que es el que usan el teclado y los lectores
 * de pantalla (las torres son solo dibujo). La entrada la mueve coreografia-inicio.ts.
 */
@Component({
  selector: 'app-pulso',
  template: `
    <div class="lectura">
      <p class="mes">{{ nombreMes() }}</p>
      <p class="total"><strong>{{ torre().total }}</strong> {{ torre().total === 1 ? 'commit' : 'commits' }}</p>
      <ul class="reparto">
        @for (p of torre().pisos; track p.id) {
          <li><i [style.background]="p.color"></i>{{ p.nombre }} <b>{{ p.n }}</b></li>
        }
      </ul>
      <p class="hito">{{ hito() }}</p>
    </div>

    <div class="ciudad" aria-hidden="true" [style.--meses]="torres.length" (pointermove)="apuntar($event)" (pointerdown)="apuntar($event)">
      @for (t of torres; track t.mes; let i = $index) {
        <div class="lote" [class.elegido]="i === indice()" [class.enero]="t.mes.endsWith('-01')">
          <div class="torre" [style.height.%]="(t.total / maximo) * 100">
            @for (p of t.pisos; track p.id) {
              <span [style.flex-grow]="p.n" [style.background-color]="p.color"></span>
            }
          </div>
        </div>
      }
    </div>

    <label class="control">
      <span class="label">{{ textos().control }}</span>
      <input
        type="range"
        min="0"
        [max]="torres.length - 1"
        [value]="indice()"
        [attr.aria-valuetext]="leido()"
        (input)="mover($event)"
      />
    </label>
    <div class="extremos label" aria-hidden="true"><span>{{ extremos()[0] }}</span><span>{{ extremos()[1] }}</span></div>
  `,
  styleUrl: './pulso.scss',
})
export class Pulso {
  private readonly idioma = inject(Idioma).actual;

  protected readonly torres = TORRES;
  protected readonly maximo = MAXIMO;
  protected readonly indice = signal(TORRES.length - 1);
  protected readonly torre = computed(() => TORRES[this.indice()]);
  protected readonly textos = computed(() => TEXTOS_INICIO[this.idioma()].pulso);
  protected readonly nombreMes = computed(() => this.nombrar(this.torre().mes));
  protected readonly extremos = computed(() => [this.nombrar(TORRES[0].mes), this.nombrar(TORRES[TORRES.length - 1].mes)]);
  protected readonly hito = computed(() => HITOS_PULSO[this.torre().mes]?.[this.idioma()] ?? '');
  protected readonly leido = computed(
    () =>
      `${this.nombreMes()}: ${this.torre().total} commits. ` +
      this.torre().pisos.map((p) => `${p.nombre} ${p.n}`).join(', ') +
      `. ${this.hito()}`,
  );

  protected mover(evento: Event): void {
    this.indice.set(Number((evento.target as HTMLInputElement).value));
  }

  protected apuntar(evento: PointerEvent): void {
    const caja = (evento.currentTarget as HTMLElement).getBoundingClientRect();
    const i = Math.floor(((evento.clientX - caja.left) / caja.width) * TORRES.length);
    this.indice.set(Math.min(TORRES.length - 1, Math.max(0, i)));
  }

  private nombrar(mes: string): string {
    const [anio, m] = mes.split('-');
    return `${MESES[this.idioma()][Number(m) - 1]} ${anio}`;
  }
}
