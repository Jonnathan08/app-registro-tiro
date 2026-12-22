// Importación del CSV que genera exportar.ts, para restaurar sesiones (p. ej. en un teléfono nuevo).
import { DIANAS } from './diana';
import { fechaMedia } from './formato';
import { COLUMNAS, COLUMNAS_MIRA } from './exportar';
import { unaPorDistancia, validarMarca, type MarcaMira } from './mira';
import { LIBRE_MAX_FLECHAS, LIMITES, PERFILES, VERSION_DATOS, type Flecha, type Perfil, type Sesion } from './modelo';

/** Error de formato de un archivo importado: su mensaje se puede enseñar tal cual. */
export class ErrorImportacion extends Error {
  name = 'ErrorImportacion';
}

/** Tamaño máximo de un CSV importado (decisión del usuario): se comprueba antes de leerlo. */
export const MAX_MB_CSV = 10;
const MAX_BYTES_CSV = MAX_MB_CSV * 1024 * 1024;
/** Tope de rondas de una sesión Libre importada (la app no les pone límite). */
const MAX_RONDAS_LIBRE = 1000;

/** Texto de un archivo elegido para importar; rechaza los demasiado grandes sin leerlos. */
export async function leerArchivo(a: Pick<Blob, 'size' | 'text'>): Promise<string> {
  if (a.size > MAX_BYTES_CSV) throw new ErrorImportacion(`El archivo supera el máximo de ${MAX_MB_CSV} MB.`);
  try {
    return await a.text();
  } catch (e) {
    // P. ej. un archivo de Drive que ya no está disponible: no es un fallo del almacenamiento
    console.error(e);
    throw new ErrorImportacion('No se pudo leer el archivo. Vuelve a elegirlo.');
  }
}

/** Separa un CSV (RFC 4180) en filas y celdas. Admite comillas, comas y saltos de línea dentro de una celda. */
export function leerCSV(texto: string): string[][] {
  const filas: string[][] = [];
  let fila: string[] = [];
  let celda = '';
  let comillas = false;
  const t = texto.replace(/^\uFEFF/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (comillas) {
      if (c === '"' && t[i + 1] === '"') {
        celda += '"';
        i++;
      } else if (c === '"') comillas = false;
      else celda += c;
    } else if (c === '"') comillas = true;
    else if (c === ',') {
      fila.push(celda);
      celda = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      fila.push(celda);
      celda = '';
      filas.push(fila);
      fila = [];
    } else celda += c;
  }
  if (celda || fila.length) {
    fila.push(celda);
    filas.push(fila);
  }
  return filas.filter((f) => f.some((c) => c !== ''));
}

type Columna = (typeof COLUMNAS)[number];

/** Valor citado en un mensaje de error, recortado para que el aviso no se desborde. */
const citar = (v: string) => (v.length > 20 ? `${v.slice(0, 20)}…` : v);

/**
 * Reconstruye las sesiones de un CSV exportado por la app. Lanza un ErrorImportacion con un mensaje legible si el
 * archivo no tiene el formato esperado: valores fuera de los límites de la app, X que no vale 10, rondas o flechas
 * repetidas, con huecos o fuera del formato de la sesión. Las fechas se guardan en ISO. Las sesiones quedan como
 * terminadas.
 */
