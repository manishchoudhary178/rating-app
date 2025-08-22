import express from 'express';
import { authenticateToken, requireRole } from '../../middleware/auth.middleware';
import { storeModel } from '../../models/store.model';
import { ratingModel } from '../../models/rating.model';
import { sendResponse, ApiResponse } from '../../utils/apiResponse';
import { z } from 'zod';

const router = express.Router();

// Rating validation schema
const ratingSchema = z.object({
  rating: z.number().min(1).max(5, 'Rating must be between 1 and 5'),
});

// Get all stores (public route)
router.get('/', async (req, res) => {
  try {
    const { name, address } = req.query;
    const filters = {
      name: name as string,
      address: address as string,
    };

    const result = await storeModel.getAllStores(filters);
    sendResponse(res, result.success ? 200 : 400, result);
  } catch (error) {
    console.error('Get stores error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to fetch stores'));
  }
});

// Get store by ID (public route)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await storeModel.getStoreById(id);
    sendResponse(res, result.success ? 200 : 404, result);
  } catch (error) {
    console.error('Get store error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to fetch store'));
  }
});

// Submit rating (protected route)
router.post('/:id/rate', authenticateToken, async (req: any, res) => {
  try {
    const { id: storeId } = req.params;
    const userId = req.user.userId;

    const validatedData = ratingSchema.parse(req.body);

    const result = await ratingModel.submitRating(userId, storeId, validatedData.rating);
    sendResponse(res, result.success ? 200 : 400, result);
  } catch (error: any) {
    if (error.errors) {
      sendResponse(res, 400, ApiResponse.error('Validation failed', error.errors));
    } else {
      console.error('Submit rating error:', error);
      sendResponse(res, 500, ApiResponse.error('Failed to submit rating'));
    }
  }
});

// Get user's rating for a store (protected route)
router.get('/:id/my-rating', authenticateToken, async (req: any, res) => {
  try {
    const { id: storeId } = req.params;
    const userId = req.user.userId;

    const result = await ratingModel.getUserRatingForStore(userId, storeId);
    sendResponse(res, 200, result);
  } catch (error) {
    console.error('Get user rating error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to fetch rating'));
  }
});

// Get stores for the authenticated owner
router.get('/owner/my-stores', authenticateToken, requireRole(['store_owner']), async (req: any, res) => {
  try {
    const ownerId = req.user.userId;
    const result = await storeModel.getStoresByOwner(ownerId);
    sendResponse(res, result.success ? 200 : 400, result);
  } catch (error) {
    console.error('Get owner stores error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to fetch owner stores'));
  }
});

export default router;
