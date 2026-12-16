# Matemática en práctica

## Laboratorio React (sin sustituir la aplicación publicada)

Con Node 24 y npm, desde la raíz:

```sh
npm ci
npm run check
npm run preview
```

Abrí `http://localhost:4173/` para probar el compilado. `npm run dev` inicia Vite con recarga automática; `npm start` conserva el sitio original. Cada puerto tiene almacenamiento independiente.

- Editá [perfiles.json](./src/perfiles.json) con `id` estable y único, `codigo` único, `alias`, `activo` y `programas` (uno o más entre `acredita`, `ct`, `ctq`). El primero se abre al ingresar. Los códigos son públicos, no contraseñas. No cargues información privada.
- El cuaderno React usa las mismas 6 unidades de CT y 4 de CTQ que la aplicación original. El selector muestra el avance por unidad en la práctica y en **Mi progreso**. Cada respaldo incluye todas las unidades de la materia.
- En [subjects.js](./js/subjects.js) cada materia define su PDF y sus `units`. Cada unidad tiene página, introducción y actividades (`tasks`) con identificadores estables y únicos en la materia, consignas, pistas, modelos y, para corrección automática, `interval` o `accepts`. Para Acredita se conserva el banco original. Elegir un tema abre esa actividad del bloque del módulo.
- La sesión dura una pestaña. El progreso se separa por perfil y programa, con un bloque por módulo. No se importa automáticamente el historial compartido anterior. En **Mi progreso** exportá cada programa por separado. Importar exige el mismo perfil y programa, JSON versión 1, máximo 4 MB y confirmación de reemplazo. Los archivos incluyen respuestas; no los publiques.
- `npm run check` ejecuta pruebas de contenido, perfiles y motor, TypeScript y compilación. Para una futura publicación en Pages, validar con `npm ci` y `npm run check` y publicar solo `dist/` mediante Actions tras aprobación. Se usan rutas relativas y hash. La rama de prueba no cambia el despliegue. Verificá las [condiciones de Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) antes de publicar.

### Matemática CT en el laboratorio

Para probar el tutor, ingresá con `PRUEBACT` (perfil público de prueba, no una contraseña)
y abrí **Paso a paso** o **Practicar** → **Pedir pista con IA**. El **Tutor de IA**
muestra fórmulas con KaTeX en línea y en bloque. Usá una cuenta de
Supabase Auth habilitada por el docente. La sesión del tutor solo se mantiene en memoria.
Revisá el texto antes de confirmar el envío: solo se mandan programa, unidad, consigna y
los textos del intento o pregunta que elijas compartir. Usá ejercicios ficticios sin datos
personales. Cada consulta puede generar gastos y se descuenta de las 100 diarias por cuenta.
La ayuda recibida cuenta como pista, no corrige ni modifica el puntaje. No hay IA en
Desafiarme, Evaluarme, CTQ ni Acredita. Las pistas locales funcionan sin iniciar sesión.
Al terminar usá **Salir del tutor** y cerrá el perfil local. No compartas el perfil
de prueba en un mismo navegador si querés mantener separados los progresos.

**Práctica con IA** es una modalidad extra de las seis unidades de CT. Generá una
consigna, resolvela en papel y adjuntá entre una y cuatro fotos sin nombres ni caras
(JPG, PNG o WebP de hasta 15 MB cada una). Se comprimen en el navegador. Revisá el
orden antes de confirmar el envío. Generar y revisar usan dos consultas en total.
La devolución puede incluir una nota orientativa sobre 10; no se guarda en el
progreso ni en los respaldos. Cambiar de unidad o salir descarta esta práctica.

Con CT asignada, el escritorio recomienda repasar respuestas incorrectas o trabajar la primera actividad pendiente. La meta semanal cuenta actividades distintas comprobadas desde el lunes local. El avance del cuaderno incluye las 36 actividades originales; comparar un desarrollo no es un acierto automático.

Cada unidad tiene teoría, un ejemplo, una gráfica manipulable y un editor de LaTeX temporal. **Paso a paso** ofrece seis variantes con pistas, **Desafiarme** tres sin ayuda y **Evaluarme** un simulacro de tres problemas con devolución al entregar los nueve pasos. Son variantes deterministas de un procedimiento por unidad, no un examen exhaustivo. Se guardan por separado en el mismo respaldo de CT. No cambies los parámetros ni los identificadores de las variantes ya publicadas.

Para revisar una clase, pedile a la estudiante el JSON de **Mi progreso → Exportar JSON**. Con el mismo perfil, en **Panel docente** podés leerlo localmente sin restaurarlo ni sobrescribir nada. Abrí los detalles necesarios antes de imprimir o guardar como PDF. El panel no está protegido por una cuenta docente; no hay sincronización ni IA. Tratá el respaldo como privado.

