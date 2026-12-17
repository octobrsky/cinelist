import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { movieApi } from '../api/client';
import { imageUrl, year } from '../utils/format';

// Search input with a 400 ms debounce and a dropdown of suggestions
export default function SearchBar({ onDone }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const boxRef = useRef(null);

  // Debounced suggestions
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      movieApi
        .search(q)
        .then((data) => setResults(data.results.slice(0, 6)))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  // Close the dropdown when clicking outside
  useEffect(() => {
    const onClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const finish = () => {
    setOpen(false);
    setQuery('');
    onDone?.();
  };

  const submit = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    navigate(`/search?q=${encodeURIComponent(q)}`);
    finish();
  };

  return (
    <div ref={boxRef} className="relative w-full">
      <form onSubmit={submit} role="search">
        <input
          type="text"
          inputMode="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
          placeholder="Search movies..."
          aria-label="Search movies"
          className="input pr-9"
        />
        <svg
          className="pointer-events-none absolute right-3 top-2.5 text-slate-400"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </form>

      {open && query.trim().length >= 2 && (
        <div className="card absolute left-0 right-0 top-full z-40 mt-1 overflow-hidden shadow-xl">
          {loading && <p className="px-3 py-2 text-sm text-slate-500">Searching...</p>}
          {!loading && results.length === 0 && (
            <p className="px-3 py-2 text-sm text-slate-500">No movies found.</p>
          )}
          {!loading &&
            results.map((m) => (
              <Link
                key={m.id}
                to={`/movie/${m.id}`}
                onClick={finish}
                className="flex items-center gap-3 px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {imageUrl(m.posterPath, 'w92') ? (
                  <img src={imageUrl(m.posterPath, 'w92')} alt="" className="h-12 w-8 rounded object-cover" />
                ) : (
                  <span className="h-12 w-8 rounded bg-slate-200 dark:bg-slate-800" />
                )}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{m.title}</span>
                  <span className="text-xs text-slate-500">{year(m.releaseDate)}</span>
                </span>
              </Link>
            ))}
          {!loading && results.length > 0 && (
            <button
              onClick={submit}
              className="block w-full border-t border-slate-200 px-3 py-2 text-left text-sm font-medium text-brand-600 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800"
            >
              See all results for "{query.trim()}"
            </button>
          )}
        </div>
      )}
    </div>
  );
}
