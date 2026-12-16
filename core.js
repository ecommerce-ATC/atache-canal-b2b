/* Copiado del panel interno sin cambios, salvo el envoltorio de estas dos
   líneas: en el panel cada script corre en su propio ámbito y aquí son
   ficheros sueltos que compartirían el global. */
(function () {
/* Atache · panel multicanal. Formato, lectura de Shopify, cálculos y navegación. */
const A = (window.A = {});
A.MES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

A.miles = (n, dec) => {
  const s = Math.abs(n).toFixed(dec);
  const [a, b] = s.split('.');
  return (n < 0 && +s !== 0 ? '-' : '') + a.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (b ? ',' + b : '');
};
A.fmt = (v, f) => {
  if (v == null || v === '' || (typeof v === 'number' && !isFinite(v))) return '—';
  switch (f) {
    case 'eur': return A.miles(+v, 0) + ' €';
    case 'eur2': return A.miles(+v, 2) + ' €';
    case 'num': return A.miles(+v, 0);
    case 'pct': return A.miles(+v, 1) + ' %';
    case 'spct': return (+v > 0 ? '+' : '') + A.miles(+v, 1) + ' %';
    case 'ratio': return (+v > 0 ? '+' : '') + A.miles(+v * 100, 1) + ' %';
    case 'fecha': { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v)); return m ? m[3] + '/' + m[2] + '/' + m[1] : String(v); }
    default: return String(v);
  }
};
A.corto = (v) => (Math.abs(v) >= 1000 ? A.miles(v / 1000, Math.abs(v) >= 10000 ? 0 : 1) + 'k' : A.miles(v, 0));
A.el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
A.slug = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
A.listo = (d) => d && d.status === 'ok' && Array.isArray(d.data);
/* Quita el hueco gris en cuanto la fuente deja de cargar, haya datos o no. */
A.piel = (el, d) => { if (!d || d.status !== 'loading') el.classList.remove('dash-skeleton'); };

/* ---------- Shopify: la respuesta analítica viene como columnas + filas ---------- */
const leerShopify = ({ answer, items }) => {
  const trozo = (x) => {
    if (typeof x !== 'string') return null;
    const i = x.indexOf('{');
    if (i < 0) return null;
    let d = 0, q = false, e = false;
    for (let k = i; k < x.length; k++) {
      const c = x[k];
      if (q) { if (e) e = false; else if (c === '\\') e = true; else if (c === '"') q = false; }
      else if (c === '"') q = true;
      else if (c === '{') d++;
      else if (c === '}' && --d === 0) { try { return JSON.parse(x.slice(i, k + 1)); } catch (err) { return null; } }
    }
    return null;
  };
  /* Shopify puede devolver la tabla dentro de una envoltura distinta segun el dia
     (antes llegaba como texto dentro de «content»; ahora, como objeto bajo «data»).
     Por eso se recorren todas las claves y no solo las conocidas: si no, el panel
     se quedaba sin datos con el aviso «Shopify no ha devuelto una tabla». */
  const buscar = (x, out, prof) => {
    prof = prof || 0;
    if (x == null || prof > 8) return out;
    if (typeof x === 'string') { const o = trozo(x); if (o) out.push(o); }
    else if (Array.isArray(x)) x.forEach((y) => buscar(y, out, prof + 1));
    else if (typeof x === 'object') {
      out.push(x);
      if (typeof x.text === 'string') buscar(x.text, out, prof + 1);
      Object.keys(x).forEach((k) => {
        if (k !== 'text' && x[k] && typeof x[k] === 'object') buscar(x[k], out, prof + 1);
      });
    }
    return out;
  };
  const o = buscar([answer, items], []).find((c) => Array.isArray(c.columns) && Array.isArray(c.rows));
  if (!o) throw new Error('Shopify no ha devuelto una tabla de resultados.');
  const cols = o.columns.map((c) => (typeof c === 'string' ? { name: c, dataType: '' } : c));
  const numerica = (t) => /MONEY|INTEGER|FLOAT|NUMBER|PERCENT|DECIMAL/i.test(t || '');
  return o.rows.map((r) => (Array.isArray(r)
    ? Object.fromEntries(cols.map((c, k) => [c.name, numerica(c.dataType) ? Number(r[k]) : r[k]]))
    : Object.fromEntries(cols.map((c) => [c.name,
      numerica(c.dataType) && r[c.name] != null ? Number(r[c.name]) : r[c.name]]))));
};
/* Web: las tres fuentes son consultas ShopifyQL en vivo. Ojo: si la consulta está
   mal escrita, Shopify responde sin error HTTP pero con parseErrors, así que hay
   que mirarlos o el panel se quedaría en blanco sin decir por qué. */
