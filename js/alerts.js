/* TerraSense — alerts.js
   View-based right panel rendering.
   Exposes: window.TerraAlerts = { init, switchView } */

(function () {
'use strict';

// ── Alert data per view ───────────────────────────────────────────
var BEETLE_ALERTS = [
  { level:'critical', title:'🔴 Outbreak confirmed — Thuringian Forest South',
    detail:'Mass attack phase detected. 87 trees/ha showing entry holes. Immediate salvage logging recommended.',
    time:'12 min ago', zone:'BZ-01' },
  { level:'critical', title:'🔴 NDVI decline 34% — Thuringian West sector',
    detail:'Sentinel-2 composite: chlorophyll collapse across 8,400 ha. Accelerating decay pattern.',
    time:'1h ago', zone:'BZ-01' },
  { level:'warning', title:'🟠 Pheromone trap spike — Hainich edge',
    detail:'Catch: 241 beetles/day vs 70 March avg (3.4×). Rapid scouting dispatched.',
    time:'2h ago', zone:'BZ-02' },
  { level:'warning', title:'🟠 Bark peeling confirmed — Ilmenau zone',
    detail:'Citizen + Dryad TH-019 correlation. 3 patches >5 ha, galleries confirmed under bark.',
    time:'3h ago', zone:'BZ-03' },
  { level:'info', title:'🟢 Drone survey complete — Saalfeld sector',
    detail:'Flight TH-D22: 1,240 ha scanned. 3 new early-stage infestation patches flagged.',
    time:'5h ago', zone:'BZ-05' },
  { level:'info', title:'🟢 Sentinel-2 acquisition scheduled in 2h',
    detail:'Coverage: Thuringia East — Saalfeld, Jena, Schwarza. NDVI export ready at 16:30.',
    time:'6h ago', zone:null },
  { level:'info', title:'🟢 Dryad sensor TH-044 — Alert status',
    detail:'CO: 1.2 ppm, humidity 43%, temp 21.8°C. Bark beetle stress signature active.',
    time:'8h ago', zone:'BZ-01' }
];

var FIRE_ALERTS = [
  { level:'critical', title:'🔴 High fire weather — Southern Thuringian Forest',
    detail:'FWI: 28. Wind 8 km/h W, Humidity 41%. Extreme caution. No-burn order issued.',
    time:'45 min ago', zone:null },
  { level:'warning', title:'🟠 Dry spell forecast — next 7 days',
    detail:'<5 mm precipitation expected. Drought conditions intensifying across Thuringia.',
    time:'2h ago', zone:null },
  { level:'warning', title:'🟠 Lightning risk — Hainich area Thursday',
    detail:'DWD: thunderstorms possible Mar 20. Pre-positioning fire response units.',
    time:'4h ago', zone:null },
  { level:'info', title:'🟢 OroraTech thermal scan — no ignitions detected',
    detail:'30-min pass: zero active ignition points across Thuringia. Next pass: 14:22 UTC.',
    time:'30 min ago', zone:null },
  { level:'info', title:'🟢 Prescribed burn permit — Kyffhäuser renewed',
    detail:'Controlled burn scheduled 2026-03-22 pending 3-day weather window.',
    time:'1d ago', zone:null }
];

var DROUGHT_ALERTS = [
  { level:'critical', title:'🔴 Soil moisture critical — Thuringian Forest West',
    detail:'Moisture index: 22%. 21 days no significant rainfall. Root zone stress detected.',
    time:'1h ago', zone:null },
  { level:'warning', title:'🟠 Precipitation deficit: 31mm below seasonal avg',
    detail:'Jan–Mar 2026: 42 mm vs 73 mm average. Trend worsening. Vegetation stress widening.',
    time:'3h ago', zone:null },
  { level:'warning', title:'🟠 Tree water stress — Dryad TH-007, TH-019, TH-044',
    detail:'Low humidity + elevated temps triggering water-stress signatures at 3 nodes.',
    time:'6h ago', zone:null },
  { level:'info', title:'🟢 Emergency review — Thuringia Forestry Authority',
    detail:'Board convening emergency session 2026-03-20. Irrigation strategy on agenda.',
    time:'12h ago', zone:null }
];

var FIRE_PREDS = [
  { sector:'Thuringian Forest S', risk_pct:72, label:'HIGH',     trend:'increasing' },
  { sector:'Hainich Slopes',      risk_pct:45, label:'ELEVATED', trend:'stable'     },
  { sector:'Kyffhäuser',          risk_pct:35, label:'MODERATE', trend:'increasing' },
  { sector:'Jena / Saalfeld',     risk_pct:18, label:'LOW',      trend:'stable'     },
  { sector:'Northern Thuringia',  risk_pct:12, label:'LOW',      trend:'decreasing' }
];

var DROUGHT_MOISTURE = [
  { sector:'Thuringian Forest W',   pct:22, label:'Severe',   color:'#8B4513' },
  { sector:'Thuringian Forest C',   pct:31, label:'Severe',   color:'#92400E' },
  { sector:'Ilmenau Region',        pct:38, label:'Moderate', color:'#D97706' },
  { sector:'Schwarza Valley',       pct:52, label:'Mild',     color:'#EAB308' },
  { sector:'Kyffhäuser Forests',    pct:71, label:'Normal',   color:'#2563EB' },
  { sector:'Hainich National Park', pct:78, label:'Normal',   color:'#1D4ED8' }
];

// ── Helper: color utilities ───────────────────────────────────────
function riskColor(pct) {
  return pct >= 80 ? '#DC2626' : pct >= 65 ? '#EA580C' : pct >= 45 ? '#D97706' : '#16A34A';
}
function riskBadge(pct, label) {
  var bg   = pct >= 80 ? '#FEE2E2' : pct >= 65 ? '#FFEDD5' : pct >= 45 ? '#FEF3C7' : '#DCFCE7';
  var text = pct >= 80 ? '#B91C1C' : pct >= 65 ? '#C2410C' : pct >= 45 ? '#92400E' : '#166534';
  return '<span style="background:' + bg + ';color:' + text + ';padding:2px 8px;' +
         'border-radius:4px;font-size:11px;font-weight:700">' + label + '</span>';
}

// ── HTML fragment builders ────────────────────────────────────────
function alertsHTML(list) {
  var DOT = { critical:'#DC2626', warning:'#D97706', info:'#16A34A' };
  return '<div class="alert-list">' + list.map(function(a, i) {
    var dot = DOT[a.level] || '#6B7280';
    return '<div class="alert-item"' + (a.zone ? ' data-zone="' + a.zone + '"' : '') +
           ' style="animation-delay:' + (i * 0.04) + 's">' +
      '<div class="alert-dot-col"><div style="width:9px;height:9px;border-radius:50%;' +
           'background:' + dot + ';flex-shrink:0;margin-top:3px"></div></div>' +
      '<div class="alert-body">' +
        '<div class="alert-message">' + a.title + '</div>' +
        '<div style="font-size:11.5px;color:#6B7280;margin:3px 0 2px;line-height:1.45">' + a.detail + '</div>' +
        '<div class="alert-meta"><span class="alert-time">' + a.time + '</span>' +
        (a.zone ? '<span>· ' + a.zone + '</span>' : '') + '</div>' +
      '</div></div>';
  }).join('') + '</div>';
}

function predBarsHTML(preds, caption) {
  return '<div class="prediction-list" id="prediction-bars">' + preds.map(function(p, i) {
    var c = riskColor(p.risk_pct);
    var tclr = p.trend === 'increasing' ? '#DC2626' : p.trend === 'decreasing' ? '#16A34A' : '#6B7280';
    var tarr = p.trend === 'increasing' ? '↑' : p.trend === 'decreasing' ? '↓' : '→';
    return '<div class="prediction-item" style="animation-delay:' + (i * 0.07) + 's">' +
      '<div class="prediction-header">' +
        '<span class="prediction-label">' + p.sector + '</span>' +
        '<div style="display:flex;align-items:center;gap:6px">' +
          '<span style="font-size:11px;font-weight:700;color:' + tclr + '">' + tarr + '</span>' +
          riskBadge(p.risk_pct, p.label) +
          '<span class="prediction-pct" style="color:' + c + ';min-width:36px;text-align:right">' + p.risk_pct + '%</span>' +
        '</div></div>' +
      '<div class="prediction-bar-bg"><div class="prediction-bar-fill" style="width:0%;background:' + c + '"' +
           ' data-target="' + p.risk_pct + '"></div></div></div>';
  }).join('') + '</div>' +
  '<p class="prediction-caption">' + (caption || '') + '</p>';
}

function moistureBarsHTML() {
  return '<div class="prediction-list" id="moisture-bars">' + DROUGHT_MOISTURE.map(function(m, i) {
    var bg = m.label === 'Normal' ? '#EFF6FF' : m.label === 'Mild' ? '#FFFBEB' : '#FEF3C7';
    return '<div class="prediction-item" style="animation-delay:' + (i * 0.06) + 's">' +
      '<div class="prediction-header">' +
        '<span class="prediction-label">' + m.sector + '</span>' +
        '<div style="display:flex;align-items:center;gap:6px">' +
          '<span style="background:' + bg + ';color:' + m.color + ';padding:2px 8px;' +
               'border-radius:4px;font-size:11px;font-weight:700">' + m.label + '</span>' +
          '<span class="prediction-pct" style="color:' + m.color + ';min-width:36px;text-align:right">' + m.pct + '%</span>' +
        '</div></div>' +
      '<div class="prediction-bar-bg"><div class="prediction-bar-fill" style="width:0%;background:' + m.color + '"' +
           ' data-target="' + m.pct + '"></div></div></div>';
  }).join('') + '</div>' +
  '<p class="prediction-caption">Soil moisture % — field capacity. Below 35% = vegetation stress.</p>';
}

function sourcesHTML() {
  if (!window.TerraData) return '<p style="color:#9CA3AF;font-size:13px;padding:8px 0">No data sources available.</p>';
  return '<div class="source-list">' + window.TerraData.DATA_SOURCES.map(function(src) {
    var dot = src.status === 'pending' ? '#D97706' : '#16A34A';
    return '<div class="source-item">' +
      '<span class="source-status">' + src.icon + '</span>' +
      '<div style="flex:1;min-width:0"><div style="font-weight:600;font-size:13px;color:#1F2937">' + src.name + '</div></div>' +
      '<div style="display:flex;align-items:center;gap:6px">' +
        '<div style="width:7px;height:7px;border-radius:50%;background:' + dot + ';flex-shrink:0"></div>' +
        '<span style="font-size:11px;color:#6B7280;white-space:nowrap">' + src.detail + '</span>' +
      '</div></div>';
  }).join('') + '</div>';
}

function citizenCardsHTML(all) {
  if (!window.TerraData) return '';
  var list = all ? window.TerraData.CITIZEN_REPORTS : window.TerraData.CITIZEN_REPORTS.slice(0, 4);
  return '<div class="citizen-list">' + list.map(function(r) {
    var st = r.status === 'verified'
      ? '<span class="verified-badge">✓ Verified</span>'
      : '<span class="pending-badge">⏳ Pending</span>';
    return '<div class="citizen-card">' +
      '<div class="citizen-photo" style="background:' + r.photo_bg + '">' + r.photo_emoji + '</div>' +
      '<div class="citizen-content">' +
        '<div class="citizen-type">' + r.short + '</div>' +
        '<div class="citizen-location">📍 ' + r.area + '</div>' +
        '<div class="citizen-footer">' + st + '<span style="font-size:11px;color:#9CA3AF">' + r.timestamp + '</span></div>' +
      '</div></div>';
  }).join('') + '</div>';
}

function riskStatBox(id, label, colorStyle) {
  return '<div class="risk-stat"><span class="risk-stat-value" id="' + id + '"' +
    (colorStyle ? ' style="' + colorStyle + '"' : '') + '>0</span>' +
    '<span class="risk-stat-label">' + label + '</span></div>';
}

function gaugeCard(titleHTML, badgeHTML, badgeStyle, trendText, trendColor, statBoxes) {
  return '<div class="panel-card">' +
    '<div class="panel-card-header"><h2 class="panel-card-title">' + titleHTML + '</h2></div>' +
    '<div class="risk-summary-header">' +
      '<div class="risk-gauge"><canvas id="risk-gauge-canvas" width="100" height="60"></canvas></div>' +
      '<div style="flex:1">' +
        '<div class="risk-level-badge" style="' + (badgeStyle || '') + '">' + badgeHTML + '</div>' +
        '<div class="risk-trend" style="margin-top:8px;color:' + (trendColor || '#DC2626') + '">' + trendText + '</div>' +
      '</div>' +
    '</div>' +
    '<div class="risk-stats">' + statBoxes + '</div>' +
  '</div>';
}

function liveCard(title, bodyHTML) {
  return '<div class="panel-card">' +
    '<div class="panel-card-header">' +
      '<h2 class="panel-card-title"><span class="live-indicator"></span> ' + title + '</h2>' +
      '<span class="badge badge-danger">Live</span>' +
    '</div>' + bodyHTML + '</div>';
}

function card(title, badgeHTML, bodyHTML) {
  return '<div class="panel-card">' +
    '<div class="panel-card-header"><h2 class="panel-card-title">' + title + '</h2>' +
    (badgeHTML || '') + '</div>' + bodyHTML + '</div>';
}

// ── Per-view panel builders ───────────────────────────────────────
function buildBeetlePanel() {
  var preds = window.TerraData ? window.TerraData.AI_PREDICTIONS : [];
  return (
    gaugeCard(
      '🪲 Bark Beetle Risk — Thuringia', '<span class="risk-icon">⚠️</span> HIGH', '',
      '↑ 23% vs last month', '#DC2626',
      riskStatBox('stat-zones','Active zones','') +
      riskStatBox('stat-critical','Critical','color:#DC2626') +
      riskStatBox('stat-hectares','Ha affected','font-size:15px')
    ) +
    liveCard('Recent Alerts', alertsHTML(BEETLE_ALERTS)) +
    card('🧠 AI Risk Prediction — 14 Days', null,
      predBarsHTML(preds, 'Based on NDVI decline + soil temp + drought index')) +
    card('👥 Recent Citizen Reports',
      '<span class="badge badge-info">47 this week</span>',
      citizenCardsHTML(false)) +
    card('🔗 Connected Data Sources', null, sourcesHTML())
  );
}

function buildFirePanel() {
  var weatherRows = [
    { name:'Suhl',       temp:18, dir:'W',  spd:8,  hum:67, fwi:28 },
    { name:'Jena',       temp:22, dir:'SW', spd:15, hum:58, fwi:22 },
    { name:'Erfurt',     temp:21, dir:'NW', spd:12, hum:62, fwi:18 },
    { name:'Gera',       temp:20, dir:'E',  spd:11, hum:60, fwi:16 },
    { name:'Nordhausen', temp:19, dir:'N',  spd:10, hum:70, fwi:12 }
  ];
  return (
    gaugeCard(
      '🔥 Fire Risk — Thuringia',
      '<span class="risk-icon">🔥</span> MODERATE',
      'background:#FEF3C7;border-color:#F59E0B;color:#92400E',
      '↑ Rising — dry spell forecast', '#D97706',
      '<div class="risk-stat"><span class="risk-stat-value">3</span><span class="risk-stat-label">Risk zones</span></div>' +
      '<div class="risk-stat"><span class="risk-stat-value" style="color:#16A34A">0</span><span class="risk-stat-label">Active fires</span></div>' +
      '<div class="risk-stat"><span class="risk-stat-value">21</span><span class="risk-stat-label">FWI avg</span></div>'
    ) +
    liveCard('Fire Risk Alerts', alertsHTML(FIRE_ALERTS)) +
    card('🧠 Fire Probability — Next 14 Days', null,
      predBarsHTML(FIRE_PREDS, 'Based on FWI + wind forecast + vegetation dryness index')) +
    card('🌤️ DWD Weather Stations', null,
      '<div class="source-list">' + weatherRows.map(function(w) {
        var fc = w.fwi >= 25 ? '#DC2626' : w.fwi >= 18 ? '#D97706' : '#16A34A';
        return '<div class="source-item">' +
          '<span class="source-status">🌤️</span>' +
          '<div style="flex:1;min-width:0">' +
            '<div style="font-weight:600;font-size:13px;color:#1F2937">' + w.name + '</div>' +
            '<div style="font-size:11px;color:#6B7280">' + w.temp + '°C · ' + w.spd + ' km/h ' + w.dir + ' · ' + w.hum + '% hum</div>' +
          '</div>' +
          '<span style="font-size:12px;font-weight:700;color:' + fc + '">FWI ' + w.fwi + '</span>' +
        '</div>';
      }).join('') + '</div>') +
    card('🛰️ OroraTech Satellite Status',
      '<span style="background:#EDE9FE;color:#6D28D9;font-size:11px;padding:3px 8px;border-radius:4px;font-weight:700">Pending</span>',
      '<div style="font-size:13px;color:#6B7280;line-height:1.9">' +
        '<div>📡 400 km swath · 200 m resolution · 4 m AI detection</div>' +
        '<div>⏱️ Revisit: <strong style="color:#1F2937">30 min</strong> (full constellation)</div>' +
        '<div>🕑 Last pass: <strong style="color:#1F2937">13:52 UTC</strong> — no ignitions</div>' +
        '<div>⏳ Full integration: <strong style="color:#D97706">Q2 2026</strong></div>' +
      '</div>')
  );
}

function buildDroughtPanel() {
  return (
    gaugeCard(
      '💧 Drought Monitor — Thuringia',
      '<span class="risk-icon">☀️</span> SEVERE',
      'background:#FEF3C7;border-color:#D97706;color:#92400E',
      '↑ Worsening — 12 dry days', '#D97706',
      '<div class="risk-stat"><span class="risk-stat-value">4</span><span class="risk-stat-label">Drought zones</span></div>' +
      '<div class="risk-stat"><span class="risk-stat-value" style="color:#DC2626;font-size:14px">31mm</span><span class="risk-stat-label">Precip deficit</span></div>' +
      '<div class="risk-stat"><span class="risk-stat-value">12</span><span class="risk-stat-label">Dry days</span></div>'
    ) +
    liveCard('Drought Alerts', alertsHTML(DROUGHT_ALERTS)) +
    card('🌱 Soil Moisture Index — By Sector', null, moistureBarsHTML()) +
    card('👥 Citizen Reports — Drought & Stress', null, citizenCardsHTML(false)) +
    card('🔗 Connected Data Sources', null, sourcesHTML())
  );
}

function buildCitizenPanel() {
  return (
    '<div class="panel-card">' +
      '<div class="panel-card-header">' +
        '<h2 class="panel-card-title">👥 Citizen Reports — Thuringia</h2>' +
        '<span class="badge badge-info">47 this week</span>' +
      '</div>' +
      '<div class="risk-stats">' +
        '<div class="risk-stat"><span class="risk-stat-value">6</span><span class="risk-stat-label">Total reports</span></div>' +
        '<div class="risk-stat"><span class="risk-stat-value" style="color:#16A34A">5</span><span class="risk-stat-label">Verified</span></div>' +
        '<div class="risk-stat"><span class="risk-stat-value" style="color:#D97706">1</span><span class="risk-stat-label">Pending</span></div>' +
      '</div>' +
    '</div>' +
    card('📋 All Reports — Full List', null, citizenCardsHTML(true))
  );
}

// ── Switch view ───────────────────────────────────────────────────
function switchView(view) {
  var panel = document.getElementById('right-panel');
  if (!panel) return;

  var html = view === 'beetle'  ? buildBeetlePanel()  :
             view === 'fire'    ? buildFirePanel()    :
             view === 'drought' ? buildDroughtPanel() :
             view === 'citizen' ? buildCitizenPanel() : buildBeetlePanel(); // overview uses beetle panel

  panel.innerHTML = html;
  panel.scrollTop = 0;

  // Animate prediction / moisture bars
  requestAnimationFrame(function() {
    setTimeout(function() {
      panel.querySelectorAll('.prediction-bar-fill').forEach(function(b) {
        b.style.width = b.getAttribute('data-target') + '%';
      });
    }, 120);
  });

  // Render gauge via TerraCharts
  if (window.TerraCharts) {
    var gaugePct   = view === 'fire' ? 43 : view === 'drought' ? 61 : 67;
    var gaugeLabel = view === 'fire' ? 'Fire Risk' : view === 'drought' ? 'Drought Idx' : 'Overall Risk';
    window.TerraCharts.renderGauge('risk-gauge-canvas', gaugePct, gaugeLabel);
  }

  // Animate counters for beetle/overview
  if (view === 'overview' || view === 'beetle') {
    animateCounter('stat-zones',    12);
    animateCounter('stat-critical', 3);
    animateCounter('stat-hectares', 45200, true);
  }

  // Wire alert clicks → map pan
  panel.querySelectorAll('.alert-item').forEach(function(el) {
    el.addEventListener('click', function() {
      var zone = el.getAttribute('data-zone');
      if (zone) window.panMapToZone && window.panMapToZone(zone);
      panel.querySelectorAll('.alert-item').forEach(function(a) { a.classList.remove('highlighted'); });
      el.classList.add('highlighted');
    });
  });
}

// ── Counter animation ─────────────────────────────────────────────
function animateCounter(id, target, thousands) {
  var el = document.getElementById(id);
  if (!el) return;
  var duration = 1100, start = performance.now();
  function tick(now) {
    var p = Math.min((now - start) / duration, 1);
    var e = 1 - Math.pow(1 - p, 3);
    el.textContent = thousands ? Math.round(e * target).toLocaleString() : Math.round(e * target);
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ── Clock ─────────────────────────────────────────────────────────
function startClock() {
  function update() {
    var el = document.getElementById('topbar-date');
    if (!el) return;
    el.textContent = new Date().toLocaleString('en-GB', {
      weekday:'short', year:'numeric', month:'short', day:'numeric',
      hour:'2-digit', minute:'2-digit'
    });
  }
  update();
  setInterval(update, 30000);
}

// ── Simulated live alert injection ───────────────────────────────
function scheduleNewAlerts() {
  var queue = [
    { level:'warning', title:'🟠 Pheromone trap spike — Sector Rennsteig',
      detail:'Catch: 318 beetles/day — 3.4× above March average. Intervention flag raised.',
      time:'just now', zone:null },
    { level:'info', title:'🟢 Sentinel-2 acquisition — 2h window',
      detail:'Coverage: Thuringia East — Saalfeld, Jena, Schwarza sectors.',
      time:'just now', zone:null }
  ];
  var qi = 0;
  function inject() {
    if (qi >= queue.length) return;
    var a = queue[qi++];
    if (window.TerraData) window.TerraData.ALERTS.unshift(a);
    var list = document.querySelector('#right-panel .alert-list');
    if (list) {
      var DOT = { critical:'#DC2626', warning:'#D97706', info:'#16A34A' };
      var dot = DOT[a.level] || '#6B7280';
      var el = document.createElement('div');
      el.className = 'alert-item new-alert';
      el.innerHTML =
        '<div class="alert-dot-col"><div style="width:9px;height:9px;border-radius:50%;background:' + dot + ';flex-shrink:0;margin-top:3px"></div></div>' +
        '<div class="alert-body">' +
          '<div class="alert-message">' + a.title + '</div>' +
          '<div style="font-size:11.5px;color:#6B7280;margin:3px 0 2px;line-height:1.45">' + a.detail + '</div>' +
          '<div class="alert-meta"><span class="alert-time">' + a.time + '</span></div>' +
        '</div>';
      list.insertBefore(el, list.firstChild);
      var b = document.querySelector('.bell-badge');
      if (b) { b.textContent = (parseInt(b.textContent,10)||0) + 1; }
    }
    setTimeout(inject, 25000 + Math.random() * 12000);
  }
  setTimeout(inject, 20000);
}

// ── Public API ────────────────────────────────────────────────────
window.TerraAlerts = {
  init: function() {
    switchView('overview');
    startClock();
    scheduleNewAlerts();
  },
  switchView: switchView
};

})();
