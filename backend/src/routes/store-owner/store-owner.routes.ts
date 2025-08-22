import express from 'express';
import { authenticateToken, requireRole } from '../../middleware/auth.middleware';
import { storeModel } from '../../models/store.model';
import { ratingModel } from '../../models/rating.model';
import { sendResponse, ApiResponse } from '../../utils/apiResponse';

const router = express.Router();

// All routes require store_owner role
router.use(authenticateToken);
router.use(requireRole(['store_owner']));

// Get store owner dashboard stats
router.get('/dashboard/stats', async (req: any, res) => {
  try {
    const ownerId = req.user.userId;

    // Get stores owned by this user
    const storesResult = await storeModel.getStoresByOwner(ownerId);

    if (!storesResult.success) {
      return sendResponse(res, 400, storesResult);
    }

    const stores = storesResult.data || [];
    let totalRatings = 0;
    let totalRatingSum = 0;

    // Calculate total ratings and average
    for (const store of stores) {
      totalRatings += store.totalRatings || 0;
      totalRatingSum += (store.averageRating || 0) * (store.totalRatings || 0);
    }

    const averageRating = totalRatings > 0 ? totalRatingSum / totalRatings : 0;

    // Get recent ratings
    const recentRatings: any[] = [];

    const stats = {
      totalStores: stores.length,
      totalRatings,
      averageRating: Number(averageRating),
      recentRatings: recentRatings.slice(0, 5),
    };

    console.log('STATS : ', stats);

    sendResponse(res, 200, ApiResponse.success('Dashboard stats', stats));
  } catch (error) {
    console.error('Dashboard stats error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to get dashboard stats'));
  }
});

// Get stores owned by the current user
router.get('/stores', async (req: any, res) => {
  try {
    const ownerId = req.user.userId;
    const result = await storeModel.getStoresByOwner(ownerId);
    console.log('---> ', result);
    console.log('---> ', result.success);
    sendResponse(res, result.success ? 200 : 400, result.data);
  } catch (error) {
    console.error('Get stores error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to get stores'));
  }
});

// Get ratings for a specific store (must be owned by user)
router.get('/stores/:storeId/ratings', async (req: any, res) => {
  try {
    const { storeId } = req.params;
    const ownerId = req.user.userId;

    // Verify the store belongs to this owner
    const storesResult = await storeModel.getStoresByOwner(ownerId);
    if (!storesResult.success) {
      return sendResponse(res, 400, storesResult);
    }

    const storeExists = storesResult.data?.some((store: { id: any }) => store.id === storeId);
    if (!storeExists) {
      return sendResponse(res, 404, ApiResponse.error('Store not found or access denied'));
    }

    const result = await ratingModel.getStoreRatings(storeId);
    sendResponse(res, result.success ? 200 : 400, result);
  } catch (error) {
    console.error('Get store ratings error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to get store ratings'));
  }
});

router.get('/ratings/recent', async (req: any, res) => {
  try {
    const ownerId = req.user.userId;

    // Get stores owned by this user first
    const storesResult = await storeModel.getStoresByOwner(ownerId);

    if (!storesResult.success) {
      return sendResponse(res, 400, storesResult);
    }

    const stores = storesResult.data || [];

    if (stores.length === 0) {
      return sendResponse(res, 200, ApiResponse.success('No ratings found', []));
    }

    // Get store IDs
    const storeIds = stores.map((store: any) => store.id);

    // Get recent ratings for all stores
    const ratingsResult = await ratingModel.getRecentRatingsForStores(storeIds);

    console.log('ratingsResult ---> ', ratingsResult);
    console.log('ratingsResult ---> ', ratingsResult.data);

    sendResponse(res, ratingsResult.success ? 200 : 400, ratingsResult.data);
  } catch (error) {
    console.error('Get recent ratings error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to get recent ratings'));
  }
});

router.post('/stores', authenticateToken, requireRole(['store_owner']), async (req: any, res) => {
  try {
    const ownerId = req.user.userId; // Extract ownerId from authenticated user
    const { name, address, description } = req.body;

    // Validate required fields
    if (!name || !address) {
      return res.status(400).json({
        success: false,
        message: 'Name and address are required',
      });
    }

    const result = await storeModel.createStore({
      name,
      address,
      description: description || null,
      ownerId,
    });

    sendResponse(res, result.success ? 201 : 400, result);
  } catch (error) {
    console.error('Create store error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to create store'));
  }
});

export default router;
