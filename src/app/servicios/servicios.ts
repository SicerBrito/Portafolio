import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Mundo } from '../core/mundo';
import { PERFIL } from '../contenido/perfil';
import { CONDICIONES, DATOS_CONTACTO, PARA_QUIEN, PROCESO, SERVICIOS } from '../contenido/servicios';

/** Geometría del diagrama de la portada: "tu sistema" a la izquierda, un destino por servicio. */
const PASO_Y = 85;
const NODOS = SERVICIOS.map((s, i) => {
  const centro = 42 + i * PASO_Y;
  return {
    id: s.id,
    etiqueta: s.destino,
    y: centro - 22,
    texto: centro + 5,
    trazo: `M150 170 C 222 170 218 ${centro} 290 ${centro}`,
  };
});

/**
 * Servicios por proyecto: integraciones que ya están en producción, ofrecidas a empresas y casas
 * de software. Vive en la casa (paleta "planta"), no en un mundo.
 */
@Component({
  selector: 'app-servicios',
  imports: [RouterLink],
  templateUrl: './servicios.html',
  styleUrl: './servicios.scss',
})
export class Servicios {
  private readonly correo = viewChild.required<ElementRef<HTMLElement>>('correo');

  protected readonly perfil = PERFIL;
  protected readonly servicios = SERVICIOS;
  protected readonly nodos = NODOS;
  protected readonly paraQuien = PARA_QUIEN;
  protected readonly proceso = PROCESO;
  protected readonly condiciones = CONDICIONES;
  protected readonly datosContacto = DATOS_CONTACTO;
  protected readonly estadoCopia = signal('');
  protected readonly asunto = encodeURIComponent('Integración para mi empresa');

  constructor() {
    inject(Mundo).actual.set('planta');
    inject(Title).setTitle('Servicios · Sicer Brito');
    inject(Meta).updateTag({
      name: 'description',
      content:
        'Integraciones por precio cerrado: facturación electrónica DIAN con Siigo, pagos con Wompi, WhatsApp con la API oficial e IA para documentos. Las mismas que construí y opero en producción.',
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
