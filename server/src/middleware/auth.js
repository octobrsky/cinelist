import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const COOKIE_NAME = 'cinelist_token';
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

export function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

export function cookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    // Frontend and backend live on different domains in production (Vercel + Render),
    // so the cookie must be SameSite=None and Secure there.
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    maxAge: SEVEN_DAYS,
  };
}

async function userFromRequest(req) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    return await User.findById(payload.id);
  } catch {
    return null;
  }
}

// Route needs a logged-in user
export async function requireAuth(req, res, next) {
  try {
    const user = await userFromRequest(req);
    if (!user) {
      return res.status(401).json({ message: 'Please log in to continue.' });
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

// Route works for guests too, but knows the user if logged in
export async function optionalAuth(req, res, next) {
  try {
    req.user = await userFromRequest(req);
    next();
  } catch (err) {
    next(err);
  }
}
