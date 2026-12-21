/**
 * TRY OUT CPNS 2026 - Question Bank Quality & Integrity Validator
 * Memvalidasi struktur paket, jumlah soal (30 TWK, 35 TIU, 45 TKP = 110),
 * keunikan ID, kelengkapan opsi, kunci/bobot 1-5, pembahasan, dan kemiripan teks.
 */
(function (root) {
  'use strict';

  const App = (root.TryOutCPNS = root.TryOutCPNS || {});

  const EXPECTED_COUNTS = {
    TWK: 30,
    TIU: 35,
    TKP: 45,
    TOTAL: 110
  };
  const VALID_OPTION_IDS = ['A', 'B', 'C', 'D', 'E'];

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokenize(str) {
    const clean = normalizeText(str);
    if (!clean) return new Set();
    const parts = clean.split(' ').filter(function (w) {
      return w.length > 2;
    });
    return new Set(parts);
  }

  function jaccardSimilarity(setA, setB) {
    if (setA.size === 0 || setB.size === 0) return 0;
    let inter = 0;
    setA.forEach(function (item) {
      if (setB.has(item)) inter += 1;
    });
    const union = setA.size + setB.size - inter;
    return union === 0 ? 0 : inter / union;
  }

  function validateQuestion(q, index, expectedPackageId) {
    const errors = [];
    const label = (q && q.id) ? q.id : 'Soal #' + (index + 1);

    if (!q || typeof q !== 'object') {
      return [label + ': format objek soal tidak valid.'];
    }

    if (typeof q.id !== 'string' || !/^P(0[1-9]|10)-(TWK|TIU|TKP)-\d{3}$/.test(q.id)) {
      errors.push(label + ': format ID harus P01-TWK-001 dst.');
    }

    if (expectedPackageId && q.packageId !== expectedPackageId) {
      errors.push(label + ': packageId tidak sesuai paket (' + q.packageId + ').');
    }

    if (!['TWK', 'TIU', 'TKP'].includes(q.category)) {
      errors.push(label + ': kategori tidak valid (' + q.category + ').');
    }

    if (typeof q.subcategory !== 'string' || !q.subcategory.trim()) {
      errors.push(label + ': subkategori kosong.');
    }

    if (typeof q.question !== 'string' || q.question.trim().length < 10) {
      errors.push(label + ': teks pertanyaan kosong atau terlalu singkat.');
    }

    if (!Array.isArray(q.options) || q.options.length !== 5) {
      errors.push(label + ': wajib memiliki tepat 5 pilihan jawaban (A-E).');
    } else {
      const seenOptIds = new Set();
      const tkpScores = [];

      q.options.forEach(function (opt, oIdx) {
        if (!opt || typeof opt !== 'object') {
          errors.push(label + ': opsi ke-' + (oIdx + 1) + ' tidak valid.');
          return;
        }
        if (!VALID_OPTION_IDS.includes(opt.id) || seenOptIds.has(opt.id)) {
          errors.push(label + ': ID opsi tidak valid/duplikat (' + opt.id + ').');
        }
        seenOptIds.add(opt.id);

        const hasText = typeof opt.text === 'string' && opt.text.trim().length > 0;
        const hasSvg = typeof opt.svg === 'string' && opt.svg.trim().startsWith('<svg');
        if (!hasText && !hasSvg) {
          errors.push(label + ': opsi ' + opt.id + ' kosong.');
        }

        if (q.category === 'TKP') {
          if (typeof opt.score !== 'number' || !Number.isInteger(opt.score) || opt.score < 1 || opt.score > 5) {
            errors.push(label + ': bobot TKP opsi ' + opt.id + ' harus bilangan bulat 1-5.');
          } else {
            tkpScores.push(opt.score);
          }
        }
      });

      if (q.category === 'TKP') {
        const sorted = tkpScores.slice().sort(function (a, b) { return a - b; });
        if (sorted.join(',') !== '1,2,3,4,5') {
          errors.push(label + ': bobot TKP harus mengandung skala lengkap 1, 2, 3, 4, dan 5.');
        }
      }
    }

    if (q.category === 'TWK' || q.category === 'TIU') {
      if (!VALID_OPTION_IDS.includes(q.correctAnswer)) {
        errors.push(label + ': kunci jawaban tidak valid (' + q.correctAnswer + ').');
      }
    }

    if (typeof q.explanation !== 'string' || q.explanation.trim().length < 20) {
      errors.push(label + ': pembahasan kosong atau terlalu singkat.');
    }

    if (q.visual) {
      if (q.visual.type !== 'svg' || typeof q.visual.svg !== 'string' || !q.visual.svg.includes('<svg')) {
        errors.push(label + ': properti visual harus berupa SVG yang valid.');
      }
    }

    return errors;
  }

  function validatePackageData(pkgData, expectedPackageId) {
    const errors = [];
    const counts = { TWK: 0, TIU: 0, TKP: 0, total: 0 };
    const seenIds = new Set();
    let duplicateIds = 0;
    let missingExplanation = 0;
    let missingKey = 0;
    let validQuestions = 0;

    if (!pkgData || typeof pkgData !== 'object' || !Array.isArray(pkgData.questions)) {
      return {
        valid: false,
        counts: counts,
        duplicateIds: 0,
        missingExplanation: 0,
        missingKey: 0,
        validQuestions: 0,
        errors: ['Format file JSON paket tidak valid atau tidak memiliki array questions.']
      };
    }

    pkgData.questions.forEach(function (q, idx) {
      counts.total += 1;
      if (q && counts[q.category] !== undefined) {
        counts[q.category] += 1;
      }

      if (q && q.id) {
        if (seenIds.has(q.id)) {
          duplicateIds += 1;
          errors.push('ID duplikat dalam paket: ' + q.id);
        }
        seenIds.add(q.id);
      }

      if (!q || typeof q.explanation !== 'string' || q.explanation.trim().length < 20) {
        missingExplanation += 1;
      }
      if (q && (q.category === 'TWK' || q.category === 'TIU') && !VALID_OPTION_IDS.includes(q.correctAnswer)) {
        missingKey += 1;
      }

      const qErrors = validateQuestion(q, idx, expectedPackageId || pkgData.packageId);
      if (qErrors.length === 0) {
        validQuestions += 1;
      } else {
        errors.push.apply(errors, qErrors);
      }
    });

    if (counts.total !== EXPECTED_COUNTS.TOTAL) {
      errors.push('Total soal paket harus ' + EXPECTED_COUNTS.TOTAL + ', ditemukan ' + counts.total + '.');
    }
    if (counts.TWK !== EXPECTED_COUNTS.TWK) {
      errors.push('Jumlah TWK harus ' + EXPECTED_COUNTS.TWK + ', ditemukan ' + counts.TWK + '.');
    }
    if (counts.TIU !== EXPECTED_COUNTS.TIU) {
      errors.push('Jumlah TIU harus ' + EXPECTED_COUNTS.TIU + ', ditemukan ' + counts.TIU + '.');
    }
    if (counts.TKP !== EXPECTED_COUNTS.TKP) {
      errors.push('Jumlah TKP harus ' + EXPECTED_COUNTS.TKP + ', ditemukan ' + counts.TKP + '.');
    }

    return {
      valid: errors.length === 0,
      counts: counts,
      duplicateIds: duplicateIds,
      missingExplanation: missingExplanation,
      missingKey: missingKey,
      validQuestions: validQuestions,
      errors: errors
    };
  }

  function checkCrossPackageDuplicates(allPackages, similarityThreshold) {
    const threshold = typeof similarityThreshold === 'number' ? similarityThreshold : 0.82;
    const globalIds = new Set();
    const exactTexts = new Map();
    const duplicateIds = [];
    const exactDuplicates = [];
    const highSimilarityPairs = [];
    const tokenizedItems = [];

    allPackages.forEach(function (pkg) {
      if (!pkg || !Array.isArray(pkg.questions)) return;
      pkg.questions.forEach(function (q) {
        if (globalIds.has(q.id)) {
          duplicateIds.push(q.id);
        }
        globalIds.add(q.id);

        // Sertakan teks pertanyaan + ringkasan visual jika soal figural (baik pada visual utama maupun opsi SVG)
        const hasOptionSvg = Array.isArray(q.options) && q.options.some(function (o) { return Boolean(o && o.svg); });
        const isFigural = Boolean(q.visual || hasOptionSvg);
        const keySource = isFigural
          ? q.question +
            ' ' +
            ((q.visual && q.visual.caption) || '') +
            ' ' +
            ((q.visual && q.visual.svg) || '') +
            ' ' +
            (hasOptionSvg ? q.options.map(function (o) { return o.svg || ''; }).join(' ') : '')
          : q.question;
        const norm = normalizeText(keySource);

        if (exactTexts.has(norm)) {
          exactDuplicates.push({ a: exactTexts.get(norm), b: q.id });
        } else {
          exactTexts.set(norm, q.id);
        }

        if (!isFigural) {
          tokenizedItems.push({
            id: q.id,
            category: q.category,
            tokens: tokenize(q.question)
          });
        }
      });
    });

    for (let i = 0; i < tokenizedItems.length; i += 1) {
      for (let j = i + 1; j < tokenizedItems.length; j += 1) {
        if (tokenizedItems[i].category !== tokenizedItems[j].category) continue;
        const sim = jaccardSimilarity(tokenizedItems[i].tokens, tokenizedItems[j].tokens);
        if (sim >= threshold) {
          highSimilarityPairs.push({
            a: tokenizedItems[i].id,
            b: tokenizedItems[j].id,
            similarity: Number(sim.toFixed(3))
          });
        }
      }
    }

    return {
      duplicateIds: duplicateIds,
      exactDuplicates: exactDuplicates,
      highSimilarityPairs: highSimilarityPairs
    };
  }

  const Validation = {
    validateQuestion: validateQuestion,
    validatePackageData: validatePackageData,
    checkCrossPackageDuplicates: checkCrossPackageDuplicates,
    normalizeText: normalizeText
  };

  App.Validation = Validation;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Validation;
  }
})(typeof window !== 'undefined' ? window : globalThis);
