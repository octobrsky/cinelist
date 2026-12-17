import mongoose from 'mongoose';

const watchlistItemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    movieId: { type: Number, required: true }, // TMDB id
    title: { type: String, required: true },
    posterPath: { type: String, default: '' },
    releaseDate: { type: String, default: '' },
    voteAverage: { type: Number, default: 0 }, // TMDB score, used for sorting
    genres: { type: [String], default: [] },
    status: { type: String, enum: ['want', 'watched'], default: 'want' },
    watchedAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: 'addedAt', updatedAt: 'updatedAt' } }
);

// One entry per movie per user
watchlistItemSchema.index({ user: 1, movieId: 1 }, { unique: true });

export default mongoose.model('WatchlistItem', watchlistItemSchema);
