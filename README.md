# Valhalla

App de entrenamiento para iPhone que funciona sin conexión (PWA). Para instalarla, abre el enlace en Safari y pulsa **Compartir → Añadir a pantalla de inicio**. Los datos se guardan solo en tu móvil.

Incluye más de 300 ejercicios ilustrados, unas 1.000 variantes con descripción, 361 planes predeterminados, un asistente que crea entrenos y programas de varias semanas, calendario, progreso, datos del cuerpo y copia de seguridad.

## Historial de cambios

Cada versión cambia `app-version` en `index.html` y la caché de `sw.js` (`entreno-vN`).

### v90
- Voz: las grabaciones se preparan aparte del audio que suena, para que no se queden colgadas en el iPhone, y se espera a que el audio arranque.
- «Ajustes de la sesión»: activar la voz, y botón «Probar la voz», que dice qué voz ha sonado o por qué no.

### v89
- Voz más fiable: si el iPhone deja el audio parado (llamada, Siri, otra app), se reanuda solo antes de hablar; si sigue bloqueado, habla la voz del teléfono y el siguiente toque lo arregla.
- Nueva opción en «Ajustes de la sesión»: «Voz también con el iPhone en silencio».

### v88
- 91 ilustraciones propias más (273 de 328): resto de glúteos, gemelos, abdominales, lumbar, aductores y casi todo el cardio.

### v87
- Al crear o editar un entreno «solo cardio» solo se ofrece cardio, y en uno «solo fuerza» solo fuerza: lista, buscador, cambiar ejercicio, vueltas, crear ejercicio propio y la sesión ya empezada. El botón «Pasar a mixta» quita el límite.
- Asistente: los tipos y niveles que no se pueden montar con el material elegido salen desactivados, y los programas no empiezan en días pasados.
- Planes: los filtros sin resultados salen desactivados y se limpian al cambiar de tipo.
- Sesión y Progreso: sin repeticiones ni kilos a cero cuando solo hay cardio; en circuitos mixtos cada vuelta usa sus unidades (min/km o reps/kg); sin descanso si solo hay una serie.
- Programar: las semanas solo se preguntan si se repite. Borrar sesiones: la lista se actualiza al cambiar la fecha.

### v86
- 94 ilustraciones propias más (182 en total): tríceps, antebrazo, cuádriceps, isquiotibiales y parte de glúteos.

### v85
- Voz nueva en los descansos: frases grabadas con una voz natural y con energía, también sin conexión. La voz del teléfono queda solo como reserva si falta una grabación. Se quitan las dos frases que decían «Valhalla».
- Primeras 88 ilustraciones propias (pecho, espalda, hombros, trapecio, casi todo bíceps y otros básicos), que sustituyen a las fotos.

### v84
Análisis de usabilidad y mejoras en toda la app:
- Terminar un entreno con series sin marcar pide confirmación; al acabar se ve el resumen y un botón para volver a Hoy.
- Los avisos salen abajo, sin tapar el título, y traen el botón «Deshacer» al quitar series, ejercicios, sesiones, etc. Al seguir entrenando deja de ofrecerse, para no perder series nuevas.
- Al cambiar los kilos de una serie, las siguientes sin hacer que tenían el mismo peso se actualizan solas.
- La barra del descanso ocupa una sola línea y los pasos para elegir ejercicio caben en la pantalla.
- Una sesión vacía invita a añadir el primer ejercicio.
- Todos los botones miden al menos 44 px y los textos 13 px; lector de pantalla, orden de títulos y pantallas de 320 px corregidos.

### v83
- Ejercicios con imagen por músculo, calendario con los días hechos marcados, progreso con gráfica de kilos por semana y cuerpo con el peso destacado.
- Copia de seguridad en un archivo, con la fecha de la última, y formulario más corto para crear ejercicios.
- El Atajo de Salud indica la dirección de la app desde la que lo lees.

### v82
- Mi rutina, entreno a medida y actividad deportiva rediseñados: cada ejercicio en su tarjeta con series, reps y kilos en grande, y los deportes con su icono.

### v81
- Asistente rediseñado: cada opción se explica antes de elegirla, tiempo y semanas en números grandes, y la propuesta enseña antes los ejercicios.

