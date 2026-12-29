# ATACHE · Panel multicanal (copia estática)

Copia del panel interno para publicar y que la pueda ver Atache. Mismo HTML,
mismo CSS y mismo JavaScript que el panel original; lo único que cambia es de
dónde salen los datos.

**Datos congelados el 29/12/2026 a las 17:05 (hora peninsular).** No se
actualizan solos: para refrescarlos hay que volver a generar `datos.js`.

## Publicar

1. Subir todo el contenido de esta carpeta a la raíz del repositorio.
2. Lo sirve Netlify, que despliega solo al hacer commit (tarda un par de
   minutos). `assets/video`, `netlify/edge-functions` y `netlify.toml` no se
   tocan: son los que mantienen la contraseña de la web.
3. El fichero `.nojekyll` no hace falta con Netlify, pero se deja por si algún
   día se sirve desde GitHub Pages.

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
| `datos.js` | Las 23 fuentes del panel y el detalle de las fichas de e-retailer, todo congelado y embebido. |
| `d3.v7.min.js` | La librería de gráficos (d3 7.9.2), incluida para no depender de internet. |

## Novedades de esta versión (29/12/2026)

- Todo el panel pasa a **corte del 29 de diciembre**: B2B y Amazon leídos ese
  día, precios hasta la sesión del 29 y fichas de cuenta repasadas.
- La facturación del canal sube a **280.331,02 €** en 2026 (+7,6 % sobre 2025
  en el mismo corte). Del 1 al 29 de diciembre el canal lleva 18.648 €, un
  -29,9 % frente a los 26.615 € del año pasado.
- **Amazon, publicidad de una sola fuente**: septiembre, octubre y noviembre
  venían de los informes de la agencia y no cuadraban con Merchant Spring. Se
  han rehecho los tres meses leyéndolos en la herramienta, así que la columna
  ya es comparable mes a mes.
- **Catálogo por ecommerce** vuelto a sacar de Wolf el 29/12, un pase por cada
  uno de los siete ecommerce: 119 referencias y la cobertura de cada cuenta.
- Pestaña **Web**, tres tablas nuevas que salen de Shopify: los descuentos que
  usan los clientes, todos los códigos creados (aunque nadie los haya usado
  todavía) y las visitas con su conversión y su origen.

## Novedades de la versión anterior (22/12/2026)

- Pestaña nueva **B2B → Catálogo**: qué referencias compra cada ecommerce y
  cuáles no, con lo que factura cada una en el conjunto del canal.
- La facturación del canal incluye ya a **Parafarmacia Campoamor** (cuenta
  ALTOSOTO SALUD): el total de 2026 pasa a 274.372,85 €.
- **Amazon va sin IVA**, igual que la web y el B2B, para que los tres canales
  se puedan sumar.
- Las fichas de ecommerce recogen los **once operadores** del radar de precios
  y leen la gestión comercial del repaso del buzón, no de un texto fijo.
- El detalle completo de las fichas de e-retailer va dentro de `datos.js`. En
  la versión anterior `views.js` lo pedía por `fetch` a `datos/ficha_data.json`,
  un fichero que no estaba en el repo, así que las fichas caían al respaldo
  antiguo. Ahora son once ficheros sueltos y ninguna carpeta: se arrastran a la
  raíz y ya está.

## Diferencias con el panel en vivo

- **Los datos no se mueven.** En el panel, Shopify y los dos Excel de Drive
  (facturas y calendario promocional) se leen en vivo cada vez que se abre.
  Aquí es la última lectura, la del 29/12 a las 17:05.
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
  fichas de e-retailer, que ahora las lee de `datos.js` en vez de pedirlas por
  `fetch` (así la página también abre con doble clic, sin servidor).
- El panel declara una fuente más, `ecom_detalle`, que ningún dibujo usa: son
  datos antiguos de las fichas que acabaron escritos dentro de `views.js`. No
  se incluye aquí.

## Actualizar los datos más adelante

`datos.js` declara dos objetos: `window.PANEL_DATOS`, con una clave por fuente
del panel, y `window.FICHA_DATA_COMPLETA`, con el detalle de las fichas de
e-retailer. Para refrescar los datos se regenera ese fichero entero desde el
panel; el resto de ficheros no cambian salvo que se toque el panel.
