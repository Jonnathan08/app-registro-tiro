<script lang="ts">
  import { capa } from '../lib/atras';

  let {
    abierto = $bindable(false),
    titulo,
    texto,
    confirmar,
    peligro = false,
    alConfirmar,
    devolverFoco,
  }: {
    abierto: boolean;
    titulo: string;
    texto: string;
    confirmar: string;
    peligro?: boolean;
    alConfirmar: () => void;
    /** Dónde poner el foco al cerrar si el elemento que abrió el diálogo ya no existe (p. ej. un ítem de menú). */
    devolverFoco?: () => void;
  } = $props();

  const id = $props.id();
  let dlg: HTMLDialogElement;
  $effect(() => {
    if (abierto && !dlg.open) dlg.showModal();
    if (!abierto && dlg.open) dlg.close();
  });
  // El botón atrás de Android lo cierra
  $effect(() => {
    if (abierto) return capa(() => (abierto = false));
  });
</script>

<dialog
  bind:this={dlg}
  onclose={() => {
    abierto = false;
    if (document.activeElement === document.body) devolverFoco?.();
  }}
  aria-labelledby="{id}-titulo"
>
  <h2 id="{id}-titulo" class="t-titulo-tablero">{titulo}</h2>
  <p>{texto}</p>
  <div class="acciones">
    <button type="button" class="btn texto estado" onclick={() => (abierto = false)}>Cancelar</button>
    <button
      type="button"
      class={['btn', 'lleno', 'estado', { peligro }]}
      onclick={() => {
        abierto = false;
        alConfirmar();
      }}>{confirmar}</button
    >
  </div>
</dialog>

<style>
  dialog {
    border: 0;
    border-radius: var(--shape-s);
    padding: 24px;
    width: min(312px, calc(100% - 48px));
    background: var(--md-sys-color-surface-container-high);
    color: var(--md-sys-color-on-surface);
  }
  dialog::backdrop {
    background: rgb(0 0 0 / 0.32);
  }
  h2 {
    margin: 0 0 16px;
  }
  p {
    margin: 0 0 24px;
    font-size: 14px;
    line-height: 20px;
    color: var(--md-sys-color-on-surface-variant);
  }
  .acciones {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
</style>
