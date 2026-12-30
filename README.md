# Total Support · Sitio web (versión Vektor)

Sitio estático (HTML + CSS + JS, sin dependencias en runtime). Para hostear, servir la raíz de este repo con cualquier servidor estático.

- `index.html` y demás páginas `.html`: sitio compilado.
- `assets/`: CSS, JS, imágenes y videos. `assets/js/config.js` permite pisar URLs (p. ej. landing de Vektor, formulario de contacto).
- `src/`: plantillas Jinja2 y `build.py` que generan las páginas. Requiere `jinja2`. Ajustar la ruta de salida en `build.py` (`OUT`) antes de recompilar; la salida es la raíz del sitio.
- `empezar.html`: portal de empresas de Vektor (alta en 4 pasos e ingreso). Hoy es una demostración; con `portalLoginUrl` y `portalAltaUrl` en `config.js` los botones abren el portal real.
- `cobranza-para-*.html` y `calculadora-de-cobranza.html`: Vektor por tipo de empresa. Textos, tramos y valores de ejemplo en `src/rubros.py`.
- `guias.html` y cada guía: contenido en `src/guias.py`. `te-contacto-total-support.html`: casos, preguntas y canales en `src/build.py` (`CASOS`, `FAQ_CONTACTO`).
- `sitemap.xml`, `robots.txt`, `llms.txt`, canonical y datos estructurados: los genera `src/build.py` con el dominio de `SITE`.
- `LEEME.txt`: notas de entrega para IT (pendientes y simulaciones).

Pendientes antes de producción: logo oficial de Vektor (isotipo provisorio), formulario de contacto (modo demo), chat Salva y mapa de cobertura (maquetas).

## Despliegue (Easypanel)

`Dockerfile` + `nginx.conf` sirven el sitio con nginx. En Easypanel: servicio de tipo App, origen GitHub (este repo, rama `main`), build con Dockerfile, puerto 80, y auto-deploy activado (webhook). Cada push a `main` redespliega.

Cómo saber qué versión está sirviendo el hosting: abrir `/version.txt` en el dominio. Muestra la fecha y hora de la última actualización del sitio. Si la hora es vieja, el deploy no corrió (apretar **Deploy** en el servicio y revisar que el auto-deploy esté activado; **Restart** no trae los commits nuevos).

Caché: en las páginas de la raíz, cada link a CSS, JS e imágenes lleva `?v=<huella>` y `nginx.conf` responde `no-cache`, así un cambio se ve apenas termina el deploy. Antes de producción conviene volver a una caché larga para `/assets/` (los `?v=` ya lo permiten).
