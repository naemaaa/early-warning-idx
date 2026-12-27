import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Section } from '../components/Section';
import { Sparkline } from '../components/Sparkline';
import { StatusBadge } from '../components/StatusBadge';
import { formatScore } from '../lib/format';

const PERAN_OPTIONS = [
  { value: 'semua', label: 'Semua' },
  { value: 'kasus', label: 'Kasus (4)' },
  { value: 'pembanding', label: 'Pembanding (3)' },
];

function renderSignalLine(emiten, sig) {
  if (!sig) return null;
  if (emiten.peran === 'kasus') {
    if (sig.firstM && sig.sustainedZ && sig.firstM < sig.sustainedZ) {
      return (
        <span>
          Sinyal dini{' '}
          <strong className="text-ink font-semibold">
            M Waspada {sig.firstM} &amp; Z Bahaya {sig.sustainedZ}
          </strong>
          {sig.transientZ && (
            <span className="text-muted"> (sempat Z 0,66 di {sig.transientZ}, lalu pulih)</span>
          )}
        </span>
      );
    }
    if (sig.primaryYear) {
      return (
        <span>
          Sinyal dini{' '}
          <strong className="text-ink font-semibold">
            {sig.primaryModel}-Score {sig.primaryYear}
          </strong>
          {sig.lead != null && (
            <span className="text-brand font-medium"> · {sig.lead} thn lebih awal</span>
          )}
        </span>
      );
    }
  }

  if (sig.zAlarmYears?.length > 0) {
    return (
      <span>
        Salah alarm{' '}
        <strong className="text-warn font-medium">
          Z Bahaya ({sig.zAlarmYears.join('–')})
        </strong>
        , pulih ke Abu-abu
      </span>
    );
  }
  if (sig.mAlarmYears?.length > 0) {
    return (
      <span>
        Salah alarm{' '}
        <strong className="text-warn font-medium">
          M Waspada ({sig.mAlarmYears.join(', ')})
        </strong>
        , tetap sehat
      </span>
    );
  }
  return <span>Konsisten di zona Aman &amp; Normal sepanjang 2018–2023</span>;
}

