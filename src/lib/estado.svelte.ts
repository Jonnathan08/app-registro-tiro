import * as almacen from './almacen';
import { medallas, subidas, textoGuardada } from './medallas';
import { fusionar, ordenarMarcas, validarMarca, type MarcaMira } from './mira';
import {
  nuevaSesion,
  rondaGuardable,
  suma,
  rondaLlena,
  todasGuardadas,
  validarConfig,
  type Configuracion,
  type Flecha,
  type Sesion,
} from './modelo';

export type Pantalla = 'sesion' | 'historial' | 'estadisticas' | 'ajustes';

/** Mensaje breve en pantalla, con una acción opcional (p. ej. «Deshacer»). */
export interface Aviso {
  texto: string;
  n: number;
  /** `etiqueta` es el nombre para el lector de pantalla si `texto` no basta. */
  accion?: { texto: string; etiqueta?: string; hacer: () => void };
  /** Milisegundos en pantalla, para un texto largo; por defecto, 3 s (5 s con acción). */
  duracion?: number;
}

const CLAVE_CONFIG = 'registro-tiro:ultima-config';

function leerConfig(): Configuracion {
  try {
    return validarConfig(JSON.parse(localStorage.getItem(CLAVE_CONFIG) ?? '{}'));
  } catch {
    return validarConfig({});
  }
}

class Estado {
  pantalla = $state<Pantalla>('sesion');
  activa = $state<Sesion | null>(null);
  historial = $state<Sesion[]>([]);
  detalle = $state<Sesion | null>(null); // sesión abierta desde el historial
  /** Libreta de marcas de mira, ordenada por distancia; independiente de las sesiones. */
  marcas = $state<MarcaMira[]>([]);
  aviso = $state<Aviso | null>(null);
  /** Pedido de llevar la vista a la sección Medallas de Estadísticas (desde el aviso); la pantalla lo consume. */
  verMedallas = $state(false);
  config = $state<Configuracion>(leerConfig());
  cargado = $state(false);
  /** Error al abrir el almacenamiento: la app no puede funcionar sin él. */
  error = $state<string | null>(null);

  async cargar() {
    this.error = null;
    try {
      const [todas, marcas] = await Promise.all([almacen.listar(), almacen.listarMarcas()]);
      this.marcas = ordenarMarcas(marcas);
      this.activa = todas.find((s) => !s.terminada) ?? null;
      this.historial = todas.filter((s) => s.terminada);
      this.cargado = true;
    } catch (e) {
      console.error(e);
      this.error =
        'No se pudo abrir el almacenamiento del navegador. Si estás en una ventana privada, abre la app en una normal; si no, revisa el espacio libre del teléfono.';
    }
  }

  avisar(texto: string, accion?: Aviso['accion'], duracion?: number) {
    this.aviso = { texto, n: (this.aviso?.n ?? 0) + 1, accion, duracion };
  }

  /** Guarda la sesión activa. Si falla, avisa y devuelve false (lo hecho sigue en pantalla). */
  private async persistir(): Promise<boolean> {
    if (!this.activa) return true;
    try {
      await almacen.guardar($state.snapshot(this.activa));
      return true;
    } catch (e) {
      console.error(e);
      this.avisar('No se pudo guardar. Revisa el espacio libre del teléfono.');
      return false;
    }
  }

  async empezar(c: Configuracion) {
    try {
      localStorage.setItem(CLAVE_CONFIG, JSON.stringify(c));
    } catch {
      /* opcional */
    }
    this.config = c;
    this.activa = nuevaSesion(c);
    await this.persistir();
    void almacen.pedirPersistencia();
  }

  async marcar(f: Flecha) {
    const s = this.activa;
    if (!s || rondaLlena(s) || todasGuardadas(s)) return;
    // Con una flecha nueva el «Deshacer» del aviso ya no vale: se retira
    if (this.aviso?.accion) this.aviso = null;
    s.enCurso.push(f);
    await this.persistir();
  }

  async deshacer() {
    const s = this.activa;
    if (!s?.enCurso.length) return;
    s.enCurso.pop();
    await this.persistir();
  }

  async guardarRonda() {
    const s = this.activa;
    if (!s || !rondaGuardable(s)) return;
    const n = s.registro.length + 1;
    const pts = suma(s.enCurso);
    s.registro.push({ flechas: s.enCurso });
    s.enCurso = [];
    if (await this.persistir())
      this.avisar(`Ronda ${n} guardada · ${pts} pts`, {
        texto: 'Deshacer',
        etiqueta: `Deshacer el guardado de la ronda ${n}`,
        hacer: () => this.reabrirRonda(n),
      });
  }

  /**
   * Devuelve la ronda n (recién guardada) a la ronda en curso para corregirla.
   * Solo si sigue siendo la última y no se ha marcado ninguna flecha desde entonces.
   */
  async reabrirRonda(n: number) {
    const s = this.activa;
    if (!s || s.registro.length !== n || s.enCurso.length) return;
    s.enCurso = s.registro.pop()!.flechas;
    await this.persistir();
  }

