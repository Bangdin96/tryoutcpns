# Laporan Pengujian — TRY OUT CPNS 2026

Laporan ini merangkum hasil validasi bank soal, pengujian unit & integrasi mesin CAT/scoring, pemeriksaan relative path GitHub Pages, serta verifikasi antarmuka browser pada aplikasi **TRY OUT CPNS 2026**.

---

## 1. Validasi Bank Soal (10 Paket · 1.100 Soal)

Validasi dijalankan menggunakan `assemble_and_validate.py` dan modul aplikasi `assets/js/validation.js`:

| Metrik Validasi | Hasil |
| :--- | :--- |
| Jumlah Paket | **10 paket** (`paket-01.json` s.d. `paket-10.json`) |
| Total Soal | **1.100 soal** |
| Total TWK | **300 soal** (30 soal per paket) |
| Total TIU | **350 soal** (35 soal per paket, termasuk **90 soal Figural SVG**) |
| Total TKP | **450 soal** (45 soal per paket, bobot unik lengkap 1–5 per soal) |
| Soal Lolos Validasi | **1.100 / 1.100 (100%)** |
| ID Duplikat | **0** |
| Teks Soal Duplikat Persis | **0** |
| Kemiripan Tinggi Lintas Paket (Jaccard >= 0,72 pada non-figural) | **0** |
| Soal Tanpa Pembahasan / Kunci / Bobot | **0** |

### Rincian Per Paket

| Paket | Total | TWK | TIU | TKP | Sebaran Kunci TWK/TIU (A/B/C/D/E) | Sebaran Skor-5 TKP (A/B/C/D/E) | Tingkat Kesulitan (Easy / Medium / Hard) |
| :--- | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **Paket 01** | 110 | 30 | 35 | 45 | 13 / 13 / 14 / 13 / 12 | 9 / 9 / 9 / 9 / 9 | 9 / 64 / 37 |
| **Paket 02** | 110 | 30 | 35 | 45 | 14 / 14 / 13 / 13 / 11 | 9 / 9 / 9 / 9 / 9 | 13 / 55 / 42 |
| **Paket 03** | 110 | 30 | 35 | 45 | 14 / 11 / 12 / 11 / 17 | 9 / 9 / 9 / 9 / 9 | 10 / 51 / 49 |
| **Paket 04** | 110 | 30 | 35 | 45 | 13 / 16 / 11 / 12 / 13 | 9 / 9 / 9 / 9 / 9 | 8 / 56 / 46 |
| **Paket 05** | 110 | 30 | 35 | 45 | 11 / 11 / 17 / 15 / 11 | 9 / 9 / 9 / 9 / 9 | 11 / 53 / 46 |
| **Paket 06** | 110 | 30 | 35 | 45 | 16 / 14 / 11 / 12 / 12 | 9 / 9 / 9 / 9 / 9 | 13 / 53 / 44 |
| **Paket 07** | 110 | 30 | 35 | 45 | 12 / 13 / 16 / 13 / 11 | 9 / 9 / 9 / 9 / 9 | 9 / 63 / 38 |
| **Paket 08** | 110 | 30 | 35 | 45 | 13 / 14 / 11 / 13 / 14 | 9 / 9 / 9 / 9 / 9 | 14 / 60 / 36 |
| **Paket 09** | 110 | 30 | 35 | 45 | 12 / 14 / 15 / 11 / 13 | 9 / 9 / 9 / 9 / 9 | 11 / 57 / 42 |
| **Paket 10** | 110 | 30 | 35 | 45 | 11 / 12 / 13 / 15 / 14 | 9 / 9 / 9 / 9 / 9 | 14 / 56 / 40 |

---

## 2. Pengujian Unit & Integrasi Mesin CAT (`Node.js`)

Seluruh 14 modul JavaScript di `assets/js/` lolos pemeriksaan sintaks (`vm.Script`) tanpa error. Pengujian unit & integrasi menghasilkan status **PASS** pada seluruh skenario:

