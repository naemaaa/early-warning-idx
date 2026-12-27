# SRS — Early Warning Dashboard Emiten IDX

**Versi:** 1.0 · **Tanggal:** 2 Desember 2026
**Baca dulu:** `PRD.md` (apa & kenapa). Dokumen ini = bagaimana membangunnya.

> **Catatan untuk AI agent (Antigravity):** Ikuti stack dan design token di §3 dan §7 persis — tujuannya senada dengan dashboard TIRTA milik pemilik. Semua angka WAJIB dibaca dari `data/early_warning.json`; jangan mengetik ulang atau menghitung ulang skor di komponen. Seluruh teks UI dalam Bahasa Indonesia. Kerjakan per milestone di PRD §8 dan berhenti untuk review di akhir tiap milestone.

---

## 1. Lingkup

Single Page Application statis (tanpa backend) yang membaca satu file JSON dan menampilkan 6 bagian (F1–F7 di PRD). Di-deploy sebagai situs statis (Vercel / Netlify / GitHub Pages).

## 2. Definisi

| Istilah | Arti |
| --- | --- |
| Z-Score | Altman Z''-Score versi emerging market |
| M-Score | Beneish M-Score 8 variabel |
| Kasus | Emiten yang mengalami gagal bayar / fraud (SRIL, WSKT, WIKA, INAF) |
| Pembanding | Emiten sehat satu sektor (ADHI, KLBF, TSPC) |
| Restatement | Angka tahun lalu yang disajikan kembali di LK tahun berikutnya |

## 3. Stack (samakan dengan TIRTA)

| Bagian | Pilihan | Versi |
| --- | --- | --- |
| Framework | React | 18.3.1 |
| Build | Vite + `@vitejs/plugin-react` | 6.0.7 / 4.3.4 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`, token via `@theme`) | 4.1.11 |
| Grafik | Recharts | 2.15.0 |
| Ikon | lucide-react | 0.468.0 |
| Bahasa | JavaScript (JSX) | — |

Tidak ada router; navigasi = anchor link ke `section id`. Tidak ada state manager eksternal (cukup `useState`/`useMemo`/context).

## 4. Struktur folder

```
early-warning-dashboard/
├─ PRD.md · SRS.md
├─ data/early_warning.json        ← sumber tunggal data (sudah disediakan)
├─ public/early_warning.json      ← salinan untuk di-fetch saat runtime
├─ index.html
├─ vite.config.js
└─ src/
   ├─ main.jsx · App.jsx · index.css
   ├─ data/useData.js             ← fetch + index data (byKode, byTahun)
   ├─ lib/format.js               ← format angka id-ID, satuan, status → warna
   ├─ content/narasi.js           ← teks penjelasan per emiten & tooltip komponen
   ├─ components/ (StatusBadge, Sparkline, ZoneLineChart, ComponentHeatmap, Card, Section, Tooltip)
   └─ sections/ (Hero, RiskCards, Timeline, DeepDive, Restatement, Method, Footer)
