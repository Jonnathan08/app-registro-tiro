<script lang="ts">
  import type { Snippet } from 'svelte';

  // Estado vacío: una diana dibujada (decorativa), un título opcional, el texto y, si hace falta, una acción debajo
  let { titulo, texto, children }: { titulo?: string; texto: string; children?: Snippet } = $props();
</script>

<div class="vacio">
  <svg viewBox="0 0 96 96" width="96" height="96" aria-hidden="true">
    {#each [46, 36, 26, 16] as r (r)}
      <circle cx="48" cy="48" {r} class="aro" />
    {/each}
    <circle cx="48" cy="48" r="7" class="centro" />
  </svg>
  {#if titulo}
    <h2 class="t-title-m">{titulo}</h2>
  {/if}
  <p class="t-body-s">{texto}</p>
  {@render children?.()}
</div>

<style>
  .vacio {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 32px 16px;
    text-align: center;
    color: var(--md-sys-color-on-surface-variant);
  }
  h2,
  p {
    margin: 0;
    max-width: 32ch;
  }
  h2 {
    color: var(--md-sys-color-on-surface);
  }
  .aro {
    fill: none;
    stroke: var(--md-sys-color-outline);
    stroke-width: 2;
  }
  .centro {
    fill: var(--md-sys-color-primary);
    stroke: var(--md-sys-color-on-surface);
    stroke-width: 1.5;
  }
</style>
