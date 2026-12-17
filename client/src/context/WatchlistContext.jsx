import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { watchlistApi } from '../api/client';

// Keeps the logged-in user's watchlist in memory so every MovieCard
// knows whether its movie is already saved.
const WatchlistContext = createContext(null);

export function WatchlistProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);

  const refresh = useCallback(async () => {
    if (!user) return setItems([]);
    try {
      setItems(await watchlistApi.list());
    } catch {
      setItems([]);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const byMovieId = useMemo(() => new Map(items.map((i) => [i.movieId, i])), [items]);

  const add = useCallback(async (movieId, status = 'want') => {
    const item = await watchlistApi.add(movieId, status);
    setItems((list) => [item, ...list]);
    return item;
  }, []);

  const setStatus = useCallback(async (id, status) => {
    const item = await watchlistApi.setStatus(id, status);
    setItems((list) => list.map((i) => (i.id === id ? item : i)));
    return item;
  }, []);

  const remove = useCallback(async (id) => {
    await watchlistApi.remove(id);
    setItems((list) => list.filter((i) => i.id !== id));
  }, []);

  const value = useMemo(
    () => ({ items, getEntry: (movieId) => byMovieId.get(movieId), add, setStatus, remove, refresh }),
    [items, byMovieId, add, setStatus, remove, refresh]
  );

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist() {
  return useContext(WatchlistContext);
}
