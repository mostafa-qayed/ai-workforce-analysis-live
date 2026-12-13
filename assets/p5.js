/* Page 5 — Skills, Reskilling & Policy */
(function () {
  'use strict';
  const E = window.ENG, C = E.C, K = E.K, I = window.ICONS;
  const st = E.ST(5);
  const SEC = E.SECTORS, CO = E.COUNTRIES;
  const INC_COLORS = { 'High Income': '#1b3f7d', 'Upper Middle Income': '#2f80ed', 'Lower Middle Income': '#6d9fdd', 'Low Income': '#a8c6e8' };
  const TIER_COLORS = { Low: '#a8c6e8', Medium: '#2f80ed', High: '#0b2547' };
  const SHORT = {
    'Administrative & Clerical': 'Admin. & Clerical',
    'Manufacturing & Industry': 'Manuf. & Industry',
    'Retail & E-Commerce': 'Retail & E-Com.',
    'Transportation & Logistics': 'Transp. & Logistics',
    'Finance & Banking': 'Finance & Banking',
    'Media & Communications': 'Media & Comms.',
    'Technology & Software': 'Tech. & Software',
    'Energy & Utilities': 'Energy & Utilities',
    'Education & Research': 'Educ. & Research',
    'Healthcare & Life Sciences': 'Health. & Life Sci.'
  };
  const mn = (t, k) => (t[K.n] ? t[K[k]] / t[K.n] : 0);

  function base() {
    const t = E.agg(st);
    return {
      t: t, wage: mn(t, 'wage'), policy: mn(t, 'policy'), reskill: mn(t, 'reskill'),
      disp: mn(t, 'disp'), newr: mn(t, 'new'), perReskill: mn(t, 'reskill') ? mn(t, 'disp') / mn(t, 'reskill') : 0,
      total: t[K.reskill]
    };
  }
  function tierRows() { return E.tier(st); }
  function sectorRows() {
    const g = E.group('sector', st), out = [];
    for (let si = 0; si < E.NS; si++) {
      const t = g.get(si);
      if (!t || !t[K.n]) continue;
      out.push({ si: si, name: SEC[si], disp: mn(t, 'disp'), wage: mn(t, 'wage'), policy: mn(t, 'policy'), reskill: mn(t, 'reskill') });
    }
    return out;
  }
  function countryRows() {
    const g = E.group('country', st), out = [];
    for (let ci = 0; ci < E.NC; ci++) {
      const t = g.get(ci);
      if (!t || !t[K.n]) continue;
      out.push({ ci: ci, name: CO[ci].n, inc: CO[ci].inc, disp: mn(t, 'disp'), policy: mn(t, 'policy'), reskill: mn(t, 'reskill') });
    }
    return out;
  }
  function incomeRows() {
    const g = E.group('income', st), out = [];
    ['High Income', 'Upper Middle Income', 'Lower Middle Income', 'Low Income'].forEach(function (inc) {
      const t = g.get(inc);
      if (!t || !t[K.n]) return;
      out.push({
        inc: inc, wage: mn(t, 'wage'), disp: mn(t, 'disp'),
        low: t[K.nLow] ? t[K.dispLow] / t[K.nLow] : null,
        mid: t[K.nMid] ? t[K.dispMid] / t[K.nMid] : null,
        high: t[K.nHigh] ? t[K.dispHigh] / t[K.nHigh] : null
      });
    });
    return out;
  }
  const kfmt = v => v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'K' : String(Math.round(v));

  /* ---------------- KPIs ---------------- */
  const KPIS = [
    {
      label: 'AI skill wage premium', tone: 'blue', icon: 'book',
      get: function () { return base().wage; },
      render: function (v) { return E.pct(v); },
      spark: 'line', sparkColor: '#1b5fc4',
      series: function () { return sectorRows().map(function (r) { return { y: r.name, v: r.wage }; }); },
      back: function () {
        const inc = incomeRows();
        const hi = inc[0], lo = inc[inc.length - 1];
        return [
          ['High income', E.pct(hi.wage)],
          ['Low income', E.pct(lo.wage)],
          ['Spread', E.pp((hi.wage - lo.wage) * 100)],
          ['By sector', '36.04% – 36.29%']
        ];
      },
      note: function () { return 'Average premium for AI skills. It moves with country income, not with sector.'; }
    },
    {
      label: 'Reskilling programs', tone: 'green', icon: 'skills',
      get: function () { return base().total; },
      render: function (v) { return kfmt(v); },
      spark: 'bars', sparkColor: '#17805a',
      series: function () { return countryRows().sort(function (a, b) { return b.reskill - a.reskill; }).slice(0, 10).map(function (r) { return { y: r.name, v: r.reskill }; }); },
      back: function () {
        const b = base(), rows = countryRows().sort(function (a, b2) { return b2.reskill - a.reskill; });
        return [
          ['Total programs', E.int(b.total)],
          ['Per record', E.idx(b.reskill, 1)],
          ['Most', rows[0].name + ' · ' + E.idx(rows[0].reskill, 1)],
          ['Fewest', rows[rows.length - 1].name + ' · ' + E.idx(rows[rows.length - 1].reskill, 1)],
          ['Countries', rows.length]
        ];
      },
      note: function () { return 'SUM of reskilling programs across every record in view.'; }
    },
    {
      label: 'Policy score (1-10)', tone: 'purple', icon: 'scale',
      get: function () { return base().policy; },
      render: function (v) { return v.toFixed(2); },
      spark: 'line', sparkColor: '#5b3aa6',
      series: function () { return countryRows().sort(function (a, b) { return b.policy - a.policy; }).slice(0, 10).map(function (r) { return { y: r.name, v: r.policy }; }); },
      back: function () {
        const rows = countryRows().sort(function (a, b) { return b.policy - a.policy; });
        return [
          ['Highest', rows[0].name + ' · ' + rows[0].policy.toFixed(2)],
          ['Lowest', rows[rows.length - 1].name + ' · ' + rows[rows.length - 1].policy.toFixed(2)],
          ['Average', base().policy.toFixed(2)],
          ['Tier split', '< 4 low · < 7 medium · 7+ high']
        ];
      },
      note: function () { return 'AVERAGE of the government AI policy score, 1 to 10.'; }
    },
    {
      label: 'Policy-tier gap', tone: 'red', icon: 'warn',
      sub: function () {
        const t = tierRows().filter(function (x) { return x.n > 0; });
        if (t.length < 2) return 'needs two tiers in view';
        return t[0].tier.toLowerCase() + ' tier minus ' + t[t.length - 1].tier.toLowerCase() + ' tier';
      },
      get: function () {
        const t = tierRows().filter(function (x) { return x.n > 0; });
        if (t.length < 2) return NaN;
        return (t[0].disp - t[t.length - 1].disp) * 100;
      },
      render: function (v) { return isFinite(v) ? v.toFixed(2) + '<small style="font-size:12px"> pp</small>' : '\u2014'; },
      spark: 'line', sparkColor: '#a92a20',
      series: function () { return tierRows().map(function (r) { return { y: r.tier, v: r.disp }; }); },
      back: function () {
        const t = tierRows();
        return t.map(function (r) { return [r.tier + ' policy tier', E.pct(r.disp)]; }).concat([['Effect', E.pp((t[0].disp - t[2].disp) * 100)]]);
      },
      note: function () { return 'Avg displaced in low-policy countries minus high-policy countries. A comparison between tiers, not an effect of policy: policy score rises with income, and so does displacement.'; }
    },
    {
      label: 'Share per program', tone: 'steel', icon: 'trend',
      sub: function () { return 'of workforce, per program'; },
      get: function () { return base().perReskill; },
      render: function (v) { return E.pct(v); },
      spark: 'line', sparkColor: '#1d4f96',
      series: function () { return countryRows().slice().sort(function (a, b) { return a.reskill - b.reskill; }).map(function (r) { return { y: r.name, v: r.reskill ? r.disp / r.reskill : 0 }; }); },
      back: function () {
        const b = base();
        return [
          ['Avg displaced', E.pct(b.disp)],
          ['Avg programs', E.idx(b.reskill, 1)],
          ['Displaced per program', E.pct(b.perReskill)],
          ['Reading', 'share of workforce displaced per program, a ratio of two averages']
        ];
      },
      note: function () { return 'DIVIDE(Avg Displaced, AVERAGE(reskilling programs)): a ratio of two averages, not a count of workers.'; }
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

  function drawTiers() {
    const rows = tierRows();
    const sel = null;
    E.drawChart('c5-tier', E.figCol(rows.map(function (r) { return r.tier; }), rows.map(function (r) { return r.disp; }), {
      colors: rows.map(function (r) { return TIER_COLORS[r.tier]; }),
      metric: 'AVG displaced', fmt: function (v) { return E.pct(v); }, tickangle: 0,
      layout: { margin: { l: 40, r: 10, t: 22, b: 30 } }
    }));
  }
  function incomeScatter(id, xf, yf, xTitle, yTitle, xFmt) {
    const rows = countryRows();
    const sel = selOf('country');
    const groups = ['High Income', 'Upper Middle Income', 'Lower Middle Income', 'Low Income'];
    const traces = groups.map(function (g) {
      const pts = rows.filter(function (r) { return r.inc === g; });
      return {
        type: 'scatter', mode: 'markers', name: g,
        x: pts.map(xf), y: pts.map(yf),
        marker: {
          size: pts.map(function (r) { return sel && r.name === sel ? 12 : 7; }),
          color: pts.map(function (r) { return sel && r.name === sel ? C.gold : INC_COLORS[g]; }),
          line: { color: 'rgba(255,255,255,.85)', width: 0.8 }, opacity: 0.92
        },
        text: pts.map(function (r) { return r.name; }),
        hovertemplate: '<b>%{text}</b><br>' + xTitle + ' %{x:,.2f}<br>' + yTitle + ' %{y:.2%}<extra></extra>'
      };
    });
    // a filtered view can leave a narrow spread: keep the ticks distinct instead of printing "3%, 3%, 3%"
    const allX = [].concat.apply([], traces.map(function (t) { return t.x; })).filter(function (v) { return isFinite(v); });
    const allY = [].concat.apply([], traces.map(function (t) { return t.y; })).filter(function (v) { return isFinite(v); });
    const span = function (a) { return a.length < 2 ? 0 : Math.max.apply(null, a) - Math.min.apply(null, a); };
    const xSpan = span(allX), ySpan = span(allY);
    const xTick = xSpan && xSpan < 0.2 ? '.3f' : (xSpan && xSpan < 2 ? '.2f' : (xFmt || '.0f'));
    const yTick = ySpan && ySpan < 0.06 ? '.2%' : '.0%';
    E.drawChart(id, {
      data: traces,
      layout: E.lay({
        margin: { l: 46, r: 12, t: 10, b: 58 }, showlegend: true,
        legend: { orientation: 'h', x: 0, y: -0.16, xanchor: 'left', yanchor: 'top', font: { size: 7.4, color: '#4a5d78' }, bgcolor: 'rgba(0,0,0,0)', itemsizing: 'constant' },
        xaxis: E.ax({ title: { text: xTitle, font: { size: 9, color: '#4a5d78' } }, tickformat: xTick, showgrid: true, range: xSpan && xSpan < 0.2 ? [Math.min.apply(null, allX) - 0.02, Math.max.apply(null, allX) + 0.02] : undefined }),
        yaxis: E.ax({ title: { text: yTitle, font: { size: 9, color: '#4a5d78' } }, tickformat: yTick })
      })
    }, function (p) { if (p && p.text) focusOn('country', p.text); });
  }
  function drawPolicyScatter() { incomeScatter('c5-policy', function (r) { return r.policy; }, function (r) { return r.disp; }, 'policy score', 'displaced', '.0f'); }
  function drawReskillScatter() { incomeScatter('c5-reskill', function (r) { return r.reskill; }, function (r) { return r.disp; }, 'reskilling programs', 'displaced', '.0f'); }

  function drawWageCombo() {
    const rows = sectorRows().sort(function (a, b) { return b.disp - a.disp; });
    const ws = rows.map(function (r) { return r.wage; }).filter(function (v) { return v !== null && isFinite(v); });
    const wlo = ws.length ? Math.min.apply(null, ws) : 0, whi = ws.length ? Math.max.apply(null, ws) : 0.4;
    const wpad = Math.max((whi - wlo) * 0.18, 0.004);
    E.drawChart('c5-wage', E.figCombo(rows.map(function (r) { return SHORT[r.name] || r.name; }), [
      { name: 'Wage premium', vals: rows.map(function (r) { return r.wage; }), color: '#1b8f9c', hoverFmt: '.2%' }
    ], [
      { name: 'Displaced', vals: rows.map(function (r) { return r.disp; }), color: '#1b3f7d', axis: 'y2', hoverFmt: '.2%' }
    ], {
      tickangle: -30, b: 62, tickformat1: '.1%', tickformat2: '.0%',
      y1: { range: [Math.max(0, wlo - wpad), whi + wpad] },
      layout: { margin: { l: 44, r: 44, t: 12, b: 62 } }
    }), function (p) { focusOn('sector', rows[p.pointNumber].name); });
  }
  function drawWageIncome() {
    const rows = incomeRows();
    const sel = selOf('income');
    const SHORT_INC = { 'High Income': 'High', 'Upper Middle Income': 'Upper middle', 'Lower Middle Income': 'Lower middle', 'Low Income': 'Low' };
    E.drawChart('c5-wageinc', E.figCol(rows.map(function (r) { return SHORT_INC[r.inc] || r.inc; }), rows.map(function (r) { return r.wage; }), {
      colors: rows.map(function (r) { return sel ? (r.inc === sel ? C.gold : '#bccbdd') : '#7b4fc0'; }),
      metric: 'wage premium', fmt: function (v) { return E.pct(v); }, tickangle: 0,
      layout: { margin: { l: 42, r: 10, t: 22, b: 48 }, yaxis: E.ax({ tickformat: '.0%', range: [0, 0.45] }) }
    }), function (p) { focusOn('income', rows[p.pointNumber].inc); });
  }
  function drawExplains() {
    const rows = incomeRows();
    const sel = selOf('income');
    const cats = rows.map(function (r) { return r.inc; });
    const mk = function (key, name, color) {
      return {
        type: 'bar', orientation: 'h', name: name, y: cats,
        x: rows.map(function (r) { return r[key]; }),
        marker: { color: color },
        text: rows.map(function (r) { return name; }), textposition: 'inside', insidetextanchor: 'middle',
        textfont: { size: 9, color: '#ffffff', family: E.FONT }, cliponaxis: false,
        hovertemplate: '<b>' + name + ' policy</b><br>%{y}: %{x:.2%}<extra></extra>'
      };
    };
    E.drawChart('c5-explains', {
      data: [mk('low', 'Low', TIER_COLORS.Low), mk('mid', 'Middle', TIER_COLORS.Medium), mk('high', 'High', TIER_COLORS.High)],
      layout: E.lay({
        margin: { l: 4, r: 44, t: 10, b: 44 }, barmode: 'group', bargap: 0.34, bargroupgap: 0.06,
        showlegend: true,
        legend: { orientation: 'h', x: 0, y: -0.14, xanchor: 'left', yanchor: 'top', font: { size: 8, color: '#4a5d78' }, bgcolor: 'rgba(0,0,0,0)', itemsizing: 'constant' },
        xaxis: E.ax({ tickformat: '.0%', showgrid: true }),
        yaxis: E.ax({ showgrid: false, autorange: 'reversed', tickfont: { size: 8.8, color: '#33465f' } })
      })
    }, function (p) { if (p && p.y) focusOn('income', p.y); });
  }

  function render() {
    E.setLabels(E.anyFilter(st));
    E.setInsightsSafe(insights);
    E.syncChip(st, function () { st.focus = null; st.year = null; st.period = null; st.region = ''; st.income = ''; st.country = ''; st.industry = ''; E.syncFilters('filterbar', st, FILTERS); render(); });
    E.syncFilters('filterbar', st, FILTERS);
    cards.forEach(function (c) { E.fillKpi(c.el, c.spec, st); });
    drawTiers(); drawPolicyScatter(); drawReskillScatter(); drawWageCombo(); drawWageIncome(); drawExplains();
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
    const t = tierRows();
    return [
      'Workers with AI skills earn a ' + E.pct(b.wage) + ' premium, and ' + E.int(b.total) +
      ' reskilling programs sit across the dataset, about ' + E.idx(b.reskill, 1) + ' per record.',
      (function () {
        const live = t.filter(function (x) { return x.n > 0; });
        if (!live.length) return 'No policy tier is in view for these filters.';
        if (live.length === 1) {
          return 'Only one policy tier is in view (' + live[0].tier.toLowerCase() + '), averaging ' + E.pct(live[0].disp) +
            ' displaced, so there is no tier-to-tier comparison to make here.';
        }
        const list = live.map(function (x) { return x.tier.toLowerCase() + '-policy ' + E.pct(x.disp); }).join(', ');
        return 'Policy tiers separate: ' + list + '. The link runs with income, not against it, so the ' +
          Math.abs((live[0].disp - live[live.length - 1].disp) * 100).toFixed(2) +
          ' pp difference between the tiers in view is a comparison, not a saving.';
      })()
    ];
  }
  window.SHELL.render({ active: 5, insights: insights() });
  buildKpis();
  E.buildFilters('filterbar', st, render, FILTERS);
  render();
  window.addEventListener('resize', function () {
    ['c5-tier', 'c5-policy', 'c5-reskill', 'c5-wage', 'c5-wageinc', 'c5-explains'].forEach(function (id) {
      const gd = document.getElementById(id);
      if (gd && gd.data) Plotly.Plots.resize(gd);
    });
  });
})();
