import { useState } from 'react';

// Shows the user's avatar image, or the first letter of the username
export default function Avatar({ user, size = 40 }) {
  const [broken, setBroken] = useState(false);
  const letter = (user?.username || '?').charAt(0).toUpperCase();
  const style = { width: size, height: size, fontSize: size * 0.42 };

  if (user?.avatarUrl && !broken) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.username}
        style={style}
        onError={() => setBroken(true)}
        className="shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <span
      style={style}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700 dark:bg-brand-700/30 dark:text-brand-100"
    >
      {letter}
    </span>
  );
}
