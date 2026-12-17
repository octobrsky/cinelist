import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    movieId: { type: Number, required: true }, // TMDB id
    movieTitle: { type: String, default: '' },
    posterPath: { type: String, default: '' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, default: '', maxlength: 1000, trim: true },
  },
  { timestamps: true }
);

// One review per movie per user
reviewSchema.index({ user: 1, movieId: 1 }, { unique: true });
reviewSchema.index({ movieId: 1, createdAt: -1 });

export default mongoose.model('Review', reviewSchema);
