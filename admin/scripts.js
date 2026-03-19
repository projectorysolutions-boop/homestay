/* ═══════════════════════════════════════════════════════
   VQuint Partner Portal — Interactive Logic
   Tab Switching • Chart • Notifications • Animations
   ═══════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Element References ── */
  const sidebar       = document.getElementById('sidebar');
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebarOverlay= document.getElementById('sidebarOverlay');
  const notifToggle   = document.getElementById('notifToggle');
  const notifDropdown = document.getElementById('notifDropdown');
  const breadcrumb    = document.getElementById('breadcrumbPage');
  const navItems      = document.querySelectorAll('.nav-item[data-tab]');
  const tabPanes      = document.querySelectorAll('.tab-pane');

  /* ── Breadcrumb labels mapping ── */
  const breadcrumbLabels = {
    'overview':      'Dashboard Overview',
    'calendar':      'Unified Calendar',
    'inquiries':     'Bespoke Inquiries',
    'property-data': 'Property Data & Media',
    'financials':    'Financial Ledger'
  };

  /* ═══════════════════════════════════════
     TAB SWITCHING SYSTEM
     ═══════════════════════════════════════ */
  function switchTab(targetId) {
    if (!targetId) return;

    /* Update sidebar active state */
    navItems.forEach(item => item.classList.remove('active'));
    const activeNav = document.querySelector(`.nav-item[data-tab="${targetId}"]`);
    if (activeNav) activeNav.classList.add('active');

    /* Switch pane with fade transition */
    const currentPane = document.querySelector('.tab-pane.active');
    const targetPane  = document.getElementById(targetId);
    if (!targetPane || targetPane === currentPane) return;

    /* Fade out current */
    if (currentPane) {
      currentPane.style.opacity = '0';
      currentPane.style.transform = 'translateY(6px)';
      setTimeout(() => {
        currentPane.classList.remove('active');
        currentPane.style.opacity = '';
        currentPane.style.transform = '';

        /* Fade in target */
        targetPane.classList.add('active');
        targetPane.style.opacity = '0';
        targetPane.style.transform = 'translateY(6px)';
        /* Force reflow */
        void targetPane.offsetHeight;
        targetPane.style.opacity = '1';
        targetPane.style.transform = 'translateY(0)';

        /* Clean up inline styles after transition */
        setTimeout(() => {
          targetPane.style.opacity = '';
          targetPane.style.transform = '';
        }, 360);

        /* Re-render chart if switching to overview */
        if (targetId === 'overview') {
          renderRevenueChart();
        }

        /* Trigger entrance animations for cards */
        animateEntrance(targetPane);

      }, 200);
    }

    /* Update breadcrumb */
    if (breadcrumb && breadcrumbLabels[targetId]) {
      breadcrumb.textContent = breadcrumbLabels[targetId];
    }

    /* Close mobile sidebar after switching */
    if (window.innerWidth <= 768) {
      sidebar.classList.remove('mobile-open');
      sidebarOverlay.classList.remove('active');
    }
  }

  /* Attach click handlers to nav items */
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const tabId = item.getAttribute('data-tab');
      switchTab(tabId);
    });
  });

  /* Handle "View All Inquiries →" link */
  document.querySelectorAll('[data-tab="inquiries"].view-all').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab('inquiries');
    });
  });


  /* ═══════════════════════════════════════
     SIDEBAR TOGGLE
     ═══════════════════════════════════════ */
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () => {
      if (window.innerWidth <= 768) {
        sidebar.classList.toggle('mobile-open');
        sidebarOverlay.classList.toggle('active');
      } else {
        sidebar.classList.toggle('collapsed');
      }
    });
  }
  if (sidebarOverlay) {
    sidebarOverlay.addEventListener('click', () => {
      sidebar.classList.remove('mobile-open');
      sidebarOverlay.classList.remove('active');
    });
  }


  /* ═══════════════════════════════════════
     NOTIFICATION DROPDOWN
     ═══════════════════════════════════════ */
  if (notifToggle && notifDropdown) {
    notifToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      notifDropdown.classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!notifDropdown.contains(e.target) && !notifToggle.contains(e.target)) {
        notifDropdown.classList.remove('open');
      }
    });
  }


  /* ═══════════════════════════════════════
     REVENUE CHART (SVG Smooth Spline + Glassmorphism Tooltip)
     ═══════════════════════════════════════ */
  function renderRevenueChart() {
    const container = document.getElementById('revenueChart');
    if (!container) return;

    const data   = [6.2, 8.8, 7.4, 11.2, 9.6, 12.85];
    const labels = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];
    const months = ['Sep 2025', 'Oct 2025', 'Nov 2025', 'Dec 2025', 'Jan 2026', 'Feb 2026'];
    const W = container.offsetWidth || 600;
    const H = container.offsetHeight || 240;
    const padL = 48, padR = 24, padT = 24, padB = 36;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const maxVal = Math.max(...data) * 1.2;
    const points = data.map((v, i) => ({
      x: padL + (i / (data.length - 1)) * chartW,
      y: padT + chartH - (v / maxVal) * chartH,
    }));

    /* Build smooth cubic Bézier path */
    let path = `M${points[0].x},${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const tension = 0.35;
      const cp = (points[i + 1].x - points[i].x) * tension;
      path += ` C${points[i].x + cp},${points[i].y} ${points[i + 1].x - cp},${points[i + 1].y} ${points[i + 1].x},${points[i + 1].y}`;
    }
    const areaPath = path + ` L${points[points.length - 1].x},${padT + chartH} L${points[0].x},${padT + chartH} Z`;

    /* Horizontal dashed grid lines only — no vertical grid lines */
    const gridSteps = 4;
    let gridLines = '';
    for (let i = 0; i <= gridSteps; i++) {
      const y = padT + (i / gridSteps) * chartH;
      const val = ((gridSteps - i) / gridSteps * maxVal).toFixed(1);
      gridLines += `<line x1="${padL}" x2="${W - padR}" y1="${y}" y2="${y}" stroke="var(--border-light)" stroke-width="1" stroke-dasharray="4,4" opacity="0.8"/>`;
      gridLines += `<text x="${padL - 10}" y="${y + 4}" text-anchor="end" fill="var(--text-tertiary)" font-size="10" font-family="var(--font-sans)" font-weight="500">${val}L</text>`;
    }

    /* X labels */
    let xLabels = '';
    points.forEach((p, i) => {
      xLabels += `<text x="${p.x}" y="${H - 8}" text-anchor="middle" fill="var(--text-tertiary)" font-size="10.5" font-family="var(--font-sans)" font-weight="500">${labels[i]}</text>`;
    });

    /* Invisible hover columns — dots only, tooltip is HTML */
    let hoverCols = '';
    const colW = chartW / data.length;
    points.forEach((p, i) => {
      hoverCols += `
        <g class="hover-col" data-index="${i}" style="cursor:pointer">
          <rect x="${p.x - colW / 2}" y="${padT}" width="${colW}" height="${chartH}" fill="transparent"/>
          <circle cx="${p.x}" cy="${p.y}" r="5" fill="var(--sage)" stroke="var(--surface)" stroke-width="2.5" opacity="0" class="dot" style="transition:opacity 0.15s ease"/>
          <line x1="${p.x}" y1="${p.y + 6}" x2="${p.x}" y2="${padT + chartH}" stroke="var(--sage)" stroke-width="1" stroke-dasharray="3,3" opacity="0" class="guide-line" style="transition:opacity 0.15s ease"/>
        </g>`;
    });

    container.innerHTML = `
      <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7C9A82" stop-opacity="0.22"/>
            <stop offset="40%" stop-color="#7C9A82" stop-opacity="0.10"/>
            <stop offset="100%" stop-color="#7C9A82" stop-opacity="0.0"/>
          </linearGradient>
        </defs>
        ${gridLines}
        ${xLabels}
        <path d="${areaPath}" fill="url(#areaGrad)"/>
        <path d="${path}" fill="none" stroke="var(--sage)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        ${hoverCols}
      </svg>
      <div class="chart-tooltip" id="chartTooltip">
        <span class="tt-date"></span>
        <span class="tt-amount"></span>
      </div>`;

    /* Glassmorphism tooltip interactions */
    const tooltip = container.querySelector('#chartTooltip');
    container.querySelectorAll('.hover-col').forEach(g => {
      g.addEventListener('mouseenter', () => {
        const idx = parseInt(g.getAttribute('data-index'));
        const dot = g.querySelector('.dot');
        const guide = g.querySelector('.guide-line');
        dot.style.opacity = '1';
        if (guide) guide.style.opacity = '0.4';

        tooltip.querySelector('.tt-date').textContent = months[idx];
        tooltip.querySelector('.tt-amount').textContent = '₹' + data[idx] + 'L';
        tooltip.classList.add('visible');

        /* Position tooltip */
        const px = points[idx].x;
        const py = points[idx].y;
        const tooltipW = tooltip.offsetWidth || 110;
        let left = px - tooltipW / 2;
        if (left < 8) left = 8;
        if (left + tooltipW > W - 8) left = W - tooltipW - 8;
        tooltip.style.left = left + 'px';
        tooltip.style.top = (py - tooltip.offsetHeight - 14) + 'px';
      });
      g.addEventListener('mouseleave', () => {
        g.querySelector('.dot').style.opacity = '0';
        const guide = g.querySelector('.guide-line');
        if (guide) guide.style.opacity = '0';
        tooltip.classList.remove('visible');
      });
    });
  }


  /* ═══════════════════════════════════════
     ENTRANCE ANIMATIONS
     ═══════════════════════════════════════ */
  function animateEntrance(scope) {
    const root = scope || document;
    const items = root.querySelectorAll('.kpi-card, .card, .kanban-card, .fin-summary-card, .cal-card, .prop-media-card, .prop-form-card, .fin-table-card');
    items.forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(12px)';
      setTimeout(() => {
        el.style.transition = `opacity 0.45s cubic-bezier(0.25,0.1,0.25,1), transform 0.45s cubic-bezier(0.25,0.1,0.25,1)`;
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, 60 + i * 55);
    });
  }


  /* ═══════════════════════════════════════
     MEDIA DROPZONE (drag & drop visual)
     ═══════════════════════════════════════ */
  const dropzone = document.getElementById('mediaDropzone');
  if (dropzone) {
    ['dragenter', 'dragover'].forEach(evt => {
      dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
    });
    ['dragleave', 'drop'].forEach(evt => {
      dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.remove('dragover'); });
    });
  }


  /* ═══════════════════════════════════════
     INIT
     ═══════════════════════════════════════ */
  renderRevenueChart();
  animateEntrance(document);

  /* Re-render chart on resize */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const overview = document.getElementById('overview');
      if (overview && overview.classList.contains('active')) {
        renderRevenueChart();
      }
    }, 200);
  });

});
