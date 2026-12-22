import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Sentinela = { released: boolean; release: ReturnType<typeof vi.fn> };
let visible: boolean;
let alCambiar: (() => void) | null;
let doc: {
  visibilityState: string;
  addEventListener: ReturnType<typeof vi.fn>;
  removeEventListener: ReturnType<typeof vi.fn>;
};
let mod: typeof import('./encendida');

const sentinela = (): Sentinela => {
  const s: Sentinela = { released: false, release: vi.fn(() => ((s.released = true), Promise.resolve())) };
  return s;
};
const vaciar = () => new Promise((r) => setTimeout(r));

function entorno(request?: () => Promise<Sentinela>) {
  vi.stubGlobal('navigator', request ? { wakeLock: { request: vi.fn(request) } } : {});
  return navigator as unknown as { wakeLock: { request: ReturnType<typeof vi.fn> } };
}

beforeEach(async () => {
  visible = true;
  alCambiar = null;
  doc = {
    get visibilityState() {
      return visible ? 'visible' : 'hidden';
    },
    addEventListener: vi.fn((_: string, fn: () => void) => (alCambiar = fn)),
    removeEventListener: vi.fn(() => (alCambiar = null)),
  };
  vi.stubGlobal('document', doc);
  vi.resetModules();
  mod = await import('./encendida');
});
afterEach(() => vi.unstubAllGlobals());

describe('mantenerEncendida', () => {
  it('sin soporte no hace nada ni lanza', () => {
    entorno();
    expect(mod.encendidaAdmitida()).toBe(false);
    const soltar = mod.mantenerEncendida();
    expect(doc.addEventListener).not.toHaveBeenCalled();
    expect(() => soltar()).not.toThrow();
  });

  it('pide la pantalla una vez y la limpieza la suelta y deja de escuchar', async () => {
    const s = sentinela();
    const nav = entorno(() => Promise.resolve(s));
    const soltar = mod.mantenerEncendida();
    await vaciar();
    expect(nav.wakeLock.request).toHaveBeenCalledExactlyOnceWith('screen');
    expect(mod.encendidaRechazada()).toBe(false);
    soltar();
    expect(s.release).toHaveBeenCalledOnce();
    expect(doc.removeEventListener).toHaveBeenCalledOnce();
  });

  it.each([
    ['rechaza', () => Promise.reject(new DOMException('Batería', 'NotAllowedError'))],
    [
      'lanza al pedir',
      () => {
        throw new Error('no');
      },
    ],
  ])('si la petición %s, no lanza y queda anotado el rechazo', async (_, request) => {
    entorno(request as () => Promise<Sentinela>);
    expect(() => mod.mantenerEncendida()).not.toThrow();
    await vaciar();
    expect(mod.encendidaRechazada()).toBe(true);
  });

  it('limpiar antes de que llegue el bloqueo lo suelta en cuanto llega', async () => {
    const s = sentinela();
    let dar!: (v: Sentinela) => void;
    entorno(() => new Promise((r) => (dar = r)));
    const soltar = mod.mantenerEncendida();
    soltar();
    dar(s);
    await vaciar();
    expect(s.release).toHaveBeenCalledOnce();
  });

  it('al volver a la app lo pide otra vez si el sistema lo soltó; oculta o ya activo, no', async () => {
    const nav = entorno(() => Promise.resolve(sentinela()));
    mod.mantenerEncendida();
    await vaciar();
    alCambiar!(); // sigue activo: no duplica
    await vaciar();
    expect(nav.wakeLock.request).toHaveBeenCalledTimes(1);
    const primera = (await nav.wakeLock.request.mock.results[0].value) as Sentinela;
    primera.released = true; // el sistema lo suelta al ocultar
    visible = false;
    alCambiar!();
    await vaciar();
    expect(nav.wakeLock.request).toHaveBeenCalledTimes(1);
    visible = true;
    alCambiar!();
    await vaciar();
    expect(nav.wakeLock.request).toHaveBeenCalledTimes(2);
  });

  it('con la página oculta al empezar no pide, y tras limpiar no vuelve a pedir', async () => {
    visible = false;
    const nav = entorno(() => Promise.resolve(sentinela()));
    const soltar = mod.mantenerEncendida();
    await vaciar();
    expect(nav.wakeLock.request).not.toHaveBeenCalled();
    const escucha = alCambiar!;
    soltar();
    visible = true;
    escucha();
    await vaciar();
    expect(nav.wakeLock.request).not.toHaveBeenCalled();
  });
});
