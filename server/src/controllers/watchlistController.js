import WatchlistItem from '../models/WatchlistItem.js';
import * as tmdb from '../services/tmdb.js';
import { HttpError } from '../utils/asyncHandler.js';

const SORTS = {
  added: { addedAt: -1 },
  title: { title: 1 },
  rating: { voteAverage: -1, addedAt: -1 },
};

function toClient(item) {
  return {
    id: item._id,
    movieId: item.movieId,
    title: item.title,
    posterPath: item.posterPath,
    releaseDate: item.releaseDate,
    voteAverage: item.voteAverage,
    genres: item.genres,
    status: item.status,
    addedAt: item.addedAt,
    watchedAt: item.watchedAt,
  };
}

async function findOwnItem(req) {
  const item = await WatchlistItem.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) throw new HttpError(404, 'Watchlist entry not found.');
  return item;
}

// GET /api/watchlist?status=want|watched&genre=Drama&sort=added|title|rating
export async function list(req, res) {
  const filter = { user: req.user._id };
  if (['want', 'watched'].includes(req.query.status)) filter.status = req.query.status;
  if (req.query.genre) filter.genres = req.query.genre;
  const sort = SORTS[req.query.sort] || SORTS.added;

  const items = await WatchlistItem.find(filter).sort(sort);
  res.json(items.map(toClient));
}

// POST /api/watchlist  { movieId, status? }
// Title, poster and genres are taken from TMDB, not from the client.
export async function add(req, res) {
  const movieId = Number(req.body.movieId);
  const status = req.body.status === 'watched' ? 'watched' : 'want';

  const exists = await WatchlistItem.findOne({ user: req.user._id, movieId });
  if (exists) throw new HttpError(409, 'This movie is already in your watchlist.');

  const movie = await tmdb.getMovie(movieId);
  const item = await WatchlistItem.create({
    user: req.user._id,
    movieId,
    title: movie.title,
    posterPath: movie.posterPath,
    releaseDate: movie.releaseDate,
    voteAverage: movie.voteAverage,
    genres: movie.genres,
    status,
    watchedAt: status === 'watched' ? new Date() : null,
  });
  res.status(201).json(toClient(item));
}

// PATCH /api/watchlist/:id  { status }
export async function updateStatus(req, res) {
  const item = await findOwnItem(req);
  item.status = req.body.status;
  item.watchedAt = item.status === 'watched' ? new Date() : null;
  await item.save();
  res.json(toClient(item));
}

// DELETE /api/watchlist/:id
export async function remove(req, res) {
  const item = await findOwnItem(req);
  await item.deleteOne();
  res.json({ message: 'Removed from watchlist.', id: item._id });
}

// GET /api/watchlist/genres  -> genres that appear in the user's list (for the filter)
export async function genres(req, res) {
  const names = await WatchlistItem.distinct('genres', { user: req.user._id });
  res.json(names.sort());
}