```

## 5. Kontrak data — `data/early_warning.json`

```jsonc
{
  "meta": {
    "sumber": "string", "diperbarui": "2026-12-02",
    "satuan": "miliar Rp, kecuali SRIL dalam juta USD",
    "catatan": ["string"],
    "ambang": { "z_aman": 2.6, "z_bahaya": 1.1, "m_waspada": -1.78 }
  },
  "emiten":   [{ "kode": "SRIL", "nama": "...", "sektor": "Tekstil|Konstruksi|Farmasi", "peran": "kasus|pembanding", "mata_uang": "USD|IDR" }],
  "kejadian": [{ "kode": "WSKT", "tahun": 2023, "label": "Gagal bayar obligasi" }],   // satu emiten bisa >1 kejadian; tahun bisa > 2023
  "keuangan": [{ "kode": "WSKT", "tahun": 2018, "pendapatan": 0, "beban_pokok": 0, "beban_usaha": 0,
                 "penyusutan": null, "ebit": 0, "laba_bersih": 0, "arus_kas_operasi": 0, "piutang": 0,
                 "aset_lancar": 0, "aset_tetap": 0, "total_aset": 0, "liabilitas_jk_pendek": 0,
                 "total_liabilitas": 0, "saldo_laba": 0, "total_ekuitas": 0 }],
  "skor":     [{ "kode": "WSKT", "tahun": 2019, "x1": 0, "x2": 0, "x3": 0, "x4": 0, "z_score": 0, "status_z": "Aman|Abu-abu|Bahaya",
                 "dsri": 0, "gmi": 0, "aqi": 0, "sgi": 0, "depi": 0, "sgai": 0, "lvgi": 0, "tata": 0,
                 "m_score": 0, "status_m": "Normal|Waspada|null", "depi_diasumsikan": true }],
  "restatement_inaf_2022": [{ "pos": "pendapatan", "asli_lk2022": 1144.11, "restated_lk2023": 980.37 }],
  "opini_auditor": [{ "kode": "INAF", "tahun": 2023, "opini": "Wajar Dengan Pengecualian", "auditor": "string" }]
}
```

Aturan data:
- 7 emiten × 6 tahun (2018–2023) = 42 baris `keuangan` dan 42 baris `skor`.
- Komponen M dan `m_score` bernilai `null` untuk tahun 2018 (butuh tahun sebelumnya). Tampilkan "—".
- `penyusutan` `null` untuk 2018–2020. Jika `depi_diasumsikan = true`, tampilkan ikon info: "DEPI diasumsikan 1 (data penyusutan tidak tersedia)".
- Nominal SRIL dalam **juta USD**, lainnya **miliar Rp**. Ambil dari `emiten[].mata_uang`.
- `opini` bisa `null` (tidak diisi di XLSX) → tampilkan "Tidak tersedia".
- "Wajar Tanpa Pengecualian" dan "Wajar Tanpa Modifikasian" = opini yang sama (istilah lama/baru); tampilkan sebagai "Wajar Tanpa Pengecualian".

## 6. Kebutuhan fungsional

### Umum
- **FR-01** Data dimuat sekali dari `/early_warning.json`; tampilkan skeleton saat memuat dan pesan error yang ramah bila gagal.
- **FR-02** Navigasi sticky berisi: Ringkasan · Emiten · Timeline · Bedah Emiten · Restatement · Metode. Bagian aktif disorot saat scroll.
- **FR-03** Pemilihan emiten adalah state global: klik kartu (F2) atau titik grafik (F3) mengisi pemilih di F4 lalu scroll ke F4.

### F1 Hero
- **FR-10** Tampilkan judul, satu kalimat temuan, dan 3 KPI. KPI dihitung dari data:
  - "tahun lebih awal" = selisih tahun kejadian pertama dengan tahun pertama `status_z = "Bahaya"` untuk WSKT & WIKA (hasil: 3).
  - "kasus tertangkap" = jumlah emiten kasus yang punya `status_z = "Bahaya"` atau `status_m = "Waspada"` sebelum tahun kejadian pertamanya (hasil: 4 dari 4).
  - "salah alarm" = emiten pembanding yang pernah `Bahaya` atau `Waspada` (hasil: 2 — ADHI, KLBF).

### F2 Kartu risiko
- **FR-20** Satu kartu per emiten, urutan: kasus dulu, lalu pembanding.
- **FR-21** Isi kartu: kode (besar), nama, chip sektor, badge `status_z` & `status_m` tahun 2023, sparkline Z 2018–2023 dengan garis ambang 1,1, label kejadian.
- **FR-22** Filter segmented: Semua / Kasus / Pembanding, plus filter sektor.

### F3 Timeline
- **FR-30** Grafik garis Z-Score per emiten (default: 4 kasus; bisa tambah pembanding via chip toggle).
- **FR-31** Area zona: `ReferenceArea` y < 1,1 warna `--color-up-soft`; 1,1–2,6 `--color-warn-soft`; garis putus di 1,1 dan 2,6.
- **FR-32** Domain sumbu Y dibatasi **[-4, 14]**. Nilai di bawah −4 digambar di −4 dengan titik berbentuk berbeda dan label nilai asli (format id-ID, 1 desimal).
- **FR-33** `ReferenceLine` vertikal di tahun kejadian (dari `kejadian`); tahun > 2023 → penanda di tepi kanan dengan teks "→ 2024".
- **FR-34** Titik pertama `status_z = "Bahaya"` diberi warna brand dan ukuran lebih besar.
- **FR-35** Toggle Z ↔ M. Mode M: garis ambang −1,78, zona Waspada (> −1,78) diarsir `--color-up-soft`, domain Y [-8, 0].
- **FR-36** Tooltip: emiten, tahun, nilai skor (2 desimal), status.

### F4 Bedah emiten
- **FR-40** Dropdown emiten + tahun-tahun sebagai kolom.
- **FR-41** Heatmap komponen: baris X1–X4, Z; DSRI, GMI, AQI, SGI, DEPI, SGAI, LVGI, TATA, M. Sel M-komponen disorot bila melewati ambang "mencurigakan" berikut (rata-rata kelompok manipulator, Beneish 1999): DSRI > 1,465 · GMI > 1,193 · AQI > 1,254 · SGI > 1,607 · DEPI > 1,077 · SGAI > 1,041 · LVGI > 1,111 · TATA > 0,031.
- **FR-42** Grafik batang berdampingan: `laba_bersih` vs `arus_kas_operasi` per tahun, satuan sesuai mata uang emiten.
- **FR-43** Paragraf narasi per emiten dari `content/narasi.js` (lihat §9).
- **FR-44** Setiap nama komponen punya tooltip 1 kalimat (lihat §9).

### F5 Restatement & opini
- **FR-50** Tabel `restatement_inaf_2022`: Pos · Asli (LK 2022) · Restated (LK 2023) · Selisih · Selisih %. Selisih dihitung di front-end. Baris dengan |selisih %| ≥ 10% ditebalkan.
- **FR-51** Grid opini auditor: baris emiten, kolom 2019/2020/2022/2023. "Wajar Dengan Pengecualian" = badge merah lembut.

### F6 Metode & keterbatasan
- **FR-60** Rumus Z'' dan M ditampilkan sebagai teks terformat (boleh HTML biasa, tanpa library TeX).
- **FR-61** Tabel ambang batas, definisi variabel (lihat §8), catatan dari `meta.catatan`.
- **FR-62** Daftar keterbatasan (teks statis dari PRD §4–5).
- **FR-63** Tombol "Unduh data (JSON)" dan "Unduh skor (CSV)" — CSV dibuat di browser dari `skor`.

### F7 Footer
- **FR-70** Nama pemilik, link LinkedIn / GitHub / portfolio (placeholder `#` yang mudah diganti di satu file konfigurasi), tanggal `meta.diperbarui`, disclaimer: "Bukan rekomendasi investasi. Skor adalah indikator awal, bukan bukti fraud atau kebangkrutan."

