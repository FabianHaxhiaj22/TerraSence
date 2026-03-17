# TerraSense — Forest Intelligence Platform

## Project Context

TerraSense is a university startup competition demo for the **Bauhaus-Universität Weimar Smart Forest Monitoring Challenge**. It is a forest intelligence platform focused on monitoring bark beetle risk in **Thuringian forests**, Germany.

## Tech Stack

- **Vanilla HTML, CSS, JavaScript only** — no React, no frameworks, no build tools
- **Leaflet.js** (via CDN) for interactive maps
- **Google Fonts**: DM Serif Display (headings), DM Sans (body)
- Opens directly in browser — no server needed

## Project Structure

```
terrasense/
├── index.html          Landing page (startup marketing)
├── dashboard.html      Main product demo (bark beetle monitoring)
├── css/
│   ├── main.css        Shared styles, design tokens, components
│   ├── landing.css     Landing page-specific styles
│   └── dashboard.css   Dashboard-specific styles
├── js/
│   ├── data.js         All simulated data for Thuringia (coordinates, sensors, alerts)
│   ├── map.js          Leaflet map initialization and all layer logic
│   ├── alerts.js       Alert feed simulation and update logic
│   └── charts.js       AI prediction bar charts and data visualizations
├── CLAUDE.md           This file
├── .gitignore
└── README.md
```

## Design System

| Token        | Value     | Use                           |
|-------------|-----------|-------------------------------|
| Primary     | #1B4332   | Dark forest green, sidebar, headings |
| Secondary   | #2D6A4F   | Medium green, hover states    |
| Accent      | #52B788   | Bright green, CTAs, highlights |
| Light       | #D8F3DC   | Pale green, backgrounds       |
| Surface     | #F0FFF4   | Almost-white green, card backgrounds |
| Danger      | #DC2626   | Red — critical alerts         |
| Warning     | #D97706   | Amber — medium risk           |
| Text        | #1F2937   | Near-black body text          |
| Muted       | #6B7280   | Gray — secondary text         |

- Fonts: `'DM Serif Display', serif` for headings, `'DM Sans', sans-serif` for body
- Border radius: 12px cards, 8px buttons
- Style: Clean modern SaaS (Linear.app / Vercel aesthetic)

## Important Notes

- **No API keys, no backend, no server** — everything runs client-side
- All data is simulated but realistic for Thuringia (real place names, plausible coordinates)
- This is a **competition demo** — polish and professionalism matter
- All forest parcels, sensor readings, and alerts are fabricated for demo purposes
- Bauhaus-Universität Weimar branding appears in the footer
