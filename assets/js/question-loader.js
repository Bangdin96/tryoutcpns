/**
 * TRY OUT CPNS 2026 - Question Package Loader
 * Memuat file JSON paket secara asinkron menggunakan relative path
 * dengan in-memory cache dan penanganan error yang informatif.
 */
(function (root) {
  'use strict';

  const App = (root.TryOutCPNS = root.TryOutCPNS || {});
  const cache = new Map();

  const QuestionLoader = {
    getPackageMeta: function (packageId) {
      const id = Number(packageId);
      return (
        App.CONFIG.packages.find(function (p) {
          return p.id === id;
        }) || null
      );
    },

    loadPackage: async function (packageId) {
      const id = Number(packageId);
      if (cache.has(id)) {
        return cache.get(id);
      }

      const meta = this.getPackageMeta(id);
      if (!meta) {
        throw new Error('Paket simulasi tidak ditemukan (ID: ' + packageId + ').');
      }

      let response;
      try {
        response = await fetch(meta.file, { cache: 'default' });
      } catch (networkErr) {
        const isFileProtocol = typeof window !== 'undefined' && window.location.protocol === 'file:';
        if (isFileProtocol) {
          throw new Error(
            'Browser membatasi pembacaan file JSON melalui protokol file://. Jalankan aplikasi melalui static server lokal (misalnya: python -m http.server 8000 atau XAMPP) atau GitHub Pages.'
          );
        }
        throw new Error(
          'Gagal memuat ' + meta.title + '. Pastikan koneksi tersedia atau paket telah tersimpan di cache offline.'
        );
      }

      if (!response.ok) {
        throw new Error('File soal ' + meta.file + ' gagal dimuat (HTTP ' + response.status + ').');
      }

      let data;
      try {
        data = await response.json();
      } catch (parseErr) {
        throw new Error('Format JSON pada ' + meta.file + ' tidak dapat dibaca.');
      }

      if (App.Validation) {
        const report = App.Validation.validatePackageData(data, id);
        if (!report.valid) {
          console.warn('[Validation Warning] ' + meta.title, report.errors.slice(0, 5));
        }
      }

      // Pastikan penomoran 1..110 konsisten
      data.questions.forEach(function (q, idx) {
        if (!q.number) {
          q.number = idx + 1;
        }
      });

      cache.set(id, data);
      return data;
    },

    clearCache: function () {
      cache.clear();
    }
  };

  App.QuestionLoader = QuestionLoader;
})(typeof window !== 'undefined' ? window : globalThis);
