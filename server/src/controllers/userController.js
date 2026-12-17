import User from '../models/User.js';
import WatchlistItem from '../models/WatchlistItem.js';
import Review from '../models/Review.js';
import { HttpError } from '../utils/asyncHandler.js';

// Profile stats with MongoDB aggregation
async function statsFor(userId) {
  const [watchCounts, ratingRow, genreRow] = await Promise.all([
    WatchlistItem.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Review.aggregate([
      { $match: { user: userId } },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]),
    WatchlistItem.aggregate([
      { $match: { user: userId, status: 'watched' } },
      { $unwind: '$genres' },
      { $group: { _id: '$genres', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 1 },
    ]),
  ]);

  const count = (s) => watchCounts.find((w) => w._id === s)?.count || 0;
  return {
    watched: count('watched'),
    wantToWatch: count('want'),
    reviews: ratingRow[0]?.count || 0,
    averageRating: ratingRow[0] ? Math.round(ratingRow[0].avg * 10) / 10 : null,
    favouriteGenre: genreRow[0]?._id || null,
  };
}

// GET /api/users/:username  -> public profile, stats and recent reviews
export async function profile(req, res) {
  const user = await User.findOne({ username: req.params.username });
  if (!user) throw new HttpError(404, 'User not found.');

  const [stats, recent] = await Promise.all([
    statsFor(user._id),
    Review.find({ user: user._id }).sort({ createdAt: -1 }).limit(10).lean(),
  ]);

  const isOwner = Boolean(req.user && req.user._id.equals(user._id));
  const { email, ...publicUser } = user.toPublic();

  res.json({
    user: isOwner ? { ...publicUser, email } : publicUser,
    isOwner,
    stats,
    recentReviews: recent.map((r) => ({
      id: r._id,
      movieId: r.movieId,
      movieTitle: r.movieTitle,
      posterPath: r.posterPath,
      rating: r.rating,
      text: r.text,
      createdAt: r.createdAt,
    })),
  });
}

// PUT /api/users/:username  { avatarUrl, bio }  (own profile only)
export async function updateProfile(req, res) {
  if (req.user.username !== req.params.username) {
    throw new HttpError(403, 'You can only edit your own profile.');
  }
  if (req.body.avatarUrl !== undefined) req.user.avatarUrl = req.body.avatarUrl.trim();
  if (req.body.bio !== undefined) req.user.bio = req.body.bio.trim();
  await req.user.save();
  res.json({ user: req.user.toPublic() });
}
