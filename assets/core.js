/* AI Workforce Displacement — shared engine: data access, filters, chart builders */
(function () {
  'use strict';
  const A = window.AWD;
  const K = {};
  A.keys.forEach((k, i) => { K[k] = i; });
  const NKEY = A.keys.length, NS = A.sectors.length, NC = A.countries.length, NY = A.meta.years.length, NQ = A.meta.quarters.length;
  const CUBE = A.cube, QC = A.qcube;
  const QK = { n: 0, lay: 1, adopt: 2, disp: 3, new: 4 };
  const SECTORS = A.sectors, COUNTRIES = A.countries, YEARS = A.meta.years, QUARTERS = A.meta.quarters, GDP = A.gdp;
  const REGIONS = Array.from(new Set(COUNTRIES.map(c => c.r))).sort();
  const INCOMES = ['High Income', 'Upper Middle Income', 'Lower Middle Income', 'Low Income'].filter(x => COUNTRIES.some(c => c.inc === x));
  const FONT = '"Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif';
  const C = {
    blue: '#2f80ed', navy: '#1b3f7d', gold: '#e8b04a', gold2: '#f7d08a', purple: '#6d4bb8',
    red: '#c0392b', amber: '#e07b39', peach: '#f0b98a', teal: '#17805a', mint: '#43b78a',
    pink: '#c96fa8', slate: '#5b7ba6', ink: '#0d2242'
  };
  const SEC_COLORS = ['#1b3f7d', '#2f80ed', '#4aa3df', '#6d4bb8', '#9a7be0', '#17805a', '#43b78a', '#e8b04a', '#e07b39', '#c0392b'];
  const REG_COLORS = ['#1b3f7d', '#2f80ed', '#4aa3df', '#6d4bb8', '#9a7be0', '#17805a', '#43b78a', '#e8b04a', '#e07b39', '#c0392b', '#c96fa8', '#5b7ba6'];

  /* ---------------- state ---------------- */
  const S = {};
  function ST(id) {
    if (!S[id]) S[id] = { year: null, region: '', income: '', industry: '', country: '', focus: null };
    return S[id];
  }
  function anyFilter(st) { return st.year !== null || st.region || st.income || st.industry || st.country || st.focus; }

  function pass(st, skip) {
    const year = st.year, period = st.period, region = st.region, income = st.income, industry = st.industry, country = st.country, f = st.focus;
    const fd = f && f.dim !== skip ? f.dim : null;
    return function (ci, si, yi) {
      if (year !== null && YEARS[yi] !== year) return false;
      if (period && (period === 'B' ? YEARS[yi] > 2023 : YEARS[yi] < 2024)) return false;
      const c = COUNTRIES[ci];
      if (region && c.r !== region) return false;
      if (income && c.inc !== income) return false;
      if (industry && SECTORS[si] !== industry) return false;
      if (country && c.n !== country) return false;
      if (fd) {
        if (fd === 'sector' && SECTORS[si] !== f.val) return false;
        if (fd === 'country' && c.n !== f.val) return false;
        if (fd === 'income' && c.inc !== f.val) return false;
        if (fd === 'region' && c.r !== f.val) return false;
        if (fd === 'year' && YEARS[yi] !== f.val) return false;
      }
      return true;
    };
  }
  function agg(st, skip) {
    const t = new Array(NKEY).fill(0), p = pass(st, skip);
    for (let i = 0; i < CUBE.length; i++) {
      const r = CUBE[i];
      if (!p(r[0], r[1], r[2])) continue;
      for (let k = 0; k < NKEY; k++) t[k] += r[3 + k];
    }
    return t;
  }
  const avg = (t, k) => (t[K.n] ? t[K[k]] / t[K.n] : 0);
  function group(dim, st) {
    const m = new Map(), p = pass(st, dim);
    const keyOf = dim === 'sector' ? (ci, si) => si
      : dim === 'year' ? (ci, si, yi) => yi
        : dim === 'country' ? (ci) => ci
          : dim === 'region' ? (ci) => COUNTRIES[ci].r
            : (ci) => COUNTRIES[ci].inc;
    for (let i = 0; i < CUBE.length; i++) {
      const r = CUBE[i];
      if (!p(r[0], r[1], r[2])) continue;
      const key = keyOf(r[0], r[1], r[2]);
      let b = m.get(key);
      if (!b) { b = new Array(NKEY).fill(0); m.set(key, b); }
      for (let k = 0; k < NKEY; k++) b[k] += r[3 + k];
    }
    return m;
  }
  function tier(st) {
    const t = agg(st, 'tier');
    return [
      { tier: 'Low', n: t[K.nLow], disp: t[K.dispLow] },
      { tier: 'Medium', n: t[K.nMid], disp: t[K.dispMid] },
      { tier: 'High', n: t[K.nHigh], disp: t[K.dispHigh] }
    ].map(o => ({ tier: o.tier, n: o.n, disp: o.n ? o.disp / o.n : null }));
  }
  // quarter series: array of {n,lay,adopt,disp,new} per quarter index
  function quarters(st) {
    const out = [];
    for (let i = 0; i < NQ; i++) out.push({ n: 0, lay: 0, adopt: 0, disp: 0, new: 0 });
    const year = st.year, period = st.period, region = st.region, income = st.income, industry = st.industry, country = st.country, f = st.focus;
    const fd = f ? f.dim : null;
    for (let i = 0; i < QC.length; i++) {
      const r = QC[i], ci = r[0], si = r[1], qi = r[2], c = COUNTRIES[ci];
      if (year !== null && YEARS[Math.floor(qi / 4)] !== year) continue;
      if (period && (period === 'B' ? YEARS[Math.floor(qi / 4)] > 2023 : YEARS[Math.floor(qi / 4)] < 2024)) continue;
      if (region && c.r !== region) continue;
      if (income && c.inc !== income) continue;
      if (industry && SECTORS[si] !== industry) continue;
      if (country && c.n !== country) continue;
      if (fd === 'sector' && SECTORS[si] !== f.val) continue;
      if (fd === 'country' && c.n !== f.val) continue;
      if (fd === 'income' && c.inc !== f.val) continue;
      if (fd === 'region' && c.r !== f.val) continue;
      const o = out[qi];
      o.n += r[3]; o.lay += r[4]; o.adopt += r[5]; o.disp += r[6]; o.new += r[7];
    }
    return out;
  }

  /* ---------------- formatting ---------------- */
  const pct = (v, d) => (v === null || v === undefined || !isFinite(v)) ? '—' : (v * 100).toFixed(d === undefined ? 2 : d) + '%';
  const spct = (v, d) => (v === null || v === undefined || !isFinite(v)) ? '—' : (v >= 0 ? '+' : '') + (v * 100).toFixed(d === undefined ? 2 : d) + '%';
  const pp = (v, d) => (v === null || v === undefined || !isFinite(v)) ? '—' : (v >= 0 ? '+' : '') + v.toFixed(d === undefined ? 2 : d) + ' pp';
  const idx = (v, d) => (v === null || v === undefined || !isFinite(v)) ? '—' : v.toFixed(d === undefined ? 2 : d);
  const int = v => (v === null || v === undefined || !isFinite(v)) ? '—' : Math.round(v).toLocaleString('en-US');
  const num = (v, d) => (v === null || v === undefined || !isFinite(v)) ? '—' : v.toLocaleString('en-US', { minimumFractionDigits: d === undefined ? 0 : d, maximumFractionDigits: d === undefined ? 0 : d });

  /* ---------------- plotly helpers ---------------- */
  const PLOTCFG = { displayModeBar: false, responsive: true, displaylogo: false, scrollZoom: false, doubleClick: false, topojsonURL: 'assets/' };
  function ax(o) {
    return Object.assign({
      gridcolor: 'rgba(27,63,125,.13)', zeroline: false, automargin: true,
      tickfont: { size: 9.5, color: '#5a6e8a' }, linecolor: 'rgba(27,63,125,.22)',
      showline: false, ticks: '', showspikes: false
    }, o || {});
  }
  function lay(o) {
    return Object.assign({
      margin: { l: 44, r: 12, t: 10, b: 30 },
      paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)',
      font: { family: FONT, size: 9.5, color: '#4a5d78' },
      showlegend: false, hovermode: 'closest',
      hoverlabel: { bgcolor: '#0b2649', bordercolor: 'rgba(232,176,74,.65)', font: { color: '#f2f7ff', size: 11, family: FONT } },
      xaxis: ax(), yaxis: ax(),
      bargap: 0.36, transition: { duration: 620, easing: 'cubic-in-out' }
    }, o || {});
  }
  const HL = (title, body) => '<b>' + title + '</b><br>' + body;

  /* ---- individual chart builders: each returns {data, layout} ---- */
  function figBarH(cats, vals, o) {
    o = o || {};
    const colors = o.colors || cats.map((c, i) => (o.selected && o.selected === c) ? C.gold : (SEC_COLORS[i % SEC_COLORS.length]));
    const nums = vals.filter(v => v !== null && isFinite(v));
    const vmax = nums.length ? Math.max.apply(null, nums) : 1;
    const vmin = nums.length ? Math.min.apply(null, nums) : 0;
    const pad = [vmin < 0 ? vmin * 1.18 : 0, vmax > 0 ? vmax * 1.16 : vmax * 1.18];
    return {
      data: [{
        type: 'bar', orientation: 'h', y: cats, x: vals,
        marker: { color: colors, line: { width: 0 } },
        text: vals.map(v => o.fmt ? o.fmt(v) : pct(v)), textposition: 'outside',
        textfont: { size: 9, color: '#41546f' }, cliponaxis: false,
        hovertemplate: '%{y}<br><b>' + (o.metric || 'value') + ' ' + (o.fmt ? '%{text}' : '%{x:.2%}') + '</b><extra></extra>'
      }],
      layout: lay(Object.assign({
        margin: { l: 4, r: 46, t: 6, b: 26 },
        xaxis: ax({ showgrid: true, tickformat: o.tickformat || '.0%', range: o.range || pad }),
        yaxis: ax({ showgrid: false, tickfont: { size: 9, color: '#33465f' }, autorange: 'reversed', automargin: true }),
        bargap: o.bargap || 0.3
      }, o.layout || {}))
    };
  }
  function figCol(cats, vals, o) {
    o = o || {};
    const colors = o.colors || cats.map((c, i) => (o.selected && o.selected === c) ? C.gold : (SEC_COLORS[i % SEC_COLORS.length]));
    return {
      data: [{
        type: 'bar', x: cats, y: vals,
        marker: { color: colors },
        text: vals.map(v => o.fmt ? o.fmt(v) : pct(v)), textposition: 'outside',
        textfont: { size: 9, color: '#41546f' }, cliponaxis: false,
        hovertemplate: '%{x}<br><b>' + (o.metric || 'value') + ' %{y:.2%}</b><extra></extra>'
      }],
      layout: lay(Object.assign({
        margin: { l: 40, r: 10, t: 18, b: 46 },
        xaxis: ax({ showgrid: false, tickfont: { size: 8.8, color: '#33465f' }, tickangle: o.tickangle || 0 }),
        yaxis: ax({ tickformat: o.tickformat || '.0%' }),
        bargap: o.bargap || 0.42
      }, o.layout || {}))
    };
  }
  function figGrouped(cats, series, o) {
    o = o || {};
    return {
      data: series.map(s => ({
        type: 'bar', name: s.name, x: cats, y: s.vals,
        marker: { color: s.color },
        hovertemplate: '<b>' + s.name + '</b><br>%{x}: %{y:' + (o.hoverFmt || '.2%') + '}<extra></extra>'
      })),
      layout: lay(Object.assign({
        margin: { l: 44, r: 12, t: 10, b: o.b || 52 }, barmode: 'group', bargap: 0.24, bargroupgap: 0.06,
        xaxis: ax({ showgrid: false, tickfont: { size: 8.6, color: '#33465f' }, tickangle: o.tickangle === undefined ? -18 : o.tickangle }),
        yaxis: ax({ tickformat: o.tickformat || '.0%' })
      }, o.layout || {}))
    };
  }
  function figLine(x, series, o) {
    o = o || {};
    return {
      data: series.map(s => ({
        type: 'scatter', mode: 'lines+markers', name: s.name, x: x, y: s.vals,
        line: { color: s.color, width: s.width || 2.6, shape: o.shape || 'linear' },
        marker: { size: s.size || 4.4, color: s.color, line: { width: 0 } },
        fill: s.fill || 'none', fillcolor: s.fillcolor,
        hovertemplate: '<b>' + s.name + '</b><br>' + (o.xLabel || '') + '%{x}: ' + (s.hoverFmt || o.hoverFmt || '%{y:.2%}') + '<extra></extra>'
      })),
      layout: lay(Object.assign({
        margin: { l: 44, r: o.right || 14, t: 10, b: 30 },
        xaxis: ax({ showgrid: false, tickfont: { size: 9.4, color: '#33465f' }, ...(o.xaxis || {}) }),
        yaxis: ax(Object.assign({ tickformat: o.tickformat || '.0%' }, o.yaxis || {}))
      }, o.layout || {}))
    };
  }
  function figCombo(cats, bars, line, o) {
    o = o || {};
    const data = bars.map(b => ({
      type: 'bar', name: b.name, x: cats, y: b.vals, yaxis: b.axis || 'y',
      marker: { color: b.color, opacity: b.opacity || 1 },
      hovertemplate: '<b>' + b.name + '</b><br>%{x}: %{y:' + (b.hoverFmt || '.2%') + '}<extra></extra>'
    }));
    (line || []).forEach(l => data.push({
      type: 'scatter', mode: 'lines+markers', name: l.name, x: cats, y: l.vals, yaxis: l.axis || 'y2',
      line: { color: l.color, width: l.width || 2.6 }, marker: { size: 4.2, color: l.color },
      hovertemplate: '<b>' + l.name + '</b><br>%{x}: %{y:' + (l.hoverFmt || '.2%') + '}<extra></extra>'
    }));
    const y1 = Object.assign({ tickformat: o.tickformat1 || '.0%' }, o.y1 || {});
    const y2 = Object.assign({ tickformat: o.tickformat2 || '.1%', overlaying: 'y', side: 'right', showgrid: false, anchor: 'x' }, o.y2 || {});
    // a tight secondary range rounds neighbouring ticks to the same label, so switch to one decimal
    let llo = Infinity, lhi = -Infinity;
    (line || []).forEach(l => (l.vals || []).forEach(v => { if (isFinite(v)) { if (v < llo) llo = v; if (v > lhi) lhi = v; } }));
    if (isFinite(llo) && isFinite(lhi)) {
      const y2span = lhi - llo;
      if (y2span < 0.5) y2.tickformat = '.2f';
      else if (y2span < 5) y2.tickformat = '.1f';
    }
    return {
      data: data,
      layout: lay(Object.assign({
        margin: { l: 46, r: 46, t: 10, b: o.b || 44 }, barmode: 'overlay', bargap: 0.5,
        xaxis: ax({ showgrid: false, tickfont: { size: 9, color: '#33465f' }, tickangle: o.tickangle || 0 }),
        yaxis: ax(y1), yaxis2: ax(y2)
      }, o.layout || {}))
    };
  }
  function figScatter(pts, o) {
    o = o || {};
    // a filtered view can leave a narrow spread; pad it so ticks stay distinct and readable
    const ys = pts.map(p => p.y).filter(v => v !== null && isFinite(v));
    const xs = pts.map(p => p.x).filter(v => v !== null && isFinite(v));
    const pad = (arr) => {
      if (arr.length < 2) return null;
      const lo = Math.min.apply(null, arr), hi = Math.max.apply(null, arr), span = hi - lo;
      if (span > 0.035 * Math.max(1, Math.abs(hi))) return null;
      const p2 = span > 0 ? span * 0.55 : Math.max(Math.abs(hi) * 0.04, 0.004);
      return [lo - p2, hi + p2];
    };
    const yr = pad(ys), xr = pad(xs);
    return {
      data: [{
        type: 'scatter', mode: o.mode || 'markers+text', x: pts.map(p => p.x), y: pts.map(p => p.y),
        text: pts.map(p => p.label), textposition: o.textpos || 'top center',
        textfont: { size: o.textSize || 8.4, color: '#41546f' },
        marker: {
          size: pts.map(p => p.size || 11), color: pts.map((p, i) => p.color || SEC_COLORS[i % SEC_COLORS.length]),
          line: { color: 'rgba(255,255,255,.85)', width: 1 }, opacity: 0.92
        },
        customdata: pts.map(p => [p.label, p.tip || '']),
        hovertemplate: '<b>%{customdata[0]}</b><br>%{customdata[1]}<extra></extra>'
      }],
      layout: lay(Object.assign({
        margin: { l: 48, r: 14, t: 12, b: 42 },
        xaxis: ax({ title: o.xTitle ? { text: o.xTitle, font: { size: 9.4, color: '#4a5d78' } } : undefined, tickformat: xr ? (o.xFmt && o.xFmt.indexOf('%') >= 0 ? '.2%' : o.xFmt || '.2f') : (o.xFmt || '.0%'), showgrid: true, range: xr || undefined }),
        yaxis: ax({ title: o.yTitle ? { text: o.yTitle, font: { size: 9.4, color: '#4a5d78' } } : undefined, tickformat: yr ? (o.yFmt || '.2%') : (o.yFmt || '.0%'), range: yr || undefined })
      }, o.layout || {}))
    };
  }
  function figTreemap(labels, values, o) {
    o = o || {};
    return {
      data: [{
        type: 'treemap', labels: labels, parents: labels.map(() => ''), values: values,
        textinfo: 'label+text', text: values.map(v => pct(v)),
        textfont: { size: 10, family: FONT, color: '#fff' },
        marker: { colors: labels.map((l, i) => SEC_COLORS[i % SEC_COLORS.length]), line: { color: '#f9f2e8', width: 2 } },
        hovertemplate: '<b>%{label}</b><br>%{text}<extra></extra>',
        pathbar: { visible: false }, tiling: { pad: 2 }
      }],
      layout: lay({ margin: { l: 2, r: 2, t: 2, b: 2 } })
    };
  }
  function figMap(iso, vals, labels, o) {
    o = o || {};
    return {
      data: [{
        type: 'choropleth', locations: iso, z: vals, locationmode: 'ISO-3', text: labels,
        colorscale: [[0, '#dbe8fa'], [0.35, '#9ec4ef'], [0.65, '#4a8fe0'], [1, '#12386e']],
        marker: { line: { color: 'rgba(255,255,255,.55)', width: 0.4 } },
        colorbar: {
          thickness: 7, len: 0.62, x: 0.98, xpad: 2, outlinewidth: 0,
          tickfont: { size: 8.6, color: '#4a5d78' }, tickformat: '.1%', bgcolor: 'rgba(0,0,0,0)'
        },
        hovertemplate: '<b>%{text}</b><br>displaced %{z:.2%}<extra></extra>'
      }],
      layout: lay({
        margin: { l: 0, r: 0, t: 0, b: 0 },
        geo: {
          showframe: false, showcoastlines: false, projection: { type: 'natural earth' },
          bgcolor: 'rgba(0,0,0,0)', showland: true, landcolor: '#eee7da', showocean: true, oceancolor: '#f7f2e9',
          showcountries: true, countrycolor: 'rgba(27,63,125,.16)', showlakes: false, lataxis: { range: [-58, 84] }
        }
      })
    };
  }
  function figStackedArea(x, series, o) {
    o = o || {};
    return {
      data: series.map((s, i) => ({
        type: 'scatter', mode: 'lines', name: s.name, x: x, y: s.vals,
        stackgroup: 'one', line: { width: 0.6, color: REG_COLORS[i % REG_COLORS.length] },
        fillcolor: REG_COLORS[i % REG_COLORS.length] + 'cc',
        hovertemplate: '<b>' + s.name + '</b><br>%{x}: %{y:,.0f}<extra></extra>'
      })),
      layout: lay(Object.assign({
        margin: { l: 48, r: 8, t: 6, b: 30 },
        showlegend: true,
        legend: { orientation: 'v', x: 1.01, y: 1, xanchor: 'left', font: { size: 7.6, color: '#4a5d78' }, bgcolor: 'rgba(0,0,0,0)', itemsizing: 'constant', tracegroupgap: 0 },
        xaxis: ax({ showgrid: false, tickfont: { size: 9, color: '#33465f' }, type: 'category' }),
        yaxis: ax({ tickformat: '.2s' })
      }, o.layout || {}))
    };
  }
  function figWaterfall(labels, values, o) {
    o = o || {};
    return {
      data: [{
        type: 'waterfall', x: labels, y: values, measure: o.measure || ['relative', 'relative', 'total'],
        connector: { line: { color: 'rgba(27,63,125,.35)', width: 1 } },
        increasing: { marker: { color: C.teal } }, decreasing: { marker: { color: C.red } }, totals: { marker: { color: C.navy } },
        text: values.map(v => pct(v)), textposition: 'outside', textfont: { size: 9, color: '#41546f' },
        hovertemplate: '<b>%{x}</b><br>%{y:.2%}<extra></extra>'
      }],
      layout: lay({
        margin: { l: 44, r: 10, t: 16, b: 40 },
        xaxis: ax({ showgrid: false, tickfont: { size: 8.6, color: '#33465f' } }),
        yaxis: ax({ tickformat: '.0%' })
      })
    };
  }
  function htmlTable(heads, rows, o) {
    o = o || {};
    let h = '<table class="tbl"><colgroup>';
    (o.widths || []).forEach(w => { h += '<col style="width:' + w + '">'; });
    h += '</colgroup><thead><tr>';
    heads.forEach((t, i) => { h += '<th' + (i === heads.length - 1 ? ' class="lft"' : '') + '>' + t + '</th>'; });
    h += '</tr></thead><tbody>';
    rows.forEach(r => {
      h += '<tr data-key="' + (r.key === undefined ? '' : String(r.key).replace(/"/g, '&quot;')) + '">';
      r.cells.forEach((c, i) => { h += '<td' + (i === r.cells.length - 1 ? ' class="lft"' : '') + '>' + c + '</td>'; });
      h += '</tr>';
    });
    return h + '</tbody></table>';
  }

  /* ---------------- sparkline svg ---------------- */
  function sparkLine(svg, series, color, id) {
    if (!svg) return;
    const vals = series.map(p => p.v), n = vals.length;
    if (!n) return;
    const min = Math.min.apply(null, vals), max = Math.max.apply(null, vals), rng = (max - min) || 1;
    const W = 120, H = 34, pad = 4;
    const X = i => pad + i * (W - pad * 2) / Math.max(1, n - 1);
    const Y = v => H - pad - (v - min) / rng * (H - pad * 2);
    let d = '';
    vals.forEach((v, i) => { d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1) + ' '; });
    const gid = 'sg' + (id || Math.random().toString(36).slice(2, 7));
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + color + '" stop-opacity=".30"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + d + 'L' + X(n - 1).toFixed(1) + ' ' + H + ' L' + X(0).toFixed(1) + ' ' + H + ' Z" fill="url(#' + gid + ')"/>' +
      '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(vals[n - 1]).toFixed(1) + '" r="2.6" fill="' + color + '"/>';
  }
  function sparkBars(svg, series, color) {
    if (!svg) return;
    const vals = series.map(p => p.v), n = vals.length;
    if (!n) return;
    const max = Math.max.apply(null, vals) || 1;
    const W = 78, H = 34, bw = W / n * 0.62, gap = W / n;
    let s = '';
    vals.forEach((v, i) => {
      const h = Math.max(2, v / max * (H - 4));
      s += '<rect x="' + (i * gap + (gap - bw) / 2).toFixed(1) + '" y="' + (H - h).toFixed(1) + '" width="' + bw.toFixed(1) +
        '" height="' + h.toFixed(1) + '" rx="1.6" fill="' + color + '" opacity="' + (0.45 + 0.55 * i / Math.max(1, n - 1)).toFixed(2) + '"/>';
    });
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = s;
  }
  function sparkDonut(svg, value, color) {
    if (!svg) return;
    const R = 22, CX = 30, CY = 30, CIRC = 2 * Math.PI * R;
    const off = CIRC * (1 - Math.max(0, Math.min(1, value)));
    svg.setAttribute('viewBox', '0 0 60 60');
    svg.innerHTML = '<circle cx="' + CX + '" cy="' + CY + '" r="' + R + '" fill="none" stroke="rgba(27,63,125,.16)" stroke-width="7"/>' +
      '<circle class="donut-arc" cx="' + CX + '" cy="' + CY + '" r="' + R + '" fill="none" stroke="' + color + '" stroke-width="7" stroke-linecap="round" ' +
      'stroke-dasharray="' + CIRC.toFixed(1) + '" stroke-dashoffset="' + CIRC.toFixed(1) + '" transform="rotate(-90 ' + CX + ' ' + CY + ')" ' +
      'style="transition:stroke-dashoffset 1s cubic-bezier(.4,.05,.2,1)"/>';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const a = svg.querySelector('.donut-arc'); if (a) a.setAttribute('stroke-dashoffset', off.toFixed(1));
    }));
  }

  /* ---------------- draw with load-in animation ---------------- */
  const drawn = {};
  function zeroFig(fig) {
    const d = fig.data.map(t => {
      const c = Object.assign({}, t);
      if (Array.isArray(t.y) && t.type !== 'waterfall') c.y = t.y.map(v => (typeof v === 'number' ? 0 : v));
      if (Array.isArray(t.values)) c.values = t.values.map(() => 0);
      if (Array.isArray(t.z) && typeof t.z[0] === 'number') c.z = t.z.map(() => 0);
      if (t.type === 'scatter') c.mode = 'lines';
      if (t.type === 'pie' || t.type === 'treemap') c.values = t.values.map(() => 0);
      return c;
    });
    return { data: d, layout: fig.layout };
  }

  /* ---------------- value labels for filtered views ---------------- */
  let LABELS = false;
  function setLabels(on) { LABELS = !!on; }
  function setInsightsSafe(fn) {
    if (!window.SHELL || !window.SHELL.setInsights) return;
    let list;
    try { list = fn(); } catch (e) { list = null; }
    if (!list || !list.length || list.some(x => /undefined|NaN/.test(x))) list = ['No data for this combination of filters. Widen one of them.'];
    window.SHELL.setInsights(list);
  }
  function siFmt(v) {
    const a = Math.abs(v);
    if (a >= 1e9) return (v / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'B';
    if (a >= 1e6) return (v / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
    if (a >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    return String(Math.round(v));
  }
  function fmtAxis(v, tf) {
    if (v === null || v === undefined || !isFinite(v)) return '';
    let m;
    if (tf && tf.indexOf('%') >= 0) { m = tf.match(/\.(\d)%/); return (v * 100).toFixed(Math.max(1, m ? +m[1] : 0)) + '%'; }
    if (tf && /~?s/.test(tf)) return siFmt(v);
    if (tf && (m = tf.match(/\.(\d)f/))) return v.toFixed(+m[1]);
    if (tf && tf.indexOf(',') >= 0) return Math.round(v).toLocaleString('en-US');
    if (tf) return String(v);
    return String(Math.round(v * 100) / 100);
  }
  function autoLabels(fig) {
    if (!fig || !fig.data || !fig.layout) return fig;
    const L = fig.layout;
    if (L.annotations && L.annotations.length) return fig;   // the builder already prints its own numbers
    const stack = L.barmode === 'stack' || L.barmode === 'relative';
    fig.data.forEach(t => {
      if (!t || t.hoverinfo === 'skip') return;
      if (t.text && (Array.isArray(t.text) ? t.text.length : String(t.text).length)) return;
      const type = t.type || (t.mode ? 'scatter' : 'bar');
      if (type === 'bar') {
        const horiz = t.orientation === 'h';
        const vals = horiz ? t.x : t.y;
        if (!Array.isArray(vals) || !vals.length) return;
        const tf = horiz ? (L.xaxis && L.xaxis.tickformat) : (L.yaxis && L.yaxis.tickformat);
        t.text = vals.map(v => fmtAxis(v, tf));
        t.textposition = stack ? 'inside' : 'outside';
        t.insidetextanchor = 'middle';
        t.textfont = { size: stack ? 8.6 : 9.4, color: stack ? '#ffffff' : '#1b3f7d', family: FONT };
        t.clipon = false;
      } else if (type === 'scatter') {
        const ys = t.y;
        if (!Array.isArray(ys) || !ys.length) return;
        // a handful of categories leaves no room beside the bar labels: keep the values in the tooltip and the axis
        if (t.yaxis === 'y2' && ys.length <= 3) return;
        const tf = L.yaxis && L.yaxis.tickformat;
        const mode = t.mode || '';
        if (mode.indexOf('lines') >= 0) {
          let a = -1, b = -1;
          for (let i = 0; i < ys.length; i++) {
            const v = ys[i];
            if (v !== null && v !== undefined && isFinite(v)) { if (a < 0) a = i; b = i; }
          }
          t.text = ys.map((v, i) => (i === a || i === b) ? fmtAxis(v, tf) : '');
          if (mode.indexOf('text') < 0) t.mode = mode + '+text';
          t.textposition = 'top center';
        } else {
          if (ys.length > 12) return;
          t.text = ys.map(v => fmtAxis(v, tf));
          if (mode.indexOf('text') < 0) t.mode = (mode || 'markers') + '+text';
          t.textposition = 'top center';
        }
        t.textfont = { size: 9.2, color: '#1b3f7d', family: FONT };
        t.clipon = false;
      }
    });
    // horizontal bars print their value past the bar end: give the axis that room or the label is clipped
    let hx = false, xmax = -Infinity, xmin = Infinity;
    fig.data.forEach(t => {
      if (!t || t.type !== 'bar' || t.orientation !== 'h' || t.textposition !== 'outside') return;
      if (!Array.isArray(t.x)) return;
      hx = true;
      t.x.forEach(v => { if (isFinite(v)) { if (v > xmax) xmax = v; if (v < xmin) xmin = v; } });
    });
    if (hx && isFinite(xmax) && !(L.xaxis && L.xaxis.range)) {
      const lo = Math.min(0, xmin), hi = xmax, span = (hi - lo) || Math.abs(hi) || 1;
      L.xaxis = Object.assign({}, L.xaxis, { range: [lo, hi + span * 0.22] });
    }
    return fig;
  }

  /* keep every plot laid out at its real box size: panels resize after fonts/layout settle,
     and a plot laid out for a taller box spills its axis labels and titles past the card */
  (function autoFit() {
    if (!window.Plotly || Plotly.__autoFit) return;
    Plotly.__autoFit = true;
    const RO = window.ResizeObserver ? new ResizeObserver(list => {
      list.forEach(e => {
        const gd = e.target;
        if (gd.__roQueued) return;
        gd.__roQueued = true;
        requestAnimationFrame(() => {
          gd.__roQueued = false;
          try { Plotly.Plots.resize(gd); } catch (_) {}
        });
      });
    }) : null;
    const watch = gd => { if (gd && RO && !gd.__roWatched) { gd.__roWatched = true; RO.observe(gd); } };
    ['newPlot', 'react'].forEach(name => {
      const orig = Plotly[name];
      if (!orig) return;
      Plotly[name] = function () {
        const a0 = arguments[0];
        const gd = typeof a0 === 'string' ? document.getElementById(a0) : a0;
        const out = orig.apply(this, arguments);
        watch(gd);
        return out;
      };
    });
  })();

  function drawChart(id, fig, onPick) {
    if (LABELS) autoLabels(fig);
    const gd = document.getElementById(id);
    if (!gd) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!drawn[id]) {
      drawn[id] = true;
      const start = reduce ? fig : zeroFig(fig);
      Plotly.newPlot(gd, start.data, start.layout, PLOTCFG).then(() => {
        gd.on('plotly_click', ev => { if (onPick && ev.points && ev.points.length) onPick(ev.points[0], ev); });
        if (!reduce) setTimeout(() => { Plotly.react(gd, fig.data, fig.layout, PLOTCFG); }, 120);
      });
    } else {
      Plotly.react(gd, fig.data, fig.layout, PLOTCFG);
    }
  }
  function drawTable(id, html, onPick) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = html;
    if (onPick) {
      el.querySelectorAll('tbody tr').forEach(tr => {
        tr.addEventListener('click', () => onPick(tr.getAttribute('data-key')));
      });
    }
  }

  /* ---------------- KPI card ---------------- */
  const kpiLabel = spec => (typeof spec.label === 'function' ? spec.label() : spec.label);
  function kpiCard(spec, st) {
    const lab = kpiLabel(spec);
    const art = document.createElement('article');
    art.className = 'kpi';
    art.dataset.tone = spec.tone || 'blue';
    art.tabIndex = 0;
    art.setAttribute('role', 'group');
    art.setAttribute('aria-label', lab);
    art.innerHTML =
      '<div class="kpi-inner"><div class="face front">' +
      '<span class="kpi-ico">' + (window.ICONS[spec.icon] || '') + '</span>' +
      '<span class="kpi-label" data-role="label">' + lab + '</span>' +
      '<span class="kpi-value" data-role="value">—</span>' +
      '<span class="kpi-sub" data-role="sub"></span>' +
      '<svg class="kpi-spark" data-role="spark" preserveAspectRatio="none" aria-hidden="true"></svg>' +
      '</div><div class="face back">' +
      '<div class="back-hd">' + (window.ICONS.chart || '') + '<span data-role="bhd">' + lab + '</span></div>' +
      '<div data-role="back"></div><div class="back-note" data-role="note"></div>' +
      '</div></div>';
    const canHover = !!(window.matchMedia && window.matchMedia('(hover: hover)').matches);
    const flipOn = () => { if (canHover) art.classList.add('hovering'); };
    const flipOff = () => art.classList.remove('hovering');
    art.addEventListener('mouseenter', flipOn);
    art.addEventListener('mouseleave', flipOff);
    art.addEventListener('focus', flipOn);
    art.addEventListener('blur', flipOff);
    art.addEventListener('click', e => {
      const touch = !canHover || e.detail === 0 || !!(e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents);
      if (touch) { art.classList.remove('hovering'); art.classList.toggle('flipped'); }
    });
    return art;
  }
  function fillKpi(art, spec, st) {
    if (typeof spec.label === 'function') {
      const l = spec.label();
      const a = art.querySelector('[data-role="label"]'); if (a) a.textContent = l;
      const b = art.querySelector('[data-role="bhd"]'); if (b) b.textContent = l;
      art.setAttribute('aria-label', l);
    }
    const v = spec.get(st);
    const valEl = art.querySelector('[data-role="value"]');
    if (valEl) valEl.innerHTML = spec.render ? spec.render(v, st) : v;
    const subEl = art.querySelector('[data-role="sub"]');
    if (subEl) {
      if (spec.sub) { subEl.innerHTML = spec.sub(st); subEl.style.display = ''; }
      else { subEl.innerHTML = ''; subEl.style.display = 'none'; }
    }
    const sp = art.querySelector('[data-role="spark"]');
    if (sp && spec.spark) {
      if (spec.spark === 'donut') sparkDonut(sp, spec.sparkValue ? spec.sparkValue(st) : 0, spec.sparkColor || C.blue);
      else if (spec.spark === 'bars') sparkBars(sp, spec.series(st), spec.sparkColor || C.blue);
      else sparkLine(sp, spec.series(st), spec.sparkColor || C.blue, art.dataset.tone);
    } else if (sp) { sp.innerHTML = ''; sp.style.display = 'none'; }
    const back = art.querySelector('[data-role="back"]');
    if (back) back.innerHTML = (spec.back(st) || []).map(r => '<div class="back-row"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>').join('');
    const note = art.querySelector('[data-role="note"]');
    if (note) note.innerHTML = spec.note ? spec.note(st) : '';
    queueFit();
  }

  /* ---------- grow a KPI card so the flipped face is never clipped (all widths) ---------- */
  let fitQueued = false;
  function fitKpi() {
    const narrow = window.innerWidth <= 1080;
    const cards = Array.prototype.slice.call(document.querySelectorAll('.kpi'));
    const measured = [];
    cards.forEach(c => {
      const inner = c.querySelector('.kpi-inner');
      const f = c.querySelector('.face.front');
      const b = c.querySelector('.face.back');
      if (!inner || !f || !b) { measured.push(null); return; }
      if (narrow) {
        const gridW = c.parentElement ? c.parentElement.clientWidth : 0;
        if (gridW && c.getBoundingClientRect().width > gridW * 0.9) c.setAttribute('data-wide', '1');
        else c.removeAttribute('data-wide');
      } else {
        c.removeAttribute('data-wide');
      }
      const saved = [inner.getAttribute('style'), f.getAttribute('style'), b.getAttribute('style')];
      inner.style.transition = 'none'; inner.style.transform = 'none';
      f.style.position = 'static'; f.style.height = 'auto';
      b.style.position = 'static'; b.style.transform = 'none'; b.style.height = 'auto';
      f.style.display = 'none';
      const hb = b.offsetHeight;
      b.style.display = 'none'; f.style.display = '';
      const hf = f.offsetHeight;
      b.style.display = '';
      [inner, f, b].forEach((el, i) => { if (saved[i] === null) el.removeAttribute('style'); else el.setAttribute('style', saved[i]); });
      measured.push(Math.max(hf, hb));
    });
    const valid = measured.filter(v => v !== null && isFinite(v));
    const rowMax = valid.length ? Math.max.apply(null, valid) : 0;
    const base = narrow ? (window.innerWidth <= 700 ? 122 : 100) : 102;
    cards.forEach((c, i) => {
      if (measured[i] === null) return;
      const h = Math.max(base, narrow ? measured[i] : rowMax);
      c.style.minHeight = h + 'px';
      c.setAttribute('data-fit', '1');
    });
  }
  function queueFit() {
    if (fitQueued) return;
    fitQueued = true;
    requestAnimationFrame(() => { fitQueued = false; fitKpi(); });
  }
  window.addEventListener('resize', queueFit);
  window.addEventListener('orientationchange', () => setTimeout(queueFit, 120));
  window.addEventListener('load', () => { queueFit(); setTimeout(queueFit, 400); });
  setTimeout(queueFit, 900);


  function figGroupedH(cats, series, o) {
    o = o || {};
    return {
      data: series.map(s => ({
        type: 'bar', orientation: 'h', name: s.name, y: cats, x: s.vals,
        marker: { color: s.color },
        hovertemplate: '<b>' + s.name + '</b><br>%{y}: %{x:' + (o.hoverFmt || '.2%') + '}<extra></extra>'
      })),
      layout: lay(Object.assign({
        margin: { l: 4, r: 42, t: 8, b: 26 }, barmode: 'group', bargap: 0.26, bargroupgap: 0.08,
        xaxis: ax({ tickformat: o.tickformat || '.0%', showgrid: true }),
        yaxis: ax({ showgrid: false, autorange: 'reversed', tickfont: { size: 8.8, color: '#33465f' } })
      }, o.layout || {}))
    };
  }
  function figScatterGroups(groups, o) {
    o = o || {};
    return {
      data: groups.map(g => ({
        type: 'scatter', mode: 'markers', name: g.name, x: [g.x], y: [g.y],
        marker: { size: g.size || o.size || 14, color: g.color, line: { color: '#fff', width: 1.2 }, opacity: 0.95 },
        customdata: [[g.tip || '']],
        hovertemplate: '<b>' + g.name + '</b><br>%{customdata[0]}<extra></extra>'
      })),
      layout: lay(Object.assign({
        margin: { l: 46, r: 12, t: 8, b: 74 },
        showlegend: true,
        legend: { orientation: 'h', x: 0, y: -0.14, xanchor: 'left', yanchor: 'top', font: { size: 7.6, color: '#4a5d78' }, bgcolor: 'rgba(0,0,0,0)', itemsizing: 'constant', tracegroupgap: 0 },
        xaxis: ax({ title: { text: o.xTitle || '', font: { size: 9, color: '#4a5d78' } }, tickformat: o.xFmt || '.0%' }),
        yaxis: ax({ title: { text: o.yTitle || '', font: { size: 9, color: '#4a5d78' } }, tickformat: o.yFmt || '.0%' })
      }, o.layout || {}))
    };
  }

  /* ---------------- UI helpers: date pill, chip, toast ---------------- */
  function toast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(window.__tt); window.__tt = setTimeout(() => t.classList.remove('on'), 2200);
  }
  function periodLabel(st) {
    if (st.year !== null) return 'Only ' + st.year;
    if (st.period === 'B') return '2020 – 2023';
    if (st.period === 'A') return '2024 – 2026';
    return '2020 – 2026';
  }
  function chipText(st) {
    const p = [];
    if (st.focus) p.push(st.focus.val);
    if (st.year !== null) p.push('only ' + st.year);
    else if (st.period) p.push(st.period === 'B' ? '2020–2023' : '2024–2026');
    if (st.region) p.push(st.region);
    if (st.income) p.push(st.income);
    if (st.industry) p.push(st.industry);
    if (st.country) p.push(st.country);
    return p.length ? 'Filtered: ' + p.join(' · ') : '';
  }
  function syncChip(st, onClear) {
    const chip = document.getElementById('filterChip'), t = document.getElementById('filterText'), c = document.getElementById('filterClear');
    if (!chip) return;
    const txt = chipText(st);
    // the chip is the reset control at the end of the filter row; the pills already show the values,
    // so it keeps a short label and carries the full summary in its tooltip / accessible name
    if (txt) {
      chip.classList.add('on');
      if (t) t.textContent = 'Clear filters';
      chip.title = txt;
      chip.setAttribute('aria-label', txt + ' \u2014 clear all filters');
    } else {
      chip.classList.remove('on');
      if (t) t.textContent = '';
      chip.removeAttribute('title');
      chip.setAttribute('aria-label', 'Clear all filters');
    }
    if (c && !c.__bound) { c.__bound = true; c.innerHTML = '&times;'; c.setAttribute('aria-label', 'Clear all filters'); c.addEventListener('click', onClear); }
    if (!chip.__bound) {
      chip.__bound = true;
      chip.setAttribute('role', 'button');
      chip.setAttribute('tabindex', '0');
      chip.addEventListener('click', ev => { if (ev.target !== c) onClear(); });
      chip.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onClear(); } });
    }
    const lbl = document.getElementById('pillLabel');
    if (lbl) lbl.textContent = periodLabel(st);
  }
  function buildPill(st, onChange) {
    const btn = document.getElementById('yearPill'), menu = document.getElementById('pillMenu');
    if (!btn || !menu) return;
    const items = [];
    items.push({ label: 'All years 2020 – 2026', set: { year: null, period: null }, on: () => st.year === null && !st.period });
    items.push({ label: 'Before the AI wave (2020–2023)', set: { year: null, period: 'B' }, on: () => !st.year && st.period === 'B' });
    items.push({ label: 'After the AI wave (2024–2026)', set: { year: null, period: 'A' }, on: () => !st.year && st.period === 'A' });
    items.push({ sep: true });
    YEARS.forEach(y => items.push({ label: 'Only ' + y, set: { year: y, period: null }, on: () => st.year === y }));
    function draw() {
      menu.innerHTML = items.map((it, i) => it.sep ? '<div class="sep"></div>'
        : '<button type="button" data-i="' + i + '" role="menuitemradio" aria-checked="' + (it.on() ? 'true' : 'false') + '">' + it.label + '</button>').join('');
      menu.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
        const it = items[+b.dataset.i];
        Object.assign(st, it.set); st.focus = st.focus; close(); onChange();
      }));
    }
    function open() { draw(); menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); }
    function close() { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', e => { e.stopPropagation(); menu.hidden ? open() : close(); });
    document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && e.target !== btn) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    window.__pillRefresh = draw;
  }


  /* ---------------- filter row ---------------- */
  const FIC = {
    cal: '<svg class="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3.5v3M16 3.5v3"/></svg>',
    globe: '<svg class="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8.4"/><path d="M3.6 12h16.8M12 3.6c2.4 2.6 2.4 14.2 0 16.8M12 3.6c-2.4 2.6-2.4 14.2 0 16.8"/></svg>',
    people: '<svg class="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8.5" r="3"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M3.5 18.5c0-2.9 2.4-5 5.5-5s5.5 2.1 5.5 5"/><path d="M15.2 14.1c2.6.2 4.4 2.1 4.4 4.4"/></svg>',
    pin: '<svg class="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s6.5-6.1 6.5-11a6.5 6.5 0 10-13 0C5.5 14.9 12 21 12 21z"/><circle cx="12" cy="10" r="2.4"/></svg>',
    grid: '<svg class="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="7" height="7" rx="1.4"/><rect x="13" y="4" width="7" height="7" rx="1.4"/><rect x="4" y="13" width="7" height="7" rx="1.4"/><rect x="13" y="13" width="7" height="7" rx="1.4"/></svg>',
  };
  function buildFilters(hostId, st, onChange, spec) {
    const host = document.getElementById(hostId);
    if (!host) return;
    // the Clear-filter chip lives at the end of the same row, so keep the node alive across rebuilds
    const keepChip = document.getElementById('filterChip');
    if (keepChip && keepChip.parentNode) keepChip.parentNode.removeChild(keepChip);
    host.innerHTML = '';
    spec.forEach(s => {
      const w = document.createElement('div');
      w.className = 'fpill';
      w.innerHTML = FIC[s.icon] + '<select aria-label="' + s.label + '"></select>';
      const sel = w.querySelector('select');
      const opts = [];
      if (s.key === 'year') {
        opts.push(['', 'Year: all'], ['B', 'Before the AI wave'], ['A', 'After the AI wave']);
        YEARS.forEach(y => opts.push([String(y), 'Only ' + y]));
      } else if (s.key === 'region') {
        opts.push(['', 'All regions']);
        REGIONS.forEach(r => opts.push([r, r]));
      } else if (s.key === 'income') {
        opts.push(['', 'All income groups']);
        INCOMES.forEach(r => opts.push([r, r]));
      } else if (s.key === 'industry') {
        opts.push(['', 'All sectors']);
        SECTORS.forEach(n => opts.push([n, n]));
      } else {
        opts.push(['', 'All countries']);
        COUNTRIES.map(c => c.n).sort().forEach(n => opts.push([n, n]));
      }
      sel.innerHTML = opts.map(o => '<option value="' + String(o[0]).replace(/"/g, '&quot;') + '">' + o[1] + '</option>').join('');
      sel.addEventListener('change', () => {
        const v = sel.value;
        if (s.key === 'year') {
          if (v === '') { st.year = null; st.period = null; }
          else if (v === 'B' || v === 'A') { st.year = null; st.period = v; }
          else { st.year = +v; st.period = null; }
        } else st[s.key] = v;
        // a region / income change can strand a country outside the new scope: drop it rather than show an empty page
        if ((s.key === 'region' || s.key === 'income') && st.country) {
          const ok = COUNTRIES.some(c => c.n === st.country && (!st.region || c.r === st.region) && (!st.income || c.inc === st.income));
          if (!ok) st.country = '';
        }
        st.focus = null;
        onChange();
      });
      host.appendChild(w);
    });
    if (keepChip) host.appendChild(keepChip);
    syncFilters(hostId, st, spec);
  }
  function syncFilters(hostId, st, spec) {
    const host = document.getElementById(hostId);
    if (!host) return;
    const sels = host.querySelectorAll('select');
    spec.forEach((s, i) => {
      const sel = sels[i];
      if (!sel) return;
      if (s.key === 'country') {
        const pool = COUNTRIES.filter(c => (!st.region || c.r === st.region) && (!st.income || c.inc === st.income)).map(c => c.n).sort();
        const sig = pool.join('|');
        if (sel.dataset.pool !== sig) {
          sel.innerHTML = [['', 'All countries']].concat(pool.map(n => [n, n]))
            .map(o => '<option value="' + String(o[0]).replace(/"/g, '&quot;') + '">' + o[1] + '</option>').join('');
          sel.dataset.pool = sig;
        }
        const want = pool.indexOf(st.country) >= 0 ? st.country : '';
        if (sel.value !== want) sel.value = want;
        return;
      }
      let v = '';
      if (s.key === 'year') v = st.year !== null ? String(st.year) : (st.period || '');
      else v = st[s.key] || '';
      if (sel.value !== v) sel.value = v;
    });
  }

  window.ENG = {
    A, K, NKEY, NS, NC, NY, NQ, CUBE, QC, QK, SECTORS, COUNTRIES, YEARS, QUARTERS, REGIONS, INCOMES, GDP, C, SEC_COLORS, REG_COLORS, FONT,
    ST, anyFilter, pass, agg, avg, group, tier, quarters,
    pct, spct, pp, idx, int, num,
    lay, ax, HL, figBarH, figCol, figGrouped, figLine, figCombo, figScatter, figTreemap, figMap, figStackedArea, figWaterfall, htmlTable,
    sparkLine, sparkBars, sparkDonut, drawChart, drawTable, kpiCard, fillKpi, PLOTCFG,
    figGroupedH, figScatterGroups, fitKpi, toast, periodLabel, chipText, syncChip, buildPill, buildFilters, syncFilters, setLabels, setInsightsSafe, autoLabels
  };
})();
