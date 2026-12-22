import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as almacen from './almacen';
import { estado } from './estado.svelte';
import { nuevaSesion, type Configuracion, type Flecha } from './modelo';

vi.mock('./almacen', () => ({
  guardar: vi.fn(async () => {}),
  guardarVarias: vi.fn(async () => {}),
  listar: vi.fn(async () => []),
  borrar: vi.fn(async () => {}),
  pedirPersistencia: vi.fn(async () => true),
  persistente: vi.fn(async () => false),
  listarMarcas: vi.fn(async () => []),
  guardarMarca: vi.fn(async () => {}),
  guardarMarcas: vi.fn(async () => {}),
  borrarMarca: vi.fn(async () => {}),
}));

const f = (puntaje: number): Flecha => ({ puntaje, x: false, pos: null });
const abierto: Configuracion = { perfil: 'abierto', distanciaM: 30, dianaCm: 80, rondas: 2, flechasPorRonda: 3 };

beforeEach(async () => {
  vi.clearAllMocks();
  estado.activa = null;
  estado.historial = [];
  estado.detalle = null;
  estado.aviso = null;
  estado.marcas = [];
  estado.errorGuardado = null;
  estado.fallosGuardado = 0;
  estado.persistente = null;
  await estado.cargar();
});

describe('estado', () => {
  it('cargar separa la sesión en curso del historial', async () => {
    const b = nuevaSesion(abierto);
    const a = { ...nuevaSesion(abierto), terminada: true };
    vi.mocked(almacen.listar).mockResolvedValueOnce([b, a]);
    await estado.cargar();
    expect(estado.activa?.id).toBe(b.id);
    expect(estado.historial.map((s) => s.id)).toEqual([a.id]);
  });

  it('si el almacenamiento falla al cargar, guarda el error', async () => {
    vi.mocked(almacen.listar).mockRejectedValueOnce(new Error('bloqueado'));
    vi.spyOn(console, 'error').mockImplementationOnce(() => {});
    await estado.cargar();
    expect(estado.error).toMatch(/almacenamiento/);
  });

  it('no deja marcar más flechas que las de la ronda', async () => {
    await estado.empezar(abierto);
    for (const p of [9, 8, 7, 6]) await estado.marcar(f(p));
    expect(estado.activa!.enCurso.map((a) => a.puntaje)).toEqual([9, 8, 7]);
    await estado.guardarRonda();
    expect(estado.activa!.registro).toHaveLength(1);
    expect(estado.aviso?.texto).toBe('Ronda 1 guardada · 24 pts');
  });

  it('Deshacer en el aviso devuelve la ronda guardada a la ronda en curso', async () => {
    await estado.empezar(abierto);
    for (const p of [9, 8, 7]) await estado.marcar(f(p));
    await estado.guardarRonda();
    expect(estado.aviso?.accion?.texto).toBe('Deshacer');
    estado.aviso!.accion!.hacer();
    await vi.waitFor(() => expect(estado.activa!.registro).toHaveLength(0));
    expect(estado.activa!.enCurso.map((a) => a.puntaje)).toEqual([9, 8, 7]);
    expect(vi.mocked(almacen.guardar).mock.lastCall![0].enCurso).toHaveLength(3);
  });

  it('reabrirRonda no hace nada si ya se marcó otra flecha o no es la última ronda', async () => {
    await estado.empezar(abierto);
    for (const p of [9, 8, 7]) await estado.marcar(f(p));
    await estado.guardarRonda();
    await estado.marcar(f(5));
    expect(estado.aviso).toBeNull(); // la flecha nueva retira el aviso con Deshacer
    await estado.reabrirRonda(1);
    expect(estado.activa!.registro).toHaveLength(1);
    expect(estado.activa!.enCurso.map((a) => a.puntaje)).toEqual([5]);
    await estado.deshacer();
    await estado.reabrirRonda(2);
    expect(estado.activa!.registro).toHaveLength(1);
  });

  it('guarda una copia plana (sin proxies) en el almacén', async () => {
    await estado.empezar(abierto);
    await estado.marcar(f(10));
    const guardada = vi.mocked(almacen.guardar).mock.lastCall![0];
    expect(guardada.enCurso).toEqual([f(10)]);
    expect(() => structuredClone(guardada)).not.toThrow();
  });

  it('si no se puede guardar, deja la franja (sin aviso) hasta el siguiente guardado correcto', async () => {
    await estado.empezar(abierto);
    for (const p of [9, 8, 7]) await estado.marcar(f(p));
    vi.mocked(almacen.guardar).mockRejectedValueOnce(new Error('cuota'));
    vi.spyOn(console, 'error').mockImplementationOnce(() => {});
    await estado.guardarRonda();
    expect(estado.errorGuardado).toBe('sesion');
    expect(estado.fallosGuardado).toBe(1);
    expect(estado.aviso).toBeNull();
    await estado.marcar(f(10));
    expect(estado.errorGuardado).toBeNull();
    expect(estado.fallosGuardado).toBe(0);
  });

  it('reintentarGuardado guarda la sesión entera; si vuelve a fallar, sigue la franja', async () => {
    await estado.empezar(abierto);
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(almacen.guardar).mockRejectedValueOnce(new Error('cuota'));
    await estado.marcar(f(9));
    vi.mocked(almacen.guardar).mockRejectedValueOnce(new Error('cuota'));
    expect(await estado.reintentarGuardado()).toBe(false);
    expect(estado.fallosGuardado).toBe(2);
    expect(await estado.reintentarGuardado()).toBe(true);
    expect(vi.mocked(almacen.guardar).mock.lastCall![0].enCurso).toEqual([f(9)]);
    expect(estado.errorGuardado).toBeNull();
    expect(estado.aviso?.texto).toBe('Guardado');
    vi.mocked(console.error).mockRestore();
  });

  it('descartar tras un fallo quita la franja', async () => {
    await estado.empezar(abierto);
    vi.mocked(almacen.guardar).mockRejectedValueOnce(new Error('cuota'));
    vi.spyOn(console, 'error').mockImplementationOnce(() => {});
    await estado.marcar(f(9));
    await estado.descartar();
    expect(estado.errorGuardado).toBeNull();
  });

  it('cargar con datos pide proteger el almacenamiento si no lo está', async () => {
    vi.mocked(almacen.listar).mockResolvedValueOnce([{ ...nuevaSesion(abierto), terminada: true }]);
    await estado.cargar();
    await vi.waitFor(() => expect(estado.persistente).toBe(true));
    expect(almacen.pedirPersistencia).toHaveBeenCalledOnce();
  });

  it('cargar sin datos, o ya protegido, no lo pide', async () => {
    await vi.waitFor(() => expect(estado.persistente).toBe(false));
    expect(almacen.pedirPersistencia).not.toHaveBeenCalled();
    vi.mocked(almacen.persistente).mockResolvedValueOnce(true);
    vi.mocked(almacen.listar).mockResolvedValueOnce([{ ...nuevaSesion(abierto), terminada: true }]);
    await estado.cargar();
    await vi.waitFor(() => expect(estado.persistente).toBe(true));
    expect(almacen.pedirPersistencia).not.toHaveBeenCalled();
  });

  it('importar con éxito pide proteger el almacenamiento (teléfono nuevo)', async () => {
    await vi.waitFor(() => expect(estado.persistente).toBe(false));
    await estado.importar([{ ...nuevaSesion(abierto), terminada: true }]);
    await vi.waitFor(() => expect(estado.persistente).toBe(true));
    expect(almacen.pedirPersistencia).toHaveBeenCalledOnce();
  });

  it('si el navegador no admite la protección, queda desconocida', async () => {
    vi.mocked(almacen.persistente).mockResolvedValueOnce(null);
    await estado.cargar();
    await vi.waitFor(() => expect(almacen.persistente).toHaveBeenCalledTimes(2));
    await Promise.resolve();
    expect(estado.persistente).toBeNull();
  });

  it('editarRonda exige el mismo número de flechas', async () => {
    await estado.empezar(abierto);
    for (const p of [9, 8, 7]) await estado.marcar(f(p));
    await estado.guardarRonda();
    await estado.editarRonda(0, [f(10)]);
    expect(estado.activa!.registro[0].flechas.map((a) => a.puntaje)).toEqual([9, 8, 7]);
    await estado.editarRonda(0, [f(10), f(10), f(10)]);
    expect(estado.activa!.registro[0].flechas.map((a) => a.puntaje)).toEqual([10, 10, 10]);
  });

  it('terminar guarda la ronda a medias y abre el detalle en el historial', async () => {
    await estado.empezar(abierto);
    await estado.marcar(f(9));
    await estado.terminar();
    expect(estado.activa).toBeNull();
    expect(estado.pantalla).toBe('historial');
    expect(estado.detalle?.registro).toEqual([{ flechas: [f(9)] }]);
    expect(estado.historial[0].terminada).toBe(true);
  });

  it('si terminar no puede guardar, la sesión sigue activa', async () => {
    await estado.empezar(abierto);
    vi.mocked(almacen.guardar).mockRejectedValueOnce(new Error('cuota'));
    vi.spyOn(console, 'error').mockImplementationOnce(() => {});
    await estado.terminar();
    expect(estado.activa?.terminada).toBe(false);
    expect(estado.historial).toHaveLength(0);
  });

  it('descartar no quita la sesión si el borrado falla', async () => {
    await estado.empezar(abierto);
    vi.mocked(almacen.borrar).mockRejectedValueOnce(new Error('x'));
    vi.spyOn(console, 'error').mockImplementationOnce(() => {});
    await estado.descartar();
    expect(estado.activa).not.toBeNull();
    await estado.descartar();
    expect(estado.activa).toBeNull();
  });
});

