// API tests that run without a database or internet:
// TMDB is replaced by a fake, and only routes that do not touch MongoDB are tested.
// Run with: npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { setFetch, clearCache } from '../src/services/tmdb.js';

process.env.JWT_SECRET = 'test-secret';
process.env.TMDB_API_KEY = 'test-key';
mongoose.set('bufferCommands', false); // fail fast: no DB in these tests

let server;
let base;
let tmdbCalls = 0;

const fakeMovie = (id, title) => ({
  id, title, poster_path: `/p${id}.jpg`, backdrop_path: null, release_date: '2024-05-01',
  vote_average: 7.456, overview: 'Overview', genre_ids: [18],
});

setFetch(async (url) => {
  tmdbCalls++;
  const u = new URL(url);
  const json = (status, body) => ({ ok: status < 400, status, json: async () => body });
  if (u.pathname.endsWith('/trending/movie/week')) {
    return json(200, { page: 1, total_pages: 1000, total_results: 2, results: [fakeMovie(1, 'A'), fakeMovie(2, 'B')] });
  }
  if (u.pathname.endsWith('/search/movie')) {
    return json(200, { page: Number(u.searchParams.get('page')), total_pages: 1, total_results: 1, results: [fakeMovie(3, u.searchParams.get('query'))] });
  }
  if (u.pathname.endsWith('/genre/movie/list')) return json(200, { genres: [{ id: 18, name: 'Drama' }] });
  return json(404, {});
});

before(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => server.close());

const post = (path, body, headers = {}) =>
  fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });

test('health check', async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
});

test('trending returns slim movies, rounded score, max 500 pages', async () => {
  const res = await fetch(`${base}/movies/trending`);
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(data.results.length, 2);
  assert.equal(data.results[0].voteAverage, 7.5);
  assert.equal(data.results[0].posterPath, '/p1.jpg');
  assert.equal(data.totalPages, 500);
});

test('TMDB responses are cached', async () => {
  clearCache();
  const before = tmdbCalls;
  await fetch(`${base}/movies/trending`);
  await fetch(`${base}/movies/trending`);
  assert.equal(tmdbCalls - before, 1);
});

test('search passes query and page; empty query returns nothing', async () => {
  const res = await fetch(`${base}/movies/search?q=Dune&page=2`);
  const data = await res.json();
  assert.equal(data.page, 2);
  assert.equal(data.results[0].title, 'Dune');
  const empty = await (await fetch(`${base}/movies/search?q=`)).json();
  assert.equal(empty.results.length, 0);
});

test('genres list', async () => {
  const data = await (await fetch(`${base}/movies/genres`)).json();
  assert.deepEqual(data, [{ id: 18, name: 'Drama' }]);
});

test('invalid movie id is rejected', async () => {
  const res = await fetch(`${base}/movies/abc`);
  assert.equal(res.status, 400);
});

test('register validates input before touching the database', async () => {
  let res = await post('/auth/register', { username: 'ab', email: 'x@y.com', password: '123456' });
  assert.equal(res.status, 400);
  assert.match((await res.json()).message, /3-30/);
  res = await post('/auth/register', { username: 'zeynep', email: 'not-an-email', password: '123456' });
  assert.equal(res.status, 400);
  res = await post('/auth/register', { username: 'zeynep', email: 'z@y.com', password: '123' });
  assert.equal((await res.json()).message, 'Password must be at least 6 characters.');
});

test('login requires both fields', async () => {
  const res = await post('/auth/login', { login: '', password: '' });
  assert.equal(res.status, 400);
});

test('me returns null for guests and bad tokens', async () => {
  let data = await (await fetch(`${base}/auth/me`)).json();
  assert.equal(data.user, null);
  data = await (await fetch(`${base}/auth/me`, { headers: { cookie: 'cinelist_token=garbage' } })).json();
  assert.equal(data.user, null);
});

test('protected routes return 401 without login', async () => {
  assert.equal((await fetch(`${base}/watchlist`)).status, 401);
  assert.equal((await post('/watchlist', { movieId: 1 })).status, 401);
  assert.equal((await post('/reviews', { movieId: 1, rating: 5 })).status, 401);
  const expired = jwt.sign({ id: new mongoose.Types.ObjectId() }, 'wrong-secret');
  assert.equal((await fetch(`${base}/watchlist`, { headers: { cookie: `cinelist_token=${expired}` } })).status, 401);
});

test('logout clears the cookie', async () => {
  const res = await post('/auth/logout', {});
  assert.equal(res.status, 200);
  assert.match(res.headers.get('set-cookie'), /cinelist_token=;/);
});

test('unknown API route gives 404 JSON', async () => {
  const res = await fetch(`${base}/nope`);
  assert.equal(res.status, 404);
  assert.match((await res.json()).message, /Route not found/);
});