## Aplicación original

Aplicación estática e independiente para practicar resolución de problemas matemáticos con una dinámica inspirada en los ejemplos de Acredita EMS. No pertenece a ANEP ni a SEA, no reproduce sus recursos gráficos y no entrega una calificación oficial.

## Qué incluye

- Módulo A: **60 ejercicios originales**, diez variantes por cada una de seis posiciones.
- Módulo B: **100 ejercicios originales**, veinte variantes por cada una de cinco posiciones.
- Módulo C: **80 ejercicios originales**, veinte variantes por cada una de cuatro posiciones.
- Pantalla de acceso simple con palabras clave configurables y cierre de sesión. Los módulos y «Mi progreso» no se muestran antes de ingresar una palabra habilitada.
- Cada intento elige **una variante aleatoria por posición**. En A se conserva esta estructura:
  1. Precios y sistemas de ecuaciones: dos menús desplegables.
  2. Porcentajes sucesivos: opción múltiple.
  3. Visualización espacial: opción múltiple con ilustraciones.
  4. Áreas y aprovechamiento: opción múltiple con desarrollo del envase.
  5. Modelos lineales: gráfica y opción múltiple.
  6. Comparación de tendencias: respuesta escrita con justificación.
- Dos pistas progresivas por ejercicio y comprobación opcional. Ante un error, orientación específica de la opción y una pregunta para revisar, sin mostrar la respuesta correcta. El planteo completo aparece al acertar.
- Navegación hacia atrás, borrado y revisión antes de finalizar; se puede finalizar con actividades sin responder.
- Resultado automático sobre **cinco actividades cerradas** en A y B, y **cuatro en C**. A añade una sexta actividad escrita de autoevaluación. Las actividades de varios menús cuentan una sola vez y requieren acertar todos sus campos.
- Recorrido de aprendizaje por actividad: primera respuesta comprobada, reintentos con respuestas diferentes y pistas consultadas antes de la primera comprobación. Un resumen separa aciertos iniciales sin pistas, con pistas y después de revisar, sin penalizar la ayuda.
- **Mi progreso:** historial local de bloques finalizados, con fechas, resultados, ayudas, refuerzos y resumen por tema. Empezar otro intento conserva los resúmenes anteriores.
- Refuerzo opcional después de corregir un error: otra variante del mismo tipo con datos distintos, guardada por separado y sin modificar la cantidad de actividades ni el puntaje principal.
- La respuesta escrita recibe preguntas de reflexión. El modelo y la rúbrica de **autoevaluación** solo se muestran al abrir una comparación explícita: no se pretende corregir lenguaje natural automáticamente.
- Progreso, combinación sorteada y resultados guardados en `localStorage`, solo en ese navegador y origen. Un nuevo intento reemplaza al anterior, previa confirmación. No hay cuentas, analítica ni envío de respuestas.
- Diseño adaptable a celulares, navegación por teclado, controles nativos y gráficas SVG propias sin recursos externos.
- Razonamientos con LaTeX: fracciones, sistemas, potencias y desigualdades mediante KaTeX local, con MathML para accesibilidad. Se mantienen las reglas de mostrar el desarrollo solo al acertar y no resolver los errores.
- A, B y C están disponibles.
- [Página de orientaciones](./orientaciones.html) con síntesis propia de la sección 3 de ANEP y acceso a la fuente oficial completa. No es una transcripción; distingue los contenidos oficiales del alcance parcial de la app.

Las variantes se sortean de manera independiente. Los ejercicios de áreas y de tendencias incluyen todos sus propios datos: no dependen de la variante elegida en otra posición. Un nuevo intento puede repetir ejercicios; no se garantiza una combinación distinta.

### Configurar las palabras de acceso

Editá `profiles` en [js/access.js](./js/access.js). Las palabras se definen en mayúsculas. Solo se aceptan coincidencias completas; se ignoran espacios externos y diferencias de mayúsculas.

- `MARIA` y `GUSTAVO` siguen compartiendo Acredita y su historial local anterior.
- `CAROLINA` abre un [cuaderno](./js/notebook.js) con seis actividades por unidad, pistas, soluciones explicadas y autoevaluación. El selector muestra el avance de cada unidad y enlaza desde la lección a la página correspondiente del programa en [docs](./docs/). Incluí ambos PDF al publicar.
  - CT (36 actividades): números reales, funciones y gráficos, límites, continuidad, derivadas e integrales.
  - CTQ (24 actividades): matrices y determinantes, álgebra vectorial, cónicas y demostraciones en geometría.
  - Al ampliar `units`, usá identificadores de actividad únicos en toda la materia: todas sus unidades comparten el mismo guardado local.
