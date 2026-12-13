/* Page 3 — Geographic impact and Egypt vs Global */
(function () {
  'use strict';
  const E = window.ENG, C = E.C, K = E.K, I = window.ICONS;
  const st = E.ST(3);
  const CO = E.COUNTRIES;
  const LMI = 'Lower Middle Income';
  const LL = {
    'United States': [-98, 39], 'Canada': [-106, 56], 'Brazil': [-51, -10], 'China': [104, 35],
    'Russia': [95, 61], 'South Africa': [24, -29], 'Australia': [134, -25],
    'India': [79, 22], 'Japan': [138, 36],
    'Mexico': [-102, 23], 'Indonesia': [113, -1]
  };

  function aggFor(pred) {
    const t = new Array(E.NKEY).fill(0);
    for (let i = 0; i < E.CUBE.length; i++) {
      const r = E.CUBE[i];
      if (pred(r[0], r[1], r[2])) for (let k = 0; k < E.NKEY; k++) t[k] += r[3 + k];
    }
    return t;
  }
  const mn = (t, k) => (t[K.n] ? t[K[k]] / t[K.n] : 0);
  // NB: E.pass snapshots the filter values when it is created, so build a pass per call instead of holding one.

  // The country the cards and titles name: the Country filter, otherwise Egypt.
  function focusName() { return st.country || 'Egypt'; }
  // Baseline scope: all 80 countries, so the region / income / country filters never move it (year still applies).
  function inYear(yi) {
    if (st.year !== null && E.YEARS[yi] !== st.year) return false;
    if (st.period && (st.period === 'B' ? E.YEARS[yi] > 2023 : E.YEARS[yi] < 2024)) return false;
    return true;
  }
  // the Sector filter, when one is chosen
  function inSector(si) { return !st.industry || E.SECTORS[si] === st.industry; }
  function glob() {
    const t = aggFor(function (ci, si, yi) { return inYear(yi) && inSector(si); });
    return { t: t, disp: mn(t, 'disp'), newr: mn(t, 'new'), net: mn(t, 'net') };
  }
  function worldRows() {
    const out = [];
    for (let ci = 0; ci < E.NC; ci++) {
      const t = aggFor(function (c2, si, yi) { return c2 === ci && inYear(yi) && inSector(si); });
      if (!t[K.n]) continue;
      out.push({ ci: ci, name: CO[ci].n, iso: CO[ci].iso, inc: CO[ci].inc, reg: CO[ci].r, disp: t[K.disp] / t[K.n] });
    }
    return out;
  }
  function incRowsWorld() {
    const m = {};
    for (let i = 0; i < E.CUBE.length; i++) {
      const r = E.CUBE[i];
      if (!inYear(r[2])) continue;
      const inc = CO[r[0]].inc;
      let t = m[inc];
      if (!t) t = m[inc] = new Array(E.NKEY).fill(0);
      for (let k = 0; k < E.NKEY; k++) t[k] += r[3 + k];
    }
    return Object.keys(m).map(function (inc) {
      const t = m[inc];
      return { inc: inc, n: t[K.n], disp: t[K.n] ? t[K.disp] / t[K.n] : 0 };
    });
  }
  function egypt() {
    const name = focusName();
    const t = aggFor(function (ci, si, yi) { return CO[ci].n === name && inYear(yi) && inSector(si); });
    return { name: name, t: t, disp: mn(t, 'disp'), newr: mn(t, 'new'), net: mn(t, 'net'), repl: t[K.disp] ? t[K.new] / t[K.disp] : 0 };
  }
  function lmi() {
    const t = aggFor(function (ci, si, yi) { return CO[ci].inc === LMI && inYear(yi) && inSector(si); });
    return { t: t, disp: mn(t, 'disp') };
  }
  function countryRows() {
    const g = E.group('country', st), out = [];
    for (let ci = 0; ci < E.NC; ci++) {
      const t = g.get(ci);
      if (!t || !t[K.n]) continue;
      out.push({ ci: ci, name: CO[ci].n, iso: CO[ci].iso, inc: CO[ci].inc, reg: CO[ci].r, n: t[K.n], disp: t[K.disp] / t[K.n] });
    }
    return out;
  }
  function incomeRows() {
    const g = E.group('income', st), out = [];
    ['High Income', 'Upper Middle Income', 'Lower Middle Income', 'Low Income'].forEach(function (inc) {
      const t = g.get(inc);
      if (!t || !t[K.n]) return;
      out.push({ inc: inc, n: t[K.n], disp: t[K.disp] / t[K.n], newr: t[K.new] / t[K.n], net: t[K.net] / t[K.n] });
    });
    return out;
  }
  function yearRows(keepAll) {
    const g = E.group('year', st), out = [], name = focusName();
    E.YEARS.forEach(function (y, yi) {
      if (!keepAll) {
        const t = g.get(yi);
        if (!t || !t[K.n]) return;
      }
      const tf = aggFor(function (ci, si, yy) { return yy === yi && CO[ci].n === name && inSector(si); });
      const tl = aggFor(function (ci, si, yy) { return yy === yi && CO[ci].inc === LMI && inSector(si); });
      const tw = aggFor(function (ci, si, yy) { return yy === yi && inSector(si); });
      out.push({ y: y, glob: tw[K.n] ? tw[K.disp] / tw[K.n] : null, egy: tf[K.n] ? tf[K.disp] / tf[K.n] : null, lmi: tl[K.n] ? tl[K.disp] / tl[K.n] : null });
    });
    return out;
  }
  function egyptRank() {
    const rows = worldRows().sort(function (a, b) { return b.disp - a.disp; });
    const i = rows.findIndex(function (r) { return r.name === focusName(); });
    return { rank: i < 0 ? null : i + 1, of: rows.length, top: rows[0], last: rows[rows.length - 1] };
  }

  /* ---------------- KPIs ---------------- */
  const KPIS = [
    {
      label: function () { return focusName() + ' displaced'; }, tone: 'green', icon: 'eg', flag: true,
      get: function () { return egypt(); },
      render: function (v) { return E.pct(v.disp); },
      back: function () {
        const e = egypt(), g = glob(), r = egyptRank();
        return [
          [e.name + ' displaced', E.pct(e.disp)],
          ['Global displaced', E.pct(g.disp)],
          ['Gap to global', E.pp((e.disp - g.disp) * 100)],
          ['Rank', (r.rank === null ? '—' : r.rank) + ' of ' + r.of],
          ['Replacement ratio', E.idx(e.repl)]
        ];
      },
      note: function () { return focusName() + ' as a single country, on the same measure as every other country.'; }
    },
    {
      label: 'Global displaced', tone: 'blue', icon: 'globe',
      get: function () { return glob().disp; },
      render: function (v) { return E.pct(v); },
      spark: 'line', sparkColor: '#1b5fc4',
      series: function () { return yearRows().map(function (r) { return { y: r.y, v: r.glob }; }); },
      back: function () {
        const r = egyptRank();
        return [
          ['Countries ranked', r.of],
          ['Most displaced', r.top.name + ' · ' + E.pct(r.top.disp)],
          ['Least displaced', r.last.name + ' · ' + E.pct(r.last.disp)],
          ['Median', E.pct(median(worldRows().map(function (x) { return x.disp; })))]
        ];
      },
      note: function () { return 'Average across all 80 countries, whatever the filters say.'; }
    },
    {
      label: function () { return focusName() + ' vs Global gap'; }, tone: 'red', icon: 'warn',
      get: function () { return (egypt().disp - glob().disp) * 100; },
      render: function (v) { return (v >= 0 ? '+' : '') + v.toFixed(2) + ' <small style="font-size:12px">pp</small>'; },
      spark: 'line', sparkColor: '#a92a20',
      series: function () { return yearRows().map(function (r) { return { y: r.y, v: r.egy === null ? 0 : (r.egy - r.glob) * 100 }; }); },
      back: function () {
        const e = egypt(), g = glob(), l = lmi();
        return [
          [e.name, E.pct(e.disp)],
          ['Global (all 80)', E.pct(g.disp)],
          ['Gap', E.pp((e.disp - g.disp) * 100)],
          ['Lower middle income', E.pct(l.disp)],
          [e.name + ' vs its group', E.pp((e.disp - l.disp) * 100)]
        ];
      },
      note: function () {
        const e = egypt(), g = glob();
        return focusName() + (e.disp >= g.disp ? ' sits above' : ' sits below') +
          ' the global rate' + (e.disp < g.disp ? ' because high-income countries pull the average up.' : '.');
      }
    },
    {
      label: function () { return focusName() + ' rank'; }, tone: 'purple', icon: 'trend',
      get: function () { return egyptRank(); },
      render: function (v) { return v.rank === null ? '—' : v.rank; },
      sub: function (v) { return 'of ' + egyptRank().of + ' countries'; },
      back: function () {
        const r = egyptRank();
        return [
          ['1st', r.top.name + ' · ' + E.pct(r.top.disp)],
          [focusName(), '#' + (r.rank === null ? '—' : r.rank) + ' · ' + E.pct(egypt().disp)],
          [r.of + 'th', r.last.name + ' · ' + E.pct(r.last.disp)],
          ['Ranked on', 'Avg Displaced, high to low']
        ];
      },
      note: function () { return 'RANKX over all 80 countries, most displaced first.'; }
    },
    {
      label: function () { return focusName() + ' replacement ratio'; }, tone: 'steel', icon: 'people',
      get: function () { return egypt().repl; },
      render: function (v) { return E.idx(v); },
      spark: 'donut', sparkColor: '#1d4f96',
      sparkValue: function () { return egypt().repl; },
      back: function () {
        const e = egypt(), g = glob();
        return [
          [e.name + ' new roles', E.pct(e.newr)],
          [e.name + ' displaced', E.pct(e.disp)],
          [e.name + ' ratio', E.idx(e.repl)],
          ['Global ratio', E.idx(g.disp ? g.newr / g.disp : 0)],
          ['Shortfall', E.pp((e.newr - e.disp) * 100)]
        ];
      },
      note: function () { return 'New roles created for every 100 roles displaced in ' + focusName() + '.'; }
    }
  ];
  function median(a) { const b = a.slice().sort(function (x, y) { return x - y; }); const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; }

  const cards = [];
  function buildKpis() {
    const host = document.getElementById('kpis');
    KPIS.forEach(function (spec) {
      const card = E.kpiCard(spec, st);
      if (spec.flag) card.dataset.flag = '1';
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
  const selCountry = function () { return st.focus && st.focus.dim === 'country' ? st.focus.val : null; };

  function mapRows() {
    const out = [];
    for (let ci = 0; ci < E.NC; ci++) {
      const c = CO[ci];
      if (st.region && c.r !== st.region) continue;
      if (st.income && c.inc !== st.income) continue;
      const t = aggFor(function (c2, si, yi) { return c2 === ci && inYear(yi) && inSector(si); });
      if (!t[K.n]) continue;
      out.push({ ci: ci, name: c.n, iso: c.iso, inc: c.inc, reg: c.r, disp: t[K.disp] / t[K.n] });
    }
    return out;
  }
  function drawMap() {
    const rows = mapRows().sort(function (a, b) { return b.disp - a.disp; });
    const sel = selCountry();
    const labels = rows.filter(function (r) { return LL[r.name]; });
    const traces = [{
      type: 'choropleth', locations: rows.map(function (r) { return r.iso; }), z: rows.map(function (r) { return r.disp; }),
      text: rows.map(function (r) { return r.name; }), locationmode: 'ISO-3',
      colorscale: [[0, '#cfe0f5'], [0.35, '#9cc0ec'], [0.7, '#4a8fe0'], [1, '#12386e']],
      marker: { line: { color: 'rgba(255,255,255,.6)', width: 0.4 } },
      colorbar: { thickness: 0, len: 0 },
      showscale: false,
      hovertemplate: '<b>%{text}</b><br>displaced %{z:.2%}<extra></extra>'
    }, {
      type: 'scattergeo', mode: 'markers+text', lon: labels.map(function (r) { return LL[r.name][0]; }),
      lat: labels.map(function (r) { return LL[r.name][1]; }),
      text: labels.map(function (r) { return r.name; }), textposition: 'top center',
      textfont: { size: 8.6, color: '#12294a', family: E.FONT },
      marker: { size: 4.6, color: '#12294a' },
      customdata: labels.map(function (r) { return [r.name]; }),
      hovertemplate: '<b>%{customdata[0]}</b><extra></extra>', showlegend: false
    }, {
      type: 'scattergeo', mode: 'markers+text', locationmode: 'ISO-3',
      locations: [CO[Math.max(0, CO.findIndex(function (c) { return c.n === focusName(); }))].iso], text: [focusName()],
      textposition: 'bottom center', textfont: { size: 10, color: '#8a5a00', family: E.FONT },
      marker: { size: 11, color: '#e8b04a', symbol: 'diamond', line: { color: '#fff', width: 1.4 } },
      hovertemplate: '<b>' + focusName() + '</b><br>displaced ' + E.pct(egypt().disp) + '<extra></extra>', showlegend: false
    }];
    const fig = {
      data: traces,
      layout: E.lay({
        margin: { l: 0, r: 0, t: 2, b: 2 },
        geo: {
          showframe: false, showcoastlines: false, projection: { type: 'natural earth' },
          bgcolor: 'rgba(0,0,0,0)', showland: true, landcolor: '#eee7da', showocean: true, oceancolor: '#f7f2e9',
          showcountries: true, countrycolor: 'rgba(27,63,125,.18)', showlakes: false, lataxis: { range: [-58, 82] }
        }
      })
    };
    E.drawChart('c3-map', fig, function (p) {
      if (p.data && p.data.type === 'choropleth' && p.point && p.point.text) focusOn('country', p.point.text);
    });
  }
  function drawLine() {
    const rows = yearRows(true);
    E.drawChart('c3-line', E.figLine(rows.map(function (r) { return r.y; }), [
      { name: 'Lower middle income', vals: rows.map(function (r) { return r.lmi; }), color: '#9ec4ef', width: 2.2 },
      { name: focusName(), vals: rows.map(function (r) { return r.egy; }), color: C.gold, width: 2.8 },
      { name: 'Global', vals: rows.map(function (r) { return r.glob; }), color: C.navy, width: 2.8 }
    ], {
      xaxis: { type: 'linear', tickmode: 'array', tickvals: rows.map(function (r) { return r.y; }) },
      yaxis: { range: [0, (function () { var m = 0; rows.forEach(function (r) { [r.glob, r.egy, r.lmi].forEach(function (v) { if (v !== null && v > m) m = v; }); }); return m * 1.14; })()] }
    }),
      function (p) { const y = Number(p.x); st.year = (st.year === y ? null : y); st.period = null; render(); });
  }
  function drawScatter() {
    const rows = worldRows();
    const sel = null;
    const pts = rows.map(function (r) {
      const isE = r.name === focusName();
      return {
        x: Math.max(500, E.GDP[r.ci]), y: r.disp, label: isE ? r.name : '',
        size: isE ? 15 : (sel && r.name === sel ? 12 : 6.5),
        color: isE ? C.gold : (sel && r.name === sel ? C.red : '#2f6fb5'),
        tip: 'GDP per capita <b>' + E.num(E.GDP[r.ci]) + '</b><br>displaced <b>' + E.pct(r.disp) + '</b><br>' + r.inc
      };
    });
    E.drawChart('c3-scatter', {
      data: [{
        type: 'scatter', mode: 'markers', x: pts.map(function (p) { return p.x; }), y: pts.map(function (p) { return p.y; }),
        marker: { size: pts.map(function (p) { return p.size; }), color: pts.map(function (p) { return p.color; }), line: { color: '#fff', width: 0.7 }, opacity: 0.92 },
        text: pts.map(function (p) { return p.label; }),
        customdata: pts.map(function (p) { return [p.tip]; }),
        hovertemplate: '%{customdata[0]}<extra></extra>'
      }, {
        type: 'scatter', mode: 'text', x: [Math.max(500, E.GDP[Math.max(0, CO.findIndex(function (c) { return c.n === focusName(); }))])], y: [egypt().disp],
        text: [focusName()], textposition: 'bottom right', textfont: { size: 9.4, color: '#8a5a00', family: E.FONT }, hoverinfo: 'skip'
      }],
      layout: E.lay({
        margin: { l: 44, r: 12, t: 10, b: 40 },
        xaxis: E.ax({ type: 'log', title: { text: 'GDP per capita (log)', font: { size: 9, color: '#4a5d78' } }, tickformat: '~s', showgrid: true }),
        yaxis: E.ax({ title: { text: 'displacement rate', font: { size: 9, color: '#4a5d78' } }, tickformat: '.0%' })
      })
    }, function (p) {
      const r = rows.filter(function (x) { return Math.max(500, E.GDP[x.ci]) === p.x && x.disp === p.y; })[0];
      if (r) focusOn('country', r.name);
    });
  }
  function drawBars() {
    const rows = worldRows().sort(function (a, b) { return b.disp - a.disp; }).slice(0, 10);
    const f = focusName();
    const colors = rows.map(function (r) { return r.name === f ? C.gold : '#1b3f7d'; });
    E.drawChart('c3-bars', E.figBarH(rows.map(function (r) { return r.name; }), rows.map(function (r) { return r.disp; }), {
      colors: colors, metric: 'AVG displaced', fmt: function (v) { return E.pct(v, 2); }, tickformat: '.0%',
      layout: { margin: { l: 4, r: 52, t: 6, b: 24 } }
    }), function (p) { focusOn('country', p.y); });
  }
  function drawTable() {
    const rows = incomeRows();
    const sel = st.focus && st.focus.dim === 'income' ? st.focus.val : null;
    let h = '<table class="tbl"><colgroup><col style="width:34%"><col style="width:22%"><col style="width:22%"><col style="width:22%"></colgroup>' +
      '<thead><tr><th class="lft">Income Group</th><th>Avg Displaced</th><th>Avg New Roles</th><th>Avg Net Change</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      const cls = sel ? (r.inc === sel ? ' class="is-selected"' : ' class="is-dim"') : '';
      h += '<tr data-key="' + r.inc + '"' + cls + '><td class="lft">' + r.inc + '</td><td>' + E.pct(r.disp) + '</td><td>' + E.pct(r.newr) + '</td><td class="delta">' + E.spct(r.net) + '</td></tr>';
    });
    h += '</tbody></table>';
    const host = document.getElementById('c3-table');
    host.innerHTML = h;
    host.querySelectorAll('tbody tr').forEach(function (tr) {
      tr.addEventListener('click', function () { focusOn('income', tr.getAttribute('data-key')); });
    });
  }

  function syncNames() {
    const n = focusName();
    const hero = document.getElementById('heroGeo'); if (hero) hero.textContent = n + ' vs Global';
    const sub = document.getElementById('heroSub');
    if (sub) sub.textContent = 'How does AI-driven workforce displacement vary across countries, and where does ' + n + ' sit?';
    const lt = document.getElementById('lineTitle'); if (lt) lt.textContent = n + ' vs global income group';
    const ll = document.getElementById('lineLegend'); if (ll) ll.textContent = n;
  }
  function render() {
    E.setLabels(E.anyFilter(st));
    syncNames();
    E.setInsightsSafe(insights);
    E.syncChip(st, function () { st.focus = null; st.year = null; st.period = null; st.region = ''; st.income = ''; st.country = ''; st.industry = ''; E.syncFilters('filterbar', st, FILTERS); render(); });
    E.syncFilters('filterbar', st, FILTERS);
    cards.forEach(function (c) { E.fillKpi(c.el, c.spec, st); });
    drawMap(); drawLine(); drawScatter(); drawBars(); drawTable();
  }

  const FILTERS = [
    { key: 'year', label: 'Year', icon: 'cal' },
    { key: 'region', label: 'Region', icon: 'globe' },
    { key: 'income', label: 'Income Group', icon: 'people' },
    { key: 'country', label: 'Country', icon: 'pin' },
    { key: 'industry', label: 'Sector', icon: 'grid' }
  ];

  function insights() {
    const e = egypt(), g = glob(), l = lmi(), r = egyptRank(), n = focusName();
    const inc = incRowsWorld();
    const hi = inc.filter(function (x) { return x.inc === 'High Income'; })[0];
    const lo = inc.filter(function (x) { return x.inc === 'Low Income'; })[0];
    const rel = e.disp >= g.disp ? 'above' : 'below';
    const vsGroup = e.disp >= l.disp ? 'above' : 'below';
    const ratio = hi && lo && lo.disp ? (hi.disp / lo.disp) : null;
    return [
      n + '\u2019s displacement rate is ' + E.pct(e.disp) + ', ' + rel + ' the global average of ' + E.pct(g.disp) +
      ' and ' + vsGroup + ' the ' + E.pct(l.disp) + ' average for lower-middle-income countries.',
      n + ' ranks ' + (r.rank === null ? '\u2014' : r.rank) + ' of ' + r.of + '. High-income countries average ' + E.pct(hi.disp) +
      (ratio ? ', ' + ratio.toFixed(1) + ' times low-income countries at ' + E.pct(lo.disp) : '') + '.'
    ];
  }
  window.SHELL.render({ active: 3, insights: insights() });
  buildKpis();
  E.buildFilters('filterbar', st, render, FILTERS);
  render();
  window.addEventListener('resize', function () {
    ['c3-map', 'c3-line', 'c3-scatter', 'c3-bars'].forEach(function (id) {
      const gd = document.getElementById(id);
      if (gd && gd.data) Plotly.Plots.resize(gd);
    });
  });
})();
