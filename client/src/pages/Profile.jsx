import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { errorMessage, userApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import StarRating from '../components/StarRating';
import { ErrorMessage, Spinner } from '../components/Feedback';
import { imageUrl, shortDate } from '../utils/format';

function StatCard({ label, value }) {
  return (
    <div className="card p-4 text-center">
      <p className="text-2xl font-extrabold">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-wide text-slate-500">{label}</p>
    </div>
  );
}

function EditProfile({ user, onSaved, onCancel }) {
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || '');
  const [bio, setBio] = useState(user.bio || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const updated = await userApi.update(user.username, { avatarUrl: avatarUrl.trim(), bio: bio.trim() });
      onSaved(updated);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card mt-4 space-y-3 p-4">
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Avatar image link</span>
        <input
          className="input"
          type="url"
          placeholder="https://..."
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Bio</span>
        <textarea
          className="input min-h-[80px]"
          maxLength={300}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="A few words about your movie taste"
        />
        <span className="text-xs text-slate-500">{bio.length}/300</span>
      </label>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary" disabled={busy}>
          {busy ? 'Saving...' : 'Save profile'}
        </button>
      </div>
    </form>
  );
}

export default function Profile() {
  const { username } = useParams();
  const { setUser } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    userApi
      .profile(username)
      .then(setData)
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [username]);

  useEffect(() => {
    setEditing(false);
    load();
  }, [load]);

  if (loading) return <Spinner />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;
  if (!data) return null;

  const { user, stats, recentReviews, isOwner } = data;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <section className="card p-6">
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <Avatar user={user} size={96} />
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold">{user.username}</h1>
            <p className="text-sm text-slate-500">Member since {shortDate(user.createdAt)}</p>
            <p className="mt-2 text-slate-700 dark:text-slate-300">{user.bio || (isOwner ? 'Add a short bio to your profile.' : '')}</p>
          </div>
          {isOwner && !editing && (
            <button className="btn-secondary" onClick={() => setEditing(true)}>
              Edit profile
            </button>
          )}
        </div>
        {editing && (
          <EditProfile
            user={user}
            onCancel={() => setEditing(false)}
            onSaved={(updated) => {
              setUser(updated);
              setData((d) => ({ ...d, user: { ...d.user, ...updated } }));
              setEditing(false);
              toast('Profile updated.');
            }}
          />
        )}
      </section>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Movies watched" value={stats.watched} />
        <StatCard label="Want to watch" value={stats.wantToWatch} />
        <StatCard label="Average rating given" value={stats.averageRating ? `${stats.averageRating.toFixed(1)} ★` : '—'} />
        <StatCard label="Favourite genre" value={stats.favouriteGenre || '—'} />
      </section>

      <section>
        <h2 className="section-title">Recent reviews</h2>
        {recentReviews.length === 0 ? (
          <p className="text-slate-500">No reviews yet.</p>
        ) : (
          <ul className="space-y-3">
            {recentReviews.map((r) => (
              <li key={r.id} className="card flex gap-4 p-3">
                <Link to={`/movie/${r.movieId}`} className="h-20 w-14 shrink-0 overflow-hidden rounded-md bg-slate-200 dark:bg-slate-800">
                  {r.posterPath && <img src={imageUrl(r.posterPath, 'w154')} alt="" className="h-full w-full object-cover" />}
                </Link>
                <div className="min-w-0">
                  <Link to={`/movie/${r.movieId}`} className="font-semibold hover:underline">
                    {r.movieTitle}
                  </Link>
                  <div className="flex items-center gap-2">
                    <StarRating value={r.rating} readOnly size={14} />
                    <span className="text-xs text-slate-500">{shortDate(r.createdAt)}</span>
                  </div>
                  {r.text && <p className="mt-1 line-clamp-2 text-sm text-slate-700 dark:text-slate-300">{r.text}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
