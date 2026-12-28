# Boda de Clara y Julián

Plantilla de invitación digital adaptable a celulares y computadoras.

## Vista previa

Requiere Node.js 22 o posterior y pnpm 11. Desde esta carpeta ejecutá

    pnpm install
    pnpm dev

Abrí la dirección local que indique Vite. La versión React necesita un servidor de desarrollo o una compilación, por lo que `index.html` ya no se abre directamente como archivo.

Para generar la versión de publicación ejecutá `pnpm build`. El resultado queda en `dist`. Podés probarlo con `pnpm preview`.

## Personalización

Editá `config.js` para cambiar los datos de la pareja, fecha, salón, ciudad, dirección, Maps, fotos, vestimenta, fecha límite, regalos y canción. El panel **Personalizar muestra** permite probar cambios locales en el navegador. Esos cambios se pueden trasladar a `config.js` para conservarlos en el proyecto.

### Canción de la pareja

En **Personalizar muestra**, completá el título, el artista y la URL del audio. Se aceptan enlaces directos a archivos MP3, OGG o WAV, o una ruta local del sitio, por ejemplo `/audio/cancion.mp3`. Para una ruta local, guardá el archivo dentro de `public/audio` antes de publicar. La demo trae una melodía instrumental original en `public/audio/demo-cancion.wav`; reemplazala por la canción elegida para cada invitación.

Las ilustraciones y los nombres son de muestra. Las fotos y los datos bancarios reales quedan vacíos. Para usar fotos locales, colocá los archivos en `public/fotos` y usá rutas como `/fotos/portada.jpg`.

## Tecnologías

- React y JavaScript para la interfaz y sus interacciones.
- Tailwind CSS y estilos propios para la presentación.
- Google Fonts para la tipografía, con fuentes locales de respaldo si no hay conexión.
- Vite para desarrollo y compilación.

Java no es necesario para esta plantilla. Cloudflare, sus estadísticas y HTTP/3 dependen de la infraestructura elegida. Vercel ofrece su propia red de distribución. No se incorporó seguimiento de visitantes ni WhatsApp.

## Formularios y publicación

Las respuestas de esta muestra se guardan únicamente en el navegador y se pueden exportar desde el panel. Para recibir respuestas de varios invitados en una planilla de Google Sheets hace falta conectar los formularios a una integración. La carpeta de Drive por sí sola no recibe respuestas.

El proyecto se puede importar en Vercel como Vite con `pnpm build` y directorio de salida `dist`. Antes de compartirlo hay que decidir quién podrá abrir la invitación y completar la conexión de los formularios. Este repositorio no publica automáticamente una web.


Esta copia está preparada como base independiente para personalizar una invitación de cliente.

El reproductor comienza al tocar el sello para abrir la invitación. Los navegadores requieren esa acción del invitado para habilitar audio con sonido. Para cada canción elegida, verificá que la licencia cubra la publicación en una invitación web hecha para clientes; el archivo de audio por sí solo no acredita ese permiso.
