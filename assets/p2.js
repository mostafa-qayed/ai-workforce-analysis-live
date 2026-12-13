/* Page 2 — Industry & Automation Risk */
(function () {
  'use strict';
  const E = window.ENG, C = E.C, K = E.K, I = window.ICONS;
  const st = E.ST(2);
  const SEC = E.SECTORS;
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
  const TREE = ['#2f80ed', '#c0392b', '#e8b04a', '#17805a', '#6d4bb8', '#1b3f7d', '#e07b39', '#4aa3df', '#43b78a', '#9a7be0'];

  function stats() {
    const t = E.agg(st), n = t[K.n] || 0;
    return {
      n: n,
      disp: n ? t[K.disp] / n : 0,
      newr: n ? t[K.new] / n : 0,
      net: n ? t[K.net] / n : 0,
      risk: n ? t[K.risk] / n : 0,
      real: t[K.risk] ? t[K.disp] / t[K.risk] : 0,
      repl: t[K.disp] ? t[K.new] / t[K.disp] : 0
    };
  }
  function sectorRows() {
    const g = E.group('sector', st), out = [];
    for (let si = 0; si < E.NS; si++) {
      const t = g.get(si);
      const n = t ? (t[K.n] || 0) : 0;
      if (!n) continue;
      out.push({
        si: si, name: SEC[si], n: n,
        disp: t[K.disp] / n, newr: t[K.new] / n, risk: t[K.risk] / n,
        real: t[K.risk] ? t[K.disp] / t[K.risk] : 0
      });
    }
    return out;
  }
  function yearSeries(kind) {
    const g = E.group('year', st), out = [];
    E.YEARS.forEach((y, yi) => {
      const t = g.get(yi);
      if (!t || !t[K.n]) return;
      let v;
      if (kind === 'repl') v = t[K.disp] ? t[K.new] / t[K.disp] : 0;
      else if (kind === 'real') v = t[K.risk] ? t[K.disp] / t[K.risk] : 0;
      else v = t[K[kind]] / t[K.n];
      out.push({ y: y, v: v });
    });
    return out;
  }

  /* ---------------- KPI cards ---------------- */
  const KPIS = [
    {
      label: 'Highest-risk sector', tone: 'green', icon: 'brief',
      get: function () { return sectorRows().sort(function (a, b) { return b.disp - a.disp; })[0]; },
      render: function (v) { return v ? E.pct(v.disp) : '—'; },
      sub: function () { const v = sectorRows().sort(function (a, b) { return b.disp - a.disp; })[0]; return v ? v.name : ''; },
      back: function () {
        const rows = sectorRows();
        const top = rows.slice().sort(function (a, b) { return b.disp - a.disp; })[0];
        const low = rows.slice().sort(function (a, b) { return a.disp - b.disp; })[0];
        const s = stats();
        return [
          ['Sector', top.name],
          ['Displaced', E.pct(top.disp)],
          ['Predicted risk', E.pct(top.risk)],
          ['Risk realization', E.pct(top.real)],
          ['Lowest sector', low.name + ' · ' + E.pct(low.disp)],
          ['Gap to average', E.pp((top.disp - s.disp) * 100)]
        ];
      },
      note: function () { return 'Ranked by <b>Avg Displaced</b>, the same measure the report card uses.'; }
    },
    {
      label: 'AVG automation risk', tone: 'blue', icon: 'robot',
      get: function () { return stats().risk; },
      render: function (v) { return E.pct(v); },
      spark: 'line', sparkColor: '#1b5fc4',
      series: function () { return yearSeries('risk'); },
      back: function () {
        const rows = sectorRows();
        const hi = rows.slice().sort(function (a, b) { return b.risk - a.risk; })[0];
        const lo = rows.slice().sort(function (a, b) { return a.risk - b.risk; })[0];
        return [
          ['Most exposed', hi.name],
          ['Its risk', E.pct(hi.risk)],
          ['Least exposed', lo.name],
          ['Its risk', E.pct(lo.risk)],
          ['Spread', E.pp((hi.risk - lo.risk) * 100)]
        ];
      },
      note: function () { return 'AVERAGE of the sector automation risk score across every record in view.'; }
    },
    {
      label: 'Risk realization', tone: 'red', icon: 'trend',
      get: function () { return stats().real; },
      render: function (v) { return E.pct(v); },
      spark: 'line', sparkColor: '#a92a20',
      series: function () { return yearSeries('real'); },
      back: function () {
        const rows = sectorRows();
        const hi = rows.slice().sort(function (a, b) { return b.real - a.real; })[0];
        const lo = rows.slice().sort(function (a, b) { return a.real - b.real; })[0];
        return [
          ['Converts most', hi.name],
          ['Its realization', E.pct(hi.real)],
          ['Converts least', lo.name],
          ['Its realization', E.pct(lo.real)],
          ['Reading', 'share of predicted risk that became real displacement']
        ];
      },
      note: function () { return 'DIVIDE(Avg Displaced, Avg Automation Risk).'; }
    },
    {
      label: 'Replacement ratio', tone: 'purple', icon: 'people',
      get: function () { return stats().repl; },
      render: function (v) { return E.pct(v); },
      spark: 'bars', sparkColor: '#5b3aa6',
      series: function () { return yearSeries('repl'); },
      back: function () {
        const s = stats();
        return [
          ['New roles created', E.pct(s.newr)],
          ['Roles displaced', E.pct(s.disp)],
          ['Net change', E.spct(s.net)],
          ['Shortfall', E.pp((s.newr - s.disp) * 100)]
        ];
      },
      note: function () { return 'Every sector sits between 63% and 64%: the shortfall is systemic, not sector-specific.'; }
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
  function paintKpis() {
    cards.forEach(function (c) { E.fillKpi(c.el, c.spec, st); });
  }

  /* ---------------- panels ---------------- */
  function focusOn(dim, val) {
    if (st.focus && st.focus.dim === dim && st.focus.val === val) st.focus = null;
    else st.focus = { dim: dim, val: val };
    render();
  }
  const selSector = function () { return st.focus && st.focus.dim === 'sector' ? st.focus.val : null; };

  function drawBars() {
    const rows = sectorRows().sort(function (a, b) { return b.disp - a.disp; });
    const sel = selSector();
    const colors = rows.map(function (r) { return sel ? (r.name === sel ? C.gold : '#bccbdd') : '#1b3f7d'; });
    E.drawChart('c2-bars', E.figBarH(rows.map(function (r) { return r.name; }), rows.map(function (r) { return r.disp; }), {
      colors: colors, metric: 'AVG displaced', fmt: function (v) { return E.pct(v, 2); }, tickformat: '.0%',
      layout: { margin: { l: 4, r: 52, t: 6, b: 24 } }
    }), function (p) { focusOn('sector', p.y); });
  }
  function drawScatter() {
    const rows = sectorRows().slice().sort(function (a, b) { return b.disp - a.disp; });
    const sel = selSector();
    const groups = rows.map(function (r, i) {
      return {
        name: r.name, x: r.risk, y: r.disp,
        color: sel ? (r.name === sel ? C.gold : '#9fb3cd') : TREE[i % TREE.length],
        size: sel && r.name === sel ? 20 : 14,
        tip: 'predicted risk <b>' + E.pct(r.risk, 1) + '</b><br>actual displaced <b>' + E.pct(r.disp, 2) + '</b><br>realization ' + E.pct(r.real)
      };
    });
    E.drawChart('c2-scatter', E.figScatterGroups(groups, {
      xTitle: 'predicted automation risk', yTitle: 'actual displaced', xFmt: '.0%', yFmt: '.0%'
    }), function (p) { focusOn('sector', p.data.name); });
  }
  function drawGrouped() {
    const rows = sectorRows().sort(function (a, b) { return b.disp - a.disp; });
    E.drawChart('c2-grouped', E.figGroupedH(rows.map(function (r) { return r.name; }), [
      { name: 'AVG displaced', vals: rows.map(function (r) { return r.disp; }), color: C.blue },
      { name: 'AVG new roles', vals: rows.map(function (r) { return r.newr; }), color: '#9ec4ef' }
    ], { tickformat: '.0%' }), function (p) { focusOn('sector', p.y); });
  }
  function drawRealize() {
    const rows = sectorRows().sort(function (a, b) { return b.real - a.real; });
    const sel = selSector();
    const colors = rows.map(function (r) { return sel ? (r.name === sel ? C.gold : '#bccbdd') : '#1b3f7d'; });
    E.drawChart('c2-realize', E.figCol(rows.map(function (r) { return SHORT[r.name] || r.name; }), rows.map(function (r) { return r.real; }), {
      colors: colors, metric: 'risk realization', fmt: function (v) { return E.pct(v, 1); }, tickangle: -30,
      layout: { margin: { l: 40, r: 10, t: 22, b: 76 }, xaxis: E.ax({ showgrid:false, tickfont:{size:8.2,color:'#33465f'}, tickangle:-34 }) }
    }), function (p) { focusOn('sector', rows[p.pointNumber].name); });
  }
  function drawTree() {
    const rows = sectorRows().sort(function (a, b) { return b.disp - a.disp; });
    const sel = selSector();
    const fig = {
      data: [{
        type: 'treemap', labels: rows.map(function (r) { return r.name; }), parents: rows.map(function () { return ''; }),
        values: rows.map(function (r) { return r.disp; }),
        text: rows.map(function (r) { return E.pct(r.disp, 1); }), textinfo: 'label+text',
        textfont: { size: 9.2, family: E.FONT, color: '#fff' },
        marker: {
          colors: rows.map(function (r, i) { return sel ? (r.name === sel ? C.gold : '#8ea4bf') : TREE[i % TREE.length]; }),
          line: { color: '#f9f2e8', width: 2 }
        },
        hovertemplate: '<b>%{label}</b><br>AVG displaced %{text}<extra></extra>',
        pathbar: { visible: false }, tiling: { pad: 2 }
      }],
      layout: E.lay({ margin: { l: 2, r: 2, t: 2, b: 2 } })
    };
    E.drawChart('c2-tree', fig, function (p) { focusOn('sector', p.label); });
  }

  function render() {
    E.setLabels(E.anyFilter(st));
    E.setInsightsSafe(insights);
    E.syncChip(st, function () { st.focus = null; st.year = null; st.period = null; st.region = ''; st.income = ''; st.country = ''; st.industry = ''; render(); });
    E.syncFilters('filterbar', st, FILTERS);
    paintKpis();
    drawBars(); drawScatter(); drawGrouped(); drawRealize(); drawTree();
  }

  /* ---------------- boot ---------------- */
  function insights() {
    const rows = sectorRows();
    const byDisp = rows.slice().sort(function (a, b) { return b.disp - a.disp; });
    const byRisk = rows.slice().sort(function (a, b) { return b.risk - a.risk; });
    const byReal = rows.slice().sort(function (a, b) { return b.real - a.real; });
    const s = stats();
    const top = byDisp[0], riskiest = byRisk[0], least = byDisp[byDisp.length - 1];
    return [
      riskiest.name + ' carries the highest predicted automation risk at ' + E.pct(riskiest.risk) +
      ', and the most actual displacement at ' + E.pct(riskiest.disp) + ' of its workforce.',
      'Across all ten sectors ' + E.pct(s.real) + ' of predicted risk shows up as real displacement. ' +
      (SHORT[byReal[0].name] || byReal[0].name) + ' converts the most (' + E.pct(byReal[0].real) + '), ' +
      (SHORT[byReal[byReal.length - 1].name] || byReal[byReal.length - 1].name) + ' the least (' + E.pct(byReal[byReal.length - 1].real) + ').'
    ];
  }
  window.SHELL.render({ active: 2, insights: insights() });
  buildKpis();
  const FILTERS = [
    { key: 'year', label: 'Year', icon: 'cal' },
    { key: 'region', label: 'Region', icon: 'globe' },
    { key: 'income', label: 'Income Group', icon: 'people' },
    { key: 'country', label: 'Country', icon: 'pin' },
    { key: 'industry', label: 'Sector', icon: 'grid' }
  ];
  E.buildFilters('filterbar', st, render, FILTERS);
  render();

  window.addEventListener('resize', function () {
    ['c2-bars', 'c2-scatter', 'c2-grouped', 'c2-realize', 'c2-tree'].forEach(function (id) {
      const gd = document.getElementById(id);
      if (gd && gd.data) Plotly.Plots.resize(gd);
    });
  });
})();
