# Cambios

## 0.12.3 — 2026-12-26

- Corrección: la gráfica de tendencia del Historial podía desaparecer y pedir «dos o más sesiones» aunque las hubiera.

## 0.12.2 — 2026-12-23

- Mantenimiento: sintaxis de Svelte al día; sin cambios visibles.

## 0.12.1 — 2026-12-23

- Corrección: la barra inferior parpadeaba al cambiar de pantalla (durante el fundido se veía el contenido de la pantalla por encima). También quedan quietos la franja de error y el aviso.

## 0.12.0 — 2026-12-22

- La pantalla no se apaga mientras haya una sesión en curso, también si miras el Historial o las Estadísticas entre rondas. Se puede cambiar en Ajustes → Sesión («Encendida» o «Normal»); si el teléfono no lo permite, Ajustes lo dice.
- Al completar una ronda de formato fijo, el teléfono vibra dos veces, «Guardar ronda» late y TalkBack anuncia «Ronda N completa, P puntos. Guárdala para seguir.». Con el teclado, el foco pasa a «Guardar ronda».
- La app recuerda si anotas con la diana o con el teclado.

## 0.11.0 — 2026-12-22

- Nuevo aspecto: las secciones de Ajustes, Configurar y Estadísticas van en bloques de color suave con títulos más marcados; la navegación y las barras de abajo tienen tono propio, y el destino activo crece al elegirlo.
- Anotar: la casilla de la flecha siguiente se rellena de color y late una vez al anotar, para verla a pleno sol. La leyenda y la ayuda de la diana se rehicieron, y la diana ya no obliga a desplazar con la ayuda abierta ni con el aviso de error de guardado (en pantallas pequeñas desplaza mucho menos).
- Movimiento suave: fundido al cambiar de pantalla, las hojas inferiores suben y la diana dibuja una onda donde marcas. Si el teléfono tiene activado «Quitar animaciones», no hay movimiento.
- Las pantallas vacías (Estadísticas, la Hoja de una sesión nueva y la libreta sin marcas) muestran una diana dibujada.
- Correcciones: el texto oculto que anuncia el error de guardado alargaba la página unos píxeles; la línea de tendencia del Historial ya no da un aviso de ancho negativo al abrirse.

## 0.10.0 — 2026-12-22

- Si no se puede guardar, una franja lo dice hasta que se guarde, con «Reintentar» (antes, un aviso de 3 s). Si lo que falló fue terminar la sesión, «Reintentar» la termina; la ronda a medias ya no se pierde.
- La app pide al navegador que no borre tus datos si el teléfono se queda sin espacio, también al abrirse. Ajustes muestra si el almacenamiento está protegido.
- La importación rechaza archivos dañados o editados fuera de formato (fechas, límites de la app, X que no vale 10, rondas o flechas repetidas o con huecos) y archivos de más de 10 MB, con un mensaje que dice qué falla y en qué línea. Los CSV exportados por la app entran igual.

## 0.9.1 — 2026-12-22

- Seguridad: la política de seguridad del contenido (CSP) vuelve a aplicarse en la app publicada. Desde el 12 de noviembre no se incluía por un cambio de formato en `index.html`; ahora la compilación falla si falta.
- Dependencias actualizadas, entre ellas la corrección crítica de `cross-spawn` (herramienta de desarrollo), que bloqueaba la publicación.
- Auditoría semanal automática de dependencias.

## 0.9.0 — 2026-12-01

- **Medallas** en Estadísticas: cinco logros de todo tu historial (Carcaj sin fondo, Fiel a la línea, Ojo de halcón, Sin descanso y Las grandes ligas), cada uno con cinco niveles de material, de Plástico a Oro. Cada medalla muestra cuánto falta para el siguiente nivel y, al tocarla, sus cinco umbrales. Al terminar una sesión que sube un nivel, el aviso lo dice, con «Ver» para ir a las medallas.

## 0.8.1 — 2026-11-29

- Corrección: tocar la pantalla para saltar la animación de inicio ya no pulsa también «Empezar sesión» (empezaba una sesión sin querer). La animación se salta al levantar el dedo.

## 0.8.0 — 2026-11-26

- **Libreta de marcas de mira**: la elevación de la mira y una nota para cada distancia, aparte de las sesiones. Se ajusta con una **perilla** (se gira con el dedo; también con − y + o escribiendo el valor), de 0 a 100 en pasos de 0,1. Durante la sesión se abre desde el menú ⋮ de Anotar, con la marca de la distancia en curso arriba; también se abre desde Ajustes, que muestra solo un resumen (cuántas distancias y cuáles). Borrar una marca pide confirmación.
- Ajustes: «Exportar sesiones y marcas» entrega también un CSV de marcas, e «Importar copia» acepta los dos archivos; de cada distancia se queda la marca más reciente.

## 0.7.0 — 2026-11-26

- Botón atrás de Android: desde Historial, Estadísticas o Ajustes vuelve a Sesión en vez de salir de la app; solo sale desde Sesión. Los menús, diálogos y el detalle de una sesión se siguen cerrando primero.

## 0.6.0 — 2026-11-18

- Nueva pestaña **Estadísticas** en la navegación (la app sigue abriendo en Sesión). Con filtros de periodo y distancia muestra: sesiones, flechas y promedio por flecha; récords (mejor sesión y mejor ronda según el porcentaje del máximo, desde 36 y 3 flechas; más X y más 10+X en una sesión); un **mapa de calor** de la agrupación sobre una diana en grises, con los colores de la diana de negro a blanco (con menos de 30 flechas marcadas se ven los impactos), el centro del grupo y la zona con más impactos; puntos por zona; y flechas por semana de las últimas 12 semanas.
- La navegación pasa a cuatro destinos; sus textos van a 13 px para que quepan.

