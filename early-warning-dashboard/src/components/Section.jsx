export function Section({ id, eyebrow, title, subtitle, action, children, className = '' }) {
  return (
    <section id={id} className={`min-w-0 pt-14 sm:pt-18 scroll-mt-20 ${className}`}>
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
        <div className="max-w-2xl min-w-0">
          {eyebrow && (
            <p className="text-xs font-medium text-brand/90 mb-1.5">{eyebrow}</p>
          )}
          <h2 className="text-xl sm:text-[24px] leading-snug font-semibold text-navy tracking-[-0.018em]">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[13.5px] text-muted mt-1.5 leading-relaxed">{subtitle}</p>
          )}
        </div>
        {action && <div className="shrink-0 max-w-full">{action}</div>}
      </header>
      {children}
    </section>
  );
}
