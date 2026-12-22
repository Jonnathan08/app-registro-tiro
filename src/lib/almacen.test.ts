import { afterEach, describe, expect, it, vi } from 'vitest';
import { pedirPersistencia, persistente } from './almacen';

afterEach(() => vi.unstubAllGlobals());

describe('protección del almacenamiento', () => {
  it('sin la API devuelve null', async () => {
    vi.stubGlobal('navigator', {});
    expect(await pedirPersistencia()).toBeNull();
    expect(await persistente()).toBeNull();
  });

  it('si el navegador rechaza, devuelve null sin lanzar', async () => {
    vi.stubGlobal('navigator', {
      storage: { persist: () => Promise.reject(new Error('x')), persisted: () => Promise.reject(new Error('x')) },
    });
    expect(await pedirPersistencia()).toBeNull();
    expect(await persistente()).toBeNull();
  });

  it('devuelve lo que responde el navegador', async () => {
    vi.stubGlobal('navigator', { storage: { persist: async () => true, persisted: async () => false } });
    expect(await pedirPersistencia()).toBe(true);
    expect(await persistente()).toBe(false);
  });
});
