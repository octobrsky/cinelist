import { Router } from 'express';
import { body } from 'express-validator';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import * as users from '../controllers/userController.js';

const router = Router();

router.get('/:username', optionalAuth, asyncHandler(users.profile));

router.put(
  '/:username',
  requireAuth,
  body('avatarUrl')
    .optional()
    .isString()
    .trim()
    .custom((v) => v === '' || /^https?:\/\/\S+$/i.test(v))
    .withMessage('Avatar must be an http(s) image link.')
    .isLength({ max: 500 }),
  body('bio').optional().isString().isLength({ max: 300 }).withMessage('Bio can be at most 300 characters.'),
  validate,
  asyncHandler(users.updateProfile)
);

export default router;