const leerShopifyQL = (res) => {
  const errs = [];
  const buscarErr = (x) => {
    if (!x || typeof x !== 'object') return;
    if (Array.isArray(x.parseErrors)) x.parseErrors.forEach((e) => errs.push(String(e)));
    Object.keys(x).forEach((k) => buscarErr(x[k]));
  };
  buscarErr(res && res.answer);
  if (errs.length) throw new Error('ShopifyQL: ' + errs.join(' · '));
  return leerShopify(res);
};
const DESC_QL = 'Shopify devuelve la tabla dentro de tableData, con sus columnas y sus filas. El loader la localiza, comprueba que la consulta no tenga errores de sintaxis y convierte a número las columnas de importe y de recuento.';
dash.loader('web_mensual', { description: DESC_QL, fn: leerShopifyQL });
dash.loader('web_canales', { description: DESC_QL, fn: leerShopifyQL });
dash.loader('web_productos', { description: DESC_QL, fn: leerShopifyQL });

/* ---------- Facturas: Excel de Drive (Google Sheets) en vivo ---------- */
dash.loader('facturas', {
  description: 'Lee el Google Sheet: la primera fila son las cabeceras y el resto, las facturas. Convierte el importe a número.',
  fn: ({ answer }) => {
    const hallar = (x) => {
      if (!x || typeof x !== 'object') return null;
      if (Array.isArray(x.values)) return x.values;
      for (const k of Object.keys(x)) { const r = hallar(x[k]); if (r) return r; }
      return null;
    };
    const v = hallar(answer) || [];
    if (!v.length) return { columns: [], rows: [] };
    const cols = v[0].map((c) => String(c == null ? '' : c).trim());
    const iImp = cols.indexOf('Importe (€)');
    const rows = v.slice(1)
      .filter((r) => r && r.some((c) => c !== '' && c != null))
      .map((r) => {
        const o = {};
        cols.forEach((c, i) => {
          let cell = r[i] == null ? '' : r[i];
          if (i === iImp && cell !== '' && typeof cell !== 'number') {
            const n = Number(String(cell).replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, ''));
            if (isFinite(n)) cell = n;
          }
          o[c] = cell;
        });
        return o;
      });
    return { columns: cols, rows };
  },
});

/* ---------- Plan: calendario promocional de Drive (Google Sheets) en vivo ---------- */
dash.loader('plan_acciones', {
  description: 'Lee la hoja «Detalle de Acciones» del calendario promocional: una fila por acción. Pasa las fechas a formato año-mes-día y el coste a número.',
  fn: ({ answer }) => {
    const hallar = (x) => {
      if (!x || typeof x !== 'object') return null;
      if (Array.isArray(x.values)) return x.values;
      for (const k of Object.keys(x)) { const r = hallar(x[k]); if (r) return r; }
      return null;
    };
    const v = hallar(answer) || [];
    const cab = (v[0] || []).map((c) => String(c == null ? '' : c).trim());
    const campos = { ecommerce: 'Ecommerce', accion: 'Formato / Acción', canal: 'Canal', inicio: 'Fecha inicio',
      fin: 'Fecha fin', estado: 'Estado', coste: 'Coste (€)', notas: 'Notas', con_atache: '¿Acción Atache?' };
    const pos = {};
    Object.keys(campos).forEach((k) => {
      pos[k] = cab.indexOf(campos[k]);
      if (pos[k] < 0) throw new Error('Falta la columna «' + campos[k] + '» en «Detalle de Acciones».');
    });
    const texto = (r, k) => String(r[pos[k]] == null ? '' : r[pos[k]]).trim();
    const fecha = (s) => {
      const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
      return m ? m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0') : '';
    };
    const importe = (s) => {
      const t = s.replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '');
      return t && isFinite(Number(t)) ? Number(t) : null;
    };
    const rows = v.slice(1)
      .filter((r) => r && (texto(r, 'ecommerce') || texto(r, 'accion')))
      .map((r) => ({
        ecommerce: texto(r, 'ecommerce'), accion: texto(r, 'accion'),
        canal: texto(r, 'canal') === '-' ? '' : texto(r, 'canal'),
        inicio: fecha(texto(r, 'inicio')), fin: fecha(texto(r, 'fin')),
        estado: texto(r, 'estado'), coste: importe(texto(r, 'coste')),
        con_atache: texto(r, 'con_atache'), notas: texto(r, 'notas'),
      }));
    return { columns: Object.keys(campos), rows };
  },
});

