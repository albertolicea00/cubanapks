# CubanApks

Web de las 110 apps: https://cubanapks.vercel.app

Página principal con buscador y categorías, y por cada app una página propia, términos y privacidad. Son páginas estáticas, sin dependencias que instalar. La única función de servidor es `api/subscribe.js`, que apunta correos en Brevo.

## Uso

```sh
npm run dev     # genera la web y la sirve en http://localhost:4321
npm test        # genera la web y revisa enlaces, textos legales y formulario
npm run build   # genera dist/
```

## Correos y analítica

- Todos los correos van a una sola lista de Brevo, la que indique `BREVO_LIST_ID` (ahora la #17, `cubanapks`). El campo de texto `APPS` del contacto dice qué eligió, por ejemplo `|mi-moto|boletin|`. Para ver a quien espera una app, filtra en Brevo los contactos cuyo `APPS` contenga `|mi-moto|`.
- El campo de texto `CONTACT_TIMEZONE`, que ya existe en Brevo, guarda la zona horaria del dispositivo, por ejemplo `America/Havana`. Si el navegador no la da, el contacto se guarda sin ella.
- No se envía ningún mensaje ni se confirma el correo, así que puede haber direcciones mal escritas o de otra persona.
- `BREVO_API_KEY` y `BREVO_LIST_ID` van en `.env` para probar en local y en las variables de entorno de Vercel para la web pública. Si las cambias en Vercel, vuelve a desplegar. La clave nunca va en Git.
- En Vercel, añade en Firewall un límite de peticiones para `/api/subscribe`.
- Clarity solo se carga en el dominio de `data/site.mjs` y fuera de los documentos legales, sin aviso: se explica en `/privacidad`. En localhost no se carga.

Los filtros de la portada van en la dirección, por ejemplo `/?categoria=juegos` o `/?categoria=negocio&q=pdf`, para compartirlos.

`/ideas` no usa servidor: abre Telegram o el correo de `data/site.mjs` con la idea ya escrita.

## Cambiar contenido

- `data/apps.json`: textos, precio, permisos y avisos de cada app. `status` puede ser `soon` (lista de espera), `pending` (lista, a falta de salir en Apklis) o `available` (con el enlace a Apklis).
- El orden de `data/apps.json` es el de la portada: las publicadas van primero.
- Apps que también están en GitHub: `github` es la dirección del repositorio y añade el botón de descarga. `support` añade el texto de apoyo voluntario, y `separate` avisa de que las versiones de Apklis y GitHub son apps distintas. `web` añade un enlace a la web propia de la app. `internet`, `data` y `android` cambian esos datos de la ficha, y `legal` enlaza su privacidad y sus términos si están en otra web. Los de Doodleshooter, 4GForce y SMS Exporter están en `OWN`, en `data/legal.mjs`.
- `static/iconos/webp/<slug>.webp` (192 px): icono que usa la web, obligatorio. Su original va en `static/iconos/svg/<slug>.svg`.
- Campos opcionales de `data/apps.json`: `online` describe una función que usa internet (para qué sirve, cómo se llama y qué envía), y `freeFor` y `paidFor` separan la parte gratis de la de pago, como en Elvira. Los textos legales se adaptan solos. Ningún servidor de esas funciones existe todavía: antes de publicar una, completa su privacidad.
- `data/legal.mjs`: términos y privacidad. Si cambia el texto, actualiza la fecha en `data/site.mjs`.
- `escenas/`: una carpeta por animación, con sus dibujos en `.svg` y su movimiento en `estilo.css`. Se incrustan al generar el sitio. Al editar un dibujo, conserva sus `class`: sin ellas deja de moverse. Para sumar un vecino, crea su `.svg` en `escenas/chismosas/vecinos/` y añádelo a la lista `cuadra` de `escenas/index.mjs`.
- `data/site.mjs`: dominio, contacto, redes sociales y proyecto de Clarity.
- `static/capturas/<slug>/1.webp`, `2.webp`…: capturas de cada app, verticales 9:20. Salen en su página en ese orden: se ven 4 y el resto se pasa al abrir una; sin carpeta, la sección no aparece. En `.workspace/capturas/` se pueden probar sin publicarlas.

Fuentes: Afacad Flux y Commissioner (SIL OFL 1.1). Iconos: Material Symbols (Apache 2.0).
