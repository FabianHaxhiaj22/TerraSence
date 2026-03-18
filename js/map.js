/* TerraSense — map.js
   View-based Leaflet map: builds all layers once, switches per nav view.
   Exposes: window.TerraMap = { init, switchView, invalidate } */

(function () {
'use strict';

var map, layers = {}, currentView = 'overview';

// ── Inline data (kept here so map.js is self-contained) ───────────
var FOREST_PARCELS = [
  { name:'Hainich National Park',         ndvi:0.78, status:'Healthy',  area:7513,
    color:'rgba(45,106,79,.4)',    border:'#2D6A4F',
    moisture:78, precip:8,  dry:3,
    dc:'rgba(37,99,235,.15)',  db:'#2563EB', dl:'No drought',
    coords:[[51.02,10.26],[51.02,10.48],[51.14,10.48],[51.14,10.26]] },
  { name:'Thuringian Forest — Critical',  ndvi:0.29, status:'Critical', area:12500,
    color:'rgba(220,38,38,.35)',   border:'#DC2626',
    moisture:22, precip:68, dry:21,
    dc:'rgba(139,69,19,.4)',   db:'#8B4513', dl:'Severe drought',
    coords:[[50.48,10.55],[50.48,10.92],[50.64,10.92],[50.64,10.55]] },
  { name:'Thuringian Forest — Stressed',  ndvi:0.38, status:'Stressed', area:8700,
    color:'rgba(217,119,6,.35)',   border:'#D97706',
    moisture:31, precip:51, dry:18,
    dc:'rgba(139,69,19,.4)',   db:'#8B4513', dl:'Severe drought',
    coords:[[50.60,10.88],[50.60,11.05],[50.74,11.05],[50.74,10.88]] },
  { name:'Ilmenau Forest Region',         ndvi:0.42, status:'Stressed', area:5800,
    color:'rgba(217,119,6,.35)',   border:'#D97706',
    moisture:38, precip:39, dry:14,
    dc:'rgba(217,119,6,.3)',   db:'#D97706', dl:'Moderate drought',
    coords:[[50.63,10.84],[50.63,10.98],[50.74,10.98],[50.74,10.84]] },
  { name:'Schwarza Valley',               ndvi:0.55, status:'Moderate', area:4200,
    color:'rgba(149,213,178,.4)',  border:'#95D5B2',
    moisture:52, precip:18, dry:8,
    dc:'rgba(250,204,21,.2)',  db:'#EAB308', dl:'Mild drought',
    coords:[[50.58,11.10],[50.58,11.25],[50.68,11.25],[50.68,11.10]] },
  { name:'Saalfeld Forests',              ndvi:0.61, status:'Moderate', area:3100,
    color:'rgba(149,213,178,.4)',  border:'#95D5B2',
    moisture:55, precip:14, dry:6,
    dc:'rgba(250,204,21,.2)',  db:'#EAB308', dl:'Mild drought',
    coords:[[50.60,11.28],[50.60,11.42],[50.70,11.42],[50.70,11.28]] },
  { name:'Kyffhäuser Forests',            ndvi:0.76, status:'Healthy',  area:2900,
    color:'rgba(45,106,79,.4)',    border:'#2D6A4F',
    moisture:71, precip:5,  dry:2,
    dc:'rgba(37,99,235,.15)',  db:'#2563EB', dl:'No drought',
    coords:[[51.32,10.95],[51.32,11.15],[51.42,11.15],[51.42,10.95]] },
  { name:'Jena Forests',                  ndvi:0.58, status:'Moderate', area:3400,
    color:'rgba(149,213,178,.4)',  border:'#95D5B2',
    moisture:48, precip:22, dry:9,
    dc:'rgba(250,204,21,.2)',  db:'#EAB308', dl:'Mild drought',
    coords:[[50.88,11.50],[50.88,11.65],[50.98,11.65],[50.98,11.50]] }
];

var BEETLE_ZONES = [
  { lat:50.58, lng:10.75, r:8000, color:'#DC2626', label:'CRITICAL', name:'Thuringian Forest South', detail:'Active outbreak — 12,500 ha' },
  { lat:51.05, lng:10.45, r:5000, color:'#D97706', label:'HIGH',     name:'Hainich Edge',            detail:'Beetle galleries — 3,200 ha' },
  { lat:50.70, lng:10.90, r:6000, color:'#D97706', label:'HIGH',     name:'Ilmenau Area',            detail:'Stress rising — 5,800 ha' },
  { lat:50.62, lng:11.15, r:4000, color:'#EAB308', label:'MEDIUM',   name:'Schwarza Valley',         detail:'Watch zone — 2,100 ha' },
  { lat:50.64, lng:11.33, r:3500, color:'#EAB308', label:'MEDIUM',   name:'Saalfeld',                detail:'Monitoring — 1,500 ha' }
];

var SENSORS = [
  { lat:50.60, lng:10.72, id:'TH-001', temp:19.2, hum:58,  co:0.3, level:'ok'       },
  { lat:50.55, lng:10.85, id:'TH-007', temp:22.1, hum:41,  co:0.8, level:'warning'  },
  { lat:51.06, lng:10.40, id:'TH-012', temp:17.8, hum:67,  co:0.2, level:'ok'       },
  { lat:50.68, lng:10.95, id:'TH-019', temp:20.5, hum:49,  co:0.5, level:'warning'  },
  { lat:50.63, lng:11.20, id:'TH-023', temp:18.9, hum:61,  co:0.2, level:'ok'       },
  { lat:51.35, lng:11.08, id:'TH-031', temp:16.7, hum:72,  co:0.1, level:'ok'       },
  { lat:50.95, lng:11.55, id:'TH-038', temp:18.4, hum:64,  co:0.3, level:'ok'       },
  { lat:50.72, lng:10.60, id:'TH-044', temp:21.8, hum:43,  co:1.2, level:'critical' },
  { lat:50.50, lng:10.95, id:'TH-051', temp:20.1, hum:52,  co:0.4, level:'ok'       }
];

var WEATHER = [
  { lat:50.98, lng:11.03, name:'Erfurt',     temp:21, dir:'NW', spd:12, hum:62, fwi:18 },
  { lat:50.61, lng:10.69, name:'Suhl',       temp:18, dir:'W',  spd:8,  hum:67, fwi:28 },
  { lat:50.93, lng:11.59, name:'Jena',       temp:22, dir:'SW', spd:15, hum:58, fwi:22 },
  { lat:51.50, lng:10.79, name:'Nordhausen', temp:19, dir:'N',  spd:10, hum:70, fwi:12 },
  { lat:50.88, lng:12.08, name:'Gera',       temp:20, dir:'E',  spd:11, hum:60, fwi:16 }
];

var CITIZEN = [
  { lat:50.59, lng:10.78, text:'Bark beetle exit holes on spruce',  area:'Thuringian Forest S', verified:true,  time:'2h ago' },
  { lat:50.71, lng:10.88, text:'Brown canopy patches from trail',   area:'Ilmenau region',      verified:true,  time:'5h ago' },
  { lat:51.04, lng:10.42, text:'Dead timber, bark peeling',         area:'Hainich Edge',        verified:false, time:'1d ago' },
  { lat:50.65, lng:11.18, text:'Dry streambed in wet area',         area:'Schwarza Valley',     verified:true,  time:'3h ago' },
  { lat:50.55, lng:10.92, text:'Sawdust at base of spruce trees',   area:'Thuringian Forest C', verified:true,  time:'6h ago' },
  { lat:50.90, lng:11.52, text:'Healthy forest, no issues',         area:'Jena Forests',        verified:true,  time:'1d ago' }
];

var FIRE_ZONES = [
  { name:'Southern Thuringian Forest', risk:'HIGH',     color:'#DC2626',
    detail:'Dry conditions + high wind exposure. FWI: 28',
    coords:[[50.48,10.50],[50.48,10.80],[50.62,10.80],[50.62,10.50]] },
  { name:'Hainich Dry Slopes',         risk:'MODERATE', color:'#D97706',
    detail:'Low humidity corridor. FWI: 19',
    coords:[[51.03,10.35],[51.03,10.50],[51.10,10.50],[51.10,10.35]] },
  { name:'Kyffhäuser Grasslands',      risk:'ELEVATED', color:'#EAB308',
    detail:'Dry grassland-forest interface. FWI: 15',
    coords:[[51.32,10.95],[51.32,11.10],[51.40,11.10],[51.40,10.95]] }
];

// ── Popup helper ──────────────────────────────────────────────────
function mkPopup(rows) {
  return '<div style="font-family:sans-serif;font-size:13px;line-height:1.6">' +
    rows.map(function(r) {
      if (r.length === 1) return '<div>' + r[0] + '</div>';
      return '<div style="display:flex;justify-content:space-between;gap:12px">' +
             '<span style="color:#6B7280">' + r[0] + '</span>' +
             '<span style="font-weight:600">' + r[1] + '</span></div>';
    }).join('') + '</div>';
}

// ── Layer builders ────────────────────────────────────────────────
function buildForestLayer() {
  var lg = L.layerGroup();
  FOREST_PARCELS.forEach(function(p) {
    L.polygon(p.coords, { color:p.border, fillColor:p.color, fillOpacity:0.5, weight:2 })
     .bindPopup(mkPopup([
       ['<strong style="font-size:14px">' + p.name + '</strong>'],
       ['NDVI', p.ndvi + ' — ' + p.status],
       ['Area', p.area.toLocaleString() + ' ha'],
       ['<span style="color:#9CA3AF;font-size:11px">Sentinel-2: Mar 16, 2026</span>']
     ])).addTo(lg);
  });
  return lg;
}

function buildDroughtLayer() {
  var lg = L.layerGroup();
  FOREST_PARCELS.forEach(function(p) {
    L.polygon(p.coords, { color:p.db, fillColor:p.dc, fillOpacity:0.55, weight:2 })
     .bindPopup(mkPopup([
       ['<strong style="font-size:14px">' + p.name + '</strong>'],
       ['Status', '<strong>' + p.dl + '</strong>'],
       ['Soil moisture', p.moisture + '%'],
       ['Precip deficit', p.precip + 'mm below avg'],
       ['Days since rain', p.dry]
     ])).addTo(lg);
  });
  return lg;
}

function buildBeetleLayer() {
  var lg = L.layerGroup();
  BEETLE_ZONES.forEach(function(z) {
    L.circle([z.lat,z.lng], { radius:z.r, color:z.color, fillColor:z.color,
              fillOpacity:0.18, weight:2, dashArray:'5,5' })
     .bindPopup('<div style="font-family:sans-serif"><strong style="color:' + z.color + '">' +
       z.label + ' — ' + z.name + '</strong><br>' + z.detail + '</div>')
     .addTo(lg);
  });
  return lg;
}

function buildSensorLayer() {
  var lg = L.layerGroup();
  SENSORS.forEach(function(s) {
    var c = s.level === 'ok' ? '#22C55E' : s.level === 'critical' ? '#DC2626' : '#D97706';
    L.circleMarker([s.lat,s.lng], { radius:6, color:c, fillColor:c, fillOpacity:0.85, weight:2 })
     .bindPopup(mkPopup([
       ['<strong>Dryad Sensor ' + s.id + '</strong>'],
       ['Temp / Humidity', s.temp + '°C / ' + s.hum + '%'],
       ['CO', s.co + ' ppm'],
       ['Status', '<strong style="color:' + c + '">' + (s.level === 'ok' ? 'Normal' : s.level === 'critical' ? 'Alert' : 'Warning') + '</strong>']
     ])).addTo(lg);
  });
  return lg;
}

function buildWeatherLayer() {
  var lg = L.layerGroup();
  WEATHER.forEach(function(w) {
    var icon = L.divIcon({
      className: '',
      html: '<div style="background:#2563EB;color:white;border-radius:50%;width:22px;height:22px;' +
            'display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:700;' +
            'border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,.2)">' + w.dir + '</div>',
      iconSize: [22,22], iconAnchor: [11,11]
    });
    L.marker([w.lat,w.lng], { icon:icon })
     .bindPopup(mkPopup([
       ['<strong>DWD Station: ' + w.name + '</strong>'],
       ['Temperature', w.temp + '°C'],
       ['Wind', w.spd + ' km/h ' + w.dir],
       ['Humidity', w.hum + '%'],
       ['Fire Weather Index', '<strong>' + w.fwi + '</strong>']
     ])).addTo(lg);
  });
  return lg;
}

function buildCitizenLayer() {
  var lg = L.layerGroup();
  CITIZEN.forEach(function(r) {
    var icon = L.divIcon({
      className: '',
      html: '<div style="background:#7C3AED;width:12px;height:12px;border-radius:50%;' +
            'border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,.3)"></div>',
      iconSize: [16,16], iconAnchor: [8,8]
    });
    L.marker([r.lat,r.lng], { icon:icon })
     .bindPopup(mkPopup([
       ['<strong>' + r.text + '</strong>'],
       ['📍 ' + r.area + ' · ' + r.time],
       [r.verified ? '<span style="color:#22C55E">✓ Verified</span>' : '<span style="color:#D97706">⏳ Pending</span>']
     ])).addTo(lg);
  });
  return lg;
}

function buildFireLayer() {
  var lg = L.layerGroup();
  FIRE_ZONES.forEach(function(z) {
    var fill = z.risk === 'HIGH' ? 'rgba(220,38,38,.28)' :
               z.risk === 'MODERATE' ? 'rgba(217,119,6,.28)' : 'rgba(234,179,8,.22)';
    L.polygon(z.coords, { color:z.color, fillColor:fill, fillOpacity:1, weight:2, dashArray:'6,4' })
     .bindPopup('<div style="font-family:sans-serif"><strong style="color:' + z.color + '">' +
       z.risk + ' Fire Risk — ' + z.name + '</strong><br>' + z.detail + '</div>')
     .addTo(lg);
  });
  return lg;
}

function buildOroratechLayer() {
  var lg = L.layerGroup();
  var ororaCircle = L.circle([50.9, 11.0], { radius: 200000, color: '#7C3AED', fillColor: '#7C3AED', fillOpacity: 0.03, weight: 2, dashArray: '10,8' }).bindPopup('OroraTech Satellite Coverage<br>400km swath · 200m resolution<br>AI-enhanced: 4×4m detection<br>Status: Integration Q2 2026');
  ororaCircle.addTo(lg);
  return lg;
}

// ── View definitions ──────────────────────────────────────────────
var VIEW_LAYERS = {
  overview: ['forest','beetle','sensors','weather','citizen','ororatech'],
  beetle:   ['forest','beetle','sensors','citizen'],
  fire:     ['fire','weather','ororatech'],
  drought:  ['drought','weather','citizen'],
  citizen:  ['citizen']
};

var VIEW_STATS = {
  overview: [
    { icon:'🌲', color:'#2D6A4F', n:'8',   label:'forest parcels' },
    { icon:'🪲', color:'#DC2626', n:'5',   label:'risk zones' },
    { icon:'📡', color:'#16A34A', n:'9',   label:'sensors live' }
  ],
  beetle: [
    { icon:'🪲', color:'#DC2626', n:'5',   label:'beetle zones' },
    { icon:'🔴', color:'#DC2626', n:'1',   label:'critical zone' },
    { icon:'📡', color:'#16A34A', n:'9',   label:'sensors live' }
  ],
  fire: [
    { icon:'🔥', color:'#DC2626', n:'3',   label:'fire risk zones' },
    { icon:'💨', color:'#2563EB', n:'5',   label:'weather stations' },
    { icon:'🛰️', color:'#7C3AED', n:'30m', label:'OroraTech revisit' }
  ],
  drought: [
    { icon:'💧', color:'#D97706', n:'4',   label:'drought zones' },
    { icon:'📉', color:'#DC2626', n:'31mm',label:'precip deficit' },
    { icon:'🌡️', color:'#D97706', n:'12d', label:'since last rain' }
  ],
  citizen: [
    { icon:'👥', color:'#7C3AED', n:'6',   label:'recent reports' },
    { icon:'✓',  color:'#16A34A', n:'5',   label:'verified' },
    { icon:'⏳', color:'#D97706', n:'1',   label:'pending' }
  ]
};

function updateStats(view) {
  var el = document.getElementById('map-stats-overlay');
  if (!el) return;
  el.innerHTML = (VIEW_STATS[view] || []).map(function(c) {
    return '<div class="map-stat-chip"><span style="color:' + c.color + '">' + c.icon +
           '</span> <strong>' + c.n + '</strong>&nbsp;' + c.label + '</div>';
  }).join('');
}

function updateLayerPanel(view) {
  var el = document.getElementById('layer-toggle-panel');
  if (el) el.style.display = (view === 'overview' || view === 'beetle') ? '' : 'none';
}

// ── Switch view (called from nav clicks) ──────────────────────────
function switchView(view) {
  if (!map) return;
  currentView = view;

  Object.keys(layers).forEach(function(k) {
    if (map.hasLayer(layers[k])) map.removeLayer(layers[k]);
  });

  var keys = VIEW_LAYERS[view] || VIEW_LAYERS.overview;
  keys.forEach(function(k) { if (layers[k]) layers[k].addTo(map); });

  // Sync checkboxes
  document.querySelectorAll('[data-layer]').forEach(function(cb) {
    var m = { ndvi:'forest', beetle:'beetle', sensors:'sensors', weather:'weather', citizen:'citizen', ororatech:'ororatech' };
    cb.checked = keys.indexOf(m[cb.getAttribute('data-layer')] || '') !== -1;
  });

  updateStats(view);
  updateLayerPanel(view);
}

// ── Init ──────────────────────────────────────────────────────────
function init() {
  var container = document.getElementById('map');
  if (!container) { console.error('No #map element'); return; }

  container.style.width = '100%';
  container.style.height = '100%';
  container.style.minHeight = '500px';

  map = L.map(container).setView([50.9, 11.0], 9);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors', maxZoom: 18
  }).addTo(map);

  layers.forest    = buildForestLayer();
  layers.drought   = buildDroughtLayer();
  layers.beetle    = buildBeetleLayer();
  layers.sensors   = buildSensorLayer();
  layers.weather   = buildWeatherLayer();
  layers.citizen   = buildCitizenLayer();
  layers.fire      = buildFireLayer();
  layers.ororatech = buildOroratechLayer();

  // Wire layer toggle checkboxes
  document.querySelectorAll('[data-layer]').forEach(function(cb) {
    cb.addEventListener('change', function() {
      var m = { ndvi:'forest', beetle:'beetle', sensors:'sensors', weather:'weather', citizen:'citizen', ororatech:'ororatech' };
      var k = m[cb.getAttribute('data-layer')];
      if (!k || !layers[k]) return;
      if (cb.checked) { layers[k].addTo(map); } else { map.removeLayer(layers[k]); }
    });
  });

  switchView('overview');

  window.panMapToZone = function(zoneId) {
    var Z = { 'BZ-01':[50.58,10.75],'BZ-02':[51.05,10.45],
              'BZ-03':[50.70,10.90],'BZ-04':[50.62,11.15],'BZ-05':[50.64,11.33] };
    if (Z[zoneId]) map.setView(Z[zoneId], 11, { animate:true });
  };

  setTimeout(function() { map.invalidateSize(); }, 300);
}

window.TerraMap = {
  init: init,
  switchView: switchView,
  invalidate: function() { if (map) map.invalidateSize(); },
  panToZone: function(id) { window.panMapToZone && window.panMapToZone(id); },
  highlightZone: function() {},
  navigateToSector: function(slug) {
    var sectors = {
      'thuringian-forest-south': { center: [50.58, 10.60], zoom: 11 },
      'hainich':                 { center: [51.08, 10.38], zoom: 12 },
      'ilmenau':                 { center: [50.68, 10.92], zoom: 12 },
      'schwarza-valley':         { center: [50.62, 11.17], zoom: 12 },
      'saalfeld':                { center: [50.65, 11.35], zoom: 12 },
      'kyffhauser':              { center: [51.37, 11.05], zoom: 12 },
      'jena':                    { center: [50.93, 11.57], zoom: 12 },
      'harz-edge':               { center: [51.45, 10.75], zoom: 12 }
    };
    var s = sectors[slug];
    if (s && map) map.setView(s.center, s.zoom, { animate: true });
  }
};

})();