dash.calc('facturas_resumen', {
  title: 'Facturas: totales',
  description: 'Cuenta las facturas y redenciones del Excel y suma el importe total, el pendiente de cobro y el pagado.',
  inputs: ['facturas'],
  fn: (facturas) => {
    const r2 = (x) => Math.round(x * 100) / 100;
    const imp = (r) => (typeof r['Importe (€)'] === 'number' ? r['Importe (€)'] : 0);
    const es = (r, p) => String(r.Estado || '').toLowerCase().startsWith(p);
    return [{
      n: facturas.length,
      total: r2(facturas.reduce((t, r) => t + imp(r), 0)),
      pendiente: r2(facturas.filter((r) => es(r, 'pend')).reduce((t, r) => t + imp(r), 0)),
      pagado: r2(facturas.filter((r) => es(r, 'pag')).reduce((t, r) => t + imp(r), 0)),
    }];
  },
});

/* ---------- cálculos ---------- */
dash.calc('panorama_mensual', {
  title: 'Ventas por mes y canal',
  description: 'Une el B2B del Máster con la web (Shopify) y con Amazon, mes a mes, y arrastra el total de 2025 del B2B para comparar. Si alguno de los tres no trae datos, cuenta como cero y los demás se siguen viendo.',
  inputs: ['b2b_mensual', 'amazon_mensual', 'web_mensual'],
  fn: (b2bMensual, amazonMensual, webMensual) => {
    webMensual = Array.isArray(webMensual) ? webMensual : [];
    const r2 = (x) => Math.round(x * 100) / 100;
    const web = (ym) => {
      const f = webMensual.filter((r) => String(r.month).slice(0, 7) === ym
        && ['Online Store', 'Shop'].includes(r.sales_channel));
      return f.reduce((t, r) => t + (+r.net_sales || 0), 0);
    };
    const amz = (ym) => {
      const r = amazonMensual.find((x) => x.ym === ym);
      return r ? +r.ventas || 0 : 0;
    };
    return b2bMensual.map((m) => {
      const mm = String(m.mes).padStart(2, '0');
      const w = web('2026-' + mm), a = amz('2026-' + mm);
      const b = m.v26;
      const hay = b != null || w !== 0 || a !== 0;
      return { mes: m.mes, etq: m.etq, b2b26: b, web26: hay ? r2(w) : null, amz26: hay ? r2(a) : null,
        total26: hay ? r2((b || 0) + w + a) : null, total25: m.v25 };
    });
  },
});

dash.calc('panorama_resumen', {
  title: 'Resumen del canal',
  description: 'Totales de 2026 por canal, su peso sobre el total y la variación del B2B frente al año completo de 2025.',
  inputs: ['panorama_mensual', 'b2b_clientes'],
  fn: (panoramaMensual, b2bClientes) => {
    const r2 = (x) => Math.round(x * 100) / 100;
    const s = (k) => panoramaMensual.reduce((t, m) => t + (+m[k] || 0), 0);
    const b26 = s('b2b26'), w26 = s('web26'), a26 = s('amz26'), t26 = b26 + w26 + a26, b25 = s('total25');
    const activos = b2bClientes.filter((c) => c.v26);
    return [{
      total26: r2(t26), b2b26: r2(b26), web26: r2(w26), amz26: r2(a26), b2b25: r2(b25),
      peso_b2b: t26 ? Math.round(b26 / t26 * 1000) / 10 : null,
      peso_web: t26 ? Math.round(w26 / t26 * 1000) / 10 : null,
      peso_directo: t26 ? Math.round((w26 + a26) / t26 * 1000) / 10 : null,
      var_b2b: b25 ? Math.round((b26 / b25 - 1) * 1000) / 10 : null,
      n_ecom: activos.length,
      n_nuevos: b2bClientes.filter((c) => c.v26 && !c.v25).length,
    }];
  },
});

