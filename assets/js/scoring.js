/**
 * TRY OUT CPNS 2026 - Automated Scoring & Passing Grade Engine
 * Menghitung skor TWK, TIU, TKP, dan Total tanpa pembulatan yang mengubah skor,
 * serta mengevaluasi status ambang batas sesuai KepmenPANRB Nomor 674 Tahun 2026.
 */
(function (root) {
  'use strict';

  const App = (root.TryOutCPNS = root.TryOutCPNS || {});

  function getConfig() {
    if (App.CONFIG) return App.CONFIG;
    if (typeof require === 'function') {
      return require('./config.js');
    }
    throw new Error('Konfigurasi regulasi tidak ditemukan.');
  }

  /**
   * Menghitung skor lengkap dari daftar soal dan map jawaban peserta.
   * @param {Array} questions - Daftar 110 soal paket
   * @param {Object} answers - Map { [questionId]: 'A'|'B'|'C'|'D'|'E' }
   * @param {string} applicantCategoryId - Kategori kebutuhan (default: 'umum')
   */
  function calculateScore(questions, answers, applicantCategoryId) {
    const config = getConfig();
    const reg = config.regulation;
    const comp = reg.composition;
    const catKey = applicantCategoryId && reg.applicantCategories[applicantCategoryId]
      ? applicantCategoryId
      : 'umum';
    const categoryCfg = reg.applicantCategories[catKey];
    const answerMap = answers || {};

    const breakdown = {
      TWK: { score: 0, maxScore: comp.TWK.maxScore, total: 0, answered: 0, empty: 0, correct: 0, wrong: 0 },
      TIU: { score: 0, maxScore: comp.TIU.maxScore, total: 0, answered: 0, empty: 0, correct: 0, wrong: 0 },
      TKP: {
        score: 0,
        maxScore: comp.TKP.maxScore,
        total: 0,
        answered: 0,
        empty: 0,
        scoreDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      }
    };

    let totalAnswered = 0;
    let totalEmpty = 0;

    (questions || []).forEach(function (q) {
      const cat = q.category;
      if (!breakdown[cat]) return;

      breakdown[cat].total += 1;
      const selected = answerMap[q.id];

      if (!selected) {
        breakdown[cat].empty += 1;
        totalEmpty += 1;
        return;
      }

      breakdown[cat].answered += 1;
      totalAnswered += 1;

      if (cat === 'TWK' || cat === 'TIU') {
        if (selected === q.correctAnswer) {
          breakdown[cat].correct += 1;
          breakdown[cat].score += comp[cat].pointsCorrect;
        } else {
          breakdown[cat].wrong += 1;
          breakdown[cat].score += comp[cat].pointsWrong;
        }
      } else if (cat === 'TKP') {
        const chosenOpt = (q.options || []).find(function (opt) {
          return opt.id === selected;
        });
        const pts = chosenOpt && Number.isInteger(chosenOpt.score) ? chosenOpt.score : 0;
        if (pts >= 1 && pts <= 5) {
          breakdown[cat].score += pts;
          breakdown[cat].scoreDistribution[pts] += 1;
        }
      }
    });

    // Validasi batas maksimal skor sesuai ketentuan resmi
    if (breakdown.TWK.score > comp.TWK.maxScore || breakdown.TWK.score < 0) {
      throw new Error('Anomali perhitungan skor TWK: ' + breakdown.TWK.score);
    }
    if (breakdown.TIU.score > comp.TIU.maxScore || breakdown.TIU.score < 0) {
      throw new Error('Anomali perhitungan skor TIU: ' + breakdown.TIU.score);
    }
    if (breakdown.TKP.score > comp.TKP.maxScore || breakdown.TKP.score < 0) {
      throw new Error('Anomali perhitungan skor TKP: ' + breakdown.TKP.score);
    }

    const totalScore = breakdown.TWK.score + breakdown.TIU.score + breakdown.TKP.score;
    if (totalScore > reg.maxTotalScore || totalScore < 0) {
      throw new Error('Anomali perhitungan skor total: ' + totalScore);
    }

    const passing = evaluatePassingGrade(
      {
        TWK: breakdown.TWK.score,
        TIU: breakdown.TIU.score,
        TKP: breakdown.TKP.score,
        total: totalScore
      },
      categoryCfg
    );

    return {
      twk: breakdown.TWK.score,
      tiu: breakdown.TIU.score,
      tkp: breakdown.TKP.score,
      total: totalScore,
      maxTotal: reg.maxTotalScore,
      totalQuestions: (questions || []).length,
      answeredCount: totalAnswered,
      emptyCount: totalEmpty,
      breakdown: breakdown,
      applicantCategory: {
        id: categoryCfg.id,
        label: categoryCfg.label,
        shortLabel: categoryCfg.shortLabel,
        summary: categoryCfg.summary
      },
      passing: passing
    };
  }

  function evaluatePassingGrade(scores, categoryCfg) {
    const t = categoryCfg.thresholds;

    if (categoryCfg.mode === 'per_subtest') {
      const twkPass = scores.TWK >= t.TWK;
      const tiuPass = scores.TIU >= t.TIU;
      const tkpPass = scores.TKP >= t.TKP;
      const passedAll = twkPass && tiuPass && tkpPass;

      return {
        evaluated: true,
        passed: passedAll,
        statusLabel: passedAll ? 'Memenuhi Ambang Batas' : 'Belum Memenuhi Ambang Batas',
        subtests: {
          TWK: { required: t.TWK, passed: twkPass, statusText: twkPass ? 'Memenuhi' : 'Belum Memenuhi' },
          TIU: { required: t.TIU, passed: tiuPass, statusText: tiuPass ? 'Memenuhi' : 'Belum Memenuhi' },
          TKP: { required: t.TKP, passed: tkpPass, statusText: tkpPass ? 'Memenuhi' : 'Belum Memenuhi' },
          total: { required: null, passed: passedAll, statusText: passedAll ? 'Memenuhi' : 'Belum Memenuhi' }
        }
      };
    }

    if (categoryCfg.mode === 'cumulative_and_tiu') {
      const tiuPass = scores.TIU >= t.TIU;
      const totalPass = scores.total >= t.total;
      const passedAll = tiuPass && totalPass;

      return {
        evaluated: true,
        passed: passedAll,
        statusLabel: passedAll ? 'Memenuhi Ambang Batas' : 'Belum Memenuhi Ambang Batas',
        subtests: {
          TWK: { required: null, passed: true, statusText: 'Bagian Kumulatif' },
          TIU: { required: t.TIU, passed: tiuPass, statusText: tiuPass ? 'Memenuhi' : 'Belum Memenuhi' },
          TKP: { required: null, passed: true, statusText: 'Bagian Kumulatif' },
          total: { required: t.total, passed: totalPass, statusText: totalPass ? 'Memenuhi' : 'Belum Memenuhi' }
        }
      };
    }

    // Mode khusus Olahragawan Berprestasi (ambang batas bergantung nilai terendah pelamar nasional)
    return {
      evaluated: false,
      passed: null,
      statusLabel: 'Simulasi Skor Aktual (Ambang Batas Relatif Jalur Khusus)',
      subtests: {
        TWK: { required: null, passed: null, statusText: 'Mengikuti Nilai Terendah Jalur' },
        TIU: { required: null, passed: null, statusText: 'Mengikuti Nilai Terendah Jalur' },
        TKP: { required: null, passed: null, statusText: 'Mengikuti Nilai Terendah Jalur' },
        total: { required: null, passed: null, statusText: 'Mengikuti Nilai Terendah Jalur' }
      }
    };
  }

  function getQuestionPoints(question, selectedOptionId) {
    if (!selectedOptionId) return 0;
    if (question.category === 'TWK' || question.category === 'TIU') {
      return selectedOptionId === question.correctAnswer ? 5 : 0;
    }
    if (question.category === 'TKP') {
      const found = (question.options || []).find(function (opt) {
        return opt.id === selectedOptionId;
      });
      return found && Number.isInteger(found.score) ? found.score : 0;
    }
    return 0;
  }

  const Scoring = {
    calculateScore: calculateScore,
    evaluatePassingGrade: evaluatePassingGrade,
    getQuestionPoints: getQuestionPoints
  };

  App.Scoring = Scoring;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Scoring;
  }
})(typeof window !== 'undefined' ? window : globalThis);