## 7. Desain (samakan dengan TIRTA)

Salin token ini ke `src/index.css`:

```css
@import "tailwindcss";
@theme {
  --color-navy: #1b2b48;  --color-navy-2: #253a5e;
  --color-brand: #2f62b3; --color-brand-soft: #eef3fb;
  --color-teal: #2a8c74;  --color-teal-soft: #eaf5f1;
  --color-page: #f5f7fa;  --color-line: #e7ebf1;
  --color-ink: #1d2939;   --color-muted: #5f6b7e; --color-faint: #98a2b3;
  --color-up: #c0533f;    --color-up-soft: #fbf0ed;
  --color-down: #2a8c74;  --color-down-soft: #eaf5f1;
  --color-warn: #b5761a;  --color-warn-soft: #fcf4e5;
  --font-sans: -apple-system, "SF Pro Text", "Inter", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-mono: "JetBrains Mono", "SF Mono", Menlo, monospace;
}
html { font-size: 15px; }
body { background: var(--color-page); color: var(--color-ink); font-family: var(--font-sans); -webkit-font-smoothing: antialiased; line-height: 1.5; }
.num { font-variant-numeric: tabular-nums; }
```

Pemetaan status → warna (dipakai di SEMUA komponen):

| Status | Teks | Latar |
| --- | --- | --- |
| Aman / Normal | `--color-down` | `--color-down-soft` |
| Abu-abu | `--color-warn` | `--color-warn-soft` |
| Bahaya / Waspada / Dengan Pengecualian | `--color-up` | `--color-up-soft` |
| Tidak ada data | `--color-faint` | transparan |

Gaya umum: kartu putih, border `--color-line`, radius 12–16px, bayangan sangat tipis; header navy (`--color-navy`); grafik garis abu-abu netral, aksen `--color-brand` hanya untuk hal yang sedang ditekankan. Palet lembut, tidak "teriak".

## 8. Definisi variabel (untuk F6 & tooltip)

- Piutang = piutang usaha pihak ketiga + berelasi (ADHI: + piutang retensi + piutang belum ditagih)
- EBIT = laba sebelum pajak + beban keuangan
- Penyusutan = penambahan akumulasi penyusutan aset tetap (CALK)
- Saldo laba = yang telah + belum ditentukan penggunaannya
- Z'' = 6,56·X1 + 3,26·X2 + 6,72·X3 + 1,05·X4; X1 = modal kerja/TA, X2 = saldo laba/TA, X3 = EBIT/TA, X4 = ekuitas/total liabilitas
- M = −4,84 + 0,92·DSRI + 0,528·GMI + 0,404·AQI + 0,892·SGI + 0,115·DEPI − 0,172·SGAI + 4,679·TATA − 0,327·LVGI

