/* Shared shell: sidebar (brand, page nav, key insights) + icon set */
(function () {
  'use strict';
  const LOGO =
    '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#f7d08a"/><stop offset="1" stop-color="#d99433"/></linearGradient></defs>' +
    '<circle cx="32" cy="32" r="22" fill="none" stroke="url(#lg)" stroke-width="2.6"/>' +
    '<ellipse cx="32" cy="32" rx="9.5" ry="22" fill="none" stroke="url(#lg)" stroke-width="1.6" opacity=".85"/>' +
    '<path d="M10 32h44M13 21h38M13 43h38" stroke="url(#lg)" stroke-width="1.4" opacity=".55" fill="none"/>' +
    '<g stroke="#5fb4f5" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M32 14h12"/><path d="M32 24h9"/><path d="M32 34h13"/></g>' +
    '<g fill="#5fb4f5"><circle cx="47" cy="14" r="3.1"/><circle cx="44" cy="24" r="3.1"/><circle cx="48" cy="34" r="3.1"/></g>' +
    '<g fill="#0a2344"><circle cx="47" cy="14" r="1.2"/><circle cx="44" cy="24" r="1.2"/><circle cx="48" cy="34" r="1.2"/></g></svg>';

  const ICON = {
    bars: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20V9M9.3 20V4M14.7 20v-7M20 20v-4"/></svg>',
    risk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 20h18"/><path d="M6 20V11l4-5 4 5v9"/><path d="M16 20V8h4v12"/></svg>',
    geo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l7 3v5.5c0 4.3-2.9 7.6-7 9.5-4.1-1.9-7-5.2-7-9.5V6l7-3z"/><path d="M12 8.5v6M9.5 11h5"/></svg>',
    gender: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="10" r="2.6"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M15.5 14.2c2.6.1 4.6 2 4.6 4.8"/></svg>',
    skills: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14.5 4.5a4.5 4.5 0 00-5.7 5.7l-5 5a2 2 0 002.8 2.8l5-5a4.5 4.5 0 005.7-5.7l-2.6 2.6-2.2-.6-.6-2.2 2.6-2.6z"/></svg>',
    tools: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 17l4.5-6 3.5 3 3-4.5L20 14"/><circle cx="17.5" cy="6.5" r="1.8"/><path d="M3 20h18"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 17l5-6 4 3.5L21 5"/></svg>',
    brief: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="7.5" width="18" height="12" rx="2"/><path d="M9 7.5V5.8A1.8 1.8 0 0110.8 4h2.4A1.8 1.8 0 0115 5.8v1.7M3 12.5h18"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg>',
    trend: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M4 17l5.5-5.5 3.5 3L20 7"/><path d="M20 11.5V7h-4.5"/></svg>',
    people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="9" cy="8.5" r="3"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M3.5 18.5c0-2.9 2.4-5 5.5-5s5.5 2.1 5.5 5"/><path d="M15.2 14.1c2.6.2 4.4 2.1 4.4 4.4"/></svg>',
    robot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4.5" y="8" width="15" height="11" rx="3"/><circle cx="9.2" cy="13" r="1.4" fill="currentColor" stroke="none"/><circle cx="14.8" cy="13" r="1.4" fill="currentColor" stroke="none"/><path d="M12 8V5.2M9.5 5h5M2.5 12v3M21.5 12v3M9.5 16.4h5"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 4.5l8.5 15h-17l8.5-15z"/><path d="M12 10v4.2M12 16.8v.6"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M9.5 9.5v10M15 9.5v10"/></svg>',
    scatter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="7" cy="16" r="1.9"/><circle cx="12.5" cy="9" r="1.9"/><circle cx="18" cy="14" r="1.9"/><circle cx="16" cy="5.5" r="1.6"/></svg>',
    tree: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="4" width="8" height="16" rx="1.6"/><rect x="13" y="4" width="7.5" height="7" rx="1.6"/><rect x="13" y="12.5" width="7.5" height="7.5" rx="1.6"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8.4"/><path d="M3.6 12h16.8M12 3.6c2.4 2.6 2.4 14.2 0 16.8M12 3.6c-2.4 2.6-2.4 14.2 0 16.8"/></svg>',
    coin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><ellipse cx="12" cy="7.5" rx="7" ry="3"/><path d="M5 7.5v9c0 1.7 3.1 3 7 3s7-1.3 7-3v-9"/><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5v-15z"/><path d="M4 20.5A2.5 2.5 0 016.5 18H20"/></svg>',
    scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 4v16M7 20h10"/><path d="M4 8h16M4 8l-2.5 5h5L4 8zM20 8l-2.5 5h5L20 8z"/></svg>',
    eg: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5.2" width="19" height="4.6" fill="#ce1126"/><rect x="2.5" y="9.8" width="19" height="4.4" fill="#f7f3e8"/><rect x="2.5" y="14.2" width="19" height="4.6" fill="#111"/><path d="M12 10.4l1.15 1.35-1.15 1.7-1.15-1.7z" fill="#c8a13a"/></svg>',
    drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3.5s5.5 6 5.5 10a5.5 5.5 0 11-11 0C6.5 9.5 12 3.5 12 3.5z"/></svg>'
  };
  window.ICONS = ICON;
  ICON.eg = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5.2" width="19" height="4.6" fill="#ce1126"/><rect x="2.5" y="9.8" width="19" height="4.4" fill="#f7f3e8"/><rect x="2.5" y="14.2" width="19" height="4.6" fill="#111"/><path d="M12 10.4l1.15 1.35-1.15 1.7-1.15-1.7z" fill="#c8a13a"/></svg>';


  const NAV = [
    { n: 1, label: '1. Global Overview', file: 'index.html', ico: 'bars' },
    { n: 2, label: '2. Industry & Risk', file: 'industry-risk.html', ico: 'risk' },
    { n: 3, label: '3. Geo & Egypt', file: 'geo-egypt.html', ico: 'geo' },
    { n: 4, label: '4. Gender', file: 'gender.html', ico: 'gender' },
    { n: 5, label: '5. Skills & Policy', file: 'skills-policy.html', ico: 'skills' },
    { n: 6, label: '6. Tools & Layoffs', file: 'tools-layoffs.html', ico: 'tools' }
  ];

const CREDIT_LINKS =
    '<a href="https://www.linkedin.com/in/mostafa-moham-ed" target="_blank" rel="noopener noreferrer">LinkedIn</a>' +
    '<span class="dot">·</span>' +
    '<a href="https://mostafa-qayed.github.io/mostafa-qayed/" target="_blank" rel="noopener noreferrer">Portfolio</a>';
  const CREDIT_SRC = 'Data: Kaggle dataset. AI-generated values, modelled on real research.';
  const SKYLINE =
    '<svg class="skyline" viewBox="0 0 240 74" preserveAspectRatio="none" aria-hidden="true">' +
    '<defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f7fc4" stop-opacity=".55"/><stop offset="1" stop-color="#0b2547" stop-opacity=".1"/></linearGradient></defs>' +
    '<g fill="url(#skyG)"><rect x="6" y="44" width="14" height="30"/><rect x="24" y="34" width="10" height="40"/><rect x="38" y="50" width="12" height="24"/>' +
    '<rect x="54" y="26" width="12" height="48"/><rect x="70" y="40" width="9" height="34"/><rect x="84" y="18" width="14" height="56"/>' +
    '<rect x="102" y="46" width="10" height="28"/><rect x="116" y="30" width="13" height="44"/><rect x="133" y="42" width="9" height="32"/>' +
    '<rect x="146" y="22" width="11" height="52"/><rect x="161" y="48" width="14" height="26"/><rect x="179" y="36" width="10" height="38"/>' +
    '<rect x="193" y="52" width="12" height="22"/><rect x="209" y="44" width="9" height="30"/><rect x="222" y="50" width="12" height="24"/></g>' +
    '<g fill="#e8b04a"><rect x="150" y="52" width="5" height="12" opacity=".9"/><rect x="158" y="44" width="5" height="20" opacity=".9"/>' +
    '<rect x="166" y="36" width="5" height="28" opacity=".9"/><rect x="174" y="28" width="5" height="36" opacity=".95"/></g>' +
    '<path d="M150 50l8-8 8-9 8-10" stroke="#f7d08a" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
    '<path d="M168 22h7v7" stroke="#f7d08a" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>';

  function render(cfg) {
    const aside = document.getElementById('sidebar');
    if (!aside) return;
    const nav = NAV.map(it => {
      const ico = '<span class="ico">' + ICON[it.ico] + '</span>';
      const label = '<span>' + it.label + '</span>';
      if (it.n === cfg.active) return '<span class="nav-item is-active" aria-current="page">' + ico + label + '</span>';
      if (it.file) return '<a class="nav-item" href="' + it.file + '">' + ico + label + '</a>';
      return '<a class="nav-item is-soon" href="#" data-soon="' + it.n + '">' + ico + label + '</a>';
    }).join('');
    const ins = cfg.insights || [];
    aside.innerHTML =
      '<div class="brand">' + LOGO +
      '<h1>AI Workforce<br>Displacement</h1>' +
      '<p class="sub">2020 – 2026 · <span>' + (window.AWD ? window.AWD.meta.countries : 80) + '</span> Countries<br>' +
      '<span>' + (window.AWD ? window.AWD.meta.sectors : 10) + '</span> Sectors</p></div>' +
      '<nav class="nav" aria-label="Report pages">' + nav + '</nav>' +
      '<div class="insights"><h2>' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.5 10.9c.6.4.9 1.1.9 1.8V16h5.2v-.3c0-.7.3-1.4.9-1.8A6 6 0 0012 3z"/></svg>' +
      'Key Insights</h2><div class="rule"></div><div id="insPs">' +
      ins.map((p, i) => '<p' + (i === 0 ? ' class="lead"' : '') + '>' + p + '</p>' + (i === 0 ? '<div class="rule"></div>' : '')).join('') +
      '</div>' + SKYLINE + '</div>';
    pageMenu(cfg, aside);
    topCredit();
    aside.querySelectorAll('.is-soon').forEach(a => {
      a.addEventListener('click', ev => {
        ev.preventDefault();
        const t = document.getElementById('toast');
        if (t) { t.textContent = 'Page ' + a.dataset.soon + ' is next — this mockup batch is still coming in.'; t.classList.add('on'); clearTimeout(window.__tt); window.__tt = setTimeout(() => t.classList.remove('on'), 2400); }
      });
    });
  }
  /* ---------- credit block, top right of the page on wide screens ---------- */
  function topCredit() {
    const hero = document.querySelector('.hero');
    if (!hero || hero.querySelector('.topcredit')) return;
    const tc = document.createElement('div');
    tc.className = 'topcredit';
    tc.innerHTML = '<p class="tc-by">Built by <b>Mostafa Mohamed</b></p>' +
      '<p class="tc-links">' + CREDIT_LINKS + '</p>' +
      '<p class="tc-src">' + CREDIT_SRC + '</p>';
    hero.appendChild(tc);
  }

  /* ---------- fixed page menu (narrow screens) ---------- */
  const BURGER =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M4 7h16M4 12h16M4 17h16"/></svg>';

  function pageMenu(cfg, aside) {
    if (document.getElementById('navburger')) return;
    const brand = aside.querySelector('.brand');
    if (!brand) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'navburger';
    btn.className = 'navburger';
    btn.setAttribute('aria-label', 'Page menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'navsheet');
    btn.innerHTML = BURGER;
    brand.appendChild(btn);

    const scrim = document.createElement('div');
    scrim.id = 'navscrim';
    scrim.className = 'navscrim';

    const sheet = document.createElement('nav');
    sheet.id = 'navsheet';
    sheet.className = 'navsheet';
    sheet.setAttribute('aria-label', 'Report pages');
    sheet.setAttribute('aria-hidden', 'true');
    sheet.innerHTML = '<div class="navsheet-hd">Report pages</div>' + NAV.map(it => {
      const ico = '<span class="ico">' + ICON[it.ico] + '</span>';
      const cls = 'navsheet-item' + (it.n === cfg.active ? ' is-active' : '');
      if (it.n === cfg.active) {
        return '<span class="' + cls + '" aria-current="page">' + ico + '<span>' + it.label + '</span></span>';
      }
      return '<a class="' + cls + '" href="' + it.file + '">' + ico + '<span>' + it.label + '</span></a>';
    }).join('') +
      '<div class="navsheet-ft">' +
        '<p class="ns-by">Built by <b>Mostafa Mohamed</b></p>' +
        '<p class="ns-links">' + CREDIT_LINKS + '</p>' +
        '<p class="ns-src">' + CREDIT_SRC + '</p>' +
      '</div>';

    document.body.appendChild(scrim);
    document.body.appendChild(sheet);

    const open = () => {
      if (window.innerWidth > 1080) return;
      sheet.classList.add('on'); scrim.classList.add('on');
      sheet.setAttribute('aria-hidden', 'false');
      btn.setAttribute('aria-expanded', 'true');
    };
    const close = () => {
      sheet.classList.remove('on'); scrim.classList.remove('on');
      sheet.setAttribute('aria-hidden', 'true');
      btn.setAttribute('aria-expanded', 'false');
    };
    btn.addEventListener('click', ev => {
      ev.stopPropagation();
      if (sheet.classList.contains('on')) close(); else open();
    });
    scrim.addEventListener('click', close);
    sheet.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape') close(); });
    window.addEventListener('resize', () => { if (window.innerWidth > 1080) close(); });
  }

  function setInsights(list) {
    const host = document.getElementById('insPs');
    if (!host) return;
    host.innerHTML = (list || []).map((p, i) => '<p' + (i === 0 ? ' class="lead"' : '') + '>' + p + '</p>' + (i === 0 ? '<div class="rule"></div>' : '')).join('');
  }
  window.SHELL = { render: render, ICON: ICON, NAV: NAV, setInsights: setInsights };
})();
