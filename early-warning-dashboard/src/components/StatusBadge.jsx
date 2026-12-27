import { getStatusStyle } from '../lib/format';

export function StatusBadge({ status, label, prefix, size = 'sm', className = '' }) {
  const style = getStatusStyle(status);
  const displayLabel = label || status || 'Tidak ada data';
  const padding = size === 'xs' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${padding} ${style.bgClass} ${style.textClass} ${className}`}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: style.colorHex }}
        aria-hidden="true"
      />
      {prefix && <span className="opacity-70 font-normal">{prefix}</span>}
      <span>{displayLabel}</span>
    </span>
  );
}
