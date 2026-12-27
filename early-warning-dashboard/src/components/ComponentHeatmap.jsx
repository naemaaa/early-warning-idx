import { Tooltip } from './Tooltip';
import { COMPONENT_TOOLTIPS } from '../content/narasi';
import {
  formatScore,
  getStatusStyle,
  isMComponentFlagged,
  M_COMPONENT_THRESHOLDS,
} from '../lib/format';

const Z_ROWS = [
  { key: 'x1', label: 'X1 · Modal Kerja / TA' },
  { key: 'x2', label: 'X2 · Saldo Laba / TA' },
  { key: 'x3', label: 'X3 · EBIT / TA' },
  { key: 'x4', label: 'X4 · Ekuitas / Liabilitas' },
  { key: 'z_score', label: "Altman Z''-Score", isSummary: true, statusKey: 'status_z' },
];

const M_ROWS = [
  { key: 'dsri', label: 'DSRI' },
  { key: 'gmi', label: 'GMI' },
  { key: 'aqi', label: 'AQI' },
  { key: 'sgi', label: 'SGI' },
  { key: 'depi', label: 'DEPI' },
  { key: 'sgai', label: 'SGAI' },
  { key: 'lvgi', label: 'LVGI' },
  { key: 'tata', label: 'TATA' },
  { key: 'm_score', label: 'Beneish M-Score', isSummary: true, statusKey: 'status_m' },
];

function renderRows(rows, scores, years) {
  const byYear = {};
  for (const s of scores) {
    byYear[s.tahun] = s;
  }

  return rows.map((row) => {
    const threshold = M_COMPONENT_THRESHOLDS[row.key];
    return (
      <tr
        key={row.key}
        className={
          row.isSummary
            ? 'bg-page/45 font-semibold border-t border-b border-line/70'
            : 'border-b border-line/45 hover:bg-page/30 transition-colors'
        }
      >
        <th
          scope="row"
          className={`text-left py-2.5 pr-3 pl-1 text-xs font-medium text-ink whitespace-nowrap sticky left-0 z-10 ${
            row.isSummary ? 'bg-[#f8f9fb]' : 'bg-white'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <Tooltip text={COMPONENT_TOOLTIPS[row.key]} label={`Penjelasan ${row.label}`}>
              <span className={row.isSummary ? 'font-semibold text-navy' : 'text-ink/90'}>
                {row.label}
              </span>
            </Tooltip>
            {threshold !== undefined && (
              <span className="text-[10.5px] text-faint font-normal num hidden sm:inline">
                &gt; {formatScore(threshold, 3)}
              </span>
            )}
          </div>
        </th>

        {years.map((tahun) => {
          const item = byYear[tahun];
          const val = item ? item[row.key] : null;
          const isNull = val === null || val === undefined;
          const showDepiNote = row.key === 'depi' && item?.depi_diasumsikan;

          let pillClass = 'text-ink/90';
          if (isNull) {
            pillClass = 'text-faint';
          } else if (row.isSummary) {
            const st = item[row.statusKey];
            const style = getStatusStyle(st);
            pillClass = `px-2 py-0.5 rounded-full ${style.bgClass} ${style.textClass} font-semibold`;
          } else if (isMComponentFlagged(row.key, val)) {
            pillClass = 'px-2 py-0.5 rounded-md bg-up-soft/90 text-up font-semibold';
          }

          return (
            <td
              key={tahun}
              className="py-2 px-2 text-right text-xs num whitespace-nowrap"
            >
              <span className="inline-flex items-center justify-end gap-0.5">
                {showDepiNote && (
                  <Tooltip
                    text="DEPI diasumsikan 1 (data penyusutan tidak tersedia)"
                    label="DEPI diasumsikan 1 (data penyusutan tidak tersedia)"
                  />
                )}
                <span className={pillClass}>{formatScore(val, 2)}</span>
              </span>
            </td>
          );
        })}
      </tr>
    );
  });
}

export function ComponentHeatmap({ scores, years }) {
  return (
    <div className="w-full max-w-full overflow-x-auto">
      <table className="min-w-full border-collapse">
        <thead>
          <tr className="border-b border-line/80">
            <th
              scope="col"
              className="text-left pb-2.5 pr-3 pl-1 text-xs font-medium text-muted sticky left-0 bg-white z-10"
            >
              Komponen
            </th>
            {years.map((y) => (
              <th
                key={y}
                scope="col"
                className="text-right pb-2.5 px-2 text-xs font-medium text-muted num"
              >
                {y}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td
              colSpan={years.length + 1}
              className="pt-3 pb-1.5 pl-1 text-[11px] font-semibold text-brand/90"
            >
              Altman Z&apos;&apos;-Score · Risiko Kebangkrutan
            </td>
          </tr>
          {renderRows(Z_ROWS, scores, years)}
          <tr>
            <td
              colSpan={years.length + 1}
              className="pt-4 pb-1.5 pl-1 text-[11px] font-semibold text-brand/90"
            >
              Beneish M-Score · Indikasi Laba Dipoles
            </td>
          </tr>
          {renderRows(M_ROWS, scores, years)}
        </tbody>
      </table>
    </div>
  );
}
