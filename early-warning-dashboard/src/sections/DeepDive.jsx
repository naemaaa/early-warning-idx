import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ReferenceLine,
  Legend,
} from 'recharts';
import { Card } from '../components/Card';
import { Section } from '../components/Section';
import { StatusBadge } from '../components/StatusBadge';
import { ComponentHeatmap } from '../components/ComponentHeatmap';
import { EMITEN_NARASI } from '../content/narasi';
import { formatNominal, formatNominalUnit } from '../lib/format';

const nfAxis = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
});

function CashflowTooltip({ active, payload, label, mataUang }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-white/95 backdrop-blur border border-line/80 rounded-2xl shadow-[0_8px_28px_-6px_rgba(27,43,72,0.14)] px-3.5 py-2.5 text-xs">
      <div className="font-semibold text-navy mb-1.5">Tahun {label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="inline-flex items-center gap-1.5 text-muted">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-mono font-semibold text-ink num">
            {formatNominal(entry.value, mataUang)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function DeepDive({ data, selectedKode, onSelectEmiten }) {
  const emiten = data.emitenMap[selectedKode] || data.emiten[0];
  const bundle = data.byKode[emiten.kode];
  const scores = bundle?.skor || [];
  const keuangan = bundle?.keuangan || [];
  const kejadian = bundle?.kejadian || [];
  const latestScore = scores[scores.length - 1];
  const unitLabel = formatNominalUnit(emiten.mata_uang);

  const peakAccrualRow = keuangan.reduce((best, row) => {
    const gap = row.laba_bersih - row.arus_kas_operasi;
    const bestGap = best ? best.laba_bersih - best.arus_kas_operasi : -Infinity;
    return gap > bestGap ? row : best;
  }, null);
  const peakGap = peakAccrualRow
    ? peakAccrualRow.laba_bersih - peakAccrualRow.arus_kas_operasi
    : null;

  const cashflowAria = `Grafik perbandingan laba bersih dan arus kas operasi ${emiten.kode} (${emiten.nama}) tahun 2018 sampai 2023 dalam ${unitLabel}.`;

  return (
    <Section
      id="bedah-emiten"
      eyebrow="Bedah Satu Emiten"
      title={`${emiten.kode} — ${emiten.nama}`}
      subtitle="Rincian rasio pembentuk skor Z'' dan M per tahun, disandingkan dengan kualitas laba terhadap arus kas operasi."
      action={
        <div className="flex flex-wrap items-center gap-2 max-w-full">
          <label htmlFor="emiten-select" className="text-xs text-muted shrink-0">
            Emiten:
          </label>
          <select
            id="emiten-select"
            value={emiten.kode}
            onChange={(e) => onSelectEmiten(e.target.value)}
            className="max-w-full px-3.5 py-2 text-xs font-semibold rounded-full bg-white/95 border border-line/80 text-navy shadow-[0_1px_4px_rgba(27,43,72,0.03)] truncate"
          >
            {data.emiten.map((e) => (
              <option key={e.kode} value={e.kode}>
                {e.kode} — {e.nama} ({e.peran === 'kasus' ? 'Kasus' : 'Pembanding'})
              </option>
            ))}
          </select>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Soft narrative banner */}
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <span className="font-semibold text-navy text-sm">{emiten.kode}</span>
              <span>·</span>
              <span>{emiten.sektor}</span>
              <span>·</span>
              <span>Satuan {unitLabel}</span>
              {kejadian.map((ev) => (
                <span
                  key={`${ev.kode}-${ev.tahun}`}
                  className="font-medium px-2.5 py-0.5 rounded-full bg-up-soft/80 text-up"
                >
                  {ev.tahun}: {ev.label}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusBadge prefix="Z 2023" status={latestScore?.status_z} size="xs" />
              <StatusBadge prefix="M 2023" status={latestScore?.status_m} size="xs" />
            </div>
          </div>
          <p className="text-[14px] text-ink/90 leading-relaxed max-w-4xl">
            {EMITEN_NARASI[emiten.kode]}
          </p>
        </Card>

        {/* Heatmap + Cashflow chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-7 p-5 sm:p-6">
            <div className="mb-4">
              <h3 className="text-[15px] font-semibold text-navy tracking-tight">
                Matriks Komponen Z&apos;&apos; &amp; M-Score
              </h3>
              <p className="text-xs text-muted mt-0.5 leading-relaxed">
                Angka berlatar merah muda lembut melampaui rata-rata kelompok manipulator (Beneish
                1999). Sentuh ikon <span className="font-medium">(i)</span> untuk penjelasan satu kalimat.
              </p>
            </div>
            <ComponentHeatmap scores={scores} years={data.years} />
          </Card>

          <Card className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between">
            <div className="mb-4">
              <h3 className="text-[15px] font-semibold text-navy tracking-tight">
                Laba Bersih vs Arus Kas Operasi
              </h3>
              <p className="text-xs text-muted mt-0.5 leading-relaxed">
                Dalam <strong className="text-ink font-medium">{unitLabel}</strong>. Laba bersih
                yang tinggi tanpa arus kas operasi menandakan laba ditopang akrual.
              </p>
            </div>

            <div className="h-72 w-full" role="img" aria-label={cashflowAria}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={keuangan}
                  barGap={4}
                  margin={{ top: 10, right: 8, left: -4, bottom: 5 }}
                >
                  <CartesianGrid stroke="#eef1f6" vertical={false} />
                  <XAxis
                    dataKey="tahun"
                    tick={{ fontSize: 11, fill: '#7c8798' }}
                    axisLine={{ stroke: '#eef1f6' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#7c8798' }}
                    axisLine={false}
                    tickLine={false}
                    width={56}
                    tickFormatter={(v) => nfAxis.format(v).replace('-', '−')}
                  />
                  <ReferenceLine y={0} stroke="#cbd5e1" />
                  <RechartsTooltip
                    cursor={{ fill: 'rgba(47, 98, 179, 0.04)' }}
                    content={<CashflowTooltip mataUang={emiten.mata_uang} />}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: '12px', paddingTop: '10px', color: '#5f6b7e' }}
                  />
                  <Bar
                    dataKey="laba_bersih"
                    name="Laba Bersih"
                    fill="#3d6ec2"
                    maxBarSize={20}
                    radius={[5, 5, 0, 0]}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="arus_kas_operasi"
                    name="Arus Kas Operasi"
                    fill="#359980"
                    maxBarSize={20}
                    radius={[5, 5, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {peakAccrualRow && peakGap > 0 && (
              <div className="mt-4 px-3.5 py-2.5 rounded-2xl bg-page/75 text-xs text-muted leading-relaxed">
                Selisih akrual tertinggi terjadi pada{' '}
                <strong className="text-navy font-semibold num">{peakAccrualRow.tahun}</strong>: laba{' '}
                <span className="font-medium text-ink num">
                  {formatNominal(peakAccrualRow.laba_bersih, emiten.mata_uang)}
                </span>{' '}
                berbanding arus kas{' '}
                <span className="font-medium text-ink num">
                  {formatNominal(peakAccrualRow.arus_kas_operasi, emiten.mata_uang)}
                </span>
                .
              </div>
            )}
          </Card>
        </div>
      </div>
    </Section>
  );
}
