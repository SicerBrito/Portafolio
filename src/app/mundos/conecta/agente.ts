import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Movimiento } from '../../core/movimiento';
import { CASOS_AGENTE, ETIQUETA_DECISION } from './casos-agente';

type Fase = 'pensando' | 'propuesta' | 'enviada' | 'persona';

/**
 * "¿Y si la persona contesta?": el visitante hace de asesor. Escoge lo que escribe un cliente
 * ficticio, ve cómo decide el agente y aprueba o corrige su propuesta, como en el modo de
 * sombra real. No llama a ninguna IA: los casos están escritos en casos-agente.ts.
 */
@Component({
  selector: 'app-conecta-agente',
  templateUrl: './agente.html',
  styleUrl: './agente.scss',
})
export class AgenteConecta {
  private readonly reducido = inject(Movimiento).reducido;
  private temporizador: ReturnType<typeof setTimeout> | undefined;

  protected readonly casos = CASOS_AGENTE;
  protected readonly etiquetas = ETIQUETA_DECISION;
  protected readonly elegido = signal(0);
  /** Arranca con la propuesta lista: el HTML ya cuenta un caso entero. */
  protected readonly fase = signal<Fase>('propuesta');
  /** Cuántos pasos de la decisión se ven. */
  protected readonly pasosVistos = signal(3);
  protected readonly caso = computed(() => CASOS_AGENTE[this.elegido()]);

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.temporizador));
  }

  protected escribir(i: number): void {
    clearTimeout(this.temporizador);
    this.elegido.set(i);
    if (this.reducido()) {
      this.pasosVistos.set(3);
      this.fase.set('propuesta');
      return;
    }
    this.fase.set('pensando');
    this.pasosVistos.set(0);
    const avanzar = () => {
      if (this.pasosVistos() === 3) {
        this.fase.set('propuesta');
        return;
      }
      this.pasosVistos.update((n) => n + 1);
      this.temporizador = setTimeout(avanzar, 620);
    };
    this.temporizador = setTimeout(avanzar, 420);
  }

  protected aprobar(): void {
    this.fase.set('enviada');
  }

  protected contestarYo(): void {
    this.fase.set('persona');
  }
}
