/* =====================================================
   TerraSense — map.js
   Leaflet map: initialization, all layers, layer toggles.
   Centered on Thuringia, Germany. No API keys required.
   ===================================================== */

(function () {
  'use strict';

  var map = null;

  // Leaflet LayerGroups — one per toggle
  var layerGroups = {
    ndvi:    null,
    beetle:  null,
    sensors: null,
    weather: null,
    citizen: null
  };

  // ─────────────────────────────────────────────────────
  // INIT MAP
  // ─────────────────────────────────────────────────────
  function initMap() {
    map = L.map('map', {
      center: [50.9, 11.0],
      zoom: 9,
      zoomControl: true,
      preferCanvas: false
    });

    // OpenStreetMap base tiles (no API key)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
      tileSize: 256
    }).addTo(map);

    // Build all layer groups
    buildNdviLayer();
    buildBeetleLayer();
    buildSensorLayer();
    buildWeatherLayer();
    buildCitizenLayer();

    // Wire up toggle checkboxes
    setupLayerToggles();

    // Add NDVI legend
    addNdviLegend();

    // CRITICAL: force size recalc after DOM is painted
    setTimeout(function () {
      map.invalidateSize();
    }, 250);

    return map;
  }

  // ─────────────────────────────────────────────────────
  // LAYER 1 — NDVI Forest Health Polygons
  // ─────────────────────────────────────────────────────
  function buildNdviLayer() {
    var data = window.TerraData;
    layerGroups.ndvi = L.layerGroup();

    data.FOREST_PARCELS.forEach(function (parcel) {
      var colors = data.getNdviColor(parcel.health);

      // Leaflet expects [[lat,lng],...] for polygon
      var poly = L.polygon(parcel.coords, {
        color: colors.stroke,
        weight: 1.8,
        opacity: 0.85,
        fillColor: colors.stroke,
        fillOpacity: parcel.health === 'critical' ? 0.42 : 0.35,
        className: 'forest-polygon'
      });

      // Hover effect
      poly.on('mouseover', function (e) {
        e.target.setStyle({ fillOpacity: 0.6, weight: 2.5 });
      });
      poly.on('mouseout', function (e) {
        e.target.setStyle({
          fillOpacity: parcel.health === 'critical' ? 0.42 : 0.35,
          weight: 1.8
        });
      });

      // Click popup
      var healthLabel = parcel.health.charAt(0).toUpperCase() + parcel.health.slice(1);
      var healthColor = colors.stroke;

      poly.bindPopup(
        '<div class="popup-title">🌲 ' + parcel.name + '</div>' +
        '<div class="popup-row"><span class="label">Parcel</span><span class="value">' + parcel.id + '</span></div>' +
        '<div class="popup-row"><span class="label">Health</span><span class="value" style="color:' + healthColor + ';font-weight:700;">' + healthLabel + '</span></div>' +
        '<div class="popup-row"><span class="label">NDVI</span><span class="value">' + parcel.ndvi.toFixed(2) + '</span></div>' +
        '<div class="popup-row"><span class="label">Area</span><span class="value">' + parcel.area_ha.toLocaleString() + ' ha</span></div>' +
        '<div class="popup-row"><span class="label">Risk Level</span><span class="value">' + parcel.risk_level + '</span></div>' +
        '<div class="popup-row"><span class="label">Species</span><span class="value">' + parcel.dominant_species + '</span></div>' +
        '<div class="popup-row"><span class="label">Last Satellite</span><span class="value">' + parcel.last_satellite + '</span></div>',
        { maxWidth: 290 }
      );

      layerGroups.ndvi.addLayer(poly);
    });

    layerGroups.ndvi.addTo(map);
  }

  // ─────────────────────────────────────────────────────
  // LAYER 2 — Bark Beetle Risk Circles
  // ─────────────────────────────────────────────────────
  function buildBeetleLayer() {
    var data = window.TerraData;
    layerGroups.beetle = L.layerGroup();

    data.BEETLE_RISK_ZONES.forEach(function (zone) {
      var riskColors = {
        critical: '#DC2626',
        high:     '#EA580C',
        medium:   '#D97706',
        low:      '#16A34A'
      };
      var color = riskColors[zone.risk] || '#D97706';

      // Outer soft glow
      var glow = L.circle([zone.lat, zone.lng], {
        radius: zone.radius * 1.35,
        color: 'transparent',
        fillColor: color,
        fillOpacity: 0.05,
        interactive: false
      });

      // Main risk circle
      var circle = L.circle([zone.lat, zone.lng], {
        radius: zone.radius,
        color: color,
        weight: 2,
        opacity: 0.85,
        fillColor: color,
        fillOpacity: 0.16,
        dashArray: zone.risk === 'medium' ? '6 4' : null
      });

      // Click → highlight alert in sidebar + pan
      circle.on('click', function () {
        panToZone(zone.lat, zone.lng, 11);
        highlightAlertByZone(zone.id);
      });

      circle.on('mouseover', function (e) {
        e.target.setStyle({ fillOpacity: 0.30, weight: 3 });
      });
      circle.on('mouseout', function (e) {
        e.target.setStyle({ fillOpacity: 0.16, weight: 2 });
      });

      var riskLabel = zone.risk.toUpperCase();
      var badgeColors = {
        critical: 'background:#FEE2E2;color:#B91C1C',
        high:     'background:#FFEDD5;color:#C2410C',
        medium:   'background:#FEF3C7;color:#92400E',
        low:      'background:#DCFCE7;color:#166534'
      };

      circle.bindPopup(
        '<div class="popup-title">🪲 Bark Beetle Risk Zone</div>' +
        '<div class="popup-row"><span class="label">Zone</span><span class="value">' + zone.id + '</span></div>' +
        '<div class="popup-row"><span class="label">Location</span><span class="value">' + zone.name + '</span></div>' +
        '<div class="popup-row"><span class="label">Risk Level</span>' +
          '<span class="value" style="' + (badgeColors[zone.risk] || '') + ';padding:2px 7px;border-radius:4px;font-weight:700;">' + riskLabel + '</span></div>' +
        '<div class="popup-row"><span class="label">AI Risk Score</span><span class="value">' + zone.riskPct + '%</span></div>' +
        '<div class="popup-row"><span class="label">Affected Area</span><span class="value">' + zone.area_ha.toLocaleString() + ' ha</span></div>' +
        '<div class="popup-row"><span class="label">Last Survey</span><span class="value">' + zone.last_survey + '</span></div>' +
        '<div style="margin-top:9px;padding:8px;background:#F9FAFB;border-radius:6px;font-size:11px;color:#374151;line-height:1.5;">' +
          zone.description + '</div>',
        { maxWidth: 290 }
      );

      layerGroups.beetle.addLayer(glow);
      layerGroups.beetle.addLayer(circle);
    });

    layerGroups.beetle.addTo(map);
  }

  // ─────────────────────────────────────────────────────
  // LAYER 3 — Dryad IoT Sensor Markers
  // ─────────────────────────────────────────────────────
  function buildSensorLayer() {
    var data = window.TerraData;
    layerGroups.sensors = L.layerGroup();

    data.DRYAD_SENSORS.forEach(function (sensor) {
      var isAlert   = sensor.status_level === 'critical';
      var isWarning = sensor.status_level === 'warning';
      var dotColor  = isAlert ? '#DC2626' : isWarning ? '#D97706' : '#16A34A';
      var pulseCss  = isAlert
        ? 'animation:sensorPulse 1.4s ease-in-out infinite;'
        : isWarning
          ? 'animation:sensorPulse 2.2s ease-in-out infinite;'
          : '';

      var icon = L.divIcon({
        html:
          '<div style="' +
            'width:13px;height:13px;' +
            'border-radius:50%;' +
            'background:' + dotColor + ';' +
            'border:2.5px solid #fff;' +
            'box-shadow:0 0 0 2px ' + dotColor + '55,0 2px 5px rgba(0,0,0,.25);' +
            pulseCss +
          '"></div>' +
          '<style>' +
            '@keyframes sensorPulse{' +
              '0%,100%{box-shadow:0 0 0 2px ' + dotColor + '55;}' +
              '50%{box-shadow:0 0 0 7px ' + dotColor + '18;}' +
            '}' +
          '</style>',
        className: '',
        iconSize:   [13, 13],
        iconAnchor: [6, 6]
      });

      var statusColor = isAlert ? '#B91C1C' : isWarning ? '#92400E' : '#166534';
      var statusBg    = isAlert ? '#FEE2E2' : isWarning ? '#FEF3C7' : '#DCFCE7';

      var popup =
        '<div class="popup-title">📡 Dryad Sensor ' + sensor.id + '</div>' +
        '<div class="popup-row"><span class="label">Temperature</span><span class="value">' + sensor.temp + '°C</span></div>' +
        '<div class="popup-row"><span class="label">Humidity</span><span class="value">' + sensor.humidity + '%</span></div>' +
        '<div class="popup-row"><span class="label">CO</span><span class="value">' + sensor.co_ppm + ' ppm</span></div>' +
        '<div class="popup-row"><span class="label">Battery</span><span class="value">' + sensor.battery + '%</span></div>' +
        '<div class="popup-row"><span class="label">Last Update</span><span class="value">' + sensor.last_update + '</span></div>' +
        '<div style="margin-top:8px;padding:5px 8px;border-radius:5px;font-size:11px;font-weight:600;' +
          'background:' + statusBg + ';color:' + statusColor + ';">Status: ' + sensor.status + '</div>';

      var marker = L.marker([sensor.lat, sensor.lng], { icon: icon });
      marker.bindPopup(popup, { maxWidth: 240 });
      layerGroups.sensors.addLayer(marker);
    });

    layerGroups.sensors.addTo(map);
  }

  // ─────────────────────────────────────────────────────
  // LAYER 4 — Weather Station Markers
  // ─────────────────────────────────────────────────────
  function buildWeatherLayer() {
    var data = window.TerraData;
    layerGroups.weather = L.layerGroup();

    data.WEATHER_STATIONS.forEach(function (ws) {
      var icon = L.divIcon({
        html:
          '<div style="' +
            'width:15px;height:15px;' +
            'border-radius:50%;' +
            'background:#3B82F6;' +
            'border:2.5px solid #fff;' +
            'box-shadow:0 0 0 2px rgba(59,130,246,.35),0 2px 5px rgba(0,0,0,.2);' +
          '"></div>',
        className: '',
        iconSize:   [15, 15],
        iconAnchor: [7, 7]
      });

      var popup =
        '<div class="popup-title">🌡️ ' + ws.name + '</div>' +
        '<div class="popup-row"><span class="label">Temperature</span><span class="value">' + ws.temp + '°C</span></div>' +
        '<div class="popup-row"><span class="label">Humidity</span><span class="value">' + ws.humidity + '%</span></div>' +
        '<div class="popup-row"><span class="label">Wind</span><span class="value">' + ws.wind_kmh + ' km/h ' + ws.wind_dir + '</span></div>' +
        '<div class="popup-row"><span class="label">Precipitation</span><span class="value">' + ws.precipitation_mm + ' mm</span></div>' +
        '<div class="popup-row"><span class="label">Pressure</span><span class="value">' + ws.pressure_hpa + ' hPa</span></div>' +
        '<div class="popup-row"><span class="label">Updated</span><span class="value">' + ws.last_update + '</span></div>';

      var marker = L.marker([ws.lat, ws.lng], { icon: icon });
      marker.bindPopup(popup, { maxWidth: 230 });
      layerGroups.weather.addLayer(marker);
    });

    layerGroups.weather.addTo(map);
  }

  // ─────────────────────────────────────────────────────
  // LAYER 5 — Citizen Report Markers (purple teardrops)
  // ─────────────────────────────────────────────────────
  function buildCitizenLayer() {
    var data = window.TerraData;
    layerGroups.citizen = L.layerGroup();

    data.CITIZEN_REPORTS.forEach(function (report) {
      var sevColors = { critical:'#DC2626', high:'#EA580C', medium:'#D97706', low:'#16A34A' };
      var color = sevColors[report.severity] || '#8B5CF6';

      // Purple/violet pin for all citizen reports (distinguishable from sensor dots)
      var pinColor = '#7C3AED';

      var icon = L.divIcon({
        html:
          '<div style="position:relative;width:22px;height:28px;">' +
            '<div style="' +
              'width:22px;height:22px;' +
              'border-radius:50% 50% 50% 0;' +
              'transform:rotate(-45deg);' +
              'background:' + pinColor + ';' +
              'border:2px solid #fff;' +
              'box-shadow:0 2px 7px rgba(0,0,0,.28);' +
            '"></div>' +
            '<div style="' +
              'position:absolute;top:3px;left:3px;' +
              'font-size:11px;line-height:16px;' +
            '">' + report.photo_emoji + '</div>' +
          '</div>',
        className: '',
        iconSize:   [22, 28],
        iconAnchor: [11, 28]
      });

      var statusHtml = report.status === 'verified'
        ? '<span style="background:#DCFCE7;color:#166534;padding:2px 7px;border-radius:4px;font-size:10px;font-weight:700;">✓ Verified</span>'
        : '<span style="background:#FEF3C7;color:#92400E;padding:2px 7px;border-radius:4px;font-size:10px;font-weight:700;">⏳ Pending</span>';

      var popup =
        '<div class="popup-title">👁️ Citizen Report — ' + report.type + '</div>' +
        '<div class="popup-row"><span class="label">ID</span><span class="value">' + report.id + '</span></div>' +
        '<div class="popup-row"><span class="label">Location</span><span class="value">' + report.location + '</span></div>' +
        '<div class="popup-row"><span class="label">Submitted</span><span class="value">' + report.timestamp + '</span></div>' +
        '<div style="margin-top:8px;padding:8px;background:#F9FAFB;border-radius:6px;font-size:11px;color:#374151;line-height:1.5;">' +
          '"' + report.description + '"</div>' +
        '<div style="margin-top:8px;">' + statusHtml + '</div>';

      var marker = L.marker([report.lat, report.lng], { icon: icon });
      marker.bindPopup(popup, { maxWidth: 280 });
      layerGroups.citizen.addLayer(marker);
    });

    layerGroups.citizen.addTo(map);
  }

  // ─────────────────────────────────────────────────────
  // LAYER TOGGLES — wire checkboxes to LayerGroups
  // ─────────────────────────────────────────────────────
  function setupLayerToggles() {
    var checkboxes = document.querySelectorAll('[data-layer]');
    checkboxes.forEach(function (cb) {
      cb.addEventListener('change', function () {
        var key = this.getAttribute('data-layer');
        var lg  = layerGroups[key];
        if (!lg) return;

        if (this.checked) {
          lg.addTo(map);
        } else {
          map.removeLayer(lg);
        }
      });
    });
  }

  // ─────────────────────────────────────────────────────
  // NDVI LEGEND (bottom-right)
  // ─────────────────────────────────────────────────────
  function addNdviLegend() {
    var legend = L.control({ position: 'bottomright' });
    legend.onAdd = function () {
      var div = L.DomUtil.create('div');
      div.style.cssText =
        'background:rgba(255,255,255,0.95);padding:10px 13px;' +
        'border-radius:9px;border:1px solid #E5E7EB;' +
        'box-shadow:0 2px 8px rgba(0,0,0,.09);' +
        'font-family:"DM Sans",sans-serif;font-size:11px;line-height:1.9;' +
        'pointer-events:none;';
      div.innerHTML =
        '<div style="font-weight:700;font-size:10px;letter-spacing:.08em;' +
          'text-transform:uppercase;color:#6B7280;margin-bottom:5px;">NDVI Forest Health</div>' +
        _legendRow('#2D6A4F', 'Healthy (≥ 0.7)') +
        _legendRow('#52B788', 'Moderate (0.5–0.7)') +
        _legendRow('#D97706', 'Stressed (0.3–0.5)') +
        _legendRow('#DC2626', 'Critical (< 0.3)');
      return div;
    };
    legend.addTo(map);
  }

  function _legendRow(color, label) {
    return '<div style="display:flex;align-items:center;gap:6px;">' +
      '<span style="display:inline-block;width:13px;height:13px;' +
        'background:' + color + ';border-radius:3px;flex-shrink:0;opacity:.85;"></span>' +
      label + '</div>';
  }

  // ─────────────────────────────────────────────────────
  // HELPERS — used by sidebar / alerts
  // ─────────────────────────────────────────────────────
  function panToZone(lat, lng, zoom) {
    if (map) map.setView([lat, lng], zoom || 11, { animate: true });
  }

  function highlightAlertByZone(zoneId) {
    document.querySelectorAll('.alert-item').forEach(function (el) {
      el.classList.remove('highlighted');
      if (el.getAttribute('data-zone') === zoneId) {
        el.classList.add('highlighted');
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  // Public API used from dashboard.html inline script and alerts.js
  window.TerraMap = {
    init: initMap,
    panToZone: panToZone,
    highlightZone: highlightAlertByZone,
    invalidate: function () { if (map) map.invalidateSize(); }
  };

  // Also expose panMapToZone used in alerts.js click handlers
  window.panMapToZone = function (zoneId) {
    var zone = (window.TerraData.BEETLE_RISK_ZONES || []).find(function (z) {
      return z.id === zoneId;
    });
    if (zone) panToZone(zone.lat, zone.lng, 11);
  };

})();
