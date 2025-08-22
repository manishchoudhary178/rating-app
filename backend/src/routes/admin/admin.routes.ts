import express from 'express';
import { authenticateToken, requireRole } from '../../middleware/auth.middleware';
import { userModel } from '../../models/user.model';
import { sendResponse, ApiResponse } from '../../utils/apiResponse';
import { userSignupSchema } from '../../validators';
import { storeModel } from '../../models/store.model';
import { ratingModel } from '../../models/rating.model'; // Assuming you have a rating model

const router = express.Router();

router.use(authenticateToken);
router.use(requireRole(['admin']));

// Get all users
router.get('/users', async (req, res) => {
  try {
    const result = await userModel.getAllUsers();
    sendResponse(res, 200, result);
  } catch (error) {
    console.error('Get users error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to fetch users'));
  }
});

// Create new user (admin can create any type of user)
router.post('/users', async (req, res) => {
  try {
    const validatedData = userSignupSchema.parse(req.body);
    const role = req.body.role || 'user';

    const result = await userModel.createUser({
      ...validatedData,
      role: role,
    });

    sendResponse(res, result.success ? 201 : 400, result);
  } catch (error: any) {
    if (error.errors) {
      sendResponse(res, 400, ApiResponse.error('Validation failed', error.errors));
    } else {
      console.error('Create user error:', error);
      sendResponse(res, 500, ApiResponse.error('Failed to create user'));
    }
  }
});

// Admin dashboard stats - UPDATED WITH REAL DATA
router.get('/dashboard/stats', async (req, res) => {
  try {
    const [totalUsers, totalStores, totalRatings, recentUsers, recentRatings] = await Promise.all([
      userModel.getUserCount(),
      storeModel.getStoreCount(),
      ratingModel.getRatingCount(),
      userModel.getRecentUsers(5),
      ratingModel.getRecentRatings(5),
    ]);

    // Format recent activity
    const recentActivity = [
      ...recentUsers.map((user: { name: any; createdAt: string | number | Date }) => ({
        action: `New user registered: ${user.name}`,
        time: new Date(user.createdAt).toLocaleDateString(),
      })),
      ...recentRatings.map((rating: { storeId: any; createdAt: string | number | Date }) => ({
        action: `New rating submitted for store ${rating.storeId}`,
        time: new Date(rating.createdAt).toLocaleDateString(),
      })),
    ]
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 5);

    const stats = {
      totalUsers,
      totalStores,
      totalRatings,
      recentActivity,
    };

    sendResponse(res, 200, ApiResponse.success('Dashboard stats', stats));
  } catch (error) {
    console.error('Dashboard error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to fetch dashboard stats'));
  }
});

// Create store owner
router.post('/store-owners', async (req, res) => {
  try {
    const validatedData = userSignupSchema.parse(req.body);

    const result = await userModel.createUser({
      ...validatedData,
      role: 'store_owner', // ← Explicitly set role
    });

    sendResponse(res, result.success ? 201 : 400, result);
  } catch (error: any) {
    if (error.errors) {
      sendResponse(res, 400, ApiResponse.error('Validation failed', error.errors));
    } else {
      console.error('Create store owner error:', error);
      sendResponse(res, 500, ApiResponse.error('Failed to create store owner'));
    }
  }
});

// Create new store (admin can create stores for any owner)
router.post('/stores', async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    if (!name || !email || !address || !ownerId) {
      return sendResponse(res, 400, ApiResponse.error('All fields are required'));
    }

    const result = await storeModel.createStore({ name, address, ownerId });
    sendResponse(res, result.success ? 201 : 400, result);
  } catch (error) {
    console.error('Create store error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to create store'));
  }
});

// Get all stores with details (admin view)
router.get('/stores', async (req, res) => {
  try {
    const result = await storeModel.getAllStores();
    sendResponse(res, 200, result);
  } catch (error) {
    console.error('Get stores error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to fetch stores'));
  }
});

export default router;
