import { ArrowDownRight, AlertTriangle, Clock, ShieldCheck } from 'lucide-react';
import { Card } from '../components/Card';
import { StatusBadge } from '../components/StatusBadge';

function getCaseSummary(sig) {
  if (!sig) return { badgeStatus: 'Bahaya', badgeLabel: '—', leadText: '—' };

  if (sig.firstM && sig.sustainedZ && sig.firstM < sig.sustainedZ) {
    return {
      badgeStatus: 'Waspada',
      badgeLabel: `M ${sig.firstM} · Z ${sig.sustainedZ}`,
      leadText: `M Waspada ${sig.firstM}, Z Bahaya ${sig.sustainedZ}`,
    };
  }

  const isMOnly = sig.primaryModel === 'M';
  return {
    badgeStatus: isMOnly ? 'Waspada' : 'Bahaya',
    badgeLabel: `${sig.primaryModel} ${sig.primaryYear}`,
    leadText:
      sig.lead != null
        ? `${sig.lead} tahun lebih awal${isMOnly ? ' · Z masih Aman' : ''}`
        : '—',
  };
}

export function Hero({ data, onSelectEmiten }) {
  const { kpis, meta, signals, emiten } = data;
  const kasusList = emiten.filter((e) => e.peran === 'kasus');

  return (
    <section id="ringkasan" className="min-w-0 pt-5 sm:pt-7 scroll-mt-20">
      {/* Editorial header */}
      <div className="max-w-3xl mb-6">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-soft/80 text-brand text-xs font-medium mb-3">
          <span>Studi Kasus Risk Advisory &amp; Audit</span>
          <span className="text-brand/40">·</span>
          <span>7 Emiten IDX</span>
        </span>

        <h1 className="text-2xl sm:text-[32px] lg:text-[35px] font-semibold text-navy tracking-[-0.022em] leading-[1.2]">
          Tanda Bahaya Keuangan Sudah Terlihat 1–3 Tahun Sebelum Gagal Bayar Terungkap
        </h1>

        <p className="mt-2.5 text-sm sm:text-[15px] text-muted max-w-2xl leading-relaxed">
          Dari laporan keuangan tahunan publik (2018–2023), keempat emiten kasus memicu sinyal{' '}
          <span className="text-ink font-medium">Altman Z&apos;&apos;-Score</span> atau{' '}
          <span className="text-ink font-medium">Beneish M-Score</span> jauh sebelum gagal bayar
          maupun temuan fraud—dengan dua salah alarm pada pembanding.
        </p>
      </div>

      {/* Unified calm Bento surface: 3 KPIs + 4 Case Pills */}
      <Card className="p-5 sm:p-6 bg-white/95 border-white ring-1 ring-navy/[0.05] shadow-[0_8px_40px_-12px_rgba(27,43,72,0.07)]">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x sm:divide-line/70">
          <div className="sm:pr-6">
            <div className="flex items-center gap-2 text-xs font-medium text-muted">
              <span className="grid place-items-center w-6 h-6 rounded-lg bg-brand-soft text-brand">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span>Lead Time Z-Score Konstruksi</span>
            </div>
            <div className="text-2xl sm:text-[28px] font-semibold text-navy tracking-tight mt-2.5 num">
              {kpis.tahunLebihAwal} tahun lebih awal
            </div>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              WSKT &amp; WIKA masuk zona Bahaya di 2020, sebelum gagal bayar 2023.
            </p>
          </div>

          <div className="sm:px-6 pt-4 sm:pt-0 border-t sm:border-t-0 border-line/70">
            <div className="flex items-center gap-2 text-xs font-medium text-muted">
              <span className="grid place-items-center w-6 h-6 rounded-lg bg-down-soft text-down">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span>Cakupan Deteksi Awal</span>
            </div>
            <div className="text-2xl sm:text-[28px] font-semibold text-navy tracking-tight mt-2.5 num">
              {kpis.kasusTertangkap} dari {kpis.totalKasus} kasus
            </div>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Tertangkap minimal salah satu model sebelum tahun kejadian pertama.
            </p>
          </div>

          <div className="sm:pl-6 pt-4 sm:pt-0 border-t sm:border-t-0 border-line/70">
            <div className="flex items-center gap-2 text-xs font-medium text-muted">
              <span className="grid place-items-center w-6 h-6 rounded-lg bg-warn-soft text-warn">
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span>Uji Pembanding Sehat</span>
            </div>
            <div className="text-2xl sm:text-[28px] font-semibold text-navy tracking-tight mt-2.5 num">
              {kpis.salahAlarmCount} salah alarm
            </div>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Pembanding ({kpis.salahAlarmKodes.join(' & ')}) memicu sinyal tanpa gagal bayar.
            </p>
          </div>
        </div>

        {/* Soft recessed tray for the 4 case trajectories */}
        <div className="mt-5 pt-4 border-t border-line/60">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-medium text-muted">
              Jejak sinyal awal pada 4 emiten kasus (klik untuk membedah):
            </span>
            <a
              href="#timeline"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:text-navy transition-colors"
            >
              <span>Telusuri grafik timeline</span>
              <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {kasusList.map((e) => {
              const sig = signals[e.kode];
              const summary = getCaseSummary(sig);
              return (
                <button
                  key={e.kode}
                  type="button"
                  onClick={() => onSelectEmiten(e.kode)}
                  className="min-w-0 group text-left px-3.5 py-3 rounded-2xl bg-page/75 hover:bg-brand-soft/55 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-navy group-hover:text-brand transition-colors">
                      {e.kode}
                    </span>
                    <StatusBadge
                      status={summary.badgeStatus}
                      label={summary.badgeLabel}
                      size="xs"
                    />
                  </div>
                  <p className="text-[11.5px] text-muted mt-1 truncate">
                    {sig?.firstEvent ? `${sig.firstEvent.tahun} · ${sig.firstEvent.label}` : e.nama}
                  </p>
                  <p className="text-[11px] font-medium text-ink/80 mt-0.5 num truncate">
                    {summary.leadText}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      <p className="text-[11.5px] text-faint mt-3 px-1">
        Sumber data: {meta?.sumber}
      </p>
    </section>
  );
}
