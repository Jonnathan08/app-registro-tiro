# Contexto de programación — app de registro de tiro

Memoria del agente `experto-programador`. Se actualiza en la misma rama que el cambio que la vuelve falsa.
Última revisión: 2026-12-23 (versión 0.12.2).

## Pila

- **Svelte 5** (runes) + **TypeScript** estricto + **Vite 8** (TypeScript se queda en 6.x a propósito: la 7 no está evaluada), PWA con `vite-plugin-pwa` (Workbox, `autoUpdate`).
- Dependencias de ejecución: **`idb`** (IndexedDB) y **`@fontsource/barlow-condensed`** 5.3.1 (fuente OFL: solo el subconjunto latin, pesos 600 y 700, woff2). Todo lo demás es de desarrollo.
- La fuente se carga con `@font-face` propio en `src/estilos/fuentes.css` (Vite resuelve `url('@fontsource/…')`) y el precache incluye `woff2` (`globPatterns`).
- **`@material/material-color-utilities` 0.3.0**, solo de desarrollo, la usa únicamente `scripts/generar-paletas.mjs` (la 0.4.0 no carga en Node: importaciones relativas sin extensión).
- Pruebas con **Vitest** (`src/**/*.test.ts`, con `css: true` para poder leer los `.css` con `?raw`); tipos con `svelte-check --fail-on-warnings` (cualquier aviso, también de accesibilidad o CSS sin usar, hace fallar `check` y el CI); **Prettier** (comillas simples, ancho 120, plugin Svelte) y **ESLint** (recomendado JS + TS + Svelte; `_` marca variables sin uso).
- Node 24 vía nvm: `. ~/.nvm/nvm.sh && nvm use` (lee `.nvmrc`). En el contenedor de la nube no hay `~/.nvm`: `export PATH=/opt/node24/bin:$PATH`.
- Publicada en GitHub Pages con `base: '/app-registro-tiro/'`.

## Arquitectura

