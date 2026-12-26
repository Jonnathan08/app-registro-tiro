<script lang="ts">
  import { tick, untrack } from 'svelte';
  import { capa } from '../lib/atras';
  import { MIN_FLECHAS_SESION } from '../lib/estadisticas';
  import { entero } from '../lib/formato';
  import { NIVELES, nombreNivel, type EstadoMedalla, type IdMedalla } from '../lib/medallas';
  import Icono from './Icono.svelte';
  import Medalla from './Medalla.svelte';

  // Sección «Medallas» de Estadísticas: una fila-botón por medalla y, al tocarla, una hoja con su escalera de niveles.
  let { lista }: { lista: EstadoMedalla[] } = $props();

  const MAX = NIVELES.length;
  // Con espacios en los bordes del <span>: escritos como texto, Svelte los quita
  const MAXIMO = ' · nivel máximo',
    BARRA = ' / ',
    DE = ' de ',
    COMA = ',';
  let abierta = $state<IdMedalla | null>(null);
  const elegida = $derived(lista.find((e) => e.medalla.id === abierta) ?? null);

  const esDistancia = (e: EstadoMedalla) => e.medalla.unidad === 'm';
  const unidad = (e: EstadoMedalla) => ` ${e.medalla.unidad}`;
  // Termina en punto: pausa antes de las cifras para el lector
  const nivelLeido = (e: EstadoMedalla) =>
    e.nivel === 0 ? ', ningún nivel todavía.' : e.nivel === MAX ? ', nivel máximo.' : `, nivel ${e.nivel} de ${MAX}.`;

  let dlg = $state<HTMLDialogElement>();
  let titulo = $state<HTMLElement>();
  let origen: HTMLElement | null = null;

  function abrir(e: EstadoMedalla, boton: HTMLElement) {
    origen = boton;
    abierta = e.medalla.id;
  }
  $effect(() => {
    if (!abierta || !dlg) return;
    dlg.showModal();
    // showModal enfoca «Cerrar», al pie: se empieza por el título, con la hoja arriba
    untrack(() => titulo?.focus());
    // El botón atrás de Android la cierra
    return capa(() => dlg?.close());
  });
  async function alCerrar() {
    abierta = null;
    await tick();
    origen?.focus();
  }
  /** Un toque fuera de la hoja (en el fondo) la cierra. */
  function tocarFondo(ev: MouseEvent) {
    if (!dlg || ev.target !== dlg) return;
    const r = dlg.getBoundingClientRect();
    if (ev.clientY < r.top || ev.clientY > r.bottom || ev.clientX < r.left || ev.clientX > r.right) dlg.close();
  }
</script>

