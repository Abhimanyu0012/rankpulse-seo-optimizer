# RankPulse v2.0 — 2026 SEO Keyword Intelligence & GEO Optimizer

A client-side **SEO & Generative Engine Optimization (GEO) Workbench** built for Indian D2C brands, B2B SaaS teams, and local service businesses.

- **Live Web App (GitHub Pages):** https://abhimanyu0012.github.io/rankpulse-seo-optimizer/
- **GitHub Repository:** https://github.com/Abhimanyu0012/rankpulse-seo-optimizer
- **Author Portfolio:** https://abhimanyu0012.github.io/abhimanyu-portfolio/

---

## Problem Being Solved

In 2026, ~68% of Google searches end without a click, and AI Overviews compress traditional Position #1 organic CTR from **22.6% down to ~3.6%** on informational queries. RankPulse helps marketers avoid zero-click traps and marketplace-walled head terms, mine striking-distance Google Search Console queries (Positions 8–20), and audit pages for modern GEO + Core Web Vitals readiness.

## Main Features

1. **SEO Overview Dashboard** — Live **SVG Keyword Opportunity Chart (KD vs. ICE Score)** and **GEO & Page Audit Breakdown** (`/40` On-Page, `/25` GEO Citation, `/35` CWV & E-E-A-T).
2. **Keyword Finder & Zero-Click Trap Filter** — ICE-scored keyword matrix across 5 verticals with Cluster + Search Intent filters, clearly distinguishing `Directional Estimate` heuristics from `Measured` data.
3. **Google Search Console CSV Quick-Win Miner** — Upload `.csv` exports (`Top queries,Clicks,Impressions,CTR,Position`) or paste rows (handles quoted commas) to surface Positions 8–20 quick wins and flag zero-click traps.
4. **Brand SEO Playbooks (What Works vs. What Fails)** — Real keyword & architecture patterns from Minimalist, Nykaa, HealthifyMe, Zoho, Lenskart, and Local Service/AutoCare, plus 2026 SEO myths debunked.
5. **On-Page, GEO Audit & Historical Comparison** — Live SERP snippet preview, `/100` score ring, `localStorage` audit snapshots with baseline-to-current score deltas, and CSV / PDF exports.
6. **2026 CTR Curve & Update Radar** — Interactive AI Overview CTR traffic estimator and verified 2026 Google Search Status Dashboard Core & Spam update timeline.

## Screenshot

![RankPulse v2.0 SEO Overview Dashboard](docs/screenshot.png)

## Technology Stack

- **Frontend:** Vanilla HTML5, CSS3 (Dark Navy + Blue/Cyan SaaS sidebar system with Light/Dark toggle, `Plus Jakarta Sans`, `Inter`, `JetBrains Mono`), Vanilla JS, inline SVG charts.
- **Core Engine:** Pure UMD scoring, CSV parsing, and keyword engine (`seo-engine.js`).
- **Testing:** Built-in Node.js (`>=18`) test runner (`node --test`).

## Architecture

- `seo-engine.js` — Pure `parseGscCsv`, `generateKeywordMatrix`, `scorePageAudit`, and `estimateAioTraffic` functions.
- `seo-data.js` — Vertical modifier templates, 6 brand playbooks, 2026 CTR curve (FirstPageSage/Backlinko synthesis), and verified 2026 Google updates.
- `app.js` — UI state binding, SVG visualizations, FileReader CSV upload, and `localStorage` audit history.
- `index.html` & `styles.css` — Responsive sidebar layout and print stylesheet.
- `test/seo-engine.test.js` — Automated unit test suite.

## Installation & Usage

```bash
git clone https://github.com/Abhimanyu0012/rankpulse-seo-optimizer.git
cd rankpulse-seo-optimizer

# Serve locally
python -m http.server 8766
```

Open `http://localhost:8766` in your browser, enter a seed keyword or upload a GSC `Queries.csv` export, audit your landing page copy, and export CSV/PDF reports.

## Testing

```bash
npm test
```

Runs `node --test test/seo-engine.test.js` (5/5 tests passing: quoted GSC CSV header parsing, malformed/empty CSV rejection, cluster + intent filtering, empty-body 0 GEO score vs. 100/100 optimized draft, and AIO traffic bounds).

## Calculation Methodology

- **ICE Priority Score:** `Math.round((Impact * Confidence * Ease) / 10)` (`0–100` heuristic for prioritizing commercial/GEO modifiers; informational traps are marked `SKIP`).
- **On-Page & GEO Audit (`/100`):** Title Tag (`15`), Meta Description (`10`), H1 & Clean URL Slug (`15`), GEO / AI Overview Scannable Structure (`25`, `0` if body is empty), and Core Web Vitals (`LCP ≤ 2.5s`, `INP ≤ 200ms`, `CLS ≤ 0.1`) + Schema + Canonical + E-E-A-T (`35`).
- **GSC Quick Wins:** Filters non-trap queries ranking at Positions `7.5–20` sorted by impression volume.

## Data Storage & Privacy

Uploaded GSC CSVs and saved audit snapshots (`rankpulse_audit_history_v1`) remain strictly inside your browser. No data is sent to external servers.

## Current Limitations

- Keyword Difficulty (KD) and ICE scores in the Keyword Finder are **directional estimates**, not live Google Keyword Planner or Ahrefs API pulls. Always verify live search volume in Google Keyword Planner (India filter) or Google Search Console.
- Google Search Status Dashboard dates are verified as of **Dec 20, 2026**; re-check the live dashboard for newer updates.

## Future Roadmap

- Multi-page bulk URL/CSV sitemap auditing.
- Side-by-side competitor SERP heading & schema gap checklist.
