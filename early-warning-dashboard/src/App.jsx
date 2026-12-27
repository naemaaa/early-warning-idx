import { useEffect, useState } from 'react';
import { useData } from './data/useData';
import { Navbar, NAV_ITEMS } from './components/Navbar';
import { Hero } from './sections/Hero';
import { RiskCards } from './sections/RiskCards';
import { Timeline } from './sections/Timeline';
import { DeepDive } from './sections/DeepDive';
import { Restatement } from './sections/Restatement';
import { Method } from './sections/Method';
import { Footer } from './sections/Footer';

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-page overflow-x-clip">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 pt-6 space-y-6">
        <div className="h-13 w-full bg-white/80 rounded-full animate-pulse" />
        <div className="h-9 w-96 max-w-full bg-line/70 rounded-xl animate-pulse" />
        <div className="h-52 bg-white/90 rounded-[24px] animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-56 bg-white/90 rounded-[24px] animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const { data, loading, error } = useData();
  const [selectedKode, setSelectedKode] = useState('SRIL');
  const [activeSection, setActiveSection] = useState('ringkasan');

  useEffect(() => {
    if (!data) return;
    const elements = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [data]);

  const handleSelectEmiten = (kode) => {
    setSelectedKode(kode);
    const el = document.getElementById('bedah-emiten');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-line/80 rounded-[24px] p-6 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-navy">Gagal Memuat Data</h1>
          <p className="text-sm text-muted mt-2">
            {error || 'File early_warning.json tidak dapat dibaca.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 text-xs font-medium rounded-full bg-brand text-white hover:bg-navy transition-colors"
          >
            Muat Ulang Halaman
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col">
      <Navbar active={activeSection} />

      <main className="flex-1 min-w-0 w-full max-w-[1120px] mx-auto px-4 sm:px-6 pb-12">
        <Hero data={data} onSelectEmiten={handleSelectEmiten} />

        <RiskCards
          data={data}
          selectedKode={selectedKode}
          onSelectEmiten={handleSelectEmiten}
        />

        <Timeline data={data} onSelectEmiten={handleSelectEmiten} />

        <DeepDive
          data={data}
          selectedKode={selectedKode}
          onSelectEmiten={setSelectedKode}
        />

        <Restatement data={data} />

        <Method data={data} />
      </main>

      <Footer meta={data.meta} />
    </div>
  );
}