### v80
- Mis entrenos y Planes rediseñados: tarjetas con un botón principal, cifras a la vista, filtros en un solo bloque con el nivel explicado y las opciones menos usadas recogidas.

### v79
- Hoy rediseñada: barra de avance del entreno, la semana en una sola tarjeta sin filas de descanso y resúmenes con las cifras destacadas.

### v78
- Sesión rediseñada: el ejercicio que toca aparece destacado, los completados se pliegan y hay una barra de avance. El crono ya no se monta con los botones.
- Textos legibles en modo oscuro y menos texto en Planes.
- Copias de seguridad más seguras: una copia dañada no cambia ningún dato y «Deshacer» recupera también ajustes y ejercicios propios.
- Cada ejercicio tiene un identificador permanente, el código está dividido en archivos y hay tests automáticos.

### v77
- Volver atrás en los creadores: desde la selección de ejercicios del entreno personalizado puedes volver a «Por series / En circuito» (o al tipo de entreno, si elegiste cardio) sin perder los ejercicios que ya habías añadido. El gesto o botón Atrás también retrocede dentro de la hoja del personalizado.
- Lateralidad dentro del ejercicio: el filtro Bilateral / Unilateral ya no aparece antes de elegir el músculo ni en la búsqueda. Ahora está en «Elige la variante» de cada ejercicio que tiene variantes de los dos tipos, con su número y una leyenda.

### v76
- Posponer: si hoy no puedes entrenar, el entreno de hoy (aún sin empezar) tiene el botón «Posponer a mañana», en Hoy y en la propia sesión, con opción de deshacer.
- Actividad deportiva: en Mis entrenos, debajo de «Crear entreno personalizado», puedes registrar pádel, tenis, fútbol, baloncesto, vóley, bádminton, squash, balonmano, rugby, escalada, esquí, surf, artes marciales, baile, golf, yoga, senderismo, ciclismo, natación, running o patinaje. Eliges el tipo (partido, entrenamiento…), la duración y el día. Puedes registrarla como hecha o programarla. Su duración cuenta en Progreso como tiempo entrenado y minutos de cardio.
- Nuevo material «Deportes» en Ejercicios › Cardio. Los deportes no entran en el asistente ni en los planes.

### v75
- Fotos: se han revisado las 312 fotos de ejercicios y se han quitado 55 que no correspondían, entre ellas las de los ejercicios de pilates con aro, pelota, fitball y banda, que repetían la misma foto en todas las variantes. Si no hay una foto que corresponda, el ejercicio se queda sin foto.
- Los planes que se llamaban igual en distintos niveles llevan ahora el nivel en el nombre, por ejemplo «(principiante)». Ya no hay dos planes con el mismo nombre.
- El filtro de lateralidad sale solo en el primer paso de Ejercicios (y en la búsqueda). En los pasos siguientes se ve como una etiqueta si está activo.

### v74
- Revisión completa. Los planes de cardio generados que estaban repetidos (mismo contenido con otro número) se han rehecho: cada uno tiene ahora su propia actividad o máquina y un nombre que lo describe (remo, marcha nórdica, natación, cuestas, lanzaderas, intervalos en elíptica, SkiErg, air bike, tabata en casa, comba…). Se mantienen los 361 planes y todos los filtros siguen teniendo al menos 5.
- Ya no hay dos planes con el mismo nombre en el mismo nivel, y los nombres con minutos que no cuadraban se han corregido.
- Mismos nombres en toda la app: «Por series» también en el asistente, y el tipo de plan «Musculación + cardio» se llama «Mixto», como en el asistente. El subtipo de cardio que antes era «Mixto» ahora es «Varios materiales».
- Asistente mixto: el material de cardio ya no muestra máquinas (la máquina se elige aparte y solo en gimnasio).
- Progreso: el tiempo entrenado se muestra en horas y minutos, y una sesión con el cronómetro olvidado en marcha cuenta como mucho 4 horas.

### v73
- Crear entreno personalizado › Cardio te lleva directo a elegir los ejercicios de cardio, sin más preguntas (ni lugar, máquina, tipo, nivel o tiempo). Eso queda solo en el asistente.
- En Ejercicios › Cardio ya no sale el cuadro «¿Qué material de cardio tienes?»: el material se elige una sola vez, en la lista de materiales, y se muestran todos sus ejercicios.