1. **Scoring Maksimal:** Semua jawaban benar/optimal menghasilkan **TWK 150, TIU 175, TKP 225, Total 550** (`Memenuhi Ambang Batas`).
2. **Scoring Salah/Terendah:** Semua TWK/TIU salah dan seluruh TKP bernilai 1 menghasilkan **TWK 0, TIU 0, TKP 45, Total 45** (`Belum Memenuhi Ambang Batas`).
3. **Scoring Kosong:** Semua soal tidak dijawab menghasilkan **Total 0** (`110 kosong`).
4. **Batas Ambang Batas Umum (KepmenPANRB 674/2026):** `TWK 65, TIU 80, TKP 166` lulus; pengurangan 1 poin menjadi `TKP 165` berstatus gagal.
5. **Kombinasi Penuh Bobot TKP 1–5:** 9 soal per bobot menghasilkan `9 × (1+2+3+4+5) = 135` sesuai distribusi.
6. **Kategori Kebutuhan Khusus 2026:** Verifikasi *Cum Laude* & *Diaspora* (kumulatif >= 311, TIU >= 85), *Penyandang Disabilitas* & *Putra/Putri Papua* (kumulatif >= 286, TIU >= 60, termasuk durasi 130 menit untuk disabilitas sensorik netra), serta *Olahragawan Berprestasi*.
7. **Storage, Disclaimer State & Statistik:** Validasi inisialisasi `disclaimerAccepted`, pemulihan data JSON rusak di `LocalStorage`, pencegahan duplikasi skor untuk `sessionId` yang sama, pemformatan timer `01:40:00`, dan pembuatan grafik SVG statistik.

---

## 3. Pengujian Browser & Subfolder GitHub Pages

Aplikasi dijalankan melalui static HTTP server pada alamat subfolder `http://127.0.0.1:8765/TryOut/` dengan Chrome DevTools (viewport desktop `1280×800`):

- **Pemuatan Aset & Console:** Seluruh 23 permintaan awal (HTML, 5 CSS, 14 JS, manifest, 3 SVG) berstatus **HTTP 200** dengan **0 error console**. Audit skrip Python mengonfirmasi **0 pelanggaran path absolut** (`/assets/...`, `/sw.js`, `/index.html`).
- **Alur Beranda → Paket → Konfirmasi → Mesin CAT:** 10 kartu paket tampil lengkap; halaman konfirmasi memuat seluruh 7 opsi kategori kebutuhan 2026 dan aktivasi tombol `MULAI UJIAN` setelah persetujuan tata tertib.
- **Fitur CAT & Persistensi Reload:** Timer berjalan mundur dari `01:40:00`, pemilihan jawaban, tombol `Selanjutnya`, `Ragu-ragu`, `Hapus Jawaban`, lompat kategori `TWK/TIU/TKP`, serta soal Figural SVG (nomor 57 / `P01-TIU-027`) tampil jernih. Setelah **reload browser**, timer melanjutkan akurat (`01:38:42`), soal aktif (#66), 5 jawaban, dan 1 tanda ragu-ragu tetap utuh.
- **Hasil, Pembahasan & Riwayat:** Halaman Hasil menampilkan kartu skor & status ambang batas, halaman Pembahasan menampilkan filter kategori dan status jawaban, serta halaman Riwayat menampilkan tabel riwayat dan dua grafik SVG perkembangan nilai.
- **Pop-up Disclaimer & Responsivitas:** Setelah penambahan pop-up *Disclaimer Aplikasi & Informasi Kesalahan Soal/Jawaban* dengan tombol **Mengerti** (`app.js`, `storage.js`, `style.css`, `index.html`, `router.js`), seluruh modul JS telah diverifikasi ulang lolos parse sintaks dan tes integrasi. *(Catatan: Uji interaktif ulang pop-up disclaimer dan viewport mobile `390×844` di browser langsung belum sempat dijalankan setelah kuota subagen browser habis; aturan CSS `@media (max-width: 768px)` dan `@media (max-width: 1024px)` untuk drawer mobile dan pencegahan horizontal scroll telah terpasang pada `assets/css/responsive.css`.)*
