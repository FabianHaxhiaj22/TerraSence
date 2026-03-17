/* =====================================================
   TerraSense — data.js
   All simulated data for Thuringia, Germany
   Realistic coordinates, sensor readings, and forest parcel data
   NO external APIs — everything is fabricated for demo
   ===================================================== */

// ── Forest parcels with NDVI health data (GeoJSON polygons) ──
// Approximate bounding boxes for major Thuringian forest areas
const FOREST_PARCELS = [
  {
    id: 'TH-01',
    name: 'Hainich National Park',
    ndvi: 0.72,
    health: 'moderate',
    area_ha: 7513,
    dominant_species: 'European Beech',
    coords: [[51.02, 10.28], [51.02, 10.52], [51.14, 10.52], [51.14, 10.28]],
    notes: 'Core zone partially recovering after 2023 drought stress'
  },
  {
    id: 'TH-02',
    name: 'Thuringian Forest — North',
    ndvi: 0.68,
    health: 'moderate',
    area_ha: 18400,
    dominant_species: 'Norway Spruce / Silver Fir',
    coords: [[50.72, 10.30], [50.72, 10.75], [50.85, 10.75], [50.85, 10.30]],
    notes: 'Elevated moisture stress detected in northern sectors'
  },
  {
    id: 'TH-03',
    name: 'Thuringian Forest — South',
    ndvi: 0.31,
    health: 'critical',
    area_ha: 22100,
    dominant_species: 'Norway Spruce',
    coords: [[50.42, 10.55], [50.42, 11.00], [50.62, 11.00], [50.62, 10.55]],
    notes: 'CRITICAL: Active bark beetle infestation. Mass breeding confirmed.'
  },
  {
    id: 'TH-04',
    name: 'Schwarza Valley Forest',
    ndvi: 0.48,
    health: 'stressed',
    area_ha: 9200,
    dominant_species: 'Norway Spruce / Scots Pine',
    coords: [[50.55, 11.10], [50.55, 11.30], [50.72, 11.30], [50.72, 11.10]],
    notes: 'Moisture deficit detected. Bark beetle risk elevated.'
  },
  {
    id: 'TH-05',
    name: 'Saalfeld Forest District',
    ndvi: 0.61,
    health: 'moderate',
    area_ha: 11600,
    dominant_species: 'Mixed: Beech, Spruce, Oak',
    coords: [[50.60, 11.30], [50.60, 11.60], [50.75, 11.60], [50.75, 11.30]],
    notes: 'Slight NDVI decline vs. 2024 baseline. Monitoring ongoing.'
  },
  {
    id: 'TH-06',
    name: 'Ilmenau Forest Region',
    ndvi: 0.44,
    health: 'stressed',
    area_ha: 8700,
    dominant_species: 'Norway Spruce',
    coords: [[50.62, 10.85], [50.62, 11.10], [50.76, 11.10], [50.76, 10.85]],
    notes: 'High bark beetle pressure. Citizen reports confirmed beetle galleries.'
  },
  {
    id: 'TH-07',
    name: 'Kyffhäuser Forest',
    ndvi: 0.76,
    health: 'healthy',
    area_ha: 5400,
    dominant_species: 'Mixed Broadleaf',
    coords: [[51.37, 11.02], [51.37, 11.22], [51.47, 11.22], [51.47, 11.02]],
    notes: 'Healthy broadleaf canopy. Low risk index.'
  },
  {
    id: 'TH-08',
    name: 'Greifenstein Forest',
    ndvi: 0.83,
    health: 'healthy',
    area_ha: 4100,
    dominant_species: 'European Beech',
    coords: [[50.47, 10.20], [50.47, 10.45], [50.62, 10.45], [50.62, 10.20]],
    notes: 'Excellent canopy health. NDVI above long-term mean.'
  },
  {
    id: 'TH-09',
    name: 'Rennsteig Ridge',
    ndvi: 0.38,
    health: 'stressed',
    area_ha: 6800,
    dominant_species: 'Norway Spruce',
    coords: [[50.54, 10.75], [50.54, 11.05], [50.62, 11.05], [50.62, 10.75]],
    notes: 'Exposed ridge position amplifies drought and thermal stress.'
  },
  {
    id: 'TH-10',
    name: 'Eichsfeld Highland Forest',
    ndvi: 0.77,
    health: 'healthy',
    area_ha: 9300,
    dominant_species: 'European Beech / Oak',
    coords: [[51.22, 10.20], [51.22, 10.60], [51.38, 10.60], [51.38, 10.20]],
    notes: 'Well-maintained broadleaf stands. Resilient to current conditions.'
  },
  {
    id: 'TH-11',
    name: 'Saale Valley Forest',
    ndvi: 0.55,
    health: 'moderate',
    area_ha: 7900,
    dominant_species: 'Scots Pine / Mixed',
    coords: [[50.78, 11.50], [50.78, 11.75], [50.95, 11.75], [50.95, 11.50]],
    notes: 'Pine monocultures showing moisture stress. Diversification needed.'
  },
  {
    id: 'TH-12',
    name: 'Weimar City Forest',
    ndvi: 0.69,
    health: 'moderate',
    area_ha: 2100,
    dominant_species: 'Mixed: Beech, Oak, Spruce',
    coords: [[50.96, 11.25], [50.96, 11.38], [51.04, 11.38], [51.04, 11.25]],
    notes: 'Urban forest. Elevated visitor pressure. Bark beetle monitoring active.'
  }
];