### v72
- Crear entreno personalizado › Cardio ya no pregunta el nivel: la base se crea con una intensidad intermedia que puedes cambiar después en tu rutina. En el asistente el nivel se sigue preguntando.

### v71
- Asistente: si eliges nivel principiante, ya no pregunta «por series o en circuito». Lo decide según tu objetivo, el material y el tipo de programa, y te explica por qué debajo del nivel. Por ejemplo, por series para ganar fuerza o músculo, y en circuito para perder grasa, ganar resistencia o hacer Hyrox.

### v70
- «Crear entreno personalizado» pregunta primero si es de musculación, cardio o mixto. Musculación y mixto siguen con «por series o en circuito».
- En cardio eliges dónde (máquina, aire libre o casa), la máquina o actividad, el tipo (aeróbico, anaeróbico, umbral, fartlek o tabata), el nivel y el tiempo, y se crea una base en Mi rutina que puedes cambiar a tu gusto. También puedes ir directo al grupo Cardio para elegir tú los ejercicios.

### v69
- Asistente: después de elegir entreno o programa pregunta si es de musculación, cardio o mixto. Musculación y mixto siguen con «por series o en circuito»; en mixto el cardio va siempre incluido.
- Cardio solo: eliges dónde (una máquina, al aire libre o en casa), la máquina o actividad, y el tipo de entreno: aeróbico (continuo), anaeróbico (intervalos HIIT), umbral (tempo), fartlek o tabata (en casa). En programas hay además un tipo combinado que alterna días aeróbicos con días intensos y progresa cada semana.
- El calentamiento usa la misma máquina de cardio que la sesión. Las sesiones programadas que aún no has empezado también se pasan a una sola máquina.
- En los entrenos por series, entre dos bloques de cardio seguidos ya no salta el descanso.

### v68
- Cardio con una sola máquina: cada sesión de los planes usa una única máquina de cardio. Al programar un plan puedes elegir cuál (cinta, bici, elíptica, remo…).
- Asistente: si entrenas en gimnasio y añades cardio, pregunta «¿Con qué máquina de cardio?» y todo el cardio se hace en esa máquina (o sin máquina).
- En Ejercicios › Cardio, el material se llama «Máquinas de cardio» (cinta, bici, elíptica, remo…).

### v67
- Voz de los descansos: 42 frases de ánimo y 12 avisos a 10 segundos, sin repetir la misma dos veces seguidas.
- Corregido el plural de la duración («2 minutos y 30 segundos»).

### v66
- Descansos más motivadores: la voz viene activada. Dice cuánto descansas, avisa a 10 segundos con frases variadas, cuenta 3, 2, 1 con tics y anima con una frase distinta al acabar.
- Fanfarria más potente al terminar el descanso y vibración más larga.
- En iOS 17 o posterior, los avisos bajan un momento la música (Spotify, etc.) en vez de pararla.

### v65
- Pantalla de inicio más grande: la frase y Thor ocupan la pantalla y se adaptan al tamaño del móvil.

### v64
- Pantalla de inicio sin barra de carga: queda la frase y la animación de Thor.

### v63
- Circuitos: el número de vueltas se elige en un desplegable (1 a 12) y las pestañas de cada vuelta se actualizan al momento, sin guardar ni volver a abrir.

### v62
- Nueva animación de Thor: empieza agachado cogiendo el martillo del suelo, se levanta y lo alza al cielo, con rayos al llegar arriba.

### v61
- Pantalla de inicio: bajo la barra de carga, animación de Thor levantando el martillo del logo, con rayos al llegar arriba. Respeta el ajuste de «reducir movimiento».

### v60
- Planes predeterminados mucho más rápidos: se muestran 12 y se cargan más al bajar (antes se dibujaban los 361 de golpe). Las sesiones de cada plan se preparan al abrir «Ver sesiones».
- Al pulsar un filtro, el botón se marca al momento con un indicador de carga.

### v59
- La app ya no carga dos veces al abrirla tras una actualización: solo recarga si la página que se ve es más antigua que la versión nueva (por ejemplo, abierta sin conexión).
- Al actualizar, las fotos se copian de la versión anterior en lugar de descargarse de nuevo.

