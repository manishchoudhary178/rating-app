// routes/dashboard.routes.ts
import express from 'express';
import { authenticateToken } from '../../middleware/auth.middleware';
import { storeModel } from '../../models/store.model';
import { ratingModel } from '../../models/rating.model';
import { ApiResponse, sendResponse } from '../../utils/apiResponse';

const router = express.Router();

router.use(authenticateToken);

// Extend the Request interface locally
interface AuthenticatedRequest extends express.Request {
  user: {
    [x: string]: any;
    id: string;
    email: string;
    role: string;
    name: string;
  };
}

// Get dashboard stats for authenticated user
router.get('/stats', async (req: express.Request, res: express.Response) => {
  try {
    // Use type assertion
    const authenticatedReq = req as AuthenticatedRequest;
    const userId = authenticatedReq.user.userId;
    console.log('authenticatedReq  : ', authenticatedReq);
    console.log('USER ID : ', userId);
    const [totalStores, userRatings, userAverageRating] = await Promise.all([
      storeModel.getStoreCount(),
      ratingModel.getUserRatingsCount(userId),
      ratingModel.getUserAverageRating(userId),
    ]);

    const stats = {
      totalStores,
      userRatingsCount: userRatings,
      averageUserRating: userAverageRating,
    };

    sendResponse(res, 200, ApiResponse.success('Dashboard stats', stats));
  } catch (error) {
    console.error('Dashboard stats error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to fetch dashboard stats'));
  }
});

// Get user-specific stats
router.get('/user/stats', async (req: express.Request, res: express.Response) => {
  try {
    // Use type assertion
    const authenticatedReq = req as AuthenticatedRequest;
    const userId = authenticatedReq.user.id;

    const [ratingsCount, averageRating, recentRatings] = await Promise.all([
      ratingModel.getUserRatingsCount(userId),
      ratingModel.getUserAverageRating(userId),
      ratingModel.getUserRecentRatings(userId, 5),
    ]);

    const stats = {
      ratingsCount,
      averageRating,
      recentRatings,
    };

    sendResponse(res, 200, ApiResponse.success('User stats', stats));
  } catch (error) {
    console.error('User stats error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to fetch user stats'));
  }
});

export default router;
