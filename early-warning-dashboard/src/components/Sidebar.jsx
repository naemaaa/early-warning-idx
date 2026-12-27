export const NAV_ITEMS = [
  { id: 'ringkasan', label: 'Ringkasan' },
  { id: 'emiten', label: 'Emiten' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'bedah-emiten', label: 'Bedah Emiten' },
  { id: 'restatement', label: 'Restatement' },
  { id: 'metode', label: 'Metode' },
];

export function Navbar({ active }) {
  return (
    <header className="sticky top-0 z-40 w-full pt-3 pb-2 px-3 sm:px-6 pointer-events-none">
      <div className="max-w-[1120px] mx-auto flex items-center justify-between gap-3 rounded-full bg-white/85 backdrop-blur-xl border border-white/90 ring-1 ring-navy/[0.06] shadow-[0_8px_30px_-8px_rgba(27,43,72,0.08)] px-3.5 sm:px-5 h-13 pointer-events-auto">
        <a
          href="#ringkasan"
          className="flex items-center gap-2.5 shrink-0 pr-1 group"
        >
          <span
            className="grid place-items-center w-7 h-7 rounded-full bg-brand-soft text-brand group-hover:bg-brand group-hover:text-white transition-colors"
            aria-hidden="true"
          >
            <svg viewBox="0 0 20 20" className="w-3.5 h-3.5" fill="none">
              <path
                d="M3 13.5L7.5 8.5L11 11L17 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="17" cy="5" r="2" fill="currentColor" />
            </svg>
          </span>
          <span className="text-[13px] font-semibold text-navy tracking-tight hidden sm:inline">
            Early Warning <span className="text-muted font-normal">IDX</span>
          </span>
        </a>

        <nav
          aria-label="Navigasi bagian"
          className="flex-1 sm:flex-initial min-w-0 overflow-x-auto no-scrollbar"
        >
          <ul className="flex items-center gap-0.5 sm:gap-1 w-max mx-auto">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`block px-3 py-1.5 rounded-full text-xs transition-all duration-200 whitespace-nowrap ${
                      isActive
                        ? 'bg-brand-soft text-brand font-semibold'
                        : 'text-muted hover:text-navy hover:bg-page/80 font-medium'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] text-muted shrink-0 pl-1 num">
          <span className="w-1.5 h-1.5 rounded-full bg-teal" />
          2018–2023
        </span>
      </div>
    </header>
  );
}
