import express from 'express';
import { userSignupSchema, userLoginSchema } from '../../validators';
import { userModel } from '../../models/user.model';
import { generateToken } from '../../utils/jwtUtils';
import { sendResponse, ApiResponse } from '../../utils/apiResponse';

const router = express.Router();

// User registration
router.post('/register', async (req, res) => {
  try {
    const validatedData = userSignupSchema.parse(req.body);
    console.log('validateData : ', validatedData);

    const result = await userModel.createUser(validatedData);
    console.log('user : ', result);

    if (!result.success) {
      return sendResponse(res, 400, result);
    }

    // Generate JWT token
    const token = generateToken({
      userId: result.data!.id,
      email: result.data!.email,
      role: result.data!.role,
    });

    sendResponse(
      res,
      201,
      ApiResponse.success('User registered successfully', {
        user: result.data,
        token,
      })
    );
  } catch (error: any) {
    if (error.errors) {
      sendResponse(res, 400, ApiResponse.error('Validation failed', error.errors));
    } else {
      console.error('Registration error:', error);
      sendResponse(res, 500, ApiResponse.error('Internal server error'));
    }
  }
});

// User login
router.post('/login', async (req, res) => {
  try {
    const validatedData = userLoginSchema.parse(req.body);

    // Verify credentials
    const result = await userModel.verifyLogin(validatedData.email, validatedData.password);

    if (!result.success || !result.data) {
      return sendResponse(res, 401, result);
    }

    // Generate JWT token
    const token = generateToken({
      userId: result.data.id,
      email: result.data.email,
      role: result.data.role,
    });

    sendResponse(
      res,
      200,
      ApiResponse.success('Login successful', {
        user: result.data,
        token,
      })
    );
  } catch (error: any) {
    if (error.errors) {
      sendResponse(res, 400, ApiResponse.error('Validation failed', error.errors));
    } else {
      console.error('Login error:', error);
      sendResponse(res, 500, ApiResponse.error('Internal server error'));
    }
  }
});

export default router;
