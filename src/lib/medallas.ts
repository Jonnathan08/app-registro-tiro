// Medallas: logros acumulados de todo el historial, en cinco niveles de material (Plástico → Oro).
// Se calculan siempre a partir de las sesiones: no se guarda nada (al borrar bajan y al importar suben, sin aviso).
import { MIN_FLECHAS_SESION } from './estadisticas';
import type { Sesion } from './modelo';

export const NIVELES = ['plastico', 'madera', 'bronce', 'plata', 'oro'] as const;
export type Nivel = (typeof NIVELES)[number];
export const NOMBRE_NIVEL: Record<Nivel, string> = {
  plastico: 'Plástico',
  madera: 'Madera',
  bronce: 'Bronce',
  plata: 'Plata',
  oro: 'Oro',
};
/** Nombre del nivel n (1..5); «Sin nivel» con 0. */
export const nombreNivel = (n: number) => (n ? NOMBRE_NIVEL[NIVELES[n - 1]] : 'Sin nivel');

export interface Acumulados {
  flechas: number;
  sesiones: number;
  x: number;
  dias: number;
  /** Distancia máxima de una sesión de MIN_FLECHAS_SESION flechas o más; 0 si no hay ninguna. */
  distancia: number;
}

/**
 * Cifras acumuladas en una sola pasada. Solo cuentan las sesiones terminadas con al menos una flecha
 * (como en filtrar(): una sesión vacía no suma sesión ni día). Los días son fechas distintas en hora local;
 * una fecha no válida no suma día, pero sus flechas cuentan.
 */
export function acumulados(historial: Sesion[]): Acumulados {
  let flechas = 0,
    sesiones = 0,
    x = 0,
    distancia = 0;
  const dias = new Set<string>();
  for (const s of historial) {
    if (!s.terminada) continue;
    let n = s.enCurso.length,
      xs = 0;
    for (const f of s.enCurso) if (f.x) xs++;
    for (const r of s.registro) {
      n += r.flechas.length;
      for (const f of r.flechas) if (f.x) xs++;
    }
    if (!n) continue;
    flechas += n;
    x += xs;
    sesiones++;
    if (n >= MIN_FLECHAS_SESION && s.distanciaM > distancia) distancia = s.distanciaM;
    const t = Date.parse(s.fecha);
    if (!Number.isNaN(t)) {
      const d = new Date(t);
      dias.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
    }
  }
  return { flechas, sesiones, x, dias: dias.size, distancia };
}

export type IdMedalla = 'carcaj' | 'fiel' | 'halcon' | 'descanso' | 'ligas';

export interface Medalla {
  id: IdMedalla;
  nombre: string;
  /** Qué cuenta, para la hoja de detalle. */
  criterio: string;
  /** Unidad tras la cifra: «7 430 flechas», «412 X», «50 m». */
  unidad: string;
  umbrales: readonly [number, number, number, number, number];
  valor: (a: Acumulados) => number;
}

/** Las cinco medallas y sus umbrales (decisión del usuario), en el orden en que se muestran. */
export const MEDALLAS: readonly Medalla[] = [
  {
    id: 'carcaj',
    nombre: 'Carcaj sin fondo',
    criterio: 'Flechas tiradas en todas tus sesiones.',
    unidad: 'flechas',
    umbrales: [500, 2000, 5000, 15000, 40000],
    valor: (a) => a.flechas,
  },
  {
    id: 'fiel',
    nombre: 'Fiel a la línea',
    criterio: 'Sesiones terminadas.',
    unidad: 'sesiones',
    umbrales: [5, 25, 75, 150, 300],
    valor: (a) => a.sesiones,
  },
  {
    id: 'halcon',
    nombre: 'Ojo de halcón',
    criterio: 'X acumuladas en todas tus sesiones.',
    unidad: 'X',
    umbrales: [10, 50, 200, 600, 1500],
    valor: (a) => a.x,
  },
  {
    id: 'descanso',
    nombre: 'Sin descanso',
    criterio: 'Días distintos en los que guardaste al menos una sesión. No hace falta que sean seguidos.',
    unidad: 'días',
    umbrales: [5, 20, 60, 150, 300],
    valor: (a) => a.dias,
  },
  {
    id: 'ligas',
    nombre: 'Las grandes ligas',
    criterio: `Distancia más larga a la que guardaste una sesión de ${MIN_FLECHAS_SESION} flechas o más.`,
    unidad: 'm',
    umbrales: [18, 30, 50, 60, 70],
    valor: (a) => a.distancia,
  },
];

export interface EstadoMedalla {
  medalla: Medalla;
  valor: number;
  /** 0 = sin nivel; 1..5 = Plástico..Oro. */
  nivel: number;
  /** Umbral del nivel alcanzado (0 sin nivel). */
  anterior: number;
  /** Umbral del nivel siguiente; null en Oro. */
  siguiente: number | null;
  /** Avance de 0 a 1 hacia el siguiente umbral, desde 0 (como el texto «actual / siguiente»); 1 en Oro. */
  fraccion: number;
}

/** Cuántos umbrales alcanza el valor (≥: con 25 m se tiene el de 18 m). */
export const nivelDe = (valor: number, umbrales: readonly number[]) => umbrales.filter((u) => valor >= u).length;

export function medallas(historial: Sesion[]): EstadoMedalla[] {
  const a = acumulados(historial);
  return MEDALLAS.map((medalla) => {
    const valor = medalla.valor(a);
    const nivel = nivelDe(valor, medalla.umbrales);
    const siguiente = nivel < medalla.umbrales.length ? medalla.umbrales[nivel] : null;
    return {
      medalla,
      valor,
      nivel,
      anterior: nivel ? medalla.umbrales[nivel - 1] : 0,
      siguiente,
      fraccion: siguiente === null ? 1 : Math.min(1, Math.max(0, valor / siguiente)),
    };
  });
}

/** Medallas que subieron de nivel entre dos cálculos (con su nivel final, aunque salten varios). */
export function subidas(antes: EstadoMedalla[], despues: EstadoMedalla[]): EstadoMedalla[] {
  return despues.filter((d) => d.nivel > (antes.find((a) => a.medalla.id === d.medalla.id)?.nivel ?? 0));
}

/** Texto del aviso al guardar una sesión, con las medallas que subieron. */
export function textoGuardada(nuevas: EstadoMedalla[]): string {
  const nivelEn = (e: EstadoMedalla) => `${nombreNivel(e.nivel)} en ${e.medalla.nombre}`;
  if (!nuevas.length) return 'Sesión guardada';
  if (nuevas.length === 1) return `Sesión guardada. Nuevo nivel: ${nivelEn(nuevas[0])}`;
  if (nuevas.length === 2) return `Sesión guardada. Nuevos niveles: ${nivelEn(nuevas[0])} y ${nivelEn(nuevas[1])}`;
  return `Sesión guardada. ${nuevas.length} niveles nuevos en tus medallas`;
}
