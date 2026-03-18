# TerraSense

**Forest Intelligence Platform — Bark Beetle Risk Monitoring for Thuringia, Germany**

Built for the Bauhaus-Universität Weimar Smart Forest Monitoring Challenge.

## Quick Start

Open `index.html` in any modern browser. No server, no build step, no API keys required.

## Pages

- **`index.html`** — Landing page explaining the product and problem
- **`dashboard.html`** — Interactive monitoring dashboard with live map, alerts, and AI predictions

## Features

- Interactive Leaflet.js map centered on Thuringia with:
  - Forest health (NDVI) polygon overlays
  - Bark beetle risk zones (color-coded by severity)
  - Simulated IoT sensor markers (Dryad sensors + weather stations)
  - Citizen science report pins
  - Layer toggle controls
- Live alert feed with simulated real-time updates
- AI risk prediction panel (14-day outlook per forest sector)
- Citizen report cards with verification status
- Data source connection status panel

## Data Sources (Simulated)

All data is simulated for demo purposes but based on realistic coordinates and conditions for Thuringia:
- Copernicus Sentinel-2 NDVI readings
- Dryad IoT forest sensor network
- EFFIS fire danger index
- DWD weather station data
- Citizen observation reports

## Tech Stack

Vanilla HTML · CSS (Grid + Flexbox) · JavaScript · Leaflet.js (CDN) · Google Fonts

## Changelog

- **v0.7.0** — Final design polish, pricing fix, community centering, presentation-ready build
- **v0.6.0** — Community page with Forest Guardian ranks, achievement badges, leaderboards, reward partners, contribute page, bark beetle info page, bug fixes
- **v0.5.0** — Complete design overhaul, light/dark mode toggle, pricing page, about page, contact page, unified color system
- **v0.4.0** — Analytics page with AI prediction engine, threat matrix, cross-source correlation visualization
- **v0.3.0** — View-based navigation with fire risk, drought monitor, and satellite coverage
- **v0.2.0** — Map with forest health polygons, beetle risk zones, sensor markers, alerts feed, AI predictions
- **v0.1.0** — Initial project structure, landing page, dashboard layout

---

*TerraSense © 2026 | Bauhaus-Universität Weimar | Smart Forest Monitoring Challenge*
