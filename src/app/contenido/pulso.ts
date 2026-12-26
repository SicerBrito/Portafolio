import type { ProyectoId } from './proyectos';

/**
 * Commits propios por mes y proyecto: todas las ramas, sin fusiones y sin repetidos (el mismo
 * mensaje en el mismo mes cuenta una vez). Sacado de git el 25 de diciembre de 2026.
 */
export interface MesDePulso {
  mes: string;
  commits: Partial<Record<ProyectoId, number>>;
}

export const PULSO: MesDePulso[] = [
  { mes: '2024-05', commits: { ahdo: 25 } },
  { mes: '2024-06', commits: { ahdo: 39 } },
  { mes: '2024-07', commits: { ahdo: 45 } },
  { mes: '2024-08', commits: { ahdo: 37 } },
  { mes: '2024-09', commits: { ahdo: 32 } },
  { mes: '2024-10', commits: { ahdo: 38 } },
  { mes: '2024-11', commits: { ahdo: 13 } },
  { mes: '2024-12', commits: { ahdo: 17 } },
  { mes: '2025-01', commits: { ahdo: 17 } },
  { mes: '2025-02', commits: { ahdo: 22 } },
  { mes: '2025-03', commits: { ahdo: 19 } },
  { mes: '2025-04', commits: { ahdo: 8, prevent: 11 } },
  { mes: '2025-05', commits: { ahdo: 9, prevent: 19 } },
  { mes: '2025-06', commits: { ahdo: 11, prevent: 5 } },
  { mes: '2025-07', commits: { ahdo: 23, prevent: 3 } },
  { mes: '2025-08', commits: { ahdo: 7, ocupasalud: 2 } },
  { mes: '2025-09', commits: { ahdo: 3, ocupasalud: 1 } },
  { mes: '2025-10', commits: { ahdo: 10 } },
  { mes: '2025-11', commits: { ahdo: 9 } },
  { mes: '2025-12', commits: { ahdo: 9, ocupasalud: 9 } },
  { mes: '2026-01', commits: { ahdo: 18, cuality: 4, ocupasalud: 3 } },
  { mes: '2026-02', commits: { ahdo: 24 } },
  { mes: '2026-03', commits: { ahdo: 17, cuality: 2, ocupasalud: 5 } },
  { mes: '2026-04', commits: { ahdo: 17, ocupasalud: 1 } },
  { mes: '2026-05', commits: { ahdo: 13 } },
  { mes: '2026-06', commits: { ahdo: 18 } },
  { mes: '2026-07', commits: { ahdo: 16 } },
  { mes: '2026-08', commits: { ahdo: 15 } },
  { mes: '2026-09', commits: { ahdo: 11, estudio: 2, ocupasalud: 1 } },
  { mes: '2026-10', commits: { ahdo: 52, backbone: 1, conecta: 23, estudio: 1, ocupasalud: 13 } },
  { mes: '2026-11', commits: { ahdo: 30, conecta: 43, estudio: 1, ocupasalud: 55 } },
  { mes: '2026-12', commits: { ahdo: 98, conecta: 60, ocupasalud: 32 } },
];

/** Lo que pasó en algunos meses; la clave es el mes. */
export const HITOS_PULSO: Record<string, { es: string; en: string }> = {
  '2024-05': { es: 'Mi primer commit en AHDO.', en: 'My first commit at AHDO.' },
  '2024-09': { es: 'Quedo como único desarrollador de AHDO.', en: 'I become the only developer at AHDO.' },
  '2025-04': { es: 'Tomo el relevo de Prevent.', en: 'I take over Prevent.' },
  '2026-01': { es: 'Creo la base de Cuality.', en: 'I lay the foundation of Cuality.' },
  '2026-06': { es: 'Paso a liderar el desarrollo de AHDO.', en: 'I start leading development at AHDO.' },
  '2026-10': { es: 'Conecta sale a producción.', en: 'Conecta goes live.' },
  '2026-11': { es: 'El mes en que más construí en Ocupasalud 2.0.', en: 'My most active month on Ocupasalud 2.0.' },
  '2026-12': { es: 'El mes con más commits hasta hoy.', en: 'The busiest month so far.' },
};
