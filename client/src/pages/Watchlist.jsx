import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { errorMessage, watchlistApi } from '../api/client';
import { useWatchlist } from '../context/WatchlistContext';
import { useToast } from '../context/ToastContext';
import FilterBar from '../components/FilterBar';
import StatusToggle from '../components/StatusToggle';
import { ErrorMessage, Spinner } from '../components/Feedback';
import { PosterPlaceholder } from '../components/MovieCard';
import { imageUrl, shortDate, year } from '../utils/format';

function WatchlistRow({ item, onStatus, onRemove }) {
  const [busy, setBusy] = useState(false);
  const run = async (fn) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };
  const poster = imageUrl(item.posterPath, 'w154');

  return (
    <li className="card flex gap-4 p-3">
      <Link to={`/movie/${item.movieId}`} className="h-24 w-16 shrink-0 overflow-hidden rounded-md">
        {poster ? <img src={poster} alt="" className="h-full w-full object-cover" /> : <PosterPlaceholder title="" />}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <Link to={`/movie/${item.movieId}`} className="font-semibold hover:underline">
            {item.title}
          </Link>{' '}
          <span className="text-sm text-slate-500">({year(item.releaseDate)})</span>
          <div className="mt-1 flex flex-wrap gap-1">
            {item.genres.slice(0, 3).map((g) => (
              <span key={g} className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {g}
              </span>
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            ★ {item.voteAverage?.toFixed(1) || '—'} · added {shortDate(item.addedAt)}
            {item.watchedAt && ` · watched ${shortDate(item.watchedAt)}`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <StatusToggle status={item.status} disabled={busy} onChange={(s) => run(() => onStatus(item, s))} />
          <button
            className="btn-ghost px-2 text-red-600 dark:text-red-400"
            disabled={busy}
            onClick={() => run(() => onRemove(item))}
            aria-label={`Remove ${item.title}`}
            title="Remove"
          >
            ✕
          </button>
        </div>
      </div>
    </li>
  );
}

export default function Watchlist() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') === 'watched' ? 'watched' : 'want';
  const genre = params.get('genre') || '';
  const sort = params.get('sort') || 'added';

  const { items: allItems, setStatus, remove } = useWatchlist();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const update = (changes) => {
    const next = { status, genre, sort, ...changes };
    Object.keys(next).forEach((k) => !next[k] && delete next[k]);
    setParams(next);
  };

  const load = useCallback(() => {
    setError('');
    return Promise.all([watchlistApi.list({ status, genre: genre || undefined, sort }), watchlistApi.genres()])
      .then(([list, g]) => {
        setItems(list);
        setGenres(g);
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [status, genre, sort]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  const changeStatus = async (item, s) => {
    try {
      await setStatus(item.id, s);
      toast(s === 'watched' ? `"${item.title}" marked as watched.` : `"${item.title}" moved to Want to Watch.`);
      await load();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };

  const removeItem = async (item) => {
    try {
      await remove(item.id);
      toast(`"${item.title}" removed.`, 'info');
      await load();
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };

  const counts = {
    want: allItems.filter((i) => i.status === 'want').length,
    watched: allItems.filter((i) => i.status === 'watched').length,
  };

  const tab = (value, label) => (
    <button
      role="tab"
      aria-selected={status === value}
      onClick={() => update({ status: value })}
      className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
        status === value
          ? 'bg-brand-600 text-white'
          : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800'
      }`}
    >
      {label} <span className="opacity-75">({counts[value]})</span>
    </button>
  );

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-6 text-3xl font-extrabold">My Watchlist</h1>

      <div className="mb-4 flex gap-2" role="tablist">
        {tab('want', 'Want to Watch')}
        {tab('watched', 'Watched')}
      </div>

      <FilterBar
        genres={genres}
        genre={genre}
        sort={sort}
        onGenre={(g) => update({ genre: g })}
        onSort={(s) => update({ sort: s })}
      />

      <div className="mt-6">
        {loading && <Spinner />}
        {!loading && error && <ErrorMessage message={error} onRetry={load} />}
        {!loading && !error && items.length === 0 && (
          <div className="card p-10 text-center">
            <p className="text-slate-500">
              {genre
                ? `No ${genre} movies in this list.`
                : status === 'want'
                  ? 'Your watchlist is empty.'
                  : "You haven't marked any movie as watched yet."}
            </p>
            <Link to="/" className="btn-primary mt-4">
              Discover movies
            </Link>
          </div>
        )}
        {!loading && !error && items.length > 0 && (
          <ul className="space-y-3">
            {items.map((item) => (
              <WatchlistRow key={item.id} item={item} onStatus={changeStatus} onRemove={removeItem} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