- Para otra persona, copiá la entrada del cuaderno con una palabra nueva, un `id` único, un `title` y las materias de [js/subjects.js](./js/subjects.js) en el orden deseado. Cada combinación de perfil y materia guarda borradores y comprobaciones en `matematica-cuaderno-v1:<id>:<materia>`. Conservá los identificadores de las actividades para mantener el progreso.
- `view` permite cargar otra interfaz que exporte `mount(root, profile, warn)`. Los textos abiertos se comparan con modelos, sin calificación automática ni envío a servicios de IA.

La sesión se guarda en `sessionStorage` con la clave `matematica-acceso-v1`, se conserva al recargar la pestaña y se elimina con **Cerrar sesión**. Al volver a cargar se comprueba que la palabra guardada siga en la lista. Si el navegador no permite guardar la sesión, se avisa y el acceso vale solo en la página actual; no se promete conservarlo al recargar. Si falla el cierre guardado, se muestra un error y no se anuncia un cierre exitoso.

Sin acceso o desde un cuaderno, no se abre el historial mediante `#progreso` ni se solicita el banco de Acredita. Cerrar sesión **no borra** el progreso, que pertenece al navegador y origen.

**No es autenticación segura ni protege archivos.** La lista es pública en el JavaScript, el control puede eludirse desde las herramientas del navegador y el JSON sigue siendo descargable por su URL. No uses contraseñas reales ni secretos en ese arreglo. Para restringir de verdad el contenido hace falta validación del lado del servidor o una plataforma de autenticación con protección del contenido.

### Banco ampliado del módulo A

Las seis posiciones mantienen su estructura y ahora tienen diez variantes cada una:

| Posición | Variantes | Situaciones |
| --- | --- | --- |
| Sistemas de ecuaciones | 10 | Panadería, papelería, entradas, feria, alquiler de mobiliario, cantina, mercería, piscina, cooperativa y alojamiento. |
| Porcentajes sucesivos | 10 | Pérdidas de masa, descuentos consecutivos, evaporación y filtrado. Se distingue qué cantidad es la base de cada porcentaje. |
| Visualización espacial | 10 | Caras vecinas y opuestas, marcas que no pueden duplicarse y cierre del recorrido alrededor de la base. |
| Áreas y aprovechamiento | 10 | Diferentes bases, paredes, techos y láminas; inventario de piezas, áreas triangulares y redondeo de porcentajes. |
| Modelos lineales | 10 | Metas de ventas, préstamos, reciclaje, reparaciones y alquileres; pendientes enteras o decimales y primer año que supera una meta. |
| Argumentación | 10 | Rectas paralelas, cruces, valores iniciales iguales, distinta rapidez de crecimiento y modelos decrecientes con dominio limitado. |

Se conservan los 18 ejercicios iniciales con sus identificadores y respuestas, para no romper los intentos guardados. Las variantes nuevas usan los sufijos `-4` a `-10`. Tras corregir un error hay nueve variantes alternativas para el refuerzo de esa posición; solo se selecciona una y se conserva al retomarla.

Cada variante nueva incluye dos pistas y una explicación completa. Las preguntas cerradas tienen orientación para todas sus opciones incorrectas; las escritas tienen preguntas de reflexión y rúbrica, sin corrección automática. El material es propio e inspirado en la estructura de los ejemplos, no una réplica oficial.

### Banco del módulo B

El ejemplo compartido tiene **cinco actividades**, y la app respeta esa cantidad:

| Posición | Variantes | Formato y contenido |
| --- | --- | --- |
| Tasación | 20 | Opción múltiple: expresión lineal con precio por superficie y adicionales fijos, usando una tabla sin intervalos solapados. |
| Ingresos | 20 | Opción múltiple: extremos de ocupación, tarifa y plazo; recuperación segura, posible o imposible dentro del modelo. |
| Afirmaciones cuadráticas | 20 | Cuatro menús Verdadero/Falso sobre altura de pelota, separación vertical y ubicación del aro. |
| Vértice y crecimiento | 20 | Dos menús: máximo antes, al o después del defensor; trayectoria subiendo, en el máximo o bajando. |
| Promedio y dispersión | 20 | Nube de puntos propia y opción múltiple: comparar todos los partidos de dos períodos mediante promedio y rango. |

Se conservan los identificadores, datos y respuestas de las primeras diez variantes de cada posición. Las nuevas usan los sufijos `-11` a `-20`, por lo que los intentos guardados siguen siendo compatibles. Cada ejercicio tiene dos pistas, orientación ante los errores y solución desarrollada al acertar, igual que en A. El refuerzo dispone de diecinueve alternativas de la misma posición.

Las tablas y gráficas se generan dentro de la app y se alojan con el proyecto. Los datos deportivos son ficticios. Los puntos superpuestos se ven más oscuros y una tabla desplegable permite leer los partidos de los períodos comparados sin depender de la imagen.

