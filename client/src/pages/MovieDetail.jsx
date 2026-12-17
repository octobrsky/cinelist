import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { errorMessage, movieApi, reviewApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../context/WatchlistContext';
import { useToast } from '../context/ToastContext';
import { ErrorMessage, Spinner } from '../components/Feedback';
import StatusToggle from '../components/StatusToggle';
import StarRating from '../components/StarRating';
import ReviewForm from '../components/ReviewForm';
import ReviewCard from '../components/ReviewCard';
import { PosterPlaceholder } from '../components/MovieCard';
import { imageUrl, runtime, year } from '../utils/format';

function WatchlistControls({ movie }) {
  const { user } = useAuth();
  const { getEntry, add, setStatus, remove } = useWatchlist();
  const toast = useToast();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const entry = user ? getEntry(movie.id) : null;

  const run = async (fn, message) => {
    setBusy(true);
    try {
      await fn();
      if (message) toast(message);
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  if (!user) {
    return (
      <Link to="/login" state={{ from: location.pathname }} className="btn-primary">
        Log in to add to your watchlist
      </Link>
    );
  }
  if (!entry) {
    return (
      <div className="flex flex-wrap gap-2">
        <button className="btn-primary" disabled={busy} onClick={() => run(() => add(movie.id), 'Added to your watchlist.')}>
          + Watchlist
        </button>
        <button
          className="btn-secondary"
          disabled={busy}
          onClick={() => run(() => add(movie.id, 'watched'), 'Marked as watched.')}
        >
          ✓ I've watched it
        </button>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <StatusToggle
        status={entry.status}
        disabled={busy}
        onChange={(s) => run(() => setStatus(entry.id, s), s === 'watched' ? 'Marked as watched.' : 'Moved to Want to Watch.')}
      />
      <button
        className="btn-ghost text-red-600 dark:text-red-400"
        disabled={busy}
        onClick={() => run(() => remove(entry.id), 'Removed from your watchlist.')}
      >
        Remove
      </button>
    </div>
  );
}

export default function MovieDetail() {
  const { id } = useParams();
  const movieId = Number(id);
  const { user } = useAuth();
  const toast = useToast();
  const location = useLocation();

  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReviews = useCallback(async () => {
    const [list, details] = await Promise.all([movieApi.reviews(movieId), movieApi.details(movieId)]);
    setReviews(list);
    setMovie(details); // refresh the CineList average
  }, [movieId]);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    Promise.all([movieApi.details(movieId), movieApi.reviews(movieId)])
      .then(([m, r]) => {
        setMovie(m);
        setReviews(r);
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [movieId]);

  useEffect(() => {
    load();
    window.scrollTo(0, 0);
  }, [load]);

  if (loading) return <Spinner />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;
  if (!movie) return null;

  const myReview = user ? reviews.find((r) => r.user.id === user.id) : null;
  const poster = imageUrl(movie.posterPath, 'w500');
  const backdrop = imageUrl(movie.backdropPath, 'w1280');

  // Throw a readable message so ReviewForm can show it
  const guard = async (fn) => {
    try {
      return await fn();
    } catch (err) {
      throw new Error(errorMessage(err));
    }
  };

  const createReview = (rating, text) =>
    guard(async () => {
      await reviewApi.create(movieId, rating, text);
      await loadReviews();
      toast('Your review is posted.');
    });

  const updateReview = (reviewId, rating, text) =>
    guard(async () => {
      await reviewApi.update(reviewId, rating, text);
      await loadReviews();
      toast('Review updated.');
    });

  const deleteReview = async (reviewId) => {
    if (!window.confirm('Delete your review?')) return;
    try {
      await reviewApi.remove(reviewId);
      await loadReviews();
      toast('Review deleted.', 'info');
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-10">
      <section className="relative -mx-4 overflow-hidden px-4 py-8 sm:mx-0 sm:rounded-2xl sm:px-8">
        {backdrop && (
          <img src={backdrop} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-20 blur-sm" />
        )}
        <div className="flex flex-col gap-8 md:flex-row">
          <div className="mx-auto w-56 shrink-0 overflow-hidden rounded-xl shadow-xl md:mx-0 md:w-64">
            <div className="aspect-[2/3]">
              {poster ? (
                <img src={poster} alt={`${movie.title} poster`} className="h-full w-full object-cover" />
              ) : (
                <PosterPlaceholder title={movie.title} />
              )}
            </div>
          </div>

          <div className="flex-1 space-y-4">
            <div>
              <h1 className="text-3xl font-extrabold sm:text-4xl">
                {movie.title} <span className="font-normal text-slate-500">({year(movie.releaseDate)})</span>
              </h1>
              {movie.tagline && <p className="mt-1 italic text-slate-500">{movie.tagline}</p>}
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300">
              {[runtime(movie.runtime), movie.genres.join(', ')].filter(Boolean).join(' · ')}
            </p>

            <div className="flex flex-wrap gap-4">
              <div className="card px-4 py-2">
                <p className="text-xs uppercase tracking-wide text-slate-500">TMDB score</p>
                <p className="text-xl font-bold">
                  {movie.voteAverage ? `${movie.voteAverage.toFixed(1)} / 10` : '—'}
                </p>
              </div>
              <div className="card px-4 py-2">
                <p className="text-xs uppercase tracking-wide text-slate-500">CineList users</p>
                {movie.cinelistRating.count ? (
                  <p className="flex items-center gap-2 text-xl font-bold">
                    {movie.cinelistRating.average.toFixed(1)}
                    <StarRating value={movie.cinelistRating.average} readOnly size={16} />
                    <span className="text-xs font-normal text-slate-500">
                      ({movie.cinelistRating.count})
                    </span>
                  </p>
                ) : (
                  <p className="text-sm text-slate-500">No ratings yet</p>
                )}
              </div>
            </div>

            <WatchlistControls movie={movie} />

            <div>
              <h2 className="mb-1 text-lg font-bold">Overview</h2>
              <p className="leading-relaxed text-slate-700 dark:text-slate-300">
                {movie.overview || 'No overview available.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {movie.cast.length > 0 && (
        <section>
          <h2 className="section-title">Top cast</h2>
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">
            {movie.cast.map((c) => (
              <div key={c.id} className="text-center">
                <div className="mx-auto mb-2 h-20 w-20 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  {c.profilePath && (
                    <img src={imageUrl(c.profilePath, 'w185')} alt={c.name} className="h-full w-full object-cover" loading="lazy" />
                  )}
                </div>
                <p className="text-sm font-semibold">{c.name}</p>
                <p className="text-xs text-slate-500">{c.character}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="max-w-3xl">
        <h2 className="section-title">
          Reviews <span className="text-base font-normal text-slate-500">({reviews.length})</span>
        </h2>

        <div className="mb-6">
          {!user && (
            <p className="card p-4 text-sm">
              <Link to="/login" state={{ from: location.pathname }} className="font-semibold text-brand-600 hover:underline">
                Log in
              </Link>{' '}
              to rate and review this movie.
            </p>
          )}
          {user && !myReview && <ReviewForm onSubmit={createReview} />}
        </div>

        <div className="space-y-4">
          {reviews.length === 0 && <p className="text-slate-500">No reviews yet. Be the first!</p>}
          {reviews.map((r) => (
            <ReviewCard
              key={r.id}
              review={r}
              isOwner={user?.id === r.user.id}
              onUpdate={updateReview}
              onDelete={deleteReview}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
