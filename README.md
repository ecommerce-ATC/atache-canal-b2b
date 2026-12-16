# ATACHE · Panel multicanal (copia estática)

Copia del panel interno para publicar en GitHub Pages y que la pueda ver Atache.
Mismo HTML, mismo CSS y mismo JavaScript que el panel original; lo único que
cambia es de dónde salen los datos.

**Datos congelados el 16/12/2026 a las 17:30 (hora peninsular).** No se
actualizan solos: para refrescarlos hay que volver a generar `datos.js`.

## Publicar

1. Subir todo el contenido de esta carpeta a la raíz del repositorio.
2. En *Settings → Pages*, servir desde la rama (`main`) y la carpeta `/ (root)`.
3. El fichero `.nojekyll` ya está incluido; es necesario para que GitHub sirva
   los ficheros tal cual.

No hace falta servidor ni compilación: es HTML, CSS y JS planos.

## Qué hay en cada fichero

| Fichero | Qué es |
|---|---|
| `index.html` | La página. Es el panel original dentro de un documento HTML completo. |
| `app.css` | Hoja de estilos del panel, copiada sin cambios. |
| `base.css` | Los colores y tipografías que en el panel original pone el entorno de Claude, más la banda de aviso. |
| `core.js` | Formatos, lectores de fuentes, cálculos y navegación. Copia del panel. |
| `views.js` | Todos los dibujos: cifras, tablas y gráficos. Copia del panel. |
| `ficha_data.js` | Fichas de e-retailer (versión de respaldo). Copia del panel. |
| `dash.js` | Sustituto del entorno `dash`: sirve los datos congelados a los tres ficheros de arriba. |
| `datos.js` | Las 17 fuentes del panel, congeladas. |
| `datos/` | Las mismas fuentes, una por fichero, por si hay que revisarlas o regenerarlas. |
| `d3.v7.min.js` | La librería de gráficos (d3 7.9.2), incluida para no depender de internet. |

## Diferencias con el panel en vivo

- **Los datos no se mueven.** En el panel, Shopify y los dos Excel de Drive
  (facturas y calendario promocional) se leen en vivo cada vez que se abre.
  Aquí es la última lectura, la del 16/12 a las 17:30.
- Por eso, textos del panel como «en vivo desde el Excel de Drive» o
  «web en vivo» siguen ahí tal cual, pero en esta copia no aplican. Para eso
  está la banda de aviso de arriba (se quita borrando el `div.pe-aviso` de
  `index.html`).
- **No está el panel lateral de fuentes** ni el botón de actualizar: eso lo
  pone el entorno de Claude, no el panel.
- Los enlaces a Drive y a Gmail siguen apuntando a los documentos reales, así
  que solo funcionarán para quien tenga acceso.
- `core.js`, `views.js` y `ficha_data.js` llevan dos líneas añadidas al
  principio y al final (`(function () { ... })();`). En el panel cada script
  corre en su propio ámbito; aquí son ficheros sueltos y sin ese envoltorio
  chocarían entre sí. En `views.js` cambia además una línea: la que carga las
  fichas de e-retailer, que ahora apunta a `datos/ficha_data.json`.

## Actualizar los datos más adelante

Cada fuente de `datos/` es un JSON independiente. Basta con sustituir el que
toque y volver a construir `datos.js` concatenando los 17 ficheros dentro de
`window.PANEL_DATOS = { ... }`, con la misma clave que el nombre del fichero.