describe('importar', () => {
  it('añade solo las sesiones que no están y las ordena por fecha', async () => {
    const vieja = { ...nuevaSesion(abierto, new Date('2026-09-01')), terminada: true };
    const nueva = { ...nuevaSesion(abierto, new Date('2026-10-01')), terminada: true };
    estado.historial = [nueva];
    const r = await estado.importar([vieja, nueva]);
    expect(r).toEqual({ nuevas: 1, repetidas: 1 });
    expect(vi.mocked(almacen.guardarVarias)).toHaveBeenCalledWith([vieja]);
    expect(estado.historial.map((s) => s.id)).toEqual([nueva.id, vieja.id]);
  });
});

describe('importar varios archivos', () => {
  it('una sesión repetida entre archivos cuenta una sola vez', async () => {
    const s = { ...nuevaSesion(abierto), terminada: true };
    const r = await estado.importar([s, structuredClone(s)]);
    expect(r).toEqual({ nuevas: 1, repetidas: 0 });
    expect(estado.historial.filter((h) => h.id === s.id)).toHaveLength(1);
  });
});

describe('marcas de mira', () => {
  const marca = (distanciaM: number, elevacion: number, actualizada = '2026-11-01T10:00:00.000Z') => ({
    version: 1,
    distanciaM,
    elevacion,
    nota: '',
    actualizada,
  });

  it('cargar las trae ordenadas por distancia', async () => {
    vi.mocked(almacen.listarMarcas).mockResolvedValueOnce([marca(70, 6.4), marca(18, 2.8)]);
    await estado.cargar();
    expect(estado.marcas.map((m) => m.distanciaM)).toEqual([18, 70]);
  });

  it('guardar añade o sustituye y mantiene el orden; con distancia anterior, la quita', async () => {
    expect(await estado.guardarMarca(marca(50, 5.6))).toBe(true);
    expect(await estado.guardarMarca(marca(18, 2.8))).toBe(true);
    expect(await estado.guardarMarca(marca(60, 5.9), 50)).toBe(true);
    expect(estado.marcas.map((m) => m.distanciaM)).toEqual([18, 60]);
    expect(vi.mocked(almacen.guardarMarca).mock.lastCall![1]).toBe(50);
  });

  it('si no se puede guardar, avisa, devuelve false y no cambia la libreta', async () => {
    vi.mocked(almacen.guardarMarca).mockRejectedValueOnce(new Error('cuota'));
    expect(await estado.guardarMarca(marca(50, 5.6))).toBe(false);
    expect(estado.marcas).toEqual([]);
    expect(estado.aviso?.texto).toMatch(/No se pudo guardar la marca/);
  });

  it('rechaza una marca no válida sin tocar el almacenamiento', async () => {
    expect(await estado.guardarMarca(marca(50, 500))).toBe(false);
    expect(almacen.guardarMarca).not.toHaveBeenCalled();
  });

  it('borrar quita la marca; si falla, avisa y la conserva', async () => {
    await estado.guardarMarca(marca(50, 5.6));
    vi.mocked(almacen.borrarMarca).mockRejectedValueOnce(new Error('x'));
    expect(await estado.borrarMarca(50)).toBe(false);
    expect(estado.marcas).toHaveLength(1);
    expect(await estado.borrarMarca(50)).toBe(true);
    expect(estado.marcas).toEqual([]);
  });

  it('importar: por distancia gana la más reciente, con recuentos', async () => {
    await estado.guardarMarca(marca(30, 4, '2026-11-10T00:00:00.000Z'));
    const r = await estado.importarMarcas([
      marca(18, 2, '2026-01-01T00:00:00.000Z'),
      marca(30, 4.5, '2026-11-20T00:00:00.000Z'),
    ]);
    expect(r).toEqual({ nuevas: 1, actualizadas: 1, iguales: 0 });
    expect(estado.marcas.map((m) => [m.distanciaM, m.elevacion])).toEqual([
      [18, 2],
      [30, 4.5],
    ]);
  });
});

