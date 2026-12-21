/**
 * TRY OUT CPNS 2026 - Question Review & Pembahasan Module (Bagian 18)
 * Hanya dapat dibuka untuk sesi ujian yang telah selesai (status === 'completed').
 */
(function (root) {
  'use strict';

  const App = (root.TryOutCPNS = root.TryOutCPNS || {});

  function classifyAnswer(q, selectedOptId) {
    if (!selectedOptId) {
      return { status: 'empty', label: 'Kosong', points: 0 };
    }
    if (q.category === 'TWK' || q.category === 'TIU') {
      const isCorrect = selectedOptId === q.correctAnswer;
      return {
        status: isCorrect ? 'correct' : 'wrong',
        label: isCorrect ? 'Benar' : 'Salah',
        points: isCorrect ? 5 : 0
      };
    }
    // TKP: poin 5 dianggap optimal/benar penuh, 1-4 parsial (diklasifikasikan salah untuk filter fokus perbaikan)
    const chosen = (q.options || []).find(function (o) { return o.id === selectedOptId; });
    const pts = chosen && Number.isInteger(chosen.score) ? chosen.score : 0;
    return {
      status: pts === 5 ? 'correct' : 'wrong',
      label: pts === 5 ? 'Skor Tertinggi (5)' : 'Skor ' + pts + ' / 5',
      points: pts
    };
  }

  async function renderReview(container, sessionId) {
    if (App.Exam && App.Exam.cleanup) App.Exam.cleanup();
    const esc = App.Utils.escapeHtml;
    const record = App.Storage.getHistoryById(sessionId);

    if (!record || record.status !== 'completed') {
      container.innerHTML =
        '<div class="container section"><div class="empty-state">' +
        '<h3>Pembahasan Belum Dapat Dibuka</h3>' +
        '<p>Pembahasan soal hanya tersedia setelah sesi ujian diselesaikan. Selesaikan simulasi terlebih dahulu atau buka dari menu Riwayat.</p>' +
        '<div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">' +
        '<a href="#/riwayat" class="btn btn--primary">Buka Riwayat</a>' +
        '<a href="#/paket" class="btn btn--outline">Pilih Paket Soal</a>' +
        '</div></div></div>';
      return;
    }

    container.innerHTML =
      '<div class="loading-screen"><div class="spinner"></div><p>Memuat pembahasan 110 soal...</p></div>';

    let pkgData;
    try {
      pkgData = await App.QuestionLoader.loadPackage(record.packageId);
    } catch (err) {
      container.innerHTML =
        '<div class="container section"><div class="card"><h3>Gagal Memuat Pembahasan</h3><p>' +
        esc(err.message) +
        '</p><a href="#/hasil/' + encodeURIComponent(sessionId) + '" class="btn btn--primary">Kembali ke Hasil</a></div></div>';
      return;
    }

    const questions = pkgData.questions;
    const answers = record.answers || {};
    let activeFilter = 'ALL';
    let filteredEntries = [];
    let currentPos = 0;

    const enriched = questions.map(function (q, idx) {
      const selected = answers[q.id] || null;
      const evalInfo = classifyAnswer(q, selected);
      return {
        index: idx,
        question: q,
        selected: selected,
        evalInfo: evalInfo
      };
    });

    function applyFilter(filterKey) {
      activeFilter = filterKey;
      filteredEntries = enriched.filter(function (item) {
        if (filterKey === 'ALL') return true;
        if (filterKey === 'TWK' || filterKey === 'TIU' || filterKey === 'TKP') {
          return item.question.category === filterKey;
        }
        if (filterKey === 'CORRECT') return item.evalInfo.status === 'correct';
        if (filterKey === 'WRONG') return item.evalInfo.status === 'wrong';
        if (filterKey === 'EMPTY') return item.evalInfo.status === 'empty';
        return true;
      });
      currentPos = 0;
      renderBody();
    }

    const counts = {
      ALL: enriched.length,
      TWK: enriched.filter(function (i) { return i.question.category === 'TWK'; }).length,
      TIU: enriched.filter(function (i) { return i.question.category === 'TIU'; }).length,
      TKP: enriched.filter(function (i) { return i.question.category === 'TKP'; }).length,
      CORRECT: enriched.filter(function (i) { return i.evalInfo.status === 'correct'; }).length,
      WRONG: enriched.filter(function (i) { return i.evalInfo.status === 'wrong'; }).length,
      EMPTY: enriched.filter(function (i) { return i.evalInfo.status === 'empty'; }).length
    };

    container.innerHTML =
      '<div class="page-banner"><div class="container">' +
      '<h1>Pembahasan Soal — ' + esc(record.packageTitle) + '</h1>' +
      '<p>Peserta: ' + esc(record.participantName) + ' · Skor Total: ' + record.score.total + '/550 (TWK ' + record.score.twk + ', TIU ' + record.score.tiu + ', TKP ' + record.score.tkp + ')</p>' +
      '</div></div>' +
      '<div class="container section--tight">' +
      '<div class="review-toolbar">' +
      '<div id="review-filter-pills" class="filter-pills"></div>' +
      '<a href="#/hasil/' + encodeURIComponent(sessionId) + '" class="btn btn--outline btn--sm">&larr; Kembali ke Lembar Hasil</a>' +
      '</div>' +
      '<div class="review-layout">' +
      '<div id="review-question-area"></div>' +
      '<aside class="card" style="padding:16px;">' +
      '<h3 style="margin:0 0 10px; font-size:0.96rem; color:var(--color-dark);">Navigasi Pembahasan</h3>' +
      '<p style="margin:0 0 12px; font-size:0.8rem; color:var(--color-text-muted);">Hijau: Benar / Poin 5 · Merah: Salah / Poin &lt;5 · Abu-abu: Kosong</p>' +
      '<div id="review-nav-grid" class="cat-nav-grid"></div>' +
      '</aside>' +
      '</div>' +
      '</div>';

    const pillsRoot = document.getElementById('review-filter-pills');
    const qAreaRoot = document.getElementById('review-question-area');
    const navGridRoot = document.getElementById('review-nav-grid');

    const filterDefs = [
      { key: 'ALL', label: 'Semua (' + counts.ALL + ')' },
      { key: 'TWK', label: 'TWK (' + counts.TWK + ')' },
      { key: 'TIU', label: 'TIU (' + counts.TIU + ')' },
      { key: 'TKP', label: 'TKP (' + counts.TKP + ')' },
      { key: 'CORRECT', label: 'Benar / Skor 5 (' + counts.CORRECT + ')' },
      { key: 'WRONG', label: 'Salah / Skor <5 (' + counts.WRONG + ')' },
      { key: 'EMPTY', label: 'Kosong (' + counts.EMPTY + ')' }
    ];

    function renderFilterPills() {
      pillsRoot.innerHTML = '';
      filterDefs.forEach(function (f) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'filter-pill' + (activeFilter === f.key ? ' is-active' : '');
        btn.textContent = f.label;
        btn.addEventListener('click', function () {
          applyFilter(f.key);
        });
        pillsRoot.appendChild(btn);
      });
    }

    function renderBody() {
      renderFilterPills();

      // Render Nav Grid
      navGridRoot.innerHTML = '';
      filteredEntries.forEach(function (entry, pos) {
        const btn = document.createElement('button');
        btn.type = 'button';
        let cls = 'cat-nav-btn';
        if (entry.evalInfo.status === 'correct') cls += ' cat-nav-btn--answered';
        else if (entry.evalInfo.status === 'wrong') {
          btn.style.background = '#DC2626';
          btn.style.borderColor = '#DC2626';
          btn.style.color = '#FFFFFF';
        }
        if (pos === currentPos) cls += ' cat-nav-btn--active';
        btn.className = cls;
        btn.textContent = String(entry.index + 1);
        btn.addEventListener('click', function () {
          currentPos = pos;
          renderBody();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        navGridRoot.appendChild(btn);
      });

      if (filteredEntries.length === 0) {
        qAreaRoot.innerHTML =
          '<div class="empty-state"><h3>Tidak ada soal pada filter ini</h3><p>Pilih filter lain untuk meninjau soal dan pembahasannya.</p></div>';
        return;
      }

      const item = filteredEntries[currentPos];
      const q = item.question;
      const ev = item.evalInfo;

      const statusBadgeClass =
        ev.status === 'correct'
          ? 'badge--success'
          : ev.status === 'wrong'
          ? 'badge--danger'
          : 'badge--neutral';

      const bestTkpOpt = q.category === 'TKP'
        ? (q.options || []).find(function (o) { return o.score === 5; })
        : null;
      const keyLabel = q.category === 'TKP'
        ? (bestTkpOpt ? 'Opsi Poin 5: ' + bestTkpOpt.id : 'Skala 1–5')
        : 'Kunci: ' + q.correctAnswer;

      const card = document.createElement('div');
      card.className = 'card review-card';

      card.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding-bottom:12px; border-bottom:1px solid var(--color-border);">' +
        '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
        '<strong style="font-size:1.05rem; color:var(--color-dark);">Soal Nomor ' + (item.index + 1) + '</strong>' +
        '<span class="badge badge--primary">' + esc(q.category) + '</span>' +
        '<span class="badge badge--neutral">' + esc(q.subcategory) + '</span>' +
        '</div>' +
        '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
        '<span class="badge ' + statusBadgeClass + '">' + esc(ev.label) + '</span>' +
        '<span class="badge badge--primary">Nilai: +' + ev.points + '</span>' +
        '</div>' +
        '</div>' +
        '<p class="cat-question-text" style="margin:0;">' + esc(q.question) + '</p>';

      if (q.visual && q.visual.type === 'svg' && q.visual.svg) {
        const visWrap = document.createElement('div');
        visWrap.className = 'question-visual-box';
        const svgNode = App.Utils.createSafeSvgElement(q.visual.svg);
        if (svgNode) visWrap.appendChild(svgNode);
        if (q.visual.caption) {
          const cap = document.createElement('div');
          cap.className = 'question-visual-caption';
          cap.textContent = q.visual.caption;
          visWrap.appendChild(cap);
        }
        card.appendChild(visWrap);
      }

      const optsWrap = document.createElement('div');
      optsWrap.className = 'cat-options';

      q.options.forEach(function (opt) {
        const isUserPick = item.selected === opt.id;
        const isCorrectKey = q.category === 'TKP' ? opt.score === 5 : opt.id === q.correctAnswer;

        let optClass = 'review-option';
        if (q.category === 'TKP') {
          if (isCorrectKey) optClass += ' review-option--correct';
          else if (isUserPick) optClass += ' review-option--selected-tkp';
        } else {
          if (isCorrectKey) optClass += ' review-option--correct';
          else if (isUserPick && !isCorrectKey) optClass += ' review-option--wrong-selected';
        }

        const row = document.createElement('div');
        row.className = optClass;

        const left = document.createElement('div');
        left.className = 'review-option__left';

        const keyEl = document.createElement('span');
        keyEl.className = 'cat-option__key';
        keyEl.textContent = opt.id;
        left.appendChild(keyEl);

        const bodyCol = document.createElement('div');
        if (opt.svg) {
          const svgBox = document.createElement('div');
          svgBox.className = 'cat-option__svg';
          const svgEl = App.Utils.createSafeSvgElement(opt.svg);
          if (svgEl) svgBox.appendChild(svgEl);
          bodyCol.appendChild(svgBox);
        }
        if (opt.text) {
          const txt = document.createElement('div');
          txt.style.paddingTop = '3px';
          txt.textContent = opt.text;
          bodyCol.appendChild(txt);
        }
        left.appendChild(bodyCol);
        row.appendChild(left);

        const badges = document.createElement('div');
        badges.className = 'review-option__badges';
        if (isUserPick) {
          const bUser = document.createElement('span');
          bUser.className = 'badge badge--primary';
          bUser.textContent = 'Jawaban Anda';
          badges.appendChild(bUser);
        }
        if (q.category === 'TKP') {
          const bScore = document.createElement('span');
          bScore.className = 'badge ' + (opt.score === 5 ? 'badge--success' : 'badge--neutral');
          bScore.textContent = 'Bobot ' + opt.score;
          badges.appendChild(bScore);
        } else if (isCorrectKey) {
          const bKey = document.createElement('span');
          bKey.className = 'badge badge--success';
          bKey.textContent = 'Kunci Jawaban';
          badges.appendChild(bKey);
        }
        row.appendChild(badges);
        optsWrap.appendChild(row);
      });

      card.appendChild(optsWrap);

      const summaryMeta = document.createElement('div');
      summaryMeta.style.cssText = 'display:flex; gap:14px; flex-wrap:wrap; font-size:0.88rem; color:var(--color-text-secondary);';
      summaryMeta.innerHTML =
        '<span>Pilihan Anda: <strong>' + esc(item.selected || 'Tidak dijawab') + '</strong></span>' +
        '<span>' + esc(keyLabel) + '</span>' +
        '<span>ID Soal: <code>' + esc(q.id) + '</code></span>';
      card.appendChild(summaryMeta);

      const expBox = document.createElement('div');
      expBox.className = 'explanation-box';
      expBox.innerHTML =
        '<h4>Pembahasan Soal</h4>' +
        '<p>' + esc(q.explanation) + '</p>' +
        (q.reference
          ? '<div class="explanation-ref"><strong>Acuan Materi:</strong> ' + esc(q.reference) + '</div>'
          : '');
      card.appendChild(expBox);

      const navFooter = document.createElement('div');
      navFooter.style.cssText = 'display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap; padding-top:8px;';

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'btn btn--outline';
      prevBtn.textContent = '← Soal Sebelumnya';
      prevBtn.disabled = currentPos === 0;
      prevBtn.addEventListener('click', function () {
        if (currentPos > 0) {
          currentPos -= 1;
          renderBody();
        }
      });

      const posInfo = document.createElement('span');
      posInfo.style.cssText = 'align-self:center; font-size:0.88rem; color:var(--color-text-muted); font-weight:600;';
      posInfo.textContent = 'Menampilkan ' + (currentPos + 1) + ' dari ' + filteredEntries.length;

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn btn--primary';
      nextBtn.textContent = 'Soal Selanjutnya →';
      nextBtn.disabled = currentPos >= filteredEntries.length - 1;
      nextBtn.addEventListener('click', function () {
        if (currentPos < filteredEntries.length - 1) {
          currentPos += 1;
          renderBody();
        }
      });

      navFooter.appendChild(prevBtn);
      navFooter.appendChild(posInfo);
      navFooter.appendChild(nextBtn);
      card.appendChild(navFooter);

      qAreaRoot.innerHTML = '';
      qAreaRoot.appendChild(card);
    }

    applyFilter('ALL');
  }

  App.Review = {
    renderReview: renderReview
  };
})(typeof window !== 'undefined' ? window : globalThis);
