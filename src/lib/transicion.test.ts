import { afterEach, describe, expect, it, vi } from 'vitest';
import { transicion } from './transicion';

// En Node, svelte resuelve a su versión de servidor, donde flushSync no hace nada: aquí ejecuta la llamada
vi.mock('svelte', () => ({ flushSync: (fn: () => void) => fn() }));

let ready: { catch: ReturnType<typeof vi.fn> };

function entorno({ api = true, oculta = false, reducir = false } = {}) {
  const startViewTransition = vi.fn((cb: () => void) => {
    const hecho = Promise.resolve().then(cb);
    ready = { catch: vi.fn() };
    return { updateCallbackDone: hecho, ready };
  });
  vi.stubGlobal('document', { hidden: oculta, ...(api ? { startViewTransition } : {}) });
  vi.stubGlobal('matchMedia', () => ({ matches: reducir }));
  return startViewTransition;
}

afterEach(() => vi.unstubAllGlobals());

describe('transicion', () => {
  it('sin la API cambia directo, una sola vez', async () => {
    entorno({ api: false });
    const actualizar = vi.fn();
    await transicion(actualizar);
    expect(actualizar).toHaveBeenCalledOnce();
  });

  it.each([
    ['con reducir movimiento', { reducir: true }],
    ['con la página oculta', { oculta: true }],
  ])('%s no usa la transición', async (_, opciones) => {
    const svt = entorno(opciones);
    const actualizar = vi.fn();
    await transicion(actualizar);
    expect(svt).not.toHaveBeenCalled();
    expect(actualizar).toHaveBeenCalledOnce();
  });

  it('con la API actualiza dentro de la transición y maneja el rechazo de una transición saltada', async () => {
    const svt = entorno();
    const actualizar = vi.fn();
    await transicion(actualizar);
    expect(svt).toHaveBeenCalledOnce();
    expect(actualizar).toHaveBeenCalledOnce();
    expect(ready.catch).toHaveBeenCalledOnce();
  });
});
