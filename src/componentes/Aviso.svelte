<script lang="ts">
  import { estado } from '../lib/estado.svelte';

  let visible = $state(false);
  // Texto mostrado: se vacía al terminar de ocultarse, para que el lector no encuentre un aviso viejo
  let texto = $state('');
  let temporizador: ReturnType<typeof setTimeout> | undefined;
  let pausado = false; // con el foco o el dedo encima no se va (WCAG 2.2.1)

  // Con acción dura más, para que dé tiempo a tocarla
  const duracion = () => estado.aviso?.duracion ?? (estado.aviso?.accion ? 5000 : 3000);
  function programar() {
    clearTimeout(temporizador);
    if (!pausado) temporizador = setTimeout(ocultar, duracion());
  }
  function ocultar() {
    visible = false;
    setTimeout(() => !visible && (texto = ''), 250); // tras la transición de 0,2 s
  }

  $effect(() => {
    if (!estado.aviso) {
      ocultar();
      return;
    }
    void estado.aviso.n;
    texto = estado.aviso.texto;
    visible = true;
    // Si el botón tenía el foco y desapareció sin blur, la pausa no debe heredarse
    pausado = false;
    programar();
  });

  function pausar() {
    pausado = true;
    clearTimeout(temporizador);
  }
  function seguir() {
    pausado = false;
    programar();
  }

  function actuar() {
    const accion = estado.aviso?.accion;
    ocultar();
    pausado = false;
    clearTimeout(temporizador);
    accion?.hacer();
  }
</script>

<div class={['snack', { visible }]}>
  <span class="mensaje" role="status" aria-live="polite">{texto}</span>
  <!-- Fuera de la región viva para que no se lea con el texto; solo existe mientras el aviso se ve -->
  {#if visible && estado.aviso?.accion}
    <button
      type="button"
      class="btn texto estado"
      aria-label={estado.aviso.accion.etiqueta}
      onclick={actuar}
      onfocus={pausar}
      onblur={seguir}
      onpointerenter={pausar}
      onpointerleave={seguir}>{estado.aviso.accion.texto}</button
    >
  {/if}
</div>

<style>
  .snack {
    position: fixed;
    left: 16px;
    right: 16px;
    z-index: 20;
    bottom: calc(var(--alto-nav) + var(--alto-franja) + 16px + env(safe-area-inset-bottom, 0px));
    max-width: 560px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 48px;
    background: var(--md-sys-color-inverse-surface);
    color: var(--md-sys-color-inverse-on-surface);
    border-radius: var(--shape-s);
    padding: 4px 8px 4px 16px;
    font-size: 14px;
    line-height: 20px;
    box-shadow: 0 3px 6px rgb(0 0 0 / 0.3);
    opacity: 0;
    transform: translateY(8px);
    /* Los toques pasan a través (p. ej. a la diana); solo el botón los recibe */
    pointer-events: none;
    transition:
      opacity 0.2s,
      transform 0.2s;
  }
  /* Con la barra de Deshacer / Guardar ronda en pantalla, el aviso queda encima de ella */
  :global(body:has(.acciones-fijas)) .snack {
    bottom: calc(var(--alto-nav) + var(--alto-franja) + var(--alto-acciones) + 16px + env(safe-area-inset-bottom, 0px));
  }
  .mensaje {
    flex: 1;
    padding: 10px 0;
  }
  .visible {
    opacity: 1;
    transform: none;
  }
  .snack .btn {
    min-height: 48px;
    pointer-events: auto;
    font-size: 16px;
    color: var(--md-sys-color-inverse-primary);
  }
  @media (prefers-reduced-motion: reduce) {
    .snack {
      transition: none;
    }
  }
</style>
