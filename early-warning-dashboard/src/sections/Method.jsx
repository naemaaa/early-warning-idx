import { Download, ExternalLink } from 'lucide-react';
import { Card } from '../components/Card';
import { Section } from '../components/Section';
import {
  LIMITATIONS_LIST,
  PORTFOLIO_CONFIG,
  VARIABLE_DEFINITIONS,
} from '../content/narasi';

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function Method({ data }) {
  const handleDownloadJson = () => {
    triggerDownload(
      'early_warning.json',
      JSON.stringify(data.raw, null, 2),
      'application/json'
    );
  };

  const handleDownloadCsv = () => {
    const rows = data.raw.skor || [];
    if (rows.length === 0) return;
    const headers = Object.keys(rows[0]);
    const escapeCell = (val) => {
      if (val === null || val === undefined) return '';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    const csvLines = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => escapeCell(r[h])).join(',')),
    ];
    triggerDownload('early_warning_skor.csv', csvLines.join('\n'), 'text/csv;charset=utf-8');
  };

  return (
    <Section
      id="metode"
      eyebrow="Metodologi & Transparansi"
      title="Rumus, Ambang Batas, dan Keterbatasan"
      subtitle="Seluruh perhitungan dapat diaudit ulang dari laporan keuangan tahunan publik di idx.co.id."
      action={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-full bg-white/95 border border-line/80 text-navy hover:border-brand/40 hover:text-brand transition-colors shadow-[0_1px_4px_rgba(27,43,72,0.03)]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Unduh data (JSON)</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-full bg-brand text-white hover:bg-navy transition-colors shadow-[0_4px_14px_-4px_rgba(47,98,179,0.45)]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Unduh skor (CSV)</span>
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Formulas & thresholds */}
        <Card className="lg:col-span-6 p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-[15px] font-semibold text-navy tracking-tight mb-3">
              Rumus &amp; Ambang Batas Model
            </h3>
            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-2xl bg-page/75">
                <div className="font-semibold text-navy mb-1.5">
                  Altman Z&apos;&apos;-Score (Emerging Market)
                </div>
                <p className="font-mono text-ink leading-relaxed text-[12px]">
                  Z&apos;&apos; = 6,56·X1 + 3,26·X2 + 6,72·X3 + 1,05·X4
                </p>
                <p className="text-muted mt-1.5 leading-relaxed">
                  X1 = Modal Kerja / Total Aset · X2 = Saldo Laba / Total Aset · X3 = EBIT / Total
                  Aset · X4 = Ekuitas / Total Liabilitas
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-down-soft text-down font-medium num">
                    Aman &gt; 2,6
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-warn-soft text-warn font-medium num">
                    Abu-abu 1,1–2,6
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-up-soft text-up font-medium num">
                    Bahaya &lt; 1,1
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-page/75">
                <div className="font-semibold text-navy mb-1.5">
                  Beneish M-Score (8 Variabel)
                </div>
                <p className="font-mono text-ink leading-relaxed text-[12px]">
                  M = −4,84 + 0,92·DSRI + 0,528·GMI + 0,404·AQI + 0,892·SGI + 0,115·DEPI −
                  0,172·SGAI + 4,679·TATA − 0,327·LVGI
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-down-soft text-down font-medium num">
                    Normal ≤ −1,78
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-up-soft text-up font-medium num">
                    Waspada &gt; −1,78
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-line/60">
            <h4 className="text-xs font-semibold text-navy mb-2.5">
              Definisi Variabel Kunci
            </h4>
            <dl className="space-y-2 text-xs">
              {VARIABLE_DEFINITIONS.map((item) => (
                <div key={item.nama} className="flex flex-col sm:flex-row sm:gap-2">
                  <dt className="font-medium text-ink sm:w-28 shrink-0">{item.nama}</dt>
                  <dd className="text-muted leading-relaxed">{item.definisi}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Card>

        {/* Limitations & Data Notes — clean numbered list without nested boxes */}
        <Card className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div>
            <h3 className="text-[15px] font-semibold text-navy tracking-tight mb-3.5">
              Keterbatasan yang Perlu Diketahui
            </h3>
            <ol className="space-y-3.5 text-xs">
              {LIMITATIONS_LIST.map((lim, idx) => (
                <li key={lim.judul} className="flex items-start gap-3">
                  <span className="grid place-items-center w-6 h-6 rounded-full bg-brand-soft/85 text-brand font-semibold text-[11px] shrink-0 mt-0.5 num">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-semibold text-ink">{lim.judul}</div>
                    <p className="text-muted mt-0.5 leading-relaxed">{lim.uraian}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="pt-4 border-t border-line/60">
            <h4 className="text-xs font-semibold text-navy mb-1.5">
              Sumber &amp; Catatan Data
            </h4>
            <p className="text-xs text-muted mb-2 leading-relaxed">
              {data.meta.sumber}{' '}
              <a
                href={PORTFOLIO_CONFIG.idxSourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-brand font-medium hover:underline"
              >
                <span>Buka portal IDX</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </p>
            <ul className="space-y-1 text-xs text-muted">
              {(data.meta.catatan || []).map((note, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-faint select-none">•</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    </Section>
  );
}
