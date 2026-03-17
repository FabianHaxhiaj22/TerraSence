/* =====================================================
   TerraSense — data.js
   All simulated data for Thuringia, Germany.
   Realistic place names, coordinates, and sensor readings.
   NO external APIs — everything is fabricated for demo.
   ===================================================== */

// ── Forest health polygons (NDVI overlays) ────────────────
// coords: array of [lat, lng] pairs forming a polygon
const FOREST_PARCELS = [
  {
    id: 'TH-01',
    name: 'Hainich National Park',
    ndvi: 0.78,
    health: 'healthy',
    area_ha: 7513,
    dominant_species: 'European Beech',
    last_satellite: '2026-03-16',
    risk_level: 'Low',
    coords: [
      [51.02, 10.26], [51.02, 10.48], [51.14, 10.48], [51.14, 10.26]
    ]
  },
  {
    id: 'TH-03-CRIT',
    name: 'Thuringian Forest South — Critical Zone',
    ndvi: 0.29,
    health: 'critical',
    area_ha: 12500,
    dominant_species: 'Norway Spruce',
    last_satellite: '2026-03-16',
    risk_level: 'Critical',
    coords: [
      [50.48, 10.55], [50.48, 10.92], [50.64, 10.92], [50.64, 10.55]
    ]
  },
  {
    id: 'TH-03-STRESS',
    name: 'Thuringian Forest South — Stressed Zone',
    ndvi: 0.38,
    health: 'stressed',
    area_ha: 8700,
    dominant_species: 'Norway Spruce / Scots Pine',
    last_satellite: '2026-03-16',
    risk_level: 'High',
    coords: [
      [50.60, 10.88], [50.60, 11.05], [50.74, 11.05], [50.74, 10.88]
    ]
  },
  {
    id: 'TH-04',
    name: 'Ilmenau Forest Region',
    ndvi: 0.42,
    health: 'stressed',
    area_ha: 5800,
    dominant_species: 'Norway Spruce',
    last_satellite: '2026-03-16',
    risk_level: 'High',
    coords: [
      [50.63, 10.84], [50.63, 10.98], [50.74, 10.98], [50.74, 10.84]
    ]
  },
  {
    id: 'TH-05',
    name: 'Schwarza Valley Forest',
    ndvi: 0.57,
    health: 'moderate',
    area_ha: 4200,
    dominant_species: 'Mixed: Spruce / Beech',
    last_satellite: '2026-03-16',
    risk_level: 'Moderate',
    coords: [
      [50.56, 11.09], [50.56, 11.26], [50.70, 11.26], [50.70, 11.09]
    ]
  },
  {
    id: 'TH-06',
    name: 'Saalfeld Forest District',
    ndvi: 0.61,
    health: 'moderate',
    area_ha: 5100,
    dominant_species: 'Mixed: Beech / Oak / Spruce',
    last_satellite: '2026-03-15',
    risk_level: 'Moderate',
    coords: [
      [50.58, 11.27], [50.58, 11.46], [50.74, 11.46], [50.74, 11.27]
    ]
  },
  {
    id: 'TH-07',
    name: 'Kyffhäuser Forest',
    ndvi: 0.81,
    health: 'healthy',
    area_ha: 5400,
    dominant_species: 'Mixed Broadleaf',
    last_satellite: '2026-03-15',
    risk_level: 'Low',
    coords: [
      [51.31, 10.94], [51.31, 11.17], [51.44, 11.17], [51.44, 10.94]
    ]
  },
  {
    id: 'TH-08',
    name: 'Jena City Forest & Saale Slopes',
    ndvi: 0.63,
    health: 'moderate',
    area_ha: 3200,
    dominant_species: 'Oak / Hornbeam / Scots Pine',
    last_satellite: '2026-03-15',
    risk_level: 'Moderate',
    coords: [
      [50.87, 11.49], [50.87, 11.67], [50.99, 11.67], [50.99, 11.49]
    ]
  },
  {
    id: 'TH-09',
    name: 'Harz Edge Forest — North Thuringia',
    ndvi: 0.44,
    health: 'stressed',
    area_ha: 6100,
    dominant_species: 'Norway Spruce / Fir',
    last_satellite: '2026-03-14',
    risk_level: 'High',
    coords: [
      [51.40, 10.63], [51.40, 10.87], [51.53, 10.87], [51.53, 10.63]
    ]
  }
];

