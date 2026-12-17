// Switch a watchlist entry between "Want to Watch" and "Watched"
export default function StatusToggle({ status, onChange, disabled = false }) {
  const options = [
    { value: 'want', label: 'Want to Watch' },
    { value: 'watched', label: 'Watched' },
  ];
  return (
    <div
      role="group"
      aria-label="Watch status"
      className="inline-flex rounded-lg border border-slate-300 p-0.5 dark:border-slate-700"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          disabled={disabled}
          aria-pressed={status === o.value}
          onClick={() => status !== o.value && onChange(o.value)}
          className={`rounded-md px-3 py-1 text-xs font-semibold transition disabled:opacity-60 ${
            status === o.value
              ? o.value === 'watched'
                ? 'bg-emerald-600 text-white'
                : 'bg-brand-600 text-white'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