### v58
- «Crear entreno personalizado» se abre en una ventana, igual que el asistente, con las opciones Por series o En circuito.

### v57
- Entrenos: dos partes diferenciadas. Debajo de «Crear con el asistente» hay una tarjeta «Crear entreno personalizado» que pregunta si lo quieres por series o en circuito, cada opción con su explicación.

### v56
- Seguridad: los datos del Atajo de Salud ya no salen del iPhone. El Atajo usa ahora `#salud=` y, si aún usa `?salud=`, la app pide la página sin los datos. También se importan con la app ya abierta.
- Seguridad: política de contenido (CSP) que impide que la página envíe datos a webs externas.
- Revisión completa con capturas de cada pantalla: «Última vez» y «Mejores marcas» muestran «10 reps» en vez de «10×0» sin peso; Cuerpo con 2 cifras por fila; nombre y material más legibles en la sesión; «1 ejercicio» en singular; la agenda de Hoy no sale hasta tener entrenos.

### v55
- Hoy: agenda de la semana actual, día a día, con los entrenos previstos (hechos, pendientes o no completados) y los días de descanso.
- Hoy: resumen de los 3 últimos entrenos terminados, con fecha, series, kg movidos y duración.

### v54
- Planes predeterminados: de 92 a 361. Ninguna combinación de filtros (tipo, material, nivel y formato) tiene menos de 5 planes, y cada plan cumple de verdad su filtro: los de circuito son circuitos y los de cuerpo completo trabajan todo el cuerpo.
- Corregido el cálculo de la duración: los ejercicios de cardio en segundos ("30 s") se contaban como minutos, y algunos burpees en circuito figuraban por repeticiones en vez de por tiempo.

### v53
- El material "Peso libre" pasa a llamarse "Kettlebell y discos", para encontrar la kettlebell a simple vista.

### v52
- El cuadro "kg con tu peso" ya no lleva el símbolo ≈. Que la cifra es aproximada se explica en el texto de debajo.

### v51
- Progreso › Entrenamiento y el resumen de la sesión muestran dos cuadros por fila, para que quepan bien los kilos.

### v50
- Al reemplazar un ejercicio puedes elegir cualquier músculo. Los del mismo músculo salen como sugeridos.

### v49
- La casilla "Incluir calentamiento" de Mi rutina se ve bien, con la explicación debajo.

### v48
- Botón ⇄ para reemplazar un ejercicio al editar la rutina o un entreno guardado. Mantiene series, repeticiones y orden.

### v47
- Arreglada la pantalla que se quedaba oscurecida en Ejercicios y al montar circuitos.

### v46
- Los ejercicios sin material ya no muestran fotos con barra o mancuernas. Se cambiaron por otras fotos o se quitaron.

### v45
- Revisión completa de la app. El enlace del Atajo de Salud ya no se sale de la pantalla en móviles pequeños.

### v44
- La app pide confirmación antes de borrar entrenos, sesiones, varias sesiones, mediciones, la rutina o las sesiones pendientes de un plan.
- Leyendas que explican cada opción al elegirla: series o circuito, calentamiento, lateralidad, filtros de planes y pasos del asistente.

### v43
- El asistente pregunta primero si quieres un entreno suelto o un programa de varias semanas.
- Programas: full body, torso / pierna, empuje / tirón / pierna (PPL), por grupos musculares o Hyrox. Eliges los días de la semana, la duración (4, 6, 8 o 12 semanas) y la fecha de inicio.
- Variedad: versiones A/B (y C) de cada sesión con ejercicios y variantes distintos, que se renuevan cada 4 semanas. La progresión depende del objetivo, con semana de descarga en los programas largos.
- Cardio dentro de las sesiones o en días propios, alternando rodaje suave e intervalos.
- Ejercicios nuevos: SkiErg, wall ball y burpee con salto largo.

### v42
- Kilos movidos con el peso corporal en los ejercicios de autocarga, con un porcentaje del peso por ejercicio. El lastre suma y la asistencia resta.

### v41
- El asistente pregunta el objetivo (fuerza, músculo, perder grasa, resistencia o salud) y ajusta los ejercicios, las repeticiones, el descanso y el peso orientativo.

