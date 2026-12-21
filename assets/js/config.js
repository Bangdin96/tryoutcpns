/**
 * TRY OUT CPNS 2026 - Regulation & Application Configuration
 * Terpisah dari mesin CAT agar ketentuan regulasi dapat diperbarui secara mandiri.
 *
 * Acuan Regulasi Tahun Anggaran 2026:
 * - PermenPANRB Nomor 18 Tahun 2026 tentang Pengadaan Pegawai ASN
 * - KepmenPANRB Nomor 674 Tahun 2026 tentang Mekanisme Seleksi Pengadaan PNS
 *   dan Nilai Ambang Batas SKD Tahun Anggaran 2026
 */
(function (root) {
  'use strict';

  const App = (root.TryOutCPNS = root.TryOutCPNS || {});

  const CONFIG = {
    app: {
      name: 'TRY OUT CPNS 2026',
      tagline: 'Persiapkan Diri, Taklukkan Seleksi CPNS.',
      version: '1.0.0',
      storageSchemaVersion: 1
    },

    storageKeys: {
      settings: 'tryoutcpns_settings',
      activeSession: 'tryoutcpns_active_session',
      history: 'tryoutcpns_history',
      version: 'tryoutcpns_version'
    },

    regulation: {
      year: 2026,
      primaryReference: 'Keputusan Menteri PANRB Nomor 674 Tahun 2026',
      secondaryReference: 'Peraturan Menteri PANRB Nomor 18 Tahun 2026',
      officialPortal: 'https://jdih.menpan.go.id/',
      officialPdfUrl: 'https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf',
      skbWeightNote: 'Sesuai PermenPANRB Nomor 18 Tahun 2026, bobot integrasi nilai akhir CPNS adalah 40% SKD dan 60% SKB, dengan maksimal peserta SKB sebanyak 3 kali jumlah kebutuhan jabatan. Jika terdapat nilai SKD sama pada batas 3 kali kebutuhan, pemeringkatan berurutan melihat nilai TKP, TIU, lalu TWK.',
      disclaimer:
        'Hasil ini merupakan hasil simulasi belajar mandiri. Memenuhi nilai ambang batas tidak menjamin kelulusan seleksi CPNS sebenarnya karena penentuan peserta yang berhak mengikuti tahap selanjutnya juga mempertimbangkan pemeringkatan dan jumlah kebutuhan jabatan.',
      affiliationDisclaimer:
        'Aplikasi ini merupakan platform simulasi belajar mandiri dan tidak terafiliasi dengan BKN maupun instansi pemerintah.',

      composition: {
        TWK: {
          code: 'TWK',
          name: 'Tes Wawasan Kebangsaan',
          count: 30,
          pointsCorrect: 5,
          pointsWrong: 0,
          pointsEmpty: 0,
          maxScore: 150,
          topics: [
            'Nasionalisme',
            'Integritas',
            'Bela Negara',
            'Pilar Negara & Empat Konsensus Kebangsaan (Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika)',
            'Bahasa Indonesia & Penerapan Nilai Kebangsaan'
          ]
        },
        TIU: {
          code: 'TIU',
          name: 'Tes Inteligensia Umum',
          count: 35,
          pointsCorrect: 5,
          pointsWrong: 0,
          pointsEmpty: 0,
          maxScore: 175,
          topics: [
            'Kemampuan Verbal (Silogisme, Penalaran Induktif, Penalaran Analitis, Analogi/Pemahaman Bacaan)',
            'Kemampuan Numerik (Berhitung, Deret Angka, Perbandingan Kuantitatif, Soal Cerita, Interpretasi Data)',
            'Kemampuan Figural (Serial, Analogi Gambar, Pengelompokan/Rotasi/Pencerminan, Penalaran Matriks)'
          ]
        },
        TKP: {
          code: 'TKP',
          name: 'Tes Karakteristik Pribadi',
          count: 45,
          minOptionScore: 1,
          maxOptionScore: 5,
          pointsEmpty: 0,
          maxScore: 225,
          topics: [
            'Pelayanan Publik',
            'Jejaring Kerja',
            'Sosial Budaya',
            'Teknologi Informasi & Komunikasi (termasuk Adaptasi Teknologi)',
            'Profesionalisme',
            'Antiradikalisme'
          ]
        }
      },

      totalQuestions: 110,
      maxTotalScore: 550,
      defaultDurationMinutes: 100,
      specialBlindDurationMinutes: 130,

      /**
       * Konfigurasi Ambang Batas (Passing Grade) sesuai KepmenPANRB Nomor 674 Tahun 2026
       */
      applicantCategories: {
        umum: {
          id: 'umum',
          label: 'Kebutuhan Umum',
          shortLabel: 'Umum',
          durationMinutes: 100,
          mode: 'per_subtest',
          thresholds: {
            TWK: 65,
            TIU: 80,
            TKP: 166,
            total: null
          },
          summary: 'TWK minimal 65, TIU minimal 80, dan TKP minimal 166 (seluruh subtes wajib terpenuhi).'
        },
        cumlaude: {
          id: 'cumlaude',
          label: 'Kebutuhan Khusus Lulusan Terbaik (Cum Laude)',
          shortLabel: 'Cum Laude',
          durationMinutes: 100,
          mode: 'cumulative_and_tiu',
          thresholds: {
            TWK: null,
            TIU: 85,
            TKP: null,
            total: 311
          },
          summary: 'Nilai kumulatif SKD minimal 311 dan nilai TIU minimal 85.'
        },
        diaspora: {
          id: 'diaspora',
          label: 'Kebutuhan Khusus Diaspora',
          shortLabel: 'Diaspora',
          durationMinutes: 100,
          mode: 'cumulative_and_tiu',
          thresholds: {
            TWK: null,
            TIU: 85,
            TKP: null,
            total: 311
          },
          summary: 'Nilai kumulatif SKD minimal 311 dan nilai TIU minimal 85.'
        },
        disabilitas: {
          id: 'disabilitas',
          label: 'Kebutuhan Khusus Penyandang Disabilitas (Umum)',
          shortLabel: 'Disabilitas',
          durationMinutes: 100,
          mode: 'cumulative_and_tiu',
          thresholds: {
            TWK: null,
            TIU: 60,
            TKP: null,
            total: 286
          },
          summary: 'Nilai kumulatif SKD minimal 286 dan nilai TIU minimal 60 (durasi 100 menit).'
        },
        disabilitas_netra: {
          id: 'disabilitas_netra',
          label: 'Kebutuhan Khusus Penyandang Disabilitas Sensorik Netra',
          shortLabel: 'Disabilitas Netra',
          durationMinutes: 130,
          mode: 'cumulative_and_tiu',
          thresholds: {
            TWK: null,
            TIU: 60,
            TKP: null,
            total: 286
          },
          summary: 'Nilai kumulatif SKD minimal 286, nilai TIU minimal 60, dan durasi khusus 130 menit.'
        },
        papua: {
          id: 'papua',
          label: 'Kebutuhan Khusus Putra/Putri Papua',
          shortLabel: 'Putra/Putri Papua',
          durationMinutes: 100,
          mode: 'cumulative_and_tiu',
          thresholds: {
            TWK: null,
            TIU: 60,
            TKP: null,
            total: 286
          },
          summary: 'Nilai kumulatif SKD minimal 286 dan nilai TIU minimal 60.'
        },
        olahragawan: {
          id: 'olahragawan',
          label: 'Kebutuhan Khusus Olahragawan Berprestasi',
          shortLabel: 'Olahragawan Berprestasi',
          durationMinutes: 100,
          mode: 'lowest_applicant_pool',
          thresholds: {
            TWK: null,
            TIU: null,
            TKP: null,
            total: null
          },
          summary:
            'Nilai ambang batas ditetapkan berdasarkan nilai terendah pelamar kebutuhan khusus olahragawan berprestasi pada seleksi nasional, sehingga simulasi menampilkan skor aktual Anda tanpa angka ambang batas statis.'
        }
      }
    },

    packages: Array.from({ length: 10 }, function (_, idx) {
      const num = idx + 1;
      const padded = String(num).padStart(2, '0');
      return {
        id: num,
        code: 'P' + padded,
        title: 'Simulasi SKD CPNS 2026 – Paket ' + padded,
        file: './assets/data/paket-' + padded + '.json',
        totalQuestions: 110,
        twkCount: 30,
        tiuCount: 35,
        tkpCount: 45,
        durationMinutes: 100
      };
    }),

    timerWarningsMinutes: [15, 5, 1]
  };

  App.CONFIG = CONFIG;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
  }
})(typeof window !== 'undefined' ? window : globalThis);
