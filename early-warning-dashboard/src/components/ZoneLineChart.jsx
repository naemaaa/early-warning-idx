import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ReferenceArea,
  ReferenceLine,
} from 'recharts';
import { ArrowUpRight } from 'lucide-react';
import { formatScore } from '../lib/format';
import { StatusBadge } from './StatusBadge';

function CustomTooltip({ active, payload, mode, emitenKode }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  const rawVal = mode === 'z' ? item.z_score : item.m_score;
  const status = mode === 'z' ? item.status_z : item.status_m;
  const scoreLabel = mode === 'z' ? "Z''-Score" : 'M-Score';

  return (
    <div className="bg-white/95 backdrop-blur border border-line/80 rounded-2xl shadow-[0_8px_28px_-6px_rgba(27,43,72,0.14)] px-3.5 py-2.5 text-xs">
      <div className="font-semibold text-navy">
        {emitenKode} <span className="text-muted font-normal">· {item.tahun}</span>
      </div>
      <div className="mt-1 flex items-center gap-2">
        <span className="text-muted">{scoreLabel}:</span>
        <span className="font-mono font-semibold text-ink num">
          {formatScore(rawVal, 2)}
        </span>
      </div>
      <div className="mt-1.5">
        <StatusBadge status={status} size="xs" />
      </div>
    </div>
  );
}

function renderEventLabel(ev) {
  return function EventSvgLabel({ viewBox }) {
    if (!viewBox) return null;
    const alignLeft = ev.tahun >= 2022;
    const x = alignLeft ? viewBox.x - 7 : viewBox.x + 7;
    const y = viewBox.y + 13;
    return (
      <text
        x={x}
        y={y}
        textAnchor={alignLeft ? 'end' : 'start'}
        fill="#253a5e"
        fontSize={10}
        fontWeight={500}
        style={{
          paintOrder: 'stroke',
          stroke: '#ffffff',
          strokeWidth: 3.5,
          strokeLinejoin: 'round',
        }}
      >
        {`${ev.tahun} · ${ev.label}`}
      </text>
    );
  };
}

function renderThresholdLabel(text, color, dyOffset) {
  return function ThresholdSvgLabel({ viewBox }) {
    if (!viewBox) return null;
    const rightX = viewBox.x + viewBox.width - 4;
    return (
      <text
        x={rightX}
        y={viewBox.y + dyOffset}
        textAnchor="end"
        fill={color}
        fillOpacity={0.8}
        fontSize={9.5}
        fontWeight={500}
        className="num"
        style={{
          paintOrder: 'stroke',
          stroke: '#ffffff',
          strokeWidth: 3,
          strokeLinejoin: 'round',
        }}
      >
        {text}
      </text>
    );
  };
}