### v40
- Cambiar un ejercicio en pleno entreno, sin perder las series hechas.
- Sugerencias de progresión: más peso, más repeticiones o una variante más difícil.
- La pantalla se mantiene encendida durante el entreno.

### v39
- Cada variante tiene una descripción breve en lugar de foto propia.

### v38
- Prueba de fotos por variante, retirada en la v39.

### v37
- Las series se rellenan con las repeticiones y el peso de la última vez.
- Dominadas supinas, tuck colgado en barra y front lever revisado (con regresiones).

### v36
- En un circuito, cada vuelta puede usar otro ejercicio.
- El crono sigue visible al desplazarte por la sesión y hay un botón "Finalizar entreno" abajo.
- Cuenta atrás por voz en los descansos, que termina con "¡Dale caña!".

### v35
- Botón "Confirmar y elegir otro músculo" y "Terminar selección" al elegir ejercicios.

### v34
- Circuitos con todas las vueltas iguales o cada vuelta distinta. Se pueden añadir más ejercicios desde la rutina.

### v33
- El botón del asistente tiene aspecto de botón.

### v32
- Revisión de usabilidad: "Empezar ahora" desde la rutina, adelantar una sesión a hoy y avisos arriba de la pantalla.

### v31
- Material de cardio propio. Lo poco habitual (trineo, air bike…) se puede activar o quitar.

### v30
- Metabolismo basal en Cuerpo, según sexo, edad, altura y actividad.

### v29
- Crear ejercicios propios, con foto, variantes y descripción.

### v28
- Datos de Salud de Apple automáticos desde un Atajo de iOS.

### v27
- El asistente pregunta si combinas fuerza con cardio. Siempre se puede volver al paso anterior.

### v25
- Variantes ordenadas de regresión a progresión y planes de musculación + cardio.

### v24
- Asistente que genera un entreno según el material, el tipo, el nivel, el formato y el tiempo, con los ejercicios ordenados por fatiga.

### v23
- Pestañas en este orden: Hoy, Entrenos, Ejercicios, Calendario y Progreso.

### v22
- Fuera los ejercicios duplicados. Se aclara la diferencia entre alterno y unilateral.

### v21
- Calentamiento opcional adaptado a los ejercicios de la sesión.

### v20
- Búsqueda en toda la base de ejercicios, más variantes, series por lado en unilaterales y botón para reiniciar el entreno.

### v17
- Filtro de lateralidad: bilateral o unilateral.

### v16
- La app se actualiza sola al abrirla cuando hay una versión nueva.

### v15
- Filtros de planes por tipo, material y nivel. Borrar varias sesiones del calendario a la vez.

### v13
- Fotos ampliables a pantalla completa.

### v12
- Planes en circuito fullbody.

### v11
- Ejercicios y planes de pilates. Compartir entrenos por WhatsApp o email.

### v10
- Revisión de usabilidad y pestaña Hoy. Cuerpo pasa a Progreso.

### v9 y anteriores
- Nombre Valhalla e icono del martillo de Thor.
- Estilo verde y pantalla de inicio con frases motivadoras.
- Planes por material y nivel, con progresión semanal.
- Atajo de Salud y avisos en el calendario del iPhone (.ics).
- Entrenos en circuito y ordenar ejercicios arrastrando.
- Cardio por minutos y kilómetros, crono de la sesión y crono de descansos.
- Entrenos guardados, calendario con series, repeticiones y kilos, progreso, datos del cuerpo y copia de seguridad.
- Batería de ejercicios con filtros encadenados (músculo › material › ejercicio › variante), fotos y vídeos de YouTube.

## Créditos

- Fotos de ejercicios: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (dominio público).
- Ilustraciones de `img/il/`: propias, generadas para Valhalla.
- Voz de `voz/`: generada con [Chatterbox](https://github.com/resemble-ai/chatterbox) (licencia MIT).
- Ilustraciones de ejercicios (img/il/): propias, creadas con IA para Valhalla.
- Voz de los descansos (voz/): generada con [Chatterbox](https://github.com/resemble-ai/chatterbox) (licencia MIT), sin imitar a ninguna persona.