// ── Bark beetle risk zones ─────────────────────────────────
const BEETLE_RISK_ZONES = [
  {
    id: 'BZ-01',
    name: 'Thuringian Forest South',
    lat: 50.58, lng: 10.75,
    risk: 'critical',
    riskPct: 89,
    radius: 8000,
    color: '#DC2626',
    fillColor: 'rgba(220,38,38,0.18)',
    description: 'Active outbreak — 12,500 ha affected. Mass breeding event confirmed by aerial survey and pheromone traps.',
    area_ha: 12500,
    last_survey: '2026-03-15'
  },
  {
    id: 'BZ-02',
    name: 'Hainich Edge Zone',
    lat: 51.05, lng: 10.45,
    risk: 'high',
    riskPct: 72,
    radius: 5000,
    color: '#EA580C',
    fillColor: 'rgba(234,88,12,0.16)',
    description: 'Beetle galleries detected — 3,200 ha at risk. Trap catches 4× above seasonal average.',
    area_ha: 3200,
    last_survey: '2026-03-14'
  },
  {
    id: 'BZ-03',
    name: 'Near Ilmenau',
    lat: 50.70, lng: 10.90,
    risk: 'high',
    riskPct: 58,
    radius: 6000,
    color: '#EA580C',
    fillColor: 'rgba(234,88,12,0.14)',
    description: 'Stress indicators rising — 5,800 ha monitored. Citizen reports confirmed gallery sightings.',
    area_ha: 5800,
    last_survey: '2026-03-13'
  },
  {
    id: 'BZ-04',
    name: 'Schwarza Valley',
    lat: 50.62, lng: 11.15,
    risk: 'medium',
    riskPct: 45,
    radius: 4000,
    color: '#D97706',
    fillColor: 'rgba(217,119,6,0.14)',
    description: 'Early warning — 2,100 ha watch zone. Moisture deficit increasing susceptibility.',
    area_ha: 2100,
    last_survey: '2026-03-12'
  },
  {
    id: 'BZ-05',
    name: 'Saalfeld Monitoring Zone',
    lat: 50.64, lng: 11.33,
    risk: 'medium',
    riskPct: 31,
    radius: 3500,
    color: '#D97706',
    fillColor: 'rgba(217,119,6,0.12)',
    description: 'Monitoring — 1,500 ha. Low-level activity. Increased survey frequency.',
    area_ha: 1500,
    last_survey: '2026-03-11'
  }
];