<!-- Cifra con espacio fino para la vista y sin él para el lector (que podría partirla en dos números) -->
{#snippet cifra(v: number, e: EstadoMedalla)}<span aria-hidden="true">{entero(v)}</span><span class="oculto">{v}</span
  >{unidad(e)}{/snippet}

<ul class="medallas" aria-labelledby="t-medallas">
  {#each lista as e (e.medalla.id)}
    <li>
      <button type="button" class="fila estado" aria-haspopup="dialog" onclick={(ev) => abrir(e, ev.currentTarget)}>
        <span class="arte" aria-hidden="true">
          <Medalla id={e.medalla.id} nivel={e.nivel} />
          <span class="puntos">
            {#each { length: MAX }, i (i)}<i class={{ lleno: i < e.nivel }}></i>{/each}
          </span>
        </span>
        <span class="texto">
          <span class="t-title-m nombre">{e.medalla.nombre}<span class="oculto">{COMA}</span></span>
          <span class="t-rotulo nivel"
            >{nombreNivel(e.nivel)}{#if e.nivel === MAX}<span aria-hidden="true">{MAXIMO}</span>{/if}<span
              class="oculto">{nivelLeido(e)}</span
            ></span
          >
          {#if !esDistancia(e)}
            <span class={['pista', { max: e.siguiente === null }]} aria-hidden="true"
              >{#if e.fraccion > 0}<span class="relleno" style:width="max(6px, {e.fraccion * 100}%)"></span>{/if}</span
            >
          {/if}
          <span class="t-body-s num progreso">
            {#if esDistancia(e)}
              {#if !e.valor}
                Ninguna sesión de {MIN_FLECHAS_SESION} flechas o más todavía
              {:else if e.siguiente === null}
                Tu mayor: {e.valor} m
              {:else}
                Tu mayor: {e.valor} m · para {nombreNivel(e.nivel + 1)}: {e.siguiente} m
              {/if}
            {:else if e.siguiente === null}
              {@render cifra(e.valor, e)}
            {:else}
              <span aria-hidden="true">{entero(e.valor)}</span><span class="oculto">{e.valor}</span><span
                aria-hidden="true">{BARRA}</span
              ><span class="oculto">{DE}</span>{@render cifra(e.siguiente, e)} para {nombreNivel(e.nivel + 1)}
            {/if}
          </span>
        </span>
        <Icono nombre="flecha" clase="ic chevron" />
      </button>
    </li>
  {/each}
</ul>

{#if elegida}
  {const e = $derived(elegida)}
  <dialog bind:this={dlg} class="hoja-inferior" aria-labelledby="t-medalla" onclose={alCerrar} onclick={tocarFondo}>
    <div class="cabeza">
      <span aria-hidden="true"><Medalla id={e.medalla.id} nivel={e.nivel} tam={96} /></span>
      <h2 id="t-medalla" class="t-titulo-tablero" tabindex="-1" bind:this={titulo}>{e.medalla.nombre}</h2>
      <p class="t-rotulo nivel">
        {nombreNivel(e.nivel)}{#if e.nivel}<span aria-hidden="true"
            >{e.nivel === MAX ? MAXIMO : ` · nivel ${e.nivel} de ${MAX}`}</span
          >{/if}<span class="oculto">{nivelLeido(e)}</span>
      </p>
      <p class="t-body-s">{e.medalla.criterio}</p>
    </div>
    <ol class="escalera">
      {#each e.medalla.umbrales as u, i (i)}
        <li class={{ actual: i === e.nivel - 1 }}>
          <span aria-hidden="true"><Medalla id={e.medalla.id} nivel={i + 1} tam={32} /></span>
          <span class="paso">
            <span class="t-title-m">{nombreNivel(i + 1)}</span>
            <span class="t-body-s num">
              {#if esDistancia(e)}{u} m{:else}{@render cifra(u, e)}{/if}
            </span>
          </span>
          <span class="t-body-s num">
            {#if i < e.nivel}
              Conseguido
            {:else if i === e.nivel}
              {#if esDistancia(e)}Te falta tirar a {u} m{:else}Te faltan {@render cifra(u - e.valor, e)}{/if}
            {/if}
          </span>
        </li>
      {/each}
    </ol>
    <button type="button" class="btn contorno estado" onclick={() => dlg?.close()}>Cerrar</button>
  </dialog>
{/if}

<style>
  .medallas {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .medallas li + li {
    border-top: 1px solid var(--md-sys-color-surface-container-highest);
  }
  .fila {
    position: relative;
    width: 100%;
    min-height: 88px;
    display: grid;
    grid-template-columns: 56px 1fr 24px;
    gap: 16px;
    align-items: center;
    padding: 12px 0;
    border: 0;
    background: none;
    color: var(--md-sys-color-on-surface);
    text-align: left;
    font: inherit;
    cursor: pointer;
  }
  .arte {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }
  .arte :global(svg) {
    display: block;
  }
  .puntos {
    display: flex;
    gap: 3px;
  }
  .puntos i {
    width: 6px;
    height: 6px;
    box-sizing: border-box;
    border-radius: 50%;
    border: 1.5px solid var(--md-sys-color-on-surface-variant);
  }
  .puntos i.lleno {
    background: var(--md-sys-color-on-surface);
    border-color: var(--md-sys-color-on-surface);
  }
  .texto {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .nivel {
    color: var(--md-sys-color-on-surface-variant);
  }
  .pista {
    height: 8px;
    margin: 4px 0 2px;
    box-sizing: border-box;
    border-radius: var(--shape-full);
    border: 1px solid var(--md-sys-color-outline);
    background: var(--md-sys-color-surface-container-highest);
    overflow: hidden;
  }
  .relleno {
    display: block;
    height: 100%;
    background: var(--md-sys-color-primary);
  }
  .pista.max {
    border-color: var(--md-sys-color-on-surface);
  }
  .pista.max .relleno {
    background: var(--diana-oro);
  }
  .fila :global(.chevron) {
    fill: var(--md-sys-color-on-surface-variant);
  }

  .cabeza {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    text-align: center;
  }
  .cabeza h2,
  .cabeza p {
    margin: 0;
  }
  .cabeza h2 {
    margin-top: 4px;
  }
  .cabeza h2:focus {
    outline: none;
  }
  .escalera {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .escalera li {
    min-height: 48px;
    display: grid;
    grid-template-columns: 32px 1fr auto;
    gap: 12px;
    align-items: center;
    padding: 4px 12px;
    border-radius: var(--shape-s);
    background: var(--md-sys-color-surface-container-lowest);
  }
  .escalera li.actual {
    box-shadow: inset 4px 0 0 var(--md-sys-color-primary);
  }
  .escalera :global(svg) {
    display: block;
  }
  .paso {
    display: flex;
    flex-direction: column;
  }
  .paso .t-title-m {
    line-height: 20px;
  }
</style>
