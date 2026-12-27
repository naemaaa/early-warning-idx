import { Card } from '../components/Card';
import { Section } from '../components/Section';
import { StatusBadge } from '../components/StatusBadge';
import { RESTATEMENT_POS_LABELS } from '../content/narasi';
import {
  formatAuditor,
  formatNominal,
  formatPercent,
  formatSignedNominal,
  normalizeOpini,
} from '../lib/format';

export function Restatement({ data }) {
  const restatementRows = data.restatement.map((row) => {
    const selisih = row.restated_lk2023 - row.asli_lk2022;
    const selisihPersen =
      row.asli_lk2022 !== 0 ? (selisih / Math.abs(row.asli_lk2022)) * 100 : null;
    const isMaterial = selisihPersen !== null && Math.abs(selisihPersen) >= 10;
    return {
      ...row,
      label: RESTATEMENT_POS_LABELS[row.pos] || row.pos,
      selisih,
      selisihPersen,
      isMaterial,
    };
  });

  const maxAbsPct = Math.max(
    1,
    ...restatementRows.map((r) => Math.min(110, Math.abs(r.selisihPersen || 0)))
  );

  const pendapatanRow = restatementRows.find((r) => r.pos === 'pendapatan');
  const ekuitasRow = restatementRows.find((r) => r.pos === 'total_ekuitas');

  return (
    <Section
      id="restatement"
      eyebrow="Bukti Penyajian Kembali & Audit"
      title="Restatement INAF 2022 & Opini Auditor"
      subtitle="LK INAF 2023 menyajikan kembali angka 2022 hingga ekuitas berbalik negatif. Di tahun 2023 pula, INAF dan SRIL sama-sama menerima opini Wajar Dengan Pengecualian."
    >
      <div className="space-y-5">
        {/* INAF Restatement table */}
        <Card className="p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-4">
            <div>
              <h3 className="text-[15px] font-semibold text-navy tracking-tight">
                Penyajian Kembali (Restatement) Laporan Keuangan INAF 2022
              </h3>
              <p className="text-xs text-muted mt-0.5 leading-relaxed">
                Angka LK 2022 asli disandingkan dengan kolom pembanding restated di LK 2023 (dalam
                miliar Rp). Koreksi dengan |selisih %| ≥ 10% ditandai.
              </p>
            </div>
            {pendapatanRow && ekuitasRow && (
              <div className="flex flex-wrap gap-2 text-[11px]">
                <span className="px-3 py-1 rounded-full bg-up-soft/80 text-up font-medium num">
                  Pendapatan {formatPercent(pendapatanRow.selisihPersen)}
                </span>
                <span className="px-3 py-1 rounded-full bg-up-soft/80 text-up font-medium num">
                  Ekuitas {formatNominal(ekuitasRow.asli_lk2022, 'IDR')} →{' '}
                  {formatNominal(ekuitasRow.restated_lk2023, 'IDR')}
                </span>
              </div>
            )}
          </div>

          <div className="w-full max-w-full overflow-x-auto">
            <table className="min-w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-line/80">
                  <th scope="col" className="text-left pb-2.5 pr-3 pl-1 font-medium text-muted">
                    Pos Laporan Keuangan
                  </th>
                  <th scope="col" className="text-right pb-2.5 px-3 font-medium text-muted">
                    Asli (LK 2022)
                  </th>
                  <th scope="col" className="text-right pb-2.5 px-3 font-medium text-muted">
                    Restated (LK 2023)
                  </th>
                  <th scope="col" className="text-right pb-2.5 px-3 font-medium text-muted">
                    Selisih
                  </th>
                  <th scope="col" className="text-right pb-2.5 px-3 font-medium text-muted">
                    Selisih %
                  </th>
                  <th
                    scope="col"
                    className="hidden md:table-cell text-left pb-2.5 pl-3 pr-1 font-medium text-muted w-36"
                  >
                    Besaran Koreksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {restatementRows.map((row) => {
                  const barWidth = Math.min(
                    100,
                    (Math.abs(row.selisihPersen || 0) / maxAbsPct) * 100
                  );
                  const isNeg = (row.selisih || 0) < 0;
                  return (
                    <tr
                      key={row.pos}
                      className={`border-b border-line/45 hover:bg-page/35 transition-colors ${
                        row.isMaterial ? 'font-semibold text-ink' : 'text-muted'
                      }`}
                    >
                      <td className="py-2.5 pr-3 pl-1 whitespace-nowrap text-ink">{row.label}</td>
                      <td className="py-2.5 px-3 text-right num whitespace-nowrap">
                        {formatNominal(row.asli_lk2022, 'IDR')}
                      </td>
                      <td className="py-2.5 px-3 text-right num whitespace-nowrap">
                        {formatNominal(row.restated_lk2023, 'IDR')}
                      </td>
                      <td className="py-2.5 px-3 text-right num whitespace-nowrap">
                        {formatSignedNominal(row.selisih, 'IDR')}
                      </td>
                      <td className="py-2.5 px-3 text-right num whitespace-nowrap">
                        {row.isMaterial ? (
                          <span className="px-2 py-0.5 rounded-full bg-up-soft/85 text-up font-semibold">
                            {formatPercent(row.selisihPersen)}
                          </span>
                        ) : (
                          <span>{formatPercent(row.selisihPersen)}</span>
                        )}
                      </td>
                      <td className="hidden md:table-cell py-2.5 pl-3 pr-1 align-middle">
                        <div className="h-1.5 w-full rounded-full bg-page overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              row.isMaterial
                                ? 'bg-up/85'
                                : isNeg
                                ? 'bg-muted/45'
                                : 'bg-teal/65'
                            }`}
                            style={{ width: `${Math.max(5, barWidth)}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Auditor opinion grid */}
        <Card className="p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-[15px] font-semibold text-navy tracking-tight">
              Opini Auditor Independen &amp; Kantor Akuntan Publik (2019–2023)
            </h3>
            <p className="text-xs text-muted mt-0.5 leading-relaxed">
              Istilah &quot;Wajar Tanpa Modifikasian&quot; diseragamkan menjadi &quot;Wajar Tanpa
              Pengecualian&quot;. Nama KAP dicantumkan di bawah tiap opini.
            </p>
          </div>

          <div className="w-full max-w-full overflow-x-auto">
            <table className="min-w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-line/80">
                  <th scope="col" className="text-left pb-2.5 pr-3 pl-1 font-medium text-muted">
                    Emiten
                  </th>
                  {data.opiniYears.map((tahun) => (
                    <th
                      key={tahun}
                      scope="col"
                      className="text-left pb-2.5 px-3 font-medium text-muted num"
                    >
                      {tahun}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.emiten.map((emiten) => (
                  <tr
                    key={emiten.kode}
                    className="border-b border-line/45 hover:bg-page/30 transition-colors"
                  >
                    <th
                      scope="row"
                      className="py-3.5 pr-3 pl-1 text-left align-top whitespace-nowrap bg-white sticky left-0 z-10"
                    >
                      <span className="block font-semibold text-navy text-[13px]">{emiten.kode}</span>
                      <span className="block text-[11px] font-normal text-muted">
                        {emiten.peran === 'kasus' ? 'Kasus' : 'Pembanding'}
                      </span>
                    </th>
                    {data.opiniYears.map((tahun) => {
                      const rec = data.opiniByKodeTahun[`${emiten.kode}_${tahun}`];
                      const opiniNorm = normalizeOpini(rec?.opini);
                      const kap = formatAuditor(rec?.auditor);

                      return (
                        <td key={tahun} className="py-3.5 px-3 align-top min-w-[180px]">
                          <StatusBadge
                            status={opiniNorm}
                            size="xs"
                            className="whitespace-nowrap"
                          />
                          <p className="text-[11px] text-muted mt-1.5 leading-snug">
                            {kap}
                          </p>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </Section>
  );
}
