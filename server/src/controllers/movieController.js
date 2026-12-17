import mongoose from 'mongoose';
import * as tmdb from '../services/tmdb.js';
import Review from '../models/Review.js';
import { HttpError } from '../utils/asyncHandler.js';

const pageOf = (req) => Math.min(Math.max(parseInt(req.query.page, 10) || 1, 1), 500);

function movieIdOf(req) {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'Invalid movie id.');
  return id;
}

// Average CineList rating for one movie
export async function cinelistRating(movieId) {
  const [row] = await Review.aggregate([
    { $match: { movieId } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  return {
    average: row ? Math.round(row.avg * 10) / 10 : null,
    count: row ? row.count : 0,
  };
}

// GET /api/movies/trending
export async function trending(req, res) {
  res.json(await tmdb.getTrending(pageOf(req)));
}

// GET /api/movies/popular
export async function popular(req, res) {
  res.json(await tmdb.getPopular(pageOf(req)));
}

// GET /api/movies/search?q=...&page=...
export async function search(req, res) {
  const q = (req.query.q || '').trim();
  if (!q) return res.json({ page: 1, totalPages: 1, totalResults: 0, results: [] });
  res.json(await tmdb.searchMovies(q, pageOf(req)));
}

// GET /api/movies/genres
export async function genres(req, res) {
  res.json(await tmdb.getGenres());
}

// GET /api/movies/genre/:genreId
export async function byGenre(req, res) {
  const genreId = parseInt(req.params.genreId, 10);
  if (!genreId) throw new HttpError(400, 'Invalid genre id.');
  res.json(await tmdb.discoverByGenre(genreId, pageOf(req)));
}

// GET /api/movies/:id  -> TMDB details + CineList average rating
export async function details(req, res) {
  const id = movieIdOf(req);
  const [movie, rating] = await Promise.all([tmdb.getMovie(id), cinelistRating(id)]);
  res.json({ ...movie, cinelistRating: rating });
}

// GET /api/movies/:id/reviews  -> newest first
export async function reviews(req, res) {
  const id = movieIdOf(req);
  const list = await Review.find({ movieId: id })
    .sort({ createdAt: -1 })
    .populate('user', 'username avatarUrl')
    .lean();
  res.json(
    list.map((r) => ({
      id: r._id,
      rating: r.rating,
      text: r.text,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      user: r.user
        ? { id: r.user._id, username: r.user.username, avatarUrl: r.user.avatarUrl }
        : { id: new mongoose.Types.ObjectId(), username: 'deleted user', avatarUrl: '' },
    }))
  );
}
