import { useMemo, useState } from 'react';
import { Section } from '../components/Section';
import { ZoneLineChart } from '../components/ZoneLineChart';
import { EMITEN_NARASI } from '../content/narasi';

export function Timeline({ data, onSelectEmiten }) {
  const [mode, setMode] = useState('z'); // 'z' | 'm'
  const [showPembanding, setShowPembanding] = useState([]);
  const [activeYear, setActiveYear] = useState(null);

  const pembandingList = useMemo(
    () => data.emiten.filter((e) => e.peran === 'pembanding'),
    [data.emiten]
  );

  const visibleEmiten = useMemo(() => {
    const kasus = data.emiten.filter((e) => e.peran === 'kasus');
    const extras = pembandingList.filter((e) => showPembanding.includes(e.kode));
    return [...kasus, ...extras];
  }, [data.emiten, pembandingList, showPembanding]);

  const togglePembanding = (kode) => {
    setShowPembanding((prev) =>
      prev.includes(kode) ? prev.filter((k) => k !== kode) : [...prev, kode]
    );
  };

  return (
    <Section
      id="timeline"
      eyebrow="Timeline Sinyal (2018–2023)"
      title={
        mode === 'z'
          ? "Altman Z''-Score: Zona Bahaya & Tahun Kejadian"
          : 'Beneish M-Score: Deteksi Indikasi Laba Dipoles'
      }
      subtitle={
        mode === 'z'
          ? 'Pita lembut menandai zona Bahaya (< 1,1) dan Abu-abu (1,1–2,6). Geser kursor di satu panel untuk menyamakan sorotan tahun di semua panel.'
          : 'Pita merah muda lembut menandai zona Waspada (> −1,78). M-Score tersedia mulai 2019 karena membutuhkan rasio tahun sebelumnya.'
      }
      action={
        <div
          role="group"
          aria-label="Pilih model skor"
          className="inline-flex rounded-full bg-white/90 border border-line/80 p-1 shadow-[0_1px_4px_rgba(27,43,72,0.03)]"
        >
          <button
            type="button"
            onClick={() => setMode('z')}
            aria-pressed={mode === 'z'}
            className={`px-3.5 py-1 text-xs rounded-full transition-all ${mode === 'z'
              ? 'bg-brand-soft text-brand font-semibold'
              : 'text-muted hover:text-navy font-medium'
              }`}
          >
            Z&apos;&apos;-Score
          </button>
          <button
            type="button"
            onClick={() => setMode('m')}
            aria-pressed={mode === 'm'}
            className={`px-3.5 py-1 text-xs rounded-full transition-all ${mode === 'm'
              ? 'bg-brand-soft text-brand font-semibold'
              : 'text-muted hover:text-navy font-medium'
              }`}
          >
            M-Score
          </button>
        </div>
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted mr-1">
            Sandingkan dengan pembanding sehat:
          </span>
          {pembandingList.map((e) => {
            const active = showPembanding.includes(e.kode);
            return (
              <button
                key={e.kode}
                type="button"
                onClick={() => togglePembanding(e.kode)}
                aria-pressed={active}
                className={`px-3 py-1 text-xs font-medium rounded-full border transition-all ${active
                  ? 'bg-brand-soft text-brand border-brand/30 font-semibold'
                  : 'bg-white/90 text-muted border-line/80 hover:border-brand/30 hover:text-navy'
                  }`}
              >
                {active ? `✓ ${e.kode}` : `+ ${e.kode}`}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
          {mode === 'z' ? (
            <>
              <span className="px-2.5 py-0.5 rounded-full bg-down-soft/80 text-down font-medium num">
                Aman &gt; 2,6
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-warn-soft/80 text-warn font-medium num">
                Abu-abu 1,1–2,6
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-up-soft/80 text-up font-medium num">
                Bahaya &lt; 1,1
              </span>
            </>
          ) : (
            <>
              <span className="px-2.5 py-0.5 rounded-full bg-down-soft/80 text-down font-medium num">
                Normal ≤ −1,78
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-up-soft/80 text-up font-medium num">
                Waspada &gt; −1,78
              </span>
            </>
          )}
          <span className="inline-flex items-center gap-1.5 ml-1">
            <span className="w-2 h-2 rounded-full bg-brand inline-block" />
            Sinyal pertama
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rotate-45 bg-up inline-block" />
            Terpotong
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {visibleEmiten.map((emiten) => (
          <ZoneLineChart
            key={`${emiten.kode}-${mode}`}
            emiten={emiten}
            scores={data.skorByKode[emiten.kode] || []}
            kejadian={data.kejadianByKode[emiten.kode] || []}
            signal={data.signals[emiten.kode]}
            mode={mode}
            ambang={data.meta.ambang}
            activeYear={activeYear}
            onHoverYear={setActiveYear}
            onSelect={onSelectEmiten}
            ariaSummary={EMITEN_NARASI[emiten.kode] || emiten.nama}
          />
        ))}
      </div>
    </Section>
  );
}
