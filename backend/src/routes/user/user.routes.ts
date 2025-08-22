import express from 'express';
import { authenticateToken } from '../../middleware/auth.middleware';
import { userModel } from '../../models/user.model';
import { sendResponse, ApiResponse } from '../../utils/apiResponse';
import { z } from 'zod';

const router = express.Router();

const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(16, 'Password must be at most 16 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password must contain at least one special character'),
});

router.put('/change-password', authenticateToken, async (req: any, res) => {
  try {
    const validatedData = updatePasswordSchema.parse(req.body);
    const userId = req.user.userId;

    const result = await userModel.updateUserPassword(userId, validatedData.currentPassword, validatedData.newPassword);

    if (result.success) {
      sendResponse(res, 200, result);
    } else {
      sendResponse(res, 400, result);
    }
  } catch (error: any) {
    if (error.errors) {
      sendResponse(res, 400, ApiResponse.error('Validation failed', error.errors));
    } else {
      console.error('Change password error:', error);
      sendResponse(res, 500, ApiResponse.error('Failed to change password'));
    }
  }
});

// Get current user profile
router.get('/profile', authenticateToken, async (req: any, res) => {
  try {
    const userId = req.user.userId;
    const result = await userModel.findUserById(userId);

    if (!result.success) {
      return sendResponse(res, 404, result);
    }

    sendResponse(res, 200, ApiResponse.success('Profile retrieved', result.data));
  } catch (error) {
    console.error('Profile fetch error:', error);
    sendResponse(res, 500, ApiResponse.error('Failed to fetch profile'));
  }
});

export default router;
