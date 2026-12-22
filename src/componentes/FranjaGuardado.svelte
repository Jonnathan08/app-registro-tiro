<script lang="ts">
  import { estado } from '../lib/estado.svelte';

  // Franja persistente mientras la sesión activa tenga cambios sin guardar (sustituye al aviso de 3 s):
  // no se cierra a mano, desaparece con el siguiente guardado correcto.
  let reintentando = $state(false);

  const titulo = $derived(estado.fallosGuardado > 1 ? 'Sigue sin guardarse' : 'No se pudo guardar');
  const detalle = $derived(estado.fallosGuardado > 1 ? 'Libera espacio y reintenta.' : 'No cierres la app.');

  async function reintentar() {
    if (reintentando) return;
    reintentando = true;
    try {
      await estado.reintentarGuardado();
    } finally {
      reintentando = false;
    }
  }
</script>

<!-- Región siempre en el DOM y vacía sin error, para que TalkBack la anuncie al llenarse (y al cambiar el texto).
     El botón queda fuera, como en Aviso. -->
<p class="oculto" role="alert">{estado.errorGuardado ? `${titulo}. ${detalle}` : ''}</p>

{#if estado.errorGuardado}
  <div class="franja-guardado">
    <div class="dentro">
      <p class="txt" aria-hidden="true">
        <span class="titulo">{titulo}</span>
        <span class="t-body-s">{detalle}</span>
      </p>
      <button type="button" class="btn estado" aria-disabled={reintentando ? 'true' : undefined} onclick={reintentar}
        >Reintentar</button
      >
    </div>
  </div>
{/if}

<style>
  /* La región va tras main, sin ancestro posicionado: anclada arriba y sin margen, para que no alargue la página */
  p.oculto {
    top: 0;
    margin: 0;
  }
  .franja-guardado {
    position: fixed;
    left: 0;
    right: 0;
    bottom: calc(var(--alto-nav) + env(safe-area-inset-bottom, 0px));
    z-index: 9;
    min-height: var(--alto-franja-error);
    box-sizing: border-box;
    padding: 8px 16px;
    display: flex;
    align-items: center;
    background: var(--md-sys-color-error-container);
    color: var(--md-sys-color-on-error-container);
    border-top: 1px solid var(--md-sys-color-error);
  }
  /* Encima de la barra Deshacer / Guardar ronda, que no se mueve del sitio del pulgar */
  :global(body:has(.acciones-fijas)) .franja-guardado {
    bottom: calc(var(--alto-nav) + var(--alto-acciones) + env(safe-area-inset-bottom, 0px));
  }
  .dentro {
    width: 100%;
    max-width: 568px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 12px;
  }
  .txt {
    margin: 0;
    display: flex;
    flex-direction: column;
  }
  .titulo {
    font-size: 16px;
    line-height: 22px;
    font-weight: 600;
  }
  .t-body-s {
    color: inherit;
  }
  /* Foco visible sobre el rojo: primary no llega a 3:1 en error-container */
  .franja-guardado :focus-visible {
    outline-color: var(--md-sys-color-on-error-container);
  }
  /* Invertido: con .peligro (error sobre error-container) el botón no se separaba de la franja (< 3:1) */
  .btn {
    min-height: 48px;
    background: var(--md-sys-color-on-error-container);
    color: var(--md-sys-color-error-container);
  }
</style>
