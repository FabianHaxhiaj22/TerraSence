/* =====================================================
   TerraSense — map.js
   Leaflet map initialization + all layer logic for Thuringia
   ===================================================== */

(function () {
  'use strict';

  // Layer group references for toggle controls
  const layers = {
    ndvi: null,
    beetle: null,
    sensors: null,
    weather: null,
    citizen: null
  };

  let map = null;
  let highlightedZoneId = null;

  // ── Init map ──────────────────────────────────────────
  function initMap() {
    map = L.map('map', {
      center: [50.9, 11.0],
      zoom: 9,
      zoomControl: true,
      attributionControl: true
    });

    // Base tile layer — OpenStreetMap (no API key needed)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18
    }).addTo(map);

    // Build all layers
    buildNdviLayer();
    buildBeetleLayer();
    buildSensorLayer();
    buildWeatherLayer();
    buildCitizenLayer();

    // Set up checkbox toggles
    setupLayerToggles();

    return map;
  }

  // ── NDVI Forest Health Layer ──────────────────────────
  function buildNdviLayer() {
    const { FOREST_PARCELS, getNdviColor } = window.TerraData;

    layers.ndvi = L.layerGroup();

    FOREST_PARCELS.forEach(parcel => {
      // Convert [lat,lng] pairs to Leaflet polygon
      const latlngs = parcel.coords.map(c => [c[0], c[1]]);

      const color = getNdviColor(parcel.ndvi);
      const poly = L.polygon(latlngs, {
        color: color,
        weight: 1.5,
        opacity: 0.8,
        fillColor: color,
        fillOpacity: 0.35,
        className: `forest-parcel parcel-${parcel.id}`
      });

      const healthLabel = parcel.health.charAt(0).toUpperCase() + parcel.health.slice(1);
      const ndviPct = Math.round(parcel.ndvi * 100);

      poly.bindPopup(`
        <div class="popup-title">🌲 ${parcel.name}</div>
        <div class="popup-row">
          <span class="label">Parcel ID</span>
          <span class="value">${parcel.id}</span>
        </div>
        <div class="popup-row">
          <span class="label">Health Status</span>
          <span class="value" style="color:${color}">${healthLabel}</span>
        </div>
        <div class="popup-row">
          <span class="label">NDVI Index</span>
          <span class="value">${parcel.ndvi.toFixed(2)} (${ndviPct}%)</span>
        </div>
        <div class="popup-row">
          <span class="label">Area</span>
          <span class="value">${parcel.area_ha.toLocaleString()} ha</span>
        </div>
        <div class="popup-row">
          <span class="label">Dominant Species</span>
          <span class="value">${parcel.dominant_species}</span>
        </div>
        <div style="margin-top:8px; padding-top:8px; border-top:1px solid #E5E7EB; font-size:11px; color:#6B7280; line-height:1.5;">
          ${parcel.notes}
        </div>
      `, { maxWidth: 280 });

      poly.on('mouseover', function () {
        this.setStyle({ fillOpacity: 0.6, weight: 2.5 });
      });
      poly.on('mouseout', function () {
        this.setStyle({ fillOpacity: 0.35, weight: 1.5 });
      });

      layers.ndvi.addLayer(poly);
    });

    layers.ndvi.addTo(map);
  }

  // ── Bark Beetle Risk Zones ────────────────────────────
  function buildBeetleLayer() {
    const { BEETLE_RISK_ZONES, getRiskLabel } = window.TerraData;

    layers.beetle = L.layerGroup();

    BEETLE_RISK_ZONES.forEach(zone => {
      // Outer glow ring
      const glow = L.circle([zone.lat, zone.lng], {
        radius: zone.radius * 1.3,
        color: zone.color,
        weight: 0,
        fillColor: zone.color,
        fillOpacity: 0.06
      });

      // Main risk circle
      const circle = L.circle([zone.lat, zone.lng], {
        radius: zone.radius,
        color: zone.color,
        weight: 2,
        opacity: 0.8,
        fillColor: zone.color,
        fillOpacity: 0.18,
        className: `beetle-zone zone-${zone.id}`
      });

      const riskLabel = getRiskLabel(zone.risk);
      const riskColors = {
        critical: '#DC2626',
        high: '#EA580C',
        medium: '#D97706',
        low: '#16A34A'
      };

      circle.bindPopup(`
        <div class="popup-title">🪲 Bark Beetle Risk Zone</div>
        <div class="popup-row">
          <span class="label">Zone ID</span>
          <span class="value">${zone.id}</span>
        </div>
        <div class="popup-row">
          <span class="label">Location</span>
          <span class="value">${zone.name}</span>
        </div>
        <div class="popup-row">
          <span class="label">Risk Level</span>
          <span class="value" style="color:${zone.color}; font-weight:700;">${riskLabel}</span>
        </div>
        <div class="popup-row">
          <span class="label">Risk Score</span>
          <span class="value">${zone.riskPct}%</span>
        </div>
        <div class="popup-row">
          <span class="label">Affected Area</span>
          <span class="value">${zone.area_ha.toLocaleString()} ha</span>
        </div>
        <div class="popup-row">
          <span class="label">Last Survey</span>
          <span class="value">${zone.last_survey}</span>
        </div>
        <div style="margin-top:8px; padding-top:8px; border-top:1px solid #E5E7EB; font-size:11px; color:#6B7280; line-height:1.5;">
          ${zone.description}
        </div>
      `, { maxWidth: 280 });

      circle.on('click', function () {
        highlightAlert(zone.id);
      });

      circle.on('mouseover', function () {
        this.setStyle({ fillOpacity: 0.35, weight: 3 });
      });
      circle.on('mouseout', function () {
        this.setStyle({ fillOpacity: 0.18, weight: 2 });
      });

      layers.beetle.addLayer(glow);
      layers.beetle.addLayer(circle);
    });

    layers.beetle.addTo(map);
  }

  // ── Dryad IoT Sensor Markers ──────────────────────────
  function buildSensorLayer() {
    const { DRYAD_SENSORS } = window.TerraData;

    layers.sensors = L.layerGroup();

    DRYAD_SENSORS.forEach(sensor => {
      const isAlert = sensor.alert;
      const color = isAlert ? '#DC2626' : '#16A34A';
      const bgColor = isAlert ? '#FEE2E2' : '#DCFCE7';

      // Custom dot marker
      const icon = L.divIcon({
        html: `
          <div style="
            width:14px; height:14px;
            border-radius:50%;
            background:${color};
            border:2.5px solid white;
            box-shadow:0 0 0 2px ${color}40, 0 2px 6px rgba(0,0,0,.2);
            ${isAlert ? 'animation: sensor-pulse 1.5s ease-in-out infinite;' : ''}
          "></div>
          <style>
            @keyframes sensor-pulse {
              0%,100%{box-shadow:0 0 0 2px ${color}60,0 2px 6px rgba(0,0,0,.2);}
              50%{box-shadow:0 0 0 6px ${color}20,0 2px 6px rgba(0,0,0,.2);}
            }
          </style>
        `,
        className: '',
        iconSize: [14, 14],
        iconAnchor: [7, 7]
      });

      const marker = L.marker([sensor.lat, sensor.lng], { icon });

      const aqColor = sensor.air_quality === 'Excellent' || sensor.air_quality === 'Good'
        ? '#16A34A' : sensor.air_quality === 'Moderate' ? '#D97706' : '#DC2626';

      marker.bindPopup(`
        <div class="popup-title">📡 Dryad Sensor ${sensor.id}</div>
        <div class="popup-row">
          <span class="label">Temperature</span>
          <span class="value">${sensor.temp}°C</span>
        </div>
        <div class="popup-row">
          <span class="label">Humidity</span>
          <span class="value">${sensor.humidity}%</span>
        </div>
        <div class="popup-row">
          <span class="label">CO₂</span>
          <span class="value">${sensor.co2} ppm</span>
        </div>
        <div class="popup-row">
          <span class="label">VOC</span>
          <span class="value">${sensor.voc} µg/m³</span>
        </div>
        <div class="popup-row">
          <span class="label">Air Quality</span>
          <span class="value" style="color:${aqColor}">${sensor.air_quality}</span>
        </div>
        <div class="popup-row">
          <span class="label">Battery</span>
          <span class="value">${sensor.battery}%</span>
        </div>
        <div class="popup-row">
          <span class="label">Last Update</span>
          <span class="value">${sensor.last_update}</span>
        </div>
        ${isAlert ? `<div style="margin-top:8px;padding:4px 8px;background:#FEE2E2;border-radius:4px;font-size:11px;color:#B91C1C;font-weight:600;">⚠ Elevated VOC — possible fire/smoke signal</div>` : ''}
      `, { maxWidth: 260 });

      layers.sensors.addLayer(marker);
    });

    layers.sensors.addTo(map);
  }

  // ── Weather Station Markers ──────────────────────────
  function buildWeatherLayer() {
    const { WEATHER_STATIONS } = window.TerraData;

    layers.weather = L.layerGroup();

    WEATHER_STATIONS.forEach(station => {
      const icon = L.divIcon({
        html: `
          <div style="
            width:16px; height:16px;
            border-radius:50%;
            background:#3B82F6;
            border:2.5px solid white;
            box-shadow:0 0 0 2px rgba(59,130,246,.3), 0 2px 6px rgba(0,0,0,.2);
            display:flex; align-items:center; justify-content:center;
            font-size:7px; color:white;
          ">🌡</div>
        `,
        className: '',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });

      const marker = L.marker([station.lat, station.lng], { icon });

      marker.bindPopup(`
        <div class="popup-title">🌡️ ${station.name}</div>
        <div class="popup-row">
          <span class="label">Temperature</span>
          <span class="value">${station.temp}°C</span>
        </div>
        <div class="popup-row">
          <span class="label">Humidity</span>
          <span class="value">${station.humidity}%</span>
        </div>
        <div class="popup-row">
          <span class="label">Wind</span>
          <span class="value">${station.wind_kmh} km/h ${station.wind_dir}</span>
        </div>
        <div class="popup-row">
          <span class="label">Precipitation</span>
          <span class="value">${station.precipitation_mm} mm</span>
        </div>
        <div class="popup-row">
          <span class="label">Pressure</span>
          <span class="value">${station.pressure_hpa} hPa</span>
        </div>
        <div class="popup-row">
          <span class="label">Updated</span>
          <span class="value">${station.last_update}</span>
        </div>
      `, { maxWidth: 240 });

      layers.weather.addLayer(marker);
    });

    layers.weather.addTo(map);
  }

  // ── Citizen Report Markers ───────────────────────────
  function buildCitizenLayer() {
    const { CITIZEN_REPORTS } = window.TerraData;

    layers.citizen = L.layerGroup();

    CITIZEN_REPORTS.forEach(report => {
      const severityColors = {
        critical: '#DC2626',
        high: '#EA580C',
        medium: '#D97706',
        low: '#16A34A'
      };
      const color = severityColors[report.severity] || '#6B7280';

      const icon = L.divIcon({
        html: `
          <div style="
            width:24px; height:28px;
            position:relative;
          ">
            <div style="
              width:24px; height:24px;
              border-radius:50% 50% 50% 0;
              transform:rotate(-45deg);
              background:${color};
              border:2px solid white;
              box-shadow:0 2px 8px rgba(0,0,0,.25);
            "></div>
            <div style="
              position:absolute;
              top:4px; left:4px;
              font-size:12px;
              transform:rotate(0deg);
            ">${report.photo_emoji}</div>
          </div>
        `,
        className: '',
        iconSize: [24, 28],
        iconAnchor: [12, 28]
      });

      const marker = L.marker([report.lat, report.lng], { icon });

      const statusBadge = report.status === 'verified'
        ? '<span style="background:#DCFCE7;color:#166534;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;">✓ Verified</span>'
        : '<span style="background:#FEF3C7;color:#92400E;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;">⏳ Pending</span>';

      marker.bindPopup(`
        <div class="popup-title">👁 Citizen Report — ${report.type}</div>
        <div class="popup-row">
          <span class="label">Report ID</span>
          <span class="value">${report.id}</span>
        </div>
        <div class="popup-row">
          <span class="label">Location</span>
          <span class="value">${report.location}</span>
        </div>
        <div class="popup-row">
          <span class="label">Reporter</span>
          <span class="value">${report.reporter}</span>
        </div>
        <div class="popup-row">
          <span class="label">Submitted</span>
          <span class="value">${report.timestamp}</span>
        </div>
        <div style="margin-top:8px; padding:8px; background:#F9FAFB; border-radius:6px; font-size:11px; color:#374151; line-height:1.5;">
          "${report.description}"
        </div>
        <div style="margin-top:8px;">${statusBadge}</div>
      `, { maxWidth: 280 });

      layers.citizen.addLayer(marker);
    });

    layers.citizen.addTo(map);
  }

  // ── Layer toggle controls ─────────────────────────────
  function setupLayerToggles() {
    const toggles = document.querySelectorAll('[data-layer]');
    toggles.forEach(checkbox => {
      checkbox.addEventListener('change', function () {
        const layerKey = this.getAttribute('data-layer');
        if (!layers[layerKey]) return;

        if (this.checked) {
          layers[layerKey].addTo(map);
        } else {
          map.removeLayer(layers[layerKey]);
        }
      });
    });
  }

  // ── Highlight alert / zone from sidebar click ─────────
  function highlightAlert(zoneId) {
    highlightedZoneId = zoneId;

    // Highlight corresponding alert row
    document.querySelectorAll('.alert-item').forEach(el => {
      el.classList.remove('highlighted');
      if (el.getAttribute('data-zone') === zoneId) {
        el.classList.add('highlighted');
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  // Allow sidebar alerts to pan map to zone
  window.panMapToZone = function (zoneId) {
    const { BEETLE_RISK_ZONES } = window.TerraData;
    const zone = BEETLE_RISK_ZONES.find(z => z.id === zoneId);
    if (zone && map) {
      map.setView([zone.lat, zone.lng], 11, { animate: true });
    }
  };

  // ── Legend ───────────────────────────────────────────
  function addLegend() {
    const legend = L.control({ position: 'bottomright' });
    legend.onAdd = function () {
      const div = L.DomUtil.create('div', 'map-legend');
      div.style.cssText = `
        background:white; padding:10px 12px; border-radius:8px;
        border:1px solid #E5E7EB; box-shadow:0 2px 8px rgba(0,0,0,.08);
        font-family:'DM Sans',sans-serif; font-size:11px; line-height:1.8;
      `;
      div.innerHTML = `
        <div style="font-weight:700;font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:#6B7280;margin-bottom:6px;">NDVI Health</div>
        <div><span style="display:inline-block;width:12px;height:12px;background:#2D6A4F;border-radius:2px;margin-right:5px;vertical-align:middle;"></span>Healthy (≥ 0.7)</div>
        <div><span style="display:inline-block;width:12px;height:12px;background:#95D5B2;border-radius:2px;margin-right:5px;vertical-align:middle;"></span>Moderate (0.5–0.7)</div>
        <div><span style="display:inline-block;width:12px;height:12px;background:#D97706;border-radius:2px;margin-right:5px;vertical-align:middle;"></span>Stressed (0.3–0.5)</div>
        <div><span style="display:inline-block;width:12px;height:12px;background:#DC2626;border-radius:2px;margin-right:5px;vertical-align:middle;"></span>Critical (< 0.3)</div>
      `;
      return div;
    };
    legend.addTo(map);
  }

  // ── Public API ────────────────────────────────────────
  window.TerraMap = {
    init: function () {
      initMap();
      addLegend();
    },
    highlightZone: highlightAlert,
    getLayers: () => layers
  };

})();
