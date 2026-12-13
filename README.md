# AI Workforce Displacement — six-page dashboard

A static rebuild of the Power BI report as plain HTML, CSS and JavaScript with Plotly for the charts.
No framework, no build step, no server.

## Run it

Open `index.html` in a browser. Everything else loads from the same folder.

## Pages

| File                 | Page               |
| -------------------- | ------------------ |
| `index.html`         | 1. Global Overview |
| `industry-risk.html` | 2. Industry & Risk |
| `geo-egypt.html`     | 3. Geo & Egypt     |
| `gender.html`        | 4. Gender          |
| `skills-policy.html` | 5. Skills & Policy |
| `tools-layoffs.html` | 6. Tools & Layoffs |

The sidebar navigates between them.

## Structure

- `assets/style.css` — the whole design, one stylesheet.
- `assets/data.js` — the precomputed cube: one row per country x sector x year with the sums and counts
  every measure needs, plus a quarter-level cube for the time series. 20,800 source records.
- `assets/core.js` — filter state, aggregation, chart builders, KPI cards.
- `assets/shell.js` — sidebar, page nav, key-insights panel.
- `assets/p1.js` … `p6.js` — one script per page.
- `assets/p1-data.js` — the small cube page 1 uses on its own.

## Numbers

Every figure is computed from the workbook (`ai_workforce_displacement_globa`, 20,800 rows), using the
DAX measures from the .pbit: plain AVERAGE over the records in view, Before/After split on
`year*10+quarter <= 20224`, Replacement Ratio = Avg New Roles / Avg Displaced, and so on.
The headline values are Workforce Displaced 5.62%, New Roles Created 3.56%, Net Change -2.05%,
Replacement Ratio 63.45%, AI Adoption Index 69.21%.

## Interactions

- KPI cards flip on hover (tap on touch) to show the detail behind the number.
- Every chart has hover tooltips with the value.
- Click a bar, point, column or table row to filter the rest of the page; click it again to clear.
- Charts animate in on load. `prefers-reduced-motion` is respected.
