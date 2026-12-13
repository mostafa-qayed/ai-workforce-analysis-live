/* Page 4 — Gender & workforce displacement */
(function () {
  'use strict';
  const E = window.ENG, C = E.C, K = E.K, I = window.ICONS;
  const st = E.ST(4);
  const SEC = E.SECTORS, CO = E.COUNTRIES;
  const FEM = '#c2306f', MAL = '#2f6fe0';
  const SHORT = {
    'Administrative & Clerical': 'Admin. & Clerical',
    'Manufacturing & Industry': 'Manuf. & Industry',
    'Retail & E-Commerce': 'Retail & E-Com.',
    'Transportation & Logistics': 'Transp. & Logistics',
    'Finance & Banking': 'Finance & Banking',
    'Media & Communications': 'Media & Comms.',
    'Technology & Software': 'Tech & Software',
    'Energy & Utilities': 'Energy & Utilities',
    'Education & Research': 'Education & Research',
    'Healthcare & Life Sciences': 'Healthcare & Life Sci.'
  };
  const mn = (t, k) => (t[K.n] ? t[K[k]] / t[K.n] : 0);
  const INC_SHORT = { 'High Income': 'High', 'Upper Middle Income': 'Upper middle', 'Lower Middle Income': 'Lower middle', 'Low Income': 'Low' };
  const DUAL_ICO = '<svg class="dual-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="8.4" r="3.3"/><path d="M7 11.7v6M4.4 15.4h5.2"/><circle cx="16.2" cy="14.2" r="3.1"/><path d="M18.4 12l2.8-2.8M18.6 9.2h2.6v2.6"/></svg>';


  function base() {
    const t = E.agg(st);
    const fw = mn(t, 'femwf'), fd = mn(t, 'femdisp'), mw = mn(t, 'malewf'), md = mn(t, 'maledisp');
    return {
      t: t, fw: fw, fd: fd, mw: mw, md: md,
      fIdx: fw ? fd / fw : 0, mIdx: mw ? md / mw : 0,
      gap: (fd - fw) * 100
    };
  }
  function sectorRows() {
    const g = E.group('sector', st), out = [];
    for (let si = 0; si < E.NS; si++) {
      const t = g.get(si);
      if (!t || !t[K.n]) continue;
      const fw = mn(t, 'femwf'), fd = mn(t, 'femdisp'), mw = mn(t, 'malewf'), md = mn(t, 'maledisp');
      out.push({ si: si, name: SEC[si], fw: fw, fd: fd, md: md, mIdx: mw ? md / mw : 0, gap: (fd - fw) * 100 });
    }
    return out;
  }
  function yearRows(keepAll) {
    const g = E.group('year', st), out = [];
    E.YEARS.forEach(function (y, yi) {
      const t = g.get(yi);
      if (!keepAll && (!t || !t[K.n])) return;
      if (!t || !t[K.n]) { out.push({ y: y, v: null }); return; }
      const fw = mn(t, 'femwf'), fd = mn(t, 'femdisp');
      out.push({ y: y, v: fw ? fd / fw : 0 });
    });
    return out;
  }
  function regionRows() {
    const g = E.group('region', st), out = [];
    E.REGIONS.forEach(function (rg) {
      const t = g.get(rg);
      if (!t || !t[K.n]) return;
      const fw = mn(t, 'femwf'), fd = mn(t, 'femdisp'), mw = mn(t, 'malewf'), md = mn(t, 'maledisp');
      out.push({ name: rg, fw: fw, fd: fd, gap: (fd - fw) * 100, idx: fw ? fd / fw : 0 });
    });
    return out;
  }
  function incomeRows() {
    const g = E.group('income', st), out = [];
    ['High Income', 'Upper Middle Income', 'Lower Middle Income', 'Low Income'].forEach(function (inc) {
      const t = g.get(inc);
      if (!t || !t[K.n]) return;
      const fw = mn(t, 'femwf'), fd = mn(t, 'femdisp'), mw = mn(t, 'malewf'), md = mn(t, 'maledisp');
      out.push({ name: inc, gap: (fd - fw) * 100, fd: fd, md: md });
    });
    return out;
  }

  /* ---------------- KPIs ---------------- */
  const KPIS = [
    {
      label: 'Workforce share<br>Female vs Male', tone: 'purple', icon: 'people', two: true,
      get: function () { return base(); },
      render: function (v) { return '<span class="fem">' + E.pct(v.fw) + '</span>' + DUAL_ICO + '<span class="mal">' + E.pct(v.mw) + '</span>'; },
      back: function () {
        const b = base();
        return [
          ['Female share', E.pct(b.fw)],
          ['Male share', E.pct(b.mw)],
          ['Gap', E.pp((b.fw - b.mw) * 100)],
          ['Range across sectors', E.pct(22 / 100) + ' – ' + E.pct(79 / 100)]
        ];
      },
      note: function () { return 'Workforce share is set by sector, not by country or year: Administrative &amp; Clerical is 79% female, Transportation 22%.'; }
    },
    {
      label: 'Displaced %<br>Female vs Male', tone: 'red', icon: 'trend', two: true,
      get: function () { return base(); },
      render: function (v) { return '<span class="fem">' + E.pct(v.fd) + '</span>' + DUAL_ICO + '<span class="mal">' + E.pct(v.md) + '</span>'; },
      back: function () {
        const b = base();
        return [
          ['Female displaced', E.pct(b.fd)],
          ['Male displaced', E.pct(b.md)],
          ['Difference', E.pp((b.fd - b.md) * 100)],
          ['Highest sector', 'Admin. & Clerical · ' + E.pct(0.95)]
        ];
      },
      note: function () { return 'Women hold 46.20% of the workforce but absorb 49.72% of the displaced roles.'; }
    },
    {
      label: 'Displacement index<br>Female vs Male', tone: 'blue', icon: 'scale', two: true,
      get: function () { return base(); },
      render: function (v) { return '<span class="fem">' + E.idx(v.fIdx) + '</span>' + DUAL_ICO + '<span class="mal">' + E.idx(v.mIdx) + '</span>'; },
      back: function () {
        const b = base();
        return [
          ['Female index', E.idx(b.fIdx)],
          ['Male index', E.idx(b.mIdx)],
          ['Above 1 means', 'displaced share exceeds workforce share'],
          ['Ratio F/M', E.idx(b.mIdx ? b.fIdx / b.mIdx : 0)]
        ];
      },
      note: function () { return 'DIVIDE(displaced share, workforce share). 1.00 would be exact proportionality.'; }
    },
    {
      label: 'Gender gap', tone: 'green', icon: 'trend',
      get: function () { return base().gap; },
      render: function (v) { return v.toFixed(2) + '<small style="font-size:12px"> pp</small>'; },
      spark: 'bars', sparkColor: '#0f6b46',
      series: function () { return sectorRows().sort(function (a, b) { return b.gap - a.gap; }).map(function (r) { return { y: r.name, v: Math.abs(r.gap) }; }); },
      back: function () {
        const rows = sectorRows().sort(function (a, b) { return b.gap - a.gap; });
        const inc = incomeRows();
        return [
          ['Widest', (SHORT[rows[0].name] || rows[0].name) + ' · ' + E.pp(rows[0].gap)],
          ['Narrowest', (SHORT[rows[rows.length - 1].name] || rows[rows.length - 1].name) + ' · ' + E.pp(rows[rows.length - 1].gap)],
          ['Across income groups', E.pp(Math.min.apply(null, inc.map(function (r) { return r.gap; }))) + ' to ' + E.pp(Math.max.apply(null, inc.map(function (r) { return r.gap; })))],
          ['Definition', 'F displaced share − F workforce share']
        ];
      },
      note: function () { return 'Positive means women are over-represented among the displaced.'; }
    }
  ];
  const cards = [];
  function buildKpis() {
    const host = document.getElementById('kpis');
    KPIS.forEach(function (spec) {
      const card = E.kpiCard(spec, st);
      const lab = card.querySelector('.kpi-label');
      if (spec.two) { lab.classList.add('two'); lab.innerHTML = spec.label; }
      host.appendChild(card);
      cards.push({ el: card, spec: spec });
    });
  }
  function paintKpis() {
    cards.forEach(function (c) {
      E.fillKpi(c.el, c.spec, st);
      if (c.spec.two) {
        const v = c.el.querySelector('[data-role="value"]');
        if (v) v.classList.add('dual');
      }
    });
  }

  /* ---------------- charts ---------------- */
  function focusOn(dim, val) {
    if (st.focus && st.focus.dim === dim && st.focus.val === val) st.focus = null;
    else st.focus = { dim: dim, val: val };
    render();
  }
  const selSector = function () { return st.focus && st.focus.dim === 'sector' ? st.focus.val : null; };

  function drawBars() {
    const rows = sectorRows().sort(function (a, b) { return b.fd - a.fd; });
    E.drawChart('c4-bars', E.figGroupedH(rows.map(function (r) { return r.name; }), [
      { name: 'Share', vals: rows.map(function (r) { return r.fw; }), color: FEM },
      { name: 'Displaced', vals: rows.map(function (r) { return r.fd; }), color: MAL }
    ], { tickformat: '.0%', layout: { margin: { l: 4, r: 40, t: 8, b: 40 } } }), function (p) { focusOn('sector', p.y); });
  }
  function drawCombo() {
    const rows = sectorRows().sort(function (a, b) { return b.gap - a.gap; });
    E.drawChart('c4-combo', E.figCombo(rows.map(function (r) { return SHORT[r.name] || r.name; }), [
      { name: 'Female', vals: rows.map(function (r) { return r.fd; }), color: FEM, hoverFmt: '.2%' },
      { name: 'Male', vals: rows.map(function (r) { return r.md; }), color: MAL, hoverFmt: '.2%' }
    ], [
      { name: 'Gap', vals: rows.map(function (r) { return r.gap; }), color: C.gold, axis: 'y2', hoverFmt: '.2f' }
    ], {
      tickangle: rows.length > 3 ? -28 : 0, b: 64, tickformat1: '.0%', tickformat2: '.0f',
      y1: { range: [0, 1] },
      layout: { margin: { l: 42, r: 44, t: 12, b: 64 }, barmode: 'group', bargap: 0.3, bargroupgap: 0.08 }
    }), function (p) { focusOn('sector', rows[p.pointNumber].name); });
  }
  function drawArea() {
    const rows = yearRows(true);
    const vals = rows.map(function (r) { return r.v; }).filter(function (v) { return v !== null && isFinite(v); });
    if (!vals.length) return;
    const lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    const pad = Math.max((hi - lo) * 0.55, 0.0006);
    E.drawChart('c4-area', E.figLine(rows.map(function (r) { return r.y; }), [
      { name: 'Female displacement index', vals: vals, color: '#b52a63', width: 2.4, fill: 'tozeroy', fillcolor: 'rgba(194,48,111,.20)', hoverFmt: '%{y:.4f}' }
    ], {
      xaxis: { type: 'linear', tickmode: 'array', tickvals: rows.map(function (r) { return r.y; }) },
      yaxis: { range: [lo - pad, hi + pad], tickformat: '.3f' }
    }), function (p) { const y = Number(p.x); st.year = (st.year === y ? null : y); st.period = null; render(); });
  }
  function drawRegion() {
    // the pbit's own view: female share of the workforce against female share of displaced roles, one dot per region
    const rows = regionRows().sort(function (a, b) { return b.gap - a.gap; });
    const sel = st.focus && st.focus.dim === 'region' ? st.focus.val : null;
    const xs = rows.map(function (r) { return r.fw; }), ys = rows.map(function (r) { return r.fd; });
    const xlo = Math.min.apply(null, xs), xhi = Math.max.apply(null, xs);
    const ylo = Math.min.apply(null, ys), yhi = Math.max.apply(null, ys);
    // all regions share one workforce share, so the dots stack: give the axes room and label only the extremes
    const xpad = Math.max((xhi - xlo) * 1.2, 0.035);
    const ypad = Math.max((yhi - ylo) * 0.9, 0.0025);
    const top = rows[0], bottom = rows[rows.length - 1];
    E.drawChart('c4-region', {
      data: [{
        type: 'scatter', mode: 'markers+text',
        x: xs, y: ys,
        text: rows.map(function (r) { return (r === top || r === bottom) ? r.name : ''; }),
        textposition: rows.map(function (r) { return r === top ? 'top center' : (r === bottom ? 'bottom center' : 'top center'); }), cliponaxis: false,
        textfont: { size: 8.4, color: '#33465f', family: E.FONT },
        marker: {
          size: rows.map(function (r) { return (sel && r.name === sel) ? 14 : 10.5; }),
          color: rows.map(function (r, i) { return sel ? (r.name === sel ? C.gold : '#bccbdd') : E.REG_COLORS[i % E.REG_COLORS.length]; }),
          line: { color: 'rgba(255,255,255,.85)', width: 1 }, opacity: 0.92
        },
        customdata: rows.map(function (r) { return [r.name, E.pct(r.fw), E.pct(r.fd), E.pp((r.fd - r.fw) * 100, 2)]; }),
        hovertemplate: '<b>%{customdata[0]}</b><br>female workforce %{customdata[1]}<br>female displaced %{customdata[2]}<br>gap vs workforce %{customdata[3]}<extra></extra>'
      }],
      layout: E.lay({
        margin: { l: 46, r: 14, t: 14, b: 40 },
        xaxis: E.ax({ title: { text: 'female share of workforce', font: { size: 9, color: '#4a5d78' } }, tickformat: '.1%', showgrid: true, range: [xlo - xpad, xhi + xpad] }),
        yaxis: E.ax({ title: { text: 'female share of displaced roles', font: { size: 9, color: '#4a5d78' } }, tickformat: '.2%', range: [ylo - ypad, yhi + ypad] })
      })
    }, function (p) { if (p && p.customdata) focusOn('region', p.customdata[0]); });
  }
  function drawIncome() {
    const rows = incomeRows();
    const vals = rows.map(function (r) { return r.gap; });
    const lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    E.drawChart('c4-income', E.figLine(rows.map(function (r) { return r.name; }), [
      { name: 'Gender gap', vals: vals, color: '#0f6b46', width: 2.6, hoverFmt: '%{y:.2f} pp' }
    ], {
      xaxis: { type: 'category', tickvals: rows.map(function (r) { return r.name; }), ticktext: rows.map(function (r) { return INC_SHORT[r.name] || r.name; }), tickfont: { size: 8.6, color: '#33465f' }, tickangle: 0 },
      yaxis: { range: [lo - 0.06, hi + 0.06], tickformat: '.2f' },
      right: 22
    }), function (p) { focusOn('income', p.x); });
  }

  function render() {
    E.setLabels(E.anyFilter(st));
    E.setInsightsSafe(insights);
    E.syncChip(st, function () { st.focus = null; st.year = null; st.period = null; st.region = ''; st.income = ''; st.industry = ''; E.syncFilters('filterbar', st, FILTERS); render(); });
    E.syncFilters('filterbar', st, FILTERS);
    paintKpis();
    drawBars(); drawCombo(); drawArea(); drawRegion(); drawIncome();
  }

  const FILTERS = [
    { key: 'year', label: 'Year', icon: 'cal' },
    { key: 'region', label: 'Region', icon: 'globe' },
    { key: 'income', label: 'Income Group', icon: 'people' },
    { key: 'industry', label: 'Sector', icon: 'grid' }
  ];

  function insights() {
    const b = base();
    const rows = sectorRows().sort(function (a, b) { return b.gap - a.gap; });
    const top = rows[0], last = rows[rows.length - 1];
    return [
      'Women face a slightly higher displacement risk, index ' + E.idx(b.fIdx) + ' against ' + E.idx(b.mIdx) +
      ' for men, a gap of ' + b.gap.toFixed(2) + ' pp.',
      'The impact is concentrated in ' + (SHORT[top.name] || top.name) + ', where women are ' + E.pct(top.fw) +
      ' of the workforce but ' + E.pct(top.fd) + ' of the displaced, a ' + top.gap.toFixed(1) + ' pp gap. ' +
      (SHORT[last.name] || last.name) + ' is the narrowest at ' + last.gap.toFixed(1) + ' pp.'
    ];
  }
  window.SHELL.render({ active: 4, insights: insights() });
  buildKpis();
  E.buildFilters('filterbar', st, render, FILTERS);
  render();
  window.addEventListener('resize', function () {
    ['c4-bars', 'c4-combo', 'c4-area', 'c4-region', 'c4-income'].forEach(function (id) {
      const gd = document.getElementById(id);
      if (gd && gd.data) Plotly.Plots.resize(gd);
    });
  });
})();
