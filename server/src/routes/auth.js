import { Router } from 'express';
import { body } from 'express-validator';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { optionalAuth } from '../middleware/auth.js';
import * as auth from '../controllers/authController.js';

const router = Router();

router.post(
  '/register',
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be 3-30 characters.')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers and _.'),
  body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail({ gmail_remove_dots: false }),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
  validate,
  asyncHandler(auth.register)
);

router.post(
  '/login',
  body('login').isString().trim().notEmpty().withMessage('Enter your email or username.'),
  body('password').isString().notEmpty().withMessage('Enter your password.'),
  validate,
  asyncHandler(auth.login)
);

router.post('/logout', asyncHandler(auth.logout));
router.get('/me', optionalAuth, asyncHandler(auth.me));

export default router;