describe('medallas al terminar', () => {
  /** Sesión terminada con una flecha, en un día distinto cada una. */
  const terminada = (dia: number) => ({
    ...nuevaSesion(abierto, new Date(2026, 9, dia, 10)),
    registro: [{ flechas: [f(9)] }],
    terminada: true,
  });

  it('la quinta sesión sube Fiel a la línea y Sin descanso a Plástico: un solo aviso, con «Ver»', async () => {
    estado.historial = [1, 2, 3, 4].map(terminada);
    await estado.empezar(abierto);
    await estado.marcar(f(9));
    await estado.terminar();
    expect(estado.aviso?.texto).toBe(
      'Sesión guardada. Nuevos niveles: Plástico en Fiel a la línea y Plástico en Sin descanso',
    );
    expect(estado.aviso?.accion?.etiqueta).toBe('Ver medallas');
    expect(estado.aviso?.duracion).toBe(8000);
    estado.aviso?.accion?.hacer();
    expect(estado.pantalla).toBe('estadisticas');
    expect(estado.detalle).toBeNull();
    expect(estado.verMedallas).toBe(true);
    estado.verMedallas = false;
  });

  it('sin subida de nivel, el aviso sigue siendo «Sesión guardada», sin acción', async () => {
    await estado.empezar(abierto);
    await estado.marcar(f(9));
    await estado.terminar();
    expect(estado.aviso?.texto).toBe('Sesión guardada');
    expect(estado.aviso?.accion).toBeUndefined();
    expect(estado.aviso?.duracion).toBeUndefined();
  });

  it('si no se puede guardar, no hay aviso de medalla y la sesión queda como antes de terminar', async () => {
    estado.historial = [1, 2, 3, 4].map(terminada);
    await estado.empezar(abierto);
    await estado.marcar(f(9));
    vi.mocked(almacen.guardar).mockRejectedValueOnce(new Error('cuota'));
    vi.spyOn(console, 'error').mockImplementationOnce(() => {});
    await estado.terminar();
    expect(estado.historial).toHaveLength(4);
    expect(estado.activa!.terminada).toBe(false);
    expect(estado.activa!.enCurso).toEqual([f(9)]);
    expect(estado.activa!.registro).toEqual([]);
    expect(estado.errorGuardado).toBe('terminar');
    expect(estado.aviso).toBeNull();
  });

  it('Reintentar tras un Terminar fallido termina la sesión', async () => {
    await estado.empezar(abierto);
    await estado.marcar(f(9));
    vi.mocked(almacen.guardar).mockRejectedValueOnce(new Error('cuota'));
    vi.spyOn(console, 'error').mockImplementationOnce(() => {});
    await estado.terminar();
    expect(await estado.reintentarGuardado()).toBe(true);
    expect(estado.activa).toBeNull();
    expect(estado.errorGuardado).toBeNull();
    expect(estado.pantalla).toBe('historial');
    expect(estado.detalle?.registro).toEqual([{ flechas: [f(9)] }]);
  });

  it('«Ver» no hace nada si ya se empezó otra sesión', async () => {
    estado.historial = [1, 2, 3, 4].map(terminada);
    await estado.empezar(abierto);
    await estado.marcar(f(9));
    await estado.terminar();
    const ver = estado.aviso!.accion!;
    await estado.empezar(abierto);
    estado.pantalla = 'sesion';
    ver.hacer();
    expect(estado.pantalla).toBe('sesion');
    expect(estado.verMedallas).toBe(false);
  });
});
