import { useState } from 'react';
import StarRating from './StarRating';

// Used to write a new review and to edit an existing one
export default function ReviewForm({ initial, onSubmit, onCancel, submitLabel = 'Post review' }) {
  const [rating, setRating] = useState(initial?.rating || 0);
  const [text, setText] = useState(initial?.text || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) {
      setError('Please choose a rating from 1 to 5 stars.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      await onSubmit(rating, text.trim());
      if (!initial) {
        setRating(0);
        setText('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card space-y-3 p-4">
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium">Your rating</span>
        <StarRating value={rating} onChange={setRating} size={26} />
      </div>
      <textarea
        className="input min-h-[96px] resize-y"
        placeholder="What did you think? (optional)"
        maxLength={1000}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Review text"
      />
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-slate-500">{text.length}/1000</span>
        <div className="flex gap-2">
          {onCancel && (
            <button type="button" className="btn-ghost" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? 'Saving...' : submitLabel}
          </button>
        </div>
      </div>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </form>
  );
}
