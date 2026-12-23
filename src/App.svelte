<script lang="ts">
  import Aviso from './componentes/Aviso.svelte';
  import Entrada from './componentes/Entrada.svelte';
  import FranjaGuardado from './componentes/FranjaGuardado.svelte';
  import Icono, { type NombreIcono } from './componentes/Icono.svelte';
  import { capa } from './lib/atras';
  import { estado, type Pantalla } from './lib/estado.svelte';
  import { mantenerEncendida } from './lib/encendida';
  import { preferencias } from './lib/preferencias.svelte';
  import { transicion } from './lib/transicion';
  import Ajustes from './pantallas/Ajustes.svelte';
  import Configurar from './pantallas/Configurar.svelte';
  import Detalle from './pantallas/Detalle.svelte';
  import Estadisticas from './pantallas/Estadisticas.svelte';
  import Historial from './pantallas/Historial.svelte';
  import Registro from './pantallas/Registro.svelte';

  // iconoActivo: variante rellena del destino activo; en Material Symbols solo la diana cambia de verdad con FILL 1
  const DESTINOS: { p: Pantalla; texto: string; icono: NombreIcono; iconoActivo: NombreIcono }[] = [
    { p: 'sesion', texto: 'Sesión', icono: 'diana', iconoActivo: 'diana-relleno' },
    { p: 'historial', texto: 'Historial', icono: 'historial', iconoActivo: 'historial' },
    { p: 'estadisticas', texto: 'Estadísticas', icono: 'estadisticas', iconoActivo: 'estadisticas' },
    { p: 'ajustes', texto: 'Ajustes', icono: 'ajustes', iconoActivo: 'ajustes' },
  ];

  /** Cambia de destino con un fundido de main (o directo; ver transicion). Tocar el destino actual solo sube. */
  // Destino pedido mientras el fundido aún no aplica el cambio (un cuadro): un segundo toque se compara con él
  let pedido: Pantalla | null = null;
  function ir(p: Pantalla): Promise<void> {
    const actual = pedido ?? estado.pantalla;
    const cerrarDetalle = p === 'historial' && actual === 'historial' && estado.detalle;
    if (p === actual && !cerrarDetalle) {
      scrollTo(0, 0);
      return Promise.resolve();
    }
    pedido = p;
    return transicion(() => {
      pedido = null;
      if (cerrarDetalle) estado.detalle = null;
      estado.pantalla = p;
      scrollTo(0, 0);
    });
  }

  /** Atrás desde otra pestaña: a Sesión, arriba, con el foco en su destino (la pantalla que se cierra se lo lleva). */
  function volverASesion() {
    void ir('sesion').then(() =>
      document.querySelector<HTMLElement>('nav .destino[aria-current="page"]')?.focus({ preventScroll: true }),
    );
  }

  // Pantalla encendida mientras haya una sesión en curso, en cualquier destino (decisión del usuario), si el ajuste
  // lo pide. Depende de booleanos: así no se vuelve a pedir con cada flecha.
  const haySesion = $derived(!!estado.activa);
  $effect(() => {
    if (haySesion && preferencias.encendida) return mantenerEncendida();
  });

  // Atrás desde Historial, Estadísticas o Ajustes vuelve a Sesión; desde Sesión sale de la app. Es la capa del
  // fondo, para que menús, diálogos y Detalle se cierren antes. Depende de un booleano y no de la pantalla:
  // así no se vuelve a registrar (y a subir en la pila) al cambiar entre pestañas.
  const fueraDeSesion = $derived(estado.pantalla !== 'sesion');
  $effect(() => {
    if (fueraDeSesion) return capa(volverASesion, { fondo: true });
  });
</script>

<main>
  {#if estado.error}
    <div class="error" role="alert">
      <p class="t-title-m">No se pudieron abrir tus sesiones</p>
      <p class="t-body-s">{estado.error}</p>
      <button type="button" class="btn lleno estado" onclick={() => estado.cargar()}>Reintentar</button>
    </div>
  {:else if !estado.cargado}
    <p class="cargando t-body-s">Cargando…</p>
  {:else if estado.pantalla === 'sesion'}
    {#if estado.activa}
      <Registro sesion={estado.activa} />
    {:else}
      <Configurar />
    {/if}
  {:else if estado.pantalla === 'historial'}
    {#if estado.detalle}
      <Detalle sesion={estado.detalle} />
    {:else}
      <Historial />
    {/if}
  {:else if estado.pantalla === 'estadisticas'}
    <Estadisticas />
  {:else}
    <Ajustes />
  {/if}
</main>

<FranjaGuardado />
<Aviso />
<Entrada />

<nav aria-label="Navegación principal">
  {#each DESTINOS as d (d.p)}
    <button
      type="button"
      class="destino estado"
      aria-current={estado.pantalla === d.p ? 'page' : undefined}
      onclick={() => void ir(d.p)}
    >
      <span class="recuadro"><Icono nombre={estado.pantalla === d.p ? d.iconoActivo : d.icono} /></span>
      <span class="etiqueta">{d.texto}</span>
    </button>
  {/each}
</nav>

<style>
  main {
    max-width: 600px;
    margin: 0 auto;
    padding-bottom: calc(var(--alto-nav) + var(--alto-franja) + 20px + env(safe-area-inset-bottom, 0px));
  }
  .cargando {
    text-align: center;
    padding: 48px 16px;
  }
  .error {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    text-align: center;
    padding: 48px 24px;
  }
  .error p {
    margin: 0;
    max-width: 40ch;
  }
  nav {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 10;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    height: calc(var(--alto-nav) + env(safe-area-inset-bottom, 0px));
    padding-bottom: env(safe-area-inset-bottom, 0px);
    background: var(--md-sys-color-surface-container);
  }
  .destino {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    background: none;
    border: 0;
    cursor: pointer;
    color: var(--md-sys-color-on-surface-variant);
  }
  /* El fondo del destino activo va en ::before para que crezca a lo ancho sin escalar el ícono */
  .recuadro {
    position: relative;
    width: 56px;
    height: 32px;
    border-radius: var(--shape-s);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .recuadro::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--md-sys-color-primary);
    transform: scaleX(0);
  }
  .recuadro :global(svg) {
    position: relative;
  }
  /* 13 px y 0,8 de interletra: «Estadísticas» cabe en un cuarto de 360 px */
  .etiqueta {
    font-family: var(--font-marcador);
    font-size: 13px;
    line-height: 16px;
    font-weight: 700;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .destino[aria-current='page'] {
    color: var(--md-sys-color-primary);
  }
  .destino[aria-current='page'] .recuadro {
    color: var(--md-sys-color-on-primary);
  }
  /* Solo se anima el que se activa: el que se deja desaparece al instante (encogiéndose bajo el ícono, destellaba) */
  .destino[aria-current='page'] .recuadro::before {
    transform: scaleX(1);
    transition: transform 200ms cubic-bezier(0.2, 0, 0, 1);
  }
  @media (prefers-reduced-motion: reduce) {
    .destino[aria-current='page'] .recuadro::before {
      transition: none;
    }
  }
</style>
