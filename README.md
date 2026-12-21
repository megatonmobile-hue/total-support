# Total Support · Sitio web (versión Vektor)

Sitio estático (HTML + CSS + JS, sin dependencias en runtime). Para hostear, servir la raíz de este repo con cualquier servidor estático.

- `index.html` y demás páginas `.html`: sitio compilado.
- `assets/`: CSS, JS, imágenes y videos. `assets/js/config.js` permite pisar URLs (p. ej. landing de Vektor, formulario de contacto).
- `src/`: plantillas Jinja2 y `build.py` que generan las páginas. Requiere `jinja2`. Ajustar la ruta de salida en `build.py` (`OUT`) antes de recompilar; la salida es la raíz del sitio.
- `empezar.html`: portal de empresas de Vektor (alta en 4 pasos e ingreso). Hoy es una demostración; con `portalLoginUrl` y `portalAltaUrl` en `config.js` los botones abren el portal real.
- `LEEME.txt`: notas de entrega para IT (pendientes y simulaciones).

Pendientes antes de producción: logo oficial de Vektor (isotipo provisorio), formulario de contacto (modo demo), chat Salva y mapa de cobertura (maquetas).

## Despliegue (Easypanel)

`Dockerfile` + `nginx.conf` sirven el sitio con nginx. En Easypanel: servicio de tipo App, origen GitHub (este repo, rama `main`), build con Dockerfile, puerto 80, y auto-deploy activado (webhook). Cada push a `main` redespliega.
