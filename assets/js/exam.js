/**
 * TRY OUT CPNS 2026 - CAT Exam Engine & Confirmation Module
 * Mengelola halaman konfirmasi sebelum ujian, sesi aktif CAT, auto-save,
 * ragu-ragu, hapus jawaban, render visual SVG aman, dan penyelesaian ujian.
 */
(function (root) {
  'use strict';

  const App = (root.TryOutCPNS = root.TryOutCPNS || {});

  let activeTimerController = null;
  let finishingLock = false;

  const ALLOWED_SVG_TAGS = new Set([
    'svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line',
    'polyline', 'polygon', 'text', 'tspan', 'defs', 'marker',
    'clippath', 'title', 'pattern'
  ]);

  function escapeHtml(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Sanitasi SVG berbasis DOMParser untuk menampilkan soal figural secara aman.
   */
  function createSafeSvgElement(svgString) {
    if (typeof svgString !== 'string' || !svgString.trim()) return null;
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(svgString, 'image/svg+xml');
      const rootSvg = doc.documentElement;
      if (!rootSvg || rootSvg.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) {
        return null;
      }

      function cleanNode(node) {
        const children = Array.from(node.childNodes);
        children.forEach(function (child) {
          if (child.nodeType === 1) {
            const tag = child.nodeName.toLowerCase();
            if (!ALLOWED_SVG_TAGS.has(tag)) {
              child.remove();
              return;
            }
            Array.from(child.attributes).forEach(function (attr) {
              const name = attr.name.toLowerCase();
              const val = String(attr.value || '').trim().toLowerCase();
              if (name.startsWith('on') || val.startsWith('javascript:') || name === 'href' || name === 'xlink:href') {
                child.removeAttribute(attr.name);
              }
            });
            cleanNode(child);
          }
        });
      }

      Array.from(rootSvg.attributes).forEach(function (attr) {
        if (attr.name.toLowerCase().startsWith('on')) {
          rootSvg.removeAttribute(attr.name);
        }
      });
      cleanNode(rootSvg);
      return document.importNode(rootSvg, true);
    } catch (err) {
      return null;
    }
  }

  function generateSessionId(packageId) {
    const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
    return 'SES-P' + String(packageId).padStart(2, '0') + '-' + Date.now() + '-' + rand;
  }

  function formatTimeShort(timestamp) {
    try {
      return new Date(timestamp).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return '-';
    }
  }

  function cleanupExamSessionUi() {
    if (activeTimerController) {
      activeTimerController.stop();
      activeTimerController = null;
    }
    document.body.classList.remove('is-exam-mode');
  }

  /**
   * Menyelesaikan sesi ujian, menghitung nilai, mengunci sesi, menyimpan riwayat,
   * dan mengarahkan peserta ke halaman hasil.
   */
  async function finalizeSession(session, pkgData, reason) {
    if (finishingLock) return;
    if (!session || session.status === 'completed') return;
    finishingLock = true;

    try {
      cleanupExamSessionUi();

      const completedAt = reason === 'timeout'
        ? Math.min(Date.now(), session.endTimestamp)
        : Date.now();
      const elapsedMs = Math.max(1000, completedAt - session.startedAt);

      const scoreResult = App.Scoring.calculateScore(
        pkgData.questions,
        session.answers,
        session.applicantCategory
      );

      // Kunci sesi agar tidak dapat diubah maupun dihitung ulang
      const completedRecord = {
        sessionId: session.sessionId,
        packageId: session.packageId,
        packageCode: pkgData.code || 'P' + String(session.packageId).padStart(2, '0'),
        packageTitle: pkgData.title,
        participantName: session.participantName || 'Peserta Simulasi',
        applicantCategory: session.applicantCategory || 'umum',
        durationMinutes: session.durationMinutes,
        startedAt: session.startedAt,
        completedAt: completedAt,
        elapsedMs: elapsedMs,
        finishReason: reason || 'manual',
        status: 'completed',
        locked: true,
        answers: Object.assign({}, session.answers),
        doubts: Object.assign({}, session.doubts),
        score: scoreResult
      };

      App.Storage.addHistoryItem(completedRecord);
      App.Storage.clearActiveSession();

      if (App.UI && typeof App.UI.refreshActiveSessionBanner === 'function') {
        App.UI.refreshActiveSessionBanner();
      }

      if (reason === 'timeout' && App.UI) {
        App.UI.showToast('Waktu ujian telah habis. Jawaban Anda otomatis dikumpulkan dan dinilai.', 'warning');
      } else if (App.UI) {
        App.UI.showToast('Simulasi selesai. Hasil penilaian Anda telah tersimpan.', 'success');
      }

      App.Router.navigate('#/hasil/' + encodeURIComponent(completedRecord.sessionId));
    } finally {
      finishingLock = false;
    }
  }

  /**
   * Halaman Konfirmasi Sebelum Memulai Ujian (Bagian 13)
   */
  function renderConfirmation(container, packageId) {
    cleanupExamSessionUi();
    const pkgMeta = App.QuestionLoader.getPackageMeta(packageId);
    if (!pkgMeta) {
      container.innerHTML =
        '<div class="container section"><div class="empty-state"><h3>Paket tidak ditemukan</h3><p>Silakan pilih paket simulasi yang tersedia.</p><a href="#/paket" class="btn btn--primary">Lihat Paket Soal</a></div></div>';
      return;
    }

    const settings = App.Storage.getSettings();
    const existingActive = App.Storage.getActiveSession();
    const categories = App.CONFIG.regulation.applicantCategories;
    const selectedCatId = categories[settings.applicantCategory] ? settings.applicantCategory : 'umum';
    const selectedCat = categories[selectedCatId];

    const categoryOptionsHtml = Object.keys(categories)
      .map(function (key) {
        const c = categories[key];
        return (
          '<option value="' +
          escapeHtml(c.id) +
          '"' +
          (c.id === selectedCatId ? ' selected' : '') +
          '>' +
          escapeHtml(c.label) +
          ' (' +
          c.durationMinutes +
          ' menit)</option>'
        );
      })
      .join('');

    let activeNoticeHtml = '';
    if (existingActive && existingActive.status === 'in_progress') {
      const activeMeta = App.QuestionLoader.getPackageMeta(existingActive.packageId);
      const isSamePkg = existingActive.packageId === pkgMeta.id;
      const remMs = Math.max(0, existingActive.endTimestamp - Date.now());
      activeNoticeHtml =
        '<div class="alert alert--warning" style="margin-bottom:20px;">' +
        '<strong>Sesi Berjalan Ditemukan:</strong> Anda masih memiliki sesi aktif pada <strong>' +
        escapeHtml(activeMeta ? activeMeta.title : 'Paket ' + existingActive.packageId) +
        '</strong> (sisa waktu ' +
        App.Timer.formatDuration(remMs) +
        '). ' +
        (isSamePkg
          ? 'Anda dapat langsung melanjutkan sesi tersebut atau memulai sesi baru.'
          : 'Memulai sesi baru akan menggantikan sesi yang belum selesai.') +
        '<div style="margin-top:10px;"><a href="#/ujian/' +
        existingActive.packageId +
        '" class="btn btn--sm btn--dark">Lanjutkan Sesi Berjalan</a></div></div>';
    }

    container.innerHTML =
      '<div class="page-banner"><div class="container">' +
      '<h1>Konfirmasi Sebelum Memulai Ujian</h1>' +
      '<p>Pastikan data peserta, kategori kebutuhan, dan tata tertib simulasi CAT telah dipahami sebelum memulai timer ujian.</p>' +
      '</div></div>' +
      '<div class="container section--tight">' +
      activeNoticeHtml +
      '<div class="confirm-layout">' +
      '<div class="card">' +
      '<h2 class="section-title" style="font-size:1.3rem;">Tata Tertib &amp; Persiapan Peserta</h2>' +
      '<div class="form-group">' +
      '<label for="input-participant-name" class="form-label">Nama Peserta (Opsional)</label>' +
      '<input type="text" id="input-participant-name" class="form-control" maxlength="60" placeholder="Contoh: Budi Santoso" value="' +
      escapeHtml(settings.participantName || '') +
      '">' +
      '<p class="form-help">Hanya disimpan lokal di browser perangkat Anda untuk ditampilkan di lembar hasil dan cetak skor.</p>' +
      '</div>' +
      '<div class="form-group">' +
      '<label for="select-applicant-category" class="form-label">Kategori Kebutuhan (Acuan KepmenPANRB 674/2026)</label>' +
      '<select id="select-applicant-category" class="form-control">' +
      categoryOptionsHtml +
      '</select>' +
      '<p id="category-threshold-desc" class="form-help">' +
      escapeHtml(selectedCat.summary) +
      '</p>' +
      '</div>' +
      '<h3 style="margin:20px 0 10px; font-size:1.02rem; color:var(--color-dark);">Tata Tertib Simulasi CAT</h3>' +
      '<ol class="rules-list">' +
      '<li>Ujian berlangsung selama <strong id="rule-duration-text">' +
      selectedCat.durationMinutes +
      ' menit</strong> (standar 100 menit; khusus disabilitas sensorik netra 130 menit).</li>' +
      '<li>Setiap soal hanya mempunyai satu pilihan jawaban untuk TWK dan TIU (benar +5, salah/kosong 0), sedangkan TKP memiliki bobot 1 sampai 5 (kosong 0).</li>' +
      '<li>Jawaban dapat diubah atau dihapus selama waktu ujian masih berjalan.</li>' +
      '<li>Peserta dapat menandai soal ragu-ragu dan bebas berpindah antar nomor 1 hingga 110.</li>' +
      '<li>Jawaban, tanda ragu-ragu, posisi soal, dan batas waktu tersimpan otomatis di browser.</li>' +
      '<li>Ujian dapat diselesaikan sebelum waktu habis melalui tombol Selesai Ujian.</li>' +
      '<li>Jika waktu habis, ujian otomatis berakhir, sesi dikunci, dan nilai langsung dihitung.</li>' +
      '</ol>' +
      '<label class="checkbox-agree" for="agree-rules-checkbox">' +
      '<input type="checkbox" id="agree-rules-checkbox">' +
      '<span>Saya telah membaca dan menyetujui seluruh tata tertib simulasi CAT TRY OUT CPNS 2026.</span>' +
      '</label>' +
      '<div style="display:flex; gap:10px; flex-wrap:wrap;">' +
      '<button type="button" id="btn-start-exam" class="btn btn--primary btn--lg" disabled>MULAI UJIAN</button>' +
      '<a href="#/paket" class="btn btn--outline btn--lg">Kembali ke Daftar Paket</a>' +
      '</div>' +
      '</div>' +
      '<div class="card">' +
      '<span class="badge badge--primary" style="margin-bottom:10px;">' +
      escapeHtml(pkgMeta.code) +
      ' · Simulasi Lengkap</span>' +
      '<h2 style="margin:0 0 16px; font-size:1.22rem; color:var(--color-dark);">' +
      escapeHtml(pkgMeta.title) +
      '</h2>' +
      '<div class="summary-kv">' +
      '<div class="summary-kv__row"><span>Total Soal</span><strong>110 Butir</strong></div>' +
      '<div class="summary-kv__row"><span>TWK (Maks. 150)</span><strong>30 Soal</strong></div>' +
      '<div class="summary-kv__row"><span>TIU (Maks. 175)</span><strong>35 Soal</strong></div>' +
      '<div class="summary-kv__row"><span>TKP (Maks. 225)</span><strong>45 Soal</strong></div>' +
      '<div class="summary-kv__row"><span>Nilai Maksimal Total</span><strong>550 Poin</strong></div>' +
      '<div class="summary-kv__row"><span>Durasi Ujian</span><strong id="summary-duration-val">' +
      selectedCat.durationMinutes +
      ' Menit</strong></div>' +
      '<div class="summary-kv__row"><span>Ketentuan Ambang Batas</span><strong id="summary-category-val">' +
      escapeHtml(selectedCat.shortLabel) +
      '</strong></div>' +
      '</div>' +
      '<div class="alert alert--info" style="margin-top:18px; font-size:0.85rem;">' +
      '<strong>Ketentuan Penilaian:</strong> TWK &amp; TIU benar +5, salah/kosong 0. TKP bernilai 1–5 per opsi, kosong 0. Acuan: KepmenPANRB Nomor 674 Tahun 2026.' +
      '</div>' +
      '</div>' +
      '</div></div>';

    const nameInput = document.getElementById('input-participant-name');
    const catSelect = document.getElementById('select-applicant-category');
    const agreeCb = document.getElementById('agree-rules-checkbox');
    const startBtn = document.getElementById('btn-start-exam');
    const catDescEl = document.getElementById('category-threshold-desc');
    const ruleDurEl = document.getElementById('rule-duration-text');
    const sumDurEl = document.getElementById('summary-duration-val');
    const sumCatEl = document.getElementById('summary-category-val');

    catSelect.addEventListener('change', function () {
      const c = categories[catSelect.value] || categories.umum;
      catDescEl.textContent = c.summary;
      ruleDurEl.textContent = c.durationMinutes + ' menit';
      sumDurEl.textContent = c.durationMinutes + ' Menit';
      sumCatEl.textContent = c.shortLabel;
    });

    agreeCb.addEventListener('change', function () {
      startBtn.disabled = !agreeCb.checked;
    });

    startBtn.addEventListener('click', function () {
      const chosenCat = categories[catSelect.value] || categories.umum;
      const participantName = (nameInput.value || '').trim() || 'Peserta Simulasi';

      App.Storage.saveSettings({
        participantName: (nameInput.value || '').trim(),
        applicantCategory: chosenCat.id
      });

      const now = Date.now();
      const durationMs = chosenCat.durationMinutes * 60 * 1000;
      const newSession = {
        sessionId: generateSessionId(pkgMeta.id),
        packageId: pkgMeta.id,
        participantName: participantName,
        applicantCategory: chosenCat.id,
        durationMinutes: chosenCat.durationMinutes,
        startedAt: now,
        endTimestamp: now + durationMs,
        currentIndex: 0,
        answers: {},
        doubts: {},
        firedWarnings: [],
        status: 'in_progress'
      };

      App.Storage.saveActiveSession(newSession);
      if (App.UI && typeof App.UI.refreshActiveSessionBanner === 'function') {
        App.UI.refreshActiveSessionBanner();
      }
      App.Router.navigate('#/ujian/' + pkgMeta.id);
    });
  }

  /**
   * Mesin Ujian CAT Aktif (Bagian 14 & 15)
   */
  async function renderExam(container, packageId) {
    cleanupExamSessionUi();
    const id = Number(packageId);
    const session = App.Storage.getActiveSession();

    if (!session || session.status !== 'in_progress' || session.packageId !== id) {
      App.Router.navigate('#/konfirmasi/' + id);
      return;
    }

    container.innerHTML =
      '<div class="loading-screen"><div class="spinner"></div><p>Memuat paket soal dan menyiapkan mesin CAT...</p></div>';

    let pkgData;
    try {
      pkgData = await App.QuestionLoader.loadPackage(id);
    } catch (err) {
      container.innerHTML =
        '<div class="container section"><div class="card">' +
        '<h2 style="margin-top:0; color:var(--color-danger);">Gagal Memuat Bank Soal</h2>' +
        '<p>' +
        escapeHtml(err.message) +
        '</p>' +
        '<div style="display:flex; gap:10px; margin-top:16px;"><a href="#/paket" class="btn btn--primary">Kembali ke Paket Soal</a></div>' +
        '</div></div>';
      return;
    }

    // Jika sesi sudah kedaluwarsa saat browser sempat ditutup, langsung akhiri & nilai
    if (Date.now() >= session.endTimestamp) {
      await finalizeSession(session, pkgData, 'timeout');
      return;
    }

    document.body.classList.add('is-exam-mode');

    const questions = pkgData.questions;
    if (
      typeof session.currentIndex !== 'number' ||
      session.currentIndex < 0 ||
      session.currentIndex >= questions.length
    ) {
      session.currentIndex = 0;
    }

    container.innerHTML =
      '<div class="cat-shell">' +
      '<header class="cat-header">' +
      '<div class="cat-header__inner">' +
      '<div class="cat-header__brand">' +
      '<img src="./assets/icons/logo.svg" alt="Logo" width="34" height="34">' +
      '<div class="cat-header__titles">' +
      '<div class="cat-header__pkg">' +
      escapeHtml(pkgData.title) +
      '</div>' +
      '<div class="cat-header__meta">' +
      '<span>Peserta: <strong>' +
      escapeHtml(session.participantName) +
      '</strong></span>' +
      '<span>Mulai: <strong>' +
      escapeHtml(formatTimeShort(session.startedAt)) +
      '</strong></span>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="cat-header__right">' +
      '<div id="cat-timer-box" class="cat-timer" aria-live="off" title="Sisa Waktu Ujian">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>' +
      '<span id="cat-timer-display">' +
      App.Timer.formatDuration(session.endTimestamp - Date.now()) +
      '</span>' +
      '</div>' +
      '<button type="button" id="btn-open-nav-drawer" class="cat-mobile-nav-btn" aria-label="Buka panel nomor soal">Nomor Soal</button>' +
      '</div>' +
      '</div>' +
      '</header>' +
      '<div class="cat-subbar">' +
      '<div class="cat-subbar__inner">' +
      '<div class="cat-category-tabs" role="group" aria-label="Lompat Cepat Kategori">' +
      '<button type="button" class="cat-tab" data-jump-cat="TWK">TWK (1–30)</button>' +
      '<button type="button" class="cat-tab" data-jump-cat="TIU">TIU (31–65)</button>' +
      '<button type="button" class="cat-tab" data-jump-cat="TKP">TKP (66–110)</button>' +
      '</div>' +
      '<div class="cat-counters">' +
      '<span class="counter-pill"><span class="counter-dot counter-dot--answered"></span> Terjawab: <strong id="count-answered">0</strong></span>' +
      '<span class="counter-pill"><span class="counter-dot counter-dot--doubt"></span> Ragu-ragu: <strong id="count-doubt">0</strong></span>' +
      '<span class="counter-pill"><span class="counter-dot counter-dot--unanswered"></span> Kosong: <strong id="count-unanswered">110</strong></span>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="cat-workspace">' +
      '<section class="cat-question-panel" aria-label="Area Soal Ujian">' +
      '<div class="cat-question-head">' +
      '<div class="cat-question-badges">' +
      '<span id="q-number-label" class="cat-question-num">Soal Nomor 1 dari 110</span>' +
      '<span id="q-category-badge" class="badge badge--primary">TWK</span>' +
      '<span id="q-subcategory-badge" class="badge badge--neutral">Subkategori</span>' +
      '</div>' +
      '<span id="q-autosave-label" class="cat-autosave-status">Tersimpan otomatis</span>' +
      '</div>' +
      '<div class="cat-question-body">' +
      '<p id="q-text" class="cat-question-text"></p>' +
      '<div id="q-visual-container" class="question-visual-box hidden"></div>' +
      '<div id="q-options-container" class="cat-options" role="radiogroup" aria-label="Pilihan Jawaban"></div>' +
      '</div>' +
      '<div class="cat-question-footer">' +
      '<div class="cat-footer-group">' +
      '<button type="button" id="btn-prev-q" class="btn btn--outline">&larr; Sebelumnya</button>' +
      '<button type="button" id="btn-toggle-doubt" class="btn btn--warning">Ragu-ragu</button>' +
      '<button type="button" id="btn-clear-answer" class="btn btn--outline">Hapus Jawaban</button>' +
      '</div>' +
      '<div class="cat-footer-group">' +
      '<button type="button" id="btn-next-q" class="btn btn--primary">Selanjutnya &rarr;</button>' +
      '</div>' +
      '</div>' +
      '</section>' +
      '<div id="cat-drawer-backdrop" class="cat-drawer-backdrop"></div>' +
      '<aside id="cat-sidebar" class="cat-sidebar" aria-label="Navigasi Nomor Soal">' +
      '<div class="cat-sidebar__head">' +
      '<h2 class="cat-sidebar__title">Navigasi Nomor Soal</h2>' +
      '<button type="button" id="btn-close-nav-drawer" class="cat-sidebar__close">Tutup &times;</button>' +
      '</div>' +
      '<div class="cat-sidebar__legend">' +
      '<span class="legend-item"><span class="legend-swatch legend-swatch--answered"></span> Dijawab</span>' +
      '<span class="legend-item"><span class="legend-swatch legend-swatch--doubt"></span> Ragu-ragu</span>' +
      '<span class="legend-item"><span class="legend-swatch legend-swatch--unanswered"></span> Kosong</span>' +
      '<span class="legend-item"><span class="legend-swatch legend-swatch--active"></span> Aktif</span>' +
      '</div>' +
      '<div id="cat-sidebar-scroll" class="cat-sidebar__scroll"></div>' +
      '<div class="cat-sidebar__footer">' +
      '<button type="button" id="btn-finish-exam" class="btn btn--dark btn--block">SELESAI UJIAN</button>' +
      '</div>' +
      '</aside>' +
      '</div>' +
      '</div>';

    const timerBox = document.getElementById('cat-timer-box');
    const timerDisplay = document.getElementById('cat-timer-display');
    const qNumLabel = document.getElementById('q-number-label');
    const qCatBadge = document.getElementById('q-category-badge');
    const qSubBadge = document.getElementById('q-subcategory-badge');
    const qAutosaveLabel = document.getElementById('q-autosave-label');
    const qTextEl = document.getElementById('q-text');
    const qVisualEl = document.getElementById('q-visual-container');
    const qOptionsEl = document.getElementById('q-options-container');
    const countAnsweredEl = document.getElementById('count-answered');
    const countDoubtEl = document.getElementById('count-doubt');
    const countUnansweredEl = document.getElementById('count-unanswered');
    const sidebarScroll = document.getElementById('cat-sidebar-scroll');
    const sidebarEl = document.getElementById('cat-sidebar');
    const drawerBackdrop = document.getElementById('cat-drawer-backdrop');
    const btnPrev = document.getElementById('btn-prev-q');
    const btnNext = document.getElementById('btn-next-q');
    const btnDoubt = document.getElementById('btn-toggle-doubt');
    const btnClear = document.getElementById('btn-clear-answer');
    const btnFinish = document.getElementById('btn-finish-exam');
    const btnOpenDrawer = document.getElementById('btn-open-nav-drawer');
    const btnCloseDrawer = document.getElementById('btn-close-nav-drawer');
    const catTabs = container.querySelectorAll('.cat-tab');

    function closeDrawer() {
      sidebarEl.classList.remove('is-open');
      drawerBackdrop.classList.remove('is-open');
    }

    function openDrawer() {
      sidebarEl.classList.add('is-open');
      drawerBackdrop.classList.add('is-open');
    }

    function persistSession(feedbackText) {
      App.Storage.saveActiveSession(session);
      if (feedbackText) {
        qAutosaveLabel.textContent = feedbackText;
      }
    }

    function updateCountersAndTabs() {
      const counts = App.Navigation.getProgressCounts(questions, session);
      countAnsweredEl.textContent = String(counts.answered);
      countDoubtEl.textContent = String(counts.doubt);
      countUnansweredEl.textContent = String(counts.unanswered);

      const currentQ = questions[session.currentIndex];
      catTabs.forEach(function (tab) {
        tab.classList.toggle('is-active', tab.dataset.jumpCat === currentQ.category);
      });
    }

    function renderCurrentQuestion() {
      const idx = session.currentIndex;
      const q = questions[idx];
      const selectedOpt = session.answers[q.id] || null;
      const isDoubt = Boolean(session.doubts[q.id]);

      qNumLabel.textContent = 'Soal Nomor ' + (idx + 1) + ' dari ' + questions.length;
      qCatBadge.textContent = q.category;
      qSubBadge.textContent = q.subcategory;
      qTextEl.textContent = q.question;

      // Visual SVG (untuk soal TIU Figural)
      qVisualEl.innerHTML = '';
      if (q.visual && q.visual.type === 'svg' && q.visual.svg) {
        const svgNode = createSafeSvgElement(q.visual.svg);
        if (svgNode) {
          qVisualEl.appendChild(svgNode);
          if (q.visual.caption) {
            const cap = document.createElement('div');
            cap.className = 'question-visual-caption';
            cap.textContent = q.visual.caption;
            qVisualEl.appendChild(cap);
          }
          qVisualEl.classList.remove('hidden');
        } else {
          qVisualEl.classList.add('hidden');
        }
      } else {
        qVisualEl.classList.add('hidden');
      }

      // Pilihan Jawaban
      const isFiguralOptions = q.options.some(function (o) { return Boolean(o.svg); });
      qOptionsEl.className = 'cat-options' + (isFiguralOptions ? ' cat-options--figural' : '');
      qOptionsEl.innerHTML = '';

      q.options.forEach(function (opt) {
        const isSelected = selectedOpt === opt.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className =
          'cat-option' +
          (isFiguralOptions ? ' cat-option--figural' : '') +
          (isSelected ? ' is-selected' : '');
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');
        btn.dataset.optionId = opt.id;

        const keyBadge = document.createElement('span');
        keyBadge.className = 'cat-option__key';
        keyBadge.textContent = opt.id;
        btn.appendChild(keyBadge);

        if (opt.svg) {
          const svgWrap = document.createElement('div');
          svgWrap.className = 'cat-option__svg';
          const optSvgNode = createSafeSvgElement(opt.svg);
          if (optSvgNode) svgWrap.appendChild(optSvgNode);
          btn.appendChild(svgWrap);
        }

        if (opt.text) {
          const textWrap = document.createElement('span');
          textWrap.className = 'cat-option__content';
          textWrap.textContent = opt.text;
          btn.appendChild(textWrap);
        }

        btn.addEventListener('click', function () {
          if (session.status !== 'in_progress') return;
          session.answers[q.id] = opt.id;
          persistSession('Jawaban ' + opt.id + ' tersimpan');
          renderCurrentQuestion();
          App.Navigation.updateGridButtonStates(sidebarScroll, questions, session);
        });

        qOptionsEl.appendChild(btn);
      });

      // State tombol kontrol
      btnPrev.disabled = idx === 0;
      btnClear.disabled = !selectedOpt;
      btnDoubt.classList.toggle('is-active', isDoubt);
      btnDoubt.textContent = isDoubt ? 'Hapus Ragu-ragu' : 'Ragu-ragu';

      if (idx === questions.length - 1) {
        btnNext.textContent = 'Selesai Ujian';
      } else {
        btnNext.textContent = 'Selanjutnya →';
      }

      updateCountersAndTabs();
      App.Navigation.updateGridButtonStates(sidebarScroll, questions, session);
    }

    function goToIndex(newIndex) {
      if (newIndex < 0 || newIndex >= questions.length) return;
      session.currentIndex = newIndex;
      persistSession('Tersimpan otomatis');
      renderCurrentQuestion();
      closeDrawer();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function promptFinishExam() {
      const counts = App.Navigation.getProgressCounts(questions, session);
      const bodyHtml =
        '<p style="margin-top:0;">Apakah Anda yakin ingin mengakhiri simulasi ujian sekarang? Setelah diakhiri, jawaban akan dikunci dan nilai langsung dihitung.</p>' +
        '<div class="summary-kv" style="margin-top:12px;">' +
        '<div class="summary-kv__row"><span>Soal Terjawab</span><strong>' + counts.answered + ' / ' + counts.total + '</strong></div>' +
        '<div class="summary-kv__row"><span>Ditandai Ragu-ragu</span><strong>' + counts.doubt + ' soal</strong></div>' +
        '<div class="summary-kv__row"><span>Belum Dijawab (Kosong)</span><strong>' + counts.unanswered + ' soal</strong></div>' +
        '</div>' +
        (counts.unanswered > 0
          ? '<div class="alert alert--warning" style="margin-top:14px; font-size:0.86rem;">Masih terdapat <strong>' + counts.unanswered + ' soal kosong</strong> yang akan memperoleh nilai 0.</div>'
          : '');

      App.UI.showModal({
        title: 'Konfirmasi Akhiri Ujian',
        bodyHtml: bodyHtml,
        buttons: [
          { label: 'Lanjutkan Mengerjakan', className: 'btn btn--outline', onClick: function () {} },
          {
            label: 'Ya, Akhiri & Nilai',
            className: 'btn btn--primary',
            onClick: function () {
              finalizeSession(session, pkgData, 'manual');
            }
          }
        ]
      });
    }

    // Inisialisasi Grid Navigasi 1..110
    App.Navigation.renderSidebarGrid(sidebarScroll, questions, session, goToIndex);

    // Event Listeners
    btnPrev.addEventListener('click', function () {
      goToIndex(session.currentIndex - 1);
    });

    btnNext.addEventListener('click', function () {
      if (session.currentIndex === questions.length - 1) {
        promptFinishExam();
      } else {
        goToIndex(session.currentIndex + 1);
      }
    });

    btnDoubt.addEventListener('click', function () {
      const q = questions[session.currentIndex];
      if (session.doubts[q.id]) {
        delete session.doubts[q.id];
        persistSession('Tanda ragu-ragu dihapus');
      } else {
        session.doubts[q.id] = true;
        persistSession('Ditandai ragu-ragu');
      }
      renderCurrentQuestion();
    });

    btnClear.addEventListener('click', function () {
      const q = questions[session.currentIndex];
      if (session.answers[q.id]) {
        delete session.answers[q.id];
        persistSession('Jawaban dihapus');
        renderCurrentQuestion();
      }
    });

    btnFinish.addEventListener('click', promptFinishExam);
    btnOpenDrawer.addEventListener('click', openDrawer);
    btnCloseDrawer.addEventListener('click', closeDrawer);
    drawerBackdrop.addEventListener('click', closeDrawer);

    catTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        const targetCat = tab.dataset.jumpCat;
        const firstIdx = questions.findIndex(function (q) {
          return q.category === targetCat;
        });
        if (firstIdx !== -1) {
          goToIndex(firstIdx);
        }
      });
    });

    // Render soal aktif pertama kali
    renderCurrentQuestion();

    // Mulai Timer Akurat berbasis Timestamp
    activeTimerController = App.Timer.createTimer({
      endTimestamp: session.endTimestamp,
      warningMinutes: App.CONFIG.timerWarningsMinutes,
      alreadyFiredWarnings: session.firedWarnings || [],
      onTick: function (tick) {
        timerDisplay.textContent = tick.formatted;
        timerBox.classList.remove('cat-timer--warning', 'cat-timer--critical');
        if (tick.severity === 'warning') {
          timerBox.classList.add('cat-timer--warning');
        } else if (tick.severity === 'critical') {
          timerBox.classList.add('cat-timer--critical');
        }
      },
      onWarning: function (minMark, firedList) {
        session.firedWarnings = firedList;
        App.Storage.saveActiveSession(session);
        App.UI.showToast(
          'Peringatan Waktu: Tersisa ' + minMark + ' menit lagi sebelum ujian otomatis berakhir.',
          minMark <= 1 ? 'danger' : 'warning'
        );
      },
      onExpire: function () {
        finalizeSession(session, pkgData, 'timeout');
      }
    });
    activeTimerController.start();
  }

  App.Utils = App.Utils || {};
  App.Utils.escapeHtml = escapeHtml;
  App.Utils.createSafeSvgElement = createSafeSvgElement;

  App.Exam = {
    renderConfirmation: renderConfirmation,
    renderExam: renderExam,
    cleanup: cleanupExamSessionUi
  };
})(typeof window !== 'undefined' ? window : globalThis);
