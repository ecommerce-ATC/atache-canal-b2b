(function () {
/* Atache · panel multicanal. Dibujos. */
const A = window.A;

/* --- valores sueltos --- */
const valor = (nombre, fuente, campo, formato, extra) => dash.draw(nombre, (el) => {
  const d = dash.data(fuente);
  A.piel(el, d);
  el.classList.remove('at-pos', 'at-neg');
  if (!A.listo(d) || !d.data.length) { el.textContent = '—'; return; }
  const fila = d.data[0];
  const v = typeof campo === 'function' ? campo(fila, d.data) : fila[campo];
  el.textContent = typeof formato === 'function' ? formato(v, fila) : A.fmt(v, formato);
  if (extra === 'tono' && typeof v === 'number' && v !== 0) el.classList.add(v > 0 ? 'at-pos' : 'at-neg');
});

valor('corte', 'precios_canal', (f, todas) => todas[todas.length - 1].fecha, 'fecha');

/* Panorama */
valor('pan_total', 'panorama_resumen', 'total26', 'eur');
valor('pan_peso_b2b', 'panorama_resumen', 'peso_b2b', 'pct');
valor('pan_peso_web', 'panorama_resumen', 'peso_web', 'pct');
valor('pan_peso_directo', 'panorama_resumen', 'peso_directo', 'pct');
valor('k_amz26', 'panorama_resumen', 'amz26', 'eur');
valor('pan_var_b2b', 'b2b_comparativa', (f, t) => (t[1] ? t[1].var : null), 'spct', 'tono');
valor('k_tot26', 'panorama_resumen', 'total26', 'eur');
valor('k_b2b26', 'panorama_resumen', 'b2b26', 'eur');
valor('k_b2b_var', 'b2b_comparativa', (f, t) => (t[1] ? t[1].var : null), (v) => A.fmt(v, 'spct') + ' vs 2025 (mismo periodo)', 'tono');
valor('k_web26', 'panorama_resumen', 'web26', 'eur');
valor('k_b2b25', 'panorama_resumen', 'b2b25', 'eur');
valor('k_necom', 'panorama_resumen', 'n_ecom', 'num');
valor('k_web_ped', 'web_resumen', 'orders', (v) => A.fmt(v, 'num') + ' pedidos');

/* Web */
valor('w_net', 'web_resumen', 'net_sales', 'eur');
valor('w_bruto', 'web_resumen', 'gross_sales', (v) => A.fmt(v, 'eur') + ' brutos');
valor('w_ped', 'web_resumen', 'orders', 'num');
valor('w_uds', 'web_resumen', 'uds', (v) => A.fmt(v, 'num') + ' unidades');
valor('w_ticket', 'web_resumen', 'ticket', 'eur2');
valor('w_dto', 'web_resumen', 'descuento_pct', 'pct');
valor('w_dto_eur', 'web_resumen', 'descuentos', (v) => A.fmt(Math.abs(v), 'eur') + ' en descuentos');

/* B2B */
valor('b_v26', 'b2b_resumen', 'v26', 'eur');
valor('b_var', 'b2b_comparativa', (f, t) => (t[1] ? t[1].var : null), (v) => A.fmt(v, 'spct') + ' vs 2025 (mismo periodo)', 'tono');
valor('b_v25', 'b2b_resumen', 'v25', 'eur');
valor('b_nclientes', 'b2b_resumen', 'n', 'num');
valor('b_nnuevos', 'b2b_resumen', 'n_nuevos', (v) => A.fmt(v, 'num') + ' altas de 2026');
valor('b_top', 'b2b_resumen', 'top', 'txt');
valor('b_top_peso', 'b2b_resumen', 'top_peso', (v) => A.fmt(v, 'pct') + ' del canal');

/* Panorama: donuts de reparto por estrategia */
const ESTR_COLOR = { RECUPERAR: '#c17a3f', CRECIENDO: '#5a7d4f', NUEVO: '#3f8a8a', DECLIVE: '#b0423a', ESTABLE: '#3a5a78' };
const donutEstr = (filas, campo, centro, etiqueta) => {
  const w = 190, h = 190, R = 86, r0 = 54;
  const svg = d3.create('svg').attr('width', w).attr('height', h).attr('viewBox', `0 0 ${w} ${h}`)
    .attr('role', 'img').attr('aria-label', etiqueta);
  const g = svg.append('g').attr('transform', `translate(${w / 2},${h / 2})`);
  const pie = d3.pie().sort(null).value((r) => +r[campo] || 0);
  const arc = d3.arc().innerRadius(r0).outerRadius(R).padAngle(0.014).cornerRadius(2);
  g.selectAll('path').data(pie(filas.filter((r) => +r[campo] > 0))).join('path')
    .attr('d', arc).attr('fill', (d) => ESTR_COLOR[d.data.estrategia] || '#9a9a9a');
  g.append('text').attr('text-anchor', 'middle').attr('y', 2)
    .attr('font-size', 24).attr('font-weight', 700).attr('fill', 'var(--color-fg)').text(centro);
  g.append('text').attr('text-anchor', 'middle').attr('y', 20)
    .attr('font-size', 10).attr('fill', 'var(--cds-text-secondary)')
    .attr('letter-spacing', '0.06em').text(etiqueta.toUpperCase());
  return svg.node();
};
dash.draw('pan_estrategia', (box) => {
  const d = dash.data('estrategia_reparto');
  box.replaceChildren();
  if (!A.listo(d) || !d.data.length) { box.append(A.el('p', 'at-vacio', d.status === 'loading' ? 'Cargando…' : '—')); return; }
  const filas = d.data;
  const t26 = filas.reduce((t, r) => t + (+r.v26 || 0), 0);
  const t25 = filas.reduce((t, r) => t + (+r.v25 || 0), 0);
  const wrap = A.el('div');
  wrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:24px;justify-content:center;align-items:center;margin:4px 0 14px';
  const c26 = A.el('div'); c26.append(donutEstr(filas, 'v26', A.corto(t26) + '€', 'YTD 2026'));
  const c25 = A.el('div'); c25.append(donutEstr(filas.filter((r) => +r.v25 > 0), 'v25', A.corto(t25) + '€', 'Sell-in 2025'));
  wrap.append(c26, c25);
  const leg = A.el('div');
  leg.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px 16px;justify-content:center;font-size:12.5px';
  filas.forEach((r) => {
    const pc = t26 ? Math.round(r.v26 / t26 * 100) : 0;
    const it = A.el('span'); it.style.cssText = 'display:inline-flex;align-items:center;gap:6px';
    const sw = A.el('i'); sw.style.cssText = `width:10px;height:10px;border-radius:2px;display:inline-block;background:${ESTR_COLOR[r.estrategia] || '#9a9a9a'}`;
    it.append(sw, document.createTextNode(`${r.estrategia} · ${pc}%`));
    leg.append(it);
  });
  box.append(wrap, leg);
});

dash.draw('pan_comparativa', (box) => {
  const d = dash.data('b2b_comparativa');
  box.replaceChildren();
  if (!A.listo(d) || !d.data.length) { box.append(A.el('p', 'at-vacio', '—')); return; }
  const cell = (txt, lab, extra) => {
    const c = A.el('div'); c.style.cssText = 'text-align:right;min-width:96px';
    const a = A.el('div', '', txt); if (extra) a.style.cssText = extra;
    const b = A.el('div', '', lab); b.style.cssText = 'font-size:10px;color:var(--cds-text-secondary)';
    c.append(a, b); return c;
  };
  d.data.forEach((r) => {
    const fila = A.el('div');
    fila.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:12px 0;border-top:1px solid rgba(128,128,128,.18)';
    const tit = A.el('div'); tit.style.cssText = 'flex:1 1 150px;min-width:150px';
    const t1 = A.el('div', '', r.periodo); t1.style.cssText = 'font-weight:600';
    const t2 = A.el('div', '', r.nota); t2.style.cssText = 'font-size:11px;color:var(--cds-text-secondary)';
    tit.append(t1, t2);
    const v = A.el('div', (typeof r.var === 'number' && r.var !== 0) ? (r.var > 0 ? 'at-pos' : 'at-neg') : '', A.fmt(r.var, 'spct'));
    v.style.cssText = 'min-width:72px;text-align:right;font-weight:700;font-size:17px';
    fila.append(tit, cell(A.fmt(r.v26, 'eur'), '2026', 'font-weight:600'), cell(A.fmt(r.v25, 'eur') + (r.est ? ' *' : ''), '2025'), v);
    box.append(fila);
  });
  if (d.data.some((r) => r.est)) {
    const note = A.el('p', 'at-sub', '* Cifra estimada: el periodo de 2025 se prorratea para que las dos columnas cubran los mismos días.');
    note.style.cssText = 'margin-top:10px';
    box.append(note);
  }
});

/* Precios · todo lo de arriba es la media del mes en curso, no la lectura de un día */
valor('p_pct', 'precios_mes_canal', 'pct_incumpl', 'pct');
valor('p_fecha', 'precios_mes_canal', 'dias', (v) => 'media de ' + A.fmt(v, 'num') + ' sesiones del mes');
valor('p_ofertas', 'precios_mes_canal', 'ofertas', 'num');
valor('p_incumplen', 'precios_mes_canal', 'incumplen', (v) => A.fmt(v, 'num') + ' incumplen de media');
valor('p_fuera', 'precios_mes', (f, t) => t.filter((r) => r.estado !== 'Bajo control').length, 'num');
valor('p_nops', 'precios_mes', (f, t) => t.length, 'num');

/* --- tablas --- */
const tabla = (nombre, opciones = {}) => dash.draw(nombre, (tb) => {
  const t = tb.closest('table');
  if (!t) return;
  const d = dash.data(t.dataset.source);
  const ths = [...t.querySelectorAll('thead th')];
  const aviso = (txt) => {
    const tr = A.el('tr'), td = A.el('td', 'at-vacio', txt);
    td.colSpan = ths.length || 1;
    tr.append(td);
    tb.replaceChildren(tr);
  };
  if (d.status === 'loading') return aviso('Cargando…');
  if (d.status === 'error') return aviso('Esta tabla no se ha podido cargar.');
  if (!A.listo(d)) return aviso('—');
  let filas = d.data.slice();
  if (opciones.filtro) filas = filas.filter(opciones.filtro);
  if (opciones.orden) filas.sort(opciones.orden);
  if (opciones.limite) filas = filas.slice(0, opciones.limite);
  if (!filas.length) return aviso(opciones.vacio || 'Sin datos todavía.');
  const clave = (t.dataset.rowKey || '').split(',').filter(Boolean);
  tb.replaceChildren(...filas.map((r) => {
    const tr = A.el('tr');
    if (clave.length) {
      tr.dataset.key = clave.length > 1
        ? clave.map((k) => encodeURIComponent(String(r[k]))).join(',')
        : String(r[clave[0]]);
    }
    ths.forEach((th) => {
      const campo = th.dataset.field, v = r[campo];
      const f = (opciones.formatos || {})[campo];
      const td = A.el('td', th.classList.contains('at-r') ? 'at-n' : '');
      if (f === 'chip') { if (v != null && v !== '') td.append(A.el('span', 'at-chip at-c-' + A.slug(v), String(v))); }
      else td.textContent = typeof f === 'function' ? f(v, r) : A.fmt(v, f || 'txt');
      if ((opciones.tono || []).includes(campo) && typeof v === 'number' && v !== 0) {
        td.classList.add(v > 0 ? 'at-pos' : 'at-neg');
      }
      tr.append(td);
    });
    return tr;
  }));
});

tabla('w_canales', { formatos: { net_sales: 'eur', orders: 'num' }, orden: (a, b) => b.net_sales - a.net_sales });
tabla('w_productos', {
  formatos: { net_sales: 'eur', net_items_sold: 'num', orders: 'num', discounts: (v) => A.fmt(Math.abs(v), 'eur') },
  filtro: (r) => !!r.product_title,
  orden: (a, b) => b.net_sales - a.net_sales, limite: 20,
});
tabla('b_tabla', {
  formatos: { v26: 'eur', v25: 'eur', var: 'ratio', estrategia: 'chip' },
  tono: ['var'], orden: (a, b) => (b.v26 || 0) - (a.v26 || 0),
});
tabla('p_radar', {
  formatos: { dias: 'num', skus: 'num', pct_medio: 'pct', pct_fuera: 'pct', estado: 'chip' },
  tono: ['pct_medio'],
});

/* Precios: barras de posición media del mes por operador */
dash.draw('p_barras', (box) => {
  const d = dash.data('precios_mes');
  if (!A.listo(d) || !d.data.length) { box.replaceChildren(A.el('p', 'at-vacio', d.status === 'loading' ? 'Cargando…' : '—')); return; }
  const filas = d.data.slice().sort((a, b) => a.pct_medio - b.pct_medio);
  const color = (e) => (e === 'Alerta' ? '#b0423a' : e === 'Recuperar' ? '#d39a3a' : '#5a7d4f');
  const w = Math.max(320, box.clientWidth || 0), rowH = 26, m = { t: 22, r: 52, b: 8, l: 150 };
  const h = m.t + m.b + filas.length * rowH;
  const min = Math.min(-30, (d3.min(filas, (r) => r.pct_medio) || -10) - 2);
  const max = Math.max(5, (d3.max(filas, (r) => r.pct_medio) || 0) + 2);
  const x = d3.scaleLinear().domain([min, max]).range([m.l, w - m.r]);
  const svg = d3.create('svg').attr('width', w).attr('height', h).attr('viewBox', `0 0 ${w} ${h}`)
    .attr('role', 'img').attr('aria-label', 'Posición media del mes por operador frente al PVP');
  [[0, 'PVP', 'start', 4, 'none'], [-10, '-10%', 'end', -4, '4 3']].forEach(([v, txt, anc, dx, dsh]) => {
    svg.append('line').attr('x1', x(v)).attr('x2', x(v)).attr('y1', m.t - 6).attr('y2', h - m.b)
      .style('stroke', v === 0 ? 'var(--cds-text-secondary)' : 'var(--cds-chart-reference)').attr('stroke-width', 1).attr('stroke-dasharray', dsh);
    svg.append('text').attr('x', x(v) + dx).attr('y', 12).attr('text-anchor', anc)
      .attr('font-size', 9.5).attr('fill', 'var(--cds-text-secondary)').text(txt);
  });
  filas.forEach((r, i) => {
    const y = m.t + i * rowH + rowH / 2;
    svg.append('text').attr('x', m.l - 10).attr('y', y + 4).attr('text-anchor', 'end')
      .attr('font-size', 11.5).attr('fill', 'var(--color-fg)').text(r.operador);
    const x0 = x(Math.min(0, r.pct_medio)), x1 = x(Math.max(0, r.pct_medio));
    svg.append('rect').attr('x', x0).attr('y', y - 7).attr('width', Math.max(1, x1 - x0)).attr('height', 14)
      .attr('rx', 2).style('fill', color(r.estado)).attr('opacity', 0.92);
    const farIzq = r.pct_medio < 0 && (x0 - 5) < (m.l + 48);
    svg.append('text').attr('x', r.pct_medio < 0 ? (farIzq ? x1 + 5 : x0 - 5) : x1 + 5).attr('y', y + 4)
      .attr('text-anchor', r.pct_medio < 0 ? (farIzq ? 'start' : 'end') : 'start')
      .attr('font-size', 11).attr('font-weight', 600).style('fill', color(r.estado))
      .text(A.fmt(r.pct_medio, 'pct'));
  });
  box.replaceChildren(svg.node());
});
tabla('plan_tabla', {
  formatos: { inicio: 'fecha', fin: 'fecha', con_atache: 'chip' },
  orden: (a, b) => a.inicio.localeCompare(b.inicio) || a.ecommerce.localeCompare(b.ecommerce),
});

/* --- Calendario de acciones por semana (swim-lanes por ecommerce) --- */
const CAL_CORP = {
  'Bemion': '#d07f88', 'Farmacia Barata': '#5b7fc4', 'Farma2Go': '#8aba66', 'Dermofarma': '#6fae3f',
  'Naturitas': '#a7ae63', 'Promofarma': '#45b396', 'Atida / DosFarma': '#4bbdb8', 'Farmacias Direct': '#c98b5a',
  'IUNatural': '#8a9a5b', 'Aquatherapia': '#9b8387', 'Web (atache.com)': '#A8864E', 'Amazon': '#C08A3E',
  'Satisfarma': '#8c897f', 'Farmasky': '#8c897f', 'Molina Segura': '#8c897f'
};
const CAL_ORDER = ['Bemion', 'Farmacia Barata', 'Farma2Go', 'Dermofarma', 'Naturitas', 'Promofarma', 'Atida / DosFarma', 'Farmacias Direct', 'IUNatural', 'Aquatherapia', 'Web (atache.com)', 'Amazon'];
const CAL_MESNOMBRE = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const calLane = (e) => {
  const s = String(e || '');
  if (/farmaciabarata|farmacia barata/i.test(s)) return 'Farmacia Barata';
  if (/promofarma/i.test(s)) return 'Promofarma';
  if (/dosfarma|dos farma/i.test(s) || /^atida$/i.test(s)) return 'Atida / DosFarma';
  if (/farmaciasdirect|farmacias direct/i.test(s)) return 'Farmacias Direct';
  return s;
};

dash.draw('plan_calendario', (box) => {
  const d = dash.data('plan_acciones');
  box.replaceChildren();
  if (!A.listo(d) || !d.data.length) { box.append(A.el('p', 'at-vacio', '—')); return; }
  const acc = d.data;

  const ymAll = [];
  acc.forEach((a) => { [a.inicio, a.fin].forEach((f) => { const m = String(f || '').slice(0, 7); if (/^\d{4}-\d{2}$/.test(m)) ymAll.push(m); }); });
  const minYm = ymAll.sort()[0], maxYm = ymAll.sort()[ymAll.length - 1];
  const meses = [];
  if (minYm && maxYm) {
    let [Y, M] = minYm.split('-').map(Number);
    const [EY, EM] = maxYm.split('-').map(Number);
    while (Y < EY || (Y === EY && M <= EM)) { meses.push(Y + '-' + String(M).padStart(2, '0')); M++; if (M > 12) { M = 1; Y++; } }
  }
  let sel = meses.includes('2026-12') ? '2026-12' : (meses[meses.length - 1] || '2026-12');

  const leg = A.el('div');
  leg.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px 20px;font-size:11.5px;color:var(--cds-text-secondary);margin:0 0 14px';
  const legItem = (sw, txt) => { const s = A.el('span'); s.style.cssText = 'display:inline-flex;align-items:center;gap:7px'; s.append(sw, document.createTextNode(txt)); return s; };
  const sw1 = A.el('span'); sw1.style.cssText = 'width:16px;height:12px;border-radius:3px;background:#8aba6659;border:1.4px solid #1e1e1c;display:inline-block';
  const sw2 = A.el('span'); sw2.style.cssText = 'width:16px;height:12px;border-radius:3px;background:#ececec;display:inline-block';
  leg.append(legItem(sw1, 'Acción conjunta con Atache — color corporativo del ecommerce, borde negro'),
    legItem(sw2, 'Acción propia del ecommerce, sin Atache — gris claro, sin borde'));
  box.append(leg);

  const ctr = A.el('div'); ctr.style.cssText = 'display:flex;align-items:center;gap:10px;margin:0 0 14px';
  const lab = A.el('span', '', 'Mes'); lab.style.cssText = 'font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--cds-text-secondary)';
  const selEl = A.el('select'); selEl.style.cssText = 'font-family:inherit;font-size:13px;font-weight:600;padding:7px 12px;border-radius:8px;border:1px solid var(--color-border-line);background:var(--color-panel);color:var(--color-fg)';
  meses.forEach((ym) => { const [Y, M] = ym.split('-').map(Number); const o = A.el('option', '', CAL_MESNOMBRE[M - 1] + ' ' + Y); o.value = ym; if (ym === sel) o.selected = true; selEl.append(o); });
  ctr.replaceChildren(lab, selEl);
  box.append(ctr);

  const grid = A.el('div');
  box.append(grid);

  const weekOf = (day) => (day <= 7 ? 1 : day <= 14 ? 2 : day <= 21 ? 3 : 4);
  const COLS = ['1–7', '8–14', '15–21', '22–30', 'Sin fecha'];

  const pinta = (ym) => {
    grid.replaceChildren();
    const [Y, M] = ym.split('-').map(Number);
    const lastDay = new Date(Y, M, 0).getDate();
    const ms = ym + '-01', me = ym + '-' + String(lastDay).padStart(2, '0');
    const inMonth = acc.filter((a) => String(a.inicio || '') <= me && String(a.fin || a.inicio || '') >= ms);
    const head = A.el('div'); head.style.cssText = 'display:grid;grid-template-columns:150px repeat(5,1fr);gap:6px;margin-bottom:6px;font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--cds-text-secondary)';
    head.append(A.el('div'));
    COLS.forEach((c) => { const h = A.el('div', '', c); h.style.textAlign = 'center'; head.append(h); });
    grid.append(head);
    if (!inMonth.length) { grid.append(A.el('p', 'at-vacio', 'Sin acciones registradas en ' + CAL_MESNOMBRE[M - 1] + ' ' + Y + '.')); return; }
    const lanes = {};
    inMonth.forEach((a) => { const l = calLane(a.ecommerce); (lanes[l] = lanes[l] || []).push(a); });
    const names = Object.keys(lanes).sort((a, b) => { const ia = CAL_ORDER.indexOf(a), ib = CAL_ORDER.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b); });
    names.forEach((lane) => {
      const corp = CAL_CORP[lane] || '#8c897f';
      const row = A.el('div'); row.style.cssText = 'display:grid;grid-template-columns:150px 1fr;gap:6px;margin-bottom:6px;align-items:stretch';
      const label = A.el('div'); label.style.cssText = 'display:flex;align-items:center;gap:8px;border-radius:10px;padding:10px 12px;background:' + corp + '22;font-weight:700;font-size:13px';
      const dot = A.el('span'); dot.style.cssText = 'width:9px;height:9px;border-radius:50%;flex:none;background:' + corp;
      label.append(dot, document.createTextNode(lane));
      const lg = A.el('div'); lg.style.cssText = 'display:grid;grid-template-columns:repeat(5,1fr);grid-auto-rows:minmax(0,auto);gap:5px';
      lanes[lane].slice().sort((a, b) => String(a.inicio || '').localeCompare(String(b.inicio || ''))).forEach((a) => {
        const undated = /fecha (exacta )?(no especificada|por confirmar|por concretar)|por confirmar|por concretar/i.test(a.notas || '');
        let cs, ce;
        if (undated) { cs = 5; ce = 6; } else {
          const di = (String(a.inicio || '').slice(0, 7) === ym) ? Number(a.inicio.slice(8, 10)) : 1;
          const df = (String(a.fin || '').slice(0, 7) === ym) ? Number(a.fin.slice(8, 10)) : lastDay;
          cs = weekOf(di); ce = weekOf(df) + 1;
        }
        const conj = a.con_atache === 'Sí';
        const canc = /cancelad/i.test(a.estado || '');
        const cell = A.el('div');
        cell.style.cssText = 'grid-column:' + cs + ' / ' + ce + ';border-radius:8px;padding:7px 9px;font-size:11px;line-height:1.3;overflow:hidden;' +
          (conj ? ('background:' + corp + '59;border:1.4px solid #1e1e1c;') : 'background:#ececec;border:1px solid transparent;') +
          (canc ? 'opacity:.5;text-decoration:line-through;' : '');
        const t = A.el('div', '', a.accion); t.style.cssText = 'font-weight:600';
        cell.append(t);
        const di2 = a.inicio ? A.fmt(a.inicio, 'fecha').slice(0, 5) : '';
        const df2 = a.fin ? A.fmt(a.fin, 'fecha').slice(0, 5) : '';
        const meta = [undated ? 'fecha por confirmar' : (di2 + (df2 && df2 !== di2 ? '–' + df2 : '')), a.coste ? A.miles(a.coste, 0) + '€' : '', canc ? 'cancelada' : ''].filter(Boolean).join(' · ');
        if (meta) { const m2 = A.el('div', '', meta); m2.style.cssText = 'font-size:10px;color:var(--cds-text-secondary);margin-top:2px'; cell.append(m2); }
        lg.append(cell);
      });
      row.append(label, lg);
      grid.append(row);
    });
  };
  selEl.addEventListener('change', () => pinta(selEl.value));
  pinta(sel);
});

/* --- barras de concentración --- */
dash.draw('pan_conc', (box) => {
  const d = dash.data('b2b_clientes');
  if (!A.listo(d)) { box.replaceChildren(A.el('p', 'at-vacio', d.status === 'loading' ? 'Cargando…' : '—')); return; }
  const act = d.data.filter((c) => c.v26).sort((a, b) => b.v26 - a.v26);
  const total = act.reduce((t, c) => t + c.v26, 0);
  if (!total) { box.replaceChildren(A.el('p', 'at-vacio', 'Sin facturación todavía.')); return; }
  box.replaceChildren(...act.slice(0, 8).map((c, i) => {
    const fila = A.el('div', 'at-conc'), bar = A.el('div', 'at-bar'), fill = A.el('span');
    const pc = c.v26 / total * 100;
    fill.style.width = Math.max(1, Math.min(100, pc)) + '%';
    bar.append(fill);
    fila.append(A.el('span', 'at-rank', String(i + 1)), A.el('span', 'at-nm', c.cliente), bar,
      A.el('span', 'at-pc', A.fmt(pc, 'pct')));
    return fila;
  }));
});

/* --- fichas de ecommerce --- */
dash.draw('eco_cards', (box) => {
  const d = dash.data('eco_fichas');
  if (!A.listo(d)) { box.replaceChildren(A.el('p', 'at-vacio', d.status === 'loading' ? 'Cargando…' : '—')); return; }
  box.replaceChildren(...d.data.map((c) => {
    const card = A.el('div', 'at-ficha');

    const cab = A.el('div', 'at-fcab');
    const tit = A.el('div');
    tit.append(A.el('div', 'at-fnom', c.cliente));
    if (c.razon_social) tit.append(A.el('div', 'at-fsoc', c.razon_social));
    cab.append(tit);
    if (c.estrategia) cab.append(A.el('span', 'at-chip at-c-' + A.slug(c.estrategia), c.estrategia));
    card.append(cab);

    const cifras = A.el('div', 'at-fcifras');
    cifras.append(A.el('span', 'at-fv', A.fmt(c.v26, 'eur')), A.el('span', 'at-fl', '2026'));
    if (c.v25) cifras.append(A.el('span', 'at-fv at-sm', A.fmt(c.v25, 'eur')), A.el('span', 'at-fl', '2025'));
    const delta = A.el('span', 'at-fdelta', c.var != null ? A.fmt(c.var, 'ratio') : 'alta de 2026');
    if (typeof c.var === 'number' && c.var !== 0) delta.classList.add(c.var > 0 ? 'at-pos' : 'at-neg');
    cifras.append(delta);
    card.append(cifras);

    if (c.estado) card.append(A.el('div', 'at-festado', c.estado));

    const meta = A.el('div', 'at-fmeta');
    if (c.interlocutor) meta.append(A.el('span', '', 'Interlocutor: ' + c.interlocutor));
    if (c.ultima_reunion) meta.append(A.el('span', '', 'Último contacto: ' + c.ultima_reunion));
    if (c.estado_precio) {
      const chip = A.el('span', 'at-chip at-c-' + A.slug(c.estado_precio),
        c.estado_precio + ' · ' + A.fmt(c.pct_medio, 'pct'));
      meta.append(chip);
    }
    if (meta.childNodes.length) card.append(meta);

    if (c.proxima) {
      const prox = A.el('div', 'at-fprox');
      prox.append(A.el('b', '', 'Próxima acción: '), document.createTextNode(c.proxima));
      card.append(prox);
    }
    if (c.detalle) {
      const det = A.el('details', 'at-fdet');
      det.append(A.el('summary', '', 'Ver detalle'), A.el('p', '', c.detalle));
      card.append(det);
    }
    return card;
  }));
});

/* --- Ecommerces: ficha completa (detalle del DB anterior) · datos incrustados --- */
const ECOM_DETALLE = [{"cliente":"Bemion","ecom":"Cosméticos 24h","web":"https://cosmeticos24h.com","webtxt":"cosmeticos24h.com","cif":"ESB54681804","soc":"BEMION S.L.","canal":"Ecom propio","estrategia":"RECUPERAR","y23":522832.88,"y24":270271.78,"y25":133626.04,"v26":111671.89,"diag":"Crisis financiera. Pidió ampliación de plazos, financiación rechazada. Cae todo el catálogo. 2026: 3 meses seguidos al alza (may-jul).","tops":[{"name":"C VITAL BIOLOGICAL TRIPLE ANTIOXID NIGHT PROTECTOR","line":"CV","y25":6568,"var":-0.12,"tend":"ESTABLE"},{"name":"ESSENTIELLE TOTAL MAKE UP REMOVER 250 ML","line":"ESS","y25":6332,"var":0.12,"tend":"CAIDA FUERTE"},{"name":"EXCELLENCE ADVANCED REPAIR CREAM 50 ML","line":"EX","y25":3106,"var":-0.07,"tend":"CRECIENDO"},{"name":"C VITAL BLAST C ANTIOXIDANT CREAM","line":"CV","y25":2991,"var":-0.42,"tend":"CRECIENDO"},{"name":"PROMO SVM9 VA ANTIAGE V_B3 SERUM + VA SERUM2","line":"PROMO","y25":2841,"var":-1,"tend":"CRECIENDO"}],"ges":{"estado":"Activa · Black Friday en marcha, campaña de packs ajustada tras aclarar el descuento máximo","freu":"23/11/2026","inter":"Elia Dura","tarifa":"Sí","prox":"El 23/11, arranque de Black Friday, Elena envió el listado completo de packs con precios mínimos; Elia aclaró su duda sobre el descuento máximo (25% también en packs) y confirmó que ajustan la campaña.","nota":"Reunión de punto de control del 30/09 con Elia (con Aaron Castro en lugar de Joseba), buen resultado verbal, pero sin acta ni correo posterior en el buzón. Promo 2ª unidad al 30% (7–20/09): +61% según su informe (12.885€ vs 8.023€ base agosto; +104% en la s…","extra":"Muestras TXA (ago), Pro Acid Complex Cream (sep) y Blast C Antioxidant Velvet Serum (oct)","proxShort":"Black Friday en marcha; Elia confirmó el ajuste de la campaña de packs tras aclarar el descuento máximo (23/11)."},"geo_total":132266,"geo_byc":[["Madrid",20949],["Tarragona",19859],["Alicante",16158],["Córdoba",9659],["Barcelona",9408],["Málaga",8318]]},{"cliente":"Mifarma (Atida)","ecom":"Mifarma (Atida)","web":"https://www.mifarma.es","webtxt":"mifarma.es","cif":"ESB02518041","soc":"MIFARMA TIENDA ONLINE S.L.","canal":"Farmacia online","estrategia":"CRECIENDO","y23":7192.25,"y24":11004.09,"y25":17289.81,"v26":31398.47,"diag":"Crece sin inversión MK. Farmacia online consolidada. PRIORIDAD #1 para Retail Media.","tops":[{"name":"C VITAL BIOLOGICAL TRIPLE ANTIOXID NIGHT PROTECTOR","line":"CV","y25":1726,"var":-0.11,"tend":"CAIDA FUERTE"},{"name":"VITAL AGE SERUM2 RETINOL + CoQ10 30 ML","line":"VA","y25":1246,"var":1.77,"tend":"BAJANDO"},{"name":"ESSENTIELLE TOTAL MAKE UP REMOVER 115 ML","line":"ESS","y25":971,"var":0.45,"tend":"CRECIENDO"},{"name":"EXCELLENCE CELLULAR BIO-REPAIR DOUBLE SERUM 30 ML","line":"EX","y25":927,"var":1.48,"tend":"CRECIENDO"},{"name":"C VITAL BLAST C ANTIOXIDANT VELVET SERUM","line":"CV","y25":895,"var":1.74,"tend":"CRECIENDO"}],"ges":{"estado":"Activa · liquidación de redenciones cerrada (20/11); pendiente comprobante de banner/stories de octubre","freu":"24/11/2026","inter":"Irene Vázquez / Pablo Villanueva","tarifa":"Ajustada por Atida","prox":"Se cerró el procedimiento de liquidación de redenciones del 20/11: Atida gestiona sus propias facturas vía panel propio, y Elena confirmó el 24/11 los datos fiscales correctos de ATACHE. Sigue pendiente el comprobante de banner/stories de la compensación de…","nota":"Octubre: Días Flash DosFarma (finalizado 04/10) y promo puntual del 20% sobre PVP en Atida y Dosfarma, acordada 19–25/10 pero detenida el 22/10 por el bloqueo de la cuenta (sustituía a los Atida Days). Coinversión en Google Shopping acordada 19/10–09/11, ta…","proxShort":"Liquidación de redenciones cerrada (20/11, datos fiscales confirmados el 24/11); falta el comprobante de banner/stories de octubre."},"geo_total":367,"geo_byc":[["Germany",99],["United Kingdom",43],["Italy",28],["Portugal",28],["Madrid",19],["Valencia",17]]},{"cliente":"Farmacia Barata","ecom":"Farmacia Barata","web":"https://www.farmaciabarata.es","webtxt":"farmaciabarata.es","cif":"ESB14881221","soc":"PARAFARMACIA CIUDAD JARDIN S.L.","canal":"Parafarmacia online","estrategia":"RECUPERAR","y23":38671.66,"y24":25107.43,"y25":10959.11,"v26":32208.45,"diag":"Caída estructural 2023-2025 con recuperación fuerte en 2026 (pico abril). Tráfico real en web.","tops":[{"name":"PROMO SVM9 VA ANTIAGE V_B3 SERUM + VA SERUM2","line":"PROMO","y25":722,"var":-1,"tend":"NUEVO 2025"},{"name":"LIFT THERAPY INTENSIVE LIFT CONTOUR 15 ML","line":"LT","y25":606,"var":-0.84,"tend":"BAJANDO"},{"name":"ESSENTIELLE TOTAL MAKE UP REMOVER 115 ML","line":"ESS","y25":569,"var":-1,"tend":"BAJANDO"},{"name":"C VITAL BLAST C ANTIOXIDANT CREAM","line":"CV","y25":556,"var":0.03,"tend":"CRECIENDO"},{"name":"VITAL AGE EYE WRINKLE ATTACK","line":"VA","y25":526,"var":-0.82,"tend":"CRECIENDO"}],"ges":{"estado":"Plan noviembre-diciembre cerrado · RRSS respondida, vídeo pendiente de envío editado","freu":"24/11/2026","inter":"Inma Montenegro / María Moreno / María Tena","tarifa":"—","prox":"El 23-24/11 Atache respondió por fin a la consulta de RRSS del 16/11 y envió los packs; María confirma que ya grabaron el vídeo y lo enviarán editado a finales de esta semana.","nota":"Una de las cuentas más activas; reaccionaron primero a la preventa de Navidad (05/10). Acceso al panel de informes para marcas desde el 21/09. Recibió muestras del Blast C de octubre. Plan Noviembre–Diciembre 2026 cerrado el 21/10: Black Friday (slider home…","proxShort":"RRSS respondida (23-24/11); vídeo ya grabado, pendiente de que lo envíen editado esta semana."},"geo_total":612,"geo_byc":[["Córdoba",184],["Tarragona",70],["Madrid",66],["Alicante",64],["Málaga",48],["Valencia",25]]},{"cliente":"Farmacias Direct","ecom":"Farmacias Direct","web":"https://www.farmaciasdirect.es","webtxt":"farmaciasdirect.es","cif":"ESB90391889","soc":"THINK-PHARMA TANK S.L.","canal":"Farmacia online","estrategia":"ESTABLE","y23":null,"y24":11337.13,"y25":9057.93,"v26":12654.7,"diag":"Caída leve. Relativamente nuevo 2024. Mantener y activar.","tops":[{"name":"DERMIC+ CORRECTIVE PEEL 60 ML","line":"D+","y25":572,"var":-1,"tend":"NUEVO 2025"},{"name":"EXCELLENCE ADVANCED REPAIR CREAM 50 ML","line":"EX","y25":562,"var":-1,"tend":"CRECIENDO"},{"name":"PROMO SVM55 VA SERUM2 RETINO+CoQ10 30ML EX GLYC SE","line":"PROMO","y25":541,"var":2,"tend":"NUEVO 2025"},{"name":"DERMIC+ PURIFYING PEEL 60 ML","line":"D+","y25":520,"var":-1,"tend":"NUEVO 2025"},{"name":"DERMIC+ LIGHTENING PEEL 60 ML","line":"D+","y25":520,"var":-1,"tend":"NUEVO 2025"}],"ges":{"estado":"Plan de 7.500€ cerrado parcialmente · newsletter descartada, media kit pendiente desde julio","freu":"18/11/2026","inter":"Marta Alés","tarifa":"Sí","prox":"El plan de 7.500€ se cierra parcialmente: el 18/11 Atache descartó la newsletter segmentada por su coste (140.000 contactos activos). El media kit, pendiente desde julio, sigue sin resolución final.","nota":"Onboarding cerrado con acuerdos por escrito (tarifa, −10% máximo, 25 Best Sellers, retail media, crossdocking 24/48h). El informe de ventas de septiembre ya se cerró (factura de redención recibida) y se gestionó el pedido de muestras del Blast C. Confirmado…","proxShort":"Newsletter descartada por coste (18/11); el media kit, pendiente desde julio, sigue sin resolver."},"geo_total":null,"geo_byc":[]},{"cliente":"Molina Segura","ecom":"","web":"","webtxt":"","cif":"ES40343347J","soc":"MOLINA SEGURA, Mª DEL MAR","canal":"Revendedor multi","estrategia":"RECUPERAR","y23":43332.16,"y24":26528.67,"y25":16236.95,"v26":12305.01,"diag":"Caída consistente 3 años. Posible revendedor Amazon. Control de precio difícil.","tops":[{"name":"SOFT DERM SOFT REPARE 50 ML","line":"SD","y25":1770,"var":-0.58,"tend":"ESTABLE"},{"name":"SOFT DERM AQUA DEFENSE PROFESSIONAL 500 ML","line":"SD","y25":1645,"var":-1,"tend":"CAIDA FUERTE"},{"name":"SOFT DERM SOFT THERAPY SERUM 30 ML","line":"SD","y25":893,"var":-1,"tend":"ESTABLE"},{"name":"SOFT DERM AQUA DEFENSE 200ML","line":"SD","y25":859,"var":-0.38,"tend":"ESTABLE"},{"name":"ESSENTIELLE TOTAL MAKE UP REMOVER 250 ML","line":"ESS","y25":555,"var":-0.0,"tend":"CAIDA FUERTE"}],"ges":{"estado":"Sin respuesta","freu":"24/08/2026","inter":"Alfonso","tarifa":"—","prox":"Sin señales de vida desde agosto, tras la propuesta de promo de septiembre sin respuesta (último envío, 24/08). Cuenta fría: decidir si se insiste o se desprioriza.","nota":"Precio a 21/10 (cosmeticsmarmolina.com): sigue incumpliendo en sus ofertas (ver bloque de precios para el % vigente, sin dato más reciente que el 07/10).","proxShort":"Sin respuesta desde agosto; cuenta fría, pendiente decidir si se insiste."},"geo_total":null,"geo_byc":[]},{"cliente":"Dermofarma","ecom":"Dermofarma","web":"https://www.dermofarma.es","webtxt":"dermofarma.es","cif":"ESB98390255","soc":"DERMOFARMA SPAIN S.L.","canal":"Farmacia online","estrategia":"ESTABLE","y23":33388.94,"y24":14445.58,"y25":13505.24,"v26":11376.88,"diag":"Estable. Caída 2024 con recuperación. Catálogo diversificado.","tops":[{"name":"C VITAL BLAST C ANTIOXIDANT VELVET SERUM","line":"CV","y25":767,"var":-1,"tend":"CRECIENDO"},{"name":"C VITAL BIOLOGICAL TRIPLE ANTIOXID NIGHT PROTECTOR","line":"CV","y25":575,"var":4,"tend":"ESTABLE"},{"name":"ESSENTIELLE TOTAL MAKE UP REMOVER 115 ML","line":"ESS","y25":513,"var":-1,"tend":"BAJANDO"},{"name":"EXCELLENCE ADVANCED REPAIR CREAM 50 ML","line":"EX","y25":486,"var":-1,"tend":"CRECIENDO"},{"name":"SOFT DERM SOFT REPARE 50 ML","line":"SD","y25":477,"var":-0.22,"tend":"CRECIENDO"}],"ges":{"estado":"Sin respuesta de Anna a los 5 correos desde el 2/11","freu":"11/11/2026","inter":"Anna","tarifa":"Sí","prox":"Elena envió un quinto correo el 11/11 avisando del envío de muestras; Anna sigue sin responder a ninguno de los cinco correos desde el 2/11 — van ya más de tres semanas de silencio.","nota":"25/09: pedido de 8 referencias ya emitido; Anna avisó que solo pudo cambiar parte de los precios por vacaciones de su compañera. La llamada de calendario octubre-diciembre sigue sin fecha desde agosto.","proxShort":"5 correos sin respuesta desde el 2/11; ya son más de tres semanas de silencio de Anna."},"geo_total":null,"geo_byc":[]},{"cliente":"Farma2Go","ecom":"Farma2Go","web":"","webtxt":"","cif":"ESB39831813","soc":"PARAFARMA2GO SL (F2G)","canal":"eRetailer partner","estrategia":"NUEVO CANAL","y23":null,"y24":0.0,"y25":0.0,"v26":11209.58,"diag":"Alta jun-26 · canal eRetailer del proyecto","tops":[],"ges":{"estado":"Cliente activo","freu":"—","inter":"Jorge (Kanadas)","tarifa":"—","prox":"GoFest finalizado el 13/10 (20% de descuento directo, 27/09–13/10). Sin nueva acción confirmada por ahora; pendiente de que Jorge proponga la siguiente.","nota":"Primer cliente cerrado (Oferta A). Participó en la promo de septiembre (2ª unidad al 30%, 7–20/09): 646,76€ de sell out, 16 uds, 16 pedidos. GoFest de octubre confirmado al 20% de descuento directo, 27/09–13/10 (gestión directa de Jorge, cuenta no cubierta …","proxShort":"GoFest finalizado (13/10); sin nueva acción confirmada, a la espera de propuesta de Jorge."},"geo_total":153,"geo_byc":[["España",104],["Alemania",26],["Italia",8],["Reino Unido",8],["Portugal",5],["Francia",2]]},{"cliente":"Naturitas","ecom":"Naturitas","web":"https://www.naturitas.es","webtxt":"naturitas.es","cif":"ESB66291097","soc":"AMCORE BALANCE S.L.","canal":"Naturitas","estrategia":"CRECIENDO","y23":null,"y24":6540.3,"y25":12105.68,"v26":10868.31,"diag":"Nuevo 2024. Naturitas Top 5 dermo ES. 400K usuarios/mes. Gran potencial Retail Media.","tops":[{"name":"C VITAL BIOLOGICAL TRIPLE ANTIOXID NIGHT PROTECTOR","line":"CV","y25":927,"var":-0.17,"tend":"CRECIENDO"},{"name":"VITAL AGE SERUM2 RETINOL + CoQ10 30 ML","line":"VA","y25":923,"var":0.25,"tend":"CRECIENDO"},{"name":"EXCELLENCE GLYCOLIC SERUM","line":"EX","y25":818,"var":-0.25,"tend":"CRECIENDO"},{"name":"LIFT THERAPY SOLUTION 50 ML","line":"LT","y25":773,"var":-0.21,"tend":"CRECIENDO"},{"name":"ESSENTIELLE TOTAL MAKE UP REMOVER 115 ML","line":"ESS","y25":689,"var":0.55,"tend":"CRECIENDO"}],"ges":{"estado":"Documento de newsletters con luz verde (23/11); pendiente confirmar el calendario de diciembre","freu":"23/11/2026","inter":"María Hermosa / Xavier Milà","tarifa":"Sí","prox":"Documento completo con EAN y alcance de newsletters entregado el 23/11, con luz verde de Atache; a 25/11 Naturitas no ha confirmado todavía el calendario de diciembre.","nota":"Tensión del 30/09 por haber escalado al CEO ya superada: María corrigió la web y revisó el PVPR. Q4 planteado sin porcentajes cerrados (carga en octubre, Black Friday en noviembre, rebajas dic-ene). Las muestras del Blast C ofrecidas el 07/10 siguen sin res…","proxShort":"Documento con luz verde (23/11); falta que confirmen el calendario de diciembre."},"geo_total":13,"geo_byc":[["Comunidad Valenciana",6],["Comunidad de Madrid",2],["Andalucia",2],["Castilla y León",1],["Cantabria",1],["Galicia",1]]},{"cliente":"Aquatherapia","ecom":"La tienda de cosméticos","web":"https://www.latiendadecosmeticos.com","webtxt":"latiendadecosmeticos.com","cif":"ESB37396488","soc":"AQUATHERAPYA SALAMANCA S.L.","canal":"Parafarmacia/Spa","estrategia":"ESTABLE","y23":7439.36,"y24":17159.42,"y25":14459.95,"v26":10215.96,"diag":"Creció 2024, leve caída 2025. Canal sólido para productos profesionales. Junio-26: mejor mes desde 2024.","tops":[{"name":"PROMO C+1 C VITAL BLAST C ANTIOX VELVET SERUM 50ML","line":"CV","y25":1342,"var":-1,"tend":"NUEVO 2025"},{"name":"PROMO C+5 LIFT THERAPY SOLUTION 60 ML","line":"LT","y25":863,"var":1.67,"tend":"CRECIENDO"},{"name":"C VITAL BLAST C ANTIOXIDANT CREAM","line":"CV","y25":799,"var":-1,"tend":"CRECIENDO"},{"name":"OILY SK POSTBIOTIC SALICYLIC ACID SERUM 30 ML","line":"SK","y25":607,"var":0.89,"tend":"ESTABLE"},{"name":"C VITAL BIOLOGICAL TRIPLE ANTIOXID NIGHT PROTECTOR","line":"CV","y25":599,"var":1.4,"tend":"BAJANDO"}],"ges":{"estado":"Bloqueada por incumplimiento de precio · más de seis semanas sin respuesta","freu":"13/10/2026","inter":"Sergio Garcinuño / José Carlos","tarifa":"Retirada","prox":"Sin novedades desde la respuesta de cortesía de Elena del 13/10: ya son más de seis semanas sin fecha ni condiciones concretas, pese a dos rondas de insistencia de Sergio. Hay que decidir si se reactiva con una propuesta concreta o se da la cuenta por perdida.","nota":"29/09: tras hablar con José Carlos y Sergio, se cancela el pedido del 17/09; siguen bloqueados. Sin promoción en septiembre. Su calendario propio incluye Black Friday (16–30/11) y Navidad (16/12–15/01), sin participación de Atache.","proxShort":"Más de seis semanas de silencio tras la respuesta del 13/10 — decidir si se reactiva o se pierde la cuenta."},"geo_total":639,"geo_byc":[["Madrid",118],["Alicante",64],["Valencia",46],["Málaga",45],["Córdoba",40],["Salamanca",38]]},{"cliente":"Promofarma","ecom":"Promofarma","web":"https://www.promofarma.com","webtxt":"promofarma.com","cif":"ESB65130122","soc":"PROMOFARMA ECOM SL","canal":"Marketplace farma","estrategia":"NUEVO","y23":null,"y24":null,"y25":null,"v26":8455.28,"diag":"Cliente nuevo. PromoFarma by DocMorris.","tops":[],"ges":{"estado":"Black Friday en marcha sin confirmar · 30 días de silencio de Tono","freu":"18/11/2026","inter":"Tono Ferrer","tarifa":"—","prox":"Sigue sin confirmar el Black Friday pese a que la campaña ya está en marcha (semana del 24-30/11): no hay señales de Tono desde el envío de una factura el 18/11. Es la cuenta que requiere escalado más urgente, junto con Farmaclock.","nota":"Es la única cuenta donde el Q4 avanza al ritmo previsto. Octubre cerrado: banner de cupón en home y categoría de Promociones del 16 al 31/10, por 500€, con el 10% extra sobre PVP de tarifa (tope 20%).","proxShort":"30 días de silencio de Tono; Black Friday ya en marcha sin confirmar — escalar esta semana."},"geo_total":null,"geo_byc":[]},{"cliente":"Proser Pharma","ecom":"Proser Pharma","web":"","webtxt":"","cif":"ESB39801212","soc":"PROSER MEDICAL SYSTEMS S.L.","canal":"Distribuidora médica","estrategia":"ESTABLE","y23":4012.05,"y24":13802.06,"y25":10804.6,"v26":5360.16,"diag":"Estable. Canal médico/farmacia. Potencial con gama SK y CPI profesional.","tops":[{"name":"OILY SK CLEANSING GEL 500 ML","line":"SK","y25":830,"var":1.44,"tend":"CRECIENDO"},{"name":"PACK PERM LIM3 NECESER SD TOTAL+AQUA DEFEN+CLEANSE","line":"-","y25":767,"var":0.5,"tend":"BAJANDO"},{"name":"PROMO SVM6 VA ANTIAGE V_B3 SERUM+CV BLAST C ANTIOX","line":"PROMO","y25":679,"var":-1,"tend":"CRECIENDO"},{"name":"C VITAL BIOLOGICAL TRIPLE ANTIOXID NIGHT PROTECTOR","line":"CV","y25":639,"var":-1,"tend":"ESTABLE"},{"name":"PACK PERM NECESER LIMPIEZA ESSENTIELLE","line":"ESS","y25":575,"var":-1,"tend":"CRECIENDO"}],"ges":{},"geo_total":null,"geo_byc":[]},{"cliente":"Satisfarma","ecom":"Satisfarma","web":"https://www.satisfarma.com","webtxt":"satisfarma.com","cif":"ES39304560K","soc":"BERINGUES SORRIBAS, LUIS","canal":"Farmacia online","estrategia":"NUEVO","y23":null,"y24":null,"y25":null,"v26":3286.49,"diag":"Cuenta ya existente por el canal tradicional (farmacia Beringues, comercial Sandra). Detectada vendiendo Atache online con descuentos del 50% (15/09); se incorpora al canal online en septiembre de 2026. Sin histórico 2025 en el export del canal online.","tops":[],"ges":{"estado":"Catálogo corregido; sin contacto con Sandra","freu":"15/10/2026","inter":"Lluís","tarifa":"—","prox":"El 14/10 Elena revisó de nuevo el catálogo y envió un archivo de precios simplificado; el 15/10 Lluís confirmó que ya había corregido los precios siguiendo ese documento, aunque no localizaba dos formatos de 200 ml (Green Tea Mask y Exfoliating Scrub). Elen…","nota":"Cliente nuevo desde el 02/09/2026. El 25/09 aclaró que ya compran a Atache por el canal tradicional (cuenta Luis Beringues Sorribas, comercial Sandra); no procede alta nueva.","proxShort":"Catálogo corregido (15/10), ya \"bajo control\"; sin contacto directo aún con Sandra."},"geo_total":null,"geo_byc":[]},{"cliente":"Farmasky","ecom":"Farmasky","web":"","webtxt":"","cif":"ESB85753135","soc":"FARMACLOCK SL","canal":"Farmacia online","estrategia":"RECUPERAR","y23":3796.63,"y24":1111.16,"y25":2112.4,"v26":2747.97,"diag":"Patrón de compra trimestral (mar-abr y jul). Reforzar seguimiento comercial.","tops":[{"name":"VITAL AGE SERUM2 RETINOL + CoQ10 30 ML","line":"VA","y25":384,"var":-1,"tend":"NUEVO 2025"},{"name":"MANTO ACIDO+UREA 10% 100 ML","line":"CPI","y25":368,"var":-1,"tend":"CRECIENDO"},{"name":"SOFT DERM SOFT REPARE 50 ML","line":"SD","y25":187,"var":-1,"tend":"NUEVO 2025"},{"name":"SOFT DERM SENSITIVE CLEANSER 115 ML","line":"SD","y25":167,"var":-1,"tend":"NUEVO 2025"},{"name":"MbM 30 ML","line":"CPI","y25":94,"var":-1,"tend":"NUEVO 2025"}],"ges":{"estado":"Bloqueada · reclamación formal de Carina sin responder — la cuenta más urgente","freu":"25/11/2026","inter":"Carina López","tarifa":"Retirada (-10%)","prox":"El 20/11 aparecen dos frentes: 3 unidades defectuosas (lote 23167) con devolución denegada, y el bloqueo de pedidos por tarifa no actualizada. Carina López remite una reclamación formal cuestionando el bloqueo, reiterada el 25/11 y sin respuesta de ATACHE a 29/12 …","nota":"Condiciones comerciales (−10%) retiradas y pedidos en espera por falta de respuesta.","proxShort":"Reclamación formal de Carina sin responder, reiterada hoy (25/11) — la cuenta más urgente a cerrar."},"geo_total":null,"geo_byc":[]},{"cliente":"IUNatural","ecom":"iunatural","web":"https://iunatural.com","webtxt":"iunatural.com","cif":"ESB88136825","soc":"PARKLAND SOLUCIONES, S.L.","canal":"Parafarmacia online","estrategia":"RECUPERAR","y23":3005.05,"y24":19992.8,"y25":4805.48,"v26":1571.12,"diag":"Caída brutal 2024→2025 (-76%). Reaparece en may-jun 2026 con importes pequeños.","tops":[{"name":"C VITAL BIOLOGICAL TRIPLE ANTIOXID NIGHT PROTECTOR","line":"CV","y25":415,"var":-1,"tend":"BAJANDO"},{"name":"EXCELLENCE CELLULAR BIO-REPAIR DOUBLE SERUM 30 ML","line":"EX","y25":352,"var":-1,"tend":"CAIDA FUERTE"},{"name":"C VITAL BLAST C ANTIOXIDANT CREAM","line":"CV","y25":307,"var":-1,"tend":"BAJANDO"},{"name":"LIFT THERAPY INTENSIVE LIFT CONTOUR 15 ML","line":"LT","y25":255,"var":-1,"tend":"BAJANDO"},{"name":"C VITAL BLAST ANTIOXIDANT & CELLULAR PROTECT 50 ML","line":"CV","y25":204,"var":-1,"tend":"BAJANDO"}],"ges":{"estado":"Sin respuesta","freu":"22/09/2026","inter":"David Ferrero","tarifa":"Sí","prox":"Solo avisos automáticos de pedidos gestionados por ASAC (sin incidencias de precio) entre el 14 y el 21/10. Su informe de la promo de 2ª unidad al 30% (un único pedido, 4 referencias) sigue sin contestar desde el 22/09.","nota":"Cuenta con menos recorrido comercial de las activas: sin plan de retail media. Participó en la 2ª unidad al 30% (7–20/09) con un único pedido.","proxShort":"Sin incidencias de pedido; informe de la promo 2ª unidad sin contestar desde el 22/09."},"geo_total":null,"geo_byc":[]},{"cliente":"Parafarmacia Campoamor","ecom":"Parafarmacia Campoamor","web":null,"webtxt":null,"cif":null,"soc":"ALTOSOTO SALUD, S.L. (tienda online)","canal":"Farmacia online","estrategia":"ESTABLE","y23":null,"y24":14273.66,"y25":13419.07,"v26":15000.75,"diag":"Tienda online de ALTOSOTO Salud. La facturación es la de la cuenta ALTOSOTO SALUD S.L. de Wolf, que recoge también el canal tradicional: el informe no permite separarlas. Alta en 2024.","tops":[],"ges":{"estado":"Bloqueada por incumplimiento de precio","freu":"11/11/2026","inter":"—","tarifa":"Retirada","prox":"Bloqueada hace unos días por incumplimiento de precio, misma razón que Aquatherapia y Farmasky. En el radar diario de Boardfy (ficha de ampliación desde el 06/11) se mantiene en torno al -10% de media, pero el bloqueo responde al histórico de incumplimiento…","nota":"Es la tienda online de ALTOSOTO Salud (cliente tradicional de distribución, fuera del roster de e-tailers del Máster). Se añade aquí como ficha propia a petición de Elena (11/11) por su actividad online y el bloqueo reciente.","proxShort":"Bloqueada por precio, misma razón que Aquatherapia/Farmasky; sin facturación online propia registrada."},"geo_total":null,"geo_byc":[]},{"cliente":"DosFarma","ecom":"DosFarma","web":"https://www.dosfarma.com","webtxt":"dosfarma.com","cif":"B30877856","soc":"DOSFARMASHOP ONLINE S.L.","canal":"Farmacia online (grupo Atida)","estrategia":"NUEVO","y23":null,"y24":null,"y25":null,"v26":null,"diag":"Cliente nuevo. Sede histórica en Murcia. Comprada por Atida pero opera en paralelo — se gestiona como cliente independiente de Mifarma/Atida.","tops":[],"ges":{"estado":"Activa (reactivada el 29/10)","freu":"11/11/2026","inter":"Irene (grupo Atida)","tarifa":"—","prox":"Sigue activa junto con Atida desde el desbloqueo del 29/10. A 11/11, en Bajo control de precio (−6,2% medio, 18,2% fuera, 22 SKUs) — sin ninguna acción propia prevista para noviembre o diciembre; se gestiona a través de Irene (grupo Atida).","nota":"Cliente nuevo desde el 02/09/2026 (CIF B30877856, Dosfarmashop Online S.L., mismo grupo que Atida, gestionado a través de Irene). Participó en la 2ª unidad al 30% (7–20/09) y en los Días Flash (26/09–04/10, 20% con cupón). Bloqueada junto con Atida el 22/10…"},"geo_total":null,"geo_byc":[]}];

/* La gestión comercial de las fichas sale del dataset b2b_gestion, que se
   actualiza con cada repaso del buzón. Lo que hay escrito dentro de
   ECOM_DETALLE solo se usa como respaldo, por si el dataset no carga: así no
   hay que tocar el código cada vez que cambia el estado de una cuenta. */
const GES = (cliente, base) => {
  const b = base || {};
  const d = dash.data('b2b_gestion');
  if (!A.listo(d) || !d.data.length) return b;
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const r = d.data.find((x) => norm(x.cliente) === norm(cliente));
  if (!r) return b;
  const notas = [r.detalle, r.nota].filter(Boolean).join(' · ');
  return Object.assign({}, b, {
    estado: r.estado || b.estado,
    inter: r.interlocutor || b.inter,
    freu: r.ultima_reunion || b.freu,
    tarifa: r.tarifa || b.tarifa,
    prox: r.proxima || b.prox,
    nota: notas || b.nota,
  });
};

dash.draw('eco_detalle', (box) => {
  /* Esta pestaña recoge los mismos once operadores que el radar de precios:
     los ocho con los que colaboramos más IUNatural, Satisfarma y Parafarmacia
     Campoamor, que se vigilan de precio sin colaboración. Fuera quedan solo
     las tres bloqueadas, que aparecen únicamente en facturación. La
     facturación del panel sigue siendo la del canal entero; esto no la toca.
     Para añadir o quitar una cuenta, toca la lista ACTIVOS. */
  const ACTIVOS = ['bemion', 'farmaciabarata', 'farma2go', 'promofarma', 'naturitas', 'atida', 'dermofarma', 'dosfarma', 'iunatural', 'satisfarma', 'campoamor'];
  const normNom = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const data = ECOM_DETALLE.filter((c) => { const n = normNom(c.cliente); return ACTIVOS.some((a) => n.includes(a)); });
  const eur = (v) => A.fmt(v, 'eur');
  const norm = (e) => { const s = String(e || '').toUpperCase(); return s.indexOf('NUEVO') === 0 ? 'NUEVO' : s; };
  const col = (e) => ESTR_COLOR[norm(e)] || '#8c897f';
  let fEstr = '', q = '', sortKey = 'v26';
  box.replaceChildren();

  const ctr = A.el('div'); ctr.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:16px';
  const pinturas = [];
  const mkChip = (label, val) => {
    const b = A.el('button', '', label); b.type = 'button';
    const paint = () => { const on = fEstr === val; const c = val ? col(val) : '#8c897f'; b.style.cssText = 'font-size:11.5px;font-weight:600;padding:5px 12px;border-radius:999px;cursor:pointer;border:1px solid ' + (on ? c : 'rgba(128,128,128,.3)') + ';background:' + (on ? c + '22' : 'transparent') + ';color:' + (on ? c : 'var(--color-fg)'); };
    paint(); pinturas.push(paint);
    b.addEventListener('click', () => { fEstr = val; pinturas.forEach((p) => p()); pinta(); });
    return b;
  };
  ctr.append(mkChip('Todas', ''));
  [...new Set(data.map((c) => norm(c.estrategia)).filter(Boolean))].forEach((e) => ctr.append(mkChip(e, e)));
  const inp = A.el('input'); inp.placeholder = 'Buscar cliente…';
  inp.style.cssText = 'font-family:inherit;font-size:12.5px;padding:6px 10px;border-radius:8px;border:1px solid rgba(128,128,128,.3);background:transparent;color:var(--color-fg);min-width:150px';
  inp.addEventListener('input', () => { q = inp.value; pinta(); });
  const sel = A.el('select'); sel.style.cssText = 'font-family:inherit;font-size:12.5px;padding:6px 8px;border-radius:8px;border:1px solid rgba(128,128,128,.3);background:transparent;color:var(--color-fg);margin-left:auto';
  [['v26', 'Ordenar: 2026'], ['y25', 'Ordenar: 2025'], ['var', 'Ordenar: variación']].forEach(([v, t]) => { const o = A.el('option', '', t); o.value = v; sel.append(o); });
  sel.addEventListener('change', () => { sortKey = sel.value; pinta(); });
  ctr.append(inp, sel);
  box.append(ctr);

  const grid = A.el('div', 'at-fichas');
  box.append(grid);

  const ficha = (c) => {
    const card = A.el('div', 'at-ficha');
    const cab = A.el('div'); cab.style.cssText = 'display:flex;justify-content:space-between;align-items:flex-start;gap:8px';
    const nm = A.el('div', '', c.ecom || c.cliente); nm.style.cssText = 'font-weight:700;font-size:15px;line-height:1.2';
    cab.append(nm);
    const g = GES(c.cliente, c.ges);
    const bloq = g.estado && /bloquead/i.test(g.estado);
    if (c.estrategia) { const cc = col(c.estrategia); const tag = A.el('span', '', (bloq ? '🔒 ' : '') + c.estrategia); tag.style.cssText = 'font-size:10px;font-weight:700;padding:3px 9px;border-radius:999px;white-space:nowrap;background:' + cc + '22;color:' + cc + ';border:1px solid ' + cc + '55'; cab.append(tag); }
    if (c.geo_byc && c.geo_byc.length) { const pin = A.el('span', '', '📍'); pin.title = 'Nos facilitaron el detalle de pedidos por código postal'; pin.style.cssText = 'font-size:12px;margin-left:1px;align-self:center'; cab.append(pin); }
    card.append(cab);
    const ec = A.el('div', '', [c.soc || c.cliente, c.canal].filter(Boolean).join(' · ')); ec.style.cssText = 'font-size:11px;color:var(--cds-text-secondary);margin-top:3px'; card.append(ec);

    const fig = A.el('div'); fig.style.cssText = 'display:flex;align-items:baseline;gap:5px;flex-wrap:wrap;margin-top:12px';
    const v1 = A.el('span', '', eur(c.v26)); v1.style.cssText = 'font-size:21px;font-weight:700';
    const l1 = A.el('span', '', '2026'); l1.style.cssText = 'font-size:10px;color:var(--cds-text-secondary)';
    fig.append(v1, l1);
    if (c.y25) { const v2 = A.el('span', '', eur(c.y25)); v2.style.cssText = 'font-size:13px;color:var(--cds-text-secondary);margin-left:8px'; const l2 = A.el('span', '', '2025'); l2.style.cssText = 'font-size:10px;color:var(--cds-text-secondary)'; fig.append(v2, l2); }
    if (c.v26 != null && c.y25) { const vv = c.v26 / c.y25 - 1; const dl = A.el('span', vv > 0 ? 'at-pos' : 'at-neg', A.fmt(vv, 'ratio')); dl.style.cssText = 'font-size:12.5px;font-weight:700;margin-left:auto'; fig.append(dl); }
    card.append(fig);

    const est = A.el('div'); est.style.cssText = 'display:flex;align-items:center;gap:7px;margin-top:11px;font-size:11.5px;color:var(--color-fg)';
    const sinresp = g.estado && /sin respuesta|silencio/i.test(g.estado);
    const dot = A.el('span'); dot.style.cssText = 'width:8px;height:8px;border-radius:999px;flex:none;background:' + (bloq ? '#b0423a' : sinresp ? '#d39a3a' : g.estado ? '#5a7d4f' : '#9a9a9a');
    est.append(dot, document.createTextNode(g.estado || 'Sin gestión aún'));
    card.append(est);

    const det = A.el('details'); det.style.cssText = 'margin-top:12px;border-top:1px solid rgba(128,128,128,.15);padding-top:8px';
    const sm = A.el('summary', '', 'Ver ficha completa'); sm.style.cssText = 'cursor:pointer;font-size:12px;color:var(--cds-text-secondary)';
    det.append(sm);
    if (c.web) { const a = A.el('a', '', c.webtxt || c.web); a.href = c.web; a.target = '_blank'; a.rel = 'noopener'; a.style.cssText = 'font-size:12px;color:var(--at-web,#3f8a8a);display:inline-block;margin:8px 0 2px'; det.append(a); }
    if (c.y23 || c.y24) { const hist = A.el('div'); hist.style.cssText = 'font-size:11px;color:var(--cds-text-secondary);margin-top:6px;display:flex;gap:12px'; if (c.y23) hist.append(A.el('span', '', '2023: ' + eur(c.y23))); if (c.y24) hist.append(A.el('span', '', '2024: ' + eur(c.y24))); det.append(hist); }
    if (c.diag) { const dg = A.el('p', '', c.diag); dg.style.cssText = 'font-size:12.5px;margin:10px 0;color:var(--color-fg)'; det.append(dg); }
    if (c.tops && c.tops.length) {
      const tt = A.el('p', '', 'Productos top (2025)'); tt.style.cssText = 'font-size:11px;font-weight:700;margin:8px 0 2px;color:var(--cds-text-secondary)'; det.append(tt);
      const tb = A.el('table', 'at-tabla'); tb.style.cssText = 'font-size:12px';
      c.tops.forEach((t) => { const tr = A.el('tr'); tr.append(A.el('td', '', t.name)); tr.append(A.el('td', 'at-n', A.fmt(t.y25, 'eur'))); const tv = A.el('td', 'at-n', t.var != null ? A.fmt(t.var, 'ratio') : '—'); if (typeof t.var === 'number' && t.var !== 0) tv.classList.add(t.var > 0 ? 'at-pos' : 'at-neg'); tr.append(tv); tr.append(A.el('td', '', t.tend || '')); tb.append(tr); });
      det.append(tb);
    }
    const meta = A.el('div'); meta.style.cssText = 'font-size:11.5px;color:var(--cds-text-secondary);margin-top:8px;display:flex;flex-direction:column;gap:2px';
    if (g.inter) meta.append(A.el('span', '', 'Interlocutor: ' + g.inter));
    if (g.freu) meta.append(A.el('span', '', 'Última reunión: ' + g.freu));
    if (g.tarifa) meta.append(A.el('span', '', 'Tarifa: ' + g.tarifa));
    if (meta.childNodes.length) det.append(meta);
    if (g.prox) { const prox = A.el('p', ''); prox.style.cssText = 'font-size:12px;margin:8px 0 0'; prox.append(A.el('b', '', 'Próxima acción: '), document.createTextNode(g.prox)); det.append(prox); }
    if (g.nota) { const n = A.el('p', '', 'Notas: ' + g.nota); n.style.cssText = 'font-size:11.5px;color:var(--cds-text-secondary);margin:8px 0 0'; det.append(n); }
    if (g.extra) { const n = A.el('p', '', 'Muestras: ' + g.extra); n.style.cssText = 'font-size:11.5px;color:var(--cds-text-secondary);margin:6px 0 0'; det.append(n); }
    if (c.geo_byc && c.geo_byc.length) {
      det.append(A.el('p', 'at-sub', 'Dónde vende' + (c.geo_total ? ' · ' + eur(c.geo_total) : '') + ':'));
      const tot = c.geo_byc.reduce((t, x) => t + (x[1] || 0), 0) || 1;
      c.geo_byc.forEach(([prov, val]) => { const fila = A.el('div', 'at-conc'); const bar = A.el('div', 'at-bar'); const fill = A.el('span'); fill.style.width = Math.max(2, val / tot * 100) + '%'; bar.append(fill); fila.append(A.el('span', 'at-nm', prov), bar, A.el('span', 'at-pc', A.corto(val) + '€')); det.append(fila); });
    }
    card.append(det);
    return card;
  };

  const pinta = () => {
    let list = data.slice();
    if (fEstr) list = list.filter((c) => norm(c.estrategia) === fEstr);
    if (q) list = list.filter((c) => (c.cliente + ' ' + (c.ecom || '')).toLowerCase().includes(q.toLowerCase()));
    list.sort((a, b) => { if (sortKey === 'var') { const f = (x) => (x.v26 != null && x.y25) ? x.v26 / x.y25 - 1 : -9; return f(b) - f(a); } return (b[sortKey] || 0) - (a[sortKey] || 0); });
    if (!list.length) { grid.replaceChildren(A.el('p', 'at-vacio', 'Sin resultados.')); return; }
    grid.replaceChildren(...list.map(ficha));
  };
  pinta();
});

/* --- Ecommerces: páginas individuales (dossier por ecommerce) --- */
/* Facturación mes a mes de cada cliente, 2026 completo. Leído de Wolf el 29/12
   (informe Facturación por cliente, mes a mes); diciembre va del 1 al 29. La
   suma de los doce meses cuadra con el YTD de cada cliente al céntimo. */
const MESES_CLI = {"Bemion":[3603.01,7351.57,10379.9,11605.12,10534.37,15744.18,16342.83,1414.8,2501.73,7770.65,16558.73,7865.0],"Mifarma (Atida)":[1864.87,2477.45,2155.21,2444.0,1536.21,1469.92,1555.72,2147.83,701.16,2698.61,10311.54,2035.95],"Farmacia Barata":[1430.21,592.8,1063.6,5749.35,851.4,1260.3,2449.45,1809.15,5821.8,3852.95,4706.14,2621.3],"Farmacias Direct":[833.9,0.0,1513.19,1300.36,469.94,631.04,320.2,1262.98,696.44,2792.54,2834.12,0.0],"Molina Segura":[851.52,662.11,1810.14,1178.72,1209.01,405.58,1752.93,624.92,946.39,1274.97,910.92,677.8],"Dermofarma":[2116.8,2292.63,2431.13,797.91,477.12,1411.44,469.08,0.0,833.16,455.27,91.09,1.25],"Farma2Go":[0.0,0.0,0.0,0.0,0.0,2105.05,3195.62,1661.16,983.26,373.69,1245.34,1645.45],"Naturitas":[1805.68,1046.8,1102.03,912.81,697.65,550.8,226.12,945.83,1185.96,291.07,776.36,1327.21],"Aquatherapia":[-9.21,1802.37,898.5,1525.8,630.65,3424.85,1943.0,0.0,0.0,0.0,0.0,0.0],"Promofarma":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,4100.52,3157.92,1196.84,0.0],"Proser Pharma":[1098.26,687.34,1185.47,398.3,624.89,419.21,0.0,0.0,171.75,449.45,147.3,178.2],"Satisfarma":[1537.06,0.0,0.0,0.0,671.87,38.04,0.0,658.41,381.12,0.0,0.0,0.0],"Farmasky":[0.0,0.0,973.11,743.98,0.0,0.0,1030.88,0.0,0.0,0.0,0.0,0.0],"IUNatural":[0.0,0.0,0.0,0.0,437.64,307.29,214.68,0.0,428.24,183.28,0.0,0.0],"Parafarmacia Campoamor":[1987.78,1193.02,1036.93,893.98,2135.63,383.03,1006.35,1114.2,2115.45,838.8,0.0,2295.6]};
const fichaPage = (box, cliente, planNombre) => {
  const c = ECOM_DETALLE.find((x) => x.cliente === cliente);
  box.replaceChildren();
  if (!c) { box.append(A.el('p', 'at-vacio', '—')); return; }
  const eur = (v) => A.fmt(v, 'eur');
  const g = GES(c.cliente, c.ges);
  const sE = String(c.estrategia || '').toUpperCase();
  const estrCol = ESTR_COLOR[sE.indexOf('NUEVO') === 0 ? 'NUEVO' : sE] || '#8c897f';

  const head = A.el('div'); head.style.cssText = 'text-align:center;margin:0 0 18px';
  head.append(A.el('div', 'at-eyebrow', 'Ficha de ecommerce'));
  const h = A.el('div', '', c.ecom || c.cliente); h.style.cssText = 'font-size:34px;font-weight:800;letter-spacing:-.01em;margin:6px 0 4px';
  head.append(h);
  const sub = A.el('div', '', [c.soc, c.canal].filter(Boolean).join(' · ')); sub.style.cssText = 'font-size:13px;color:var(--cds-text-secondary)';
  head.append(sub);
  if (c.estrategia) { const t = A.el('span', '', c.estrategia); t.style.cssText = 'display:inline-block;margin-top:8px;font-size:11px;font-weight:700;padding:3px 11px;border-radius:999px;background:' + estrCol + '22;color:' + estrCol + ';border:1px solid ' + estrCol + '55'; head.append(t); }
  box.append(head);

  const kpis = A.el('div', 'at-kpis');
  const kpi = (lab, val, det, acc, cls) => { const k = A.el('div', 'at-kpi' + (acc ? ' at-acc' : '')); const vv = A.el('div', 'at-v' + (cls ? ' ' + cls : ''), val); k.append(A.el('div', 'at-k', lab), vv); if (det) k.append(A.el('div', 'at-d', det)); return k; };
  kpis.append(kpi('Facturación 2026', eur(c.v26), 'YTD a hoy (Wolf)', true));
  if (c.y25) kpis.append(kpi('2025', eur(c.y25), 'año completo'));
  if (c.v26 != null && c.y25) { const d = c.v26 / c.y25 - 1; kpis.append(kpi('Variación', A.fmt(d, 'ratio'), 'vs 2025', false, d > 0 ? 'at-pos' : 'at-neg')); }
  if (c.y24 || c.y23) kpis.append(kpi('Histórico', eur(c.y24), (c.y23 ? '2023: ' + eur(c.y23) + ' · ' : '') + '2024'));
  box.append(kpis);

  if (g.estado) { const b = A.el('p', 'at-nota'); const bloq = /bloquead/i.test(g.estado); const dot = A.el('span'); dot.style.cssText = 'display:inline-block;width:9px;height:9px;border-radius:999px;margin-right:7px;background:' + (bloq ? '#b0423a' : '#5a7d4f'); b.append(dot, document.createTextNode(g.estado)); box.append(b); }

  const meses = MESES_CLI[cliente];
  if (meses && meses.length && meses.some((v) => v)) {
    const card = A.el('div', 'at-card'); card.append(A.el('h3', '', 'Facturación mes a mes (2026 · diciembre hasta el día 29)'));
    const filas = meses.map((v, i) => ({ etq: A.MES[i], v: +v || 0 }));
    const w = 640, h = 200, m = { t: 10, r: 8, b: 22, l: 46 };
    const x = d3.scaleBand().domain(filas.map((r) => r.etq)).range([m.l, w - m.r]).padding(0.3);
    const y = d3.scaleLinear().domain([Math.min(0, d3.min(filas, (r) => r.v)), d3.max(filas, (r) => r.v) || 1]).nice(4).range([h - m.b, m.t]);
    const svg = d3.create('svg').attr('width', '100%').attr('height', h).attr('viewBox', '0 0 ' + w + ' ' + h).attr('preserveAspectRatio', 'none');
    svg.append('g').selectAll('text').data(y.ticks(4)).join('text').attr('x', m.l - 6).attr('y', (v) => y(v) + 3).attr('text-anchor', 'end').attr('font-size', 10).attr('fill', 'var(--cds-text-secondary)').text((v) => A.corto(v));
    svg.append('g').selectAll('t2').data(filas).join('text').attr('x', (r) => x(r.etq) + x.bandwidth() / 2).attr('y', h - 8).attr('text-anchor', 'middle').attr('font-size', 10).attr('fill', 'var(--cds-text-secondary)').text((r) => r.etq);
    svg.append('g').selectAll('rect').data(filas).join('rect').attr('x', (r) => x(r.etq)).attr('width', x.bandwidth()).attr('y', (r) => y(Math.max(0, r.v))).attr('height', (r) => Math.abs(y(r.v) - y(0))).attr('rx', 2).style('fill', estrCol);
    const cb = A.el('div'); cb.append(svg.node()); card.append(cb); box.append(card);
  }

  if (c.diag) { const card = A.el('div', 'at-card'); card.append(A.el('h3', '', 'Diagnóstico')); card.append(A.el('p', 'at-sub', c.diag)); box.append(card); }

  if (c.tops && c.tops.length) {
    const card = A.el('div', 'at-card'); card.append(A.el('h3', '', 'Productos top (2025)'));
    const tb = A.el('table', 'at-tabla'); tb.style.cssText = 'font-size:12.5px';
    const hr = A.el('tr'); ['Producto', 'Línea', '2025', 'Var', 'Tendencia'].forEach((hh, i) => { const th = A.el('th', (i === 2 || i === 3) ? 'at-r' : '', hh); hr.append(th); }); tb.append(hr);
    c.tops.forEach((t) => { const tr = A.el('tr'); tr.append(A.el('td', '', t.name)); tr.append(A.el('td', '', t.line || '')); tr.append(A.el('td', 'at-n', A.fmt(t.y25, 'eur'))); const tv = A.el('td', 'at-n', t.var != null ? A.fmt(t.var, 'ratio') : '—'); if (typeof t.var === 'number' && t.var !== 0) tv.classList.add(t.var > 0 ? 'at-pos' : 'at-neg'); tr.append(tv); tr.append(A.el('td', '', t.tend || '')); tb.append(tr); });
    card.append(tb); box.append(card);
  }

  if (g.inter || g.prox || g.nota) {
    const card = A.el('div', 'at-card'); card.append(A.el('h3', '', 'Gestión comercial'));
    const meta = A.el('div'); meta.style.cssText = 'font-size:12.5px;display:flex;flex-direction:column;gap:3px;margin-bottom:8px;color:var(--cds-text-secondary)';
    if (g.inter) meta.append(A.el('span', '', 'Interlocutor: ' + g.inter));
    if (g.freu) meta.append(A.el('span', '', 'Última reunión: ' + g.freu));
    if (g.tarifa) meta.append(A.el('span', '', 'Tarifa: ' + g.tarifa));
    if (meta.childNodes.length) card.append(meta);
    if (g.prox) { const p = A.el('p', ''); p.style.cssText = 'font-size:13px'; p.append(A.el('b', '', 'Próxima acción: '), document.createTextNode(g.prox)); card.append(p); }
    if (g.nota) card.append(A.el('p', 'at-sub', 'Notas: ' + g.nota));
    if (g.extra) card.append(A.el('p', 'at-sub', 'Muestras: ' + g.extra));
    box.append(card);
  }

  /* ---- subpestañas: Promos · Newsletter · Códigos postales · Sell Out ---- */
  const FD = window.FICHA_DATA || {};
  const SLUG = { 'Farma2Go': 'farma2go', 'Farmacia Barata': 'fbarata', 'Naturitas': 'naturitas', 'Bemion': 'bemion', 'Promofarma': 'promofarma', 'Mifarma (Atida)': 'atida' };
  const fd = FD[SLUG[cliente]] || {};
  const PAISES = new Set(['España', 'Alemania', 'Italia', 'Reino Unido', 'Portugal', 'Francia', 'Países Bajos', 'Bélgica', 'Irlanda', 'Spain', 'Germany', 'Italy', 'United Kingdom', 'France', 'Netherlands', 'Belgium', 'Ireland']);
  const nombre = c.ecom || c.cliente;
  const pend = (txt) => { const dd = A.el('div', 'at-pend'); dd.append(A.el('h3', '', 'Pendiente'), A.el('p', '', txt)); return dd; };
  const kpiGrid = (arr) => { const gr = A.el('div'); gr.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin:14px 0'; arr.forEach(([k, v]) => { const m = A.el('div'); m.style.cssText = 'border:1px solid var(--color-border-line);border-radius:10px;padding:9px 11px'; const kk = A.el('div', '', k); kk.style.cssText = 'font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:var(--cds-text-secondary)'; const vv = A.el('div', '', v); vv.style.cssText = 'font-size:15px;font-weight:700;margin-top:3px'; m.append(kk, vv); gr.append(m); }); return gr; };

  const promosPane = () => {
    const wrap = A.el('div');
    /* Acciones: siempre del calendario promocional (en vivo). Debajo solo quedan resultados y material. */
    const nrm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const pdp = dash.data('plan_acciones');
    const live = A.el('div', 'at-card'); live.dataset.source = 'plan_acciones';
    live.append(A.el('h3', '', 'Acciones del calendario'), A.el('p', 'at-sub', 'En vivo desde el calendario promocional de Drive. Importes sin IVA.'));
    wrap.append(live);
    if (!A.listo(pdp)) {
      live.append(A.el('p', 'at-vacio', pdp && pdp.status === 'loading' ? 'Cargando…' : 'No se ha podido leer el calendario.'));
    } else {
      const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
      const acc = pdp.data.filter((a) => nrm(a.ecommerce) === nrm(planNombre || cliente));
      const fila = (a) => { const canc = /cancelad/i.test(a.estado || '');
        const row = A.el('div'); row.style.cssText = 'padding:11px 0;border-top:1px solid rgba(128,128,128,.15)' + (canc ? ';opacity:.55' : '');
        const t = A.el('div', '', a.accion); t.style.cssText = 'font-weight:600;font-size:13px' + (canc ? ';text-decoration:line-through' : '');
        const meta = A.el('div', '', [a.inicio ? A.fmt(a.inicio, 'fecha') + (a.fin ? ' – ' + A.fmt(a.fin, 'fecha') : '') : 'fecha por confirmar', a.coste != null ? A.miles(a.coste, 0) + ' €' : '', a.estado, a.canal, a.con_atache === 'Sí' ? 'con Atache' : 'propia'].filter(Boolean).join(' · ')); meta.style.cssText = 'font-size:11.5px;color:var(--cds-text-secondary);margin-top:2px';
        row.append(t, meta);
        if (a.notas) { const det = A.el('details', 'at-fdet'); det.append(A.el('summary', '', 'Notas'), A.el('p', '', a.notas)); row.append(det); }
        return row; };
      const pasada = (a) => !!(a.fin || a.inicio) && (a.fin || a.inicio) < hoy;
      const prox = acc.filter((a) => !pasada(a)).sort((a, b) => String(a.inicio).localeCompare(String(b.inicio)));
      const ant = acc.filter(pasada).sort((a, b) => String(b.inicio).localeCompare(String(a.inicio)));
      if (prox.length) prox.forEach((a) => live.append(fila(a)));
      else live.append(A.el('p', 'at-vacio', 'Sin acciones en curso ni próximas en el calendario.'));
      if (ant.length) { const det = A.el('details', 'at-fdet'); det.append(A.el('summary', '', 'Finalizadas (' + ant.length + ')')); ant.forEach((a) => det.append(fila(a))); live.append(det); }
    }
    const base = fd.promos || {};
    const p = { ...base, aniversario: null, cards: (base.cards || []).filter((c) => !/^plan/i.test(c.title || '')) };
    if (p.cards.length) {
      p.cards.forEach((cd) => { const card = A.el('div', 'at-card');
        const st = A.el('div', '', '● ' + cd.status); st.style.cssText = 'font-size:11px;font-weight:700;color:var(--color-ok);letter-spacing:.04em;margin-bottom:4px'; card.append(st);
        card.append(A.el('h3', '', cd.title)); card.append(A.el('p', 'at-sub', cd.desc));
        if (cd.kpi) card.append(kpiGrid(cd.kpi));
        if (cd.bullets) { const ul = A.el('ul'); ul.style.cssText = 'margin:8px 0 0;padding-left:18px;font-size:12.5px;line-height:1.6'; cd.bullets.forEach((b) => { const li = A.el('li'); li.innerHTML = b; ul.append(li); }); card.append(ul); }
        wrap.append(card);
      }); return wrap;
    }
    if (p && (p.aniversario || p.promo2 || p.landing)) {
      const card = A.el('div', 'at-card'); card.append(A.el('h3', '', 'Resultados y material en ' + nombre));
      if (p.aniversario) { const b = A.el('p', 'at-sub'); b.innerHTML = '<b>Aniversario / GoFest</b> (' + p.aniversario.desde.slice(0, 5) + '–' + p.aniversario.hasta.slice(0, 5) + '): ' + p.aniversario.desc; card.append(b); }
      if (p.promo2) { const b = A.el('p', 'at-sub'); b.innerHTML = '<b>' + p.promo2.desc + '</b> (' + p.promo2.desde.slice(0, 5) + '–' + p.promo2.hasta.slice(0, 5) + '): ' + eur(p.promo2.ventas) + ' en sell out · ' + p.promo2.uds + ' uds · ' + p.promo2.ped + ' pedidos · ' + p.promo2.nref + ' referencias.'; card.append(b); }
      if (p.promo) { const b = A.el('p', 'at-sub'); b.innerHTML = 'Flyer de lanzamiento «NEW IN» · código <b>' + p.promo.code + '</b> · ' + p.promo.desc + ' · válido hasta ' + p.promo.hasta; card.append(b); }
      if (p.flyer) { const im = A.el('img'); im.src = 'data:image/jpeg;base64,' + p.flyer; im.loading = 'lazy'; im.alt = 'Flyer promocional Atache en Farma2Go'; im.style.cssText = 'display:block;margin:8px 0;border-radius:8px;border:1px solid var(--color-border-line);max-width:340px;width:100%;height:auto'; card.append(im); }
      if (p.landing) { const a = A.el('a', '', p.landing.t + ' ↗'); a.href = p.landing.u; a.target = '_blank'; a.rel = 'noopener'; a.style.cssText = 'display:block;margin-top:8px'; card.append(a); }
      if (p.blog && p.blog.length) { card.append(A.el('p', 'at-sub', 'Blog · ' + p.blog.length + ' artículos de marca:')); const ul = A.el('ul'); ul.style.cssText = 'margin:4px 0 0;padding-left:18px;font-size:12.5px;line-height:1.6'; p.blog.forEach((bl) => { const li = A.el('li'); const a = A.el('a', '', bl.t + ' ↗'); a.href = bl.u; a.target = '_blank'; a.rel = 'noopener'; li.append(a); ul.append(li); }); card.append(ul); }
      wrap.append(card); return wrap;
    }
    return wrap;
  };

  const nlPane = () => {
    const wrap = A.el('div');
    const items = fd.newsletters || (fd.newsletter ? [fd.newsletter] : null);
    if (items && items.length) { items.forEach((n) => { const card = A.el('div', 'at-card');
      if (n.status) { const st = A.el('div', '', '● ' + n.status); st.style.cssText = 'font-size:11px;font-weight:700;color:' + (n.statusClass === 'ok' ? 'var(--color-ok)' : 'var(--color-fg-muted)') + ';margin-bottom:4px'; card.append(st); }
      card.append(A.el('h3', '', n.title || n.t || 'Newsletter'));
      if (n.f) { const fe = A.el('div', '', n.f); fe.style.cssText = 'font-size:11px;color:var(--cds-text-secondary);margin-bottom:6px'; card.append(fe); }
      const des = n.desc || n.d; if (des) { const pp = A.el('p', 'at-sub'); pp.innerHTML = des; card.append(pp); }
      if (n.kpi) card.append(kpiGrid(n.kpi));
      if (n.img) { const im = A.el('img'); im.src = 'data:image/jpeg;base64,' + n.img; im.loading = 'lazy'; im.alt = n.title || n.t || 'Newsletter'; im.style.cssText = 'display:block;margin-top:10px;border-radius:8px;border:1px solid var(--color-border-line);max-width:' + (n.narrow ? '280px' : '420px') + ';width:100%;height:auto'; card.append(im); }
      wrap.append(card); }); return wrap; }
    wrap.append(pend('Pendiente del material de newsletter de ' + nombre + '.')); return wrap;
  };

  const cpPane = () => {
    const wrap = A.el('div'); const geo = fd.cp;
    if (!geo || !geo.rows || !geo.rows.length) { wrap.append(pend('Pendiente del desglose de pedidos por código postal de ' + nombre + '.')); return wrap; }
    const card = A.el('div', 'at-card');
    const esEur = (geo.label || '').includes('€'); const esUds = (geo.label || '').includes('unidad');
    const valLab = esEur ? '€' : esUds ? 'Uds.' : 'Ped.';
    const col1 = PAISES.has((geo.byc[0] || [])[0]) ? 'País' : 'Provincia';
    const hasProds = geo.rows.some((r) => r.prods && r.prods.length);
    card.append(A.el('h3', '', 'Pedidos por código postal · ' + nombre));
    const sub = A.el('p', 'at-sub'); sub.innerHTML = geo.total + ' ' + (geo.label || 'pedidos') + ' a ' + geo.ndest + ' destinos. Detalle a nivel de <b>código postal</b>' + (geo.more ? ' (top ' + geo.shown + '; ' + geo.more + ' CP más en el Excel)' : '') + '.'; card.append(sub);
    const tot = geo.byc.reduce((t, x) => t + (x[1] || 0), 0) || 1;
    const bars = A.el('div'); bars.style.cssText = 'margin:4px 0 16px';
    geo.byc.forEach(([z, v]) => { const fila = A.el('div', 'at-conc'); const bar = A.el('div', 'at-bar'); const fill = A.el('span'); fill.style.width = Math.max(2, v / tot * 100) + '%'; bar.append(fill); fila.append(A.el('span', 'at-nm', z), bar, A.el('span', 'at-pc', esEur ? A.corto(v) + '€' : A.fmt(v, 'num'))); bars.append(fila); });
    card.append(bars);
    const tw = A.el('div', 'at-tw'); tw.style.cssText = 'max-height:420px;overflow:auto';
    const tb = A.el('table', 'at-tabla'); const hr = A.el('tr');
    [col1, 'Ciudad', 'CP'].forEach((h) => hr.append(A.el('th', '', h))); if (hasProds) hr.append(A.el('th', '', 'Productos')); hr.append(A.el('th', 'at-r', valLab)); tb.append(hr);
    geo.rows.forEach((r) => { const tr = A.el('tr'); tr.append(A.el('td', '', r.pais || ''), A.el('td', '', r.ciudad || ''), A.el('td', '', r.cp || ''));
      if (hasProds) { const td = A.el('td', ''); td.style.cssText = 'font-size:11px;color:var(--cds-text-secondary)'; td.textContent = (r.prods || []).join(' · '); tr.append(td); }
      tr.append(A.el('td', 'at-n', esEur ? eur(r.ped) : A.fmt(r.ped, 'num'))); tb.append(tr); });
    tw.append(tb); card.append(tw); wrap.append(card); return wrap;
  };

  const SELLOUT_DS = { 'Farma2Go': 'farma2go_sellout' };
  const soDs = SELLOUT_DS[cliente];
  const soDatos = () => {
    if (!soDs) return fd.sellout;
    const d = dash.data(soDs);
    if (!A.listo(d) || !d.data.length) return fd.sellout;
    const filas = d.data.slice().sort((a, b) => (+b.ventas || 0) - (+a.ventas || 0));
    const s = (k) => filas.reduce((t, r) => t + (+r[k] || 0), 0);
    return { desde: '23/12/2025', hasta: '23/12/2026',
      ventas: Math.round(s('ventas') * 100) / 100, uds: s('uds'), ped: s('pedidos'),
      nref: filas.filter((r) => (+r.ventas || 0) > 0).length,
      src: 'informe de sell out que envía Farma2Go',
      rows: filas.map((r) => [r.producto, +r.ventas || 0, +r.uds || 0, +r.pedidos || 0]) };
  };
  const soPane = () => {
    const wrap = A.el('div'); const S = soDatos();
    if (!S) { wrap.append(pend('Sell out pendiente de que ' + nombre + ' nos lo facilite.')); return wrap; }
    const card = A.el('div', 'at-card'); if (soDs) card.dataset.source = soDs; card.append(A.el('h3', '', 'Sell out · ' + nombre + ' (' + (S.desde.slice(6) === S.hasta.slice(6) ? S.desde.slice(0, 5) + '–' + S.hasta.slice(0, 5) : S.desde + '–' + S.hasta) + ')'));
    card.append(kpiGrid([['Ventas', eur(S.ventas)], ['Unidades', A.fmt(S.uds, 'num')], ['Pedidos', A.fmt(S.ped, 'num')], ['Referencias', A.fmt(S.nref, 'num')]]));
    const top = S.rows.slice(0, 8); const mx = top[0] ? top[0][1] : 1;
    const bars = A.el('div'); bars.style.cssText = 'margin:4px 0 16px';
    top.forEach(([n, v]) => { const fila = A.el('div', 'at-conc'); const bar = A.el('div', 'at-bar'); const fill = A.el('span'); fill.style.width = Math.max(2, v / mx * 100) + '%'; bar.append(fill); fila.append(A.el('span', 'at-nm', n), bar, A.el('span', 'at-pc', eur(v))); bars.append(fila); });
    card.append(bars);
    const tw = A.el('div', 'at-tw'); tw.style.cssText = 'max-height:360px;overflow:auto'; const tb = A.el('table', 'at-tabla'); const hr = A.el('tr'); ['Producto', 'Ventas', 'Uds.', 'Ped.'].forEach((h, i) => hr.append(A.el('th', i ? 'at-r' : '', h))); tb.append(hr);
    S.rows.forEach(([n, v, u, o]) => { const tr = A.el('tr'); tr.append(A.el('td', '', n), A.el('td', 'at-n', A.fmt(v, 'eur2')), A.el('td', 'at-n', A.fmt(u, 'num')), A.el('td', 'at-n', A.fmt(o, 'num'))); tb.append(tr); });
    tw.append(tb); card.append(tw);
    card.append(A.el('p', 'at-sub', 'Fuente: ' + S.src + (S.moreRows ? ' · ' + S.moreRows + ' referencias más en el informe' : '') + '.')); wrap.append(card); return wrap;
  };

  const tabs = [['promos', 'Promos', promosPane], ['newsletter', 'Newsletter', nlPane], ['cp', 'Códigos postales', cpPane]];
  if (fd.sellout || soDs) tabs.push(['sellout', 'Sell out', soPane]);
  const bar = A.el('div', 'at-subtabs');
  const panesWrap = A.el('div'); const btns = {}, panes = {};
  tabs.forEach(([key, lab, fn]) => {
    const b = A.el('button', '', lab); b.type = 'button'; btns[key] = b;
    const pane = A.el('div'); pane.append(fn()); pane.hidden = key !== 'promos'; panes[key] = pane;
    if (key === 'promos') b.classList.add('on');
    b.addEventListener('click', () => { tabs.forEach(([k]) => { btns[k].classList.toggle('on', k === key); panes[k].hidden = k !== key; }); });
    bar.append(b); panesWrap.append(pane);
  });
  box.append(bar, panesWrap);
};
dash.draw('ficha_farma2go', (box) => fichaPage(box, 'Farma2Go', 'Farma2Go'));
dash.draw('ficha_fb', (box) => fichaPage(box, 'Farmacia Barata', 'Farmaciabarata'));
dash.draw('ficha_naturitas', (box) => fichaPage(box, 'Naturitas', 'Naturitas'));
dash.draw('ficha_bemion', (box) => fichaPage(box, 'Bemion', 'Bemion'));
dash.draw('ficha_promofarma', (box) => fichaPage(box, 'Promofarma', 'PromoFarma'));
dash.draw('ficha_atida', (box) => fichaPage(box, 'Mifarma (Atida)', 'Atida'));

/* Datos completos (CP entero + imágenes) servidos como recurso; al cargar, re-renderiza las fichas. */
window.__reFichas = () => {
  const M = { ficha_farma2go: ['Farma2Go', 'Farma2Go'], ficha_fb: ['Farmacia Barata', 'Farmaciabarata'], ficha_naturitas: ['Naturitas', 'Naturitas'], ficha_bemion: ['Bemion', 'Bemion'], ficha_promofarma: ['Promofarma', 'PromoFarma'], ficha_atida: ['Mifarma (Atida)', 'Atida'] };
  Object.keys(M).forEach((k) => { const box = document.querySelector('[data-draw="' + k + '"]'); if (box) fichaPage(box, M[k][0], M[k][1]); });
};
Promise.resolve(window.FICHA_DATA_COMPLETA).then((d) => { if (d && typeof d === 'object') { window.FICHA_DATA = d; window.__reFichas(); } }).catch(() => {});

/* --- B2B · Catálogo por ecommerce --- */
valor('ce_nrefs', 'catalogo_ecom', (f, t) => t.length, 'num');
valor('ce_top', 'catalogo_cobertura', 'cliente', 'txt');
valor('ce_top_cob', 'catalogo_cobertura', 'cobertura', (v) => A.fmt(v, 'pct') + ' del catálogo');
valor('ce_bajo', 'catalogo_cobertura', (f, t) => (t.length ? t[t.length - 1].cliente : null), 'txt');
valor('ce_bajo_cob', 'catalogo_cobertura', (f, t) => (t.length ? t[t.length - 1].cobertura : null),
  (v) => A.fmt(v, 'pct') + ' del catálogo');
valor('ce_media', 'catalogo_cobertura', (f, t) => (t.length
  ? Math.round(t.reduce((s, r) => s + (+r.cobertura || 0), 0) / t.length * 10) / 10 : null), 'pct');

tabla('ce_cobertura', {
  formatos: { refs: 'num', huecos: 'num', cobertura: 'pct', compra: 'eur', valor_huecos: 'eur' },
});
/* Una celda vacía en la matriz significa que ese ecommerce no compró esa referencia: es el hueco. */
const ceEur = (v) => (v == null ? '—' : A.fmt(v, 'eur'));
tabla('ce_matriz', {
  formatos: { total: 'eur', n: (v) => A.fmt(v, 'num') + '/7',
    bemion: ceEur, fbarata: ceEur, atida: ceEur, farma2go: ceEur,
    dermofarma: ceEur, naturitas: ceEur, promofarma: ceEur },
  orden: (a, b) => (b.total || 0) - (a.total || 0),
});

/* --- Otros --- */
valor('c_neret', 'comunicaciones_resumen', 'n_eret', 'num');
valor('c_nconv', 'comunicaciones_resumen', 'n_conv', (v) => A.fmt(v, 'num') + ' conversaciones');
valor('c_env', 'comunicaciones_resumen', 'enviados', 'num');
valor('c_ndec', 'comunicaciones_resumen', 'n_dec', 'num');
valor('c_nurg', 'comunicaciones_resumen', 'n_urg', (v) => A.fmt(v, 'num') + ' urgentes');
valor('c_conc', 'comunicaciones_resumen', 'concentracion', 'pct');

tabla('dec_tabla', {
  formatos: { prioridad: 'chip' },
  orden: (a, b) => (a.prioridad === 'Urgente' ? 0 : 1) - (b.prioridad === 'Urgente' ? 0 : 1),
});
tabla('com_tabla', {
  formatos: { conversaciones: 'num', enviados: 'num', recibidos: 'num', en_nuestro_tejado: 'num' },
  orden: (a, b) => b.enviados - a.enviados,
});
tabla('cat_tabla', {
  formatos: { publicadas: (v) => (v == null ? 'pendiente' : A.fmt(v, 'num')),
    vigiladas: 'num', cobertura: (v) => (v == null ? '—' : A.fmt(v, 'pct')),
    en_norma: 'num', fuera_norma: 'num', pct_medio: 'pct' },
  orden: (a, b) => (b.publicadas || 0) - (a.publicadas || 0) || b.vigiladas - a.vigiladas,
});

/* --- Facturas (Excel de Drive) --- */
valor('fx_total', 'facturas_resumen', 'total', 'eur2');
valor('fx_n', 'facturas_resumen', 'n', (v) => A.fmt(v, 'num') + ' facturas y redenciones');
valor('fx_pend', 'facturas_resumen', 'pendiente', 'eur2');
valor('fx_pag', 'facturas_resumen', 'pagado', 'eur2');
const fxFecha = (s) => { const m = /(\d{2})\/(\d{2})\/(\d{4})/.exec(String(s || '')); return m ? +(m[3] + m[2] + m[1]) : 0; };
tabla('fx_tabla', {
  formatos: { 'Importe (€)': 'eur2', Estado: 'chip' },
  orden: (a, b) => fxFecha(b['Fecha recepción']) - fxFecha(a['Fecha recepción']),
});

/* --- gráficos --- */
const tooltip = (box, svg, puntos, texto) => {
  const tip = A.el('div', 'at-tip');
  tip.hidden = true;
  const mover = (ev) => {
    const b = box.getBoundingClientRect(), px = ev.clientX - b.left;
    const p = puntos(px);
    if (!p) { tip.hidden = true; return; }
    tip.replaceChildren(...texto(p));
    tip.hidden = false;
    tip.style.left = Math.min(Math.max(0, px - 75), Math.max(0, b.width - 175)) + 'px';
    tip.style.top = '4px';
  };
  svg.on('pointermove', mover).on('pointerdown', mover).on('pointerleave', () => { tip.hidden = true; });
  return tip;
};

/* Panorama: barras apiladas 2026 + línea 2025 */
dash.draw('pan_serie', (box) => {
  const d = dash.data('panorama_mensual');
  if (!A.listo(d)) { box.replaceChildren(A.el('p', 'at-vacio', d.status === 'loading' ? 'Cargando…' : 'No se ha podido cargar.')); return; }
  const filas = d.data;
  const w = Math.max(260, box.clientWidth || 0), h = 240, m = { t: 10, r: 8, b: 24, l: 46 };
  const max = d3.max(filas, (r) => Math.max((+r.b2b26 || 0) + (+r.web26 || 0) + (+r.amz26 || 0), +r.total25 || 0)) || 1;
  const x = d3.scaleBand().domain(filas.map((r) => r.mes)).range([m.l, w - m.r]).padding(0.28);
  const y = d3.scaleLinear().domain([0, max]).nice(4).range([h - m.b, m.t]);
  const svg = d3.create('svg').attr('width', w).attr('height', h).attr('viewBox', `0 0 ${w} ${h}`)
    .attr('role', 'img').attr('aria-label', 'Ventas por mes de 2026 por canal, frente al total de 2025');
  svg.append('g').selectAll('line').data(y.ticks(4)).join('line')
    .attr('x1', m.l).attr('x2', w - m.r).attr('y1', (v) => y(v)).attr('y2', (v) => y(v))
    .attr('stroke', 'var(--cds-chart-grid)');
  svg.append('g').selectAll('text').data(y.ticks(4)).join('text')
    .attr('x', m.l - 6).attr('y', (v) => y(v) + 3).attr('text-anchor', 'end')
    .attr('class', 'at-tick').attr('fill', 'var(--cds-text-secondary)').attr('font-size', 10.5)
    .text((v) => A.corto(v));
  svg.append('g').selectAll('text').data(filas).join('text')
    .attr('x', (r) => x(r.mes) + x.bandwidth() / 2).attr('y', h - 8).attr('text-anchor', 'middle')
    .attr('class', 'at-tick').attr('fill', 'var(--cds-text-secondary)').attr('font-size', 10.5)
    .text((r) => (w < 440 ? r.etq[0] : r.etq));
  const CAPAS = [['b2b26', 'var(--at-b2b)'], ['web26', 'var(--at-web)'], ['amz26', 'var(--at-amz)']];
  CAPAS.forEach(([k, color], i) => {
    const base = (r) => CAPAS.slice(0, i).reduce((t, [j]) => t + (+r[j] || 0), 0);
    svg.append('g').selectAll('rect').data(filas.filter((r) => +r[k] > 0)).join('rect')
      .attr('x', (r) => x(r.mes)).attr('width', x.bandwidth())
      .attr('y', (r) => y(base(r) + (+r[k] || 0)))
      .attr('height', (r) => Math.max(0, y(base(r)) - y(base(r) + (+r[k] || 0))))
      .attr('rx', 2).style('fill', color);
  });
  const linea = d3.line().x((r) => x(r.mes) + x.bandwidth() / 2).y((r) => y(+r.total25 || 0));
  svg.append('path').attr('d', linea(filas)).attr('fill', 'none')
    .attr('stroke', 'var(--cds-chart-muted)').attr('stroke-width', 1.6).attr('stroke-dasharray', '4 3');
  const tip = tooltip(box, svg,
    (px) => filas.find((r) => px >= x(r.mes) - x.step() * 0.14 && px <= x(r.mes) + x.bandwidth() + x.step() * 0.14),
    (r) => [A.el('b', '', r.etq), A.el('span', '', 'B2B: ' + A.fmt(r.b2b26, 'eur')),
      A.el('span', '', 'Web: ' + A.fmt(r.web26, 'eur')),
      A.el('span', '', 'Amazon: ' + A.fmt(r.amz26, 'eur')),
      A.el('span', '', 'Total 2025: ' + A.fmt(r.total25, 'eur'))]);
  box.replaceChildren(svg.node(), tip);
});

/* Web: barras por mes */
dash.draw('w_serie', (box) => {
  const d = dash.data('web_mensual');
  if (!A.listo(d)) { box.replaceChildren(A.el('p', 'at-vacio', d.status === 'loading' ? 'Cargando…' : 'No se ha podido cargar.')); return; }
  const por = new Map();
  d.data.filter((r) => ['Online Store', 'Shop'].includes(r.sales_channel)).forEach((r) => {
    const ym = String(r.month).slice(0, 7);
    por.set(ym, (por.get(ym) || 0) + (+r.net_sales || 0));
  });
  const filas = [...por.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    .map(([ym, v]) => ({ ym, etq: A.MES[+ym.slice(5, 7) - 1], v }));
  if (!filas.length) { box.replaceChildren(A.el('p', 'at-vacio', 'La tienda aún no tiene ventas registradas.')); return; }
  const w = Math.max(260, box.clientWidth || 0), h = 240, m = { t: 10, r: 8, b: 24, l: 46 };
  const x = d3.scaleBand().domain(filas.map((r) => r.ym)).range([m.l, w - m.r]).padding(0.3);
  const y = d3.scaleLinear().domain([0, d3.max(filas, (r) => r.v) || 1]).nice(4).range([h - m.b, m.t]);
  const svg = d3.create('svg').attr('width', w).attr('height', h).attr('viewBox', `0 0 ${w} ${h}`)
    .attr('role', 'img').attr('aria-label', 'Ventas netas de la web por mes');
  svg.append('g').selectAll('line').data(y.ticks(4)).join('line')
    .attr('x1', m.l).attr('x2', w - m.r).attr('y1', (v) => y(v)).attr('y2', (v) => y(v))
    .attr('stroke', 'var(--cds-chart-grid)');
  svg.append('g').selectAll('text').data(y.ticks(4)).join('text')
    .attr('x', m.l - 6).attr('y', (v) => y(v) + 3).attr('text-anchor', 'end')
    .attr('fill', 'var(--cds-text-secondary)').attr('font-size', 10.5).text((v) => A.corto(v));
  svg.append('g').selectAll('text').data(filas).join('text')
    .attr('x', (r) => x(r.ym) + x.bandwidth() / 2).attr('y', h - 8).attr('text-anchor', 'middle')
    .attr('fill', 'var(--cds-text-secondary)').attr('font-size', 10.5).text((r) => r.etq);
  svg.append('g').selectAll('rect').data(filas).join('rect')
    .attr('x', (r) => x(r.ym)).attr('width', x.bandwidth())
    .attr('y', (r) => y(r.v)).attr('height', (r) => Math.max(0, y(0) - y(r.v)))
    .attr('rx', 2).style('fill', 'var(--at-web)');
  const tip = tooltip(box, svg,
    (px) => filas.find((r) => px >= x(r.ym) - x.step() * 0.15 && px <= x(r.ym) + x.bandwidth() + x.step() * 0.15),
    (r) => [A.el('b', '', r.etq), A.el('span', '', A.fmt(r.v, 'eur'))]);
  box.replaceChildren(svg.node(), tip);
});

/* Panorama: incumplimiento del canal día a día */
dash.draw('pan_precios', (box) => {
  const d = dash.data('precios_canal');
  if (!A.listo(d) || !d.data.length) { box.replaceChildren(A.el('p', 'at-vacio', d.status === 'loading' ? 'Cargando…' : '—')); return; }
  const filas = d.data.slice().sort((a, b) => a.fecha.localeCompare(b.fecha));
  const w = Math.max(260, box.clientWidth || 0), h = 220, m = { t: 10, r: 10, b: 24, l: 40 };
  const x = d3.scalePoint().domain(filas.map((r) => r.fecha)).range([m.l, w - m.r]);
  const y = d3.scaleLinear().domain([0, d3.max(filas, (r) => r.pct_incumpl) || 100]).nice(4).range([h - m.b, m.t]);
  const svg = d3.create('svg').attr('width', w).attr('height', h).attr('viewBox', `0 0 ${w} ${h}`)
    .attr('role', 'img').attr('aria-label', 'Porcentaje de ofertas que incumplen, día a día');
  svg.append('g').selectAll('line').data(y.ticks(4)).join('line')
    .attr('x1', m.l).attr('x2', w - m.r).attr('y1', (v) => y(v)).attr('y2', (v) => y(v))
    .attr('stroke', 'var(--cds-chart-grid)');
  svg.append('g').selectAll('text').data(y.ticks(4)).join('text')
    .attr('x', m.l - 6).attr('y', (v) => y(v) + 3).attr('text-anchor', 'end')
    .attr('fill', 'var(--cds-text-secondary)').attr('font-size', 10.5).text((v) => v + '%');
  const linea = d3.line().x((r) => x(r.fecha)).y((r) => y(r.pct_incumpl));
  svg.append('path').attr('d', linea(filas)).attr('fill', 'none')
    .style('stroke', 'var(--at-oro)').attr('stroke-width', 2);
  svg.append('g').selectAll('circle').data(filas).join('circle')
    .attr('cx', (r) => x(r.fecha)).attr('cy', (r) => y(r.pct_incumpl)).attr('r', 2.6)
    .style('fill', 'var(--at-oro)');
  const paso = filas.length > 1 ? (x(filas[1].fecha) - x(filas[0].fecha)) : 20;
  const tip = tooltip(box, svg,
    (px) => filas.find((r) => Math.abs(px - x(r.fecha)) <= paso / 2),
    (r) => [A.el('b', '', A.fmt(r.fecha, 'fecha')),
      A.el('span', '', A.fmt(r.pct_incumpl, 'pct') + ' incumplen'),
      A.el('span', '', A.fmt(r.incumplen, 'num') + ' de ' + A.fmt(r.ofertas, 'num') + ' ofertas')]);
  box.replaceChildren(svg.node(), tip);
});

/* Precios: un trazo por operador */
dash.draw('p_serie', (box) => {
  const d = dash.data('precios_operadores');
  if (!A.listo(d) || !d.data.length) { box.replaceChildren(A.el('p', 'at-vacio', d.status === 'loading' ? 'Cargando…' : '—')); return; }
  /* Mismo criterio que precios_mes: el radar solo pinta los no bloqueados. */
  const BLOQUEADOS = ['Aquatherapia', 'Farmasky', 'Farmacias Direct'];
  const filas = d.data.filter((r) => !BLOQUEADOS.includes(r.operador));
  if (!filas.length) { box.replaceChildren(A.el('p', 'at-vacio', '—')); return; }
  const fechas = [...new Set(filas.map((r) => r.fecha))].sort();
  const ops = [...new Set(filas.map((r) => r.operador))].sort();
  const por = new Map(filas.map((r) => [r.operador + '|' + r.fecha, r.pct_medio]));
  const w = Math.max(260, box.clientWidth || 0), h = 300, m = { t: 10, r: 10, b: 24, l: 42 };
  const x = d3.scalePoint().domain(fechas).range([m.l, w - m.r]);
  const vals = filas.map((r) => r.pct_medio);
  const y = d3.scaleLinear().domain([Math.min(-35, d3.min(vals)), Math.max(5, d3.max(vals))]).nice(5).range([h - m.b, m.t]);
  const svg = d3.create('svg').attr('width', w).attr('height', h).attr('viewBox', `0 0 ${w} ${h}`)
    .attr('role', 'img').attr('aria-label', 'Porcentaje medio sobre PVP por operador y día');
  svg.append('g').selectAll('line').data(y.ticks(5)).join('line')
    .attr('x1', m.l).attr('x2', w - m.r).attr('y1', (v) => y(v)).attr('y2', (v) => y(v))
    .attr('stroke', 'var(--cds-chart-grid)');
  svg.append('g').selectAll('text').data(y.ticks(5)).join('text')
    .attr('x', m.l - 6).attr('y', (v) => y(v) + 3).attr('text-anchor', 'end')
    .attr('fill', 'var(--cds-text-secondary)').attr('font-size', 10.5).text((v) => v + '%');
  svg.append('line').attr('x1', m.l).attr('x2', w - m.r).attr('y1', y(-10)).attr('y2', y(-10))
    .style('stroke', 'var(--cds-chart-reference)').attr('stroke-width', 1.5).attr('stroke-dasharray', '5 3');
  const linea = d3.line().defined((p) => p.v != null).x((p) => x(p.f)).y((p) => y(p.v));
  ops.forEach((op, i) => {
    const serie = fechas.map((f) => ({ f, v: por.has(op + '|' + f) ? por.get(op + '|' + f) : null }));
    svg.append('path').attr('d', linea(serie)).attr('fill', 'none')
      .style('stroke', dash.colors[i % dash.colors.length]).attr('stroke-width', 1.6).attr('opacity', 0.9);
  });
  const paso = fechas.length > 1 ? (x(fechas[1]) - x(fechas[0])) : 20;
  const tip = tooltip(box, svg,
    (px) => fechas.find((f) => Math.abs(px - x(f)) <= paso / 2),
    (f) => {
      const delDia = filas.filter((r) => r.fecha === f).sort((a, b) => a.pct_medio - b.pct_medio).slice(0, 5);
      return [A.el('b', '', A.fmt(f, 'fecha')),
        ...delDia.map((r) => A.el('span', '', r.operador + ': ' + A.fmt(r.pct_medio, 'pct')))];
    });
  box.replaceChildren(svg.node(), tip);
});

/* Panorama: del 1 al 16 de diciembre, ecommerce a ecommerce */
tabla('pan_dic_detalle', {
  formatos: { v26: 'eur2', v25: 'eur2', dif: 'eur2' },
  tono: ['dif'],
  vacio: 'Ningún e-retailer activo facturó en ese corte.',
});

/* Web · Google Ads */
valor('wa_inv', 'web_ads_resumen', 'inversion', 'eur');
valor('wa_inv_peso', 'web_ads_resumen', 'peso', (v) => (v == null ? 'sin ventas con las que compararlo' : A.fmt(v, 'pct') + ' de las ventas netas de esos meses'));
valor('wa_valor', 'web_ads_resumen', 'valor_conv', 'eur');
valor('wa_roas', 'web_ads_resumen', 'roas', (v) => (v == null ? '—' : 'ROAS ' + A.miles(v, 2) + ' €/€'));
valor('wa_conv', 'web_ads_resumen', 'conversiones', (v) => A.miles(v, 0));
valor('wa_coste_conv', 'web_ads_resumen', 'coste_conv', (v) => (v == null ? '—' : A.fmt(v, 'eur2') + ' por conversión'));
valor('wa_clics', 'web_ads_resumen', 'clics', 'num');
valor('wa_cpc', 'web_ads_resumen', 'cpc', (v) => (v == null ? '—' : A.fmt(v, 'eur2') + ' de CPC medio'));

dash.draw('wa_alerta', (el) => {
  const d = dash.data('web_ads_resumen');
  A.piel(el, d);
  if (!A.listo(d) || !d.data.length) { el.textContent = '—'; return; }
  const r = d.data[0];
  el.classList.remove('at-neg');
  if (r.roas != null && r.roas < 1) {
    el.classList.add('at-neg');
    el.textContent = 'Se han invertido ' + A.fmt(r.inversion, 'eur') + ' en Google Ads y los anuncios han devuelto '
      + A.fmt(r.valor_conv, 'eur') + ' de ingreso atribuido: cada euro invertido trae ' + A.miles(r.roas, 2)
      + ' €. Con la tienda recién abierta es esperable, pero conviene fijar un objetivo de ROAS antes de subir la inversión.';
  } else {
    el.textContent = 'Google Ads: ' + A.fmt(r.inversion, 'eur') + ' invertidos y ' + A.fmt(r.valor_conv, 'eur')
      + ' de ingreso atribuido (ROAS ' + A.miles(r.roas, 2) + ' €/€).';
  }
});

tabla('web_desc', {
  formatos: { importe: 'eur2', pedidos: 'num', medio: 'eur2', peso: 'pct' },
});

tabla('web_cods', {
  formatos: { estado: 'chip', usos: 'num', desde: 'fecha', hasta: (v) => (v ? A.fmt(v, 'fecha') : 'Sin fecha de fin') },
});

tabla('web_ses', {
  formatos: { sesiones: 'num', conversion: 'pct', pedidos: 'num', net_sales: 'eur2' },
  orden: (a, b) => a.ym.localeCompare(b.ym),
});

tabla('web_org', {
  formatos: { sesiones: 'num', peso: 'pct' },
});

tabla('wa_mensual', {
  formatos: { inversion: 'eur2', valor_conv: 'eur2', conversiones: (v) => A.miles(v, 0), clics: 'num', cpc: 'eur2', peso: 'pct', roas: (v) => (v == null ? '—' : A.miles(v, 2)) },
  orden: (a, b) => a.ym.localeCompare(b.ym),
});

tabla('wa_campanas', {
  formatos: { inversion: 'eur2', valor_conv: 'eur2', conversiones: (v) => A.miles(v, 2), clics: 'num', impresiones: 'num' },
  orden: (a, b) => a.ym.localeCompare(b.ym) || b.inversion - a.inversion,
});

dash.draw('wa_serie', (box) => {
  const d = dash.data('web_ads_mensual');
  if (!A.listo(d) || !d.data.length) { box.replaceChildren(A.el('p', 'at-vacio', d.status === 'loading' ? 'Cargando…' : '—')); return; }
  const filas = d.data.slice().sort((a, b) => a.ym.localeCompare(b.ym));
  const w = Math.max(260, box.clientWidth || 0), h = 240, m = { t: 10, r: 8, b: 24, l: 46 };
  const x = d3.scaleBand().domain(filas.map((r) => r.ym)).range([m.l, w - m.r]).padding(0.34);
  const max = d3.max(filas, (r) => Math.max(+r.inversion || 0, +r.valor_conv || 0)) || 1;
  const y = d3.scaleLinear().domain([0, max]).nice(4).range([h - m.b, m.t]);
  const svg = d3.create('svg').attr('width', w).attr('height', h).attr('viewBox', `0 0 ${w} ${h}`)
    .attr('role', 'img').attr('aria-label', 'Inversión en Google Ads por mes frente al ingreso atribuido a los anuncios');
  svg.append('g').selectAll('line').data(y.ticks(4)).join('line')
    .attr('x1', m.l).attr('x2', w - m.r).attr('y1', (v) => y(v)).attr('y2', (v) => y(v))
    .attr('stroke', 'var(--cds-chart-grid)');
  svg.append('g').selectAll('text').data(y.ticks(4)).join('text')
    .attr('x', m.l - 6).attr('y', (v) => y(v) + 3).attr('text-anchor', 'end')
    .attr('fill', 'var(--cds-text-secondary)').attr('font-size', 10.5).text((v) => A.corto(v));
  svg.append('g').selectAll('text').data(filas).join('text')
    .attr('x', (r) => x(r.ym) + x.bandwidth() / 2).attr('y', h - 8).attr('text-anchor', 'middle')
    .attr('fill', 'var(--cds-text-secondary)').attr('font-size', 10.5).text((r) => r.mes);
  svg.append('g').selectAll('rect').data(filas).join('rect')
    .attr('x', (r) => x(r.ym)).attr('width', x.bandwidth())
    .attr('y', (r) => y(+r.inversion || 0)).attr('height', (r) => Math.max(0, y(0) - y(+r.inversion || 0)))
    .attr('rx', 2).style('fill', 'var(--at-web)');
  const linea = d3.line().x((r) => x(r.ym) + x.bandwidth() / 2).y((r) => y(+r.valor_conv || 0));
  svg.append('path').attr('d', linea(filas)).attr('fill', 'none')
    .attr('stroke', 'var(--cds-chart-muted)').attr('stroke-width', 1.8).attr('stroke-dasharray', '4 3');
  svg.append('g').selectAll('circle').data(filas).join('circle')
    .attr('cx', (r) => x(r.ym) + x.bandwidth() / 2).attr('cy', (r) => y(+r.valor_conv || 0)).attr('r', 3)
    .attr('fill', 'var(--color-bg)').attr('stroke', 'var(--cds-chart-muted)').attr('stroke-width', 1.4);
  const tip = tooltip(box, svg,
    (px) => filas.find((r) => px >= x(r.ym) - x.step() * 0.16 && px <= x(r.ym) + x.bandwidth() + x.step() * 0.16),
    (r) => [A.el('b', '', r.mes), A.el('span', '', 'Inversión: ' + A.fmt(r.inversion, 'eur2')),
      A.el('span', '', 'Ingreso atribuido: ' + A.fmt(r.valor_conv, 'eur2')),
      A.el('span', '', 'ROAS ' + (r.roas == null ? '—' : A.miles(r.roas, 2) + ' €/€')
        + (r.peso == null ? '' : ' · ' + A.fmt(r.peso, 'pct') + ' de la venta web'))]);
  box.replaceChildren(svg.node(), tip);
});

/* Amazon */
valor('a_ventas', 'amazon_resumen', 'ventas', 'eur');
valor('a_uds', 'amazon_resumen', 'uds', (v) => A.fmt(v, 'num') + ' unidades (sep a dic, dic parcial)');
valor('a_pub', 'amazon_resumen', 'publicidad', 'eur');
valor('a_pub_peso', 'amazon_resumen', 'peso_pub', (v) => A.fmt(v, 'pct') + ' de las ventas');
valor('a_vpub', 'amazon_resumen', 'ventas_pub', 'eur');
valor('a_acos', 'amazon_resumen', 'acos', (v) => 'ACOS ' + A.fmt(v, 'pct'));
valor('a_ticket', 'amazon_resumen', 'ticket', 'eur2');
valor('a_refs', 'amazon_resumen', 'refs', (v) => A.fmt(v, 'num') + ' referencias con movimiento');

dash.draw('a_alerta', (el) => {
  const d = dash.data('amazon_resumen');
  A.piel(el, d);
  if (!A.listo(d) || !d.data.length) { el.textContent = '—'; return; }
  const r = d.data[0];
  el.classList.remove('at-neg');
  if (r.acos != null && r.acos > 100) {
    el.classList.add('at-neg');
    el.textContent = 'De septiembre a diciembre se han invertido ' + A.fmt(r.publicidad, 'eur')
      + ' en anuncios para generar ' + A.fmt(r.ventas_pub, 'eur') + ' de venta atribuida: la publicidad cuesta '
      + A.fmt(r.acos, 'pct') + ' de lo que trae. Con ' + A.fmt(r.ventas, 'eur')
      + ' de venta total en el canal, conviene revisarlo con Decada antes de seguir invirtiendo.';
  } else {
    el.textContent = 'Publicidad: ' + A.fmt(r.publicidad, 'eur') + ' invertidos, '
      + A.fmt(r.ventas_pub, 'eur') + ' de venta atribuida.';
  }
});

tabla('a_mensual', {
  formatos: { ventas: 'eur', uds: 'num', publicidad: 'eur', acos: 'pct', tacos: 'pct' },
  orden: (a, b) => a.ym.localeCompare(b.ym),
});
tabla('a_productos', {
  formatos: { ventas: 'eur', uds: 'num', publicidad: 'eur', clics: 'num', stock: 'num', estado: 'chip' },
});

dash.draw('a_serie', (box) => {
  const d = dash.data('amazon_mensual');
  if (!A.listo(d) || !d.data.length) { box.replaceChildren(A.el('p', 'at-vacio', d.status === 'loading' ? 'Cargando…' : '—')); return; }
  const filas = d.data.slice().sort((a, b) => a.ym.localeCompare(b.ym));
  const w = Math.max(260, box.clientWidth || 0), h = 240, m = { t: 10, r: 8, b: 24, l: 46 };
  const x = d3.scaleBand().domain(filas.map((r) => r.ym)).range([m.l, w - m.r]).padding(0.34);
  const max = d3.max(filas, (r) => Math.max(r.ventas, r.publicidad)) || 1;
  const y = d3.scaleLinear().domain([0, max]).nice(4).range([h - m.b, m.t]);
  const svg = d3.create('svg').attr('width', w).attr('height', h).attr('viewBox', `0 0 ${w} ${h}`)
    .attr('role', 'img').attr('aria-label', 'Ventas de Amazon por mes frente a la inversión en publicidad');
  svg.append('g').selectAll('line').data(y.ticks(4)).join('line')
    .attr('x1', m.l).attr('x2', w - m.r).attr('y1', (v) => y(v)).attr('y2', (v) => y(v))
    .attr('stroke', 'var(--cds-chart-grid)');
  svg.append('g').selectAll('text').data(y.ticks(4)).join('text')
    .attr('x', m.l - 6).attr('y', (v) => y(v) + 3).attr('text-anchor', 'end')
    .attr('fill', 'var(--cds-text-secondary)').attr('font-size', 10.5).text((v) => A.corto(v));
  svg.append('g').selectAll('text').data(filas).join('text')
    .attr('x', (r) => x(r.ym) + x.bandwidth() / 2).attr('y', h - 8).attr('text-anchor', 'middle')
    .attr('fill', 'var(--cds-text-secondary)').attr('font-size', 10.5).text((r) => r.mes);
  svg.append('g').selectAll('rect').data(filas).join('rect')
    .attr('x', (r) => x(r.ym)).attr('width', x.bandwidth())
    .attr('y', (r) => y(r.ventas)).attr('height', (r) => Math.max(0, y(0) - y(r.ventas)))
    .attr('rx', 2).style('fill', 'var(--at-amz)');
  const linea = d3.line().x((r) => x(r.ym) + x.bandwidth() / 2).y((r) => y(r.publicidad));
  svg.append('path').attr('d', linea(filas)).attr('fill', 'none')
    .attr('stroke', 'var(--cds-chart-muted)').attr('stroke-width', 1.8).attr('stroke-dasharray', '4 3');
  svg.append('g').selectAll('circle').data(filas).join('circle')
    .attr('cx', (r) => x(r.ym) + x.bandwidth() / 2).attr('cy', (r) => y(r.publicidad)).attr('r', 3)
    .attr('fill', 'var(--color-bg)').attr('stroke', 'var(--cds-chart-muted)').attr('stroke-width', 1.4);
  const tip = tooltip(box, svg,
    (px) => filas.find((r) => px >= x(r.ym) - x.step() * 0.16 && px <= x(r.ym) + x.bandwidth() + x.step() * 0.16),
    (r) => [A.el('b', '', r.mes), A.el('span', '', 'Ventas: ' + A.fmt(r.ventas, 'eur')),
      A.el('span', '', 'Publicidad: ' + A.fmt(r.publicidad, 'eur')),
      A.el('span', '', 'ACOS ' + A.fmt(r.acos, 'pct') + ' · TACOS ' + A.fmt(r.tacos, 'pct'))]);
  box.replaceChildren(svg.node(), tip);
});

})();
