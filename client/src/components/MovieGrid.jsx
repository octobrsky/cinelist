import MovieCard from './MovieCard';

function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl bg-white ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <div className="aspect-[2/3] bg-slate-200 dark:bg-slate-800" />
      <div className="space-y-2 p-3">
        <div className="h-3 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-3 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}

// Responsive grid: 2 columns on phones, up to 6 on large screens
export default function MovieGrid({ movies = [], loading = false, skeletons = 12, emptyText = 'No movies found.' }) {
  const grid = 'grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6';

  if (loading) {
    return (
      <div className={grid}>
        {Array.from({ length: skeletons }, (_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }
  if (!movies.length) {
    return <p className="py-10 text-center text-slate-500">{emptyText}</p>;
  }
  return (
    <div className={grid}>
      {movies.map((m) => (
        <MovieCard key={m.id} movie={m} />
      ))}
    </div>
  );
}
