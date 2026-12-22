# App de registro de tiro (PWA)

App web instalable para registrar sesiones de tiro con arco recurvo. Funciona sin conexión y guarda todo en el teléfono.

**Usar:** https://jonnathan08.github.io/app-registro-tiro/ → menú del navegador → _Instalar app_.

## Qué hace

- Perfiles de sesión: **Control** (12 rondas × 6 flechas), **Abierto** (rondas y flechas a elección) y **Libre** (sin formato: rondas de cualquier tamaño hasta terminar la sesión).
- Distancia de tiro y diana de 122, 80 o 40 cm.
- Estilo «marcador deportivo»: una franja oscura arriba con las cifras clave (ronda, puntos de la ronda en curso, total), legible a pleno sol.
- Registro flecha a flecha tocando la diana (con lupa y regla de la línea) o con teclado manual; se cambia con el ícono de la barra superior y la app recuerda la última elección. Deshacer y Guardar ronda quedan fijos sobre la navegación, y la diana se ve entera sin desplazar.
- Al completar una ronda de formato fijo, el teléfono vibra dos veces, «Guardar ronda» late y TalkBack lo anuncia.
- La pantalla no se apaga mientras haya una sesión en curso (se puede desactivar en Ajustes → Sesión; gasta más batería).
- Al guardar una ronda, el aviso ofrece **Deshacer** para devolverla a la ronda en curso y corregirla.
- Hoja de puntuación, total, X, 10+X, promedio y centro del grupo. La sesión en curso tiene dos pestañas: **Anotar** y **Hoja** (hoja y notas).
- El botón atrás de Android cierra primero el menú, los diálogos, el editor de ronda o el detalle de una sesión; desde Historial, Estadísticas o Ajustes vuelve a Sesión, y solo sale de la app desde Sesión.
- Zoom con dos dedos sobre la diana y lupa fija en una esquina para afinar el impacto.
- Edición de rondas ya guardadas durante la sesión en curso (lápiz en la hoja): corregir el valor con el teclado (descarta la posición) o volver a marcar en la diana (reemplaza posición y valor).
- Notas personales y notas del entrenador; quedan bloqueadas al terminar la sesión.
- Historial agrupado por mes, con el progreso en la franja de arriba (último promedio, diferencia con la sesión anterior y tendencia de las últimas 12 sesiones, por distancia); en cada sesión, puntos por ronda en barras y la ronda elegida resaltada en la diana (◀ ▶ para recorrerlas).
- Estadísticas, filtradas por periodo (30 días, 90 días, todo) y distancia: sesiones, flechas y promedio por flecha; récords (mejor sesión y mejor ronda por porcentaje del máximo, más X y más 10+X en una sesión); mapa de calor de la agrupación sobre la diana con los colores de la diana (o los impactos, con menos de 30 flechas marcadas); puntos por zona; flechas por semana de las últimas 12 semanas; y **medallas** de todo el historial (no cambian con los filtros), cada una con cinco niveles: Plástico, Madera, Bronce, Plata y Oro.

  | Medalla           | Cuenta                                                             | Plástico | Madera | Bronce | Plata  | Oro    |
  | ----------------- | ------------------------------------------------------------------ | -------- | ------ | ------ | ------ | ------ |
  | Carcaj sin fondo  | flechas tiradas                                                    | 500      | 2 000  | 5 000  | 15 000 | 40 000 |
  | Fiel a la línea   | sesiones terminadas                                                | 5        | 25     | 75     | 150    | 300    |
  | Ojo de halcón     | X                                                                  | 10       | 50     | 200    | 600    | 1 500  |
  | Sin descanso      | días distintos con alguna sesión (no hace falta que sean seguidos) | 5        | 20     | 60     | 150    | 300    |
  | Las grandes ligas | distancia más larga de una sesión de 36 flechas o más              | 18 m     | 30 m   | 50 m   | 60 m   | 70 m   |

  Al terminar una sesión que sube de nivel alguna medalla, el aviso lo dice. Los niveles se calculan con las sesiones guardadas: borrar sesiones puede bajarlos e importar, subirlos.