// ── Dryad IoT sensors ──────────────────────────────────────
const DRYAD_SENSORS = [
  {
    id: 'TH-001', lat: 50.60, lng: 10.72,
    temp: 19.2, humidity: 58, co_ppm: 0.3,
    status: 'Normal', status_level: 'ok',
    battery: 84, last_update: '3 min ago'
  },
  {
    id: 'TH-007', lat: 50.55, lng: 10.85,
    temp: 22.1, humidity: 41, co_ppm: 0.8,
    status: 'Warning — low humidity', status_level: 'warning',
    battery: 71, last_update: '2 min ago'
  },
  {
    id: 'TH-012', lat: 51.06, lng: 10.40,
    temp: 17.8, humidity: 67, co_ppm: 0.2,
    status: 'Normal', status_level: 'ok',
    battery: 92, last_update: '4 min ago'
  },
  {
    id: 'TH-019', lat: 50.68, lng: 10.95,
    temp: 20.5, humidity: 49, co_ppm: 0.5,
    status: 'Elevated', status_level: 'warning',
    battery: 67, last_update: '5 min ago'
  },
  {
    id: 'TH-023', lat: 50.63, lng: 11.20,
    temp: 18.9, humidity: 61, co_ppm: 0.2,
    status: 'Normal', status_level: 'ok',
    battery: 88, last_update: '1 min ago'
  },
  {
    id: 'TH-031', lat: 51.35, lng: 11.08,
    temp: 16.7, humidity: 72, co_ppm: 0.1,
    status: 'Normal', status_level: 'ok',
    battery: 95, last_update: '6 min ago'
  },
  {
    id: 'TH-038', lat: 50.95, lng: 11.55,
    temp: 18.4, humidity: 64, co_ppm: 0.3,
    status: 'Normal', status_level: 'ok',
    battery: 79, last_update: '4 min ago'
  },
  {
    id: 'TH-044', lat: 50.72, lng: 10.60,
    temp: 21.8, humidity: 43, co_ppm: 1.2,
    status: 'Alert — smoke detected', status_level: 'critical',
    battery: 53, last_update: '1 min ago'
  },
  {
    id: 'TH-051', lat: 50.50, lng: 10.95,
    temp: 20.1, humidity: 52, co_ppm: 0.4,
    status: 'Normal', status_level: 'ok',
    battery: 81, last_update: '7 min ago'
  }
];

// ── Weather stations ───────────────────────────────────────
const WEATHER_STATIONS = [
  {
    id: 'WS-Erfurt', name: 'DWD Erfurt',
    lat: 50.98, lng: 11.03,
    temp: 21, humidity: 62, wind_kmh: 12, wind_dir: 'NW',
    precipitation_mm: 0, pressure_hpa: 1013, last_update: '30 min ago'
  },
  {
    id: 'WS-Suhl', name: 'DWD Suhl',
    lat: 50.61, lng: 10.69,
    temp: 18, humidity: 67, wind_kmh: 8, wind_dir: 'W',
    precipitation_mm: 0, pressure_hpa: 1015, last_update: '30 min ago'
  },
  {
    id: 'WS-Jena', name: 'DWD Jena',
    lat: 50.93, lng: 11.59,
    temp: 22, humidity: 58, wind_kmh: 15, wind_dir: 'SW',
    precipitation_mm: 0, pressure_hpa: 1012, last_update: '30 min ago'
  },
  {
    id: 'WS-Nordhausen', name: 'DWD Nordhausen',
    lat: 51.50, lng: 10.79,
    temp: 19, humidity: 70, wind_kmh: 10, wind_dir: 'N',
    precipitation_mm: 2, pressure_hpa: 1014, last_update: '30 min ago'
  },
  {
    id: 'WS-Gera', name: 'DWD Gera',
    lat: 50.88, lng: 12.08,
    temp: 20, humidity: 60, wind_kmh: 11, wind_dir: 'E',
    precipitation_mm: 0, pressure_hpa: 1013, last_update: '30 min ago'
  }
];