## 9. Konten statis (`content/narasi.js`)

Tooltip komponen (1 kalimat):
- X1: Seberapa besar modal kerja dibanding total aset — negatif berarti utang jangka pendek melebihi aset lancar.
- X2: Akumulasi laba yang ditahan; negatif berarti rugi menumpuk.
- X3: Kemampuan aset menghasilkan laba operasi.
- X4: Bantalan ekuitas terhadap utang.
- DSRI: Piutang tumbuh lebih cepat dari penjualan?
- GMI: Margin kotor memburuk?
- AQI: Aset "tidak jelas" (selain aset lancar & aset tetap) membengkak?
- SGI: Pertumbuhan penjualan (tekanan untuk mempertahankan pertumbuhan).
- DEPI: Penyusutan diperlambat?
- SGAI: Beban penjualan & administrasi naik relatif terhadap penjualan?
- LVGI: Utang naik relatif terhadap aset?
- TATA: Laba yang tidak didukung arus kas (akrual).

Narasi emiten (boleh disunting pemilik):
- **WSKT:** Z-Score turun ke zona Bahaya di 2020 (−1,09), tiga tahun sebelum gagal bayar obligasi 2023, dan tidak pernah kembali ke zona Aman.
- **WIKA:** Bergerak dari Aman (3,05 di 2018) ke Bahaya (1,07 di 2020) dan terus memburuk hingga −1,40 di 2023, tahun penundaan pembayaran sukuk.
- **SRIL:** Z-Score tampak sehat sampai 2020, tetapi M-Score sudah Waspada di 2019–2020: laba USD 85–88 juta tidak diikuti arus kas operasi (USD 1,3 juta lalu −59,2 juta). Z-Score anjlok ke −12,8 di 2021.
- **INAF:** M-Score Waspada di 2020 karena piutang tumbuh dua kali lebih cepat dari penjualan. Angka 2022 kemudian disajikan kembali dan ekuitas menjadi negatif; opini auditor 2023 Wajar Dengan Pengecualian.
- **ADHI:** Sempat masuk zona Bahaya 2020–2021 bersama emiten konstruksi lain, tetapi pulih ke Abu-abu dan tidak gagal bayar — contoh salah alarm.
- **KLBF:** Z-Score sangat sehat (10,9–12,8). M-Score 2022 sedikit di atas ambang (−1,71) — contoh salah alarm M-Score.
- **TSPC:** Konsisten di zona Aman (Z 7,4–8,4) dan M-Score Normal sepanjang periode.

## 10. Kebutuhan non-fungsional

- **NFR-01 Performa:** bundle JS gzip ≤ 250 KB; Lighthouse Performance ≥ 90 di desktop.
- **NFR-02 Responsif:** rapi di lebar 375px (HP), 768px, 1366px, 1920px. Di HP, small multiples tersusun 1 kolom dan tabel heatmap bisa di-scroll horizontal.
- **NFR-03 Aksesibilitas:** kontras teks ≥ 4.5:1; status tidak hanya dibedakan warna (selalu ada teks label); semua kontrol bisa dipakai dengan keyboard; grafik punya `aria-label` berisi kalimat temuannya.
- **NFR-04 Format angka:** `Intl.NumberFormat('id-ID')` — desimal koma, ribuan titik. Skor 2 desimal, nominal 1 desimal + satuan ("Rp1.144,1 M", "USD 87,7 jt").
- **NFR-05 Bahasa:** seluruh UI Bahasa Indonesia.
- **NFR-06 Tanpa backend:** build menghasilkan folder `dist/` statis yang bisa di-hosting di mana saja.
- **NFR-07 Integritas data:** tidak ada angka skor/keuangan yang di-hardcode di komponen; satu-satunya sumber = JSON.

## 11. Pengujian & kriteria selesai

- [ ] `npm run build` sukses tanpa warning error.
- [ ] Cek angka acak di UI cocok dengan JSON: WSKT 2020 Z = −1,09 · SRIL 2019 M = −1,54 · INAF 2022 pendapatan asli 1.144,1 vs restated 980,4.
- [ ] KPI hero menampilkan 3 tahun · 4 dari 4 · 2 salah alarm.
- [ ] Nilai ekstrem (INAF 2023 −20,9) tampil sebagai label, grafik tidak gepeng.
- [ ] Satuan SRIL tampil "USD … jt" di semua tempat nominal.
- [ ] Lolos cek tampilan di 375px dan 1366px.
- [ ] Klik kartu → F4 berganti ke emiten itu.
- [ ] Deploy dan link publik bisa dibuka tanpa login.
