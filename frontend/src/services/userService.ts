import { api } from '../lib/axios';
import { ApiResponse } from '../lib/apiResponse';

export interface User {
  id: string;
  name: string;
  email: string;
  address?: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  address: string;
  password: string;
}

export interface UpdateProfileData {
  name: string;
  email: string;
  address: string;
}

export interface UpdatePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const userService = {
  // Login user
  async login(loginData: LoginData): Promise<{ user: User; token: string }> {
    const response = await api.post('/auth/login', loginData);
    return response.data.data;
  },

  // Register new user
  async register(registerData: RegisterData): Promise<{ user: User; token: string }> {
    const response = await api.post('/auth/register', registerData);
    return response.data.data;
  },

  // Get current user profile
  async getProfile(): Promise<User> {
    const response = await api.get('/user/profile');
    return response.data.data;
  },

  // Update user profile
  async updateProfile(profileData: UpdateProfileData): Promise<User> {
    const response = await api.put('/user/profile', profileData);
    return response.data.data;
  },

  // Update user password
  async updatePassword(passwordData: UpdatePasswordData): Promise<{ message: string }> {
    const response = await api.put('/user/password', passwordData);
    return response.data.data;
  },

  async changePassword(data: ChangePasswordInput): Promise<ApiResponse> {
    const response = await api.put('/user/change-password', data);
    return response.data;
  },

  // Get user by ID (admin only)
  async getUserById(userId: string): Promise<User> {
    const response = await api.get(`/admin/users/${userId}`);
    return response.data.data;
  },

  // Get all users (admin only)
  async getAllUsers(): Promise<User[]> {
    const response = await api.get('/admin/users');
    return response.data.data;
  },

  // Create new user (admin only)
  async createUser(userData: RegisterData & { role: string }): Promise<User> {
    const response = await api.post('/admin/users', userData);
    return response.data.data;
  },

  // Update user (admin only)
  async updateUser(userId: string, userData: Partial<User>): Promise<User> {
    const response = await api.put(`/admin/users/${userId}`, userData);
    return response.data.data;
  },

  // Delete user (admin only)
  async deleteUser(userId: string): Promise<{ message: string }> {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data.data;
  },

  // Verify JWT token
  async verifyToken(token: string): Promise<{ valid: boolean; user?: User }> {
    const response = await api.get('/auth/verify', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data.data;
  },

  // Refresh token
  async refreshToken(): Promise<{ token: string }> {
    const response = await api.post('/auth/refresh');
    return response.data.data;
  },

  // Logout user (optional - mainly client-side)
  async logout(): Promise<{ message: string }> {
    // This would typically be client-side only, but if you have server-side logout:
    const response = await api.post('/auth/logout');
    return response.data.data;
  },
};
