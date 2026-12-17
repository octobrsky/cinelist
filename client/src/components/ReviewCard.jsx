import { useState } from 'react';
import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import StarRating from './StarRating';
import ReviewForm from './ReviewForm';
import { shortDate } from '../utils/format';

// Shows one review; the owner can edit or delete it
export default function ReviewCard({ review, isOwner, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <ReviewForm
        initial={review}
        submitLabel="Save changes"
        onCancel={() => setEditing(false)}
        onSubmit={async (rating, text) => {
          await onUpdate(review.id, rating, text);
          setEditing(false);
        }}
      />
    );
  }

  const edited = review.updatedAt && review.updatedAt !== review.createdAt;

  return (
    <article className="card p-4">
      <header className="flex items-center gap-3">
        <Avatar user={review.user} size={36} />
        <div className="min-w-0 flex-1">
          <Link to={`/profile/${review.user.username}`} className="font-semibold hover:underline">
            {review.user.username}
          </Link>
          <p className="text-xs text-slate-500">
            {shortDate(review.createdAt)}
            {edited && ' · edited'}
          </p>
        </div>
        <StarRating value={review.rating} readOnly size={16} />
      </header>
      {review.text && (
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {review.text}
        </p>
      )}
      {isOwner && (
        <div className="mt-3 flex gap-2">
          <button className="btn-ghost px-2 py-1 text-xs" onClick={() => setEditing(true)}>
            Edit
          </button>
          <button
            className="btn-ghost px-2 py-1 text-xs text-red-600 dark:text-red-400"
            onClick={() => onDelete(review.id)}
          >
            Delete
          </button>
        </div>
      )}
    </article>
  );
}
