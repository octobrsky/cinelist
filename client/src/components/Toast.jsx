const STYLES = {
  success: 'border-emerald-500/40 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100',
  error: 'border-red-500/40 bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-100',
  info: 'border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100',
};

export default function Toast({ message, type = 'info', onClose }) {
  return (
    <div
      role="status"
      className={`pointer-events-auto flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg ${STYLES[type] || STYLES.info}`}
    >
      <span>{message}</span>
      <button onClick={onClose} aria-label="Close" className="opacity-60 hover:opacity-100">
        ✕
      </button>
    </div>
  );
}
