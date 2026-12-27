# PRD — Early Warning Dashboard Emiten IDX

**Versi:** 1.0 · **Tanggal:** 2 Desember 2026 · **Pemilik:** Naema (data analyst)
**Dokumen terkait:** `SRS.md` (spesifikasi teknis) · `data/early_warning.json` (data siap pakai) · Brief: https://claude.ai/artifact/1DssiMmALeQ1o6syt13Ci9

---

## 1. Ringkasan

Dashboard web satu halaman (SPA) yang menunjukkan bahwa tanda bahaya keuangan emiten IDX sudah terlihat di laporan keuangan publik **1–3 tahun sebelum** gagal bayar atau fraud terungkap. Dashboard memakai dua model: **Altman Z''-Score** (risiko bangkrut) dan **Beneish M-Score** (indikasi laba dipoles), untuk 7 emiten tahun 2018–2023.

Produk ini adalah **portfolio data analyst** untuk melamar ke bidang risk advisory / audit (target: Deloitte). Yang dinilai pembaca bukan cuma grafiknya, tapi cara berpikir: pertanyaan bisnis → data → metode → temuan → keterbatasan.

## 2. Masalah dan tujuan

**Masalah:** Kasus seperti Waskita, Wijaya Karya, Sritex, dan Indofarma mengejutkan publik, padahal laporan keuangannya terbuka. Analis butuh cara cepat menyaring emiten berisiko dari data publik.

**Tujuan produk:**
1. Menjawab: *apakah emiten yang kemudian gagal bayar/fraud bisa terdeteksi lebih awal dari laporan keuangan publik?*
2. Menunjukkan berapa tahun lebih awal sinyal muncul, dan model mana yang menangkapnya.
3. Jujur soal salah alarm dan keterbatasan.

**Tujuan portfolio (ukuran keberhasilan):**
- Recruiter/interviewer paham temuan utama dalam **≤ 30 detik** dari halaman pertama.
- Bisa didemokan di interview dalam **≤ 3 menit** (alur: ringkasan → timeline → bedah SRIL → restatement INAF → keterbatasan).
- Bisa dibuka lewat link publik di desktop dan HP tanpa login.

**Bukan tujuan (non-goals):**
- Bukan alat prediksi/rekomendasi investasi. Tidak ada kata "beli/jual".
- Tidak menarik data live dari IDX. Data statis dari JSON.
- Tidak ada login, database, atau backend.

## 3. Pengguna

| Persona | Kebutuhan | Pertanyaan yang dia bawa |
| --- | --- | --- |
| **Recruiter / interviewer** (utama untuk portfolio) | Cepat menilai kemampuan analisis | "Apa temuannya? Apa metodenya masuk akal?" |
| Analis kredit bank | Menyaring debitur berisiko | "Emiten mana yang skornya memburuk?" |
| Auditor / risk advisory | Menentukan area audit berisiko | "Ada tanda laba dipoles atau piutang aneh?" |
| Investor ritel | Menghindari saham bermasalah | "Kapan sinyal pertama muncul?" |

## 4. Temuan yang harus tersampaikan (konten inti)

Dashboard harus membuat pembaca menangkap poin-poin ini (angka dari `data/early_warning.json`):

1. **WSKT & WIKA:** Z-Score masuk zona Bahaya (< 1,1) di **2020**, sekitar **3 tahun** sebelum gagal bayar 2023.
2. **SRIL lolos Z-Score, tertangkap M-Score:** Z masih Aman 2018–2020 (4,5–5,3), tapi M-Score **Waspada** di 2019 (−1,54) dan 2020 (−1,14). Laba USD 87,7 jt & 85,3 jt, arus kas operasi hanya USD 1,3 jt & −59,2 jt. Pesan: *dua model saling melengkapi.*
3. **INAF:** M-Score Waspada 2020 (DSRI 2,01: piutang tumbuh 2× lebih cepat dari penjualan). LK 2023 menyajikan kembali angka 2022: pendapatan Rp1.144 M → Rp980 M, ekuitas Rp86 M → −Rp6 M. Opini 2023: Wajar Dengan Pengecualian.
4. **Sinyal sektor:** pembanding ADHI juga Bahaya 2020–2021 (tapi tidak gagal bayar). Farmasi KLBF & TSPC konsisten Aman (Z 7–13).
5. **Salah alarm:** ADHI (Z Bahaya 2020–2021) dan KLBF (M −1,71 di 2022).

