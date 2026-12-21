/**
 * TRY OUT CPNS 2026 - Application Bootstrapper, UI Dialogs, Toasts & SW Registration
 */
(function (root) {
  'use strict';

  const App = (root.TryOutCPNS = root.TryOutCPNS || {});

  const UI = {
    showToast: function (message, variant) {
      const container = document.getElementById('toast-container');
      if (!container) return;

      const toast = document.createElement('div');
      toast.className = 'toast' + (variant ? ' toast--' + variant : '');
      toast.textContent = message;
      container.appendChild(toast);

      window.setTimeout(function () {
        toast.remove();
      }, 4500);
    },

    showModal: function (options) {
      const backdrop = document.getElementById('modal-root');
      const titleEl = document.getElementById('modal-title');
      const bodyEl = document.getElementById('modal-body');
      const footerEl = document.getElementById('modal-footer');
      const closeBtn = document.getElementById('modal-close-btn');
      if (!backdrop) return;

      function close() {
        backdrop.classList.add('hidden');
      }

      titleEl.textContent = options.title || 'Konfirmasi';
      bodyEl.innerHTML = options.bodyHtml || '';
      footerEl.innerHTML = '';

      (options.buttons || []).forEach(function (btnCfg) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = btnCfg.className || 'btn btn--outline';
        btn.textContent = btnCfg.label || 'OK';
        btn.addEventListener('click', function () {
          close();
          if (typeof btnCfg.onClick === 'function') {
            btnCfg.onClick();
          }
        });
        footerEl.appendChild(btn);
      });

      closeBtn.onclick = function () {
        close();
        if (typeof options.onClose === 'function') {
          options.onClose();
        }
      };
      backdrop.onclick = function (e) {
        if (e.target === backdrop && !options.staticBackdrop) {
          close();
          if (typeof options.onClose === 'function') {
            options.onClose();
          }
        }
      };
      backdrop.classList.remove('hidden');
    },

    showDisclaimerModal: function () {
      const acceptDisclaimer = function () {
        App.Storage.saveSettings({ disclaimerAccepted: true });
      };

      const bodyHtml =
        '<div class="disclaimer-popup-section">' +
        '<h4>1. Tentang Aplikasi Simulasi CAT Ini</h4>' +
        '<p>Aplikasi <strong>TRY OUT CPNS 2026</strong> adalah sarana latihan mandiri dan gratis untuk membantu Anda membiasakan diri dengan sistem ujian CAT. Aplikasi ini <strong>bukan sistem resmi BKN</strong> dan tidak bekerja sama dengan instansi pemerintah mana pun. Nilai tinggi atau lolos ambang batas pada simulasi ini belum menjadi jaminan lulus seleksi CPNS sebenarnya.</p>' +
        '</div>' +
        '<div class="disclaimer-popup-section">' +
        '<h4>2. Informasi Jika Ada Kesalahan Soal atau Jawaban</h4>' +
        '<p>Seluruh 1.100 soal disusun berdasarkan kisi-kisi resmi Tahun Anggaran 2026 (bukan bocoran soal ujian). Meski sudah diperiksa, masih mungkin terdapat kesalahan ketik, kesalahan hitung, atau perbedaan pemahaman pada kunci jawaban maupun pembahasan. Bila menemukan kejanggalan, silakan jadikan pembahasan sebagai pembanding belajar dan periksa kembali dengan peraturan resmi yang berlaku.</p>' +
        '</div>' +
        '<div class="disclaimer-popup-section">' +
        '<h4>3. Penyimpanan Data di Perangkat Anda</h4>' +
        '<p>Semua jawaban, waktu ujian, dan riwayat nilai hanya disimpan di browser perangkat Anda sendiri (tanpa akun dan tanpa mengirim data ke server). Data tidak akan ikut berpindah jika Anda membuka aplikasi dari perangkat lain.</p>' +
        '</div>';

      this.showModal({
        title: 'Informasi & Disclaimer Penggunaan',
        bodyHtml: bodyHtml,
        staticBackdrop: true,
        onClose: acceptDisclaimer,
        buttons: [
          {
            label: 'Mengerti',
            className: 'btn btn--primary',
            onClick: acceptDisclaimer
          }
        ]
      });
    },

    refreshActiveSessionBanner: function (currentRoute) {
      const banner = document.getElementById('active-session-banner');
      const textEl = document.getElementById('active-session-text');
      const resumeLink = document.getElementById('btn-resume-session');
      if (!banner) return;

      const session = App.Storage.getActiveSession();
      if (!session || session.status !== 'in_progress' || currentRoute === 'ujian') {
        banner.classList.add('hidden');
        return;
      }

      const meta = App.QuestionLoader.getPackageMeta(session.packageId);
      const remMs = Math.max(0, session.endTimestamp - Date.now());
      const title = meta ? meta.title : 'Paket ' + session.packageId;

      if (remMs <= 0) {
        textEl.textContent =
          'Waktu untuk sesi aktif pada ' + title + ' telah habis. Buka sesi untuk menyelesaikan penilaian otomatis.';
        resumeLink.textContent = 'Lihat Hasil Sesi';
      } else {
        textEl.textContent =
          'Anda memiliki sesi ujian aktif pada ' + title + ' (sisa waktu ' + App.Timer.formatDuration(remMs) + ').';
        resumeLink.textContent = 'Lanjutkan Ujian';
      }

      resumeLink.setAttribute('href', '#/ujian/' + session.packageId);
      banner.classList.remove('hidden');
    }
  };

  App.UI = UI;

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      return;
    }
    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .then(function (reg) {
        if (reg && typeof reg.update === 'function') {
          reg.update();
        }
      })
      .catch(function (err) {
        console.warn('[Service Worker] Registrasi dilewati:', err && err.message ? err.message : err);
      });
  }

  function setupMobileNav() {
    const toggleBtn = document.getElementById('mobile-nav-toggle');
    const navEl = document.getElementById('main-nav');
    if (!toggleBtn || !navEl) return;

    toggleBtn.addEventListener('click', function () {
      const isOpen = navEl.classList.toggle('is-open');
      toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  function setupDisclaimerTriggers() {
    document.addEventListener('click', function (e) {
      const trigger = e.target && e.target.closest ? e.target.closest('[data-open-disclaimer]') : null;
      if (trigger) {
        e.preventDefault();
        UI.showDisclaimerModal();
      }
    });
  }

  function bootstrap() {
    const lsAvailable = App.Storage.init();
    if (!lsAvailable) {
      const warn = document.getElementById('storage-warning-banner');
      if (warn) warn.classList.remove('hidden');
    }

    setupMobileNav();
    setupDisclaimerTriggers();
    App.Router.init();
    registerServiceWorker();

    const currentHash = (window.location.hash || '').toLowerCase();
    const isExamRoute = currentHash.indexOf('#/ujian/') === 0;
    if (!isExamRoute) {
      UI.showDisclaimerModal();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(typeof window !== 'undefined' ? window : globalThis);
