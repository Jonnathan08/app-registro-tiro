// Pantalla encendida durante la sesión (Screen Wake Lock). El sistema suelta el bloqueo al ocultar la página:
// se vuelve a pedir al verla de nuevo. Nunca lanza ni avisa durante la sesión; Ajustes muestra si falló.

/** Resultado de la última petición: null sin petición todavía (Ajustes lo lee al abrirse). */
let ultimoRechazo: boolean | null = null;

/** El navegador admite mantener la pantalla encendida. */
export const encendidaAdmitida = (): boolean => typeof navigator !== 'undefined' && 'wakeLock' in navigator;

/** La última petición se rechazó (p. ej. por el ahorro de batería). Se borra con la siguiente correcta. */
export const encendidaRechazada = (): boolean => ultimoRechazo === true;

/**
 * Pide mantener la pantalla encendida y la vuelve a pedir al volver a la app. Devuelve la limpieza (suelta el
 * bloqueo y deja de escuchar), lista para devolverla desde un `$effect`. Sin soporte no hace nada.
 */
export function mantenerEncendida(): () => void {
  if (!encendidaAdmitida()) return () => {};
  let sentinela: WakeLockSentinel | null = null;
  let pidiendo = false;
  let soltado = false;

  function pedir() {
    if (soltado || pidiendo || (sentinela && !sentinela.released) || document.visibilityState !== 'visible') return;
    pidiendo = true;
    let peticion: Promise<WakeLockSentinel>;
    try {
      peticion = navigator.wakeLock.request('screen');
    } catch {
      peticion = Promise.reject(new Error('sin bloqueo'));
    }
    peticion.then(
      (s) => {
        pidiendo = false;
        ultimoRechazo = false;
        // Se limpió mientras llegaba (terminar o descartar justo después): se suelta en el acto
        if (soltado) void s.release().catch(() => {});
        else sentinela = s;
      },
      () => {
        pidiendo = false;
        ultimoRechazo = true;
      },
    );
  }

  document.addEventListener('visibilitychange', pedir);
  pedir();
  return () => {
    soltado = true;
    document.removeEventListener('visibilitychange', pedir);
    void sentinela?.release().catch(() => {});
    sentinela = null;
  };
}
