import { useState } from 'react';

function Star({ filled, size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"
        className={filled ? 'fill-amber-400' : 'fill-slate-300 dark:fill-slate-700'}
      />
    </svg>
  );
}

// Clickable 1-5 star input. Pass readOnly to only display a rating.
export default function StarRating({ value = 0, onChange, readOnly = false, size = 22 }) {
  const [hover, setHover] = useState(0);
  const shown = hover || Math.round(value);

  if (readOnly) {
    return (
      <span className="inline-flex" aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} filled={n <= shown} size={size} />
        ))}
      </span>
    );
  }

  return (
    <span className="inline-flex" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          onClick={() => onChange?.(n)}
          onMouseEnter={() => setHover(n)}
          className="rounded p-0.5 transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <Star filled={n <= shown} size={size} />
        </button>
      ))}
    </span>
  );
}
