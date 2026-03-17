/* =====================================================
   TerraSense — alerts.js
   Alert feed rendering and live simulation
   ===================================================== */

(function () {
  'use strict';

  const LEVEL_CONFIG = {
    critical: { dot: '#DC2626', icon: '🔴', label: 'CRITICAL' },
    warning:  { dot: '#D97706', icon: '🟡', label: 'WARNING'  },
    info:     { dot: '#16A34A', icon: '🟢', label: 'INFO'     }
  };

  // ── Render the alerts panel ───────────────────────────
  function renderAlerts(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const { ALERTS } = window.TerraData;

    container.innerHTML = '';
    ALERTS.forEach((alert, idx) => {
      container.appendChild(buildAlertEl(alert, idx));
    });
  }

  function buildAlertEl(alert, idx) {
    const cfg = LEVEL_CONFIG[alert.level] || LEVEL_CONFIG.info;

    const el = document.createElement('div');
    el.className = 'alert-item';
    el.setAttribute('data-zone', alert.zone || '');
    el.setAttribute('data-alert-id', alert.id);
    el.style.animationDelay = `${idx * 0.05}s`;

    el.innerHTML = `
      <div class="alert-dot-col">
        <div class="dot" style="background:${cfg.dot};"></div>
      </div>
      <div class="alert-body">
        <div class="alert-message">${cfg.icon} ${alert.message}</div>
        <div class="alert-meta">
          <span class="alert-time">${alert.time}</span>
          ${alert.zone ? `<span>· Zone ${alert.zone}</span>` : ''}
        </div>
      </div>
    `;

    // Click → pan map to zone + highlight
    el.addEventListener('click', function () {
      if (alert.zone) {
        window.panMapToZone && window.panMapToZone(alert.zone);
        window.TerraMap && window.TerraMap.highlightZone(alert.zone);
      }
      // Highlight self, clear others
      document.querySelectorAll('.alert-item').forEach(a => a.classList.remove('highlighted'));
      this.classList.add('highlighted');
    });

    return el;
  }

  // ── Simulated "new alert" appearing after delay ───────
  // Adds a fake new alert after 18 seconds to make dashboard feel live
  function scheduleNewAlert() {
    const fakeAlerts = [
      {
        id: 'AL-NEW-001',
        level: 'warning',
        message: 'Pheromone trap count spike — sector TH-09 Rennsteig',
        detail: 'Trap catch: 312 beetles/day. 3× above seasonal average.',
        time: 'just now',
        zone: null,
        parcel: 'TH-09'
      },
      {
        id: 'AL-NEW-002',
        level: 'info',
        message: 'New Sentinel-2 pass scheduled — coverage update in 2h',
        detail: 'Planned acquisition for Thuringia East sector.',
        time: 'just now',
        zone: null,
        parcel: null
      },
      {
        id: 'AL-NEW-003',
        level: 'warning',
        message: 'Humidity below 35% threshold — Thuringian Forest Core',
        detail: 'Sensor TH-063 and TH-102 both reporting low humidity. Beetle activity risk increased.',
        time: 'just now',
        zone: 'BZ-02',
        parcel: 'TH-03'
      }
    ];

    let alertIdx = 0;

    function injectAlert() {
      if (alertIdx >= fakeAlerts.length) return;

      const alert = fakeAlerts[alertIdx++];
      const { ALERTS } = window.TerraData;

      // Prepend to data
      ALERTS.unshift(alert);

      // Prepend to DOM
      const container = document.getElementById('alert-feed');
      if (!container) return;

      const el = buildAlertEl(alert, 0);
      el.classList.add('new-alert');
      container.insertBefore(el, container.firstChild);

      // Update bell badge
      updateBellBadge();

      // Schedule next
      setTimeout(injectAlert, 22000 + Math.random() * 15000);
    }

    // First injection after 18 seconds
    setTimeout(injectAlert, 18000);
  }

  function updateBellBadge() {
    const badge = document.querySelector('.bell-badge');
    if (!badge) return;
    const current = parseInt(badge.textContent, 10) || 0;
    badge.textContent = current + 1;
    badge.style.animation = 'none';
    badge.offsetHeight; // reflow
    badge.style.animation = 'bounce 0.6s ease';
  }

  // ── Render data sources panel ─────────────────────────
  function renderDataSources(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const { DATA_SOURCES } = window.TerraData;

    container.innerHTML = '';
    DATA_SOURCES.forEach(src => {
      const isLive = src.live;
      const isPending = src.status === 'pending';

      const el = document.createElement('div');
      el.className = 'source-item';
      el.innerHTML = `
        <span class="source-status">${src.icon}</span>
        <div style="flex:1; min-width:0;">
          <div class="source-name">${src.name}</div>
        </div>
        <div style="display:flex; align-items:center; gap:6px;">
          ${isLive ? `<div class="dot dot-green" style="animation: pulse-dot 2s ease-in-out infinite;"></div>` : ''}
          ${isPending ? `<div class="dot" style="background:#D97706;"></div>` : ''}
          <span class="source-time">${src.detail}</span>
        </div>
      `;
      container.appendChild(el);
    });
  }

  // ── Render citizen reports panel ──────────────────────
  function renderCitizenReports(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const { CITIZEN_REPORTS } = window.TerraData;

    container.innerHTML = '';
    CITIZEN_REPORTS.forEach(report => {
      const el = document.createElement('div');
      el.className = 'citizen-card';

      const statusHtml = report.status === 'verified'
        ? `<span class="verified-badge">✓ Verified</span>`
        : `<span class="pending-badge">⏳ Pending</span>`;

      const severityColors = {
        critical: '#DC2626', high: '#EA580C',
        medium: '#D97706', low: '#16A34A'
      };
      const sColor = severityColors[report.severity] || '#6B7280';

      el.innerHTML = `
        <div class="citizen-photo" style="background:${report.photo_bg};">${report.photo_emoji}</div>
        <div class="citizen-content">
          <div class="citizen-type" style="color:${sColor}">${report.type}</div>
          <div class="citizen-location">📍 ${report.location}</div>
          <div class="citizen-footer">
            ${statusHtml}
            <span style="font-size:11px;color:#9CA3AF;">${report.timestamp}</span>
          </div>
        </div>
      `;

      // Click → pan map to report location
      el.addEventListener('click', function () {
        if (window.TerraMap && window.panMapToZone) {
          // Pan to report lat/lng if map is accessible
          const mapEl = document.getElementById('map');
          if (mapEl && window._leafletMap) {
            window._leafletMap.setView([report.lat, report.lng], 12, { animate: true });
          }
        }
      });

      container.appendChild(el);
    });
  }

  // ── Risk summary stats ─────────────────────────────────
  function renderRiskSummary() {
    // Animate counter numbers on load
    animateCounter('stat-zones', 12);
    animateCounter('stat-critical', 3);
    animateCounter('stat-hectares', 45000, true);
  }

  function animateCounter(id, target, thousands = false) {
    const el = document.getElementById(id);
    if (!el) return;

    const duration = 1200;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      const value = Math.round(eased * target);

      if (thousands) {
        el.textContent = value.toLocaleString();
      } else {
        el.textContent = value;
      }

      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  // ── Update "live" timestamps ──────────────────────────
  // Keeps the "X min ago" timestamps feeling current
  function startTimestampUpdater() {
    // No real updating needed for demo — timestamps stay as-is
    // but we update the topbar date
    updateTopbarDate();
  }

  function updateTopbarDate() {
    const el = document.getElementById('topbar-date');
    if (!el) return;

    const now = new Date();
    const opts = {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    el.textContent = now.toLocaleString('en-DE', opts);

    // Update every 30 seconds
    setTimeout(updateTopbarDate, 30000);
  }

  // ── Public init ───────────────────────────────────────
  window.TerraAlerts = {
    init: function () {
      renderAlerts('alert-feed');
      renderDataSources('data-sources-list');
      renderCitizenReports('citizen-reports-list');
      renderRiskSummary();
      startTimestampUpdater();
      scheduleNewAlert();
    }
  };

})();