// ── Citizen reports ────────────────────────────────────────
const CITIZEN_REPORTS = [
  {
    id: 'CR-2026-0315',
    type: 'Bark Beetle Damage',
    short: 'Bark beetle exit holes on spruce',
    location: 'Thuringian Forest South',
    area: 'Thuringian Forest',
    lat: 50.59, lng: 10.78,
    description: 'Bark beetle exit holes on spruce trunk — estimated 20+ trees affected. Sawdust visible at base.',
    photo_emoji: '🌲', photo_bg: '#DCFCE7',
    status: 'verified', timestamp: '2h ago', severity: 'high'
  },
  {
    id: 'CR-2026-0314',
    type: 'Canopy Discoloration',
    short: 'Brown canopy patches from trail',
    location: 'Near Ilmenau — hiking trail km 14',
    area: 'Near Ilmenau',
    lat: 50.71, lng: 10.88,
    description: 'Brown canopy patches visible from hiking trail. Estimated 2–3 ha discoloration on spruce stand.',
    photo_emoji: '🍂', photo_bg: '#FEF3C7',
    status: 'verified', timestamp: '5h ago', severity: 'medium'
  },
  {
    id: 'CR-2026-0313',
    type: 'Dead Standing Timber',
    short: 'Dead timber, bark peeling',
    location: 'Hainich National Park — eastern edge',
    area: 'Hainich',
    lat: 51.04, lng: 10.42,
    description: 'Dead standing timber — bark peeling off, no needles. Possible old bark beetle damage, ~15 trees.',
    photo_emoji: '🪵', photo_bg: '#F3F4F6',
    status: 'pending', timestamp: '8h ago', severity: 'medium'
  },
  {
    id: 'CR-2026-0312',
    type: 'Drought Stress',
    short: 'Dry streambed in wet area',
    location: 'Schwarza Valley — east bank crossing',
    area: 'Schwarza Valley',
    lat: 50.65, lng: 11.18,
    description: 'Dry streambed in area that is normally wet in March. Ferns wilting. Possible soil moisture deficit.',
    photo_emoji: '🏜️', photo_bg: '#FEF3C7',
    status: 'verified', timestamp: '1d ago', severity: 'medium'
  },
  {
    id: 'CR-2026-0311',
    type: 'Bark Beetle Damage',
    short: 'Sawdust at base of spruce trees',
    location: 'Thuringian Forest — Rennsteig path',
    area: 'Thuringian Forest',
    lat: 50.55, lng: 10.92,
    description: 'Sawdust at base of multiple spruce trees. Classic sign of active bark beetle boring activity.',
    photo_emoji: '🪲', photo_bg: '#FFEDD5',
    status: 'verified', timestamp: '1d ago', severity: 'high'
  },
  {
    id: 'CR-2026-0310',
    type: 'Healthy Observation',
    short: 'Healthy mixed forest, no issues',
    location: 'Near Jena — Saale valley slopes',
    area: 'Near Jena',
    lat: 50.90, lng: 11.52,
    description: 'Healthy mixed forest observed during hike. Good canopy cover, no visible dead timber or discoloration.',
    photo_emoji: '✅', photo_bg: '#DCFCE7',
    status: 'verified', timestamp: '2d ago', severity: 'low'
  }
];

// ── Active alerts feed ─────────────────────────────────────
const ALERTS = [
  {
    id: 'AL-001',
    level: 'critical',
    title: 'Bark beetle outbreak confirmed — Thuringian Forest South',
    detail: '12,500 ha affected. Immediate intervention recommended. Mass breeding event active.',
    time: '12 min ago',
    zone: 'BZ-01'
  },
  {
    id: 'AL-002',
    level: 'critical',
    title: 'NDVI drop >40% detected in Sector TH-17 near Ilmenau',
    detail: 'Correlates with rising soil temperature. Sentinel-2 confirms canopy die-off.',
    time: '43 min ago',
    zone: 'BZ-03'
  },
  {
    id: 'AL-003',
    level: 'warning',
    title: 'Soil temperature 3.2°C above seasonal average — Hainich edge',
    detail: 'Optimal conditions for bark beetle emergence. Pupation expected within 5–7 days.',
    time: '2 hours ago',
    zone: 'BZ-02'
  },
  {
    id: 'AL-004',
    level: 'warning',
    title: 'Citizen report verified: beetle galleries near Ilmenau',
    detail: 'Cross-validated with Sensor TH-019 elevated readings. Field inspection scheduled.',
    time: '3 hours ago',
    zone: 'BZ-03'
  },
  {
    id: 'AL-005',
    level: 'info',
    title: 'New citizen observation — dead timber near Saalfeld',
    detail: 'Awaiting satellite validation. Preliminary classification: old bark beetle damage.',
    time: '5 hours ago',
    zone: 'BZ-05'
  },
  {
    id: 'AL-006',
    level: 'info',
    title: 'Weekly Copernicus Sentinel-2 imagery processed',
    detail: '3 new stressed parcels identified. 47 parcels scanned across Thuringia.',
    time: '6 hours ago',
    zone: null
  },
  {
    id: 'AL-007',
    level: 'info',
    title: 'Sensor TH-031 Kyffhäuser: all readings normal',
    detail: 'Forest health stable. Humidity 72%, CO 0.1 ppm. No anomalies.',
    time: '8 hours ago',
    zone: null
  }
];