```
src/main.ts, App.svelte   arranque, tema, navegación inferior, pantalla de error de almacenamiento
src/pantallas/            una por destino: Configurar, Registro, Historial, Detalle, Estadisticas, Ajustes
                          (Pantalla incluye 'estadisticas'; los filtros de Estadísticas se recuerdan en una
                          variable de módulo mientras la app está abierta, sin localStorage; claveEfectiva
                          derivada vuelve a Todas si la distancia elegida desaparece, sin efectos que escriban estado)
src/componentes/          piezas reutilizables (Barra, Marcador, Diana, DianaRonda, Teclado, Hoja, Grafico, Dialogo…)
                          Vacio: estado vacío con diana SVG de 96 px (tokens), `titulo?`, `texto` y `children?` (acción);
                          en Estadísticas, la Hoja de Registro y la libreta sin marcas (el Historial vacío no, decisión del usuario).
                          Perilla: slider SVG que gira con el atributo transform (no style: CSP), touch-action none,
                          arrastre en variables no reactivas, zona muerta central y reinicio en los límites.
                          LibretaMira: hoja inferior que siempre abre en la lista (Registro con `destacada`; Ajustes, sin
                          ella, desde una fila resumen con aria-haspopup="dialog"); capa propia; Escape o atrás en el
                          editor vuelve a la lista. EditarMarca: copia local, «Guardar» deshabilitado sin cambios (abrir
                          y cerrar no cambia la fecha), texto de la elevación con un binding de función; registra
                          siempre su capa. ListaMarcas solo dentro de LibretaMira.
                          Medallas: filas-botón + hoja <dialog> con capa(), cierre con click fuera de su rectángulo,
                          foco al título tras showModal (untrack) y de vuelta a la fila; snippet `cifra` = cifra
                          visible con U+202F (aria-hidden) + gemela .oculto sin separador. Medalla: arte «propuesta E»
                          en SVG con colores fijos dentro, como la diana, sin tokens (decisión del usuario 2026-12-01);
                          generado desde los SVG del diseñador (aro por nivel 0..5 + pictograma por medalla).
                          FranjaGuardado: franja fija de error sobre la navegación (sobre `.acciones-fijas` si está),
                          con región `role="alert"` siempre en el DOM y el botón fuera; con ella visible,
                          `html:has(.franja-guardado)` pone `--alto-franja` a `--alto-franja-error` (64 px), que suman
                          el padding de main, el bottom del Aviso, `--resto` y el scroll-padding de Registro.
                          `--alto-acciones` = 76 px (barra Deshacer / Guardar ronda, sin borde; el Aviso y el
                          scroll-padding se calculan con él). Su `p.oculto` lleva `top: 0; margin: 0` locales: va tras
                          main sin ancestro posicionado y alargaba la página 17 px. Botón Reintentar invertido
                          (fondo `on-error-container`, texto `error-container`): `.peligro` no se separaba de la franja
                          (< 3:1); foco en `on-error-container`. `--alto-franja-error` fijo: con letra muy grande la
                          franja puede crecer y tapar algo (aceptado).
                          MapaCalor: diana en grises (SVG) + canvas del mapa + SVG de líneas, centro e impactos
                          (con menos de MIN_CALOR); recibe dens ya calculada; redibuja solo con datos o ancho
                          franja del tablero = bloques hermanos: Barra (variante pantalla|contexto, children opcional
                          para el título) + Marcador (cifras en <dl>, tipo Cifra) + pestañas de Registro; hermanos
                          porque las pestañas sticky deben ser hijas del flujo. Resumen: variantes caja|tablero.
                          Grafico: solo barras (prop maxValores), desplazable de lado; lleva la barra elegida a la
                          vista moviendo scrollLeft (no scrollIntoView, que movería la página) y por eso .grafico es
                          position: relative. La tendencia del Historial es un SVG propio con puntosTendencia.
src/lib/                  lógica sin interfaz, con pruebas al lado
  modelo.ts               tipos (Sesion, Ronda, Flecha, Configuracion), perfiles, LIMITES, validarConfig, migrar, cálculos
                          (rondaEnCurso no pasa de N; totalCerrado sin enCurso; totalesHistorial)
  progreso.ts             progreso del historial: gruposProgreso, diferencia, puntosTendencia, MAX_TENDENCIA = 12
  diana.ts                geometría y puntuación de dianas World Archery (mm desde el centro, y hacia arriba)
  estado.svelte.ts        clase Estado (singleton `estado`): estado global con $state y todas las acciones
  almacen.ts              IndexedDB 'registro-tiro' v2: 'sesiones' (keyPath id, índice fecha) y 'marcas' (keyPath
                          distanciaM); la migración solo añade (`viejo < n`); blocking (cierra y db = null),
                          blocked (console.error) y terminated
  mira.ts                 MarcaMira con VERSION_MIRA propia (VERSION_DATOS sigue en 1); ELEVACION 0–100 paso 0,1;
                          DISTANCIAS_HABITUALES; validarMarca (IndexedDB y CSV; fecha no válida o futura → ahora);
                          crearMarca; unaPorDistancia (gana la más reciente) y fusionar; masCercana; perilla:
                          deltaAngulo, pasosGirados, aplicarPasos (siempre desde el valor inicial: sin deriva)
  exportar.ts/importar.ts CSV RFC 4180 de ida y vuelta (una fila por flecha); marcas en archivo aparte (COLUMNAS_MIRA,
                          marcasACSV); compartirVarios (compartir es su envoltorio); tipoCSV distingue los formatos
                          por sesion_id; deCSVMira y deArchivo; deCSV no cambia
  formato.ts, tema.ts     Intl en español (fechaMedia: «26 nov 2026»; entero() separa miles con U+202F también en 4
                          cifras, por regex: Intl 'es' da «2000» y «15.000»); tema: modo, contraste y paleta en localStorage (PALETAS; data-paleta en
                          <html>, siempre presente; petroleo por defecto)
  atras.ts                botón atrás de Android por capas: una sola entrada propia en history, contador `ignorar`,
                          scrollRestoration='manual'; `capa(cerrar)` se usa como limpieza de un $effect;
                          `capa(cerrar, { fondo: true })` va al fondo de la pila (`unshift`) y se cierra la última;
                          App la registra fuera de Sesión para volver a Sesión, y depende de un `$derived` booleano
                          para no volver a registrarse al cambiar de pestaña
  ayuda.ts                contador en localStorage (`registro-tiro:marcas-diana`) de la ayuda de la diana
  estadisticas.ts         filtros (Periodo 30|90|'todo', clave = claveProgreso o null), totales ponderados por
                          flecha, mejores() → Marca (proporción puntos/(flechas×10); sesión ≥36 flechas, ronda
                          guardada ≥3; más X y más 10+X; empate: la más antigua), conteoZonas (12 filas X,10…1,M),
                          flechasPorSemana (lunes a domingo en hora local, con setDate), promedioSemanal (semanas
                          cerradas desde la primera sesión)
  medallas.ts             tabla declarativa MEDALLAS (5 medallas, 5 niveles Plástico→Oro, umbrales del usuario);
                          acumulados en una pasada (solo sesiones terminadas con flechas; días distintos en hora
                          local; fecha no válida sin día pero con flechas; fechas futuras cuentan; distancia máxima
                          con ≥ MIN_FLECHAS_SESION; umbral con ≥); fraccion = valor / siguiente (desde 0, sin
                          `anterior`); subidas compara antes y después en terminar(); textoGuardada arma el único
                          aviso. Nada persistido: al borrar bajan y al importar suben, sin aviso
  calor.ts                puntos normalizados por radio de diana (1 = borde del anillo 1); densidad n×n de -1 a 1
                          con reparto bilineal + gaussiana separable (σ 0,065), sin M; colorCalor con PARADAS = hex
                          de --diana-* (calor.test lo comprueba) y alfa en rampa suave desde UMBRAL_CALOR;
                          MIN_CALOR = 30; isolinea (marching squares) + NIVEL_CONTORNO = 0,9 para el contorno
                          oscuro; describir / describirLeido (sin «·») / direccion
src/estilos/              tema.css (Petróleo, generado, no tocar), paletas.css (generado, no tocar: selectores
                          :root[data-paleta='x'].<variante>, especificidad 0,3,0; se importa entre tema.css y
                          base.css), base.css (tokens del tablero y componentes; incluye .hoja-inferior y .caja-cifra
                          compartidas) y fuentes.css
scripts/generar-paletas.mjs npm run paletas: antes de escribir comprueba que la semilla de Petróleo reproduce tema.css
                          (±1 por canal); si no, no escribe nada
```