La trayectoria representa el **centro de la pelota como un punto**. Coincidir con la coordenada del aro no demuestra un enceste real sin tocarlo: no se modelan el radio del balón ni todos los efectos físicos. Las claves se calculan con las funciones y los datos, no con las opciones seleccionadas en las capturas.

Para regenerar únicamente B:

```powershell
npm run bank:b
```

La fuente reproducible está en [scripts/build-module-b.js](./scripts/build-module-b.js). El comando actualiza solo B dentro del JSON, sin reformatear A ni tocar C. **Sobrescribe los cambios manuales de B**: para mantener la prueba de reproducibilidad, editá sus perfiles o plantillas y regenerá. La web consume el JSON ya preparado; este comando no es necesario para desplegar ni practicar.

### Banco del módulo C

Se mantiene la estructura de **cuatro actividades** de los ejemplos compartidos, con consignas propias y veinte variantes por posición:

| Posición | Variantes | Formato y contenido |
| --- | --- | --- |
| Ordenamientos | 20 | Opción múltiple: filas de personas distintas, puestos reservados y parejas que deben quedar juntas. |
| Probabilidad | 20 | Respuesta numérica porcentual: selección sin reposición, grupos equiprobables y composición exacta del equipo. Incluye sucesos imposibles y seguros. |
| Baldosas | 20 | Opción múltiple: área rectangular, cobertura deducida de precios por caja y por metro cuadrado, y compra mínima de cajas enteras. |
| Consumo | 20 | Opción múltiple: reconstruir el consumo de un mes a partir de dos promedios y sus respectivos períodos. |

Cada ejercicio tiene dos pistas, orientación ante errores y solución desarrollada al acertar. Se usan tablas propias accesibles para los sorteos, las ofertas y los consumos; no se incorporan las fotografías ni los anuncios de las capturas.

El porcentaje se escribe entre 0 y 100, sin el símbolo `%`; admite coma o punto decimal. Cuando no es exacto se pide redondear a dos decimales. Por ejemplo, una probabilidad de 0,2 se responde como `20`, no `0,2`. Los formatos equivalentes (`20`, `20,00`, `20.0`) cuentan como la misma entrega, sin convertir un resultado incorrecto en correcto por redondearlo automáticamente. Las entradas incompletas se guardan al navegar; al comprobar se avisa si el formato no es válido y, si no se corrigen antes de finalizar, cuentan como sin responder. El historial y los refuerzos incluyen la actividad numérica en el puntaje sobre cuatro.

En baldosas se calcula por superficie, suponiendo que se aprovechan los recortes y no hay desperdicio ni reserva adicional. Se explicita este supuesto para no confundir el cálculo con una planificación real de cortes. Un cociente entero no requiere una caja extra.

Para regenerar únicamente C:

```powershell
npm run bank:c
```

La fuente está en [scripts/build-module-c.js](./scripts/build-module-c.js). Como en B, editá los perfiles o las plantillas y regenerá: **se sobrescriben las ediciones manuales de C**. Ambos comandos usan [scripts/write-module.js](./scripts/write-module.js), que valida el banco y sustituye solo el módulo correspondiente, sin reformatear los otros.

## Primer intento, reintentos y refuerzo

Una respuesta se registra cuando está completa y se pulsa **Comprobar respuesta** o se entrega al finalizar el bloque. En la actividad escrita se registra al consultar la guía o al finalizar, pero no recibe una evaluación automática. Escribir, elegir y cambiar opciones, navegar o borrar **no cuenta como un intento comprobado**.

La primera respuesta registrada es una instantánea: no cambia al corregir o borrar la respuesta actual. Repetir la comprobación de la misma respuesta consecutiva no aumenta el contador; cambiarla, comprobar otra y volver a la anterior sí registra otra entrega. Finalizar nuevamente sin cambios tampoco duplica el último intento.

El resumen de aprendizaje incluye solo las actividades cerradas (cinco en A/B y cuatro en C):

- **Primer intento sin pistas:** la primera respuesta comprobada fue correcta y no había pistas, orientación ni solución consultadas antes.
- **Primer intento con pistas:** fue correcta en la primera comprobación, después de consultar pistas.
- **Resuelta después de revisar:** ahora está correcta, pero la primera comprobación fue incorrecta o ya había exposición previa a una orientación o solución.
- **Para seguir practicando:** la respuesta actual es incorrecta o está vacía, aunque haya existido un acierto anterior.
- **Sin registro inicial:** la respuesta actual es correcta, pero el intento proviene de una versión anterior o no tiene datos suficientes para atribuir un primer intento.

