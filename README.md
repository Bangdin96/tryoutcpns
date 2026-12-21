# TRY OUT CPNS 2026

> **Persiapkan Diri, Taklukkan Seleksi CPNS.**

Platform simulasi **Computer Assisted Test (CAT)** untuk membantu masyarakat mempersiapkan **Seleksi Kompetensi Dasar (SKD) CPNS Tahun Anggaran 2026** secara gratis melalui latihan soal, simulasi ujian lengkap, penilaian otomatis, pembahasan mendalam, riwayat hasil, dan statistik perkembangan belajar.

---

## Disclaimer Penting

> **Aplikasi ini merupakan platform simulasi belajar mandiri dan tidak terafiliasi dengan Badan Kepegawaian Negara (BKN) maupun instansi pemerintah mana pun.**
>
> Memenuhi nilai ambang batas pada simulasi ini tidak menjamin kelulusan seleksi CPNS sebenarnya, karena penentuan peserta yang berhak mengikuti tahap SKB juga mempertimbangkan pemeringkatan (maksimal 3× jumlah kebutuhan jabatan) dan ketentuan resmi panitia seleksi.
>
> Seluruh soal disusun berdasarkan kisi-kisi resmi dan pola kompetensi, bukan bocoran soal ujian rahasia.

---

## Acuan Regulasi SKD CPNS 2026

Konfigurasi ujian dipisahkan dalam [`assets/js/config.js`](./assets/js/config.js) sehingga mudah diperbarui tanpa mengubah mesin CAT. Acuan regulasi Tahun Anggaran 2026:

1. **Peraturan Menteri PANRB Nomor 18 Tahun 2026** tentang Pengadaan Pegawai Aparatur Sipil Negara (ASN).
2. **Keputusan Menteri PANRB Nomor 674 Tahun 2026** tentang Mekanisme Seleksi Pengadaan Pegawai Negeri Sipil dan Nilai Ambang Batas Seleksi Kompetensi Dasar Tahun Anggaran 2026.

