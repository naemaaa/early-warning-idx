import { formatScore } from '../lib/format';

export function Sparkline({ scores, threshold = 1.1, kode }) {
  if (!scores || scores.length === 0) return null;

  const width = 260;
  const height = 56;
  const padX = 6;
  const padY = 8;
  const minY = -4;
  const maxY = 14;

  const clampY = (val) => Math.max(minY, Math.min(maxY, val));

  const toX = (idx) => {
    if (scores.length === 1) return width / 2;
    return padX + (idx / (scores.length - 1)) * (width - padX * 2);
  };

  const toY = (val) => {
    const ratio = (clampY(val) - minY) / (maxY - minY);
    return height - padY - ratio * (height - padY * 2);
  };

  const firstDangerYear = scores.find((s) => s.status_z === 'Bahaya')?.tahun;

  const points = scores.map((s, idx) => ({
    x: toX(idx),
    y: toY(s.z_score),
    raw: s.z_score,
    tahun: s.tahun,
    status: s.status_z,
    isFirstDanger: s.tahun === firstDangerYear,
  }));

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(height - padY).toFixed(
    1
  )} L ${points[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`;

  const thresholdY = toY(threshold);
  const last = points[points.length - 1];
  const lastColor =
    last.status === 'Bahaya'
      ? '#c0533f'
      : last.status === 'Abu-abu'
      ? '#b5761a'
      : '#2a8c74';

  const gradId = `spark-area-${kode}`;
  const summary = `${kode} Z-Score 2018 ke 2023: ${formatScore(points[0].raw)} menjadi ${formatScore(last.raw)} (${last.status})`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-14 overflow-visible"
      role="img"
      aria-label={summary}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2f62b3" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#2f62b3" stopOpacity="0.0" />
        </linearGradient>
      </defs>

      {/* Whisper-soft danger zone below 1.1 */}
      <rect
        x={padX}
        y={thresholdY}
        width={width - padX * 2}
        height={height - padY - thresholdY}
        fill="#fbf0ed"
        fillOpacity="0.55"
        rx="4"
      />

      {/* Delicate threshold dashed line at 1.1 */}
      <line
        x1={padX}
        y1={thresholdY}
        x2={width - padX}
        y2={thresholdY}
        stroke="#c0533f"
        strokeWidth="1"
        strokeDasharray="3 3"
        opacity="0.38"
      />

      {/* Soft area wash */}
      <path d={areaPath} fill={`url(#${gradId})`} />

      {/* Linear trend line */}
      <path
        d={linePath}
        fill="none"
        stroke="#364a6e"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* First Bahaya dot with soft halo */}
      {points
        .filter((p) => p.isFirstDanger && p.tahun !== last.tahun)
        .map((p) => (
          <g key={p.tahun}>
            <circle cx={p.x} cy={p.y} r="6.5" fill="#2f62b3" fillOpacity="0.15" />
            <circle cx={p.x} cy={p.y} r="3.2" fill="#2f62b3" stroke="#ffffff" strokeWidth="1.3" />
          </g>
        ))}

      {/* End dot with soft halo */}
      <circle cx={last.x} cy={last.y} r="7" fill={lastColor} fillOpacity="0.16" />
      <circle cx={last.x} cy={last.y} r="3.6" fill={lastColor} stroke="#ffffff" strokeWidth="1.4" />
    </svg>
  );
}