Flujo de datos: las pantallas leen `estado` y llaman a sus acciones; las acciones mutan `$state` y luego `persistir()` guarda `$state.snapshot(...)` en `almacen`. No hay router ni store externo.

## Convenciones

- Clases condicionales con `class={['base', { activa: cond }]}` (u objeto si no hay base), nunca `class:`; derivados de plantilla con `{const x = $derived(…)}`, nunca `{@const}` (obsoletos en Svelte 5.63).
- Nunca un `bind:clientWidth`/`clientHeight` dentro de un `{#if}` cuya condición dependa de esa medida: si da 0, no se vuelve a medir.
- Código, nombres, comentarios, commits y textos de la interfaz **en español** (sin tildes en identificadores).
- Comentarios breves que explican el porqué; JSDoc `/** */` en funciones exportadas de `lib/` cuando no son obvias.
- Un solo `estado.avisar(texto, accion?, duracion?)` por acción: varios mensajes se combinan en un texto (dos seguidos se pisan). Duración por defecto 3 s, 5 s con acción; 8 s al terminar con nivel nuevo de medalla.
- «Ver» del aviso de medallas: `estado.verMedallas` es un pedido de un solo uso que Estadísticas consume siempre en un `$effect` (única excepción a «sin efectos que escriban estado»).
- Errores de almacenamiento: el fallo de guardado de la sesión activa no avisa: deja `estado.errorGuardado`
  (`'sesion' | 'terminar' | null`, hasta el siguiente guardado correcto o al descartar) y la franja; `terminar()`
  fallido devuelve la ronda a medias a `enCurso` y marca 'terminar', y entonces `reintentarGuardado()` repite Terminar
  (decisión del usuario); si no, guarda y avisa «Guardado». `fallosGuardado` cuenta los fallos seguidos («Sigue sin
  guardarse»). Las demás acciones (marcas, borrar, importar) siguen con `console.error` + `avisar` + `false`. Nunca
  perder lo que está en pantalla; la sesión no pasa al historial si no se pudo guardar.
- Persistencia del almacenamiento: `estado.persistente: boolean | null` (null = desconocido o no admitido);
  `asegurarPersistencia` consulta `persisted()` y solo pide `persist()` si no está concedida: en `cargar` con sesiones
  o marcas, en `empezar` y tras importar con éxito. `almacen.pedirPersistencia`/`persistente` nunca lanzan. Ajustes
  muestra el estado solo si hay datos. Sin clave `ultima-copia` ni recordatorio de copia: todo queda solo en el
  teléfono (decisión del usuario, 2026-12-22).
- Importación (`importar.ts`): `ErrorImportacion` para errores de formato (su mensaje se muestra tal cual, también si
  no se puede leer el archivo); `leerArchivo` rechaza más de `MAX_MB_CSV` = 10 MB sin leer (decisión del usuario, pese
  a la recomendación de 25 MB: unos 23 kB por sesión con notas largas); `deCSV` normaliza la fecha a ISO, valida
  enteros con `LIMITES` (en Libre se ignora la columna `rondas`), `ronda` ≤ `rondas` (Libre ≤ 1000), `flecha` ≤
  `flechasPorRonda` (Libre ≤ `LIBRE_MAX_FLECHAS`), `es_x` solo con 10, `es_x`/`corregida` solo ''/0/1, y rechaza
  repetidas y huecos (dichos con `fechaMedia`); valores citados recortados a 20 caracteres (`citar`). Ajustes: error
  de formato → «No se pudo importar. …» (con varios archivos nombra el que falla y no importa ninguno), 8 s;
  `DOMException` → fallo al guardar, sin mensaje técnico.