- Ajustes muestra cuántas sesiones y flechas hay guardadas.
- Color de la app a elegir en Ajustes: Petróleo (predeterminado), Bosque, Violeta o Grafito, en claro u oscuro y con tres niveles de contraste. Los colores de la diana no cambian.
- Exportación a CSV completo con el menú de compartir del teléfono (Drive, correo…). Nombre: `tiro_<fecha>_<distancia>m_<id>.csv`.
- Importación de esos CSV en Ajustes, para recuperar el historial y las marcas de mira en otro teléfono; las sesiones que ya están no se duplican y de cada distancia se queda la marca más reciente. Un archivo dañado o editado fuera de formato se rechaza entero, con la línea que falla.
- Libreta de marcas de mira: la elevación de la mira (0 a 100, con una perilla que se gira con el dedo o con −/+) y una nota por distancia, independiente de las sesiones. Se consulta y ajusta durante la sesión desde el menú ⋮ de Anotar, con la marca de la distancia en curso destacada, y desde Ajustes, que abre la misma libreta. Exportar en Ajustes entrega también un CSV de marcas (`tiro_marcas_<fecha>.csv`).

## Seguridad

- Sin analítica, sin servidores, sin fuentes ni scripts externos: la CSP solo permite recursos del propio origen, y la compilación falla si no queda en `index.html`. La fuente Barlow Condensed (OFL) va incluida en la app desde `@fontsource/barlow-condensed` (solo latin, pesos 600 y 700) y el service worker la guarda para usarla sin conexión.
- Los datos viven en IndexedDB del teléfono; solo salen si los compartes tú. La app pide al navegador almacenamiento persistente (que no los borre si falta espacio) y Ajustes muestra si lo concedió.
- Si un guardado falla, una franja lo dice hasta que se guarde, con «Reintentar»; lo anotado sigue en pantalla.
- Dependencias con versión fija y `ignore-scripts` en `.npmrc` (ningún paquete ejecuta código al instalarse).
- Acciones de GitHub fijadas por hash de commit.
- CI (GitHub Actions): cada pull request a `main` corre `npm audit` (bloquea si hay vulnerabilidades altas en lo que llega al teléfono o críticas en cualquier dependencia; las altas de herramientas de desarrollo quedan como aviso), formato y lint, pruebas, chequeo de tipos y compilación; al integrar en `main` se publica en GitHub Pages. Cada lunes, otro workflow repite la auditoría sin compilar ni publicar.
- `npm audit --omit=dev` (lo que llega al teléfono) da 0 vulnerabilidades. La auditoría completa da 4 moderadas de herramientas de desarrollo (`glob` y `minimatch`, vía `workbox-build`) y ninguna alta ni crítica.

## Desarrollo

Requiere Node 24 (`nvm use`, lee `.nvmrc`).

```
npm ci            # instala dependencias exactas
npm run dev       # servidor de desarrollo
npm test          # pruebas (puntuación, modelo, progreso, estado, botón atrás, ayuda, exportación e importación,
                  #   ajustes de tema y contraste de cada paleta, estadísticas, mapa de calor y marcas de mira)
npm run check     # chequeo de tipos
npm run lint      # formato (Prettier) y lint (ESLint)
npm run format    # aplica el formato de Prettier
npm run build     # compila a dist/
npm run paletas   # regenera src/estilos/paletas.css (solo al cambiar una semilla o añadir una paleta)
```

### Estructura

