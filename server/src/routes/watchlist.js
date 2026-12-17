import { Router } from 'express';
import { body, param } from 'express-validator';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import * as watchlist from '../controllers/watchlistController.js';

const router = Router();

router.use(requireAuth); // every watchlist route needs login

router.get('/', asyncHandler(watchlist.list));
router.get('/genres', asyncHandler(watchlist.genres));

router.post(
  '/',
  body('movieId').isInt({ min: 1 }).withMessage('movieId must be a TMDB movie id.'),
  body('status').optional().isIn(['want', 'watched']).withMessage('Status must be want or watched.'),
  validate,
  asyncHandler(watchlist.add)
);

router.patch(
  '/:id',
  param('id').isMongoId().withMessage('Invalid id.'),
  body('status').isIn(['want', 'watched']).withMessage('Status must be want or watched.'),
  validate,
  asyncHandler(watchlist.updateStatus)
);

router.delete(
  '/:id',
  param('id').isMongoId().withMessage('Invalid id.'),
  validate,
  asyncHandler(watchlist.remove)
);

export default router;
