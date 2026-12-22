import { beforeEach, describe, expect, it, vi } from 'vitest';

const CLAVE = 'registro-tiro:preferencias';
let datos: Record<string, string>;
let mod: typeof import('./preferencias.svelte');

beforeEach(async () => {
  datos = {};
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => datos[k] ?? null,
    setItem: (k: string, v: string) => (datos[k] = v),
  });
  vi.resetModules();
  mod = await import('./preferencias.svelte');
});

describe('preferencias', () => {
  it('sin nada guardado: diana y pantalla encendida', () => {
    expect(mod.leerPreferencias()).toEqual({ entrada: 'diana', encendida: true });
  });

  it.each(['x', 3, null, '__proto__', 'toString', 'MANUAL'])('una entrada inválida (%s) toma diana', (entrada) => {
    datos[CLAVE] = JSON.stringify({ entrada, encendida: false });
    expect(mod.leerPreferencias()).toEqual({ entrada: 'diana', encendida: false });
  });

  it.each([0, 'false', null, 'no'])('encendida solo se apaga con false (%s la deja encendida)', (encendida) => {
    datos[CLAVE] = JSON.stringify({ entrada: 'manual', encendida });
    expect(mod.leerPreferencias()).toEqual({ entrada: 'manual', encendida: true });
  });

  it.each(['{no', '"x"', '5', 'null', '[]'])('un valor ilegible o que no es objeto (%s) da el defecto', (crudo) => {
    datos[CLAVE] = crudo;
    expect(mod.leerPreferencias()).toEqual({ entrada: 'diana', encendida: true });
  });

  it('cambiar una preferencia la guarda y se lee igual al volver a abrir', async () => {
    mod.cambiarPreferencia('entrada', 'manual');
    mod.cambiarPreferencia('encendida', false);
    expect(mod.preferencias).toEqual({ entrada: 'manual', encendida: false });
    vi.resetModules();
    const otra = await import('./preferencias.svelte');
    expect(otra.preferencias).toEqual({ entrada: 'manual', encendida: false });
  });

  it('si el almacenamiento falla, no lanza: defectos al leer y el cambio vale en memoria', async () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('bloqueado');
      },
      setItem: () => {
        throw new Error('bloqueado');
      },
    });
    vi.resetModules();
    const m = await import('./preferencias.svelte');
    expect(m.preferencias).toEqual({ entrada: 'diana', encendida: true });
    expect(() => m.cambiarPreferencia('entrada', 'manual')).not.toThrow();
    expect(m.preferencias.entrada).toBe('manual');
  });
});
