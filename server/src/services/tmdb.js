// All calls to The Movie Database (TMDB) go through this file.
// Responses are cached in memory for 10 minutes to stay under the rate limit.
import { HttpError } from '../utils/asyncHandler.js';

const BASE_URL = 'https://api.themoviedb.org/3';
const CACHE_TTL = 10 * 60 * 1000;
const cache = new Map();

// Tests can replace the fetch function
let fetchFn = (...args) => fetch(...args);
export function setFetch(fn) {
  fetchFn = fn;
}
export function clearCache() {
  cache.clear();
}

async function tmdbGet(path, params = {}) {
  const key = process.env.TMDB_API_KEY;
  if (!key) throw new HttpError(500, 'TMDB_API_KEY is missing in server/.env');

  const url = new URL(BASE_URL + path);
  url.searchParams.set('language', 'en-US');
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  }

  const cacheKey = url.toString();
  const hit = cache.get(cacheKey);
  if (hit && hit.expires > Date.now()) return hit.data;

  const headers = { accept: 'application/json' };
  // Long keys are v4 "Read Access Tokens", short ones are v3 API keys
  if (key.length > 60) headers.Authorization = `Bearer ${key}`;
  else url.searchParams.set('api_key', key);

  let res;
  try {
    res = await fetchFn(url.toString(), { headers });
  } catch {
    throw new HttpError(502, 'Could not reach TMDB. Try again later.');
  }
  if (res.status === 404) throw new HttpError(404, 'Movie not found.');
  if (!res.ok) throw new HttpError(502, `TMDB error (${res.status}).`);

  const data = await res.json();
  cache.set(cacheKey, { data, expires: Date.now() + CACHE_TTL });
  return data;
}

// Keep only the fields the client needs
function slimMovie(m) {
  return {
    id: m.id,
    title: m.title,
    posterPath: m.poster_path || '',
    backdropPath: m.backdrop_path || '',
    releaseDate: m.release_date || '',
    voteAverage: Math.round((m.vote_average || 0) * 10) / 10,
    overview: m.overview || '',
    genreIds: m.genre_ids || [],
  };
}

function slimList(data) {
  return {
    page: data.page,
    totalPages: Math.min(data.total_pages || 1, 500), // TMDB serves max 500 pages
    totalResults: data.total_results || 0,
    results: (data.results || []).map(slimMovie),
  };
}

export async function getTrending(page = 1) {
  return slimList(await tmdbGet('/trending/movie/week', { page }));
}

export async function getPopular(page = 1) {
  return slimList(await tmdbGet('/movie/popular', { page }));
}

export async function searchMovies(query, page = 1) {
  return slimList(await tmdbGet('/search/movie', { query, page, include_adult: 'false' }));
}

export async function discoverByGenre(genreId, page = 1) {
  return slimList(
    await tmdbGet('/discover/movie', {
      with_genres: genreId,
      page,
      sort_by: 'popularity.desc',
      include_adult: 'false',
    })
  );
}

export async function getGenres() {
  const data = await tmdbGet('/genre/movie/list');
  return data.genres || [];
}

export async function getMovie(id) {
  const m = await tmdbGet(`/movie/${id}`, { append_to_response: 'credits' });
  return {
    ...slimMovie(m),
    runtime: m.runtime || 0,
    tagline: m.tagline || '',
    genres: (m.genres || []).map((g) => g.name),
    cast: (m.credits?.cast || []).slice(0, 6).map((c) => ({
      id: c.id,
      name: c.name,
      character: c.character,
      profilePath: c.profile_path || '',
    })),
  };
}