- Entradas externas siempre validadas: `validarConfig`, `leerAjustes`, `importar.ts` (cada campo inválido toma el defecto o se rechaza la fila).
- Cambios de formato de datos: subir `VERSION_DATOS` en `modelo.ts`, añadir el paso en `migrar()`, prueba en `modelo.test.ts`, actualizar la tabla del CSV en README.
- Toda capa modal nueva (menú, diálogo, hoja inferior, pantalla de detalle) registra `capa(cerrar)` en un `$effect`; nunca con `fondo`, que es solo para el destino.
- `estado.avisar(texto, accion?)` admite una acción (p. ej. Deshacer); la acción valida que el estado sigue siendo el esperado (como `reabrirRonda`) y `marcar` retira los avisos con acción.
- Claves de localStorage (entradas externas, siempre validadas y con try/catch): `registro-tiro:ultima-config`, `registro-tiro:ajustes` (`paleta` opcional: si falta o no se reconoce, Petróleo), `registro-tiro:marcas-diana`, `registro-tiro:preferencias` (`entrada` y `encendida`; aparte de `ajustes` porque Ajustes guarda el objeto de apariencia entero y borraría campos ajenos).
- Perfil Libre se guarda con `rondas = 0` y `flechasPorRonda = 0`; usar `esLibre()` en vez de comparar a mano.
- Capa de estado: `.estado::after` es solo la capa de hover/pulsación (hover solo en `@media (hover: hover)`); indicadores u otros adornos van en `::before` o en un elemento propio, nunca reutilizando `::after`.
- Animaciones de entrada ligadas a una acción del usuario: clase CSS con `@keyframes` y un índice `$state` que se fija en la acción y se limpia en `animationend` (ver `nueva` y `pulso` —hueco siguiente: `anotar()` llama a `marcar` primero, su `push` es síncrono, y luego `pulso = llena ? null : sesion.enCurso.length`— en Registro); con `prefers-reduced-motion`, duración de 1 ms para que `animationend` llegue, o no crear el elemento si no hay estado que limpiar (onda de Diana: `{#key n}` tras `alMarcar`). Las transiciones `in:` de Svelte no admiten curvas CSS. Nada de movimiento con `prefers-reduced-motion`.
- Pantalla encendida (`lib/encendida.ts`): `mantenerEncendida()` devuelve la limpieza para un `$effect`; pide `'screen'` solo con la página visible, la vuelve a pedir en `visibilitychange` si el sistema la soltó, con `pidiendo`/`soltado` y `release` diferido si se limpia antes de que llegue; nunca lanza ni avisa. `encendidaAdmitida()` usa `'wakeLock' in navigator` (TS 6 lo declara obligatorio); `encendidaRechazada()` lee `ultimoRechazo` (variable de módulo, no reactiva) y solo la consulta Ajustes al montarse. Único dueño: el `$effect` de App.svelte, con `haySesion` (`$derived(!!estado.activa)`) y `preferencias.encendida`: en toda la app mientras haya sesión; fallos solo en Ajustes → Sesión (decisiones del usuario, 2026-12-22).
- Preferencias (`lib/preferencias.svelte.ts`): `$state` `preferencias` compartido (`entrada: 'diana' | 'manual'`, global; `encendida`, por defecto true), `leerPreferencias` (`entrada === 'manual'`, `encendida !== false`; lo que no es objeto da los defectos) y `cambiarPreferencia(clave, valor)` con try/catch. Las pruebas usan `vi.resetModules` + import dinámico porque el `$state` lee al importar. Registro: `entrada = $derived(preferencias.entrada)`.
- `lib/vibrar.ts`: `vibrar(patron)` con `?.` y try/catch; Perilla (5 ms) y Registro ([40, 60, 40]).
- Ronda completa: en `anotar()` de Registro, solo en rondas fijas (decisión del usuario), si la flecha entró y la ronda quedó llena: vibra, `pulsoGuardar` (booleano limpiado en `animationend`) y `anuncio` en la región `.oculto role="status"` de `.acciones-fijas` (mostrada como `anuncioVisible`, vacía si ya no está llena); `deshacer()` y `guardarRonda()` la vacían. El foco pasa a «Guardar ronda» tras `tick()` si estaba en `#pag-anotar` (también en Libre al tope, sin más señales). Sin `avisar`, para no pisar el Deshacer de guardar.
- Fundido entre destinos: `lib/transicion.ts` (`transicion(actualizar)`: `startViewTransition` con `flushSync`, devuelve `updateCallbackDone`, así el DOM nuevo está listo al resolverse; directo sin la API, con la página oculta o con reducir movimiento; `ready.catch` silencia las saltadas; la prueba simula `flushSync` con `vi.mock('svelte')` porque en Node svelte es la versión de servidor). `ir()` devuelve su promesa, compara con `pedido ?? estado.pantalla` (toques seguidos durante el fundido) y el foco tras atrás espera a la promesa, no a `tick()`. `main` (`pantalla`) se funde; `nav`, `.franja-guardado` y `.snack` llevan nombre propio (`navegacion`, `franja`, `aviso`), sin imagen vieja y con la nueva (viva) y su grupo sin animación, porque los pseudoelementos se pintan encima de todo, también de lo fijo (0.12.1: la nav parpadeaba). Todo elemento fijo y persistente que se añada fuera de `main` necesita lo mismo, con nombre único (uno repetido hace saltar la transición). `:root` va con `none` y `::view-transition` con `pointer-events: none`. Comprobación: modo lento con `Animation.setPlaybackRate(0.05)` por CDP y captura a mitad del fundido. Los cambios de pantalla que hace `estado` (terminar → Detalle, «Ver» medallas) van sin fundido.
- base.css: `.seccion` (superficie tonal `surface-container-low` de Ajustes, Configurar y Estadísticas; controles en `-lowest`); `h2.sec` 16/20 `on-surface` flex con la marca primary en `::before`; `.t-seccion`, el estilo anterior; `.hoja-inferior[open]` sube y su `::backdrop` se funde, sin animación de cierre. Navegación: fondo del activo en `.recuadro::before` con `scaleX` (la transición va en la regla del activo: el que se deja desaparece al instante); `DESTINOS.iconoActivo` (solo `diana-relleno`). Configurar: `.cuerpo` con `min-height` (100dvh − 146 − nav − franja) y margen −20 para que el `.pie` (margin-top auto) baje al fondo.
- Tema oscuro en CSS de componente: `:global(html[class^='dark'])` (`aplicarTema` asigna `className` completo).
- Paleta siempre en el atributo `data-paleta`, nunca en la clase de `<html>`. Al cambiar una semilla o añadir una paleta:
  `PALETAS` en tema.ts y la constante del script, `npm run paletas`, `--paleta-muestra-*` en base.css, y todo en el
  mismo commit (paletas.test.ts solo liga la semilla por el comentario del CSS). Si una paleta no da el contraste, se
  corrige en base.css, nunca en lo generado. paletas.test.ts fija los umbrales en las 24 combinaciones: texto del
  tablero ≥7:1; rótulo, tenue y oro ≥4,5:1; tablero oscuro (Y ≤ 0,063); on-primary, primary/surface, terciario, aviso y franja de error (on-error-container / error-container ≥4,5:1); on-surface, on-surface-variant, primary y error sobre surface-container-low, on-primary-container / primary-container, on-surface-variant / surface-container-high y on-surface-variant y primary sobre surface-container (≥4,5:1).