  /** Reemplaza las flechas de una ronda ya guardada (solo en la sesión en curso). */
  async editarRonda(indice: number, flechas: Flecha[]) {
    const s = this.activa;
    if (!s || !s.registro[indice] || flechas.length !== s.registro[indice].flechas.length) return;
    s.registro[indice] = { flechas };
    if (await this.persistir()) this.avisar(`Ronda ${indice + 1} actualizada · ${suma(flechas)} puntos`);
  }

  async notas() {
    await this.persistir();
  }

  async terminar() {
    const s = this.activa;
    if (!s) return;
    // Una ronda a medias se guarda tal cual al terminar
    if (s.enCurso.length) {
      s.registro.push({ flechas: s.enCurso });
      s.enCurso = [];
    }
    s.terminada = true;
    if (!(await this.persistir())) {
      s.terminada = false;
      return;
    }
    const plano = $state.snapshot(s);
    const antes = medallas(this.historial);
    this.historial = [plano, ...this.historial];
    const nuevas = subidas(antes, medallas(this.historial));
    this.activa = null;
    this.detalle = plano;
    this.pantalla = 'historial';
    // Un solo aviso: dos seguidos se pisan
    this.avisar(
      textoGuardada(nuevas),
      nuevas.length
        ? {
            texto: 'Ver',
            etiqueta: 'Ver medallas',
            hacer: () => {
              // Si ya empezó otra sesión, no se le cambia la pantalla
              if (this.activa) return;
              this.detalle = null;
              this.pantalla = 'estadisticas';
              this.verMedallas = true;
            },
          }
        : undefined,
      // Con nivel nuevo el texto ocupa hasta tres líneas: más tiempo para leerlo (WCAG 2.2.1)
      nuevas.length ? 8000 : undefined,
    );
  }

  /**
   * Añade al historial las sesiones importadas que no estén ya en el teléfono (por id).
   * Devuelve cuántas se añadieron y cuántas ya estaban. Si no se pueden guardar, lanza el error.
   */
  async importar(sesiones: Sesion[]): Promise<{ nuevas: number; repetidas: number }> {
    const ids = new Set([...this.historial.map((s) => s.id), this.activa?.id]);
    // Varios archivos pueden traer la misma sesión (p. ej. la exportación completa y la de una sesión)
    const unicas = [...new Map(sesiones.map((s) => [s.id, s])).values()];
    const nuevas = unicas.filter((s) => !ids.has(s.id));
    if (nuevas.length) {
      await almacen.guardarVarias(nuevas);
      this.historial = [...this.historial, ...nuevas].sort((a, b) => b.fecha.localeCompare(a.fecha));
    }
    return { nuevas: nuevas.length, repetidas: unicas.length - nuevas.length };
  }

  /**
   * Guarda una marca de mira (con distanciaAnterior, si se le cambió la distancia). Si falla, avisa y devuelve
   * false: quien edita conserva su copia y no se pierde nada.
   */
  async guardarMarca(m: MarcaMira, distanciaAnterior?: number): Promise<boolean> {
    const v = validarMarca(m);
    if (!v) return false;
    try {
      await almacen.guardarMarca(v, distanciaAnterior);
    } catch (e) {
      console.error(e);
      this.avisar('No se pudo guardar la marca. Revisa el espacio libre del teléfono.');
      return false;
    }
    const resto = this.marcas.filter((x) => x.distanciaM !== v.distanciaM && x.distanciaM !== distanciaAnterior);
    this.marcas = ordenarMarcas([...resto, v]);
    return true;
  }

  /** Borra la marca de una distancia; si falla, avisa y devuelve false. */
  async borrarMarca(distanciaM: number): Promise<boolean> {
    try {
      await almacen.borrarMarca(distanciaM);
    } catch (e) {
      console.error(e);
      this.avisar('No se pudo borrar la marca. Inténtalo de nuevo.');
      return false;
    }
    this.marcas = this.marcas.filter((m) => m.distanciaM !== distanciaM);
    return true;
  }

  /**
   * Une las marcas importadas con las del teléfono (por distancia gana la más reciente). Devuelve los
   * recuentos. Si no se pueden guardar, lanza el error.
   */
  async importarMarcas(ms: MarcaMira[]): Promise<{ nuevas: number; actualizadas: number; iguales: number }> {
    const { guardar, ...cuentas } = fusionar(this.marcas, ms);
    if (guardar.length) {
      await almacen.guardarMarcas(guardar);
      const d = new Set(guardar.map((m) => m.distanciaM));
      this.marcas = ordenarMarcas([...this.marcas.filter((m) => !d.has(m.distanciaM)), ...guardar]);
    }
    return cuentas;
  }

  /** Borra una sesión del almacenamiento; si falla, avisa y devuelve false. */
  private async borrar(id: string): Promise<boolean> {
    try {
      await almacen.borrar(id);
      return true;
    } catch (e) {
      console.error(e);
      this.avisar('No se pudo borrar la sesión. Inténtalo de nuevo.');
      return false;
    }
  }

  async descartar() {
    if (!this.activa || !(await this.borrar(this.activa.id))) return;
    this.activa = null;
    this.avisar('Sesión descartada');
  }

  async borrarDetalle() {
    const s = this.detalle;
    if (!s || !(await this.borrar(s.id))) return;
    this.historial = this.historial.filter((h) => h.id !== s.id);
    this.detalle = null;
    this.avisar('Sesión borrada');
  }
}

export const estado = new Estado();