El puntaje siempre describe las respuestas actuales, sobre el total de actividades cerradas del módulo. Consultar ayudas no descuenta puntos. «Sin pistas» solo describe las ayudas observables de la app: no permite saber si hubo apoyo externo ni implica dominio de todo un tema. Las pistas que se ven después de la primera comprobación no reescriben su registro inicial.

Cuando se corrige una actividad que antes se comprobó incorrectamente, se ofrece un refuerzo usando **otra variante de la misma posición del banco**. Es opcional; las actividades escritas no ofrecen refuerzo automático. La variante se sortea una sola vez por actividad y se conserva al salir y volver. Tiene sus propias respuestas, pistas y comprobaciones; no cambia la combinación ni el puntaje del bloque principal. Se puede consultar su devolución con las mismas reglas: preguntas ante el error y desarrollo al acertar.

El primer acierto del refuerzo sin sus propias pistas permite observar cómo se resolvió ese nuevo problema después de estudiar el original, no certificar aprendizaje permanente. Si una posición solo tiene una variante, no se ofrece un refuerzo inventado.

Los progresos anteriores se conservan, pero se identifican como registros parciales: no se reconstruyen ni se atribuyen primeros intentos que no fueron observados. **Borrar una respuesta no borra su recorrido**. Iniciar otro intento reemplaza el intento editable y sus refuerzos, pero conserva el resumen de los bloques finalizados en «Mi progreso».

## Mi progreso

