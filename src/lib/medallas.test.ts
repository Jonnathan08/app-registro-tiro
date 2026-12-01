import { describe, expect, it } from 'vitest';
import { entero } from './formato';
import { acumulados, medallas, MEDALLAS, nivelDe, nombreNivel, subidas, textoGuardada } from './medallas';
import { CONFIG_DEFECTO, nuevaSesion, type Flecha, type Sesion } from './modelo';

const f = (puntaje: number, x = false): Flecha => ({ puntaje, x, pos: null });
const repetir = <T>(v: T, n: number) => Array.from({ length: n }, () => v);

/** Sesión terminada con n flechas de 9 y nx X en una ronda. */
function sesion(fecha: Date, n: number, { nx = 0, distanciaM = 70, terminada = true } = {}): Sesion {
  const s = nuevaSesion({ ...CONFIG_DEFECTO, distanciaM }, fecha);
  s.registro = n || nx ? [{ flechas: [...repetir(f(9), n), ...repetir(f(10, true), nx)] }] : [];
  s.terminada = terminada;
  return s;
}
const DIA = new Date(2026, 10, 18, 12);

describe('nivelDe', () => {
  const u = [500, 2000, 5000, 15000, 40000];
  it('justo en el umbral sube; por encima de Oro sigue en 5', () => {
    expect(nivelDe(0, u)).toBe(0);
    expect(nivelDe(499, u)).toBe(0);
    expect(nivelDe(500, u)).toBe(1);
    expect(nivelDe(40000, u)).toBe(5);
    expect(nivelDe(99999, u)).toBe(5);
  });
});

describe('acumulados', () => {
  it('cuenta las flechas de las rondas y de la ronda en curso, y las X', () => {
    const s = sesion(DIA, 5, { nx: 2 });
    s.enCurso = [f(10, true), f(0)];
    expect(acumulados([s])).toMatchObject({ flechas: 9, x: 3, sesiones: 1, dias: 1 });
  });
  it('una sesión sin flechas o sin terminar no suma ni sesión ni día', () => {
    expect(acumulados([sesion(DIA, 0), sesion(DIA, 6, { terminada: false })])).toEqual({
      flechas: 0,
      sesiones: 0,
      x: 0,
      dias: 0,
      distancia: 0,
    });
  });
  it('días distintos en hora local: dos el mismo día cuentan 1; 23:30 y 00:30 del siguiente, 2', () => {
    const mismoDia = [sesion(new Date(2026, 10, 18, 9), 3), sesion(new Date(2026, 10, 18, 18), 3)];
    expect(acumulados(mismoDia).dias).toBe(1);
    const cruzan = [sesion(new Date(2026, 10, 18, 23, 30), 3), sesion(new Date(2026, 10, 19, 0, 30), 3)];
    expect(acumulados(cruzan).dias).toBe(2);
  });
  it('una fecha no válida no suma día, pero sus flechas sí', () => {
    const s = sesion(DIA, 6);
    s.fecha = 'no es fecha';
    expect(acumulados([s])).toMatchObject({ flechas: 6, sesiones: 1, dias: 0 });
  });
  it('distancia: la mayor de las sesiones de 36 flechas o más', () => {
    expect(acumulados([sesion(DIA, 35, { distanciaM: 70 })]).distancia).toBe(0);
    expect(acumulados([sesion(DIA, 36, { distanciaM: 25 }), sesion(DIA, 72, { distanciaM: 50 })]).distancia).toBe(50);
  });
});

describe('medallas', () => {
  const de = (h: Sesion[], id: string) => medallas(h).find((e) => e.medalla.id === id)!;

  it('historial vacío: todo sin nivel, sin NaN', () => {
    for (const e of medallas([])) {
      expect(e).toMatchObject({ valor: 0, nivel: 0, anterior: 0, fraccion: 0 });
      expect(e.siguiente).toBe(e.medalla.umbrales[0]);
    }
  });
  it('a mitad de tramo: umbral alcanzado, siguiente y avance desde 0 hasta el siguiente', () => {
    const e = de([sesion(DIA, 1000)], 'carcaj');
    expect(e).toMatchObject({ valor: 1000, nivel: 1, anterior: 500, siguiente: 2000, fraccion: 0.5 });
  });
  it('en Oro no hay siguiente y la barra va llena', () => {
    const e = de([sesion(DIA, 36, { distanciaM: 90 })], 'ligas');
    expect(e).toMatchObject({ nivel: 5, anterior: 70, siguiente: null, fraccion: 1 });
  });
  it('Las grandes ligas: 36 flechas a 25 m dan Plástico; una sesión a 15 m, nada', () => {
    expect(de([sesion(DIA, 36, { distanciaM: 25 })], 'ligas')).toMatchObject({ valor: 25, nivel: 1 });
    expect(de([sesion(DIA, 36, { distanciaM: 15 })], 'ligas').nivel).toBe(0);
  });
  it('los umbrales van en orden creciente y hay una medalla por id', () => {
    for (const m of MEDALLAS) expect([...m.umbrales].sort((a, b) => a - b)).toEqual([...m.umbrales]);
    expect(new Set(MEDALLAS.map((m) => m.id)).size).toBe(MEDALLAS.length);
  });
});

describe('subidas y aviso', () => {
  const antes = medallas([sesion(DIA, 400)]);
  it('sin cambios no hay subidas; una bajada (sesión borrada) tampoco', () => {
    expect(subidas(antes, antes)).toEqual([]);
    expect(subidas(medallas([sesion(DIA, 600)]), antes)).toEqual([]);
  });
  it('un salto de dos niveles da solo el final', () => {
    const s = subidas(antes, medallas([sesion(DIA, 2500)]));
    expect(s.map((e) => [e.medalla.id, e.nivel])).toEqual([['carcaj', 2]]);
  });
  it('textos con 0, 1, 2 y 3 subidas', () => {
    const despues = medallas([sesion(DIA, 600, { nx: 10, distanciaM: 30 })]);
    const s = subidas(medallas([]), despues);
    expect(s.map((e) => e.medalla.id)).toEqual(['carcaj', 'halcon', 'ligas']);
    expect(textoGuardada([])).toBe('Sesión guardada');
    expect(textoGuardada(s.slice(0, 1))).toBe('Sesión guardada. Nuevo nivel: Plástico en Carcaj sin fondo');
    expect(textoGuardada(s.slice(0, 2))).toBe(
      'Sesión guardada. Nuevos niveles: Plástico en Carcaj sin fondo y Plástico en Ojo de halcón',
    );
    expect(textoGuardada(s)).toBe('Sesión guardada. 3 niveles nuevos en tus medallas');
  });
  it('nombreNivel', () => {
    expect([0, 1, 5].map(nombreNivel)).toEqual(['Sin nivel', 'Plástico', 'Oro']);
  });
});

describe('entero', () => {
  it('separa los miles con un espacio fino que no corta, también con 4 cifras', () => {
    expect(entero(7)).toBe('7');
    expect(entero(2000)).toBe('2 000');
    expect(entero(40000)).toBe('40 000');
    expect(entero(1234567)).toBe('1 234 567');
  });
});
