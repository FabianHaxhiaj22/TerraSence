/* =====================================================
   TerraSense — analytics.js
   AI prediction engine, threat charts, signal bars.
   Depends on: Chart.js 4.x (CDN, loaded before this file)
   ===================================================== */

(function () {
  'use strict';

  // ── Clock ─────────────────────────────────────────────
  function startClock() {
    function update() {
      var el = document.getElementById('analytics-time');
      if (!el) return;
      el.textContent = new Date().toLocaleString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    }
    update();
    setInterval(update, 60000);
  }

  // ── Ring progress animation ────────────────────────────
  function animateRings() {
    setTimeout(function () {
      document.querySelectorAll('.an-ring-fill[data-pct]').forEach(function (el) {
        var pct = parseFloat(el.getAttribute('data-pct'));
        // SVG circle r=15.9 → circumference ≈ 99.9 ≈ 100 for easy % math
        el.setAttribute('stroke-dasharray', pct + ' 100');
      });
    }, 450);
  }

  // ── Counter animation ──────────────────────────────────
  function animateCounters() {
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var raw    = el.getAttribute('data-count');
      var target = parseFloat(raw);
      var isFloat = raw.indexOf('.') !== -1;
      var duration = 1300;
      var start    = performance.now();
      function tick(now) {
        var p = Math.min((now - start) / duration, 1);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = isFloat ? (e * target).toFixed(1) : Math.round(e * target);
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  // ── Line chart — 12-month bark beetle trend ────────────
  function initLineChart() {
    var canvas = document.getElementById('beetle-trend-chart');
    if (!canvas || !window.Chart) return;

    var labels = ['Apr 25','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan 26','Feb','Mar'];

    new window.Chart(canvas, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Thuringian Forest South',
            data: [35, 38, 52, 68, 71, 65, 58, 42, 38, 45, 62, 89],
            borderColor: '#DC2626',
            backgroundColor: 'rgba(220,38,38,0.08)',
            fill: true, tension: 0.4, borderWidth: 2.5,
            pointRadius: 4, pointHoverRadius: 6,
            pointBackgroundColor: '#DC2626', pointBorderColor: '#fff',
            pointBorderWidth: 1.5
          },
          {
            label: 'Hainich National Park',
            data: [28, 30, 35, 42, 48, 45, 40, 35, 32, 38, 55, 72],
            borderColor: '#EA580C',
            backgroundColor: 'rgba(234,88,12,0.05)',
            fill: true, tension: 0.4, borderWidth: 2,
            pointRadius: 3, pointHoverRadius: 5,
            pointBackgroundColor: '#EA580C', pointBorderColor: '#fff',
            pointBorderWidth: 1.5
          },
          {
            label: 'Ilmenau Region',
            data: [20, 22, 28, 35, 40, 38, 32, 28, 25, 30, 42, 58],
            borderColor: '#D97706',
            backgroundColor: 'rgba(217,119,6,0.05)',
            fill: true, tension: 0.4, borderWidth: 2,
            pointRadius: 3, pointHoverRadius: 5,
            pointBackgroundColor: '#D97706', pointBorderColor: '#fff',
            pointBorderWidth: 1.5
          },
          {
            label: 'Critical threshold (70%)',
            data: Array(12).fill(70),
            borderColor: 'rgba(220,38,38,0.6)',
            backgroundColor: 'transparent',
            borderWidth: 1.5, borderDash: [6, 4],
            pointRadius: 0, fill: false, tension: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 1300, easing: 'easeOutQuart' },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              font: { family: "'DM Sans', sans-serif", size: 12 },
              usePointStyle: true, padding: 16,
              filter: function (item) {
                return item.text !== 'Critical threshold (70%)';
              }
            }
          },
          tooltip: {
            backgroundColor: 'rgba(27,67,50,0.92)',
            titleFont: { family: "'DM Sans', sans-serif", size: 12 },
            bodyFont:  { family: "'DM Sans', sans-serif", size: 12 },
            padding: 10, cornerRadius: 8,
            callbacks: {
              label: function (ctx) {
                if (ctx.dataset.label === 'Critical threshold (70%)') return null;
                return ' ' + ctx.dataset.label + ': ' + ctx.parsed.y + '%';
              }
            }
          }
        },
        scales: {
          y: {
            min: 0, max: 100,
            ticks: {
              font: { family: "'DM Sans', sans-serif", size: 11 },
              callback: function (v) { return v + '%'; }
            },
            grid: { color: '#F3F4F6' }
          },
          x: {
            ticks: { font: { family: "'DM Sans', sans-serif", size: 11 } },
            grid: { display: false }
          }
        }
      }
    });
  }

  // ── Doughnut chart — threat distribution ──────────────
  function initDoughnutChart() {
    var canvas = document.getElementById('threat-doughnut-chart');
    if (!canvas || !window.Chart) return;

    var centerLabelPlugin = {
      id: 'centerLabel',
      beforeDraw: function (chart) {
        var ctx = chart.ctx;
        var cx  = (chart.chartArea.left + chart.chartArea.right)  / 2;
        var cy  = (chart.chartArea.top  + chart.chartArea.bottom) / 2;
        ctx.save();
        ctx.textAlign    = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle    = '#6B7280';
        ctx.font         = '500 11px "DM Sans", sans-serif';
        ctx.fillText('Active threats', cx, cy - 9);
        ctx.fillText('by category',   cx, cy + 9);
        ctx.restore();
      }
    };

    new window.Chart(canvas, {
      type: 'doughnut',
      plugins: [centerLabelPlugin],
      data: {
        labels: ['Bark Beetle', 'Drought Stress', 'Fire Risk', 'Storm Damage', 'Other'],
        datasets: [{
          data: [42, 28, 18, 8, 4],
          backgroundColor:      ['#DC2626', '#92400E', '#EA580C', '#2563EB', '#9CA3AF'],
          hoverBackgroundColor: ['#B91C1C', '#78350F', '#C2410C', '#1D4ED8', '#6B7280'],
          borderWidth: 3, borderColor: '#ffffff', hoverBorderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        animation: { duration: 1200, animateRotate: true },
        plugins: {
          legend: {
            position: 'right',
            labels: {
              font: { family: "'DM Sans', sans-serif", size: 12 },
              usePointStyle: true, padding: 14,
              generateLabels: function (chart) {
                var data = chart.data;
                return data.labels.map(function (label, i) {
                  return {
                    text: label + '  ' + data.datasets[0].data[i] + '%',
                    fillStyle:   data.datasets[0].backgroundColor[i],
                    strokeStyle: data.datasets[0].backgroundColor[i],
                    pointStyle: 'circle', index: i
                  };
                });
              }
            }
          },
          tooltip: {
            backgroundColor: 'rgba(27,67,50,0.92)',
            titleFont: { family: "'DM Sans', sans-serif", size: 12 },
            bodyFont:  { family: "'DM Sans', sans-serif", size: 12 },
            padding: 10, cornerRadius: 8,
            callbacks: {
              label: function (ctx) { return '  ' + ctx.label + ': ' + ctx.parsed + '%'; }
            }
          }
        }
      }
    });
  }

  // ── Scroll-based animations (prediction cards + source bars) ──
  function initScrollAnimations() {
    var root = document.querySelector('.analytics-main');

    // Prediction cards: fade-in + signal bars animate when scrolled into view
    var predObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var card = entry.target;
        card.classList.add('visible');
        setTimeout(function () {
          card.querySelectorAll('.an-sig-bar-fill[data-target]').forEach(function (bar) {
            bar.style.width = bar.getAttribute('data-target') + '%';
          });
        }, 280);
        predObserver.unobserve(card);
      });
    }, { root: root, threshold: 0.15 });

    document.querySelectorAll('.an-pred-card').forEach(function (card) {
      predObserver.observe(card);
    });

    // Data source bars
    var srcObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        setTimeout(function () {
          entry.target.querySelectorAll('.an-src-bar-fill[data-target]').forEach(function (bar) {
            bar.style.width = bar.getAttribute('data-target') + '%';
          });
        }, 200);
        srcObserver.unobserve(entry.target);
      });
    }, { root: root, threshold: 0.1 });

    document.querySelectorAll('.an-src-card').forEach(function (card) {
      srcObserver.observe(card);
    });
  }

  // ── Nav wiring (links back to dashboard views) ────────
  function wireNav() {
    document.querySelectorAll('.nav-item[data-href]').forEach(function (item) {
      item.addEventListener('click', function () {
        window.location.href = this.getAttribute('data-href');
      });
      item.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') this.click();
      });
    });
  }

  // ── Public API ─────────────────────────────────────────
  window.TerraAnalytics = {
    init: function () {
      startClock();
      animateRings();
      animateCounters();
      // Charts init after brief layout-settle delay
      setTimeout(function () {
        initLineChart();
        initDoughnutChart();
      }, 220);
      setTimeout(initScrollAnimations, 120);
      wireNav();
    }
  };

})();
