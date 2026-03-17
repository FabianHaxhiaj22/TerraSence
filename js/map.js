// Wait for everything to load
window.addEventListener('load', function() {
    console.log('Map script loaded');

    // Find the map container
    var mapContainer = document.getElementById('map');
    if (!mapContainer) {
        console.error('No element with id="map" found!');
        // Try other possible IDs
        var possible = document.querySelector('.map-container, .map, [class*="map"]');
        console.log('Found alternative:', possible);
        return;
    }

    // Force the container to have height
    mapContainer.style.width = '100%';
    mapContainer.style.height = '100%';
    mapContainer.style.minHeight = '500px';
    mapContainer.style.position = 'relative';

    console.log('Map container size:', mapContainer.offsetWidth, mapContainer.offsetHeight);

    // Initialize map
    var map = L.map(mapContainer).setView([50.9, 11.0], 9);

    // Add tiles
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18
    }).addTo(map);

    // Force redraw
    setTimeout(function() {
        map.invalidateSize();
        console.log('Map invalidated');
    }, 300);

    // ===== FOREST HEALTH POLYGONS =====
    var forestParcels = [
        {
            name: "Hainich National Park",
            ndvi: 0.82,
            status: "Healthy",
            area: 7500,
            color: "rgba(45, 106, 79, 0.4)",
            border: "#2D6A4F",
            coords: [[51.12, 10.30], [51.12, 10.47], [51.03, 10.47], [51.03, 10.30]]
        },
        {
            name: "Thuringian Forest — West",
            ndvi: 0.28,
            status: "Critical",
            area: 15200,
            color: "rgba(220, 38, 38, 0.35)",
            border: "#DC2626",
            coords: [[50.65, 10.45], [50.65, 10.75], [50.52, 10.75], [50.52, 10.45]]
        },
        {
            name: "Thuringian Forest — Central",
            ndvi: 0.38,
            status: "Stressed",
            area: 12800,
            color: "rgba(217, 119, 6, 0.35)",
            border: "#D97706",
            coords: [[50.68, 10.75], [50.68, 11.05], [50.55, 11.05], [50.55, 10.75]]
        },
        {
            name: "Ilmenau Region",
            ndvi: 0.41,
            status: "Stressed",
            area: 5800,
            color: "rgba(217, 119, 6, 0.35)",
            border: "#D97706",
            coords: [[50.73, 10.85], [50.73, 11.00], [50.65, 11.00], [50.65, 10.85]]
        },
        {
            name: "Schwarza Valley",
            ndvi: 0.55,
            status: "Moderate",
            area: 4200,
            color: "rgba(149, 213, 178, 0.4)",
            border: "#95D5B2",
            coords: [[50.67, 11.10], [50.67, 11.25], [50.58, 11.25], [50.58, 11.10]]
        },
        {
            name: "Saalfeld Forests",
            ndvi: 0.61,
            status: "Moderate",
            area: 3100,
            color: "rgba(149, 213, 178, 0.4)",
            border: "#95D5B2",
            coords: [[50.70, 11.28], [50.70, 11.42], [50.60, 11.42], [50.60, 11.28]]
        },
        {
            name: "Kyffhäuser Forests",
            ndvi: 0.76,
            status: "Healthy",
            area: 2900,
            color: "rgba(45, 106, 79, 0.4)",
            border: "#2D6A4F",
            coords: [[51.42, 10.95], [51.42, 11.15], [51.32, 11.15], [51.32, 10.95]]
        },
        {
            name: "Jena Forests",
            ndvi: 0.58,
            status: "Moderate",
            area: 3400,
            color: "rgba(149, 213, 178, 0.4)",
            border: "#95D5B2",
            coords: [[50.98, 11.50], [50.98, 11.65], [50.88, 11.65], [50.88, 11.50]]
        }
    ];

    var forestLayer = L.layerGroup();
    forestParcels.forEach(function(p) {
        L.polygon(p.coords, {
            color: p.border,
            fillColor: p.color,
            fillOpacity: 0.5,
            weight: 2
        }).bindPopup(
            '<div style="font-family:sans-serif">' +
            '<strong style="font-size:14px">' + p.name + '</strong><br>' +
            '<span style="color:#6B7280">NDVI: ' + p.ndvi + ' — ' + p.status + '</span><br>' +
            '<span style="color:#6B7280">Area: ' + p.area.toLocaleString() + ' ha</span><br>' +
            '<span style="color:#9CA3AF;font-size:11px">Sentinel-2 update: March 15, 2026</span></div>'
        ).addTo(forestLayer);
    });
    forestLayer.addTo(map);

    // ===== BEETLE RISK ZONES =====
    var beetleLayer = L.layerGroup();
    var beetleZones = [
        { lat: 50.58, lng: 10.75, radius: 8000, color: "#DC2626", label: "CRITICAL", name: "Thuringian Forest South", detail: "Active outbreak — 12,500 ha" },
        { lat: 51.05, lng: 10.45, radius: 5000, color: "#D97706", label: "HIGH", name: "Hainich Edge", detail: "Beetle galleries — 3,200 ha" },
        { lat: 50.70, lng: 10.90, radius: 6000, color: "#D97706", label: "HIGH", name: "Ilmenau Area", detail: "Stress rising — 5,800 ha" },
        { lat: 50.62, lng: 11.15, radius: 4000, color: "#EAB308", label: "MEDIUM", name: "Schwarza Valley", detail: "Watch zone — 2,100 ha" },
        { lat: 50.64, lng: 11.33, radius: 3500, color: "#EAB308", label: "MEDIUM", name: "Saalfeld", detail: "Monitoring — 1,500 ha" }
    ];
    beetleZones.forEach(function(z) {
        L.circle([z.lat, z.lng], {
            radius: z.radius,
            color: z.color,
            fillColor: z.color,
            fillOpacity: 0.2,
            weight: 2,
            dashArray: '5,5'
        }).bindPopup(
            '<div style="font-family:sans-serif">' +
            '<strong style="color:' + z.color + '">' + z.label + ' — ' + z.name + '</strong><br>' +
            z.detail + '</div>'
        ).addTo(beetleLayer);
    });
    beetleLayer.addTo(map);

    // ===== SENSORS =====
    var sensorLayer = L.layerGroup();
    var sensors = [
        { lat: 50.60, lng: 10.72, id: "TH-001", temp: 19.2, hum: 58, co: 0.3, status: "Normal" },
        { lat: 50.55, lng: 10.85, id: "TH-007", temp: 22.1, hum: 41, co: 0.8, status: "Warning" },
        { lat: 51.06, lng: 10.40, id: "TH-012", temp: 17.8, hum: 67, co: 0.2, status: "Normal" },
        { lat: 50.68, lng: 10.95, id: "TH-019", temp: 20.5, hum: 49, co: 0.5, status: "Elevated" },
        { lat: 50.63, lng: 11.20, id: "TH-023", temp: 18.9, hum: 61, co: 0.2, status: "Normal" },
        { lat: 51.35, lng: 11.08, id: "TH-031", temp: 16.7, hum: 72, co: 0.1, status: "Normal" },
        { lat: 50.95, lng: 11.55, id: "TH-038", temp: 18.4, hum: 64, co: 0.3, status: "Normal" },
        { lat: 50.72, lng: 10.60, id: "TH-044", temp: 21.8, hum: 43, co: 1.2, status: "Alert" },
        { lat: 50.50, lng: 10.95, id: "TH-051", temp: 20.1, hum: 52, co: 0.4, status: "Normal" }
    ];
    sensors.forEach(function(s) {
        var color = s.status === "Normal" ? "#22C55E" : s.status === "Alert" ? "#DC2626" : "#D97706";
        L.circleMarker([s.lat, s.lng], {
            radius: 6, color: color, fillColor: color, fillOpacity: 0.8, weight: 2
        }).bindPopup(
            '<div style="font-family:sans-serif">' +
            '<strong>Dryad Sensor ' + s.id + '</strong><br>' +
            'Temp: ' + s.temp + '°C | Humidity: ' + s.hum + '%<br>' +
            'CO: ' + s.co + 'ppm | Status: <strong style="color:' + color + '">' + s.status + '</strong><br>' +
            '<span style="color:#9CA3AF;font-size:11px">Updated: 2 min ago</span></div>'
        ).addTo(sensorLayer);
    });
    sensorLayer.addTo(map);

    // ===== WEATHER STATIONS =====
    var weatherLayer = L.layerGroup();
    var stations = [
        { lat: 50.98, lng: 11.03, name: "Erfurt", temp: 21, wind: "12 km/h NW" },
        { lat: 50.61, lng: 10.69, name: "Suhl", temp: 18, wind: "8 km/h W" },
        { lat: 50.93, lng: 11.59, name: "Jena", temp: 22, wind: "15 km/h SW" },
        { lat: 51.50, lng: 10.79, name: "Nordhausen", temp: 19, wind: "10 km/h N" },
        { lat: 50.88, lng: 12.08, name: "Gera", temp: 20, wind: "11 km/h E" }
    ];
    stations.forEach(function(w) {
        L.circleMarker([w.lat, w.lng], {
            radius: 7, color: "#2563EB", fillColor: "#2563EB", fillOpacity: 0.7, weight: 2
        }).bindPopup(
            '<div style="font-family:sans-serif">' +
            '<strong>Weather: ' + w.name + '</strong><br>' +
            w.temp + '°C | Wind: ' + w.wind + '</div>'
        ).addTo(weatherLayer);
    });
    weatherLayer.addTo(map);

    // ===== CITIZEN REPORTS =====
    var citizenLayer = L.layerGroup();
    var reports = [
        { lat: 50.59, lng: 10.78, text: "Bark beetle exit holes on spruce", verified: true },
        { lat: 50.71, lng: 10.88, text: "Brown canopy patches from trail", verified: true },
        { lat: 51.04, lng: 10.42, text: "Dead timber, bark peeling", verified: false },
        { lat: 50.65, lng: 11.18, text: "Dry streambed in wet area", verified: true },
        { lat: 50.55, lng: 10.92, text: "Sawdust at base of spruce trees", verified: true },
        { lat: 50.90, lng: 11.52, text: "Healthy forest, no issues", verified: true }
    ];
    reports.forEach(function(r) {
        var icon = L.divIcon({
            className: 'citizen-marker',
            html: '<div style="background:#7C3AED;width:12px;height:12px;border-radius:50%;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)"></div>',
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });
        L.marker([r.lat, r.lng], { icon: icon }).bindPopup(
            '<div style="font-family:sans-serif">' +
            '<strong>' + r.text + '</strong><br>' +
            (r.verified ? '<span style="color:#22C55E">✓ Verified</span>' : '<span style="color:#D97706">⏳ Pending</span>') + '</div>'
        ).addTo(citizenLayer);
    });
    citizenLayer.addTo(map);

    // ===== LAYER TOGGLE =====
    var layerMap = {
        'ndvi':    forestLayer,
        'beetle':  beetleLayer,
        'sensors': sensorLayer,
        'weather': weatherLayer,
        'citizen': citizenLayer
    };

    document.querySelectorAll('[data-layer]').forEach(function(cb) {
        cb.addEventListener('change', function() {
            var key = this.getAttribute('data-layer');
            var lg = layerMap[key];
            if (!lg) return;
            if (cb.checked) {
                map.addLayer(lg);
            } else {
                map.removeLayer(lg);
            }
        });
    });

    // Expose for alerts.js click handlers
    window.panMapToZone = function(zoneId) {
        var zoneCoords = {
            'BZ-01': [50.58, 10.75],
            'BZ-02': [51.05, 10.45],
            'BZ-03': [50.70, 10.90],
            'BZ-04': [50.62, 11.15],
            'BZ-05': [50.64, 11.33]
        };
        var coords = zoneCoords[zoneId];
        if (coords) map.setView(coords, 11, { animate: true });
    };

    console.log('All layers added successfully');
});

// Stub so dashboard.html bootstrap TerraMap.init() call is a no-op
// (map self-initializes on window.load above)
window.TerraMap = {
    init: function() {},
    invalidate: function() {},
    panToZone: function() {},
    highlightZone: function() {}
};
