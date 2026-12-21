/**
 * TRY OUT CPNS 2026 - CAT Question Navigation Panel (1..110)
 * Mengelola grid nomor soal 1-110 dengan indikator warna:
 * - Abu-abu: belum dijawab
 * - Hijau: sudah dijawab
 * - Kuning: ragu-ragu
 * - Penanda aktif: soal yang sedang dibuka
 */
(function (root) {
  'use strict';

  const App = (root.TryOutCPNS = root.TryOutCPNS || {});

  function getQuestionState(questionId, session) {
    const isDoubt = Boolean(session.doubts && session.doubts[questionId]);
    const isAnswered = Boolean(session.answers && session.answers[questionId]);
    if (isDoubt) return 'doubt';
    if (isAnswered) return 'answered';
    return 'unanswered';
  }

  function renderSidebarGrid(container, questions, session, onSelectIndex) {
    if (!container) return;

    const groups = [
      { key: 'TWK', label: 'TWK (Soal 1 – 30)', items: [] },
      { key: 'TIU', label: 'TIU (Soal 31 – 65)', items: [] },
      { key: 'TKP', label: 'TKP (Soal 66 – 110)', items: [] }
    ];

    questions.forEach(function (q, index) {
      const grp = groups.find(function (g) { return g.key === q.category; });
      if (grp) {
        grp.items.push({ q: q, index: index });
      }
    });

    container.innerHTML = '';

    groups.forEach(function (grp) {
      if (grp.items.length === 0) return;

      const labelEl = document.createElement('div');
      labelEl.className = 'nav-section-label';
      labelEl.textContent = grp.label;
      container.appendChild(labelEl);

      const gridEl = document.createElement('div');
      gridEl.className = 'cat-nav-grid';

      grp.items.forEach(function (entry) {
        const state = getQuestionState(entry.q.id, session);
        const isActive = entry.index === session.currentIndex;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cat-nav-btn cat-nav-btn--' + state + (isActive ? ' cat-nav-btn--active' : '');
        btn.dataset.index = String(entry.index);
        btn.dataset.qid = entry.q.id;
        btn.textContent = String(entry.index + 1);
        btn.setAttribute(
          'aria-label',
          'Soal nomor ' +
            (entry.index + 1) +
            ' (' +
            entry.q.category +
            '), status ' +
            (state === 'doubt' ? 'ragu-ragu' : state === 'answered' ? 'sudah dijawab' : 'belum dijawab')
        );
        if (isActive) {
          btn.setAttribute('aria-current', 'step');
        }

        btn.addEventListener('click', function () {
          onSelectIndex(entry.index);
        });

        gridEl.appendChild(btn);
      });

      container.appendChild(gridEl);
    });
  }

  function updateGridButtonStates(container, questions, session) {
    if (!container) return;
    const buttons = container.querySelectorAll('.cat-nav-btn');
    buttons.forEach(function (btn) {
      const idx = Number(btn.dataset.index);
      const q = questions[idx];
      if (!q) return;
      const state = getQuestionState(q.id, session);
      const isActive = idx === session.currentIndex;
      btn.className = 'cat-nav-btn cat-nav-btn--' + state + (isActive ? ' cat-nav-btn--active' : '');
      if (isActive) {
        btn.setAttribute('aria-current', 'step');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  }

  function getProgressCounts(questions, session) {
    let answered = 0;
    let doubt = 0;
    let unanswered = 0;

    questions.forEach(function (q) {
      const hasAnswer = Boolean(session.answers && session.answers[q.id]);
      const isDoubt = Boolean(session.doubts && session.doubts[q.id]);
      if (hasAnswer) answered += 1;
      else unanswered += 1;
      if (isDoubt) doubt += 1;
    });

    return {
      total: questions.length,
      answered: answered,
      doubt: doubt,
      unanswered: unanswered
    };
  }

  App.Navigation = {
    getQuestionState: getQuestionState,
    renderSidebarGrid: renderSidebarGrid,
    updateGridButtonStates: updateGridButtonStates,
    getProgressCounts: getProgressCounts
  };
})(typeof window !== 'undefined' ? window : globalThis);