export function deCSV(texto: string): Sesion[] {
  const [cabecera, ...filas] = leerCSV(texto);
  if (!cabecera) throw new ErrorImportacion('El archivo está vacío.');
  const faltan = COLUMNAS.filter((c) => !cabecera.includes(c));
  if (faltan.length === COLUMNAS.length) throw new ErrorImportacion('No es un CSV exportado por la app.');
  if (faltan.length) throw new ErrorImportacion(`Faltan las columnas ${faltan.join(', ')}.`);
  const idx = Object.fromEntries(COLUMNAS.map((c) => [c, cabecera.indexOf(c)])) as Record<Columna, number>;

  const sesiones = new Map<string, { s: Sesion; rondas: Map<number, Map<number, Flecha>> }>();
  filas.forEach((fila, i) => {
    const n = i + 2; // número de línea en el archivo (la 1 es la cabecera)
    const v = (c: Columna) => fila[idx[c]] ?? '';
    const num = (c: Columna, min: number, max: number, entero = false) => {
      const x = Number(v(c));
      if (v(c) === '' || !Number.isFinite(x) || x < min || x > max || (entero && !Number.isInteger(x)))
        throw new ErrorImportacion(`Línea ${n}: valor no válido en ${c} («${citar(v(c))}»).`);
      return x;
    };
    const entero = (c: Columna, min: number, max: number) => num(c, min, max, true);
    const opcional = (c: Columna) => (v(c) === '' ? null : num(c, -1e4, 1e4));
    const bit = (c: Columna) => {
      if (!['', '0', '1'].includes(v(c)))
        throw new ErrorImportacion(`Línea ${n}: valor no válido en ${c} («${citar(v(c))}»).`);
      return v(c) === '1';
    };

    const id = v('sesion_id');
    if (!id) throw new ErrorImportacion(`Línea ${n}: falta sesion_id.`);
    let g = sesiones.get(id);
    if (!g) {
      const perfil = v('perfil') as Perfil;
      if (!PERFILES.includes(perfil))
        throw new ErrorImportacion(`Línea ${n}: perfil desconocido («${citar(v('perfil'))}»).`);
      const dianaCm = num('diana_cm', 0, 1000);
      const diana = DIANAS.find((d) => d.cm === dianaCm);
      if (!diana) throw new ErrorImportacion(`Línea ${n}: diana desconocida («${citar(v('diana_cm'))}»).`);
      if (Number.isNaN(Date.parse(v('fecha'))))
        throw new ErrorImportacion(`Línea ${n}: fecha no válida («${citar(v('fecha'))}»).`);
      const libre = perfil === 'libre';
      g = {
        s: {
          version: VERSION_DATOS,
          id,
          fecha: new Date(v('fecha')).toISOString(),
          perfil,
          distanciaM: entero('distancia_m', LIMITES.distanciaM.min, LIMITES.distanciaM.max),
          dianaCm: diana.cm,
          // En Libre el CSV trae las rondas tiradas, pero en la app se guardan como 0 (sin formato)
          rondas: libre ? 0 : entero('rondas', LIMITES.rondas.min, LIMITES.rondas.max),
          flechasPorRonda: libre
            ? 0
            : entero('flechas_por_ronda', LIMITES.flechasPorRonda.min, LIMITES.flechasPorRonda.max),
          registro: [],
          enCurso: [],
          notasPersonales: v('notas_personales'),
          notasEntrenador: v('notas_entrenador'),
          terminada: true,
          actualizada: new Date().toISOString(),
        },
        rondas: new Map(),
      };
      sesiones.set(id, g);
    }

    const x = opcional('x_mm'),
      y = opcional('y_mm');
    const puntaje = entero('puntaje', 0, 10);
    const esX = bit('es_x');
    if (esX && puntaje !== 10)
      throw new ErrorImportacion(`Línea ${n}: una X tiene que valer 10 (puntaje «${citar(v('puntaje'))}»).`);
    const flecha: Flecha = { puntaje, x: esX, pos: x !== null && y !== null ? { x, y } : null };
    if (bit('corregida')) flecha.corregida = true;
    const libre = g.s.perfil === 'libre';
    const r = entero('ronda', 1, 1e4),
      j = entero('flecha', 1, 1e4);
    const maxRondas = libre ? MAX_RONDAS_LIBRE : g.s.rondas;
    const maxFlechas = libre ? LIBRE_MAX_FLECHAS : g.s.flechasPorRonda;
    if (r > maxRondas) throw new ErrorImportacion(`Línea ${n}: la sesión pasa de ${maxRondas} rondas.`);
    if (j > maxFlechas) throw new ErrorImportacion(`Línea ${n}: la ronda ${r} pasa de ${maxFlechas} flechas.`);
    if (!g.rondas.has(r)) g.rondas.set(r, new Map());
    const ronda = g.rondas.get(r)!;
    if (ronda.has(j)) throw new ErrorImportacion(`Línea ${n}: la flecha ${j} de la ronda ${r} está repetida.`);
    ronda.set(j, flecha);
  });

  // Numeración seguida desde 1: un hueco es un archivo cortado o editado (antes se compactaba en silencio)
  for (const { s, rondas } of sesiones.values()) {
    const dia = fechaMedia(s.fecha);
    const falta = (m: Map<number, unknown>) => [...Array(m.size).keys()].map((k) => k + 1).find((k) => !m.has(k));
    const r = falta(rondas);
    if (r) throw new ErrorImportacion(`Sesión del ${dia}: falta la ronda ${r}.`);
    for (const [k, fl] of rondas) {
      const j = falta(fl);
      if (j) throw new ErrorImportacion(`Sesión del ${dia}: falta la flecha ${j} de la ronda ${k}.`);
    }
  }

  // Rondas y flechas en orden por su número
  const ordenar = <T>(m: Map<number, T>) => [...m.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]);
  return [...sesiones.values()].map(({ s, rondas }) => ({
    ...s,
    registro: ordenar(rondas).map((fl) => ({ flechas: ordenar(fl) })),
  }));
}

