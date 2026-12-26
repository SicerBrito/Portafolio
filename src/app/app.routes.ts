import { Routes } from '@angular/router';
import type { CodigoIdioma } from './core/idioma';

/** Cada proyecto tiene su propio mundo; la lista también decide qué se prerenderiza. */
export const MUNDOS = ['ahdo', 'conecta', 'estudio', 'ocupasalud', 'cuality', 'prevent', 'backbone'] as const;

/**
 * Lo que App empieza a bajar apenas se activa la ruta, sin esperar a que su componente se
 * pinte y lo pida (va en `data.precalentar`). Es solo una pista de CUÁNDO: cada componente
 * sigue pidiendo lo suyo con cargarGsap()/cargarSplitText() y la descarga se comparte.
 * Si una ruta empieza a animar con GSAP desde su primer pantallazo, agrégale la pista.
 */
export interface Precalentar {
  gsap?: boolean;
  splitText?: boolean;
}

const CON_GSAP: { precalentar: Precalentar } = { precalentar: { gsap: true } };

/** La coreografía de la portada parte los títulos con SplitText. */
const PORTADA: { precalentar: Precalentar } = { precalentar: { gsap: true, splitText: true } };

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./inicio/inicio').then((m) => m.Inicio),
    data: PORTADA,
  },
  // La misma portada, en inglés: el idioma llega por data.
  {
    path: 'en',
    loadComponent: () => import('./inicio/inicio').then((m) => m.Inicio),
    data: { ...PORTADA, idioma: 'en' satisfies CodigoIdioma },
  },
  {
    path: 'servicios',
    loadComponent: () => import('./servicios/servicios').then((m) => m.Servicios),
  },
  {
    path: 'proyectos/ahdo',
    loadComponent: () => import('./mundos/ahdo/ahdo').then((m) => m.MundoAhdo),
    data: CON_GSAP,
  },
  {
    path: 'proyectos/conecta',
    loadComponent: () => import('./mundos/conecta/conecta').then((m) => m.MundoConecta),
    data: CON_GSAP,
  },
  {
    path: 'proyectos/estudio',
    loadComponent: () => import('./mundos/estudio/estudio').then((m) => m.MundoEstudio),
    data: CON_GSAP,
  },
  {
    path: 'proyectos/ocupasalud',
    loadComponent: () => import('./mundos/ocupasalud/ocupasalud').then((m) => m.MundoOcupasalud),
    data: CON_GSAP,
  },
  {
    path: 'proyectos/cuality',
    loadComponent: () => import('./mundos/cuality/cuality').then((m) => m.MundoCuality),
    data: CON_GSAP,
  },
  {
    path: 'proyectos/prevent',
    loadComponent: () => import('./mundos/prevent/prevent').then((m) => m.MundoPrevent),
    data: CON_GSAP,
  },
  {
    path: 'proyectos/backbone',
    loadComponent: () => import('./mundos/backbone/backbone').then((m) => m.MundoBackbone),
    data: CON_GSAP,
  },
  { path: '**', redirectTo: '' },
];
