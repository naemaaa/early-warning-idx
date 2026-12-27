export const PORTFOLIO_CONFIG = {
  ownerName: 'Naema',
  ownerRole: 'Data Analyst Portfolio — Risk Advisory & Audit',
  links: {
    linkedin: '#',
    github: '#',
    portfolio: '#',
    repo: '#',
  },
  idxSourceUrl: 'https://www.idx.co.id/id/perusahaan-tercatat/laporan-keuangan-dan-tahunan',
  disclaimer:
    'Bukan rekomendasi investasi. Skor adalah indikator awal, bukan bukti fraud atau kebangkrutan.',
};

export const COMPONENT_TOOLTIPS = {
  x1: 'Seberapa besar modal kerja dibanding total aset — negatif berarti utang jangka pendek melebihi aset lancar.',
  x2: 'Akumulasi laba yang ditahan; negatif berarti rugi menumpuk.',
  x3: 'Kemampuan aset menghasilkan laba operasi.',
  x4: 'Bantalan ekuitas terhadap utang.',
  z_score:
    'Skor gabungan Altman Z\'\'-Score versi emerging market untuk menilai risiko kesulitan keuangan.',
  dsri: 'Piutang tumbuh lebih cepat dari penjualan?',
  gmi: 'Margin kotor memburuk?',
  aqi: 'Aset "tidak jelas" (selain aset lancar & aset tetap) membengkak?',
  sgi: 'Pertumbuhan penjualan (tekanan untuk mempertahankan pertumbuhan).',
  depi: 'Penyusutan diperlambat?',
  sgai: 'Beban penjualan & administrasi naik relatif terhadap penjualan?',
  lvgi: 'Utang naik relatif terhadap aset?',
  tata: 'Laba yang tidak didukung arus kas (akrual).',
  m_score:
    'Skor gabungan Beneish M-Score 8 variabel untuk mendeteksi indikasi manipulasi laba.',
};

export const EMITEN_NARASI = {
  WSKT: 'Z-Score turun ke zona Bahaya di 2020 (−1,09), tiga tahun sebelum gagal bayar obligasi 2023, dan tidak pernah kembali ke zona Aman.',
  WIKA: 'Bergerak dari Aman (3,05 di 2018) ke Bahaya (1,07 di 2020) dan terus memburuk hingga −1,40 di 2023, tahun penundaan pembayaran sukuk.',
  SRIL: 'Z-Score tampak sehat sampai 2020, tetapi M-Score sudah Waspada di 2019–2020: laba USD 85–88 juta tidak diikuti arus kas operasi (USD 1,3 juta lalu −59,2 juta). Z-Score anjlok ke −12,8 di 2021.',
  INAF: 'M-Score Waspada di 2020 karena piutang tumbuh dua kali lebih cepat dari penjualan. Angka 2022 kemudian disajikan kembali dan ekuitas menjadi negatif; opini auditor 2023 Wajar Dengan Pengecualian.',
  ADHI: 'Sempat masuk zona Bahaya 2020–2021 bersama emiten konstruksi lain, tetapi pulih ke Abu-abu dan tidak gagal bayar — contoh salah alarm.',
  KLBF: 'Z-Score sangat sehat (10,9–12,8). M-Score 2022 sedikit di atas ambang (−1,71) — contoh salah alarm M-Score.',
  TSPC: 'Konsisten di zona Aman (Z 7,4–8,4) dan M-Score Normal sepanjang periode.',
};

export const RESTATEMENT_POS_LABELS = {
  pendapatan: 'Pendapatan',
  beban_pokok: 'Beban Pokok Penjualan',
  ebit: 'EBIT (Laba Usaha + Keuangan)',
  laba_bersih: 'Laba (Rugi) Bersih',
  arus_kas_operasi: 'Arus Kas Operasi',
  aset_lancar: 'Aset Lancar',
  total_aset: 'Total Aset',
  liabilitas_jk_pendek: 'Liabilitas Jangka Pendek',
  total_liabilitas: 'Total Liabilitas',
  saldo_laba: 'Saldo Laba',
  total_ekuitas: 'Total Ekuitas',
};

export const VARIABLE_DEFINITIONS = [
  {
    nama: 'Piutang',
    definisi: 'Piutang usaha pihak ketiga + pihak berelasi (ADHI: termasuk piutang retensi + piutang belum ditagih).',
  },
  {
    nama: 'EBIT',
    definisi: 'Laba sebelum pajak + beban keuangan.',
  },
  {
    nama: 'Penyusutan',
    definisi: 'Penambahan akumulasi penyusutan aset tetap dari Catatan Atas Laporan Keuangan (CALK).',
  },
  {
    nama: 'Saldo Laba',
    definisi: 'Saldo laba yang telah ditentukan penggunaannya + yang belum ditentukan penggunaannya.',
  },
];

export const LIMITATIONS_LIST = [
  {
    judul: 'Sampel kecil (7 emiten)',
    uraian: 'Terdiri dari 4 kasus dan 3 pembanding sehingga belum cukup untuk uji statistik lintas sektor secara menyeluruh.',
  },
  {
    judul: 'Hindsight bias',
    uraian: 'Pemilihan emiten kasus dilakukan setelah kejadian gagal bayar atau fraud terungkap ke publik.',
  },
  {
    judul: 'Salah alarm (false positive)',
    uraian: 'ADHI sempat masuk zona Bahaya Z-Score (2020–2021) dan KLBF memicu Waspada M-Score (2022) meski keduanya tetap sehat.',
  },
  {
    judul: 'Kalibrasi data historis AS',
    uraian: 'Bobot dan ambang batas Altman Z\'\' serta Beneish M berasal dari sampel perusahaan AS; struktur modal emiten Indonesia bisa berbeda.',
  },
  {
    judul: 'Data penyusutan 2018–2020 tidak lengkap',
    uraian: 'Nilai penyusutan tidak tersedia untuk 2018–2020 sehingga DEPI diasumsikan 1 untuk perhitungan M-Score 2019–2021.',
  },
];