/** Qué exportación es un CSV, por su cabecera: las dos tienen distancia_m, solo la de sesiones sesion_id. */
export function tipoCSV(texto: string): 'sesiones' | 'marcas' {
  const [cabecera] = leerCSV(texto);
  if (!cabecera) throw new ErrorImportacion('El archivo está vacío.');
  if (cabecera.includes('sesion_id')) return 'sesiones';
  if (COLUMNAS_MIRA.every((c) => cabecera.includes(c))) return 'marcas';
  throw new ErrorImportacion('No es un CSV exportado por la app.');
}

/**
 * Marcas de mira de un CSV exportado por la app. Lanza un Error con la línea si una fila no es válida.
 * Si una distancia se repite, gana la de fecha más reciente.
 */
export function deCSVMira(texto: string): MarcaMira[] {
  const [cabecera, ...filas] = leerCSV(texto);
  if (!cabecera) throw new ErrorImportacion('El archivo está vacío.');
  const faltan = COLUMNAS_MIRA.filter((c) => !cabecera.includes(c));
  if (faltan.length) throw new ErrorImportacion(`Faltan las columnas ${faltan.join(', ')}.`);
  const i = (c: string) => cabecera.indexOf(c);
  const marcas: MarcaMira[] = [];
  filas.forEach((fila, k) => {
    const n = k + 2;
    const num = (c: string) => ((fila[i(c)] ?? '').trim() === '' ? NaN : Number(fila[i(c)]));
    const m = validarMarca({
      distanciaM: num('distancia_m'),
      elevacion: num('elevacion'),
      nota: fila[i('nota')] ?? '',
      actualizada: fila[i('actualizada')] ?? '',
    });
    if (!m)
      throw new ErrorImportacion(
        `Línea ${n}: marca no válida (distancia «${citar(fila[i('distancia_m')] ?? '')}», elevación «${citar(fila[i('elevacion')] ?? '')}»).`,
      );
    marcas.push(m);
  });
  return unaPorDistancia(marcas);
}

/** Sesiones o marcas de un CSV exportado por la app, según su cabecera. */
export function deArchivo(texto: string): { sesiones: Sesion[]; marcas: MarcaMira[] } {
  return tipoCSV(texto) === 'marcas'
    ? { sesiones: [], marcas: deCSVMira(texto) }
    : { sesiones: deCSV(texto), marcas: [] };
}
