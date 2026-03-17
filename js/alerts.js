/* =====================================================
   TerraSense — alerts.js
   Renders: alert feed, citizen reports, data sources,
   risk summary counters, topbar date. Simulates live updates.
   ===================================================== */

(function () {
  'use strict';

  // ── Alert level config ──────────────────────────────
  var LEVEL = {
    critical: { dot: '#DC2626', icon: '🔴', css: '' },
    warning:  { dot: '#D97706', icon: '🟠', css: '' },
    info:     { dot: '#16A34A', icon: '🟢', css: '' }
  };

  // ── Render alert feed ───────────────────────────────
  function renderAlerts(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;

    var alerts = window.TerraData.ALERTS;
    container.innerHTML = '';

    alerts.forEach(function (alert, idx) {
      container.appendChild(buildAlertEl(alert, idx));
    });
  }

  function buildAlertEl(alert, idx) {
    var cfg = LEVEL[alert.level] || LEVEL.info;
    var el  = document.createElement('div');
    el.className = 'alert-item';
    el.setAttribute('data-zone', alert.zone || '');
    el.setAttribute('data-alert-id', alert.id);
    if (idx !== undefined) el.style.animationDelay = (idx * 0.04) + 's';

    el.innerHTML =
      '<div class="alert-dot-col" style="padding-top:3px;">' +
        '<div style="width:9px;height:9px;border-radius:50%;background:' + cfg.dot + ';flex-shrink:0;"></div>' +
      '</div>' +
      '<div class="alert-body">' +
        '<div class="alert-message">' + cfg.icon + ' ' + alert.title + '</div>' +
        '<div style="font-size:11.5px;color:#6B7280;margin:3px 0 2px;line-height:1.45;">' + alert.detail + '</div>' +
        '<div class="alert-meta">' +
          '<span class="alert-time">' + alert.time + '</span>' +
          (alert.zone ? '<span>· ' + alert.zone + '</span>' : '') +
        '</div>' +
      '</div>';

    // Click → pan map + highlight self
    el.addEventListener('click', function () {
      if (alert.zone) {
        window.panMapToZone && window.panMapToZone(alert.zone);
        window.TerraMap && window.TerraMap.highlightZone && window.TerraMap.highlightZone(alert.zone);
      }
      document.querySelectorAll('.alert-item').forEach(function (a) {
        a.classList.remove('highlighted');
      });
      el.classList.add('highlighted');
    });

    return el;
  }

  // ── Simulated new alert injection (after 20s) ───────
  function scheduleNewAlerts() {
    var queue = [
      {
        id: 'AL-NEW-01', level: 'warning',
        title: 'Pheromone trap spike — Sector Rennsteig (TH-09)',
        detail: 'Catch: 318 beetles/day — 3.4× above March average. Intervention flag raised.',
        time: 'just now', zone: null
      },
      {
        id: 'AL-NEW-02', level: 'info',
        title: 'Sentinel-2 acquisition scheduled in 2 hours',
        detail: 'Coverage: Thuringia East — Saalfeld, Jena, Schwarza sectors.',
        time: 'just now', zone: null
      }
    ];
    var qi = 0;

    function inject() {
      if (qi >= queue.length) return;
      var alert = queue[qi++];
      window.TerraData.ALERTS.unshift(alert);

      var container = document.getElementById('alert-feed');
      if (container) {
        var el = buildAlertEl(alert);
        el.classList.add('new-alert');
        container.insertBefore(el, container.firstChild);
        updateBellBadge();
      }
      setTimeout(inject, 25000 + Math.random() * 12000);
    }

    setTimeout(inject, 20000);
  }

  function updateBellBadge() {
    var b = document.querySelector('.bell-badge');
    if (!b) return;
    b.textContent = (parseInt(b.textContent, 10) || 0) + 1;
    b.style.animation = 'none';
    b.offsetHeight; // reflow
    b.style.animation = 'bounce 0.6s ease';
  }

  // ── Render citizen reports ──────────────────────────
  function renderCitizenReports(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;

    // Show only first 4
    var reports = window.TerraData.CITIZEN_REPORTS.slice(0, 4);
    container.innerHTML = '';

    reports.forEach(function (report) {
      var el = document.createElement('div');
      el.className = 'citizen-card';

      var statusHtml = report.status === 'verified'
        ? '<span class="verified-badge">✓ Verified</span>'
        : '<span class="pending-badge">⏳ Pending</span>';

      el.innerHTML =
        '<div class="citizen-photo" style="background:' + report.photo_bg + ';">' + report.photo_emoji + '</div>' +
        '<div class="citizen-content">' +
          '<div class="citizen-type">' + report.short + '</div>' +
          '<div class="citizen-location">📍 ' + report.area + '</div>' +
          '<div class="citizen-footer">' +
            statusHtml +
            '<span style="font-size:11px;color:#9CA3AF;">' + report.timestamp + '</span>' +
          '</div>' +
        '</div>';

      container.appendChild(el);
    });
  }

  // ── Render data sources ──────────────────────────────
  function renderDataSources(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;

    var sources = window.TerraData.DATA_SOURCES;
    container.innerHTML = '';

    sources.forEach(function (src) {
      var el = document.createElement('div');
      el.className = 'source-item';

      var isPending = src.status === 'pending';
      var dotColor  = isPending ? '#D97706' : '#16A34A';
      var dotAnim   = (!isPending && src.live)
        ? 'animation:sourcePulse 2s ease-in-out infinite;'
        : '';

      el.innerHTML =
        '<span class="source-status">' + src.icon + '</span>' +
        '<div style="flex:1;min-width:0;">' +
          '<div style="font-weight:600;font-size:13px;color:#1F2937;">' + src.name + '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:6px;">' +
          '<div style="width:7px;height:7px;border-radius:50%;background:' + dotColor + ';' + dotAnim + 'flex-shrink:0;"></div>' +
          '<span style="font-size:11px;color:#6B7280;white-space:nowrap;">' + src.detail + '</span>' +
        '</div>';

      container.appendChild(el);
    });

    // Inject keyframe if not already present
    if (!document.getElementById('sourcePulseKF')) {
      var s = document.createElement('style');
      s.id = 'sourcePulseKF';
      s.textContent = '@keyframes sourcePulse{0%,100%{opacity:1;}50%{opacity:.45;}}';
      document.head.appendChild(s);
    }
  }

  // ── Risk summary stat counters ───────────────────────
  function renderRiskSummary() {
    animateCounter('stat-zones',    12);
    animateCounter('stat-critical', 3);
    animateCounter('stat-hectares', 45200, true);
  }

  function animateCounter(id, target, thousands) {
    var el = document.getElementById(id);
    if (!el) return;
    var duration = 1100;
    var start = performance.now();
    function tick(now) {
      var p = Math.min((now - start) / duration, 1);
      var e = 1 - Math.pow(1 - p, 3); // ease-out-cubic
      var v = Math.round(e * target);
      el.textContent = thousands ? v.toLocaleString() : v;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // ── Topbar live date ─────────────────────────────────
  function startClock() {
    function update() {
      var el = document.getElementById('topbar-date');
      if (!el) return;
      var now  = new Date();
      var opts = { weekday:'short', year:'numeric', month:'short', day:'numeric',
                   hour:'2-digit', minute:'2-digit' };
      el.textContent = now.toLocaleString('en-GB', opts);
    }
    update();
    setInterval(update, 30000);
  }

  // ── Public init ──────────────────────────────────────
  window.TerraAlerts = {
    init: function () {
      renderAlerts('alert-feed');
      renderCitizenReports('citizen-reports-list');
      renderDataSources('data-sources-list');
      renderRiskSummary();
      startClock();
      scheduleNewAlerts();
    }
  };

})();
