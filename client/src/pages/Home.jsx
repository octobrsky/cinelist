import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { errorMessage, movieApi } from '../api/client';
import MovieGrid from '../components/MovieGrid';
import Pagination from '../components/Pagination';
import { ErrorMessage } from '../components/Feedback';
import { useAuth } from '../context/AuthContext';

// Loads one list of movies and tracks loading / error state
function useMovieList(loader, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: '' }));
    loader()
      .then((data) => alive && setState({ data, loading: false, error: '' }))
      .catch((err) => alive && setState({ data: null, loading: false, error: errorMessage(err) }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadKey]);

  return { ...state, reload: () => setReloadKey((k) => k + 1) };
}

function GenreChips({ genres, active, onPick }) {
  const chip = (selected) =>
    `shrink-0 rounded-full border px-3 py-1 text-sm font-medium transition ${
      selected
        ? 'border-brand-600 bg-brand-600 text-white'
        : 'border-slate-300 hover:border-brand-500 hover:text-brand-600 dark:border-slate-700'
    }`;
  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
      <button className={chip(!active)} onClick={() => onPick(null)}>
        All
      </button>
      {genres.map((g) => (
        <button key={g.id} className={chip(active === g.id)} onClick={() => onPick(g.id)}>
          {g.name}
        </button>
      ))}
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const genreId = Number(params.get('genre')) || null;
  const page = Number(params.get('page')) || 1;
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    movieApi.genres().then(setGenres).catch(() => setGenres([]));
  }, []);

  const trending = useMovieList(() => movieApi.trending(), []);
  const listing = useMovieList(
    () => (genreId ? movieApi.byGenre(genreId, page) : movieApi.popular(page)),
    [genreId, page]
  );

  const pickGenre = (id) => setParams(id ? { genre: String(id) } : {});
  const goToPage = (p) => {
    const next = { page: String(p) };
    if (genreId) next.genre = String(genreId);
    setParams(next);
    document.getElementById('listing')?.scrollIntoView({ behavior: 'smooth' });
  };

  const genreName = genres.find((g) => g.id === genreId)?.name;

  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-gradient-to-br from-brand-600 to-rose-900 px-6 py-10 text-white sm:px-10">
        <h1 className="text-3xl font-extrabold sm:text-4xl">
          {user ? `Welcome back, ${user.username}!` : 'Every movie you want to see, in one list.'}
        </h1>
        <p className="mt-3 max-w-xl text-rose-100">
          Discover trending films, save them to your watchlist, mark what you have watched and share
          what you thought.
        </p>
      </section>

      {!genreId && (
        <section>
          <h2 className="section-title">Trending this week</h2>
          {trending.error ? (
            <ErrorMessage message={trending.error} onRetry={trending.reload} />
          ) : (
            <MovieGrid movies={trending.data?.results.slice(0, 12)} loading={trending.loading} />
          )}
        </section>
      )}

      <section id="listing" className="scroll-mt-20">
        <h2 className="section-title">{genreId ? `${genreName || 'Genre'} movies` : 'Popular movies'}</h2>
        {genres.length > 0 && (
          <div className="mb-5">
            <GenreChips genres={genres} active={genreId} onPick={pickGenre} />
          </div>
        )}
        {listing.error ? (
          <ErrorMessage message={listing.error} onRetry={listing.reload} />
        ) : (
          <>
            <MovieGrid movies={listing.data?.results} loading={listing.loading} />
            {!listing.loading && (
              <Pagination page={page} totalPages={listing.data?.totalPages} onChange={goToPage} />
            )}
          </>
        )}
      </section>
    </div>
  );
}