- Navegación: 4 destinos, etiquetas a 13 px con interletra 0,8 y `nowrap`; atrás en Historial, Estadísticas o
  Ajustes (sin capas) vuelve a Sesión y pone el foco en su destino de la navegación; en Sesión sale de la app
  (decisión del usuario, 2026-11-26).
- Capas que se cierran con un toque (Entrada): cerrar en `click`, nunca en `pointerdown`, para que el clic del gesto no caiga
  en lo que hay debajo; si se cierran solas con el dedo apoyado (marca `dedo` con `isPrimary`), tragar el siguiente
  `click` en fase de captura hasta 500 ms después del `pointerup`. Enter y Espacio llevan `preventDefault` al saltar.
- La importación admite varios archivos: quitar los repetidos (por id de sesión y por distancia) antes de mezclarlos con
  el estado; las marcas se guardan con su propio try/catch.
- Botones de repetición (−/+ de la Perilla): el paso en `pointerdown` con una marca `pulsado` que consume el `click` de
  esa pulsación (y se limpia en `pointercancel`); con teclado o TalkBack el paso lo da el `click`, que anuncia el valor
  en una región viva; en el límite `aria-disabled`, nunca `disabled`; `touch-action: none`,
  `-webkit-touch-callout: none` y sin menú contextual.
- Libreta de mira (decisiones del usuario, 2026-11-26): guardado explícito; borrar con confirmación (`Dialogo`), sin
  Deshacer; se abre desde el menú ⋮ de Anotar; una marca por distancia; una nueva parte de la más cercana; al importar
  gana la más reciente; sección primera en Ajustes, que muestra una fila resumen (N distancias y cuáles) que abre la
  libreta, no la lista.
- Estadísticas: chips de distancia de todo el historial (no del periodo); semanas = últimas 12, con el filtro de distancia
  pero sin el de periodo; récords no pulsables; diana del mapa en grises claros por zona (decisiones del usuario, 2026-11-18).
- `.chip-tablero` (base.css): chips de filtro sobre la franja, compartidos por Historial y Estadísticas.
- `mediaPuntos` (modelo.ts) es la media de puntos; `centroGrupo` la usa.
- `Segmentado`: props opcionales `columnas` (cuadrícula) y `muestra` por opción (color CSS, p. ej. `var(--…)`, puesto con
  `style:`; por eso la regla de la muestra elegida lleva `!important`).
- Estilo marcador: tokens `--tablero-fondo|texto|rotulo|acento|linea|tenue` (por defecto primary; en claro estándar y
  en oscuro, `on-primary-fixed-variant`), `--font-marcador`, `--alto-nav` (76 px; los desplazamientos sobre la
  navegación se calculan con él) y `--diana-fallo`. Los bloques de la franja llevan la clase `.tablero`; el borde
  inferior en oscuro va en base.css (`.tablero:not(:has(+ .tablero))`).