## 0.5.0 — 2026-11-18

- Ajustes: nuevo control **Color** para elegir el color de la app entre Petróleo (el de siempre, predeterminado), Bosque, Violeta y Grafito. Se combina con el modo y el contraste; la franja de arriba y la barra de estado toman el color elegido. Los colores de la diana, el ícono y la pantalla de bienvenida no cambian.

## 0.4.2 — 2026-11-17

- Corrección: con una ronda de muchas flechas en la Hoja (Libre), la página se ensanchaba; los diálogos salían desplazados y cortados y la navegación inferior desaparecía.

## 0.4.1 — 2026-11-17

- Rondas completas: «Terminar y guardar» e «Ir a las notas» van uno sobre otro a todo el ancho; antes «Terminar y guardar» se salía de la tarjeta y su ícono se aplastaba. Ningún botón encoge ya su ícono.
- Resumen de la Hoja y tablero del Detalle: el rótulo es «Total» y las flechas van debajo de la cifra («9 flechas»); antes se cortaban.

## 0.4.0 — 2026-11-17

- Nuevo estilo **Marcador deportivo** en toda la app: franja oscura arriba con las cifras grandes en Barlow Condensed (incluida en la app, sin fuentes externas), rótulos en mayúsculas, botones y casillas cuadrados con borde grueso y el amarillo de la diana como acento. La barra de estado del teléfono toma el color de la franja.
- Anotar: el tablero muestra la ronda, los puntos de esta ronda y el total de las rondas guardadas; las pestañas van en la franja. Las flechas, en casillas cuadradas (el hueco siguiente resaltado); la diana ocupa todo el ancho que permite la pantalla sin desplazar; teclado de 3 × 4 teclas de hasta 76 px. El resumen de la pestaña Hoja cuenta solo las rondas guardadas, como «Sesión» en el tablero.
- Nueva sesión: el tablero muestra el formato, las flechas y el máximo mientras eliges; aviso si la distancia no es válida; «Empezar sesión» siempre a la vista.
- Historial: el progreso pasa a la franja (promedio de la última sesión, diferencia con la anterior y tendencia de las últimas 12 sesiones por distancia, con selector de distancia). Lista con el total destacado.
- Detalle: ◀ ▶ para recorrer las rondas en la diana; puntos por ronda en barras, con la ronda elegida en amarillo y resaltada en la hoja.
- Ajustes: la franja muestra cuántas sesiones y flechas hay guardadas.
- La M (fallo) tiene un color propio, igual en tema claro y oscuro.

## 0.3.1 — 2026-11-13

- Anotar: la ronda actual va en un panel con la suma destacada a la derecha; la flecha nueva aparece con una animación breve.
- Corrección: al cambiar de pestaña se marcaba también la otra.

## 0.3.0 — 2026-11-12

- Anotar: la ronda actual pasa a una tira compacta y Deshacer / Guardar ronda a una barra fija de botones de 56 px sobre la navegación; la diana completa se ve sin desplazar en un teléfono de 390×844.
- El cambio entre diana y teclado es un ícono en la barra superior; título «Ronda 3/6» y pestañas **Anotar** y **Hoja**.
- La ayuda de la diana se muestra sola durante las primeras 12 flechas y después con el botón ⓘ.
- Aviso «Ronda 3 guardada · 54 pts» con **Deshacer**, que devuelve la ronda a la ronda en curso.
- Botón atrás de Android: cierra menú, diálogos, editor de ronda y detalle antes de salir de la app.
- Diana: el centro del grupo y la flecha seleccionada se dibujan en blanco con borde oscuro, visibles sobre cualquier anillo.
- Historial: separadores por mes, distancia como etiqueta y progreso plegable con tendencia. Al volver de una sesión, la lista sigue donde estaba.
- Detalle: compartir pasa a un ícono en la barra superior.
- Colores: lo seleccionado en azul petróleo medio (contenedor primario); resumen, totales e insignia en azul petróleo oscuro; números sobre rojo en negrita; anillo blanco con borde más oscuro; Deshacer con contorno.
- Tarjetas con esquina de 16 px y teclado de 64 px.
- Corrección: el indicador de la pestaña seleccionada no se veía.

## 0.2.0 — 2026-11-12

- Importar sesiones desde el CSV exportado (Ajustes), sin duplicar las que ya están.
- Si el almacenamiento del navegador falla: pantalla de error con «Reintentar» al abrir y aviso al guardar o borrar; una sesión que no se pudo guardar no pasa al historial.
- Las notas pendientes se guardan al pasar la app a segundo plano.
- Configuración y ajustes guardados validados al leerlos; migración de datos preparada para futuros cambios de formato.
- El menú de la sesión se cierra al tocar fuera o con Escape.
- Código: componentes Barra y Teclado, formatos compartidos, Prettier y ESLint en el CI, más pruebas (estado e importación).
- Dependencias al día (vite-plugin-pwa 2, svelte 5.57.3…) y Node 24 fijado con `.nvmrc`.

## 0.1.0 — piloto (octubre de 2026)

- Perfiles Control, Abierto y Libre; distancia y diana de 122, 80 o 40 cm.
- Registro en la diana (lupa fija, zoom con dos dedos, regla de la línea) o con teclado.
- Edición de rondas guardadas, notas personales y del entrenador, exportación CSV.
- Historial con gráficos de progreso y de puntos por ronda; ronda resaltada en la diana.
- Animación de entrada desde la pantalla de inicio de Android.
