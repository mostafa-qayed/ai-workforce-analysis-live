(function () {
  'use strict';
  var D = window.__AWD__;
  var META = D.meta, CELLS = D.cells;
  var SECTORS = META.sectors, YEARS = META.years;
  var SPLIT_YEAR = 2023;              // year[Period Key] <= 20224 -> "Before"
  var C = {
    blue: '#2f80ed', navy: '#1b3f7d', gold: '#e8b04a', purple: '#6d4bb8',
    red: '#c0392b', orange: '#e07b39', orangeLight: '#f0b98a',
    ink: '#2b3d5c', grid: '#e4dccd', cream: '#f9f2e8'
  };
  var TICKTEXT = {
    'Administrative & Clerical': 'Administrative<br>& Clerical',
    'Manufacturing & Industry': 'Manufacturing<br>& Industry',
    'Retail & E-Commerce': 'Retail &<br>E-Commerce',
    'Transportation & Logistics': 'Transportation<br>& Logistics',
    'Finance & Banking': 'Finance<br>& Banking',
    'Media & Communications': 'Media &<br>Communications',
    'Technology & Software': 'Technology &<br>Software',
    'Energy & Utilities': 'Energy &<br>Utilities',
    'Education & Research': 'Education<br>& Research',
    'Healthcare & Life Sciences': 'Healthcare &<br>Life Sciences'
  };
  var FONT = '"Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif';
  var SNAP = /(^|[?&])snap=1/.test(location.search);   // render final state instantly (used for screenshots)

  // ---------------- state ----------------
  var state = { sector: null, year: null, period: null, region: '', income: '', country: '', range: [YEARS[0], YEARS[YEARS.length - 1]] };
  var LABELS = false;


  // ---------------- country-level filters (full cube) ----------------
  var AWD = window.AWD || null;                 // full cube with the country dimension, from data.js
  var CK = null;
  if (AWD && AWD.keys) { CK = {}; AWD.keys.forEach(function (k, i) { CK[k] = i; }); }
  var BASE_CELLS = CELLS;
  function geoActive() { return !!(state.region || state.income || state.country); }
  function rebuildCells() {
    if (!AWD || !CK || !geoActive()) { CELLS = BASE_CELLS; return; }
    var nk = AWD.keys.length, acc = {}, order = [], i, k, r, co, key, b;
    for (i = 0; i < AWD.cube.length; i++) {
      r = AWD.cube[i]; co = AWD.countries[r[0]];
      if (state.region && co.r !== state.region) continue;
      if (state.income && co.inc !== state.income) continue;
      if (state.country && co.n !== state.country) continue;
      key = r[1] + '|' + r[2]; b = acc[key];
      if (!b) { b = acc[key] = new Array(nk).fill(0); order.push(key); }
      for (k = 0; k < nk; k++) b[k] += r[3 + k];
    }
    var out = [];
    for (i = 0; i < order.length; i++) {
      b = acc[order[i]];
      var n = b[CK.n];
      if (!n) continue;
      var p = order[i].split('|');
      out.push({
        s: SECTORS[+p[0]], y: YEARS[+p[1]], n: n,
        disp: b[CK.disp] / n, new: b[CK.new] / n, net: b[CK.net] / n,
        adopt: b[CK.adopt] / n, risk: b[CK.risk] / n, wage: b[CK.wage] / n,
        tool: b[CK.tool] / n, lay: b[CK.lay]
      });
    }
    CELLS = out;
  }
  function filtered() {
    return !!(state.sector || state.year || state.period || state.region || state.income || state.country) ||
      !sameRange(state.range, [YEARS[0], YEARS[YEARS.length - 1]]);
  }

  // ---------------- data helpers ----------------
  function inPeriod(y, period) {
    if (period === 'B') return y < SPLIT_YEAR;
    if (period === 'A') return y >= SPLIT_YEAR;
    return true;
  }
  function match(c, f) {
    if (c.y < f.range[0] || c.y > f.range[1]) return false;
    if (f.sector && c.s !== f.sector) return false;
    if (f.year && c.y !== f.year) return false;
    if (!inPeriod(c.y, f.period)) return false;
    return true;
  }
  function cells(f) {
    f = f || state;
    return CELLS.filter(function (c) { return match(c, f); });
  }
  function wmean(list, key) {
    var n = 0, s = 0;
    for (var i = 0; i < list.length; i++) { s += list[i][key] * list[i].n; n += list[i].n; }
    return n ? s / n : null;
  }
  function wsum(list, key) {
    var s = 0;
    for (var i = 0; i < list.length; i++) s += list[i][key];
    return s;
  }
  function byYear(key, f) {
    return YEARS.map(function (y) {
      var ff = Object.assign({}, f || state, { year: y });
      var v = wmean(cells(ff), key);
      return v === null ? null : v;
    });
  }
  function bySectorPeriod(key, f) {
    f = f || state;
    return SECTORS.map(function (s) {
      var before = wmean(cells(Object.assign({}, f, { sector: s, period: 'B' })), key);
      var after = wmean(cells(Object.assign({}, f, { sector: s, period: 'A' })), key);
      return { sector: s, before: before, after: after };
    });
  }
  function kpis(f) {
    var list = cells(f || state);
    var disp = wmean(list, 'disp'), nw = wmean(list, 'new'), net = wmean(list, 'net'), ad = wmean(list, 'adopt');
    return { disp: disp, new: nw, net: net, adopt: ad, ratio: disp ? nw / disp : null, n: list.length };
  }

  // ---------------- format ----------------
  function pct(v, d) { return v === null || v === undefined ? '—' : (v * 100).toFixed(d === undefined ? 2 : d) + '%'; }
  function spct(v, d) {
    if (v === null || v === undefined) return '—';
    var x = v * 100;
    return (x > 0 ? '+' : '') + x.toFixed(d === undefined ? 2 : d) + '%';
  }
  function pp(v, d) {
    if (v === null || v === undefined) return '—';
    var x = v * 100;
    return (x > 0 ? '+' : '') + x.toFixed(d === undefined ? 2 : d);
  }
  function el(id) { return document.getElementById(id); }
  function toast(msg) {
    var t = el('toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }

  // ---------------- KPI cards ----------------
  var KPI_DEFS = [
    { key: 'disp', label: 'Workforce Displaced', tone: 'green', color: '#17805a', spark: 'line' },
    { key: 'new', label: 'New Roles Created', tone: 'blue', color: '#1b5fc4', spark: 'line' },
    { key: 'net', label: 'Net Workforce Change', tone: 'red', color: '#c0392b', spark: 'line' },
    { key: 'ratio', label: 'Replacement Ratio', tone: 'purple', color: '#5b3aa6', spark: 'bars' },
    { key: 'adopt', label: 'AI Adoption Index', tone: 'steel', color: '#1d4f96', spark: 'donut' }
  ];

  function sparkLine(svg, series, color, id) {
    var w = 120, h = 34, pad = 3;
    var vals = series.map(function (v) { return v === null ? 0 : v; });
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    var span = (max - min) || 1;
    var pts = vals.map(function (v, i) {
      var x = pad + i * (w - pad * 2) / (vals.length - 1);
      var y = h - pad - ((v - min) / span) * (h - pad * 2);
      return [x, y];
    });
    var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    var area = line + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + h + ' L' + pts[0][0].toFixed(1) + ' ' + h + ' Z';
    svg.innerHTML =
      '<defs><linearGradient id="sg-' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + color + '" stop-opacity=".34"/>' +
      '<stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + area + '" fill="url(#sg-' + id + ')"/>' +
      '<path class="spark-line" d="' + line + '" fill="none" stroke="' + color + '" stroke-width="1.9" ' +
      'stroke-linejoin="round" stroke-linecap="round"/>' +
      '<circle cx="' + pts[pts.length - 1][0].toFixed(1) + '" cy="' + pts[pts.length - 1][1].toFixed(1) + '" r="2.1" fill="' + color + '"/>';
    var p = svg.querySelector('.spark-line');
    if (SNAP) { p.style.strokeDasharray = 'none'; return; }
    var len = p.getTotalLength();
    p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
    p.style.transition = 'stroke-dashoffset 1.15s cubic-bezier(.3,.7,.3,1)';
    requestAnimationFrame(function () { requestAnimationFrame(function () { p.style.strokeDashoffset = 0; }); });
  }

  function sparkBars(svg, series, color) {
    var w = 120, h = 34, gap = 3;
    var vals = series.map(function (v) { return v === null ? 0 : v; });
    var max = Math.max.apply(null, vals) || 1;
    var bw = (w - gap * (vals.length - 1)) / vals.length;
    var out = '';
    vals.forEach(function (v, i) {
      var bh = Math.max(2, (v / max) * (h - 4));
      var x = i * (bw + gap), y = h - bh;
      out += '<rect class="spark-bar" x="' + x.toFixed(1) + '" y="' + h + '" width="' + bw.toFixed(1) + '" height="0" ' +
        'rx="1.5" fill="' + color + '" opacity="' + (0.55 + 0.45 * (i / (vals.length - 1))).toFixed(2) + '" ' +
        'data-y="' + y.toFixed(1) + '" data-h="' + bh.toFixed(1) + '"/>';
    });
    svg.setAttribute('viewBox', '0 0 120 34');
    svg.innerHTML = out;
    var bars = svg.querySelectorAll('.spark-bar');
    if (SNAP) { bars.forEach(function (b) { b.setAttribute('y', b.dataset.y); b.setAttribute('height', b.dataset.h); }); return; }
    bars.forEach(function (b, i) {
      b.style.transition = 'y .55s cubic-bezier(.2,.8,.3,1) ' + (i * 55) + 'ms, height .55s cubic-bezier(.2,.8,.3,1) ' + (i * 55) + 'ms';
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        b.setAttribute('y', b.dataset.y); b.setAttribute('height', b.dataset.h);
      }); });
    });
  }

  function sparkDonut(svg, value, color) {
    var r = 21, cx = 30, cy = 30, circ = 2 * Math.PI * r;
    svg.innerHTML =
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-opacity=".16" stroke-width="8"/>' +
      '<circle class="donut-arc" cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="8" ' +
      'stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + circ.toFixed(1) + '" ' +
      'transform="rotate(-90 ' + cx + ' ' + cy + ')"/>';
    var arc = svg.querySelector('.donut-arc');
    if (SNAP) { arc.setAttribute('stroke-dashoffset', (circ * (1 - Math.max(0, Math.min(1, value)))).toFixed(1)); return; }
    arc.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(.3,.7,.3,1)';
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      arc.setAttribute('stroke-dashoffset', (circ * (1 - Math.max(0, Math.min(1, value)))).toFixed(1));
    }); });
  }

  function countUp(node, to, fmt) {
    if (SNAP) { node.dataset.v = to; node.textContent = fmt(to); return; }
    var from = parseFloat(node.dataset.v || '0');
    var t0 = performance.now(), dur = 950;
    node.dataset.v = to;
    function step(t) {
      var k = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      node.textContent = fmt(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function seriesFor(key) {
    var f = Object.assign({}, state, { year: null });
    if (key === 'ratio') {
      var disp = byYear('disp', f), nw = byYear('new', f);
      return YEARS.map(function (_, i) { return disp[i] ? nw[i] / disp[i] : null; });
    }
    return byYear(key, f);
  }

  function backRows(key) {
    var fB = Object.assign({}, state, { period: 'B', year: null });
    var fA = Object.assign({}, state, { period: 'A', year: null });
    var b = wmean(cells(fB), key === 'ratio' ? 'new' : key);
    var a = wmean(cells(fA), key === 'ratio' ? 'new' : key);
    if (key === 'ratio') {
      var dB = wmean(cells(fB), 'disp'), dA = wmean(cells(fA), 'disp');
      b = dB ? b / dB : null; a = dA ? a / dA : null;
    }
    return { b: b, a: a };
  }

  function backNote(key) {
    var f = Object.assign({}, state, { year: null });
    if (key === 'adopt') {
      var list = cells(f);
      var best = null;
      SECTORS.forEach(function (s) {
        var v = wmean(cells(Object.assign({}, f, { sector: s })), 'adopt');
        if (v !== null && (!best || v > best.v)) best = { s: s, v: v };
      });
      var first = byYear('adopt', f)[0], last = byYear('adopt', f)[YEARS.length - 1];
      return { rows: [{ l: '2020', v: pct(first) }, { l: '2026', v: pct(last) }],
        note: 'Highest sector: <b>' + (best ? best.s : '—') + '</b> at ' + pct(best && best.v) };
    }
    if (key === 'net') {
      var vals = byYear('net', f).filter(function (v) { return v !== null; });
      var allNeg = vals.every(function (v) { return v < 0; });
      var worst = null;
      SECTORS.forEach(function (s) {
        var v = wmean(cells(Object.assign({}, f, { sector: s })), 'net');
        if (v !== null && (!worst || v < worst.v)) worst = { s: s, v: v };
      });
      var r = backRows('net');
      return { rows: [{ l: 'Before the AI wave', v: pct(r.b) }, { l: 'After the AI wave', v: pct(r.a) }],
        note: (allNeg ? 'Negative in every year of the range. ' : '') + 'Deepest: <b>' + (worst ? worst.s : '—') + '</b> (' + pct(worst && worst.v) + ')' };
    }
    if (key === 'ratio') {
      var r2 = backRows('ratio');
      var above = 0;
      SECTORS.forEach(function (s) {
        var d = wmean(cells(Object.assign({}, f, { sector: s, period: 'A' })), 'disp');
        var n2 = wmean(cells(Object.assign({}, f, { sector: s, period: 'A' })), 'new');
        if (d && n2 / d >= 0.5) above++;
      });
      return { rows: [{ l: 'Before the AI wave', v: pct(r2.b) }, { l: 'After the AI wave', v: pct(r2.a) }],
        note: '<b>' + above + ' of ' + SECTORS.length + '</b> sectors replaced half their displaced roles after the wave.' };
    }
    var rr = backRows(key);
    var top = null;
    SECTORS.forEach(function (s) {
      var v = wmean(cells(Object.assign({}, f, { sector: s })), key);
      if (v !== null && (!top || v > top.v)) top = { s: s, v: v };
    });
    return { rows: [{ l: 'Before the AI wave', v: pct(rr.b) }, { l: 'After the AI wave', v: pct(rr.a) },
      { l: 'Change', v: pp(rr.a - rr.b) + ' pp' }],
      note: 'Top sector: <b>' + (top ? top.s : '—') + '</b> at ' + pct(top && top.v) };
  }

  function renderKPIs(first) {
    var k = kpis();
    document.querySelectorAll('.kpi').forEach(function (card) {
      var key = card.dataset.kpi;
      var def = KPI_DEFS.filter(function (d) { return d.key === key; })[0];
      var vnode = card.querySelector('[data-role="value"]');
      var target = k[key];
      if (first) countUp(vnode, target, function (v) { return pct(v); });
      else { vnode.dataset.v = target; vnode.textContent = pct(target); }

      var series = seriesFor(key);
      var svg = card.querySelector('[data-role="spark"]');
      if (def.spark === 'donut') sparkDonut(svg, target || 0, def.color);
      else if (def.spark === 'bars') sparkBars(svg, series, def.color);
      else sparkLine(svg, series, def.color, key);

      var bk = backNote(key);
      var rows = bk.rows.map(function (r) {
        return '<div class="back-row"><span>' + r.l + '</span><b>' + r.v + '</b></div>';
      }).join('');
      card.querySelector('[data-role="back"]').innerHTML = rows;
      card.querySelector('[data-role="note"]').innerHTML = bk.note;
    });
  }

  // ---------------- table ----------------
  function renderTable() {
    var body = document.querySelector('#tbl tbody');
    var rows = SECTORS.map(function (s) {
      var f = Object.assign({}, state, { sector: s, year: null });
      var avg = wmean(cells(f), 'disp');
      var b = state.period === 'A' ? null : wmean(cells(Object.assign({}, f, { period: 'B' })), 'disp');
      var a = state.period === 'B' ? null : wmean(cells(Object.assign({}, f, { period: 'A' })), 'disp');
      return { s: s, avg: avg, b: b, a: a, d: (a === null || b === null) ? null : a - b };
    }).sort(function (x, y) { return (y.avg || 0) - (x.avg || 0); });

    body.innerHTML = rows.map(function (r) {
      var cls = 'row-' + SECTORS.indexOf(r.s);
      if (state.sector === r.s) cls += ' is-selected';
      else if (state.sector) cls += ' is-dim';
      return '<tr class="' + cls + '" data-sector="' + r.s.replace(/"/g, '&quot;') + '">' +
        '<td>' + pct(r.avg) + '</td>' +
        '<td' + (r.b === null ? ' class="muted"' : '') + '>' + pct(r.b) + '</td>' +
        '<td' + (r.a === null ? ' class="muted"' : '') + '>' + pct(r.a) + '</td>' +
        '<td class="delta">' + (r.d === null ? '—' : pp(r.d)) + '</td>' +
        '<td>' + r.s + '</td></tr>';
    }).join('');
  }

  // ---------------- charts ----------------
  var CONFIG = { displayModeBar: false, responsive: true, staticPlot: false, doubleClick: false };
  var drawn = {};

  function baseLayout(extra) {
    return Object.assign({
      paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)',
      font: { family: FONT, size: 10.5, color: C.ink },
      margin: { l: 44, r: 14, t: 16, b: 30 },
      hovermode: 'closest', dragmode: false, showlegend: false, clickmode: 'event',
      hoverlabel: { bgcolor: '#0a2340', bordercolor: 'rgba(232,176,74,.55)', font: { color: '#eaf2ff', size: 11.5, family: FONT } },
      xaxis: { showgrid: false, zeroline: false, ticks: '', showline: false, fixedrange: true, tickfont: { size: 10.5, color: '#2b3d5c' } },
      yaxis: { gridcolor: C.grid, zeroline: false, ticks: '', showline: false, fixedrange: true, tickfont: { size: 10.5, color: '#2b3d5c' }, ticksuffix: '%' }
    }, extra || {});
  }
  function maxOf(arr, fallback) {
    var v = Math.max.apply(null, arr);
    return isFinite(v) ? v : fallback;
  }
  function minOf(arr, fallback) {
    var v = Math.min.apply(null, arr);
    return isFinite(v) ? v : fallback;
  }
  function pctTicks(vals) {
    return { tickmode: 'array', tickvals: vals, ticktext: vals.map(function (v) { return (v % 1 === 0 ? v : v) + '%'; }) };
  }
  function yearBand() {
    if (!state.year) return [];
    return [{ type: 'rect', xref: 'x', yref: 'paper', x0: state.year - 0.42, x1: state.year + 0.42, y0: 0, y1: 1,
      fillcolor: 'rgba(232,176,74,.16)', line: { width: 0 }, layer: 'below' }];
  }

  function lineFigure() {
    var disp = byYear('disp'), nw = byYear('new');
    var sel = state.year;
    var t1 = {
      type: 'scatter', mode: 'lines+markers', x: YEARS, y: disp.map(function (v) { return v * 100; }),
      name: 'AVG displaced', line: { color: C.blue, width: 2.6, shape: 'linear' },
      marker: { size: YEARS.map(function (y) { return sel === y ? 9 : 6; }), color: YEARS.map(function (y) { return sel && sel !== y ? 'rgba(47,128,237,.30)' : C.blue; }), line: { width: 0 } },
      hovertemplate: '<b>%{x}</b><br>AVG displaced <b>%{y:.2f}%</b><extra></extra>'
    };
    var t2 = {
      type: 'scatter', mode: 'lines+markers', x: YEARS, y: nw.map(function (v) { return v * 100; }),
      name: 'AVG new roles', line: { color: C.navy, width: 2.6, shape: 'linear' },
      marker: { size: YEARS.map(function (y) { return sel === y ? 8 : 5.5; }), color: YEARS.map(function (y) { return sel && sel !== y ? 'rgba(27,63,125,.26)' : C.navy; }), line: { width: 0 } },
      hovertemplate: '<b>%{x}</b><br>AVG new roles <b>%{y:.2f}%</b><extra></extra>'
    };
    var layout = baseLayout({
      margin: { l: 42, r: 18, t: 14, b: 28 },
      xaxis: { showgrid: false, zeroline: false, ticks: '', showline: false, fixedrange: true, range: [2019.62, 2026.38], tickfont: { size: 10.5, color: '#2b3d5c' } },
      yaxis: Object.assign({ gridcolor: C.grid, zeroline: false, ticks: '', showline: false, fixedrange: true,
        range: [0, Math.ceil(maxOf(disp.concat(nw).map(function (v) { return v * 100; }), 10) * 1.12)],
        tickfont: { size: 10.5, color: '#2b3d5c' } }, pctTicks([0, 5, 10])),
      shapes: yearBand()
    });
    return { traces: [t1, t2], layout: layout };
  }

  function barsFigure() {
    var rows = bySectorPeriod('disp');
    var xs = rows.map(function (r) { return r.sector; });
    var dim = function (s) { return state.sector && state.sector !== s ? .26 : 1; };
    var tB = {
      type: 'bar', x: xs, y: rows.map(function (r) { return r.before === null ? null : r.before * 100; }),
      name: 'Before', width: .34, offset: -.18,
      marker: { color: rows.map(function (r) { return 'rgba(232,176,74,' + dim(r.sector) + ')'; }) },
      hovertemplate: '<b>%{x}</b><br>Before the AI wave <b>%{y:.2f}%</b><extra></extra>'
    };
    var tA = {
      type: 'bar', x: xs, y: rows.map(function (r) { return r.after === null ? null : r.after * 100; }),
      name: 'After', width: .34, offset: .18,
      marker: { color: rows.map(function (r) { return 'rgba(109,75,184,' + dim(r.sector) + ')'; }) },
      hovertemplate: '<b>%{x}</b><br>After the AI wave <b>%{y:.2f}%</b><extra></extra>'
    };
    var layout = baseLayout({
      margin: { l: 42, r: 12, t: 14, b: 54 },
      bargap: .35, bargroupgap: .06,
      xaxis: { showgrid: false, zeroline: false, ticks: '', showline: false, fixedrange: true,
        tickfont: { size: 7.8, color: '#2b3d5c' }, tickangle: 0, tickmode: 'array', tickvals: xs,
        ticktext: xs.map(function (s) { return TICKTEXT[s] || s; }), automargin: false },
      yaxis: Object.assign({ gridcolor: C.grid, zeroline: false, ticks: '', showline: false, fixedrange: true,
        range: [0, Math.ceil(maxOf(rows.map(function (r) { return Math.max(r.before || 0, r.after || 0); }), 0.1) * 100 * 1.1) + 0.6],
        tickfont: { size: 10.5, color: '#2b3d5c' } }, pctTicks([0, 5, 10]))
    });
    return { traces: [tB, tA], layout: layout };
  }

  function areaBottom() {
    var vals = byYear('net').filter(function (v) { return v !== null; }).map(function (v) { return v * 100; });
    var mn = minOf(vals, -1);
    return Math.min(-1, Math.floor(mn - 0.5));
  }
  function areaTicks() {
    var b = areaBottom(), out = [];
    for (var v = 0; v >= b; v--) out.push(v);
    return out;
  }

  function areaFigure() {
    var net = byYear('net');
    var sel = state.year;
    var t = {
      type: 'scatter', mode: 'lines+markers+text', x: YEARS, y: net.map(function (v) { return v * 100; }),
      text: net.map(function (v) { return pct(v); }),
      textposition: 'top center', cliponaxis: false,
      textfont: { size: 9.6, color: '#8f3125', family: FONT },
      line: { color: C.red, width: 2.4, shape: 'linear' }, fill: 'tozeroy', fillcolor: 'rgba(192,57,43,.13)',
      marker: { size: YEARS.map(function (y) { return sel === y ? 9 : 6; }), color: YEARS.map(function (y) { return sel && sel !== y ? 'rgba(192,57,43,.35)' : '#8f3125'; }), line: { width: 0 } },
      hovertemplate: '<b>%{x}</b><br>Net workforce change <b>%{y:.2f}%</b><extra></extra>'
    };
    var layout = baseLayout({
      margin: { l: 44, r: 22, t: 22, b: 26 },
      xaxis: { showgrid: false, zeroline: false, ticks: '', showline: false, fixedrange: true, range: [2019.62, 2026.38], tickfont: { size: 10.5, color: '#2b3d5c' } },
      yaxis: Object.assign({ gridcolor: '#eed3cd', zeroline: false, ticks: '', showline: false, fixedrange: true,
        range: [areaBottom(), 0.45], tickfont: { size: 10.5, color: '#2b3d5c' } },
        pctTicks(areaTicks())),
      shapes: yearBand()
    });
    return { traces: [t], layout: layout };
  }

  function comboFigure() {
    var disp = byYear('disp'), ad = byYear('adopt');
    var sel = state.year;
    var bars = {
      type: 'bar', x: YEARS, y: disp.map(function (v) { return v * 100; }), yaxis: 'y2', width: .55,
      name: 'AVG displaced', marker: { color: 'rgba(240,185,138,.95)', line: { width: 0 } },
      hovertemplate: '<b>%{x}</b><br>AVG displaced <b>%{y:.2f}%</b><extra></extra>'
    };
    var line = {
      type: 'scatter', mode: 'lines+markers', x: YEARS, y: ad.map(function (v) { return v * 100; }),
      name: 'AI Adoption Index', line: { color: C.orange, width: 2.3, shape: 'linear' },
      marker: { size: YEARS.map(function (y) { return sel === y ? 8.5 : 5.5; }), color: YEARS.map(function (y) { return sel && sel !== y ? 'rgba(224,123,57,.35)' : C.orange; }), line: { width: 0 } },
      hovertemplate: '<b>%{x}</b><br>AI Adoption Index <b>%{y:.2f}%</b><extra></extra>'
    };
    var layout = baseLayout({
      margin: { l: 40, r: 46, t: 18, b: 26 },
      xaxis: { showgrid: false, zeroline: false, ticks: '', showline: false, fixedrange: true, range: [2019.55, 2026.45], tickfont: { size: 10.5, color: '#2b3d5c' } },
      yaxis: Object.assign({ gridcolor: '#e9e0cf', zeroline: false, ticks: '', showline: false, fixedrange: true,
        range: [0, Math.ceil(maxOf(ad.map(function (v) { return v * 100; }), 90) * 1.14 / 10) * 10],
        tickfont: { size: 10.5, color: '#2b3d5c' } }, pctTicks([0, 50, 100])),
      yaxis2: Object.assign({ overlaying: 'y', side: 'right', showgrid: false, zeroline: false, ticks: '', showline: false, fixedrange: true,
        range: [Math.max(0, Math.floor(minOf(disp.map(function (v) { return v * 100; }), 2.5) * 10) / 10 - 0.6),
          Math.ceil(maxOf(disp.map(function (v) { return v * 100; }), 10) * 1.08)],
        tickfont: { size: 10.5, color: '#2b3d5c' } }, pctTicks([5, 7.5, 10])),
      shapes: yearBand(),
      annotations: YEARS.filter(function (y, i) { return ad[i] !== null; }).map(function (y) {
        var i = YEARS.indexOf(y);
        return { x: y, y: ad[i] * 100, xref: 'x', yref: 'y', text: pct(ad[i]), showarrow: false,
          yshift: 13, font: { size: 9.3, color: '#8a4a12', family: FONT } };
      })
    });
    return { traces: [bars, line], layout: layout };
  }

  function zeroed(traces) {
    return traces.map(function (t) {
      var c = Object.assign({}, t);
      c.y = t.y.map(function () { return t.type === 'bar' ? 0 : null; });
      if (c.text) c.text = c.text.map(function () { return ''; });
      c.hoverinfo = 'skip';
      return c;
    });
  }


  // ---------------- value labels (filtered views only) ----------------
  function siFmt(v) {
    var a = Math.abs(v);
    if (a >= 1e9) return (v / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'B';
    if (a >= 1e6) return (v / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
    if (a >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    return String(Math.round(v));
  }
  function fmtAxis(v, tf) {
    if (v === null || v === undefined || !isFinite(v)) return '';
    var m;
    if (tf && tf.indexOf('%') >= 0) { m = tf.match(/\.(\d)%/); return (v * 100).toFixed(Math.max(1, m ? +m[1] : 0)) + '%'; }
    if (tf && /~?s/.test(tf)) return siFmt(v);
    if (tf && (m = tf.match(/\.(\d)f/))) return v.toFixed(+m[1]);
    if (tf && tf.indexOf(',') >= 0) return Math.round(v).toLocaleString('en-US');
    if (tf) return String(v);
    return String(Math.round(v * 100) / 100);
  }
  function autoLabelTraces(traces, layout) {
    if (layout && layout.annotations && layout.annotations.length) return;   // builder already prints its own numbers
    var stack = layout && (layout.barmode === 'stack' || layout.barmode === 'relative');
    (traces || []).forEach(function (t) {
      if (!t || t.hoverinfo === 'skip') return;
      if (t.text && (Array.isArray(t.text) ? t.text.length : String(t.text).length)) return;
      var type = t.type || (t.mode ? 'scatter' : 'bar');
      if (type === 'bar') {
        var horiz = t.orientation === 'h';
        var vals = horiz ? t.x : t.y;
        if (!vals || !vals.length) return;
        var tf = horiz ? (layout.xaxis && layout.xaxis.tickformat) : (layout.yaxis && layout.yaxis.tickformat);
        t.text = vals.map(function (v) { return fmtAxis(v, tf); });
        t.textposition = stack ? 'inside' : 'outside';
        t.insidetextanchor = 'middle';
        t.textfont = { size: stack ? 8.6 : 9.4, color: stack ? '#ffffff' : '#1b3f7d', family: FONT };
        t.clipon = false;
      } else if (type === 'scatter') {
        var ys = t.y;
        if (!ys || !ys.length) return;
        var tfy = layout.yaxis && layout.yaxis.tickformat;
        var mode = t.mode || '';
        if (mode.indexOf('lines') >= 0) {
          var a = -1, b = -1;
          for (var i = 0; i < ys.length; i++) {
            var v = ys[i];
            if (v !== null && v !== undefined && isFinite(v)) { if (a < 0) a = i; b = i; }
          }
          t.text = ys.map(function (val, j) { return (j === a || j === b) ? fmtAxis(val, tfy) : ''; });
          if (mode.indexOf('text') < 0) t.mode = mode + '+text';
          t.textposition = 'top center';
        } else {
          if (ys.length > 12) return;
          t.text = ys.map(function (val) { return fmtAxis(val, tfy); });
          if (mode.indexOf('text') < 0) t.mode = (mode || 'markers') + '+text';
          t.textposition = 'top center';
        }
        t.textfont = { size: 9.2, color: '#1b3f7d', family: FONT };
        t.clipon = false;
      }
    });
  }

  function drawChart(id, fig, onClick) {
    var gd = el(id);
    LABELS = filtered();
    if (LABELS) autoLabelTraces(fig.traces, fig.layout);
    if (SNAP) {
      if (!drawn[id]) { Plotly.newPlot(gd, fig.traces, fig.layout, CONFIG).then(function () { gd.on('plotly_click', onClick); }); drawn[id] = true; }
      else Plotly.react(gd, fig.traces, fig.layout, CONFIG);
      return;
    }
    if (!drawn[id]) {
      Plotly.newPlot(gd, zeroed(fig.traces), fig.layout, CONFIG).then(function () {
        gd.on('plotly_click', onClick);
        setTimeout(function () {
          Plotly.react(gd, fig.traces, Object.assign({}, fig.layout, { transition: { duration: 850, easing: 'cubic-in-out' } }), CONFIG);
        }, 90);
      });
      drawn[id] = true;
    } else {
      Plotly.react(gd, fig.traces, fig.layout, CONFIG);
    }
  }

  // ---------------- filters & interactions ----------------
  function sameRange(a, b) { return a[0] === b[0] && a[1] === b[1]; }

  function toggleYear(y) {
    state.year = state.year === y ? null : y;
    renderAll();
  }
  function toggleSector(s) {
    if (state.sector === s) { state.sector = null; state.period = null; }
    else { state.sector = s; state.period = null; }
    renderAll();
  }
  function toggleSectorPeriod(s, p) {
    if (state.sector === s && state.period === p) { state.sector = null; state.period = null; }
    else { state.sector = s; state.period = p; }
    renderAll();
  }

  function updateChip() {
    var parts = [];
    if (state.sector) parts.push(state.sector);
    if (state.period) parts.push(state.period === 'B' ? 'before the AI wave' : 'after the AI wave');
    if (state.year) parts.push(String(state.year));
    if (state.region) parts.push(state.region);
    if (state.income) parts.push(state.income);
    if (state.country) parts.push(state.country);
    if (!sameRange(state.range, [YEARS[0], YEARS[YEARS.length - 1]])) {
      parts.push(state.range[0] === state.range[1] ? String(state.range[0]) : state.range[0] + ' – ' + state.range[1]);
    }
    var chip = el('filterChip');
    if (parts.length) {
      el('filterText').textContent = 'Clear filters';
      chip.title = 'Filtered: ' + parts.join(' · ');
      chip.setAttribute('aria-label', chip.title + ' \u2014 clear all filters');
      chip.classList.add('on');
    } else { chip.classList.remove('on'); chip.removeAttribute('title'); chip.setAttribute('aria-label', 'Clear all filters'); }
  }

  function insights() {
    var k = kpis(state);
    var net = byYear('net').filter(function (v) { return v !== null; });
    var fB = wmean(cells(Object.assign({}, state, { period: 'B', year: null })), 'net');
    var fA = wmean(cells(Object.assign({}, state, { period: 'A', year: null })), 'net');
    var where = state.country || state.region || state.income || 'the world';
    var trend = (net.length > 1)
      ? ' The net change has gone from ' + spct(net[0]) + ' in ' + YEARS[0] + ' to ' + spct(net[net.length - 1]) + ' in ' + YEARS[YEARS.length - 1] + '.'
      : '';
    return [
      'Across ' + where + ', AI displaces ' + pct(k.disp) + ' of the workforce against ' + pct(k.new) +
      ' of new roles created, a net change of ' + spct(k.net) + '.',
      'That net change averaged ' + spct(fB) + ' a year before the AI wave and ' + spct(fA) + ' after it.' + trend +
      ' AI adoption is at ' + pct(k.adopt) + ' in this view.'
    ];
  }

  function renderAll() {
    renderKPIs(false);
    renderTable();
    drawChart('chart-line', lineFigure(), function (ev) { toggleYear(Number(ev.points[0].x)); });
    drawChart('chart-bars', barsFigure(), function (ev) {
      var p = ev.points[0];
      toggleSectorPeriod(p.x, p.curveNumber === 0 ? 'B' : 'A');
    });
    drawChart('chart-area', areaFigure(), function (ev) { toggleYear(Number(ev.points[0].x)); });
    drawChart('chart-combo', comboFigure(), function (ev) { toggleYear(Number(ev.points[0].x)); });
    updateChip();
    syncFilterRow();
    if (window.SHELL && window.SHELL.setInsights) window.SHELL.setInsights(insights());
  }

  // ---------------- filter row ----------------
  var FILTERS = [
    { key: 'year', label: 'Year', icon: 'cal' },
    { key: 'region', label: 'Region', icon: 'globe' },
    { key: 'income', label: 'Income Group', icon: 'people' },
    { key: 'country', label: 'Country', icon: 'pin' },
    { key: 'industry', label: 'Sector', icon: 'grid' }
  ];
  function onFilterChange() {
    state.sector = state.industry || null;
    rebuildCells();
    renderAll();
  }
  function buildFilterRow() {
    if (window.ENG && el('filterbar')) window.ENG.buildFilters('filterbar', state, onFilterChange, FILTERS);
  }
  function syncFilterRow() {
    if (window.ENG && el('filterbar')) window.ENG.syncFilters('filterbar', state, FILTERS);
  }

  // ---------------- boot ----------------
  function init() {
    var meta = document.querySelectorAll('[data-meta]');
    meta.forEach(function (n) {
      if (n.dataset.meta === 'countries') n.textContent = META.countries;
      if (n.dataset.meta === 'sectors') n.textContent = META.sectors.length;
    });

    rebuildCells();
    buildFilterRow();
    renderKPIs(true);
    renderTable();
    drawChart('chart-line', lineFigure(), function (ev) { toggleYear(Number(ev.points[0].x)); });
    drawChart('chart-bars', barsFigure(), function (ev) {
      var p = ev.points[0];
      toggleSectorPeriod(p.x, p.curveNumber === 0 ? 'B' : 'A');
    });
    drawChart('chart-area', areaFigure(), function (ev) { toggleYear(Number(ev.points[0].x)); });
    drawChart('chart-combo', comboFigure(), function (ev) { toggleYear(Number(ev.points[0].x)); });

    if (window.SHELL && window.SHELL.setInsights) window.SHELL.setInsights(insights());

    document.querySelector('#tbl tbody').addEventListener('click', function (ev) {
      var tr = ev.target.closest('tr');
      if (tr && tr.dataset.sector) toggleSector(tr.dataset.sector);
    });
    var clearAll = function () {
      state.sector = null; state.year = null; state.period = null;
      state.region = ''; state.income = ''; state.country = ''; state.industry = '';
      state.range = [YEARS[0], YEARS[YEARS.length - 1]];
      rebuildCells();
      renderAll();
    };
    var clearBtn = el('filterClear');
    clearBtn.innerHTML = '\u00d7';
    clearBtn.setAttribute('aria-label', 'Clear all filters');
    clearBtn.addEventListener('click', function (ev) { ev.stopPropagation(); clearAll(); });
    var chipEl = el('filterChip');
    chipEl.setAttribute('role', 'button');
    chipEl.setAttribute('tabindex', '0');
    chipEl.addEventListener('click', function (ev) { if (ev.target !== clearBtn) clearAll(); });
    chipEl.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); clearAll(); } });
    el('tableMore').addEventListener('click', function () { window.location.href = 'industry-risk.html'; });

    // KPI flip: mouse hover flips, touch tap flips, keyboard toggles
    document.querySelectorAll('.kpi').forEach(function (card) {
      var canHover = !!(window.matchMedia && window.matchMedia('(hover: hover)').matches);
      card.addEventListener('pointerenter', function (ev) {
        if (canHover && ev.pointerType === 'mouse') card.classList.add('hovering');
      });
      card.addEventListener('pointerleave', function () {
        card.classList.remove('hovering');
      });
      card.addEventListener('click', function (ev) {
        var touch = !canHover || (ev.pointerType && ev.pointerType !== 'mouse') || !!(ev.sourceCapabilities && ev.sourceCapabilities.firesTouchEvents);
        if (touch) { card.classList.remove('hovering'); card.classList.toggle('flipped'); }
      });
      card.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); card.classList.toggle('flipped'); }
      });
    });

    // keep charts sized to their panels
    var plots = ['chart-line', 'chart-bars', 'chart-area', 'chart-combo'].map(el);
    var pending = false;
    var ro = new ResizeObserver(function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () {
        pending = false;
        plots.forEach(function (gd) { if (gd._fullLayout) Plotly.Plots.resize(gd); });
      });
    });
    plots.forEach(function (p) { ro.observe(p); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
