/* Page 6 — AI tools, Layoffs & workforce balance */
(function () {
  'use strict';
  const E = window.ENG, C = E.C, K = E.K, I = window.ICONS;
  const st = E.ST(6);
  const SEC = E.SECTORS, CO = E.COUNTRIES, Q = E.QUARTERS;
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
  const compact = v => v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e4 ? (v / 1e3).toFixed(2) + 'K' : E.num(v);

  function base() {
    const t = E.agg(st), qs = E.quarters(st);
    let qn = 0;
    qs.forEach(function (q) { if (q.n) qn++; });
    return {
      t: t, lay: t[K.lay], perQuarter: qn ? t[K.lay] / qn : 0, qn: qn,
      adopt: mn(t, 'adopt'), net: mn(t, 'net'), disp: mn(t, 'disp'), newr: mn(t, 'new'),
      repl: mn(t, 'disp') ? mn(t, 'new') / mn(t, 'disp') : 0, tool: mn(t, 'tool')
    };
  }
  function sectorRows() {
    const g = E.group('sector', st), out = [];
    for (let si = 0; si < E.NS; si++) {
      const t = g.get(si);
      if (!t || !t[K.n]) continue;
      out.push({ si: si, name: SEC[si], lay: t[K.lay], tool: mn(t, 'tool'), disp: mn(t, 'disp'), adopt: mn(t, 'adopt') });
    }
    return out;
  }
  function regionRows() {
    const g = E.group('region', st), out = [];
    E.REGIONS.forEach(function (rg) {
      const t = g.get(rg);
      if (!t || !t[K.n]) return;
      out.push({ name: rg, lay: t[K.lay] });
    });
    return out;
  }
  function regionYearSeries() {
    // region x year totals: reuse group('region') per year
    const out = [];
    E.REGIONS.forEach(function (rg) { out.push({ name: rg, vals: [], total: 0 }); });
    const idx = {};
    out.forEach(function (o, i) { idx[o.name] = i; });
    E.YEARS.forEach(function (y, yi) {
      const st2 = Object.assign({}, st, { year: y, period: null });
      const g = E.group('region', st2);
      E.REGIONS.forEach(function (rg) {
        const t = g.get(rg);
        out[idx[rg]].vals.push(t && t[K.n] ? t[K.lay] : 0);
        if (t && t[K.n]) out[idx[rg]].total += t[K.lay];
      });
    });
    return out.sort(function (a, b) { return b.total - a.total; });
  }

  /* ---------------- KPIs ---------------- */
  const KPIS = [
    {
      label: 'AI-cited layoffs', tone: 'red', icon: 'warn',
      get: function () { return base().lay; },
      render: function (v) { return compact(v); },
      spark: 'bars', sparkColor: '#a92a20',
      series: function () { const qs = E.quarters(st); return qs.filter(function (q) { return q.n; }).map(function (q, i) { return { y: i, v: q.lay }; }); },
      back: function () {
        const b = base();
        const qs = E.quarters(st).filter(function (q) { return q.n; });
        const best = qs.slice().sort(function (a, b2) { return b2.lay - a.lay; })[0];
        return [
          ['Announcements', E.num(b.lay)],
          ['Quarters', b.qn],
          ['Per quarter', E.num(b.perQuarter)],
          ['Heaviest quarter', Q[qs.indexOf(best)] + ' · ' + E.num(best.lay)]
        ];
      },
      note: function () { return 'SUM of AI-cited layoff announcements across every record in view.'; }
    },
    {
      label: 'Layoffs per quarter', tone: 'blue', icon: 'trend',
      get: function () { return base().perQuarter; },
      render: function (v) { return compact(v); },
      spark: 'line', sparkColor: '#1b5fc4',
      series: function () { const qs = E.quarters(st); return qs.filter(function (q) { return q.n; }).map(function (q, i) { return { y: i, v: q.lay }; }); },
      back: function () {
        const b = base();
        const qs = E.quarters(st).filter(function (q) { return q.n; });
        return [
          ['Total layoffs', E.num(b.lay)],
          ['Quarters in view', b.qn],
          ['First quarter', Q[0] + ' · ' + E.num(qs[0].lay)],
          ['Last quarter', Q[qs.length - 1] + ' · ' + E.num(qs[qs.length - 1].lay)]
        ];
      },
      note: function () { return 'Total layoffs divided by the number of quarters in view.'; }
    },
    {
      label: 'AI tools adoption', tone: 'purple', icon: 'robot',
      get: function () { return base().adopt; },
      render: function (v) { return E.pct(v); },
      spark: 'line', sparkColor: '#5b3aa6',
      series: function () { const qs = E.quarters(st); return qs.filter(function (q) { return q.n; }).map(function (q) { return { y: q, v: q.adopt / q.n }; }); },
      back: function () {
        const b = base(), rows = sectorRows().sort(function (a, b2) { return b2.tool - a.tool; });
        return [
          ['Average', E.pct(b.adopt)],
          ['Highest sector', rows[0].name + ' · ' + E.pct(rows[0].tool)],
          ['Lowest sector', rows[rows.length - 1].name + ' · ' + E.pct(rows[rows.length - 1].tool)],
          ['First quarter', '2020-Q1 · 51.42%']
        ];
      },
      note: function () { return 'AVERAGE of the AI adoption index. It climbs every quarter in the data.'; }
    },
    {
      label: 'Net workforce change', tone: 'steel', icon: 'scale',
      get: function () { return base().net; },
      render: function (v) { return E.spct(v); },
      spark: 'line', sparkColor: '#1d4f96',
      series: function () { const g = E.group('year', st), out = []; E.YEARS.forEach(function (y, yi) { const t = g.get(yi); if (t && t[K.n]) out.push({ y: y, v: t[K.net] / t[K.n] }); }); return out; },
      back: function () {
        const b = base();
        return [
          ['Roles displaced', E.pct(b.disp)],
          ['Roles created', E.pct(b.newr)],
          ['Net', E.spct(b.net)],
          ['Shortfall', E.pp((b.newr - b.disp) * 100)]
        ];
      },
      note: function () { return 'New roles created minus roles displaced, as a share of the workforce.'; }
    },
    {
      label: 'Replacement ratio', tone: 'green', icon: 'people',
      get: function () { return base().repl; },
      render: function (v) { return E.pct(v); },
      spark: 'donut', sparkColor: '#0f6b46',
      sparkValue: function () { return base().repl; },
      back: function () {
        const b = base();
        return [
          ['New roles', E.pct(b.newr)],
          ['Displaced', E.pct(b.disp)],
          ['Ratio', E.pct(b.repl)],
          ['Missing', E.pct(1 - b.repl)]
        ];
      },
      note: function () { return 'New roles created for every 100 roles displaced.'; }
    }
  ];
  const cards = [];
  function buildKpis() {
    const host = document.getElementById('kpis');
    KPIS.forEach(function (spec) {
      const card = E.kpiCard(spec, st);
      host.appendChild(card);
      cards.push({ el: card, spec: spec });
    });
  }

  /* ---------------- charts ---------------- */
  function focusOn(dim, val) {
    if (st.focus && st.focus.dim === dim && st.focus.val === val) st.focus = null;
    else st.focus = { dim: dim, val: val };
    render();
  }
  const selOf = function (dim) { return st.focus && st.focus.dim === dim ? st.focus.val : null; };

  function drawQuarterCombo() {
    const qs = E.quarters(st).filter(function (q) { return q.n; });
    const labels = Q.filter(function (q, i) { return E.quarters(st)[i].n > 0; });
    const ticks = labels.map(function (l, i) { return l.indexOf('Q1') >= 0 ? l : null; }).filter(Boolean);
    E.drawChart('c6-quarter', E.figCombo(labels, [
      { name: 'AI-cited layoffs', vals: qs.map(function (q) { return q.lay; }), color: '#c0392b', hoverFmt: ',.0f' }
    ], [
      { name: 'AI adoption', vals: qs.map(function (q) { return q.adopt / q.n; }), color: '#e8b04a', axis: 'y2', hoverFmt: '.2%' }
    ], {
      tickangle: -40, b: 56, tickformat1: '.2s', tickformat2: '.0%',
      layout: {
        margin: { l: 46, r: 44, t: 12, b: 58 },
        xaxis: E.ax({ showgrid: false, tickfont: { size: 8, color: '#33465f' }, tickangle: -40, tickmode: 'array', tickvals: ticks })
      }
    }), function (p) {
      const y = labels[p.pointNumber];
      const yr = Number(String(y).slice(0, 4));
      st.year = (st.year === yr ? null : yr); st.period = null; render();
    });
  }
  function sectorYearLayoffs() {
    const rows = sectorRows().slice().sort(function (a, b) { return b.lay - a.lay; });
    const cats = rows.map(function (r) { return r.name; });
    const series = [];
    const shades = ['#cfe0f5', '#a8c6e8', '#7ea8dd', '#5488cf', '#2f6fe0', '#1b4f9c', '#0b2547'];
    E.YEARS.forEach(function (y, yi) {
      const st2 = Object.assign({}, st, { year: y, period: null });
      const g = E.group('sector', st2);
      series.push({
        name: String(y), color: shades[yi % shades.length],
        vals: rows.map(function (r) { const t = g.get(r.si); return t && t[K.n] ? t[K.lay] : 0; })
      });
    });
    return { cats: cats, series: series };
  }
  function drawIndustryLayoffs() {
    const d = sectorYearLayoffs();
    const sel = selOf('sector');
    E.drawChart('c6-industry', {
      data: d.series.map(function (s2) {
        return {
          type: 'bar', orientation: 'h', name: s2.name, y: d.cats, x: s2.vals,
          marker: { color: s2.color },
          hovertemplate: '<b>%{y}</b><br>' + s2.name + ': %{x:,.0f}<extra></extra>'
        };
      }),
      layout: E.lay({
        margin: { l: 4, r: 96, t: 8, b: 26 }, barmode: 'stack', bargap: 0.3,
        showlegend: true,
        legend: { orientation: 'v', x: 1.01, y: 1, xanchor: 'left', yanchor: 'top', font: { size: 7.4, color: '#4a5d78' }, bgcolor: 'rgba(0,0,0,0)', itemsizing: 'constant', tracegroupgap: 0 },
        xaxis: E.ax({ tickformat: '.2s', showgrid: true }),
        yaxis: E.ax({ showgrid: false, autorange: 'reversed', tickfont: { size: 8.6, color: '#33465f' } })
      })
    }, function (p) { if (p && p.y) focusOn('sector', p.y); });
  }
  function drawToolScatter() {
    const rows = sectorRows().slice().sort(function (a, b) { return b.disp - a.disp; });
    const sel = selOf('sector');
    const groups = rows.map(function (r, i) {
      return {
        name: SHORT[r.name] || r.name, full: r.name, x: r.disp, y: r.tool,
        color: sel ? (r.name === sel ? C.gold : '#9fb3cd') : E.SEC_COLORS[i % E.SEC_COLORS.length],
        size: sel && r.name === sel ? 20 : 14,
        tip: 'displaced <b>' + E.pct(r.disp) + '</b><br>tool adoption <b>' + E.pct(r.tool) + '</b><br>layoffs ' + E.num(r.lay)
      };
    });
    const fig = E.figScatterGroups(groups, {
      xTitle: 'avg displaced', yTitle: 'AI tools adoption', xFmt: '.0%', yFmt: '.0%'
    });
    fig.layout.margin = { l: 44, r: 14, t: 8, b: 62 };
    fig.layout.legend = { orientation: 'h', x: 0, y: -0.06, xanchor: 'left', yanchor: 'top', font: { size: 6.2, color: '#4a5d78' }, bgcolor: 'rgba(0,0,0,0)', itemsizing: 'constant', tracegroupgap: 0, itemwidth: 30 };
    E.drawChart('c6-tool', fig, function (p) { focusOn('sector', p.data.full || p.data.name); });
  }
  function drawWaterfall() {
    const b = base();
    E.drawChart('c6-waterfall', {
      data: [{
        type: 'waterfall',
        x: ['Roles displaced', 'New roles created', 'Net change'],
        y: [-b.disp, b.newr, b.net],
        measure: ['relative', 'relative', 'absolute'],
        connector: { line: { color: 'rgba(27,63,125,.35)', width: 1 } },
        increasing: { marker: { color: '#17805a' } },
        decreasing: { marker: { color: '#c0392b' } },
        totals: { marker: { color: '#1b3f7d' } },
        text: [E.pct(b.disp), E.pct(b.newr), E.spct(b.net)],
        textposition: 'outside',
        textfont: { size: 9.4, color: '#41546f' },
        hovertemplate: '<b>%{x}</b><br>%{y:.2%}<extra></extra>'
      }],
      layout: E.lay({
        margin: { l: 46, r: 12, t: 24, b: 42 },
        xaxis: E.ax({ showgrid: false, tickfont: { size: 8.4, color: '#33465f' } }),
        yaxis: E.ax({ tickformat: '.0%', range: [-b.disp * 1.45, b.newr * 1.45] })
      })
    });
  }
  function drawRegionArea() {
    const rows = regionYearSeries();
    // 2026 only has two quarters in the data, so a volume trend that includes it falls off a cliff that is not real
    const yrs = E.YEARS.filter(function (y) { return y < 2026; });
    E.drawChart('c6-region', {
      data: rows.map(function (r, i) {
        return {
          type: 'scatter', mode: 'lines', name: r.name, x: yrs, y: r.vals.slice(0, yrs.length),
          stackgroup: 'one', line: { width: 0.5, color: E.REG_COLORS[i % E.REG_COLORS.length] },
          fillcolor: E.REG_COLORS[i % E.REG_COLORS.length] + 'cc',
          hovertemplate: '<b>' + r.name + '</b><br>%{x}: %{y:,.0f}<extra></extra>'
        };
      }),
      layout: E.lay({
        margin: { l: 46, r: 6, t: 6, b: 40 },
        showlegend: true,
        legend: { orientation: 'h', x: 0, y: -0.05, xanchor: 'left', yanchor: 'top', font: { size: 6.2, color: '#4a5d78' }, bgcolor: 'rgba(0,0,0,0)', itemsizing: 'constant', tracegroupgap: 0, itemwidth: 30 },
        xaxis: E.ax({ showgrid: false, type: 'category', tickfont: { size: 8.6, color: '#33465f' } }),
        yaxis: E.ax({ tickformat: '.2s' })
      })
    });
  }

  function render() {
    E.setLabels(E.anyFilter(st));
    E.setInsightsSafe(insights);
    E.syncChip(st, function () { st.focus = null; st.year = null; st.period = null; st.region = ''; st.income = ''; st.country = ''; st.industry = ''; E.syncFilters('filterbar', st, FILTERS); render(); });
    E.syncFilters('filterbar', st, FILTERS);
    cards.forEach(function (c) { E.fillKpi(c.el, c.spec, st); });
    drawQuarterCombo(); drawIndustryLayoffs(); drawToolScatter(); drawWaterfall(); drawRegionArea();
  }

  const FILTERS = [
    { key: 'year', label: 'Year', icon: 'cal' },
    { key: 'region', label: 'Region', icon: 'globe' },
    { key: 'income', label: 'Income Group', icon: 'people' },
    { key: 'country', label: 'Country', icon: 'pin' },
    { key: 'industry', label: 'Sector', icon: 'grid' }
  ];

  function insights() {
    const b = base();
    const rows = sectorRows().sort(function (a, b2) { return b2.tool - a.tool; });
    const regs = regionRows().sort(function (a, b2) { return b2.lay - a.lay; });
    return [
      'AI tools reach ' + E.pct(b.adopt) + ' adoption by 2026-Q2, and AI-cited layoffs run ' +
      E.num(b.perQuarter) + ' a quarter across ' + E.int(b.lay) + ' announcements.',
      'Adoption and layoffs move together: ' + rows[0].name + ' is at ' + E.pct(rows[0].tool) +
      ' adoption and ' + E.pct(rows[0].disp) + ' displaced, ' + rows[rows.length - 1].name + ' at ' +
      E.pct(rows[rows.length - 1].tool) + ' and ' + E.pct(rows[rows.length - 1].disp) +
      '. Europe carries the most layoffs, ' + E.num(regs[0].lay) + '.'
    ];
  }
  window.SHELL.render({ active: 6, insights: insights() });
  buildKpis();
  E.buildFilters('filterbar', st, render, FILTERS);
  render();
  window.addEventListener('resize', function () {
    ['c6-quarter', 'c6-industry', 'c6-tool', 'c6-waterfall', 'c6-region'].forEach(function (id) {
      const gd = document.getElementById(id);
      if (gd && gd.data) Plotly.Plots.resize(gd);
    });
  });
})();