dash.calc('web_resumen', {
  title: 'Web: cifras de 2026',
  description: 'Suma los meses de la tienda online y de Shop: ventas netas, pedidos, unidades, ticket medio y peso de los descuentos.',
  inputs: ['web_mensual'],
  fn: (webMensual) => {
    const f = webMensual.filter((r) => ['Online Store', 'Shop'].includes(r.sales_channel)
      && String(r.month).startsWith('2026'));
    const s = (k) => f.reduce((t, r) => t + (+r[k] || 0), 0);
    const r2 = (x) => Math.round(x * 100) / 100;
    const net = s('net_sales'), ped = s('orders'), bruto = s('gross_sales');
    return [{ net_sales: r2(net), gross_sales: r2(bruto), orders: ped, uds: s('net_items_sold'),
      ticket: ped ? r2(net / ped) : null, descuentos: r2(s('discounts')),
      descuento_pct: bruto ? Math.round(-s('discounts') / bruto * 1000) / 10 : null }];
  },
});

dash.calc('b2b_resumen', {
  title: 'B2B: cifras del canal',
  description: 'Totales de la cartera de ecommerce: facturación 2026 y 2025, cuántos facturan, cuántos son altas nuevas y cuál pesa más.',
  inputs: ['b2b_clientes'],
  fn: (b2bClientes) => {
    const r2 = (x) => Math.round(x * 100) / 100;
    const act = b2bClientes.filter((c) => c.v26);
    const v26 = act.reduce((t, c) => t + c.v26, 0);
    const v25 = b2bClientes.reduce((t, c) => t + (+c.v25 || 0), 0);
    const top = act.slice().sort((a, b) => b.v26 - a.v26)[0] || {};
    return [{ v26: r2(v26), v25: r2(v25),
      var: v25 ? Math.round((v26 / v25 - 1) * 1000) / 10 : null,
      n: act.length, n_nuevos: act.filter((c) => !c.v25).length,
      top: top.cliente || null, top_peso: v26 && top.v26 ? Math.round(top.v26 / v26 * 1000) / 10 : null }];
  },
});

dash.calc('estrategia_reparto', {
  title: 'Reparto por estrategia',
  description: 'Agrupa la facturación B2B por estrategia de cliente: 2026 (YTD Wolf) y 2025 (sell-in del año). NUEVO CANAL se une a NUEVO.',
  inputs: ['b2b_clientes'],
  fn: (b2bClientes) => {
    const norm = (e) => { const s = String(e || '').toUpperCase().trim(); return s.indexOf('NUEVO') === 0 ? 'NUEVO' : s; };
    const ORDEN = ['RECUPERAR', 'CRECIENDO', 'NUEVO', 'DECLIVE', 'ESTABLE'];
    const acc = {};
    b2bClientes.forEach((c) => {
      const e = norm(c.estrategia);
      if (!e) return;
      acc[e] = acc[e] || { estrategia: e, v26: 0, v25: 0 };
      acc[e].v26 += +c.v26 || 0;
      acc[e].v25 += +c.v25 || 0;
    });
    const r2 = (x) => Math.round(x * 100) / 100;
    return ORDEN.filter((e) => acc[e]).map((e) => ({ estrategia: e, v26: r2(acc[e].v26), v25: r2(acc[e].v25) }));
  },
});

dash.calc('b2b_comparativa', {
  title: 'B2B 2026 vs 2025 (dos cortes)',
  description: 'Comparativa interanual del B2B en dos periodos: enero-noviembre (meses cerrados) y YTD a la fecha del último export de Wolf, con diciembre de 2025 prorrateado a esos mismos días para que la comparación sea justa.',
  inputs: ['b2b_mensual'],
  fn: (m) => {
    /* Fecha del último export de Wolf que se ha cargado en el panel.
       ACTUALIZAR AQUÍ al subir un export nuevo: de aquí salen la etiqueta del
       corte y el prorrateo de diciembre de 2025. */
    const CORTE = '2026-12-16';
    const diaCorte = Number(CORTE.slice(8, 10));
    const DIAS_DIC = 31;
    const s = (k, hasta) => m.filter((r) => r.mes <= hasta).reduce((t, r) => t + (+r[k] || 0), 0);
    const r2 = (x) => Math.round(x * 100) / 100;
    const pc = (a, b) => (b ? Math.round((a / b - 1) * 1000) / 10 : null);
    const en26 = s('v26', 11), en25 = s('v25', 11);
    const ytd26 = s('v26', 12);
    const dic25 = (m.find((r) => r.mes === 12) || {}).v25 || 0;
    const ytd25 = en25 + dic25 * (diaCorte / DIAS_DIC);
    return [
      { periodo: 'Enero – noviembre', nota: 'meses cerrados', v26: r2(en26), v25: r2(en25), var: pc(en26, en25), est: false },
      { periodo: 'YTD a ' + diaCorte + ' dic', nota: 'dic 2025 prorrateado a ' + diaCorte + ' días', v26: r2(ytd26), v25: r2(ytd25), var: pc(ytd26, ytd25), est: true },
    ];
  },
});

