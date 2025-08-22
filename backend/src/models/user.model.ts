import { db } from '../db';
import { users } from '../db/schema';
import { count, desc, eq } from 'drizzle-orm';
import { hashPassword, comparePassword } from '../utils/passwordUtils';
import { ApiResponse } from '../utils/apiResponse';
import { UserSignupInput } from '../validators';

export const userModel = {
  // Create new user
  async createUser(userData: UserSignupInput & { role?: string }) {
    try {
      const existingUser = await db.query.users.findFirst({
        where: eq(users.email, userData.email),
      });

      if (existingUser) {
        return ApiResponse.error('User with this email already exists');
      }

      const hashedPassword = await hashPassword(userData.password);

      const [newUser] = await db
        .insert(users)
        .values({
          name: userData.name,
          email: userData.email,
          address: userData.address,
          password: hashedPassword,
          role: userData.role || 'user',
        })
        .returning();

      // Remove password from response
      const { password: _, ...userWithoutPassword } = newUser;

      return ApiResponse.success('User created successfully', userWithoutPassword);
    } catch (error) {
      console.error('Error creating user:', error);
      return ApiResponse.error('Failed to create user');
    }
  },

  // Find user by email (for login)
  async findUserByEmail(email: string) {
    try {
      const user = await db.query.users.findFirst({
        where: eq(users.email, email),
      });

      if (!user) {
        return ApiResponse.error('User not found');
      }

      return ApiResponse.success('User found', user);
    } catch (error) {
      console.error('Error finding user:', error);
      return ApiResponse.error('Failed to find user');
    }
  },

  // Verify login credentials
  async verifyLogin(email: string, password: string) {
    try {
      const userResult = await this.findUserByEmail(email);

      if (!userResult.success || !userResult.data) {
        return ApiResponse.error('Invalid email or password');
      }

      const isPasswordValid = await comparePassword(password, userResult.data.password);

      if (!isPasswordValid) {
        return ApiResponse.error('Invalid email or password');
      }

      // Remove password from response
      const { password: _, ...userWithoutPassword } = userResult.data;

      return ApiResponse.success('Login successful', userWithoutPassword);
    } catch (error) {
      console.error('Error verifying login:', error);
      return ApiResponse.error('Failed to verify login');
    }
  },

  async getAllUsers() {
    try {
      const allUsers = await db.query.users.findMany({
        columns: {
          password: false,
        },
        orderBy: (users, { desc }) => [desc(users.createdAt)],
      });

      return ApiResponse.success('Users retrieved successfully', allUsers);
    } catch (error) {
      console.error('Error getting all users:', error);
      return ApiResponse.error('Failed to retrieve users');
    }
  },

  async updateUserPassword(userId: string, currentPassword: string, newPassword: string): Promise<ApiResponse<any>> {
    try {
      const user = await db.select().from(users).where(eq(users.id, userId));

      if (user.length === 0) {
        return ApiResponse.error('User not found');
      }

      const isCurrentPasswordValid = await comparePassword(currentPassword, user[0].password);

      if (!isCurrentPasswordValid) {
        return ApiResponse.error('Current password is incorrect');
      }

      const hashedNewPassword = await hashPassword(newPassword);

      await db
        .update(users)
        .set({
          password: hashedNewPassword,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      return ApiResponse.success('Password updated successfully');
    } catch (error) {
      console.error('Password update error:', error);
      return ApiResponse.error('Failed to update password');
    }
  },

  // Also add the findUserById method if it doesn't exist
  async findUserById(userId: string): Promise<ApiResponse<any>> {
    try {
      const user = await db.select().from(users).where(eq(users.id, userId));

      if (user.length === 0) {
        return ApiResponse.error('User not found');
      }

      // Remove password from response
      const { password, ...userWithoutPassword } = user[0];

      return ApiResponse.success('User found', userWithoutPassword);
    } catch (error) {
      console.error('Find user by ID error:', error);
      return ApiResponse.error('Failed to find user');
    }
  },

  async getUserCount(): Promise<number> {
    try {
      const result = await db.select({ count: count() }).from(users);
      return result[0].count;
    } catch (error) {
      console.error('Error getting user count:', error);
      return 0;
    }
  },

  // Get recent users
  async getRecentUsers(limit: number = 5): Promise<any[]> {
    try {
      const recentUsers = await db.query.users.findMany({
        columns: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
        },
        orderBy: [desc(users.createdAt)],
        limit: limit,
      });

      return recentUsers;
    } catch (error) {
      console.error('Error getting recent users:', error);
      return [];
    }
  },
};