// ── AI risk predictions (14-day outlook) ──────────────────
const AI_PREDICTIONS = [
  {
    sector: 'Thuringian Forest South',
    risk_pct: 89,
    label: 'CRITICAL',
    trend: 'increasing',
    parcel: 'TH-03-CRIT'
  },
  {
    sector: 'Hainich National Park',
    risk_pct: 72,
    label: 'HIGH',
    trend: 'stable',
    parcel: 'TH-01'
  },
  {
    sector: 'Ilmenau Region',
    risk_pct: 58,
    label: 'ELEVATED',
    trend: 'increasing',
    parcel: 'TH-04'
  },
  {
    sector: 'Schwarza Valley',
    risk_pct: 45,
    label: 'MODERATE',
    trend: 'stable',
    parcel: 'TH-05'
  },
  {
    sector: 'Saalfeld Forests',
    risk_pct: 31,
    label: 'LOW',
    trend: 'decreasing',
    parcel: 'TH-06'
  }
];

// ── Connected data sources ────────────────────────────────
const DATA_SOURCES = [
  {
    name: 'Copernicus Sentinel-2',
    icon: '🛰️',
    status: 'online',
    detail: 'Last update: 3 hours ago'
  },
  {
    name: 'EFFIS Fire Danger Index',
    icon: '🔥',
    status: 'online',
    detail: 'Last update: 1 hour ago'
  },
  {
    name: 'Dryad Ground Sensors (9 active)',
    icon: '📡',
    status: 'online',
    live: true,
    detail: 'Real-time'
  },
  {
    name: 'Weather Stations (5 active)',
    icon: '🌡️',
    status: 'online',
    detail: 'Last update: 30 min ago'
  },
  {
    name: 'Citizen Reports',
    icon: '👥',
    status: 'online',
    live: true,
    detail: '47 this week'
  },
  {
    name: 'OroraTech Thermal Satellite',
    icon: '🛸',
    status: 'pending',
    detail: 'Integration Q2 2026'
  }
];

// ── Utility helpers ───────────────────────────────────────
function getNdviColor(health) {
  const map = {
    healthy:  { fill: 'rgba(45,106,79,0.40)',   stroke: '#2D6A4F' },
    moderate: { fill: 'rgba(149,213,178,0.40)',  stroke: '#52B788' },
    stressed: { fill: 'rgba(217,119,6,0.40)',    stroke: '#D97706' },
    critical: { fill: 'rgba(220,38,38,0.45)',    stroke: '#DC2626' }
  };
  return map[health] || map.moderate;
}

function getRiskColor(pct) {
  if (pct >= 80) return '#DC2626';
  if (pct >= 65) return '#EA580C';
  if (pct >= 45) return '#D97706';
  return '#16A34A';
}

// Expose globally (no ES modules — must work file://)
window.TerraData = {
  FOREST_PARCELS,
  BEETLE_RISK_ZONES,
  DRYAD_SENSORS,
  WEATHER_STATIONS,
  CITIZEN_REPORTS,
  ALERTS,
  AI_PREDICTIONS,
  DATA_SOURCES,
  getNdviColor,
  getRiskColor
};