dash.calc('precios_hoy', {
  title: 'Última lectura de cada operador',
  description: 'De todo el histórico del radar, se queda con la fecha más reciente de cada operador. Alerta por debajo de la tolerancia de canal.',
  inputs: ['precios_operadores'],
  fn: (preciosOperadores) => {
    const TOLERANCIA = -10;
    const ult = new Map();
    preciosOperadores.forEach((r) => {
      const prev = ult.get(r.operador);
      if (!prev || r.fecha > prev.fecha) ult.set(r.operador, r);
    });
    return [...ult.values()]
      .map((r) => ({ operador: r.operador, fecha: r.fecha, skus: r.skus,
        pct_medio: r.pct_medio, pct_fuera: r.pct_fuera,
        estado: r.pct_medio < TOLERANCIA ? 'Alerta' : 'Bajo control' }))
      .sort((a, b) => a.pct_medio - b.pct_medio);
  },
});

dash.calc('precios_mes', {
  title: 'Posición media del mes por operador',
  description: 'Media del mes en curso (todos los días con informe de ese mes) del % sobre PVP y del % fuera de norma, por operador. Semáforo por el % medio: Bajo control > -12%, Recuperar -12% a -20%, Alerta < -20%.',
  inputs: ['precios_operadores'],
  fn: (precios) => {
    if (!precios.length) return [];
    const mes = precios.reduce((m, r) => (r.fecha > m ? r.fecha : m), '').slice(0, 7);
    const acc = {};
    precios.filter((r) => String(r.fecha).slice(0, 7) === mes).forEach((r) => {
      const o = acc[r.operador] || (acc[r.operador] = { operador: r.operador, sm: 0, sf: 0, n: 0, skus: 0 });
      o.sm += +r.pct_medio || 0; o.sf += +r.pct_fuera || 0; o.n += 1; o.skus = Math.max(o.skus, +r.skus || 0);
    });
    const estado = (p) => (p < -20 ? 'Alerta' : p < -12 ? 'Recuperar' : 'Bajo control');
    const r1 = (x) => Math.round(x * 10) / 10;
    return Object.values(acc).map((o) => ({ operador: o.operador, dias: o.n, skus: o.skus,
      pct_medio: r1(o.sm / o.n), pct_fuera: r1(o.sf / o.n), estado: estado(o.sm / o.n), mes }))
      .sort((a, b) => a.pct_medio - b.pct_medio);
  },
});

dash.calc('eco_fichas', {
  title: 'Ficha por ecommerce',
  description: 'Junta la facturación de cada ecommerce con su última lectura de precio del radar y con su gestión comercial, emparejando por nombre.',
  inputs: ['b2b_clientes', 'precios_hoy', 'b2b_gestion'],
  fn: (b2bClientes, preciosHoy, b2bGestion) => {
    const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const porPrecio = new Map(preciosHoy.map((p) => [norm(p.operador), p]));
    const porGestion = new Map(b2bGestion.map((g) => [norm(g.cliente), g]));
    return b2bClientes.slice().sort((a, b) => (b.v26 || 0) - (a.v26 || 0)).map((c) => {
      const n = norm(c.cliente);
      const p = porPrecio.get(n) || [...porPrecio.entries()].find(([k]) => k.includes(n) || n.includes(k))?.[1];
      const g = porGestion.get(n) || {};
      return { cliente: c.cliente, razon_social: c.razon_social, web: c.web, estrategia: c.estrategia,
        v26: c.v26, v25: c.v25, var: c.var,
        pct_medio: p ? p.pct_medio : null, estado_precio: p ? p.estado : null,
        estado: g.estado || null, interlocutor: g.interlocutor || null,
        ultima_reunion: g.ultima_reunion || null, proxima: g.proxima || null, detalle: g.detalle || null };
    });
  },
});

