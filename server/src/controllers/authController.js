import User from '../models/User.js';
import { COOKIE_NAME, cookieOptions, signToken } from '../middleware/auth.js';
import { HttpError } from '../utils/asyncHandler.js';

function sendWithToken(res, status, user) {
  res.cookie(COOKIE_NAME, signToken(user._id), cookieOptions());
  res.status(status).json({ user: user.toPublic() });
}

// POST /api/auth/register
export async function register(req, res) {
  const { username, email, password } = req.body;
  const passwordHash = await User.hashPassword(password);
  const user = await User.create({ username, email, passwordHash });
  sendWithToken(res, 201, user);
}

// POST /api/auth/login  (email or username + password)
export async function login(req, res) {
  const { login, password } = req.body;
  const value = login.trim();
  const user = await User.findOne(
    value.includes('@') ? { email: value.toLowerCase() } : { username: value }
  );
  if (!user || !(await user.checkPassword(password))) {
    throw new HttpError(401, 'Wrong email/username or password.');
  }
  sendWithToken(res, 200, user);
}

// POST /api/auth/logout
export async function logout(req, res) {
  const { maxAge, ...opts } = cookieOptions();
  res.clearCookie(COOKIE_NAME, opts);
  res.json({ message: 'Logged out.' });
}

// GET /api/auth/me
export async function me(req, res) {
  res.json({ user: req.user ? req.user.toPublic() : null });
}
