import { defineConfig, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';
import paquete from './package.json' with { type: 'json' };

// Política de seguridad del contenido: la app solo carga recursos de su propio origen
// y no puede conectarse a ningún servidor externo. Se aplica solo al compilar,
// porque el servidor de desarrollo necesita scripts en línea; el build falla si no queda en index.html.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

/**
 * Inyecta la CSP como etiqueta (no por texto: un cambio de formato en index.html la dejó fuera sin aviso hasta
 * 0.9.0) y hace fallar el build si no queda en index.html antes del primer script o link.
 */
function csp(): Plugin {
  // Así la escribe Vite en index.html: con las comillas simples como &#39;
  const meta = `<meta http-equiv="Content-Security-Policy" content="${CSP.replaceAll("'", '&#39;')}"`;
  return {
    name: 'csp',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
    ],
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const html = bundle['index.html'];
        if (!html || html.type !== 'asset') return this.error('CSP: no se generó index.html');
        const texto = String(html.source);
        const i = texto.indexOf(meta);
        if (i < 0) return this.error('CSP: falta la etiqueta en index.html');
        const primero = Math.min(...['<script', '<link'].map((t) => texto.indexOf(t)).filter((j) => j >= 0));
        if (i > primero) return this.error('CSP: la etiqueta va después de un script o link');
      },
    },
  };
}

export default defineConfig({
  base: '/app-registro-tiro/',
  define: { __VERSION__: JSON.stringify(paquete.version) },
  build: { assetsInlineLimit: 0, modulePreload: { polyfill: false } },
  plugins: [
    svelte(),
    csp(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script',
      includeAssets: ['icono.svg'],
      manifest: {
        name: 'Registro de tiro',
        short_name: 'Tiro',
        description: 'Registro de sesiones de tiro con arco recurvo. Funciona sin conexión.',
        lang: 'es',
        theme_color: '#f6fafe',
        background_color: '#f6fafe',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: 'icono-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icono-512-mask-v2.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] },
    }),
  ],
  // css: sin él, Vitest vacía los .css y paletas.test.ts no podría leerlos con ?raw
  test: { include: ['src/**/*.test.ts'], css: true },
});
