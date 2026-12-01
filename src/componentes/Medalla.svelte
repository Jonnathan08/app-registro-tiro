<script lang="ts">
  import type { IdMedalla } from '../lib/medallas';

  // Arte de las medallas (propuesta E, ilustración plana): el aro es el material del nivel y la cara crema lleva
  // el pictograma de la medalla, igual en todos los niveles. Colores fijos como los de la diana: no dependen del
  // tema. Los niveles se distinguen sin color por la textura del aro. Decorativo: el texto va al lado.
  let { id, nivel, tam = 56 }: { id: IdMedalla; nivel: number; tam?: number } = $props();
</script>

<svg width={tam} height={tam} viewBox="0 0 56 56" aria-hidden="true">
  {#if nivel === 0}
    <!-- Sin nivel: aro punteado, pictograma atenuado -->
    <circle cx="28" cy="28" r="26" fill="#cdd4d8" stroke="#8a959b" stroke-width="1.8" stroke-dasharray="3.4 3.2" />
    <circle cx="28" cy="28" r="19" fill="#e4e9ec" />
  {:else if nivel === 1}
    <!-- Plástico: liso con brillo -->
    <circle cx="28" cy="28" r="26" fill="#2fb8a9" />
    <path d="M50.16 31.91A22.5 22.5 0 0 1 20.30 49.14" fill="none" stroke="#0b4f49" stroke-width="6.2" opacity="0.22" />
    <path
      d="M5.89 21.66A23 23 0 0 1 24.80 5.22"
      fill="none"
      stroke="#ffffff"
      stroke-width="2.2"
      stroke-linecap="round"
      opacity="0.7"
    />
    <circle cx="28" cy="28" r="19" fill="#fbf6ea" />
  {:else if nivel === 2}
    <!-- Madera: duelas -->
    <circle cx="28" cy="28" r="26" fill="#e9c892" />
    <path d="M50.16 31.91A22.5 22.5 0 0 1 20.30 49.14" fill="none" stroke="#68401f" stroke-width="6.2" opacity="0.22" />
    <path d="M48.48 33.49L51.76 34.37" stroke="#a5733a" stroke-width="1.8" stroke-linecap="round" />
    <path d="M42.99 42.99L45.39 45.39" stroke="#a5733a" stroke-width="1.8" stroke-linecap="round" />
    <path d="M33.49 48.48L34.37 51.76" stroke="#a5733a" stroke-width="1.8" stroke-linecap="round" />
    <path d="M22.51 48.48L21.63 51.76" stroke="#a5733a" stroke-width="1.8" stroke-linecap="round" />
    <path d="M13.01 42.99L10.61 45.39" stroke="#a5733a" stroke-width="1.8" stroke-linecap="round" />
    <path d="M7.52 33.49L4.24 34.37" stroke="#a5733a" stroke-width="1.8" stroke-linecap="round" />
    <path d="M7.52 22.51L4.24 21.63" stroke="#a5733a" stroke-width="1.8" stroke-linecap="round" />
    <path d="M13.01 13.01L10.61 10.61" stroke="#a5733a" stroke-width="1.8" stroke-linecap="round" />
    <path d="M22.51 7.52L21.63 4.24" stroke="#a5733a" stroke-width="1.8" stroke-linecap="round" />
    <path d="M33.49 7.52L34.37 4.24" stroke="#a5733a" stroke-width="1.8" stroke-linecap="round" />
    <path d="M42.99 13.01L45.39 10.61" stroke="#a5733a" stroke-width="1.8" stroke-linecap="round" />
    <path d="M48.48 22.51L51.76 21.63" stroke="#a5733a" stroke-width="1.8" stroke-linecap="round" />
    <circle cx="28" cy="28" r="19" fill="#fbf6ea" />
  {:else if nivel === 3}
    <!-- Bronce: remaches -->
    <circle cx="28" cy="28" r="26" fill="#bb6a2f" />
    <path d="M50.16 31.91A22.5 22.5 0 0 1 20.30 49.14" fill="none" stroke="#47210b" stroke-width="6.2" opacity="0.22" />
    <circle cx="50.6" cy="28.0" r="1.7" fill="#f0b080" />
    <circle cx="47.57" cy="39.3" r="1.7" fill="#f0b080" />
    <circle cx="39.3" cy="47.57" r="1.7" fill="#f0b080" />
    <circle cx="28.0" cy="50.6" r="1.7" fill="#f0b080" />
    <circle cx="16.7" cy="47.57" r="1.7" fill="#f0b080" />
    <circle cx="8.43" cy="39.3" r="1.7" fill="#f0b080" />
    <circle cx="5.4" cy="28.0" r="1.7" fill="#f0b080" />
    <circle cx="8.43" cy="16.7" r="1.7" fill="#f0b080" />
    <circle cx="16.7" cy="8.43" r="1.7" fill="#f0b080" />
    <circle cx="28.0" cy="5.4" r="1.7" fill="#f0b080" />
    <circle cx="39.3" cy="8.43" r="1.7" fill="#f0b080" />
    <circle cx="47.57" cy="16.7" r="1.7" fill="#f0b080" />
    <circle cx="28" cy="28" r="19" fill="#fbf6ea" />
  {:else if nivel === 4}
    <!-- Plata: festoneado -->
    <path
      d="M28.00 4.00A5.15 5.15 0 0 1 37.18 5.83A5.15 5.15 0 0 1 44.97 11.03A5.15 5.15 0 0 1 50.17 18.82A5.15 5.15 0 0 1 52.00 28.00A5.15 5.15 0 0 1 50.17 37.18A5.15 5.15 0 0 1 44.97 44.97A5.15 5.15 0 0 1 37.18 50.17A5.15 5.15 0 0 1 28.00 52.00A5.15 5.15 0 0 1 18.82 50.17A5.15 5.15 0 0 1 11.03 44.97A5.15 5.15 0 0 1 5.83 37.18A5.15 5.15 0 0 1 4.00 28.00A5.15 5.15 0 0 1 5.83 18.82A5.15 5.15 0 0 1 11.03 11.03A5.15 5.15 0 0 1 18.82 5.83A5.15 5.15 0 0 1 28.00 4.00Z"
      fill="#d5dbe0"
    />
    <path d="M50.16 31.91A22.5 22.5 0 0 1 20.30 49.14" fill="none" stroke="#46525a" stroke-width="6.2" opacity="0.38" />
    <path
      d="M6.39 20.13A23 23 0 0 1 23.22 5.50"
      fill="none"
      stroke="#ffffff"
      stroke-width="2.2"
      stroke-linecap="round"
      opacity="0.85"
    />
    <circle cx="28" cy="28" r="19" fill="#fbf6ea" />
  {:else}
    <!-- Oro: sol de puntas -->
    <path
      d="M28.00 0.60L31.63 5.09L36.47 1.94L38.53 7.33L44.11 5.83L44.40 11.60L50.17 11.89L48.67 17.47L54.06 19.53L50.91 24.37L55.40 28.00L50.91 31.63L54.06 36.47L48.67 38.53L50.17 44.11L44.40 44.40L44.11 50.17L38.53 48.67L36.47 54.06L31.63 50.91L28.00 55.40L24.37 50.91L19.53 54.06L17.47 48.67L11.89 50.17L11.60 44.40L5.83 44.11L7.33 38.53L1.94 36.47L5.09 31.63L0.60 28.00L5.09 24.37L1.94 19.53L7.33 17.47L5.83 11.89L11.60 11.60L11.89 5.83L17.47 7.33L19.53 1.94L24.37 5.09Z"
      fill="#f8cb22"
    />
    <path d="M50.16 31.91A22.5 22.5 0 0 1 20.30 49.14" fill="none" stroke="#684800" stroke-width="6.2" opacity="0.3" />
    <path
      d="M6.39 20.13A23 23 0 0 1 23.22 5.50"
      fill="none"
      stroke="#ffffff"
      stroke-width="2.2"
      stroke-linecap="round"
      opacity="0.85"
    />
    <circle cx="28" cy="28" r="19" fill="#fbf6ea" />
  {/if}
  <g transform="translate(10.6 10.6) scale(1.45)" opacity={nivel ? undefined : 0.4}>
    {#if id === 'carcaj'}
      <g transform="rotate(38 12 12)">
        <g transform="rotate(-17 12 10)">
          <rect x="8.75" y="1.4" width="1.3" height="9" rx=".5" fill="#cfc9d9" />
          <path d="M8.75 1.2L7.0 2.4L7.0 4.8L8.75 3.6Z" fill="#f2cf6e" />
          <path d="M10.05 1.2L11.8 2.4L11.8 4.8L10.05 3.6Z" fill="#e2b648" />
        </g>
        <g transform="rotate(-6 12 10)">
          <rect x="10.55" y="1.4" width="1.3" height="9" rx=".5" fill="#cfc9d9" />
          <path d="M10.55 1.2L8.8 2.4L8.8 4.8L10.55 3.6Z" fill="#f2cf6e" />
          <path d="M11.85 1.2L13.6 2.4L13.6 4.8L11.85 3.6Z" fill="#e2b648" />
        </g>
        <g transform="rotate(6 12 10)">
          <rect x="12.15" y="1.4" width="1.3" height="9" rx=".5" fill="#cfc9d9" />
          <path d="M12.15 1.2L10.4 2.4L10.4 4.8L12.15 3.6Z" fill="#f2cf6e" />
          <path d="M13.45 1.2L15.2 2.4L15.2 4.8L13.45 3.6Z" fill="#e2b648" />
        </g>
        <g transform="rotate(17 12 10)">
          <rect x="13.95" y="1.4" width="1.3" height="9" rx=".5" fill="#cfc9d9" />
          <path d="M13.95 1.2L12.2 2.4L12.2 4.8L13.95 3.6Z" fill="#f2cf6e" />
          <path d="M15.25 1.2L17.0 2.4L17.0 4.8L15.25 3.6Z" fill="#e2b648" />
        </g>
        <path d="M7.2 10H16.8L15.4 21.2Q15.2 22.4 14 22.4H10Q8.8 22.4 8.6 21.2Z" fill="#c98a54" />
        <path d="M7.2 10H11L10.4 22.4H10Q8.8 22.4 8.6 21.2Z" fill="#b2713d" />
        <path d="M7.5 12.6H16.5L16.3 14.2H7.7Z" fill="#dcab76" />
        <path d="M8 16.6H15.2L15 18.1H8.2Z" fill="#dcab76" />
        <rect x="6.3" y="8.5" width="11.4" height="2.5" rx="1.1" fill="#b87a45" />
        <rect x="6.3" y="8.5" width="11.4" height="1" rx=".5" fill="#dcab76" opacity=".5" />
        <circle cx="9.6" cy="14.8" r=".55" fill="#8a5527" />
        <circle cx="9.6" cy="17.8" r=".55" fill="#8a5527" />
        <circle cx="9.6" cy="20.6" r=".55" fill="#8a5527" />
      </g>
    {:else if id === 'fiel'}
      <path d="M4 4V20H20" fill="none" stroke="#c3cde0" stroke-width="1.3" stroke-linejoin="round" />
      <path
        d="M4 4C10 5.6 14.4 4.6 17.2 8.6C19.6 12 18.6 16 20 20"
        fill="none"
        stroke="#e9b25e"
        stroke-width="2.7"
        stroke-linecap="round"
      />
      <circle cx="4" cy="4" r="2" fill="#e9b25e" />
      <circle cx="20" cy="20" r="2" fill="#e9b25e" />
      <g transform="rotate(-45 12 12)">
        <rect x="3.6" y="11" width="15.4" height="2" rx="1" fill="#3f3d52" />
        <path d="M23.4 12L17.8 8.6L19.2 12L17.8 15.4Z" fill="#6f7b99" />
        <path d="M1.4 8L5.8 8L8.8 12L4.4 12Z" fill="#d4566a" />
        <path d="M1.4 16L5.8 16L8.8 12L4.4 12Z" fill="#b9404f" />
      </g>
    {:else if id === 'halcon'}
      <g transform="translate(24 0) scale(-1 1)">
        <path
          d="M3.4 22C2.2 15 3.2 9.4 8.4 6.2C10.4 5 12.6 4.4 14.4 5.2L18.2 8.4C20.8 8.8 22 11.4 21.2 15.8C20.2 13.8 18.8 12.8 16.8 12.8L15.8 13.2C14.8 14.8 15.6 17.4 17.6 19.4C14 19.6 11.4 21 8.6 22.4L6.4 20.8L4.6 22.6Z"
          fill="#2b2833"
        />
        <path
          d="M17.9 8.2C21 8.5 22.4 11.6 21.2 15.9C20.2 13.9 18.8 12.9 16.8 12.9L16.1 13.2L16.5 8.7Z"
          fill="#f0b93f"
        />
        <circle cx="12.1" cy="10.4" r="2.5" fill="#ffffff" />
        <circle cx="12.1" cy="10.4" r="1.25" fill="#2b2833" />
        <path d="M10.4 13.6H12.6L10.8 18Z" fill="#4a4558" />
      </g>
    {:else if id === 'descanso'}
      <path d="M4.08 19.92A11.2 11.2 0 0 1 19.92 4.08Z" fill="#5c6cff" />
      <path d="M4.08 19.92A11.2 11.2 0 0 0 19.92 4.08Z" fill="#3b4049" />
      <path d="M3.10 9.20L1.80 9.20" stroke="#eab62a" stroke-width="1.5" stroke-linecap="round" />
      <path d="M3.99 6.39L2.92 5.64" stroke="#eab62a" stroke-width="1.5" stroke-linecap="round" />
      <path d="M6.32 4.60L5.88 3.37" stroke="#eab62a" stroke-width="1.5" stroke-linecap="round" />
      <path d="M9.27 4.47L9.60 3.21" stroke="#eab62a" stroke-width="1.5" stroke-linecap="round" />
      <path d="M3.99 12.01L2.92 12.76" stroke="#eab62a" stroke-width="1.5" stroke-linecap="round" />
      <circle cx="8.0" cy="9.2" r="3.6" fill="#eaa920" />
      <circle cx="8.2" cy="9.4" r="2.6" fill="#f5d62e" />
      <circle cx="15.6" cy="15.6" r="3.5" fill="#ffffff" />
      <circle cx="16.9" cy="14.5" r="3.1" fill="#3b4049" />
    {:else}
      <path
        d="M5.6 4.6H3.2C3 9 4.8 11.2 7.4 11.6"
        fill="none"
        stroke="#d79322"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M18.4 4.6H20.8C21 9 19.2 11.2 16.6 11.6"
        fill="none"
        stroke="#d79322"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path d="M5.8 3H18.2V9.2C18.2 13 15.6 15.4 12 15.4C8.4 15.4 5.8 13 5.8 9.2Z" fill="#f4b63a" />
      <path d="M12 3H18.2V9.2C18.2 13 15.6 15.4 12 15.4Z" fill="#d79322" opacity=".35" />
      <rect x="5.2" y="2.2" width="13.6" height="1.8" rx=".9" fill="#d79322" />
      <rect x="10.6" y="15" width="2.8" height="3.2" fill="#d79322" />
      <rect x="7.4" y="18" width="9.2" height="2.6" rx=".8" fill="#3f3d52" />
      <rect x="5.8" y="20.2" width="12.4" height="2.2" rx=".8" fill="#3f3d52" />
      <path
        d="M12.0 5.6L12.73 7.59L14.85 7.67L13.19 8.99L13.76 11.03L12.0 9.85L10.24 11.03L10.81 8.99L9.15 7.67L11.27 7.59Z"
        fill="#fff1c2"
      />
    {/if}
  </g>
</svg>
