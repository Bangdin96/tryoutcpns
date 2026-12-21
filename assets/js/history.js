/**
 * TRY OUT CPNS 2026 - History & Progress Page Module (Bagian 19)
 */
(function (root) {
  'use strict';

  const App = (root.TryOutCPNS = root.TryOutCPNS || {});

  function formatDateShort(ts) {
    try {
      return new Date(ts).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return '-';
    }
  }

  function renderHistory(container) {
    if (App.Exam && App.Exam.cleanup) App.Exam.cleanup();
    const esc = App.Utils.escapeHtml;
    const history = App.Storage.getHistory();

    let bodyHtml = '';
    if (history.length === 0) {
      bodyHtml =
        '<div class="empty-state">' +
        '<h3>Belum Ada Riwayat Simulasi Selesai</h3>' +
        '<p>Kerjakan salah satu dari 10 paket simulasi SKD CPNS 2026 hingga selesai. Nilai, status ambang batas, grafik perkembangan, dan pembahasan akan tersimpan otomatis di sini.</p>' +
        '<a href="#/paket" class="btn btn--primary btn--lg">Mulai Simulasi Sekarang</a>' +
        '</div>';
    } else {
      const rowsHtml = history
        .map(function (item) {
          const s = item.score;
          const badgeClass =
            s.passing.passed === true
              ? 'badge--success'
              : s.passing.passed === false
              ? 'badge--danger'
              : 'badge--neutral';
          const statusShort =
            s.passing.passed === true
              ? 'Memenuhi PG'
              : s.passing.passed === false
              ? 'Belum Memenuhi'
              : 'Skor Aktual';

          return (
            '<tr>' +
            '<td><strong>' + esc(item.packageTitle) + '</strong><br><small style="color:var(--color-text-muted);">' + esc(item.participantName) + ' · ' + esc(s.applicantCategory.shortLabel) + '</small></td>' +
            '<td>' + esc(formatDateShort(item.completedAt)) + '</td>' +
            '<td><strong>' + s.twk + '</strong></td>' +
            '<td><strong>' + s.tiu + '</strong></td>' +
            '<td><strong>' + s.tkp + '</strong></td>' +
            '<td><strong style="color:var(--color-primary); font-size:1.02rem;">' + s.total + '</strong></td>' +
            '<td><span class="badge ' + badgeClass + '">' + esc(statusShort) + '</span></td>' +
            '<td>' + esc(App.Timer.formatElapsedReadable(item.elapsedMs)) + '</td>' +
            '<td><div class="history-actions-cell">' +
            '<a href="#/hasil/' + encodeURIComponent(item.sessionId) + '" class="btn btn--sm btn--outline">Hasil</a>' +
            '<a href="#/pembahasan/' + encodeURIComponent(item.sessionId) + '" class="btn btn--sm btn--primary">Pembahasan</a>' +
            '<button type="button" class="btn btn--sm btn--danger-outline btn-delete-history" data-id="' + esc(item.sessionId) + '">Hapus</button>' +
            '</div></td>' +
            '</tr>'
          );
        })
        .join('');

      bodyHtml =
        App.Statistics.renderDashboardHtml(history) +
        '<div class="card">' +
        '<div class="history-header">' +
        '<div><h3 style="margin:0; color:var(--color-dark);">Daftar Riwayat Ujian Selesai</h3>' +
        '<p style="margin:4px 0 0; font-size:0.85rem; color:var(--color-text-muted);">Hanya sesi yang telah diselesaikan yang dihitung dalam statistik perkembangan.</p></div>' +
        '<button type="button" id="btn-clear-all-history" class="btn btn--sm btn--danger-outline">Hapus Seluruh Riwayat</button>' +
        '</div>' +
        '<div class="table-wrap">' +
        '<table class="data-table">' +
        '<thead><tr><th>Paket</th><th>Tanggal</th><th>TWK</th><th>TIU</th><th>TKP</th><th>Total</th><th>Status</th><th>Durasi</th><th>Aksi</th></tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +
        '</div>' +
        '</div>';
    }

    container.innerHTML =
      '<div class="page-banner"><div class="container">' +
      '<h1>Riwayat &amp; Statistik Perkembangan</h1>' +
      '<p>Pantau perkembangan nilai TWK, TIU, TKP, dan tinjau kembali pembahasan dari seluruh simulasi yang telah Anda selesaikan.</p>' +
      '</div></div>' +
      '<div class="container section--tight">' +
      bodyHtml +
      '<div class="alert alert--info" style="margin-top:20px; font-size:0.86rem;">' +
      '<strong>Catatan Penyimpanan Lokal:</strong> Seluruh data riwayat tersimpan di LocalStorage browser pada perangkat ini dan tidak tersinkronisasi antarperangkat maupun dikirim ke server mana pun.' +
      '</div>' +
      '</div>';

    // Bind delete single
    container.querySelectorAll('.btn-delete-history').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const sid = btn.dataset.id;
        App.UI.showModal({
          title: 'Hapus Riwayat Ujian',
          bodyHtml: '<p style="margin:0;">Apakah Anda yakin ingin menghapus satu riwayat simulasi ini? Tindakan ini tidak dapat dibatalkan.</p>',
          buttons: [
            { label: 'Batal', className: 'btn btn--outline', onClick: function () {} },
            {
              label: 'Ya, Hapus',
              className: 'btn btn--danger',
              onClick: function () {
                App.Storage.deleteHistoryItem(sid);
                App.UI.showToast('Satu riwayat berhasil dihapus.', 'success');
                renderHistory(container);
              }
            }
          ]
        });
      });
    });

    // Bind clear all
    const clearAllBtn = document.getElementById('btn-clear-all-history');
    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', function () {
        App.UI.showModal({
          title: 'Hapus Seluruh Riwayat',
          bodyHtml: '<p style="margin:0;">Apakah Anda yakin ingin menghapus <strong>seluruh riwayat simulasi dan statistik</strong> pada browser ini? Tindakan ini tidak dapat dibatalkan.</p>',
          buttons: [
            { label: 'Batal', className: 'btn btn--outline', onClick: function () {} },
            {
              label: 'Ya, Hapus Semua',
              className: 'btn btn--danger',
              onClick: function () {
                App.Storage.clearHistory();
                App.UI.showToast('Seluruh riwayat simulasi telah dihapus.', 'success');
                renderHistory(container);
              }
            }
          ]
        });
      });
    }
  }

  App.History = {
    renderHistory: renderHistory
  };
})(typeof window !== 'undefined' ? window : globalThis);
