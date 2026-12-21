/**
 * TRY OUT CPNS 2026 - Hash SPA Router & Core Static Views
 * Mendukung deployment GitHub Pages subfolder tanpa konfigurasi rewrite server.
 * Rute: #/beranda, #/paket, #/konfirmasi/:id, #/ujian/:id,
 *       #/hasil/:sessionId, #/pembahasan/:sessionId, #/riwayat, #/panduan, #/tentang
 */
(function (root) {
  'use strict';

  const App = (root.TryOutCPNS = root.TryOutCPNS || {});

  function renderHome(container) {
    if (App.Exam && App.Exam.cleanup) App.Exam.cleanup();
    const reg = App.CONFIG.regulation;
    const esc = App.Utils.escapeHtml;

    container.innerHTML =
      '<section class="hero">' +
      '<div class="container hero__grid">' +
      '<div>' +
      '<span class="hero__eyebrow">Acuan KepmenPANRB No. 674 Tahun 2026 · Gratis &amp; Statis</span>' +
      '<h1 class="hero__title">Persiapkan Dirimu Menghadapi Seleksi CPNS 2026</h1>' +
      '<p class="hero__desc">Berlatih dengan sistem simulasi CAT, 10 paket ujian lengkap, 1.100 soal, pembahasan, dan evaluasi kemampuan.</p>' +
      '<div class="hero__actions">' +
      '<a href="#/konfirmasi/1" class="btn btn--primary btn--lg">MULAI SIMULASI</a>' +
      '<a href="#/paket" class="btn btn--secondary btn--lg">LIHAT PAKET SOAL</a>' +
      '</div>' +
      '<div class="hero__meta">' +
      '<span>✓ Tanpa akun &amp; tanpa biaya</span>' +
      '<span>✓ Penilaian otomatis real-time</span>' +
      '<span>✓ Bisa berjalan offline</span>' +
      '</div>' +
      '</div>' +
      '<div class="hero__visual">' +
      '<img src="./assets/images/hero-cat-illustration.svg" alt="Pratinjau Antarmuka Ujian CAT TRY OUT CPNS 2026" width="520" height="366">' +
      '</div>' +
      '</div>' +
      '</section>' +

      '<section class="stats-strip" aria-label="Statistik Platform">' +
      '<div class="container stats-strip__grid">' +
      '<div class="stat-tile"><div class="stat-tile__value">10</div><div class="stat-tile__label">Paket Simulasi Lengkap</div></div>' +
      '<div class="stat-tile"><div class="stat-tile__value">1.100</div><div class="stat-tile__label">Soal Berkualitas &amp; Pembahasan</div></div>' +
      '<div class="stat-tile"><div class="stat-tile__value">110</div><div class="stat-tile__label">Soal per Paket (TWK+TIU+TKP)</div></div>' +
      '<div class="stat-tile"><div class="stat-tile__value">100 Menit</div><div class="stat-tile__label">Durasi Standar Ujian CAT</div></div>' +
      '</div>' +
      '</section>' +

      '<section class="section">' +
      '<div class="container">' +
      '<div class="section-header">' +
      '<span class="section-kicker">Komposisi SKD CPNS 2026</span>' +
      '<h2 class="section-title">Tiga Kompetensi Utama dalam Setiap Paket</h2>' +
      '<p class="section-subtitle">Seluruh 10 paket merupakan simulasi SKD utuh yang memuat ketiga subtes sekaligus sesuai ketentuan resmi Tahun Anggaran 2026.</p>' +
      '</div>' +
      '<div class="grid-3">' +
      '<article class="card category-card">' +
      '<div class="category-card__top"><span class="category-card__code">TWK</span><span class="badge badge--primary">30 Soal</span></div>' +
      '<h3 class="category-card__title">Tes Wawasan Kebangsaan</h3>' +
      '<p class="category-card__desc">Mengukur penguasaan dan penerapan nilai Nasionalisme, Integritas, Bela Negara, Empat Konsensus Kebangsaan (Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika), serta Bahasa Indonesia.</p>' +
      '<div class="category-card__specs"><div><span>Benar</span><strong>+5</strong></div><div><span>Maksimal</span><strong>150</strong></div><div><span>PG Umum</span><strong>65</strong></div></div>' +
      '</article>' +
      '<article class="card category-card">' +
      '<div class="category-card__top"><span class="category-card__code">TIU</span><span class="badge badge--primary">35 Soal</span></div>' +
      '<h3 class="category-card__title">Tes Inteligensia Umum</h3>' +
      '<p class="category-card__desc">Mengukur kemampuan Verbal (silogisme, penalaran induktif, analitis), Numerik (berhitung, deret, perbandingan kuantitatif, soal cerita), dan Figural berbasis SVG (serial, analogi, matriks).</p>' +
      '<div class="category-card__specs"><div><span>Benar</span><strong>+5</strong></div><div><span>Maksimal</span><strong>175</strong></div><div><span>PG Umum</span><strong>80</strong></div></div>' +
      '</article>' +
      '<article class="card category-card">' +
      '<div class="category-card__top"><span class="category-card__code">TKP</span><span class="badge badge--primary">45 Soal</span></div>' +
      '<h3 class="category-card__title">Tes Karakteristik Pribadi</h3>' +
      '<p class="category-card__desc">Studi kasus perilaku ASN pada Pelayanan Publik, Jejaring Kerja, Sosial Budaya, Teknologi Informasi &amp; Komunikasi, Profesionalisme, dan Antiradikalisme.</p>' +
      '<div class="category-card__specs"><div><span>Bobot Opsi</span><strong>1 – 5</strong></div><div><span>Maksimal</span><strong>225</strong></div><div><span>PG Umum</span><strong>166</strong></div></div>' +
      '</article>' +
      '</div>' +
      '</div>' +
      '</section>' +

      '<section class="section" style="background:var(--color-surface); border-top:1px solid var(--color-border); border-bottom:1px solid var(--color-border);">' +
      '<div class="container">' +
      '<div class="section-header">' +
      '<span class="section-kicker">Alur Penggunaan</span>' +
      '<h2 class="section-title">Cara Kerja Simulasi CAT</h2>' +
      '<p class="section-subtitle">Pengalaman pengerjaan terstruktur dari pemilihan paket hingga evaluasi dan pembahasan soal.</p>' +
      '</div>' +
      '<div class="steps-grid">' +
      '<div class="card step-card"><div class="step-card__num">1</div><h3>Pilih Paket Lengkap</h3><p>Pilih salah satu dari 10 paket SKD lengkap (110 soal) dan tentukan kategori kebutuhan Anda.</p></div>' +
      '<div class="card step-card"><div class="step-card__num">2</div><h3>Kerjakan dengan CAT</h3><p>Gunakan navigasi 1–110, penanda ragu-ragu, simpan otomatis, dan timer countdown akurat 100 menit.</p></div>' +
      '<div class="card step-card"><div class="step-card__num">3</div><h3>Evaluasi Otomatis</h3><p>Skor TWK, TIU, TKP, total (maks. 550), dan status ambang batas 2026 langsung ditampilkan.</p></div>' +
      '<div class="card step-card"><div class="step-card__num">4</div><h3>Pelajari Pembahasan</h3><p>Tinjau pembahasan mendalam setiap soal, filter jawaban salah/kosong, dan pantau grafik perkembangan.</p></div>' +
      '</div>' +
      '</div>' +
      '</section>' +

      '<section class="section">' +
      '<div class="container">' +
      '<div class="section-header">' +
      '<span class="section-kicker">Ringkasan Regulasi Resmi 2026</span>' +
      '<h2 class="section-title">Ketentuan Ambang Batas SKD CPNS 2026</h2>' +
      '<p class="section-subtitle">Mengacu pada ' + esc(reg.primaryReference) + ' dan ' + esc(reg.secondaryReference) + '.</p>' +
      '</div>' +
      '<div class="table-wrap" style="margin-bottom:20px;">' +
      '<table class="data-table">' +
      '<thead><tr><th>Kategori Kebutuhan</th><th>Ketentuan Nilai Ambang Batas</th><th>Durasi Ujian</th></tr></thead>' +
      '<tbody>' +
      '<tr><td><strong>Kebutuhan Umum</strong></td><td>TWK minimal <strong>65</strong>, TIU minimal <strong>80</strong>, TKP minimal <strong>166</strong></td><td>100 Menit</td></tr>' +
      '<tr><td><strong>Cum Laude &amp; Diaspora</strong></td><td>Nilai kumulatif SKD minimal <strong>311</strong> dan TIU minimal <strong>85</strong></td><td>100 Menit</td></tr>' +
      '<tr><td><strong>Penyandang Disabilitas &amp; Putra/Putri Papua</strong></td><td>Nilai kumulatif SKD minimal <strong>286</strong> dan TIU minimal <strong>60</strong></td><td>100 Menit (130 Menit khusus Disabilitas Sensorik Netra)</td></tr>' +
      '<tr><td><strong>Olahragawan Berprestasi</strong></td><td>Ditetapkan berdasarkan nilai terendah pelamar kebutuhan khusus olahragawan berprestasi</td><td>100 Menit</td></tr>' +
      '</tbody>' +
      '</table>' +
      '</div>' +
      '<div class="alert alert--warning" style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">' +
      '<div><strong>Disclaimer:</strong> ' + esc(reg.affiliationDisclaimer) + ' ' + esc(reg.disclaimer) + '</div>' +
      '<button type="button" class="btn btn--sm btn--outline" data-open-disclaimer="true">Baca Info &amp; Disclaimer Lengkap</button>' +
      '</div>' +
      '</div>' +
      '</section>';
  }

  function renderPackages(container) {
    if (App.Exam && App.Exam.cleanup) App.Exam.cleanup();
    const esc = App.Utils.escapeHtml;
    const activeSession = App.Storage.getActiveSession();
    const history = App.Storage.getHistory();

    let completedPackagesCount = 0;
    const cardsHtml = App.CONFIG.packages
      .map(function (pkg) {
        const isInProgress =
          activeSession &&
          activeSession.status === 'in_progress' &&
          activeSession.packageId === pkg.id &&
          Date.now() < activeSession.endTimestamp;

        const pkgHistory = history.filter(function (h) {
          return h.packageId === pkg.id;
        });
        const latest = pkgHistory.length > 0 ? pkgHistory[0] : null;
        if (latest) completedPackagesCount += 1;

        let statusBadge = '<span class="badge badge--neutral">Belum Dikerjakan</span>';
        if (isInProgress) {
          statusBadge = '<span class="badge badge--warning">Sedang Dikerjakan</span>';
        } else if (latest) {
          statusBadge = '<span class="badge badge--success">Selesai (' + pkgHistory.length + '×)</span>';
        }

        let lastScoreHtml = '';
        if (latest) {
          const s = latest.score;
          const pgLabel =
            s.passing.passed === true
              ? '<span class="badge badge--success">Memenuhi PG</span>'
              : s.passing.passed === false
              ? '<span class="badge badge--danger">Belum Memenuhi PG</span>'
              : '<span class="badge badge--neutral">Skor Aktual</span>';
          lastScoreHtml =
            '<div class="package-card__last-score">' +
            '<span>Nilai Terakhir: <strong>' + s.total + '/550</strong> (TWK ' + s.twk + ' · TIU ' + s.tiu + ' · TKP ' + s.tkp + ')</span>' +
            pgLabel +
            '</div>';
        } else if (isInProgress) {
          const answeredCount = Object.keys(activeSession.answers || {}).length;
          const rem = App.Timer.formatDuration(activeSession.endTimestamp - Date.now());
          lastScoreHtml =
            '<div class="package-card__last-score">' +
            '<span>Progres: <strong>' + answeredCount + '/110</strong> soal terjawab</span>' +
            '<span class="badge badge--warning">Sisa ' + rem + '</span>' +
            '</div>';
        }

        const primaryCta = isInProgress
          ? '<a href="#/ujian/' + pkg.id + '" class="btn btn--primary">LANJUTKAN SIMULASI</a>'
          : '<a href="#/konfirmasi/' + pkg.id + '" class="btn btn--primary">MULAI SIMULASI</a>';

        const secondaryCta = latest
          ? '<a href="#/hasil/' + encodeURIComponent(latest.sessionId) + '" class="btn btn--outline btn--sm">Hasil Terakhir</a>'
          : '';

        return (
          '<article class="card package-card">' +
          '<div class="package-card__head">' +
          '<div>' +
          '<div class="package-card__number">Paket ' + String(pkg.id).padStart(2, '0') + ' dari 10</div>' +
          '<h2 class="package-card__title">' + esc(pkg.title) + '</h2>' +
          '</div>' +
          statusBadge +
          '</div>' +
          '<div class="package-card__chips">' +
          '<span class="spec-chip">110 Soal Lengkap</span>' +
          '<span class="spec-chip">TWK: 30</span>' +
          '<span class="spec-chip">TIU: 35</span>' +
          '<span class="spec-chip">TKP: 45</span>' +
          '<span class="spec-chip">Durasi: 100 Menit</span>' +
          '</div>' +
          lastScoreHtml +
          '<div class="package-card__footer">' +
          primaryCta +
          secondaryCta +
          '</div>' +
          '</article>'
        );
      })
      .join('');

    container.innerHTML =
      '<div class="page-banner"><div class="container">' +
      '<h1>Daftar 10 Paket Simulasi SKD CPNS 2026</h1>' +
      '<p>Seluruh paket adalah simulasi SKD utuh (30 TWK, 35 TIU, 45 TKP) dengan soal substantif yang berbeda antar paket. Bebas dikerjakan dalam urutan mana pun dan dapat diulang.</p>' +
      '</div></div>' +
      '<div class="container section--tight">' +
      '<div class="packages-summary-bar">' +
      '<div><strong>Total Bank Soal:</strong> 10 Paket · 1.100 Soal Unik (300 TWK, 350 TIU, 450 TKP)</div>' +
      '<div><span class="badge badge--primary">Paket Pernah Diselesaikan: ' + completedPackagesCount + ' / 10</span></div>' +
      '</div>' +
      '<div class="packages-grid">' + cardsHtml + '</div>' +
      '</div>';
  }

  function renderGuide(container) {
    if (App.Exam && App.Exam.cleanup) App.Exam.cleanup();

    const guideSteps = [
      { n: 1, title: 'Cara Memilih Paket', body: 'Buka menu Paket Soal. Seluruh 10 paket berisi simulasi SKD lengkap (110 soal). Anda bebas memulai dari paket mana pun dan dapat mengulang paket yang sama dengan riwayat sesi tersimpan terpisah.' },
      { n: 2, title: 'Cara Memulai Ujian', body: 'Klik MULAI SIMULASI pada paket pilihan. Isi nama peserta (opsional), pilih kategori kebutuhan (Umum atau Khusus sesuai KepmenPANRB 674/2026), baca tata tertib, centang persetujuan, lalu klik MULAI UJIAN.' },
      { n: 3, title: 'Cara Menjawab Soal', body: 'Klik salah satu pilihan A–E pada area soal. Jawaban langsung tersimpan otomatis ke LocalStorage. Anda dapat mengganti pilihan atau klik Hapus Jawaban selama waktu masih berjalan.' },
      { n: 4, title: 'Cara Berpindah Nomor', body: 'Gunakan tombol Sebelumnya / Selanjutnya, tab lompat kategori (TWK, TIU, TKP), atau klik langsung angka 1–110 pada panel navigasi di kanan layar (atau tombol Nomor Soal pada HP/tablet).' },
      { n: 5, title: 'Cara Menggunakan Tanda Ragu-ragu', body: 'Klik tombol Ragu-ragu jika ingin meninjau ulang soal tersebut nanti. Nomor soal akan berubah menjadi kuning di panel navigasi tanpa menghapus jawaban yang sudah Anda pilih.' },
      { n: 6, title: 'Cara Mengakhiri Ujian', body: 'Klik tombol SELESAI UJIAN di bagian bawah panel navigasi dan konfirmasi pada dialog. Jika timer mencapai 00:00:00, sistem otomatis menghentikan ujian, mengunci sesi, dan menghitung skor.' },
      { n: 7, title: 'Cara Membaca Nilai', body: 'Halaman Hasil menampilkan skor TWK (maks. 150), TIU (maks. 175), TKP (maks. 225), dan Total (maks. 550) lengkap dengan progress bar dan rincian jumlah soal benar, salah, serta kosong.' },
      { n: 8, title: 'Cara Melihat Pembahasan', body: 'Setelah ujian selesai, klik LIHAT PEMBAHASAN. Gunakan filter Semua, TWK, TIU, TKP, Benar, Salah, atau Kosong untuk mempelajari kunci jawaban, bobot 1–5 TKP, dan penjelasan langkah demi langkah.' },
      { n: 9, title: 'Cara Membaca Passing Grade', body: 'Untuk Kebutuhan Umum, status Memenuhi Ambang Batas hanya tercapai jika ketiga subtes sekaligus terpenuhi: TWK ≥ 65, TIU ≥ 80, dan TKP ≥ 166. Kategori khusus mengikuti ketentuan kumulatif & TIU sesuai KepmenPANRB 674/2026.' },
      { n: 10, title: 'Cara Menyimpan Riwayat', body: 'Setiap ujian yang selesai otomatis masuk ke menu Riwayat beserta grafik perkembangan nilai. Data disimpan secara lokal di browser perangkat Anda; hindari menghapus cache/site data browser jika ingin menyimpannya.' }
    ];

    const stepsHtml = guideSteps
      .map(function (s) {
        return (
          '<article class="card guide-item">' +
          '<div class="guide-item__num">' + s.n + '</div>' +
          '<div><h3>' + s.title + '</h3><p>' + s.body + '</p></div>' +
          '</article>'
        );
      })
      .join('');

    container.innerHTML =
      '<div class="page-banner"><div class="container">' +
      '<h1>Panduan Penggunaan &amp; Strategi CAT SKD 2026</h1>' +
      '<p>Pelajari mekanisme mesin CAT, perbedaan pembobotan TWK, TIU, TKP, serta strategi manajemen waktu 100 menit untuk 110 soal.</p>' +
      '</div></div>' +
      '<div class="container section--tight">' +
      '<div class="guide-grid" style="margin-bottom:28px;">' + stepsHtml + '</div>' +

      '<div class="grid-2">' +
      '<div class="card">' +
      '<h2 style="margin-top:0; font-size:1.2rem; color:var(--color-dark);">Perbedaan Sistem Penilaian TWK, TIU, dan TKP</h2>' +
      '<div class="table-wrap">' +
      '<table class="data-table">' +
      '<thead><tr><th>Subtes</th><th>Soal</th><th>Benar / Opsi</th><th>Salah</th><th>Kosong</th><th>Maks</th></tr></thead>' +
      '<tbody>' +
      '<tr><td><strong>TWK</strong></td><td>30</td><td>+5</td><td>0</td><td>0</td><td>150</td></tr>' +
      '<tr><td><strong>TIU</strong></td><td>35</td><td>+5</td><td>0</td><td>0</td><td>175</td></tr>' +
      '<tr><td><strong>TKP</strong></td><td>45</td><td>Skala 1–5</td><td>-</td><td>0</td><td>225</td></tr>' +
      '</tbody>' +
      '</table>' +
      '</div>' +
      '<p style="margin:12px 0 0; font-size:0.88rem; color:var(--color-text-secondary);">Karena tidak ada pengurangan nilai (minus) untuk jawaban salah, pastikan tidak ada nomor soal yang dibiarkan kosong saat waktu hampir habis.</p>' +
      '</div>' +

      '<div class="card">' +
      '<h2 style="margin-top:0; font-size:1.2rem; color:var(--color-dark);">Strategi Mengatur Waktu (100 Menit / 110 Soal)</h2>' +
      '<ul class="rules-list">' +
      '<li><strong>Rata-rata waktu per soal:</strong> Sekitar 54 detik per butir soal. Jangan terpaku lebih dari 90 detik pada satu soal hitungan atau analitis yang rumit.</li>' +
      '<li><strong>Rekomendasi alokasi waktu:</strong> TWK ±22 menit (30 soal), TIU ±38 menit (35 soal, butuh ketelitian hitung &amp; figural), TKP ±32 menit (45 soal, baca cepat inti kasus), dan ±8 menit terakhir untuk meninjau soal bertanda kuning (ragu-ragu).</li>' +
      '<li><strong>Prioritaskan TKP tidak kosong:</strong> Setiap soal TKP yang dijawab pasti memberi 1–5 poin. Pilih tindakan yang paling solutif, berorientasi pelayanan publik, kolaboratif, adaptif teknologi, profesional, dan menjunjung NKRI.</li>' +
      '<li><strong>Manfaatkan fitur Ragu-ragu:</strong> Jawab dulu opsi terbaik sementara, tandai Ragu-ragu, lalu lanjutkan agar tidak kehilangan poin jika waktu habis.</li>' +
      '</ul>' +
      '</div>' +
      '</div>' +
      '</div>';
  }

  function renderAbout(container) {
    if (App.Exam && App.Exam.cleanup) App.Exam.cleanup();
    const reg = App.CONFIG.regulation;
    const esc = App.Utils.escapeHtml;

    container.innerHTML =
      '<div class="page-banner"><div class="container">' +
      '<h1>Tentang TRY OUT CPNS 2026 &amp; Dasar Regulasi</h1>' +
      '<p>Informasi platform, acuan regulasi Tahun Anggaran 2026, prinsip penyusunan soal, privasi lokal, serta batasan teknis sistem statis.</p>' +
      '</div></div>' +
      '<div class="container section--tight">' +
      '<div class="grid-2" style="margin-bottom:20px;">' +
      '<div class="card">' +
      '<h2 style="margin-top:0; font-size:1.2rem; color:var(--color-dark);">Identitas &amp; Tujuan Platform</h2>' +
      '<p><strong>TRY OUT CPNS 2026</strong> adalah platform simulasi Computer Assisted Test (CAT) berbasis web statis untuk membantu masyarakat mempersiapkan Seleksi Kompetensi Dasar (SKD) CPNS secara gratis, mandiri, dan terukur.</p>' +
      '<p>Prinsip penyusunan bank soal kami adalah: <em>"Latihan berdasarkan kisi-kisi dan pola kompetensi, bukan menebak soal rahasia."</em> Aplikasi tidak mengklaim menyediakan bocoran soal ujian resmi.</p>' +
      '<div class="alert alert--warning" style="margin-top:14px;">' + esc(reg.affiliationDisclaimer) + '</div>' +
      '</div>' +

      '<div class="card">' +
      '<h2 style="margin-top:0; font-size:1.2rem; color:var(--color-dark);">Dasar Regulasi SKD CPNS 2026</h2>' +
      '<ul class="rules-list">' +
      '<li><strong>' + esc(reg.secondaryReference) + '</strong> tentang Pengadaan Pegawai Aparatur Sipil Negara (ASN).</li>' +
      '<li><strong>' + esc(reg.primaryReference) + '</strong> tentang Mekanisme Seleksi Pengadaan PNS dan Nilai Ambang Batas SKD Tahun Anggaran 2026.</li>' +
      '<li>' + esc(reg.skbWeightNote) + '</li>' +
      '<li>Sumber rujukan dokumen resmi: <a href="' + esc(reg.officialPortal) + '" target="_blank" rel="noopener noreferrer">jdih.menpan.go.id</a></li>' +
      '</ul>' +
      '</div>' +
      '</div>' +

      '<div class="card">' +
      '<h2 style="margin-top:0; font-size:1.2rem; color:var(--color-dark);">Keamanan, Privasi, dan Keterbatasan Sistem Statis</h2>' +
      '<ul class="rules-list">' +
      '<li>Aplikasi berjalan 100% di sisi klien (HTML5, CSS3, Vanilla JavaScript, JSON, LocalStorage, Service Worker) tanpa backend server maupun database eksternal.</li>' +
      '<li>Aplikasi tidak meminta password, NIK, maupun data pribadi sensitif. Nama peserta bersifat opsional dan hanya disimpan di browser Anda.</li>' +
      '<li>Karena bersifat statis untuk belajar mandiri, aplikasi tidak mengklaim memiliki proteksi keamanan setara sistem ujian resmi CAT BKN terhadap inspeksi sisi browser oleh pengguna teknis.</li>' +
      '<li>Pengaturan &amp; riwayat tersimpan di browser perangkat masing-masing dan tidak tersinkronisasi antarperangkat.</li>' +
      '</ul>' +
      '<div style="margin-top:18px; display:flex; gap:10px; flex-wrap:wrap;">' +
      '<button type="button" class="btn btn--outline btn--sm" data-open-disclaimer="true">Baca Disclaimer Aplikasi &amp; Soal</button>' +
      '<button type="button" id="btn-reset-all-local-data" class="btn btn--danger-outline btn--sm">Reset Seluruh Data Lokal Browser</button>' +
      '</div>' +
      '</div>' +
      '</div>';

    const resetBtn = document.getElementById('btn-reset-all-local-data');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        App.UI.showModal({
          title: 'Reset Seluruh Data Lokal',
          bodyHtml: '<p style="margin:0;">Tindakan ini akan menghapus sesi berjalan, pengaturan nama peserta, dan seluruh riwayat ujian dari browser Anda. Lanjutkan?</p>',
          buttons: [
            { label: 'Batal', className: 'btn btn--outline', onClick: function () {} },
            {
              label: 'Ya, Reset Semua',
              className: 'btn btn--danger',
              onClick: function () {
                App.Storage.resetAllData();
                if (App.UI && App.UI.refreshActiveSessionBanner) App.UI.refreshActiveSessionBanner();
                App.UI.showToast('Seluruh data lokal telah direset.', 'success');
              }
            }
          ]
        });
      });
    }
  }

  function updateNavHighlight(routeKey) {
    document.querySelectorAll('.nav-link').forEach(function (link) {
      link.classList.toggle('active', link.dataset.route === routeKey);
    });
    const navEl = document.getElementById('main-nav');
    const toggleBtn = document.getElementById('mobile-nav-toggle');
    if (navEl) navEl.classList.remove('is-open');
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
  }

  function parseHash() {
    const raw = (window.location.hash || '#/beranda').replace(/^#\/?/, '');
    const parts = raw.split('/').filter(Boolean);
    return {
      route: (parts[0] || 'beranda').toLowerCase(),
      param: parts[1] ? decodeURIComponent(parts[1]) : null
    };
  }

  function handleRoute() {
    const main = document.getElementById('main-content');
    if (!main) return;

    const parsed = parseHash();
    const route = parsed.route;
    const param = parsed.param;

    if (App.UI && App.UI.refreshActiveSessionBanner) {
      App.UI.refreshActiveSessionBanner(route);
    }

    switch (route) {
      case 'beranda':
        updateNavHighlight('beranda');
        renderHome(main);
        break;
      case 'paket':
        updateNavHighlight('paket');
        renderPackages(main);
        break;
      case 'konfirmasi':
        updateNavHighlight('paket');
        App.Exam.renderConfirmation(main, Number(param) || 1);
        break;
      case 'ujian':
        updateNavHighlight('paket');
        App.Exam.renderExam(main, Number(param) || 1);
        break;
      case 'hasil':
        updateNavHighlight('riwayat');
        App.Result.renderResult(main, param);
        break;
      case 'pembahasan':
        updateNavHighlight('riwayat');
        App.Review.renderReview(main, param);
        break;
      case 'riwayat':
        updateNavHighlight('riwayat');
        App.History.renderHistory(main);
        break;
      case 'panduan':
        updateNavHighlight('panduan');
        renderGuide(main);
        break;
      case 'tentang':
        updateNavHighlight('tentang');
        renderAbout(main);
        break;
      default:
        updateNavHighlight('beranda');
        renderHome(main);
        break;
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  const Router = {
    init: function () {
      window.addEventListener('hashchange', handleRoute);
      if (!window.location.hash) {
        window.location.hash = '#/beranda';
      } else {
        handleRoute();
      }
    },
    navigate: function (hashUrl) {
      if (window.location.hash === hashUrl) {
        handleRoute();
      } else {
        window.location.hash = hashUrl;
      }
    }
  };

  App.Router = Router;
})(typeof window !== 'undefined' ? window : globalThis);
