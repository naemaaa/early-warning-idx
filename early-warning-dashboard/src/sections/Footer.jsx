import { ExternalLink } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../content/narasi';

export function Footer({ meta }) {
  const links = [
    { label: 'LinkedIn', href: PORTFOLIO_CONFIG.links.linkedin },
    { label: 'GitHub', href: PORTFOLIO_CONFIG.links.github },
    { label: 'Portfolio', href: PORTFOLIO_CONFIG.links.portfolio },
    { label: 'Repository', href: PORTFOLIO_CONFIG.links.repo },
  ];

  return (
    <footer className="mt-12 border-t border-line/70 bg-white/60">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-line/60">
          <div>
            <p className="text-sm font-semibold text-navy">
              {PORTFOLIO_CONFIG.ownerName}
            </p>
            <p className="text-xs text-muted mt-0.5">
              {PORTFOLIO_CONFIG.ownerRole}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {links.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.href === '#' ? undefined : '_blank'}
                rel={item.href === '#' ? undefined : 'noreferrer'}
                className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-brand px-3 py-1.5 rounded-full bg-white border border-line/80 hover:border-brand/30 transition-colors"
              >
                <span>{item.label}</span>
                <ExternalLink className="w-3 h-3 opacity-60" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-muted">
          <p>{PORTFOLIO_CONFIG.disclaimer}</p>
          <p className="shrink-0 num">
            Data diperbarui: {meta?.diperbarui || '2026-12-02'}
          </p>
        </div>
      </div>
    </footer>
  );
}
