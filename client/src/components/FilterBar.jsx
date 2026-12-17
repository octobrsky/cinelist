// Genre filter + sort selector for the watchlist
export default function FilterBar({ genres = [], genre, sort, onGenre, onSort }) {
  return (
    <div className="card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
      <label className="flex flex-1 items-center gap-2 text-sm">
        <span className="shrink-0 font-medium text-slate-600 dark:text-slate-300">Genre</span>
        <select className="input" value={genre} onChange={(e) => onGenre(e.target.value)}>
          <option value="">All genres</option>
          {genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-1 items-center gap-2 text-sm">
        <span className="shrink-0 font-medium text-slate-600 dark:text-slate-300">Sort by</span>
        <select className="input" value={sort} onChange={(e) => onSort(e.target.value)}>
          <option value="added">Date added (newest)</option>
          <option value="title">Title (A–Z)</option>
          <option value="rating">TMDB rating (highest)</option>
        </select>
      </label>
    </div>
  );
}