Accedé desde la cabecera, la portada o los resultados. También podés abrir [index.html#progreso](./index.html#progreso).

- Cada intento tiene una identidad propia y una fecha de inicio. Al finalizar se archivan sus seis actividades en A, cinco en B o cuatro en C; el puntaje automático es sobre cinco en A/B y cuatro en C.
- Volver a finalizar el mismo bloque actualiza su última entrega: **no crea un bloque duplicado**. Su primera fecha de entrega registrada se conserva.
- Las ediciones principales que aún no se volvieron a finalizar no cambian la entrega archivada. Los refuerzos y los criterios de autoevaluación escrita sí se actualizan por separado.
- Los registros guardan resultados, primeros resultados observados, cantidad de comprobaciones, pistas y estado del refuerzo. **No copian las respuestas escritas, las soluciones ni el banco completo**.
- El resumen por tema agrupa cada posición dentro de su módulo. Usa los resultados archivados, sin recalcularlos con versiones nuevas del banco. Muestra cuántas variantes distintas se practicaron para no confundir repeticiones con transferencia.
- La argumentación escrita conserva su condición de autoevaluación y nunca se incluye en el puntaje automático. La respuesta porcentual numérica de C sí se corrige automáticamente.
- Un resultado previo que siga siendo el intento actual puede recuperarse con fecha de entrega desconocida. Se registra cuándo se guardó el resumen, pero **no se inventa cuándo se hizo el bloque**. Los intentos ya reemplazados antes de esta función no se pueden recuperar.

El historial usa la clave `matematica-historial-v1` de `localStorage`, separada de `matematica-practica-v1` para el intento actual. Solo existe en ese navegador, perfil y origen; no se sincroniza entre dispositivos ni se envía a un servidor. Borrar datos del sitio o cambiar de dominio puede hacer que deje de estar disponible. No se eliminan registros automáticamente para imponer un cupo.

### Borrar el historial

«Borrar historial» pide confirmación y elimina todos los resúmenes, **sin borrar el intento editable actual**. Ese intento queda marcado para que el historial no reaparezca al recargar o al iniciar otro bloque. Si se vuelve a finalizar explícitamente, se archiva otra vez.

El borrado no se puede deshacer. Si el navegador no permite guardar la marca de exclusión o escribir el historial vacío, se muestra un error y no se anuncia un borrado exitoso.

### Fallos de almacenamiento

Si el historial está dañado o tiene otra versión, no se sustituye silenciosamente por uno vacío: «Mi progreso» muestra el error y permite borrarlo explícitamente. El intento actual sigue funcionando de forma independiente.

Si se agota el almacenamiento o falla una escritura, se informa y el intento actual se conserva mientras sea posible. No se permite reemplazar un bloque finalizado cuyo resumen no se pudo archivar: primero hay que volver a finalizar para reintentar o resolver el problema del historial. Esto evita mostrar un éxito que en realidad perdería el bloque.

## Usar localmente

Requiere Python 3 para el servidor de ejemplo. Desde la raíz:

```powershell
python -m http.server 8080
```

Abrí <http://localhost:8080>. También podés usar `npm start` o un servidor estático como Live Server.

**No abrir mediante doble clic (`file://`)**: la carga del JSON mediante `fetch` y los módulos JavaScript requieren un servidor HTTP. Para usar o publicar el contenido ya preparado no hay compilación ni dependencias que instalar: KaTeX y sus fuentes están incluidos en [vendor/katex](./vendor/katex/).

## Publicar en GitHub Pages

1. Subí el contenido del proyecto a tu repositorio, conservando `index.html` en la raíz.
2. En GitHub entrá en **Settings → Pages**.
3. Elegí **Deploy from a branch**, la rama que contiene la app y la carpeta **/(root)**.
4. Guardá y esperá a que GitHub publique el sitio.

Si el repositorio es `Domingo1987/acredita`, la dirección habitual es <https://domingo1987.github.io/acredita/>. La disponibilidad y la URL definitiva se confirman en Settings → Pages. No hace falta un backend ni un proceso de build. Las rutas son relativas, por lo que funcionan también bajo el subdirectorio del repositorio.

No incluyas información privada en el banco: tanto las preguntas como sus soluciones son archivos públicos descargables. Esto es una herramienta de aprendizaje, no un sistema de evaluación segura.

## Dónde se alojan las imágenes y las fórmulas

Las figuras del envase, las opciones de caja y las gráficas **no son archivos PNG ni imágenes de un servicio externo**. [js/visuals.js](./js/visuals.js) dibuja SVG directamente dentro de la página usando los valores del JSON. El navegador los genera en cada renderizado. Al publicar, el código y los datos se sirven desde tu propio sitio de GitHub Pages; no hace falta alojamiento adicional para imágenes.

KaTeX funciona de la misma manera local en cuanto a alojamiento: su JavaScript, CSS y fuentes se sirven desde [vendor/katex](./vendor/katex/). No se usan CDN, fuentes remotas ni servicios para convertir las fórmulas en imágenes. El resultado es HTML y MathML, no una captura.

La copia de KaTeX conserva su licencia MIT. Para restaurar o regenerar sus archivos desde la versión fijada en el proyecto:

```powershell
npm ci
npm run vendor:math
```

Publicá también los archivos de `vendor`, incluida la carpeta `fonts` y la licencia. `node_modules` no se publica. Si el motor matemático no puede cargar, se avisa y los ejercicios siguen disponibles con las fórmulas como texto LaTeX. Una fórmula inválida muestra un aviso visible y queda registrada en consola.

## Archivos

- [index.html](./index.html): entrada de la aplicación.
- [orientaciones.html](./orientaciones.html): preparación y enlace a las orientaciones oficiales.
- [styles.css](./styles.css): presentación y diseño responsive.
- [js/app.js](./js/app.js): pantallas, eventos y persistencia.
- [js/access.js](./js/access.js): palabras habilitadas y sesión de acceso visual.
- [js/core.js](./js/core.js): validación del banco, sorteo, corrección y restauración.
- [js/visuals.js](./js/visuals.js): diagramas y gráficas SVG locales.
- [js/math.js](./js/math.js): formato seguro de razonamientos con LaTeX.
- [js/history.js](./js/history.js): resúmenes persistentes y agregación por tema.
- [js/history-view.js](./js/history-view.js): vista de «Mi progreso».
- [vendor/katex](./vendor/katex/): biblioteca, fuentes y licencia distribuidas con el sitio.
- [scripts/vendor-math.js](./scripts/vendor-math.js): preparación de los recursos locales.
- [scripts/build-module-c.js](./scripts/build-module-c.js): perfiles y plantillas reproducibles de C.
- [scripts/write-module.js](./scripts/write-module.js): actualización de un solo módulo sin reformatear los demás.
- [data/activities.json](./data/activities.json): módulos y ejercicios editables.
- [tests/core.test.js](./tests/core.test.js): pruebas del motor y de las respuestas matemáticas.
- [tests/access.test.js](./tests/access.test.js): palabras válidas, sesiones, cierre, conservación del progreso y fallos de almacenamiento.
- [tests/learning.test.js](./tests/learning.test.js): registro de primeros intentos, migración y aislamiento de los refuerzos.
- [tests/history.test.js](./tests/history.test.js): conservación de bloques, fechas, revisiones sin duplicados, resúmenes por tema y privacidad de los datos guardados.
- [tests/module-b.test.js](./tests/module-b.test.js): cálculos de B, combinaciones de menús, ilustraciones e historial mixto.
- [tests/module-c.test.js](./tests/module-c.test.js): cálculos de C, formatos numéricos, redondeo, refuerzo e historial de los tres módulos.

## Agregar ejercicios en JSON

Editá [data/activities.json](./data/activities.json). Cada módulo tiene `id`, `title`, `description`, `status` y `slots`. `slotTypes` declara el tipo y la cantidad de posiciones. A conserva por compatibilidad el contrato implícito `["select","choice","choice","choice","choice","open"]`; B declara `["choice","choice","select","select","choice"]`; C declara `["choice","numeric","choice","choice"]`. Un módulo disponible usa `status: "ready"` y tantas posiciones como tipos declare. Cada posición tiene `title` y `questions`. Se elige una variante al azar por posición, con igual probabilidad para cada una.

Cada actividad necesita un `id` **único en todo el banco**, `type`, `title`, `prompt` (lista de párrafos de texto plano), `hints` (lista no vacía) y `explanation`. No se admite HTML en los textos: se muestran escapados.

Ejemplo de una variante para la segunda posición (`choice`):

```json
{
  "id": "a-porcentaje-4",
  "type": "choice",
  "title": "Otra receta",
  "prompt": [
    "Una preparación necesita 320 g de alimento cocido. La limpieza elimina el 20 % y la cocción otro 20 % de la masa ya limpia.",
    "¿Cuánto alimento se necesita al principio?"
  ],
  "options": [
    {"id": "a", "label": "400 g"},
    {"id": "b", "label": "450 g"},
    {"id": "c", "label": "500 g"},
    {"id": "d", "label": "550 g"}
  ],
  "answer": "c",
  "errorFeedback": {
    "a": {
      "reason": "Esta elección puede salir al recuperar una sola de las dos pérdidas.",
      "calculation": "400 × 0,8 × 0,8 = 256 g, no los 320 g pedidos.",
      "question": "¿Tu planteo deshace ambas etapas o solo una?"
    },
    "b": {
      "reason": "La masa elegida resulta insuficiente al comprobar las dos reducciones.",
      "calculation": "450 × 0,8 × 0,8 = 288 g.",
      "question": "¿Qué parte se conserva en cada etapa y cómo se encadenan esas partes?"
    },
    "d": {
      "reason": "La elección produce más cantidad que la solicitada.",
      "calculation": "550 × 0,8 × 0,8 = 352 g.",
      "question": "¿Cómo podrías deshacer exactamente las dos transformaciones, en vez de estimar una masa mayor?"
    }
  },
  "hints": [
    "Cada etapa conserva el 80 %.",
    "Dividí 320 entre 0,8 × 0,8."
  ],
  "explanation": "320 ÷ 0,64 = 500 g."
}
```

### Formatos de respuesta

- `select` sin `selectMode` (precios de A): dos campos con `id`, `label`, `options` y `answer`. Los identificadores de opciones son **cadenas numéricas**, como `"60"`. Necesita `errorFeedback` y dos comprobaciones en `verification`, por ejemplo `[{"quantities":[4,6],"total":360},{"quantities":[2,4],"total":200}]`. Las cantidades siguen el orden de los campos; se comprueban los precios elegidos, nunca se sustituyen los correctos.
- `select` con `selectMode: "statements"`: varios campos con opciones `"true"` y `"false"`. Cada campo tiene `errorFeedback` para la opción incorrecta. Solo se muestra la combinación correcta al acertar todo.
- `select` con `selectMode: "completion"`: campos con opciones textuales y orientación para cada opción incorrecta. Los identificadores no necesitan ser números. `answerInstruction` personaliza la consigna. En todo formulario hay que responder y acertar **cada campo**.
- `choice`: cuatro opciones con `id`, `label` y una `answer` correcta. `errorFeedback` tiene una entrada por cada opción incorrecta, con `reason`, `question` y, opcionalmente, `calculation`, sin revelar la solución. Una opción espacial puede incluir `faces: ["A", "B"]`.
- `open` (última posición de A): `reflectionQuestions`, `modelAnswer` y `rubric`, detrás de una comparación voluntaria. No se usan palabras clave para simular la corrección de una justificación.

Las confusiones sugeridas **no son diagnósticos del procedimiento real**: una elección no demuestra qué cálculo hizo la persona. Redactá «esta opción puede aparecer si…» y no «hiciste…». Si incluís un cálculo, verificá sus números. La explicación completa en `explanation` debe contener el planteo, los pasos y una comprobación contextual; solo se muestra automáticamente al acertar. No pongas la solución en `errorFeedback`, en las preguntas de reflexión ni en las pistas.

### Fórmulas LaTeX en razonamientos

Las consignas, las opciones de elección múltiple, los enunciados de campos, `explanation`, `hints`, las devoluciones, `reflectionQuestions`, `modelAnswer` y `rubric` admiten fórmulas. Las opciones dentro de los menús nativos son texto plano. Las respuestas escritas por la persona siempre se muestran como texto plano escapado, nunca como HTML ni LaTeX ejecutable.

- En línea: `\\(x^2\\)`.
- En un bloque destacado: `\\[m=\\frac{810}{0{,}675}\\]`.
- Decimales: `0{,}75`; porcentajes: `25\\%`; unidades: `\\mathrm{cm}^2`.
- Las barras se escriben dobles dentro de un archivo JSON.
- No se usan delimitadores `$...$`: así, los precios como `$200` no se confunden con fórmulas.

Ejemplo de un campo JSON:

```json
{
  "explanation": "Primero escribimos la relación:\\[a=\\frac{b}{2}\\]Después verificamos si se cumple en el contexto."
}
```

Los textos se escapan como HTML y KaTeX se ejecuta con `trust: false`. No se permite usar LaTeX para insertar enlaces o HTML arbitrario. Los bloques largos permiten desplazamiento horizontal dentro de la tarjeta, sin ensanchar toda la página.

### Ilustraciones opcionales

`visual` puede ser:

- Desarrollo de caja: `{"kind":"net","base":24,"wall":6,"height":12,"symbols":["A","B","C","D"],"dimensions":true}`. Los símbolos siguen el orden **arriba, derecha, abajo, izquierda**. `base` es el lado del cuadrado, `wall` la altura de pared y `height` la altura de los triángulos del desarrollo, no la altura vertical del techo armado. Se dibuja un esquema sin escala; las medidas escritas son las que se usan para calcular.
- Gráfica: `{"kind":"chart","baseYear":2024,"unit":"Préstamos mensuales","series":[{"label":"Libros","slope":12,"intercept":250},{"label":"Revistas","slope":5,"intercept":100}]}`. Cada serie corresponde a `y = slope × x + intercept`. Se muestran los valores de x entre 0 y 5 y las ecuaciones como texto; las preguntas pueden pedir extrapolar fuera del gráfico.

- Tabla de adicionales: `kind: "adjustments"`, `caption` y `rows` con `criterion`, `condition` y `amount` numérico.
- Trayectoria: `kind: "trajectory"`; coeficientes `a`, `b`, `c`; `defenderX`, `defenderHeight`, `rimX`, `rimHeight` y, opcionalmente, `probeX`. Las unidades son metros.
- Dispersión: `kind: "scatter"`, `unit`, `groups` con `year` y `values`, y dos `periods` con límites `from`/`to`. Cada valor es un partido. La tabla auxiliar presenta los datos, no la solución.
- Tabla de datos: `kind: "table"`, `caption`, `columns` como lista de títulos y `rows` como listas de textos. Cada fila debe tener tantas celdas como columnas; su primera celda se presenta como encabezado de fila.

### Respuesta numérica porcentual

El tipo `numeric` requiere `answer` como número entre 0 y 100 con hasta dos decimales, `unit: "%"`, `decimalPlaces: 2` y `errorFeedback` con `reason` y `question`. No usa opciones ni rúbrica de autoevaluación. Es una respuesta cerrada con corrección automática; la igualdad se comprueba contra el valor publicado, sin aceptar como correcto cualquier número que redondee a ese valor. Las respuestas del intento se guardan como texto para conservar las entradas parciales y el separador decimal elegido.

El historial conserva su estructura junto al resumen. Los registros antiguos sin `slotTypes` se siguen leyendo con el contrato original de A, sin agregar actividades a B o C.

## Validación

Con Node.js 20 o superior:

```powershell
npm test
```

Para A, las pruebas verifican las seis posiciones y sus diez variantes, selección independiente, corrección, restauración de progreso, rechazo de datos inválidos, formatos SVG y **cálculos de las soluciones**: sistemas con solución única, porcentajes sucesivos, vecindad de caras, áreas, desigualdades estrictas y tendencias crecientes o decrecientes. Se recorren las 120 opciones incorrectas y las 150 parejas incorrectas de precios, se valida LaTeX y se comprueba la compatibilidad de los ejercicios anteriores, el registro inmutable del primer intento, la deduplicación de entregas, la migración de progresos anteriores y el aislamiento del refuerzo.

Después de editar el banco, ejecutá las pruebas y revisá el flujo en el navegador. El validador detecta varios errores de estructura, pero no sustituye la revisión pedagógica ni comprueba automáticamente cualquier ejercicio nuevo.

Para B se verifican además los adicionales por intervalos, los ingresos mínimo/máximo (incluyendo igualdad con el capital), los cuatro V/F, vértices y monotonía, promedios y rangos con todos los partidos, 180 distractores y 460 combinaciones incorrectas de menús.

Para C se enumeran filas y grupos pequeños como comprobación independiente de las fórmulas, se comprueban los mínimos de cajas con cuentas enteras y se reconstruyen los promedios. Se prueban los 180 distractores, porcentajes decimales y límites 0/100, formatos inválidos, deduplicación, restauración de entradas parciales y de refuerzos, y el historial mixto de A/B/C.

Si el almacenamiento está bloqueado o el progreso anterior es incompatible con cambios en el banco, se muestra una advertencia. Se puede continuar con un intento nuevo; su persistencia depende de que el navegador permita guardar datos. Si falla la carga o el formato del JSON, la app muestra un error y no inventa un banco de respaldo.