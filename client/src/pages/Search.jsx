import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { errorMessage, movieApi } from '../api/client';
import MovieGrid from '../components/MovieGrid';
import Pagination from '../components/Pagination';
import { ErrorMessage } from '../components/Feedback';

export default function Search() {
  const [params, setParams] = useSearchParams();
  const q = (params.get('q') || '').trim();
  const page = Number(params.get('page')) || 1;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!q) {
      setData(null);
      return;
    }
    let alive = true;
    setLoading(true);
    setError('');
    movieApi
      .search(q, page)
      .then((d) => alive && setData(d))
      .catch((err) => alive && setError(errorMessage(err)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [q, page, retry]);

  const goToPage = (p) => {
    setParams({ q, page: String(p) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!q) {
    return <p className="py-16 text-center text-slate-500">Type a movie title in the search bar.</p>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Results for "{q}"</h1>
      {data && !loading && (
        <p className="mb-6 mt-1 text-sm text-slate-500">
          {data.totalResults.toLocaleString()} movie{data.totalResults === 1 ? '' : 's'} found
        </p>
      )}
      {error ? (
        <ErrorMessage message={error} onRetry={() => setRetry((r) => r + 1)} />
      ) : (
        <>
          <div className={data && !loading ? '' : 'mt-6'}>
            <MovieGrid
              movies={data?.results}
              loading={loading || !data}
              emptyText={`No movies match "${q}". Check the spelling or try another title.`}
            />
          </div>
          {!loading && <Pagination page={page} totalPages={data?.totalPages} onChange={goToPage} />}
        </>
      )}
    </div>
  );
}
