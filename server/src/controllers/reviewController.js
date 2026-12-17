import Review from '../models/Review.js';
import * as tmdb from '../services/tmdb.js';
import { HttpError } from '../utils/asyncHandler.js';

function toClient(r, user) {
  return {
    id: r._id,
    movieId: r.movieId,
    movieTitle: r.movieTitle,
    posterPath: r.posterPath,
    rating: r.rating,
    text: r.text,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    user: { id: user._id, username: user.username, avatarUrl: user.avatarUrl },
  };
}

async function findOwnReview(req) {
  const review = await Review.findById(req.params.id);
  if (!review) throw new HttpError(404, 'Review not found.');
  if (!review.user.equals(req.user._id)) {
    throw new HttpError(403, 'You can only change your own reviews.');
  }
  return review;
}

// POST /api/reviews  { movieId, rating, text }
export async function create(req, res) {
  const movieId = Number(req.body.movieId);
  const exists = await Review.findOne({ user: req.user._id, movieId });
  if (exists) throw new HttpError(409, 'You already reviewed this movie. Edit your review instead.');

  const movie = await tmdb.getMovie(movieId);
  const review = await Review.create({
    user: req.user._id,
    movieId,
    movieTitle: movie.title,
    posterPath: movie.posterPath,
    rating: req.body.rating,
    text: req.body.text || '',
  });
  res.status(201).json(toClient(review, req.user));
}

// PUT /api/reviews/:id  { rating, text }
export async function update(req, res) {
  const review = await findOwnReview(req);
  review.rating = req.body.rating;
  review.text = req.body.text || '';
  await review.save();
  res.json(toClient(review, req.user));
}

// DELETE /api/reviews/:id
export async function remove(req, res) {
  const review = await findOwnReview(req);
  await review.deleteOne();
  res.json({ message: 'Review deleted.', id: review._id });
}
