import { useEffect, useMemo, useState } from 'react';

export function useData() {
  const [raw, setRaw] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const res = await fetch(`${import.meta.env.BASE_URL}early_warning.json`);
        if (!res.ok) {
          throw new Error(`Gagal memuat data (HTTP ${res.status})`);
        }
        const json = await res.json();
        if (active) {
          setRaw(json);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memuat data.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const indexed = useMemo(() => {
    if (!raw) return null;

    const emitenOrdered = [
      ...raw.emiten.filter((e) => e.peran === 'kasus'),
      ...raw.emiten.filter((e) => e.peran !== 'kasus'),
    ];

    const emitenMap = {};
    for (const e of raw.emiten) {
      emitenMap[e.kode] = e;
    }

    const yearsSet = new Set();
    const skorByKode = {};
    const skorByKodeTahun = {};
    for (const s of raw.skor) {
      yearsSet.add(s.tahun);
      if (!skorByKode[s.kode]) skorByKode[s.kode] = [];
      skorByKode[s.kode].push(s);
      skorByKodeTahun[`${s.kode}_${s.tahun}`] = s;
    }
    for (const k of Object.keys(skorByKode)) {
      skorByKode[k].sort((a, b) => a.tahun - b.tahun);
    }

    const keuanganByKode = {};
    const keuanganByKodeTahun = {};
    for (const row of raw.keuangan) {
      yearsSet.add(row.tahun);
      if (!keuanganByKode[row.kode]) keuanganByKode[row.kode] = [];
      keuanganByKode[row.kode].push(row);
      keuanganByKodeTahun[`${row.kode}_${row.tahun}`] = row;
    }
    for (const k of Object.keys(keuanganByKode)) {
      keuanganByKode[k].sort((a, b) => a.tahun - b.tahun);
    }

    const years = Array.from(yearsSet).sort((a, b) => a - b);

    const byTahun = {};
    for (const y of years) {
      byTahun[y] = {
        skor: raw.skor.filter((s) => s.tahun === y),
        keuangan: raw.keuangan.filter((k) => k.tahun === y),
      };
    }

    const kejadianByKode = {};
    for (const ev of raw.kejadian) {
      if (!kejadianByKode[ev.kode]) kejadianByKode[ev.kode] = [];
      kejadianByKode[ev.kode].push(ev);
    }
    for (const k of Object.keys(kejadianByKode)) {
      kejadianByKode[k].sort((a, b) => a.tahun - b.tahun);
    }

    const opiniByKodeTahun = {};
    const opiniYearsSet = new Set();
    for (const op of raw.opini_auditor) {
      opiniYearsSet.add(op.tahun);
      opiniByKodeTahun[`${op.kode}_${op.tahun}`] = op;
    }
    const opiniYears = Array.from(opiniYearsSet).sort((a, b) => a - b);

    const byKode = {};
    for (const e of raw.emiten) {
      byKode[e.kode] = {
        emiten: e,
        skor: skorByKode[e.kode] || [],
        keuangan: keuanganByKode[e.kode] || [],
        kejadian: kejadianByKode[e.kode] || [],
      };
    }

    // Hero KPIs computed from JSON (FR-10)
    const leadTimes = ['WSKT', 'WIKA']
      .map((kode) => {
        const firstEvent = (kejadianByKode[kode] || [])[0]?.tahun;
        const firstDanger = (skorByKode[kode] || []).find((s) => s.status_z === 'Bahaya')?.tahun;
        if (firstEvent != null && firstDanger != null) {
          return firstEvent - firstDanger;
        }
        return null;
      })
      .filter((v) => v != null);
    const tahunLebihAwal = leadTimes.length > 0 ? Math.max(...leadTimes) : 0;

    const kasusEmiten = emitenOrdered.filter((e) => e.peran === 'kasus');
    const kasusTertangkap = kasusEmiten.filter((e) => {
      const firstEvent = (kejadianByKode[e.kode] || [])[0]?.tahun;
      if (firstEvent == null) return false;
      return (skorByKode[e.kode] || []).some(
        (s) => s.tahun < firstEvent && (s.status_z === 'Bahaya' || s.status_m === 'Waspada')
      );
    }).length;

    const pembandingEmiten = emitenOrdered.filter((e) => e.peran === 'pembanding');
    const salahAlarmList = pembandingEmiten.filter((e) =>
      (skorByKode[e.kode] || []).some(
        (s) => s.status_z === 'Bahaya' || s.status_m === 'Waspada'
      )
    );

    const kpis = {
      leadKodes: ['WSKT', 'WIKA'],
      kasusKodes: kasusEmiten.map((e) => e.kode),
      pembandingKodes: pembandingEmiten.map((e) => e.kode),
      tahunLebihAwal,
      kasusTertangkap,
      totalKasus: kasusEmiten.length,
      salahAlarmCount: salahAlarmList.length,
      salahAlarmKodes: salahAlarmList.map((e) => e.kode),
    };

    // Per-emiten signal summary with transient vs sustained Z-Bahaya distinction:
    // If an early Z-Bahaya is followed by >=2 consecutive non-Bahaya years (e.g. INAF 2018 -> 2019..2021 Abu-abu),
    // track transientZ separately from sustainedZ so lead-time summaries stay faithful to the financial trajectory.
    const signals = {};
    for (const e of emitenOrdered) {
      const sk = skorByKode[e.kode] || [];
      const ev = kejadianByKode[e.kode] || [];
      const firstEvent = ev[0] || null;
      const preEventScores = firstEvent ? sk.filter((s) => s.tahun < firstEvent.tahun) : sk;

      const firstZ = preEventScores.find((s) => s.status_z === 'Bahaya')?.tahun ?? null;
      const firstM = preEventScores.find((s) => s.status_m === 'Waspada')?.tahun ?? null;

      let sustainedZ = null;
      let transientZ = null;
      for (let i = 0; i < preEventScores.length; i++) {
        if (preEventScores[i].status_z === 'Bahaya') {
          let recoveryStreak = 0;
          let maxRecoveryStreak = 0;
          for (let j = i + 1; j < preEventScores.length; j++) {
            if (preEventScores[j].status_z !== 'Bahaya') {
              recoveryStreak++;
              if (recoveryStreak > maxRecoveryStreak) maxRecoveryStreak = recoveryStreak;
            } else {
              recoveryStreak = 0;
            }
          }
          if (maxRecoveryStreak >= 2) {
            if (transientZ === null) transientZ = preEventScores[i].tahun;
          } else {
            sustainedZ = preEventScores[i].tahun;
            break;
          }
        }
      }

      const effectiveZ = sustainedZ ?? firstZ;
      const candidates = [effectiveZ, firstM].filter((v) => v != null);
      const primaryYear = candidates.length ? Math.min(...candidates) : null;
      const primaryModel =
        primaryYear == null
          ? null
          : effectiveZ === primaryYear && firstM === primaryYear
          ? 'Z & M'
          : firstM === primaryYear
          ? 'M'
          : 'Z';

      const zAlarmYears = sk.filter((s) => s.status_z === 'Bahaya').map((s) => s.tahun);
      const mAlarmYears = sk.filter((s) => s.status_m === 'Waspada').map((s) => s.tahun);

      signals[e.kode] = {
        firstZ,
        sustainedZ,
        transientZ,
        firstM,
        primaryYear,
        primaryModel,
        zAlarmYears,
        mAlarmYears,
        firstEvent,
        lead: firstEvent && primaryYear != null ? firstEvent.tahun - primaryYear : null,
        leadSustainedZ: firstEvent && sustainedZ != null ? firstEvent.tahun - sustainedZ : null,
        leadM: firstEvent && firstM != null ? firstEvent.tahun - firstM : null,
        first: sk[0] || null,
        last: sk[sk.length - 1] || null,
      };
    }

    const sektors = Array.from(new Set(emitenOrdered.map((e) => e.sektor)));

    return {
      raw,
      meta: raw.meta,
      emiten: emitenOrdered,
      emitenMap,
      sektors,
      years,
      opiniYears,
      kejadian: raw.kejadian,
      kejadianByKode,
      byKode,
      byTahun,
      skorByKode,
      skorByKodeTahun,
      keuanganByKode,
      keuanganByKodeTahun,
      opiniByKodeTahun,
      restatement: raw.restatement_inaf_2022,
      kpis,
      signals,
    };
  }, [raw]);

  return { data: indexed, loading, error };
}
