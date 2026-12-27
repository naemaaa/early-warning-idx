export function Card({ children, className = '', as: Tag = 'div', ...props }) {
  return (
    <Tag
      className={`min-w-0 bg-white/95 border border-line/70 rounded-[24px] shadow-[0_2px_20px_-4px_rgba(27,43,72,0.045)] ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function CardTitle({ title, hint, right }) {
  return (
    <div className="flex items-start justify-between gap-3 mb-4">
      <div className="min-w-0">
        <h3 className="text-[15px] font-semibold text-navy tracking-tight">{title}</h3>
        {hint && <p className="text-xs text-muted mt-0.5 leading-relaxed">{hint}</p>}
      </div>
      {right}
    </div>
  );
}