export function ZoneLineChart({
  emiten,
  scores,
  kejadian,
  signal,
  mode,
  ambang,
  activeYear,
  onHoverYear,
  onSelect,
  ariaSummary,
}) {
  const isZ = mode === 'z';
  const yMin = isZ ? -4 : -8;
  const yMax = isZ ? 14 : 0;

  const firstDangerYear = isZ
    ? scores.find((s) => s.status_z === 'Bahaya')?.tahun
    : scores.find((s) => s.status_m === 'Waspada')?.tahun;

  const chartData = scores
    .filter((s) => (isZ ? s.z_score !== null : s.m_score !== null))
    .map((s) => {
      const raw = isZ ? s.z_score : s.m_score;
      const clipped = raw < yMin || raw > yMax;
      const plotVal = Math.max(yMin, Math.min(yMax, raw));
      return {
        ...s,
        plotVal,
        rawVal: raw,
        clipped,
        isFirstAlert: s.tahun === firstDangerYear,
      };
    });

  const inRangeEvents = kejadian.filter((ev) => ev.tahun <= 2023);
  const futureEvents = kejadian.filter((ev) => ev.tahun > 2023);

  const focusRow =
    (activeYear ? chartData.find((d) => d.tahun === activeYear) : null) ||
    chartData[chartData.length - 1];

  const renderDot = (props) => {
    const { cx, cy, payload } = props;
    if (cx == null || cy == null) return null;

    if (payload.clipped) {
      const size = 4.8;
      const points = `${cx},${cy - size} ${cx + size},${cy} ${cx},${cy + size} ${cx - size},${cy}`;
      const labelY = payload.rawVal < yMin ? cy - 8 : cy + 15;
      return (
        <g key={`dot-${payload.tahun}`}>
          <circle cx={cx} cy={cy} r={8.5} fill="#c0533f" fillOpacity={0.14} />
          <polygon
            points={points}
            fill="#c0533f"
            stroke="#ffffff"
            strokeWidth={1.5}
          />
          <text
            x={cx}
            y={labelY}
            textAnchor="middle"
            fill="#c0533f"
            fontSize={10}
            fontWeight={600}
            className="num"
            style={{
              paintOrder: 'stroke',
              stroke: '#ffffff',
              strokeWidth: 3.5,
              strokeLinejoin: 'round',
            }}
          >
            {formatScore(payload.rawVal, 1)}
          </text>
        </g>
      );
    }

    if (payload.isFirstAlert) {
      return (
        <g key={`dot-${payload.tahun}`}>
          <circle cx={cx} cy={cy} r={9} fill="#2f62b3" fillOpacity={0.14} />
          <circle
            cx={cx}
            cy={cy}
            r={4.5}
            fill="#2f62b3"
            stroke="#ffffff"
            strokeWidth={1.75}
          />
        </g>
      );
    }

    return (
      <circle
        key={`dot-${payload.tahun}`}
        cx={cx}
        cy={cy}
        r={3}
        fill="#6b7a90"
        stroke="#ffffff"
        strokeWidth={1.2}
      />
    );
  };

  return (
    <div className="min-w-0 bg-white/95 border border-line/70 rounded-[24px] p-5 sm:p-6 shadow-[0_2px_18px_-4px_rgba(27,43,72,0.045)] hover:border-brand/30 transition-all flex flex-col">
      <div className="flex items-start justify-between gap-2 mb-3">
        <button
          type="button"
          onClick={() => onSelect(emiten.kode)}
          className="text-left group rounded min-w-0"
        >
          <div className="flex items-center gap-2">
            <span className="text-[16px] font-bold text-navy group-hover:text-brand transition-colors">
              {emiten.kode}
            </span>
            <span className="text-xs text-muted truncate">
              {emiten.nama} · {emiten.sektor}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {focusRow && (
            <span className="px-2.5 py-0.5 rounded-full bg-page text-xs font-mono font-medium text-navy num">
              {focusRow.tahun}: {formatScore(focusRow.rawVal, 2)}
            </span>
          )}
          {futureEvents.map((ev) => (
            <span
              key={`${ev.kode}-${ev.tahun}`}
              title={`${ev.tahun}: ${ev.label}`}
              className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-up-soft/80 text-up whitespace-nowrap"
            >
              → {ev.tahun}
            </span>
          ))}
        </div>
      </div>

      <div className="h-52 w-full relative" role="img" aria-label={ariaSummary}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 14, right: 10, left: -18, bottom: 2 }}
            onClick={() => onSelect(emiten.kode)}
            onMouseMove={(state) => {
              if (state?.activeLabel != null && onHoverYear) {
                onHoverYear(Number(state.activeLabel));
              }
            }}
            onMouseLeave={() => {
              if (onHoverYear) onHoverYear(null);
            }}
          >
            <CartesianGrid stroke="#eef1f6" vertical={false} />

            {isZ ? (
              <>
                <ReferenceArea
                  y1={yMin}
                  y2={ambang.z_bahaya}
                  fill="#fbf0ed"
                  fillOpacity={0.42}
                />
                <ReferenceArea
                  y1={ambang.z_bahaya}
                  y2={ambang.z_aman}
                  fill="#fcf4e5"
                  fillOpacity={0.3}
                />
                <ReferenceLine
                  y={ambang.z_aman}
                  stroke="#b5761a"
                  strokeOpacity={0.4}
                  strokeDasharray="4 4"
                  strokeWidth={1}
                  label={renderThresholdLabel(formatScore(ambang.z_aman, 1), '#b5761a', -4)}
                />
                <ReferenceLine
                  y={ambang.z_bahaya}
                  stroke="#c0533f"
                  strokeOpacity={0.45}
                  strokeDasharray="4 4"
                  strokeWidth={1}
                  label={renderThresholdLabel(formatScore(ambang.z_bahaya, 1), '#c0533f', 11)}
                />
              </>
            ) : (
              <>
                <ReferenceArea
                  y1={ambang.m_waspada}
                  y2={yMax}
                  fill="#fbf0ed"
                  fillOpacity={0.42}
                />
                <ReferenceLine
                  y={ambang.m_waspada}
                  stroke="#c0533f"
                  strokeOpacity={0.45}
                  strokeDasharray="4 4"
                  strokeWidth={1}
                  label={renderThresholdLabel(formatScore(ambang.m_waspada, 2), '#c0533f', -4)}
                />
              </>
            )}

            {activeYear && (
              <ReferenceLine
                x={activeYear}
                stroke="#2f62b3"
                strokeWidth={1}
                strokeOpacity={0.35}
              />
            )}

            {inRangeEvents.map((ev) => (
              <ReferenceLine
                key={`${ev.kode}-${ev.tahun}`}
                x={ev.tahun}
                stroke="#253a5e"
                strokeOpacity={0.45}
                strokeDasharray="3 3"
                strokeWidth={1.15}
                label={renderEventLabel(ev)}
              />
            ))}

            <XAxis
              dataKey="tahun"
              padding={{ left: 12, right: 16 }}
              tick={{ fontSize: 11, fill: '#7c8798' }}
              axisLine={{ stroke: '#eef1f6' }}
              tickLine={false}
            />
            <YAxis
              domain={[yMin, yMax]}
              tick={{ fontSize: 11, fill: '#7c8798' }}
              axisLine={false}
              tickLine={false}
              ticks={isZ ? [-4, 0, 5, 10, 14] : [-8, -6, -4, -2, 0]}
              tickFormatter={(v) => formatScore(v, 0)}
            />
            <RechartsTooltip
              content={<CustomTooltip mode={mode} emitenKode={emiten.kode} />}
            />
            <Line
              type="linear"
              dataKey="plotVal"
              stroke="#253a5e"
              strokeWidth={2}
              dot={renderDot}
              activeDot={{ r: 5, fill: '#2f62b3', stroke: '#ffffff', strokeWidth: 1.75 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 pt-3 border-t border-line/55 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-muted">
        <span className="min-w-0">
          {firstDangerYear ? (
            isZ && signal?.transientZ === firstDangerYear && signal?.sustainedZ ? (
              <>
                Sinyal Z:{' '}
                <strong className="text-brand font-semibold">{firstDangerYear}</strong> (pulih, lalu
                Bahaya <strong className="text-ink font-semibold">{signal.sustainedZ}</strong>)
              </>
            ) : (
              <>
                Sinyal pertama:{' '}
                <strong className="text-brand font-semibold">{firstDangerYear}</strong>
              </>
            )
          ) : (
            'Tidak pernah memicu sinyal'
          )}
          {futureEvents.length > 0 && (
            <span className="text-up/90 font-medium ml-1.5">
              · {futureEvents.map((e) => `${e.tahun}: ${e.label}`).join(' · ')}
            </span>
          )}
        </span>
        <button
          type="button"
          onClick={() => onSelect(emiten.kode)}
          className="inline-flex items-center gap-0.5 font-medium text-brand/90 hover:text-brand shrink-0"
        >
          <span>Bedah {emiten.kode}</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