- Clases tipográficas `.t-cifra-xl`, `.t-cifra-l`, `.t-rotulo`, `.t-titulo-tablero`, `.t-contexto` y `h2.sec`. Mayúsculas
  siempre con `text-transform`, nunca escritas así en el código. Ya no existen `.t-display`, `.t-headline`,
  `.t-title-l`, `.t-label` ni `.btn.tonal`. `Cifra.rotuloLeido` lee completas las abreviaturas de los rótulos. `Cifra.nota` es la línea pequeña bajo la cifra
  (Roboto 500, 13/16, `--tablero-rotulo`); con nota en la primera cifra (`dl.con-nota`), las secundarias se alinean con
  la cifra y no con la nota (si otra cifra llevara nota, generalizar con `cifras.some`). `.btn svg` lleva `flex: none`.
- Registro: `.pagina` define `--resto` = 353 px (barra 52 + marcador 90 + pestañas 48 + 12 + tira 50 + 16 + 65 + 20)
  más navegación, franja y zonas seguras, y `--alto-tecla` (56–76 px según el alto). El pie de la diana (leyenda y
  ayuda, a todo el ancho) se mide con `bind:clientHeight` y llega a `.diana-caja` como `style:--pie`
  (`var(--pie, 24px)` hasta la primera medida); `--diana-min` 260, o 220 con `max-height: 700px`. Si cambia la altura
  de la barra, el marcador, las pestañas o la tira, actualizar los 353.
  Configurar usa los mismos números: `.cuerpo` con `min-height: calc(100dvh - 146px - nav - franja - zonas seguras)`
  (barra 56 + marcador 90) y `margin-bottom: -20px` para que el pie sticky quede al fondo; revisar los 146 junto con
  `--resto` si cambian la barra o el marcador (o compartirlos en un `--alto-marcador`, pendiente).
- `progreso.ts`: `puntosTendencia` devuelve null si `ancho <= 2·margen` (lo que mide `bind:clientWidth` antes de maquetar).
- `colorBarraSistema()` (tema.ts) pone `theme-color` del color del tablero, o de la superficie mientras `body.entrando`.
- Todo contenedor con `overflow-x: auto` que tenga descendientes absolutos (`.oculto`, `::before`) lleva `position: relative`;
  si no, ensancha la página y Chrome Android descoloca los fijos y los diálogos (`.hoja`, `.grafico`).
- Git: rama `feature/…` o `fix/…` desde `main`; merge `--no-ff`; versión en `package.json` + entrada en `CHANGELOG.md` en cada publicación.

## Seguridad (requisito del usuario: sin puertas traseras ni vulnerabilidades)

- Se permiten librerías si dan mejor resultado: pocas, conocidas, mantenidas, versión exacta (`save-exact`).
- **Nada de red en tiempo de ejecución** (analítica, CDNs, fuentes, telemetría). Los datos solo salen si el usuario comparte el CSV. La fuente va incluida en la app (auto-alojada y precacheada).
- CSP estricta (`default-src 'self'`, `form-action 'none'`, `object-src 'none'`…) inyectada al compilar como etiqueta
  (`transformIndexHtml` → `head-prepend`); una guarda en `generateBundle` (post) hace fallar el build si falta en
  `index.html` o va detrás de un script o link (Vite escribe las comillas simples como `&#39;`). Hasta 0.9.0 no se
  aplicaba: un `replace` por texto exacto dejó de casar tras Prettier (2026-11-12). En desarrollo no se aplica.
  El `style:` de Svelte usa CSSOM, que `style-src 'self'` permite; nunca `style="…"` estático ni `setAttribute('style')`.
- `.npmrc`: `ignore-scripts=true`, `save-exact=true`, `audit=true`.
- CI (`.github/workflows/publicar.yml`): permisos mínimos, acciones fijadas por hash; en PR corre audit (sin dev en alto y completo en crítico bloquean; completo en alto, aviso `::warning`), lint, test, check y build; en `main` además publica.
  `auditoria.yml`: lunes 06:17 UTC y a mano, solo `npm audit` (sin `npm ci`) con los mismos tres niveles; GitHub lo
  pausa tras 60 días sin actividad.
- No se usa `{@html}`, `innerHTML` ni `eval` (verificado 2026-11-12).

## Riesgos aceptados

- El texto de rechazo del bloqueo de pantalla en Ajustes no es reactivo: se ve al volver a abrir Ajustes. En Brave para Android la API puede faltar o rechazarse; entonces no hace nada.

- Carrera de `revisar()`: si se toca Sesión y otro destino, o se pulsa atrás, antes de que llegue el `popstate` del
  `back()` interno (unos pocos ms), atrás puede quedarse una vez en Sesión en vez de salir. Comprobado en Chromium:
  solo ocurre a 0 ms (2026-11-26).
