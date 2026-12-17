import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as movies from '../controllers/movieController.js';

const router = Router();

// Fixed paths first, then /:id
router.get('/trending', asyncHandler(movies.trending));
router.get('/popular', asyncHandler(movies.popular));
router.get('/search', asyncHandler(movies.search));
router.get('/genres', asyncHandler(movies.genres));
router.get('/genre/:genreId', asyncHandler(movies.byGenre));
router.get('/:id', asyncHandler(movies.details));
router.get('/:id/reviews', asyncHandler(movies.reviews));

export default router;
