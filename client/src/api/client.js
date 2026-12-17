import axios from 'axios';

// One axios instance for the whole app.
// withCredentials sends the login cookie with every request.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

// Turn any error into a readable message
export function errorMessage(err) {
  return err?.response?.data?.message || err?.message || 'Something went wrong.';
}

export const authApi = {
  me: () => api.get('/auth/me').then((r) => r.data.user),
  login: (login, password) => api.post('/auth/login', { login, password }).then((r) => r.data.user),
  register: (data) => api.post('/auth/register', data).then((r) => r.data.user),
  logout: () => api.post('/auth/logout'),
};

export const movieApi = {
  trending: (page = 1) => api.get('/movies/trending', { params: { page } }).then((r) => r.data),
  popular: (page = 1) => api.get('/movies/popular', { params: { page } }).then((r) => r.data),
  search: (q, page = 1) => api.get('/movies/search', { params: { q, page } }).then((r) => r.data),
  genres: () => api.get('/movies/genres').then((r) => r.data),
  byGenre: (genreId, page = 1) =>
    api.get(`/movies/genre/${genreId}`, { params: { page } }).then((r) => r.data),
  details: (id) => api.get(`/movies/${id}`).then((r) => r.data),
  reviews: (id) => api.get(`/movies/${id}/reviews`).then((r) => r.data),
};

export const watchlistApi = {
  list: (params = {}) => api.get('/watchlist', { params }).then((r) => r.data),
  genres: () => api.get('/watchlist/genres').then((r) => r.data),
  add: (movieId, status = 'want') => api.post('/watchlist', { movieId, status }).then((r) => r.data),
  setStatus: (id, status) => api.patch(`/watchlist/${id}`, { status }).then((r) => r.data),
  remove: (id) => api.delete(`/watchlist/${id}`).then((r) => r.data),
};

export const reviewApi = {
  create: (movieId, rating, text) => api.post('/reviews', { movieId, rating, text }).then((r) => r.data),
  update: (id, rating, text) => api.put(`/reviews/${id}`, { rating, text }).then((r) => r.data),
  remove: (id) => api.delete(`/reviews/${id}`).then((r) => r.data),
};

export const userApi = {
  profile: (username) => api.get(`/users/${encodeURIComponent(username)}`).then((r) => r.data),
  update: (username, data) =>
    api.put(`/users/${encodeURIComponent(username)}`, data).then((r) => r.data.user),
};

export default api;
