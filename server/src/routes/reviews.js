import { Router } from 'express';
import { body, param } from 'express-validator';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import * as reviews from '../controllers/reviewController.js';

const router = Router();

const reviewRules = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1 to 5 stars.').toInt(),
  body('text')
    .optional({ values: 'null' })
    .isString()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Review can be at most 1000 characters.'),
];

router.post(
  '/',
  requireAuth,
  body('movieId').isInt({ min: 1 }).withMessage('movieId must be a TMDB movie id.'),
  ...reviewRules,
  validate,
  asyncHandler(reviews.create)
);

router.put(
  '/:id',
  requireAuth,
  param('id').isMongoId().withMessage('Invalid id.'),
  ...reviewRules,
  validate,
  asyncHandler(reviews.update)
);

router.delete(
  '/:id',
  requireAuth,
  param('id').isMongoId().withMessage('Invalid id.'),
  validate,
  asyncHandler(reviews.remove)
);

export default router;