// NDVI → color mapping
function getNdviColor(ndvi) {
  if (ndvi >= 0.7) return '#2D6A4F';  // healthy — dark green
  if (ndvi >= 0.5) return '#95D5B2';  // moderate — light green
  if (ndvi >= 0.3) return '#D97706';  // stressed — amber
  return '#DC2626';                    // critical — red
}

// ── Bark beetle risk zones ──
const BEETLE_RISK_ZONES = [
  {
    id: 'BZ-01',
    name: 'Hainich Area',
    lat: 51.08, lng: 10.37,
    risk: 'high',
    riskPct: 72,
    radius: 4800,
    color: '#EA580C',
    description: 'Multiple beetle entry points detected. Pheromone traps showing high catch rates.',
    area_ha: 1200,
    last_survey: '2026-03-14'
  },
  {
    id: 'BZ-02',
    name: 'Thuringian Forest South',
    lat: 50.55, lng: 10.75,
    risk: 'critical',
    riskPct: 89,
    radius: 7200,
    color: '#DC2626',
    description: 'Active mass breeding event. Snag standing timber confirmed by aerial survey.',
    area_ha: 3400,
    last_survey: '2026-03-15'
  },
  {
    id: 'BZ-03',
    name: 'Schwarza Valley',
    lat: 50.63, lng: 11.17,
    risk: 'medium',
    riskPct: 45,
    radius: 3600,
    color: '#D97706',
    description: 'Elevated pheromone trap counts. Moisture deficit raising susceptibility.',
    area_ha: 680,
    last_survey: '2026-03-12'
  },
  {
    id: 'BZ-04',
    name: 'Near Ilmenau',
    lat: 50.68, lng: 10.92,
    risk: 'high',
    riskPct: 58,
    radius: 5200,
    color: '#EA580C',
    description: 'Citizen reports confirmed galleries on spruce bark. Site inspection scheduled.',
    area_ha: 1850,
    last_survey: '2026-03-13'
  },
  {
    id: 'BZ-05',
    name: 'Saalfeld Area',
    lat: 50.65, lng: 11.35,
    risk: 'medium',
    riskPct: 31,
    radius: 3200,
    color: '#D97706',
    description: 'Low-level activity. NDVI decline of 8% vs baseline. Monitoring increased.',
    area_ha: 420,
    last_survey: '2026-03-10'
  }
];

// ── Dryad IoT sensors (simulated) ──
const DRYAD_SENSORS = [
  {
    id: 'TH-042', lat: 51.07, lng: 10.45,
    temp: 18.3, humidity: 62, co2: 412, voc: 0.8,
    air_quality: 'Good', battery: 87, signal: 'Strong',
    last_update: '2 min ago', status: 'online'
  },
  {
    id: 'TH-051', lat: 50.81, lng: 10.52,
    temp: 16.1, humidity: 55, co2: 438, voc: 2.1,
    air_quality: 'Moderate', battery: 72, signal: 'Strong',
    last_update: '4 min ago', status: 'online'
  },
  {
    id: 'TH-063', lat: 50.57, lng: 10.70,
    temp: 19.8, humidity: 41, co2: 467, voc: 4.7,
    air_quality: 'Poor', battery: 91, signal: 'Moderate',
    last_update: '1 min ago', status: 'online', alert: true
  },
  {
    id: 'TH-077', lat: 50.67, lng: 11.02,
    temp: 17.4, humidity: 58, co2: 421, voc: 1.2,
    air_quality: 'Good', battery: 64, signal: 'Strong',
    last_update: '6 min ago', status: 'online'
  },
  {
    id: 'TH-088', lat: 50.69, lng: 11.22,
    temp: 15.9, humidity: 67, co2: 408, voc: 0.6,
    air_quality: 'Good', battery: 55, signal: 'Weak',
    last_update: '12 min ago', status: 'online'
  },
  {
    id: 'TH-094', lat: 51.13, lng: 10.38,
    temp: 14.7, humidity: 71, co2: 415, voc: 0.9,
    air_quality: 'Good', battery: 93, signal: 'Strong',
    last_update: '3 min ago', status: 'online'
  },
  {
    id: 'TH-102', lat: 50.52, lng: 10.88,
    temp: 20.5, humidity: 38, co2: 489, voc: 6.2,
    air_quality: 'Poor', battery: 44, signal: 'Moderate',
    last_update: '8 min ago', status: 'online', alert: true
  },
  {
    id: 'TH-115', lat: 50.73, lng: 11.48,
    temp: 13.8, humidity: 74, co2: 402, voc: 0.5,
    air_quality: 'Excellent', battery: 88, signal: 'Strong',
    last_update: '2 min ago', status: 'online'
  },
  {
    id: 'TH-128', lat: 51.30, lng: 11.10,
    temp: 12.4, humidity: 78, co2: 399, voc: 0.4,
    air_quality: 'Excellent', battery: 96, signal: 'Strong',
    last_update: '5 min ago', status: 'online'
  }
];

