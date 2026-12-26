# Valhalla

App web instalable (PWA) que funciona sin conexión una vez instalada.

## Instalar en el iPhone
1. Abre en **Safari** la dirección donde está alojada (por ejemplo `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`).
2. Pulsa el botón **Compartir** y luego **Añadir a pantalla de inicio**.
3. Ábrela una vez con conexión para que se guarden todos los archivos e imágenes. Después funciona sin internet.

Tus datos (entrenos, sesiones, medidas) se guardan solo en el móvil. Usa **Progreso > Copia de seguridad** de vez en cuando y guarda el texto en Notas.

## Alojarla en GitHub Pages a mano
1. Crea un repositorio en GitHub y sube todos los archivos de esta carpeta (incluida `img/`).
2. En el repositorio: **Settings > Pages > Deploy from a branch > main / (root)**.
3. A los pocos minutos estará en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

## Archivos
- `index.html` contiene la estructura de la app y fija el orden de carga.
- `css/app.css` contiene los estilos.
- `js/` agrupa el código por áreas. Los scripts clásicos comparten variables y se ejecutan en el orden de `index.html`. Si añades un script o una hoja de estilo local, inclúyelo también en `CORE` de `sw.js`.
- `desc.js` y `frases.js` contienen las descripciones y las frases de inicio.
- `data.js`: la batería de ejercicios. Cada línea es `material|Ejercicio|Variante;Variante|imagen`.
- `plans.js`: los planes predeterminados por material y nivel. Cada ejercicio es `material|Ejercicio|Variante|series|reps`.
- `img/`: una imagen por ejercicio con la posición inicial y final. Proceden de free-exercise-db (dominio público).
- `sw.js`: guarda la app para usarla sin conexión. Si cambias algún archivo, sube el número de `CACHE`.
- `manifest.webmanifest` e iconos: nombre e icono en la pantalla de inicio.