dash.calc('comunicaciones_resumen', {
  title: 'Comunicaciones: totales',
  description: 'Cuenta los e-retailers con contacto, sus conversaciones y correos enviados, y qué parte del esfuerzo se concentra en las cuatro cuentas con más correos.',
  inputs: ['comunicaciones', 'decisiones'],
  fn: (comunicaciones, decisiones) => {
    const env = comunicaciones.reduce((t, r) => t + (+r.enviados || 0), 0);
    const top4 = comunicaciones.slice().sort((a, b) => b.enviados - a.enviados).slice(0, 4)
      .reduce((t, r) => t + r.enviados, 0);
    return [{ n_eret: comunicaciones.length,
      n_conv: comunicaciones.reduce((t, r) => t + (+r.conversaciones || 0), 0),
      enviados: env, concentracion: env ? Math.round(top4 / env * 1000) / 10 : null,
      n_dec: decisiones.length,
      n_urg: decisiones.filter((d) => d.prioridad === 'Urgente').length }];
  },
});

/* ---------- navegación ---------- */
A.actual = 'panorama';
A.canales = ['web', 'amazon', 'b2b'];
A.ir = (id, sube) => {
  const vistas = [...document.querySelectorAll('.at-view')];
  if (!vistas.some((s) => s.id === id)) id = 'panorama';
  A.actual = id;
  vistas.forEach((s) => { s.hidden = s.id !== id; });
  document.querySelectorAll('#at-tabs [data-v]').forEach((b) => { b.classList.toggle('on', b.dataset.v === id); });
  document.querySelectorAll('#at-tabs .at-dd').forEach((dd) => {
    const bt = dd.querySelector('.at-ddbtn');
    if (bt) bt.classList.toggle('on', [...dd.querySelectorAll('[data-v]')].some((b) => b.dataset.v === id));
    dd.classList.remove('open');
  });
  dash.setLink(id);
  if (sube) document.querySelectorAll('#at-root').forEach((r) => { r.scrollIntoView({ block: 'start' }); });
};
document.querySelectorAll('#at-tabs').forEach((nav) => nav.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-v]');
  if (b) return A.ir(b.dataset.v, true);
  const dd = ev.target.closest('.at-ddbtn');
  if (dd) dd.parentElement.classList.toggle('open');
}));
document.querySelectorAll('#b2b-subtabs').forEach((nav) => nav.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-s]');
  if (!b) return;
  nav.querySelectorAll('[data-s]').forEach((x) => { x.classList.toggle('on', x === b); });
  ['b2b-resumen', 'b2b-precios', 'b2b-plan'].forEach((id) => {
    document.querySelectorAll('#' + id).forEach((s) => { s.hidden = id !== b.dataset.s; });
  });
}));
window.addEventListener('beforeprint', () => {
  document.querySelectorAll('.at-view').forEach((s) => { s.hidden = false; });
  ['b2b-resumen', 'b2b-precios', 'b2b-plan'].forEach((id) => {
    document.querySelectorAll('#' + id).forEach((s) => { s.hidden = false; });
  });
});
window.addEventListener('afterprint', () => { A.ir(A.actual, false); });
if (location.hash.length > 1) A.ir(decodeURIComponent(location.hash.slice(1)), false);

dash.calc('amazon_resumen', {
  title: 'Amazon: totales de sep-dic',
  description: 'Suma los meses disponibles (sep-dic, con diciembre parcial a 16/12): ventas, unidades, publicidad y ventas atribuidas a anuncios. ACOS = publicidad / ventas atribuidas; peso de la publicidad = publicidad / ventas totales.',
  inputs: ['amazon_mensual'],
  fn: (amazonMensual) => {
    const r2 = (x) => Math.round(x * 100) / 100;
    const s = (k) => amazonMensual.reduce((t, m) => t + (+m[k] || 0), 0);
    const v = s('ventas'), pub = s('publicidad'), vpub = s('ventas_pub'), u = s('uds');
    return [{ ventas: r2(v), uds: u, publicidad: r2(pub), ventas_pub: r2(vpub),
      acos: vpub ? Math.round(pub / vpub * 1000) / 10 : null,
      peso_pub: v ? Math.round(pub / v * 1000) / 10 : null,
      ticket: u ? r2(v / u) : null,
      refs: Math.max(0, ...amazonMensual.map((m) => +m.referencias || 0)) }];
  },
});

dash.calc('amazon_ultimo', {
  title: 'Amazon: referencias del último mes',
  description: 'Las filas del mes más reciente del export, ordenadas por ventas.',
  inputs: ['amazon_productos'],
  fn: (amazonProductos) => {
    const ultimo = amazonProductos.reduce((t, r) => (r.ym > t ? r.ym : t), '');
    return amazonProductos.filter((r) => r.ym === ultimo).sort((a, b) => b.ventas - a.ventas);
  },
});
})();