```
src/
  main.ts, App.svelte   arranque, navegación inferior y pantalla de error de almacenamiento
  pantallas/            una por destino: Configurar, Registro, Historial, Detalle, Estadisticas, Ajustes
  componentes/          piezas reutilizables (Barra y Marcador: la franja oscura; Diana, Teclado, Hoja, Grafico, Dialogo, Vacio…)
  lib/                  lógica sin interfaz, con pruebas *.test.ts al lado
    modelo.ts           tipos de datos, perfiles, validación, migración y cálculos
    progreso.ts         progreso del historial: grupos por distancia, diferencia y tendencia
    estadisticas.ts     filtros, totales, récords, puntos por zona y flechas por semana
    medallas.ts         medallas: cifras acumuladas, umbrales y niveles, y el texto del aviso al subir
    calor.ts            mapa de calor: posiciones por radio de diana, densidad, escala de color y descripción
    diana.ts            geometría y puntuación de las dianas World Archery
    estado.svelte.ts    estado de la app y acciones (guarda en almacen.ts)
    almacen.ts          IndexedDB (v2: sesiones y marcas de mira)
    mira.ts             marcas de mira: validación, fusión al importar y lógica de la perilla
    exportar.ts / importar.ts   CSV de ida y vuelta
    formato.ts, tema.ts formatos de número/fecha; tema: modo, contraste y paleta
    preferencias.svelte.ts  diana o teclado y pantalla encendida (localStorage `registro-tiro:preferencias`)
    encendida.ts        pantalla encendida durante la sesión (Screen Wake Lock); nunca lanza
    vibrar.ts           vibración sin errores donde no hay soporte
    transicion.ts       fundido entre destinos (View Transitions), directo sin soporte o con reducir movimiento
  estilos/              tema.css (Petróleo, generado por Material Theme Builder), paletas.css (las otras paletas,
                        generado), base.css (tokens del tablero y componentes) y fuentes.css
scripts/
  generar-paletas.mjs   genera paletas.css con @material/material-color-utilities; antes comprueba que
                        reproduce tema.css con la semilla de Petróleo (±1 por canal) y, si no, no escribe nada
```

Cambios en el formato de los datos guardados: subir `VERSION_DATOS` en `modelo.ts` y añadir el paso en `migrar()`.

## Formato del CSV

Una fila por flecha; los datos de la sesión y las notas se repiten en cada fila (RFC 4180, UTF-8).

| Columna                                                   | Significado                                                                                                |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `sesion_id`, `fecha`, `perfil`, `distancia_m`, `diana_cm` | Datos de la sesión (`perfil`: control/abierto/libre)                                                       |
| `rondas`, `flechas_por_ronda`, `total_sesion`             | Formato y total (en Libre: rondas tiradas y `flechas_por_ronda` vacío)                                     |
| `ronda`, `flecha`                                         | Posición en la hoja (desde 1)                                                                              |
| `valor`, `puntaje`, `es_x`                                | `X`/`10`…`1`/`M`; puntaje numérico (M = 0)                                                                 |
| `x_mm`, `y_mm`                                            | Impacto en mm desde el centro, x a la derecha, y hacia arriba; vacío si se ingresó a mano                  |
| `corregida`                                               | 1 si el valor se corrigió con el teclado después de registrarla; en ese caso `x_mm` y `y_mm` quedan vacíos |
| `notas_personales`, `notas_entrenador`                    | Notas de la sesión                                                                                         |

Al importar se valida cada línea: distancia de 1 a 150 m, de 1 a 36 rondas y de 1 a 12 flechas por ronda (en Libre, hasta 24 flechas por ronda y sin límite práctico de rondas), puntajes enteros de 0 a 10, `es_x` solo con 10, `es_x` y `corregida` solo 0 o 1, y rondas y flechas numeradas seguidas desde 1, sin repetir. La fecha se guarda en ISO. Máximo 10 MB por archivo.

Se usa CSV porque los navegadores basados en Chromium (Chrome, Brave) no permiten compartir archivos `.json`.

### CSV de marcas de mira

Archivo aparte (`tiro_marcas_<fecha>.csv`), para no cambiar el de sesiones; al importar se reconoce por su cabecera (no tiene `sesion_id`). Una fila por distancia:

| Columna       | Contenido                                           |
| ------------- | --------------------------------------------------- |
| `distancia_m` | Distancia en metros (entero)                        |
| `elevacion`   | Elevación de la mira, de 0 a 100, con punto decimal |
| `nota`        | Nota libre (deriva, viento…)                        |
| `actualizada` | Fecha y hora ISO del último cambio                  |

## Flujo de trabajo

1. Crear una rama desde `main`: `feature/<nombre>` o `fix/<nombre>`.
2. Hacer commits y subir la rama.
3. Abrir un pull request a `main`; esperar a que pase la verificación.
4. Integrar (merge) el PR; GitHub Actions publica la nueva versión.
5. En cada versión publicada, subir `version` en `package.json` (se muestra en Ajustes) y anotarla en `CHANGELOG.md`.