Sumber rujukan dokumen resmi: [jdih.menpan.go.id](https://jdih.menpan.go.id/)

### Komposisi, Pembobotan, dan Durasi (Per Paket)

| Subtes | Jumlah Soal | Pembobotan | Skor Maksimal | Ambang Batas Umum |
| :--- | :---: | :--- | :---: | :---: |
| **TWK** (Tes Wawasan Kebangsaan) | 30 soal | Benar +5, Salah 0, Kosong 0 | 150 | **65** |
| **TIU** (Tes Inteligensia Umum) | 35 soal | Benar +5, Salah 0, Kosong 0 | 175 | **80** |
| **TKP** (Tes Karakteristik Pribadi) | 45 soal | Opsi bernilai 1–5, Kosong 0 | 225 | **166** |
| **Total** | **110 soal** | — | **550** | **Seluruh subtes wajib terpenuhi** |

- **Durasi standar:** 100 menit.
- **Durasi khusus penyandang disabilitas sensorik netra:** 130 menit.
- **Kebutuhan Khusus (KepmenPANRB 674/2026):**
  - *Cum Laude* & *Diaspora*: Nilai kumulatif minimal **311** dan TIU minimal **85**.
  - *Penyandang Disabilitas* & *Putra/Putri Papua*: Nilai kumulatif minimal **286** dan TIU minimal **60**.
  - *Olahragawan Berprestasi*: Ditetapkan berdasarkan nilai terendah pelamar kebutuhan khusus olahragawan berprestasi (simulasi menampilkan skor aktual).

---

## Fitur Utama

- **10 Paket Simulasi SKD Lengkap (1.100 Soal Unik):** Setiap paket (`Paket 01` s.d. `Paket 10`) memuat utuh **30 TWK + 35 TIU (Verbal, Numerik, Figural SVG) + 45 TKP = 110 soal** tanpa pemisahan tema.
- **Mesin CAT Profesional:** Navigasi nomor 1–110 dengan indikator warna (hijau: terjawab, kuning: ragu-ragu, abu-abu: kosong), tombol Sebelumnya/Selanjutnya, Ragu-ragu, Hapus Jawaban, lompat kategori non-pengunci, dan drawer navigasi responsif pada HP/tablet.
- **Timer Countdown Akurat:** Berbasis `Date.now()` dan timestamp batas waktu. Tahan refresh halaman maupun penutupan browser, dilengkapi peringatan 15 menit, 5 menit, dan 1 menit tersisa serta pengumpulan otomatis saat waktu habis.
- **Scoring Engine Otomatis & Halaman Hasil:** Menampilkan skor TWK, TIU, TKP, total, progress bar, evaluasi ambang batas 2026, serta fitur **Cetak Hasil** (`window.print()`).
- **Pembahasan Mendalam:** Terbuka setelah ujian selesai dengan filter *Semua, TWK, TIU, TKP, Benar, Salah, Kosong*, bobot 1–5 untuk setiap opsi TKP, dan penjelasan langkah demi langkah.
- **Riwayat & Dashboard Statistik SVG:** Menyimpan seluruh sesi selesai di `LocalStorage`, menampilkan rata-rata, nilai tertinggi/terendah, grafik perkembangan nilai, dan perbandingan TWK/TIU/TKP murni dengan SVG tanpa library eksternal.
- **100% Statis & Dukungan Offline:** HTML5, CSS3, Vanilla JS ES6+, JSON, SVG, dan Service Worker (`sw.js`) menggunakan *relative paths* (`./...`). Tanpa backend, tanpa database server, tanpa proses build.

---

## Struktur Direktori

```text
try-out-cpns/
├── index.html
├── manifest.json
├── sw.js
├── .nojekyll
├── README.md
├── LAPORAN-PENGUJIAN.md
└── assets/
    ├── css/
    │   ├── style.css
    │   ├── home.css
    │   ├── exam.css
    │   ├── result.css
    │   └── responsive.css
    ├── js/
    │   ├── app.js
    │   ├── config.js
    │   ├── router.js
    │   ├── question-loader.js
    │   ├── exam.js
    │   ├── timer.js
    │   ├── navigation.js
    │   ├── scoring.js
    │   ├── storage.js
    │   ├── result.js
    │   ├── review.js
    │   ├── history.js
    │   ├── statistics.js
    │   └── validation.js
    ├── data/
    │   ├── paket-01.json
    │   ├── ...
    │   └── paket-10.json
    ├── images/
    │   ├── favicon.svg
    │   └── hero-cat-illustration.svg
    └── icons/
        └── logo.svg
```

---

## Cara Menjalankan di Komputer Lokal

Karena browser modern membatasi pemanggilan `fetch()` ke file JSON melalui protokol `file://`, jalankan folder proyek menggunakan static HTTP server sederhana:

### Opsi 1: Python 3 (Paling Cepat)
```bash
cd try-out-cpns
python -m http.server 8000
```
Lalu buka di browser: `http://localhost:8000/`

### Opsi 2: Node.js (`serve` atau `http-server`)
```bash
npx serve .
```

### Opsi 3: XAMPP / Laragon / VS Code Live Server
Salin folder proyek ke `htdocs/try-out-cpns/` lalu buka `http://localhost/try-out-cpns/`.

---

## Panduan Deployment ke GitHub Pages

Aplikasi ini dirancang 100% statis dengan relative paths sehingga langsung berjalan di GitHub Pages (baik pada root maupun subfolder repository):

1. Buat repository GitHub baru bernama **`try-out-cpns`**.
2. Unggah (upload / push) seluruh file proyek ke repository tersebut (pastikan `index.html`, `.nojekyll`, `sw.js`, dan folder `assets/` berada di root repository).
3. Buka menu **Settings** pada repository GitHub Anda.
4. Pilih menu **Pages** di sidebar kiri.
5. Pada bagian *Build and deployment*, pilih **Deploy from a branch**.
6. Pilih branch **`main`**.
7. Pilih folder **`/ (root)`**.
8. Klik **Save**.
9. Tunggu 1–2 menit hingga proses deployment selesai.
10. Buka alamat GitHub Pages Anda, misalnya:
    ```text
    https://username.github.io/try-out-cpns/
    ```

Tidak diperlukan konfigurasi server, backend API, database, maupun proses build tambahan.

---

## Privasi & Keterbatasan Teknis

- Aplikasi tidak meminta login, password, NIK, atau data pribadi sensitif.
- Data progres ujian, pengaturan nama peserta, dan riwayat hasil tersimpan hanya di `LocalStorage` browser perangkat Anda dan tidak tersinkronisasi antarperangkat.
- Karena aplikasi bersifat statis untuk latihan mandiri, seluruh aset berjalan di sisi browser pengguna.