// ── Weather stations ──
const WEATHER_STATIONS = [
  {
    id: 'WS-Erfurt', name: 'DWD Erfurt Station',
    lat: 50.98, lng: 10.96,
    temp: 14.2, humidity: 68, wind_kmh: 12, wind_dir: 'SW',
    precipitation_mm: 0.0, pressure_hpa: 1018,
    last_update: '30 min ago'
  },
  {
    id: 'WS-Weimar', name: 'DWD Weimar Station',
    lat: 50.98, lng: 11.32,
    temp: 13.8, humidity: 65, wind_kmh: 9, wind_dir: 'W',
    precipitation_mm: 0.2, pressure_hpa: 1017,
    last_update: '30 min ago'
  },
  {
    id: 'WS-Sonneberg', name: 'DWD Sonneberg Station',
    lat: 50.37, lng: 11.17,
    temp: 11.4, humidity: 72, wind_kmh: 17, wind_dir: 'NW',
    precipitation_mm: 1.4, pressure_hpa: 1014,
    last_update: '30 min ago'
  },
  {
    id: 'WS-Nordhausen', name: 'DWD Nordhausen Station',
    lat: 51.50, lng: 10.79,
    temp: 12.6, humidity: 73, wind_kmh: 11, wind_dir: 'NE',
    precipitation_mm: 0.0, pressure_hpa: 1019,
    last_update: '30 min ago'
  },
  {
    id: 'WS-Gera', name: 'DWD Gera Station',
    lat: 50.88, lng: 12.08,
    temp: 15.1, humidity: 61, wind_kmh: 14, wind_dir: 'S',
    precipitation_mm: 0.0, pressure_hpa: 1016,
    last_update: '30 min ago'
  }
];

// ── Citizen observation reports ──
const CITIZEN_REPORTS = [
  {
    id: 'CR-2026-0312',
    type: 'Bark Beetle Damage',
    location: 'Thuringian Forest, near Oberhof',
    lat: 50.70, lng: 10.73,
    description: 'Bark beetle galleries spotted on spruce trunk. Resin tubes visible at base. Estimated 6-8 affected trees.',
    photo_emoji: '🌲',
    photo_bg: '#DCFCE7',
    status: 'verified',
    reporter: 'Forest Walker A.',
    timestamp: '2h ago',
    severity: 'high'
  },
  {
    id: 'CR-2026-0311',
    type: 'Drought Stress',
    location: 'Schwarza Valley, east bank',
    lat: 50.61, lng: 11.15,
    description: 'Dry streambed observed — normally flowing in March. Wilting ferns indicate soil moisture deficit.',
    photo_emoji: '🏜️',
    photo_bg: '#FEF3C7',
    status: 'verified',
    reporter: 'Hiker M. Brandt',
    timestamp: '5h ago',
    severity: 'medium'
  },
  {
    id: 'CR-2026-0310',
    type: 'Canopy Discoloration',
    location: 'Rennsteig Ridge, km 42',
    lat: 50.56, lng: 10.88,
    description: 'Unusual brown patches on spruce canopy visible from ridge path. Estimated 3-4 hectare patch.',
    photo_emoji: '🍂',
    photo_bg: '#FFEDD5',
    status: 'pending',
    reporter: 'Cyclist K. Werner',
    timestamp: '8h ago',
    severity: 'high'
  },
  {
    id: 'CR-2026-0309',
    type: 'Dead Standing Timber',
    location: 'Saalfeld Forest, sector 7B',
    lat: 50.66, lng: 11.38,
    description: 'Stand of dead spruce — bark peeling, no needles. Classic bark beetle damage pattern. ~20 trees.',
    photo_emoji: '🪵',
    photo_bg: '#F3F4F6',
    status: 'verified',
    reporter: 'Forest Inspector H. Fuchs',
    timestamp: '1d ago',
    severity: 'critical'
  }
];

