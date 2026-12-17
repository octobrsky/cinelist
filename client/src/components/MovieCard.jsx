import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../context/WatchlistContext';
import { useToast } from '../context/ToastContext';
import { errorMessage } from '../api/client';
import { imageUrl, year } from '../utils/format';

export function PosterPlaceholder({ title }) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-slate-200 p-3 text-center text-xs font-medium text-slate-500 dark:bg-slate-800">
      {title}
    </div>
  );
}

// Poster, title, year, rating badge and a quick "add to watchlist" button
export default function MovieCard({ movie }) {
  const { user } = useAuth();
  const { getEntry, add } = useWatchlist();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);

  const entry = user ? getEntry(movie.id) : null;
  const poster = imageUrl(movie.posterPath);

  const quickAdd = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }
    setBusy(true);
    try {
      await add(movie.id);
      toast(`"${movie.title}" added to your watchlist.`);
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Link
      to={`/movie/${movie.id}`}
      className="group relative block overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg dark:bg-slate-900 dark:ring-slate-800"
    >
      <div className="aspect-[2/3] overflow-hidden">
        {poster ? (
          <img
            src={poster}
            alt={`${movie.title} poster`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <PosterPlaceholder title={movie.title} />
        )}
      </div>

      {movie.voteAverage > 0 && (
        <span className="absolute left-2 top-2 rounded-md bg-black/75 px-1.5 py-0.5 text-xs font-bold text-amber-300">
          ★ {movie.voteAverage.toFixed(1)}
        </span>
      )}

      <button
        onClick={quickAdd}
        disabled={busy || Boolean(entry)}
        title={entry ? 'In your watchlist' : 'Add to watchlist'}
        aria-label={entry ? 'In your watchlist' : `Add ${movie.title} to watchlist`}
        className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full text-lg font-bold shadow transition ${
          entry
            ? 'bg-emerald-600 text-white'
            : 'bg-white/90 text-slate-900 hover:bg-brand-600 hover:text-white'
        }`}
      >
        {entry ? '✓' : '+'}
      </button>

      <div className="p-3">
        <h3 className="truncate text-sm font-semibold" title={movie.title}>
          {movie.title}
        </h3>
        <p className="text-xs text-slate-500">{year(movie.releaseDate)}</p>
      </div>
    </Link>
  );
}
