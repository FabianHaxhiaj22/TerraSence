/* =====================================================
   TerraSense — charts.js
   AI risk prediction bars + animated canvas gauge.
   All rendered client-side, no libraries needed.
   ===================================================== */

(function () {
  'use strict';

  // ── AI Prediction horizontal bars ───────────────────
  function renderPredictionBars(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;

    var preds = window.TerraData.AI_PREDICTIONS;
    container.innerHTML = '';

    preds.forEach(function (pred, idx) {
      var color     = getRiskBarColor(pred.risk_pct);
      var labelBg   = getRiskLabelStyle(pred.risk_pct);
      var trendIcon = pred.trend === 'increasing' ? '↑' : pred.trend === 'decreasing' ? '↓' : '→';
      var trendClr  = pred.trend === 'increasing' ? '#DC2626' : pred.trend === 'decreasing' ? '#16A34A' : '#6B7280';

      var el = document.createElement('div');
      el.className = 'prediction-item';
      el.style.animationDelay = (idx * 0.07) + 's';

      el.innerHTML =
        '<div class="prediction-header">' +
          '<span class="prediction-label">' + pred.sector + '</span>' +
          '<div style="display:flex;align-items:center;gap:6px;">' +
            '<span style="font-size:11px;font-weight:700;color:' + trendClr + ';">' + trendIcon + '</span>' +
            '<span style="' + labelBg + 'padding:2px 8px;border-radius:4px;font-size:11px;font-weight:700;">' +
              pred.label +
            '</span>' +
            '<span class="prediction-pct" style="color:' + color + ';min-width:36px;text-align:right;">' +
              pred.risk_pct + '%' +
            '</span>' +
          '</div>' +
        '</div>' +
        '<div class="prediction-bar-bg">' +
          '<div class="prediction-bar-fill" style="width:0%;background:' + color + ';" data-target="' + pred.risk_pct + '"></div>' +
        '</div>';

      container.appendChild(el);
    });

    // Animate bars in — small delay so DOM is ready
    requestAnimationFrame(function () {
      setTimeout(function () {
        container.querySelectorAll('.prediction-bar-fill').forEach(function (bar) {
          bar.style.width = bar.getAttribute('data-target') + '%';
        });
      }, 120);
    });
  }

  function getRiskBarColor(pct) {
    if (pct >= 80) return '#DC2626';
    if (pct >= 65) return '#EA580C';
    if (pct >= 45) return '#D97706';
    return '#16A34A';
  }

  function getRiskLabelStyle(pct) {
    if (pct >= 80) return 'background:#FEE2E2;color:#B91C1C;';
    if (pct >= 65) return 'background:#FFEDD5;color:#C2410C;';
    if (pct >= 45) return 'background:#FEF3C7;color:#92400E;';
    return 'background:#DCFCE7;color:#166534;';
  }

  // ── Animated canvas gauge ────────────────────────────
  function animateGauge(canvasId, targetPct, label) {
    var canvas = document.getElementById(canvasId);
    if (!canvas) return;

    var duration = 1000;
    var start    = performance.now();

    function tick(now) {
      var p    = Math.min((now - start) / duration, 1);
      var ease = 1 - Math.pow(1 - p, 2);
      drawGauge(canvas, Math.round(ease * targetPct), label);
      if (p < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  function drawGauge(canvas, pct, label) {
    var ctx = canvas.getContext('2d');
    var w   = canvas.width;
    var h   = canvas.height;
    var cx  = w / 2;
    var cy  = Math.round(h * 0.82);
    var r   = Math.min(w * 0.42, h * 0.72);

    ctx.clearRect(0, 0, w, h);

    // Background arc (grey)
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, 0, false);
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth   = 11;
    ctx.lineCap     = 'round';
    ctx.stroke();

    // Foreground arc (risk color)
    var fgColor = pct >= 80 ? '#DC2626' : pct >= 65 ? '#EA580C' : pct >= 45 ? '#D97706' : '#16A34A';
    var endAngle = Math.PI + (pct / 100) * Math.PI;
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, endAngle, false);
    ctx.strokeStyle = fgColor;
    ctx.lineWidth   = 11;
    ctx.lineCap     = 'round';
    ctx.stroke();

    // Percentage label
    ctx.fillStyle  = fgColor;
    ctx.font       = 'bold 20px "DM Sans", sans-serif';
    ctx.textAlign  = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(pct + '%', cx, cy - 4);

    // Sub-label
    ctx.fillStyle = '#6B7280';
    ctx.font      = '500 10px "DM Sans", sans-serif';
    ctx.fillText(label || 'Overall Risk', cx, cy + 12);
  }

  // ── Public API ────────────────────────────────────────
  window.TerraCharts = {
    init: function () {
      // Charts are now rendered by TerraAlerts.switchView — no-op kept for bootstrap compat
    },
    renderGauge: function (canvasId, pct, label) {
      setTimeout(function () { animateGauge(canvasId, pct, label); }, 150);
    }
  };

})();
