/**
 * TRY OUT CPNS 2026 - Learning Progress & Pure SVG Statistics Module (Bagian 19)
 * Membuat dashboard statistik & grafik perkembangan nilai murni dengan SVG tanpa library eksternal.
 */
(function (root) {
  'use strict';

  const App = (root.TryOutCPNS = root.TryOutCPNS || {});

  function computeSummary(completedHistory) {
    const list = (completedHistory || []).filter(function (item) {
      return item && item.status === 'completed' && item.score;
    });

    if (list.length === 0) {
      return {
        count: 0,
        avgTotal: 0,
        maxTotal: 0,
        minTotal: 0,
        avgTwk: 0,
        avgTiu: 0,
        avgTkp: 0
      };
    }

    let sumTotal = 0;
    let sumTwk = 0;
    let sumTiu = 0;
    let sumTkp = 0;
    let maxTotal = -Infinity;
    let minTotal = Infinity;

    list.forEach(function (item) {
      const s = item.score;
      sumTotal += s.total;
      sumTwk += s.twk;
      sumTiu += s.tiu;
      sumTkp += s.tkp;
      if (s.total > maxTotal) maxTotal = s.total;
      if (s.total < minTotal) minTotal = s.total;
    });

    const n = list.length;
    return {
      count: n,
      avgTotal: Math.round((sumTotal / n) * 10) / 10,
      maxTotal: maxTotal,
      minTotal: minTotal,
      avgTwk: Math.round((sumTwk / n) * 10) / 10,
      avgTiu: Math.round((sumTiu / n) * 10) / 10,
      avgTkp: Math.round((sumTkp / n) * 10) / 10
    };
  }

  function buildTrendLineSvg(completedHistory) {
    // Urutkan kronologis (lama -> baru), ambil maksimal 12 sesi terakhir agar terbaca rapi
    const chronological = completedHistory
      .slice()
      .sort(function (a, b) { return (a.completedAt || 0) - (b.completedAt || 0); })
      .slice(-12);

    const W = 560;
    const H = 240;
    const padL = 44;
    const padR = 24;
    const padT = 22;
    const padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxY = 550;

    let gridLines = '';
    [0, 110, 220, 311, 440, 550].forEach(function (val) {
      const y = padT + plotH - (val / maxY) * plotH;
      const isPg = val === 311;
      gridLines +=
        '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="' +
        (isPg ? '#D97706' : '#E5E7EB') +
        '" stroke-dasharray="' + (isPg ? '5 4' : '') + '" stroke-width="1"/>' +
        '<text x="' + (padL - 8) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" fill="' +
        (isPg ? '#92400E' : '#6B7280') + '">' + val + '</text>';
    });

    const points = chronological.map(function (item, idx) {
      const x = chronological.length === 1
        ? padL + plotW / 2
        : padL + (idx / (chronological.length - 1)) * plotW;
      const y = padT + plotH - (item.score.total / maxY) * plotH;
      return {
        x: x,
        y: y,
        score: item.score.total,
        label: item.packageCode || 'P' + item.packageId
      };
    });

    let pathD = '';
    let areaD = '';
    if (points.length > 0) {
      pathD = points
        .map(function (p, i) {
          return (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ' ' + p.y.toFixed(1);
        })
        .join(' ');
      areaD =
        pathD +
        ' L' + points[points.length - 1].x.toFixed(1) + ' ' + (padT + plotH) +
        ' L' + points[0].x.toFixed(1) + ' ' + (padT + plotH) + ' Z';
    }

    const dots = points
      .map(function (p) {
        return (
          '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4.5" fill="#801842" stroke="#FFFFFF" stroke-width="2"/>' +
          '<text x="' + p.x.toFixed(1) + '" y="' + (p.y - 9).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#3F0B20">' + p.score + '</text>' +
          '<text x="' + p.x.toFixed(1) + '" y="' + (H - 14) + '" text-anchor="middle" font-size="10" fill="#4B5563">' + p.label + '</text>'
        );
      })
      .join('');

    return (
      '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Grafik Perkembangan Nilai Total SKD">' +
      gridLines +
      (points.length > 1 ? '<path d="' + areaD + '" fill="#801842" fill-opacity="0.1"/>' : '') +
      (points.length > 1 ? '<path d="' + pathD + '" fill="none" stroke="#801842" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' : '') +
      dots +
      '<text x="' + (W - padR) + '" y="' + (padT + plotH - (311 / maxY) * plotH - 4).toFixed(1) + '" text-anchor="end" font-size="9" font-weight="700" fill="#92400E">Ref. 311</text>' +
      '</svg>'
    );
  }

  function buildSubtestComparisonSvg(summary) {
    const W = 380;
    const H = 240;
    const padL = 36;
    const padB = 42;
    const padT = 26;
    const plotH = H - padT - padB;

    const bars = [
      { label: 'TWK', avg: summary.avgTwk, max: 150, pg: 65, color: '#801842' },
      { label: 'TIU', avg: summary.avgTiu, max: 175, pg: 80, color: '#5A102D' },
      { label: 'TKP', avg: summary.avgTkp, max: 225, pg: 166, color: '#3F0B20' }
    ];

    const colW = (W - padL - 20) / 3;
    let body = '';

    [0, 50, 100].forEach(function (pct) {
      const y = padT + plotH - (pct / 100) * plotH;
      body +=
        '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - 14) + '" y2="' + y.toFixed(1) + '" stroke="#E5E7EB" stroke-width="1"/>' +
        '<text x="' + (padL - 6) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" fill="#6B7280">' + pct + '%</text>';
    });

    bars.forEach(function (b, idx) {
      const cx = padL + idx * colW + colW / 2;
      const barW = 46;
      const avgPct = Math.min(100, (b.avg / b.max) * 100);
      const pgPct = Math.min(100, (b.pg / b.max) * 100);
      const barH = (avgPct / 100) * plotH;
      const y = padT + plotH - barH;
      const pgY = padT + plotH - (pgPct / 100) * plotH;

      body +=
        '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + padT + '" width="' + barW + '" height="' + plotH + '" rx="6" fill="#F3F4F6"/>' +
        '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW + '" height="' + barH.toFixed(1) + '" rx="6" fill="' + b.color + '"/>' +
        '<line x1="' + (cx - barW / 2 - 5).toFixed(1) + '" y1="' + pgY.toFixed(1) + '" x2="' + (cx + barW / 2 + 5).toFixed(1) + '" y2="' + pgY.toFixed(1) + '" stroke="#15803D" stroke-width="2" stroke-dasharray="3 2"/>' +
        '<text x="' + cx.toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#1F2937">' + b.avg + '</text>' +
        '<text x="' + cx.toFixed(1) + '" y="' + (H - 22) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#3F0B20">' + b.label + '</text>' +
        '<text x="' + cx.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="9.5" fill="#6B7280">PG ' + b.pg + ' / ' + b.max + '</text>';
    });

    return (
      '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Perbandingan Rata-rata TWK TIU TKP terhadap Ambang Batas">' +
      body +
      '</svg>'
    );
  }

  function renderDashboardHtml(completedHistory) {
    const summary = computeSummary(completedHistory);
    return (
      '<div class="kpi-grid">' +
      '<div class="card kpi-card"><div class="kpi-card__label">Ujian Selesai</div><div class="kpi-card__value">' + summary.count + '</div></div>' +
      '<div class="card kpi-card"><div class="kpi-card__label">Rata-rata Nilai</div><div class="kpi-card__value">' + summary.avgTotal + '</div></div>' +
      '<div class="card kpi-card"><div class="kpi-card__label">Nilai Tertinggi</div><div class="kpi-card__value" style="color:var(--color-answered);">' + summary.maxTotal + '</div></div>' +
      '<div class="card kpi-card"><div class="kpi-card__label">Nilai Terendah</div><div class="kpi-card__value">' + summary.minTotal + '</div></div>' +
      '</div>' +
      '<div class="charts-grid">' +
      '<div class="card chart-card">' +
      '<h3>Grafik Perkembangan Nilai Total</h3>' +
      '<p class="chart-card__sub">Skor kumulatif dari sesi ujian yang telah selesai (maksimal 550 poin).</p>' +
      '<div class="svg-chart-wrap">' + buildTrendLineSvg(completedHistory) + '</div>' +
      '</div>' +
      '<div class="card chart-card">' +
      '<h3>Perbandingan Rata-rata TWK, TIU, TKP</h3>' +
      '<p class="chart-card__sub">Persentase terhadap skor maksimal masing-masing subtes (garis hijau: ambang batas umum).</p>' +
      '<div class="svg-chart-wrap">' + buildSubtestComparisonSvg(summary) + '</div>' +
      '</div>' +
      '</div>'
    );
  }

  App.Statistics = {
    computeSummary: computeSummary,
    renderDashboardHtml: renderDashboardHtml
  };
})(typeof window !== 'undefined' ? window : globalThis);