## 5. Fitur (v1)

Satu halaman scroll panjang dengan navigasi lengket (sticky) ke tiap bagian. Urutan = urutan cerita.

### F1. Hero + ringkasan temuan
- Judul, satu kalimat temuan utama, 3 angka kunci (mis. "3 tahun lebih awal", "4 dari 4 kasus tertangkap salah satu model", "2 salah alarm").
- **Kriteria terima:** temuan utama terbaca tanpa scroll di layar 1366×768.

### F2. Kartu risiko per emiten
- 7 kartu (4 kasus, 3 pembanding), tiap kartu: kode, nama, sektor, status Z & M tahun terakhir (2023), sparkline Z 2018–2023, label kejadian bila ada.
- Filter: Semua / Kasus / Pembanding; filter sektor.
- Klik kartu → membuka F4 untuk emiten itu.
- **Kriteria terima:** warna status konsisten di seluruh halaman (lihat SRS §7).

### F3. Timeline sinyal (halaman utama analisis)
- Grafik garis Z-Score 2018–2023, small multiples (satu panel per emiten) atau satu grafik dengan pilihan emiten.
- Pita zona: Bahaya < 1,1 · Abu-abu 1,1–2,6 · Aman > 2,6.
- Garis vertikal + label di tahun kejadian; kejadian di luar rentang (2024) ditandai panah di tepi kanan.
- Titik pertama masuk zona Bahaya ditonjolkan.
- Toggle Z-Score ↔ M-Score (M: garis ambang −1,78).
- **Kriteria terima:** nilai ekstrem (INAF 2023 = −20,9; SRIL 2021 = −12,8) tidak merusak skala; ditampilkan terpotong dengan label nilai asli.

### F4. Bedah satu emiten
- Pemilih emiten (dropdown + dari klik kartu).
- Tabel/heatmap komponen Z (X1–X4) dan M (DSRI, GMI, AQI, SGI, DEPI, SGAI, LVGI, TATA) per tahun; sel yang memicu alarm ditandai.
- Grafik **Laba bersih vs Arus kas operasi** per tahun (inti cerita SRIL).
- Teks penjelasan singkat per emiten (disediakan di data/konten statis).
- **Kriteria terima:** tooltip setiap komponen menjelaskan artinya dalam 1 kalimat Bahasa Indonesia.

### F5. Restatement & opini auditor
- Tabel/grafik batang: angka INAF 2022 asli vs restated (selisih & %).
- Tabel opini auditor per emiten × tahun (2019, 2020, 2022, 2023); "Wajar Dengan Pengecualian" disorot.

### F6. Metode & keterbatasan
- Rumus Z'' dan M (ditampilkan rapi), ambang batas, definisi variabel, sumber data + link IDX.
- Daftar keterbatasan: sampel kecil, hindsight bias, salah alarm, model dari data AS, data penyusutan tidak lengkap.
- Tombol unduh data (JSON, dan opsional CSV hasil konversi di browser).

### F7. Footer portfolio
- Nama, link LinkedIn/GitHub/portfolio, link ke repo, tanggal data.

## 6. Di luar scope v1 (nanti)

- Tambah emiten (mis. seluruh sektor konstruksi) untuk uji yang lebih adil.
- Data 2024–2025.
- Mode bahasa Inggris.
- Skor gabungan / model ML.

## 7. Risiko dan mitigasi

| Risiko | Mitigasi |
| --- | --- |
| Dianggap menuduh perusahaan | Bahasa netral: "sinyal", "indikasi", bukan "fraud"/"bangkrut" kecuali kejadian resmi; disclaimer di footer |
| Angka salah ketik | Semua angka dibaca dari JSON, tidak di-hardcode di komponen (kecuali teks narasi) |
| Satuan SRIL (USD) membingungkan | Label satuan per emiten di setiap tabel/tooltip nominal |
| Grafik rusak karena nilai ekstrem | Skala dipotong + label nilai asli (F3) |

## 8. Milestone

1. Setup project + data loader + layout & navigasi (F1, F7)
2. F2 kartu + F3 timeline
3. F4 bedah emiten
4. F5 + F6
5. Polish: responsif, aksesibilitas, deploy, link ke website portfolio