- `npm audit` completo: 4 moderadas y 0 altas ni críticas a 2026-12-22 (de `glob` y `minimatch` vía `workbox-build`,
  solo desarrollo; la «corrección» de npm baja vite-plugin-pwa a 1.1.0 y no se aplica); `--omit=dev` da 0.
  `cross-spawn` 7.0.6 tuvo un aviso crítico (solo Windows) que bloqueaba el CI; corregido con 7.1.2 en 0.9.1.
  Por decisión del usuario (2026-11-17, confirmada 2026-12-22) el CI solo bloquea por altas sin dev y por críticas en
  todo; las altas de desarrollo quedan como aviso, y la auditoría semanal avisa sin esperar a un PR.
- En Firefox, `persist()` puede mostrar un permiso; se pide solo si no está concedido.

## Pendientes y deuda conocida

- Paquete JS en 68,49 kB gzip (0.12.0, +0,99 kB por las mejoras para el campo; +0,75 kB por el paquete visual en 0.11.0; +5,3 kB por el arte de las medallas en 0.9.0, +2,7 kB por la subida de
  Svelte 5.63 / Vite 8.4 en 0.9.1 y +1,2 kB por proteger los datos en 0.10.0): lo siguiente es cargar Estadísticas (que incluye Medalla y Medallas) con
  `import()`, en un cambio aparte.
- Historial: `ancho` se mide con `bind:clientWidth` **dentro** de `{#if puntos}`. Si alguna medida da 0, `puntosTendencia` devuelve null, el elemento desaparece y ya no se vuelve a medir: queda «Con dos o más sesiones…» hasta salir de la pantalla. Reproducido en 0.12.1 y 0.12.2 solo con la captura de página completa de Playwright (cambia el tamaño de la ventana), 0 de 100 navegando. Ciclo `ancho` → `puntos` → `{#if}` → medida, desde 0.11.0. Arreglo (cambio aparte): condicionar el contenedor a `promedios.length >= 2` y dejar solo el SVG dentro de `{#if puntos}`; comprobar que `.tendencia` conserva su alto.
- El gráfico de semanas de Estadísticas es propio (no usa Grafico): si aparece otro gráfico de barras desde cero,
  valorar unificarlos.
- La cabecera de `tema.css` cita `docs/material-theme.zip`, que no existe en el repositorio.
- `background_color`/`theme_color` del manifiesto y la meta inicial quedan en Petróleo con cualquier paleta (aceptado).
- Las fechas importadas antes de 0.10.0 no se normalizaron (no se migran); solo afectan al orden.

## Historial de revisiones

