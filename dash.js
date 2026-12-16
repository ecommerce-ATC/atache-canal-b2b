/* Sustituto estático del entorno «dash» del panel original.
   Sirve los mismos datos (congelados en datos.js) a core.js, views.js y
   ficha_data.js, que se han copiado del panel sin tocar una línea. */
(function () {
  'use strict';

  var FUENTES = window.PANEL_DATOS || {};
  var loaders = {};
  var calcs = {};
  var dibujos = {};
  var escuchas = [];
  var cache = {};

  /* Un JSON suelto puede venir como lista de filas o como objeto con «rows». */
  function filasDe(x) {
    if (Array.isArray(x)) return { data: x, meta: null };
    if (x && typeof x === 'object') {
      if (Array.isArray(x.rows)) return { data: x.rows, meta: x.meta || null };
      if (Array.isArray(x.data)) return { data: x.data, meta: x.meta || null };
      if (Array.isArray(x.results)) return { data: x.results, meta: x.meta || null };
    }
    return { data: [], meta: null };
  }

  function columnasDe(filas) {
    return filas.length && filas[0] && typeof filas[0] === 'object' && !Array.isArray(filas[0])
      ? Object.keys(filas[0]) : [];
  }

  function resolver(id) {
    if (cache[id]) return cache[id];
    var res;
    if (calcs[id]) {
      var c = calcs[id];
      var entradas = (c.inputs || []).map(function (n) { return resolver(n).data; });
      var v;
      try { v = c.fn.apply(null, entradas); } catch (e) {
        console.error('Fallo en el cálculo «' + id + '»', e);
        res = { status: 'error', data: null, message: String(e), columns: [], meta: null,
          refreshing: false, truncated: false };
        cache[id] = res; return res;
      }
      res = { status: 'ok', data: v, columns: Array.isArray(v) ? columnasDe(v) : [],
        meta: null, refreshing: false, truncated: false };
    } else if (Object.prototype.hasOwnProperty.call(FUENTES, id)) {
      var bruto = FUENTES[id];
      var filas, meta = null, cols = null;
      if (loaders[id]) {
        var salida;
        try { salida = loaders[id]({ answer: bruto, items: undefined }); } catch (e2) {
          console.error('Fallo al leer la fuente «' + id + '»', e2);
          res = { status: 'error', data: [], message: String(e2), columns: [], meta: null,
            refreshing: false, truncated: false };
          cache[id] = res; return res;
        }
        if (Array.isArray(salida)) { filas = salida; }
        else if (salida && Array.isArray(salida.rows)) { filas = salida.rows; cols = salida.columns || null; }
        else { var r0 = filasDe(salida); filas = r0.data; meta = r0.meta; }
      } else {
        var r1 = filasDe(bruto); filas = r1.data; meta = r1.meta;
      }
      res = { status: 'ok', data: filas, columns: cols || columnasDe(filas), meta: meta,
        refreshing: false, truncated: false };
    } else {
      res = { status: 'missing', data: [], columns: [], meta: null,
        refreshing: false, truncated: false, message: 'Esta fuente no está en la copia estática.' };
    }
    cache[id] = res;
    return res;
  }

  var dash = {
    colors: ['#6B7F4F', '#4F7FA8', '#C08A3E', '#8F757A', '#A8864E', '#5E7E7A',
             '#9A6A8C', '#7D8AA8', '#B07F5F', '#6F8F6B', '#A3A05A', '#86707F',
             '#5B6E8C', '#9D8456'],

    data: function (id) { return resolver(id); },

    loader: function (id, def) { loaders[id] = def && def.fn; },

    calc: function (id, def) { calcs[id] = { inputs: def.inputs || [], fn: def.fn }; },

    draw: function (nombre, fn) { dibujos[nombre] = fn; },

    onData: function (fn) { escuchas.push(fn); try { fn(); } catch (e) { console.error(e); } },

    refresh: function () {},

    params: function () { return {}; },
    setParams: function () {},
    resetParams: function () {},

    setLink: function (nombre) {
      try { history.replaceState(null, '', '#' + encodeURIComponent(nombre)); } catch (e) {}
    },
  };
  window.dash = dash;

  /* ---------- pintado ---------- */
  function pintar(el) {
    var fn = dibujos[el.dataset.draw];
    if (!fn) return;
    try { fn(el); } catch (e) { console.error('Fallo al pintar «' + el.dataset.draw + '»', e); }
  }

  function pintarTodo() {
    document.querySelectorAll('[data-draw]').forEach(function (el) {
      /* Lo que está oculto mide 0 y los gráficos saldrían vacíos: se pinta
         cuando la pestaña se abre, vía el ResizeObserver de abajo. */
      if (el.dataset.draw in dibujos) pintar(el);
    });
    escuchas.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } });
  }

  function arrancar() {
    pintarTodo();
    /* Repinta cada pieza cuando cambia de tamaño: cubre el cambio de pestaña
       (de ancho 0 a ancho real) y el redimensionado de la ventana. */
    if (window.ResizeObserver) {
      var anchos = new WeakMap();
      var ro = new ResizeObserver(function (entradas) {
        entradas.forEach(function (en) {
          var w = Math.round(en.contentRect.width);
          if (anchos.get(en.target) === w) return;
          anchos.set(en.target, w);
          pintar(en.target);
        });
      });
      document.querySelectorAll('[data-draw]').forEach(function (el) { ro.observe(el); });
    } else {
      var t;
      window.addEventListener('resize', function () {
        clearTimeout(t); t = setTimeout(pintarTodo, 150);
      });
    }
    window.addEventListener('beforeprint', pintarTodo);
  }

  /* core.js y views.js se cargan después de este fichero: se espera a que
     terminen de registrar sus dibujos antes de pintar. */
  if (document.readyState === 'complete') setTimeout(arrancar, 0);
  else window.addEventListener('load', arrancar);
})();