// ── Active alerts ──
const ALERTS = [
  {
    id: 'AL-001',
    level: 'critical',
    message: 'Bark beetle outbreak detected — Thuringian Forest South',
    detail: 'Mass breeding event confirmed. Aerial survey shows >1,400 affected trees in sector TH-03.',
    time: '12 min ago',
    zone: 'BZ-02',
    parcel: 'TH-03'
  },
  {
    id: 'AL-002',
    level: 'critical',
    message: 'NDVI drop >40% in Sector TH-17',
    detail: 'Sentinel-2 imagery from 2026-03-16 shows dramatic NDVI decline to 0.28 in subsector TH-17.',
    time: '43 min ago',
    zone: 'BZ-02',
    parcel: 'TH-03'
  },
  {
    id: 'AL-003',
    level: 'warning',
    message: 'Soil temperature rising above seasonal average — Hainich',
    detail: 'Soil temp at 5cm depth reached 12.4°C — 3.1°C above March mean. Optimal for beetle pupation.',
    time: '2h ago',
    zone: 'BZ-01',
    parcel: 'TH-01'
  },
  {
    id: 'AL-004',
    level: 'warning',
    message: 'Citizen report verified — beetle galleries near Ilmenau',
    detail: 'Field inspection confirmed CR-2026-0312. 8 trees require salvage logging.',
    time: '3h ago',
    zone: 'BZ-04',
    parcel: 'TH-06'
  },
  {
    id: 'AL-005',
    level: 'info',
    message: 'New citizen observation submitted — Saalfeld area',
    detail: 'Citizen observer submitted photo report of canopy browning. Pending verification.',
    time: '5h ago',
    zone: 'BZ-05',
    parcel: 'TH-05'
  },
  {
    id: 'AL-006',
    level: 'info',
    message: 'Weekly satellite update processed — 47 parcels scanned',
    detail: 'Copernicus Sentinel-2 pass complete. 47 parcels updated. 3 show significant NDVI decline.',
    time: '6h ago',
    zone: null,
    parcel: null
  }
];

// ── AI Prediction data (14-day outlook) ──
const AI_PREDICTIONS = [
  {
    sector: 'Thuringian Forest South',
    risk_pct: 89,
    trend: 'increasing',
    factors: ['High NDVI decline', 'Active beetle population', 'Low humidity'],
    parcel: 'TH-03'
  },
  {
    sector: 'Hainich National Park',
    risk_pct: 72,
    trend: 'stable',
    factors: ['Soil temp anomaly', 'Moderate NDVI stress', 'Trap catches elevated'],
    parcel: 'TH-01'
  },
  {
    sector: 'Ilmenau Region',
    risk_pct: 58,
    trend: 'increasing',
    factors: ['Confirmed galleries', 'Drought stress', 'Adjacent outbreak'],
    parcel: 'TH-06'
  },
  {
    sector: 'Schwarza Valley',
    risk_pct: 45,
    trend: 'stable',
    factors: ['Moisture deficit', 'Moderate trap counts'],
    parcel: 'TH-04'
  },
  {
    sector: 'Saalfeld Forests',
    risk_pct: 31,
    trend: 'decreasing',
    factors: ['Recent rainfall', 'Mixed species composition'],
    parcel: 'TH-05'
  }
];

// ── Data source status ──
const DATA_SOURCES = [
  {
    name: 'Copernicus Sentinel-2',
    status: 'online',
    detail: 'Updated 3h ago',
    icon: '🛰️'
  },
  {
    name: 'EFFIS Fire Danger',
    status: 'online',
    detail: 'Updated 1h ago',
    icon: '🔥'
  },
  {
    name: 'Dryad Sensors (9 active)',
    status: 'online',
    detail: 'Real-time',
    icon: '📡',
    live: true
  },
  {
    name: 'DWD Weather Stations (5)',
    status: 'online',
    detail: 'Updated 30 min ago',
    icon: '🌡️'
  },
  {
    name: 'Citizen Reports (47/week)',
    status: 'online',
    detail: 'Live',
    icon: '👥',
    live: true
  },
  {
    name: 'OroraTech Satellite',
    status: 'pending',
    detail: 'Integration pending',
    icon: '⏳'
  }
];

// ── Utility: get risk color for prediction bars ──
function getRiskColor(pct) {
  if (pct >= 80) return '#DC2626';
  if (pct >= 60) return '#EA580C';
  if (pct >= 40) return '#D97706';
  return '#16A34A';
}

function getRiskLabel(level) {
  const labels = {
    critical: 'CRITICAL',
    high: 'HIGH',
    medium: 'MEDIUM',
    low: 'LOW'
  };
  return labels[level] || level.toUpperCase();
}

// Export for use in other modules (works without modules via global scope)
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
  getRiskColor,
  getRiskLabel
};
