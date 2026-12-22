/** Vibra con el patrón dado si el navegador lo admite; nunca lanza (sin soporte o silenciado, no hace nada). */
export function vibrar(patron: number | number[]): void {
  try {
    navigator.vibrate?.(patron);
  } catch {
    /* sin vibración */
  }
}
