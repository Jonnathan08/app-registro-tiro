import { flushSync } from 'svelte';

/**
 * Cambia de pantalla con un fundido (View Transitions) si el navegador lo admite, la página está visible y no se
 * pidió reducir el movimiento; si no, el cambio es directo. `actualizar` se ejecuta siempre una sola vez, y el DOM
 * nuevo queda listo cuando se resuelve la promesa (para enfocar algo de la pantalla nueva).
 */
export function transicion(actualizar: () => void): Promise<void> {
  if (
    typeof document.startViewTransition !== 'function' ||
    document.hidden ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    actualizar();
    return Promise.resolve();
  }
  const vt = document.startViewTransition(() => flushSync(actualizar));
  // Si el navegador salta la transición (pestaña oculta, otra transición encima), ready se rechaza: no es un error
  vt.ready.catch(() => {});
  return vt.updateCallbackDone;
}
