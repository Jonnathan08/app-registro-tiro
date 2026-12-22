// Preferencias de uso (no de apariencia): en su propia clave porque Ajustes guarda el objeto de apariencia
// entero y borraría cualquier campo ajeno de `registro-tiro:ajustes`.

const CLAVE = 'registro-tiro:preferencias';

export type Entrada = 'diana' | 'manual';
export interface Preferencias {
  /** Diana o teclado: se recuerda el último uso, para todos los perfiles. */
  entrada: Entrada;
  /** Mantener la pantalla encendida mientras haya una sesión en curso. */
  encendida: boolean;
}

const DEFECTO: Preferencias = { entrada: 'diana', encendida: true };

/** Lee las preferencias guardadas; cada campo inválido toma su valor por defecto. Nunca lanza. */
export function leerPreferencias(): Preferencias {
  let dato: unknown = null;
  try {
    dato = JSON.parse(localStorage.getItem(CLAVE) ?? 'null');
  } catch {
    /* ilegible o sin almacenamiento: defectos */
  }
  if (typeof dato !== 'object' || dato === null) return { ...DEFECTO };
  const { entrada, encendida } = dato as Record<string, unknown>;
  return {
    entrada: entrada === 'manual' ? 'manual' : 'diana',
    encendida: encendida !== false,
  };
}

/** Preferencias vivas de la app (Registro y App las leen; Ajustes y el botón de entrada las cambian). */
export const preferencias = $state(leerPreferencias());

/** Cambia una preferencia y la guarda. Sin almacenamiento, vale solo mientras la app esté abierta. */
export function cambiarPreferencia<K extends keyof Preferencias>(clave: K, valor: Preferencias[K]): void {
  preferencias[clave] = valor;
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ entrada: preferencias.entrada, encendida: preferencias.encendida }));
  } catch {
    /* sin almacenamiento */
  }
}
