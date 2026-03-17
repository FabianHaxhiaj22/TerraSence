/* =====================================================
   TerraSense — charts.js
   AI prediction bars and dashboard visualizations
   ===================================================== */

(function () {
  'use strict';

  // ── AI Risk Prediction Bars ───────────────────────────
  function renderPredictionBars(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const { AI_PREDICTIONS, getRiskColor } = window.TerraData;

    container.innerHTML = '';

    AI_PREDICTIONS.forEach((pred, idx) => {
      const color = getRiskColor(pred.risk_pct);
      const trendIcon = pred.trend === 'increasing' ? '↑' : pred.trend === 'decreasing' ? '↓' : '→';
      const trendColor = pred.trend === 'increasing' ? '#DC2626' : pred.trend === 'decreasing' ? '#16A34A' : '#6B7280';

      const el = document.createElement('div');
      el.className = 'prediction-item';
      el.style.animationDelay = `${idx * 0.08}s`;

      el.innerHTML = `
        <div class="prediction-header">
          <span class="prediction-label">${pred.sector}</span>
          <div style="display:flex; align-items:center; gap:5px;">
            <span style="font-size:11px; font-weight:700; color:${trendColor};">${trendIcon}</span>
            <span class="prediction-pct" style="color:${color};">${pred.risk_pct}%</span>
          </div>
        </div>
        <div class="prediction-bar-bg">
          <div class="prediction-bar-fill"
               style="width:0%; background:${color};"
               data-target="${pred.risk_pct}">
          </div>
        </div>
        <div style="font-size:10px; color:#9CA3AF; margin-top:2px;">
          ${pred.factors.join(' · ')}
        </div>
      `;

      container.appendChild(el);
    });

    // Animate bars in after render
    requestAnimationFrame(() => {
      setTimeout(() => {
        container.querySelectorAll('.prediction-bar-fill').forEach(bar => {
          const target = bar.getAttribute('data-target');
          bar.style.width = target + '%';
        });
      }, 100);
    });
  }

  // ── Mini sparkline (canvas-based, no library) ─────────
  // Draws a tiny trend line for sensor cards
  function drawSparkline(canvasId, data, color = '#52B788') {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;

    ctx.clearRect(0, 0, w, h);

    // Draw line
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    data.forEach((val, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((val - min) / range) * (h - 4) - 2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Fill area
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = color + '18';
    ctx.fill();
  }

  // ── Render NDVI trend mini charts ─────────────────────
  function renderNdviSparklines() {
    // Mock 30-day NDVI trend data per zone
    const sparkData = {
      'ndvi-spark-1': [0.71, 0.69, 0.72, 0.70, 0.68, 0.67, 0.65, 0.62, 0.60, 0.58, 0.55, 0.52, 0.48, 0.45, 0.42, 0.40, 0.38, 0.35, 0.33, 0.31],
      'ndvi-spark-2': [0.74, 0.73, 0.72, 0.71, 0.72, 0.70, 0.69, 0.68, 0.70, 0.69, 0.68, 0.67, 0.66, 0.65, 0.64, 0.65, 0.64, 0.63, 0.64, 0.72]
    };

    Object.entries(sparkData).forEach(([id, data]) => {
      const trending = data[data.length - 1] < data[0];
      drawSparkline(id, data, trending ? '#DC2626' : '#52B788');
    });
  }

  // ── Overall risk gauge ─────────────────────────────────
  // Canvas-based half-circle gauge
  function renderRiskGauge(canvasId, pct, label) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h * 0.85;
    const radius = Math.min(w, h) * 0.7;

    // Background arc
    ctx.beginPath();
    ctx.arc(cx, cy, radius, Math.PI, 0);
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Color gradient based on risk
    let color;
    if (pct >= 80) color = '#DC2626';
    else if (pct >= 60) color = '#EA580C';
    else if (pct >= 40) color = '#D97706';
    else color = '#16A34A';

    // Foreground arc
    const angle = Math.PI + (pct / 100) * Math.PI;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, Math.PI, angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Center label
    ctx.fillStyle = color;
    ctx.font = `bold 22px 'DM Sans', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pct + '%', cx, cy - radius * 0.25);

    ctx.fillStyle = '#6B7280';
    ctx.font = `500 11px 'DM Sans', sans-serif`;
    ctx.fillText(label, cx, cy - radius * 0.25 + 24);
  }

  // ── Animate gauge on load ──────────────────────────────
  function animateGauge(canvasId, targetPct, label) {
    let current = 0;
    const duration = 1000;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 2);
      current = Math.round(eased * targetPct);
      renderRiskGauge(canvasId, current, label);
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  // ── Public init ───────────────────────────────────────
  window.TerraCharts = {
    init: function () {
      renderPredictionBars('prediction-bars');
      renderNdviSparklines();
      // Gauge — overall Thuringia risk = 67%
      setTimeout(() => {
        animateGauge('risk-gauge-canvas', 67, 'Overall Risk');
      }, 300);
    }
  };

})();