function EmitenCard({ emiten, data, isSelected, onSelectEmiten }) {
  const scores = data.skorByKode[emiten.kode] || [];
  const first = scores[0];
  const latest = scores[scores.length - 1];
  const events = data.kejadianByKode[emiten.kode] || [];
  const sig = data.signals[emiten.kode];

  return (
    <button
      type="button"
      onClick={() => onSelectEmiten(emiten.kode)}
      className={`min-w-0 group text-left bg-white/95 rounded-[24px] p-5 sm:p-6 border transition-all duration-200 flex flex-col justify-between ${
        isSelected
          ? 'border-brand/50 ring-2 ring-brand/15 shadow-[0_10px_30px_-10px_rgba(47,98,179,0.16)]'
          : 'border-line/70 shadow-[0_2px_18px_-4px_rgba(27,43,72,0.04)] hover:border-brand/35 hover:shadow-[0_12px_32px_-10px_rgba(27,43,72,0.09)]'
      }`}
    >
      <div>
        {/* Clean unboxed header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[19px] font-bold tracking-tight text-navy group-hover:text-brand transition-colors">
                {emiten.kode}
              </span>
              <span className="text-xs text-muted">· {emiten.sektor}</span>
            </div>
            <p className="text-[12.5px] text-muted mt-0.5 truncate">{emiten.nama}</p>
          </div>

          <span
            className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full shrink-0 ${
              emiten.peran === 'kasus'
                ? 'bg-brand-soft/85 text-brand'
                : 'bg-page text-muted'
            }`}
          >
            {emiten.peran === 'kasus' ? 'Kasus' : 'Pembanding'}
          </span>
        </div>

        {/* Breathing sparkline without heavy dividers */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-[11.5px] text-muted mb-1">
            <span className="num">
              2018: <span className="text-ink/80 font-medium">{formatScore(first?.z_score)}</span>
            </span>
            <span className="num">
              2023:{' '}
              <strong className="font-semibold text-navy">{formatScore(latest?.z_score)}</strong>
            </span>
          </div>
          <Sparkline
            scores={scores}
            threshold={data.meta?.ambang?.z_bahaya ?? 1.1}
            kode={emiten.kode}
          />
        </div>

        {/* Unboxed 2023 badges + values */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <StatusBadge
            status={latest?.status_z}
            prefix="Z 2023"
            label={`${formatScore(latest?.z_score)} · ${latest?.status_z || '—'}`}
            size="xs"
          />
          <StatusBadge
            status={latest?.status_m}
            prefix="M 2023"
            label={`${formatScore(latest?.m_score)} · ${latest?.status_m || '—'}`}
            size="xs"
          />
        </div>

        <p className="mt-3 text-xs text-muted leading-relaxed">
          {renderSignalLine(emiten, sig)}
        </p>
      </div>

      {/* Subtle footer */}
      <div className="mt-4 pt-3.5 border-t border-line/55 flex items-center justify-between gap-2">
        {events.length > 0 ? (
          <span className="text-[11.5px] text-up font-medium truncate">
            {events.map((ev) => `${ev.tahun}: ${ev.label}`).join(' · ')}
          </span>
        ) : (
          <span className="text-[11.5px] text-faint truncate">
            Tidak ada kejadian gagal bayar
          </span>
        )}
        <span className="inline-flex items-center gap-0.5 text-xs font-medium text-brand/85 group-hover:text-brand shrink-0">
          <span>Bedah</span>
          <ArrowUpRight
            className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
            aria-hidden="true"
          />
        </span>
      </div>
    </button>
  );
}

export function RiskCards({ data, selectedKode, onSelectEmiten }) {
  const [peranFilter, setPeranFilter] = useState('semua');
  const [sektorFilter, setSektorFilter] = useState('semua');

  const filteredEmiten = useMemo(() => {
    return data.emiten.filter((e) => {
      if (peranFilter !== 'semua' && e.peran !== peranFilter) return false;
      if (sektorFilter !== 'semua' && e.sektor !== sektorFilter) return false;
      return true;
    });
  }, [data.emiten, peranFilter, sektorFilter]);

  const showGrouped = peranFilter === 'semua' && sektorFilter === 'semua';
  const kasusItems = filteredEmiten.filter((e) => e.peran === 'kasus');
  const pembandingItems = filteredEmiten.filter((e) => e.peran === 'pembanding');

  return (
    <Section
      id="emiten"
      eyebrow="Profil Risiko Emiten"
      title="7 Emiten IDX: 4 Kasus vs 3 Pembanding"
      subtitle="Pilih salah satu kartu untuk langsung membuka bedah rasio komponen dan arus kasnya di bawah."
      action={
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter peran emiten"
            className="inline-flex rounded-full bg-white/90 border border-line/80 p-1 shadow-[0_1px_4px_rgba(27,43,72,0.03)]"
          >
            {PERAN_OPTIONS.map((opt) => {
              const active = peranFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPeranFilter(opt.value)}
                  aria-pressed={active}
                  className={`px-3 py-1 text-xs rounded-full transition-all ${
                    active
                      ? 'bg-brand-soft text-brand font-semibold'
                      : 'text-muted hover:text-navy font-medium'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <label className="sr-only" htmlFor="sektor-filter">
            Filter sektor
          </label>
          <select
            id="sektor-filter"
            value={sektorFilter}
            onChange={(e) => setSektorFilter(e.target.value)}
            className="px-3.5 py-1.5 text-xs font-medium rounded-full bg-white/90 border border-line/80 text-ink shadow-[0_1px_4px_rgba(27,43,72,0.03)]"
          >
            <option value="semua">Semua Sektor</option>
            {data.sektors.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      }
    >
      {filteredEmiten.length === 0 ? (
        <div className="bg-white/90 border border-line/70 rounded-[24px] p-10 text-center text-sm text-muted">
          Tidak ada emiten yang cocok dengan filter ini.
        </div>
      ) : showGrouped ? (
        <div className="space-y-8">
          <div>
            <div className="flex items-center gap-3 mb-3.5 px-1">
              <h3 className="text-[13px] font-semibold text-navy">
                Emiten Kasus <span className="font-normal text-muted">· Mengalami gagal bayar atau fraud (4)</span>
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {kasusItems.map((emiten) => (
                <EmitenCard
                  key={emiten.kode}
                  emiten={emiten}
                  data={data}
                  isSelected={selectedKode === emiten.kode}
                  onSelectEmiten={onSelectEmiten}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3 mb-3.5 px-1">
              <h3 className="text-[13px] font-semibold text-navy">
                Emiten Pembanding <span className="font-normal text-muted">· Tetap sehat di sektor yang sama (3)</span>
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {pembandingItems.map((emiten) => (
                <EmitenCard
                  key={emiten.kode}
                  emiten={emiten}
                  data={data}
                  isSelected={selectedKode === emiten.kode}
                  onSelectEmiten={onSelectEmiten}
                />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-4 ${
            filteredEmiten.length === 4
              ? 'md:grid-cols-2'
              : 'sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {filteredEmiten.map((emiten) => (
            <EmitenCard
              key={emiten.kode}
              emiten={emiten}
              data={data}
              isSelected={selectedKode === emiten.kode}
              onSelectEmiten={onSelectEmiten}
            />
          ))}
        </div>
      )}
    </Section>
  );
}
