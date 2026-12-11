# TerraSense — Forest Intelligence Platform

> 🏆 Award-winning project, built in **one week** during the **Bauhaus-Universität Weimar** spring school course
> *"Are you an Europreneur? Startup Challenge Weimar"*

**[Open the live demo](https://fabianhaxhiaj22.github.io/TerraSence/)**

TerraSense is an AI-powered forest monitoring platform focused on bark beetle risk detection in Thuringia, Germany. It fuses satellite imagery, IoT sensor data, and citizen observations into a single real-time dashboard that predicts forest threats weeks before they become disasters.

---

## Run it

The live demo is at **https://fabianhaxhiaj22.github.io/TerraSence/**. To run it locally, open `index.html` in any modern browser. There's no server, build step or API key.

---

## Pages

| File | Description |
|---|---|
| `index.html` | Landing page — product pitch, pipeline, proof |
| `dashboard.html` | Interactive monitoring dashboard (map, alerts, AI predictions) |
| `analytics.html` | AI analytics engine with threat matrix and sector deep-links |
| `community.html` | Citizen science hub with Guardian ranks and leaderboard |
| `pricing.html` | Pricing tiers (Community / Professional / Enterprise / Government) |
| `about.html` | Team and project story |
| `contact.html` | Contact form |
| `contribute.html` | How to submit field observations |
| `beetle-info.html` | Bark beetle biology and threat reference |

---

## Features

- **Interactive Leaflet.js map** — centered on Thuringia with:
  - Forest health (NDVI) polygon overlays
  - Bark beetle risk zones, colour-coded by severity
  - Dryad IoT sensor markers and weather stations
  - Citizen science report pins
  - Collapsible layer toggle panel (state persisted across sessions)
- **Live alert feed** with simulated real-time updates
- **AI risk prediction panel** — 14-day outlook per forest sector
- **Analytics dashboard** — threat matrix, cross-source correlation, sector deep-links back to the map
- **Community platform** — Forest Guardian rank system, achievement badges, leaderboard, reward partners
- **Light / dark mode** toggle, persisted in localStorage
- **Fully mobile-responsive** — hamburger nav, bottom tab bar on dashboard, collapsible panels
- **Security hardened** — Netlify `_headers` (CSP, X-Frame-Options, nosniff), SRI hashes on all CDN scripts

---

## Simulated Data Sources

All data is fabricated for demo purposes, using real Thuringian place names and plausible coordinates:

| Source | What it simulates |
|---|---|
| Copernicus Sentinel-2 | NDVI forest health readings |
| Dryad IoT Network | In-forest sensor readings (temperature, humidity, smoke) |
| EFFIS | Fire danger index |
| DWD | Weather station data |
| OroraTech | Satellite thermal coverage |
| Citizen reports | Field observations submitted via the community platform |

---

## Tech Stack

- **Vanilla HTML, CSS, JavaScript** — no frameworks, no build tools
- **Leaflet.js 1.9.4** (via CDN with SRI integrity hash)
- **Chart.js 4.4.1** (via CDN with SRI integrity hash)
- **Google Fonts** — DM Serif Display + DM Sans
- Opens directly in browser — no server needed

---

## Project Structure

```
terrasense/
├── index.html
├── dashboard.html
├── analytics.html
├── community.html
├── pricing.html
├── about.html
├── contact.html
├── contribute.html
├── beetle-info.html
├── _headers            ← Netlify security headers
├── css/
│   ├── main.css        ← Shared design tokens and components
│   ├── landing.css     ← All public-facing pages
│   └── dashboard.css   ← Dashboard and analytics layout
└── js/
    ├── data.js         ← All simulated Thuringia data
    ├── map.js          ← Leaflet map initialisation and layer logic
    ├── alerts.js       ← Alert feed and right-panel rendering
    ├── charts.js       ← AI prediction bar charts
    ├── analytics.js    ← Analytics page logic
    └── nav.js          ← Mobile hamburger menu toggle
```

---

## Changelog

- **v0.9.0** — Collapsible map layers panel (desktop + mobile), mobile home button, security audit
- **v0.8.0** — Full mobile responsiveness overhaul, hamburger nav, dashboard bottom tab bar, Netlify security headers, SRI hashes on CDN scripts
- **v0.7.0** — Final design polish, pricing card fix, community centering, presentation-ready build
- **v0.6.0** — Community page, Forest Guardian ranks, achievement badges, leaderboard, reward partners, contribute page, bark beetle info page
- **v0.5.0** — Complete design overhaul, light/dark mode, pricing page, about page, contact page, unified colour system
- **v0.4.0** — Analytics page, AI prediction engine, threat matrix, cross-source correlation
- **v0.3.0** — View-based navigation, fire risk, drought monitor, satellite coverage
- **v0.2.0** — Map with NDVI polygons, beetle risk zones, sensor markers, alerts feed, AI predictions
- **v0.1.0** — Initial project structure, landing page, dashboard layout

---

*TerraSense © 2026 — Built in one week at Bauhaus-Universität Weimar*
*"Are you an Europreneur? Startup Challenge Weimar"*
