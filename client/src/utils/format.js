const IMG = 'https://image.tmdb.org/t/p';

// TMDB image url; returns null when there is no image
export function imageUrl(path, size = 'w342') {
  return path ? `${IMG}/${size}${path}` : null;
}

export function year(date) {
  return date ? date.slice(0, 4) : '—';
}

export function runtime(minutes) {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

export function shortDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
