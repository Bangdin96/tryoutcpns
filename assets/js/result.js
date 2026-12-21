/**
 * TRY OUT CPNS 2026 - Exam Result & Printable Scorecard Module (Bagian 17)
 */
(function (root) {
  'use strict';

  const App = (root.TryOutCPNS = root.TryOutCPNS || {});

  function formatDateTime(ts) {
    try {
      return new Date(ts).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return '-';
    }
  }

  function formatTimeOnly(ts) {
    try {
      return new Date(ts).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch (e) {
      return '-';
    }
  }

  function renderResult(container, sessionId) {
    if (App.Exam && App.Exam.cleanup) App.Exam.cleanup();
    const esc = App.Utils.escapeHtml;
    const record = App.Storage.getHistoryById(sessionId);

    if (!record) {
      container.innerHTML =
        '<div class="container section"><div class="empty-state">' +
        '<h3>Data Hasil Ujian Tidak Ditemukan</h3>' +
        '<p>Sesi yang Anda cari mungkin telah dihapus atau belum selesai dikerjakan.</p>' +
        '<div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">' +
        '<a href="#/riwayat" class="btn btn--primary">Lihat Riwayat Ujian</a>' +
        '<a href="#/paket" class="btn btn--outline">Pilih Paket Soal</a>' +
        '</div></div></div>';
      return;
    }

    const sc = record.score;
    const pass = sc.passing;
    const reg = App.CONFIG.regulation;

    const bannerClass =
      pass.passed === true
        ? 'result-status-banner--pass'
        : pass.passed === false
        ? 'result-status-banner--fail'
        : 'result-status-banner--info';

    function renderSubtestCard(code, title, val, maxVal, subEval, detailText) {
      const pct = Math.min(100, Math.round((val / maxVal) * 100));
      const badgeClass =
        subEval.passed === true
          ? 'badge--success'
          : subEval.passed === false
          ? 'badge--danger'
          : 'badge--neutral';
      const fillClass =
        subEval.passed === true
          ? 'progress-fill--pass'
          : subEval.passed === false
          ? 'progress-fill--fail'
          : '';
      const reqText = subEval.required !== null ? 'Ambang batas: ' + subEval.required : subEval.statusText;

      return (
        '<div class="card score-card">' +
        '<div class="score-card__head">' +
        '<span class="score-card__label">' + esc(code) + ' · ' + esc(title) + '</span>' +
        '<span class="badge ' + badgeClass + '">' + esc(subEval.statusText) + '</span>' +
        '</div>' +
        '<div class="score-card__value">' + val + ' <small>/ ' + maxVal + '</small></div>' +
        '<div class="progress-track"><div class="progress-fill ' + fillClass + '" style="width:' + pct + '%"></div></div>' +
        '<div class="score-card__foot">' + esc(reqText) + ' · ' + esc(detailText) + '</div>' +
        '</div>'
      );
    }

    const totalPct = Math.min(100, Math.round((sc.total / sc.maxTotal) * 100));
    const twkDetail = 'Benar ' + sc.breakdown.TWK.correct + ', Salah ' + sc.breakdown.TWK.wrong + ', Kosong ' + sc.breakdown.TWK.empty;
    const tiuDetail = 'Benar ' + sc.breakdown.TIU.correct + ', Salah ' + sc.breakdown.TIU.wrong + ', Kosong ' + sc.breakdown.TIU.empty;
    const tkpDetail = 'Dijawab ' + sc.breakdown.TKP.answered + '/45, Kosong ' + sc.breakdown.TKP.empty;

    container.innerHTML =
      '<div class="page-banner"><div class="container">' +
      '<h1>Hasil Simulasi SKD CPNS 2026</h1>' +
      '<p>' + esc(record.packageTitle) + ' · Evaluasi mengacu pada ' + esc(reg.primaryReference) + '</p>' +
      '</div></div>' +
      '<div class="container section--tight">' +
      '<div class="result-status-banner ' + bannerClass + '">' +
      '<div>' +
      '<span class="badge ' + (pass.passed === true ? 'badge--success' : pass.passed === false ? 'badge--danger' : 'badge--primary') + '" style="margin-bottom:8px;">' +
      esc(sc.applicantCategory.label) +
      '</span>' +
      '<h2>' + esc(pass.statusLabel) + '</h2>' +
      '<p>' + esc(sc.applicantCategory.summary) + '</p>' +
      '</div>' +
      '<div class="result-total-pill">' +
      '<div class="result-total-pill__score">' + sc.total + '</div>' +
      '<div class="result-total-pill__max">dari maksimal ' + sc.maxTotal + ' poin</div>' +
      '</div>' +
      '</div>' +
      '<div class="score-cards-grid">' +
      renderSubtestCard('TWK', 'Wawasan Kebangsaan', sc.twk, 150, pass.subtests.TWK, twkDetail) +
      renderSubtestCard('TIU', 'Inteligensia Umum', sc.tiu, 175, pass.subtests.TIU, tiuDetail) +
      renderSubtestCard('TKP', 'Karakteristik Pribadi', sc.tkp, 225, pass.subtests.TKP, tkpDetail) +
      '<div class="card score-card score-card--total">' +
      '<div class="score-card__head">' +
      '<span class="score-card__label">TOTAL NILAI SKD</span>' +
      '<span class="badge badge--neutral">' + totalPct + '%</span>' +
      '</div>' +
      '<div class="score-card__value">' + sc.total + ' <small>/ 550</small></div>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + totalPct + '%"></div></div>' +
      '<div class="score-card__foot">Terjawab ' + sc.answeredCount + ' dari ' + sc.totalQuestions + ' soal (' + sc.emptyCount + ' kosong)</div>' +
      '</div>' +
      '</div>' +
      '<div class="card" style="margin-bottom:20px;">' +
      '<h3 style="margin:0 0 14px; color:var(--color-dark);">Ringkasan Sesi Ujian</h3>' +
      '<div class="result-meta-grid">' +
      '<div class="meta-box"><div class="meta-box__label">Nama Peserta</div><div class="meta-box__value">' + esc(record.participantName) + '</div></div>' +
      '<div class="meta-box"><div class="meta-box__label">Paket Simulasi</div><div class="meta-box__value">' + esc(record.packageTitle) + '</div></div>' +
      '<div class="meta-box"><div class="meta-box__label">Tanggal Ujian</div><div class="meta-box__value">' + esc(formatDateTime(record.completedAt)) + '</div></div>' +
      '<div class="meta-box"><div class="meta-box__label">Waktu Mulai &amp; Selesai</div><div class="meta-box__value">' + esc(formatTimeOnly(record.startedAt)) + ' – ' + esc(formatTimeOnly(record.completedAt)) + '</div></div>' +
      '<div class="meta-box"><div class="meta-box__label">Durasi Pengerjaan</div><div class="meta-box__value">' + esc(App.Timer.formatElapsedReadable(record.elapsedMs)) + ' (Batas ' + record.durationMinutes + ' menit)</div></div>' +
      '<div class="meta-box"><div class="meta-box__label">Jumlah Soal / Dijawab / Kosong</div><div class="meta-box__value">' + sc.totalQuestions + ' / ' + sc.answeredCount + ' / ' + sc.emptyCount + '</div></div>' +
      '</div>' +
      '<div class="alert alert--warning">' +
      '<strong>Catatan Penting:</strong> ' + esc(reg.disclaimer) +
      '</div>' +
      '<div class="result-actions no-print">' +
      '<a href="#/pembahasan/' + encodeURIComponent(record.sessionId) + '" class="btn btn--primary btn--lg">LIHAT PEMBAHASAN</a>' +
      '<a href="#/konfirmasi/' + record.packageId + '" class="btn btn--secondary btn--lg">ULANGI PAKET</a>' +
      '<button type="button" id="btn-print-result" class="btn btn--dark btn--lg">CETAK HASIL</button>' +
      '<a href="#/beranda" class="btn btn--outline btn--lg">KEMBALI KE BERANDA</a>' +
      '</div>' +
      '</div>' +
      '</div>';

    const printBtn = document.getElementById('btn-print-result');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        window.print();
      });
    }
  }

  App.Result = {
    renderResult: renderResult
  };
})(typeof window !== 'undefined' ? window : globalThis);