- 2026-11-12 · feature/rediseno-ux · aprobado con cambios · capas del botón atrás (con «adelante» ignorado vía `state.capa`) y aviso con acción (la pausa se reinicia con cada aviso); ojo con las claves derivadas de fechas importadas.
- 2026-11-13 · fix/tira-caja-y-pestanas · aprobado · tira en caja tonal con pop en la flecha nueva; el indicador de la pestaña compartía `::after` con la capa de estado y destellaba en la pestaña abandonada.
- 2026-11-17 · feature/estilo-marcador · aprobado con cambios · rediseño marcador con fuente auto-alojada y precacheada; quedaron la variante de línea de Grafico sin uso y las barras/teclado por validar en pantallas pequeñas.
- 2026-11-17 · feature/estilo-marcador (2.ª vuelta) · aprobado · Grafico solo barras con desplazamiento lateral; alturas de la diana y del teclado calculadas con --resto y --alto-nav; queda por probar en 360×640 en el teléfono.
- 2026-11-17 · feature/estilo-marcador (3.ª vuelta) · aprobado · barra elegida a la vista con scrollLeft; queda por probar en 360×640 en el teléfono.
- 2026-11-17 · fix/hoja-y-terminar · aprobado · botones de Rondas completas en columna, el ícono del botón no se encoge y el total con las flechas como nota bajo la cifra.
- 2026-11-17 · fix/hoja-desborde · aprobado con cambios · .hoja posicionada para que los .oculto no ensanchen la página (diálogo y navegación descolocados en Chrome Android); el audit en alto falla por picomatch sin corrección publicada y bloquea la publicación en CI.
- 2026-11-17 · fix/ci-audit · aprobado · el CI bloquea por altas sin dev y por críticas en todo; las altas de desarrollo, como aviso `::warning`; pendiente picomatch 4.0.8.
- 2026-11-18 · feature/paleta-color · aprobado · 4 paletas (Petróleo predeterminada en tema.css; Bosque, Violeta y Grafito generadas por script calibrado ±1 contra tema.css) en data-paleta; contraste del tablero vigilado por pruebas en las 24 variantes.
- 2026-11-18 · feature/estadisticas · aprobado · pestaña Estadísticas con densidad por reparto en celdas + gaussiana separable en canvas, semanas en hora local con setDate y récords por proporción; +5,9 kB gzip.
- 2026-11-18 · feature/estadisticas (2.ª vuelta) · aprobado · contorno por isolínea en el canvas y clave efectiva derivada.
- 2026-11-26 · fix/atras-vuelve-a-sesion · aprobado · capa de fondo en `atras.ts` para que atrás vuelva a Sesión desde los otros destinos; el orden de la pila no depende del de los efectos (`terminar()` abre Detalle y cambia de pestaña a la vez).
- 2026-11-26 · feature/libreta-mira · aprobado · libreta de marcas en IndexedDB v2 y CSV aparte, con perilla SVG; segunda vuelta: sesiones y distancias repetidas entre varios archivos importados, −/+ con pointerdown y clic accesible.
- 2026-11-26 · feature/libreta-mira (fila resumen en Ajustes) · aprobado · Ajustes abre la misma libreta que la sesión desde una fila resumen; se quitan el modo de solo editor de LibretaMira y `conCapa` de EditarMarca.
- 2026-11-29 · fix/entrada-clic-fantasma · aprobado · la Entrada se salta en `click` y traga el clic fantasma si se va sola con el dedo apoyado; con emulación táctil se pasó de 10/10 sesiones no deseadas a 0/10 (0.8.1).
- 2026-12-01 · feature/medallas · aprobado con cambios · medallas derivadas del historial sin persistir, aviso único con «Ver» y arte SVG fijo; +5,3 kB gzip, a recuperar cargando Estadísticas con `import()` (0.9.0).
- 2026-12-01 · feature/medallas (2.ª vuelta) · aprobado · aviso con duración opcional (8 s con nivel nuevo), cifras leídas sin separador, foco en el título de la hoja (con `untrack`); prueba del fallo al guardar al terminar.
- 2026-12-22 · fix/csp-dependencias · aprobado · la CSP no llegaba a dist desde 2026-11-12 (replace por texto exacto); ahora es una etiqueta con guarda en el build (comparada con `&#39;`, como la escribe Vite) y probada en Chromium (SW, manifiesto, fuente, `style:`, sin conexión, script en línea bloqueado); cross-spawn 7.1.2 y subidas menores (+2,7 kB gzip, 38 avisos de obsoleto de svelte-check pendientes); auditoría semanal sin bloquear por altas de desarrollo (0.9.1).
- 2026-12-22 · feature/proteger-datos · aprobado · franja persistente de error de guardado con Reintentar (repite Terminar si falló eso; la ronda a medias ya no se pierde) y botón invertido vigilado en las 24 variantes, persistencia pedida al abrir con datos, al empezar y tras importar, y mostrada en Ajustes, importación estricta con `ErrorImportacion` (también al leer), valores citados recortados y tope de 10 MB; queda el `--resto` de Registro para el paquete visual (0.10.0).
- 2026-12-22 · feature/paquete-look · aprobado con cambios · superficies tonales, `h2.sec` con marca, navegación tonal con recuadro que crece, pulso del hueco siguiente, `Vacio`, fundido entre destinos con View Transitions (solo `main`, toques pasan, `pedido` para toques seguidos), hoja que sube y onda al marcar, todo sin movimiento con reducir movimiento; `--resto` corregido (353 + pie medido), región oculta de la franja que alargaba la página y ancho negativo de la tendencia del Historial con `ancho` = 0 (0.11.0).
- 2026-12-22 · feature/paquete-look (2.ª vuelta) · aprobado · destino pedido durante el fundido, pulso sin hueco con la ronda llena, pie de Configurar al fondo con altura mínima y tendencia sin anchos negativos (0.11.0).
- 2026-12-22 · feature/mejoras-campo · aprobado con cambios · pantalla encendida con Wake Lock desde App mientras haya sesión (ajuste en Ajustes, fallos solo ahí), «Ronda completa» en rondas fijas con vibración, latido y anuncio sin Aviso, diana o teclado recordados en `registro-tiro:preferencias`; +0,99 kB gzip (0.12.0).
- 2026-12-22 · feature/mejoras-campo (2.ª vuelta) · aprobado · `anuncioVisible` derivado de `llena` y `focoAGuardar()` en Libre al tope (sin vibrar ni anunciar) (0.12.0).
- 2026-12-23 · fix/parpadeo-navegacion · aprobado · nav, franja y aviso con `view-transition-name` propio (old oculto, new y grupo sin animación): la captura de main los tapaba durante el fundido; comprobado a 1/20 en claro y oscuro, 0 transiciones saltadas (0.12.1).
- 2026-12-23 · fix/avisos-svelte · aprobado · migrados los 37 avisos de obsoleto (27 `class:`, 10 `{@const}`) y `check` con `--fail-on-warnings`; CSS compilado idéntico y DOM idéntico (clases con hash, atributos y textos) a main en 64 estados × 4 configuraciones y 14 con medallas en Oro (0.12.2).
