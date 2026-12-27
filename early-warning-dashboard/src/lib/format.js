const nf3 = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});

const nf2 = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const nf1 = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const nfPercent1 = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

const nf0 = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
});

export function formatScore(value, decimals = 2) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const formatter =
    decimals === 0 ? nf0 : decimals === 1 ? nf1 : decimals === 3 ? nf3 : nf2;
  return formatter.format(value).replace('-', '−');
}

export function formatNominal(value, mataUang = 'IDR') {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const absFormatted = nf1.format(Math.abs(value));
  const sign = value < 0 ? '−' : '';
  if (mataUang === 'USD') {
    return `${sign}USD ${absFormatted} jt`;
  }
  return `${sign}Rp${absFormatted} M`;
}

export function formatSignedNominal(value, mataUang = 'IDR') {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const absFormatted = nf1.format(Math.abs(value));
  const sign = value < 0 ? '−' : value > 0 ? '+' : '';
  if (mataUang === 'USD') {
    return `${sign}USD ${absFormatted} jt`;
  }
  return `${sign}Rp${absFormatted} M`;
}

export function formatNominalUnit(mataUang = 'IDR') {
  return mataUang === 'USD' ? 'juta USD' : 'miliar Rp';
}

export function formatPercent(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return `${nfPercent1.format(value).replace('-', '−')}%`;
}

export function normalizeOpini(opini) {
  if (!opini) return 'Tidak tersedia';
  if (opini === 'Wajar Tanpa Modifikasian' || opini === 'Wajar Tanpa Pengecualian') {
    return 'Wajar Tanpa Pengecualian';
  }
  return opini;
}

export function formatAuditor(auditor) {
  if (!auditor) return '—';
  return auditor.replace(/\s{2,}/g, ' & ').trim();
}

export function getStatusStyle(status) {
  if (!status || status === 'Tidak tersedia' || status === 'Tidak ada data') {
    return {
      textClass: 'text-faint',
      bgClass: 'bg-page/60',
      borderClass: 'border-line',
      colorHex: '#98a2b3',
      softHex: 'transparent',
    };
  }
  if (status === 'Aman' || status === 'Normal' || status === 'Wajar Tanpa Pengecualian') {
    return {
      textClass: 'text-down',
      bgClass: 'bg-down-soft',
      borderClass: 'border-down/20',
      colorHex: '#2a8c74',
      softHex: '#eaf5f1',
    };
  }
  if (status === 'Abu-abu') {
    return {
      textClass: 'text-warn',
      bgClass: 'bg-warn-soft',
      borderClass: 'border-warn/20',
      colorHex: '#b5761a',
      softHex: '#fcf4e5',
    };
  }
  if (
    status === 'Bahaya' ||
    status === 'Waspada' ||
    status === 'Wajar Dengan Pengecualian'
  ) {
    return {
      textClass: 'text-up',
      bgClass: 'bg-up-soft',
      borderClass: 'border-up/20',
      colorHex: '#c0533f',
      softHex: '#fbf0ed',
    };
  }
  return {
    textClass: 'text-muted',
    bgClass: 'bg-page',
    borderClass: 'border-line',
    colorHex: '#5f6b7e',
    softHex: '#f5f7fa',
  };
}

// Beneish (1999) manipulator group mean thresholds (FR-41)
export const M_COMPONENT_THRESHOLDS = {
  dsri: 1.465,
  gmi: 1.193,
  aqi: 1.254,
  sgi: 1.607,
  depi: 1.077,
  sgai: 1.041,
  lvgi: 1.111,
  tata: 0.031,
};

export function isMComponentFlagged(key, value) {
  if (value === null || value === undefined || Number.isNaN(value)) return false;
  const threshold = M_COMPONENT_THRESHOLDS[key];
  if (threshold === undefined) return false;
  return value > threshold;
}
